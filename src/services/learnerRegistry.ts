import { AVATAR_PRESETS, getCachedAvatarDataUrl } from '../utils/assets';
import { safeStorage } from '../utils/safeStorage';

export const LEARNER_REGISTRY_BIN_ID = '6b2d786a20bef432c743d20b';
export const LEARNER_REGISTRY_URL = `https://api.jsonbin.io/v3/b/${LEARNER_REGISTRY_BIN_ID}`;
export const LEARNER_REGISTRY_LATEST_URL = `${LEARNER_REGISTRY_URL}/latest`;
export const LEARNER_REGISTRY_ACCESS_KEY =
  '$2a$10$y96Lg1xBMQTWAtbw81unT.kTIdx7iF3BNV9RFsGEJHQZMwpDamBLG';

const DEVICE_ID_STORAGE_KEY = 'icdl_device_id_v1';
const LAST_SYNC_STATUS_KEY = 'icdl_learner_registry_last_status_v1';
const LAST_REAL_NAME_STORAGE_KEY = 'icdl_last_real_learner_name_v1';
const LAST_VISIT_DATE_STORAGE_KEY = 'icdl_last_visit_date_v1';
const PROFILES_STORAGE_KEY = 'icdl_family_v1_profiles';
const ACTIVE_PROFILE_STORAGE_KEY = 'icdl_family_v1_active_profile';
const DEFAULT_PLACEHOLDER_NAME = 'مهارت‌جو';

// Target 72x72 JPEG q=0.6 (~1.5-2.8 KB binary); step down quality only if an unusually detailed photo is too large
const MAX_AVATAR_BINARY_BYTES = 4500;

let countedVisitThisSession = false;

/**
 * Strictly minimal entry stored in JSONBin v3:
 * { deviceId, name, avatar, lastSeen }
 * Zero scores, lesson progress, notes, exam attempts, PINs, or dashboard data.
 */
export interface CloudLearnerEntry {
  deviceId: string;
  name: string;
  avatar: string;
  lastSeen: string;
}

export interface LearnerSyncStatus {
  ok: boolean;
  step: 'IDLE' | 'GET' | 'PUT' | 'NETWORK' | 'OFFLINE';
  httpStatus?: number;
  message: string;
  at: string;
}

interface StoredProfileSnapshot {
  name?: string;
  avatarId?: string;
  avatarDataUrl?: string;
}

let inFlightSync: Promise<LearnerSyncStatus | null> | null = null;
let pendingForcedProfile: {
  profile: { name: string; avatarId?: string; avatarDataUrl?: string };
  force: boolean;
} | null = null;
let lastSessionSyncSig = '';

type StatusListener = (status: LearnerSyncStatus) => void;
const statusListeners = new Set<StatusListener>();

export function subscribeLearnerSyncStatus(listener: StatusListener): () => void {
  statusListeners.add(listener);
  return () => {
    statusListeners.delete(listener);
  };
}

export function getLastLearnerSyncStatus(): LearnerSyncStatus | null {
  try {
    const raw = safeStorage.getItem(LAST_SYNC_STATUS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LearnerSyncStatus>;
    if (typeof parsed.ok === 'boolean' && typeof parsed.message === 'string' && typeof parsed.at === 'string') {
      return {
        ok: parsed.ok,
        step: parsed.step || 'IDLE',
        ...(typeof parsed.httpStatus === 'number' ? { httpStatus: parsed.httpStatus } : {}),
        message: parsed.message,
        at: parsed.at,
      };
    }
    return null;
  } catch {
    return null;
  }
}

function recordSyncStatus(status: LearnerSyncStatus): void {
  try {
    safeStorage.setItem(LAST_SYNC_STATUS_KEY, JSON.stringify(status));
  } catch {
    // ignore storage quota failures
  }
  statusListeners.forEach((fn) => {
    try {
      fn(status);
    } catch {
      // ignore listener errors
    }
  });
}

function isRealCustomName(name: string | undefined | null): boolean {
  const clean = (name || '').trim();
  return clean.length > 0 && clean !== DEFAULT_PLACEHOLDER_NAME;
}

function readRememberedRealName(): string {
  try {
    const saved = (safeStorage.getItem(LAST_REAL_NAME_STORAGE_KEY) || '').trim();
    return isRealCustomName(saved) ? saved : '';
  } catch {
    return '';
  }
}

function writeRememberedRealName(name: string): void {
  const clean = name.trim();
  if (!isRealCustomName(clean)) return;
  try {
    safeStorage.setItem(LAST_REAL_NAME_STORAGE_KEY, clean.slice(0, 80));
  } catch {
    // ignore storage quota failures
  }
}

function readActiveProfileFromStorage(): StoredProfileSnapshot | null {
  try {
    const rawProfiles = safeStorage.getItem(PROFILES_STORAGE_KEY);
    if (!rawProfiles) return null;
    const parsed = JSON.parse(rawProfiles);
    if (!Array.isArray(parsed) || parsed.length === 0) return null;
    const activeId = safeStorage.getItem(ACTIVE_PROFILE_STORAGE_KEY);
    const chosen =
      (activeId ? parsed.find((p) => p && typeof p === 'object' && p.id === activeId) : null) ||
      parsed[0];
    if (!chosen || typeof chosen !== 'object') return null;
    const obj = chosen as Record<string, unknown>;
    return {
      name: typeof obj.name === 'string' ? obj.name.trim() : undefined,
      avatarId: typeof obj.avatarId === 'string' ? obj.avatarId : undefined,
      avatarDataUrl: typeof obj.avatarDataUrl === 'string' ? obj.avatarDataUrl : undefined,
    };
  } catch {
    return null;
  }
}

export function getOrCreateDeviceId(): string {
  try {
    const existing = safeStorage.getItem(DEVICE_ID_STORAGE_KEY);
    if (existing && typeof existing === 'string' && existing.trim().length >= 8) {
      return existing.trim();
    }
    const created = `dev_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
    safeStorage.setItem(DEVICE_ID_STORAGE_KEY, created);
    return created;
  } catch {
    return `dev_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  }
}

function estimateDataUrlBytes(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) return dataUrl.length;
  const base64Len = dataUrl.length - commaIdx - 1;
  return Math.ceil((base64Len * 3) / 4);
}

function isSafeAvatarUrl(raw: unknown): raw is string {
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('data:image/jpeg;base64,')) return true;
  if (trimmed.startsWith('data:image/png;base64,')) return true;
  if (trimmed.startsWith('data:image/webp;base64,')) return true;
  if (trimmed.startsWith('data:image/svg+xml;base64,')) return true;
  if (trimmed.startsWith('https://')) return true;
  return false;
}

function sanitizeLearnerEntry(raw: unknown): CloudLearnerEntry | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const deviceId = typeof obj.deviceId === 'string' ? obj.deviceId.trim() : '';
  const name = typeof obj.name === 'string' ? obj.name.trim() : '';
  if (!deviceId || !name) return null;

  const lastSeen =
    typeof obj.lastSeen === 'string' && obj.lastSeen.trim()
      ? obj.lastSeen.trim()
      : new Date().toISOString();

  const avatar = isSafeAvatarUrl(obj.avatar) ? obj.avatar.trim() : '';

  return {
    deviceId: deviceId.slice(0, 80),
    name: name.slice(0, 80),
    avatar,
    lastSeen,
  };
}

/**
 * Merges two entries belonging to the same deviceId so every device has strictly ONE card.
 * Never lets the default placeholder name overwrite a previously saved real name,
 * and preserves the newest non-empty valid avatar.
 */
function mergeSameDeviceEntries(existing: CloudLearnerEntry, incoming: CloudLearnerEntry): CloudLearnerEntry {
  const existingTs = Date.parse(existing.lastSeen) || 0;
  const incomingTs = Date.parse(incoming.lastSeen) || 0;
  const newer = incomingTs >= existingTs ? incoming : existing;
  const older = incomingTs >= existingTs ? existing : incoming;

  let mergedName = newer.name;
  if (!isRealCustomName(newer.name) && isRealCustomName(older.name)) {
    mergedName = older.name;
  }

  const mergedAvatar = newer.avatar || older.avatar || '';
  const mergedLastSeen = newer.lastSeen || older.lastSeen || new Date().toISOString();

  return {
    deviceId: newer.deviceId,
    name: mergedName.slice(0, 80),
    avatar: mergedAvatar,
    lastSeen: mergedLastSeen,
  };
}

function deduplicateUsersByDevice(list: CloudLearnerEntry[]): CloudLearnerEntry[] {
  const map = new Map<string, CloudLearnerEntry>();
  for (const entry of list) {
    const prev = map.get(entry.deviceId);
    if (!prev) {
      map.set(entry.deviceId, entry);
    } else {
      map.set(entry.deviceId, mergeSameDeviceEntries(prev, entry));
    }
  }
  return Array.from(map.values()).sort((a, b) => (Date.parse(b.lastSeen) || 0) - (Date.parse(a.lastSeen) || 0));
}

function getTodayDateKey(): string {
  try {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

function shouldIncrementVisitToday(): boolean {
  if (countedVisitThisSession) return false;
  try {
    const last = safeStorage.getItem(LAST_VISIT_DATE_STORAGE_KEY);
    return last !== getTodayDateKey();
  } catch {
    return true;
  }
}

function markVisitCountedToday(): void {
  countedVisitThisSession = true;
  try {
    safeStorage.setItem(LAST_VISIT_DATE_STORAGE_KEY, getTodayDateKey());
  } catch {
    // ignore storage quota failures
  }
}

function extractRegistryPayload(data: unknown): { users: CloudLearnerEntry[]; totalVisits: number } {
  const root =
    data && typeof data === 'object'
      ? (data as { record?: { users?: unknown; totalVisits?: unknown }; users?: unknown; totalVisits?: unknown })
      : null;
  const rawUsers = root?.record?.users || root?.users || [];
  const list: CloudLearnerEntry[] = [];
  if (Array.isArray(rawUsers)) {
    for (const item of rawUsers) {
      const clean = sanitizeLearnerEntry(item);
      if (clean) list.push(clean);
    }
  }
  const users = deduplicateUsersByDevice(list);
  const rawVisits = Number(root?.record?.totalVisits ?? root?.totalVisits ?? 0);
  const totalVisits = Number.isFinite(rawVisits) && rawVisits >= users.length ? Math.floor(rawVisits) : users.length;
  return { users, totalVisits };
}

async function readResponseErrorDetail(res: Response): Promise<string> {
  try {
    const text = (await res.text()).trim();
    if (!text) return res.statusText || 'پاسخ خالی از سرور';
    try {
      const parsed = JSON.parse(text) as { message?: unknown; error?: unknown };
      if (typeof parsed.message === 'string' && parsed.message.trim()) {
        return parsed.message.trim();
      }
      if (typeof parsed.error === 'string' && parsed.error.trim()) {
        return parsed.error.trim();
      }
    } catch {
      // plain text fallback
    }
    return text.slice(0, 220);
  } catch {
    return res.statusText || 'عدم امکان خواندن متن خطا';
  }
}

function isSvgSource(src: string): boolean {
  const lower = src.toLowerCase();
  return (
    lower.startsWith('data:image/svg+xml') ||
    lower.includes('.svg') ||
    lower.includes('api.dicebear.com/')
  );
}

function normalizeSvgDimensions(svgText: string, size: number): string {
  const match = svgText.match(/<svg\b[^>]*>/i);
  if (!match) return svgText;
  let openTag = match[0];

  // Ensure explicit pixel width/height attributes so canvas draws the entire SVG uniformly (never a tiny corner)
  if (/\bwidth\s*=/i.test(openTag)) {
    openTag = openTag.replace(/\bwidth\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/i, `width="${size}"`);
  } else {
    openTag = openTag.replace(/<svg\b/i, `<svg width="${size}"`);
  }
  if (/\bheight\s*=/i.test(openTag)) {
    openTag = openTag.replace(/\bheight\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/i, `height="${size}"`);
  } else {
    openTag = openTag.replace(/<svg\b/i, `<svg height="${size}"`);
  }
  if (!/\bpreserveAspectRatio\s*=/i.test(openTag)) {
    openTag = openTag.replace(/<svg\b/i, '<svg preserveAspectRatio="xMidYMid meet"');
  }

  return svgText.replace(match[0], openTag);
}

function utf8ToBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function decodeSvgDataUrl(dataUrl: string): string | null {
  try {
    const commaIdx = dataUrl.indexOf(',');
    if (commaIdx === -1) return null;
    const header = dataUrl.slice(0, commaIdx).toLowerCase();
    const body = dataUrl.slice(commaIdx + 1);
    if (header.includes(';base64')) {
      const binary = atob(body);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      return new TextDecoder('utf-8').decode(bytes);
    }
    return decodeURIComponent(body);
  } catch {
    return null;
  }
}

async function prepareSvgSourceWithExplicitSize(src: string, size: number): Promise<string> {
  if (src.toLowerCase().startsWith('data:image/svg+xml')) {
    const decoded = decodeSvgDataUrl(src);
    if (decoded && decoded.includes('<svg')) {
      const fixed = normalizeSvgDimensions(decoded, size);
      return `data:image/svg+xml;base64,${utf8ToBase64(fixed)}`;
    }
    return src;
  }
  if (src.startsWith('https://')) {
    try {
      const res = await fetch(src, { mode: 'cors', cache: 'force-cache' });
      if (res.ok) {
        const svgText = await res.text();
        if (svgText.includes('<svg')) {
          const fixed = normalizeSvgDimensions(svgText, size);
          return `data:image/svg+xml;base64,${utf8ToBase64(fixed)}`;
        }
      }
    } catch {
      // Fallback to direct URL if fetch is blocked
    }
  }
  return src;
}

function loadImage(src: string, crossOriginAnonymous: boolean, explicitSize?: number): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = explicitSize ? new Image(explicitSize, explicitSize) : new Image();
    if (explicitSize) {
      img.width = explicitSize;
      img.height = explicitSize;
    }
    if (crossOriginAnonymous && !src.startsWith('data:')) {
      img.crossOrigin = 'anonymous';
    }
    const timer = setTimeout(() => {
      reject(new Error('image_load_timeout'));
    }, 4500);
    img.onload = () => {
      clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      clearTimeout(timer);
      reject(new Error('image_load_error'));
    };
    img.src = src;
  });
}

function renderAvatarToJpeg(img: HTMLImageElement, size: number, quality: number, isSvg: boolean): string {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // White background avoids black artifacts when converting transparent PNG/SVG to JPEG
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, size, size);

  if (isSvg) {
    // Draw the complete SVG filling the full 72x72 canvas — never slice a corner
    ctx.drawImage(img, 0, 0, size, size);
  } else {
    const nw = img.naturalWidth || img.width || size;
    const nh = img.naturalHeight || img.height || size;
    const minSide = Math.max(1, Math.min(nw, nh));
    const sx = Math.floor((nw - minSide) / 2);
    const sy = Math.floor((nh - minSide) / 2);
    ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
  }

  const out = canvas.toDataURL('image/jpeg', quality);
  return out.startsWith('data:image/jpeg;base64,') ? out : '';
}

/**
 * Waits for img.onload, ensures explicit width/height for SVG sources (drawing the full SVG cleanly),
 * performs square center-crop for raster images using naturalWidth/naturalHeight,
 * and exports a 72x72 JPEG with quality 0.6. Returns '' cleanly if loading/CORS/canvas fails
 * so the learner's real name is ALWAYS registered without crashing.
 */
export async function compressAvatarForCloud(input: {
  avatarDataUrl?: string;
  avatarId?: string;
}): Promise<string> {
  if (typeof document === 'undefined') return '';

  let sourceUrl = '';
  if (input.avatarDataUrl && input.avatarDataUrl.startsWith('data:image/')) {
    sourceUrl = input.avatarDataUrl;
  } else if (input.avatarId) {
    const preset = AVATAR_PRESETS.find((p) => p.id === input.avatarId);
    if (preset) {
      sourceUrl = getCachedAvatarDataUrl(preset) || preset.avatarUrl;
    }
  }

  if (!sourceUrl) return '';

  const svg = isSvgSource(sourceUrl);
  try {
    const preparedUrl = svg ? await prepareSvgSourceWithExplicitSize(sourceUrl, 72) : sourceUrl;
    const img = await loadImage(preparedUrl, true, svg ? 72 : undefined);
    const attempts: Array<{ size: number; quality: number }> = [
      { size: 72, quality: 0.6 },
      { size: 72, quality: 0.5 },
      { size: 64, quality: 0.45 },
    ];
    let lastValid = '';
    for (const attempt of attempts) {
      try {
        const candidate = renderAvatarToJpeg(img, attempt.size, attempt.quality, svg);
        if (!candidate) continue;
        lastValid = candidate;
        if (estimateDataUrlBytes(candidate) <= MAX_AVATAR_BINARY_BYTES) {
          return candidate;
        }
      } catch {
        // Canvas tainted or JPEG conversion failed — fall through and register name without avatar
        return '';
      }
    }
    return lastValid && estimateDataUrlBytes(lastValid) <= 6500 ? lastValid : '';
  } catch {
    return '';
  }
}

function quickSig(deviceId: string, name: string, avatar: string): string {
  return `${deviceId}|${name}|${avatar.length}:${avatar.slice(-24)}`;
}

export async function fetchRegisteredLearners(): Promise<{
  ok: boolean;
  users: CloudLearnerEntry[];
  totalVisits: number;
  httpStatus?: number;
  error?: string;
}> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return {
      ok: false,
      users: [],
      totalVisits: 0,
      error: 'آفلاین: دستگاه به اینترنت متصل نیست.',
    };
  }

  try {
    const res = await fetch(`${LEARNER_REGISTRY_LATEST_URL}?t=${Date.now()}`, {
      method: 'GET',
      cache: 'no-store',
      headers: {
        'X-Access-Key': LEARNER_REGISTRY_ACCESS_KEY,
      },
    });
    if (!res.ok) {
      const detail = await readResponseErrorDetail(res);
      return {
        ok: false,
        users: [],
        totalVisits: 0,
        httpStatus: res.status,
        error: `HTTP ${res.status}: ${detail}`,
      };
    }
    const data = await res.json();
    const { users, totalVisits } = extractRegistryPayload(data);
    return { ok: true, users, totalVisits, httpStatus: res.status };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err || 'Network error');
    return {
      ok: false,
      users: [],
      totalVisits: 0,
      error: `خطای شبکه در GET: ${msg}`,
    };
  }
}

/**
 * Registers or updates strictly ONLY { deviceId, name, avatar, lastSeen } in JSONBin v3.
 * Reads real active profile name/avatar from state + localStorage, never overwrites a saved
 * real name with the default placeholder «مهارت‌جو», merges duplicate entries for the same
 * deviceId, and NEVER sends scores, lesson progress, notes, PINs, or dashboard data.
 */
export async function syncLearnerToCloudRegistry(
  profile: { name: string; avatarId?: string; avatarDataUrl?: string },
  options?: { force?: boolean }
): Promise<LearnerSyncStatus | null> {
  if (typeof window === 'undefined') return null;

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    const offlineStatus: LearnerSyncStatus = {
      ok: false,
      step: 'OFFLINE',
      message: 'آفلاین: اینترنت دستگاه قطع است و ثبت ابری انجام نشد.',
      at: new Date().toISOString(),
    };
    recordSyncStatus(offlineStatus);
    return offlineStatus;
  }

  // If a sync is already running, queue the latest forced update so name/avatar edits are never lost
  if (inFlightSync) {
    if (options?.force) {
      pendingForcedProfile = { profile: { ...profile }, force: true };
    }
    return inFlightSync;
  }

  const execute = async (
    targetProfile: { name: string; avatarId?: string; avatarDataUrl?: string },
    force: boolean
  ): Promise<LearnerSyncStatus | null> => {
    const storedProfile = readActiveProfileFromStorage();
    const incomingName = (targetProfile.name || '').trim();
    const storedName = (storedProfile?.name || '').trim();
    const rememberedName = readRememberedRealName();

    // Always prefer the real custom name over default placeholder «مهارت‌جو»
    let resolvedName = DEFAULT_PLACEHOLDER_NAME;
    if (isRealCustomName(incomingName)) {
      resolvedName = incomingName;
      writeRememberedRealName(resolvedName);
    } else if (isRealCustomName(storedName)) {
      resolvedName = storedName;
      writeRememberedRealName(resolvedName);
    } else if (rememberedName) {
      resolvedName = rememberedName;
    } else if (incomingName) {
      resolvedName = incomingName;
    }

    const effectiveAvatarDataUrl =
      targetProfile.avatarDataUrl !== undefined
        ? targetProfile.avatarDataUrl
        : storedProfile?.avatarDataUrl;
    const effectiveAvatarId = targetProfile.avatarId || storedProfile?.avatarId;
    const deviceId = getOrCreateDeviceId();

    try {
      let compressedAvatar = '';
      try {
        compressedAvatar = await compressAvatarForCloud({
          avatarDataUrl: effectiveAvatarDataUrl,
          avatarId: effectiveAvatarId,
        });
      } catch {
        compressedAvatar = '';
      }

      const shouldCountVisit = shouldIncrementVisitToday();
      const sig = quickSig(deviceId, resolvedName, compressedAvatar);
      if (!force && !shouldCountVisit && lastSessionSyncSig === sig) {
        return getLastLearnerSyncStatus();
      }

      const getRes = await fetch(`${LEARNER_REGISTRY_LATEST_URL}?t=${Date.now()}`, {
        method: 'GET',
        cache: 'no-store',
        headers: {
          'X-Access-Key': LEARNER_REGISTRY_ACCESS_KEY,
        },
      });
      if (!getRes.ok) {
        const detail = await readResponseErrorDetail(getRes);
        const status: LearnerSyncStatus = {
          ok: false,
          step: 'GET',
          httpStatus: getRes.status,
          message: `خطای GET (کد ${getRes.status}): ${detail}`,
          at: new Date().toISOString(),
        };
        recordSyncStatus(status);
        return status;
      }

      const currentData = await getRes.json().catch(() => ({}));
      const { users, totalVisits } = extractRegistryPayload(currentData);

      const nowIso = new Date().toISOString();
      const incomingEntry: CloudLearnerEntry = {
        deviceId,
        name: resolvedName.slice(0, 80),
        avatar: compressedAvatar,
        lastSeen: nowIso,
      };

      const existingIdx = users.findIndex((u) => u.deviceId === deviceId);
      if (existingIdx >= 0) {
        users[existingIdx] = mergeSameDeviceEntries(users[existingIdx], incomingEntry);
        if (isRealCustomName(users[existingIdx].name)) {
          writeRememberedRealName(users[existingIdx].name);
        }
      } else {
        users.push(incomingEntry);
      }

      // Final merge/deduplicate guarantee so every deviceId has strictly ONE card in { users }
      const mergedUsers = deduplicateUsersByDevice(users).slice(0, 500);
      const nextTotalVisits = Math.max(
        mergedUsers.length,
        totalVisits + (shouldCountVisit ? 1 : 0)
      );

      // Strictly minimal payload: { users: [{ deviceId, name, avatar, lastSeen }], totalVisits }
      const putRes = await fetch(LEARNER_REGISTRY_URL, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-Access-Key': LEARNER_REGISTRY_ACCESS_KEY,
        },
        body: JSON.stringify({ users: mergedUsers, totalVisits: nextTotalVisits }),
      });

      if (!putRes.ok) {
        const detail = await readResponseErrorDetail(putRes);
        const status: LearnerSyncStatus = {
          ok: false,
          step: 'PUT',
          httpStatus: putRes.status,
          message: `خطای PUT (کد ${putRes.status}): ${detail}`,
          at: new Date().toISOString(),
        };
        recordSyncStatus(status);
        return status;
      }

      if (shouldCountVisit) {
        markVisitCountedToday();
      }
      lastSessionSyncSig = sig;
      const savedMe = mergedUsers.find((u) => u.deviceId === deviceId) || incomingEntry;
      const okStatus: LearnerSyncStatus = {
        ok: true,
        step: 'PUT',
        httpStatus: putRes.status,
        message: savedMe.avatar
          ? `«${savedMe.name}» با آواتار ۷۲×۷۲ ذخیره شد.`
          : `«${savedMe.name}» (بدون آواتار) ذخیره شد.`,
        at: nowIso,
      };
      recordSyncStatus(okStatus);
      return okStatus;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err || 'Network error');
      const netStatus: LearnerSyncStatus = {
        ok: false,
        step: 'NETWORK',
        message: `خطای شبکه در ثبت کاربر: ${msg}`,
        at: new Date().toISOString(),
      };
      recordSyncStatus(netStatus);
      return netStatus;
    }
  };

  inFlightSync = execute(profile, Boolean(options?.force)).finally(async () => {
    inFlightSync = null;
    if (pendingForcedProfile) {
      const next = pendingForcedProfile;
      pendingForcedProfile = null;
      await syncLearnerToCloudRegistry(next.profile, { force: next.force });
    }
  });

  return inFlightSync;
}
