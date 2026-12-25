import { AVATAR_PRESETS, getCachedAvatarDataUrl } from '../utils/assets';
import { safeStorage } from '../utils/safeStorage';

export const LEARNER_REGISTRY_BIN_ID = '6b2d786a20bef432c743d20b';
export const LEARNER_REGISTRY_URL = `https://api.jsonbin.io/v3/b/${LEARNER_REGISTRY_BIN_ID}`;
export const LEARNER_REGISTRY_LATEST_URL = `${LEARNER_REGISTRY_URL}/latest`;
export const LEARNER_REGISTRY_ACCESS_KEY =
  '$2a$10$amNmQ/cce1Wb64fS60GKGex43uRSFNyH9TOxio7vKQ77wbyKzn.aC';

const DEVICE_ID_STORAGE_KEY = 'icdl_device_id_v1';
const LAST_SYNC_STORAGE_KEY = 'icdl_learner_registry_last_sig_v1';
const MAX_AVATAR_BYTES = 3072; // strictly under 3 KB
const DEDUPE_WINDOW_MS = 5 * 60 * 1000; // 5 minutes for identical unchanged syncs

export interface CloudLearnerEntry {
  deviceId: string;
  name: string;
  avatar: string;
  avatarId?: string;
  lastSeen: string;
}

interface LastSyncMeta {
  sig: string;
  ts: number;
}

let inFlightSync: Promise<void> | null = null;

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
 * Compresses learner avatar to a tiny JPEG (max 72x72, quality 0.6, strictly < 3 KB).
 * Returns '' cleanly if canvas export fails or CORS blocks external image reading.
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
      { size: 72, quality: 0.6 },
      { size: 64, quality: 0.5 },
      { size: 56, quality: 0.42 },
      { size: 48, quality: 0.35 },
    ];
    for (const attempt of attempts) {
      const candidate = renderTinyJpeg(img, attempt.size, attempt.quality);
      if (candidate && candidate.length < MAX_AVATAR_BYTES && estimateDataUrlBytes(candidate) < MAX_AVATAR_BYTES) {
        return candidate;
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

function readLastSyncMeta(): LastSyncMeta | null {
  try {
    const raw = safeStorage.getItem(LAST_SYNC_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LastSyncMeta>;
    if (typeof parsed.sig === 'string' && typeof parsed.ts === 'number') {
      return { sig: parsed.sig, ts: parsed.ts };
    }
    return null;
  } catch {
    return null;
  }
}

function writeLastSyncMeta(meta: LastSyncMeta): void {
  try {
    safeStorage.setItem(LAST_SYNC_STORAGE_KEY, JSON.stringify(meta));
  } catch {
    // ignore storage quota failures
  }
}

function extractUsersArray(payload: unknown): CloudLearnerEntry[] {
  if (!payload || typeof payload !== 'object') return [];
  const root = payload as Record<string, unknown>;
  const record =
    root.record && typeof root.record === 'object'
      ? (root.record as Record<string, unknown>)
      : root;
  const rawUsers = Array.isArray(record.users) ? record.users : [];
  const list: CloudLearnerEntry[] = [];
  for (const item of rawUsers) {
    const clean = sanitizeLearnerEntry(item);
    if (clean) list.push(clean);
  }
  return list;
}

export async function fetchRegisteredLearners(): Promise<{
  ok: boolean;
  users: CloudLearnerEntry[];
  error?: string;
}> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return {
      ok: false,
      users: [],
      error: 'دستگاه در حال حاضر آفلاین است. برای بروزرسانی لیست، اتصال اینترنت را بررسی کنید.',
    };
  }

  try {
    const res = await fetch(`${LEARNER_REGISTRY_LATEST_URL}?t=${Date.now()}`, {
      method: 'GET',
      cache: 'no-store',
      headers: {
        'X-Access-Key': LEARNER_REGISTRY_ACCESS_KEY,
        'X-Bin-Meta': 'false',
      },
    });
    if (!res.ok) {
      return {
        ok: false,
        users: [],
        error: `دریافت لیست مهارت‌جویان با خطا مواجه شد (کد ${res.status}).`,
      };
    }
    const data = await res.json();
    const users = extractUsersArray(data).sort((a, b) => {
      const ta = Date.parse(a.lastSeen) || 0;
      const tb = Date.parse(b.lastSeen) || 0;
      return tb - ta;
    });
    return { ok: true, users };
  } catch {
    return {
      ok: false,
      users: [],
      error: 'خطا در برقراری ارتباط با مخزن ابری مهارت‌جویان. لطفاً دوباره تلاش کنید.',
    };
  }
}

/**
 * Silently registers or updates ONLY the learner's deviceId, display name,
 * tiny compressed avatar (< 3 KB JPEG), optional preset avatarId, and lastSeen timestamp.
 * Strictly NEVER sends scores, progress, notes, exam attempts, PINs, or dashboard data.
 */
export async function syncLearnerToCloudRegistry(
  profile: { name: string; avatarId?: string; avatarDataUrl?: string },
  options?: { force?: boolean }
): Promise<void> {
  if (typeof window === 'undefined') return;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return;

  const cleanName = (profile.name || '').trim() || 'مهارت‌جو';
  const deviceId = getOrCreateDeviceId();
  const avatarId =
    profile.avatarId && AVATAR_PRESETS.some((p) => p.id === profile.avatarId)
      ? profile.avatarId
      : undefined;

  if (inFlightSync) {
    return;
  }

  const run = async (): Promise<void> => {
    try {
      const compressedAvatar = await compressAvatarForCloud({
        avatarDataUrl: profile.avatarDataUrl,
        avatarId,
      });

      const sig = quickSig(deviceId, cleanName, avatarId || '', compressedAvatar);
      const lastMeta = readLastSyncMeta();
      if (!options?.force && lastMeta && lastMeta.sig === sig && Date.now() - lastMeta.ts < DEDUPE_WINDOW_MS) {
        return;
      }

      const getRes = await fetch(`${LEARNER_REGISTRY_LATEST_URL}?t=${Date.now()}`, {
        method: 'GET',
        cache: 'no-store',
        headers: {
          'X-Access-Key': LEARNER_REGISTRY_ACCESS_KEY,
          'X-Bin-Meta': 'false',
        },
      });
      if (!getRes.ok) return;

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
        // Keep previous valid avatar only if compression failed offline/CORS and avatarId did not change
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

      if (putRes.ok) {
        writeLastSyncMeta({ sig, ts: Date.now() });
      }
    } catch {
      // Strictly silent in background — never interrupt UI or show errors to learners
    }
  };

  inFlightSync = run().finally(() => {
    inFlightSync = null;
  });
  await inFlightSync;
}
