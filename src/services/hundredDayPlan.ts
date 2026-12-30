import {
  Lesson,
  MCQQuestion,
  PracticalExamTask,
  PracticalExercise,
  SkillModule,
  SkillModuleId,
  UserLearningRecord,
  VideoResource,
  WrittenQuestion,
} from '../types/icdl';
import { safeStorage } from '../utils/safeStorage';
import { getVideosForLesson } from './storage';

export interface DayPlanQuestionItem {
  kind: 'mcq' | 'written';
  id: string;
  moduleId: SkillModuleId;
  topic: string;
  mcq?: MCQQuestion;
  written?: WrittenQuestion;
}

export interface HundredDayTask {
  key: string;
  kind: 'lesson' | 'video' | 'exercise' | 'quiz' | 'practical' | 'review' | 'final-exam';
  title: string;
  lessonId?: string;
  moduleId?: SkillModuleId;
  video?: VideoResource;
  exercise?: PracticalExercise;
  practicalTask?: PracticalExamTask;
  questions?: DayPlanQuestionItem[];
}

export interface DayPlanEntry {
  day: number; // 1..100
  phase: 'mastery' | 'final-review';
  title: string;
  subtitle: string;
  moduleId?: SkillModuleId;
  primaryLesson?: Lesson;
  videos: VideoResource[];
  exercises: PracticalExercise[];
  questions: DayPlanQuestionItem[];
  practicalTasks: PracticalExamTask[];
  isKeyReviewLesson?: boolean;
}

export interface HundredDayProgressState {
  completedKeys: Record<string, boolean>;
  answeredMcq: Record<string, number>;
  completedDates: string[]; // YYYY-MM-DD strings
}

const PROGRESS_PREFIX = 'icdl_100day_progress_v1_';

function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function loadHundredDayProgress(profileId: string): HundredDayProgressState {
  try {
    const raw = safeStorage.getItem(`${PROGRESS_PREFIX}${profileId}`);
    if (!raw) return { completedKeys: {}, answeredMcq: {}, completedDates: [] };
    const parsed = JSON.parse(raw) as Partial<HundredDayProgressState>;
    return {
      completedKeys: parsed.completedKeys && typeof parsed.completedKeys === 'object' ? parsed.completedKeys : {},
      answeredMcq: parsed.answeredMcq && typeof parsed.answeredMcq === 'object' ? parsed.answeredMcq : {},
      completedDates: Array.isArray(parsed.completedDates) ? parsed.completedDates : [],
    };
  } catch {
    return { completedKeys: {}, answeredMcq: {}, completedDates: [] };
  }
}

export function saveHundredDayProgress(profileId: string, state: HundredDayProgressState): void {
  try {
    safeStorage.setItem(`${PROGRESS_PREFIX}${profileId}`, JSON.stringify(state));
  } catch {
    // ignore storage quota restrictions
  }
}

export function recordStudyDateToday(prev: HundredDayProgressState): HundredDayProgressState {
  const today = getTodayIsoDate();
  if (prev.completedDates.includes(today)) return prev;
  return {
    ...prev,
    completedDates: [...prev.completedDates, today].slice(-200),
  };
}

export function calculateStreakDays(completedDates: string[]): number {
  if (!completedDates.length) return 0;
  const dateSet = new Set(completedDates);
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);

  const fmt = (dt: Date) =>
    `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;

  // Allow streak to stay alive if user studied today or yesterday
  if (!dateSet.has(fmt(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
    if (!dateSet.has(fmt(cursor))) return 0;
  }

  let streak = 0;
  while (dateSet.has(fmt(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

/**
 * Evenly partitions an array of items across `buckets` days (100% coverage, zero items dropped).
 */
function partitionIntoBuckets<T>(items: T[], buckets: number): T[][] {
  const result: T[][] = Array.from({ length: buckets }, () => []);
  if (items.length === 0 || buckets <= 0) return result;

  const base = Math.floor(items.length / buckets);
  const rem = items.length % buckets;
  let cursor = 0;
  for (let i = 0; i < buckets; i += 1) {
    const count = base + (i < rem ? 1 : 0);
    result[i] = items.slice(cursor, cursor + count);
    cursor += count;
  }
  return result;
}

export function buildHundredDayPlan(params: {
  modules: SkillModule[];
  lessons: Lesson[];
  videos: VideoResource[];
  exercises: PracticalExercise[];
  mcqQuestions: MCQQuestion[];
  writtenQuestions: WrittenQuestion[];
  practicalTasks: PracticalExamTask[];
}): DayPlanEntry[] {
  const { modules, lessons, videos, exercises, mcqQuestions, writtenQuestions, practicalTasks } = params;

  const moduleOrderMap = new Map<SkillModuleId, number>();
  modules.forEach((m) => moduleOrderMap.set(m.id, m.order));

  const sortedLessons = [...lessons].sort((a, b) => {
    const mA = moduleOrderMap.get(a.moduleId) ?? 99;
    const mB = moduleOrderMap.get(b.moduleId) ?? 99;
    if (mA !== mB) return mA - mB;
    return a.order - b.order;
  });

  const sortedExercises = [...exercises].sort((a, b) => {
    const mA = moduleOrderMap.get(a.moduleId) ?? 99;
    const mB = moduleOrderMap.get(b.moduleId) ?? 99;
    if (mA !== mB) return mA - mB;
    return a.id.localeCompare(b.id);
  });

  const sortedPracticalTasks = [...practicalTasks].sort((a, b) => {
    const mA = moduleOrderMap.get(a.moduleId) ?? 99;
    const mB = moduleOrderMap.get(b.moduleId) ?? 99;
    if (mA !== mB) return mA - mB;
    return a.id.localeCompare(b.id);
  });

  // Merge all theory questions (MCQ + Written) sorted by skill module so all 700 are distributed cleanly
  const allQuestions: DayPlanQuestionItem[] = [
    ...mcqQuestions.map<DayPlanQuestionItem>((q) => ({
      kind: 'mcq',
      id: q.id,
      moduleId: q.moduleId,
      topic: q.topic,
      mcq: q,
    })),
    ...writtenQuestions.map<DayPlanQuestionItem>((w) => ({
      kind: 'written',
      id: w.id,
      moduleId: w.moduleId,
      topic: w.topic,
      written: w,
    })),
  ].sort((a, b) => {
    const mA = moduleOrderMap.get(a.moduleId) ?? 99;
    const mB = moduleOrderMap.get(b.moduleId) ?? 99;
    if (mA !== mB) return mA - mB;
    if (a.kind !== b.kind) return a.kind === 'mcq' ? -1 : 1;
    return a.id.localeCompare(b.id);
  });

  const MASTERY_DAYS = 90;
  const exerciseBuckets = partitionIntoBuckets(sortedExercises, MASTERY_DAYS);
  const practicalBuckets = partitionIntoBuckets(sortedPracticalTasks, MASTERY_DAYS);
  const questionBuckets = partitionIntoBuckets(allQuestions, MASTERY_DAYS);

  // Map 42 lessons sequentially across 90 days:
  // First occurrence of every lesson guarantees 100% of all 42 lessons are studied sequentially;
  // Remaining slots provide guided spaced review of core lessons in module order.
  const days: DayPlanEntry[] = [];

  for (let i = 0; i < MASTERY_DAYS; i += 1) {
    const dayNum = i + 1;
    const lessonCount = sortedLessons.length;
    const assignedLesson =
      lessonCount > 0 ? sortedLessons[Math.floor((i * lessonCount) / MASTERY_DAYS)] : undefined;
    const isFirstForLesson =
      lessonCount > 0 &&
      (i === 0 ||
        sortedLessons[Math.floor(((i - 1) * lessonCount) / MASTERY_DAYS)]?.id !== assignedLesson?.id);

    const modId = assignedLesson?.moduleId || exerciseBuckets[i][0]?.moduleId || modules[0]?.id;
    const modTitle = modules.find((m) => m.id === modId)?.title || 'مهارت‌های ICDL';

    let dayVideos: VideoResource[] = [];
    if (assignedLesson) {
      dayVideos = getVideosForLesson(assignedLesson, videos);
    }
    if (dayVideos.length === 0 && modId) {
      dayVideos = videos.filter((v) => v.moduleId === modId).slice(0, 1);
    }

    days.push({
      day: dayNum,
      phase: 'mastery',
      title: assignedLesson
        ? isFirstForLesson
          ? `${assignedLesson.title}`
          : `مرور و تثبیت: ${assignedLesson.title}`
        : `تمرین و تسلط: ${modTitle}`,
      subtitle: modTitle,
      moduleId: modId,
      primaryLesson: assignedLesson,
      videos: dayVideos.slice(0, 2),
      exercises: exerciseBuckets[i],
      questions: questionBuckets[i],
      practicalTasks: practicalBuckets[i],
      isKeyReviewLesson: !isFirstForLesson,
    });
  }

  // Days 91–100: Golden Final Review & Official Mock Exam Simulation
  const reviewTitles: { title: string; subtitle: string; moduleId?: SkillModuleId }[] = [
    { title: 'جمع‌بندی طلایی مهارت ۱ (مفاهیم و ویندوز)', subtitle: 'مرور نکات کلیدی، کلیدهای میانبر و مدیریت فایل‌ها', moduleId: 'computer-essentials' },
    { title: 'جمع‌بندی طلایی مهارت ۲ (اینترنت و ایمیل)', subtitle: 'مرور مرورگر وب، امنیت آنلاین و مکاتبات ایمیل', moduleId: 'online-essentials' },
    { title: 'جمع‌بندی طلایی مهارت ۳ (Word)', subtitle: 'مرور صفحه‌آرایی، جداول، استایل‌ها و پستی‌نویسی', moduleId: 'word-processing' },
    { title: 'جمع‌بندی طلایی مهارت ۴ (Excel)', subtitle: 'مرور فرمول‌ها، توابع شرطی، نمودارها و فیلتر داده‌ها', moduleId: 'spreadsheets' },
    { title: 'جمع‌بندی طلایی مهارت ۵ (PowerPoint)', subtitle: 'مرور طراحی اسلاید، انیمیشن، ترنزیشن و اجرا', moduleId: 'presentation' },
    { title: 'جمع‌بندی طلایی مهارت ۶ (Access)', subtitle: 'مرور طراحی جدول، کلید اصلی، کوئری و گزارش‌گیری', moduleId: 'database' },
    { title: 'جمع‌بندی طلایی مهارت ۷ (همکاری آنلاین و ابر)', subtitle: 'مرور فضای ابری، اشتراک‌گذاری و جلسات مجازی', moduleId: 'digital-collaboration' },
    { title: 'شبیه‌سازی کامل آزمون جامع نهایی — نوبت ۱', subtitle: 'مرور سؤال‌های نشان‌شده و غلط‌های قبلی + آزمون جامع' },
    { title: 'شبیه‌سازی کامل آزمون جامع نهایی — نوبت ۲', subtitle: 'آزمون ترکیبی زمان‌دار استاندارد فنی‌وحرفه‌ای' },
    { title: 'روز صدم: آزمون پایانی رسمی و دریافت کارنامه', subtitle: 'مرور نهایی تمام ۷ مهارت و آمادگی ۱۰۰٪ آزمون' },
  ];

  for (let j = 0; j < 10; j += 1) {
    const info = reviewTitles[j];
    const modLesson = info.moduleId ? sortedLessons.find((l) => l.moduleId === info.moduleId) : undefined;
    days.push({
      day: 91 + j,
      phase: 'final-review',
      title: info.title,
      subtitle: info.subtitle,
      moduleId: info.moduleId,
      primaryLesson: modLesson,
      videos: info.moduleId ? videos.filter((v) => v.moduleId === info.moduleId).slice(0, 1) : [],
      exercises: [],
      questions: [],
      practicalTasks: [],
    });
  }

  return days;
}

export function isDaySectionDone(params: {
  day: DayPlanEntry;
  sectionKey: 'lesson' | 'video' | 'exercise' | 'quiz' | 'practical' | 'review' | 'final-exam';
  progress: HundredDayProgressState;
  learningRecord: UserLearningRecord | null;
}): boolean {
  const { day, sectionKey, progress, learningRecord } = params;
  const manualKey = `d${day.day}_${sectionKey}`;
  if (progress.completedKeys[manualKey]) return true;
  if (!learningRecord) return false;

  if (sectionKey === 'lesson' && day.primaryLesson) {
    return learningRecord.completedLessonIds.includes(day.primaryLesson.id);
  }
  if (sectionKey === 'video' && day.videos.length > 0) {
    return day.videos.every((v) => learningRecord.watchedVideoIds.includes(v.id));
  }
  if (sectionKey === 'exercise' && day.exercises.length > 0) {
    return day.exercises.every((ex) => learningRecord.completedExerciseIds.includes(ex.id));
  }
  if (sectionKey === 'practical' && day.practicalTasks.length > 0) {
    const doneIds = new Set(learningRecord.practicalSubmissions.map((p) => p.taskId));
    return day.practicalTasks.every((t) => doneIds.has(t.id));
  }
  if (sectionKey === 'quiz' && day.questions.length > 0) {
    const mcqs = day.questions.filter((q) => q.kind === 'mcq');
    if (mcqs.length > 0) {
      return mcqs.every((q) => progress.answeredMcq[q.id] !== undefined);
    }
  }
  if (sectionKey === 'final-exam' && day.phase === 'final-review') {
    return learningRecord.finalExamAttempts.length > 0 && Boolean(progress.completedKeys[manualKey]);
  }
  return false;
}

export function getDaySectionKeys(day: DayPlanEntry): ('lesson' | 'video' | 'exercise' | 'quiz' | 'practical' | 'review' | 'final-exam')[] {
  if (day.phase === 'final-review') {
    return ['review', 'final-exam'];
  }
  const keys: ('lesson' | 'video' | 'exercise' | 'quiz' | 'practical')[] = [];
  if (day.primaryLesson) keys.push('lesson');
  if (day.videos.length > 0) keys.push('video');
  if (day.exercises.length > 0) keys.push('exercise');
  if (day.questions.length > 0) keys.push('quiz');
  if (day.practicalTasks.length > 0) keys.push('practical');
  return keys;
}

export function computeDayCompletion(
  day: DayPlanEntry,
  progress: HundredDayProgressState,
  learningRecord: UserLearningRecord | null,
): { done: number; total: number; isComplete: boolean } {
  const keys = getDaySectionKeys(day);
  const done = keys.filter((sectionKey) =>
    isDaySectionDone({ day, sectionKey, progress, learningRecord }),
  ).length;
  return {
    done,
    total: keys.length,
    isComplete: keys.length > 0 && done >= keys.length,
  };
}
