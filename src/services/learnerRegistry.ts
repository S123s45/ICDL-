import { AVATAR_PRESETS, getCachedAvatarDataUrl } from '../utils/assets';
import { safeStorage } from '../utils/safeStorage';

export const LEARNER_REGISTRY_BIN_ID = '6b2d786a20bef432c743d20b';
export const LEARNER_REGISTRY_URL = `https://api.jsonbin.io/v3/b/${LEARNER_REGISTRY_BIN_ID}`;
export const LEARNER_REGISTRY_LATEST_URL = `${LEARNER_REGISTRY_URL}/latest`;
export const LEARNER_REGISTRY_ACCESS_KEY =
  '$2a$10$y96Lg1xBMQTWAtbw81unT.kTIdx7iF3BNV9RFsGEJHQZMwpDamBLG';

const DEVICE_ID_STORAGE_KEY = 'icdl_device_id_v1';
const LAST_SYNC_STATUS_KEY = 'icdl_learner_registry_last_status_v1';
const MAX_AVATAR_BYTES = 3072; // strictly under 3 KB

export interface CloudLearnerEntry {
  deviceId: string;
  name: string;
  avatar: string;
  avatarId?: string;
  lastSeen: string;
}

export interface LearnerSyncStatus {
  ok: boolean;
  step: 'IDLE' | 'GET' | 'PUT' | 'NETWORK' | 'OFFLINE';
  httpStatus?: number;
  message: string;
  at: string;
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
  const avatarId =
    typeof obj.avatarId === 'string' && AVATAR_PRESETS.some((p) => p.id === obj.avatarId)
      ? obj.avatarId
      : undefined;

  return {
    deviceId: deviceId.slice(0, 80),
    name: name.slice(0, 80),
    avatar,
    ...(avatarId ? { avatarId } : {}),
    lastSeen,
  };
}

function extractUsersArray(data: unknown): CloudLearnerEntry[] {
  const root = data && typeof data === 'object' ? (data as { record?: { users?: unknown }; users?: unknown }) : null;
  const rawUsers = root?.record?.users || root?.users || [];
  if (!Array.isArray(rawUsers)) return [];
  const list: CloudLearnerEntry[] = [];
  for (const item of rawUsers) {
    const clean = sanitizeLearnerEntry(item);
    if (clean) list.push(clean);
  }
  return list;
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

function loadImage(src: string, crossOriginAnonymous: boolean): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (crossOriginAnonymous && !src.startsWith('data:')) {
      img.crossOrigin = 'anonymous';
    }
    const timer = setTimeout(() => {
      reject(new Error('image_load_timeout'));
    }, 3500);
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

function renderTinyJpeg(img: HTMLImageElement, size: number, quality: number): string {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // White background avoids dark/black transparency artifacts when converting PNG/SVG to JPEG
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, size, size);

  const w = img.naturalWidth || img.width || size;
  const h = img.naturalHeight || img.height || size;
  const minSide = Math.max(1, Math.min(w, h));
  const sx = (w - minSide) / 2;
  const sy = (h - minSide) / 2;
  ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

  const out = canvas.toDataURL('image/jpeg', quality);
  return out.startsWith('data:image/jpeg;base64,') ? out : '';
}

/**
 * Compresses learner avatar on canvas to max 64x64 JPEG with quality 0.5 (strictly < 3 KB).
 * If image loading, CORS, or canvas export fails, returns '' cleanly so the user's name
 * is ALWAYS registered without an avatar.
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

  try {
    const img = await loadImage(sourceUrl, true);
    const attempts: Array<{ size: number; quality: number }> = [
      { size: 64, quality: 0.5 },
      { size: 56, quality: 0.45 },
      { size: 48, quality: 0.4 },
      { size: 40, quality: 0.35 },
    ];
    for (const attempt of attempts) {
      try {
        const candidate = renderTinyJpeg(img, attempt.size, attempt.quality);
        if (candidate && candidate.length < MAX_AVATAR_BYTES && estimateDataUrlBytes(candidate) < MAX_AVATAR_BYTES) {
          return candidate;
        }
      } catch {
        // Canvas tainted or JPEG conversion failed — fall through and register name without avatar
        return '';
      }
    }
    return '';
  } catch {
    return '';
  }
}

function quickSig(deviceId: string, name: string, avatarId: string, avatar: string): string {
  return `${deviceId}|${name}|${avatarId}|${avatar.length}:${avatar.slice(-24)}`;
}

export async function fetchRegisteredLearners(): Promise<{
  ok: boolean;
  users: CloudLearnerEntry[];
  httpStatus?: number;
  error?: string;
}> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return {
      ok: false,
      users: [],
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
        httpStatus: res.status,
        error: `HTTP ${res.status}: ${detail}`,
      };
    }
    const data = await res.json();
    const users = extractUsersArray(data).sort((a, b) => {
      const ta = Date.parse(a.lastSeen) || 0;
      const tb = Date.parse(b.lastSeen) || 0;
      return tb - ta;
    });
    return { ok: true, users, httpStatus: res.status };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err || 'Network error');
    return {
      ok: false,
      users: [],
      error: `خطای شبکه در GET: ${msg}`,
    };
  }
}

/**
 * Registers or updates ONLY the learner's deviceId, display name,
 * tiny compressed avatar (max 64x64 JPEG q=0.5, strictly < 3 KB, or '' on error),
 * optional preset avatarId, and lastSeen timestamp.
 * Strictly NEVER sends scores, progress, notes, exam attempts, PINs, or dashboard data.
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
    const cleanName = (targetProfile.name || '').trim() || 'مهارت‌جو';
    const deviceId = getOrCreateDeviceId();
    const avatarId =
      targetProfile.avatarId && AVATAR_PRESETS.some((p) => p.id === targetProfile.avatarId)
        ? targetProfile.avatarId
        : undefined;

    try {
      let compressedAvatar = '';
      try {
        compressedAvatar = await compressAvatarForCloud({
          avatarDataUrl: targetProfile.avatarDataUrl,
          avatarId,
        });
      } catch {
        compressedAvatar = '';
      }

      const sig = quickSig(deviceId, cleanName, avatarId || '', compressedAvatar);
      if (!force && lastSessionSyncSig === sig) {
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
      const users = extractUsersArray(currentData);

      const nowIso = new Date().toISOString();
      const nextEntry: CloudLearnerEntry = {
        deviceId,
        name: cleanName.slice(0, 80),
        avatar: compressedAvatar,
        ...(avatarId ? { avatarId } : {}),
        lastSeen: nowIso,
      };

      const existingIdx = users.findIndex((u) => u.deviceId === deviceId);
      if (existingIdx >= 0) {
        // Keep previous valid avatar only if compression failed and avatarId did not change
        if (!nextEntry.avatar && users[existingIdx].avatar && users[existingIdx].avatarId === nextEntry.avatarId) {
          nextEntry.avatar = users[existingIdx].avatar;
        }
        users[existingIdx] = nextEntry;
      } else {
        users.push(nextEntry);
      }

      // Keep registry compact and sorted newest-first (cap at 500 devices)
      users.sort((a, b) => (Date.parse(b.lastSeen) || 0) - (Date.parse(a.lastSeen) || 0));
      const trimmedUsers = users.slice(0, 500);

      const putRes = await fetch(LEARNER_REGISTRY_URL, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-Access-Key': LEARNER_REGISTRY_ACCESS_KEY,
        },
        body: JSON.stringify({ users: trimmedUsers }),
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

      lastSessionSyncSig = sig;
      const okStatus: LearnerSyncStatus = {
        ok: true,
        step: 'PUT',
        httpStatus: putRes.status,
        message: compressedAvatar
          ? 'نام و آواتار با موفقیت ثبت شد.'
          : 'نام کاربر (بدون آواتار) با موفقیت ثبت شد.',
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
