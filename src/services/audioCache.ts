export interface CachedAudioEntry {
  key: string;
  translatedText: string;
  audioBase64: string;
  mimeType: string;
  createdAt: number;
}

const DB_NAME = 'icdl_tts_audio_cache_v1';
const STORE_NAME = 'clips';
const DB_VERSION = 1;
const MAX_CACHED_CLIPS = 60;

// In-memory fallback when IndexedDB is unavailable (e.g., restricted WebView / file://)
const memoryFallback = new Map<string, CachedAudioEntry>();
let dbPromise: Promise<IDBDatabase | null> | null = null;

function normalizeKey(text: string, voice = 'Kore'): string {
  return `${voice}::${text.trim().replace(/\s+/g, ' ').toLowerCase()}`;
}

function openCacheDb(): Promise<IDBDatabase | null> {
  if (dbPromise) return dbPromise;
  if (typeof window === 'undefined' || !('indexedDB' in window) || !window.indexedDB) {
    dbPromise = Promise.resolve(null);
    return dbPromise;
  }

  dbPromise = new Promise<IDBDatabase | null>((resolve) => {
    try {
      const req = window.indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        try {
          const db = req.result;
          if (!db.objectStoreNames.contains(STORE_NAME)) {
            const store = db.createObjectStore(STORE_NAME, { keyPath: 'key' });
            store.createIndex('createdAt', 'createdAt', { unique: false });
          }
        } catch {
          // ignore schema errors in restricted environments
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });

  return dbPromise;
}

export async function getCachedAudioClip(
  text: string,
  voice = 'Kore'
): Promise<CachedAudioEntry | null> {
  const key = normalizeKey(text, voice);
  const mem = memoryFallback.get(key);
  if (mem) return mem;

  const db = await openCacheDb();
  if (!db) return null;

  return new Promise<CachedAudioEntry | null>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => {
        const result = req.result as CachedAudioEntry | undefined;
        if (result && result.audioBase64) {
          memoryFallback.set(key, result);
          resolve(result);
        } else {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function trimOldClips(db: IDBDatabase): Promise<void> {
  return new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const countReq = store.count();
      countReq.onsuccess = () => {
        const total = countReq.result || 0;
        if (total <= MAX_CACHED_CLIPS) {
          resolve();
          return;
        }
        const toDelete = total - MAX_CACHED_CLIPS;
        let deleted = 0;
        const idx = store.index('createdAt');
        const cursorReq = idx.openCursor();
        cursorReq.onsuccess = () => {
          const cursor = cursorReq.result;
          if (!cursor || deleted >= toDelete) {
            resolve();
            return;
          }
          try {
            cursor.delete();
          } catch {
            // ignore
          }
          deleted += 1;
          cursor.continue();
        };
        cursorReq.onerror = () => resolve();
      };
      countReq.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function saveCachedAudioClip(
  text: string,
  translatedText: string,
  audioBase64: string,
  mimeType = 'audio/wav',
  voice = 'Kore'
): Promise<void> {
  if (!text.trim() || !audioBase64) return;
  const key = normalizeKey(text, voice);
  const entry: CachedAudioEntry = {
    key,
    translatedText: translatedText || text,
    audioBase64,
    mimeType: mimeType || 'audio/wav',
    createdAt: Date.now(),
  };

  // Always keep in memory cache for instant replay during current session
  if (memoryFallback.size >= 25) {
    const oldest = memoryFallback.keys().next().value;
    if (oldest) memoryFallback.delete(oldest);
  }
  memoryFallback.set(key, entry);

  const db = await openCacheDb();
  if (!db) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(entry);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    } catch {
      resolve();
    }
  });

  await trimOldClips(db);
}
