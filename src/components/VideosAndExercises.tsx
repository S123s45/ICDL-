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
  saveRemoteUrlToVault,
} from '../services/fileVault';
import { parseEmbedVideoUrl } from '../services/storage';
import { DifficultyLevel, LibraryMediaItem, SkillModuleId, VideoResource } from '../types/icdl';
import { LEVEL_LABELS, toPersianDigits, translateEnglishTextOffline } from '../utils/assets';
import { ProgressBar, ResilientImage } from './CommonUI';
import { HorizontalPager } from './HorizontalPager';

export const VideosView: React.FC = () => {
  const {
    content,
    learningRecord,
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

  const [activePlayerVideo, setActivePlayerVideo] = useState<{
    video: VideoResource;
    embedUrl: string | null;
  } | null>(null);
  const [showModalTranslation, setShowModalTranslation] = useState(true);

  const [activeMediaViewer, setActiveMediaViewer] = useState<{
    item: LibraryMediaItem;
    objectUrl: string | null;
  } | null>(null);
  const [downloadingMediaId, setDownloadingMediaId] = useState<string | null>(null);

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

  const handleDirectVideoOpen = (video: VideoResource) => {
    markVideoWatched(video.id);
    const parsed = parseEmbedVideoUrl(video.url);
    setShowModalTranslation(true);
    setActivePlayerVideo({ video, embedUrl: parsed.embedUrl });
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
        // Download once automatically if online!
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

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            کتابخانه ویدیوها و فایل‌های آموزشی آفلاین
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            با یک کلیک مستقیم وارد آموزش شوید، متون مایکروسافت را آفلاین به فارسی ترجمه کنید، یا ویدیو/ویس/PDF/تصویر مدیر را یک بار دانلود کرده و برای همیشه آفلاین استفاده کنید.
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
            بسته فایل‌های مدیر (آفلاین) ({toPersianDigits((content.libraryMedia || []).length)})
          </button>
        </div>
      </div>

      {!isOnline && (
        <div className="flex items-center gap-3 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
          <WifiOff className="h-5 w-5 shrink-0" />
          <span>
            حالت آفلاین فعال است — ترجمه فارسی آفلاین درس‌ها و تمام ویدیو/ویس/PDF/تصاویر ذخیره‌شده در بخش فایل‌های مدیر بدون نیاز به اینترنت باز می‌شوند.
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
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/30 to-transparent px-4 py-2 text-xs text-white">
                          {video.provider} · {video.duration}
                        </div>
                      </div>
                      <div className="p-4 space-y-1.5">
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
                        </div>
                        <h2 className="text-sm font-bold leading-6 text-slate-900 dark:text-white">{video.title}</h2>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          منبع: {video.channelName} · موضوع: {video.topic}
                        </div>
                        <p className="text-xs leading-6 text-slate-600 dark:text-slate-400">{video.description}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-slate-100 px-4 py-3 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => handleDirectVideoOpen(video)}
                        className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl bg-sky-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-sky-800 whitespace-nowrap shrink-0"
                      >
                        <Play className="h-3.5 w-3.5" />
                        <span>پخش / مشاهده مستقیم</span>
                      </button>
                      <a
                        href={video.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => markVideoWatched(video.id)}
                        className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-sky-700 hover:underline dark:text-slate-400"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>نشانی رسمی</span>
                      </a>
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
              هنوز فایل آموزشی (ویدیو، تصویر، جزوه PDF یا فایل صوتی/ویس) توسط مالک / مدیر بارگذاری نشده است.
            </p>
            <p className="text-xs">
              مالک برنامه می‌تواند از پنل مدیریت ← بخش «آپلود فایل کتابخانه (ویدیو/صوت/PDF/تصویر)» فایل‌های خود را اضافه کند تا دانشجویان یک بار دانلود کرده و همیشه آفلاین استفاده کنند.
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
                const isCached =
                  item.sourceMode === 'uploaded_file' ||
                  (learningRecord.offlineCachedMediaIds || []).includes(item.id);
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
                            <h3 className="text-sm font-bold text-slate-900 dark:text-white">{item.title}</h3>
                          </div>
                        </div>
                        {isCached && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            آماده آفلاین
                          </span>
                        )}
                      </div>
                      <p className="text-xs leading-6 text-slate-600 dark:text-slate-300">{item.description}</p>
                      <div className="text-[11px] text-slate-400 font-mono-code">
                        {item.fileName} {item.fileSize > 0 ? `(${toPersianDigits(Math.round(item.fileSize / 1024))} KB)` : ''}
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

      {/* Embedded Video + Offline English->Persian Translation Reader Modal */}
      {activePlayerVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4">
          <div className="w-full max-w-3xl overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 text-white shadow-2xl">
            <div className="flex items-center justify-between gap-4 border-b border-slate-800 px-5 py-3">
              <div className="truncate text-sm font-bold">{activePlayerVideo.video.title}</div>
              <button
                type="button"
                onClick={() => setActivePlayerVideo(null)}
                aria-label="بستن"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {activePlayerVideo.embedUrl ? (
              <div className="aspect-video w-full bg-black">
                <iframe
                  src={activePlayerVideo.embedUrl}
                  title={activePlayerVideo.video.title}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : null}

            <div className="p-5 space-y-3 bg-slate-900 max-h-[60vh] overflow-y-auto">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-sky-300 font-semibold">
                  منبع: {activePlayerVideo.video.provider} · {activePlayerVideo.video.channelName}
                </span>
                <button
                  type="button"
                  onClick={() => setShowModalTranslation((v) => !v)}
                  className="min-h-[36px] inline-flex items-center gap-1.5 rounded-lg bg-sky-700 hover:bg-sky-600 px-3 py-1 text-xs font-semibold text-white"
                >
                  <Languages className="w-3.5 h-3.5" />
                  <span>{showModalTranslation ? 'مخفی کردن ترجمه فارسی' : 'ترجمه به فارسی (آفلاین)'}</span>
                </button>
              </div>

              {activePlayerVideo.video.englishOverview && (
                <div dir="ltr" className="p-3 rounded-xl bg-slate-800 text-xs font-mono-code text-slate-200">
                  {activePlayerVideo.video.englishOverview}
                </div>
              )}

              {showModalTranslation && (
                <div className="p-3.5 rounded-xl bg-sky-950/60 border border-sky-800 text-xs sm:text-sm leading-7 text-sky-100">
                  <strong>ترجمه و توضیح روان فارسی (قابل استفاده بدون اینترنت):</strong>{' '}
                  {activePlayerVideo.video.offlinePersianTranslation ||
                    translateEnglishTextOffline(
                      activePlayerVideo.video.englishOverview || activePlayerVideo.video.description
                    )}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <a
                  href={activePlayerVideo.video.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-4 py-2 text-xs font-semibold text-white"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>باز کردن صفحه اصلی {activePlayerVideo.video.provider} (با اینترنت)</span>
                </a>
              </div>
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
  const { content, learningRecord, toggleExerciseStep, setActiveSection } = useApp();
  const [moduleFilter, setModuleFilter] = useState<SkillModuleId | 'all'>('all');
  const [exercisePage, setExercisePage] = useState(0);

  if (!learningRecord) return null;

  const filtered = content.exercises.filter((e) => (moduleFilter === 'all' ? true : e.moduleId === moduleFilter));
  const safePage = Math.min(exercisePage, Math.max(0, filtered.length - 1));
  const currentExercise = filtered[safePage];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">تمرین‌های عملی دنیای واقعی</h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            پروژه‌های کاربردی هر مهارت با فایل نمونه آفلاین و چک‌لیست تعاملی — ورق زدن افقی تمرین‌ها
          </p>
        </div>
        <select
          value={moduleFilter}
          onChange={(e) => {
            setModuleFilter(e.target.value as SkillModuleId | 'all');
            setExercisePage(0);
          }}
          className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
        >
          <option value="all">همه هفت مهارت</option>
          {content.modules.map((m) => (
            <option key={m.id} value={m.id}>
              مهارت {toPersianDigits(m.order)}: {m.softwareName}
            </option>
          ))}
        </select>
      </div>

      {currentExercise && (
        <HorizontalPager
          pages={filtered.map((ex, i) => ({
            id: ex.id,
            label: `تمرین ${toPersianDigits(i + 1)}: ${ex.softwareTarget}`,
          }))}
          currentIndex={safePage}
          onChangeIndex={setExercisePage}
          prevLabel="تمرین قبلی"
          nextLabel="تمرین بعدی"
        >
          {(() => {
            const mod = content.modules.find((m) => m.id === currentExercise.moduleId);
            const doneSteps = learningRecord.completedExerciseSteps[currentExercise.id] || [];
            const pct = Math.round((doneSteps.length / Math.max(1, currentExercise.requiredSteps.length)) * 100);
            const isCompleted = learningRecord.completedExerciseIds.includes(currentExercise.id);

            return (
              <article className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>{mod?.title}</span>
                      <span aria-hidden="true">·</span>
                      <span>نرم‌افزار: {currentExercise.softwareTarget}</span>
                      <span aria-hidden="true">·</span>
                      <span>سطح {LEVEL_LABELS[currentExercise.level]}</span>
                    </div>
                    <h2 className="mt-1.5 text-lg font-bold text-slate-900 dark:text-white">{currentExercise.title}</h2>
                    <p className="mt-1.5 text-xs sm:text-sm leading-7 text-slate-600 dark:text-slate-300">
                      {currentExercise.description}
                    </p>
                  </div>
                  <div className="min-w-[140px] text-left">
                    <div className="text-xs font-semibold tabular-nums text-slate-700 dark:text-slate-300">
                      {isCompleted ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="h-4 w-4" />
                          تکمیل‌شده ({toPersianDigits(100)}٪)
                        </span>
                      ) : (
                        <span>پیشرفت: {toPersianDigits(pct)}٪</span>
                      )}
                    </div>
                    <div className="mt-1.5">
                      <ProgressBar percent={pct} />
                    </div>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <div className="space-y-4 lg:col-span-7">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">مراحل انجام تمرین (چک‌لیست تعاملی)</h3>
                    <div className="space-y-2">
                      {currentExercise.requiredSteps.map((step, idx) => {
                        const checked = doneSteps.includes(idx);
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => toggleExerciseStep(currentExercise.id, idx, currentExercise.requiredSteps.length)}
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
                            <span className={checked ? 'line-through opacity-80' : ''}>{step}</span>
                          </button>
                        );
                      })}
                    </div>

                    {currentExercise.sampleFile && (
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950">
                        <div>
                          <div className="text-xs font-semibold text-slate-900 dark:text-white">
                            فایل نمونه تمرینی: <span className="font-mono-code">{currentExercise.sampleFile.fileName}</span>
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
                      <h3 className="text-xs font-bold text-slate-900 dark:text-white">معیارهای ارزیابی و بارم‌بندی (از ۱۰۰)</h3>
                      <div className="mt-2.5 space-y-2">
                        {currentExercise.rubric.map((r) => (
                          <div
                            key={r.id}
                            className="flex items-start justify-between gap-2 border-b border-slate-100 pb-2 text-xs last:border-b-0 dark:border-slate-800"
                          >
                            <div>
                              <div className="font-medium text-slate-800 dark:text-slate-200">{r.label}</div>
                              <div className="text-slate-500 dark:text-slate-400">{r.guidance}</div>
                            </div>
                            <span className="shrink-0 font-bold tabular-nums text-sky-700 dark:text-sky-400">
                              {toPersianDigits(r.maxPoints)} امتیاز
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveSection('practical-exams')}
                      className="min-h-[42px] w-full rounded-xl border border-slate-300 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      آماده‌اید؟ رفتن به آزمون عملی رسمی این مهارت
                    </button>
                  </div>
                </div>
              </article>
            );
          })()}
        </HorizontalPager>
      )}
    </div>
  );
};
