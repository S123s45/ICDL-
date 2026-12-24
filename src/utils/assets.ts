import workspaceImg from '../assets/images/hero_icdl_workspace_1796729768906.jpg';
import hardwareImg from '../assets/images/module_hardware_computer_1796729771006.jpg';
import officeImg from '../assets/images/module_office_suite_1796729768303.jpg';
import networkImg from '../assets/images/module_network_collaboration_1796729770033.jpg';
import certificateImg from '../assets/images/certificate_emblem_bg_1796729768667.jpg';
import { LessonVisualKey } from '../types/icdl';

export const GENERATED_IMAGES = {
  workspace: workspaceImg,
  hardware: hardwareImg,
  office: officeImg,
  network: networkImg,
  certificate: certificateImg,
} as const;

export type GeneratedImageKey = keyof typeof GENERATED_IMAGES;

export const REAL_HARDWARE_PHOTOS: Partial<
  Record<LessonVisualKey, { url: string; credit: string }>
> = {
  cpu: {
    url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Cpu-processor.jpg?width=800',
    credit: 'Wikimedia Commons · پردازنده واقعی رایانه (CPU)',
  },
  ram: {
    url: 'https://commons.wikimedia.org/wiki/Special:FilePath/DDR4_Ram_IMGP5859_smial_wp.jpg?width=800',
    credit: 'Wikimedia Commons · ماژول واقعی حافظه DDR4 RAM',
  },
  storage: {
    url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Hard_disk_drive.JPG?width=800',
    credit: 'Wikimedia Commons · دیسک سخت مکانیکی واقعی (HDD)',
  },
  'ssd-nvme': {
    url: 'https://commons.wikimedia.org/wiki/Special:FilePath/M.2_and_mSATA_SSDs_comparison.jpg?width=800',
    credit: 'Wikimedia Commons · حافظه پرسرعت واقعی SSD / M.2 NVMe',
  },
  motherboard: {
    url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Computer-motherboard.jpg?width=800',
    credit: 'Wikimedia Commons · تصویر واقعی مادربرد (Motherboard)',
  },
  'power-supply': {
    url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Full_modular_ATX_power_supply_unit.jpg?width=800',
    credit: 'Wikimedia Commons · منبع تغذیه واقعی رایانه (PSU)',
  },
  ports: {
    url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Computer_ports.JPG?width=800',
    credit: 'Wikimedia Commons · پورت‌ها و درگاه‌های واقعی پشت کیس',
  },
};

export interface HumanAvatarPreset {
  id: string;
  label: string;
  gender: 'female' | 'male';
  avatarUrl: string;
  bgFrom: string;
  bgTo: string;
}

const DICEBEAR_BASE = 'https://api.dicebear.com/9.x/avataaars/svg';

// ۱۲ آواتار استاندارد DiceBear (۶ کاراکتر خانم و ۶ کاراکتر آقا) با پس‌زمینه گرادینت پاستلی و کش آفلاین Base64
export const AVATAR_PRESETS: HumanAvatarPreset[] = [
  // ۶ آواتار خانم
  {
    id: 'human-2',
    label: 'خانم ۱',
    gender: 'female',
    avatarUrl: `${DICEBEAR_BASE}?seed=Narges1&top=hijab&hatColor=059669&clothing=collarAndSweater&clothesColor=047857&eyes=happy&mouth=smile&skinColor=ffdbb4&facialHairProbability=0&accessoriesProbability=0&backgroundType=gradientLinear&backgroundColor=d1fae5,a7f3d0`,
    bgFrom: '#D1FAE5',
    bgTo: '#A7F3D0',
  },
  {
    id: 'human-4',
    label: 'خانم ۲',
    gender: 'female',
    avatarUrl: `${DICEBEAR_BASE}?seed=Sara2&top=longButNotTooLong&hairColor=4a312c&clothing=blazerAndShirt&clothesColor=be123c&eyes=default&mouth=smile&skinColor=ffdbb4&facialHairProbability=0&accessoriesProbability=0&backgroundType=gradientLinear&backgroundColor=ffe4e6,fecdd3`,
    bgFrom: '#FFE4E6',
    bgTo: '#FECDD3',
  },
  {
    id: 'human-6',
    label: 'خانم ۳',
    gender: 'female',
    avatarUrl: `${DICEBEAR_BASE}?seed=Maryam3&top=hijab&hatColor=7e22ce&clothing=graphicShirt&clothesColor=6b21a8&eyes=default&mouth=smile&skinColor=edb98a&facialHairProbability=0&accessories=round&accessoriesProbability=100&backgroundType=gradientLinear&backgroundColor=f3e8ff,e9d5ff`,
    bgFrom: '#F3E8FF',
    bgTo: '#E9D5FF',
  },
  {
    id: 'human-8',
    label: 'خانم ۴',
    gender: 'female',
    avatarUrl: `${DICEBEAR_BASE}?seed=Mina4&top=bun&hairColor=2c1b18&clothing=shirtCrewNeck&clothesColor=4338ca&eyes=happy&mouth=twinkle&skinColor=ffdbb4&facialHairProbability=0&accessoriesProbability=0&backgroundType=gradientLinear&backgroundColor=e0e7ff,c7d2fe`,
    bgFrom: '#E0E7FF',
    bgTo: '#C7D2FE',
  },
  {
    id: 'human-10',
    label: 'خانم ۵',
    gender: 'female',
    avatarUrl: `${DICEBEAR_BASE}?seed=Hasti5&top=bob&hairColor=2c1b18&clothing=blazerAndSweater&clothesColor=0e7490&eyes=default&mouth=smile&skinColor=ffdbb4&facialHairProbability=0&accessories=prescription02&accessoriesProbability=100&backgroundType=gradientLinear&backgroundColor=cffafe,a5f3fc`,
    bgFrom: '#CFFAFE',
    bgTo: '#A5F3FC',
  },
  {
    id: 'human-12',
    label: 'خانم ۶',
    gender: 'female',
    avatarUrl: `${DICEBEAR_BASE}?seed=Niloofar6&top=curly&hairColor=4a312c&clothing=hoodie&clothesColor=c2410c&eyes=happy&mouth=smile&skinColor=edb98a&facialHairProbability=0&accessoriesProbability=0&backgroundType=gradientLinear&backgroundColor=fef3c7,fde68a`,
    bgFrom: '#FEF3C7',
    bgTo: '#FDE68A',
  },
  // ۶ آواتار آقا
  {
    id: 'human-1',
    label: 'آقا ۱',
    gender: 'male',
    avatarUrl: `${DICEBEAR_BASE}?seed=Ali1&top=shortWaved&hairColor=2c1b18&clothing=blazerAndShirt&clothesColor=1d4ed8&eyes=default&mouth=smile&skinColor=ffdbb4&facialHairProbability=0&accessoriesProbability=0&backgroundType=gradientLinear&backgroundColor=dbeafe,bfdbfe`,
    bgFrom: '#DBEAFE',
    bgTo: '#BFDBFE',
  },
  {
    id: 'human-3',
    label: 'آقا ۲',
    gender: 'male',
    avatarUrl: `${DICEBEAR_BASE}?seed=Amir2&top=shortFlat&hairColor=4a312c&clothing=hoodie&clothesColor=4338ca&eyes=default&mouth=twinkle&skinColor=edb98a&facialHair=beardLight&facialHairProbability=100&accessories=prescription02&accessoriesProbability=100&backgroundType=gradientLinear&backgroundColor=e0e7ff,c7d2fe`,
    bgFrom: '#E0E7FF',
    bgTo: '#C7D2FE',
  },
  {
    id: 'human-5',
    label: 'آقا ۳',
    gender: 'male',
    avatarUrl: `${DICEBEAR_BASE}?seed=Reza3&top=theCaesar&hairColor=2c1b18&clothing=collarAndSweater&clothesColor=0f766e&eyes=happy&mouth=smile&skinColor=edb98a&facialHair=beardMedium&facialHairProbability=100&accessoriesProbability=0&backgroundType=gradientLinear&backgroundColor=ccfbf1,99f6e4`,
    bgFrom: '#CCFBF1',
    bgTo: '#99F6E4',
  },
  {
    id: 'human-7',
    label: 'آقا ۴',
    gender: 'male',
    avatarUrl: `${DICEBEAR_BASE}?seed=Kian4&top=shortCurly&hairColor=4a312c&clothing=shirtCrewNeck&clothesColor=d97706&eyes=happy&mouth=smile&skinColor=ffdbb4&facialHairProbability=0&accessoriesProbability=0&backgroundType=gradientLinear&backgroundColor=ffedd5,fed7aa`,
    bgFrom: '#FFEDD5',
    bgTo: '#FED7AA',
  },
  {
    id: 'human-9',
    label: 'آقا ۵',
    gender: 'male',
    avatarUrl: `${DICEBEAR_BASE}?seed=Hamid5&top=sides&hairColor=724133&clothing=blazerAndSweater&clothesColor=1e293b&eyes=default&mouth=smile&skinColor=edb98a&facialHair=beardLight&facialHairProbability=100&accessories=round&accessoriesProbability=100&backgroundType=gradientLinear&backgroundColor=e2e8f0,cbd5e1`,
    bgFrom: '#E2E8F0',
    bgTo: '#CBD5E1',
  },
  {
    id: 'human-11',
    label: 'آقا ۶',
    gender: 'male',
    avatarUrl: `${DICEBEAR_BASE}?seed=Pouya6&top=theCaesarAndSidePart&hairColor=2c1b18&clothing=shirtVNeck&clothesColor=0284c7&eyes=default&mouth=smile&skinColor=ffdbb4&facialHairProbability=0&accessoriesProbability=0&backgroundType=gradientLinear&backgroundColor=dcfce7,bbf7d0`,
    bgFrom: '#DCFCE7',
    bgTo: '#BBF7D0',
  },
];

export const FEMALE_AVATAR_PRESETS = AVATAR_PRESETS.filter((p) => p.gender === 'female');
export const MALE_AVATAR_PRESETS = AVATAR_PRESETS.filter((p) => p.gender === 'male');

const AVATAR_CACHE_STORAGE_KEY = 'icdl_dicebear_avatar_cache_v1';
let memoryAvatarCache: Record<string, { url: string; dataUrl: string }> | null = null;
const inFlightAvatarCaching = new Map<string, Promise<string | null>>();

function readAvatarCacheMap(): Record<string, { url: string; dataUrl: string }> {
  if (memoryAvatarCache) return memoryAvatarCache;
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(AVATAR_CACHE_STORAGE_KEY);
    if (!raw) {
      memoryAvatarCache = {};
      return memoryAvatarCache;
    }
    const parsed = JSON.parse(raw) as Record<string, { url?: string; dataUrl?: string }>;
    const clean: Record<string, { url: string; dataUrl: string }> = {};
    if (parsed && typeof parsed === 'object') {
      for (const [key, val] of Object.entries(parsed)) {
        if (val && typeof val.url === 'string' && typeof val.dataUrl === 'string' && val.dataUrl.startsWith('data:image/')) {
          clean[key] = { url: val.url, dataUrl: val.dataUrl };
        }
      }
    }
    memoryAvatarCache = clean;
    return clean;
  } catch {
    memoryAvatarCache = {};
    return {};
  }
}

function writeAvatarCacheEntry(id: string, url: string, dataUrl: string): void {
  const current = readAvatarCacheMap();
  current[id] = { url, dataUrl };
  memoryAvatarCache = current;
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(AVATAR_CACHE_STORAGE_KEY, JSON.stringify(current));
  } catch {
    // Ignore localStorage quota / private browsing errors
  }
}

export function getCachedAvatarDataUrl(preset: HumanAvatarPreset): string | null {
  const map = readAvatarCacheMap();
  const entry = map[preset.id];
  if (entry && entry.url === preset.avatarUrl && entry.dataUrl.startsWith('data:image/')) {
    return entry.dataUrl;
  }
  return null;
}

function svgTextToBase64DataUrl(svgText: string): string {
  const bytes = new TextEncoder().encode(svgText);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return `data:image/svg+xml;base64,${btoa(binary)}`;
}

export async function cacheAvatarAsBase64(preset: HumanAvatarPreset): Promise<string | null> {
  const existing = getCachedAvatarDataUrl(preset);
  if (existing) return existing;

  const inflight = inFlightAvatarCaching.get(preset.id);
  if (inflight) return inflight;

  const task = (async () => {
    try {
      const response = await fetch(preset.avatarUrl, { mode: 'cors', cache: 'force-cache' });
      if (!response.ok) return null;
      const svgText = await response.text();
      if (!svgText.includes('<svg')) return null;
      const dataUrl = svgTextToBase64DataUrl(svgText);
      writeAvatarCacheEntry(preset.id, preset.avatarUrl, dataUrl);
      return dataUrl;
    } catch {
      return null;
    } finally {
      inFlightAvatarCaching.delete(preset.id);
    }
  })();

  inFlightAvatarCaching.set(preset.id, task);
  return task;
}

let avatarPrecacheStarted = false;
export function precacheAllAvatars(): void {
  if (avatarPrecacheStarted || typeof window === 'undefined') return;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
  avatarPrecacheStarted = true;
  void Promise.all(AVATAR_PRESETS.map((preset) => cacheAvatarAsBase64(preset)));
}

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

export function formatPersianDateTime(isoString: string): string {
  try {
    const date = new Date(isoString);
    const datePart = new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(date);
    const timePart = new Intl.DateTimeFormat('fa-IR', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(date);
    return `${datePart} · ساعت ${timePart}`;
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

export async function resizeLessonImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('خطا در خواندن تصویر'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('فایل تصویری معتبر نیست'));
      img.onload = () => {
        const maxWidth = 840;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result || ''));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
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

export { translateEnglishTextOffline, translateShortcutKeyOffline } from './offlineTranslations';
