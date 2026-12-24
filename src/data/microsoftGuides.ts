import { Lesson, SkillModuleId } from '../types/icdl';

export interface MicrosoftOfficialModuleGuide {
  moduleId: SkillModuleId;
  title: string;
  officialUrl: string;
  officialUrlLabel: string;
  secondaryUrl?: string;
  secondaryUrlLabel?: string;
  englishOverview: string;
  persianOverview: string;
  officialTopics: { en: string; fa: string }[];
}

export const MICROSOFT_OFFICIAL_GUIDES: Record<SkillModuleId, MicrosoftOfficialModuleGuide> = {
  'computer-essentials': {
    moduleId: 'computer-essentials',
    title: 'راهنمای رسمی مایکروسافت برای ویندوز و مبانی رایانه',
    officialUrl: 'https://support.microsoft.com/en-us/windows',
    officialUrlLabel: 'مشاهده آموزش رسمی ویندوز در سایت مایکروسافت',
    secondaryUrl: 'https://support.microsoft.com/en-us/security',
    secondaryUrlLabel: 'مرکز رسمی امنیت ویندوز مایکروسافت',
    englishOverview:
      'Windows Official Support & Training: Learn desktop navigation, File Explorer file management, keyboard language switching (Alt+Shift), Display & Printer Settings (Win+I), and Windows Security protection.',
    persianOverview:
      'راهنمای رسمی ویندوز مایکروسافت شامل آموزش مدیریت پنجره‌ها و میز کار، کار با File Explorer برای ساخت و جابه‌جایی پوشه‌ها، تنظیم نمایشگر و چاپگر در Settings (Win+I)، تغییر زبان تایپ و حفاظت از سیستم با Windows Security است.',
    officialTopics: [
      {
        en: 'Manage files and folders in File Explorer using Win+E, F2 rename, and ZIP compression.',
        fa: 'مدیریت فایل‌ها و پوشه‌ها در File Explorer با میانبر Win+E، تغییر نام F2 و فشرده‌سازی ZIP.',
      },
      {
        en: 'Configure Windows Settings (Win+I), Display scale, and cancel print jobs in Printer Queue.',
        fa: 'تنظیمات سیستم با Win+I، مقیاس نمایشگر و لغو سند اشتباه در صف چاپگر (Print Queue).',
      },
      {
        en: 'Protect your PC against ransomware with Windows Security and offline backups.',
        fa: 'محافظت از رایانه در برابر باج‌افزار با سپر امنیتی Windows Security و نسخه پشتیبان آفلاین.',
      },
    ],
  },
  'online-essentials': {
    moduleId: 'online-essentials',
    title: 'راهنمای رسمی مایکروسافت برای مرورگر Edge و ایمیل Outlook',
    officialUrl: 'https://support.microsoft.com/en-us/microsoft-edge',
    officialUrlLabel: 'مشاهده آموزش رسمی Microsoft Edge در سایت مایکروسافت',
    secondaryUrl: 'https://support.microsoft.com/en-us/outlook',
    secondaryUrlLabel: 'مشاهده آموزش رسمی ایمیل Outlook در سایت مایکروسافت',
    englishOverview:
      'Microsoft Edge & Outlook Official Guide: Understand HTTPS URLs, tab shortcuts (Ctrl+T, Ctrl+Shift+T), bookmarks (Ctrl+D), InPrivate browsing, phishing detection, and To/CC/BCC email privacy.',
    persianOverview:
      'آموزش رسمی مایکروسافت برای اینترنت و ارتباطات شامل تحلیل آدرس URL و قفل HTTPS، مدیریت برگه‌ها و نشانک‌ها در مرورگر، مرور ناشناس، شناسایی صفحات جعلی فیشینگ و ارسال ایمیل حرفه‌ای با شناخت To، CC و BCC است.',
    officialTopics: [
      {
        en: 'Analyze URL domains (.edu, .gov, .org), verify HTTPS, and restore closed tabs with Ctrl+Shift+T.',
        fa: 'تشخیص دامنه‌های رسمی، بررسی نشانی سایت با HTTPS و بازگردانی برگه بسته‌شده با Ctrl+Shift+T.',
      },
      {
        en: 'Send group emails securely using BCC to protect recipients’ email addresses.',
        fa: 'ارسال ایمیل گروهی امن با فیلد BCC برای پنهان ماندن آدرس گیرندگان نزد دیگران.',
      },
      {
        en: 'Distinguish Reply, Reply All, and Forward and safely handle email attachments.',
        fa: 'تفکیک دقیق Reply، Reply All و Forward و بررسی ایمن فایل‌های پیوست قبل از باز کردن.',
      },
    ],
  },
  'word-processing': {
    moduleId: 'word-processing',
    title: 'راهنمای رسمی مایکروسافت برای واژه‌پرداز Word',
    officialUrl: 'https://support.microsoft.com/en-us/word',
    officialUrlLabel: 'مشاهده آموزش رسمی Microsoft Word در سایت مایکروسافت',
    englishOverview:
      'Microsoft 365 Word Training: Create structured documents with Page Breaks (Ctrl+Enter), RTL Persian formatting, Justify alignment, Tables, Picture Wrap Text, A4 Margins, Table of Contents, and Mail Merge.',
    persianOverview:
      'مرکز آموزش رسمی Microsoft Word شامل اصول صفحه جدید (Ctrl+Enter)، راست‌به‌چپ استاندارد فارسی (RTL)، تراز دوطرفه Justify، طراحی جدول، چیدمان تصویر با Wrap Text، تنظیم حاشیه برگه A4، فهرست مطالب خودکار و Mail Merge است.',
    officialTopics: [
      {
        en: 'Use Right-to-Left Text Direction and Ctrl+Enter Page Breaks for clean Persian documents.',
        fa: 'فعال‌سازی جهت راست‌به‌چپ واقعی (RTL) و استفاده از Ctrl+Enter برای صفحه جدید.',
      },
      {
        en: 'Build RTL tables with Merge Cells and configure Picture Wrap Text (Square / In Front of Text).',
        fa: 'طراحی جدول راست‌به‌چپ با ادغام سلول‌ها و آزادسازی حرکت تصویر با Wrap Text.',
      },
      {
        en: 'Apply Heading Styles to generate an automatic Table of Contents and export to PDF.',
        fa: 'اعمال سبک‌های Heading برای ساخت فهرست مطالب خودکار و خروجی استاندارد PDF.',
      },
    ],
  },
  spreadsheets: {
    moduleId: 'spreadsheets',
    title: 'راهنمای رسمی مایکروسافت برای صفحه‌گسترده Excel',
    officialUrl: 'https://support.microsoft.com/en-us/excel',
    officialUrlLabel: 'مشاهده آموزش رسمی Microsoft Excel در سایت مایکروسافت',
    englishOverview:
      'Microsoft 365 Excel Training: Master Workbook/Worksheet navigation, Sheet Right-to-Left layout, dynamic formulas (=), Fill Handle, SUM/AVERAGE/MIN/MAX/COUNT, Absolute References ($A$1 via F4), IF, Charts, and Sort/Filter.',
    persianOverview:
      'مرکز آموزش رسمی Microsoft Excel شامل ساختار کتاب کار و کاربرگ، راست‌به‌چپ کردن شیت فارسی، فرمول‌نویسی پویا با علامت مساوی، توابع پرکاربرد، آدرس‌دهی مطلق با کلید F4، تابع شرطی IF، رسم نمودارهای تحلیلی و فیلتر با Ctrl+Shift+L است.',
    officialTopics: [
      {
        en: 'Switch Sheet Right-to-Left and fix ### column width displays by double-clicking column borders.',
        fa: 'راست‌به‌چپ کردن شیت در Page Layout و رفع نمایش ### با تنظیم عرض ستون.',
      },
      {
        en: 'Lock fixed cells using Absolute References ($B$2 via F4) and write logical IF conditions.',
        fa: 'ثابت‌کردن آدرس سلول با علامت دلار (کلید F4) و نوشتن فرمول شرطی IF.',
      },
      {
        en: 'Create Column, Line, and Pie charts without total rows and filter tables with Ctrl+Shift+L.',
        fa: 'رسم نمودار بدون ردیف جمع کل و فعال‌سازی فیلتر سریع با Ctrl+Shift+L.',
      },
    ],
  },
  presentation: {
    moduleId: 'presentation',
    title: 'راهنمای رسمی مایکروسافت برای ارائه‌سازی PowerPoint',
    officialUrl: 'https://support.microsoft.com/en-us/powerpoint',
    officialUrlLabel: 'مشاهده آموزش رسمی Microsoft PowerPoint در سایت مایکروسافت',
    englishOverview:
      'Microsoft 365 PowerPoint Training: Build impactful presentations with New Slide (Ctrl+M), Slide Layouts, Slide Sorter, Slide Master for consistent branding, SmartArt, Charts with Edit Data, Transitions, and F5 Slide Show.',
    persianOverview:
      'مرکز آموزش رسمی Microsoft PowerPoint شامل افزودن اسلاید (Ctrl+M)، چیدمان استاندارد، مدیریت یکپارچه لوگو و فونت با Slide Master، نمودارها و جدول خلاصه، تنظیم گذار و انیمیشن ملایم و اجرای ارائه با کلید F5 است.',
    officialTopics: [
      {
        en: 'Apply the 6x6 readability rule and organize slide sequence inside Slide Sorter view.',
        fa: 'رعایت قانون ۶×۶ برای خلاصه‌نویسی اسلایدها و مرتب‌سازی در نمای Slide Sorter.',
      },
      {
        en: 'Edit logos, headers, and slide numbers once across all slides using View > Slide Master.',
        fa: 'افزودن یکباره لوگو و تنظیم فونت کل اسلایدها از نمای Slide Master.',
      },
      {
        en: 'Run Slide Show from the start with F5 or from the current slide with Shift+F5.',
        fa: 'اجرای تمام‌صفحه ارائه از ابتدا با کلید F5 و از اسلاید جاری با Shift+F5.',
      },
    ],
  },
  database: {
    moduleId: 'database',
    title: 'راهنمای رسمی مایکروسافت برای پایگاه داده Access',
    officialUrl: 'https://support.microsoft.com/en-us/access',
    officialUrlLabel: 'مشاهده آموزش رسمی Microsoft Access در سایت مایکروسافت',
    englishOverview:
      'Microsoft 365 Access Training: Understand relational databases, Records vs Fields, Design View Data Types, Primary Key uniqueness, One-to-Many Table Relationships with Referential Integrity, Query Criteria (Between, Like), Forms, and Reports.',
    persianOverview:
      'مرکز آموزش رسمی Microsoft Access شامل ساختار جداول رابطه‌ای، تفاوت رکورد و فیلد، تعریف نوع داده‌ها و کلید اصلی (Primary Key)، برقراری ارتباط یک‌به‌چند همراه با یکپارچگی ارجاعی، طراحی Query با Criteria و ساخت Form و Report است.',
    officialTopics: [
      {
        en: 'Define Primary Keys (unique, non-null IDs) and select accurate Field Data Types in Design View.',
        fa: 'تعیین کلید اصلی یکتا (Primary Key) و انتخاب نوع داده مناسب در Design View.',
      },
      {
        en: 'Link tables via Database Tools > Relationships and enforce Referential Integrity.',
        fa: 'ایجاد رابطه بین جداول و فعال‌سازی Enforce Referential Integrity برای جلوگیری از رکورد یتیم.',
      },
      {
        en: 'Filter database records with Criteria (>=, Between...And, Like) and AND/OR Query rows.',
        fa: 'استخراج دقیق داده‌ها در Query Design با عملگرهای شرطی و منطق سطری AND/OR.',
      },
    ],
  },
  'digital-collaboration': {
    moduleId: 'digital-collaboration',
    title: 'راهنمای رسمی مایکروسافت برای فضای ابری OneDrive و امنیت دیجیتال',
    officialUrl: 'https://support.microsoft.com/en-us/onedrive',
    officialUrlLabel: 'مشاهده آموزش رسمی Microsoft OneDrive در سایت مایکروسافت',
    secondaryUrl: 'https://support.microsoft.com/en-us/security',
    secondaryUrlLabel: 'مشاهده راهنمای رسمی امنیت حساب مایکروسافت',
    englishOverview:
      'Microsoft OneDrive & Security Training: Upload, sync, and collaborate on cloud files with View vs Edit permissions, configure Strong Passwords & Two-Factor Authentication (2FA), and manage online meetings safely.',
    persianOverview:
      'مرکز آموزش رسمی Microsoft OneDrive و امنیت دیجیتال شامل همگام‌سازی خودکار فایل‌ها در ابر، اشتراک‌گذاری با سطوح دسترسی Can View و Can Edit، رمزهای عبور قدرتمند، تایید هویت دو مرحله‌ای (2FA) و مدیریت حرفه‌ای جلسات آنلاین است.',
    officialTopics: [
      {
        en: 'Sync files between mobile and desktop safely and manage View-only vs Edit sharing permissions.',
        fa: 'همگام‌سازی امن فایل‌ها بین موبایل و رایانه و تعیین سطح دسترسی مشاهده یا ویرایش.',
      },
      {
        en: 'Protect accounts with strong 12+ character passphrases and Two-Factor Authentication (2FA).',
        fa: 'محافظت از حساب‌های کاربری با رمز عبور قوی و ورود دومرحله‌ای (2FA).',
      },
      {
        en: 'Mute microphone when listening in Teams/Meet sessions and verify official shared links.',
        fa: 'مدیریت میکروفن و اشتراک‌گذاری صفحه در جلسات آنلاین و بررسی امنیت لینک‌ها.',
      },
    ],
  },
};

export function getMicrosoftGuideForLesson(lesson: Lesson): {
  title: string;
  officialUrl: string;
  officialUrlLabel: string;
  englishOverview: string;
  persianOverview: string;
  officialTopics: { en: string; fa: string }[];
} {
  const base = MICROSOFT_OFFICIAL_GUIDES[lesson.moduleId] || MICROSOFT_OFFICIAL_GUIDES['computer-essentials'];

  // Pick Outlook or Security URL when lesson specifically focuses on email or security
  let officialUrl = base.officialUrl;
  let officialUrlLabel = base.officialUrlLabel;
  if (
    lesson.moduleId === 'online-essentials' &&
    (lesson.id === 'm2-l4' || lesson.id === 'm2-l5') &&
    base.secondaryUrl
  ) {
    officialUrl = base.secondaryUrl;
    officialUrlLabel = base.secondaryUrlLabel || base.officialUrlLabel;
  } else if (
    (lesson.moduleId === 'computer-essentials' && (lesson.id === 'm1-l5' || lesson.id === 'm1-l6')) ||
    (lesson.moduleId === 'digital-collaboration' &&
      (lesson.id === 'm7-l4' || lesson.id === 'm7-l5' || lesson.id === 'm7-l6'))
  ) {
    if (base.secondaryUrl) {
      officialUrl = base.secondaryUrl;
      officialUrlLabel = base.secondaryUrlLabel || base.officialUrlLabel;
    }
  }

  return {
    title: base.title,
    officialUrl,
    officialUrlLabel,
    englishOverview: base.englishOverview,
    persianOverview: base.persianOverview,
    officialTopics: base.officialTopics,
  };
}
