import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import { registerPwaUpdateBridge, triggerPwaNeedRefreshFlag } from './hooks/useAppUpdater';
import {
  getCachedRemoteHtmlMeta,
  maybeBootCachedRemoteHtmlOnStartup,
} from './services/remoteHtmlUpdate';
import './index.css';

if (typeof window !== 'undefined' && window.location.protocol !== 'file:' && 'serviceWorker' in navigator) {
  try {
    const updateSW = registerSW({
      immediate: true,
      onNeedRefresh() {
        triggerPwaNeedRefreshFlag();
      },
      onRegisteredSW(_swUrl, registration) {
        registerPwaUpdateBridge({ updateSW, registration });
      },
    });
    registerPwaUpdateBridge({ updateSW });
  } catch {
    // Service worker registration skipped in restricted preview contexts
  }
}

const mountApp = () => {
  const rootEl = document.getElementById('root');
  if (!rootEl) return;
  try {
    createRoot(rootEl).render(<App />);
  } catch (err) {
    console.error('Failed to mount app:', err);
    rootEl.innerHTML =
      '<div dir="rtl" style="font-family:Vazirmatn,Tahoma,sans-serif;max-width:460px;margin:64px auto;padding:24px;border:1px solid #fecdd3;border-radius:16px;background:#fff;text-align:center;color:#0f172a">' +
      '<h2 style="margin:0 0 8px;font-size:18px">خطا در راه‌اندازی برنامه</h2>' +
      '<p style="margin:0 0 16px;font-size:13px;line-height:1.8;color:#475569">لطفاً یک بار صفحه را تازه‌سازی کنید. سوابق یادگیری شما محفوظ است.</p>' +
      '<button onclick="location.reload()" style="padding:10px 18px;border:none;border-radius:10px;background:#0369a1;color:#fff;font-size:13px;cursor:pointer">تازه‌سازی صفحه</button>' +
      '</div>';
  }
};

if (getCachedRemoteHtmlMeta() && !window.__ICDL_REMOTE_SHELL__?.active) {
  void maybeBootCachedRemoteHtmlOnStartup().then((replaced) => {
    if (!replaced) {
      mountApp();
    }
  });
} else {
  mountApp();
}
