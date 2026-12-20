import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  ClipboardCheck,
  FilePenLine,
  GraduationCap,
  Keyboard,
  KeyRound,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquarePlus,
  Moon,
  PlayCircle,
  RefreshCw,
  Settings,
  Shield,
  Sun,
  Wrench,
  X,
} from 'lucide-react';
import { AdminPanelView } from './components/AdminPanelView';
import { AnswerKeysView, FinalExamView } from './components/AnswerKeysAndFinalExam';
import { OfflineBanner, ProfileAvatar, PWAInstallButton } from './components/CommonUI';
import { DashboardView, ModulesView } from './components/DashboardAndModules';
import { FeedbackView } from './components/FeedbackView';
import { LessonsView } from './components/LessonsView';
import { MCQExamView } from './components/MCQExamView';
import { PracticalExamView } from './components/PracticalExamView';
import { ProfileGate } from './components/ProfileGate';
import { ProfileReportView } from './components/ProfileReportView';
import { SettingsAndGuideView } from './components/SettingsAndGuideView';
import { ShortcutsView } from './components/ShortcutsView';
import { ExercisesView, VideosView } from './components/VideosAndExercises';
import { WrittenExamView } from './components/WrittenExamView';
import { AppProvider, useApp } from './context/AppContext';
import { useAppUpdater } from './hooks/useAppUpdater';
import { NavSection } from './types/icdl';
import { toPersianDigits } from './utils/assets';

interface NavItem {
  id: NavSection;
  label: string;
  group: 'study' | 'assess' | 'account';
  icon: React.ComponentType<{ className?: string }>;
  adminOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'داشبورد دانشجو', group: 'study', icon: LayoutDashboard },
  { id: 'modules', label: 'هفت مهارت ICDL', group: 'study', icon: Layers },
  { id: 'lessons', label: 'درس‌های گام‌به‌گام', group: 'study', icon: BookOpen },
  { id: 'videos', label: 'کتابخانه ویدیو و فایل‌ها', group: 'study', icon: PlayCircle },
  { id: 'shortcuts', label: 'میانبرهای کیبورد', group: 'study', icon: Keyboard },
  { id: 'exercises', label: 'تمرین‌های عملی', group: 'study', icon: Wrench },
  { id: 'mcq-exams', label: 'آزمون چهارگزینه‌ای', group: 'assess', icon: ClipboardCheck },
  { id: 'written-exams', label: 'آزمون تشریحی', group: 'assess', icon: FilePenLine },
  { id: 'practical-exams', label: 'آزمون‌های عملی', group: 'assess', icon: Wrench },
  { id: 'answer-keys', label: 'کلید و راهنمای تصحیح', group: 'assess', icon: KeyRound },
  { id: 'final-exam', label: 'آزمون جامع نهایی', group: 'assess', icon: GraduationCap },
  { id: 'profile', label: 'کارنامه، گواهی و بازیابی', group: 'account', icon: Award },
  { id: 'feedback', label: 'نظرات و پیشنهادات', group: 'account', icon: MessageSquarePlus },
  { id: 'settings', label: 'تنظیمات و نصب', group: 'account', icon: Settings },
  { id: 'admin', label: 'پنل مدیریت مالک', group: 'account', icon: Shield, adminOnly: true },
];

const AppShell: React.FC = () => {
  const {
    activeProfile,
    learningRecord,
    activeSection,
    setActiveSection,
    logoutProfile,
    updateSettings,
    toast,
  } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [dismissedUpdateBanner, setDismissedUpdateBanner] = useState(false);
  const { hasUpdateAvailable, updating, remoteInfo, applyUpdate } = useAppUpdater();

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
              نسخه جدید آکادمی خانگی ICDL
              {remoteInfo?.version ? ` (${toPersianDigits(remoteInfo.version)})` : ''} آماده نصب است · سوابق یادگیری شما حفظ می‌شود.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void applyUpdate()}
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
    return (
      <>
        {updateBanner}
        <ProfileGate />
        <OfflineBanner />
      </>
    );
  }

  const visibleNavItems = NAV_ITEMS.filter((item) => !item.adminOnly || activeProfile.role === 'admin');
  const isDark = learningRecord.settings.theme === 'dark';

  const handleNavClick = (section: NavSection) => {
    setActiveSection(section);
    setDrawerOpen(false);
  };

  const renderSection = () => {
    switch (activeSection) {
      case 'dashboard':
        return <DashboardView />;
      case 'modules':
        return <ModulesView />;
      case 'lessons':
        return <LessonsView />;
      case 'videos':
        return <VideosView />;
      case 'shortcuts':
        return <ShortcutsView />;
      case 'exercises':
        return <ExercisesView />;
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
      { key: 'account', heading: 'پرونده دانشجو و مدیریت' },
    ];

    return (
      <div className="flex h-full flex-col justify-between">
        <div className="space-y-5">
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
              onClick={logoutProfile}
              title="تغییر پروفایل"
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>خروج</span>
            </button>
          </div>
          <div className="px-1">
            <PWAInstallButton variant="compact" />
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Compact Header with Unified Hamburger Button & Profile Pill (No Duplicate Bottom Nav) */}
      <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="باز کردن منوی اصلی بخش‌ها"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 xl:hidden dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Menu className="h-4 w-4" />
              <span>منوی بخش‌ها</span>
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('dashboard')}
              className="text-base font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 dark:text-white"
            >
              آکادمی خانگی ICDL
            </button>
          </div>

          <button
            type="button"
            onClick={() => handleNavClick('profile')}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-900 transition hover:bg-slate-100 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700"
          >
            <ProfileAvatar
              name={activeProfile.name}
              avatarId={activeProfile.avatarId}
              avatarDataUrl={activeProfile.avatarDataUrl}
              size="sm"
            />
            <span className="max-w-[120px] truncate">{activeProfile.name}</span>
          </button>
        </div>
      </header>

      {updateBanner}

      {/* Main Content Container (Single Source of Navigation via Unified Hamburger Drawer / Desktop Sidebar) */}
      <div className="mx-auto flex max-w-[1440px]">
        <aside className="no-print hidden w-64 shrink-0 border-l border-slate-200 bg-white px-4 py-6 dark:border-slate-800 dark:bg-slate-900 xl:block">
          <div className="sticky top-20 h-[calc(100vh-6rem)] overflow-y-auto">{renderSidebarLinks()}</div>
        </aside>

        <main className="min-w-0 flex-1 px-4 py-6 pb-10 sm:px-6 lg:px-8">{renderSection()}</main>
      </div>

      {/* Unified Hamburger Slide-Over Drawer (Contains All App Sections Once) */}
      {drawerOpen && (
        <div className="no-print fixed inset-0 z-50 flex">
          <div className="w-76 max-w-[85vw] overflow-y-auto bg-white p-5 shadow-2xl dark:bg-slate-900">
            <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
              <span className="text-sm font-bold text-slate-900 dark:text-white">فهرست کامل بخش‌ها</span>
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

      <OfflineBanner />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
