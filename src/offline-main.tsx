import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import {
  getCachedRemoteHtmlMeta,
  maybeBootCachedRemoteHtmlOnStartup,
} from './services/remoteHtmlUpdate';

const mountOfflineApp = () => {
  createRoot(document.getElementById('root')!).render(<App />);
};

if (
  typeof window !== 'undefined' &&
  getCachedRemoteHtmlMeta() &&
  !window.__ICDL_REMOTE_SHELL__?.active
) {
  void maybeBootCachedRemoteHtmlOnStartup().then((replaced) => {
    if (!replaced) {
      mountOfflineApp();
    }
  });
} else {
  mountOfflineApp();
}
