import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  Download,
  FileUp,
  Globe,
  ImagePlus,
  Info,
  Moon,
  PackageCheck,
  RefreshCw,
  RotateCcw,
  Shield,
  ShieldCheck,
  Smartphone,
  Sun,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAppUpdater } from '../hooks/useAppUpdater';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { downloadTextFile } from '../services/fileVault';
import { downloadStandaloneIndexHtml } from '../services/htmlExporter';
import {
  AVATAR_PRESETS,
  FEMALE_AVATAR_PRESETS,
  MALE_AVATAR_PRESETS,
  resizeAvatarImageFile,
  toPersianDigits,
} from '../utils/assets';
import { APP_RELEASE_DATE } from '../utils/version';
import { DiceBearAvatar, ProfileAvatar, PWAInstallButton } from './CommonUI';
import { GoogleDriveExportCard } from './GoogleDriveExportCard';
import { HorizontalPager } from './HorizontalPager';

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
    applyContentUpdatePackage,
    resetMyProgressWithBackup,
  } = useApp();

  const isOnline = useOnlineStatus();
  const [sectionPage, setSectionPage] = useState(0);
  const [nameInput, setNameInput] = useState(activeProfile?.name || '');
  const [avatarInput, setAvatarInput] = useState(activeProfile?.avatarId || AVATAR_PRESETS[0].id);
  const [avatarPhotoInput, setAvatarPhotoInput] = useState<string | null | undefined>(
    activeProfile?.avatarDataUrl
  );
  const [pinInput, setPinInput] = useState('');
  const [pinMessage, setPinMessage] = useState('');
  const [backupMessage, setBackupMessage] = useState('');
  const [contentUpdateMessage, setContentUpdateMessage] = useState('');
  const [contentUpdateOk, setContentUpdateOk] = useState<boolean | null>(null);
  const [installingPackage, setInstallingPackage] = useState(false);
  const [downloadingDesktop, setDownloadingDesktop] = useState(false);
  const [desktopDownloadMsg, setDesktopDownloadMsg] = useState('');

  useEffect(() => {
    setNameInput(activeProfile?.name || '');
    setAvatarInput(activeProfile?.avatarId || AVATAR_PRESETS[0].id);
    setAvatarPhotoInput(activeProfile?.avatarDataUrl);
  }, [activeProfile?.id, activeProfile?.name, activeProfile?.avatarId, activeProfile?.avatarDataUrl]);

  const {
    currentVersion,
    installedNotes,
    checking,
    updating,
    hasUpdateAvailable,
    remoteInfo,
    cachedRemoteHtmlMeta,
    isRemoteShellActive,
    statusMessage,
    statusError,
    checkAndInstallOnlineUpdate,
    rollbackRemoteHtml,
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
    try {
      const text = await file.text();
      let isContentUpdate = false;
      try {
        const probe = JSON.parse(text) as { scope?: string };
        isContentUpdate = probe?.scope === 'content_update';
      } catch {
        // handled by importBackupJson
      }
      if (isContentUpdate) {
        const res = await applyContentUpdatePackage(text);
        setBackupMessage(
          res.ok ? `${res.message} در حال تازه‌سازی برنامه برای اعمال فوری تغییرات...` : res.message
        );
        if (res.ok) {
          window.setTimeout(() => {
            window.location.reload();
          }, 900);
        }
      } else {
        const res = importBackupJson(text);
        setBackupMessage(res.message);
      }
    } finally {
      e.target.value = '';
    }
  };

  const handleImportContentUpdate = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setInstallingPackage(true);
    setContentUpdateMessage('');
    setContentUpdateOk(null);
    try {
      const text = await file.text();
      const res = await applyContentUpdatePackage(text);
      setContentUpdateOk(res.ok);
      setContentUpdateMessage(
        res.ok ? `${res.message} در حال تازه‌سازی خودکار برنامه...` : res.message
      );
      if (res.ok) {
        window.setTimeout(() => {
          window.location.reload();
        }, 900);
      }
    } finally {
      setInstallingPackage(false);
      e.target.value = '';
    }
  };

  const handleOnlineAutoUpdate = async () => {
    await checkAndInstallOnlineUpdate(applyContentUpdatePackage);
  };

  const handleDownloadCapacitorConfig = () => {
    const config = {
      appId: 'ir.icdl.homeacademy',
      appName: 'آکادمی هوشمند ICDL',
      webDir: 'dist',
      server: {
        androidScheme: 'https',
      },
    };
    downloadTextFile('capacitor.config.json', JSON.stringify(config, null, 2), 'application/json;charset=utf-8');
  };

  return (
    <div className="space-y-5">
      <div className="border-b border-slate-200 pb-4 dark:border-slate-800">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
          تنظیمات شخصی، آواتار، به‌روزرسانی و راهنمای نصب
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
          انتخاب کاراکتر انسانی یا عکس گالری، شخصی‌سازی ظاهر، به‌روزرسانی مستقیم برنامه و پشتیبان‌گیری آفلاین
        </p>
      </div>

      <HorizontalPager
        pages={[
          { id: 'set-profile', label: '۱. پروفایل و آواتار' },
          { id: 'set-ui', label: '۲. ظاهر و آزمون' },
          { id: 'set-backup', label: '۳. به‌روزرسانی‌ها و پشتیبان' },
          { id: 'set-export', label: '۴. گوگل درایو، HTML و APK' },
        ]}
        currentIndex={sectionPage}
        onChangeIndex={setSectionPage}
        prevLabel="بخش قبلی"
        nextLabel="بخش بعدی"
      >
        {sectionPage === 0 && (
          <form
            onSubmit={handleSaveProfile}
            className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                <Shield className="h-4 w-4 text-sky-700 dark:text-sky-400" />
                <span>مشخصات، آواتار و امنیت پروفایل مهارت‌جو</span>
              </h2>
              <ProfileAvatar
                name={nameInput || activeProfile.name}
                avatarId={avatarInput}
                avatarDataUrl={avatarPhotoInput || undefined}
                size="md"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                ثبت یا ویرایش نام مهارت‌جو
              </label>
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="نام خود را بنویسید (در صورت خالی بودن: مهارت‌جو)"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                پس از ذخیره، نام شما بلافاصله زیر تصویر آواتار در نوار بالای صفحه و در بخش خوش‌آمدگویی نمایش داده می‌شود.
              </p>
            </div>

            <div>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  انتخاب کاراکتر مدرن (۶ خانم و ۶ آقا) یا عکس گالری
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

              <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/40">
                <div>
                  <div className="mb-2.5 flex items-center gap-1.5 text-[11px] font-bold text-rose-700 dark:text-rose-300">
                    <span className="h-2 w-2 rounded-full bg-rose-500" />
                    <span>آواتارهای خانم (۶ عدد)</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2.5">
                    {FEMALE_AVATAR_PRESETS.map((p) => {
                      const selected = !avatarPhotoInput && avatarInput === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            setAvatarInput(p.id);
                            setAvatarPhotoInput(null);
                          }}
                          className={`flex flex-col items-center gap-1.5 rounded-xl border bg-white p-2.5 text-center transition dark:bg-slate-900 ${
                            selected
                              ? 'border-2 border-blue-600 bg-blue-50/70 ring-2 ring-blue-500/35 dark:border-blue-400 dark:bg-blue-950/40'
                              : 'border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800'
                          }`}
                        >
                          <div className="relative h-14 w-14">
                            <div
                              className={`h-full w-full overflow-hidden rounded-full transition ${
                                selected ? 'ring-2 ring-blue-600 ring-offset-2 dark:ring-blue-400 dark:ring-offset-slate-900' : ''
                              }`}
                            >
                              <DiceBearAvatar preset={p} alt={p.label} className="h-full w-full" />
                            </div>
                            {selected && (
                              <span
                                aria-hidden="true"
                                className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-emerald-500 text-white shadow-sm dark:border-slate-900"
                              >
                                <Check className="h-3 w-3 stroke-[3]" />
                              </span>
                            )}
                          </div>
                          <span
                            className={`truncate text-[11px] font-medium ${
                              selected ? 'font-bold text-blue-700 dark:text-blue-300' : 'text-slate-700 dark:text-slate-200'
                            }`}
                          >
                            {p.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="border-t border-slate-200 pt-3 dark:border-slate-800">
                  <div className="mb-2.5 flex items-center gap-1.5 text-[11px] font-bold text-sky-700 dark:text-sky-300">
                    <span className="h-2 w-2 rounded-full bg-sky-600" />
                    <span>آواتارهای آقا (۶ عدد)</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2.5">
                    {MALE_AVATAR_PRESETS.map((p) => {
                      const selected = !avatarPhotoInput && avatarInput === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            setAvatarInput(p.id);
                            setAvatarPhotoInput(null);
                          }}
                          className={`flex flex-col items-center gap-1.5 rounded-xl border bg-white p-2.5 text-center transition dark:bg-slate-900 ${
                            selected
                              ? 'border-2 border-blue-600 bg-blue-50/70 ring-2 ring-blue-500/35 dark:border-blue-400 dark:bg-blue-950/40'
                              : 'border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800'
                          }`}
                        >
                          <div className="relative h-14 w-14">
                            <div
                              className={`h-full w-full overflow-hidden rounded-full transition ${
                                selected ? 'ring-2 ring-blue-600 ring-offset-2 dark:ring-blue-400 dark:ring-offset-slate-900' : ''
                              }`}
                            >
                              <DiceBearAvatar preset={p} alt={p.label} className="h-full w-full" />
                            </div>
                            {selected && (
                              <span
                                aria-hidden="true"
                                className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-emerald-500 text-white shadow-sm dark:border-slate-900"
                              >
                                <Check className="h-3 w-3 stroke-[3]" />
                              </span>
                            )}
                          </div>
                          <span
                            className={`truncate text-[11px] font-medium ${
                              selected ? 'font-bold text-blue-700 dark:text-blue-300' : 'text-slate-700 dark:text-slate-200'
                            }`}
                          >
                            {p.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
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
        )}

        {sectionPage === 1 && (
          <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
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
        )}

        {sectionPage === 2 && (
          <div className="space-y-5">
            {/* بخش ۱: وضعیت نسخه فعلی و به‌روزرسانی مستقیم برنامه */}
            <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
              {/* نمایش شماره نسخه فعلی و وضعیت برنامه */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
                <div className="space-y-1">
                  <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                    <RefreshCw className="h-4 w-4 text-sky-700 dark:text-sky-400" />
                    <span>به‌روزرسانی مستقیم برنامه</span>
                  </h2>
                  <p className="text-xs leading-6 text-slate-600 dark:text-slate-400">
                    تمامی درس‌ها، ویدیوها و بسته‌های جدید آموزشی را بدون نیاز به خروج از برنامه، مستقیماً در همین نسخه نصب کنید.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs dark:border-slate-800 dark:bg-slate-950">
                    <span className="text-slate-500 dark:text-slate-400">نسخه فعلی: </span>
                    <strong className="font-bold text-slate-900 dark:text-white tabular-nums">
                      {toPersianDigits(currentVersion)}
                    </strong>
                    <span className="mx-1.5 text-slate-300 dark:text-slate-700">|</span>
                    <span className="text-slate-500 dark:text-slate-400">{APP_RELEASE_DATE}</span>
                  </div>
                  <div
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold ${
                      hasUpdateAvailable
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                        : isOnline
                          ? 'border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-800 dark:bg-sky-950/40 dark:text-sky-300'
                          : 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      {hasUpdateAvailable
                        ? `نسخه جدید (${toPersianDigits(remoteInfo?.version || 'جدید')}) آماده نصب`
                        : isOnline
                          ? 'وضعیت: آنلاین و آماده بررسی'
                          : 'وضعیت: آفلاین (آماده نصب بسته فایل)'}
                    </span>
                  </div>
                </div>
              </div>

              {/* ضمانت حفظ اطلاعات مهارت‌جو هنگام آپدیت */}
              <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs leading-6 text-emerald-950 dark:border-emerald-900/70 dark:bg-emerald-950/30 dark:text-emerald-200">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
                <span>
                  <strong>حفظ کامل اطلاعات شما:</strong> هنگام اعمال هرگونه به‌روزرسانی، تمام پیشرفت درس‌ها، نمرات آزمون‌ها، آواتار و یادداشت‌های شخصی شما به هیچ وجه پاک نمی‌شوند و کاملاً دست‌نخورده باقی می‌مانند.
                </span>
              </div>

              {/* دو روش ساده و بدون دردسر برای مهارت‌جو */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {/* روش اول: به‌روزرسانی ابری مستقیم از سرور */}
                <div className="flex flex-col justify-between space-y-4 rounded-xl border border-sky-200 bg-sky-50/40 p-4 sm:p-5 dark:border-sky-900/70 dark:bg-sky-950/20">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-sky-900 dark:text-sky-200">
                      <Globe className="h-4 w-4 text-sky-700 dark:text-sky-400" />
                      <span>روش اول: به‌روزرسانی ابری مستقیم (آنلاین)</span>
                    </div>
                    <p className="text-xs leading-6 text-slate-600 dark:text-slate-300">
                      با زدن این دکمه، برنامه مستقیماً به سرور ابری متصل می‌شود و در صورت انتشار نسخه جدید، درس‌ها، ویدیوها و حتی ظاهر و ساختار کامل نسخه جدید را بدون پاک شدن نمرات و پیشرفت‌های شما ذخیره و به‌صورت زنده اعمال می‌کند.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => void handleOnlineAutoUpdate()}
                    disabled={checking || updating}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-sky-700 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-sky-800 disabled:opacity-60 dark:bg-sky-600 dark:hover:bg-sky-500"
                  >
                    <RefreshCw className={`h-4 w-4 shrink-0 ${checking || updating ? 'animate-spin' : ''}`} />
                    <span>
                      {checking || updating
                        ? 'در حال بررسی و اعمال به‌روزرسانی...'
                        : '🔄 بررسی و اعمال به‌روزرسانی جدید'}
                    </span>
                  </button>
                </div>

                {/* روش دوم: نصب مستقیم بسته آپدیت با فایل JSON */}
                <div className="flex flex-col justify-between space-y-4 rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 sm:p-5 dark:border-emerald-900/70 dark:bg-emerald-950/20">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-emerald-900 dark:text-emerald-200">
                      <PackageCheck className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
                      <span>روش دوم: نصب مستقیم بسته آپدیت با فایل JSON</span>
                    </div>
                    <p className="text-xs leading-6 text-slate-600 dark:text-slate-300">
                      اگر فایل آپدیت (<span className="font-mono-code font-semibold">.json</span>) را دریافت کرده‌اید، با انتخاب آن تمام درس‌ها، ویدیوها و فایل‌های جدید بلافاصله داخل همین اپلیکیشن نصب و جایگزین می‌شوند.
                    </p>
                  </div>

                  <label
                    className={`inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-800 ${
                      installingPackage ? 'pointer-events-none opacity-60' : ''
                    }`}
                  >
                    <FileUp className="h-4 w-4 shrink-0" />
                    <span>
                      {installingPackage ? 'در حال نصب بسته به‌روزرسانی...' : 'انتخاب و نصب بسته به‌روزرسانی'}
                    </span>
                    <input
                      type="file"
                      accept=".json,application/json"
                      onChange={handleImportContentUpdate}
                      disabled={installingPackage}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {statusMessage && (
                <div
                  className={`rounded-lg border px-4 py-2.5 text-xs font-medium ${
                    statusError
                      ? 'border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200'
                      : hasUpdateAvailable || statusMessage.includes('✅') || statusMessage.includes('موفقیت')
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
                        : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300'
                  }`}
                >
                  {statusMessage}
                </div>
              )}

              {contentUpdateMessage && (
                <div
                  className={`rounded-lg border px-4 py-2.5 text-xs font-medium ${
                    contentUpdateOk === false
                      ? 'border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200'
                      : 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                  }`}
                >
                  {contentUpdateMessage}
                </div>
              )}

              <div className="space-y-2 rounded-lg border border-slate-200 p-4 dark:border-slate-800">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                  {hasUpdateAvailable && remoteInfo?.version
                    ? `تغییرات نسخه جدید (${toPersianDigits(remoteInfo.version)})`
                    : `تغییرات این نسخه (${toPersianDigits(currentVersion)})`}
                </h3>
                <ul className="list-disc space-y-1 pr-4 text-xs leading-6 text-slate-600 dark:text-slate-400">
                  {(hasUpdateAvailable && remoteInfo?.notes?.length ? remoteInfo.notes : installedNotes).map(
                    (note, idx) => (
                      <li key={idx}>{note}</li>
                    )
                  )}
                </ul>
              </div>
            </section>

            <section className="space-y-4 rounded-xl border border-sky-200 bg-sky-50/40 p-5 sm:p-6 dark:border-sky-900/60 dark:bg-sky-950/20">
              <div className="space-y-1">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  💻 نسخه دسکتاپ (کامپیوتر و لپ‌تاپ)
                </h2>
                <p className="text-xs leading-6 text-slate-600 dark:text-slate-400">
                  بدون نیاز به کپی یا تایپ لینک، کل برنامه را به صورت یک فایل مستقل دانلود کنید و با دو بار کلیک روی آن، به شکل کامل و آفلاین روی کامپیوتر یا لپ‌تاپ اجرا نمایید.
                </p>
              </div>

              <button
                type="button"
                disabled={downloadingDesktop}
                onClick={async () => {
                  setDownloadingDesktop(true);
                  setDesktopDownloadMsg('');
                  try {
                    const res = await downloadStandaloneIndexHtml('ICDL-Academy-Desktop.html');
                    const mb = (res.byteSize / (1024 * 1024)).toFixed(1);
                    setDesktopDownloadMsg(
                      `✅ فایل مستقل دسکتاپ (${res.fileName} - ${toPersianDigits(mb)} مگابایت) دانلود شد. روی آن دو بار کلیک کنید تا آفلاین اجرا شود.`
                    );
                  } catch {
                    setDesktopDownloadMsg('دانلود فایل دسکتاپ با خطا مواجه شد. لطفاً دوباره تلاش کنید.');
                  } finally {
                    setDownloadingDesktop(false);
                  }
                }}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-sky-700 px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm transition hover:bg-sky-800 disabled:opacity-60"
              >
                <Download className="h-4 w-4 shrink-0" />
                <span>
                  {downloadingDesktop
                    ? 'در حال آماده‌سازی و دانلود فایل دسکتاپ...'
                    : '⬇️ دانلود مستقیم فایل دسکتاپ (اجرای آفلاین در کامپیوتر)'}
                </span>
              </button>

              {desktopDownloadMsg && (
                <p className="text-xs font-medium text-emerald-800 dark:text-emerald-300">
                  {desktopDownloadMsg}
                </p>
              )}

              <div className="rounded-lg border border-sky-200/80 bg-white/80 p-3.5 text-xs leading-6 text-slate-700 dark:border-sky-900/60 dark:bg-slate-900/70 dark:text-slate-300">
                برای هماهنگ کردن پیشرفت دروس و کارنامه بین گوشی و کامپیوتر، کافی است از منوی{' '}
                <strong>کارنامه، گواهی و بازیابی</strong> دکمه <strong>پشتیبان‌گیری</strong> را بزنید و فایل را در دستگاه دیگر{' '}
                <strong>بازیابی</strong> کنید.
              </div>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                پشتیبان‌گیری، بازیابی پیشرفت مهارت‌جو و مرور از ابتدا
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
          </div>
        )}

        {sectionPage === 3 && (
          <div className="space-y-5">
            <GoogleDriveExportCard />

            <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
                <div>
                  <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                    <Smartphone className="h-5 w-5 text-sky-700 dark:text-sky-400" />
                    <span>نصب روی موبایل (PWA) و تبدیل به فایل APK اندروید</span>
                  </h2>
                </div>
                <div className="flex flex-wrap items-center gap-2">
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
                    این برنامه دارای Service Worker و Web App Manifest استاندارد است. روی گوشی اندروید (مرورگر Chrome) گزینه <strong>Install app</strong> و روی ویندوز/مک آیکون نصب نوار آدرس را بزنید تا همانند یک اپلیکیشن مستقل بدون نوار مرورگر و با آیکون اختصاصی اجرا شود.
                  </p>
                </div>

                <div className="space-y-2 rounded-lg border border-slate-200 p-4 dark:border-slate-800">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">۲. ذخیره یک‌بار فایل‌ها و اجرای کامل آفلاین</h3>
                  <p>
                    <strong>کاملاً آفلاین پس از یک بار دریافت:</strong> تمام ۴۲ درس، تمرین‌ها، تصاویر سخت‌افزاری، میانبرهای کیبورد، آزمون‌ها، فایل‌های PDF/ویدیو/صوت ذخیره‌شده در کتابخانه آفلاین و کارنامه‌ها روی دستگاه شما ذخیره می‌شوند.<br />
                    فایل تک‌سندی <span className="font-mono-code">ICDL-Academy-Offline.html</span> نیز در هر مرورگر موبایل یا رایانه حتی بدون اینترنت قابل اجراست.
                  </p>
                </div>

                <div className="space-y-2 rounded-lg border border-slate-200 p-4 dark:border-slate-800 md:col-span-2">
                  <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white">
                    <Info className="h-4 w-4 text-amber-600" />
                    <span>۳. تبدیل پروژه به فایل نصبی APK اندروید</span>
                  </h3>
                  <p>
                    پیکربندی کامل PWA و فایل <span className="font-mono-code">capacitor.config.json</span> آماده است تا در عرض چند دقیقه خروجی واقعی APK بسازید:
                  </p>
                  <ol className="list-decimal space-y-1.5 pr-5">
                    <li>
                      <strong>روش Capacitor و Android Studio:</strong> دستورهای <span className="font-mono-code">npm run build</span> و <span className="font-mono-code">npx cap add android && npx cap copy</span> را اجرا کرده و از منوی <span className="font-mono-code">Build &gt; Build APK</span> فایل APK کاملاً آفلاین خروجی بگیرید.
                    </li>
                    <li>
                      <strong>روش سریع TWA با Bubblewrap:</strong> پس از باز کردن لینک HTTPS، دستورهای <span className="font-mono-code">npx @bubblewrap/cli init --manifest=URL/manifest.webmanifest</span> و <span className="font-mono-code">npx @bubblewrap/cli build</span> فایل APK می‌سازند.
                    </li>
                  </ol>
                </div>
              </div>
            </section>
          </div>
        )}
      </HorizontalPager>
    </div>
  );
};
