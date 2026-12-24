import { Lesson } from '../types/icdl';
import { isIndexedDBAvailable } from '../utils/safeStorage';

export interface StoredAttachmentFile {
  id: string;
  name: string;
  type: string;
  size: number;
  uploadedAt: string;
  blob: Blob;
}

export interface CachedLessonSnapshot {
  id: string;
  lesson: Lesson;
  cachedAt: string;
}

const DB_NAME = 'icdl_family_file_vault_v1';
const DB_VERSION = 2;
const STORE_NAME = 'files';
const CACHE_STORE_NAME = 'offline_cache';

function dispatchVaultEvent(eventName: 'icdl-vault-updated' | 'icdl-offline-cache-updated') {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(eventName));
  }
}

function openVaultDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!isIndexedDBAvailable()) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    try {
      const request = window.indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(CACHE_STORE_NAME)) {
          db.createObjectStore(CACHE_STORE_NAME, { keyPath: 'id' });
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

export async function saveFileToVault(
  file: File
): Promise<{ id: string; name: string; size: number; type: string; persisted: boolean }> {
  const id = `file_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  return saveFileToVaultWithId(id, file);
}

export async function saveFileToVaultWithId(
  customId: string,
  file: File
): Promise<{ id: string; name: string; size: number; type: string; persisted: boolean }> {
  const id = customId;
  const record: StoredAttachmentFile = {
    id,
    name: file.name,
    type: file.type || 'video/mp4',
    size: file.size,
    uploadedAt: new Date().toISOString(),
    blob: file,
  };
  let db: IDBDatabase | null = null;
  try {
    db = await openVaultDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db!.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error || new Error('Transaction aborted'));
    });
    dispatchVaultEvent('icdl-vault-updated');
    return { id, name: record.name, size: record.size, type: record.type, persisted: true };
  } catch {
    // Fallback if IndexedDB is restricted in an iframe
    return { id, name: record.name, size: record.size, type: record.type, persisted: false };
  } finally {
    db?.close();
  }
}

export async function getFileFromVault(id: string): Promise<StoredAttachmentFile | null> {
  let db: IDBDatabase | null = null;
  try {
    db = await openVaultDB();
    return await new Promise<StoredAttachmentFile | null>((resolve, reject) => {
      const tx = db!.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(id);
      req.onsuccess = () => {
        const res = req.result as StoredAttachmentFile | undefined;
        resolve(res && res.blob ? res : null);
      };
      req.onerror = () => reject(req.error);
      tx.onabort = () => reject(tx.error || new Error('Transaction aborted'));
    });
  } catch {
    return null;
  } finally {
    db?.close();
  }
}

export async function listVaultFileIds(): Promise<string[]> {
  let db: IDBDatabase | null = null;
  try {
    db = await openVaultDB();
    return await new Promise<string[]>((resolve, reject) => {
      const tx = db!.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAllKeys();
      req.onsuccess = () => resolve((req.result || []).map((k) => String(k)));
      req.onerror = () => reject(req.error);
      tx.onabort = () => reject(tx.error || new Error('Transaction aborted'));
    });
  } catch {
    return [];
  } finally {
    db?.close();
  }
}

export async function downloadVaultFile(id: string, fallbackName?: string): Promise<boolean> {
  const record = await getFileFromVault(id);
  if (!record || !record.blob) return false;
  const url = URL.createObjectURL(record.blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = record.name || fallbackName || 'submission';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}

export async function deleteVaultFile(id: string): Promise<void> {
  let db: IDBDatabase | null = null;
  try {
    db = await openVaultDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db!.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error || new Error('Transaction aborted'));
    });
    dispatchVaultEvent('icdl-vault-updated');
  } catch {
    // ignore if unavailable
  } finally {
    db?.close();
  }
}

export async function saveRemoteUrlToVault(
  customId: string,
  remoteUrl: string,
  fileName: string,
  fallbackMime = 'application/octet-stream',
  onProgress?: (percent: number) => void
): Promise<{ ok: boolean; id: string; size: number; type: string; error?: string }> {
  let db: IDBDatabase | null = null;
  try {
    onProgress?.(5);
    const res = await fetch(remoteUrl);
    if (!res.ok) {
      return { ok: false, id: customId, size: 0, type: fallbackMime, error: 'دریافت فایل از نشانی اینترنتی انجام نشد.' };
    }

    let blob: Blob;
    const contentLengthHeader = res.headers?.get('content-length');
    const totalBytes = contentLengthHeader ? Number(contentLengthHeader) : 0;
    const contentType = res.headers?.get('content-type') || fallbackMime;

    if (res.body && typeof res.body.getReader === 'function') {
      const reader = res.body.getReader();
      const chunks: BlobPart[] = [];
      let received = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          chunks.push(value);
          received += value.byteLength;
          if (totalBytes > 0) {
            const pct = Math.min(95, Math.max(10, Math.round((received / totalBytes) * 90) + 5));
            onProgress?.(pct);
          } else {
            onProgress?.(Math.min(90, 20 + Math.round((received / (1024 * 1024)) * 15)));
          }
        }
      }
      blob = new Blob(chunks, { type: contentType });
    } else {
      onProgress?.(50);
      blob = await res.blob();
    }

    onProgress?.(97);
    const record: StoredAttachmentFile = {
      id: customId,
      name: fileName,
      type: blob.type || fallbackMime,
      size: blob.size,
      uploadedAt: new Date().toISOString(),
      blob,
    };
    db = await openVaultDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db!.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error || new Error('Transaction aborted'));
    });
    onProgress?.(100);
    dispatchVaultEvent('icdl-vault-updated');
    return { ok: true, id: customId, size: blob.size, type: record.type };
  } catch {
    return {
      ok: false,
      id: customId,
      size: 0,
      type: fallbackMime,
      error: 'امکان دانلود مستقیم این لینک در مرورگر وجود ندارد یا اینترنت قطع است.',
    };
  } finally {
    db?.close();
  }
}

export async function saveLessonSnapshotToVault(lesson: Lesson): Promise<boolean> {
  if (!lesson?.id) return false;
  let db: IDBDatabase | null = null;
  try {
    db = await openVaultDB();
    const record: CachedLessonSnapshot = {
      id: lesson.id,
      lesson,
      cachedAt: new Date().toISOString(),
    };
    await new Promise<void>((resolve, reject) => {
      const tx = db!.transaction(CACHE_STORE_NAME, 'readwrite');
      tx.objectStore(CACHE_STORE_NAME).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error || new Error('Transaction aborted'));
    });
    dispatchVaultEvent('icdl-offline-cache-updated');
    return true;
  } catch {
    return false;
  } finally {
    db?.close();
  }
}

export async function getCachedLessonIdsFromVault(): Promise<string[]> {
  let db: IDBDatabase | null = null;
  try {
    db = await openVaultDB();
    return await new Promise<string[]>((resolve, reject) => {
      const tx = db!.transaction(CACHE_STORE_NAME, 'readonly');
      const req = tx.objectStore(CACHE_STORE_NAME).getAllKeys();
      req.onsuccess = () => resolve((req.result || []).map((k) => String(k)));
      req.onerror = () => reject(req.error);
      tx.onabort = () => reject(tx.error || new Error('Transaction aborted'));
    });
  } catch {
    return [];
  } finally {
    db?.close();
  }
}

export function formatPersianRtlText(content: string): string {
  const rtlNormalized = content
    .split(/\r?\n/)
    .map((line) => {
      const trimmed = line.trim();
      if (!trimmed) return line;
      if (line.startsWith('\u200F')) return line;
      if (/[\u0600-\u06FF]/.test(line)) {
        return `\u200F${line}`;
      }
      return line;
    })
    .join('\n');
  return rtlNormalized.startsWith('\uFEFF') ? rtlNormalized : `\uFEFF${rtlNormalized}`;
}

export function downloadTextFile(fileName: string, content: string, mimeType = 'text/plain;charset=utf-8'): void {
  const isPlainTextFile =
    fileName.toLowerCase().endsWith('.txt') || mimeType.toLowerCase().startsWith('text/plain');
  const finalContent = isPlainTextFile ? formatPersianRtlText(content) : content;
  const blob = new Blob([finalContent], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export interface SerializedVaultFile {
  id: string;
  name: string;
  type: string;
  size: number;
  uploadedAt: string;
  dataUrl: string;
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to encode blob'));
    reader.onload = () => resolve(String(reader.result || ''));
    reader.readAsDataURL(blob);
  });
}

function dataUrlToBlob(dataUrl: string, fallbackMime = 'application/octet-stream'): Blob {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) {
    return new Blob([], { type: fallbackMime });
  }
  const header = dataUrl.slice(0, commaIdx);
  const base64Data = dataUrl.slice(commaIdx + 1);
  const mimeMatch = header.match(/data:([^;]+)/);
  const mime = mimeMatch ? mimeMatch[1] : fallbackMime;
  const binary = atob(base64Data);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

export async function listAllVaultFiles(): Promise<SerializedVaultFile[]> {
  let db: IDBDatabase | null = null;
  try {
    db = await openVaultDB();
    const records = await new Promise<StoredAttachmentFile[]>((resolve, reject) => {
      const tx = db!.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => resolve((req.result as StoredAttachmentFile[]) || []);
      req.onerror = () => reject(req.error);
      tx.onabort = () => reject(tx.error || new Error('Transaction aborted'));
    });
    const out: SerializedVaultFile[] = [];
    for (const rec of records) {
      if (!rec?.blob) continue;
      const dataUrl = await blobToDataUrl(rec.blob);
      out.push({
        id: rec.id,
        name: rec.name,
        type: rec.type || rec.blob.type || 'application/octet-stream',
        size: rec.size || rec.blob.size,
        uploadedAt: rec.uploadedAt || new Date().toISOString(),
        dataUrl,
      });
    }
    return out;
  } catch {
    return [];
  } finally {
    db?.close();
  }
}

export async function listVaultFilesByIds(ids: string[]): Promise<SerializedVaultFile[]> {
  const uniqueIds = new Set(ids.filter(Boolean));
  if (uniqueIds.size === 0) return [];
  const all = await listAllVaultFiles();
  return all.filter((item) => uniqueIds.has(item.id));
}

export async function restoreVaultFilesFromSeed(files: SerializedVaultFile[]): Promise<number> {
  if (!Array.isArray(files) || files.length === 0) return 0;
  let db: IDBDatabase | null = null;
  try {
    db = await openVaultDB();
    let count = 0;
    for (const item of files) {
      if (!item?.id || !item?.dataUrl) continue;
      let blob: Blob;
      try {
        blob = dataUrlToBlob(item.dataUrl, item.type);
      } catch {
        continue;
      }
      const record: StoredAttachmentFile = {
        id: item.id,
        name: item.name || item.id,
        type: item.type || blob.type || 'application/octet-stream',
        size: item.size || blob.size,
        uploadedAt: item.uploadedAt || new Date().toISOString(),
        blob,
      };
      await new Promise<void>((resolve, reject) => {
        const tx = db!.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put(record);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error || new Error('Transaction aborted'));
      });
      count += 1;
    }
    if (count > 0) {
      dispatchVaultEvent('icdl-vault-updated');
    }
    return count;
  } catch {
    return 0;
  } finally {
    db?.close();
  }
}
