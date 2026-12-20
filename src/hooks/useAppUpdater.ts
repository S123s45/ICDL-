import { useCallback, useEffect, useState } from 'react';
import { APP_VERSION, compareSemver, OFFICIAL_SHARED_URL } from '../utils/version';

export interface RemoteVersionInfo {
  version: string;
  releaseDate: string;
  notes: string[];
  offlineHtmlPath?: string;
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

export function useAppUpdater() {
  const [swUpdateReady, setSwUpdateReady] = useState(swNeedRefreshFlag);
  const [checking, setChecking] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [remoteInfo, setRemoteInfo] = useState<RemoteVersionInfo | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [lastCheckedAt, setLastCheckedAt] = useState<string | null>(null);

  const isFileProtocol = typeof window !== 'undefined' && window.location.protocol === 'file:';

  useEffect(() => {
    const listener = () => setSwUpdateReady(true);
    refreshListeners.add(listener);
    return () => {
      refreshListeners.delete(listener);
    };
  }, []);

  const checkForUpdates = useCallback(
    async (silent = false) => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        if (!silent) {
          setStatusMessage('دستگاه آفلاین است. به محض اتصال کوتاه به اینترنت، می‌توانید به‌روزرسانی را بررسی کنید.');
        }
        return false;
      }

      setChecking(true);
      if (!silent) setStatusMessage('در حال بررسی نسخه جدید از سرور برنامه...');

      let foundUpdate = swNeedRefreshFlag;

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

        // 2. Fetch live app-version.json without browser cache
        const versionUrl = isFileProtocol
          ? `${OFFICIAL_SHARED_URL}/app-version.json?t=${Date.now()}`
          : `/app-version.json?t=${Date.now()}`;

        const res = await fetch(versionUrl, { cache: 'no-store' });
        if (res.ok) {
          const data = (await res.json()) as RemoteVersionInfo;
          setRemoteInfo(data);
          if (data.version && compareSemver(data.version, APP_VERSION) > 0) {
            foundUpdate = true;
          }
        }

        setLastCheckedAt(new Date().toISOString());
        if (foundUpdate) {
          setStatusMessage('نسخه جدید برنامه در دسترس است و آماده نصب می‌باشد.');
        } else if (!silent) {
          setStatusMessage(`برنامه شما هم‌اکنون به آخرین نسخه (${APP_VERSION}) به‌روز است.`);
        }
      } catch {
        if (!silent) {
          setStatusMessage(
            isFileProtocol
              ? 'در حالت فایل محلی، دسترسی به سرور مسدود شد یا لینک اشتراک‌گذاری هنوز فعال نشده است. می‌توانید نسخه جدید را از لینک اصلی دانلود کنید.'
              : 'امکان بررسی خودکار در این لحظه وجود نداشت؛ لطفاً پس از اتصال پایدار به اینترنت دوباره تلاش کنید.'
          );
        }
      } finally {
        setChecking(false);
      }

      return foundUpdate;
    },
    [isFileProtocol]
  );

  // Automatically check silently once when coming online
  useEffect(() => {
    const onOnline = () => {
      void checkForUpdates(true);
    };
    window.addEventListener('online', onOnline);
    // Also perform a light silent check on first mount when online & not file://
    if (typeof navigator !== 'undefined' && navigator.onLine && !isFileProtocol) {
      const t = setTimeout(() => {
        void checkForUpdates(true);
      }, 2500);
      return () => {
        clearTimeout(t);
        window.removeEventListener('online', onOnline);
      };
    }
    return () => window.removeEventListener('online', onOnline);
  }, [checkForUpdates, isFileProtocol]);

  const applyUpdate = useCallback(async () => {
    setUpdating(true);
    try {
      if (isFileProtocol) {
        // In standalone file:// HTML mode, open latest offline HTML download link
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

  const hasRemoteNewer = Boolean(remoteInfo?.version && compareSemver(remoteInfo.version, APP_VERSION) > 0);
  const hasUpdateAvailable = swUpdateReady || hasRemoteNewer;

  return {
    currentVersion: APP_VERSION,
    isFileProtocol,
    checking,
    updating,
    hasUpdateAvailable,
    remoteInfo,
    statusMessage,
    lastCheckedAt,
    checkForUpdates,
    applyUpdate,
  };
}
