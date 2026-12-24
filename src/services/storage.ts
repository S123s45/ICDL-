import { DEFAULT_MCQ_QUESTIONS, DEFAULT_PRACTICAL_TASKS, DEFAULT_WRITTEN_QUESTIONS } from '../data/examsData';
import { LESSONS_PART_1 } from '../data/lessonsPart1';
import { LESSONS_PART_2 } from '../data/lessonsPart2';
import { DEFAULT_CURRICULUM_CONFIG, DEFAULT_MODULES } from '../data/modules';
import { DEFAULT_EXERCISES, DEFAULT_VIDEOS } from '../data/videosAndExercises';
import {
  CurriculumConfig,
  Lesson,
  LibraryMediaItem,
  MAX_VIDEOS_PER_LESSON,
  MCQQuestion,
  PracticalExamTask,
  PracticalExercise,
  SkillModule,
  SkillModuleId,
  StudentFeedbackItem,
  UserLearningRecord,
  UserProfile,
  UserSettings,
  VideoResource,
  WrittenQuestion,
} from '../types/icdl';
import { compareSemver, getEffectiveAppVersion, normalizeReleaseNotes } from '../utils/version';
import { restoreVaultFilesFromSeed, SerializedVaultFile } from './fileVault';

const KEYS = {
  PROFILES: 'icdl_family_v1_profiles',
  ACTIVE_PROFILE: 'icdl_family_v1_active_profile',
  CONTENT: 'icdl_family_v1_content',
  FEEDBACK: 'icdl_family_v1_feedback',
  USER_PREFIX: 'icdl_family_v1_user_',
  APPLIED_SEED_VERSION: 'icdl_family_v1_applied_seed_version',
  APPLIED_VAULT_VERSION: 'icdl_family_v1_applied_vault_version',
  PUBLISHED_VERSION: 'icdl_family_v1_published_version',
  INSTALLED_RELEASE_NOTES: 'icdl_family_v1_installed_release_notes',
  DEVICE_OWNER: 'is_device_owner',
} as const;

export const OWNER_CUSTOM_PASS_KEY = 'icdl_owner_custom_pass';
export const CLOUD_SYNCED_TIMESTAMP_KEY = 'icdl_cloud_synced_timestamp';
export const CUSTOM_QUESTIONS_KEY = 'icdl_custom_questions_v1';

const CANONICAL_MODULE_IDS: readonly SkillModuleId[] = [
  'computer-essentials',
  'online-essentials',
  'word-processing',
  'spreadsheets',
  'presentation',
  'database',
  'digital-collaboration',
];

const BUILTIN_MCQ_ID_SET = new Set(DEFAULT_MCQ_QUESTIONS.map((q) => q.id));
const BUILTIN_WRITTEN_ID_SET = new Set(DEFAULT_WRITTEN_QUESTIONS.map((q) => q.id));

interface CustomQuestionsBackupPayload {
  mcq: MCQQuestion[];
  written: WrittenQuestion[];
  deletedMcqIds: string[];
  deletedWrittenIds: string[];
}

export function normalizeSkillModuleId(
  raw: string | undefined | null,
  modules?: SkillModule[]
): SkillModuleId {
  const input = String(raw || '').trim();
  if (!input) return 'computer-essentials';

  if (CANONICAL_MODULE_IDS.includes(input as SkillModuleId)) {
    return input as SkillModuleId;
  }

  const lower = input.toLowerCase().replace(/\s+/g, ' ').replace(/\u200c/g, ' ');

  if (modules && modules.length > 0) {
    const matched = modules.find((m) => {
      const mId = m.id.toLowerCase();
      const mCode = m.code.toLowerCase();
      const mTitle = m.title.toLowerCase().replace(/\u200c/g, ' ');
      const mSoft = m.softwareName.toLowerCase().replace(/\u200c/g, ' ');
      const mEng = (m.englishTitle || '').toLowerCase();
      return (
        lower === mId ||
        lower === mCode ||
        lower === mTitle ||
        lower === mSoft ||
        lower === mEng ||
        mTitle.includes(lower) ||
        mSoft.includes(lower)
      );
    });
    if (matched) return matched.id;
  }

  if (
    lower === 'm1' ||
    lower.includes('computer') ||
    lower.includes('windows') ||
    lower.includes('ویندوز') ||
    lower.includes('سیستم عامل') ||
    lower.includes('سیستم‌عامل') ||
    lower.includes('رایانه') ||
    lower.includes('مفاهیم پایه فناوری')
  ) {
    return 'computer-essentials';
  }
  if (
    lower === 'm2' ||
    lower.includes('online') ||
    lower.includes('internet') ||
    lower.includes('اینترنت') ||
    lower.includes('مرورگر') ||
    lower.includes('ایمیل') ||
    lower.includes('پست الکترونیک') ||
    lower.includes('وب')
  ) {
    return 'online-essentials';
  }
  if (
    lower === 'm3' ||
    lower.includes('word') ||
    lower.includes('واژه پرداز') ||
    lower.includes('واژه‌پرداز') ||
    lower.includes('ورد')
  ) {
    return 'word-processing';
  }
  if (
    lower === 'm4' ||
    lower.includes('excel') ||
    lower.includes('spreadsheet') ||
    lower.includes('صفحه گسترده') ||
    lower.includes('صفحه‌گسترده') ||
    lower.includes('اکسل')
  ) {
    return 'spreadsheets';
  }
  if (
    lower === 'm5' ||
    lower.includes('powerpoint') ||
    lower.includes('presentation') ||
    lower.includes('ارائه مطالب') ||
    lower.includes('پاورپوینت')
  ) {
    return 'presentation';
  }
  if (
    lower === 'm6' ||
    lower.includes('access') ||
    lower.includes('database') ||
    lower.includes('پایگاه داده') ||
    lower.includes('اکسس')
  ) {
    return 'database';
  }
  if (
    lower === 'm7' ||
    lower.includes('digital') ||
    lower.includes('collaboration') ||
    lower.includes('cloud') ||
    lower.includes('فضای ابری') ||
    lower.includes('همکاری آنلاین') ||
    lower.includes('ابری')
  ) {
    return 'digital-collaboration';
  }

  return 'computer-essentials';
}

export function isCustomMcqQuestionId(id: string): boolean {
  return id.startsWith('mcq_custom_') || !BUILTIN_MCQ_ID_SET.has(id);
}

export function isCustomWrittenQuestionId(id: string): boolean {
  return id.startsWith('wr_custom_') || !BUILTIN_WRITTEN_ID_SET.has(id);
}

export function normalizeMcqQuestions(items: MCQQuestion[], modules?: SkillModule[]): MCQQuestion[] {
  return items
    .filter((q): q is MCQQuestion => Boolean(q && typeof q.id === 'string' && q.question))
    .map((q) => ({
      ...q,
      moduleId: normalizeSkillModuleId(q.moduleId, modules),
    }));
}

export function normalizeWrittenQuestions(
  items: WrittenQuestion[],
  modules?: SkillModule[]
): WrittenQuestion[] {
  return items
    .filter((q): q is WrittenQuestion => Boolean(q && typeof q.id === 'string' && q.prompt))
    .map((q) => ({
      ...q,
      moduleId: normalizeSkillModuleId(q.moduleId, modules),
      semanticConceptGroups: Array.isArray(q.semanticConceptGroups) ? q.semanticConceptGroups : [],
      gradingRubric: Array.isArray(q.gradingRubric) ? q.gradingRubric : [],
    }));
}

export function loadCustomQuestionsBackup(): CustomQuestionsBackupPayload {
  const empty: CustomQuestionsBackupPayload = {
    mcq: [],
    written: [],
    deletedMcqIds: [],
    deletedWrittenIds: [],
  };
  if (typeof localStorage === 'undefined') return empty;
  try {
    const raw = localStorage.getItem(CUSTOM_QUESTIONS_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as Partial<CustomQuestionsBackupPayload>;
    return {
      mcq: Array.isArray(parsed.mcq) ? normalizeMcqQuestions(parsed.mcq) : [],
      written: Array.isArray(parsed.written) ? normalizeWrittenQuestions(parsed.written) : [],
      deletedMcqIds: Array.isArray(parsed.deletedMcqIds)
        ? parsed.deletedMcqIds.filter((id): id is string => typeof id === 'string')
        : [],
      deletedWrittenIds: Array.isArray(parsed.deletedWrittenIds)
        ? parsed.deletedWrittenIds.filter((id): id is string => typeof id === 'string')
        : [],
    };
  } catch {
    return empty;
  }
}

export function saveCustomQuestionsBackupFromStore(
  mcqQuestions: MCQQuestion[],
  writtenQuestions: WrittenQuestion[],
  options?: { deletedMcqIds?: string[]; deletedWrittenIds?: string[] }
): void {
  if (typeof localStorage === 'undefined') return;
  try {
    const prev = loadCustomQuestionsBackup();
    const defaultMcqSerialized = new Map(DEFAULT_MCQ_QUESTIONS.map((q) => [q.id, JSON.stringify(q)]));
    const defaultWrSerialized = new Map(
      DEFAULT_WRITTEN_QUESTIONS.map((q) => [q.id, JSON.stringify(q)])
    );

    const changedOrCustomMcq = normalizeMcqQuestions(mcqQuestions).filter((q) => {
      const defStr = defaultMcqSerialized.get(q.id);
      return !defStr || JSON.stringify(q) !== defStr;
    });
    const changedOrCustomWr = normalizeWrittenQuestions(writtenQuestions).filter((q) => {
      const defStr = defaultWrSerialized.get(q.id);
      return !defStr || JSON.stringify(q) !== defStr;
    });

    const currentMcqIds = new Set(mcqQuestions.map((q) => q.id));
    const currentWrIds = new Set(writtenQuestions.map((q) => q.id));

    const deletedMcqSet = new Set(
      (options?.deletedMcqIds ?? prev.deletedMcqIds).filter((id) => !currentMcqIds.has(id))
    );
    for (const def of DEFAULT_MCQ_QUESTIONS) {
      if (!currentMcqIds.has(def.id)) deletedMcqSet.add(def.id);
    }

    const deletedWrSet = new Set(
      (options?.deletedWrittenIds ?? prev.deletedWrittenIds).filter((id) => !currentWrIds.has(id))
    );
    for (const def of DEFAULT_WRITTEN_QUESTIONS) {
      if (!currentWrIds.has(def.id)) deletedWrSet.add(def.id);
    }

    const nextPayload: CustomQuestionsBackupPayload = {
      mcq: changedOrCustomMcq,
      written: changedOrCustomWr,
      deletedMcqIds: Array.from(deletedMcqSet),
      deletedWrittenIds: Array.from(deletedWrSet),
    };
    localStorage.setItem(CUSTOM_QUESTIONS_KEY, JSON.stringify(nextPayload));
  } catch {
    // ignore storage quota errors
  }
}

export function upsertCustomQuestionBackup(
  kind: 'mcq' | 'written',
  item: MCQQuestion | WrittenQuestion
): void {
  if (typeof localStorage === 'undefined') return;
  try {
    const prev = loadCustomQuestionsBackup();
    if (kind === 'mcq') {
      const normalized = normalizeMcqQuestions([item as MCQQuestion])[0];
      if (!normalized) return;
      const nextMcq = [normalized, ...prev.mcq.filter((q) => q.id !== normalized.id)];
      const nextDeleted = prev.deletedMcqIds.filter((id) => id !== normalized.id);
      localStorage.setItem(
        CUSTOM_QUESTIONS_KEY,
        JSON.stringify({ ...prev, mcq: nextMcq, deletedMcqIds: nextDeleted })
      );
    } else {
      const normalized = normalizeWrittenQuestions([item as WrittenQuestion])[0];
      if (!normalized) return;
      const nextWr = [normalized, ...prev.written.filter((q) => q.id !== normalized.id)];
      const nextDeleted = prev.deletedWrittenIds.filter((id) => id !== normalized.id);
      localStorage.setItem(
        CUSTOM_QUESTIONS_KEY,
        JSON.stringify({ ...prev, written: nextWr, deletedWrittenIds: nextDeleted })
      );
    }
  } catch {
    // ignore storage quota errors
  }
}

export function removeCustomQuestionBackup(kind: 'mcq' | 'written', id: string): void {
  if (typeof localStorage === 'undefined') return;
  try {
    const prev = loadCustomQuestionsBackup();
    if (kind === 'mcq') {
      localStorage.setItem(
        CUSTOM_QUESTIONS_KEY,
        JSON.stringify({
          ...prev,
          mcq: prev.mcq.filter((q) => q.id !== id),
          deletedMcqIds: Array.from(new Set([...prev.deletedMcqIds, id])),
        })
      );
    } else {
      localStorage.setItem(
        CUSTOM_QUESTIONS_KEY,
        JSON.stringify({
          ...prev,
          written: prev.written.filter((q) => q.id !== id),
          deletedWrittenIds: Array.from(new Set([...prev.deletedWrittenIds, id])),
        })
      );
    }
  } catch {
    // ignore storage quota errors
  }
}

function mergeQuestionsWithBackup<T extends { id: string; moduleId: SkillModuleId }>(
  saved: T[] | undefined,
  builtIn: T[],
  backupCustom: T[],
  deletedIds: string[],
  normalizeFn: (items: T[]) => T[]
): T[] {
  const builtInIdSet = new Set(builtIn.map((b) => b.id));
  const deletedSet = new Set(deletedIds);

  const normalizedSaved = Array.isArray(saved) ? normalizeFn(saved) : [];
  const normalizedBackup = normalizeFn(backupCustom);

  const byId = new Map<string, T>();
  // Base: built-in defaults (except explicitly deleted)
  for (const b of builtIn) {
    if (!deletedSet.has(b.id)) byId.set(b.id, b);
  }
  // Overlay: saved store items (except explicitly deleted)
  for (const s of normalizedSaved) {
    if (!deletedSet.has(s.id)) byId.set(s.id, s);
  }
  // Overlay: dedicated lightweight backup (always authoritative for custom/edited items)
  for (const c of normalizedBackup) {
    if (!deletedSet.has(c.id)) byId.set(c.id, c);
  }

  // Order: custom/new items FIRST (preserving newest-first order), then built-in items
  const customOrdered: T[] = [];
  const seen = new Set<string>();
  for (const list of [normalizedBackup, normalizedSaved]) {
    for (const item of list) {
      if (!builtInIdSet.has(item.id) && !deletedSet.has(item.id) && !seen.has(item.id)) {
        const latest = byId.get(item.id);
        if (latest) {
          customOrdered.push(latest);
          seen.add(item.id);
        }
      }
    }
  }
  const builtInOrdered: T[] = [];
  for (const b of builtIn) {
    if (!deletedSet.has(b.id) && !seen.has(b.id)) {
      const latest = byId.get(b.id);
      if (latest) {
        builtInOrdered.push(latest);
        seen.add(b.id);
      }
    }
  }
  return [...customOrdered, ...builtInOrdered];
}

export function getMergedMcqBank(stateMcqs?: MCQQuestion[], modules?: SkillModule[]): MCQQuestion[] {
  const backup = loadCustomQuestionsBackup();
  let storedMcqs: MCQQuestion[] = [];
  if (typeof localStorage !== 'undefined') {
    try {
      const raw = localStorage.getItem(KEYS.CONTENT);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<CustomContentStore>;
        if (Array.isArray(parsed.mcqQuestions)) {
          storedMcqs = parsed.mcqQuestions;
        }
      }
    } catch {
      // ignore parse errors
    }
  }
  const primaryList = Array.isArray(stateMcqs) ? stateMcqs : [];
  const merged = mergeQuestionsWithBackup(
    primaryList.length > 0 ? [...primaryList, ...storedMcqs] : storedMcqs,
    DEFAULT_MCQ_QUESTIONS,
    backup.mcq,
    backup.deletedMcqIds,
    (items) => normalizeMcqQuestions(items, modules)
  );
  return merged;
}

export function getMergedWrittenBank(
  stateWrittens?: WrittenQuestion[],
  modules?: SkillModule[]
): WrittenQuestion[] {
  const backup = loadCustomQuestionsBackup();
  let storedWrittens: WrittenQuestion[] = [];
  if (typeof localStorage !== 'undefined') {
    try {
      const raw = localStorage.getItem(KEYS.CONTENT);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<CustomContentStore>;
        if (Array.isArray(parsed.writtenQuestions)) {
          storedWrittens = parsed.writtenQuestions;
        }
      }
    } catch {
      // ignore parse errors
    }
  }
  const primaryList = Array.isArray(stateWrittens) ? stateWrittens : [];
  const merged = mergeQuestionsWithBackup(
    primaryList.length > 0 ? [...primaryList, ...storedWrittens] : storedWrittens,
    DEFAULT_WRITTEN_QUESTIONS,
    backup.written,
    backup.deletedWrittenIds,
    (items) => normalizeWrittenQuestions(items, modules)
  );
  return merged;
}

export function getCloudSyncedTimestamp(): number {
  if (typeof localStorage === 'undefined') return 0;
  try {
    const raw = localStorage.getItem(CLOUD_SYNCED_TIMESTAMP_KEY);
    const num = raw ? Number(raw) : 0;
    return Number.isFinite(num) && num > 0 ? num : 0;
  } catch {
    return 0;
  }
}

export function saveCloudSyncedTimestamp(timestamp: number): void {
  if (typeof localStorage === 'undefined') return;
  if (!Number.isFinite(timestamp) || timestamp <= 0) return;
  try {
    localStorage.setItem(CLOUD_SYNCED_TIMESTAMP_KEY, String(Math.floor(timestamp)));
  } catch {
    // ignore storage errors
  }
}

export function hasCustomOwnerPasscode(): boolean {
  if (typeof localStorage === 'undefined') return false;
  try {
    return Boolean((localStorage.getItem(OWNER_CUSTOM_PASS_KEY) || '').trim());
  } catch {
    return false;
  }
}

export function saveOwnerCustomPasscode(newPass: string): void {
  const clean = newPass.trim();
  if (!clean || typeof localStorage === 'undefined') return;
  localStorage.setItem(OWNER_CUSTOM_PASS_KEY, clean);
}

export function loadIsDeviceOwner(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return localStorage.getItem(KEYS.DEVICE_OWNER) === 'true';
  } catch {
    return false;
  }
}

export function saveIsDeviceOwner(isOwner: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(KEYS.DEVICE_OWNER, isOwner ? 'true' : 'false');
  } catch {
    // ignore storage errors
  }
}

export interface CustomContentStore {
  seedVersion?: string;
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

export interface EmbeddedAppSeed {
  version: string;
  builtAt: string;
  releaseNotes?: string;
  is_device_owner?: false;
  content: CustomContentStore;
  vaultFiles: SerializedVaultFile[];
}

export function getEmbeddedSeed(): EmbeddedAppSeed | null {
  if (typeof window === 'undefined') return null;
  const seed = (window as unknown as { __ICDL_EMBEDDED_SEED__?: EmbeddedAppSeed }).__ICDL_EMBEDDED_SEED__;
  if (!seed || !seed.version || !seed.content) return null;
  return seed;
}

export function saveInstalledReleaseNotes(notes?: string | string[] | null): void {
  if (typeof window === 'undefined') return;
  try {
    const normalized = normalizeReleaseNotes(notes);
    if (normalized.length > 0) {
      localStorage.setItem(KEYS.INSTALLED_RELEASE_NOTES, JSON.stringify(normalized));
    }
  } catch {
    // ignore storage quota errors
  }
}

export function getInstalledReleaseNotes(): string[] | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(KEYS.INSTALLED_RELEASE_NOTES);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((x) => String(x));
      }
    }
  } catch {
    // ignore parse errors
  }
  const seed = getEmbeddedSeed();
  if (seed?.releaseNotes) {
    const normalized = normalizeReleaseNotes(seed.releaseNotes);
    if (normalized.length > 0) return normalized;
  }
  return null;
}

export function hydrateEmbeddedSeedSync(): void {
  const seed = getEmbeddedSeed();
  if (!seed) return;
  try {
    if (seed.is_device_owner === false && localStorage.getItem(KEYS.DEVICE_OWNER) !== 'true') {
      localStorage.setItem(KEYS.DEVICE_OWNER, 'false');
    }
    const existingRaw = localStorage.getItem(KEYS.CONTENT);
    const appliedVer = localStorage.getItem(KEYS.APPLIED_SEED_VERSION);
    const hasCloudSync = Boolean(localStorage.getItem(CLOUD_SYNCED_TIMESTAMP_KEY));
    const shouldApply =
      !existingRaw || (!hasCloudSync && (!appliedVer || compareSemver(seed.version, appliedVer) > 0));
    if (shouldApply) {
      let existingAdminHash: string | undefined;
      if (existingRaw) {
        try {
          const prevParsed = JSON.parse(existingRaw) as Partial<CustomContentStore>;
          existingAdminHash = prevParsed?.config?.adminPasscodeHash;
        } catch {
          // ignore parse error
        }
      }
      const nextContent: CustomContentStore = {
        ...seed.content,
        config: {
          ...seed.content.config,
          ...(existingAdminHash ? { adminPasscodeHash: existingAdminHash } : {}),
        },
        seedVersion: seed.version,
      };
      localStorage.setItem(KEYS.CONTENT, JSON.stringify(nextContent));
      localStorage.setItem(KEYS.APPLIED_SEED_VERSION, seed.version);
      localStorage.setItem(KEYS.PUBLISHED_VERSION, seed.version);
      saveInstalledReleaseNotes(seed.releaseNotes);
    }
  } catch {
    // ignore storage quota errors
  }
}

export async function hydrateEmbeddedSeedVaultFiles(): Promise<number> {
  const seed = getEmbeddedSeed();
  if (!seed || !Array.isArray(seed.vaultFiles) || seed.vaultFiles.length === 0) return 0;
  try {
    const appliedVaultVer = localStorage.getItem(KEYS.APPLIED_VAULT_VERSION);
    if (appliedVaultVer && compareSemver(seed.version, appliedVaultVer) <= 0) {
      return 0;
    }
    const restored = await restoreVaultFilesFromSeed(seed.vaultFiles);
    if (restored > 0) {
      localStorage.setItem(KEYS.APPLIED_VAULT_VERSION, seed.version);
    }
    return restored;
  } catch {
    return 0;
  }
}

export function recordPublishedVersionMetadata(
  nextVersion: string,
  updatedContent: CustomContentStore,
  releaseNotes?: string | string[] | null,
  serverTimestamp?: number
): void {
  try {
    localStorage.setItem(KEYS.PUBLISHED_VERSION, nextVersion);
    localStorage.setItem(KEYS.APPLIED_SEED_VERSION, nextVersion);
    localStorage.setItem(KEYS.APPLIED_VAULT_VERSION, nextVersion);
    saveContentStore({
      ...updatedContent,
      seedVersion: nextVersion,
    });
    saveInstalledReleaseNotes(releaseNotes);
    if (typeof serverTimestamp === 'number' && serverTimestamp > 0) {
      saveCloudSyncedTimestamp(serverTimestamp);
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('icdl-version-updated', { detail: { version: nextVersion } }));
      window.dispatchEvent(new CustomEvent('icdl-content-updated', { detail: { version: nextVersion } }));
    }
  } catch {
    // ignore storage quota errors
  }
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

function isLegacySearchOrMicrosoftUrl(rawUrl?: string): boolean {
  const url = (rawUrl || '').trim().toLowerCase();
  if (!url) return true;
  return (
    url.includes('aparat.com/search') ||
    url.includes('youtube.com/results') ||
    url.includes('microsoft.com')
  );
}

function resolveVideoListForLesson(
  lesson: Pick<Lesson, 'id' | 'videoId' | 'videos'>,
  allVideos: VideoResource[]
): VideoResource[] {
  const byId = new Map<string, VideoResource>();
  for (const v of allVideos) {
    if (v.lessonId === lesson.id || (lesson.videoId && v.id === lesson.videoId)) {
      byId.set(v.id, v);
    }
  }
  const items = Array.from(byId.values());
  items.sort((a, b) => {
    const ao = typeof a.orderIndex === 'number' ? a.orderIndex : Number.MAX_SAFE_INTEGER;
    const bo = typeof b.orderIndex === 'number' ? b.orderIndex : Number.MAX_SAFE_INTEGER;
    if (ao !== bo) return ao - bo;
    return 0;
  });
  return items.slice(0, MAX_VIDEOS_PER_LESSON);
}

export function getVideosForLesson(
  lesson: Pick<Lesson, 'id' | 'videoId' | 'videos'> | undefined | null,
  allVideos: VideoResource[]
): VideoResource[] {
  if (!lesson) return [];
  const resolved = resolveVideoListForLesson(lesson, allVideos);
  if (resolved.length > 0) return resolved;
  return Array.isArray(lesson.videos) ? lesson.videos.slice(0, MAX_VIDEOS_PER_LESSON) : [];
}

export function syncLessonsWithVideos(
  lessons: Lesson[],
  videos: VideoResource[],
  options?: { absorbEmbeddedLessonVideos?: boolean }
): { lessons: Lesson[]; videos: VideoResource[] } {
  const videoMap = new Map<string, VideoResource>();
  videos.forEach((v, idx) => {
    videoMap.set(v.id, {
      ...v,
      orderIndex: typeof v.orderIndex === 'number' ? v.orderIndex : idx,
    });
  });

  if (options?.absorbEmbeddedLessonVideos) {
    for (const lesson of lessons) {
      if (Array.isArray(lesson.videos)) {
        lesson.videos.forEach((lv, idx) => {
          if (lv && lv.id && !videoMap.has(lv.id)) {
            videoMap.set(lv.id, {
              ...lv,
              moduleId: lv.moduleId || lesson.moduleId,
              lessonId: lv.lessonId || lesson.id,
              orderIndex: typeof lv.orderIndex === 'number' ? lv.orderIndex : idx,
            });
          }
        });
      }
    }
  }

  const normalizedVideos = Array.from(videoMap.values());
  const normalizedLessons = lessons.map((lesson) => {
    const linked = resolveVideoListForLesson(lesson, normalizedVideos);
    const nextVideoId =
      lesson.videoId && linked.some((v) => v.id === lesson.videoId)
        ? lesson.videoId
        : linked[0]?.id;
    return {
      ...lesson,
      videoId: nextVideoId,
      videos: linked,
    };
  });

  return { lessons: normalizedLessons, videos: normalizedVideos };
}

export function getDefaultContentStore(options?: { lazyBanks?: boolean }): CustomContentStore {
  const lazyBanks = Boolean(options?.lazyBanks);
  const synced = syncLessonsWithVideos([...LESSONS_PART_1, ...LESSONS_PART_2], DEFAULT_VIDEOS);
  return {
    config: DEFAULT_CURRICULUM_CONFIG,
    modules: DEFAULT_MODULES,
    lessons: synced.lessons,
    videos: synced.videos,
    exercises: lazyBanks ? [] : DEFAULT_EXERCISES,
    mcqQuestions: lazyBanks ? [] : DEFAULT_MCQ_QUESTIONS,
    writtenQuestions: lazyBanks ? [] : DEFAULT_WRITTEN_QUESTIONS,
    practicalTasks: lazyBanks ? [] : DEFAULT_PRACTICAL_TASKS,
    libraryMedia: [],
  };
}

export async function hashPin(pin: string): Promise<string> {
  const clean = pin.trim();
  if (!clean) return '';
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    try {
      const encoded = new TextEncoder().encode(`icdl_local_salt_${clean}`);
      const digest = await crypto.subtle.digest('SHA-256', encoded);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    } catch {
      // Fallback safely on file:// or restricted Android WebView origins
    }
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
    bookmarkedLessonIds: [],
    lessonNotes: {},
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
    lastVisitedLessonId: 'm1-l3',
    completedExerciseSteps: {
      'ex-m1-folders': [0, 1, 2, 3],
    },
    completedExerciseIds: ['ex-m1-folders'],
    watchedVideoIds: ['vid-m1-1', 'vid-m3-1'],
    offlineCachedMediaIds: [],
    bookmarkedLessonIds: [],
    lessonNotes: {},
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

function isLegacyRemovedAdminProfile(p: Partial<UserProfile> | null | undefined): boolean {
  if (!p || typeof p !== 'object') return true;
  if (p.id === 'profile_family_admin') return true;
  if (p.role === 'admin') return true;
  const n = typeof p.name === 'string' ? p.name : '';
  if (n.includes('مدیر خانواده') || n.includes('کاربر پیشرفته') || n.includes('مربی')) {
    return true;
  }
  return false;
}

export function loadProfiles(): UserProfile[] {
  try {
    const raw = localStorage.getItem(KEYS.PROFILES);
    if (raw) {
      const parsed = JSON.parse(raw) as UserProfile[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        const hadLegacyAdmin = parsed.some((p) => isLegacyRemovedAdminProfile(p));
        const cleaned = parsed
          .filter((p) => !isLegacyRemovedAdminProfile(p) && typeof p.id === 'string' && p.id.trim().length > 0)
          .map((p) => {
            const safeName = typeof p.name === 'string' && p.name.trim() ? p.name.trim() : 'مهارت‌جو';
            const normalizedName =
              p.id === 'profile_demo_learner' && (safeName.includes('سارا') || safeName === 'دانشجو')
                ? 'مهارت‌جو'
                : safeName;
            return {
              ...p,
              name: normalizedName,
              avatarId: typeof p.avatarId === 'string' && p.avatarId.trim() ? p.avatarId : 'human-2',
              pinHash: typeof p.pinHash === 'string' && p.pinHash.trim() ? p.pinHash : null,
              createdAt:
                typeof p.createdAt === 'string' && p.createdAt.trim()
                  ? p.createdAt
                  : new Date().toISOString(),
              role: 'learner' as const,
            };
          });

        if (hadLegacyAdmin) {
          try {
            localStorage.removeItem(`${KEYS.USER_PREFIX}profile_family_admin`);
            const activeId = localStorage.getItem(KEYS.ACTIVE_PROFILE);
            if (activeId === 'profile_family_admin' || (activeId && !cleaned.some((p) => p.id === activeId))) {
              localStorage.removeItem(KEYS.ACTIVE_PROFILE);
            }
          } catch {
            // ignore storage cleanup failure
          }
        }

        if (cleaned.length > 0) {
          if (hadLegacyAdmin) {
            saveProfiles(cleaned);
          }
          return cleaned;
        }
      }
    }
  } catch {
    // ignore storage parse failure
  }

  try {
    localStorage.removeItem(`${KEYS.USER_PREFIX}profile_family_admin`);
    const activeId = localStorage.getItem(KEYS.ACTIVE_PROFILE);
    if (activeId === 'profile_family_admin') {
      localStorage.removeItem(KEYS.ACTIVE_PROFILE);
    }
  } catch {
    // ignore
  }

  const now = new Date().toISOString();
  const initialProfiles: UserProfile[] = [
    {
      id: 'profile_demo_learner',
      name: 'مهارت‌جو',
      avatarId: 'human-2',
      role: 'learner',
      pinHash: null,
      createdAt: now,
      isDemoSample: true,
    },
  ];
  saveProfiles(initialProfiles);
  saveLearningRecord(createSampleDemoRecord('profile_demo_learner'));
  return initialProfiles;
}

export function saveProfiles(profiles: UserProfile[]): void {
  try {
    const learnersOnly = profiles
      .filter((p) => !isLegacyRemovedAdminProfile(p))
      .map((p) => ({ ...p, role: 'learner' as const }));
    localStorage.setItem(KEYS.PROFILES, JSON.stringify(learnersOnly));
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
  const safeProfileId = typeof profileId === 'string' && profileId.trim() ? profileId.trim() : 'profile_demo_learner';
  const fallback = createEmptyLearningRecord(safeProfileId);
  try {
    const raw = localStorage.getItem(`${KEYS.USER_PREFIX}${safeProfileId}`);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<UserLearningRecord> | null;
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        const rawSettings =
          parsed.settings && typeof parsed.settings === 'object' && !Array.isArray(parsed.settings)
            ? parsed.settings
            : {};
        return {
          ...fallback,
          ...parsed,
          profileId: safeProfileId,
          completedLessonIds: Array.isArray(parsed.completedLessonIds)
            ? parsed.completedLessonIds.filter((id): id is string => typeof id === 'string')
            : [],
          lessonQuizScores:
            parsed.lessonQuizScores && typeof parsed.lessonQuizScores === 'object' && !Array.isArray(parsed.lessonQuizScores)
              ? parsed.lessonQuizScores
              : {},
          lastVisitedLessonId:
            typeof parsed.lastVisitedLessonId === 'string' ? parsed.lastVisitedLessonId : undefined,
          completedExerciseSteps:
            parsed.completedExerciseSteps &&
            typeof parsed.completedExerciseSteps === 'object' &&
            !Array.isArray(parsed.completedExerciseSteps)
              ? parsed.completedExerciseSteps
              : {},
          completedExerciseIds: Array.isArray(parsed.completedExerciseIds)
            ? parsed.completedExerciseIds.filter((id): id is string => typeof id === 'string')
            : [],
          watchedVideoIds: Array.isArray(parsed.watchedVideoIds)
            ? parsed.watchedVideoIds.filter((id): id is string => typeof id === 'string')
            : [],
          offlineCachedMediaIds: Array.isArray(parsed.offlineCachedMediaIds)
            ? parsed.offlineCachedMediaIds.filter((id): id is string => typeof id === 'string')
            : [],
          bookmarkedLessonIds: Array.isArray(parsed.bookmarkedLessonIds)
            ? parsed.bookmarkedLessonIds.filter((id): id is string => typeof id === 'string')
            : [],
          lessonNotes:
            parsed.lessonNotes && typeof parsed.lessonNotes === 'object' && !Array.isArray(parsed.lessonNotes)
              ? parsed.lessonNotes
              : {},
          mcqAttempts: Array.isArray(parsed.mcqAttempts) ? parsed.mcqAttempts : [],
          writtenSubmissions: Array.isArray(parsed.writtenSubmissions) ? parsed.writtenSubmissions : [],
          practicalSubmissions: Array.isArray(parsed.practicalSubmissions) ? parsed.practicalSubmissions : [],
          finalExamAttempts: Array.isArray(parsed.finalExamAttempts) ? parsed.finalExamAttempts : [],
          certificateApproved: Boolean(parsed.certificateApproved),
          settings: {
            ...DEFAULT_USER_SETTINGS,
            ...rawSettings,
          },
        };
      }
    }
  } catch {
    // ignore corrupted learning record and fall back to fresh empty record
  }
  saveLearningRecord(fallback);
  return fallback;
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

export function upgradeLegacyVideoUrls(
  video: VideoResource,
  defaultsById: Map<string, VideoResource>
): VideoResource {
  const fallback =
    defaultsById.get(video.id) ||
    Array.from(defaultsById.values()).find((d) => d.lessonId && d.lessonId === video.lessonId);

  const rawUrl = (video.url || '').trim();
  const isBrokenPrimary =
    isLegacySearchOrMicrosoftUrl(rawUrl) || video.provider === 'Microsoft Learn';

  const nextUrl = isBrokenPrimary ? fallback?.url || '' : rawUrl;
  const parsedPrimary = parseEmbedVideoUrl(nextUrl);

  const rawAparat = (video.aparatUrl || '').trim();
  const nextAparatUrl =
    rawAparat && !isLegacySearchOrMicrosoftUrl(rawAparat)
      ? rawAparat
      : parsedPrimary.provider === 'Aparat' && !isLegacySearchOrMicrosoftUrl(nextUrl)
        ? nextUrl
        : fallback?.aparatUrl;

  const rawYoutube = (video.youtubeUrl || '').trim();
  const nextYoutubeUrl =
    rawYoutube && !isLegacySearchOrMicrosoftUrl(rawYoutube)
      ? rawYoutube
      : parsedPrimary.provider === 'YouTube' && !isLegacySearchOrMicrosoftUrl(nextUrl)
        ? nextUrl
        : fallback?.youtubeUrl;

  const nextProvider = isBrokenPrimary
    ? fallback?.provider || parsedPrimary.provider || 'Aparat'
    : video.provider === 'Microsoft Learn'
      ? parsedPrimary.provider || 'Aparat'
      : video.provider;

  const cleanedChannel =
    video.channelName && !video.channelName.includes('Microsoft')
      ? video.channelName
      : fallback?.channelName || 'آموزش ویدیویی ICDL';

  const isDirectPlayable = Boolean(
    video.fileBlobId ||
      parsedPrimary.embedUrl ||
      parsedPrimary.directStreamUrl ||
      (nextAparatUrl && !isLegacySearchOrMicrosoftUrl(nextAparatUrl)) ||
      (nextYoutubeUrl && !isLegacySearchOrMicrosoftUrl(nextYoutubeUrl))
  );

  return {
    ...video,
    url: nextUrl,
    aparatUrl: nextAparatUrl,
    youtubeUrl: nextYoutubeUrl,
    provider: nextProvider,
    channelName: cleanedChannel,
    isEmbeddableVideo: video.isEmbeddableVideo || isDirectPlayable,
  };
}

function mergePracticalTasksWithDefaults(
  stored: unknown,
  defaults: PracticalExamTask[]
): PracticalExamTask[] {
  if (!Array.isArray(stored) || stored.length === 0) return defaults;
  const storedById = new Map<string, PracticalExamTask>();
  const customTasks: PracticalExamTask[] = [];
  const defaultIds = new Set(defaults.map((d) => d.id));
  for (const item of stored) {
    if (!item || typeof item !== 'object' || typeof (item as PracticalExamTask).id !== 'string') continue;
    const task = item as PracticalExamTask;
    storedById.set(task.id, task);
    if (!defaultIds.has(task.id)) {
      customTasks.push(task);
    }
  }
  const mergedDefaults = defaults.map((def) => {
    const prev = storedById.get(def.id);
    if (!prev) return def;
    return {
      ...def,
      ...prev,
      rubric: Array.isArray(prev.rubric) && prev.rubric.length > 0 ? prev.rubric : def.rubric,
      instructions:
        Array.isArray(prev.instructions) && prev.instructions.length > 0 ? prev.instructions : def.instructions,
      stepByStepProcedure:
        Array.isArray(prev.stepByStepProcedure) && prev.stepByStepProcedure.length > 0
          ? prev.stepByStepProcedure
          : def.stepByStepProcedure,
      acceptedExtensions:
        Array.isArray(prev.acceptedExtensions) && prev.acceptedExtensions.length > 0
          ? prev.acceptedExtensions
          : def.acceptedExtensions,
      simulatorType: prev.simulatorType || def.simulatorType,
    };
  });
  return [...mergedDefaults, ...customTasks];
}

function mergeExercisesWithDefaults(
  stored: unknown,
  defaults: PracticalExercise[]
): PracticalExercise[] {
  if (!Array.isArray(stored) || stored.length === 0) return defaults;
  const storedById = new Map<string, PracticalExercise>();
  const customExercises: PracticalExercise[] = [];
  const defaultIds = new Set(defaults.map((d) => d.id));
  for (const item of stored) {
    if (!item || typeof item !== 'object' || typeof (item as PracticalExercise).id !== 'string') continue;
    const ex = item as PracticalExercise;
    storedById.set(ex.id, ex);
    if (!defaultIds.has(ex.id)) {
      customExercises.push(ex);
    }
  }
  const mergedDefaults = defaults.map((def) => {
    const prev = storedById.get(def.id);
    if (!prev) return def;
    return {
      ...def,
      ...prev,
      requiredSteps:
        Array.isArray(prev.requiredSteps) && prev.requiredSteps.length > 0
          ? prev.requiredSteps
          : def.requiredSteps,
      rubric: Array.isArray(prev.rubric) && prev.rubric.length > 0 ? prev.rubric : def.rubric,
    };
  });
  return [...mergedDefaults, ...customExercises];
}

export function loadContentStore(options?: { lazyBanks?: boolean }): CustomContentStore {
  const lazyBanks = Boolean(options?.lazyBanks);
  hydrateEmbeddedSeedSync();
  const defaults = getDefaultContentStore({ lazyBanks });
  const defaultVideosById = new Map(defaults.videos.map((v) => [v.id, v]));
  const questionBackup = lazyBanks
    ? { mcq: [], written: [], deletedMcqIds: [], deletedWrittenIds: [] }
    : loadCustomQuestionsBackup();
  try {
    const raw = localStorage.getItem(KEYS.CONTENT);
    if (!raw) {
      if (lazyBanks) {
        return defaults;
      }
      return {
        ...defaults,
        mcqQuestions: mergeQuestionsWithBackup(
          [],
          defaults.mcqQuestions,
          questionBackup.mcq,
          questionBackup.deletedMcqIds,
          (items) => normalizeMcqQuestions(items, defaults.modules)
        ),
        writtenQuestions: mergeQuestionsWithBackup(
          [],
          defaults.writtenQuestions,
          questionBackup.written,
          questionBackup.deletedWrittenIds,
          (items) => normalizeWrittenQuestions(items, defaults.modules)
        ),
      };
    }
    const parsed = JSON.parse(raw) as Partial<CustomContentStore>;
    const resolvedModules =
      parsed.modules && parsed.modules.length === 7 ? parsed.modules : defaults.modules;

    // If hydrated from an Admin-published standalone HTML seed or cloud update, preserve exact edited/added/deleted items
    if (parsed.seedVersion) {
      const upgradedVideos = Array.isArray(parsed.videos)
        ? parsed.videos.map((v) => upgradeLegacyVideoUrls(v, defaultVideosById))
        : defaults.videos;
      const baseLessons =
        Array.isArray(parsed.lessons) && parsed.lessons.length > 0 ? parsed.lessons : defaults.lessons;
      const hasExplicitVideosArray = Array.isArray(parsed.videos) && parsed.videos.length > 0;
      const synced = syncLessonsWithVideos(baseLessons, upgradedVideos, {
        absorbEmbeddedLessonVideos: !hasExplicitVideosArray,
      });
      return {
        seedVersion: parsed.seedVersion,
        config: { ...defaults.config, ...(parsed.config || {}) },
        modules: resolvedModules,
        lessons: synced.lessons,
        videos: synced.videos.map((v) => upgradeLegacyVideoUrls(v, defaultVideosById)),
        exercises: lazyBanks ? [] : mergeExercisesWithDefaults(parsed.exercises, defaults.exercises),
        mcqQuestions: lazyBanks
          ? []
          : mergeQuestionsWithBackup(
              parsed.mcqQuestions,
              defaults.mcqQuestions,
              questionBackup.mcq,
              questionBackup.deletedMcqIds,
              (items) => normalizeMcqQuestions(items, resolvedModules)
            ),
        writtenQuestions: lazyBanks
          ? []
          : mergeQuestionsWithBackup(
              parsed.writtenQuestions,
              defaults.writtenQuestions,
              questionBackup.written,
              questionBackup.deletedWrittenIds,
              (items) => normalizeWrittenQuestions(items, resolvedModules)
            ),
        practicalTasks: lazyBanks
          ? []
          : mergePracticalTasksWithDefaults(parsed.practicalTasks, defaults.practicalTasks),
        libraryMedia: Array.isArray(parsed.libraryMedia) ? parsed.libraryMedia : [],
      };
    }

    // Merge built-in default lessons when upgrading from older releases, keeping custom user lessons
    const parsedLessons = Array.isArray(parsed.lessons) ? parsed.lessons : [];
    const customLessons = parsedLessons.filter((l) => l.id.startsWith('lesson_custom_'));
    const editedDefaultLessonsMap = new Map(
      parsedLessons.filter((l) => !l.id.startsWith('lesson_custom_')).map((l) => [l.id, l])
    );
    const mergedDefaultLessons = defaults.lessons.map((def) => {
      const prev = editedDefaultLessonsMap.get(def.id);
      if (!prev) return def;
      return {
        ...def,
        title: prev.title || def.title,
        level: prev.level || def.level,
        visualImageKey: prev.visualImageKey || def.visualImageKey,
        customImageDataUrl: prev.customImageDataUrl,
        introduction: prev.introduction || def.introduction,
        summary: prev.summary || def.summary,
        steps: Array.isArray(prev.steps) && prev.steps.length > 0 ? prev.steps : def.steps,
        videoId: prev.videoId || def.videoId,
        videos: Array.isArray(prev.videos) ? prev.videos : def.videos,
      };
    });

    const parsedVideos = Array.isArray(parsed.videos) ? parsed.videos : [];
    const customOrExtraVideos = parsedVideos
      .filter((v) => !defaultVideosById.has(v.id))
      .map((v) => upgradeLegacyVideoUrls(v, defaultVideosById));
    const editedDefaultVideosMap = new Map(
      parsedVideos.filter((v) => defaultVideosById.has(v.id)).map((v) => [v.id, v])
    );
    const mergedDefaultVideos = defaults.videos.map((def) => {
      const edited = editedDefaultVideosMap.get(def.id);
      return edited ? upgradeLegacyVideoUrls({ ...def, ...edited }, defaultVideosById) : def;
    });
    const mergedVideos = [...mergedDefaultVideos, ...customOrExtraVideos];

    const synced = syncLessonsWithVideos([...mergedDefaultLessons, ...customLessons], mergedVideos, {
      absorbEmbeddedLessonVideos: parsedVideos.length === 0,
    });

    return {
      config: { ...defaults.config, ...(parsed.config || {}) },
      modules: resolvedModules,
      lessons: synced.lessons,
      videos: synced.videos.map((v) => upgradeLegacyVideoUrls(v, defaultVideosById)),
      exercises: lazyBanks ? [] : mergeExercisesWithDefaults(parsed.exercises, defaults.exercises),
      mcqQuestions: lazyBanks
        ? []
        : mergeQuestionsWithBackup(
            parsed.mcqQuestions,
            defaults.mcqQuestions,
            questionBackup.mcq,
            questionBackup.deletedMcqIds,
            (items) => normalizeMcqQuestions(items, resolvedModules)
          ),
      writtenQuestions: lazyBanks
        ? []
        : mergeQuestionsWithBackup(
            parsed.writtenQuestions,
            defaults.writtenQuestions,
            questionBackup.written,
            questionBackup.deletedWrittenIds,
            (items) => normalizeWrittenQuestions(items, resolvedModules)
          ),
      practicalTasks: lazyBanks
        ? []
        : mergePracticalTasksWithDefaults(parsed.practicalTasks, defaults.practicalTasks),
      libraryMedia: Array.isArray(parsed.libraryMedia) ? parsed.libraryMedia : [],
    };
  } catch {
    if (lazyBanks) {
      return defaults;
    }
    return {
      ...defaults,
      mcqQuestions: mergeQuestionsWithBackup(
        [],
        defaults.mcqQuestions,
        questionBackup.mcq,
        questionBackup.deletedMcqIds,
        (items) => normalizeMcqQuestions(items, defaults.modules)
      ),
      writtenQuestions: mergeQuestionsWithBackup(
        [],
        defaults.writtenQuestions,
        questionBackup.written,
        questionBackup.deletedWrittenIds,
        (items) => normalizeWrittenQuestions(items, defaults.modules)
      ),
    };
  }
}

export function saveContentStore(store: CustomContentStore): void {
  const synced = syncLessonsWithVideos(store.lessons, store.videos);
  const resolvedSeedVersion = store.seedVersion || getEffectiveAppVersion();
  const normalizedMcqs = normalizeMcqQuestions(store.mcqQuestions, store.modules);
  const normalizedWrittens = normalizeWrittenQuestions(store.writtenQuestions, store.modules);

  // Always persist lightweight custom/edited question bank separately so quota limits on KEYS.CONTENT never drop new questions
  saveCustomQuestionsBackupFromStore(normalizedMcqs, normalizedWrittens);

  const payload = {
    ...store,
    seedVersion: resolvedSeedVersion,
    lessons: synced.lessons,
    videos: synced.videos,
    mcqQuestions: normalizedMcqs,
    writtenQuestions: normalizedWrittens,
  };
  try {
    localStorage.setItem(KEYS.CONTENT, JSON.stringify(payload));
  } catch {
    // Fallback if localStorage quota is tight (e.g. Android WebView): avoid duplicating videos array inside every lesson
    try {
      const compactLessons = synced.lessons.map(({ videos: _dupVideos, ...rest }) => rest);
      localStorage.setItem(
        KEYS.CONTENT,
        JSON.stringify({
          ...payload,
          lessons: compactLessons,
        })
      );
    } catch {
      // Last resort: shed oversized base64 customImageDataUrl blobs so edited lesson texts, videos and all questions still persist
      try {
        const ultraCompactLessons = synced.lessons.map(
          ({ videos: _dupVideos, customImageDataUrl: _heavyImg, ...rest }) => rest
        );
        localStorage.setItem(
          KEYS.CONTENT,
          JSON.stringify({
            ...payload,
            lessons: ultraCompactLessons,
          })
        );
      } catch {
        // ignore unrecoverable storage quota errors (custom questions are already safely stored in CUSTOM_QUESTIONS_KEY)
      }
    }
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
          ? `فایل دارای ${text.trim().length} کاراکتر متن معتبر است و توسط سامانه ارزیابی خودکار بررسی شد.`
          : 'متن درون فایل بسیار کوتاه است.',
      });
    }
  } catch {
    // skip deep binary check if browser blocks
  }

  return checks;
}

export function parseEmbedVideoUrl(rawUrl: string): {
  embedUrl: string | null;
  directStreamUrl: string | null;
  provider: VideoResource['provider'];
} {
  const url = rawUrl.trim();
  if (!url) return { embedUrl: null, directStreamUrl: null, provider: 'Other' };

  if (/\.(mp4|webm|ogg|mov|m4v)(\?.*)?$/i.test(url) || url.startsWith('blob:') || url.startsWith('data:video/')) {
    return { embedUrl: null, directStreamUrl: url, provider: 'Other' };
  }

  // YouTube watch, short, or embed link — force Persian subtitles/CC parameters
  const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{11})/);
  if (ytMatch) {
    return {
      embedUrl: `https://www.youtube.com/embed/${ytMatch[1]}?cc_load_policy=1&cc_lang_pref=fa&hl=fa&rel=0`,
      directStreamUrl: null,
      provider: 'YouTube',
    };
  }
  // Aparat direct video link: aparat.com/v/XXXX
  const aparatMatch = url.match(/aparat\.com\/v\/([A-Za-z0-9_-]+)/);
  if (aparatMatch) {
    return {
      embedUrl: `https://www.aparat.com/video/video/embed/videohash/${aparatMatch[1]}/vt/frame`,
      directStreamUrl: null,
      provider: 'Aparat',
    };
  }
  if (url.includes('aparat.com')) return { embedUrl: null, directStreamUrl: null, provider: 'Aparat' };
  if (url.includes('youtube.com') || url.includes('youtu.be')) {
    return { embedUrl: null, directStreamUrl: null, provider: 'YouTube' };
  }
  return { embedUrl: null, directStreamUrl: null, provider: 'Other' };
}

export async function verifyAdminPasscode(entered: string, customHash?: string): Promise<boolean> {
  const clean = entered.trim();
  if (!clean) return false;
  try {
    if (typeof localStorage !== 'undefined') {
      const customPass = (localStorage.getItem(OWNER_CUSTOM_PASS_KEY) || '').trim();
      if (customPass) {
        return clean === customPass;
      }
    }
  } catch {
    // ignore storage access issues and fall back to hash verification
  }
  const enteredHash = await hashPin(clean);
  if (customHash) {
    return enteredHash === customHash;
  }
  const defaultHash = await hashPin('13701370');
  return enteredHash === defaultHash;
}

export function getSmartVideoDownloadInfo(video: VideoResource): {
  kind: 'uploaded_blob' | 'direct_mp4' | 'external_helper';
  downloadHref: string;
  label: string;
} {
  if (video.fileBlobId) {
    return {
      kind: 'uploaded_blob',
      downloadHref: video.url,
      label: 'دانلود مستقیم ویدیو (ذخیره آفلاین)',
    };
  }
  const parsed = parseEmbedVideoUrl(video.directDownloadUrl || video.url);
  if (parsed.directStreamUrl) {
    return {
      kind: 'direct_mp4',
      downloadHref: parsed.directStreamUrl,
      label: 'دانلود مستقیم ویدیو (ذخیره آفلاین)',
    };
  }
  if (video.provider === 'YouTube' || video.url.includes('youtube.com') || video.url.includes('youtu.be')) {
    return {
      kind: 'external_helper',
      downloadHref: `https://cobalt.tools/?u=${encodeURIComponent(video.url)}`,
      label: 'دانلود مستقیم ویدیو (ذخیره آفلاین)',
    };
  }
  if (video.provider === 'Aparat' || video.url.includes('aparat.com')) {
    return {
      kind: 'external_helper',
      downloadHref: video.url,
      label: 'دانلود مستقیم ویدیو (باز کردن صفحه آپارات)',
    };
  }
  return {
    kind: 'external_helper',
    downloadHref: video.url,
    label: 'دانلود مستقیم ویدیو / باز کردن منبع آفلاین',
  };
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
  serverTimestamp?: number;
  releaseNotes?: string | string[];
  is_device_owner?: false;
  exportedAt: string;
  profiles?: UserProfile[];
  learningRecords?: Record<string, UserLearningRecord>;
  content?: CustomContentStore;
  vaultFiles?: SerializedVaultFile[];
  singleProfile?: UserProfile;
  singleRecord?: UserLearningRecord;
}

export function buildSingleProfileBackup(profile: UserProfile, record: UserLearningRecord): FamilyBackupPayload {
  return {
    schemaVersion: 1,
    scope: 'single_profile',
    appVersion: getEffectiveAppVersion(),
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
    appVersion: getEffectiveAppVersion(),
    exportedAt: new Date().toISOString(),
    profiles,
    learningRecords,
    content,
  };
}

export function buildContentUpdatePackage(
  content: CustomContentStore,
  options?: {
    appVersion?: string;
    releaseNotes?: string | string[];
    vaultFiles?: SerializedVaultFile[];
  }
): FamilyBackupPayload {
  const version = options?.appVersion || getEffectiveAppVersion();
  const { adminPasscodeHash: _omittedAdminHash, ...safeConfig } = content.config;
  const sanitizedContent: CustomContentStore = {
    ...content,
    seedVersion: version,
    config: safeConfig,
  };
  return {
    schemaVersion: 1,
    scope: 'content_update',
    appVersion: version,
    releaseNotes: options?.releaseNotes,
    is_device_owner: false,
    exportedAt: new Date().toISOString(),
    content: sanitizedContent,
    vaultFiles: options?.vaultFiles,
  };
}
