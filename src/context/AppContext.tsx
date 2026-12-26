import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  buildContentUpdatePackage,
  buildFullFamilyBackup,
  buildSingleProfileBackup,
  createEmptyLearningRecord,
  CustomContentStore,
  deleteLearningRecord,
  FamilyBackupPayload,
  getVideosForLesson,
  hashPin,
  hydrateEmbeddedSeedVaultFiles,
  loadActiveProfileId,
  loadContentStore,
  loadFeedbackItems,
  loadIsDeviceOwner,
  loadLearningRecord,
  loadProfiles,
  normalizeMcqQuestions,
  normalizeSkillModuleId,
  normalizeWrittenQuestions,
  playFeedbackChime,
  recordPublishedVersionMetadata,
  removeCustomQuestionBackup,
  saveActiveProfileId,
  saveContentStore,
  saveCustomQuestionsBackupFromStore,
  saveFeedbackItems,
  saveIsDeviceOwner,
  saveLearningRecord,
  saveProfiles,
  syncLessonsWithVideos,
  upgradeLegacyVideoUrls,
  upsertCustomQuestionBackup,
  verifyAdminPasscode,
} from '../services/storage';
import { deleteVaultFile, restoreVaultFilesFromSeed } from '../services/fileVault';
import { lockCloudMasterKey, unlockCloudMasterKey } from '../services/cloudUpdate';
import { syncLearnerToCloudRegistry } from '../services/learnerRegistry';
import { bumpVersionString, compareSemver, getEffectiveAppVersion, normalizeReleaseNotes } from '../utils/version';
import { DEFAULT_VIDEOS } from '../data/videosAndExercises';
import {
  CurriculumConfig,
  FinalExamAttempt,
  Lesson,
  LibraryMediaItem,
  MAX_VIDEOS_PER_LESSON,
  MCQExamAttempt,
  MCQQuestion,
  NavSection,
  PracticalExamTask,
  PracticalSubmission,
  SimulatorLaunchContext,
  SkillModule,
  SkillModuleId,
  StudentFeedbackItem,
  UserLearningRecord,
  UserProfile,
  UserRole,
  UserSettings,
  VideoResource,
  WrittenExamSubmission,
  WrittenQuestion,
} from '../types/icdl';

const DEFAULT_VIDEO_MAP = new Map(DEFAULT_VIDEOS.map((v) => [v.id, v]));
const upgradeVideoArray = (videos: VideoResource[]): VideoResource[] =>
  videos.map((v) => upgradeLegacyVideoUrls(v, DEFAULT_VIDEO_MAP));

interface AppContextValue {
  profiles: UserProfile[];
  activeProfile: UserProfile | null;
  learningRecord: UserLearningRecord | null;
  content: CustomContentStore;
  activeSection: NavSection;
  selectedModuleId: SkillModuleId | null;
  selectedLessonId: string | null;
  searchHighlightQuery: string;
  selectedShortcutId: string | null;
  selectedLibraryRequest: { tab: 'videos' | 'offline_media'; mediaId?: string; query?: string; tick: number } | null;
  simulatorContext: SimulatorLaunchContext | null;
  setSearchHighlightQuery: (query: string) => void;
  setActiveSection: (section: NavSection) => void;
  openSimulator: (ctx: SimulatorLaunchContext) => void;
  clearSimulatorContext: () => void;
  openModule: (moduleId: SkillModuleId) => void;
  openLesson: (lessonId: string) => void;
  openLessonFromSearch: (lessonId: string, query: string) => void;
  openShortcutFromSearch: (shortcutId: string, query: string) => void;
  openLibraryMediaFromSearch: (mediaId: string, query: string) => void;
  loginProfile: (profileId: string, pin?: string) => Promise<{ ok: boolean; error?: string }>;
  logoutProfile: () => void;
  profileSwitcherOpen: boolean;
  openProfileSwitcher: () => void;
  closeProfileSwitcher: () => void;
  createProfile: (input: {
    name: string;
    avatarId: string;
    avatarDataUrl?: string;
    role: UserRole;
    pin: string;
  }) => Promise<UserProfile>;
  updateActiveProfileInfo: (updates: {
    name?: string;
    avatarId?: string;
    avatarDataUrl?: string | null;
    newPin?: string | null;
  }) => Promise<void>;
  adminEditProfile: (
    profileId: string,
    updates: {
      name?: string;
      role?: UserRole;
      avatarId?: string;
      avatarDataUrl?: string | null;
      newPin?: string | null;
    }
  ) => Promise<void>;
  deleteProfileById: (profileId: string) => boolean;
  updateSettings: (partial: Partial<UserSettings>) => void;
  resetMyProgressWithBackup: () => FamilyBackupPayload | null;
  markLessonComplete: (lessonId: string, quizScore: number) => void;
  toggleLessonBookmark: (lessonId: string) => void;
  saveLessonNote: (lessonId: string, noteText: string) => void;
  toggleExerciseStep: (exerciseId: string, stepIndex: number, totalSteps: number) => void;
  completeExerciseViaSimulator: (exerciseId: string, totalSteps: number, scorePercent: number) => void;
  markVideoWatched: (videoId: string) => void;
  markLibraryMediaCachedOffline: (mediaId: string) => void;
  saveMcqDraft: (draft: UserLearningRecord['activeMcqDraft']) => void;
  recordMcqAttempt: (attempt: MCQExamAttempt) => void;
  recordWrittenSubmission: (submission: WrittenExamSubmission) => void;
  recordPracticalSubmission: (submission: PracticalSubmission) => void;
  recordFinalExamAttempt: (attempt: FinalExamAttempt) => void;
  feedbackItems: StudentFeedbackItem[];
  submitStudentFeedback: (category: StudentFeedbackItem['category'], message: string) => void;
  markFeedbackReviewed: (feedbackId: string, reviewed: boolean) => void;
  deleteFeedbackItem: (feedbackId: string) => void;
  // Owner / Admin session unlock & device lock
  isDeviceOwner: boolean;
  adminSessionUnlocked: boolean;
  ownerAuthModalOpen: boolean;
  openOwnerAuthModal: () => void;
  closeOwnerAuthModal: () => void;
  unlockAdminSession: (passcode: string) => Promise<boolean>;
  lockAdminSession: () => void;
  // Admin actions (strictly after owner password unlock)
  getAllFamilyRecords: () => Record<string, UserLearningRecord>;
  gradeWrittenSubmission: (
    targetProfileId: string,
    submissionId: string,
    gradedAnswers: { questionId: string; score: number; feedback: string }[],
    overallFeedback: string
  ) => void;
  gradePracticalSubmission: (
    targetProfileId: string,
    submissionId: string,
    criterionScores: Record<string, number>,
    mistakesIdentified: string,
    instructorFeedback: string
  ) => void;
  approveLearnerCertificate: (targetProfileId: string, approved: boolean) => void;
  updateCurriculumConfig: (updates: Partial<CurriculumConfig>, options?: { silent?: boolean }) => void;
  updateModule: (module: SkillModule) => void;
  upsertLesson: (lesson: Lesson) => void;
  deleteLesson: (lessonId: string) => void;
  upsertVideo: (video: VideoResource) => void;
  deleteVideo: (videoId: string) => void;
  upsertLibraryMedia: (item: LibraryMediaItem) => void;
  deleteLibraryMedia: (mediaId: string) => void;
  upsertMcqQuestion: (question: MCQQuestion) => void;
  deleteMcqQuestion: (questionId: string) => void;
  upsertWrittenQuestion: (question: WrittenQuestion) => void;
  deleteWrittenQuestion: (questionId: string) => void;
  upsertPracticalTask: (task: PracticalExamTask) => void;
  exportMyBackup: () => FamilyBackupPayload | null;
  exportFullFamilyBackup: () => FamilyBackupPayload;
  exportContentUpdatePackage: () => FamilyBackupPayload;
  applyContentUpdatePackage: (rawOrPayload: string | FamilyBackupPayload) => Promise<{
    ok: boolean;
    message: string;
    newVersion?: string;
    restoredMediaCount?: number;
    releaseNotes?: string[];
  }>;
  importBackupJson: (rawJson: string) => { ok: boolean; message: string };
  notify: (message: string, tone?: 'info' | 'success' | 'warn') => void;
  toast: { id: number; message: string; tone: 'info' | 'success' | 'warn' } | null;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialSession = useMemo(() => {
    try {
      const all = loadProfiles();
      const saved = loadActiveProfileId();
      const savedUnlocked = saved ? all.find((p) => p.id === saved && !p.pinHash) : null;
      const defaultUnlocked = savedUnlocked || all.find((p) => !p.pinHash) || null;
      if (defaultUnlocked) {
        return {
          profiles: all,
          activeProfileId: defaultUnlocked.id,
          learningRecord: loadLearningRecord(defaultUnlocked.id),
        };
      }
      return {
        profiles: all,
        activeProfileId: null,
        learningRecord: null,
      };
    } catch {
      return {
        profiles: loadProfiles(),
        activeProfileId: null,
        learningRecord: null,
      };
    }
  }, []);

  const [profiles, setProfiles] = useState<UserProfile[]>(initialSession.profiles);
  const fullContentLoadedRef = useRef<boolean>(false);
  const [content, setContent] = useState<CustomContentStore>(() => loadContentStore({ lazyBanks: true }));
  const [feedbackItems, setFeedbackItems] = useState<StudentFeedbackItem[]>(() => loadFeedbackItems());
  const [activeProfileId, setActiveProfileId] = useState<string | null>(initialSession.activeProfileId);
  const [learningRecord, setLearningRecord] = useState<UserLearningRecord | null>(
    initialSession.learningRecord
  );
  const [profileSwitcherOpen, setProfileSwitcherOpen] = useState<boolean>(false);

  const [activeSection, setActiveSectionState] = useState<NavSection>('dashboard');
  const [selectedModuleId, setSelectedModuleId] = useState<SkillModuleId | null>('computer-essentials');
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [searchHighlightQuery, setSearchHighlightQuery] = useState<string>('');
  const [selectedShortcutId, setSelectedShortcutId] = useState<string | null>(null);
  const [selectedLibraryRequest, setSelectedLibraryRequest] = useState<{
    tab: 'videos' | 'offline_media';
    mediaId?: string;
    query?: string;
    tick: number;
  } | null>(null);
  const [simulatorContext, setSimulatorContext] = useState<SimulatorLaunchContext | null>(null);
  const [isDeviceOwner, setIsDeviceOwner] = useState<boolean>(() => loadIsDeviceOwner());
  const [adminSessionUnlocked, setAdminSessionUnlocked] = useState<boolean>(false);
  const [ownerAuthModalOpen, setOwnerAuthModalOpen] = useState<boolean>(false);
  const [toast, setToast] = useState<{ id: number; message: string; tone: 'info' | 'success' | 'warn' } | null>(null);

  const activeProfile = useMemo(
    () => profiles.find((p) => p.id === activeProfileId) || null,
    [profiles, activeProfileId]
  );

  // Sync theme, font size, high contrast, reduced motion to <html>
  useEffect(() => {
    const root = document.documentElement;
    const settings = learningRecord?.settings;
    const theme = settings?.theme || 'light';
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.dataset.fontSize = settings?.fontSize || 'md';
    root.dataset.highContrast = String(Boolean(settings?.highContrast));
    root.dataset.reducedMotion = String(Boolean(settings?.reducedMotion));
  }, [learningRecord?.settings]);

  // Hydrate any Admin-published IndexedDB media files embedded inside standalone updated HTML
  useEffect(() => {
    void hydrateEmbeddedSeedVaultFiles().then((restoredCount) => {
      if (restoredCount > 0) {
        setContent((prev) => ({ ...prev }));
      }
    });
  }, []);

  // Register/update ONLY learner display name, tiny compressed avatar, and lastSeen immediately when online
  useEffect(() => {
    if (!activeProfile) return;
    const syncNow = () => {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
      void syncLearnerToCloudRegistry({
        name: activeProfile.name,
        avatarId: activeProfile.avatarId,
        avatarDataUrl: activeProfile.avatarDataUrl,
      });
    };
    syncNow();
    window.addEventListener('online', syncNow);
    return () => {
      window.removeEventListener('online', syncNow);
    };
  }, [activeProfile?.id]);

  // Keep React content state synced whenever LocalStorage is updated by auto cloud sync
  useEffect(() => {
    const onContentUpdated = () => {
      setContent(loadContentStore({ lazyBanks: !fullContentLoadedRef.current }));
    };
    window.addEventListener('icdl-content-updated', onContentUpdated);
    return () => window.removeEventListener('icdl-content-updated', onContentUpdated);
  }, []);

  const ensureFullContentLoaded = useCallback((): CustomContentStore => {
    if (fullContentLoadedRef.current) {
      return content;
    }
    const fullStore = loadContentStore({ lazyBanks: false });
    fullContentLoadedRef.current = true;
    setContent(fullStore);
    return fullStore;
  }, [content]);

  // Safety net: hydrate heavy banks if user lands on a non-dashboard tab by any path
  useEffect(() => {
    if (activeSection !== 'dashboard' && !fullContentLoadedRef.current) {
      const fullStore = loadContentStore({ lazyBanks: false });
      fullContentLoadedRef.current = true;
      setContent(fullStore);
    }
  }, [activeSection]);

  const notify = useCallback(
    (message: string, tone: 'info' | 'success' | 'warn' = 'info') => {
      setToast({ id: Date.now(), message, tone });
      playFeedbackChime(Boolean(learningRecord?.settings?.soundEnabled), tone);
    },
    [learningRecord?.settings?.soundEnabled]
  );

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3800);
    return () => clearTimeout(timer);
  }, [toast]);

  const commitLearningRecord = useCallback((updater: (prev: UserLearningRecord) => UserLearningRecord) => {
    setLearningRecord((prev) => {
      if (!prev) return prev;
      const next = updater(prev);
      saveLearningRecord(next);
      return next;
    });
  }, []);

  const commitContent = useCallback((updater: (prev: CustomContentStore) => CustomContentStore) => {
    setContent((prev) => {
      const base = fullContentLoadedRef.current ? prev : loadContentStore({ lazyBanks: false });
      fullContentLoadedRef.current = true;
      const rawNext = updater(base);
      const synced = syncLessonsWithVideos(rawNext.lessons, rawNext.videos);
      const next: CustomContentStore = {
        ...rawNext,
        lessons: synced.lessons,
        videos: synced.videos,
      };
      saveContentStore(next);
      return next;
    });
  }, []);

  const openOwnerAuthModal = useCallback(() => {
    setOwnerAuthModalOpen(true);
  }, []);

  const closeOwnerAuthModal = useCallback(() => {
    setOwnerAuthModalOpen(false);
  }, []);

  const unlockAdminSession = useCallback(
    async (passcode: string): Promise<boolean> => {
      const ok = await verifyAdminPasscode(passcode, content.config.adminPasscodeHash);
      if (ok) {
        unlockCloudMasterKey(passcode, true);
        setAdminSessionUnlocked(true);
        setIsDeviceOwner(true);
        saveIsDeviceOwner(true);
      } else {
        lockCloudMasterKey();
      }
      return ok;
    },
    [content.config.adminPasscodeHash]
  );

  const lockAdminSession = useCallback(() => {
    lockCloudMasterKey();
    setAdminSessionUnlocked(false);
    setActiveSectionState('dashboard');
  }, []);

  const setActiveSection = useCallback(
    (section: NavSection) => {
      if (section !== 'dashboard') {
        ensureFullContentLoaded();
      }
      setActiveSectionState(section);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [ensureFullContentLoaded]
  );

  const openModule = useCallback(
    (moduleId: SkillModuleId) => {
      ensureFullContentLoaded();
      setSelectedModuleId(moduleId);
      setSelectedLessonId(null);
      setActiveSectionState('lessons');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [ensureFullContentLoaded]
  );

  const openLesson = useCallback(
    (lessonId: string) => {
      ensureFullContentLoaded();
      const found = content.lessons.find((l) => l.id === lessonId);
      if (found) {
        setSelectedModuleId(found.moduleId);
        setSelectedLessonId(found.id);
        setActiveSectionState('lessons');
        commitLearningRecord((prev) => ({ ...prev, lastVisitedLessonId: found.id }));
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [content.lessons, commitLearningRecord, ensureFullContentLoaded]
  );

  const openLessonFromSearch = useCallback(
    (lessonId: string, query: string) => {
      ensureFullContentLoaded();
      const found = content.lessons.find((l) => l.id === lessonId);
      if (found) {
        setSelectedModuleId(found.moduleId);
        setSelectedLessonId(found.id);
        setSearchHighlightQuery(query.trim());
        setActiveSectionState('lessons');
        commitLearningRecord((prev) => ({ ...prev, lastVisitedLessonId: found.id }));
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [content.lessons, commitLearningRecord, ensureFullContentLoaded]
  );

  const openShortcutFromSearch = useCallback(
    (shortcutId: string, query: string) => {
      ensureFullContentLoaded();
      setSelectedShortcutId(shortcutId);
      setSearchHighlightQuery(query.trim());
      setActiveSectionState('shortcuts');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [ensureFullContentLoaded]
  );

  const openLibraryMediaFromSearch = useCallback(
    (mediaId: string, query: string) => {
      ensureFullContentLoaded();
      setSelectedLibraryRequest({ tab: 'offline_media', mediaId, query: query.trim(), tick: Date.now() });
      setSearchHighlightQuery(query.trim());
      setActiveSectionState('videos');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [ensureFullContentLoaded]
  );

  const loginProfile = useCallback(
    async (profileId: string, pin = ''): Promise<{ ok: boolean; error?: string }> => {
      try {
        const latestProfiles = profiles.length > 0 ? profiles : loadProfiles();
        let target = latestProfiles.find((p) => p.id === profileId);
        if (!target) {
          const reloaded = loadProfiles();
          setProfiles(reloaded);
          target = reloaded.find((p) => p.id === profileId) || reloaded[0];
        }
        if (!target) {
          return { ok: false, error: 'پروفایل مورد نظر یافت نشد.' };
        }
        if (target.pinHash) {
          const enteredHash = await hashPin(pin);
          if (enteredHash !== target.pinHash) {
            return { ok: false, error: 'رمز پین واردشده نادرست است.' };
          }
        }
        const safeRecord = loadLearningRecord(target.id);
        setActiveProfileId(target.id);
        saveActiveProfileId(target.id);
        setLearningRecord(safeRecord);
        setProfileSwitcherOpen(false);
        setActiveSectionState('dashboard');
        void syncLearnerToCloudRegistry(
          {
            name: target.name,
            avatarId: target.avatarId,
            avatarDataUrl: target.avatarDataUrl,
          },
          { force: true }
        );
        return { ok: true };
      } catch (err) {
        console.error('Login error:', err);
        return { ok: false, error: 'خطایی هنگام ورود به پروفایل رخ داد. لطفاً دوباره تلاش کنید.' };
      }
    },
    [profiles]
  );

  const openProfileSwitcher = useCallback(() => {
    setProfileSwitcherOpen(true);
  }, []);

  const closeProfileSwitcher = useCallback(() => {
    setProfileSwitcherOpen(false);
  }, []);

  const logoutProfile = useCallback(() => {
    lockCloudMasterKey();
    setAdminSessionUnlocked(false);
    setActiveSectionState('dashboard');
    setProfileSwitcherOpen(true);
  }, []);

  const createProfile = useCallback(
    async (input: {
      name: string;
      avatarId: string;
      avatarDataUrl?: string;
      role: UserRole;
      pin: string;
    }): Promise<UserProfile> => {
      const id = `profile_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const pinHash = input.pin.trim() ? await hashPin(input.pin) : null;
      const created: UserProfile = {
        id,
        name: input.name.trim(),
        avatarId: input.avatarId,
        avatarDataUrl: input.avatarDataUrl || undefined,
        role: 'learner',
        pinHash,
        createdAt: new Date().toISOString(),
      };
      const updated = [...profiles, created];
      setProfiles(updated);
      saveProfiles(updated);
      const record = createEmptyLearningRecord(id);
      saveLearningRecord(record);
      void syncLearnerToCloudRegistry(
        {
          name: created.name,
          avatarId: created.avatarId,
          avatarDataUrl: created.avatarDataUrl,
        },
        { force: true }
      );
      return created;
    },
    [profiles]
  );

  const updateActiveProfileInfo = useCallback(
    async (updates: { name?: string; avatarId?: string; avatarDataUrl?: string | null; newPin?: string | null }) => {
      if (!activeProfile) return;
      let nextPinHash = activeProfile.pinHash;
      if (updates.newPin !== undefined) {
        nextPinHash = updates.newPin ? await hashPin(updates.newPin) : null;
      }
      const nextProfiles = profiles.map((p) => {
        if (p.id !== activeProfile.id) return p;
        let nextName = p.name;
        if (updates.name !== undefined) {
          const trimmed = updates.name.trim();
          const hasRealExisting = p.name.trim().length > 0 && p.name.trim() !== 'مهارت‌جو';
          if (trimmed && !(trimmed === 'مهارت‌جو' && hasRealExisting)) {
            nextName = trimmed;
          } else if (!hasRealExisting) {
            nextName = trimmed || 'مهارت‌جو';
          }
        }
        return {
          ...p,
          name: nextName,
          avatarId: updates.avatarId || p.avatarId,
          avatarDataUrl:
            updates.avatarDataUrl === null ? undefined : updates.avatarDataUrl ?? p.avatarDataUrl,
          pinHash: nextPinHash,
        };
      });
      setProfiles(nextProfiles);
      saveProfiles(nextProfiles);
      const updatedActive = nextProfiles.find((p) => p.id === activeProfile.id);
      if (updatedActive && (updates.name !== undefined || updates.avatarId !== undefined || updates.avatarDataUrl !== undefined)) {
        void syncLearnerToCloudRegistry(
          {
            name: updatedActive.name,
            avatarId: updatedActive.avatarId,
            avatarDataUrl: updatedActive.avatarDataUrl,
          },
          { force: true }
        );
      }
      notify('مشخصات پروفایل مهارت‌جو با موفقیت ذخیره شد.', 'success');
    },
    [activeProfile, profiles, notify]
  );

  const adminEditProfile = useCallback(
    async (
      profileId: string,
      updates: {
        name?: string;
        role?: UserRole;
        avatarId?: string;
        avatarDataUrl?: string | null;
        newPin?: string | null;
      }
    ) => {
      if (!adminSessionUnlocked) {
        notify('دسترسی فقط پس از ورود با رمز عبور تنظیمات پیشرفته مجاز است.', 'warn');
        return;
      }
      const target = profiles.find((p) => p.id === profileId);
      if (!target) return;
      let nextPinHash = target.pinHash;
      if (updates.newPin !== undefined) {
        nextPinHash = updates.newPin ? await hashPin(updates.newPin) : null;
      }
      const nextProfiles = profiles.map((p) =>
        p.id === profileId
          ? {
              ...p,
              name: updates.name?.trim() || p.name,
              role: 'learner' as const,
              avatarId: updates.avatarId || p.avatarId,
              avatarDataUrl:
                updates.avatarDataUrl === null ? undefined : updates.avatarDataUrl ?? p.avatarDataUrl,
              pinHash: nextPinHash,
            }
          : p
      );
      setProfiles(nextProfiles);
      saveProfiles(nextProfiles);
      notify(`مشخصات کاربر «${updates.name?.trim() || target.name}» با موفقیت به‌روزرسانی شد.`, 'success');
    },
    [adminSessionUnlocked, profiles, notify]
  );

  const deleteProfileById = useCallback(
    (profileId: string): boolean => {
      if (!adminSessionUnlocked) {
        notify('حذف کاربر فقط پس از ورود با رمز عبور تنظیمات پیشرفته مجاز است.', 'warn');
        return false;
      }
      const target = profiles.find((p) => p.id === profileId);
      if (!target) return false;
      const next = profiles.filter((p) => p.id !== profileId);
      setProfiles(next);
      saveProfiles(next);
      deleteLearningRecord(profileId);
      if (activeProfileId === profileId) {
        logoutProfile();
      }
      notify(`پروفایل «${target.name}» و سوابق آن حذف شد.`, 'info');
      return true;
    },
    [adminSessionUnlocked, profiles, activeProfileId, logoutProfile, notify]
  );

  const updateSettings = useCallback(
    (partial: Partial<UserSettings>) => {
      commitLearningRecord((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...partial },
      }));
    },
    [commitLearningRecord]
  );

  const resetMyProgressWithBackup = useCallback((): FamilyBackupPayload | null => {
    if (!activeProfile || !learningRecord) return null;
    const backup = buildSingleProfileBackup(activeProfile, learningRecord);
    const fresh = createEmptyLearningRecord(activeProfile.id);
    fresh.settings = { ...learningRecord.settings };
    setLearningRecord(fresh);
    saveLearningRecord(fresh);
    notify('نسخه پشتیبان ذخیره شد و پیشرفت یادگیری برای مرور از ابتدا بازنشانی گردید.', 'info');
    return backup;
  }, [activeProfile, learningRecord, notify]);

  const markLessonComplete = useCallback(
    (lessonId: string, quizScore: number) => {
      commitLearningRecord((prev) => {
        const completed = prev.completedLessonIds.includes(lessonId)
          ? prev.completedLessonIds
          : [...prev.completedLessonIds, lessonId];
        return {
          ...prev,
          completedLessonIds: completed,
          lessonQuizScores: {
            ...prev.lessonQuizScores,
            [lessonId]: Math.max(prev.lessonQuizScores[lessonId] || 0, quizScore),
          },
          lastVisitedLessonId: lessonId,
        };
      });
      notify('درس با موفقیت به عنوان تکمیل‌شده ثبت شد.', 'success');
    },
    [commitLearningRecord, notify]
  );

  const toggleLessonBookmark = useCallback(
    (lessonId: string) => {
      if (!learningRecord) return;
      const alreadyBookmarked = (learningRecord.bookmarkedLessonIds || []).includes(lessonId);
      commitLearningRecord((prev) => {
        const current = prev.bookmarkedLessonIds || [];
        const next = current.includes(lessonId)
          ? current.filter((id) => id !== lessonId)
          : [lessonId, ...current];
        return {
          ...prev,
          bookmarkedLessonIds: next,
        };
      });
      notify(
        alreadyBookmarked
          ? 'نشانه‌گذاری این درس برداشته شد.'
          : 'درس با موفقیت نشانه‌گذاری و به فهرست علاقه‌مندی‌ها اضافه شد.',
        alreadyBookmarked ? 'info' : 'success'
      );
    },
    [learningRecord, commitLearningRecord, notify]
  );

  const saveLessonNote = useCallback(
    (lessonId: string, noteText: string) => {
      const trimmed = noteText.trim();
      commitLearningRecord((prev) => {
        const currentNotes = { ...(prev.lessonNotes || {}) };
        if (trimmed) {
          currentNotes[lessonId] = {
            text: trimmed,
            updatedAt: new Date().toISOString(),
          };
        } else {
          delete currentNotes[lessonId];
        }
        return {
          ...prev,
          lessonNotes: currentNotes,
        };
      });
      notify(
        trimmed ? 'یادداشت شخصی شما برای این درس با موفقیت ذخیره شد.' : 'یادداشت این درس پاک شد.',
        trimmed ? 'success' : 'info'
      );
    },
    [commitLearningRecord, notify]
  );

  const openSimulator = useCallback((ctx: SimulatorLaunchContext) => {
    setSimulatorContext(ctx);
    setActiveSectionState('simulator');
  }, []);

  const clearSimulatorContext = useCallback(() => {
    setSimulatorContext(null);
  }, []);

  const completeExerciseViaSimulator = useCallback(
    (exerciseId: string, totalSteps: number, scorePercent: number) => {
      const safeTotal = Math.max(1, totalSteps);
      const allStepIndexes = Array.from({ length: safeTotal }, (_, i) => i);
      commitLearningRecord((prev) => ({
        ...prev,
        completedExerciseSteps: {
          ...prev.completedExerciseSteps,
          [exerciseId]: allStepIndexes,
        },
        completedExerciseIds: prev.completedExerciseIds.includes(exerciseId)
          ? prev.completedExerciseIds
          : [...prev.completedExerciseIds, exerciseId],
      }));
      notify(`تمرین عملی در شبیه‌ساز با امتیاز ${scorePercent}٪ تأیید و در کارنامه شما ثبت شد.`, 'success');
    },
    [commitLearningRecord, notify]
  );

  const toggleExerciseStep = useCallback(
    (exerciseId: string, stepIndex: number, totalSteps: number) => {
      commitLearningRecord((prev) => {
        const current = prev.completedExerciseSteps[exerciseId] || [];
        const nextSteps = current.includes(stepIndex)
          ? current.filter((i) => i !== stepIndex)
          : [...current, stepIndex];
        const allDone = nextSteps.length >= totalSteps;
        const nextCompletedIds = allDone
          ? prev.completedExerciseIds.includes(exerciseId)
            ? prev.completedExerciseIds
            : [...prev.completedExerciseIds, exerciseId]
          : prev.completedExerciseIds.filter((id) => id !== exerciseId);
        return {
          ...prev,
          completedExerciseSteps: {
            ...prev.completedExerciseSteps,
            [exerciseId]: nextSteps,
          },
          completedExerciseIds: nextCompletedIds,
        };
      });
    },
    [commitLearningRecord]
  );

  const markVideoWatched = useCallback(
    (videoId: string) => {
      commitLearningRecord((prev) => ({
        ...prev,
        watchedVideoIds: prev.watchedVideoIds.includes(videoId)
          ? prev.watchedVideoIds
          : [...prev.watchedVideoIds, videoId],
      }));
    },
    [commitLearningRecord]
  );

  const markLibraryMediaCachedOffline = useCallback(
    (mediaId: string) => {
      commitLearningRecord((prev) => {
        const current = prev.offlineCachedMediaIds || [];
        if (current.includes(mediaId)) return prev;
        return {
          ...prev,
          offlineCachedMediaIds: [...current, mediaId],
        };
      });
    },
    [commitLearningRecord]
  );

  const saveMcqDraft = useCallback(
    (draft: UserLearningRecord['activeMcqDraft']) => {
      commitLearningRecord((prev) => ({ ...prev, activeMcqDraft: draft }));
    },
    [commitLearningRecord]
  );

  const recordMcqAttempt = useCallback(
    (attempt: MCQExamAttempt) => {
      commitLearningRecord((prev) => ({
        ...prev,
        activeMcqDraft: undefined,
        mcqAttempts: [attempt, ...prev.mcqAttempts],
      }));
      notify(`آزمون چهارگزینه‌ای ثبت شد. نمره شما: ${attempt.scorePercent}٪`, 'success');
    },
    [commitLearningRecord, notify]
  );

  const recordWrittenSubmission = useCallback(
    (submission: WrittenExamSubmission) => {
      commitLearningRecord((prev) => ({
        ...prev,
        writtenSubmissions: [submission, ...prev.writtenSubmissions],
      }));
      notify('پاسخ‌نامه تشریحی ذخیره شد و برای ارزیابی خودکار و ثبت در پرونده یادگیری آماده گردید.', 'success');
    },
    [commitLearningRecord, notify]
  );

  const recordPracticalSubmission = useCallback(
    (submission: PracticalSubmission) => {
      commitLearningRecord((prev) => ({
        ...prev,
        practicalSubmissions: [submission, ...prev.practicalSubmissions],
      }));
      notify('ارسال آزمون عملی با موفقیت ثبت شد.', 'success');
    },
    [commitLearningRecord, notify]
  );

  const recordFinalExamAttempt = useCallback(
    (attempt: FinalExamAttempt) => {
      commitLearningRecord((prev) => ({
        ...prev,
        finalExamAttempts: [attempt, ...prev.finalExamAttempts],
      }));
      notify('آزمون جامع نهایی ثبت شد.', 'success');
    },
    [commitLearningRecord, notify]
  );

  const submitStudentFeedback = useCallback(
    (category: StudentFeedbackItem['category'], message: string) => {
      if (!activeProfile) return;
      const item: StudentFeedbackItem = {
        id: `fb_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        profileId: activeProfile.id,
        studentName: activeProfile.name,
        category,
        message: message.trim(),
        createdAt: new Date().toISOString(),
        reviewedByOwner: false,
      };
      setFeedbackItems((prev) => {
        const next = [item, ...prev];
        saveFeedbackItems(next);
        return next;
      });
      notify('نظر و پیشنهاد شما با موفقیت در سامانه ثبت شد.', 'success');
    },
    [activeProfile, notify]
  );

  const markFeedbackReviewed = useCallback(
    (feedbackId: string, reviewed: boolean) => {
      if (!adminSessionUnlocked) return;
      setFeedbackItems((prev) => {
        const next = prev.map((f) => (f.id === feedbackId ? { ...f, reviewedByOwner: reviewed } : f));
        saveFeedbackItems(next);
        return next;
      });
    },
    [adminSessionUnlocked]
  );

  const deleteFeedbackItem = useCallback(
    (feedbackId: string) => {
      if (!adminSessionUnlocked) return;
      setFeedbackItems((prev) => {
        const next = prev.filter((f) => f.id !== feedbackId);
        saveFeedbackItems(next);
        return next;
      });
      notify('پیام از صندوق نظرات حذف شد.', 'info');
    },
    [adminSessionUnlocked, notify]
  );

  const getAllFamilyRecords = useCallback((): Record<string, UserLearningRecord> => {
    if (!adminSessionUnlocked) return {};
    const map: Record<string, UserLearningRecord> = {};
    for (const p of profiles) {
      map[p.id] = p.id === learningRecord?.profileId ? learningRecord : loadLearningRecord(p.id);
    }
    return map;
  }, [adminSessionUnlocked, profiles, learningRecord]);

  const mutateTargetUserRecord = useCallback(
    (targetProfileId: string, updater: (rec: UserLearningRecord) => UserLearningRecord) => {
      if (targetProfileId === learningRecord?.profileId) {
        commitLearningRecord(updater);
      } else {
        const existing = loadLearningRecord(targetProfileId);
        saveLearningRecord(updater(existing));
      }
    },
    [learningRecord?.profileId, commitLearningRecord]
  );

  const gradeWrittenSubmission = useCallback(
    (
      targetProfileId: string,
      submissionId: string,
      gradedAnswers: { questionId: string; score: number; feedback: string }[],
      overallFeedback: string
    ) => {
      if (!adminSessionUnlocked) return;
      mutateTargetUserRecord(targetProfileId, (rec) => {
        const updatedWritten = rec.writtenSubmissions.map((sub) => {
          if (sub.id !== submissionId) return sub;
          const nextAnswers = sub.answers.map((ans) => {
            const g = gradedAnswers.find((x) => x.questionId === ans.questionId);
            return g ? { ...ans, instructorScore: g.score, instructorFeedback: g.feedback } : ans;
          });
          const earnedPoints = nextAnswers.reduce((acc, a) => acc + (a.instructorScore ?? 0), 0);
          return {
            ...sub,
            answers: nextAnswers,
            earnedPoints,
            status: 'graded' as const,
            overallFeedback,
          };
        });

        // Also update linked Final Exam if applicable
        const targetSub = updatedWritten.find((s) => s.id === submissionId);
        const updatedFinal = rec.finalExamAttempts.map((fa) => {
          if (fa.writtenSubmissionId !== submissionId || !targetSub) return fa;
          const writtenPct =
            targetSub.totalMaxPoints > 0 ? Math.round((targetSub.earnedPoints / targetSub.totalMaxPoints) * 100) : 0;
          const practPct = fa.practicalScorePercent ?? 0;
          const hasPracticalGraded = !fa.practicalSubmissionId || fa.practicalScorePercent !== undefined;
          const combined = hasPracticalGraded
            ? Math.round(fa.mcqScorePercent * 0.5 + writtenPct * 0.25 + practPct * 0.25)
            : Math.round(fa.mcqScorePercent * 0.65 + writtenPct * 0.35);
          return {
            ...fa,
            writtenScorePercent: writtenPct,
            combinedScorePercent: combined,
            status: hasPracticalGraded ? (combined >= fa.passingScore ? 'passed' : 'failed') : 'pending_manual_grading',
          } as FinalExamAttempt;
        });

        return {
          ...rec,
          writtenSubmissions: updatedWritten,
          finalExamAttempts: updatedFinal,
        };
      });
      notify('نمره و بازخورد آزمون تشریحی ثبت شد.', 'success');
    },
    [adminSessionUnlocked, mutateTargetUserRecord, notify]
  );

  const gradePracticalSubmission = useCallback(
    (
      targetProfileId: string,
      submissionId: string,
      criterionScores: Record<string, number>,
      mistakesIdentified: string,
      instructorFeedback: string
    ) => {
      if (!adminSessionUnlocked) return;
      mutateTargetUserRecord(targetProfileId, (rec) => {
        const updatedPractical = rec.practicalSubmissions.map((sub) => {
          if (sub.id !== submissionId) return sub;
          const earnedPoints = Object.values(criterionScores).reduce((a, b) => a + b, 0);
          return {
            ...sub,
            criterionScores,
            earnedPoints,
            mistakesIdentified,
            instructorFeedback,
            status: 'graded' as const,
          };
        });

        const targetSub = updatedPractical.find((s) => s.id === submissionId);
        const updatedFinal = rec.finalExamAttempts.map((fa) => {
          if (fa.practicalSubmissionId !== submissionId || !targetSub) return fa;
          const practPct =
            targetSub.totalMaxPoints > 0 ? Math.round((targetSub.earnedPoints / targetSub.totalMaxPoints) * 100) : 0;
          const writtenPct = fa.writtenScorePercent ?? 0;
          const hasWrittenGraded = !fa.writtenSubmissionId || fa.writtenScorePercent !== undefined;
          const combined = hasWrittenGraded
            ? Math.round(fa.mcqScorePercent * 0.5 + writtenPct * 0.25 + practPct * 0.25)
            : Math.round(fa.mcqScorePercent * 0.65 + practPct * 0.35);
          return {
            ...fa,
            practicalScorePercent: practPct,
            combinedScorePercent: combined,
            status: hasWrittenGraded ? (combined >= fa.passingScore ? 'passed' : 'failed') : 'pending_manual_grading',
          } as FinalExamAttempt;
        });

        return {
          ...rec,
          practicalSubmissions: updatedPractical,
          finalExamAttempts: updatedFinal,
        };
      });
      notify('ارزیابی و نمره آزمون عملی با موفقیت ثبت شد.', 'success');
    },
    [adminSessionUnlocked, mutateTargetUserRecord, notify]
  );

  const approveLearnerCertificate = useCallback(
    (targetProfileId: string, approved: boolean) => {
      if (!adminSessionUnlocked) return;
      mutateTargetUserRecord(targetProfileId, (rec) => ({
        ...rec,
        certificateApproved: approved,
        certificateApprovedAt: approved ? new Date().toISOString() : undefined,
        certificateApprovedBy: approved ? activeProfile?.name || 'سیستم هوشمند آکادمی' : undefined,
      }));
      notify(approved ? 'گواهی پایان دوره مهارت‌جو تأیید شد.' : 'تأیید گواهی لغو شد.', 'success');
    },
    [adminSessionUnlocked, mutateTargetUserRecord, activeProfile?.name, notify]
  );

  const updateCurriculumConfig = useCallback(
    (updates: Partial<CurriculumConfig>, options?: { silent?: boolean }) => {
      if (!adminSessionUnlocked) {
        notify('تغییر تنظیمات سرفصل و به‌روزرسانی فقط در بخش تنظیمات پیشرفته مجاز است.', 'warn');
        return;
      }
      commitContent((prev) => ({ ...prev, config: { ...prev.config, ...updates } }));
      if (!options?.silent) {
        notify('تنظیمات سرفصل و به‌روزرسانی ذخیره شد.', 'success');
      }
    },
    [adminSessionUnlocked, commitContent, notify]
  );

  const updateModule = useCallback(
    (module: SkillModule) => {
      if (!adminSessionUnlocked) {
        notify('ویرایش مهارت‌ها فقط در بخش تنظیمات پیشرفته مجاز است.', 'warn');
        return;
      }
      commitContent((prev) => ({
        ...prev,
        modules: prev.modules.map((m) => (m.id === module.id ? module : m)),
      }));
      notify('مشخصات مهارت به‌روزرسانی شد.', 'success');
    },
    [adminSessionUnlocked, commitContent, notify]
  );

  const upsertLesson = useCallback(
    (lesson: Lesson) => {
      if (!adminSessionUnlocked) {
        notify('ویرایش یا افزودن درس فقط در بخش تنظیمات پیشرفته مجاز است.', 'warn');
        return;
      }
      commitContent((prev) => {
        const exists = prev.lessons.some((l) => l.id === lesson.id);
        return {
          ...prev,
          lessons: exists
            ? prev.lessons.map((l) => (l.id === lesson.id ? lesson : l))
            : [...prev.lessons, lesson],
        };
      });
      notify('درس با موفقیت ذخیره شد.', 'success');
    },
    [adminSessionUnlocked, commitContent, notify]
  );

  const deleteLesson = useCallback(
    (lessonId: string) => {
      if (!adminSessionUnlocked) {
        notify('حذف درس فقط در بخش تنظیمات پیشرفته مجاز است.', 'warn');
        return;
      }
      commitContent((prev) => ({ ...prev, lessons: prev.lessons.filter((l) => l.id !== lessonId) }));
      notify('درس حذف شد.', 'info');
    },
    [adminSessionUnlocked, commitContent, notify]
  );

  const upsertVideo = useCallback(
    (video: VideoResource) => {
      if (!adminSessionUnlocked) {
        notify('افزودن یا ویرایش ویدیو فقط در بخش تنظیمات پیشرفته مجاز است.', 'warn');
        return;
      }
      const existingVideo = content.videos.find((v) => v.id === video.id);
      if (!existingVideo && video.lessonId) {
        const targetLesson = content.lessons.find((l) => l.id === video.lessonId);
        const currentLessonVideos = getVideosForLesson(
          targetLesson || { id: video.lessonId, videoId: '', videos: [] },
          content.videos
        );
        if (currentLessonVideos.length >= MAX_VIDEOS_PER_LESSON) {
          notify(`حداکثر ظرفیت ${MAX_VIDEOS_PER_LESSON} ویدیو برای این درس تکمیل شده است.`, 'warn');
          return;
        }
      }
      commitContent((prev) => {
        const exists = prev.videos.some((v) => v.id === video.id);
        if (exists) {
          return {
            ...prev,
            videos: prev.videos.map((v) => (v.id === video.id ? { ...v, ...video } : v)),
          };
        }
        const siblingOrders = prev.videos
          .filter((v) => v.lessonId === video.lessonId)
          .map((v, idx) => (typeof v.orderIndex === 'number' ? v.orderIndex : idx));
        const nextOrderIndex =
          typeof video.orderIndex === 'number'
            ? video.orderIndex
            : siblingOrders.length > 0
            ? Math.max(...siblingOrders) + 1
            : 0;
        const appendedVideo: VideoResource = {
          ...video,
          orderIndex: nextOrderIndex,
        };
        return {
          ...prev,
          videos: [...prev.videos, appendedVideo],
        };
      });
      notify(existingVideo ? 'تغییرات ویدیو با موفقیت ذخیره شد.' : 'ویدیوی جدید به گالری درس اضافه شد.', 'success');
    },
    [adminSessionUnlocked, content.videos, content.lessons, commitContent, notify]
  );

  const deleteVideo = useCallback(
    (videoId: string) => {
      if (!adminSessionUnlocked) {
        notify('حذف ویدیو فقط در بخش تنظیمات پیشرفته مجاز است.', 'warn');
        return;
      }
      const target = content.videos.find((v) => v.id === videoId);
      if (target?.fileBlobId) {
        void deleteVaultFile(target.fileBlobId);
      }
      commitContent((prev) => ({
        ...prev,
        videos: prev.videos.filter((v) => v.id !== videoId),
        lessons: prev.lessons.map((lesson) => ({
          ...lesson,
          videoId: lesson.videoId === videoId ? '' : lesson.videoId,
          videos: Array.isArray(lesson.videos)
            ? lesson.videos.filter((lv) => lv.id !== videoId)
            : lesson.videos,
        })),
      }));
      notify('ویدیو از فهرست درس حذف شد.', 'info');
    },
    [adminSessionUnlocked, content.videos, commitContent, notify]
  );

  const upsertLibraryMedia = useCallback(
    (item: LibraryMediaItem) => {
      if (!adminSessionUnlocked) {
        notify('افزودن فایل کتابخانه فقط در بخش تنظیمات پیشرفته مجاز است.', 'warn');
        return;
      }
      commitContent((prev) => {
        const list = prev.libraryMedia || [];
        const exists = list.some((m) => m.id === item.id);
        return {
          ...prev,
          libraryMedia: exists ? list.map((m) => (m.id === item.id ? item : m)) : [item, ...list],
        };
      });
      notify('فایل کتابخانه آموزشی با موفقیت ثبت شد و برای مهارت‌جویان در دسترس است.', 'success');
    },
    [adminSessionUnlocked, commitContent, notify]
  );

  const deleteLibraryMedia = useCallback(
    (mediaId: string) => {
      if (!adminSessionUnlocked) {
        notify('حذف فایل کتابخانه فقط در بخش تنظیمات پیشرفته مجاز است.', 'warn');
        return;
      }
      const target = (content.libraryMedia || []).find((m) => m.id === mediaId);
      if (target?.fileBlobId) {
        void deleteVaultFile(target.fileBlobId);
      }
      commitContent((prev) => ({
        ...prev,
        libraryMedia: (prev.libraryMedia || []).filter((m) => m.id !== mediaId),
      }));
      notify('فایل از کتابخانه آفلاین حذف شد.', 'info');
    },
    [adminSessionUnlocked, content.libraryMedia, commitContent, notify]
  );

  const upsertMcqQuestion = useCallback(
    (question: MCQQuestion) => {
      if (!adminSessionUnlocked) {
        notify('ویرایش بانک سوالات فقط در بخش تنظیمات پیشرفته مجاز است.', 'warn');
        return;
      }
      const normalizedQuestion: MCQQuestion = {
        ...question,
        moduleId: normalizeSkillModuleId(question.moduleId, content.modules),
      };
      upsertCustomQuestionBackup('mcq', normalizedQuestion);
      commitContent((prev) => {
        const exists = prev.mcqQuestions.some((q) => q.id === normalizedQuestion.id);
        return {
          ...prev,
          mcqQuestions: exists
            ? prev.mcqQuestions.map((q) => (q.id === normalizedQuestion.id ? normalizedQuestion : q))
            : [normalizedQuestion, ...prev.mcqQuestions],
        };
      });
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('icdl-content-updated', {
            detail: { version: content.seedVersion || getEffectiveAppVersion(), source: 'mcq-upsert' },
          })
        );
      }
      notify('سوال چهارگزینه‌ای در بانک سوالات ذخیره و به آزمون آن فصل اضافه شد.', 'success');
    },
    [adminSessionUnlocked, content.modules, content.seedVersion, commitContent, notify]
  );

  const deleteMcqQuestion = useCallback(
    (questionId: string) => {
      if (!adminSessionUnlocked) {
        notify('حذف سوال فقط در بخش تنظیمات پیشرفته مجاز است.', 'warn');
        return;
      }
      removeCustomQuestionBackup('mcq', questionId);
      commitContent((prev) => ({ ...prev, mcqQuestions: prev.mcqQuestions.filter((q) => q.id !== questionId) }));
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('icdl-content-updated', {
            detail: { version: content.seedVersion || getEffectiveAppVersion(), source: 'mcq-delete' },
          })
        );
      }
      notify('سوال از بانک حذف شد.', 'info');
    },
    [adminSessionUnlocked, content.seedVersion, commitContent, notify]
  );

  const upsertWrittenQuestion = useCallback(
    (question: WrittenQuestion) => {
      if (!adminSessionUnlocked) {
        notify('ویرایش بانک سوالات فقط در بخش تنظیمات پیشرفته مجاز است.', 'warn');
        return;
      }
      const normalizedQuestion: WrittenQuestion = {
        ...question,
        moduleId: normalizeSkillModuleId(question.moduleId, content.modules),
        semanticConceptGroups: Array.isArray(question.semanticConceptGroups)
          ? question.semanticConceptGroups
          : [],
        gradingRubric: Array.isArray(question.gradingRubric) ? question.gradingRubric : [],
      };
      upsertCustomQuestionBackup('written', normalizedQuestion);
      commitContent((prev) => {
        const exists = prev.writtenQuestions.some((q) => q.id === normalizedQuestion.id);
        return {
          ...prev,
          writtenQuestions: exists
            ? prev.writtenQuestions.map((q) => (q.id === normalizedQuestion.id ? normalizedQuestion : q))
            : [normalizedQuestion, ...prev.writtenQuestions],
        };
      });
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('icdl-content-updated', {
            detail: { version: content.seedVersion || getEffectiveAppVersion(), source: 'written-upsert' },
          })
        );
      }
      notify('سوال تشریحی ذخیره و به آزمون آن فصل اضافه شد.', 'success');
    },
    [adminSessionUnlocked, content.modules, content.seedVersion, commitContent, notify]
  );

  const deleteWrittenQuestion = useCallback(
    (questionId: string) => {
      if (!adminSessionUnlocked) {
        notify('حذف سوال فقط در بخش تنظیمات پیشرفته مجاز است.', 'warn');
        return;
      }
      removeCustomQuestionBackup('written', questionId);
      commitContent((prev) => ({
        ...prev,
        writtenQuestions: prev.writtenQuestions.filter((q) => q.id !== questionId),
      }));
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('icdl-content-updated', {
            detail: { version: content.seedVersion || getEffectiveAppVersion(), source: 'written-delete' },
          })
        );
      }
      notify('سوال تشریحی حذف شد.', 'info');
    },
    [adminSessionUnlocked, content.seedVersion, commitContent, notify]
  );

  const upsertPracticalTask = useCallback(
    (task: PracticalExamTask) => {
      if (!adminSessionUnlocked) {
        notify('ویرایش آزمون‌های عملی فقط در بخش تنظیمات پیشرفته مجاز است.', 'warn');
        return;
      }
      commitContent((prev) => {
        const exists = prev.practicalTasks.some((t) => t.id === task.id);
        return {
          ...prev,
          practicalTasks: exists
            ? prev.practicalTasks.map((t) => (t.id === task.id ? task : t))
            : [...prev.practicalTasks, task],
        };
      });
      notify('تکلیف آزمون عملی ذخیره شد.', 'success');
    },
    [adminSessionUnlocked, commitContent, notify]
  );

  const exportMyBackup = useCallback(() => {
    if (!activeProfile || !learningRecord) return null;
    return buildSingleProfileBackup(activeProfile, learningRecord);
  }, [activeProfile, learningRecord]);

  const exportFullFamilyBackup = useCallback(() => {
    return buildFullFamilyBackup(profiles, content);
  }, [profiles, content]);

  const exportContentUpdatePackage = useCallback(() => {
    return buildContentUpdatePackage(content);
  }, [content]);

  const applyContentUpdatePackage = useCallback(
    async (rawOrPayload: string | FamilyBackupPayload) => {
      try {
        const parsed =
          typeof rawOrPayload === 'string'
            ? (JSON.parse(rawOrPayload) as FamilyBackupPayload)
            : rawOrPayload;

        if (!parsed || parsed.schemaVersion !== 1 || parsed.scope !== 'content_update' || !parsed.content) {
          return {
            ok: false,
            message: 'این فایل یک بسته به‌روزرسانی معتبر نیست.',
          };
        }

        const currentVer = getEffectiveAppVersion();
        const pkgVer = parsed.appVersion || parsed.content.seedVersion;
        const nextVersion =
          pkgVer && compareSemver(pkgVer, currentVer) > 0
            ? pkgVer
            : pkgVer || bumpVersionString(currentVer);

        const currentContent = ensureFullContentLoaded();
        const rawLessons =
          parsed.content.lessons && parsed.content.lessons.length > 0
            ? parsed.content.lessons
            : currentContent.lessons;
        const hasIncomingVideos = Boolean(parsed.content.videos && parsed.content.videos.length > 0);
        const rawVideos = upgradeVideoArray(
          hasIncomingVideos ? parsed.content.videos! : currentContent.videos
        );
        const lessonsForSync = hasIncomingVideos
          ? rawLessons.map(({ videos: _stale, ...rest }) => rest)
          : rawLessons;
        const syncedMedia = syncLessonsWithVideos(lessonsForSync, rawVideos, {
          absorbEmbeddedLessonVideos: !hasIncomingVideos,
        });

        const mergedContent: CustomContentStore = {
          seedVersion: nextVersion,
          config: {
            ...currentContent.config,
            ...(parsed.content.config || {}),
            adminPasscodeHash: currentContent.config.adminPasscodeHash,
          },
          modules:
            parsed.content.modules && parsed.content.modules.length === 7
              ? parsed.content.modules
              : currentContent.modules,
          lessons: syncedMedia.lessons,
          videos: upgradeVideoArray(syncedMedia.videos),
          exercises:
            parsed.content.exercises && parsed.content.exercises.length > 0
              ? parsed.content.exercises
              : currentContent.exercises,
          mcqQuestions: normalizeMcqQuestions(
            parsed.content.mcqQuestions && parsed.content.mcqQuestions.length > 0
              ? parsed.content.mcqQuestions
              : currentContent.mcqQuestions,
            parsed.content.modules && parsed.content.modules.length === 7
              ? parsed.content.modules
              : currentContent.modules
          ),
          writtenQuestions: normalizeWrittenQuestions(
            parsed.content.writtenQuestions && parsed.content.writtenQuestions.length > 0
              ? parsed.content.writtenQuestions
              : currentContent.writtenQuestions,
            parsed.content.modules && parsed.content.modules.length === 7
              ? parsed.content.modules
              : currentContent.modules
          ),
          practicalTasks:
            parsed.content.practicalTasks && parsed.content.practicalTasks.length > 0
              ? parsed.content.practicalTasks
              : currentContent.practicalTasks,
          libraryMedia: Array.isArray(parsed.content.libraryMedia)
            ? parsed.content.libraryMedia
            : currentContent.libraryMedia || [],
        };

        let restoredMediaCount = 0;
        if (Array.isArray(parsed.vaultFiles) && parsed.vaultFiles.length > 0) {
          restoredMediaCount = await restoreVaultFilesFromSeed(parsed.vaultFiles);
        }

        // Only update curriculum content & version metadata; student profiles, progress, scores, avatars and personal notes stay 100% intact.
        if (parsed.is_device_owner === false && !loadIsDeviceOwner()) {
          saveIsDeviceOwner(false);
          setIsDeviceOwner(false);
        }
        saveCustomQuestionsBackupFromStore(mergedContent.mcqQuestions, mergedContent.writtenQuestions, {
          deletedMcqIds: [],
          deletedWrittenIds: [],
        });
        fullContentLoadedRef.current = true;
        setContent(mergedContent);
        saveContentStore(mergedContent);
        recordPublishedVersionMetadata(
          nextVersion,
          mergedContent,
          parsed.releaseNotes,
          parsed.serverTimestamp || Date.now()
        );

        const parsedNotes = normalizeReleaseNotes(parsed.releaseNotes);
        notify('✅ به‌روزرسانی جدید با موفقیت دریافت و اعمال شد', 'success');

        return {
          ok: true,
          message:
            restoredMediaCount > 0
              ? `نسخه ${nextVersion} همراه با ${restoredMediaCount} فایل آموزشی جدید مستقیماً نصب شد و تمام پیشرفت‌ها، نمرات، آواتار و یادداشت‌های شخصی شما دست‌نخورده باقی ماند.`
              : `بسته به‌روزرسانی نسخه ${nextVersion} با موفقیت نصب شد و تمام پیشرفت‌ها، نمرات، آواتار و یادداشت‌های شخصی شما دست‌نخورده باقی ماند.`,
          newVersion: nextVersion,
          restoredMediaCount,
          releaseNotes: parsedNotes,
        };
      } catch {
        return {
          ok: false,
          message: 'خطا در خواندن فایل به‌روزرسانی JSON. لطفاً یک بسته به‌روزرسانی معتبر انتخاب کنید.',
        };
      }
    },
    [ensureFullContentLoaded, notify]
  );

  const importBackupJson = useCallback(
    (rawJson: string): { ok: boolean; message: string } => {
      try {
        const parsed = JSON.parse(rawJson) as FamilyBackupPayload;
        if (parsed.schemaVersion !== 1) {
          return { ok: false, message: 'نسخه فایل پشتیبان نامعتبر است.' };
        }
        if (parsed.scope === 'content_update' && parsed.content) {
          const currentVer = getEffectiveAppVersion();
          const pkgVer = parsed.appVersion || parsed.content.seedVersion;
          const nextVersion =
            pkgVer && compareSemver(pkgVer, currentVer) > 0
              ? pkgVer
              : pkgVer || bumpVersionString(currentVer);
          const currentContent = ensureFullContentLoaded();
          const rawLessons =
            parsed.content.lessons && parsed.content.lessons.length > 0
              ? parsed.content.lessons
              : currentContent.lessons;
          const rawVideos = upgradeVideoArray(
            parsed.content.videos && parsed.content.videos.length > 0
              ? parsed.content.videos
              : currentContent.videos
          );
          const syncedMedia = syncLessonsWithVideos(rawLessons, rawVideos, {
            absorbEmbeddedLessonVideos: true,
          });
          const mergedContent: CustomContentStore = {
            seedVersion: nextVersion,
            config: {
              ...currentContent.config,
              ...(parsed.content.config || {}),
              adminPasscodeHash: currentContent.config.adminPasscodeHash,
            },
            modules:
              parsed.content.modules && parsed.content.modules.length === 7
                ? parsed.content.modules
                : currentContent.modules,
            lessons: syncedMedia.lessons,
            videos: upgradeVideoArray(syncedMedia.videos),
            exercises:
              parsed.content.exercises && parsed.content.exercises.length > 0
                ? parsed.content.exercises
                : currentContent.exercises,
            mcqQuestions: normalizeMcqQuestions(
              parsed.content.mcqQuestions && parsed.content.mcqQuestions.length > 0
                ? parsed.content.mcqQuestions
                : currentContent.mcqQuestions,
              parsed.content.modules && parsed.content.modules.length === 7
                ? parsed.content.modules
                : currentContent.modules
            ),
            writtenQuestions: normalizeWrittenQuestions(
              parsed.content.writtenQuestions && parsed.content.writtenQuestions.length > 0
                ? parsed.content.writtenQuestions
                : currentContent.writtenQuestions,
              parsed.content.modules && parsed.content.modules.length === 7
                ? parsed.content.modules
                : currentContent.modules
            ),
            practicalTasks:
              parsed.content.practicalTasks && parsed.content.practicalTasks.length > 0
                ? parsed.content.practicalTasks
                : currentContent.practicalTasks,
            libraryMedia: Array.isArray(parsed.content.libraryMedia)
              ? parsed.content.libraryMedia
              : currentContent.libraryMedia || [],
          };
          if (Array.isArray(parsed.vaultFiles) && parsed.vaultFiles.length > 0) {
            void restoreVaultFilesFromSeed(parsed.vaultFiles);
          }
          if (parsed.is_device_owner === false && !loadIsDeviceOwner()) {
            saveIsDeviceOwner(false);
            setIsDeviceOwner(false);
          }
          saveCustomQuestionsBackupFromStore(mergedContent.mcqQuestions, mergedContent.writtenQuestions, {
            deletedMcqIds: [],
            deletedWrittenIds: [],
          });
          fullContentLoadedRef.current = true;
          setContent(mergedContent);
          saveContentStore(mergedContent);
          recordPublishedVersionMetadata(nextVersion, mergedContent, parsed.releaseNotes);
          notify('بسته به‌روزرسانی محتوای آموزشی با موفقیت اعمال شد (سوابق یادگیری شما دست‌نخورده حفظ شد).', 'success');
          return {
            ok: true,
            message: 'محتوای آموزشی (درس‌ها، ویدیوها، فایل‌ها، سوالات و سرفصل) بدون تغییر در پیشرفت شخصی شما به‌روزرسانی شد.',
          };
        }
        if (parsed.scope === 'single_profile' && parsed.singleProfile && parsed.singleRecord) {
          const importedProfile: UserProfile = {
            ...parsed.singleProfile,
            role: 'learner',
          };
          const isRemovedLegacy =
            importedProfile.id === 'profile_family_admin' ||
            importedProfile.name.includes('مدیر خانواده') ||
            importedProfile.name.includes('کاربر پیشرفته') ||
            importedProfile.name.includes('مربی');
          if (isRemovedLegacy) {
            return { ok: false, message: 'این پروفایل قدیمی مجاز به بازیابی نیست.' };
          }
          const exists = profiles.some((p) => p.id === importedProfile.id);
          const nextProfiles = exists
            ? profiles.map((p) => (p.id === importedProfile.id ? importedProfile : p))
            : [...profiles, importedProfile];
          setProfiles(nextProfiles);
          saveProfiles(nextProfiles);
          saveLearningRecord(parsed.singleRecord);
          if (activeProfile?.id === importedProfile.id) {
            setLearningRecord(parsed.singleRecord);
          }
          notify('پشتیبان پروفایل مهارت‌جو با موفقیت بازیابی شد.', 'success');
          return { ok: true, message: `پروفایل «${importedProfile.name}» بازیابی شد.` };
        }
        if (parsed.scope === 'full_family' && Array.isArray(parsed.profiles) && parsed.learningRecords) {
          if (!adminSessionUnlocked) {
            return { ok: false, message: 'بازیابی پشتیبان کل سامانه فقط پس از ورود با رمز عبور تنظیمات پیشرفته مجاز است.' };
          }
          const cleanedProfiles = parsed.profiles
            .filter(
              (p) =>
                p &&
                p.id !== 'profile_family_admin' &&
                p.role !== 'admin' &&
                !p.name.includes('مدیر خانواده') &&
                !p.name.includes('کاربر پیشرفته') &&
                !p.name.includes('مربی')
            )
            .map((p) => ({ ...p, role: 'learner' as const }));
          setProfiles(cleanedProfiles);
          saveProfiles(cleanedProfiles);
          Object.entries(parsed.learningRecords).forEach(([pid, rec]) => {
            if (pid !== 'profile_family_admin') {
              saveLearningRecord(rec);
            }
          });
          if (parsed.content) {
            const rawVideos = upgradeVideoArray(parsed.content.videos || []);
            const synced = syncLessonsWithVideos(parsed.content.lessons || [], rawVideos, {
              absorbEmbeddedLessonVideos: true,
            });
            const normalizedContent: CustomContentStore = {
              ...parsed.content,
              lessons: synced.lessons,
              videos: upgradeVideoArray(synced.videos),
            };
            fullContentLoadedRef.current = true;
            setContent(normalizedContent);
            saveContentStore(normalizedContent);
          }
          if (activeProfile && parsed.learningRecords[activeProfile.id]) {
            setLearningRecord(parsed.learningRecords[activeProfile.id]);
          }
          notify('نسخه پشتیبان کامل سامانه با موفقیت بازیابی شد.', 'success');
          return { ok: true, message: 'تمامی پروفایل‌ها، پیشرفت‌ها و محتوای آموزشی بازیابی شد.' };
        }
        return { ok: false, message: 'ساختار فایل پشتیبان شناسایی نشد.' };
      } catch {
        return { ok: false, message: 'خطا در خواندن فایل JSON. لطفاً فایل پشتیبان معتبر انتخاب کنید.' };
      }
    },
    [adminSessionUnlocked, profiles, activeProfile, ensureFullContentLoaded, notify]
  );

  const value: AppContextValue = {
    profiles,
    activeProfile,
    learningRecord,
    content,
    activeSection,
    selectedModuleId,
    selectedLessonId,
    searchHighlightQuery,
    selectedShortcutId,
    selectedLibraryRequest,
    simulatorContext,
    setSearchHighlightQuery,
    setActiveSection,
    openSimulator,
    clearSimulatorContext,
    openModule,
    openLesson,
    openLessonFromSearch,
    openShortcutFromSearch,
    openLibraryMediaFromSearch,
    loginProfile,
    logoutProfile,
    profileSwitcherOpen,
    openProfileSwitcher,
    closeProfileSwitcher,
    createProfile,
    updateActiveProfileInfo,
    adminEditProfile,
    deleteProfileById,
    updateSettings,
    resetMyProgressWithBackup,
    markLessonComplete,
    toggleLessonBookmark,
    saveLessonNote,
    toggleExerciseStep,
    completeExerciseViaSimulator,
    markVideoWatched,
    markLibraryMediaCachedOffline,
    saveMcqDraft,
    recordMcqAttempt,
    recordWrittenSubmission,
    recordPracticalSubmission,
    recordFinalExamAttempt,
    feedbackItems,
    submitStudentFeedback,
    markFeedbackReviewed,
    deleteFeedbackItem,
    isDeviceOwner,
    adminSessionUnlocked,
    ownerAuthModalOpen,
    openOwnerAuthModal,
    closeOwnerAuthModal,
    unlockAdminSession,
    lockAdminSession,
    getAllFamilyRecords,
    gradeWrittenSubmission,
    gradePracticalSubmission,
    approveLearnerCertificate,
    updateCurriculumConfig,
    updateModule,
    upsertLesson,
    deleteLesson,
    upsertVideo,
    deleteVideo,
    upsertLibraryMedia,
    deleteLibraryMedia,
    upsertMcqQuestion,
    deleteMcqQuestion,
    upsertWrittenQuestion,
    deleteWrittenQuestion,
    upsertPracticalTask,
    exportMyBackup,
    exportFullFamilyBackup,
    exportContentUpdatePackage,
    applyContentUpdatePackage,
    importBackupJson,
    notify,
    toast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
