import {
  CustomContentStore,
  FamilyBackupPayload,
  getCloudSyncedTimestamp,
  getDefaultContentStore,
  getMergedMcqBank,
  getMergedWrittenBank,
  getVideosForLesson,
  loadContentStore,
  normalizeMcqQuestions,
  normalizeWrittenQuestions,
  OWNER_CUSTOM_PASS_KEY,
  recordPublishedVersionMetadata,
  saveContentStore,
  syncLessonsWithVideos,
  upgradeLegacyVideoUrls,
} from './storage';
import {
  CurriculumConfig,
  Lesson,
  LessonStep,
  LessonVisualKey,
  LibraryMediaItem,
  MAX_VIDEOS_PER_LESSON,
  MCQQuestion,
  PracticalExamTask,
  PracticalExercise,
  SkillModule,
  SkillModuleId,
  VideoResource,
  WrittenQuestion,
} from '../types/icdl';
import {
  bumpVersionString,
  compareSemver,
  getEffectiveAppVersion,
  normalizeReleaseNotes,
} from '../utils/version';

import {
  REMOTE_APP_URL,
  validateRemoteHtmlUrl,
} from './remoteHtmlUpdate';

export { REMOTE_APP_URL };
export const JSONBIN_BIN_ID = '6b2bcaea27a63f3294d62d9d';
export const JSONBIN_BIN_URL = `https://api.jsonbin.io/v3/b/${JSONBIN_BIN_ID}`;
export const JSONBIN_LATEST_URL = `${JSONBIN_BIN_URL}/latest`;
const READ_ACCESS_KEY = '$2a$10$amNmQ/cce1Wb64fS60GKGex43uRSFNyH9TOxio7vKQ77wbyKzn.aC';

// Owner cloud write key is sealed and never stored in plaintext, localStorage, or exported packages.
// It is only unsealed into volatile module memory after owner passcode verification.
const SEALED_OWNER_WRITE_KEY: readonly number[] = [
  62, 101, 163, 147, 187, 27, 113, 118, 185, 41, 185, 49, 247, 12, 30, 46,
  141, 227, 71, 178, 8, 151, 179, 233, 124, 233, 41, 57, 139, 1, 254, 106,
  172, 238, 250, 165, 253, 27, 69, 56, 117, 100, 233, 177, 92, 67, 115, 97,
  6, 78, 134, 197, 179, 144, 171, 201, 172, 136, 248, 16,
];
const SEALED_KEY_TAG = 0xc2788969;

let volatileAdminWriteKey: string | null = null;

function deriveKeystream(passcode: string, length: number): Uint8Array {
  const input = `icdl_cloud_v1::${passcode}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let round = 0; round < 4096; round += 1) {
    for (let i = 0; i < input.length; i += 1) {
      const c = input.charCodeAt(i);
      h1 = Math.imul(h1 ^ (c + round), 0x01000193) >>> 0;
      h2 = Math.imul(h2 ^ ((c << 3) + round), 0x85ebca6b) >>> 0;
    }
    h1 = (h1 ^ (h2 >>> 13)) >>> 0;
    h2 = (h2 ^ (h1 >>> 15)) >>> 0;
  }
  const out = new Uint8Array(length);
  for (let i = 0; i < length; i += 1) {
    h1 = Math.imul(h1 ^ (i + 1), 0x27d4eb2d) >>> 0;
    h2 = Math.imul(h2 + 0x165667b1, 0x9e3779b1) >>> 0;
    out[i] = ((h1 >>> ((i % 4) * 8)) ^ (h2 >>> (((i + 2) % 4) * 8))) & 0xff;
  }
  return out;
}

function checksum32(bytes: Uint8Array): number {
  let c = 0x811c9dc5;
  for (let i = 0; i < bytes.length; i += 1) {
    c = Math.imul(c ^ bytes[i], 0x01000193) >>> 0;
  }
  return c >>> 0;
}

function decodeUtf8(bytes: Uint8Array): string {
  if (typeof TextDecoder !== 'undefined') {
    return new TextDecoder('utf-8').decode(bytes);
  }
  return String.fromCharCode(...Array.from(bytes));
}

function unsealBytesWithKey(passcode: string): string | null {
  const stream = deriveKeystream(passcode, SEALED_OWNER_WRITE_KEY.length);
  const plainBytes = new Uint8Array(SEALED_OWNER_WRITE_KEY.length);
  for (let i = 0; i < SEALED_OWNER_WRITE_KEY.length; i += 1) {
    plainBytes[i] = SEALED_OWNER_WRITE_KEY[i] ^ stream[i];
  }
  if (checksum32(plainBytes) !== SEALED_KEY_TAG) {
    return null;
  }
  const decoded = decodeUtf8(plainBytes);
  return decoded && decoded.length >= 20 ? decoded : null;
}

export function unlockCloudMasterKey(passcode: string, ownerVerified = false): boolean {
  const clean = passcode.trim();
  if (!clean) {
    volatileAdminWriteKey = null;
    return false;
  }
  const directDecoded = unsealBytesWithKey(clean);
  if (directDecoded) {
    volatileAdminWriteKey = directDecoded;
    return true;
  }
  if (ownerVerified) {
    try {
      const customPass =
        typeof localStorage !== 'undefined'
          ? (localStorage.getItem(OWNER_CUSTOM_PASS_KEY) || '').trim()
          : '';
      if (!customPass || customPass === clean) {
        const verifiedDecoded = unsealBytesWithKey('13701370');
        if (verifiedDecoded) {
          volatileAdminWriteKey = verifiedDecoded;
          return true;
        }
      }
    } catch {
      // ignore storage issues
    }
  }
  return false;
}

export function lockCloudMasterKey(): void {
  volatileAdminWriteKey = null;
}

export function hasUnlockedCloudMasterKey(): boolean {
  return Boolean(volatileAdminWriteKey);
}

export function getReadAccessKey(): string {
  try {
    const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
    return env?.VITE_JSONBIN_ACCESS_KEY?.trim() || READ_ACCESS_KEY;
  } catch {
    return READ_ACCESS_KEY;
  }
}

function stripDangerousKeys<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripDangerousKeys(item)) as unknown as T;
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      out[k] = stripDangerousKeys(v);
    }
    return out as T;
  }
  return value;
}

function isSafeExternalOrOfflineUrl(rawUrl: unknown): boolean {
  if (typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  if (!trimmed) return true;
  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('vbscript:') ||
    lower.startsWith('data:text/html')
  ) {
    return false;
  }
  return true;
}

function sanitizeVideoUrls(
  videos: VideoResource[],
  defaultsById?: Map<string, VideoResource>
): VideoResource[] {
  const defMap = defaultsById || new Map(getDefaultContentStore().videos.map((v) => [v.id, v]));
  return videos.map((v) =>
    upgradeLegacyVideoUrls(
      {
        ...v,
        url: isSafeExternalOrOfflineUrl(v.url) ? v.url : '',
        aparatUrl:
          v.aparatUrl && isSafeExternalOrOfflineUrl(v.aparatUrl) ? v.aparatUrl : undefined,
        youtubeUrl:
          v.youtubeUrl && isSafeExternalOrOfflineUrl(v.youtubeUrl) ? v.youtubeUrl : undefined,
        directDownloadUrl:
          v.directDownloadUrl && isSafeExternalOrOfflineUrl(v.directDownloadUrl)
            ? v.directDownloadUrl
            : undefined,
      },
      defMap
    )
  );
}

function sanitizeLibraryMediaUrls(items: LibraryMediaItem[]): LibraryMediaItem[] {
  return items.map((m) => ({
    ...m,
    remoteUrl: m.remoteUrl && isSafeExternalOrOfflineUrl(m.remoteUrl) ? m.remoteUrl : undefined,
  }));
}

function sanitizeIncomingConfig(
  incomingConfig: Partial<CurriculumConfig> | undefined,
  localConfig: CurriculumConfig
): CurriculumConfig {
  const safeIncoming = { ...(incomingConfig || {}) };
  delete safeIncoming.adminPasscodeHash;
  return {
    ...localConfig,
    ...safeIncoming,
    // Always preserve the local device's admin passcode hash; remote payloads cannot alter it.
    adminPasscodeHash: localConfig.adminPasscodeHash,
  };
}

function isBase64DataUri(value: unknown): boolean {
  return typeof value === 'string' && value.trim().toLowerCase().startsWith('data:');
}

function stripHeavyBase64Fields<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripHeavyBase64Fields(item)) as unknown as T;
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (
        k === 'customImageDataUrl' ||
        k === 'fileBlobId' ||
        k === 'avatarDataUrl' ||
        k === 'adminPasscodeHash'
      ) {
        continue;
      }
      if (isBase64DataUri(v)) {
        continue;
      }
      out[k] = stripHeavyBase64Fields(v);
    }
    return out as T;
  }
  return value;
}

export interface CompactCloudVideoEntry {
  id: string;
  url?: string;
  aparatUrl?: string;
  youtubeUrl?: string;
  directDownloadUrl?: string;
  provider?: VideoResource['provider'];
  title?: string;
  topic?: string;
  duration?: string;
  description?: string;
  orderIndex?: number;
  isUserAdded?: boolean;
}

export interface CompactCloudLessonDelta {
  id: string;
  moduleId: SkillModuleId;
  order: number;
  title: string;
  level: Lesson['level'];
  visualImageKey?: LessonVisualKey;
  introduction: string;
  summary: string;
  steps: LessonStep[];
  englishSummary?: string;
  persianTranslationNote?: string;
  objectives?: string[];
  examTips?: string[];
  commonMistakes?: string[];
  reviewQuestions?: string[];
  endExercise?: Lesson['endExercise'];
  realWorldExample?: Lesson['realWorldExample'];
}

export interface CloudDeltaPayload {
  schemaVersion: 1;
  scope: 'cloud_delta';
  version: string;
  timestamp: number;
  note: string;
  updatedAt: string;
  is_device_owner: false;
  videosMap: Record<string, CompactCloudVideoEntry[]>;
  modifiedLessons: CompactCloudLessonDelta[];
  deletedLessonIds?: string[];
  deletedVideoIds?: string[];
  config?: Omit<CurriculumConfig, 'adminPasscodeHash'>;
  modules?: SkillModule[];
  exercisePatches?: PracticalExercise[];
  deletedExerciseIds?: string[];
  mcqPatches?: MCQQuestion[];
  deletedMcqIds?: string[];
  writtenPatches?: WrittenQuestion[];
  deletedWrittenIds?: string[];
  practicalPatches?: PracticalExamTask[];
  deletedPracticalIds?: string[];
  libraryMedia?: LibraryMediaItem[];
  githubPagesUrl?: string;
  remoteHtmlUrl?: string;
  remoteHtmlVersion?: string;
  remoteHtmlUpdatedAt?: string;
  remoteHtmlTimestamp?: number;
}

export interface CloudPatchPayload {
  schemaVersion: 1;
  scope: 'cloud_patch';
  appVersion: string;
  updatedAt: string;
  releaseNotes?: string[];
  is_device_owner: false;
  summary: {
    totalLessons: number;
    totalVideos: number;
    changedLessonsCount: number;
    changedVideosCount: number;
  };
  config: Omit<CurriculumConfig, 'adminPasscodeHash'>;
  modules?: SkillModule[];
  lessonPatches: Lesson[];
  deletedLessonIds: string[];
  lessonOrderIds?: string[];
  videoPatches: VideoResource[];
  deletedVideoIds: string[];
  videoOrderIds?: string[];
  exercisePatches: PracticalExercise[];
  deletedExerciseIds: string[];
  mcqPatches: MCQQuestion[];
  deletedMcqIds: string[];
  writtenPatches: WrittenQuestion[];
  deletedWrittenIds: string[];
  practicalPatches: PracticalExamTask[];
  deletedPracticalIds: string[];
  libraryMedia: LibraryMediaItem[];
}

function stableCanonicalSerialize(value: unknown): string {
  if (value === undefined) return 'undefined';
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => (item === undefined ? 'null' : stableCanonicalSerialize(item))).join(',')}]`;
  }
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj)
    .filter((k) => {
      const v = obj[k];
      if (v === undefined) return false;
      if (
        (k === 'semanticConceptGroups' || k === 'gradingRubric') &&
        Array.isArray(v) &&
        v.length === 0
      ) {
        return false;
      }
      return true;
    })
    .sort();
  return `{${keys
    .map((k) => `${JSON.stringify(k)}:${stableCanonicalSerialize(obj[k])}`)
    .join(',')}}`;
}

function computeCollectionDiff<T extends { id: string }>(
  currentItems: T[],
  defaultItems: T[]
): { patches: T[]; deletedIds: string[]; orderIds?: string[] } {
  const defaultById = new Map(
    defaultItems.map((item) => [item.id, stableCanonicalSerialize(item)])
  );
  const currentIds = new Set(currentItems.map((item) => item.id));

  const patches: T[] = [];
  for (const item of currentItems) {
    const defSerialized = defaultById.get(item.id);
    if (!defSerialized || stableCanonicalSerialize(item) !== defSerialized) {
      patches.push(item);
    }
  }

  const deletedIds = defaultItems.filter((def) => !currentIds.has(def.id)).map((def) => def.id);
  const defaultOrder = defaultItems.map((d) => d.id);
  const currentOrder = currentItems.map((c) => c.id);
  const sameOrder =
    defaultOrder.length === currentOrder.length &&
    defaultOrder.every((id, idx) => currentOrder[idx] === id);

  return {
    patches,
    deletedIds,
    orderIds: sameOrder ? undefined : currentOrder,
  };
}

function applyCollectionDiff<T extends { id: string }>(
  defaultItems: T[],
  patches: T[] | undefined,
  deletedIds: string[] | undefined,
  orderIds?: string[],
  putNewFirst = false
): T[] {
  const deletedSet = new Set(Array.isArray(deletedIds) ? deletedIds : []);
  const defaultIdSet = new Set(defaultItems.map((d) => d.id));
  const patchList = Array.isArray(patches) ? patches : [];
  const patchMap = new Map(patchList.map((p) => [p.id, p]));
  const resultMap = new Map<string, T>();

  if (putNewFirst) {
    for (const item of patchList) {
      if (item && !deletedSet.has(item.id) && !defaultIdSet.has(item.id) && !resultMap.has(item.id)) {
        resultMap.set(item.id, item);
      }
    }
  }
  for (const def of defaultItems) {
    if (deletedSet.has(def.id)) continue;
    resultMap.set(def.id, patchMap.get(def.id) || def);
  }
  if (!putNewFirst) {
    for (const [id, item] of patchMap.entries()) {
      if (!deletedSet.has(id) && !resultMap.has(id)) {
        resultMap.set(id, item);
      }
    }
  }

  if (Array.isArray(orderIds) && orderIds.length > 0) {
    const ordered: T[] = [];
    const seen = new Set<string>();
    for (const id of orderIds) {
      const item = resultMap.get(id);
      if (item) {
        ordered.push(item);
        seen.add(id);
      }
    }
    for (const [id, item] of resultMap.entries()) {
      if (!seen.has(id)) {
        ordered.push(item);
      }
    }
    return ordered;
  }

  return Array.from(resultMap.values());
}

function cleanVideoField(value: string | undefined): string {
  if (!value || isBase64DataUri(value)) return '';
  return value.trim();
}

function isVideoChangedFromDefault(
  video: VideoResource,
  defaultVideo?: VideoResource
): boolean {
  if (!defaultVideo || Boolean(video.isUserAdded)) {
    return true;
  }
  const fieldsEqual =
    cleanVideoField(video.aparatUrl) === cleanVideoField(defaultVideo.aparatUrl) &&
    cleanVideoField(video.youtubeUrl) === cleanVideoField(defaultVideo.youtubeUrl) &&
    cleanVideoField(video.directDownloadUrl) === cleanVideoField(defaultVideo.directDownloadUrl) &&
    cleanVideoField(video.url) === cleanVideoField(defaultVideo.url) &&
    (video.provider || '') === (defaultVideo.provider || '') &&
    (video.title || '').trim() === (defaultVideo.title || '').trim() &&
    (video.topic || '').trim() === (defaultVideo.topic || '').trim() &&
    (video.duration || '').trim() === (defaultVideo.duration || '').trim() &&
    (video.description || '').trim() === (defaultVideo.description || '').trim();
  return !fieldsEqual;
}

function toCompactCloudVideoEntry(
  video: VideoResource,
  idx: number,
  defaultVideo?: VideoResource
): CompactCloudVideoEntry {
  const cleanUrl = cleanVideoField(video.url);
  const cleanAparat = cleanVideoField(video.aparatUrl) || undefined;
  const cleanYoutube = cleanVideoField(video.youtubeUrl) || undefined;
  const cleanDirect = cleanVideoField(video.directDownloadUrl) || undefined;

  const entry: CompactCloudVideoEntry = {
    id: video.id,
  };

  if (cleanAparat) entry.aparatUrl = cleanAparat;
  if (cleanYoutube) entry.youtubeUrl = cleanYoutube;
  if (cleanDirect) entry.directDownloadUrl = cleanDirect;
  if (cleanUrl && cleanUrl !== cleanAparat && cleanUrl !== cleanYoutube) {
    entry.url = cleanUrl;
  }

  const isCustom = !defaultVideo || Boolean(video.isUserAdded);
  if (isCustom || video.provider !== defaultVideo?.provider) {
    entry.provider = video.provider;
  }
  if (isCustom || (video.title || '').trim() !== (defaultVideo?.title || '').trim()) {
    entry.title = video.title;
  }
  if (isCustom || (video.topic || '').trim() !== (defaultVideo?.topic || '').trim()) {
    entry.topic = video.topic;
  }
  if (isCustom || (video.duration || '').trim() !== (defaultVideo?.duration || '').trim()) {
    entry.duration = video.duration;
  }
  if (
    (isCustom && video.description) ||
    (defaultVideo && (video.description || '').trim() !== (defaultVideo.description || '').trim())
  ) {
    entry.description = video.description;
  }
  if (typeof video.orderIndex === 'number' && video.orderIndex !== idx) {
    entry.orderIndex = video.orderIndex;
  }
  if (video.isUserAdded) {
    entry.isUserAdded = true;
  }

  return entry;
}

export function buildCloudPatchPayload(
  content: CustomContentStore,
  options?: {
    targetVersion?: string;
    releaseNotes?: string | string[];
    githubPagesUrl?: string;
  }
): CloudDeltaPayload {
  const defaults = getDefaultContentStore();
  const previousVersion = getEffectiveAppVersion();
  const customVer = options?.targetVersion?.trim();
  const nextVersion =
    customVer && /^\d+\.\d+(\.\d+)?$/.test(customVer)
      ? customVer
      : bumpVersionString(previousVersion);

  // Only include videos for lessons that the owner actually added, edited, removed, or reordered.
  // Built-in default videos already ship inside the main HTML / GitHub Pages bundle.
  const defaultLessonById = new Map(defaults.lessons.map((l) => [l.id, l]));
  const defaultVideoById = new Map(defaults.videos.map((v) => [v.id, v]));
  const currentVideoIds = new Set(content.videos.map((v) => v.id));
  const deletedVideoIds = defaults.videos
    .filter((def) => !currentVideoIds.has(def.id))
    .map((def) => def.id);

  const videosMap: Record<string, CompactCloudVideoEntry[]> = {};
  for (const lesson of content.lessons) {
    const lessonVideos = getVideosForLesson(lesson, content.videos);
    const defaultLesson = defaultLessonById.get(lesson.id);
    const defaultLessonVideos = defaultLesson
      ? getVideosForLesson(defaultLesson, defaults.videos)
      : [];

    const sameLength = lessonVideos.length === defaultLessonVideos.length;
    const sameOrder =
      sameLength && lessonVideos.every((v, idx) => v.id === defaultLessonVideos[idx].id);
    const hasModifiedVideo = lessonVideos.some((v) =>
      isVideoChangedFromDefault(v, defaultVideoById.get(v.id))
    );

    if (!sameOrder || hasModifiedVideo) {
      videosMap[lesson.id] = lessonVideos.map((v, idx) =>
        toCompactCloudVideoEntry(v, idx, defaultVideoById.get(v.id))
      );
    }
  }

  // Only include questions manually added or modified by the owner (normalized before diffing
  // so key order or empty default arrays never trigger false-positive bulk uploads).
  const normalizedDefaultMcq = normalizeMcqQuestions(defaults.mcqQuestions, defaults.modules);
  const normalizedCurrentMcq = normalizeMcqQuestions(
    getMergedMcqBank(content.mcqQuestions, content.modules),
    content.modules
  );
  const mcqDiff = computeCollectionDiff(normalizedCurrentMcq, normalizedDefaultMcq);

  const normalizedDefaultWritten = normalizeWrittenQuestions(
    defaults.writtenQuestions,
    defaults.modules
  );
  const normalizedCurrentWritten = normalizeWrittenQuestions(
    getMergedWrittenBank(content.writtenQuestions, content.modules),
    content.modules
  );
  const writtenDiff = computeCollectionDiff(normalizedCurrentWritten, normalizedDefaultWritten);

  const remoteOnlyLibraryMedia = (content.libraryMedia || []).filter(
    (m) => m.sourceMode === 'remote_url' && m.remoteUrl && !isBase64DataUri(m.remoteUrl)
  );

  const normalizedNotes = normalizeReleaseNotes(options?.releaseNotes);
  const noteText = normalizedNotes.join(' · ');

  // Keep fixed textbook lessons, default exercises, default practical exams, modules, and default
  // config out of the JSONBin delta payload so the published package stays tiny (< 5 KB typically).
  const payload: CloudDeltaPayload = {
    schemaVersion: 1,
    scope: 'cloud_delta',
    version: nextVersion,
    timestamp: Date.now(),
    note: noteText,
    updatedAt: new Date().toISOString(),
    is_device_owner: false,
    videosMap,
    modifiedLessons: [],
  };

  if (deletedVideoIds.length > 0) payload.deletedVideoIds = deletedVideoIds;
  if (mcqDiff.patches.length > 0) {
    payload.mcqPatches = stripHeavyBase64Fields(mcqDiff.patches);
  }
  if (mcqDiff.deletedIds.length > 0) payload.deletedMcqIds = mcqDiff.deletedIds;
  if (writtenDiff.patches.length > 0) {
    payload.writtenPatches = stripHeavyBase64Fields(writtenDiff.patches);
  }
  if (writtenDiff.deletedIds.length > 0) payload.deletedWrittenIds = writtenDiff.deletedIds;
  if (remoteOnlyLibraryMedia.length > 0) {
    payload.libraryMedia = sanitizeLibraryMediaUrls(remoteOnlyLibraryMedia);
  }

  const explicitGhUrl = options?.githubPagesUrl;
  const configuredRemoteHtml =
    explicitGhUrl !== undefined
      ? explicitGhUrl.trim()
      : (content.config.remoteHtmlUrl || '').trim();
  if (configuredRemoteHtml) {
    const htmlCheck = validateRemoteHtmlUrl(configuredRemoteHtml);
    if (htmlCheck.valid && htmlCheck.normalizedUrl) {
      payload.githubPagesUrl = htmlCheck.normalizedUrl;
      payload.remoteHtmlUrl = htmlCheck.normalizedUrl;
      payload.remoteHtmlVersion = nextVersion;
      payload.remoteHtmlUpdatedAt = payload.updatedAt;
      payload.remoteHtmlTimestamp = payload.timestamp;
    }
  }

  return payload;
}

export function resolveCloudRecordToContentPackage(
  rawJson: unknown,
  currentContent: CustomContentStore
): {
  version: string;
  timestamp?: number;
  updatedAt?: string;
  releaseNotes: string[];
  packagePayload?: FamilyBackupPayload;
  directManifestNotes?: string[];
  remoteHtmlUrl?: string;
  remoteHtmlVersion?: string;
  remoteHtmlUpdatedAt?: string;
  remoteHtmlTimestamp?: number;
} | null {
  if (!rawJson || typeof rawJson !== 'object' || Array.isArray(rawJson)) {
    return null;
  }

  const sanitizedRaw = stripDangerousKeys(rawJson as Record<string, unknown>);
  const record =
    'record' in sanitizedRaw &&
    sanitizedRaw.record &&
    typeof sanitizedRaw.record === 'object' &&
    !Array.isArray(sanitizedRaw.record)
      ? (sanitizedRaw.record as Record<string, unknown>)
      : sanitizedRaw;

  const rawVer =
    typeof record.version === 'string'
      ? record.version.trim()
      : typeof record.appVersion === 'string'
        ? record.appVersion.trim()
        : '';

  const rawRemoteHtmlUrl =
    typeof record.githubPagesUrl === 'string' && record.githubPagesUrl.trim()
      ? record.githubPagesUrl.trim()
      : typeof record.remoteHtmlUrl === 'string'
        ? record.remoteHtmlUrl.trim()
        : '';
  const validRemoteHtmlCheck = rawRemoteHtmlUrl
    ? validateRemoteHtmlUrl(rawRemoteHtmlUrl)
    : { valid: false, normalizedUrl: '' };
  const extractedRemoteHtml =
    validRemoteHtmlCheck.valid && validRemoteHtmlCheck.normalizedUrl
      ? {
          remoteHtmlUrl: validRemoteHtmlCheck.normalizedUrl,
          remoteHtmlVersion:
            typeof record.remoteHtmlVersion === 'string' && record.remoteHtmlVersion.trim()
              ? record.remoteHtmlVersion.trim()
              : rawVer || undefined,
          remoteHtmlUpdatedAt:
            typeof record.remoteHtmlUpdatedAt === 'string'
              ? record.remoteHtmlUpdatedAt
              : undefined,
          remoteHtmlTimestamp:
            typeof record.remoteHtmlTimestamp === 'number' && record.remoteHtmlTimestamp > 0
              ? record.remoteHtmlTimestamp
              : undefined,
        }
      : {};

  // Case 0: Ultra-lightweight Delta Sync payload (cloud_delta)
  if (
    record.scope === 'cloud_delta' ||
    (record.videosMap && typeof record.videosMap === 'object' && !Array.isArray(record.videosMap))
  ) {
    const delta = record as unknown as Partial<CloudDeltaPayload>;
    const defaults = getDefaultContentStore();
    const defaultVideosById = new Map(defaults.videos.map((v) => [v.id, v]));
    const defaultLessonsById = new Map(defaults.lessons.map((l) => [l.id, l]));
    const version = rawVer || getEffectiveAppVersion();

    const deletedLessonSet = new Set(
      Array.isArray(delta.deletedLessonIds) ? delta.deletedLessonIds : []
    );
    const deletedVideoSet = new Set(
      Array.isArray(delta.deletedVideoIds) ? delta.deletedVideoIds : []
    );

    const lessonMap = new Map<string, Lesson>();
    for (const defLesson of defaults.lessons) {
      if (!deletedLessonSet.has(defLesson.id)) {
        lessonMap.set(defLesson.id, defLesson);
      }
    }
    for (const curLesson of currentContent.lessons) {
      if (!deletedLessonSet.has(curLesson.id)) {
        const base = lessonMap.get(curLesson.id);
        lessonMap.set(curLesson.id, base ? { ...base, ...curLesson } : curLesson);
      }
    }
    if (Array.isArray(delta.modifiedLessons)) {
      for (const mod of delta.modifiedLessons) {
        if (!mod || !mod.id || deletedLessonSet.has(mod.id)) continue;
        const prev = lessonMap.get(mod.id) || defaultLessonsById.get(mod.id);
        const fallbackBase: Lesson = prev || {
          id: mod.id,
          moduleId: mod.moduleId,
          order: mod.order,
          title: mod.title,
          level: mod.level || 'beginner',
          durationMinutes: 15,
          introduction: mod.introduction || '',
          objectives: mod.objectives || [],
          prerequisites: [],
          steps: Array.isArray(mod.steps) ? mod.steps : [],
          visualCaption: mod.title,
          visualImageKey: mod.visualImageKey || 'office',
          realWorldExample: mod.realWorldExample || {
            title: mod.title,
            scenario: '',
            outcome: '',
          },
          examTips: mod.examTips || [],
          commonMistakes: mod.commonMistakes || [],
          endExercise: mod.endExercise || { title: mod.title, steps: [] },
          reviewQuestions: mod.reviewQuestions || [],
          summary: mod.summary || '',
          assessment: [],
        };
        lessonMap.set(mod.id, {
          ...fallbackBase,
          ...mod,
          visualImageKey: mod.visualImageKey || fallbackBase.visualImageKey,
          steps: Array.isArray(mod.steps) ? mod.steps : fallbackBase.steps,
          customImageDataUrl: prev?.customImageDataUrl,
        });
      }
    }

    const existingVideoById = new Map<string, VideoResource>();
    for (const defVid of defaults.videos) {
      if (!deletedVideoSet.has(defVid.id)) {
        existingVideoById.set(defVid.id, defVid);
      }
    }
    for (const curVid of currentContent.videos) {
      if (!deletedVideoSet.has(curVid.id)) {
        const base = existingVideoById.get(curVid.id);
        existingVideoById.set(curVid.id, base ? { ...base, ...curVid } : curVid);
      }
    }

    const incomingMap =
      delta.videosMap && typeof delta.videosMap === 'object' ? delta.videosMap : {};
    const mergedVideoList: VideoResource[] = [];
    const lessonsCoveredByMap = new Set(Object.keys(incomingMap));

    for (const [lessonId, entries] of Object.entries(incomingMap)) {
      if (!Array.isArray(entries) || deletedLessonSet.has(lessonId)) continue;
      const targetLesson = lessonMap.get(lessonId);
      entries.slice(0, MAX_VIDEOS_PER_LESSON).forEach((entry, idx) => {
        if (!entry || !entry.id || deletedVideoSet.has(entry.id)) return;
        const prev = existingVideoById.get(entry.id) || defaultVideosById.get(entry.id);
        const mergedEntry: VideoResource = {
          id: entry.id,
          moduleId: prev?.moduleId || targetLesson?.moduleId || 'computer-essentials',
          lessonId,
          title: entry.title ?? prev?.title ?? targetLesson?.title ?? 'ویدیوی آموزشی',
          topic: entry.topic ?? prev?.topic ?? targetLesson?.title ?? '',
          duration: entry.duration ?? prev?.duration ?? '۱۵ دقیقه',
          level: prev?.level || targetLesson?.level || 'beginner',
          thumbnailKey: prev?.thumbnailKey || targetLesson?.visualImageKey || 'office',
          provider: entry.provider ?? prev?.provider ?? 'Aparat',
          url: entry.url || entry.aparatUrl || entry.youtubeUrl || prev?.url || '',
          aparatUrl: entry.aparatUrl ?? prev?.aparatUrl,
          youtubeUrl: entry.youtubeUrl ?? prev?.youtubeUrl,
          directDownloadUrl: entry.directDownloadUrl ?? prev?.directDownloadUrl,
          channelName: prev?.channelName || 'آموزش ویدیویی ICDL',
          description: entry.description ?? prev?.description ?? '',
          englishOverview: prev?.englishOverview,
          offlinePersianTranslation: prev?.offlinePersianTranslation,
          transcriptParagraphs: prev?.transcriptParagraphs,
          fileBlobId: prev?.fileBlobId,
          subtitleBlobId: prev?.subtitleBlobId,
          subtitleFileName: prev?.subtitleFileName,
          subtitleText: prev?.subtitleText,
          isEmbeddableVideo: true,
          isUserAdded: entry.isUserAdded ?? prev?.isUserAdded,
          orderIndex: typeof entry.orderIndex === 'number' ? entry.orderIndex : idx + 1,
        };
        mergedVideoList.push(mergedEntry);
      });
    }

    // Preserve any videos for lessons not explicitly listed in videosMap (safety fallback)
    for (const vid of existingVideoById.values()) {
      if (vid.lessonId && lessonsCoveredByMap.has(vid.lessonId)) continue;
      if (vid.lessonId && deletedLessonSet.has(vid.lessonId)) continue;
      mergedVideoList.push(vid);
    }

    const sanitizedVideos = sanitizeVideoUrls(mergedVideoList, defaultVideosById);
    // Strip stale embedded lesson.videos so videosMap from server is strictly authoritative
    const cleanLessons = Array.from(lessonMap.values()).map(({ videos: _stale, ...rest }) => rest);
    const synced = syncLessonsWithVideos(cleanLessons, sanitizedVideos, {
      absorbEmbeddedLessonVideos: false,
    });

    const remoteTs =
      typeof delta.timestamp === 'number' && delta.timestamp > 0
        ? delta.timestamp
        : delta.updatedAt
          ? Date.parse(delta.updatedAt) || 0
          : 0;

    const mergedContent: CustomContentStore = {
      seedVersion: version,
      config: sanitizeIncomingConfig(delta.config, currentContent.config),
      modules:
        Array.isArray(delta.modules) && delta.modules.length === 7
          ? delta.modules
          : currentContent.modules.length === 7
            ? currentContent.modules
            : defaults.modules,
      lessons: synced.lessons,
      videos: sanitizeVideoUrls(synced.videos, defaultVideosById),
      exercises:
        Array.isArray(delta.exercisePatches) || Array.isArray(delta.deletedExerciseIds)
          ? applyCollectionDiff(
              defaults.exercises,
              delta.exercisePatches,
              delta.deletedExerciseIds
            )
          : currentContent.exercises.length > 0
            ? currentContent.exercises
            : defaults.exercises,
      mcqQuestions: normalizeMcqQuestions(
        Array.isArray(delta.mcqPatches) || Array.isArray(delta.deletedMcqIds)
          ? applyCollectionDiff(
              defaults.mcqQuestions,
              delta.mcqPatches,
              delta.deletedMcqIds,
              undefined,
              true
            )
          : currentContent.mcqQuestions.length > 0
            ? currentContent.mcqQuestions
            : defaults.mcqQuestions,
        Array.isArray(delta.modules) && delta.modules.length === 7
          ? delta.modules
          : currentContent.modules.length === 7
            ? currentContent.modules
            : defaults.modules
      ),
      writtenQuestions: normalizeWrittenQuestions(
        Array.isArray(delta.writtenPatches) || Array.isArray(delta.deletedWrittenIds)
          ? applyCollectionDiff(
              defaults.writtenQuestions,
              delta.writtenPatches,
              delta.deletedWrittenIds,
              undefined,
              true
            )
          : currentContent.writtenQuestions.length > 0
            ? currentContent.writtenQuestions
            : defaults.writtenQuestions,
        Array.isArray(delta.modules) && delta.modules.length === 7
          ? delta.modules
          : currentContent.modules.length === 7
            ? currentContent.modules
            : defaults.modules
      ),
      practicalTasks:
        Array.isArray(delta.practicalPatches) || Array.isArray(delta.deletedPracticalIds)
          ? applyCollectionDiff(
              defaults.practicalTasks,
              delta.practicalPatches,
              delta.deletedPracticalIds
            )
          : currentContent.practicalTasks.length > 0
            ? currentContent.practicalTasks
            : defaults.practicalTasks,
      libraryMedia: sanitizeLibraryMediaUrls(
        Array.isArray(delta.libraryMedia)
          ? delta.libraryMedia
          : currentContent.libraryMedia || []
      ),
    };

    const notes = normalizeReleaseNotes(
      typeof delta.note === 'string' && delta.note.trim() ? delta.note : undefined
    );
    return {
      version,
      timestamp: remoteTs || undefined,
      updatedAt: delta.updatedAt,
      releaseNotes: notes,
      ...extractedRemoteHtml,
      packagePayload: {
        schemaVersion: 1,
        scope: 'content_update',
        appVersion: version,
        serverTimestamp: remoteTs || undefined,
        releaseNotes: notes,
        is_device_owner: false,
        exportedAt: delta.updatedAt || new Date().toISOString(),
        content: mergedContent,
      },
    };
  }

  // Case 1: Legacy Cloud Patch emitted by earlier releases
  if (record.scope === 'cloud_patch') {
    const patch = record as unknown as CloudPatchPayload;
    const defaults = getDefaultContentStore();
    const defaultVideosById = new Map(defaults.videos.map((v) => [v.id, v]));
    const version = rawVer || getEffectiveAppVersion();
    const rawMergedVideos = sanitizeVideoUrls(
      applyCollectionDiff(defaults.videos, patch.videoPatches, patch.deletedVideoIds, patch.videoOrderIds),
      defaultVideosById
    );
    const rawMergedLessons = applyCollectionDiff(
      defaults.lessons,
      patch.lessonPatches,
      patch.deletedLessonIds,
      patch.lessonOrderIds
    );
    const synced = syncLessonsWithVideos(
      rawMergedLessons.length > 0 ? rawMergedLessons : defaults.lessons,
      rawMergedVideos,
      { absorbEmbeddedLessonVideos: true }
    );
    const mergedContent: CustomContentStore = {
      seedVersion: version,
      config: sanitizeIncomingConfig(patch.config, currentContent.config),
      modules:
        Array.isArray(patch.modules) && patch.modules.length === 7
          ? patch.modules
          : defaults.modules,
      lessons: synced.lessons,
      videos: sanitizeVideoUrls(synced.videos, defaultVideosById),
      exercises: applyCollectionDiff(defaults.exercises, patch.exercisePatches, patch.deletedExerciseIds),
      mcqQuestions: normalizeMcqQuestions(
        applyCollectionDiff(defaults.mcqQuestions, patch.mcqPatches, patch.deletedMcqIds, undefined, true),
        Array.isArray(patch.modules) && patch.modules.length === 7 ? patch.modules : defaults.modules
      ),
      writtenQuestions: normalizeWrittenQuestions(
        applyCollectionDiff(defaults.writtenQuestions, patch.writtenPatches, patch.deletedWrittenIds, undefined, true),
        Array.isArray(patch.modules) && patch.modules.length === 7 ? patch.modules : defaults.modules
      ),
      practicalTasks: applyCollectionDiff(defaults.practicalTasks, patch.practicalPatches, patch.deletedPracticalIds),
      libraryMedia: sanitizeLibraryMediaUrls(
        Array.isArray(patch.libraryMedia) ? patch.libraryMedia : currentContent.libraryMedia || []
      ),
    };
    const notes = normalizeReleaseNotes(patch.releaseNotes);
    return {
      version,
      updatedAt: patch.updatedAt,
      releaseNotes: notes,
      packagePayload: {
        schemaVersion: 1,
        scope: 'content_update',
        appVersion: version,
        releaseNotes: notes,
        is_device_owner: false,
        exportedAt: patch.updatedAt || new Date().toISOString(),
        content: mergedContent,
      },
    };
  }

  // Case 2: Standard content_update JSON package
  if (record.scope === 'content_update' && record.content && typeof record.content === 'object') {
    const pkg = record as unknown as FamilyBackupPayload;
    const pkgContent = pkg.content!;
    const version = pkg.appVersion || pkgContent.seedVersion || rawVer || getEffectiveAppVersion();
    const notes = normalizeReleaseNotes(pkg.releaseNotes);
    const pkgVideos = sanitizeVideoUrls(
      Array.isArray(pkgContent.videos) ? pkgContent.videos : currentContent.videos
    );
    const pkgLessons =
      Array.isArray(pkgContent.lessons) && pkgContent.lessons.length > 0
        ? pkgContent.lessons
        : currentContent.lessons;
    const synced = syncLessonsWithVideos(pkgLessons, pkgVideos, { absorbEmbeddedLessonVideos: true });
    const sanitizedPkg: FamilyBackupPayload = {
      ...pkg,
      schemaVersion: 1,
      scope: 'content_update',
      appVersion: version,
      is_device_owner: false,
      content: {
        ...pkgContent,
        seedVersion: version,
        config: sanitizeIncomingConfig(pkgContent.config, currentContent.config),
        lessons: synced.lessons,
        videos: sanitizeVideoUrls(synced.videos),
        mcqQuestions: normalizeMcqQuestions(
          Array.isArray(pkgContent.mcqQuestions) && pkgContent.mcqQuestions.length > 0
            ? pkgContent.mcqQuestions
            : currentContent.mcqQuestions,
          Array.isArray(pkgContent.modules) && pkgContent.modules.length === 7
            ? pkgContent.modules
            : currentContent.modules
        ),
        writtenQuestions: normalizeWrittenQuestions(
          Array.isArray(pkgContent.writtenQuestions) && pkgContent.writtenQuestions.length > 0
            ? pkgContent.writtenQuestions
            : currentContent.writtenQuestions,
          Array.isArray(pkgContent.modules) && pkgContent.modules.length === 7
            ? pkgContent.modules
            : currentContent.modules
        ),
        libraryMedia: sanitizeLibraryMediaUrls(
          Array.isArray(pkgContent.libraryMedia)
            ? pkgContent.libraryMedia
            : currentContent.libraryMedia || []
        ),
      },
    };
    return {
      version,
      updatedAt: pkg.exportedAt,
      releaseNotes: notes,
      packagePayload: sanitizedPkg,
    };
  }

  // Case 3: Direct JSON shape { version/appVersion, lessons, videos, ... }
  if (Array.isArray(record.lessons) || Array.isArray(record.videos)) {
    const version = rawVer || getEffectiveAppVersion();
    const notes = normalizeReleaseNotes(
      (record.releaseNotes as string | string[] | undefined) || (record.notes as string[] | undefined)
    );
    const rawVideos = sanitizeVideoUrls(
      Array.isArray(record.videos) ? (record.videos as VideoResource[]) : currentContent.videos
    );
    const rawLessons =
      Array.isArray(record.lessons) && record.lessons.length > 0
        ? (record.lessons as Lesson[])
        : currentContent.lessons;
    const synced = syncLessonsWithVideos(rawLessons, rawVideos, { absorbEmbeddedLessonVideos: true });
    const mergedContent: CustomContentStore = {
      ...currentContent,
      seedVersion: version,
      config: sanitizeIncomingConfig(
        record.config as Partial<CurriculumConfig> | undefined,
        currentContent.config
      ),
      modules:
        Array.isArray(record.modules) && record.modules.length === 7
          ? (record.modules as SkillModule[])
          : currentContent.modules,
      lessons: synced.lessons,
      videos: sanitizeVideoUrls(synced.videos),
      exercises:
        Array.isArray(record.exercises) && record.exercises.length > 0
          ? (record.exercises as PracticalExercise[])
          : currentContent.exercises,
      mcqQuestions: normalizeMcqQuestions(
        Array.isArray(record.mcqQuestions) && record.mcqQuestions.length > 0
          ? (record.mcqQuestions as MCQQuestion[])
          : currentContent.mcqQuestions,
        Array.isArray(record.modules) && record.modules.length === 7
          ? (record.modules as SkillModule[])
          : currentContent.modules
      ),
      writtenQuestions: normalizeWrittenQuestions(
        Array.isArray(record.writtenQuestions) && record.writtenQuestions.length > 0
          ? (record.writtenQuestions as WrittenQuestion[])
          : currentContent.writtenQuestions,
        Array.isArray(record.modules) && record.modules.length === 7
          ? (record.modules as SkillModule[])
          : currentContent.modules
      ),
      practicalTasks:
        Array.isArray(record.practicalTasks) && record.practicalTasks.length > 0
          ? (record.practicalTasks as PracticalExamTask[])
          : currentContent.practicalTasks,
      libraryMedia: sanitizeLibraryMediaUrls(
        Array.isArray(record.libraryMedia)
          ? (record.libraryMedia as LibraryMediaItem[])
          : currentContent.libraryMedia || []
      ),
    };
    return {
      version,
      updatedAt: typeof record.updatedAt === 'string' ? record.updatedAt : undefined,
      releaseNotes: notes,
      packagePayload: {
        schemaVersion: 1,
        scope: 'content_update',
        appVersion: version,
        releaseNotes: notes,
        is_device_owner: false,
        exportedAt:
          typeof record.updatedAt === 'string' ? record.updatedAt : new Date().toISOString(),
        content: mergedContent,
      },
    };
  }

  // Case 4: RemoteVersionInfo manifest only (or remoteHtmlUrl-only directive)
  if (
    (typeof record.version === 'string' && /^\d+\.\d+/.test(record.version)) ||
    extractedRemoteHtml.remoteHtmlUrl
  ) {
    return {
      version:
        typeof record.version === 'string' && /^\d+\.\d+/.test(record.version)
          ? record.version
          : extractedRemoteHtml.remoteHtmlVersion || getEffectiveAppVersion(),
      updatedAt:
        typeof record.releaseDate === 'string'
          ? record.releaseDate
          : extractedRemoteHtml.remoteHtmlUpdatedAt,
      releaseNotes: normalizeReleaseNotes(record.notes as string[] | undefined),
      directManifestNotes: normalizeReleaseNotes(record.notes as string[] | undefined),
      ...extractedRemoteHtml,
    };
  }

  return null;
}

export async function publishCloudUpdateToJsonBin(
  content: CustomContentStore,
  options?: {
    targetVersion?: string;
    releaseNotes?: string;
    githubPagesUrl?: string;
  }
): Promise<{
  ok: boolean;
  message: string;
  newVersion?: string;
  previousVersion?: string;
  payloadBytes?: number;
  savedGithubPagesUrl?: string;
}> {
  if (!volatileAdminWriteKey) {
    return {
      ok: false,
      message:
        'کلید امنیتی انتشار فقط پس از ورود به تنظیمات پیشرفته در حافظه فعال می‌شود. لطفاً بخش تنظیمات و انتشار محتوا را دوباره باز کنید.',
    };
  }

  let validatedGithubPagesUrl: string | undefined;
  if (options?.githubPagesUrl !== undefined) {
    const ghCheck = validateRemoteHtmlUrl(options.githubPagesUrl);
    if (!ghCheck.valid) {
      return {
        ok: false,
        message: ghCheck.error || 'آدرس لینک GitHub Pages معتبر نیست.',
      };
    }
    validatedGithubPagesUrl = ghCheck.normalizedUrl;
  }

  const previousVersion = getEffectiveAppVersion();
  const payload = buildCloudPatchPayload(content, {
    ...options,
    githubPagesUrl: validatedGithubPagesUrl,
  });
  const jsonBody = JSON.stringify(payload);
  const payloadBytes =
    typeof Blob !== 'undefined' ? new Blob([jsonBody]).size : jsonBody.length;

  if (payloadBytes > 95 * 1024) {
    return {
      ok: false,
      message: `حجم بسته ابری (${Math.round(payloadBytes / 1024)} کیلوبایت) نزدیک به سقف ۱۰۰ کیلوبایت سرور رایگان JSONBin است. لطفاً متن‌های بسیار طولانی درس‌ها را کوتاه‌تر کنید یا از خروجی کامل HTML/JSON استفاده نمایید.`,
    };
  }

  try {
    const res = await fetch(JSONBIN_BIN_URL, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'X-Master-Key': volatileAdminWriteKey,
      },
      body: jsonBody,
    });

    if (!res.ok) {
      let detail = '';
      try {
        const errJson = (await res.json()) as { message?: string };
        detail = errJson?.message ? ` (${errJson.message})` : '';
      } catch {
        // ignore JSON parse error
      }
      if (res.status === 401 || res.status === 403) {
        return {
          ok: false,
          message: `خطای احراز هویت سرور JSONBin (کد ${res.status})${detail}. لطفاً صحت کلید امنیتی را بررسی کنید.`,
        };
      }
      if (res.status === 413 || res.status === 400) {
        return {
          ok: false,
          message: `حجم بسته (${Math.round(payloadBytes / 1024)} کیلوبایت) یا ساختار آن توسط سرور پذیرفته نشد${detail}.`,
        };
      }
      return {
        ok: false,
        message: `انتشار روی سرور با خطای HTTP ${res.status} متوقف شد${detail}.`,
      };
    }

    const effectiveGhUrl = payload.githubPagesUrl || payload.remoteHtmlUrl || undefined;
    const updatedContent: CustomContentStore = {
      ...content,
      seedVersion: payload.version,
      config: {
        ...content.config,
        remoteHtmlUrl: effectiveGhUrl,
        remoteHtmlVersion: effectiveGhUrl ? payload.version : undefined,
      },
      mcqQuestions: getMergedMcqBank(content.mcqQuestions, content.modules),
      writtenQuestions: getMergedWrittenBank(content.writtenQuestions, content.modules),
    };
    saveContentStore(updatedContent);
    recordPublishedVersionMetadata(
      payload.version,
      updatedContent,
      options?.releaseNotes,
      payload.timestamp
    );

    return {
      ok: true,
      message: effectiveGhUrl
        ? 'به‌روزرسانی محتوایی و لینک نسخه کامل GitHub Pages با موفقیت روی سرور JSONBin منتشر شدند'
        : 'به‌روزرسانی با موفقیت روی سرور منتشر شد',
      newVersion: payload.version,
      previousVersion,
      payloadBytes,
      savedGithubPagesUrl: effectiveGhUrl,
    };
  } catch {
    return {
      ok: false,
      message:
        'اتصال به سرور ابری JSONBin برقرار نشد. لطفاً اتصال اینترنت دستگاه خود را بررسی کرده و دوباره تلاش کنید.',
    };
  }
}

export async function publishRemoteHtmlUrlToJsonBin(
  rawRemoteHtmlUrl: string,
  options?: {
    targetVersion?: string;
    releaseNotes?: string;
    content?: CustomContentStore;
  }
): Promise<{
  ok: boolean;
  message: string;
  remoteHtmlUrl?: string;
  remoteHtmlVersion?: string;
  remoteHtmlTimestamp?: number;
}> {
  if (!volatileAdminWriteKey) {
    return {
      ok: false,
      message:
        'کلید امنیتی انتشار فقط پس از ورود به پنل مخفی مالک با رمز عبور در حافظه فعال می‌شود.',
    };
  }

  const check = validateRemoteHtmlUrl(rawRemoteHtmlUrl);
  if (!check.valid) {
    return {
      ok: false,
      message: check.error || 'آدرس فایل index.html معتبر نیست.',
    };
  }

  const normalizedUrl = check.normalizedUrl;
  const nowTs = Date.now();
  const nowIso = new Date(nowTs).toISOString();
  const effectiveVersion =
    options?.targetVersion?.trim() && /^\d+\.\d+(\.\d+)?$/.test(options.targetVersion.trim())
      ? options.targetVersion.trim()
      : bumpVersionString(getEffectiveAppVersion());

  // Fetch existing JSONBin record so all existing lessons, videos, and questions are 100% preserved
  let baseRecord: Record<string, unknown> | null = null;
  try {
    const existingRes = await fetch(JSONBIN_LATEST_URL, {
      method: 'GET',
      cache: 'no-store',
      headers: {
        'X-Access-Key': READ_ACCESS_KEY,
      },
    });
    if (existingRes.ok) {
      const existingJson = (await existingRes.json()) as { record?: unknown };
      const rawCandidate =
        existingJson && typeof existingJson === 'object' && 'record' in existingJson
          ? existingJson.record
          : existingJson;
      if (rawCandidate && typeof rawCandidate === 'object' && !Array.isArray(rawCandidate)) {
        baseRecord = { ...(rawCandidate as Record<string, unknown>) };
      }
    }
  } catch {
    // fallback to building a fresh payload below if read fails
  }

  const currentContent = options?.content || loadContentStore();
  const updatedPayload: Record<string, unknown> = baseRecord
    ? { ...baseRecord }
    : (buildCloudPatchPayload(currentContent, {
        targetVersion: effectiveVersion,
        releaseNotes: options?.releaseNotes,
      }) as unknown as Record<string, unknown>);

  if (normalizedUrl) {
    updatedPayload.githubPagesUrl = normalizedUrl;
    updatedPayload.remoteHtmlUrl = normalizedUrl;
    updatedPayload.remoteHtmlVersion = effectiveVersion;
    updatedPayload.remoteHtmlUpdatedAt = nowIso;
    updatedPayload.remoteHtmlTimestamp = nowTs;
  } else {
    delete updatedPayload.githubPagesUrl;
    delete updatedPayload.remoteHtmlUrl;
    delete updatedPayload.remoteHtmlVersion;
    delete updatedPayload.remoteHtmlUpdatedAt;
    delete updatedPayload.remoteHtmlTimestamp;
  }

  if (
    updatedPayload.config &&
    typeof updatedPayload.config === 'object' &&
    !Array.isArray(updatedPayload.config)
  ) {
    const safeCfg = { ...(updatedPayload.config as Record<string, unknown>) };
    delete safeCfg.adminPasscodeHash;
    if (normalizedUrl) {
      safeCfg.remoteHtmlUrl = normalizedUrl;
      safeCfg.remoteHtmlVersion = effectiveVersion;
    } else {
      delete safeCfg.remoteHtmlUrl;
      delete safeCfg.remoteHtmlVersion;
    }
    updatedPayload.config = safeCfg;
  }

  const jsonBody = JSON.stringify(updatedPayload);
  const payloadBytes =
    typeof Blob !== 'undefined' ? new Blob([jsonBody]).size : jsonBody.length;
  if (payloadBytes > 95 * 1024) {
    return {
      ok: false,
      message: `حجم بسته ابری (${Math.round(payloadBytes / 1024)} کیلوبایت) نزدیک به سقف ۱۰۰ کیلوبایت JSONBin است.`,
    };
  }

  try {
    const res = await fetch(JSONBIN_BIN_URL, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'X-Master-Key': volatileAdminWriteKey,
      },
      body: jsonBody,
    });

    if (!res.ok) {
      return {
        ok: false,
        message: `ارسال دستور آپدیت کلی به سرور JSONBin با خطای HTTP ${res.status} متوقف شد.`,
      };
    }

    const updatedLocalContent: CustomContentStore = {
      ...currentContent,
      config: {
        ...currentContent.config,
        remoteHtmlUrl: normalizedUrl || undefined,
        remoteHtmlVersion: normalizedUrl ? effectiveVersion : undefined,
      },
    };
    saveContentStore(updatedLocalContent);

    return {
      ok: true,
      message: normalizedUrl
        ? '🚀 دستور آپدیت کلی ظاهر و ساختار با موفقیت در سرور JSONBin ثبت شد و در گوشی مهارت‌جویان اعمال خواهد شد.'
        : 'لینک آپدیت کلی (remoteHtmlUrl) با موفقیت از سرور حذف و غیرفعال شد.',
      remoteHtmlUrl: normalizedUrl || undefined,
      remoteHtmlVersion: normalizedUrl ? effectiveVersion : undefined,
      remoteHtmlTimestamp: nowTs,
    };
  } catch {
    return {
      ok: false,
      message: 'اتصال به سرور ابری JSONBin برقرار نشد. لطفاً اینترنت را بررسی کرده و دوباره تلاش کنید.',
    };
  }
}

export async function fetchCloudUpdateFromJsonBin(options?: {
  customUrl?: string;
}): Promise<{
  ok: boolean;
  hasNewer: boolean;
  currentVersion: string;
  remoteVersion?: string;
  remoteTimestamp?: number;
  releaseDate?: string;
  notes?: string[];
  packagePayload?: FamilyBackupPayload;
  remoteHtmlUrl?: string;
  remoteHtmlVersion?: string;
  remoteHtmlUpdatedAt?: string;
  remoteHtmlTimestamp?: number;
  errorStatus?: number;
  errorMessage?: string;
}> {
  const currentVersion = getEffectiveAppVersion();
  const rawTarget = options?.customUrl?.trim() || JSONBIN_LATEST_URL;
  const targetUrl =
    rawTarget === JSONBIN_BIN_URL || rawTarget === `${JSONBIN_BIN_URL}/`
      ? JSONBIN_LATEST_URL
      : rawTarget;
  const isJsonBin = targetUrl.includes('api.jsonbin.io');

  const headers: Record<string, string> = {};
  if (isJsonBin) {
    headers['X-Access-Key'] = READ_ACCESS_KEY;
  }

  try {
    const res = await fetch(targetUrl, {
      method: 'GET',
      cache: 'no-store',
      headers,
    });

    if (!res.ok) {
      if (res.status === 401 || res.status === 403) {
        return {
          ok: false,
          hasNewer: false,
          currentVersion,
          errorStatus: res.status,
          errorMessage:
            'دسترسی خواندن از مخزن ابری مسدود است (401). وضعیت Bin در JSONBin.io باید روی Public باشد یا کلید فقط-خواندنی Access Key معتبر تنظیم گردد.',
        };
      }
      return {
        ok: false,
        hasNewer: false,
        currentVersion,
        errorStatus: res.status,
        errorMessage: `خطا در دریافت اطلاعات از سرور ابری (کد ${res.status}).`,
      };
    }

    const rawJson = (await res.json()) as unknown;
    const currentContent = loadContentStore();
    const resolved = resolveCloudRecordToContentPackage(rawJson, currentContent);
    if (!resolved) {
      return {
        ok: false,
        hasNewer: false,
        currentVersion,
        errorMessage: 'ساختار داده دریافتی از سرور ابری معتبر نیست.',
      };
    }

    const localSyncedTs = getCloudSyncedTimestamp();
    const hasNewer = Boolean(
      (resolved.version && compareSemver(resolved.version, currentVersion) > 0) ||
        (resolved.timestamp && resolved.timestamp > localSyncedTs)
    );

    return {
      ok: true,
      hasNewer,
      currentVersion,
      remoteVersion: resolved.version,
      remoteTimestamp: resolved.timestamp,
      releaseDate: resolved.updatedAt,
      notes: resolved.releaseNotes,
      packagePayload: resolved.packagePayload,
      remoteHtmlUrl: resolved.remoteHtmlUrl,
      remoteHtmlVersion: resolved.remoteHtmlVersion,
      remoteHtmlUpdatedAt: resolved.remoteHtmlUpdatedAt,
      remoteHtmlTimestamp: resolved.remoteHtmlTimestamp,
    };
  } catch {
    return {
      ok: false,
      hasNewer: false,
      currentVersion,
      errorMessage:
        'امکان اتصال به سرور به‌روزرسانی در این لحظه وجود ندارد؛ لطفاً اتصال اینترنت را بررسی کنید.',
    };
  }
}
