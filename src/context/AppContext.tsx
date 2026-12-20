import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  buildContentUpdatePackage,
  buildFullFamilyBackup,
  buildSingleProfileBackup,
  createEmptyLearningRecord,
  CustomContentStore,
  deleteLearningRecord,
  FamilyBackupPayload,
  hashPin,
  loadActiveProfileId,
  loadContentStore,
  loadFeedbackItems,
  loadLearningRecord,
  loadProfiles,
  playFeedbackChime,
  saveActiveProfileId,
  saveContentStore,
  saveFeedbackItems,
  saveLearningRecord,
  saveProfiles,
} from '../services/storage';
import { deleteVaultFile } from '../services/fileVault';
import {
  CurriculumConfig,
  FinalExamAttempt,
  Lesson,
  LibraryMediaItem,
  MCQExamAttempt,
  MCQQuestion,
  NavSection,
  PracticalExamTask,
  PracticalSubmission,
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

interface AppContextValue {
  profiles: UserProfile[];
  activeProfile: UserProfile | null;
  learningRecord: UserLearningRecord | null;
  content: CustomContentStore;
  activeSection: NavSection;
  selectedModuleId: SkillModuleId | null;
  selectedLessonId: string | null;
  setActiveSection: (section: NavSection) => void;
  openModule: (moduleId: SkillModuleId) => void;
  openLesson: (lessonId: string) => void;
  loginProfile: (profileId: string, pin?: string) => Promise<{ ok: boolean; error?: string }>;
  logoutProfile: () => void;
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
  toggleExerciseStep: (exerciseId: string, stepIndex: number, totalSteps: number) => void;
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
  // Admin actions (strictly for admin/owner role)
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
  updateCurriculumConfig: (updates: Partial<CurriculumConfig>) => void;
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
  importBackupJson: (rawJson: string) => { ok: boolean; message: string };
  notify: (message: string, tone?: 'info' | 'success' | 'warn') => void;
  toast: { id: number; message: string; tone: 'info' | 'success' | 'warn' } | null;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profiles, setProfiles] = useState<UserProfile[]>(() => loadProfiles());
  const [content, setContent] = useState<CustomContentStore>(() => loadContentStore());
  const [feedbackItems, setFeedbackItems] = useState<StudentFeedbackItem[]>(() => loadFeedbackItems());
  const [activeProfileId, setActiveProfileId] = useState<string | null>(() => {
    const saved = loadActiveProfileId();
    const all = loadProfiles();
    if (saved && all.some((p) => p.id === saved)) {
      const target = all.find((p) => p.id === saved);
      // If the saved profile has a PIN, require fresh unlock on page reload for family privacy
      if (target && !target.pinHash) return saved;
    }
    return null;
  });
  const [learningRecord, setLearningRecord] = useState<UserLearningRecord | null>(() => {
    const saved = loadActiveProfileId();
    const all = loadProfiles();
    const target = saved ? all.find((p) => p.id === saved && !p.pinHash) : null;
    return target ? loadLearningRecord(target.id) : null;
  });

  const [activeSection, setActiveSectionState] = useState<NavSection>('dashboard');
  const [selectedModuleId, setSelectedModuleId] = useState<SkillModuleId | null>('computer-essentials');
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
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

  const notify = useCallback(
    (message: string, tone: 'info' | 'success' | 'warn' = 'info') => {
      setToast({ id: Date.now(), message, tone });
      playFeedbackChime(Boolean(learningRecord?.settings.soundEnabled), tone);
    },
    [learningRecord?.settings.soundEnabled]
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
      const next = updater(prev);
      saveContentStore(next);
      return next;
    });
  }, []);

  const setActiveSection = useCallback(
    (section: NavSection) => {
      if (section === 'admin' && activeProfile?.role !== 'admin') {
        notify('دسترسی به پنل مدیریت فقط ویژه پروفایل مالک / مدیر است.', 'warn');
        return;
      }
      setActiveSectionState(section);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [activeProfile?.role, notify]
  );

  const openModule = useCallback((moduleId: SkillModuleId) => {
    setSelectedModuleId(moduleId);
    setSelectedLessonId(null);
    setActiveSectionState('lessons');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openLesson = useCallback(
    (lessonId: string) => {
      const found = content.lessons.find((l) => l.id === lessonId);
      if (found) {
        setSelectedModuleId(found.moduleId);
        setSelectedLessonId(found.id);
        setActiveSectionState('lessons');
        commitLearningRecord((prev) => ({ ...prev, lastVisitedLessonId: found.id }));
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [content.lessons, commitLearningRecord]
  );

  const loginProfile = useCallback(
    async (profileId: string, pin = ''): Promise<{ ok: boolean; error?: string }> => {
      const target = profiles.find((p) => p.id === profileId);
      if (!target) return { ok: false, error: 'پروفایل مورد نظر یافت نشد.' };
      if (target.pinHash) {
        const enteredHash = await hashPin(pin);
        if (enteredHash !== target.pinHash) {
          return { ok: false, error: 'رمز پین واردشده نادرست است.' };
        }
      }
      setActiveProfileId(target.id);
      saveActiveProfileId(target.id);
      setLearningRecord(loadLearningRecord(target.id));
      setActiveSectionState('dashboard');
      return { ok: true };
    },
    [profiles]
  );

  const logoutProfile = useCallback(() => {
    setActiveProfileId(null);
    setLearningRecord(null);
    saveActiveProfileId(null);
    setActiveSectionState('dashboard');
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
        role: input.role,
        pinHash,
        createdAt: new Date().toISOString(),
      };
      const updated = [...profiles, created];
      setProfiles(updated);
      saveProfiles(updated);
      const record = createEmptyLearningRecord(id);
      saveLearningRecord(record);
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
      const nextProfiles = profiles.map((p) =>
        p.id === activeProfile.id
          ? {
              ...p,
              name: updates.name?.trim() || p.name,
              avatarId: updates.avatarId || p.avatarId,
              avatarDataUrl:
                updates.avatarDataUrl === null ? undefined : updates.avatarDataUrl ?? p.avatarDataUrl,
              pinHash: nextPinHash,
            }
          : p
      );
      setProfiles(nextProfiles);
      saveProfiles(nextProfiles);
      notify('مشخصات پروفایل دانشجو با موفقیت ذخیره شد.', 'success');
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
      const target = profiles.find((p) => p.id === profileId);
      if (!target) return;
      if (updates.role === 'learner' && target.role === 'admin') {
        const adminCount = profiles.filter((p) => p.role === 'admin').length;
        if (adminCount <= 1) {
          notify('حداقل یک پروفایل مالک / مدیر باید باقی بماند.', 'warn');
          return;
        }
      }
      let nextPinHash = target.pinHash;
      if (updates.newPin !== undefined) {
        nextPinHash = updates.newPin ? await hashPin(updates.newPin) : null;
      }
      const nextProfiles = profiles.map((p) =>
        p.id === profileId
          ? {
              ...p,
              name: updates.name?.trim() || p.name,
              role: updates.role || p.role,
              avatarId: updates.avatarId || p.avatarId,
              avatarDataUrl:
                updates.avatarDataUrl === null ? undefined : updates.avatarDataUrl ?? p.avatarDataUrl,
              pinHash: nextPinHash,
            }
          : p
      );
      setProfiles(nextProfiles);
      saveProfiles(nextProfiles);
      notify(`مشخصات کاربر «${updates.name?.trim() || target.name}» توسط مالک برنامه به‌روزرسانی شد.`, 'success');
    },
    [profiles, notify]
  );

  const deleteProfileById = useCallback(
    (profileId: string): boolean => {
      const target = profiles.find((p) => p.id === profileId);
      if (!target) return false;
      const adminCount = profiles.filter((p) => p.role === 'admin').length;
      if (target.role === 'admin' && adminCount <= 1) {
        notify('حداقل یک پروفایل مالک / مدیر باید باقی بماند.', 'warn');
        return false;
      }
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
    [profiles, activeProfileId, logoutProfile, notify]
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
      notify('پاسخ‌نامه تشریحی ذخیره شد و برای بررسی مالک / مدیر ثبت گردید.', 'success');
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
      notify('نظر و پیشنهاد شما با موفقیت فقط برای مالک و مدیر برنامه ارسال شد.', 'success');
    },
    [activeProfile, notify]
  );

  const markFeedbackReviewed = useCallback((feedbackId: string, reviewed: boolean) => {
    setFeedbackItems((prev) => {
      const next = prev.map((f) => (f.id === feedbackId ? { ...f, reviewedByOwner: reviewed } : f));
      saveFeedbackItems(next);
      return next;
    });
  }, []);

  const deleteFeedbackItem = useCallback(
    (feedbackId: string) => {
      setFeedbackItems((prev) => {
        const next = prev.filter((f) => f.id !== feedbackId);
        saveFeedbackItems(next);
        return next;
      });
      notify('پیام از صندوق نظرات حذف شد.', 'info');
    },
    [notify]
  );

  const getAllFamilyRecords = useCallback((): Record<string, UserLearningRecord> => {
    const map: Record<string, UserLearningRecord> = {};
    for (const p of profiles) {
      map[p.id] = p.id === learningRecord?.profileId ? learningRecord : loadLearningRecord(p.id);
    }
    return map;
  }, [profiles, learningRecord]);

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
    [mutateTargetUserRecord, notify]
  );

  const gradePracticalSubmission = useCallback(
    (
      targetProfileId: string,
      submissionId: string,
      criterionScores: Record<string, number>,
      mistakesIdentified: string,
      instructorFeedback: string
    ) => {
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
    [mutateTargetUserRecord, notify]
  );

  const approveLearnerCertificate = useCallback(
    (targetProfileId: string, approved: boolean) => {
      mutateTargetUserRecord(targetProfileId, (rec) => ({
        ...rec,
        certificateApproved: approved,
        certificateApprovedAt: approved ? new Date().toISOString() : undefined,
        certificateApprovedBy: approved ? activeProfile?.name || 'مالک برنامه' : undefined,
      }));
      notify(approved ? 'گواهی پایان دوره دانشجو تأیید شد.' : 'تأیید گواهی لغو شد.', 'success');
    },
    [mutateTargetUserRecord, activeProfile?.name, notify]
  );

  const updateCurriculumConfig = useCallback(
    (updates: Partial<CurriculumConfig>) => {
      commitContent((prev) => ({ ...prev, config: { ...prev.config, ...updates } }));
      notify('تنظیمات سرفصل و آزمون جامع ذخیره شد.', 'success');
    },
    [commitContent, notify]
  );

  const updateModule = useCallback(
    (module: SkillModule) => {
      commitContent((prev) => ({
        ...prev,
        modules: prev.modules.map((m) => (m.id === module.id ? module : m)),
      }));
      notify('مشخصات مهارت به‌روزرسانی شد.', 'success');
    },
    [commitContent, notify]
  );

  const upsertLesson = useCallback(
    (lesson: Lesson) => {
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
    [commitContent, notify]
  );

  const deleteLesson = useCallback(
    (lessonId: string) => {
      commitContent((prev) => ({ ...prev, lessons: prev.lessons.filter((l) => l.id !== lessonId) }));
      notify('درس حذف شد.', 'info');
    },
    [commitContent, notify]
  );

  const upsertVideo = useCallback(
    (video: VideoResource) => {
      commitContent((prev) => {
        const exists = prev.videos.some((v) => v.id === video.id);
        return {
          ...prev,
          videos: exists ? prev.videos.map((v) => (v.id === video.id ? video : v)) : [video, ...prev.videos],
        };
      });
      notify('منبع ویدیویی ذخیره شد.', 'success');
    },
    [commitContent, notify]
  );

  const deleteVideo = useCallback(
    (videoId: string) => {
      commitContent((prev) => ({ ...prev, videos: prev.videos.filter((v) => v.id !== videoId) }));
      notify('ویدیو از کتابخانه حذف شد.', 'info');
    },
    [commitContent, notify]
  );

  const upsertLibraryMedia = useCallback(
    (item: LibraryMediaItem) => {
      commitContent((prev) => {
        const list = prev.libraryMedia || [];
        const exists = list.some((m) => m.id === item.id);
        return {
          ...prev,
          libraryMedia: exists ? list.map((m) => (m.id === item.id ? item : m)) : [item, ...list],
        };
      });
      notify('فایل کتابخانه آموزشی با موفقیت ثبت شد و برای دانشجویان در دسترس است.', 'success');
    },
    [commitContent, notify]
  );

  const deleteLibraryMedia = useCallback(
    (mediaId: string) => {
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
    [content.libraryMedia, commitContent, notify]
  );

  const upsertMcqQuestion = useCallback(
    (question: MCQQuestion) => {
      commitContent((prev) => {
        const exists = prev.mcqQuestions.some((q) => q.id === question.id);
        return {
          ...prev,
          mcqQuestions: exists
            ? prev.mcqQuestions.map((q) => (q.id === question.id ? question : q))
            : [question, ...prev.mcqQuestions],
        };
      });
      notify('سوال چهارگزینه‌ای در بانک سوالات ذخیره شد.', 'success');
    },
    [commitContent, notify]
  );

  const deleteMcqQuestion = useCallback(
    (questionId: string) => {
      commitContent((prev) => ({ ...prev, mcqQuestions: prev.mcqQuestions.filter((q) => q.id !== questionId) }));
      notify('سوال از بانک حذف شد.', 'info');
    },
    [commitContent, notify]
  );

  const upsertWrittenQuestion = useCallback(
    (question: WrittenQuestion) => {
      commitContent((prev) => {
        const exists = prev.writtenQuestions.some((q) => q.id === question.id);
        return {
          ...prev,
          writtenQuestions: exists
            ? prev.writtenQuestions.map((q) => (q.id === question.id ? question : q))
            : [question, ...prev.writtenQuestions],
        };
      });
      notify('سوال تشریحی ذخیره شد.', 'success');
    },
    [commitContent, notify]
  );

  const deleteWrittenQuestion = useCallback(
    (questionId: string) => {
      commitContent((prev) => ({
        ...prev,
        writtenQuestions: prev.writtenQuestions.filter((q) => q.id !== questionId),
      }));
      notify('سوال تشریحی حذف شد.', 'info');
    },
    [commitContent, notify]
  );

  const upsertPracticalTask = useCallback(
    (task: PracticalExamTask) => {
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
    [commitContent, notify]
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

  const importBackupJson = useCallback(
    (rawJson: string): { ok: boolean; message: string } => {
      try {
        const parsed = JSON.parse(rawJson) as FamilyBackupPayload;
        if (parsed.schemaVersion !== 1) {
          return { ok: false, message: 'نسخه فایل پشتیبان نامعتبر است.' };
        }
        if (parsed.scope === 'content_update' && parsed.content) {
          const mergedContent: CustomContentStore = {
            config: { ...content.config, ...(parsed.content.config || {}) },
            modules:
              parsed.content.modules && parsed.content.modules.length === 7
                ? parsed.content.modules
                : content.modules,
            lessons:
              parsed.content.lessons && parsed.content.lessons.length > 0
                ? parsed.content.lessons
                : content.lessons,
            videos:
              parsed.content.videos && parsed.content.videos.length > 0
                ? parsed.content.videos
                : content.videos,
            exercises:
              parsed.content.exercises && parsed.content.exercises.length > 0
                ? parsed.content.exercises
                : content.exercises,
            mcqQuestions:
              parsed.content.mcqQuestions && parsed.content.mcqQuestions.length > 0
                ? parsed.content.mcqQuestions
                : content.mcqQuestions,
            writtenQuestions:
              parsed.content.writtenQuestions && parsed.content.writtenQuestions.length > 0
                ? parsed.content.writtenQuestions
                : content.writtenQuestions,
            practicalTasks:
              parsed.content.practicalTasks && parsed.content.practicalTasks.length > 0
                ? parsed.content.practicalTasks
                : content.practicalTasks,
            libraryMedia:
              parsed.content.libraryMedia && parsed.content.libraryMedia.length > 0
                ? parsed.content.libraryMedia
                : content.libraryMedia || [],
          };
          setContent(mergedContent);
          saveContentStore(mergedContent);
          notify('بسته به‌روزرسانی محتوای آموزشی با موفقیت اعمال شد (سوابق یادگیری شما دست‌نخورده حفظ شد).', 'success');
          return {
            ok: true,
            message: 'محتوای آموزشی (درس‌ها، ویدیوها، سوالات و سرفصل) بدون تغییر در پیشرفت شخصی شما به‌روزرسانی شد.',
          };
        }
        if (parsed.scope === 'single_profile' && parsed.singleProfile && parsed.singleRecord) {
          const exists = profiles.some((p) => p.id === parsed.singleProfile!.id);
          const nextProfiles = exists
            ? profiles.map((p) => (p.id === parsed.singleProfile!.id ? parsed.singleProfile! : p))
            : [...profiles, parsed.singleProfile];
          setProfiles(nextProfiles);
          saveProfiles(nextProfiles);
          saveLearningRecord(parsed.singleRecord);
          if (activeProfile?.id === parsed.singleProfile.id) {
            setLearningRecord(parsed.singleRecord);
          }
          notify('پشتیبان پروفایل دانشجو با موفقیت بازیابی شد.', 'success');
          return { ok: true, message: `پروفایل «${parsed.singleProfile.name}» بازیابی شد.` };
        }
        if (parsed.scope === 'full_family' && Array.isArray(parsed.profiles) && parsed.learningRecords) {
          if (activeProfile && activeProfile.role !== 'admin') {
            return { ok: false, message: 'بازیابی پشتیبان کل سامانه فقط توسط مالک / مدیر مجاز است.' };
          }
          setProfiles(parsed.profiles);
          saveProfiles(parsed.profiles);
          Object.values(parsed.learningRecords).forEach((rec) => saveLearningRecord(rec));
          if (parsed.content) {
            setContent(parsed.content);
            saveContentStore(parsed.content);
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
    [profiles, activeProfile, content, notify]
  );

  const value: AppContextValue = {
    profiles,
    activeProfile,
    learningRecord,
    content,
    activeSection,
    selectedModuleId,
    selectedLessonId,
    setActiveSection,
    openModule,
    openLesson,
    loginProfile,
    logoutProfile,
    createProfile,
    updateActiveProfileInfo,
    adminEditProfile,
    deleteProfileById,
    updateSettings,
    resetMyProgressWithBackup,
    markLessonComplete,
    toggleExerciseStep,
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
