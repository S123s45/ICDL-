// =============================================================================
// آدرس ثابت فایل index.html نسخه جدید در فضای ابری (HTTPS)
// در صورت قرار دادن لینک مستقیم فایل HTML خودکفا در اینجا، برنامه علاوه بر
// مقدار ذخیره‌شده در فیلد remoteHtmlUrl روی سرور JSONBin.io، از این لینک نیز
// به عنوان آدرس پیش‌فرض به‌روزرسانی کلی ظاهر و ساختار استفاده می‌کند.
// مثال: 'https://your-domain.com/index.html'
// =============================================================================
import { isIndexedDBAvailable, safeSessionStorage, safeStorage } from '../utils/safeStorage';

export const REMOTE_APP_URL = '';

export const REMOTE_HTML_META_KEY = 'icdl_remote_html_meta_v1';
export const REMOTE_HTML_LOCAL_FALLBACK_KEY = 'icdl_remote_html_payload_v1';
export const REMOTE_HTML_BOOT_GUARD_KEY = 'icdl_remote_html_boot_guard_v1';

const REMOTE_SHELL_DB_NAME = 'icdl_remote_shell_v1';
const REMOTE_SHELL_DB_VERSION = 1;
const REMOTE_SHELL_STORE = 'shells';
const ACTIVE_SHELL_RECORD_ID = 'active_remote_html';

// Maximum safe size for a remote HTML bundle (25 MB) and localStorage fallback threshold (1.8 MB)
const MAX_REMOTE_HTML_BYTES = 25 * 1024 * 1024;
const LOCAL_STORAGE_FALLBACK_LIMIT = 1.8 * 1024 * 1024;

export interface RemoteHtmlMeta {
  url: string;
  version?: string;
  timestamp?: number;
  hash: string;
  byteSize: number;
  savedAt: string;
  storageMode: 'indexeddb' | 'localstorage';
}

interface StoredShellRecord {
  id: string;
  html: string;
  meta: RemoteHtmlMeta;
}

declare global {
  interface Window {
    __ICDL_REMOTE_SHELL__?: {
      active: boolean;
      url: string;
      version?: string;
      hash: string;
      timestamp?: number;
    };
  }
}

export function validateRemoteHtmlUrl(rawUrl: string): {
  valid: boolean;
  normalizedUrl: string;
  error?: string;
} {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) {
    return { valid: true, normalizedUrl: '' };
  }
  try {
    const parsed = new URL(trimmed);
    const protocol = parsed.protocol.toLowerCase();
    const host = parsed.hostname.toLowerCase();
    const isLocalDev = host === 'localhost' || host === '127.0.0.1';
    if (protocol !== 'https:' && !(protocol === 'http:' && isLocalDev)) {
      return {
        valid: false,
        normalizedUrl: '',
        error: 'لینک نسخه جدید باید با پروتکل امن https:// آغاز شود.',
      };
    }
    return { valid: true, normalizedUrl: parsed.toString() };
  } catch {
    return {
      valid: false,
      normalizedUrl: '',
      error: 'آدرس واردشده معتبر نیست. لطفاً لینک کامل (شامل https://) را وارد کنید.',
    };
  }
}

export function computeContentChecksum(text: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < text.length; i += 1) {
    const c = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ ((c << 5) | (c >>> 11)), 0x85ebca6b) >>> 0;
  }
  h1 = (h1 ^ (text.length >>> 0)) >>> 0;
  h2 = (h2 ^ Math.imul(text.length >>> 0, 0x27d4eb2d)) >>> 0;
  return `${h1.toString(16).padStart(8, '0')}${h2.toString(16).padStart(8, '0')}`;
}

export function isRemoteHtmlCurrentlyActive(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(window.__ICDL_REMOTE_SHELL__?.active);
}

export function getCachedRemoteHtmlMeta(): RemoteHtmlMeta | null {
  try {
    const raw = safeStorage.getItem(REMOTE_HTML_META_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<RemoteHtmlMeta>;
    if (
      typeof parsed.url === 'string' &&
      typeof parsed.hash === 'string' &&
      typeof parsed.savedAt === 'string'
    ) {
      const check = validateRemoteHtmlUrl(parsed.url);
      if (!check.valid || !check.normalizedUrl) return null;
      return {
        url: check.normalizedUrl,
        version: typeof parsed.version === 'string' ? parsed.version : undefined,
        timestamp: typeof parsed.timestamp === 'number' ? parsed.timestamp : undefined,
        hash: parsed.hash,
        byteSize: typeof parsed.byteSize === 'number' ? parsed.byteSize : 0,
        savedAt: parsed.savedAt,
        storageMode: parsed.storageMode === 'localstorage' ? 'localstorage' : 'indexeddb',
      };
    }
    return null;
  } catch {
    return null;
  }
}

function openRemoteShellDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!isIndexedDBAvailable()) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    try {
      const request = window.indexedDB.open(REMOTE_SHELL_DB_NAME, REMOTE_SHELL_DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(REMOTE_SHELL_STORE)) {
          db.createObjectStore(REMOTE_SHELL_STORE, { keyPath: 'id' });
        }
      };
      request.onblocked = () => reject(new Error('IndexedDB open blocked'));
      request.onsuccess = () => {
        const db = request.result;
        db.onversionchange = () => db.close();
        resolve(db);
      };
      request.onerror = () => reject(request.error);
    } catch (err) {
      reject(err instanceof Error ? err : new Error('IndexedDB open failed'));
    }
  });
}

export async function saveCachedRemoteHtml(
  html: string,
  metaInput: { url: string; version?: string; timestamp?: number }
): Promise<{ ok: boolean; meta?: RemoteHtmlMeta; error?: string }> {
  const urlCheck = validateRemoteHtmlUrl(metaInput.url);
  if (!urlCheck.valid || !urlCheck.normalizedUrl) {
    return { ok: false, error: urlCheck.error || 'آدرس HTML نامعتبر است.' };
  }

  const byteSize =
    typeof Blob !== 'undefined' ? new Blob([html]).size : html.length;
  if (byteSize > MAX_REMOTE_HTML_BYTES) {
    return { ok: false, error: 'حجم فایل HTML دریافتی بیش از سقف مجاز (۲۵ مگابایت) است.' };
  }

  const hash = computeContentChecksum(html);
  const savedAt = new Date().toISOString();
  let storageMode: 'indexeddb' | 'localstorage' = 'indexeddb';

  let savedInIdb = false;
  let db: IDBDatabase | null = null;
  try {
    db = await openRemoteShellDB();
    const record: StoredShellRecord = {
      id: ACTIVE_SHELL_RECORD_ID,
      html,
      meta: {
        url: urlCheck.normalizedUrl,
        version: metaInput.version?.trim() || undefined,
        timestamp:
          typeof metaInput.timestamp === 'number' && metaInput.timestamp > 0
            ? metaInput.timestamp
            : Date.now(),
        hash,
        byteSize,
        savedAt,
        storageMode: 'indexeddb',
      },
    };
    await new Promise<void>((resolve, reject) => {
      const tx = db!.transaction(REMOTE_SHELL_STORE, 'readwrite');
      tx.objectStore(REMOTE_SHELL_STORE).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error || new Error('Transaction aborted'));
    });
    savedInIdb = true;
    try {
      safeStorage.removeItem(REMOTE_HTML_LOCAL_FALLBACK_KEY);
    } catch {
      // ignore cleanup error
    }
  } catch {
    savedInIdb = false;
  } finally {
    db?.close();
  }

  if (!savedInIdb) {
    if (byteSize > LOCAL_STORAGE_FALLBACK_LIMIT) {
      return {
        ok: false,
        error:
          'حافظه آفلاین IndexedDB در این مرورگر در دسترس نیست و حجم فایل جدید برای ذخیره در LocalStorage زیاد است.',
      };
    }
    try {
      safeStorage.setItem(REMOTE_HTML_LOCAL_FALLBACK_KEY, html);
      storageMode = 'localstorage';
    } catch {
      return {
        ok: false,
        error: 'ذخیره‌سازی فایل نسخه جدید در حافظه دستگاه ناموفق بود.',
      };
    }
  }

  const finalMeta: RemoteHtmlMeta = {
    url: urlCheck.normalizedUrl,
    version: metaInput.version?.trim() || undefined,
    timestamp:
      typeof metaInput.timestamp === 'number' && metaInput.timestamp > 0
        ? metaInput.timestamp
        : Date.now(),
    hash,
    byteSize,
    savedAt,
    storageMode,
  };

  try {
    safeStorage.setItem(REMOTE_HTML_META_KEY, JSON.stringify(finalMeta));
  } catch {
    // non-fatal if metadata fails
  }

  return { ok: true, meta: finalMeta };
}

export async function loadCachedRemoteHtml(): Promise<{
  meta: RemoteHtmlMeta;
  html: string;
} | null> {
  const meta = getCachedRemoteHtmlMeta();
  if (!meta) return null;

  if (meta.storageMode === 'localstorage') {
    try {
      const html = safeStorage.getItem(REMOTE_HTML_LOCAL_FALLBACK_KEY);
      if (html && html.length > 0) {
        return { meta, html };
      }
    } catch {
      return null;
    }
  }

  let db: IDBDatabase | null = null;
  try {
    db = await openRemoteShellDB();
    const record = await new Promise<StoredShellRecord | null>((resolve, reject) => {
      const tx = db!.transaction(REMOTE_SHELL_STORE, 'readonly');
      const req = tx.objectStore(REMOTE_SHELL_STORE).get(ACTIVE_SHELL_RECORD_ID);
      req.onsuccess = () => resolve((req.result as StoredShellRecord) || null);
      req.onerror = () => reject(req.error);
    });
    if (record && typeof record.html === 'string' && record.html.length > 0) {
      return { meta: record.meta || meta, html: record.html };
    }
  } catch {
    // fall through to localStorage fallback
  } finally {
    db?.close();
  }

  try {
    const html = safeStorage.getItem(REMOTE_HTML_LOCAL_FALLBACK_KEY);
    if (html && html.length > 0) {
      return { meta, html };
    }
  } catch {
    // ignore
  }
  return null;
}

export async function clearCachedRemoteHtml(): Promise<void> {
  try {
    safeStorage.removeItem(REMOTE_HTML_META_KEY);
    safeStorage.removeItem(REMOTE_HTML_LOCAL_FALLBACK_KEY);
    safeSessionStorage.removeItem(REMOTE_HTML_BOOT_GUARD_KEY);
  } catch {
    // ignore
  }
  let db: IDBDatabase | null = null;
  try {
    db = await openRemoteShellDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db!.transaction(REMOTE_SHELL_STORE, 'readwrite');
      tx.objectStore(REMOTE_SHELL_STORE).delete(ACTIVE_SHELL_RECORD_ID);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore
  } finally {
    db?.close();
  }
}

export function isValidHtmlShell(rawHtml: string): boolean {
  if (typeof rawHtml !== 'string') return false;
  const trimmed = rawHtml.trim();
  if (trimmed.length < 120) return false;
  const lower = trimmed.toLowerCase();
  const hasDocTag = lower.includes('<!doctype html') || lower.includes('<html');
  const hasBodyOrRoot = lower.includes('<body') || lower.includes('id="root"') || lower.includes("id='root'");
  return hasDocTag && hasBodyOrRoot;
}

export async function fetchRemoteHtmlDocument(rawUrl: string): Promise<{
  ok: boolean;
  html?: string;
  normalizedUrl?: string;
  byteSize?: number;
  error?: string;
}> {
  const check = validateRemoteHtmlUrl(rawUrl);
  if (!check.valid || !check.normalizedUrl) {
    return { ok: false, error: check.error || 'آدرس فایل HTML معتبر نیست.' };
  }

  const sep = check.normalizedUrl.includes('?') ? '&' : '?';
  const fetchUrl = `${check.normalizedUrl}${sep}_icdl_t=${Date.now()}`;

  try {
    const res = await fetch(fetchUrl, {
      method: 'GET',
      cache: 'no-store',
    });
    if (!res.ok) {
      return {
        ok: false,
        error: `دریافت فایل نسخه جدید از لینک ابری ناموفق بود (کد HTTP ${res.status}).`,
      };
    }

    const html = await res.text();
    const byteSize =
      typeof Blob !== 'undefined' ? new Blob([html]).size : html.length;

    if (byteSize > MAX_REMOTE_HTML_BYTES) {
      return {
        ok: false,
        error: 'حجم فایل HTML دریافتی بیش از سقف مجاز (۲۵ مگابایت) است.',
      };
    }

    if (!isValidHtmlShell(html)) {
      return {
        ok: false,
        error:
          'محتوای دریافتی از این لینک یک فایل HTML معتبر برنامه نیست. مطمئن شوید لینک مستقیم به فایل index.html یا نسخه تک‌فایل HTML برنامه اشاره می‌کند.',
      };
    }

    return {
      ok: true,
      html,
      normalizedUrl: check.normalizedUrl,
      byteSize,
    };
  } catch {
    return {
      ok: false,
      error:
        'اتصال به لینک مستقیم نسخه جدید (HTML) برقرار نشد. اینترنت یا مجوز دسترسی (CORS) میزبان فایل را بررسی کنید.',
    };
  }
}

function injectShellGuardScript(html: string, meta: RemoteHtmlMeta): string {
  const safePayload = JSON.stringify({
    active: true,
    url: meta.url,
    version: meta.version || null,
    hash: meta.hash,
    timestamp: meta.timestamp || null,
  }).replace(/</g, '\\u003c');

  const guardScript = `<script>window.__ICDL_REMOTE_SHELL__=${safePayload};</script>`;
  if (/<\/head>/i.test(html)) {
    return html.replace(/<\/head>/i, `${guardScript}</head>`);
  }
  if (/<body[^>]*>/i.test(html)) {
    return html.replace(/<body[^>]*>/i, (m) => `${guardScript}${m}`);
  }
  return `${guardScript}${html}`;
}

export function applyRemoteHtmlLive(rawHtml: string, meta: RemoteHtmlMeta): boolean {
  if (typeof document === 'undefined' || typeof window === 'undefined') return false;
  const check = validateRemoteHtmlUrl(meta.url);
  if (!check.valid || !check.normalizedUrl) return false;
  if (!isValidHtmlShell(rawHtml)) return false;

  try {
    safeSessionStorage.setItem(REMOTE_HTML_BOOT_GUARD_KEY, meta.hash);
  } catch {
    // ignore sessionStorage limits
  }

  const finalHtml = injectShellGuardScript(rawHtml, meta);

  document.open();
  document.write(finalHtml);
  document.close();
  return true;
}

export async function maybeBootCachedRemoteHtmlOnStartup(): Promise<boolean> {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  if (window.__ICDL_REMOTE_SHELL__?.active) return false;

  const meta = getCachedRemoteHtmlMeta();
  if (!meta) return false;

  try {
    if (safeSessionStorage.getItem(REMOTE_HTML_BOOT_GUARD_KEY) === meta.hash) {
      return false;
    }
  } catch {
    // proceed carefully
  }

  const cached = await loadCachedRemoteHtml();
  if (!cached || !cached.html) return false;

  return applyRemoteHtmlLive(cached.html, cached.meta);
}

export async function checkAndApplyRemoteHtmlUpdate(options?: {
  jsonBinRemoteHtmlUrl?: string;
  remoteVersion?: string;
  remoteTimestamp?: number;
  forceFetch?: boolean;
}): Promise<{
  checked: boolean;
  updated: boolean;
  urlUsed?: string;
  meta?: RemoteHtmlMeta;
  message?: string;
  error?: string;
}> {
  const candidateRaw =
    options?.jsonBinRemoteHtmlUrl?.trim() || REMOTE_APP_URL.trim();

  if (!candidateRaw) {
    return { checked: false, updated: false };
  }

  const check = validateRemoteHtmlUrl(candidateRaw);
  if (!check.valid || !check.normalizedUrl) {
    return {
      checked: true,
      updated: false,
      error: check.error || 'آدرس نسخه جدید (remoteHtmlUrl) نامعتبر است.',
    };
  }

  const targetUrl = check.normalizedUrl;
  const cachedMeta = getCachedRemoteHtmlMeta();

  const urlChanged = !cachedMeta || cachedMeta.url !== targetUrl;
  const timestampNewer = Boolean(
    options?.remoteTimestamp &&
      (!cachedMeta?.timestamp || options.remoteTimestamp > cachedMeta.timestamp)
  );
  const versionChanged = Boolean(
    options?.remoteVersion &&
      cachedMeta?.version !== options.remoteVersion.trim()
  );

  if (
    !options?.forceFetch &&
    cachedMeta &&
    !urlChanged &&
    !timestampNewer &&
    !versionChanged
  ) {
    return {
      checked: true,
      updated: false,
      urlUsed: targetUrl,
      meta: cachedMeta,
      message: 'آخرین نسخه کامل ظاهر و ساختار برنامه هم‌اکنون در حافظه دستگاه شما فعال است.',
    };
  }

  const fetched = await fetchRemoteHtmlDocument(targetUrl);
  if (!fetched.ok || !fetched.html) {
    return {
      checked: true,
      updated: false,
      urlUsed: targetUrl,
      error: fetched.error || 'خطا در دانلود کد نسخه جدید برنامه.',
    };
  }

  const incomingHash = computeContentChecksum(fetched.html);

  // If the exact same HTML payload is already cached and active, just update metadata and avoid reloading
  if (
    !options?.forceFetch &&
    cachedMeta &&
    cachedMeta.hash === incomingHash &&
    (window.__ICDL_REMOTE_SHELL__?.hash === incomingHash || !urlChanged)
  ) {
    await saveCachedRemoteHtml(fetched.html, {
      url: targetUrl,
      version: options?.remoteVersion || cachedMeta.version,
      timestamp: options?.remoteTimestamp || Date.now(),
    });
    return {
      checked: true,
      updated: false,
      urlUsed: targetUrl,
      meta: cachedMeta,
      message: 'کد برنامه شما هم‌اکنون منطبق با آخرین نسخه ابری است.',
    };
  }

  const saved = await saveCachedRemoteHtml(fetched.html, {
    url: targetUrl,
    version: options?.remoteVersion,
    timestamp: options?.remoteTimestamp || Date.now(),
  });
  if (!saved.ok || !saved.meta) {
    return {
      checked: true,
      updated: false,
      urlUsed: targetUrl,
      error: saved.error || 'خطا در ذخیره نسخه جدید در حافظه آفلاین.',
    };
  }

  // Schedule live replacement right after returning status to caller UI
  window.setTimeout(() => {
    applyRemoteHtmlLive(fetched.html!, saved.meta!);
  }, 550);

  return {
    checked: true,
    updated: true,
    urlUsed: targetUrl,
    meta: saved.meta,
    message: '✅ نسخه کامل جدید برنامه (ظاهر و ساختار) دریافت، در حافظه آفلاین ذخیره و در حال جایگزینی زنده است...',
  };
}
