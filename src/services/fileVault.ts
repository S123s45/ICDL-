export interface StoredAttachmentFile {
  id: string;
  name: string;
  type: string;
  size: number;
  uploadedAt: string;
  blob: Blob;
}

const DB_NAME = 'icdl_family_file_vault_v1';
const STORE_NAME = 'files';

function openVaultDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveFileToVault(file: File): Promise<{ id: string; name: string; size: number; type: string }> {
  const id = `file_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const record: StoredAttachmentFile = {
    id,
    name: file.name,
    type: file.type || 'application/octet-stream',
    size: file.size,
    uploadedAt: new Date().toISOString(),
    blob: file,
  };
  try {
    const db = await openVaultDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Fallback if IndexedDB is restricted in an iframe
  }
  return { id, name: record.name, size: record.size, type: record.type };
}

export async function getFileFromVault(id: string): Promise<StoredAttachmentFile | null> {
  try {
    const db = await openVaultDB();
    return await new Promise<StoredAttachmentFile | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(id);
      req.onsuccess = () => resolve((req.result as StoredAttachmentFile) || null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function downloadVaultFile(id: string, fallbackName?: string): Promise<boolean> {
  const record = await getFileFromVault(id);
  if (!record) return false;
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
  try {
    const db = await openVaultDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore if unavailable
  }
}

export async function saveRemoteUrlToVault(
  customId: string,
  remoteUrl: string,
  fileName: string,
  fallbackMime = 'application/octet-stream'
): Promise<{ ok: boolean; id: string; size: number; type: string; error?: string }> {
  try {
    const res = await fetch(remoteUrl);
    if (!res.ok) {
      return { ok: false, id: customId, size: 0, type: fallbackMime, error: 'دریافت فایل از نشانی اینترنتی انجام نشد.' };
    }
    const blob = await res.blob();
    const record: StoredAttachmentFile = {
      id: customId,
      name: fileName,
      type: blob.type || fallbackMime,
      size: blob.size,
      uploadedAt: new Date().toISOString(),
      blob,
    };
    const db = await openVaultDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    return { ok: true, id: customId, size: blob.size, type: record.type };
  } catch {
    return {
      ok: false,
      id: customId,
      size: 0,
      type: fallbackMime,
      error: 'امکان دانلود مستقیم این لینک در مرورگر وجود ندارد یا اینترنت قطع است.',
    };
  }
}

export function downloadTextFile(fileName: string, content: string, mimeType = 'text/plain;charset=utf-8'): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
