import { safeStorage } from './safeStorage';

export const APP_VERSION = '1.3.0';
export const APP_RELEASE_DATE = '۱۴۰۵/۱۰/۰۱';

export const APP_RELEASE_NOTES: string[] = [
  'بازطراحی کامل ۴۲ ریزدرس موضوعی در هر ۳ سطح مقدماتی، متوسط و حرفه‌ای با ساختار ۴ بخشی مستقل و تصاویر واقعی سخت‌افزاری',
  'پخش مستقیم ویدیوهای داخلی، ترجمه کامل فارسی آفلاین هر ۴۲ ویدیو، دکمه دانلود مستقیم ویدیو و پاسخ‌نامه تشریحی دلیل نادرستی گزینه‌ها',
  'توسعه نقشه کامل کیبورد (با کلیدهای F1-F12، PrtSc و Home) و امکان ویرایش کامل دروس و ویدیوهای MP4 در تنظیمات پیشرفته',
];

export const OFFICIAL_SHARED_URL = 'https://ais-pre-yxjwiourxnxnyorxdglzfu-538754352235.us-east5.run.app';
export const OFFICIAL_DEV_URL = 'https://ais-dev-yxjwiourxnxnyorxdglzfu-538754352235.us-east5.run.app';

export function compareSemver(a: string, b: string): number {
  const pa = a.split('.').map((n) => parseInt(n, 10) || 0);
  const pb = b.split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i += 1) {
    const da = pa[i] || 0;
    const db = pb[i] || 0;
    if (da > db) return 1;
    if (da < db) return -1;
  }
  return 0;
}

export function bumpVersionString(version: string): string {
  const parts = version
    .trim()
    .split('.')
    .map((p) => parseInt(p, 10));
  if (parts.some((n) => Number.isNaN(n)) || parts.length === 0) {
    return '1.3.1';
  }
  if (parts.length === 1) {
    return `${parts[0]}.1`;
  }
  if (parts.length === 2) {
    return `${parts[0]}.${parts[1] + 1}`;
  }
  const next = [...parts];
  next[next.length - 1] = next[next.length - 1] + 1;
  return next.join('.');
}

export function getEffectiveAppVersion(): string {
  let effective = APP_VERSION;
  if (typeof window !== 'undefined') {
    const embeddedVer = (window as unknown as { __ICDL_EMBEDDED_SEED__?: { version?: string } })
      .__ICDL_EMBEDDED_SEED__?.version;
    if (embeddedVer && compareSemver(embeddedVer, effective) > 0) {
      effective = embeddedVer;
    }
    try {
      const publishedVer = safeStorage.getItem('icdl_family_v1_published_version');
      if (publishedVer && compareSemver(publishedVer, effective) > 0) {
        effective = publishedVer;
      }
    } catch {
      // ignore localStorage read errors
    }
  }
  return effective;
}

export function normalizeReleaseNotes(notes?: string | string[] | null): string[] {
  if (!notes) return [];
  if (Array.isArray(notes)) {
    return notes.map((n) => String(n).trim()).filter(Boolean);
  }
  return String(notes)
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-•*]\s*/, '').trim())
    .filter(Boolean);
}
