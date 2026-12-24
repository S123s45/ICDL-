export interface SafeStorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
  clear: () => void;
  key: (index: number) => string | null;
  readonly length: number;
}

function createMemoryStorage(): SafeStorageLike {
  const map = new Map<string, string>();
  return {
    getItem(key: string): string | null {
      return map.has(key) ? (map.get(key) ?? null) : null;
    },
    setItem(key: string, value: string): void {
      map.set(key, String(value));
    },
    removeItem(key: string): void {
      map.delete(key);
    },
    clear(): void {
      map.clear();
    },
    key(index: number): string | null {
      const keys = Array.from(map.keys());
      return index >= 0 && index < keys.length ? keys[index] : null;
    },
    get length(): number {
      return map.size;
    },
  };
}

function createSafeStorageWrapper(kind: 'localStorage' | 'sessionStorage'): SafeStorageLike {
  const memoryFallback = createMemoryStorage();

  const resolveNative = (): Storage | null => {
    if (typeof window === 'undefined') return null;
    try {
      const storage = window[kind];
      if (!storage) return null;
      const probeKey = '__icdl_storage_probe__';
      storage.setItem(probeKey, '1');
      storage.removeItem(probeKey);
      return storage;
    } catch {
      return null;
    }
  };

  let nativeRef: Storage | null = null;
  let checkedNative = false;

  const getNative = (): Storage | null => {
    if (!checkedNative) {
      nativeRef = resolveNative();
      checkedNative = true;
    }
    return nativeRef;
  };

  return {
    getItem(key: string): string | null {
      try {
        const native = getNative();
        if (native) {
          const val = native.getItem(key);
          if (val !== null) return val;
        }
      } catch {
        // Fall back to in-memory RAM storage (e.g. Android WebView file:// SecurityError)
      }
      return memoryFallback.getItem(key);
    },
    setItem(key: string, value: string): void {
      const strVal = String(value);
      try {
        const native = getNative();
        if (native) {
          native.setItem(key, strVal);
          return;
        }
      } catch {
        // Fall back to RAM on SecurityError or QuotaExceededError
      }
      memoryFallback.setItem(key, strVal);
    },
    removeItem(key: string): void {
      try {
        const native = getNative();
        if (native) {
          native.removeItem(key);
        }
      } catch {
        // ignore native removal error
      }
      memoryFallback.removeItem(key);
    },
    clear(): void {
      try {
        const native = getNative();
        if (native) {
          native.clear();
        }
      } catch {
        // ignore native clear error
      }
      memoryFallback.clear();
    },
    key(index: number): string | null {
      try {
        const native = getNative();
        if (native) {
          return native.key(index);
        }
      } catch {
        // ignore
      }
      return memoryFallback.key(index);
    },
    get length(): number {
      try {
        const native = getNative();
        if (native) {
          return native.length;
        }
      } catch {
        // ignore
      }
      return memoryFallback.length;
    },
  };
}

export const safeStorage: SafeStorageLike = createSafeStorageWrapper('localStorage');
export const safeSessionStorage: SafeStorageLike = createSafeStorageWrapper('sessionStorage');

export function isIndexedDBAvailable(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return typeof window.indexedDB !== 'undefined' && window.indexedDB !== null;
  } catch {
    return false;
  }
}
