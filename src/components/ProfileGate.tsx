import React, { useRef, useState } from 'react';
import { Check, CloudUpload, Download, ImagePlus, Lock, Plus, ShieldCheck, Trash2, Upload, UserCheck, Users, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { downloadStandaloneIndexHtml } from '../services/htmlExporter';
import { UserProfile } from '../types/icdl';
import {
  AVATAR_PRESETS,
  FEMALE_AVATAR_PRESETS,
  formatPersianDate,
  MALE_AVATAR_PRESETS,
  resizeAvatarImageFile,
} from '../utils/assets';
import { DiceBearAvatar, ProfileAvatar, PWAInstallButton, ResilientImage } from './CommonUI';
import { GoogleDriveExportCard } from './GoogleDriveExportCard';

export const ProfileGate: React.FC<{ onClose?: () => void }> = ({ onClose }) => {
  const {
    profiles,
    loginProfile,
    createProfile,
    applyContentUpdatePackage,
    importBackupJson,
    adminSessionUnlocked,
    openOwnerAuthModal,
    setActiveSection,
  } = useApp();
  const titleTapTimestampsRef = useRef<number[]>([]);
  const [selectedProfile, setSelectedProfile] = useState<UserProfile | null>(null);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);

  const [newName, setNewName] = useState('');
  const [newAvatar, setNewAvatar] = useState<string>(AVATAR_PRESETS[0].id);
  const [newAvatarDataUrl, setNewAvatarDataUrl] = useState<string | undefined>(undefined);
  const [newPin, setNewPin] = useState('');
  const [formError, setFormError] = useState('');
  const [importMessage, setImportMessage] = useState('');
  const [showExportModal, setShowExportModal] = useState(false);

  const handleSelectProfile = async (profile: UserProfile) => {
    setPinError('');
    try {
      if (!profile.pinHash) {
        const res = await loginProfile(profile.id);
        if (!res.ok) {
          setPinError(res.error || 'خطایی هنگام ورود به پروفایل رخ داد.');
        }
      } else {
        setSelectedProfile(profile);
        setPinInput('');
      }
    } catch {
      setPinError('خطایی هنگام ورود به پروفایل رخ داد. لطفاً دوباره تلاش کنید.');
    }
  };

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProfile) return;
    try {
      const res = await loginProfile(selectedProfile.id, pinInput);
      if (!res.ok) {
        setPinError(res.error || 'رمز نادرست است.');
      }
    } catch {
      setPinError('خطایی هنگام بررسی رمز رخ داد. لطفاً دوباره تلاش کنید.');
    }
  };

  const handlePickAvatarPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeAvatarImageFile(file);
      setNewAvatarDataUrl(dataUrl);
      setFormError('');
    } catch {
      setFormError('بارگذاری عکس ناموفق بود. لطفاً یک فایل تصویر معتبر انتخاب کنید.');
    }
    e.target.value = '';
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (newName.trim().length < 2) {
      setFormError('لطفاً نام مهارت‌جو را حداقل ۲ حرف وارد کنید.');
      return;
    }
    if (newPin.trim() && !/^\d{4,6}$/.test(newPin.trim())) {
      setFormError('رمز پین اختیاری باید ۴ تا ۶ رقم عددی باشد.');
      return;
    }
    try {
      const created = await createProfile({
        name: newName,
        avatarId: newAvatar,
        avatarDataUrl: newAvatarDataUrl,
        role: 'learner',
        pin: newPin,
      });
      const res = await loginProfile(created.id, newPin);
      if (!res.ok) {
        setFormError(res.error || 'خطایی هنگام ورود به پروفایل جدید رخ داد.');
      }
    } catch {
      setFormError('خطایی هنگام ساخت یا ورود به پروفایل رخ داد. لطفاً دوباره تلاش کنید.');
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
        setImportMessage(res.ok ? `${res.message} در حال تازه‌سازی برنامه...` : res.message);
        if (res.ok) {
          window.setTimeout(() => {
            window.location.reload();
          }, 900);
        }
      } else {
        const result = importBackupJson(text);
        setImportMessage(result.message);
      }
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:py-12">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
          <div>
            <h1
              onClick={() => {
                const now = Date.now();
                const recent = [...titleTapTimestampsRef.current.filter((t) => now - t < 2500), now];
                titleTapTimestampsRef.current = recent;
                if (recent.length >= 5) {
                  titleTapTimestampsRef.current = [];
                  if (adminSessionUnlocked) {
                    setActiveSection('admin');
                  } else {
                    openOwnerAuthModal();
                  }
                }
              }}
              className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white select-none"
            >
              آکادمی هوشمند ICDL
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              سامانه خصوصی و آفلاین آموزش، تمرین عملی و آزمون مهارت‌های هفت‌گانه رایانه ویژه مهارت‌جویان
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-sky-700 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-sky-800 whitespace-nowrap shrink-0 dark:bg-sky-600 dark:hover:bg-sky-500"
              >
                <X className="h-3.5 w-3.5" />
                <span>بازگشت به داشبورد</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => void downloadStandaloneIndexHtml('index.html')}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-sky-300 bg-sky-50 px-3 py-1.5 text-xs font-medium text-sky-900 transition hover:bg-sky-100 whitespace-nowrap shrink-0 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-200 dark:hover:bg-sky-900/60"
            >
              <Download className="h-3.5 w-3.5" />
              <span>دانلود index.html</span>
            </button>
            <button
              type="button"
              onClick={() => setShowExportModal(true)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-900 transition hover:bg-emerald-100 whitespace-nowrap shrink-0 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200 dark:hover:bg-emerald-900/60"
            >
              <CloudUpload className="h-3.5 w-3.5" />
              <span>ذخیره در Google Drive</span>
            </button>
            <PWAInstallButton variant="compact" />
          </div>
        </header>

        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <div className="mb-4 flex items-center justify-between gap-4">
                <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
                  <Users className="h-5 w-5 text-sky-700 dark:text-sky-400" />
                  <span>انتخاب پروفایل مهارت‌جو</span>
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateForm((v) => !v);
                    setSelectedProfile(null);
                  }}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-sky-700 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-sky-800 whitespace-nowrap shrink-0 dark:bg-sky-600 dark:hover:bg-sky-500"
                >
                  <Plus className="h-4 w-4" />
                  <span>{showCreateForm ? 'بازگشت به فهرست' : 'ایجاد پروفایل مهارت‌جوی جدید'}</span>
                </button>
              </div>

              {!showCreateForm ? (
                <div className="space-y-3">
                  {profiles.map((profile) => (
                    <button
                      key={profile.id}
                      type="button"
                      onClick={() => handleSelectProfile(profile)}
                      className="flex w-full items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 text-right transition hover:border-sky-500 hover:bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-500 dark:hover:bg-slate-800/70"
                    >
                      <div className="flex items-center gap-3.5">
                        <ProfileAvatar
                          name={profile.name}
                          avatarId={profile.avatarId}
                          avatarDataUrl={profile.avatarDataUrl}
                          size="md"
                        />
                        <div>
                          <div className="font-semibold text-slate-900 dark:text-white">{profile.name}</div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                            <span>مهارت‌جو</span>
                            <span aria-hidden="true">·</span>
                            <span>ایجاد: {formatPersianDate(profile.createdAt)}</span>
                            {profile.isDemoSample && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-amber-700 dark:text-amber-400">داده نمونه قابل حذف</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-xs font-medium text-sky-700 dark:text-sky-400">
                        {profile.pinHash ? (
                          <>
                            <Lock className="h-4 w-4" />
                            <span>ورود با رمز</span>
                          </>
                        ) : (
                          <>
                            <UserCheck className="h-4 w-4" />
                            <span>ورود</span>
                          </>
                        )}
                      </div>
                    </button>
                  ))}

                  {selectedProfile && (
                    <form
                      onSubmit={handleUnlock}
                      className="mt-4 rounded-xl border border-sky-300 bg-sky-50/60 p-4 dark:border-sky-800 dark:bg-sky-950/30"
                    >
                      <div className="text-sm font-semibold text-slate-900 dark:text-white">
                        ورود به پروفایل «{selectedProfile.name}»
                      </div>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                        برای حفظ حریم خصوصی سوابق یادگیری، رمز پین خود را وارد کنید.
                      </p>
                      <div className="mt-3 flex items-center gap-2">
                        <input
                          type="password"
                          inputMode="numeric"
                          value={pinInput}
                          onChange={(e) => setPinInput(e.target.value)}
                          placeholder="رمز پین ۴ تا ۶ رقمی"
                          className="w-full min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                          autoFocus
                        />
                        <button
                          type="submit"
                          className="min-h-[42px] rounded-lg bg-sky-700 px-4 py-2 text-sm font-medium text-white hover:bg-sky-800 whitespace-nowrap shrink-0"
                        >
                          ورود
                        </button>
                      </div>
                      {pinError && <p className="mt-2 text-xs font-medium text-rose-600 dark:text-rose-400">{pinError}</p>}
                    </form>
                  )}
                </div>
              ) : (
                <form
                  onSubmit={handleCreate}
                  className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                      نام مهارت‌جو
                    </label>
                    <input
                      type="text"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="مثلاً: سارا، امیر، علی..."
                      className="w-full min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      required
                    />
                  </div>

                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                        انتخاب آواتار مدرن (۶ خانم و ۶ آقا) یا عکس از گالری
                      </label>
                      <div className="flex items-center gap-2">
                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-sky-300 bg-sky-50 px-2.5 py-1.5 text-xs font-medium text-sky-800 hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/40 dark:text-sky-300">
                          <ImagePlus className="h-3.5 w-3.5" />
                          <span>آپلود عکس از گالری</span>
                          <input type="file" accept="image/*" onChange={handlePickAvatarPhoto} className="hidden" />
                        </label>
                        {newAvatarDataUrl && (
                          <button
                            type="button"
                            onClick={() => setNewAvatarDataUrl(undefined)}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-300 px-2 py-1.5 text-xs text-rose-700 dark:border-rose-800 dark:text-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>حذف عکس</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {newAvatarDataUrl && (
                      <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50/50 p-2.5 dark:border-emerald-900 dark:bg-emerald-950/30">
                        <img src={newAvatarDataUrl} alt="پیش‌نمایش آواتار" className="h-12 w-12 rounded-full object-cover" />
                        <span className="text-xs text-emerald-900 dark:text-emerald-200">
                          تصویر گالری انتخاب شد و روی پروفایل مهارت‌جو جایگزین می‌شود.
                        </span>
                      </div>
                    )}

                    <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/40">
                      <div>
                        <div className="mb-2.5 flex items-center gap-1.5 text-[11px] font-bold text-rose-700 dark:text-rose-300">
                          <span className="h-2 w-2 rounded-full bg-rose-500" />
                          <span>آواتارهای خانم (۶ عدد)</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2.5">
                          {FEMALE_AVATAR_PRESETS.map((preset) => {
                            const selected = !newAvatarDataUrl && newAvatar === preset.id;
                            return (
                              <button
                                key={preset.id}
                                type="button"
                                onClick={() => {
                                  setNewAvatarDataUrl(undefined);
                                  setNewAvatar(preset.id);
                                }}
                                className={`flex flex-col items-center gap-1.5 rounded-xl border bg-white p-2.5 transition dark:bg-slate-900 ${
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
                                    <DiceBearAvatar preset={preset} alt={preset.label} className="h-full w-full" />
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
                                  className={`text-[11px] font-medium ${
                                    selected ? 'font-bold text-blue-700 dark:text-blue-300' : 'text-slate-700 dark:text-slate-200'
                                  }`}
                                >
                                  {preset.label}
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
                          {MALE_AVATAR_PRESETS.map((preset) => {
                            const selected = !newAvatarDataUrl && newAvatar === preset.id;
                            return (
                              <button
                                key={preset.id}
                                type="button"
                                onClick={() => {
                                  setNewAvatarDataUrl(undefined);
                                  setNewAvatar(preset.id);
                                }}
                                className={`flex flex-col items-center gap-1.5 rounded-xl border bg-white p-2.5 transition dark:bg-slate-900 ${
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
                                    <DiceBearAvatar preset={preset} alt={preset.label} className="h-full w-full" />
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
                                  className={`text-[11px] font-medium ${
                                    selected ? 'font-bold text-blue-700 dark:text-blue-300' : 'text-slate-700 dark:text-slate-200'
                                  }`}
                                >
                                  {preset.label}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                      رمز پین خصوصی (اختیاری — ۴ تا ۶ رقم برای محافظت از پرونده مهارت‌جو)
                    </label>
                    <input
                      type="password"
                      inputMode="numeric"
                      value={newPin}
                      onChange={(e) => setNewPin(e.target.value)}
                      placeholder="در صورت خالی گذاشتن، ورود بدون رمز خواهد بود"
                      className="w-full min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    />
                  </div>

                  {formError && <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{formError}</p>}

                  <button
                    type="submit"
                    className="w-full min-h-[44px] rounded-lg bg-sky-700 py-2.5 text-sm font-medium text-white hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500"
                  >
                    ساخت پروفایل و شروع یادگیری
                  </button>
                </form>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                <span>تمامی داده‌ها به‌صورت محلی و خصوصی روی همین دستگاه ذخیره می‌شوند.</span>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-sky-700 hover:underline dark:text-sky-400">
                <Upload className="h-3.5 w-3.5" />
                <span>بازیابی از فایل پشتیبان JSON</span>
                <input type="file" accept=".json,application/json" onChange={handleImportFile} className="hidden" />
              </label>
            </div>
            {importMessage && (
              <p className="mt-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">{importMessage}</p>
            )}
          </div>

          <div className="lg:col-span-5">
            <div className="flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
              <div className="relative h-56 lg:h-64">
                <ResilientImage
                  imageKey="workspace"
                  alt="محیط مطالعه و یادگیری مهارت‌های هفت‌گانه ICDL"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    مسیر یادگیری جامع، ساده و کاملاً آفلاین
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-400">
                    هر مهارت‌جو پرونده یادگیری، آواتار یا عکس دلخواه، پیشرفت دروس، کارنامه آزمون‌ها و تکالیف عملی مستقل دارد و با یک بار دانلود فایل‌ها می‌تواند بدون نیاز به اینترنت مطالعه کند.
                  </p>
                </div>
                <div className="mt-4 border-t border-slate-200 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  ۷ مهارت استاندارد · سطوح مبتدی تا حرفه‌ای · میانبرهای کیبورد · آزمون‌های جامع فصلی و نهایی
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showExportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4">
          <div className="my-auto w-full max-w-2xl rounded-2xl border border-slate-200 bg-slate-50 p-4 shadow-2xl dark:border-slate-800 dark:bg-slate-950">
            <div className="mb-3 flex items-center justify-between gap-3 px-1">
              <span className="text-sm font-bold text-slate-900 dark:text-white">
                خروجی فایل index.html و ذخیره در Google Drive
              </span>
              <button
                type="button"
                onClick={() => setShowExportModal(false)}
                aria-label="بستن پنجره خروجی"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <GoogleDriveExportCard />
          </div>
        </div>
      )}
    </div>
  );
};
