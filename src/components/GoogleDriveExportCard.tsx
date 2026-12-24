import React, { useCallback, useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  CloudUpload,
  Copy,
  Download,
  ExternalLink,
  FileCode2,
  LogOut,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import {
  DriveAuthExpiredError,
  DriveHtmlFileItem,
  deleteDriveFile,
  formatGoogleSignInError,
  googleDriveSignIn,
  googleDriveSignOut,
  initGoogleDriveAuth,
  isRunningInIframe,
  isSafeHttpsUrl,
  listAppDriveHtmlFiles,
  uploadHtmlToGoogleDrive,
} from '../services/googleDrive';
import { downloadStandaloneIndexHtml, getStandaloneHtmlPayload } from '../services/htmlExporter';
import { formatBytes, formatPersianDate, toPersianDigits } from '../utils/assets';

export const GoogleDriveExportCard: React.FC = () => {
  const isFileProtocol = typeof window !== 'undefined' && window.location.protocol === 'file:';

  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [suggestNewTab, setSuggestNewTab] = useState(false);
  const inIframe = isRunningInIframe();
  const currentTabUrl = typeof window !== 'undefined' && isSafeHttpsUrl(window.location.href) ? window.location.href : null;

  const [exportFileName, setExportFileName] = useState<'index.html' | 'ICDL-Academy-Offline.html'>('index.html');
  const [downloadingLocal, setDownloadingLocal] = useState(false);
  const [localSuccessMsg, setLocalSuccessMsg] = useState<string | null>(null);

  const [uploadingDrive, setUploadingDrive] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<DriveHtmlFileItem | null>(null);
  const [driveError, setDriveError] = useState<string | null>(null);

  const [driveFiles, setDriveFiles] = useState<DriveHtmlFileItem[]>([]);
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [pendingDelete, setPendingDelete] = useState<DriveHtmlFileItem | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchDriveFiles = useCallback(async (accessToken: string) => {
    setLoadingFiles(true);
    setDriveError(null);
    try {
      const files = await listAppDriveHtmlFiles(accessToken);
      setDriveFiles(files);
    } catch (err) {
      if (err instanceof DriveAuthExpiredError) {
        setToken(null);
        setNeedsAuth(true);
        setAuthNotice(err.message);
      } else {
        setDriveError('دریافت فهرست فایل‌های Google Drive انجام نشد. لطفاً دوباره تلاش کنید.');
      }
    } finally {
      setLoadingFiles(false);
    }
  }, []);

  useEffect(() => {
    if (isFileProtocol) {
      setIsCheckingAuth(false);
      setNeedsAuth(true);
      return;
    }
    const unsubscribe = initGoogleDriveAuth(
      (signedInUser, accessToken) => {
        setUser(signedInUser);
        setToken(accessToken);
        setNeedsAuth(false);
        setIsCheckingAuth(false);
        void fetchDriveFiles(accessToken);
      },
      (redirectErr) => {
        setUser(null);
        setToken(null);
        setNeedsAuth(true);
        setIsCheckingAuth(false);
        if (redirectErr) {
          const parsed = formatGoogleSignInError(redirectErr);
          setAuthNotice(parsed.message);
          setSuggestNewTab(parsed.suggestNewTab);
        }
      }
    );
    return unsubscribe;
  }, [fetchDriveFiles, isFileProtocol]);

  const handleGoogleLogin = async () => {
    setIsLoggingIn(true);
    setAuthNotice(null);
    setSuggestNewTab(false);
    setDriveError(null);
    try {
      const result = await googleDriveSignIn();
      if (result && 'redirected' in result) {
        return;
      }
      if (result) {
        setUser(result.user);
        setToken(result.accessToken);
        setNeedsAuth(false);
        await fetchDriveFiles(result.accessToken);
      }
    } catch (err) {
      const parsed = formatGoogleSignInError(err);
      setAuthNotice(parsed.message);
      setSuggestNewTab(parsed.suggestNewTab);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleGoogleLogout = async () => {
    await googleDriveSignOut();
    setUser(null);
    setToken(null);
    setNeedsAuth(true);
    setDriveFiles([]);
    setUploadedFile(null);
  };

  const handleLocalDownload = async (targetName: 'index.html' | 'ICDL-Academy-Offline.html') => {
    setDownloadingLocal(true);
    setLocalSuccessMsg(null);
    try {
      const result = await downloadStandaloneIndexHtml(targetName);
      setLocalSuccessMsg(
        `فایل «${result.fileName}» (${formatBytes(result.byteSize)}) با موفقیت روی دستگاه شما ذخیره شد.`
      );
    } catch {
      setLocalSuccessMsg('دانلود فایل HTML با مشکل مواجه شد. لطفاً دوباره امتحان کنید.');
    } finally {
      setDownloadingLocal(false);
    }
  };

  const handleUploadToDrive = async () => {
    if (!token) {
      setNeedsAuth(true);
      setAuthNotice('لطفاً ابتدا با حساب گوگل وارد شوید.');
      return;
    }

    setUploadingDrive(true);
    setDriveError(null);
    setUploadedFile(null);

    try {
      const payload = await getStandaloneHtmlPayload();
      const created = await uploadHtmlToGoogleDrive(token, {
        fileName: exportFileName,
        htmlContent: payload.html,
      });
      setUploadedFile(created);
      await fetchDriveFiles(token);
    } catch (err) {
      if (err instanceof DriveAuthExpiredError) {
        setToken(null);
        setNeedsAuth(true);
        setAuthNotice(err.message);
      } else {
        setDriveError('ارسال فایل به Google Drive انجام نشد. اتصال اینترنت را بررسی کرده و دوباره تلاش کنید.');
      }
    } finally {
      setUploadingDrive(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete || !token) return;
    const target = pendingDelete;
    setDeletingId(target.id);
    setDriveError(null);
    try {
      await deleteDriveFile(token, target.id);
      setPendingDelete(null);
      if (uploadedFile?.id === target.id) {
        setUploadedFile(null);
      }
      await fetchDriveFiles(token);
    } catch (err) {
      if (err instanceof DriveAuthExpiredError) {
        setPendingDelete(null);
        setToken(null);
        setNeedsAuth(true);
        setAuthNotice(err.message);
      } else {
        setDriveError('حذف فایل از Google Drive با خطا مواجه شد.');
      }
    } finally {
      setDeletingId(null);
    }
  };

  const handleCopyLink = async (id: string, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 2000);
    } catch {
      // ignore if clipboard blocked
    }
  };

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div>
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
            <FileCode2 className="h-5 w-5 text-sky-700 dark:text-sky-400" />
            <span>خروجی فایل index.html و ذخیره مستقیم در Google Drive</span>
          </h3>
          <p className="mt-1 text-xs leading-6 text-slate-600 dark:text-slate-400">
            کل برنامه را در یک فایل مستقل با نام <strong className="font-mono-code text-slate-900 dark:text-white">index.html</strong> دانلود کنید یا مستقیماً به Google Drive بفرستید تا بدون محدودیت کوکی و لینک، آن را در اختیار هر هوش مصنوعی دیگری قرار دهید.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={downloadingLocal}
            onClick={() => void handleLocalDownload('index.html')}
            className="inline-flex items-center gap-2 rounded-lg bg-sky-700 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-sky-800 disabled:opacity-60 whitespace-nowrap shrink-0 dark:bg-sky-600 dark:hover:bg-sky-500"
          >
            <Download className="h-4 w-4" />
            <span>{downloadingLocal ? 'در حال آماده‌سازی...' : 'دانلود مستقیم index.html'}</span>
          </button>
          <button
            type="button"
            disabled={downloadingLocal}
            onClick={() => void handleLocalDownload('ICDL-Academy-Offline.html')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-100 disabled:opacity-60 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Download className="h-3.5 w-3.5" />
            <span>نسخه ICDL-Academy-Offline.html</span>
          </button>
        </div>
      </div>

      {localSuccessMsg && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{localSuccessMsg}</span>
        </div>
      )}

      {/* Google Drive Integration Section */}
      {isFileProtocol ? (
        <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-4 text-xs leading-6 text-amber-900 dark:border-amber-900/70 dark:bg-amber-950/30 dark:text-amber-200">
          شما فایل HTML را به‌صورت آفلاین باز کرده‌اید. دانلود مستقیم <span className="font-mono-code font-semibold">index.html</span> در همین حالت کار می‌کند، اما برای ارسال مستقیم به Google Drive کافی است برنامه را از نشانی وب آن باز کنید.
        </div>
      ) : isCheckingAuth ? (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
          <div className="h-4 w-48 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-10 w-56 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
        </div>
      ) : needsAuth ? (
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/80 p-4 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-950">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <CloudUpload className="h-4 w-4 text-sky-700 dark:text-sky-400" />
              <span>اتصال به Google Drive برای ذخیره index.html</span>
            </div>
            <p className="text-xs leading-6 text-slate-600 dark:text-slate-400">
              با ورود به حساب گوگل، برنامه فقط به فایل‌هایی که خودش می‌سازد دسترسی دارد و فایل کامل <span className="font-mono-code">index.html</span> را با اجازه شما مستقیماً در Google Drive شما ذخیره می‌کند.
            </p>
            {authNotice && (
              <div className="space-y-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
                <p className="leading-6 font-medium">{authNotice}</p>
                {currentTabUrl && (suggestNewTab || inIframe) && (
                  <a
                    href={currentTabUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-sky-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-800"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>باز کردن برنامه در تب مستقل مرورگر</span>
                  </a>
                )}
              </div>
            )}
            {!authNotice && inIframe && currentTabUrl && (
              <p className="text-[11px] leading-5 text-slate-500 dark:text-slate-400">
                نکته برای گوشی: اگر مرورگر پنجره ورود گوگل را مسدود کرد،{' '}
                <a
                  href={currentTabUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-sky-700 underline dark:text-sky-400"
                >
                  برنامه را در تب جدید باز کنید
                </a>
                .
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => void handleGoogleLogin()}
            disabled={isLoggingIn}
            className="gsi-material-button inline-flex h-10 shrink-0 items-center gap-3 rounded-full border border-[#747775] bg-white px-4 text-sm font-medium text-[#1F1F1F] transition hover:bg-slate-50 hover:shadow-sm disabled:opacity-60 whitespace-nowrap dark:border-slate-600"
          >
            <span className="h-[18px] w-[18px] shrink-0">
              <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="block h-full w-full">
                <path
                  fill="#EA4335"
                  d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                />
                <path
                  fill="#4285F4"
                  d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                />
                <path
                  fill="#FBBC05"
                  d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                />
                <path
                  fill="#34A853"
                  d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                />
                <path fill="none" d="M0 0h48v48H0z" />
              </svg>
            </span>
            <span>{isLoggingIn ? 'در حال اتصال...' : 'Sign in with Google'}</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950">
          {/* Connected account bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  متصل به Google Drive ({user?.displayName || 'حساب گوگل'})
                </div>
                {user?.email && (
                  <div className="font-mono-code text-[11px] text-slate-500 dark:text-slate-400">{user.email}</div>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => void handleGoogleLogout()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>خروج از Google Drive</span>
            </button>
          </div>

          {/* Upload controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">نام فایل خروجی در درایو:</span>
              <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900">
                {(['index.html', 'ICDL-Academy-Offline.html'] as const).map((nameOpt) => (
                  <button
                    key={nameOpt}
                    type="button"
                    onClick={() => setExportFileName(nameOpt)}
                    className={`font-mono-code rounded-md px-2.5 py-1 text-xs font-medium transition ${
                      exportFileName === nameOpt
                        ? 'bg-sky-700 text-white dark:bg-sky-600'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    {nameOpt}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              disabled={uploadingDrive}
              onClick={() => void handleUploadToDrive()}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              <CloudUpload className="h-4 w-4" />
              <span>
                {uploadingDrive ? 'در حال ارسال به Google Drive...' : `ذخیره ${exportFileName} در Google Drive`}
              </span>
            </button>
          </div>

          {driveError && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
              <span>{driveError}</span>
              {token && (
                <button
                  type="button"
                  onClick={() => void fetchDriveFiles(token)}
                  className="font-semibold underline"
                >
                  تلاش مجدد
                </button>
              )}
            </div>
          )}

          {uploadedFile && (
            <div className="space-y-2 rounded-lg border border-emerald-300 bg-emerald-50 p-3.5 dark:border-emerald-800 dark:bg-emerald-950/40">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-emerald-900 dark:text-emerald-200">
                  فایل «{uploadedFile.name}» با موفقیت در Google Drive ذخیره شد!
                </span>
                {uploadedFile.size && (
                  <span className="tabular-nums text-[11px] text-emerald-800 dark:text-emerald-300">
                    حجم: {formatBytes(Number(uploadedFile.size) || 0)}
                  </span>
                )}
              </div>
              <p className="text-xs leading-6 text-emerald-800 dark:text-emerald-300">
                اکنون می‌توانید این فایل را مستقیماً از Google Drive دانلود کنید یا در هوش مصنوعی دیگری (از طریق گزینه افزودن از Google Drive یا آپلود فایل) بفرستید.
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {isSafeHttpsUrl(uploadedFile.webViewLink) && (
                  <a
                    href={uploadedFile.webViewLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-800"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>مشاهده در Google Drive</span>
                  </a>
                )}
                {isSafeHttpsUrl(uploadedFile.webViewLink) && (
                  <button
                    type="button"
                    onClick={() => void handleCopyLink(uploadedFile.id, uploadedFile.webViewLink!)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs font-medium text-emerald-900 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-slate-900 dark:text-emerald-200"
                  >
                    {copiedId === uploadedFile.id ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copiedId === uploadedFile.id ? 'لینک کپی شد' : 'کپی لینک فایل'}</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Live Drive File List */}
          <div className="space-y-2 border-t border-slate-200 pt-3 dark:border-slate-800">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                فایل‌های HTML ذخیره‌شده در Google Drive شما ({toPersianDigits(driveFiles.length)})
              </span>
              <button
                type="button"
                disabled={loadingFiles || !token}
                onClick={() => token && void fetchDriveFiles(token)}
                className="inline-flex items-center gap-1 text-xs font-medium text-sky-700 hover:underline disabled:opacity-60 dark:text-sky-400"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loadingFiles ? 'animate-spin' : ''}`} />
                <span>بروزرسانی فهرست</span>
              </button>
            </div>

            {loadingFiles ? (
              <div className="space-y-2">
                <div className="h-11 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
                <div className="h-11 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
              </div>
            ) : driveFiles.length === 0 ? (
              <p className="rounded-lg border border-dashed border-slate-300 px-3 py-4 text-center text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
                هنوز فایل HTMLی توسط این برنامه در Google Drive ذخیره نشده است. برای ذخیره، دکمه سبز بالا را بزنید.
              </p>
            ) : (
              <div className="space-y-2">
                {driveFiles.map((file) => (
                  <div
                    key={file.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="min-w-0">
                      <div className="font-mono-code truncate font-semibold text-slate-900 dark:text-white">
                        {file.name}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                        {file.size && <span className="tabular-nums">{formatBytes(Number(file.size) || 0)}</span>}
                        {file.modifiedTime && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{formatPersianDate(file.modifiedTime)}</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {isSafeHttpsUrl(file.webViewLink) && (
                        <>
                          <a
                            href={file.webViewLink}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-sky-700 hover:bg-sky-50 dark:border-slate-700 dark:text-sky-400 dark:hover:bg-slate-800"
                          >
                            <ExternalLink className="h-3 w-3" />
                            <span>باز کردن</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => void handleCopyLink(file.id, file.webViewLink!)}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                          >
                            {copiedId === file.id ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                            <span>{copiedId === file.id ? 'کپی شد' : 'کپی لینک'}</span>
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => setPendingDelete(file)}
                        className="inline-flex items-center gap-1 rounded-md border border-rose-200 px-2.5 py-1 text-[11px] font-medium text-rose-700 hover:bg-rose-50 dark:border-rose-900 dark:text-rose-400 dark:hover:bg-rose-950/50"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>حذف</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mandatory User Confirmation Modal for Destructive Drive Operations */}
      {pendingDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  تأیید حذف فایل از Google Drive
                </h4>
                <p className="mt-1.5 text-xs leading-6 text-slate-600 dark:text-slate-300">
                  آیا مطمئن هستید که می‌خواهید فایل{' '}
                  <strong className="font-mono-code text-slate-900 dark:text-white">{pendingDelete.name}</strong> را از
                  Google Drive خود حذف کنید؟ این عمل قابل بازگشت نیست.
                </p>
              </div>
            </div>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={deletingId === pendingDelete.id}
                onClick={() => setPendingDelete(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                انصراف
              </button>
              <button
                type="button"
                disabled={deletingId === pendingDelete.id}
                onClick={() => void handleConfirmDelete()}
                className="rounded-lg bg-rose-700 px-4 py-2 text-xs font-medium text-white hover:bg-rose-800 disabled:opacity-60"
              >
                {deletingId === pendingDelete.id ? 'در حال حذف...' : 'تأیید و حذف از درایو'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
