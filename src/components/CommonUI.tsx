import React, { useEffect, useState } from 'react';
import { CheckCircle2, Download, User, WifiOff, X } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { getFileFromVault, saveRemoteUrlToVault } from '../services/fileVault';
import { LessonVisualKey } from '../types/icdl';
import {
  AVATAR_PRESETS,
  cacheAvatarAsBase64,
  GENERATED_IMAGES,
  GeneratedImageKey,
  getCachedAvatarDataUrl,
  HumanAvatarPreset,
  precacheAllAvatars,
  REAL_HARDWARE_PHOTOS,
} from '../utils/assets';
import { LessonHardwareDiagram } from './VisualDiagrams';

export const Card: React.FC<{ className?: string; children: React.ReactNode }> = ({
  className = '',
  children,
}) => (
  <div
    className={`rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 ${className}`}
  >
    {children}
  </div>
);

export const PageHeader: React.FC<{
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}> = ({ title, subtitle, actions }) => (
  <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
    <div>
      <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">{title}</h1>
      {subtitle && <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">{subtitle}</p>}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
  </div>
);

export const PWAInstallButton: React.FC<{ variant?: 'compact' | 'full' }> = ({ variant = 'compact' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    if (variant === 'full') {
      return (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-3 text-sm text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200">
          برنامه هم‌اکنون در حالت نصب‌شده (Standalone) اجرا می‌شود و آماده استفاده آفلاین است.
        </div>
      );
    }
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={
          variant === 'full'
            ? 'inline-flex items-center justify-center gap-2 rounded-lg bg-sky-700 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-sky-800 whitespace-nowrap shrink-0 dark:bg-sky-600 dark:hover:bg-sky-500'
            : 'inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 transition hover:bg-slate-100 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800'
        }
      >
        <Download className="h-4 w-4 shrink-0" />
        <span>{isInstallable ? 'نصب برنامه روی دستگاه' : 'راهنمای نصب (موبایل و دسکتاپ)'}</span>
      </button>

      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-3 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {isIOS ? 'نصب روی آیفون و آیپد (Safari)' : 'نصب برنامه روی اندروید و رایانه'}
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="بستن راهنما"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm leading-7 text-slate-700 dark:text-slate-300">
              {isIOS ? (
                <ol className="list-decimal space-y-2 pr-5">
                  <li>در نوار پایین مرورگر Safari دکمه اشتراک‌گذاری (Share) را لمس کنید.</li>
                  <li>به پایین پیمایش کرده و گزینه «Add to Home Screen» را انتخاب نمایید.</li>
                  <li>دکمه Add را بزنید تا آیکون آکادمی هوشمند ICDL روی صفحه اصلی قرار گیرد.</li>
                </ol>
              ) : (
                <>
                  <p className="font-semibold text-slate-900 dark:text-white">در گوشی اندروید (مرورگر Chrome):</p>
                  <ol className="list-decimal space-y-1.5 pr-5">
                    <li>منوی سه‌نقطه بالای مرورگر Chrome را لمس کنید.</li>
                    <li>گزینه «نصب برنامه (Install app)» یا «افزودن به صفحه اصلی» را بزنید.</li>
                  </ol>
                  <p className="pt-2 font-semibold text-slate-900 dark:text-white">در رایانه (Windows / macOS):</p>
                  <p>
                    در نوار نشانی مرورگر Chrome یا Edge، روی آیکون نصب (کنار ستاره نشانک) کلیک کرده و «Install» را بزنید تا به شکل نرم‌افزار مستقل روی دسکتاپ باز شود.
                  </p>
                </>
              )}
            </div>
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full rounded-lg bg-slate-900 py-2.5 text-sm font-medium text-white hover:bg-slate-800 dark:bg-sky-600 dark:hover:bg-sky-500"
            >
              متوجه شدم
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineBanner: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 z-40 flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-medium text-amber-950 shadow-md dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100"
    >
      <WifiOff className="h-4 w-4 shrink-0 text-amber-700 dark:text-amber-300" />
      <span>حالت آفلاین فعال است — تمام درس‌ها، تصاویر، کتابخانه ذخیره‌شده و آزمون‌ها بدون اینترنت در دسترس‌اند.</span>
    </div>
  );
};

export const OfflineCachedBadge: React.FC<{ className?: string }> = ({ className = '' }) => (
  <span
    className={`inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:border-emerald-800/80 dark:bg-emerald-950/50 dark:text-emerald-300 shrink-0 ${className}`}
  >
    <span>✅ ذخیره شده در حافظه آفلاین</span>
  </span>
);

export const ResilientImage: React.FC<{
  imageKey: LessonVisualKey;
  customImageUrl?: string;
  alt: string;
  className?: string;
}> = ({ imageKey, customImageUrl, alt, className = '' }) => {
  const isOnline = useOnlineStatus();
  const [customFailed, setCustomFailed] = useState(false);
  const [hwPhotoFailed, setHwPhotoFailed] = useState(false);
  const [genFailed, setGenFailed] = useState(false);
  const [showSchematicToggle, setShowSchematicToggle] = useState(false);
  const [cachedHwBlobUrl, setCachedHwBlobUrl] = useState<string | null>(null);

  const realPhoto = REAL_HARDWARE_PHOTOS[imageKey];

  useEffect(() => {
    let active = true;
    let createdUrl: string | null = null;
    setCachedHwBlobUrl(null);
    setHwPhotoFailed(false);

    if (!realPhoto || customImageUrl) {
      return () => {
        active = false;
      };
    }

    const cacheId = `img_cache_${imageKey}`;
    void getFileFromVault(cacheId).then(async (stored) => {
      if (!active) return;
      if (stored) {
        createdUrl = URL.createObjectURL(stored.blob);
        setCachedHwBlobUrl(createdUrl);
        return;
      }
      if (isOnline) {
        const res = await saveRemoteUrlToVault(cacheId, realPhoto.url, `${imageKey}.jpg`, 'image/jpeg');
        if (active && res.ok) {
          const cached = await getFileFromVault(cacheId);
          if (active && cached) {
            createdUrl = URL.createObjectURL(cached.blob);
            setCachedHwBlobUrl(createdUrl);
          }
        }
      }
    });

    return () => {
      active = false;
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl);
      }
    };
  }, [imageKey, customImageUrl, isOnline, realPhoto?.url]);

  if (customImageUrl && !customFailed) {
    return (
      <img
        src={customImageUrl}
        alt={alt}
        onError={() => setCustomFailed(true)}
        className={`w-full object-contain bg-slate-100 dark:bg-slate-950 ${className}`}
      />
    );
  }

  const effectiveHwPhotoUrl = cachedHwBlobUrl || (isOnline ? realPhoto?.url : undefined);
  if (realPhoto && effectiveHwPhotoUrl && !hwPhotoFailed && !showSchematicToggle) {
    return (
      <div className="w-full bg-slate-950">
        <img
          src={effectiveHwPhotoUrl}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setHwPhotoFailed(true)}
          className={`w-full object-contain bg-slate-900 ${className}`}
        />
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 bg-slate-900 px-3 py-1.5 text-[11px] text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <span>عکس واقعی قطعه: {realPhoto.credit}</span>
            {cachedHwBlobUrl && (
              <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                <CheckCircle2 className="h-3 w-3" />
                آفلاین
              </span>
            )}
          </span>
          <button
            type="button"
            onClick={() => setShowSchematicToggle(true)}
            className="text-sky-400 hover:underline font-medium"
          >
            نمایش نقشه برچسب‌دار فارسی
          </button>
        </div>
      </div>
    );
  }

  if (imageKey in GENERATED_IMAGES && !genFailed) {
    return (
      <img
        src={GENERATED_IMAGES[imageKey as GeneratedImageKey]}
        alt={alt}
        onError={() => setGenFailed(true)}
        className={className}
      />
    );
  }

  return (
    <div className={`w-full overflow-hidden bg-slate-50 dark:bg-slate-950 p-2 ${className}`}>
      {realPhoto && showSchematicToggle && effectiveHwPhotoUrl && !hwPhotoFailed && (
        <div className="mb-2 flex justify-end">
          <button
            type="button"
            onClick={() => setShowSchematicToggle(false)}
            className="text-[11px] font-medium text-sky-700 dark:text-sky-400 hover:underline"
          >
            بازگشت به عکس واقعی قطعه
          </button>
        </div>
      )}
      <LessonHardwareDiagram visualKey={imageKey} caption={alt} />
    </div>
  );
};

export const DiceBearAvatar: React.FC<{
  preset: HumanAvatarPreset;
  alt?: string;
  className?: string;
}> = ({ preset, alt, className = 'h-full w-full' }) => {
  const [cachedSrc, setCachedSrc] = useState<string | null>(() => getCachedAvatarDataUrl(preset));
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    let active = true;
    const existing = getCachedAvatarDataUrl(preset);
    setCachedSrc(existing);
    setImgFailed(false);

    precacheAllAvatars();

    if (!existing) {
      void cacheAvatarAsBase64(preset).then((dataUrl) => {
        if (active && dataUrl) {
          setCachedSrc(dataUrl);
          setImgFailed(false);
        }
      });
    }

    const handleOnline = () => {
      void cacheAvatarAsBase64(preset).then((dataUrl) => {
        if (active && dataUrl) {
          setCachedSrc(dataUrl);
          setImgFailed(false);
        } else if (active) {
          setImgFailed(false);
        }
      });
    };

    window.addEventListener('online', handleOnline);
    return () => {
      active = false;
      window.removeEventListener('online', handleOnline);
    };
  }, [preset]);

  const effectiveSrc = cachedSrc || preset.avatarUrl;

  if (!cachedSrc && imgFailed) {
    return (
      <div
        role="img"
        aria-label={alt || preset.label}
        className={`flex items-center justify-center rounded-full ${className}`}
        style={{ background: `linear-gradient(135deg, ${preset.bgFrom}, ${preset.bgTo})` }}
      >
        <User className="h-1/2 w-1/2 text-slate-600" />
      </div>
    );
  }

  return (
    <img
      src={effectiveSrc}
      alt={alt || preset.label}
      loading="eager"
      decoding="async"
      onLoad={() => {
        if (!cachedSrc) {
          void cacheAvatarAsBase64(preset).then((dataUrl) => {
            if (dataUrl) setCachedSrc(dataUrl);
          });
        }
      }}
      onError={() => setImgFailed(true)}
      className={`block object-cover object-[top_center] ${className}`}
      style={{ background: `linear-gradient(135deg, ${preset.bgFrom}, ${preset.bgTo})` }}
    />
  );
};

export const OfflineTranslateButton: React.FC<{
  isTranslated: boolean;
  onToggle: () => void;
  compact?: boolean;
  className?: string;
}> = ({ isTranslated, onToggle, compact = false, className = '' }) => (
  <button
    type="button"
    onClick={onToggle}
    aria-pressed={isTranslated}
    className={`inline-flex items-center gap-1.5 rounded-lg border font-semibold transition whitespace-nowrap shrink-0 ${
      compact ? 'min-h-[30px] px-2.5 py-1 text-[11px]' : 'min-h-[36px] px-3 py-1.5 text-xs'
    } ${
      isTranslated
        ? 'border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-200 dark:hover:bg-emerald-900/60'
        : 'border-sky-300 bg-sky-50 text-sky-900 hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-200 dark:hover:bg-sky-900/50'
    } ${className}`}
  >
    <span>{isTranslated ? '🔁 بازگشت به متن اصلی انگلیسی' : '🌐 ترجمه آفلاین به فارسی'}</span>
  </button>
);

export const ProfileAvatar: React.FC<{
  name: string;
  avatarId: string;
  avatarDataUrl?: string;
  size?: 'sm' | 'md' | 'lg';
}> = ({ name, avatarId, avatarDataUrl, size = 'md' }) => {
  const preset = AVATAR_PRESETS.find((p) => p.id === avatarId) || AVATAR_PRESETS[0];
  const dims =
    size === 'sm'
      ? 'h-9 w-9'
      : size === 'lg'
        ? 'h-16 w-16'
        : 'h-11 w-11';

  if (avatarDataUrl) {
    return (
      <img
        src={avatarDataUrl}
        alt={name}
        className={`${dims} shrink-0 rounded-full object-cover object-[top_center] border border-slate-300 dark:border-slate-700`}
      />
    );
  }

  return (
    <div
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-200 dark:border-slate-700 ${dims}`}
      title={name}
    >
      <DiceBearAvatar preset={preset} alt={name} className="w-full h-full" />
    </div>
  );
};

export const ProgressBar: React.FC<{ percent: number; label?: string }> = ({ percent, label }) => {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  return (
    <div className="w-full" aria-label={label}>
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
        <div
          className="h-full rounded-full bg-sky-700 transition-all duration-300 dark:bg-sky-500"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
};

export function normalizeSearchText(input: string): string {
  return input
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/\u200c/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildPersianAwarePattern(query: string): RegExp | null {
  const clean = query.trim();
  if (!clean) return null;
  const escaped = escapeRegExp(clean)
    .replace(/[یي]/g, '[یي]')
    .replace(/[کك]/g, '[کك]')
    .replace(/\s+/g, '[\\s\\u200c]+');
  try {
    return new RegExp(`(${escaped})`, 'gi');
  } catch {
    return null;
  }
}

export const HighlightText: React.FC<{ text: string; query?: string }> = ({ text, query }) => {
  if (!query || !query.trim() || !text) return <>{text}</>;
  const regex = buildPersianAwarePattern(query);
  if (!regex) return <>{text}</>;

  const parts = text.split(regex);
  if (parts.length <= 1) return <>{text}</>;

  return (
    <>
      {parts.map((part, idx) =>
        idx % 2 === 1 ? (
          <mark
            key={idx}
            className="rounded bg-amber-200 px-0.5 font-semibold text-slate-950 dark:bg-amber-400 dark:text-slate-950"
          >
            {part}
          </mark>
        ) : (
          <React.Fragment key={idx}>{part}</React.Fragment>
        )
      )}
    </>
  );
};
