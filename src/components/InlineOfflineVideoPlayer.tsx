import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Film,
  FolderPlus,
  HardDriveDownload,
  Pause,
  Play,
  Subtitles,
  Tv,
  Video as VideoIcon,
} from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import {
  downloadTextFile,
  downloadVaultFile,
  getFileFromVault,
  listVaultFileIds,
  saveFileToVault,
  saveFileToVaultWithId,
  saveRemoteUrlToVault,
} from '../services/fileVault';
import { parseEmbedVideoUrl } from '../services/storage';
import { Lesson, VideoResource } from '../types/icdl';
import { toPersianDigits } from '../utils/assets';
import { buildBilingualTrainingLines, buildSyncedSubtitleCues } from '../utils/offlineSubtitles';
import { ResilientImage } from './CommonUI';

type VideoSourceKind = 'aparat' | 'youtube';

function isSearchUrl(rawUrl?: string): boolean {
  const lower = (rawUrl || '').trim().toLowerCase();
  return (
    !lower ||
    lower.includes('aparat.com/search') ||
    lower.includes('youtube.com/results') ||
    lower.includes('microsoft.com')
  );
}

function isDirectVideoFileUrl(rawUrl?: string | null): boolean {
  if (!rawUrl) return false;
  return /\.(mp4|webm|m4v|ogg|mov)(\?.*)?$/i.test(rawUrl.trim());
}

function extractYoutubeId(rawUrl: string): string | null {
  try {
    const u = new URL(rawUrl);
    if (u.hostname.includes('youtu.be')) {
      return u.pathname.replace('/', '').split('/')[0] || null;
    }
    if (u.searchParams.get('v')) {
      return u.searchParams.get('v');
    }
    const match = u.pathname.match(/\/(?:embed|shorts|live)\/([^/?]+)/i);
    return match?.[1] || null;
  } catch {
    return null;
  }
}

function extractAparatUid(rawUrl: string): string | null {
  const match = rawUrl.match(/aparat\.com\/(?:v|embed)\/([A-Za-z0-9]+)/i);
  return match?.[1] || null;
}

function resolveDirectWatchUrls(video: VideoResource): {
  aparatDirectUrl: string | null;
  youtubeDirectUrl: string | null;
} {
  const primary = (video.url || '').trim();
  const primaryLower = primary.toLowerCase();

  let aparatDirectUrl: string | null = null;
  if (video.aparatUrl && !isSearchUrl(video.aparatUrl)) {
    aparatDirectUrl = video.aparatUrl.trim();
  } else if (primaryLower.includes('aparat.com') && !isSearchUrl(primary)) {
    aparatDirectUrl = primary;
  }

  let youtubeDirectUrl: string | null = null;
  if (video.youtubeUrl && !isSearchUrl(video.youtubeUrl)) {
    youtubeDirectUrl = video.youtubeUrl.trim();
  } else if (
    (primaryLower.includes('youtube.com') || primaryLower.includes('youtu.be')) &&
    !isSearchUrl(primary)
  ) {
    youtubeDirectUrl = primary;
  }

  return { aparatDirectUrl, youtubeDirectUrl };
}

function buildDirectDownloadHelperUrl(
  source: VideoSourceKind,
  sourceUrl: string,
  directMp4Url: string | null
): string {
  if (isDirectVideoFileUrl(sourceUrl)) return sourceUrl;
  if (directMp4Url && isDirectVideoFileUrl(directMp4Url)) return directMp4Url;
  if (source === 'aparat') {
    return sourceUrl;
  }
  const ytId = extractYoutubeId(sourceUrl);
  if (ytId) {
    return `https://www.ssyoutube.com/watch?v=${encodeURIComponent(ytId)}`;
  }
  return sourceUrl;
}

function triggerExternalLinkSafely(href: string): void {
  const a = document.createElement('a');
  a.href = href;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  document.body.appendChild(a);
  a.click();
  a.remove();
}

async function tryResolvePlayableMp4Url(
  source: VideoSourceKind,
  sourceUrl: string
): Promise<string | null> {
  if (isDirectVideoFileUrl(sourceUrl)) return sourceUrl;

  if (source === 'aparat') {
    const uid = extractAparatUid(sourceUrl);
    if (uid) {
      try {
        const controller = new AbortController();
        const timer = window.setTimeout(() => controller.abort(), 5000);
        const res = await fetch(`https://www.aparat.com/etc/api/video/videohash/${uid}`, {
          signal: controller.signal,
        });
        window.clearTimeout(timer);
        if (res.ok) {
          const data = (await res.json()) as {
            video?: {
              file_link?: string;
              file_link_all?: { profile?: string; urls?: string[] }[];
            };
          };
          const listUrl = data?.video?.file_link_all?.[0]?.urls?.[0];
          const direct = listUrl || data?.video?.file_link;
          if (direct && typeof direct === 'string') {
            return direct;
          }
        }
      } catch {
        // Browser CORS restriction or network error -> continue to fallback converter
      }
    }
  }

  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 5500);
    const res = await fetch('https://api.cobalt.tools/', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        url: sourceUrl,
        videoQuality: '720',
        filenameStyle: 'basic',
      }),
      signal: controller.signal,
    });
    window.clearTimeout(timer);
    if (res.ok) {
      const data = (await res.json()) as { status?: string; url?: string };
      if (data?.url && (data.status === 'tunnel' || data.status === 'redirect' || data.status === 'stream')) {
        return data.url;
      }
    }
  } catch {
    // Fallback gracefully to direct download helper link + local MP4 vault import button
  }

  return null;
}

interface InlineOfflineVideoPlayerProps {
  video: VideoResource;
  relatedLesson?: Lesson;
  onWatched?: (videoId: string) => void;
  onNotify?: (msg: string, tone?: 'info' | 'success' | 'warn') => void;
  darkSurface?: boolean;
}

export const InlineOfflineVideoPlayer: React.FC<InlineOfflineVideoPlayerProps> = ({
  video,
  relatedLesson,
  onWatched,
  onNotify,
  darkSurface = false,
}) => {
  const isOnline = useOnlineStatus();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const manualBlobUrlRef = useRef<string | null>(null);

  const [cachedVideoBlobUrl, setCachedVideoBlobUrl] = useState<string | null>(null);
  const [activeCachedSourceLabel, setActiveCachedSourceLabel] = useState<string | null>(null);
  const [uploadedSrtText, setUploadedSrtText] = useState<string | undefined>(video.subtitleText);
  const [vaultIds, setVaultIds] = useState<Set<string>>(() => new Set());
  const [downloadingSource, setDownloadingSource] = useState<VideoSourceKind | 'legacy' | null>(null);
  const [downloadProgress, setDownloadProgress] = useState<number | null>(null);
  const [awaitingManualImportFor, setAwaitingManualImportFor] = useState<VideoSourceKind | null>(null);

  const [videoDurationSec, setVideoDurationSec] = useState(60);
  const [currentTimeSec, setCurrentTimeSec] = useState(0);
  const [subtitlesEnabled, setSubtitlesEnabled] = useState(true);
  const [showBilingualText, setShowBilingualText] = useState(false);
  const [storyboardPlaying, setStoryboardPlaying] = useState(false);

  const { aparatDirectUrl, youtubeDirectUrl } = useMemo(() => resolveDirectWatchUrls(video), [video]);
  const aparatCacheKey = video.aparatOffline?.blobId || `vid_cache_${video.id}_aparat`;
  const youtubeCacheKey = video.youtubeOffline?.blobId || `vid_cache_${video.id}_youtube`;
  const legacyCacheKey = `vid_cache_${video.id}`;

  const parsed = useMemo(() => {
    const primaryParsed = parseEmbedVideoUrl(video.url);
    if (primaryParsed.embedUrl || primaryParsed.directStreamUrl) return primaryParsed;
    if (aparatDirectUrl) {
      const aparatParsed = parseEmbedVideoUrl(aparatDirectUrl);
      if (aparatParsed.embedUrl) return aparatParsed;
    }
    if (youtubeDirectUrl) {
      const ytParsed = parseEmbedVideoUrl(youtubeDirectUrl);
      if (ytParsed.embedUrl) return ytParsed;
    }
    return primaryParsed;
  }, [video.url, aparatDirectUrl, youtubeDirectUrl]);

  const directMp4Url = useMemo(() => {
    const directParsed = video.directDownloadUrl ? parseEmbedVideoUrl(video.directDownloadUrl) : null;
    return directParsed?.directStreamUrl || parsed.directStreamUrl || null;
  }, [video.directDownloadUrl, parsed.directStreamUrl]);

  // Load cached MP4 (Aparat, YouTube, or uploaded/legacy MP4) & optional .srt/.vtt subtitle from IndexedDB
  useEffect(() => {
    let active = true;
    let createdBlobUrl: string | null = null;
    setCachedVideoBlobUrl(null);
    setActiveCachedSourceLabel(null);
    setCurrentTimeSec(0);
    setStoryboardPlaying(false);
    setDownloadProgress(null);
    setDownloadingSource(null);
    setAwaitingManualImportFor(null);

    const loadAssets = async () => {
      const ids = await listVaultFileIds();
      if (!active) return;
      setVaultIds(new Set(ids));

      const candidates: { key: string; label: string }[] = [
        { key: aparatCacheKey, label: 'نسخه آفلاین آپارات' },
        { key: youtubeCacheKey, label: 'نسخه آفلاین یوتیوب' },
        ...(video.fileBlobId ? [{ key: video.fileBlobId, label: 'فایل اختصاصی درس' }] : []),
        { key: legacyCacheKey, label: 'ویدیوی آفلاین ذخیره شده' },
      ];

      let foundStored: { blob: Blob; label: string } | null = null;
      for (const cand of candidates) {
        const stored = await getFileFromVault(cand.key);
        if (stored?.blob) {
          foundStored = { blob: stored.blob, label: cand.label };
          break;
        }
      }

      if (active && foundStored?.blob) {
        createdBlobUrl = URL.createObjectURL(foundStored.blob);
        setCachedVideoBlobUrl(createdBlobUrl);
        setActiveCachedSourceLabel(foundStored.label);
      } else if (active && isOnline && directMp4Url) {
        const res = await saveRemoteUrlToVault(
          legacyCacheKey,
          directMp4Url,
          `${video.id}.mp4`,
          'video/mp4'
        );
        if (active && res.ok) {
          const cached = await getFileFromVault(legacyCacheKey);
          if (active && cached?.blob) {
            createdBlobUrl = URL.createObjectURL(cached.blob);
            setCachedVideoBlobUrl(createdBlobUrl);
            setActiveCachedSourceLabel('ویدیوی MP4 آفلاین');
          }
        }
      }

      if (video.subtitleText) {
        if (active) setUploadedSrtText(video.subtitleText);
      } else if (video.subtitleBlobId) {
        const storedSub = await getFileFromVault(video.subtitleBlobId);
        if (active && storedSub?.blob) {
          const text = await storedSub.blob.text();
          if (active) setUploadedSrtText(text);
        }
      } else if (active) {
        setUploadedSrtText(undefined);
      }
    };

    void loadAssets();

    const handleVaultUpdate = () => {
      void listVaultFileIds().then((ids) => {
        if (active) setVaultIds(new Set(ids));
      });
    };
    window.addEventListener('icdl-vault-updated', handleVaultUpdate);

    return () => {
      active = false;
      window.removeEventListener('icdl-vault-updated', handleVaultUpdate);
      if (createdBlobUrl) {
        URL.revokeObjectURL(createdBlobUrl);
      }
      if (manualBlobUrlRef.current) {
        URL.revokeObjectURL(manualBlobUrlRef.current);
        manualBlobUrlRef.current = null;
      }
    };
  }, [
    video.id,
    video.fileBlobId,
    video.subtitleBlobId,
    video.subtitleText,
    aparatCacheKey,
    youtubeCacheKey,
    legacyCacheKey,
    directMp4Url,
    isOnline,
  ]);

  const subtitleCues = useMemo(
    () => buildSyncedSubtitleCues(video, videoDurationSec, uploadedSrtText),
    [video, videoDurationSec, uploadedSrtText]
  );

  const bilingualLines = useMemo(
    () => buildBilingualTrainingLines(video, relatedLesson),
    [video, relatedLesson]
  );

  const activeCueIndex = useMemo(() => {
    if (subtitleCues.length === 0) return -1;
    const found = subtitleCues.findIndex(
      (cue) => currentTimeSec >= cue.startSec && currentTimeSec < cue.endSec
    );
    if (found !== -1) return found;
    if (currentTimeSec >= subtitleCues[subtitleCues.length - 1].endSec) {
      return subtitleCues.length - 1;
    }
    return 0;
  }, [subtitleCues, currentTimeSec]);

  const activeCue = activeCueIndex >= 0 ? subtitleCues[activeCueIndex] : null;

  // Timed interactive storyboard playback when no MP4 stream is attached yet
  useEffect(() => {
    if (!storyboardPlaying || cachedVideoBlobUrl || directMp4Url) return;
    const timer = window.setInterval(() => {
      setCurrentTimeSec((prev) => {
        const next = prev + 0.5;
        if (next >= videoDurationSec) {
          setStoryboardPlaying(false);
          return 0;
        }
        return next;
      });
    }, 500);
    return () => window.clearInterval(timer);
  }, [storyboardPlaying, cachedVideoBlobUrl, directMp4Url, videoDurationSec]);

  const isAparatSavedOffline =
    vaultIds.has(aparatCacheKey) || vaultIds.has(`vid_cache_${video.id}_aparat`);
  const isYoutubeSavedOffline =
    vaultIds.has(youtubeCacheKey) || vaultIds.has(`vid_cache_${video.id}_youtube`);
  const isLegacyOrAdminSavedOffline = Boolean(
    (video.fileBlobId && vaultIds.has(video.fileBlobId)) || vaultIds.has(legacyCacheKey)
  );
  const isAnyVideoSavedInIndexedDb = Boolean(
    cachedVideoBlobUrl || isAparatSavedOffline || isYoutubeSavedOffline || isLegacyOrAdminSavedOffline
  );

  const activateCachedVaultKeyInPlayer = async (cacheKey: string, label: string): Promise<boolean> => {
    const stored = await getFileFromVault(cacheKey);
    if (!stored?.blob) return false;
    if (manualBlobUrlRef.current) {
      URL.revokeObjectURL(manualBlobUrlRef.current);
    }
    const nextBlobUrl = URL.createObjectURL(stored.blob);
    manualBlobUrlRef.current = nextBlobUrl;
    setCachedVideoBlobUrl(nextBlobUrl);
    setActiveCachedSourceLabel(label);
    return true;
  };

  const handleSourceOfflineDownload = async (source: VideoSourceKind) => {
    onWatched?.(video.id);
    const cacheKey = source === 'aparat' ? aparatCacheKey : youtubeCacheKey;
    const label = source === 'aparat' ? 'نسخه آفلاین آپارات' : 'نسخه آفلاین یوتیوب';
    const sourceUrl = source === 'aparat' ? aparatDirectUrl : youtubeDirectUrl;

    // 1. Already stored in IndexedDB for this source -> activate in in-app <video> player immediately
    if (vaultIds.has(cacheKey)) {
      const ok = await activateCachedVaultKeyInPlayer(cacheKey, label);
      if (ok) {
        onNotify?.('این ویدیو در حافظه آفلاین ذخیره شده و در پخش‌کننده برنامه آماده نمایش است.', 'success');
        return;
      }
    }

    if (!sourceUrl) return;

    setDownloadingSource(source);
    setDownloadProgress(10);

    try {
      // 2. If direct .mp4 URL (either sourceUrl itself or configured directMp4Url)
      const directCandidate = isDirectVideoFileUrl(sourceUrl)
        ? sourceUrl
        : isDirectVideoFileUrl(directMp4Url)
          ? directMp4Url!
          : await tryResolvePlayableMp4Url(source, sourceUrl);

      if (directCandidate) {
        setDownloadProgress(20);
        const res = await saveRemoteUrlToVault(
          cacheKey,
          directCandidate,
          `${video.id}-${source}.mp4`,
          'video/mp4',
          (pct) => setDownloadProgress(pct)
        );
        if (res.ok) {
          await activateCachedVaultKeyInPlayer(cacheKey, label);
          setVaultIds((prev) => new Set([...prev, cacheKey]));
          setAwaitingManualImportFor(null);
          setDownloadProgress(100);
          onNotify?.(
            'ویدیو با موفقیت دانلود و در حافظه آفلاین برنامه (IndexedDB) ذخیره شد!',
            'success'
          );
          return;
        }
      }

      // 3. Browser CORS or service limit prevented direct MP4 fetch -> open download helper link & activate local MP4 picker button
      const helperUrl = buildDirectDownloadHelperUrl(source, sourceUrl, directMp4Url);
      triggerExternalLinkSafely(helperUrl);
      setAwaitingManualImportFor(source);
      onNotify?.(
        'به دلیل محدودیت مرورگر در دریافت خودکار MP4، لینک دانلود مستقیم باز شد. پس از دانلود فایل، با دکمه «📂 افزودن فایل دانلودشده به حافظه آفلاین این درس» آن را در برنامه ذخیره کنید.',
        'info'
      );
    } finally {
      setDownloadingSource(null);
      setDownloadProgress(null);
    }
  };

  const handleManualVideoFileImport = async (
    source: VideoSourceKind,
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const cacheKey = source === 'aparat' ? aparatCacheKey : youtubeCacheKey;
    const label = source === 'aparat' ? 'نسخه آفلاین آپارات' : 'نسخه آفلاین یوتیوب';

    setDownloadingSource(source);
    setDownloadProgress(65);
    try {
      const saved = await saveFileToVaultWithId(cacheKey, file);
      if (!saved.persisted) {
        onNotify?.('ذخیره‌سازی فایل در حافظه آفلاین مرورگر با خطا مواجه شد.', 'warn');
        return;
      }
      await activateCachedVaultKeyInPlayer(cacheKey, label);
      setVaultIds((prev) => new Set([...prev, cacheKey]));
      setAwaitingManualImportFor(null);
      setDownloadProgress(100);
      onNotify?.(
        `فایل «${file.name}» با موفقیت در حافظه آفلاین این درس ذخیره شد و بدون اینترنت قابل پخش است.`,
        'success'
      );
    } finally {
      setDownloadingSource(null);
      setDownloadProgress(null);
    }
  };

  const handlePermanentDirectMp4Offline = async () => {
    onWatched?.(video.id);

    const primaryKey = video.fileBlobId || legacyCacheKey;
    const existing =
      (await getFileFromVault(primaryKey)) ||
      (video.fileBlobId ? await getFileFromVault(legacyCacheKey) : null);

    if (existing?.blob) {
      setDownloadingSource('legacy');
      setDownloadProgress(100);
      await downloadVaultFile(existing.id, `${video.id}.mp4`);
      setDownloadingSource(null);
      onNotify?.(
        'فایل ویدیو در حافظه آفلاین IndexedDB موجود است و یک نسخه نیز روی دستگاه ذخیره شد.',
        'success'
      );
      return;
    }

    if (directMp4Url) {
      setDownloadingSource('legacy');
      setDownloadProgress(5);
      const res = await saveRemoteUrlToVault(
        legacyCacheKey,
        directMp4Url,
        `${video.id}.mp4`,
        'video/mp4',
        (pct) => setDownloadProgress(pct)
      );
      setDownloadingSource(null);
      if (res.ok) {
        await activateCachedVaultKeyInPlayer(legacyCacheKey, 'ویدیوی MP4 آفلاین');
        setVaultIds((prev) => new Set([...prev, legacyCacheKey]));
        setDownloadProgress(100);
        onNotify?.('ویدیو با موفقیت دانلود و در حافظه آفلاین ذخیره شد!', 'success');
        return;
      }
    }

    const offlineScriptContent = [
      `عنوان آموزش: ${video.title}`,
      `منبع: ${video.provider} — ${video.channelName}`,
      '==========================================',
      'متن دوزبانه (انگلیسی + فارسی) و زیرنویس آفلاین:',
      '',
      ...bilingualLines.flatMap((line, i) => [
        `${toPersianDigits(i + 1)}. [EN] ${line.en}`,
        `   [FA] ${line.fa}`,
        '',
      ]),
    ].join('\n');

    const file = new File([offlineScriptContent], `${video.id}-offline-pack.txt`, {
      type: 'text/plain;charset=utf-8',
    });
    const saved = await saveFileToVault(file);
    if (saved.persisted) {
      setVaultIds((prev) => new Set([...prev, saved.id]));
    }
    downloadTextFile(`${video.id}-persian-offline.txt`, offlineScriptContent);
    onNotify?.(
      'فایل MP4 مستقیم برای این ویدیو ثبت نشده است؛ متن دوزبانه و زیرنویس فارسی به‌صورت آفلاین ذخیره و دانلود شد.',
      'info'
    );
  };

  const handleDownloadBilingualTxt = () => {
    const contentText = [
      video.title,
      `بخش: ${video.provider} — ${video.channelName}`,
      '========================================',
      ...bilingualLines.flatMap((line, idx) => [
        `${toPersianDigits(idx + 1)}. متن انگلیسی: ${line.en}`,
        `   ترجمه فارسی: ${line.fa}`,
        '',
      ]),
    ].join('\n');
    downloadTextFile(`${video.id}-bilingual-fa-en.txt`, contentText);
    onNotify?.('فایل متنی دوزبانه (راست‌به‌چپ) دانلود شد.', 'success');
  };

  const jumpCue = (delta: number) => {
    if (subtitleCues.length === 0) return;
    const nextIdx = Math.max(0, Math.min(subtitleCues.length - 1, activeCueIndex + delta));
    const targetTime = subtitleCues[nextIdx].startSec + 0.1;
    setCurrentTimeSec(targetTime);
    if (videoRef.current) {
      videoRef.current.currentTime = targetTime;
    }
  };

  const renderSourceDownloadRow = (
    source: VideoSourceKind,
    directUrl: string,
    isSavedOffline: boolean
  ) => {
    const isAparat = source === 'aparat';
    const isBusy = downloadingSource === source;
    const isAwaitingManualImport = awaitingManualImportFor === source;
    const cacheKey = isAparat ? aparatCacheKey : youtubeCacheKey;
    const sourceLabel = isAparat ? 'ویدیوی آپارات' : 'ویدیوی یوتیوب';

    return (
      <div
        key={source}
        className={`rounded-xl border p-3 space-y-2.5 ${
          darkSurface
            ? 'border-slate-700 bg-slate-900/75'
            : 'border-slate-200 bg-slate-50/75 dark:border-slate-800 dark:bg-slate-950/60'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={directUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => {
                if (!isOnline) {
                  e.preventDefault();
                  onNotify?.(
                    `برای مشاهده آنلاین ${sourceLabel}، به اینترنت متصل شوید یا از نسخه آفلاین ذخیره‌شده استفاده کنید.`,
                    'warn'
                  );
                } else {
                  onWatched?.(video.id);
                }
              }}
              className={`min-h-[40px] inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition ${
                isAparat ? 'bg-rose-600 hover:bg-rose-700' : 'bg-indigo-700 hover:bg-indigo-800'
              }`}
            >
              {isAparat ? <Film className="h-4 w-4 shrink-0" /> : <Tv className="h-4 w-4 shrink-0" />}
              <span>{sourceLabel}</span>
              <ExternalLink className="h-3.5 w-3.5 opacity-80 shrink-0" />
            </a>

            <button
              type="button"
              disabled={isBusy}
              onClick={() => void handleSourceOfflineDownload(source)}
              className={`min-h-[40px] inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition disabled:opacity-60 ${
                isSavedOffline
                  ? 'border border-emerald-500 bg-emerald-600 text-white hover:bg-emerald-700'
                  : 'border border-emerald-600/40 bg-emerald-50 text-emerald-950 hover:bg-emerald-100 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-200 dark:hover:bg-emerald-900/60'
              }`}
            >
              <HardDriveDownload className="h-4 w-4 shrink-0" />
              <span>
                {isBusy
                  ? downloadProgress !== null
                    ? `در حال ذخیره آفلاین... ${toPersianDigits(downloadProgress)}٪`
                    : 'در حال بررسی و دانلود MP4...'
                  : '📥 دانلود و ذخیره آفلاین در برنامه'}
              </span>
            </button>

            <label
              className={`min-h-[40px] inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                isAwaitingManualImport
                  ? 'border-amber-500 bg-amber-100 text-amber-950 ring-2 ring-amber-400/50 hover:bg-amber-200 dark:border-amber-500 dark:bg-amber-950/70 dark:text-amber-100'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              <FolderPlus className="h-4 w-4 shrink-0" />
              <span>📂 افزودن فایل دانلودشده به حافظه آفلاین این درس</span>
              <input
                type="file"
                accept="video/*,.mp4,.webm,.mkv,.m4v"
                onChange={(e) => void handleManualVideoFileImport(source, e)}
                className="hidden"
              />
            </label>
          </div>

          {isSavedOffline && (
            <button
              type="button"
              onClick={() => void activateCachedVaultKeyInPlayer(cacheKey, `نسخه آفلاین ${isAparat ? 'آپارات' : 'یوتیوب'}`)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>✅ ذخیره شده در حافظه آفلاین (آماده پخش بدون اینترنت)</span>
            </button>
          )}
        </div>

        {isAwaitingManualImport && (
          <div className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-[11px] leading-6 text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
            لینک دانلود مستقیم {sourceLabel} باز شد. پس از ذخیره شدن فایل ویدیو روی گوشی یا رایانه، دکمه{' '}
            <strong>«📂 افزودن فایل دانلودشده به حافظه آفلاین این درس»</strong> را بزنید تا برای همیشه در پخش‌کننده آفلاین برنامه ذخیره شود.
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-3">
      {(isAparatSavedOffline || isYoutubeSavedOffline) && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 p-2.5 dark:border-emerald-900/60 dark:bg-emerald-950/30">
          {isAparatSavedOffline && (
            <button
              type="button"
              onClick={() => {
                onWatched?.(video.id);
                const key = vaultIds.has(aparatCacheKey)
                  ? aparatCacheKey
                  : `vid_cache_${video.id}_aparat`;
                void activateCachedVaultKeyInPlayer(key, 'نسخه آفلاین آپارات');
              }}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                activeCachedSourceLabel === 'نسخه آفلاین آپارات'
                  ? 'bg-emerald-700 text-white shadow-sm'
                  : 'border border-pink-300 bg-white text-pink-800 hover:bg-pink-50 dark:border-pink-800 dark:bg-slate-900 dark:text-pink-200'
              }`}
            >
              <Play className="h-3.5 w-3.5 shrink-0" />
              <span>پخش آفلاین نسخه آپارات</span>
            </button>
          )}
          {isYoutubeSavedOffline && (
            <button
              type="button"
              onClick={() => {
                onWatched?.(video.id);
                const key = vaultIds.has(youtubeCacheKey)
                  ? youtubeCacheKey
                  : `vid_cache_${video.id}_youtube`;
                void activateCachedVaultKeyInPlayer(key, 'نسخه آفلاین یوتیوب');
              }}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                activeCachedSourceLabel === 'نسخه آفلاین یوتیوب'
                  ? 'bg-emerald-700 text-white shadow-sm'
                  : 'border border-red-300 bg-white text-red-800 hover:bg-red-50 dark:border-red-800 dark:bg-slate-900 dark:text-red-200'
              }`}
            >
              <Play className="h-3.5 w-3.5 shrink-0" />
              <span>پخش آفلاین نسخه یوتیوب</span>
            </button>
          )}
        </div>
      )}

      {/* 1. In-App Video Player Frame */}
      {cachedVideoBlobUrl ? (
        <div className="overflow-hidden rounded-xl border border-slate-800 bg-black">
          <video
            ref={videoRef}
            src={cachedVideoBlobUrl}
            controls
            playsInline
            onLoadedMetadata={(e) => {
              const dur = e.currentTarget.duration;
              if (Number.isFinite(dur) && dur > 0) setVideoDurationSec(dur);
            }}
            onTimeUpdate={(e) => setCurrentTimeSec(e.currentTarget.currentTime)}
            onPlay={() => onWatched?.(video.id)}
            className="aspect-video w-full max-h-[380px]"
          />
          {activeCachedSourceLabel && (
            <div className="flex items-center justify-between gap-2 bg-emerald-950/90 px-3 py-1.5 text-[11px] font-semibold text-emerald-200">
              <span>✅ در حال پخش از حافظه آفلاین برنامه ({activeCachedSourceLabel})</span>
            </div>
          )}
        </div>
      ) : isOnline && directMp4Url ? (
        <div className="overflow-hidden rounded-xl border border-slate-800 bg-black">
          <video
            ref={videoRef}
            src={directMp4Url}
            controls
            playsInline
            onLoadedMetadata={(e) => {
              const dur = e.currentTarget.duration;
              if (Number.isFinite(dur) && dur > 0) setVideoDurationSec(dur);
            }}
            onTimeUpdate={(e) => setCurrentTimeSec(e.currentTarget.currentTime)}
            onPlay={() => onWatched?.(video.id)}
            className="aspect-video w-full max-h-[380px]"
          />
        </div>
      ) : isOnline && parsed.embedUrl ? (
        <div className="aspect-video w-full overflow-hidden rounded-xl border border-slate-800 bg-black">
          <iframe
            src={parsed.embedUrl}
            title={video.title}
            className="h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950 text-white">
          <div className="relative aspect-video max-h-[320px] w-full bg-slate-900 flex items-center justify-center overflow-hidden">
            <ResilientImage
              imageKey={video.thumbnailKey || relatedLesson?.visualImageKey || 'office'}
              customImageUrl={relatedLesson?.customImageDataUrl}
              alt={video.title}
              className="h-full w-full object-contain opacity-90"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/35 to-slate-950/30 flex flex-col justify-between p-3 sm:p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900/90 px-2.5 py-1 text-[11px] font-semibold text-sky-300 border border-slate-700">
                  <VideoIcon className="h-3.5 w-3.5" />
                  <span>پخش‌کننده درون‌برنامه‌ای ({video.provider})</span>
                </span>
                <span className="rounded-lg bg-slate-900/90 px-2.5 py-1 text-[11px] text-slate-300 border border-slate-700">
                  {video.duration}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onWatched?.(video.id);
                    setStoryboardPlaying((p) => !p);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 px-3.5 py-2 text-xs font-semibold text-white shadow-md"
                >
                  {storyboardPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  <span>
                    {storyboardPlaying
                      ? 'توقف پخش زیرنویس و سناریو'
                      : 'پخش هماهنگ سناریوی آموزش و زیرنویس فارسی'}
                  </span>
                </button>
                <span className="text-[11px] text-slate-300 tabular-nums">
                  گام {toPersianDigits(Math.max(1, activeCueIndex + 1))} از{' '}
                  {toPersianDigits(Math.max(1, subtitleCues.length))}
                </span>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-800 bg-slate-900/95 px-3 py-2 text-[11px] text-slate-300">
            می‌توانید این ویدیوی آموزشی را مستقیماً از گزینه‌های زیر برای پخش آفلاین در برنامه ذخیره کنید یا از زیرنویس و سناریوی همین بخش استفاده نمایید.
          </div>
        </div>
      )}

      {/* 2. Dark High-Contrast Synchronized Persian Subtitle Bar */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setSubtitlesEnabled((s) => !s)}
            aria-pressed={subtitlesEnabled}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
              subtitlesEnabled
                ? 'border-amber-400 bg-amber-50 text-amber-950 dark:border-amber-600 dark:bg-amber-950/60 dark:text-amber-200'
                : 'border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            <Subtitles className="h-3.5 w-3.5" />
            <span>🔤 فعال/غیرفعال کردن زیرنویس فارسی</span>
          </button>

          {subtitlesEnabled && subtitleCues.length > 1 && (
            <div className="flex items-center gap-1 text-[11px]">
              <button
                type="button"
                onClick={() => jumpCue(-1)}
                disabled={activeCueIndex <= 0}
                className="inline-flex items-center gap-0.5 rounded-lg border border-slate-300 bg-white px-2 py-1 text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <ChevronRight className="h-3.5 w-3.5" />
                <span>جمله قبلی</span>
              </button>
              <button
                type="button"
                onClick={() => jumpCue(1)}
                disabled={activeCueIndex >= subtitleCues.length - 1}
                className="inline-flex items-center gap-0.5 rounded-lg border border-slate-300 bg-white px-2 py-1 text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <span>جمله بعدی</span>
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        {subtitlesEnabled && activeCue && (
          <div
            role="region"
            aria-label="نوار زیرنویس فارسی همگام"
            className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-center shadow-inner space-y-1"
          >
            <div className="text-[10px] font-semibold text-amber-400">
              زیرنویس فارسی همگام ({toPersianDigits(activeCueIndex + 1)} / {toPersianDigits(subtitleCues.length)})
              {uploadedSrtText ? ' · فایل زیرنویس اختصاصی' : ' · زیرنویس آفلاین هوشمند'}
            </div>
            <p className="text-xs sm:text-sm font-medium leading-7 text-white">{activeCue.text}</p>
          </div>
        )}
      </div>

      {/* 3. Direct Watch & Dual Offline Video Download Section (Both Aparat & YouTube + Direct MP4) */}
      <div
        className={`rounded-xl border p-3.5 space-y-3 ${
          darkSurface
            ? 'border-slate-700 bg-slate-800/70'
            : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
        }`}
      >
        {aparatDirectUrl && renderSourceDownloadRow('aparat', aparatDirectUrl, isAparatSavedOffline)}
        {youtubeDirectUrl && renderSourceDownloadRow('youtube', youtubeDirectUrl, isYoutubeSavedOffline)}

        <div className="flex flex-wrap items-center gap-2.5">
          {(directMp4Url || isLegacyOrAdminSavedOffline) && (
            <button
              type="button"
              disabled={downloadingSource === 'legacy'}
              onClick={() => void handlePermanentDirectMp4Offline()}
              className="min-h-[40px] inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-xs font-semibold text-white disabled:opacity-60 transition"
            >
              <HardDriveDownload className="h-4 w-4 shrink-0" />
              <span>
                {downloadingSource === 'legacy' && downloadProgress !== null
                  ? `در حال ذخیره در حافظه آفلاین... ${toPersianDigits(downloadProgress)}٪`
                  : '📥 دانلود و ذخیره آفلاین فایل MP4'}
              </span>
            </button>
          )}

          {directMp4Url && (
            <a
              href={directMp4Url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => {
                if (!isOnline) {
                  e.preventDefault();
                  onNotify?.(
                    'برای دانلود مستقیم فایل MP4 از نشانی منبع، لطفاً اینترنت دستگاه را وصل کنید.',
                    'warn'
                  );
                } else {
                  onWatched?.(video.id);
                }
              }}
              className="min-h-[40px] inline-flex items-center gap-2 rounded-xl bg-sky-700 hover:bg-sky-800 px-4 py-2 text-xs font-semibold text-white transition"
            >
              <ExternalLink className="h-4 w-4 shrink-0" />
              <span>🔗 باز کردن لینک مستقیم MP4</span>
            </a>
          )}

          {!aparatDirectUrl && !youtubeDirectUrl && !directMp4Url && !isLegacyOrAdminSavedOffline && (
            <button
              type="button"
              disabled={downloadingSource === 'legacy'}
              onClick={() => void handlePermanentDirectMp4Offline()}
              className="min-h-[40px] inline-flex items-center gap-2 rounded-xl border border-emerald-600/40 bg-emerald-50 hover:bg-emerald-100 px-3.5 py-2 text-xs font-semibold text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-200 dark:hover:bg-emerald-900/50 transition"
            >
              <HardDriveDownload className="h-4 w-4 shrink-0" />
              <span>📥 ذخیره متن و زیرنویس آفلاین</span>
            </button>
          )}

          {isAnyVideoSavedInIndexedDb && (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>✅ ذخیره شده در حافظه آفلاین (آماده پخش بدون اینترنت)</span>
            </span>
          )}
        </div>

        {downloadingSource !== null && downloadProgress !== null && (
          <div className="space-y-1">
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-200"
                style={{ width: `${Math.max(5, Math.min(100, downloadProgress))}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* 4. Bilingual Line-by-Line Toggle Button */}
      <div className="space-y-2.5">
        <button
          type="button"
          onClick={() => setShowBilingualText((v) => !v)}
          aria-expanded={showBilingualText}
          className={`min-h-[42px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition ${
            showBilingualText
              ? 'border-sky-600 bg-sky-700 text-white dark:border-sky-500 dark:bg-sky-600'
              : 'border-sky-300 bg-sky-50 text-sky-900 hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-200'
          }`}
        >
          <BookOpen className="h-4 w-4" />
          <span>📖 نمایش متن دوزبانه (انگلیسی + فارسی خط‌به‌خط)</span>
        </button>

        {showBilingualText && (
          <div
            className={`rounded-xl border p-4 space-y-3 ${
              darkSurface
                ? 'border-sky-800 bg-slate-950/90 text-slate-100'
                : 'border-sky-200 bg-white dark:border-sky-900 dark:bg-slate-900'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5 dark:border-slate-800">
              <div className="text-xs sm:text-sm font-bold text-sky-800 dark:text-sky-300">
                متن کامل دوزبانه خط‌به‌خط (۱۰۰٪ آفلاین)
              </div>
              <button
                type="button"
                onClick={handleDownloadBilingualTxt}
                className="inline-flex items-center gap-1 rounded-lg bg-sky-700 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-sky-800"
              >
                <Download className="h-3.5 w-3.5" />
                <span>دانلود متن دوزبانه (.txt راست‌به‌چپ)</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {bilingualLines.map((line, idx) => (
                <div
                  key={idx}
                  className={`rounded-xl border p-3 space-y-1.5 ${
                    darkSurface
                      ? 'border-slate-800 bg-slate-900/90'
                      : 'border-slate-100 bg-slate-50/80 dark:border-slate-800 dark:bg-slate-950/60'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-700 text-[10px] font-bold text-white">
                      {toPersianDigits(idx + 1)}
                    </span>
                    <p
                      dir="ltr"
                      className={`flex-1 text-left font-mono-code text-xs leading-6 ${
                        darkSurface ? 'text-sky-200' : 'text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {line.en}
                    </p>
                  </div>
                  <p
                    dir="rtl"
                    className={`pr-7 text-xs sm:text-sm font-medium leading-7 ${
                      darkSurface ? 'text-emerald-300' : 'text-sky-950 dark:text-sky-100'
                    }`}
                  >
                    {line.fa}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
