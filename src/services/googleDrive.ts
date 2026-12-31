import { getApps, initializeApp } from 'firebase/app';
import {
  Auth,
  GoogleAuthProvider,
  User,
  getAuth,
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

export const SCOPES = ['https://www.googleapis.com/auth/drive.file'] as const;

let cachedAuth: Auth | null = null;
let cachedProvider: GoogleAuthProvider | null = null;
let isSigningIn = false;
let cachedAccessToken: string | null = null;

export function isOfflineOrRestrictedProtocol(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const proto = window.location.protocol;
    return proto === 'file:' || proto === 'content:';
  } catch {
    return true;
  }
}

export function isGapiLoaded(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return Boolean((window as Window & { gapi?: unknown }).gapi);
  } catch {
    return false;
  }
}

function getFirebaseAuthSafe(): Auth | null {
  if (isOfflineOrRestrictedProtocol()) return null;
  if (cachedAuth) return cachedAuth;
  try {
    const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
    cachedAuth = getAuth(app);
    return cachedAuth;
  } catch (err) {
    console.warn('Google Drive Auth skipped safely:', err);
    return null;
  }
}

function getGoogleProviderSafe(): GoogleAuthProvider | null {
  if (isOfflineOrRestrictedProtocol()) return null;
  if (cachedProvider) return cachedProvider;
  try {
    const p = new GoogleAuthProvider();
    for (const scope of SCOPES) {
      p.addScope(scope);
    }
    p.setCustomParameters({ prompt: 'select_account' });
    cachedProvider = p;
    return cachedProvider;
  } catch (err) {
    console.warn('Google Drive Provider skipped safely:', err);
    return null;
  }
}

export class DriveAuthExpiredError extends Error {
  constructor(message = 'نشست اتصال به Google Drive منقضی شده است. لطفاً دوباره با حساب گوگل وارد شوید.') {
    super(message);
    this.name = 'DriveAuthExpiredError';
  }
}

export interface DriveHtmlFileItem {
  id: string;
  name: string;
  mimeType?: string;
  size?: string;
  modifiedTime?: string;
  webViewLink?: string;
  webContentLink?: string;
}

export function isSafeHttpsUrl(url?: string): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isRunningInIframe(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export function formatGoogleSignInError(err: unknown): { message: string; code: string; suggestNewTab: boolean } {
  const code =
    typeof err === 'object' && err !== null && 'code' in err && typeof (err as { code?: unknown }).code === 'string'
      ? (err as { code: string }).code
      : 'unknown';
  const rawMsg =
    err instanceof Error ? err.message : typeof err === 'string' ? err : '';

  const inIframe = isRunningInIframe();

  if (code === 'auth/popup-blocked') {
    return {
      code,
      suggestNewTab: inIframe,
      message: inIframe
        ? 'مرورگر گوشی پنجره ورود گوگل را در نمای پیش‌نمایش مسدود کرد. روی دکمه «باز کردن برنامه در تب جدید» زیر بزنید و آنجا وارد گوگل درایو شوید.'
        : 'مرورگر پنجره بازشو (Popup) ورود را مسدود کرد. لطفاً اجازه نمایش پاپ‌آپ را بدهید یا دوباره تلاش کنید.',
    };
  }
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return {
      code,
      suggestNewTab: inIframe,
      message: 'پنجره ورود گوگل پیش از تکمیل بسته شد. دوباره روی دکمه ورود بزنید و اگر داخل پیش‌نمایش هستید، برنامه را در تب جدید باز کنید.',
    };
  }
  if (code === 'auth/unauthorized-domain') {
    return {
      code,
      suggestNewTab: false,
      message: `دامنه فعلی (${typeof window !== 'undefined' ? window.location.hostname : ''}) در فهرست دامنه‌های مجاز ورود گوگل ثبت نشده است. کد خطا: ${code}`,
    };
  }
  if (code === 'auth/operation-not-supported-in-this-environment' || code === 'auth/web-storage-unsupported') {
    return {
      code,
      suggestNewTab: true,
      message: 'مرورگر در حالت پیش‌نمایش یا حریم خصوصی محدود اجازه ذخیره موقت نشست ورود را نداد. برنامه را در تب مستقل مرورگر باز کنید.',
    };
  }
  if (code === 'auth/network-request-failed') {
    return {
      code,
      suggestNewTab: false,
      message: 'اتصال اینترنت یا دسترسی به سرورهای گوگل در این لحظه برقرار نشد. اینترنت را بررسی کنید.',
    };
  }

  return {
    code,
    suggestNewTab: inIframe,
    message: inIframe
      ? `خطا هنگام ورود به گوگل درایو (${code}). در گوشی معمولاً به دلیل اجرا داخل پیش‌نمایش AI Studio این خطا رخ می‌دهد؛ دکمه «باز کردن در تب جدید» زیر را بزنید و آنجا وارد شوید.`
      : `خطا هنگام ورود به Google Drive (${code}${rawMsg ? `: ${rawMsg}` : ''}).`,
  };
}

export function initGoogleDriveAuth(
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: (redirectError?: unknown) => void
) {
  if (isOfflineOrRestrictedProtocol() || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
    if (onAuthFailure) onAuthFailure();
    return () => {};
  }

  const auth = getFirebaseAuthSafe();
  if (!auth) {
    if (onAuthFailure) onAuthFailure();
    return () => {};
  }

  let active = true;
  let unsubscribeAuth: (() => void) | null = null;

  void (async () => {
    try {
      const redirectResult = await getRedirectResult(auth);
      if (active && redirectResult?.user) {
        const credential = GoogleAuthProvider.credentialFromResult(redirectResult);
        if (credential?.accessToken) {
          cachedAccessToken = credential.accessToken;
          if (onAuthSuccess) onAuthSuccess(redirectResult.user, cachedAccessToken);
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err || '');
      if (msg.includes('getContext') || msg.includes('gapi') || isOfflineOrRestrictedProtocol()) {
        console.warn('Google Drive redirect check skipped silently:', msg);
      } else if (active && onAuthFailure) {
        onAuthFailure(err);
      }
    }

    if (!active) return;

    try {
      unsubscribeAuth = onAuthStateChanged(auth, (user: User | null) => {
        if (!active) return;
        if (user) {
          if (cachedAccessToken) {
            if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
          } else if (!isSigningIn) {
            cachedAccessToken = null;
            if (onAuthFailure) onAuthFailure();
          }
        } else {
          cachedAccessToken = null;
          if (onAuthFailure) onAuthFailure();
        }
      });
    } catch (err) {
      console.warn('Google Drive auth listener skipped silently:', err);
      if (active && onAuthFailure) onAuthFailure();
    }
  })();

  return () => {
    active = false;
    if (unsubscribeAuth) unsubscribeAuth();
  };
}

export async function googleDriveSignIn(): Promise<{ user: User; accessToken: string } | { redirected: true } | null> {
  if (isOfflineOrRestrictedProtocol()) {
    return null;
  }
  const auth = getFirebaseAuthSafe();
  const provider = getGoogleProviderSafe();
  if (!auth || !provider) {
    return null;
  }

  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('دریافت کلید دسترسی Google Drive انجام نشد.');
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (err: unknown) {
    const rawMsg = err instanceof Error ? err.message : String(err || '');
    if (rawMsg.includes('getContext') || rawMsg.includes('gapi')) {
      console.warn('Google Drive sign-in skipped silently due to missing gapi/getContext:', rawMsg);
      return null;
    }

    const code =
      typeof err === 'object' && err !== null && 'code' in err && typeof (err as { code?: unknown }).code === 'string'
        ? (err as { code: string }).code
        : '';

    const shouldTryRedirect =
      !isRunningInIframe() &&
      (code === 'auth/popup-blocked' ||
        code === 'auth/operation-not-supported-in-this-environment' ||
        code === 'auth/cancelled-popup-request');

    if (shouldTryRedirect) {
      await signInWithRedirect(auth, provider);
      return { redirected: true };
    }
    throw err;
  } finally {
    isSigningIn = false;
  }
}

export async function googleDriveSignOut(): Promise<void> {
  cachedAccessToken = null;
  const auth = getFirebaseAuthSafe();
  if (!auth) return;
  try {
    await auth.signOut();
  } catch (err) {
    console.warn('Google Drive sign-out skipped silently:', err);
  }
}

export function getGoogleDriveAccessToken(): string | null {
  return cachedAccessToken;
}

export async function listAppDriveHtmlFiles(accessToken: string): Promise<DriveHtmlFileItem[]> {
  const params = new URLSearchParams({
    q: "trashed = false and mimeType = 'text/html'",
    fields: 'files(id,name,mimeType,size,modifiedTime,webViewLink,webContentLink)',
    orderBy: 'modifiedTime desc',
    pageSize: '20',
  });

  const res = await fetch(`https://www.googleapis.com/drive/v3/files?${params.toString()}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (res.status === 401) {
    cachedAccessToken = null;
    throw new DriveAuthExpiredError();
  }

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(errText || 'خطا در دریافت فهرست فایل‌های Google Drive.');
  }

  const data = (await res.json()) as { files?: DriveHtmlFileItem[] };
  return Array.isArray(data.files) ? data.files : [];
}

export async function uploadHtmlToGoogleDrive(
  accessToken: string,
  options: {
    fileName: string;
    htmlContent: string;
    description?: string;
  }
): Promise<DriveHtmlFileItem> {
  const safeName = options.fileName.trim().endsWith('.html')
    ? options.fileName.trim()
    : `${options.fileName.trim() || 'index'}.html`;

  const metadata = {
    name: safeName,
    mimeType: 'text/html',
    description:
      options.description ||
      'نسخه کامل تک‌فایل HTML برنامه آکادمی هوشمند ICDL (قابل استفاده آفلاین و ارسال به هوش مصنوعی)',
  };

  const form = new FormData();
  form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json;charset=utf-8' }));
  form.append('file', new Blob([options.htmlContent], { type: 'text/html;charset=utf-8' }));

  const res = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,size,modifiedTime,webViewLink,webContentLink',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      body: form,
    }
  );

  if (res.status === 401) {
    cachedAccessToken = null;
    throw new DriveAuthExpiredError();
  }

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(errText || 'آپلود فایل در Google Drive با خطا مواجه شد.');
  }

  return (await res.json()) as DriveHtmlFileItem;
}

export async function deleteDriveFile(accessToken: string, fileId: string): Promise<void> {
  const res = await fetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (res.status === 401) {
    cachedAccessToken = null;
    throw new DriveAuthExpiredError();
  }

  if (!res.ok && res.status !== 204) {
    const errText = await res.text().catch(() => '');
    throw new Error(errText || 'حذف فایل از Google Drive انجام نشد.');
  }
}
