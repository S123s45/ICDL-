import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Download,
  ImagePlus,
  Info,
  Moon,
  PackageCheck,
  RefreshCw,
  RotateCcw,
  Shield,
  Smartphone,
  Sun,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAppUpdater } from '../hooks/useAppUpdater';
import { downloadTextFile } from '../services/fileVault';
import { AVATAR_PRESETS, resizeAvatarImageFile, toPersianDigits } from '../utils/assets';
import { APP_RELEASE_DATE, APP_RELEASE_NOTES, OFFICIAL_SHARED_URL } from '../utils/version';
import { ProfileAvatar, PWAInstallButton } from './CommonUI';
import { HumanAvatarSvg } from './VisualDiagrams';

export const SettingsAndGuideView: React.FC = () => {
  const {
    activeProfile,
    learningRecord,
    content,
    openLesson,
    updateActiveProfileInfo,
    updateSettings,
    exportMyBackup,
    importBackupJson,
    resetMyProgressWithBackup,
  } = useApp();

  const [nameInput, setNameInput] = useState(activeProfile?.name || '');
  const [avatarInput, setAvatarInput] = useState(activeProfile?.avatarId || AVATAR_PRESETS[0].id);
  const [avatarPhotoInput, setAvatarPhotoInput] = useState<string | null | undefined>(
    activeProfile?.avatarDataUrl
  );
  const [pinInput, setPinInput] = useState('');
  const [pinMessage, setPinMessage] = useState('');
  const [backupMessage, setBackupMessage] = useState('');
  const [contentUpdateMessage, setContentUpdateMessage] = useState('');

  const {
    currentVersion,
    isFileProtocol,
    checking,
    updating,
    hasUpdateAvailable,
    remoteInfo,
    statusMessage,
    checkForUpdates,
    applyUpdate,
  } = useAppUpdater();

  if (!activeProfile || !learningRecord) return null;
  const { settings } = learningRecord;
  const firstLesson = content.lessons[0];

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeAvatarImageFile(file);
      setAvatarPhotoInput(dataUrl);
      await updateActiveProfileInfo({ avatarDataUrl: dataUrl });
    } catch {
      setPinMessage('بارگذاری تصویر انجام نشد. لطفاً یک فایل عکس معتبر (JPG یا PNG) انتخاب کنید.');
    }
    e.target.value = '';
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinMessage('');
    if (pinInput.trim() && !/^\d{4,6}$/.test(pinInput.trim())) {
      setPinMessage('رمز پین جدید باید بین ۴ تا ۶ رقم عددی باشد.');
      return;
    }
    await updateActiveProfileInfo({
      name: nameInput,
      avatarId: avatarInput,
      avatarDataUrl: avatarPhotoInput,
      newPin: pinInput.trim() ? pinInput.trim() : undefined,
    });
    setPinInput('');
  };

  const handleRemovePin = async () => {
    await updateActiveProfileInfo({ newPin: null });
  };

  const handleExportMyJson = () => {
    const payload = exportMyBackup();
    if (!payload) return;
    const safeName = activeProfile.name.replace(/\s+/g, '_');
    downloadTextFile(
      `ICDL_Backup_${safeName}_${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(payload, null, 2),
      'application/json;charset=utf-8'
    );
    setBackupMessage('فایل پشتیبان پروفایل شما با موفقیت دانلود شد.');
  };

  const handleResetProgressWithBackup = () => {
    const backup = resetMyProgressWithBackup();
    if (backup) {
      const safeName = activeProfile.name.replace(/\s+/g, '_');
      downloadTextFile(
        `ICDL_Backup_${safeName}_${new Date().toISOString().slice(0, 10)}.json`,
        JSON.stringify(backup, null, 2),
        'application/json;charset=utf-8'
      );
      setBackupMessage(
        'نسخه پشتیبان دانلود شد و پیشرفت فعلی برای مرور از ابتدا بازنشانی گردید. هر زمان از بخش «بازیابی از فایل پشتیبان JSON» قابل برگشت است.'
      );
    }
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = importBackupJson(text);
    setBackupMessage(res.message);
    e.target.value = '';
  };

  const handleImportContentUpdate = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = importBackupJson(text);
    setContentUpdateMessage(res.message);
    e.target.value = '';
  };

  const handleDownloadCapacitorConfig = () => {
    const config = {
      appId: 'ir.icdl.homeacademy',
      appName: 'آکادمی خانگی ICDL',
      webDir: 'dist',
      server: {
        androidScheme: 'https',
      },
    };
    downloadTextFile('capacitor.config.json', JSON.stringify(config, null, 2), 'application/json;charset=utf-8');
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4 dark:border-slate-800">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          تنظیمات شخصی، آواتار، بازیابی پیشرفت و راهنمای نصب
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          انتخاب کاراکتر یا عکس گالری، شخصی‌سازی ظاهر، تهیه نسخه پشتیبان آفلاین و راهنمای دریافت نسخه HTML و APK
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Profile Customization & PIN */}
        <form
          onSubmit={handleSaveProfile}
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-6"
        >
          <div className="flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <Shield className="h-4 w-4 text-sky-700 dark:text-sky-400" />
              <span>مشخصات، آواتار و امنیت پروفایل دانشجو</span>
            </h2>
            <ProfileAvatar
              name={nameInput || activeProfile.name}
              avatarId={avatarInput}
              avatarDataUrl={avatarPhotoInput || undefined}
              size="md"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">نام نمایشی</label>
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              required
            />
          </div>

          {/* 12 Human Avatars + Gallery Photo Upload */}
          <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                انتخاب کاراکتر انسانی (۱۲ شخصیت) یا عکس گالری
              </label>
              <div className="flex items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-sky-300 bg-sky-50 px-2.5 py-1 text-[11px] font-medium text-sky-900 hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-200">
                  <ImagePlus className="h-3.5 w-3.5" />
                  <span>آپلود عکس از گالری</span>
                  <input type="file" accept="image/*" onChange={handleGalleryUpload} className="hidden" />
                </label>
                {avatarPhotoInput && (
                  <button
                    type="button"
                    onClick={() => {
                      setAvatarPhotoInput(null);
                      void updateActiveProfileInfo({ avatarDataUrl: null });
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2 py-1 text-[11px] font-medium text-rose-700 hover:bg-rose-50 dark:border-rose-900 dark:text-rose-300"
                  >
                    <Trash2 className="h-3 w-3" />
                    <span>حذف عکس</span>
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
              {AVATAR_PRESETS.map((p) => {
                const selected = !avatarPhotoInput && avatarInput === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setAvatarInput(p.id);
                      setAvatarPhotoInput(null);
                    }}
                    className={`flex flex-col items-center gap-1 rounded-xl border p-2 text-center transition ${
                      selected
                        ? 'border-sky-700 bg-sky-50 dark:border-sky-400 dark:bg-sky-950/50'
                        : 'border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800'
                    }`}
                  >
                    <HumanAvatarSvg preset={p} className="h-10 w-10 rounded-lg" />
                    <span className="truncate text-[10px] font-medium text-slate-700 dark:text-slate-300">
                      {p.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              {activeProfile.pinHash ? 'تغییر رمز پین خصوصی (۴ تا ۶ رقم)' : 'تعیین رمز پین خصوصی برای حفاظت از پرونده شما'}
            </label>
            <input
              type="password"
              inputMode="numeric"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="در صورت عدم تمایل به تغییر، خالی بگذارید"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            {pinMessage && <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{pinMessage}</p>}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <button
              type="submit"
              className="rounded-lg bg-sky-700 px-4 py-2 text-xs font-medium text-white hover:bg-sky-800"
            >
              ذخیره تغییرات پروفایل
            </button>
            {activeProfile.pinHash && (
              <button
                type="button"
                onClick={handleRemovePin}
                className="text-xs font-medium text-rose-600 hover:underline dark:text-rose-400"
              >
                حذف رمز پین
              </button>
            )}
          </div>
        </form>

        {/* Display, Accessibility & Exam Preferences */}
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-6">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">ظاهر، دسترس‌پذیری و ترجیحات آزمون</h2>

          <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
            <span className="text-xs font-medium text-slate-700 dark:text-slate-300">پوسته نمایشی (روشن / تیره)</span>
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-950">
              <button
                type="button"
                onClick={() => updateSettings({ theme: 'light' })}
                className={`inline-flex items-center gap-1 rounded-md px-3 py-1 text-xs font-medium ${
                  settings.theme === 'light'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Sun className="h-3.5 w-3.5" />
                روشن
              </button>
              <button
                type="button"
                onClick={() => updateSettings({ theme: 'dark' })}
                className={`inline-flex items-center gap-1 rounded-md px-3 py-1 text-xs font-medium ${
                  settings.theme === 'dark'
                    ? 'bg-slate-800 text-white shadow-sm'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Moon className="h-3.5 w-3.5" />
                تیره
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
            <span className="text-xs font-medium text-slate-700 dark:text-slate-300">اندازه قلم متن</span>
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-950">
              {(
                [
                  { id: 'sm', label: 'کوچک' },
                  { id: 'md', label: 'استاندارد' },
                  { id: 'lg', label: 'بزرگ' },
                ] as const
              ).map((sz) => (
                <button
                  key={sz.id}
                  type="button"
                  onClick={() => updateSettings({ fontSize: sz.id })}
                  className={`rounded-md px-3 py-1 text-xs font-medium ${
                    settings.fontSize === sz.id
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {sz.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <label className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                {settings.soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                <span>صدای ملایم بازخورد هنگام ثبت درس و آزمون</span>
              </span>
              <input
                type="checkbox"
                checked={settings.soundEnabled}
                onChange={(e) => updateSettings({ soundEnabled: e.target.checked })}
                className="h-4 w-4 accent-sky-700"
              />
            </label>

            <label className="flex items-center justify-between gap-3">
              <span className="text-slate-700 dark:text-slate-300">نمایش تایمر شمارش معکوس در آزمون‌ها</span>
              <input
                type="checkbox"
                checked={settings.examShowTimer}
                onChange={(e) => updateSettings({ examShowTimer: e.target.checked })}
                className="h-4 w-4 accent-sky-700"
              />
            </label>

            <label className="flex items-center justify-between gap-3">
              <span className="text-slate-700 dark:text-slate-300">پرسش تأییدیه پیش از ثبت نهایی آزمون</span>
              <input
                type="checkbox"
                checked={settings.examConfirmBeforeSubmit}
                onChange={(e) => updateSettings({ examConfirmBeforeSubmit: e.target.checked })}
                className="h-4 w-4 accent-sky-700"
              />
            </label>

            <label className="flex items-center justify-between gap-3">
              <span className="text-slate-700 dark:text-slate-300">کنتراست بالای رنگ‌ها (دسترس‌پذیری)</span>
              <input
                type="checkbox"
                checked={settings.highContrast}
                onChange={(e) => updateSettings({ highContrast: e.target.checked })}
                className="h-4 w-4 accent-sky-700"
              />
            </label>

            <label className="flex items-center justify-between gap-3">
              <span className="text-slate-700 dark:text-slate-300">کاهش انیمیشن‌ها (Reduced Motion)</span>
              <input
                type="checkbox"
                checked={settings.reducedMotion}
                onChange={(e) => updateSettings({ reducedMotion: e.target.checked })}
                className="h-4 w-4 accent-sky-700"
              />
            </label>

            <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3 dark:border-slate-800">
              <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={settings.studyReminderEnabled}
                  onChange={(e) => updateSettings({ studyReminderEnabled: e.target.checked })}
                  className="h-4 w-4 accent-sky-700"
                />
                <span>ساعت یادآوری مطالعه روزانه</span>
              </label>
              <input
                type="time"
                value={settings.studyReminderTime}
                onChange={(e) => updateSettings({ studyReminderTime: e.target.value })}
                className="font-mono-code rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div className="flex items-center justify-between gap-3 text-slate-500 dark:text-slate-400">
              <span>زبان رابط کاربری</span>
              <span className="font-medium text-slate-800 dark:text-slate-200">فارسی (راست‌به‌چپ RTL)</span>
            </div>
          </div>
        </div>
      </div>

      {/* In-App Update & Owner Content Update Pack */}
      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <RefreshCw className="h-4 w-4 text-sky-700 dark:text-sky-400" />
              <span>به‌روزرسانی برنامه و دریافت آخرین نسخه</span>
            </h2>
            <p className="mt-1 text-xs leading-6 text-slate-600 dark:text-slate-400">
              نسخه فعلی: <strong className="text-slate-900 dark:text-white">{toPersianDigits(currentVersion)}</strong> ·
              تاریخ انتشار: {APP_RELEASE_DATE} · با یک بار اتصال کوتاه به اینترنت، آخرین تغییرات برنامه را بدون حذف سوابق یادگیری دریافت کنید.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void checkForUpdates(false)}
              disabled={checking || updating}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-800 transition hover:bg-slate-100 disabled:opacity-60 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${checking ? 'animate-spin' : ''}`} />
              <span>{checking ? 'در حال بررسی...' : 'بررسی وجود به‌روزرسانی'}</span>
            </button>
            {hasUpdateAvailable && (
              <button
                type="button"
                onClick={() => void applyUpdate()}
                disabled={updating}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-medium text-white transition hover:bg-emerald-800 disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>{updating ? 'در حال اعمال نسخه جدید...' : 'نصب و اعمال نسخه جدید'}</span>
              </button>
            )}
          </div>
        </div>

        {statusMessage && (
          <div
            className={`rounded-lg border px-4 py-2.5 text-xs font-medium ${
              hasUpdateAvailable
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300'
            }`}
          >
            {statusMessage}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2 rounded-lg border border-slate-200 p-4 dark:border-slate-800">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white">
              {hasUpdateAvailable && remoteInfo?.version
                ? `تغییرات نسخه جدید (${toPersianDigits(remoteInfo.version)})`
                : `تغییرات این نسخه (${toPersianDigits(currentVersion)})`}
            </h3>
            <ul className="list-disc space-y-1 pr-4 text-xs leading-6 text-slate-600 dark:text-slate-400">
              {(hasUpdateAvailable && remoteInfo?.notes?.length ? remoteInfo.notes : APP_RELEASE_NOTES).map(
                (note, idx) => (
                  <li key={idx}>{note}</li>
                )
              )}
            </ul>
            {isFileProtocol && (
              <p className="pt-1 text-xs leading-6 text-slate-500 dark:text-slate-400">
                شما نسخه تک‌فایل محلی را باز کرده‌اید. برای دریافت نسخه جدیدتر، پس از اتصال به اینترنت از دکمه بررسی یا نشانی{' '}
                <a
                  href={`${OFFICIAL_SHARED_URL}/ICDL-Academy-Offline.html`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-sky-700 underline dark:text-sky-400"
                >
                  دریافت فایل جدید آفلاین
                </a>{' '}
                استفاده کنید.
              </p>
            )}
          </div>

          <div className="space-y-2.5 rounded-lg border border-slate-200 p-4 dark:border-slate-800">
            <h3 className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
              <PackageCheck className="h-4 w-4 text-sky-700 dark:text-sky-400" />
              <span>دریافت بسته به‌روزرسانی محتوای مالک برنامه (آفلاین)</span>
            </h3>
            <p className="text-xs leading-6 text-slate-600 dark:text-slate-400">
              اگر مالک برنامه درس، فایل آموزشی، ویدیو یا سوال جدیدی در پنل مدیریت افزوده و فایل بسته محتوا را ارسال کرده است، از اینجا وارد کنید تا فقط محتوای آموزشی بدون تغییر در کارنامه شما به‌روز شود.
            </p>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-sky-300 bg-sky-50 px-3.5 py-2 text-xs font-medium text-sky-900 transition hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-200 dark:hover:bg-sky-900/50">
              <Upload className="h-3.5 w-3.5" />
              <span>اعمال بسته به‌روزرسانی محتوا (JSON)</span>
              <input
                type="file"
                accept=".json,application/json"
                onChange={handleImportContentUpdate}
                className="hidden"
              />
            </label>
            {contentUpdateMessage && (
              <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">{contentUpdateMessage}</p>
            )}
          </div>
        </div>
      </section>

      {/* Private Local Backup, Restore & Progress Review */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          پشتیبان‌گیری، بازیابی پیشرفت دانشجو و مرور از ابتدا
        </h2>
        <p className="mt-1 text-xs leading-6 text-slate-600 dark:text-slate-400">
          تمامی سوابق یادگیری شما به‌صورت محلی و خصوصی روی همین دستگاه ذخیره می‌شوند. برای انتقال پیشرفت به گوشی یا رایانه جدید فایل پشتیبان JSON بگیرید، یا برای مرور دوباره دوره از اولین درس اقدام کنید.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportMyJson}
            className="inline-flex items-center gap-2 rounded-lg bg-sky-700 px-4 py-2 text-xs font-medium text-white hover:bg-sky-800"
          >
            <Download className="h-4 w-4" />
            <span>دانلود فایل پشتیبان پروفایل من (JSON)</span>
          </button>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800">
            <Upload className="h-4 w-4" />
            <span>بازیابی پیشرفت از فایل پشتیبان JSON</span>
            <input type="file" accept=".json,application/json" onChange={handleImportJson} className="hidden" />
          </label>

          {firstLesson && (
            <button
              type="button"
              onClick={() => openLesson(firstLesson.id)}
              className="inline-flex items-center gap-2 rounded-lg border border-sky-300 bg-sky-50 px-4 py-2 text-xs font-medium text-sky-900 hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-200"
            >
              <BookOpen className="h-4 w-4" />
              <span>مرور درس‌ها از اولین درس</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleResetProgressWithBackup}
            className="inline-flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-medium text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
          >
            <RotateCcw className="h-4 w-4" />
            <span>بازنشانی پیشرفت (با ذخیره پشتیبان خودکار)</span>
          </button>
        </div>
        {backupMessage && (
          <p className="mt-3 text-xs font-medium text-emerald-700 dark:text-emerald-400">{backupMessage}</p>
        )}
      </section>

      {/* Complete Persian Install, Offline HTML & Android APK Packaging Guide */}
      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <Smartphone className="h-5 w-5 text-sky-700 dark:text-sky-400" />
              <span>خروجی فایل HTML آفلاین، نصب موبایل و تبدیل به فایل APK اندروید</span>
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/ICDL-Academy-Offline.html"
              download="ICDL-Academy-Offline.html"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-sky-300 bg-sky-50 px-4 py-2.5 text-xs font-medium text-sky-900 transition hover:bg-sky-100 whitespace-nowrap shrink-0 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-200 dark:hover:bg-sky-900/60"
            >
              <Download className="h-4 w-4" />
              <span>دانلود فایل HTML آفلاین</span>
            </a>
            <button
              type="button"
              onClick={handleDownloadCapacitorConfig}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-800 transition hover:bg-slate-100 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <Download className="h-4 w-4" />
              <span>دانلود capacitor.config.json</span>
            </button>
            <PWAInstallButton variant="full" />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 text-xs leading-7 text-slate-700 dark:text-slate-300 md:grid-cols-2">
          <div className="space-y-2 rounded-lg border border-slate-200 p-4 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">۱. نصب سریع روی گوشی اندروید و رایانه (PWA)</h3>
            <p>
              این برنامه دارای Service Worker و Web App Manifest استاندارد است. روی گوشی اندروید (مرورگر Chrome) گزینه <strong>Install app</strong> و روی ویندوز/مک (Chrome یا Edge) آیکون نصب نوار آدرس را بزنید تا همانند یک اپلیکیشن مستقل بدون نوار مرورگر و با آیکون اختصاصی اجرا شود.
            </p>
          </div>

          <div className="space-y-2 rounded-lg border border-slate-200 p-4 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">۲. ذخیره یک‌بار فایل‌ها و اجرای کامل آفلاین</h3>
            <p>
              <strong>کاملاً آفلاین پس از یک بار دریافت:</strong> تمام درس‌ها، تمرین‌ها، تصاویر سخت‌افزاری، میانبرهای کیبورد، آزمون‌ها، فایل‌های PDF/ویدیو/صوت ذخیره‌شده در کتابخانه آفلاین و کارنامه‌ها روی دستگاه شما ذخیره می‌شوند.<br />
              فایل تک‌سندی <span className="font-mono-code">ICDL-Academy-Offline.html</span> نیز در هر مرورگر موبایل یا رایانه حتی بدون اینترنت قابل اجراست.
            </p>
          </div>

          <div className="space-y-2 rounded-lg border border-slate-200 p-4 dark:border-slate-800 md:col-span-2">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white">
              <Info className="h-4 w-4 text-amber-600" />
              <span>۳. توضیح صادقانه و راهنمای تبدیل فوری پروژه به فایل نصبی APK اندروید</span>
            </h3>
            <p>
              در این محیط تحت وب، ابزار کامپایل اندروید (Android SDK / Gradle) نصب نیست و بنابراین فایل باینری <span className="font-mono-code">.apk</span> مستقیماً در همین سرور تولید نشده است. اما پیکربندی کامل PWA و فایل <span className="font-mono-code">capacitor.config.json</span> آماده است تا در عرض چند دقیقه روی رایانه خود خروجی واقعی APK بسازید:
            </p>
            <ol className="list-decimal space-y-1.5 pr-5">
              <li>
                <strong>روش بسته‌بندی آفلاین با Capacitor و Android Studio:</strong> پس از دریافت کد پروژه و قرار دادن فایل <span className="font-mono-code">capacitor.config.json</span>، دستورهای <span className="font-mono-code">npm run build</span> و <span className="font-mono-code">npx cap add android && npx cap copy</span> را اجرا کرده و از منوی <span className="font-mono-code">Build &gt; Build APK</span> در Android Studio فایل APK کاملاً آفلاین خروجی بگیرید.
              </li>
              <li>
                <strong>روش سریع TWA با Bubblewrap:</strong> پس از باز کردن لینک HTTPS، دستورهای <span className="font-mono-code">npx @bubblewrap/cli init --manifest=URL/manifest.webmanifest</span> و <span className="font-mono-code">npx @bubblewrap/cli build</span> فایل APK امضاشده می‌سازند.
              </li>
            </ol>
          </div>
        </div>
      </section>
    </div>
  );
};
