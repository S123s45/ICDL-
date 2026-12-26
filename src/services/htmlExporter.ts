import { listVaultFilesByIds } from './fileVault';
import {
  buildContentUpdatePackage,
  CustomContentStore,
  EmbeddedAppSeed,
  loadContentStore,
  recordPublishedVersionMetadata,
  saveContentStore,
} from './storage';
import { bumpVersionString, getEffectiveAppVersion } from '../utils/version';

function collectContentMediaBlobIds(content: CustomContentStore): string[] {
  const ids: string[] = [];
  for (const v of content.videos) {
    if (v.fileBlobId) ids.push(v.fileBlobId);
    if (v.aparatOffline?.blobId) ids.push(v.aparatOffline.blobId);
    if (v.youtubeOffline?.blobId) ids.push(v.youtubeOffline.blobId);
    if (v.subtitleBlobId) ids.push(v.subtitleBlobId);
    ids.push(`vid_cache_${v.id}`);
    ids.push(`vid_cache_${v.id}_aparat`);
    ids.push(`vid_cache_${v.id}_youtube`);
  }
  for (const m of content.libraryMedia || []) {
    if (m.fileBlobId) ids.push(m.fileBlobId);
  }
  return ids;
}

export async function getStandaloneHtmlPayload(): Promise<{ html: string; byteSize: number; source: 'bundle' | 'dom' }> {
  const isFileProtocol = typeof window !== 'undefined' && window.location.protocol === 'file:';

  if (!isFileProtocol) {
    try {
      const res = await fetch(`/ICDL-Academy-Offline.html?t=${Date.now()}`, { cache: 'no-store' });
      if (res.ok) {
        const text = await res.text();
        if (text.includes('<!doctype html') && text.length > 10000) {
          const byteSize = new Blob([text], { type: 'text/html;charset=utf-8' }).size;
          return { html: text, byteSize, source: 'bundle' };
        }
      }
    } catch {
      // Fallback below when running locally or offline without cache
    }
  }

  // Fallback for file:// or self-contained page snapshot
  const docClone = document.documentElement.cloneNode(true) as HTMLElement;
  const rootEl = docClone.querySelector('#root');
  if (rootEl) {
    rootEl.innerHTML = '';
  }
  docClone.querySelectorAll('script[type="module"]').forEach((scriptEl) => {
    scriptEl.removeAttribute('type');
  });
  const html = `<!doctype html>\n${docClone.outerHTML}`;
  const byteSize = new Blob([html], { type: 'text/html;charset=utf-8' }).size;
  return { html, byteSize, source: 'dom' };
}

export async function downloadStandaloneIndexHtml(fileName = 'index.html'): Promise<{ fileName: string; byteSize: number }> {
  const { html, byteSize } = await getStandaloneHtmlPayload();
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  return { fileName, byteSize };
}

export interface BuildUpdatedHtmlResult {
  fileName: string;
  byteSize: number;
  previousVersion: string;
  newVersion: string;
  embeddedVaultFilesCount: number;
  source: 'bundle' | 'dom';
}

export interface BuildQuickJsonUpdateResult {
  fileName: string;
  byteSize: number;
  previousVersion: string;
  newVersion: string;
  embeddedVaultFilesCount: number;
}

export async function buildAndDownloadQuickJsonUpdate(options?: {
  targetVersion?: string;
  releaseNotes?: string;
  fileName?: string;
  content?: CustomContentStore;
}): Promise<BuildQuickJsonUpdateResult> {
  const previousVersion = getEffectiveAppVersion();
  const customVer = options?.targetVersion?.trim();
  const newVersion = customVer && /^\d+\.\d+(\.\d+)?$/.test(customVer) ? customVer : bumpVersionString(previousVersion);
  const currentContent = options?.content || loadContentStore();
  const updatedContent: CustomContentStore = {
    ...currentContent,
    seedVersion: newVersion,
  };
  saveContentStore(updatedContent);

  const mediaIds = collectContentMediaBlobIds(updatedContent);
  const vaultFiles = await listVaultFilesByIds(mediaIds);

  const payload = buildContentUpdatePackage(updatedContent, {
    appVersion: newVersion,
    releaseNotes: options?.releaseNotes?.trim() || undefined,
    vaultFiles,
  });

  recordPublishedVersionMetadata(newVersion, updatedContent, options?.releaseNotes);

  const jsonText = JSON.stringify(payload, null, 2);
  const fileName = options?.fileName || `ICDL-Update-v${newVersion}.json`;
  const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
  const byteSize = blob.size;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);

  return {
    fileName,
    byteSize,
    previousVersion,
    newVersion,
    embeddedVaultFilesCount: vaultFiles.length,
  };
}

export async function buildAndDownloadUpdatedAppHtml(options?: {
  targetVersion?: string;
  releaseNotes?: string;
  fileName?: string;
  content?: CustomContentStore;
}): Promise<BuildUpdatedHtmlResult> {
  const previousVersion = getEffectiveAppVersion();
  const customVer = options?.targetVersion?.trim();
  const newVersion = customVer && /^\d+\.\d+(\.\d+)?$/.test(customVer) ? customVer : bumpVersionString(previousVersion);
  const currentContent = options?.content || loadContentStore();
  const updatedContent: CustomContentStore = {
    ...currentContent,
    seedVersion: newVersion,
  };
  saveContentStore(updatedContent);

  // Collect all Admin-uploaded / cached media files stored in IndexedDB for curriculum & videos
  const mediaIds = collectContentMediaBlobIds(updatedContent);
  const vaultFiles = await listVaultFilesByIds(mediaIds);

  const { adminPasscodeHash: _omittedAdminHash, ...safeStudentConfig } = updatedContent.config;
  const studentSafeContent: CustomContentStore = {
    ...updatedContent,
    config: safeStudentConfig,
  };

  const seedPayload: EmbeddedAppSeed = {
    version: newVersion,
    builtAt: new Date().toISOString(),
    releaseNotes: options?.releaseNotes?.trim() || undefined,
    is_device_owner: false,
    content: studentSafeContent,
    vaultFiles,
  };

  // Persist the newly published version metadata locally so subsequent exports bump sequentially
  recordPublishedVersionMetadata(newVersion, updatedContent, options?.releaseNotes);

  const { html: baseHtml, source } = await getStandaloneHtmlPayload();

  // Strip any previously injected embedded seed/version meta so we replace cleanly
  let cleanedHtml = baseHtml
    .replace(/<script\s+id=["']icdl-embedded-seed["'][^>]*>[\s\S]*?<\/script>\s*/gi, '')
    .replace(/<meta\s+name=["']icdl-app-version["'][^>]*>\s*/gi, '');

  // Update <title> cleanly to reflect the new version
  if (/<title>[\s\S]*?<\/title>/i.test(cleanedHtml)) {
    cleanedHtml = cleanedHtml.replace(
      /<title>[\s\S]*?<\/title>/i,
      `<title>آکادمی هوشمند ICDL (نسخه به‌روزشده ${newVersion})</title>`
    );
  }

  // Safely serialize seed JSON so embedded </script sequences never break HTML parsing
  const safeSeedJson = JSON.stringify(seedPayload)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');

  const injectionSnippet =
    `    <meta name="icdl-app-version" content="${newVersion}" />\n` +
    `    <script id="icdl-embedded-seed">window.__ICDL_EMBEDDED_SEED__=${safeSeedJson};try{if(window.localStorage&&window.localStorage.getItem('is_device_owner')!=='true'){window.localStorage.setItem('is_device_owner','false');}}catch(e){}</script>\n`;

  let finalHtml = cleanedHtml;
  if (/<\/head>/i.test(finalHtml)) {
    finalHtml = finalHtml.replace(/<\/head>/i, `${injectionSnippet}  </head>`);
  } else if (/<body[^>]*>/i.test(finalHtml)) {
    finalHtml = finalHtml.replace(/<body([^>]*)>/i, `<body$1>\n${injectionSnippet}`);
  } else {
    finalHtml = `${injectionSnippet}${finalHtml}`;
  }

  const fileName = options?.fileName || 'ICDL-Smart-Academy-Updated.html';
  const blob = new Blob([finalHtml], { type: 'text/html;charset=utf-8' });
  const byteSize = blob.size;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);

  return {
    fileName,
    byteSize,
    previousVersion,
    newVersion,
    embeddedVaultFilesCount: vaultFiles.length,
    source,
  };
}
