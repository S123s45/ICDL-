import { getApps, initializeApp } from 'firebase/app';
import { GoogleAuthProvider, User, getAuth, onAuthStateChanged, signInWithPopup } from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

export const SCOPES = ['https://www.googleapis.com/auth/drive.file'] as const;

const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
const auth = getAuth(app);

const provider = new GoogleAuthProvider();
for (const scope of SCOPES) {
  provider.addScope(scope);
}

let isSigningIn = false;
let cachedAccessToken: string | null = null;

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

export function initGoogleDriveAuth(
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) {
  return onAuthStateChanged(auth, (user: User | null) => {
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
}

export async function googleDriveSignIn(): Promise<{ user: User; accessToken: string } | null> {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('دریافت کلید دسترسی Google Drive انجام نشد.');
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
}

export async function googleDriveSignOut(): Promise<void> {
  await auth.signOut();
  cachedAccessToken = null;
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
      'نسخه کامل تک‌فایل HTML برنامه آکادمی خانگی ICDL (قابل استفاده آفلاین و ارسال به هوش مصنوعی)',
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
