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
