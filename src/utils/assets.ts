export const GENERATED_IMAGES = {
  workspace: '/src/assets/images/hero_icdl_workspace_1796729768906.jpg',
  hardware: '/src/assets/images/module_hardware_computer_1796729771006.jpg',
  office: '/src/assets/images/module_office_suite_1796729768303.jpg',
  network: '/src/assets/images/module_network_collaboration_1796729770033.jpg',
  certificate: '/src/assets/images/certificate_emblem_bg_1796729768667.jpg',
} as const;

export type GeneratedImageKey = keyof typeof GENERATED_IMAGES;

export interface HumanAvatarPreset {
  id: string;
  label: string;
  bgHex: string;
  skinHex: string;
  hairHex: string;
  shirtHex: string;
  hairStyle: 'short' | 'long' | 'hijab' | 'curly' | 'bun' | 'parted';
  glasses?: boolean;
  beard?: boolean;
}

// ۱۲ آواتار پیش‌فرض با کاراکترهای انسانی متنوع
export const AVATAR_PRESETS: HumanAvatarPreset[] = [
  { id: 'human-1', label: 'آرش', bgHex: '#E0F2FE', skinHex: '#F3C6A5', hairHex: '#1E293B', shirtHex: '#0369A1', hairStyle: 'short' },
  { id: 'human-2', label: 'سارا', bgHex: '#ECFDF5', skinHex: '#F7D3B8', hairHex: '#451A03', shirtHex: '#047857', hairStyle: 'hijab' },
  { id: 'human-3', label: 'امیر', bgHex: '#EEF2FF', skinHex: '#E5B28E', hairHex: '#0F172A', shirtHex: '#4338CA', hairStyle: 'parted', glasses: true },
  { id: 'human-4', label: 'نگار', bgHex: '#FFFBEB', skinHex: '#F6D1B6', hairHex: '#78350F', shirtHex: '#B45309', hairStyle: 'long' },
  { id: 'human-5', label: 'رضا', bgHex: '#F1F5F9', skinHex: '#DCA884', hairHex: '#334155', shirtHex: '#0F766E', hairStyle: 'short', beard: true },
  { id: 'human-6', label: 'مریم', bgHex: '#FDF2F8', skinHex: '#F3C7A9', hairHex: '#1E293B', shirtHex: '#BE185D', hairStyle: 'hijab', glasses: true },
  { id: 'human-7', label: 'کیان', bgHex: '#ECFEFF', skinHex: '#F2C5A4', hairHex: '#27272A', shirtHex: '#0E7490', hairStyle: 'curly' },
  { id: 'human-8', label: 'زهرا', bgHex: '#F0FDF4', skinHex: '#F5CFB4', hairHex: '#3F271E', shirtHex: '#15803D', hairStyle: 'bun' },
  { id: 'human-9', label: 'داود', bgHex: '#FEF3C7', skinHex: '#DDA986', hairHex: '#475569', shirtHex: '#92400E', hairStyle: 'parted', beard: true, glasses: true },
  { id: 'human-10', label: 'مهسا', bgHex: '#F5F3FF', skinHex: '#F7D4BC', hairHex: '#1C1917', shirtHex: '#6D28D9', hairStyle: 'long', glasses: true },
  { id: 'human-11', label: 'پارسا', bgHex: '#E0E7FF', skinHex: '#EEC1A0', hairHex: '#292524', shirtHex: '#1D4ED8', hairStyle: 'curly' },
  { id: 'human-12', label: 'نسترن', bgHex: '#CCFBF1', skinHex: '#F6CEB2', hairHex: '#3B2316', shirtHex: '#0F766E', hairStyle: 'hijab' },
];

export const LEVEL_LABELS = {
  beginner: 'مبتدی',
  intermediate: 'متوسط',
  advanced: 'حرفه‌ای',
} as const;

export function toPersianDigits(value: string | number): string {
  const digits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return String(value).replace(/\d/g, (d) => digits[Number(d)]);
}

export function formatPersianDate(isoString: string): string {
  try {
    const date = new Date(isoString);
    return new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(date);
  } catch {
    return isoString;
  }
}

export function formatDurationSeconds(totalSeconds: number): string {
  const mins = Math.floor(Math.max(0, totalSeconds) / 60);
  const secs = Math.max(0, totalSeconds) % 60;
  const mm = String(mins).padStart(2, '0');
  const ss = String(secs).padStart(2, '0');
  return toPersianDigits(`${mm}:${ss}`);
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '۰ بایت';
  if (bytes < 1024) return `${toPersianDigits(bytes)} بایت`;
  if (bytes < 1024 * 1024) return `${toPersianDigits((bytes / 1024).toFixed(1))} کیلوبایت`;
  return `${toPersianDigits((bytes / (1024 * 1024)).toFixed(1))} مگابایت`;
}

export async function resizeAvatarImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('خطا در خواندن تصویر'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('فایل تصویری معتبر نیست'));
      img.onload = () => {
        const size = 192;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result || ''));
          return;
        }
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

// واژه‌نامه آفلاین ترجمه اصطلاحات انگلیسی به فارسی روان
export const OFFLINE_ENGLISH_PERSIAN_TERMS: { en: string; fa: string; note: string }[] = [
  { en: 'File Explorer', fa: 'مرورگر فایل‌ها (پنجره پوشه‌ها در ویندوز)', note: 'با کلیدهای Win + E باز می‌شود.' },
  { en: 'Desktop', fa: 'میز کار (صفحه اصلی ویندوز)', note: 'نخستین صفحه‌ای که پس از روشن شدن ویندوز می‌بینید.' },
  { en: 'Start Menu', fa: 'منوی شروع (کلید پنجره در گوشه پایین)', note: 'برای باز کردن برنامه‌ها و خاموش کردن رایانه.' },
  { en: 'Taskbar', fa: 'نوار وظیفه (نوار پایین صفحه ویندوز)', note: 'نمایشگر برنامه‌های باز، ساعت، تاریخ و زبان تایپ.' },
  { en: 'Recycle Bin', fa: 'سطل زباله / سطل بازیافت', note: 'فایل‌های پاک‌شده معمولی موقتاً اینجا می‌روند.' },
  { en: 'Copy / Paste', fa: 'رونوشت (کپی) / جایگذاری (پیست)', note: 'کپی با Ctrl + C و جایگذاری با Ctrl + V انجام می‌شود.' },
  { en: 'Cut', fa: 'برش (انتقال کامل به محل جدید)', note: 'با Ctrl + X انجام می‌شود تا فایل جابه‌جا گردد.' },
  { en: 'Save / Save As', fa: 'ذخیره تغییرات / ذخیره با نام یا مسیر جدید', note: 'با Ctrl + S فایل فعلی ذخیره می‌شود.' },
  { en: 'Print', fa: 'چاپ کردن سند یا صفحه', note: 'با Ctrl + P پنجره تنظیمات چاپ باز می‌شود.' },
  { en: 'Undo / Redo', fa: 'بازگشت یک مرحله به عقب / انجام دوباره', note: 'Undo با Ctrl + Z اشتباه تایپی را فوراً برمی‌گرداند.' },
  { en: 'Right-to-Left (RTL)', fa: 'چیدمان راست‌به‌چپ ویژه تایپ فارسی', note: 'در Word با Ctrl + Right Shift فعال می‌شود.' },
  { en: 'RAM / SSD / CPU', fa: 'حافظه موقت / حافظه دائمی پرسرعت / پردازنده مرکزی', note: 'سه قطعه اصلی سخت‌افزار رایانه.' },
  { en: 'Browser / Bookmark', fa: 'مرورگر اینترنت / نشانک (ذخیره آدرس سایت)', note: 'با Ctrl + D صفحه دلخواه نشانک‌گذاری می‌شود.' },
  { en: 'Attachment', fa: 'فایل پیوست (ضمیمه ایمیل)', note: 'آیکون سنجاق (Paperclip) در ایمیل برای پیوست فایل است.' },
  { en: 'Formula / Function', fa: 'فرمول محاسباتی / تابع آماده در اکسل', note: 'همیشه در اکسل با علامت مساوی (=) شروع می‌شود.' },
  { en: 'Slide Master', fa: 'اسلاید الگو در پاورپوینت', note: 'تغییر در آن روی تمام اسلایدها اعمال می‌شود.' },
  { en: 'Primary Key', fa: 'کلید اصلی یکتا در پایگاه داده Access', note: 'برای جلوگیری از ثبت رکورد تکراری و ساخت رابطه.' },
  { en: 'Cloud Storage', fa: 'فضای ذخیره‌سازی ابری (اینترنتی)', note: 'مانند OneDrive و Google Drive برای دسترسی در همه دستگاه‌ها.' },
];

export function translateEnglishTextOffline(text: string): string {
  let out = text;
  const pairs: [RegExp, string][] = [
    [/Computer Essentials/gi, 'مفاهیم پایه رایانه'],
    [/Online Essentials/gi, 'مفاهیم پایه اینترنت'],
    [/Word Processing/gi, 'واژه‌پرداز ورد'],
    [/Spreadsheets/gi, 'صفحه‌گسترده اکسل'],
    [/Presentation/gi, 'ارائه مطالب پاورپوینت'],
    [/Using Databases/gi, 'کار با پایگاه داده اکسس'],
    [/Digital Skills & Online Collaboration/gi, 'مهارت‌های دیجیتال و همکاری آنلاین'],
    [/Microsoft Support Official Training/gi, 'آموزش رسمی پشتیبانی مایکروسافت'],
    [/Microsoft 365 Training Center/gi, 'مرکز آموزش رسمی مایکروسافت ۳۶۵'],
    [/Microsoft Support Training/gi, 'آموزش رسمی پشتیبانی مایکروسافت'],
    [/File Explorer/gi, 'مرورگر فایل‌های ویندوز'],
    [/Recycle Bin/gi, 'سطل بازیافت'],
    [/Touchscreen/gi, 'صفحه لمسی'],
    [/Windows 11/gi, 'ویندوز ۱۱'],
    [/Windows/gi, 'ویندوز'],
    [/Shortcut/gi, 'کلید میانبر'],
    [/Bookmark/gi, 'نشانک'],
    [/Hyperlink/gi, 'پیوند (لینک)'],
    [/Header/gi, 'سرصفحه'],
    [/Footer/gi, 'پاصفحه'],
    [/Margins/gi, 'حاشیه‌های صفحه'],
    [/Justify/gi, 'تراز هم‌تراز از دو طرف'],
    [/Formula/gi, 'فرمول'],
    [/Function/gi, 'تابع'],
    [/Column Chart/gi, 'نمودار ستونی'],
    [/Slide Sorter/gi, 'نمای مرتب‌سازی اسلایدها'],
    [/Slide Show/gi, 'نمایش تمام‌صفحه ارائه'],
    [/Query/gi, 'پرس‌وجو (کوئری)'],
    [/Primary Key/gi, 'کلید اصلی'],
    [/OneDrive/gi, 'فضای ابری وان‌درایو'],
    [/Google Drive/gi, 'گوگل درایو'],
    [/Download/gi, 'دانلود / دریافت'],
    [/Upload/gi, 'بارگذاری / آپلود'],
    [/Settings/gi, 'تنظیمات'],
    [/Password/gi, 'رمز عبور'],
  ];
  for (const [pattern, replacement] of pairs) {
    out = out.replace(pattern, replacement);
  }
  return out;
}
