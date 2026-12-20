import React, { useState } from 'react';
import { Download, Monitor, WifiOff, X } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { LessonVisualKey } from '../types/icdl';
import { AVATAR_PRESETS, GENERATED_IMAGES, GeneratedImageKey } from '../utils/assets';
import { HumanAvatarSvg, LessonHardwareDiagram } from './VisualDiagrams';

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
                  <li>دکمه Add را بزنید تا آیکون آکادمی خانگی ICDL روی صفحه اصلی قرار گیرد.</li>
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

export const ResilientImage: React.FC<{
  imageKey: LessonVisualKey;
  alt: string;
  className?: string;
}> = ({ imageKey, alt, className = '' }) => {
  const [failed, setFailed] = useState(false);

  const isHardwareSvgKey = !(imageKey in GENERATED_IMAGES);
  if (isHardwareSvgKey) {
    return (
      <div className={`w-full overflow-hidden bg-slate-50 dark:bg-slate-950 p-2 ${className}`}>
        <LessonHardwareDiagram visualKey={imageKey} caption={alt} />
      </div>
    );
  }

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-sky-50 via-slate-100 to-slate-200 px-4 text-slate-600 dark:from-slate-800 dark:via-slate-900 dark:to-slate-950 dark:text-slate-300 ${className}`}
      >
        <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-xl border border-sky-200 bg-white/90 text-sky-700 dark:border-sky-800 dark:bg-slate-800 dark:text-sky-400">
          <Monitor className="h-6 w-6" />
        </div>
        <span className="max-w-xs text-center text-xs font-medium leading-5">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={GENERATED_IMAGES[imageKey as GeneratedImageKey]}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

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
        className={`${dims} shrink-0 rounded-full object-cover border border-slate-300 dark:border-slate-700`}
      />
    );
  }

  return (
    <div
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-200 dark:border-slate-700 ${dims}`}
      title={name}
    >
      <HumanAvatarSvg preset={preset} className="w-full h-full" />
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
