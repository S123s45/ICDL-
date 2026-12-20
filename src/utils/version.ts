export const APP_VERSION = '1.2.1';
export const APP_RELEASE_DATE = '۱۴۰۵/۰۹/۳۰';

export const APP_RELEASE_NOTES: string[] = [
  'توسعه بخش گزارش پیشرفت دانشجو با نمودارهای مقایسه‌ای ۷ مهارت، روند زمانی نمرات آزمون‌ها، تفکیک سه سطح و تحلیل آزمونک‌های درس',
  'یکپارچه‌سازی منوی ناوبری در منوی همبرگری (حذف نوار تکراری پایین) و صفحات افقی سازگار با موبایل',
  'تفکیک سرفصل ۷ مهارت در سه سطح مبتدی، متوسط و حرفه‌ای با تصاویر سخت‌افزاری، آزمون جامع فصل و کتابخانه آپلود آفلاین فایل‌ها',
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
