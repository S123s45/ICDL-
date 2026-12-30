import React, { useRef, useState } from 'react';
import {
  Award,
  Bookmark,
  BookOpen,
  CalendarCheck2,
  ClipboardCheck,
  FilePenLine,
  GraduationCap,
  Keyboard,
  KeyRound,
  Layers,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  MessageSquarePlus,
  Monitor,
  Moon,
  PlayCircle,
  RefreshCw,
  Search,
  Settings,
  Sun,
  Wifi,
  WifiOff,
  Wrench,
  X,
  XCircle,
} from 'lucide-react';
import { AdminPanelView } from './components/AdminPanelView';
import { ComputerLabView } from './components/ComputerLabView';
import { AnswerKeysView, FinalExamView } from './components/AnswerKeysAndFinalExam';
import { BookmarksAndNotesView } from './components/BookmarksAndNotesView';
import { DiceBearAvatar, OfflineBanner } from './components/CommonUI';
import { DashboardView, ModulesView } from './components/DashboardAndModules';
import { FeedbackView } from './components/FeedbackView';
import { HundredDayPlanView } from './components/HundredDayPlanView';
import { LessonsView } from './components/LessonsView';
import { MCQExamView } from './components/MCQExamView';
import { PracticalExamView } from './components/PracticalExamView';
import { ProfileGate } from './components/ProfileGate';
import { ProfileReportView } from './components/ProfileReportView';
import { SettingsAndGuideView } from './components/SettingsAndGuideView';
import { ShortcutsView } from './components/ShortcutsView';
import { SmartSearchPanel } from './components/SmartSearchBar';
import { ExercisesView, VideosView } from './components/VideosAndExercises';
import { WrittenExamView } from './components/WrittenExamView';
import { AppProvider, useApp } from './context/AppContext';
import { useAppUpdater } from './hooks/useAppUpdater';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { hasCustomOwnerPasscode } from './services/storage';
import { NavSection } from './types/icdl';
import { AVATAR_PRESETS, toPersianDigits } from './utils/assets';

interface NavItem {
  id: NavSection;
  label: string;
  group: 'study' | 'assess' | 'account';
  icon: React.ComponentType<{ className?: string }>;
  adminOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'داشبورد مهارت‌جو', group: 'study', icon: LayoutDashboard },
  { id: 'hundred-day-plan', label: 'برنامه و چالش ۱۰۰ روزه ICDL', group: 'study', icon: CalendarCheck2 },
  { id: 'modules', label: 'هفت مهارت ICDL', group: 'study', icon: Layers },
  { id: 'lessons', label: 'درس‌های گام‌به‌گام', group: 'study', icon: BookOpen },
  { id: 'bookmarks-notes', label: 'درس‌های نشان‌شده و یادداشت‌های من', group: 'study', icon: Bookmark },
  { id: 'videos', label: 'کتابخانه ویدیو و فایل‌ها', group: 'study', icon: PlayCircle },
  { id: 'shortcuts', label: 'میانبرهای کیبورد', group: 'study', icon: Keyboard },
  { id: 'exercises', label: 'تمرین‌های عملی', group: 'study', icon: Wrench },
  { id: 'simulator', label: 'شبیه‌ساز کامپیوتر', group: 'study', icon: Monitor },
  { id: 'mcq-exams', label: 'آزمون چهارگزینه‌ای', group: 'assess', icon: ClipboardCheck },
  { id: 'written-exams', label: 'آزمون تشریحی', group: 'assess', icon: FilePenLine },
  { id: 'practical-exams', label: 'آزمون‌های عملی', group: 'assess', icon: Wrench },
  { id: 'answer-keys', label: 'کلید و راهنمای تصحیح', group: 'assess', icon: KeyRound },
  { id: 'final-exam', label: 'آزمون جامع نهایی', group: 'assess', icon: GraduationCap },
  { id: 'profile', label: 'کارنامه، گواهی و بازیابی', group: 'account', icon: Award },
  { id: 'feedback', label: 'نظرات و پیشنهادات', group: 'account', icon: MessageSquarePlus },
  { id: 'settings', label: 'تنظیمات و نصب', group: 'account', icon: Settings },
];

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class AppErrorBoundary extends React.Component<
  {
    children: React.ReactNode;
    scope?: 'app' | 'section';
    onReset?: () => void;
  },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode; scope?: 'app' | 'section'; onReset?: () => void }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'خطای غیرمنتظره در نمایش صفحه رخ داد.',
    };
  }

  componentDidCatch(error: Error): void {
    console.error('UI ErrorBoundary caught:', error);
  }

  private handleRetry = () => {
    this.setState({ hasError: false, message: '' });
  };

  private handleBackToProfiles = () => {
    try {
      localStorage.removeItem('icdl_family_v1_active_profile');
    } catch {
      // ignore
    }
    this.setState({ hasError: false, message: '' });
    if (this.props.onReset) {
      try {
        this.props.onReset();
      } catch {
        window.location.reload();
      }
    } else {
      window.location.reload();
    }
  };

  render(): React.ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const isSection = this.props.scope === 'section';
    return (
      <div
        dir="rtl"
        className={
          isSection
            ? 'mx-auto my-8 max-w-lg rounded-2xl border border-rose-200 bg-white p-6 text-center shadow-sm dark:border-rose-900/60 dark:bg-slate-900'
            : 'flex min-h-screen items-center justify-center bg-slate-50 p-4 text-slate-900 dark:bg-slate-950 dark:text-slate-100'
        }
      >
        <div className={isSection ? 'space-y-4' : 'w-full max-w-md space-y-4 rounded-2xl border border-rose-200 bg-white p-6 text-center shadow-lg dark:border-rose-900/60 dark:bg-slate-900'}>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            خطای موقت در نمایش این بخش
          </h2>
          <p className="text-sm leading-7 text-slate-600 dark:text-slate-400">
            برای جلوگیری از سفید شدن صفحه، این خطا مهار شد. سوابق یادگیری شما کاملاً محفوظ است.
          </p>
          {this.state.message && (
            <p
              dir="ltr"
              className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-mono text-slate-600 break-words dark:bg-slate-800 dark:text-slate-300"
            >
              {this.state.message}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={this.handleRetry}
              className="min-h-[40px] rounded-lg bg-sky-700 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500"
            >
              تلاش مجدد
            </button>
            <button
              type="button"
              onClick={this.handleBackToProfiles}
              className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              بازگشت به انتخاب پروفایل
            </button>
          </div>
        </div>
      </div>
    );
  }
}

const AppShell: React.FC = () => {
  const {
    activeProfile,
    learningRecord,
    content,
    activeSection,
    adminSessionUnlocked,
    ownerAuthModalOpen,
    openOwnerAuthModal,
    closeOwnerAuthModal,
    unlockAdminSession,
    setActiveSection,
    logoutProfile,
    profileSwitcherOpen,
    openProfileSwitcher,
    closeProfileSwitcher,
    updateSettings,
    applyContentUpdatePackage,
    toast,
  } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [dismissedUpdateBanner, setDismissedUpdateBanner] = useState(false);
  const [exitConfirmOpen, setExitConfirmOpen] = useState(false);
  const [appExited, setAppExited] = useState(false);
  const [ownerPassInput, setOwnerPassInput] = useState('');
  const [ownerPassError, setOwnerPassError] = useState('');
  const headerTapTimestampsRef = useRef<number[]>([]);
  const isOnline = useOnlineStatus();
  const {
    hasUpdateAvailable,
    updating,
    remoteInfo,
    applyUpdate,
    checkAndInstallOnlineUpdate,
  } = useAppUpdater();

  const handleBannerUpdateClick = async () => {
    if (remoteInfo?.source === 'cloud_jsonbin' || remoteInfo?.cloudPayload) {
      await checkAndInstallOnlineUpdate(applyContentUpdatePackage);
      return;
    }
    await applyUpdate();
  };

  const handleHeaderBrandTap = (navigateDashboard: boolean) => {
    const now = Date.now();
    const recent = [...headerTapTimestampsRef.current.filter((t) => now - t < 2500), now];
    headerTapTimestampsRef.current = recent;
    if (recent.length >= 5) {
      headerTapTimestampsRef.current = [];
      if (adminSessionUnlocked) {
        setActiveSection('admin');
        setDrawerOpen(false);
      } else {
        setOwnerPassInput('');
        setOwnerPassError('');
        openOwnerAuthModal();
      }
      return;
    }
    if (navigateDashboard) {
      handleNavClick('dashboard');
    }
  };

  const handleOwnerModalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setOwnerPassError('');
    const ok = await unlockAdminSession(ownerPassInput);
    if (ok) {
      setOwnerPassInput('');
      closeOwnerAuthModal();
      setActiveSection('admin');
      setDrawerOpen(false);
    } else {
      setOwnerPassError('رمز عبور نادرست است.');
    }
  };

  const ownerAuthModal = ownerAuthModalOpen ? (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-400">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">ورود به بخش تنظیمات پیشرفته</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                برای فعال‌سازی بخش تنظیمات و انتشار به‌روزرسانی روی این دستگاه، رمز عبور را وارد کنید.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setOwnerPassInput('');
              setOwnerPassError('');
              closeOwnerAuthModal();
            }}
            aria-label="بستن پنجره ورود"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={(e) => void handleOwnerModalSubmit(e)} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              رمز عبور دسترسی
            </label>
            <input
              type="password"
              dir="ltr"
              value={ownerPassInput}
              onChange={(e) => setOwnerPassInput(e.target.value)}
              placeholder="رمز عبور..."
              autoFocus
              required
              className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            {!hasCustomOwnerPasscode() && !content.config.adminPasscodeHash && (
              <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                رمز پیش‌فرض اولیه: <strong className="font-mono-code">13701370</strong>
              </p>
            )}
            {ownerPassError && (
              <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">{ownerPassError}</p>
            )}
          </div>

          <button
            type="submit"
            className="w-full min-h-[44px] rounded-xl bg-sky-700 text-sm font-semibold text-white transition hover:bg-sky-800"
          >
            ورود و فعال‌سازی تنظیمات پیشرفته
          </button>
        </form>
      </div>
    </div>
  ) : null;

  const updateBanner =
    hasUpdateAvailable && !dismissedUpdateBanner ? (
      <div
        role="status"
        className="no-print border-b border-emerald-200 bg-emerald-50 text-emerald-950 dark:border-emerald-900 dark:bg-emerald-950/80 dark:text-emerald-100"
      >
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-2 text-xs sm:px-6">
          <div className="flex items-center gap-2 font-medium">
            <RefreshCw className={`h-3.5 w-3.5 shrink-0 ${updating ? 'animate-spin' : ''}`} />
            <span>
              نسخه جدید آکادمی هوشمند ICDL
              {remoteInfo?.version ? ` (${toPersianDigits(remoteInfo.version)})` : ''} آماده نصب است · سوابق یادگیری شما حفظ می‌شود.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void handleBannerUpdateClick()}
              disabled={updating}
              className="rounded-md bg-emerald-700 px-3 py-1 text-xs font-medium text-white transition hover:bg-emerald-800 disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              {updating ? 'در حال به‌روزرسانی...' : 'به‌روزرسانی اکنون'}
            </button>
            <button
              type="button"
              onClick={() => setDismissedUpdateBanner(true)}
              aria-label="بستن اعلان به‌روزرسانی"
              className="rounded p-1 text-emerald-800 hover:bg-emerald-100 dark:text-emerald-200 dark:hover:bg-emerald-900"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    ) : null;

  if (!activeProfile || !learningRecord) {
    if (adminSessionUnlocked && activeSection === 'admin') {
      return (
        <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
          <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
            <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6">
              <span className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
                آکادمی هوشمند ICDL · تنظیمات و انتشار محتوا
              </span>
              <button
                type="button"
                onClick={() => setActiveSection('dashboard')}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                بازگشت به صفحه پروفایل‌ها
              </button>
            </div>
          </header>
          <main className="mx-auto max-w-[1440px] px-4 py-6 pb-10 sm:px-6 lg:px-8">
            <AdminPanelView />
          </main>
          {ownerAuthModal}
          <OfflineBanner />
        </div>
      );
    }
    return (
      <>
        {updateBanner}
        <ProfileGate />
        {ownerAuthModal}
        <OfflineBanner />
      </>
    );
  }

  if (profileSwitcherOpen) {
    return (
      <>
        {updateBanner}
        <ProfileGate onClose={closeProfileSwitcher} />
        {ownerAuthModal}
        <OfflineBanner />
      </>
    );
  }

  const visibleNavItems = NAV_ITEMS;
  const isDark = learningRecord?.settings?.theme === 'dark';

  const handleNavClick = (section: NavSection) => {
    setActiveSection(section);
    setDrawerOpen(false);
  };

  const renderSection = () => {
    switch (activeSection) {
      case 'dashboard':
        return <DashboardView />;
      case 'hundred-day-plan':
        return <HundredDayPlanView />;
      case 'modules':
        return <ModulesView />;
      case 'lessons':
        return <LessonsView />;
      case 'bookmarks-notes':
        return <BookmarksAndNotesView />;
      case 'videos':
        return <VideosView />;
      case 'shortcuts':
        return <ShortcutsView />;
      case 'exercises':
        return <ExercisesView />;
      case 'simulator':
        return <ComputerLabView />;
      case 'mcq-exams':
        return <MCQExamView />;
      case 'written-exams':
        return <WrittenExamView />;
      case 'practical-exams':
        return <PracticalExamView />;
      case 'answer-keys':
        return <AnswerKeysView />;
      case 'final-exam':
        return <FinalExamView />;
      case 'profile':
        return <ProfileReportView />;
      case 'feedback':
        return <FeedbackView />;
      case 'settings':
        return <SettingsAndGuideView />;
      case 'admin':
        return <AdminPanelView />;
      default:
        return <DashboardView />;
    }
  };

  const renderSidebarLinks = () => {
    const groups: { key: NavItem['group']; heading: string }[] = [
      { key: 'study', heading: 'آموزش و تمرین' },
      { key: 'assess', heading: 'ارزشیابی و آزمون' },
      { key: 'account', heading: 'پرونده مهارت‌جو و تنظیمات' },
    ];

    return (
      <div className="flex h-full flex-col justify-between">
        <div className="space-y-4">
          <div
            role="status"
            aria-label={isOnline ? 'وضعیت اتصال: آنلاین' : 'وضعیت اتصال: آفلاین'}
            className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-[11px] font-semibold transition ${
              isOnline
                ? 'border-emerald-200 bg-emerald-50/85 text-emerald-900 dark:border-emerald-900/70 dark:bg-emerald-950/40 dark:text-emerald-200'
                : 'border-amber-200 bg-amber-50/90 text-amber-950 dark:border-amber-900/70 dark:bg-amber-950/40 dark:text-amber-200'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${
                  isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                }`}
              />
              {isOnline ? (
                <Wifi className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <WifiOff className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
              )}
              <span className="truncate">
                {isOnline ? 'آنلاین · پخش و دریافت فعال' : 'آفلاین · اجرا از حافظه دستگاه'}
              </span>
            </div>
          </div>
          <div className="pb-1">
            <SmartSearchPanel compact onNavigate={() => setDrawerOpen(false)} />
          </div>
          {groups.map((grp) => {
            const items = visibleNavItems.filter((i) => i.group === grp.key);
            return (
              <div key={grp.key}>
                <div className="mb-1.5 px-3 text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                  {grp.heading}
                </div>
                <nav className="space-y-0.5">
                  {items.map((item) => {
                    const Icon = item.icon;
                    const active = activeSection === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleNavClick(item.id)}
                        className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-right text-xs font-medium transition whitespace-nowrap ${
                          active
                            ? 'bg-sky-700 text-white dark:bg-sky-600'
                            : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/80'
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                  {grp.key === 'account' && (
                    <button
                      type="button"
                      onClick={() => {
                        setDrawerOpen(false);
                        setExitConfirmOpen(true);
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-right text-base font-bold text-red-600 transition hover:bg-red-50 whitespace-nowrap dark:text-red-400 dark:hover:bg-red-950/40"
                    >
                      <XCircle className="h-5 w-5 shrink-0 text-red-600 dark:text-red-400" />
                      <span className="truncate">خروج از برنامه</span>
                    </button>
                  )}
                </nav>
              </div>
            );
          })}
        </div>

        <div className="mt-6 space-y-2 border-t border-slate-200 pt-4 dark:border-slate-800">
          <div className="flex items-center justify-between gap-2 px-1">
            <button
              type="button"
              onClick={() => updateSettings({ theme: isDark ? 'light' : 'dark' })}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              <span>{isDark ? 'حالت روشن' : 'حالت تیره'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setDrawerOpen(false);
                openProfileSwitcher();
              }}
              title="تغییر پروفایل"
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>تغییر پروفایل</span>
            </button>
          </div>
        </div>
      </div>
    );
  };

  if (appExited) {
    return (
      <div
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-slate-50 p-6 text-slate-900 dark:bg-slate-950 dark:text-slate-100"
      >
        <div className="w-full max-w-sm space-y-5 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-lg dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-50 text-3xl dark:bg-sky-950/50">
            👋
          </div>
          <div className="space-y-2">
            <h1 className="text-lg font-extrabold text-slate-900 dark:text-white">
              با آرزوی موفقیت در یادگیری ICDL
            </h1>
            <p className="text-xs leading-6 text-slate-600 dark:text-slate-400">
              خروج با موفقیت انجام شد و تمامی پیشرفت‌ها و سوابق شما روی دستگاه محفوظ است. اکنون می‌توانید پنجره یا برنامه را ببندید.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAppExited(false)}
            className="inline-flex w-full items-center justify-center rounded-xl bg-sky-700 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500"
          >
            بازگشت به برنامه
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Compact Header with Unified Hamburger Button & Profile Avatar Column */}
      <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
        <div className="mx-auto flex min-h-[60px] max-w-[1440px] items-center justify-between gap-1.5 sm:gap-4 px-2.5 py-1 sm:px-6">
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="باز کردن منوی اصلی بخش‌ها"
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 sm:px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 xl:hidden dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Menu className="h-4 w-4 shrink-0" />
              <span className="hidden min-[420px]:inline">منوی بخش‌ها</span>
              <span className="min-[420px]:hidden">منو</span>
            </button>
            <button
              type="button"
              onClick={() => handleHeaderBrandTap(true)}
              className="whitespace-nowrap shrink-0 text-[0.88rem] sm:text-base font-extrabold tracking-tight text-slate-900 dark:text-white select-none"
            >
              آکادمی هوشمند ICDL
            </button>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchModalOpen(true)}
              aria-label="جستجوی سریع هوشمند"
              title="جستجوی سریع در دروس، میانبرها و فایل‌ها"
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 p-2 sm:px-2.5 sm:py-1.5 text-xs font-semibold text-sky-800 transition hover:bg-sky-100 whitespace-nowrap shrink-0 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-200 dark:hover:bg-sky-900"
            >
              <Search className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">جستجوی سریع</span>
            </button>

            {(() => {
              const activeAvatarPreset =
                AVATAR_PRESETS.find((p) => p.id === activeProfile.avatarId) || AVATAR_PRESETS[0];
              const displayStudentName = activeProfile.name?.trim() || 'مهارت‌جو';
              return (
                <button
                  type="button"
                  onClick={() => handleNavClick('settings')}
                  title={`پروفایل ${displayStudentName} · ویرایش نام و آواتار`}
                  aria-label={`پروفایل ${displayStudentName} و ویرایش نام و آواتار`}
                  className="ml-1 sm:ml-2 flex shrink-0 flex-col items-center gap-0.5 rounded-lg px-1 py-0.5 transition hover:bg-slate-100/70 focus:outline-none dark:hover:bg-slate-800/60"
                >
                  <span className="relative block h-[38px] w-[38px] sm:h-[40px] sm:w-[40px] shrink-0 overflow-hidden rounded-full bg-white shadow-xs ring-2 ring-sky-600 ring-offset-1 ring-offset-white dark:bg-slate-800 dark:ring-sky-400 dark:ring-offset-slate-900">
                    {activeProfile.avatarDataUrl ? (
                      <img
                        src={activeProfile.avatarDataUrl}
                        alt={displayStudentName}
                        className="block h-full w-full object-cover object-[top_center]"
                      />
                    ) : (
                      <DiceBearAvatar
                        preset={activeAvatarPreset}
                        alt={displayStudentName}
                        className="block h-full w-full object-cover object-[top_center]"
                      />
                    )}
                  </span>
                  <span className="max-w-[74px] truncate text-[10px] leading-tight font-semibold text-slate-700 dark:text-slate-200">
                    {displayStudentName}
                  </span>
                </button>
              );
            })()}
          </div>
        </div>
      </header>

      {updateBanner}

      {/* Main Content Container (Single Source of Navigation via Unified Hamburger Drawer / Desktop Sidebar) */}
      <div className="mx-auto flex max-w-[1440px]">
        <aside className="no-print hidden w-64 shrink-0 border-l border-slate-200 bg-white px-4 py-6 dark:border-slate-800 dark:bg-slate-900 xl:block">
          <div className="sticky top-20 h-[calc(100vh-6rem)] overflow-y-auto">{renderSidebarLinks()}</div>
        </aside>

        <main className="min-w-0 flex-1 px-4 py-6 pb-10 sm:px-6 lg:px-8">
          <AppErrorBoundary key={activeSection} scope="section" onReset={logoutProfile}>
            {renderSection()}
          </AppErrorBoundary>
        </main>
      </div>

      {/* Unified Hamburger Slide-Over Drawer (Contains All App Sections Once) */}
      {drawerOpen && (
        <div className="no-print fixed inset-0 z-50 flex">
          <div className="w-76 max-w-[85vw] overflow-y-auto bg-white p-5 shadow-2xl dark:bg-slate-900">
            <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
              <div>
                <div className="text-sm font-extrabold text-slate-900 dark:text-white">آکادمی هوشمند ICDL</div>
                <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">فهرست کامل بخش‌ها</div>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="بستن فهرست"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderSidebarLinks()}
          </div>
          <div className="flex-1 bg-slate-950/50" onClick={() => setDrawerOpen(false)} />
        </div>
      )}

      {/* Smart Search Overlay Modal */}
      {searchModalOpen && (
        <div className="no-print fixed inset-0 z-50 flex items-start justify-center bg-slate-950/60 p-3 pt-14 sm:p-6 sm:pt-20 backdrop-blur-xs">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-2xl dark:border-slate-800 dark:bg-slate-900 space-y-3">
            <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-2.5 dark:border-slate-800">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <Search className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                <span>جستجوی سریع هوشمند (آفلاین و لحظه‌ای)</span>
              </div>
              <button
                type="button"
                onClick={() => setSearchModalOpen(false)}
                aria-label="بستن جستجو"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <SmartSearchPanel autoFocus onNavigate={() => setSearchModalOpen(false)} />
          </div>
        </div>
      )}

      {/* Subtle Toast */}
      {toast && (
        <div
          role="status"
          className={`no-print fixed top-16 left-4 z-50 rounded-lg border px-4 py-2.5 text-xs font-medium shadow-lg ${
            toast.tone === 'success'
              ? 'border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-100'
              : toast.tone === 'warn'
                ? 'border-amber-300 bg-amber-50 text-amber-950 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100'
                : 'border-slate-300 bg-white text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white'
          }`}
        >
          {toast.message}
        </div>
      )}

      {ownerAuthModal}
      {exitConfirmOpen && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm space-y-4 rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-xl dark:bg-rose-950/60">
              🚪
            </div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              آیا قصد خروج از برنامه را دارید؟
            </h2>
            <p className="text-xs leading-6 text-slate-500 dark:text-slate-400">
              نگران نباشید؛ تمام پیشرفت دروس و نتایج آزمون‌های شما ذخیره شده است.
            </p>
            <div className="flex items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setExitConfirmOpen(false)}
                className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                انصراف
              </button>
              <button
                type="button"
                onClick={() => {
                  setExitConfirmOpen(false);
                  try {
                    window.close();
                  } catch {
                    // ignore WebView close restriction
                  }
                  setAppExited(true);
                }}
                className="flex-1 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-rose-700"
              >
                بله، خروج
              </button>
            </div>
          </div>
        </div>
      )}
      <OfflineBanner />
    </div>
  );
};

export default function App() {
  return (
    <AppErrorBoundary scope="app">
      <AppProvider>
        <AppShell />
      </AppProvider>
    </AppErrorBoundary>
  );
}
