import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import { registerPwaUpdateBridge, triggerPwaNeedRefreshFlag } from './hooks/useAppUpdater';
import {
  getCachedRemoteHtmlMeta,
  maybeBootCachedRemoteHtmlOnStartup,
} from './services/remoteHtmlUpdate';
import './index.css';

if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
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
  createRoot(document.getElementById('root')!).render(<App />);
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
