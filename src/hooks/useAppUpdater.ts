import { useCallback, useEffect, useState } from 'react';
import {
  fetchCloudUpdateFromJsonBin,
  getReadAccessKey,
  JSONBIN_LATEST_URL,
} from '../services/cloudUpdate';
import {
  clearCachedRemoteHtml,
  getCachedRemoteHtmlMeta,
  isRemoteHtmlCurrentlyActive,
  RemoteHtmlMeta,
} from '../services/remoteHtmlUpdate';
import {
  FamilyBackupPayload,
  getInstalledReleaseNotes,
  loadContentStore,
  recordPublishedVersionMetadata,
  saveContentStore,
  saveInstalledReleaseNotes,
} from '../services/storage';
import {
  APP_RELEASE_NOTES,
  bumpVersionString,
  compareSemver,
  getEffectiveAppVersion,
  normalizeReleaseNotes,
  OFFICIAL_SHARED_URL,
} from '../utils/version';

export interface RemoteVersionInfo {
  version: string;
  releaseDate?: string;
  notes?: string[];
  offlineHtmlPath?: string;
  packageUrl?: string;
  source?: 'cloud_jsonbin' | 'sw_or_manifest';
  cloudPayload?: FamilyBackupPayload;
  remoteHtmlUrl?: string;
  remoteHtmlVersion?: string;
}

type SwUpdaterFn = (reloadPage?: boolean) => Promise<void>;

let globalSwUpdateFn: SwUpdaterFn | null = null;
let globalSwRegistration: ServiceWorkerRegistration | null = null;
const refreshListeners = new Set<() => void>();
let swNeedRefreshFlag = false;

export function registerPwaUpdateBridge(opts: {
  updateSW: SwUpdaterFn;
  registration?: ServiceWorkerRegistration;
  needRefresh?: boolean;
}) {
  globalSwUpdateFn = opts.updateSW;
  if (opts.registration) {
    globalSwRegistration = opts.registration;
  }
  if (opts.needRefresh) {
    swNeedRefreshFlag = true;
    refreshListeners.forEach((fn) => fn());
  }
}

export function triggerPwaNeedRefreshFlag() {
  swNeedRefreshFlag = true;
  refreshListeners.forEach((fn) => fn());
}

function resolveFetchUrl(rawUrl: string): string {
  const clean = rawUrl.trim();
  const sep = clean.includes('?') ? '&' : '?';
  return `${clean}${sep}t=${Date.now()}`;
}

export function useAppUpdater() {
  const [swUpdateReady, setSwUpdateReady] = useState(swNeedRefreshFlag);
  const [localVersion, setLocalVersion] = useState(() => getEffectiveAppVersion());
  const [installedNotes, setInstalledNotes] = useState<string[]>(
    () => getInstalledReleaseNotes() || APP_RELEASE_NOTES
  );
  const [checking, setChecking] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [remoteInfo, setRemoteInfo] = useState<RemoteVersionInfo | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [statusError, setStatusError] = useState<boolean>(false);
  const [lastCheckedAt, setLastCheckedAt] = useState<string | null>(null);
  const [cachedRemoteHtmlMeta, setCachedRemoteHtmlMeta] = useState<RemoteHtmlMeta | null>(
    () => getCachedRemoteHtmlMeta()
  );
  const [isRemoteShellActive] = useState<boolean>(() => isRemoteHtmlCurrentlyActive());

  const isFileProtocol = typeof window !== 'undefined' && window.location.protocol === 'file:';

  useEffect(() => {
    const swListener = () => setSwUpdateReady(true);
    const verListener = () => {
      setLocalVersion(getEffectiveAppVersion());
      setInstalledNotes(getInstalledReleaseNotes() || APP_RELEASE_NOTES);
    };
    refreshListeners.add(swListener);
    window.addEventListener('icdl-version-updated', verListener);
    return () => {
      refreshListeners.delete(swListener);
      window.removeEventListener('icdl-version-updated', verListener);
    };
  }, []);

  const checkForUpdates = useCallback(
    async (silent = false) => {
      setChecking(true);
      if (!silent) {
        setStatusError(false);
        setStatusMessage('در حال بررسی نسخه جدید از سرور ابری برنامه...');
      }

      let foundUpdate = swNeedRefreshFlag;
      const currentVer = getEffectiveAppVersion();
      const ownerConfiguredUrl = loadContentStore().config.contentUpdateUrl?.trim();

      try {
        // 1. Trigger browser Service Worker check when hosted on HTTP(S)
        if (!isFileProtocol && 'serviceWorker' in navigator) {
          const reg = globalSwRegistration || (await navigator.serviceWorker.getRegistration());
          if (reg) {
            globalSwRegistration = reg;
            await reg.update();
            if (reg.waiting) {
              foundUpdate = true;
              setSwUpdateReady(true);
            }
          }
        }

        // 2. Check live cloud JSONBin (or owner-configured custom URL)
        const cloudRes = await fetchCloudUpdateFromJsonBin({
          customUrl: ownerConfiguredUrl || JSONBIN_LATEST_URL,
        });

        if (cloudRes.ok && (cloudRes.remoteVersion || cloudRes.remoteHtmlUrl)) {
          setRemoteInfo({
            version: cloudRes.remoteVersion || currentVer,
            releaseDate: cloudRes.releaseDate,
            notes: cloudRes.notes,
            packageUrl: ownerConfiguredUrl || JSONBIN_LATEST_URL,
            source: cloudRes.packagePayload ? 'cloud_jsonbin' : 'sw_or_manifest',
            cloudPayload: cloudRes.packagePayload,
            remoteHtmlUrl: cloudRes.remoteHtmlUrl,
            remoteHtmlVersion: cloudRes.remoteHtmlVersion,
          });

          let stage1ContentUpdated = false;

          // STAGE 1: Apply fast daily content updates (videos, lessons, questions) from JSONBin.io first
          if (cloudRes.hasNewer && cloudRes.packagePayload?.content) {
            const currentLocal = loadContentStore();
            const targetVer =
              cloudRes.remoteVersion ||
              cloudRes.packagePayload.appVersion ||
              bumpVersionString(currentVer);
            const merged = {
              ...cloudRes.packagePayload.content,
              seedVersion: targetVer,
              config: {
                ...currentLocal.config,
                ...cloudRes.packagePayload.content.config,
                adminPasscodeHash: currentLocal.config.adminPasscodeHash,
              },
            };
            saveContentStore(merged);
            recordPublishedVersionMetadata(
              targetVer,
              merged,
              cloudRes.notes,
              cloudRes.remoteTimestamp || Date.now()
            );
            setLocalVersion(targetVer);
            setInstalledNotes(cloudRes.notes || APP_RELEASE_NOTES);
            setLastCheckedAt(new Date().toISOString());
            setStatusError(false);
            setStatusMessage('✅ به‌روزرسانی جدید محتوا با موفقیت دریافت و اعمال شد');
            stage1ContentUpdated = true;
          }

          if (stage1ContentUpdated) {
            const targetVer = cloudRes.remoteVersion || currentVer;
            const guardToken = `${targetVer}_${cloudRes.remoteTimestamp || 0}`;
            try {
              if (sessionStorage.getItem('icdl_auto_sync_reloaded') !== guardToken) {
                sessionStorage.setItem('icdl_auto_sync_reloaded', guardToken);
                window.setTimeout(() => {
                  window.location.reload();
                }, 450);
              }
            } catch {
              window.setTimeout(() => {
                window.location.reload();
              }, 450);
            }
            return true;
          }
          if (cloudRes.hasNewer) {
            foundUpdate = true;
          }
        } else if (!ownerConfiguredUrl && !isFileProtocol) {
          // Optional fallback check to local /app-version.json manifest
          const res = await fetch(`/app-version.json?t=${Date.now()}`, { cache: 'no-store' });
          if (res.ok) {
            const rawData = (await res.json()) as Record<string, unknown>;
            if (rawData && rawData.scope === 'content_update' && rawData.content) {
              const pkg = rawData as unknown as FamilyBackupPayload;
              const pkgVersion = pkg.appVersion || pkg.content?.seedVersion || currentVer;
              setRemoteInfo({
                version: pkgVersion,
                releaseDate: pkg.exportedAt,
                notes: normalizeReleaseNotes(pkg.releaseNotes),
                source: 'cloud_jsonbin',
                cloudPayload: pkg,
              });
              if (compareSemver(pkgVersion, currentVer) > 0) {
                foundUpdate = true;
              }
            } else {
              const data = rawData as unknown as RemoteVersionInfo;
              setRemoteInfo({ ...data, source: 'sw_or_manifest' });
              if (data.version && compareSemver(data.version, currentVer) > 0) {
                foundUpdate = true;
              }
            }
          }
        } else if (!cloudRes.ok && !silent && cloudRes.errorMessage) {
          setStatusError(true);
          setStatusMessage(cloudRes.errorMessage);
          return false;
        }

        setLastCheckedAt(new Date().toISOString());
        setStatusError(false);
        if (foundUpdate) {
          setStatusMessage('نسخه جدید برنامه در دسترس است و آماده اعمال می‌باشد.');
        } else if (!silent) {
          setStatusMessage(`برنامه شما هم‌اکنون به آخرین نسخه (${currentVer}) به‌روز است.`);
        }
      } catch {
        if (!silent) {
          setStatusError(true);
          setStatusMessage(
            'امکان بررسی خودکار در این لحظه وجود نداشت؛ لطفاً اتصال اینترنت را بررسی کرده و دوباره تلاش کنید.'
          );
        }
      } finally {
        setChecking(false);
      }

      return foundUpdate;
    },
    [isFileProtocol]
  );

  // Automatically check silently once on startup and when coming online
  useEffect(() => {
    const onOnline = () => {
      void checkForUpdates(true);
    };
    window.addEventListener('online', onOnline);
    const t = setTimeout(() => {
      void checkForUpdates(true);
    }, 2000);
    return () => {
      clearTimeout(t);
      window.removeEventListener('online', onOnline);
    };
  }, [checkForUpdates]);

  const applyUpdate = useCallback(async () => {
    setUpdating(true);
    try {
      if (isFileProtocol) {
        window.location.href = `${OFFICIAL_SHARED_URL}/ICDL-Academy-Offline.html`;
        return;
      }

      if (globalSwUpdateFn && swNeedRefreshFlag) {
        await globalSwUpdateFn(true);
        return;
      }

      if ('serviceWorker' in navigator) {
        const reg = globalSwRegistration || (await navigator.serviceWorker.getRegistration());
        if (reg?.waiting) {
          reg.waiting.postMessage({ type: 'SKIP_WAITING' });
        } else if (reg) {
          await reg.update();
        }
      }

      // Clear only app-shell caches (never localStorage or IndexedDB!) and reload fresh
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      window.location.reload();
    } finally {
      setUpdating(false);
    }
  }, [isFileProtocol]);

  const checkAndInstallOnlineUpdate = useCallback(
    async (
      installPackageFn: (payload: FamilyBackupPayload) => Promise<{
        ok: boolean;
        message: string;
        newVersion?: string;
        restoredMediaCount?: number;
      }>
    ): Promise<{ ok: boolean; updated: boolean; message: string }> => {
      setChecking(true);
      setUpdating(true);
      setStatusError(false);
      setStatusMessage('در حال اتصال به سرور ابری و بررسی نسخه جدید...');

      const currentVer = getEffectiveAppVersion();
      const ownerConfiguredUrl = loadContentStore().config.contentUpdateUrl?.trim();

      try {
        // Check Service Worker update first if running over HTTP(S)
        let swWaitingFound = swNeedRefreshFlag;
        if (!isFileProtocol && 'serviceWorker' in navigator) {
          const reg = globalSwRegistration || (await navigator.serviceWorker.getRegistration());
          if (reg) {
            globalSwRegistration = reg;
            await reg.update();
            if (reg.waiting) {
              swWaitingFound = true;
              setSwUpdateReady(true);
            }
          }
        }

        const cloudRes = await fetchCloudUpdateFromJsonBin({
          customUrl: ownerConfiguredUrl || JSONBIN_LATEST_URL,
        });
        setLastCheckedAt(new Date().toISOString());

        if (!cloudRes.ok) {
          const errMsg =
            cloudRes.errorMessage ||
            'اتصال به سرور به‌روزرسانی برقرار نشد. از اتصال اینترنت مطمئن شوید یا از روش دوم استفاده کنید.';
          setStatusError(true);
          setStatusMessage(errMsg);
          return { ok: false, updated: false, message: errMsg };
        }

        const remoteVer = cloudRes.remoteVersion || currentVer;
        setRemoteInfo({
          version: remoteVer,
          releaseDate: cloudRes.releaseDate,
          notes: cloudRes.notes,
          packageUrl: ownerConfiguredUrl || JSONBIN_LATEST_URL,
          source: cloudRes.packagePayload ? 'cloud_jsonbin' : 'sw_or_manifest',
          cloudPayload: cloudRes.packagePayload,
          remoteHtmlUrl: cloudRes.remoteHtmlUrl,
          remoteHtmlVersion: cloudRes.remoteHtmlVersion,
        });

        // STAGE 1: Apply fast daily content updates (videos, lessons, questions) from JSONBin.io first
        let stage1Installed = false;
        if (cloudRes.packagePayload) {
          setStatusMessage('مرحله ۱ از ۲: در حال دریافت و اعمال تغییرات سریع محتوایی از JSONBin.io...');
          const installRes = await installPackageFn(cloudRes.packagePayload);
          if (!installRes.ok) {
            setStatusError(true);
            setStatusMessage(installRes.message);
            return { ok: false, updated: false, message: installRes.message };
          }
          stage1Installed = true;
          setLocalVersion(getEffectiveAppVersion());
        }

        if (stage1Installed) {
          const doneMsg = '✅ به‌روزرسانی جدید با موفقیت دریافت و اعمال شد';
          setStatusError(false);
          setStatusMessage(doneMsg);
          setTimeout(() => {
            window.location.reload();
          }, 650);
          return { ok: true, updated: true, message: doneMsg };
        }

        // Fallback if manifest pointed to external packageUrl
        if (cloudRes.hasNewer && remoteInfo?.packageUrl && !cloudRes.packagePayload) {
          const fallbackUrl = resolveFetchUrl(remoteInfo.packageUrl);
          const pkgRes = await fetch(fallbackUrl, {
            cache: 'no-store',
            headers: fallbackUrl.includes('api.jsonbin.io')
              ? { 'X-Access-Key': getReadAccessKey() }
              : undefined,
          });
          if (pkgRes.ok) {
            const pkg = (await pkgRes.json()) as FamilyBackupPayload;
            const installRes = await installPackageFn(pkg);
            if (installRes.ok) {
              const doneMsg = `بسته به‌روزرسانی نسخه ${remoteVer} مستقیماً در حافظه آفلاین نصب شد. برنامه در حال تازه‌سازی است...`;
              setStatusError(false);
              setStatusMessage(doneMsg);
              setTimeout(() => {
                window.location.reload();
              }, 900);
              return { ok: true, updated: true, message: doneMsg };
            }
          }
        }

        if (swWaitingFound) {
          if (cloudRes.notes?.length) {
            saveInstalledReleaseNotes(cloudRes.notes);
          }
          setStatusError(false);
          setStatusMessage('نسخه جدید یافت شد؛ در حال نصب به‌روزرسانی و تازه‌سازی برنامه...');
          await applyUpdate();
          return { ok: true, updated: true, message: 'به‌روزرسانی برنامه انجام شد.' };
        }

        const latestMsg = `برنامه شما هم‌اکنون به آخرین نسخه (${currentVer}) به‌روز است.`;
        setStatusError(false);
        setStatusMessage(latestMsg);
        return { ok: true, updated: false, message: latestMsg };
      } catch {
        const errMsg =
          'اتصال به سرور به‌روزرسانی برقرار نشد. از اتصال اینترنت مطمئن شوید یا از روش دوم (انتخاب فایل آپدیت) استفاده کنید.';
        setStatusError(true);
        setStatusMessage(errMsg);
        return { ok: false, updated: false, message: errMsg };
      } finally {
        setChecking(false);
        setUpdating(false);
      }
    },
    [applyUpdate, isFileProtocol, remoteInfo?.packageUrl]
  );

  const rollbackRemoteHtml = useCallback(async () => {
    await clearCachedRemoteHtml();
    setCachedRemoteHtmlMeta(null);
    window.location.reload();
  }, []);

  const hasRemoteNewer = Boolean(remoteInfo?.version && compareSemver(remoteInfo.version, localVersion) > 0);
  const hasUpdateAvailable = swUpdateReady || hasRemoteNewer;

  return {
    currentVersion: localVersion,
    installedNotes,
    isFileProtocol,
    checking,
    updating,
    hasUpdateAvailable,
    remoteInfo,
    cachedRemoteHtmlMeta,
    isRemoteShellActive,
    statusMessage,
    statusError,
    lastCheckedAt,
    checkForUpdates,
    applyUpdate,
    checkAndInstallOnlineUpdate,
    rollbackRemoteHtml,
  };
}
