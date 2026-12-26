import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  CheckSquare,
  Download,
  ExternalLink,
  FileText,
  HardDriveDownload,
  Image as ImageIcon,
  Languages,
  Play,
  Search,
  Square,
  Video,
  Volume2,
  WifiOff,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import {
  downloadTextFile,
  downloadVaultFile,
  getFileFromVault,
  listVaultFileIds,
  saveRemoteUrlToVault,
} from '../services/fileVault';
import { getSmartVideoDownloadInfo } from '../services/storage';
import { DifficultyLevel, LibraryMediaItem, SkillModuleId, VideoResource } from '../types/icdl';
import { LEVEL_LABELS, toPersianDigits, translateEnglishTextOffline } from '../utils/assets';
import { HighlightText, OfflineCachedBadge, OfflineTranslateButton, ProgressBar, ResilientImage } from './CommonUI';
import { HorizontalPager } from './HorizontalPager';
import { InlineOfflineVideoPlayer } from './InlineOfflineVideoPlayer';

export const VideosView: React.FC = () => {
  const {
    content,
    learningRecord,
    selectedLibraryRequest,
    searchHighlightQuery,
    markVideoWatched,
    markLibraryMediaCachedOffline,
    notify,
  } = useApp();
  const isOnline = useOnlineStatus();
  const [librarySection, setLibrarySection] = useState<'videos' | 'offline_media'>('videos');
  const [searchQuery, setSearchQuery] = useState('');
  const [moduleFilter, setModuleFilter] = useState<SkillModuleId | 'all'>('all');
  const [levelFilter, setLevelFilter] = useState<DifficultyLevel | 'all'>('all');
  const [videoPage, setVideoPage] = useState(0);
  const [mediaPage, setMediaPage] = useState(0);

  useEffect(() => {
    if (!selectedLibraryRequest) return;
    setLibrarySection(selectedLibraryRequest.tab);
    setModuleFilter('all');
    setLevelFilter('all');
    setSearchQuery(selectedLibraryRequest.query || '');
    setMediaPage(0);
  }, [selectedLibraryRequest]);

  const [activePlayerVideo, setActivePlayerVideo] = useState<VideoResource | null>(null);
  const [showModalTranslation, setShowModalTranslation] = useState(true);
  const [translatedCardIds, setTranslatedCardIds] = useState<Record<string, boolean>>({});
  const [downloadingVideoId, setDownloadingVideoId] = useState<string | null>(null);

  const [activeMediaViewer, setActiveMediaViewer] = useState<{
    item: LibraryMediaItem;
    objectUrl: string | null;
  } | null>(null);
  const [downloadingMediaId, setDownloadingMediaId] = useState<string | null>(null);
  const [vaultFileIds, setVaultFileIds] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    const syncVaultIds = () => {
      void listVaultFileIds().then((ids) => setVaultFileIds(new Set(ids)));
    };
    syncVaultIds();
    window.addEventListener('icdl-vault-updated', syncVaultIds);
    return () => {
      window.removeEventListener('icdl-vault-updated', syncVaultIds);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (activeMediaViewer?.objectUrl?.startsWith('blob:')) {
        URL.revokeObjectURL(activeMediaViewer.objectUrl);
      }
    };
  }, [activeMediaViewer]);

  const filteredVideos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return content.videos.filter((v) => {
      if (moduleFilter !== 'all' && v.moduleId !== moduleFilter) return false;
      if (levelFilter !== 'all' && v.level !== levelFilter) return false;
      if (!q) return true;
      return (
        v.title.toLowerCase().includes(q) ||
        v.description.toLowerCase().includes(q) ||
        v.topic.toLowerCase().includes(q) ||
        v.channelName.toLowerCase().includes(q)
      );
    });
  }, [content.videos, searchQuery, moduleFilter, levelFilter]);

  const filteredLibraryMedia = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return (content.libraryMedia || []).filter((m) => {
      if (moduleFilter !== 'all' && m.moduleId !== moduleFilter) return false;
      if (levelFilter !== 'all' && m.level !== levelFilter) return false;
      if (!q) return true;
      return m.title.toLowerCase().includes(q) || m.description.toLowerCase().includes(q) || m.fileName.toLowerCase().includes(q);
    });
  }, [content.libraryMedia, searchQuery, moduleFilter, levelFilter]);

  if (!learningRecord) return null;

  const videoPageSize = 4;
  const totalVideoPages = Math.max(1, Math.ceil(filteredVideos.length / videoPageSize));
  const safeVideoPage = Math.min(videoPage, totalVideoPages - 1);
  const pagedVideos = filteredVideos.slice(safeVideoPage * videoPageSize, (safeVideoPage + 1) * videoPageSize);

  const mediaPageSize = 4;
  const totalMediaPages = Math.max(1, Math.ceil(filteredLibraryMedia.length / mediaPageSize));
  const safeMediaPage = Math.min(mediaPage, totalMediaPages - 1);
  const pagedMedia = filteredLibraryMedia.slice(safeMediaPage * mediaPageSize, (safeMediaPage + 1) * mediaPageSize);

  const isVideoCachedOffline = (video: VideoResource): boolean =>
    Boolean(
      (video.fileBlobId && vaultFileIds.has(video.fileBlobId)) ||
      (video.aparatOffline?.blobId && vaultFileIds.has(video.aparatOffline.blobId)) ||
      (video.youtubeOffline?.blobId && vaultFileIds.has(video.youtubeOffline.blobId)) ||
      vaultFileIds.has(`vid_cache_${video.id}`) ||
      vaultFileIds.has(`vid_cache_${video.id}_aparat`) ||
      vaultFileIds.has(`vid_cache_${video.id}_youtube`)
    );

  const isMediaCachedOffline = (item: LibraryMediaItem): boolean =>
    Boolean(
      (item.fileBlobId && vaultFileIds.has(item.fileBlobId)) ||
        vaultFileIds.has(`media_cache_${item.id}`) ||
        (learningRecord.offlineCachedMediaIds || []).includes(item.id)
    );

  const handleDirectVideoOpen = (video: VideoResource, revealTranslation = true) => {
    markVideoWatched(video.id);
    setShowModalTranslation(revealTranslation);
    setActivePlayerVideo(video);
  };

  const handleSmartVideoDownload = async (video: VideoResource) => {
    const info = getSmartVideoDownloadInfo(video);
    const safeName = `${video.id}.mp4`;

    if (info.kind === 'uploaded_blob' && video.fileBlobId) {
      const ok = await downloadVaultFile(video.fileBlobId, safeName);
      if (ok) {
        notify('ویدیو از حافظه آفلاین روی دستگاه شما ذخیره شد.', 'success');
      } else {
        notify('فایل ویدیوی آپلودشده در حافظه این مرورگر یافت نشد.', 'warn');
      }
      return;
    }

    const cached = await getFileFromVault(`vid_cache_${video.id}`);
    if (cached) {
      await downloadVaultFile(`vid_cache_${video.id}`, safeName);
      notify('ویدیو از حافظه آفلاین داخلی برنامه مجدداً روی دستگاه دانلود شد.', 'success');
      return;
    }

    if (info.kind === 'direct_mp4') {
      if (!isOnline) {
        notify(
          'این ویدیو هنوز در حافظه ذخیره نشده است. برای اولین بار به اینترنت وصل شوید تا برای همیشه آفلاین در دسترس شما قرار گیرد.',
          'warn'
        );
        return;
      }
      setDownloadingVideoId(video.id);
      const res = await saveRemoteUrlToVault(`vid_cache_${video.id}`, info.downloadHref, safeName, 'video/mp4');
      setDownloadingVideoId(null);
      if (res.ok) {
        await downloadVaultFile(`vid_cache_${video.id}`, safeName);
        notify('ویدیو با موفقیت در حافظه آفلاین (IndexedDB) ذخیره و دانلود شد.', 'success');
      } else {
        handleDirectVideoOpen(video, true);
        notify('پخش‌کننده درون‌برنامه‌ای باز شد؛ از داخل آن ذخیره آفلاین را تکمیل کنید.', 'info');
      }
      return;
    }

    handleDirectVideoOpen(video, true);
    notify('پخش‌کننده درون‌برنامه‌ای با زیرنویس فارسی و بسته دانلود آفلاین باز شد.', 'info');
  };

  const handleDownloadTranscript = (video: VideoResource) => {
    const paragraphs = video.transcriptParagraphs && video.transcriptParagraphs.length > 0
      ? video.transcriptParagraphs
      : [video.offlinePersianTranslation || translateEnglishTextOffline(video.englishOverview || video.description)];
    const body = [
      video.title,
      `منبع: ${video.provider} — ${video.channelName}`,
      `موضوع: ${video.topic}`,
      '----------------------------------------',
      ...paragraphs.map((p, i) => `${i + 1}. ${p}`),
    ].join('\n\n');
    downloadTextFile(`${video.id}-persian-transcript.txt`, body);
    notify('متن کامل ترجمه فارسی ویدیو با فرمت متنی دانلود شد.', 'success');
  };

  const handleDownloadOnceOffline = async (item: LibraryMediaItem) => {
    if (item.fileBlobId) {
      const stored = await getFileFromVault(item.fileBlobId);
      if (stored) {
        markLibraryMediaCachedOffline(item.id);
        notify('این فایل هم‌اکنون در حافظه آفلاین برنامه موجود است و بدون اینترنت باز می‌شود.', 'success');
        return;
      }
    }
    if (!item.remoteUrl) return;
    if (!isOnline) {
      notify(
        'این فایل هنوز در حافظه ذخیره نشده است. برای اولین بار به اینترنت وصل شوید تا برای همیشه آفلاین در دسترس شما قرار گیرد.',
        'warn'
      );
      return;
    }
    setDownloadingMediaId(item.id);
    const cacheId = `media_cache_${item.id}`;
    const res = await saveRemoteUrlToVault(cacheId, item.remoteUrl, item.fileName, item.mimeType);
    setDownloadingMediaId(null);
    if (res.ok) {
      markLibraryMediaCachedOffline(item.id);
      notify('فایل یک بار دانلود و در حافظه آفلاین ذخیره شد. از این پس بدون نیاز به اینترنت قابل استفاده است.', 'success');
    } else {
      notify(res.error || 'خطا در دانلود آفلاین فایل.', 'warn');
    }
  };

  const handleOpenMediaViewer = async (item: LibraryMediaItem) => {
    const vaultId = item.fileBlobId || `media_cache_${item.id}`;
    const stored = await getFileFromVault(vaultId);
    if (stored) {
      const url = URL.createObjectURL(stored.blob);
      setActiveMediaViewer({ item, objectUrl: url });
      return;
    }
    if (item.remoteUrl) {
      if (isOnline) {
        setDownloadingMediaId(item.id);
        const res = await saveRemoteUrlToVault(`media_cache_${item.id}`, item.remoteUrl, item.fileName, item.mimeType);
        setDownloadingMediaId(null);
        if (res.ok) {
          markLibraryMediaCachedOffline(item.id);
          const cached = await getFileFromVault(`media_cache_${item.id}`);
          if (cached) {
            setActiveMediaViewer({ item, objectUrl: URL.createObjectURL(cached.blob) });
            return;
          }
        }
        setActiveMediaViewer({ item, objectUrl: item.remoteUrl });
      } else {
        notify('این فایل هنوز دانلود نشده و اکنون آفلاین هستید. یک بار با اینترنت دانلود کنید تا برای همیشه آفلاین بماند.', 'warn');
      }
    } else {
      notify('فایل محلی در حافظه مرورگر یافت نشد.', 'warn');
    }
  };

  const renderMediaIcon = (t: LibraryMediaItem['mediaType']) => {
    if (t === 'video') return <Video className="w-5 h-5 text-sky-700 dark:text-sky-400" />;
    if (t === 'audio') return <Volume2 className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />;
    if (t === 'pdf') return <FileText className="w-5 h-5 text-rose-600 dark:text-rose-400" />;
    return <ImageIcon className="w-5 h-5 text-amber-600 dark:text-amber-400" />;
  };

  const mediaTypeLabel = (t: LibraryMediaItem['mediaType']) =>
    t === 'video' ? 'ویدیو' : t === 'audio' ? 'فایل صوتی / ویس' : t === 'pdf' ? 'جزوه PDF' : 'تصویر آموزشی';

  const getVideoTranscriptLines = (video: VideoResource): string[] => {
    if (video.transcriptParagraphs && video.transcriptParagraphs.length > 0) {
      return video.transcriptParagraphs;
    }
    return [
      video.offlinePersianTranslation ||
        translateEnglishTextOffline(video.englishOverview || video.description),
    ];
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            کتابخانه ویدیوها و فایل‌های آموزشی آفلاین
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            پخش مستقیم ویدیوهای سرفصل با زیرنویس و ترجمه کامل فارسی آفلاین + دانلود مستقیم یا هدایت هوشمند ذخیره‌سازی
          </p>
        </div>

        <div className="flex gap-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 p-1">
          <button
            type="button"
            onClick={() => setLibrarySection('videos')}
            className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold ${
              librarySection === 'videos'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            ویدیوهای سرفصل ({toPersianDigits(content.videos.length)})
          </button>
          <button
            type="button"
            onClick={() => setLibrarySection('offline_media')}
            className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold ${
              librarySection === 'offline_media'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            بسته فایل‌های تکمیلی (آفلاین) ({toPersianDigits((content.libraryMedia || []).length)})
          </button>
        </div>
      </div>

      {!isOnline && (
        <div className="flex items-center gap-3 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
          <WifiOff className="h-5 w-5 shrink-0" />
          <span>
            حالت آفلاین فعال است — ترجمه کامل فارسی تمام ویدیوهای آموزشی، فایل‌های ذخیره‌شده در حافظه آفلاین (IndexedDB) و بسته فایل‌های تکمیلی بدون اینترنت قابل استفاده هستند.
          </span>
        </div>
      )}

      {/* Search & Filters */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
        <div className="relative md:col-span-5">
          <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setVideoPage(0);
              setMediaPage(0);
            }}
            placeholder="جستجو بر اساس عنوان، موضوع یا نام فایل..."
            className="w-full min-h-[42px] rounded-xl border border-slate-300 bg-white py-2 pr-9 pl-3 text-sm text-slate-900 focus:border-sky-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </div>
        <select
          value={moduleFilter}
          onChange={(e) => {
            setModuleFilter(e.target.value as SkillModuleId | 'all');
            setVideoPage(0);
            setMediaPage(0);
          }}
          className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white md:col-span-4"
        >
          <option value="all">همه هفت مهارت</option>
          {content.modules.map((m) => (
            <option key={m.id} value={m.id}>
              مهارت {toPersianDigits(m.order)}: {m.title}
            </option>
          ))}
        </select>
        <select
          value={levelFilter}
          onChange={(e) => {
            setLevelFilter(e.target.value as DifficultyLevel | 'all');
            setVideoPage(0);
            setMediaPage(0);
          }}
          className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white md:col-span-3"
        >
          <option value="all">همه سطوح دشواری</option>
          <option value="beginner">مبتدی</option>
          <option value="intermediate">متوسط</option>
          <option value="advanced">حرفه‌ای</option>
        </select>
      </div>

      {/* SECTION A: VIDEOS PAGINATED HORIZONTALLY */}
      {librarySection === 'videos' ? (
        filteredVideos.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
            ویدیویی با این فیلتر یافت نشد.
          </div>
        ) : (
          <HorizontalPager
            pages={Array.from({ length: totalVideoPages }, (_, i) => ({
              id: `vid-p-${i}`,
              label: `صفحه ${toPersianDigits(i + 1)}`,
            }))}
            currentIndex={safeVideoPage}
            onChangeIndex={setVideoPage}
            prevLabel="ویدیوهای قبلی"
            nextLabel="ویدیوهای بعدی"
          >
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {pagedVideos.map((video) => {
                const mod = content.modules.find((m) => m.id === video.moduleId);
                const watched = learningRecord.watchedVideoIds.includes(video.id);
                const isVideoCached = isVideoCachedOffline(video);
                const dlInfo = getSmartVideoDownloadInfo(video);
                const isDownloading = downloadingVideoId === video.id;

                const isCardTranslated = Boolean(translatedCardIds[video.id]);
                const toggleCardTranslation = () =>
                  setTranslatedCardIds((prev) => ({ ...prev, [video.id]: !isCardTranslated }));

                return (
                  <article
                    key={video.id}
                    className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div>
                      <div className="relative h-44 overflow-hidden bg-slate-100 dark:bg-slate-950">
                        <ResilientImage
                          imageKey={video.thumbnailKey}
                          alt={video.title}
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent px-4 py-2 text-xs text-white">
                          {isCardTranslated ? translateEnglishTextOffline(video.provider) : video.provider} · {video.duration}
                        </div>
                      </div>
                      <div className="p-4 space-y-2">
                        {video.englishOverview && (
                          <div className="flex flex-wrap items-center justify-between gap-2 pb-1 border-b border-slate-100 dark:border-slate-800">
                            <span className="text-[11px] font-bold text-sky-700 dark:text-sky-400">
                              خلاصه موضوع ویدیو (قابل ترجمه آفلاین)
                            </span>
                            <OfflineTranslateButton
                              isTranslated={isCardTranslated}
                              onToggle={toggleCardTranslation}
                              compact
                            />
                          </div>
                        )}
                        <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                          <span>{mod?.softwareName}</span>
                          <span aria-hidden="true">·</span>
                          <span>{LEVEL_LABELS[video.level]}</span>
                          {watched && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-semibold text-emerald-700 dark:text-emerald-400">مشاهده‌شده ✓</span>
                            </>
                          )}
                          {isVideoCached && <OfflineCachedBadge />}
                        </div>
                        <h2 className="text-sm font-bold leading-6 text-slate-900 dark:text-white">{video.title}</h2>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          منبع:{' '}
                          {isCardTranslated ? translateEnglishTextOffline(video.channelName) : video.channelName}{' '}
                          · موضوع: {video.topic}
                        </div>
                        <p className="text-xs leading-6 text-slate-600 dark:text-slate-400">{video.description}</p>
                        {video.englishOverview && (
                          isCardTranslated ? (
                            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-2.5 text-xs leading-6 text-emerald-950 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-100 space-y-1">
                              <div className="font-bold text-emerald-800 dark:text-emerald-300">
                                ترجمه فارسی آفلاین:
                              </div>
                              <p>{translateEnglishTextOffline(video.englishOverview)}</p>
                            </div>
                          ) : (
                            <div
                              dir="ltr"
                              className="rounded-lg bg-slate-50 p-2 text-[11px] font-mono-code leading-5 text-slate-600 dark:bg-slate-800/70 dark:text-slate-300"
                            >
                              {video.englishOverview}
                            </div>
                          )
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 border-t border-slate-100 px-4 py-3 dark:border-slate-800">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleDirectVideoOpen(video, true)}
                          className="flex-1 min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-sky-700 px-3 py-2 text-xs font-semibold text-white hover:bg-sky-800 whitespace-nowrap"
                        >
                          <Play className="h-3.5 w-3.5" />
                          <span>پخش داخلی + ترجمه فارسی</span>
                        </button>
                        <button
                          type="button"
                          disabled={isDownloading}
                          onClick={() => void handleSmartVideoDownload(video)}
                          className="flex-1 min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50 whitespace-nowrap"
                        >
                          <HardDriveDownload className="h-3.5 w-3.5" />
                          <span>{isDownloading ? 'در حال ذخیره...' : dlInfo.label}</span>
                        </button>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        <button
                          type="button"
                          onClick={() => handleDirectVideoOpen(video, true)}
                          className="inline-flex items-center gap-1 text-sky-700 dark:text-sky-400 font-medium hover:underline"
                        >
                          <Languages className="h-3.5 w-3.5" />
                          <span>متن کامل ترجمه فارسی و زیرنویس (آفلاین)</span>
                        </button>
                        <a
                          href={video.directDownloadUrl || video.aparatUrl || video.youtubeUrl || video.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => {
                            if (!isOnline && !isVideoCached) {
                              e.preventDefault();
                              notify(
                                'برای مشاهده و دانلود مستقیم از منبع اصلی، لطفاً اینترنت دستگاه را وصل کنید.',
                                'warn'
                              );
                            } else {
                              markVideoWatched(video.id);
                            }
                          }}
                          className="inline-flex items-center gap-1 text-slate-600 hover:text-sky-700 hover:underline dark:text-slate-300"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          <span>مشاهده و دانلود از منبع اصلی</span>
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </HorizontalPager>
        )
      ) : (
        /* SECTION B: ADMIN-UPLOADED OFFLINE MEDIA (VIDEO, IMAGE, PDF, VOICE/AUDIO) */
        filteredLibraryMedia.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 space-y-2">
            <p className="font-semibold text-slate-700 dark:text-slate-200">
              هنوز فایل آموزشی تکمیلی (ویدیو، تصویر، جزوه PDF یا فایل صوتی/ویس) در کتابخانه آفلاین ثبت نشده است.
            </p>
            <p className="text-xs">
              فایل‌های آموزشی تکمیلی پس از انتشار در به‌روزرسانی‌های برنامه اینجا نمایش داده می‌شوند تا مهارت‌جویان یک بار دریافت کرده و همیشه آفلاین استفاده کنند.
            </p>
          </div>
        ) : (
          <HorizontalPager
            pages={Array.from({ length: totalMediaPages }, (_, i) => ({
              id: `med-p-${i}`,
              label: `صفحه ${toPersianDigits(i + 1)}`,
            }))}
            currentIndex={safeMediaPage}
            onChangeIndex={setMediaPage}
            prevLabel="فایل‌های قبلی"
            nextLabel="فایل‌های بعدی"
          >
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {pagedMedia.map((item) => {
                const mod = content.modules.find((m) => m.id === item.moduleId);
                const isCached = isMediaCachedOffline(item);
                const isDownloading = downloadingMediaId === item.id;

                return (
                  <article
                    key={item.id}
                    className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div className="h-10 w-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                            {renderMediaIcon(item.mediaType)}
                          </div>
                          <div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">
                              {mediaTypeLabel(item.mediaType)} · {mod?.softwareName} · {LEVEL_LABELS[item.level]}
                            </div>
                            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                              <HighlightText text={item.title} query={searchQuery.trim() || searchHighlightQuery} />
                            </h3>
                          </div>
                        </div>
                        {isCached && <OfflineCachedBadge />}
                      </div>
                      <p className="text-xs leading-6 text-slate-600 dark:text-slate-300">
                        <HighlightText text={item.description} query={searchQuery.trim() || searchHighlightQuery} />
                      </p>
                      <div className="text-[11px] text-slate-400 font-mono-code">
                        <HighlightText text={item.fileName} query={searchQuery.trim() || searchHighlightQuery} />{' '}
                        {item.fileSize > 0 ? `(${toPersianDigits(Math.round(item.fileSize / 1024))} KB)` : ''}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800 pt-3">
                      <button
                        type="button"
                        onClick={() => void handleOpenMediaViewer(item)}
                        className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl bg-sky-700 hover:bg-sky-800 px-3.5 py-2 text-xs font-semibold text-white"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>باز کردن / پخش</span>
                      </button>

                      <div className="flex items-center gap-2">
                        {!isCached && item.remoteUrl && (
                          <button
                            type="button"
                            disabled={isDownloading}
                            onClick={() => void handleDownloadOnceOffline(item)}
                            className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
                          >
                            <HardDriveDownload className="w-3.5 h-3.5" />
                            <span>{isDownloading ? 'در حال ذخیره...' : 'ذخیره یک‌باره آفلاین'}</span>
                          </button>
                        )}
                        {item.fileBlobId && (
                          <button
                            type="button"
                            onClick={() => void downloadVaultFile(item.fileBlobId!, item.fileName)}
                            className="min-h-[40px] inline-flex items-center gap-1 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>دانلود فایل</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </HorizontalPager>
        )
      )}

      {/* In-App Offline Video Player Modal (Subtitles + Bilingual Reader + IndexedDB Download, Zero External Redirects) */}
      {activePlayerVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 sm:p-4">
          <div className="w-full max-w-3xl overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 text-white shadow-2xl flex flex-col max-h-[92vh]">
            <div className="flex items-center justify-between gap-4 border-b border-slate-800 px-4 sm:px-5 py-3 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <div className="truncate text-sm font-bold">{activePlayerVideo.title}</div>
                {isVideoCachedOffline(activePlayerVideo) && <OfflineCachedBadge />}
              </div>
              <button
                type="button"
                onClick={() => setActivePlayerVideo(null)}
                aria-label="بستن"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-4 sm:p-5 space-y-4 bg-slate-900 overflow-y-auto">
              <InlineOfflineVideoPlayer
                video={activePlayerVideo}
                relatedLesson={content.lessons.find(
                  (l) => l.id === activePlayerVideo.lessonId || l.videoId === activePlayerVideo.id
                )}
                onWatched={markVideoWatched}
                onNotify={notify}
                darkSurface
              />

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-3">
                <span className="text-xs text-sky-300 font-semibold">
                  منبع:{' '}
                  {showModalTranslation
                    ? `${translateEnglishTextOffline(activePlayerVideo.provider)} · ${translateEnglishTextOffline(activePlayerVideo.channelName)}`
                    : `${activePlayerVideo.provider} · ${activePlayerVideo.channelName}`}
                </span>
                <OfflineTranslateButton
                  isTranslated={showModalTranslation}
                  onToggle={() => setShowModalTranslation((v) => !v)}
                  compact
                />
              </div>

              {activePlayerVideo.englishOverview && (
                showModalTranslation ? (
                  <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-800 text-xs sm:text-sm leading-7 text-emerald-100">
                    <strong className="block text-emerald-300 mb-1">ترجمه فارسی آفلاین خلاصه آموزش:</strong>
                    {translateEnglishTextOffline(activePlayerVideo.englishOverview)}
                  </div>
                ) : (
                  <div dir="ltr" className="p-3 rounded-xl bg-slate-800 text-xs font-mono-code text-slate-200">
                    {activePlayerVideo.englishOverview}
                  </div>
                )
              )}

              {showModalTranslation && (
                <div className="p-3.5 rounded-xl bg-sky-950/60 border border-sky-800 text-xs sm:text-sm leading-7 text-sky-100 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <strong>متن کامل ترجمه فارسی ویدیو (قابل استفاده در حالت آفلاین):</strong>
                    <button
                      type="button"
                      onClick={() => handleDownloadTranscript(activePlayerVideo)}
                      className="inline-flex items-center gap-1 rounded-lg bg-sky-800/80 hover:bg-sky-700 px-2.5 py-1 text-[11px] font-medium text-white"
                    >
                      <Download className="w-3 h-3" />
                      <span>ذخیره متن ترجمه (TXT)</span>
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    {getVideoTranscriptLines(activePlayerVideo).map((para, i) => (
                      <p key={i}>
                        <span className="font-bold text-sky-300">{toPersianDigits(i + 1)}. </span>
                        {para}
                      </p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Offline Uploaded Media Player / Viewer Modal (Video / Voice / Image / PDF) */}
      {activeMediaViewer && activeMediaViewer.objectUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4">
          <div className="w-full max-w-3xl overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 text-white shadow-2xl">
            <div className="flex items-center justify-between gap-4 border-b border-slate-800 px-5 py-3">
              <div className="truncate text-sm font-bold">{activeMediaViewer.item.title}</div>
              <button
                type="button"
                onClick={() => setActiveMediaViewer(null)}
                aria-label="بستن"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-4 bg-black flex flex-col items-center justify-center">
              {activeMediaViewer.item.mediaType === 'video' && (
                <video src={activeMediaViewer.objectUrl} controls autoPlay className="w-full max-h-[65vh] rounded-lg" />
              )}
              {activeMediaViewer.item.mediaType === 'audio' && (
                <div className="w-full p-6 rounded-xl bg-slate-900 space-y-3">
                  <div className="text-xs text-emerald-300 text-center">پخش فایل صوتی / ویس آموزشی (آفلاین)</div>
                  <audio src={activeMediaViewer.objectUrl} controls autoPlay className="w-full" />
                </div>
              )}
              {activeMediaViewer.item.mediaType === 'image' && (
                <img
                  src={activeMediaViewer.objectUrl}
                  alt={activeMediaViewer.item.title}
                  className="max-h-[70vh] w-auto rounded-lg object-contain"
                />
              )}
              {activeMediaViewer.item.mediaType === 'pdf' && (
                <iframe
                  src={activeMediaViewer.objectUrl}
                  title={activeMediaViewer.item.title}
                  className="w-full h-[70vh] bg-white rounded-lg"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const ExercisesView: React.FC = () => {
  const { content, learningRecord, toggleExerciseStep, setActiveSection, openSimulator } = useApp();
  const [selectedModuleId, setSelectedModuleId] = useState<SkillModuleId>(
    content.modules[0]?.id || 'computer-essentials'
  );
  const [exerciseIndex, setExerciseIndex] = useState(0);
  const [gridPage, setGridPage] = useState(0);
  const [showStepGuide, setShowStepGuide] = useState(false);

  if (!learningRecord) return null;

  const moduleExercises = content.exercises.filter((e) => e.moduleId === selectedModuleId);
  const safeIndex = Math.min(exerciseIndex, Math.max(0, moduleExercises.length - 1));
  const currentExercise = moduleExercises[safeIndex];
  const currentMod = content.modules.find((m) => m.id === selectedModuleId);

  const PAGE_SIZE = 25;
  const totalGridPages = Math.max(1, Math.ceil(moduleExercises.length / PAGE_SIZE));
  const safeGridPage = Math.min(gridPage, totalGridPages - 1);
  const pageStart = safeGridPage * PAGE_SIZE;
  const pageItems = moduleExercises.slice(pageStart, pageStart + PAGE_SIZE);

  const completedInModule = moduleExercises.filter((ex) =>
    learningRecord.completedExerciseIds.includes(ex.id)
  ).length;
  const modulePercent =
    moduleExercises.length > 0
      ? Math.round((completedInModule / moduleExercises.length) * 100)
      : 0;

  const selectModule = (modId: SkillModuleId) => {
    setSelectedModuleId(modId);
    setExerciseIndex(0);
    setGridPage(0);
    setShowStepGuide(false);
  };

  const selectExerciseAt = (idx: number) => {
    const clamped = Math.max(0, Math.min(idx, Math.max(0, moduleExercises.length - 1)));
    setExerciseIndex(clamped);
    setGridPage(Math.floor(clamped / PAGE_SIZE));
    setShowStepGuide(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            تمرین‌های عملی دنیای واقعی (آماده‌سازی قبل از آزمون)
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            تمرین‌های گام‌به‌گام و کاربردی هر مهارت از سطح ساده تا پیشرفته همراه با فایل نمونه آفلاین و چک‌لیست تعاملی
          </p>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2 text-xs font-semibold text-emerald-900 tabular-nums dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200">
          پیشرفت این فصل: {toPersianDigits(completedInModule)} از {toPersianDigits(moduleExercises.length)} تمرین انجام شد ({toPersianDigits(modulePercent)}٪)
        </div>
      </div>

      {/* راهنمای آماده‌سازی پیش از آزمون */}
      <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs font-medium leading-6 text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
        توصیه می‌شود ابتدا این ۵۰ تمرین عملی را گام‌به‌گام انجام دهید تا مهارت شما تثبیت شود و سپس در بخش آزمون‌های عملی و چهارگزینه‌ای شرکت کنید.
      </div>

      {/* تب‌های انتخاب فصل (۷ مهارت ICDL) */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
        {content.modules.map((m) => {
          const modList = content.exercises.filter((e) => e.moduleId === m.id);
          const doneCount = modList.filter((e) =>
            learningRecord.completedExerciseIds.includes(e.id)
          ).length;
          const active = m.id === selectedModuleId;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => selectModule(m.id)}
              className={`rounded-xl border px-3 py-2.5 text-right transition ${
                active
                  ? 'border-sky-600 bg-sky-600 text-white shadow-sm dark:border-sky-500 dark:bg-sky-600'
                  : 'border-slate-200 bg-white text-slate-800 hover:border-sky-300 hover:bg-sky-50/50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-sky-700'
              }`}
            >
              <div className="flex items-center justify-between gap-1 text-[11px] font-bold">
                <span>فصل {toPersianDigits(m.order)}</span>
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[10px] tabular-nums ${
                    active
                      ? 'bg-white/20 text-white'
                      : doneCount === modList.length && modList.length > 0
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {toPersianDigits(doneCount)}/{toPersianDigits(modList.length)}
                </span>
              </div>
              <div className={`mt-1 truncate text-xs font-medium ${active ? 'text-sky-50' : 'text-slate-600 dark:text-slate-400'}`}>
                {m.softwareName}
              </div>
            </button>
          );
        })}
      </div>

      {/* منوی انتخاب شماره تمرین (۱ تا ۵۰) */}
      {moduleExercises.length > 0 && (
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-[240px] flex-1 flex-wrap items-center gap-2">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200 whitespace-nowrap">
                انتخاب تمرین ({currentMod?.softwareName}):
              </label>
              <select
                value={safeIndex}
                onChange={(e) => selectExerciseAt(Number(e.target.value))}
                className="min-h-[40px] min-w-[220px] flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-900 focus:border-sky-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                {moduleExercises.map((ex, idx) => {
                  const done = learningRecord.completedExerciseIds.includes(ex.id);
                  return (
                    <option key={ex.id} value={idx}>
                      {done ? '✅ ' : ''}تمرین {toPersianDigits(idx + 1)}: {ex.title}
                      {done ? ' (انجام شد)' : ''}
                    </option>
                  );
                })}
              </select>
            </div>

            {totalGridPages > 1 && (
              <div className="flex items-center gap-1.5">
                {Array.from({ length: totalGridPages }).map((_, p) => {
                  const startNum = p * PAGE_SIZE + 1;
                  const endNum = Math.min(moduleExercises.length, (p + 1) * PAGE_SIZE);
                  const active = p === safeGridPage;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setGridPage(p)}
                      className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold tabular-nums transition ${
                        active
                          ? 'border-sky-600 bg-sky-50 text-sky-800 dark:border-sky-500 dark:bg-sky-950/60 dark:text-sky-200'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                      }`}
                    >
                      {toPersianDigits(startNum)} تا {toPersianDigits(endNum)}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <ProgressBar percent={modulePercent} />

          <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-10 xl:grid-cols-[repeat(25,minmax(0,1fr))]">
            {pageItems.map((ex, offset) => {
              const idx = pageStart + offset;
              const isActive = idx === safeIndex;
              const isDone = learningRecord.completedExerciseIds.includes(ex.id);
              return (
                <button
                  key={ex.id}
                  type="button"
                  title={`${ex.title}${isDone ? ' — انجام شده' : ''}`}
                  onClick={() => selectExerciseAt(idx)}
                  className={`flex h-9 items-center justify-center rounded-lg border text-xs font-bold tabular-nums transition ${
                    isActive
                      ? 'border-sky-700 bg-sky-700 text-white shadow-sm dark:border-sky-500 dark:bg-sky-600'
                      : isDone
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-sky-300 hover:bg-sky-50/50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300'
                  }`}
                >
                  {isDone && !isActive ? `✓${toPersianDigits(idx + 1)}` : toPersianDigits(idx + 1)}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {currentExercise && (() => {
        const mod = content.modules.find((m) => m.id === currentExercise.moduleId);
        const doneSteps = learningRecord.completedExerciseSteps[currentExercise.id] || [];
        const pct = Math.round((doneSteps.length / Math.max(1, currentExercise.requiredSteps.length)) * 100);
        const isCompleted = learningRecord.completedExerciseIds.includes(currentExercise.id);

        return (
          <article className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
              <div className="max-w-3xl">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-bold text-sky-700 dark:text-sky-400">
                    تمرین {toPersianDigits(safeIndex + 1)} از {toPersianDigits(moduleExercises.length)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{mod?.title}</span>
                  <span aria-hidden="true">·</span>
                  <span>نرم‌افزار: {currentExercise.softwareTarget}</span>
                  <span aria-hidden="true">·</span>
                  <span>سطح {LEVEL_LABELS[currentExercise.level]}</span>
                  {isCompleted && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                      ✅ تمرین انجام شد
                    </span>
                  )}
                </div>
                <h2 className="mt-1.5 text-lg font-bold text-slate-900 dark:text-white">
                  {currentExercise.title}
                </h2>
                <p className="mt-1.5 text-xs sm:text-sm leading-7 text-slate-600 dark:text-slate-300">
                  {currentExercise.description}
                </p>
              </div>
              <div className="min-w-[155px] text-left">
                <div className="text-xs font-semibold tabular-nums text-slate-700 dark:text-slate-300">
                  {isCompleted ? (
                    <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="h-4 w-4" />
                      تمرین انجام شد ({toPersianDigits(100)}٪)
                    </span>
                  ) : (
                    <span>پیشرفت مراحل: {toPersianDigits(pct)}٪</span>
                  )}
                </div>
                <div className="mt-1.5">
                  <ProgressBar percent={pct} />
                </div>
              </div>
            </div>

            {/* دکمه راهنمای گام‌به‌گام و شبیه‌ساز کامپیوتر */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    openSimulator({
                      source: 'exercise',
                      moduleId: currentExercise.moduleId,
                      itemId: currentExercise.id,
                      title: currentExercise.title,
                      description: currentExercise.description,
                      steps: currentExercise.requiredSteps,
                      expectedResult: currentExercise.expectedResult,
                    })
                  }
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-sky-700 px-3.5 py-1.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500"
                >
                  <span>🖥️ انجام در شبیه‌ساز کامپیوتر</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowStepGuide((prev) => !prev)}
                  className="inline-flex min-h-[38px] items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-1.5 text-xs font-bold text-indigo-900 transition hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-200"
                >
                  <span>{showStepGuide ? 'بستن راهنمای گام‌به‌گام' : '📘 نمایش راهنمای گام‌به‌گام انجام تمرین'}</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safeIndex <= 0}
                  onClick={() => selectExerciseAt(safeIndex - 1)}
                  className="min-h-[38px] rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  تمرین قبلی
                </button>
                <button
                  type="button"
                  disabled={safeIndex >= moduleExercises.length - 1}
                  onClick={() => selectExerciseAt(safeIndex + 1)}
                  className="min-h-[38px] rounded-xl bg-sky-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-sky-800 disabled:opacity-40 dark:bg-sky-600"
                >
                  تمرین بعدی
                </button>
              </div>
            </div>

            {showStepGuide && (
              <div className="mt-3 space-y-2 rounded-xl border border-indigo-200 bg-indigo-50/50 p-4 text-xs leading-6 text-indigo-950 dark:border-indigo-900/70 dark:bg-indigo-950/25 dark:text-indigo-200">
                <div className="font-bold">راهنمای گام‌به‌گام و نکته اجرایی:</div>
                <ol className="list-decimal space-y-1.5 pr-5">
                  {currentExercise.requiredSteps.map((step, idx) => (
                    <li key={idx}>{step}</li>
                  ))}
                </ol>
                <div className="mt-2 border-t border-indigo-200/80 pt-2 text-[11px] dark:border-indigo-900/60">
                  <strong>خروجی سالم مورد انتظار:</strong> {currentExercise.expectedResult}
                </div>
              </div>
            )}

            <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-7">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  مراحل انجام تمرین (چک‌لیست تعاملی)
                </h3>
                <div className="space-y-2">
                  {currentExercise.requiredSteps.map((step, idx) => {
                    const checked = doneSteps.includes(idx);
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() =>
                          toggleExerciseStep(
                            currentExercise.id,
                            idx,
                            currentExercise.requiredSteps.length
                          )
                        }
                        className={`flex w-full items-start gap-2.5 rounded-xl border p-3 text-right text-xs leading-6 transition ${
                          checked
                            ? 'border-emerald-200 bg-emerald-50/50 text-emerald-950 dark:border-emerald-900/60 dark:bg-emerald-950/20 dark:text-emerald-200'
                            : 'border-slate-200 bg-slate-50/50 text-slate-700 hover:bg-slate-100/70 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-300 dark:hover:bg-slate-800/60'
                        }`}
                      >
                        {checked ? (
                          <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Square className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                        )}
                        <span className={checked ? 'line-through opacity-80' : ''}>
                          <strong className="ml-1">گام {toPersianDigits(idx + 1)}:</strong>
                          {step}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {currentExercise.sampleFile && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950">
                    <div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-white">
                        فایل نمونه تمرینی:{' '}
                        <span className="font-mono-code">{currentExercise.sampleFile.fileName}</span>
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {currentExercise.sampleFile.description}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        downloadTextFile(
                          currentExercise.sampleFile!.fileName,
                          currentExercise.sampleFile!.content,
                          currentExercise.sampleFile!.mimeType
                        )
                      }
                      className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl bg-sky-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-sky-800 whitespace-nowrap shrink-0 dark:bg-sky-600 dark:hover:bg-sky-500"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>دانلود فایل نمونه (آفلاین)</span>
                    </button>
                  </div>
                )}
              </div>

              <div className="space-y-4 lg:col-span-5">
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/50">
                  <h3 className="text-xs font-bold text-slate-900 dark:text-white">نتیجه مورد انتظار</h3>
                  <p className="mt-1.5 text-xs leading-6 text-slate-600 dark:text-slate-300">
                    {currentExercise.expectedResult}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                  <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                    معیارهای ارزیابی و بارم‌بندی (از ۱۰۰)
                  </h3>
                  <div className="mt-2.5 space-y-2">
                    {currentExercise.rubric.map((r) => (
                      <div
                        key={r.id}
                        className="flex items-start justify-between gap-2 border-b border-slate-100 pb-2 text-xs last:border-b-0 dark:border-slate-800"
                      >
                        <div>
                          <div className="font-medium text-slate-800 dark:text-slate-200">
                            {r.label}
                          </div>
                          <div className="text-slate-500 dark:text-slate-400">{r.guidance}</div>
                        </div>
                        <span className="shrink-0 font-bold tabular-nums text-sky-700 dark:text-sky-400">
                          {toPersianDigits(r.maxPoints)} امتیاز
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setActiveSection('practical-exams')}
                    className="min-h-[42px] w-full rounded-xl bg-emerald-700 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                  >
                    رفتن به آزمون عملی این فصل
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSection('mcq-exams')}
                    className="min-h-[42px] w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    رفتن به آزمون تستی
                  </button>
                </div>
              </div>
            </div>
          </article>
        );
      })()}
    </div>
  );
};
