import { DEFAULT_MCQ_QUESTIONS, DEFAULT_PRACTICAL_TASKS, DEFAULT_WRITTEN_QUESTIONS } from '../data/examsData';
import { LESSONS_PART_1 } from '../data/lessonsPart1';
import { LESSONS_PART_2 } from '../data/lessonsPart2';
import { DEFAULT_CURRICULUM_CONFIG, DEFAULT_MODULES } from '../data/modules';
import { DEFAULT_EXERCISES, DEFAULT_VIDEOS } from '../data/videosAndExercises';
import {
  CurriculumConfig,
  Lesson,
  LibraryMediaItem,
  MCQQuestion,
  PracticalExamTask,
  PracticalExercise,
  SkillModule,
  StudentFeedbackItem,
  UserLearningRecord,
  UserProfile,
  UserSettings,
  VideoResource,
  WrittenQuestion,
} from '../types/icdl';
import { APP_VERSION } from '../utils/version';

const KEYS = {
  PROFILES: 'icdl_family_v1_profiles',
  ACTIVE_PROFILE: 'icdl_family_v1_active_profile',
  CONTENT: 'icdl_family_v1_content',
  FEEDBACK: 'icdl_family_v1_feedback',
  USER_PREFIX: 'icdl_family_v1_user_',
} as const;

export interface CustomContentStore {
  config: CurriculumConfig;
  modules: SkillModule[];
  lessons: Lesson[];
  videos: VideoResource[];
  exercises: PracticalExercise[];
  mcqQuestions: MCQQuestion[];
  writtenQuestions: WrittenQuestion[];
  practicalTasks: PracticalExamTask[];
  libraryMedia?: LibraryMediaItem[];
}

export const DEFAULT_USER_SETTINGS: UserSettings = {
  theme: 'light',
  fontSize: 'md',
  soundEnabled: false,
  studyReminderTime: '19:00',
  studyReminderEnabled: false,
  examConfirmBeforeSubmit: true,
  examShowTimer: true,
  highContrast: false,
  reducedMotion: false,
  interfaceLanguage: 'fa',
};

export function getDefaultContentStore(): CustomContentStore {
  return {
    config: DEFAULT_CURRICULUM_CONFIG,
    modules: DEFAULT_MODULES,
    lessons: [...LESSONS_PART_1, ...LESSONS_PART_2],
    videos: DEFAULT_VIDEOS,
    exercises: DEFAULT_EXERCISES,
    mcqQuestions: DEFAULT_MCQ_QUESTIONS,
    writtenQuestions: DEFAULT_WRITTEN_QUESTIONS,
    practicalTasks: DEFAULT_PRACTICAL_TASKS,
    libraryMedia: [],
  };
}

export async function hashPin(pin: string): Promise<string> {
  const clean = pin.trim();
  if (!clean) return '';
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(`icdl_local_salt_${clean}`);
    const digest = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let hash = 5381;
  for (let i = 0; i < clean.length; i += 1) {
    hash = (hash * 33) ^ clean.charCodeAt(i);
  }
  return `fb_${(hash >>> 0).toString(16)}`;
}

export function createEmptyLearningRecord(profileId: string): UserLearningRecord {
  return {
    profileId,
    completedLessonIds: [],
    lessonQuizScores: {},
    completedExerciseSteps: {},
    completedExerciseIds: [],
    watchedVideoIds: [],
    offlineCachedMediaIds: [],
    mcqAttempts: [],
    writtenSubmissions: [],
    practicalSubmissions: [],
    finalExamAttempts: [],
    certificateApproved: false,
    settings: { ...DEFAULT_USER_SETTINGS },
  };
}

function createSampleDemoRecord(profileId: string): UserLearningRecord {
  return {
    profileId,
    completedLessonIds: ['m1-l1', 'm1-l2', 'm2-l1', 'm3-l1'],
    lessonQuizScores: {
      'm1-l1': 100,
      'm1-l2': 100,
      'm2-l1': 100,
      'm3-l1': 50,
    },
    lastVisitedLessonId: 'm3-l2',
    completedExerciseSteps: {
      'ex-m1-folders': [0, 1, 2, 3],
    },
    completedExerciseIds: ['ex-m1-folders'],
    watchedVideoIds: ['vid-m1-1', 'vid-m3-1'],
    mcqAttempts: [
      {
        id: 'demo_attempt_1',
        moduleId: 'computer-essentials',
        startedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
        submittedAt: new Date(Date.now() - 86400000 * 2 + 420000).toISOString(),
        durationSeconds: 420,
        questionIds: ['mcq-m1-1', 'mcq-m1-2', 'mcq-m1-3', 'mcq-m1-4', 'mcq-m1-5', 'mcq-m1-6'],
        answers: {
          'mcq-m1-1': 0,
          'mcq-m1-2': 0,
          'mcq-m1-3': 1,
          'mcq-m1-4': 1,
          'mcq-m1-5': 0,
          'mcq-m1-6': 1,
        },
        scorePercent: 83,
        correctCount: 5,
        totalQuestions: 6,
        topicBreakdown: {
          'سخت‌افزار و حافظه': { correct: 1, total: 1 },
          'واحدهای حافظه': { correct: 1, total: 1 },
          'مدیریت فایل و پوشه': { correct: 2, total: 2 },
          'امنیت و نگهداری سیستم': { correct: 0, total: 1 },
          'سیستم‌عامل و میانبرها': { correct: 1, total: 1 },
        },
      },
    ],
    writtenSubmissions: [],
    practicalSubmissions: [],
    finalExamAttempts: [],
    certificateApproved: false,
    settings: { ...DEFAULT_USER_SETTINGS },
  };
}

export function loadProfiles(): UserProfile[] {
  try {
    const raw = localStorage.getItem(KEYS.PROFILES);
    if (raw) {
      const parsed = JSON.parse(raw) as UserProfile[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore storage parse failure
  }

  const now = new Date().toISOString();
  const initialProfiles: UserProfile[] = [
    {
      id: 'profile_family_admin',
      name: 'مالک و مدیر برنامه',
      avatarId: 'human-1',
      role: 'admin',
      pinHash: null,
      createdAt: now,
    },
    {
      id: 'profile_demo_learner',
      name: 'سارا (دانشجوی نمونه)',
      avatarId: 'human-2',
      role: 'learner',
      pinHash: null,
      createdAt: now,
      isDemoSample: true,
    },
  ];
  saveProfiles(initialProfiles);
  saveLearningRecord(createEmptyLearningRecord('profile_family_admin'));
  saveLearningRecord(createSampleDemoRecord('profile_demo_learner'));
  return initialProfiles;
}

export function saveProfiles(profiles: UserProfile[]): void {
  try {
    localStorage.setItem(KEYS.PROFILES, JSON.stringify(profiles));
  } catch {
    // ignore quota errors
  }
}

export function loadActiveProfileId(): string | null {
  try {
    return localStorage.getItem(KEYS.ACTIVE_PROFILE);
  } catch {
    return null;
  }
}

export function saveActiveProfileId(profileId: string | null): void {
  try {
    if (profileId) {
      localStorage.setItem(KEYS.ACTIVE_PROFILE, profileId);
    } else {
      localStorage.removeItem(KEYS.ACTIVE_PROFILE);
    }
  } catch {
    // ignore
  }
}

export function loadLearningRecord(profileId: string): UserLearningRecord {
  try {
    const raw = localStorage.getItem(`${KEYS.USER_PREFIX}${profileId}`);
    if (raw) {
      const parsed = JSON.parse(raw) as UserLearningRecord;
      return {
        ...createEmptyLearningRecord(profileId),
        ...parsed,
        settings: {
          ...DEFAULT_USER_SETTINGS,
          ...(parsed.settings || {}),
        },
      };
    }
  } catch {
    // ignore
  }
  const fresh = createEmptyLearningRecord(profileId);
  saveLearningRecord(fresh);
  return fresh;
}

export function saveLearningRecord(record: UserLearningRecord): void {
  try {
    localStorage.setItem(`${KEYS.USER_PREFIX}${record.profileId}`, JSON.stringify(record));
  } catch {
    // ignore
  }
}

export function deleteLearningRecord(profileId: string): void {
  try {
    localStorage.removeItem(`${KEYS.USER_PREFIX}${profileId}`);
  } catch {
    // ignore
  }
}

export function loadContentStore(): CustomContentStore {
  const defaults = getDefaultContentStore();
  try {
    const raw = localStorage.getItem(KEYS.CONTENT);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<CustomContentStore>;
    return {
      config: { ...defaults.config, ...(parsed.config || {}) },
      modules: parsed.modules && parsed.modules.length === 7 ? parsed.modules : defaults.modules,
      lessons: parsed.lessons && parsed.lessons.length > 0 ? parsed.lessons : defaults.lessons,
      videos: parsed.videos && parsed.videos.length > 0 ? parsed.videos : defaults.videos,
      exercises: parsed.exercises && parsed.exercises.length > 0 ? parsed.exercises : defaults.exercises,
      mcqQuestions: parsed.mcqQuestions && parsed.mcqQuestions.length > 0 ? parsed.mcqQuestions : defaults.mcqQuestions,
      writtenQuestions:
        parsed.writtenQuestions && parsed.writtenQuestions.length > 0
          ? parsed.writtenQuestions
          : defaults.writtenQuestions,
      practicalTasks:
        parsed.practicalTasks && parsed.practicalTasks.length > 0 ? parsed.practicalTasks : defaults.practicalTasks,
      libraryMedia: Array.isArray(parsed.libraryMedia) ? parsed.libraryMedia : [],
    };
  } catch {
    return defaults;
  }
}

export function saveContentStore(store: CustomContentStore): void {
  try {
    localStorage.setItem(KEYS.CONTENT, JSON.stringify(store));
  } catch {
    // ignore
  }
}

export function loadFeedbackItems(): StudentFeedbackItem[] {
  try {
    const raw = localStorage.getItem(KEYS.FEEDBACK);
    if (raw) {
      const parsed = JSON.parse(raw) as StudentFeedbackItem[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return [];
}

export function saveFeedbackItems(items: StudentFeedbackItem[]): void {
  try {
    localStorage.setItem(KEYS.FEEDBACK, JSON.stringify(items));
  } catch {
    // ignore
  }
}

export function normalizePersianText(input: string): string {
  return input
    .toLowerCase()
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/\u200c/g, ' ')
    .replace(/[^\p{L}\p{N}$=#+./>-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function evaluateWrittenSemanticConcepts(
  answerText: string,
  conceptGroups: string[][],
  maxPoints: number
): { matchedGroups: number; totalGroups: number; suggestedScore: number } {
  const normalized = normalizePersianText(answerText);
  if (!normalized || conceptGroups.length === 0) {
    return { matchedGroups: 0, totalGroups: conceptGroups.length, suggestedScore: 0 };
  }
  let matched = 0;
  for (const group of conceptGroups) {
    const hit = group.some((kw) => normalized.includes(normalizePersianText(kw)));
    if (hit) matched += 1;
  }
  const ratio = matched / conceptGroups.length;
  // Award fair partial credit proportional to concept coverage; full score confirmed by instructor
  const lengthBonus = normalized.length >= 45 ? 1 : 0.75;
  const suggestedScore = Math.min(maxPoints, Math.round(ratio * maxPoints * lengthBonus * 2) / 2);
  return { matchedGroups: matched, totalGroups: conceptGroups.length, suggestedScore };
}

export async function runPracticalFileAutoChecks(
  file: File,
  task: PracticalExamTask
): Promise<{ label: string; passed: boolean; detail: string }[]> {
  const checks: { label: string; passed: boolean; detail: string }[] = [];
  const lowerName = file.name.toLowerCase();
  const ext = lowerName.includes('.') ? `.${lowerName.split('.').pop()}` : '';

  const extOk = task.acceptedExtensions.includes(ext);
  checks.push({
    label: 'بررسی پسوند و قالب فایل',
    passed: extOk,
    detail: extOk
      ? `پسوند ${ext} جزو فرمت‌های مجاز این آزمون است.`
      : `پسوند ${ext || 'نامشخص'} جزو فرمت‌های استاندارد (${task.acceptedExtensions.join('، ')}) نیست.`,
  });

  const nonEmpty = file.size >= 40;
  checks.push({
    label: 'بررسی خالی نبودن فایل ارسالی',
    passed: nonEmpty,
    detail: nonEmpty
      ? `حجم فایل ${(file.size / 1024).toFixed(1)} کیلوبایت است و دارای محتواست.`
      : 'حجم فایل بسیار کم یا خالی به نظر می‌رسد.',
  });

  const expectedBase = task.expectedFileName.toLowerCase().replace(/\.[^.]+$/, '');
  const nameMatches = lowerName.includes(expectedBase) || lowerName === task.expectedFileName.toLowerCase();
  checks.push({
    label: 'تطابق نام فایل با دستورالعمل آزمون',
    passed: nameMatches,
    detail: nameMatches
      ? `نام فایل با الگوی خواسته‌شده (${task.expectedFileName}) مطابقت دارد.`
      : `نام پیشنهادی آزمون ${task.expectedFileName} است (نام فعلی: ${file.name}).`,
  });

  // Binary / text structural validation
  try {
    const slice = await file.slice(0, 4096).arrayBuffer();
    const bytes = new Uint8Array(slice);
    if (['.docx', '.xlsx', '.pptx', '.zip'].includes(ext)) {
      const isZipHeader = bytes.length >= 2 && bytes[0] === 0x50 && bytes[1] === 0x4b;
      checks.push({
        label: 'صحت ساختار داخلی فایل Office / ZIP',
        passed: isZipHeader,
        detail: isZipHeader
          ? 'ساختار استاندارد فشرده OOXML / ZIP شناسایی شد و فایل معتبر است.'
          : 'امضای فایل با قالب استاندارد Office/ZIP مطابقت ندارد (احتمال تغییر دستی پسوند).',
      });
    } else if (ext === '.pdf') {
      const header = String.fromCharCode(...bytes.slice(0, 4));
      const isPdf = header === '%PDF';
      checks.push({
        label: 'صحت ساختار فایل PDF',
        passed: isPdf,
        detail: isPdf ? 'ساختار استاندارد سند PDF تأیید شد.' : 'فایل بارگذاری‌شده ساختار معتبر PDF ندارد.',
      });
    } else if (['.txt', '.csv', '.json'].includes(ext)) {
      const text = await file.text();
      const hasMeaningfulContent = text.trim().length >= 30;
      checks.push({
        label: 'بررسی محتوای متنی/جدولی فایل',
        passed: hasMeaningfulContent,
        detail: hasMeaningfulContent
          ? `فایل دارای ${text.trim().length} کاراکتر متن قابل بررسی توسط مالک / مدیر است.`
          : 'متن درون فایل بسیار کوتاه است.',
      });
    }
  } catch {
    // skip deep binary check if browser blocks
  }

  return checks;
}

export function parseEmbedVideoUrl(rawUrl: string): { embedUrl: string | null; provider: VideoResource['provider'] } {
  const url = rawUrl.trim();
  // YouTube watch or short link
  const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{11})/);
  if (ytMatch) {
    return { embedUrl: `https://www.youtube.com/embed/${ytMatch[1]}`, provider: 'YouTube' };
  }
  // Aparat direct video link: aparat.com/v/XXXX
  const aparatMatch = url.match(/aparat\.com\/v\/([A-Za-z0-9_-]+)/);
  if (aparatMatch) {
    return {
      embedUrl: `https://www.aparat.com/video/video/embed/videohash/${aparatMatch[1]}/vt/frame`,
      provider: 'Aparat',
    };
  }
  if (url.includes('microsoft.com')) return { embedUrl: null, provider: 'Microsoft Learn' };
  if (url.includes('aparat.com')) return { embedUrl: null, provider: 'Aparat' };
  if (url.includes('youtube.com')) return { embedUrl: null, provider: 'YouTube' };
  return { embedUrl: null, provider: 'Other' };
}

export function playFeedbackChime(enabled: boolean, kind: 'success' | 'info' | 'warn' = 'info'): void {
  if (!enabled || typeof window === 'undefined') return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const freq = kind === 'success' ? 660 : kind === 'warn' ? 320 : 480;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.17);
  } catch {
    // ignore audio autoplay constraints
  }
}

export interface FamilyBackupPayload {
  schemaVersion: 1;
  scope: 'single_profile' | 'full_family' | 'content_update';
  appVersion?: string;
  exportedAt: string;
  profiles?: UserProfile[];
  learningRecords?: Record<string, UserLearningRecord>;
  content?: CustomContentStore;
  singleProfile?: UserProfile;
  singleRecord?: UserLearningRecord;
}

export function buildSingleProfileBackup(profile: UserProfile, record: UserLearningRecord): FamilyBackupPayload {
  return {
    schemaVersion: 1,
    scope: 'single_profile',
    appVersion: APP_VERSION,
    exportedAt: new Date().toISOString(),
    singleProfile: profile,
    singleRecord: record,
  };
}

export function buildFullFamilyBackup(profiles: UserProfile[], content: CustomContentStore): FamilyBackupPayload {
  const learningRecords: Record<string, UserLearningRecord> = {};
  for (const p of profiles) {
    learningRecords[p.id] = loadLearningRecord(p.id);
  }
  return {
    schemaVersion: 1,
    scope: 'full_family',
    appVersion: APP_VERSION,
    exportedAt: new Date().toISOString(),
    profiles,
    learningRecords,
    content,
  };
}

export function buildContentUpdatePackage(content: CustomContentStore): FamilyBackupPayload {
  return {
    schemaVersion: 1,
    scope: 'content_update',
    appVersion: APP_VERSION,
    exportedAt: new Date().toISOString(),
    content,
  };
}
