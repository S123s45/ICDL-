import { Lesson, VideoResource } from '../types/icdl';
import { translateEnglishTextOffline } from './offlineTranslations';

export interface SubtitleCue {
  startSec: number;
  endSec: number;
  text: string;
}

export interface BilingualLine {
  en: string;
  fa: string;
}

function parseTimestampToSeconds(ts: string): number {
  const clean = ts.trim().replace(',', '.');
  const parts = clean.split(':').map((p) => Number(p));
  if (parts.some((n) => Number.isNaN(n))) return 0;
  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  if (parts.length === 2) {
    return parts[0] * 60 + parts[1];
  }
  return parts[0] || 0;
}

export function parseSrtOrVtt(rawContent: string): SubtitleCue[] {
  if (!rawContent || !rawContent.trim()) return [];
  const normalized = rawContent.replace(/\r\n/g, '\n').replace(/\r/g, '\n').replace(/^\uFEFF/, '');
  const blocks = normalized.split(/\n{2,}/);
  const cues: SubtitleCue[] = [];

  for (const block of blocks) {
    const lines = block
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) continue;
    if (lines[0].startsWith('WEBVTT') || lines[0].startsWith('NOTE')) continue;

    const timeLineIdx = lines.findIndex((l) => l.includes('-->'));
    if (timeLineIdx === -1) continue;

    const timeLine = lines[timeLineIdx];
    const [startRaw, endRawPart] = timeLine.split('-->');
    if (!startRaw || !endRawPart) continue;

    const endRaw = endRawPart.trim().split(/\s+/)[0];
    const startSec = parseTimestampToSeconds(startRaw);
    const endSec = Math.max(startSec + 1, parseTimestampToSeconds(endRaw));
    const text = lines
      .slice(timeLineIdx + 1)
      .join(' ')
      .replace(/<[^>]+>/g, '')
      .trim();

    if (text) {
      cues.push({ startSec, endSec, text });
    }
  }

  return cues;
}

export function buildSyncedSubtitleCues(
  video: VideoResource,
  durationSec = 60,
  uploadedSrtText?: string
): SubtitleCue[] {
  const customSrt = uploadedSrtText || video.subtitleText;
  if (customSrt) {
    const parsed = parseSrtOrVtt(customSrt);
    if (parsed.length > 0) return parsed;
  }

  const rawParagraphs =
    video.transcriptParagraphs && video.transcriptParagraphs.length > 0
      ? video.transcriptParagraphs
      : [
          video.offlinePersianTranslation ||
            translateEnglishTextOffline(video.englishOverview || video.description),
        ];

  const sentences: string[] = [];
  for (const para of rawParagraphs) {
    const splitParts = para
      .split(/(?<=[.!؟؛])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (splitParts.length > 0) {
      sentences.push(...splitParts);
    } else if (para.trim()) {
      sentences.push(para.trim());
    }
  }

  if (sentences.length === 0) return [];
  const safeDuration = Number.isFinite(durationSec) && durationSec > 4 ? durationSec : sentences.length * 8;
  const sliceLen = safeDuration / sentences.length;

  return sentences.map((text, idx) => ({
    startSec: idx * sliceLen,
    endSec: (idx + 1) * sliceLen,
    text,
  }));
}

const MICROSOFT_BILINGUAL_SCRIPTS: Record<string, BilingualLine[]> = {
  'vid-m1-3': [
    {
      en: 'Click once with the left mouse button to select an item, or double-click to open a file or program.',
      fa: 'برای انتخاب یک فایل یک‌بار کلیک چپ کنید و برای باز کردن برنامه یا پوشه روی آن دابل‌کلیک (دو کلیک سریع) بزنید.',
    },
    {
      en: 'Right-click on any file or desktop area to open the context menu with quick commands.',
      fa: 'روی هر فایل یا فضای میز کار کلیک راست کنید تا منوی دستورات سریع (کپی، تغییر نام و حذف) باز شود.',
    },
    {
      en: 'Use the top-right window controls: Minimize, Maximize/Restore, and Close.',
      fa: 'از سه دکمه گوشه بالای پنجره استفاده کنید: کوچک‌سازی به نوار پایین، بزرگ‌نمایی تمام‌صفحه و بستن پنجره.',
    },
    {
      en: 'Press Alt + Shift on your keyboard to switch rapidly between Persian and English typing languages.',
      fa: 'کلیدهای Alt + Shift را هم‌زمان فشار دهید تا زبان تایپ بین فارسی و انگلیسی تغییر کند.',
    },
  ],
  'vid-m1-5': [
    {
      en: 'Input devices (keyboard, mouse, scanner) send information into the computer, while output devices (monitor, printer) display results.',
      fa: 'دستگاه‌های ورودی (صفحه‌کلید، ماوس، اسکنر) داده را وارد رایانه می‌کنند و دستگاه‌های خروجی (مانیتور، چاپگر) نتیجه را نشان می‌دهند.',
    },
    {
      en: 'Open Windows Settings with Win + I and go to System > Display to adjust resolution and text scaling.',
      fa: 'تنظیمات ویندوز را با Win + I باز کنید و در بخش System > Display وضوح تصویر و بزرگ‌نمایی متن (Scale) را تنظیم نمایید.',
    },
    {
      en: 'To cancel a mistaken print job, open Settings > Printers & scanners > Open print queue and click Cancel.',
      fa: 'برای لغو چاپ اشتباهی، به مسیر Settings > Printers & scanners > Open print queue بروید و گزینه Cancel را بزنید.',
    },
  ],
  'vid-m2-1': [
    {
      en: 'A web address (URL) starts with https:// for encrypted communication, followed by the main domain name.',
      fa: 'نشانی اینترنتی (URL) برای ارتباط رمزنگاری‌شده و ایمن با https:// آغاز می‌شود و سپس نام دامنه اصلی سایت می‌آید.',
    },
    {
      en: 'Top-level domains identify the organization type: .edu for universities, .gov for government, and .com for commercial sites.',
      fa: 'پسوند دامنه نوع نهاد را نشان می‌دهد: .edu برای دانشگاه‌ها، .gov برای سازمان‌های دولتی و .com برای سایت‌های تجاری.',
    },
    {
      en: 'Press Ctrl + T to open a new browser tab, Ctrl + W to close it, and Ctrl + Shift + T to reopen a closed tab.',
      fa: 'با Ctrl + T برگه جدید باز کنید، با Ctrl + W آن را ببندید و با Ctrl + Shift + T آخرین برگه بسته‌شده را برگردانید.',
    },
  ],
  'vid-m2-4': [
    {
      en: 'Every email address follows the pattern username@domain with zero spaces.',
      fa: 'هر نشانی ایمیل از الگوی نام_کاربری@دامنه بدون هیچ‌گونه فاصله ساخته می‌شود.',
    },
    {
      en: 'Always write a clear Subject line, a polite greeting, concise body text, and your contact signature.',
      fa: 'همیشه یک موضوع (Subject) روشن، سلام رسمی، متن کوتاه و شفاف و امضای مشخص در پایان ایمیل بنویسید.',
    },
    {
      en: 'Use BCC (Blind Carbon Copy) instead of CC when sending group emails so recipients cannot see each other’s private addresses.',
      fa: 'در ارسال‌های گروهی به‌جای CC از BCC (رونوشت مخفی) استفاده کنید تا نشانی ایمیل دیگران محرمانه بماند.',
    },
  ],
  'vid-m3-1': [
    {
      en: 'Go to File > New > Blank Document to start a clean Word document, and press Ctrl + Enter for a clean Page Break.',
      fa: 'از مسیر File > New > Blank Document سند جدید بسازید و با کلیدهای Ctrl + Enter صفحه جدید استاندارد (Page Break) ایجاد کنید.',
    },
    {
      en: 'In Home > Paragraph, click Right-to-Left Text Direction (Ctrl + Right Shift) before typing Persian text.',
      fa: 'پیش از تایپ فارسی، از تب Home بخش Paragraph جهت متن را روی راست‌به‌چپ (Ctrl + Right Shift) قرار دهید.',
    },
    {
      en: 'Use Format Painter on the Home tab to copy font style, size, and color quickly to other headings.',
      fa: 'ابزار قلم‌موی قالب (Format Painter) در تب Home سبک فونت، اندازه و رنگ را فوری به تیترهای دیگر منتقل می‌کند.',
    },
  ],
  'vid-m3-5': [
    {
      en: 'Double-click the top or bottom margin area (or go to Insert > Header / Footer) to add repeating titles and Page Numbers.',
      fa: 'برای افزودن سرصفحه و شماره صفحه، روی بالای صفحه دابل‌کلیک کنید یا از تب Insert گزینه‌های Header و Page Number را بزنید.',
    },
    {
      en: 'Check "Different First Page" on the Header & Footer tab to hide the page number on your cover page.',
      fa: 'تیک گزینه Different First Page را فعال کنید تا شماره صفحه روی جلد گزارش چاپ نشود.',
    },
    {
      en: 'Open the Layout tab to set Margins, Page Orientation (Portrait/Landscape), and A4 Size before exporting via Save As > PDF.',
      fa: 'در تب Layout حاشیه‌ها، جهت عمودی یا افقی و اندازه کاغذ A4 را تنظیم کرده و سپس خروجی PDF بگیرید.',
    },
  ],
  'vid-m4-1': [
    {
      en: 'An Excel file is a Workbook containing one or more Worksheets organized into lettered Columns and numbered Rows.',
      fa: 'هر فایل اکسل یک کتاب کار (Workbook) است که شامل کاربرگ‌هایی با ستون‌های حروفی و سطرهای عددی می‌باشد.',
    },
    {
      en: 'Every cell has a unique address shown in the Name Box, such as B4 or D5 (Column letter + Row number).',
      fa: 'هر خانه یک آدرس یکتا در کادر Name Box دارد؛ مانند B4 یا D5 (حرف ستون + شماره سطر).',
    },
    {
      en: 'Enable Page Layout > Sheet Right-to-Left for Persian tables, and double-click column borders to fix ### width errors.',
      fa: 'برای جداول فارسی گزینه Sheet Right-to-Left را در تب Page Layout بزنید و برای رفع علامت ### عرض ستون را بازتر کنید.',
    },
  ],
  'vid-m4-5': [
    {
      en: 'Select data columns excluding the Total row; hold Ctrl to select non-adjacent columns before clicking Insert > Charts.',
      fa: 'داده‌ها را بدون ردیف جمع کل انتخاب کنید؛ برای انتخاب ستون‌های غیرمجاور کلید Ctrl را نگه دارید و سپس نمودار درج نمایید.',
    },
    {
      en: 'Use Column charts to compare categories, Line charts for trends over time, and Pie charts for percentage shares.',
      fa: 'نمودار ستونی برای مقایسه مقادیر، نمودار خطی برای روند زمانی و نمودار دایره‌ای برای نمایش سهم درصدی کاربرد دارد.',
    },
    {
      en: 'Go to Data > Sort & Filter (Ctrl + Shift + L) to add filter dropdowns and sort tables cleanly.',
      fa: 'با مسیر Data > Sort & Filter یا میانبر Ctrl + Shift + L فیلتر خودکار و مرتب‌سازی جدول را فعال کنید.',
    },
  ],
  'vid-m5-1': [
    {
      en: 'Press Ctrl + M to insert a new slide into your presentation (Ctrl + N creates a completely new presentation file).',
      fa: 'کلیدهای Ctrl + M یک اسلاید جدید به فایل فعلی اضافه می‌کند (در حالی که Ctrl + N یک فایل ارائه جدید می‌سازد).',
    },
    {
      en: 'Follow the 6x6 readability rule: keep each slide to concise bullet points rather than dense paragraphs.',
      fa: 'قانون خوانایی ۶×۶ را رعایت کنید؛ به‌جای پاراگراف طولانی، از تیترهای کوتاه و حداکثر ۶ خط در هر اسلاید استفاده کنید.',
    },
    {
      en: 'Switch to View > Slide Sorter to view thumbnails of all slides and drag them into the best sequence.',
      fa: 'در نمای Slide Sorter تصویر کوچک تمام اسلایدها را یکجا ببینید و با کشیدن ماوس ترتیب آن‌ها را جابه‌جا کنید.',
    },
  ],
  'vid-m5-4': [
    {
      en: 'Use Insert > Table or Insert > Chart to display structured summaries and quantitative comparisons on slides.',
      fa: 'از مسیر Insert > Table یا Insert > Chart برای نمایش خلاصه آمار و نمودارهای مقایسه‌ای روی اسلاید استفاده کنید.',
    },
    {
      en: 'Right-click a chart and choose Edit Data to adjust numbers inside the embedded Excel sheet, and turn on Data Labels.',
      fa: 'با راست‌کلیک روی نمودار و انتخاب Edit Data اعداد جدول اکسل آن را ویرایش کنید و برچسب اعداد (Data Labels) را روشن نمایید.',
    },
    {
      en: 'After inserting audio or video, use the Playback tab to choose Automatically vs In Click Sequence playback.',
      fa: 'پس از درج صدا یا ویدیو، در تب Playback تعیین کنید پخش به‌صورت خودکار یا با کلیک ماوس انجام شود.',
    },
  ],
  'vid-m6-1': [
    {
      en: 'Unlike Excel spreadsheets, Microsoft Access is a relational database designed to store linked records without duplication.',
      fa: 'برخلاف اکسل، مایکروسافت اکسس یک پایگاه داده رابطه‌ای است که اطلاعات مرتبط را بدون تکرار ذخیره می‌کند.',
    },
    {
      en: 'In an Access table, each row is a Record (one entity) and each column is a Field (one attribute).',
      fa: 'در جدول اکسس هر سطر یک رکورد (اطلاعات یک شخص یا کالا) و هر ستون یک فیلد (یک ویژگی مشخص) است.',
    },
    {
      en: 'Access relies on 4 core objects: Tables (storage), Queries (search/filter), Forms (data entry), and Reports (printable output).',
      fa: 'اکسس بر ۴ شیء اصلی استوار است: جدول (ذخیره‌سازی)، پرس‌وجو (جستجو)، فرم (ورود اطلاعات) و گزارش (خروجی چاپی).',
    },
  ],
  'vid-m6-5': [
    {
      en: 'Open Create > Query Design, add the required tables, and double-click the fields you want in your result.',
      fa: 'وارد بخش Create > Query Design شوید، جداول مورد نیاز را اضافه کنید و روی فیلدهای دلخواه دابل‌کلیک نمایید.',
    },
    {
      en: 'Use Criteria expressions such as >=15, Between #2025/01/01# And #2025/12/31#, or Like "س*" to filter records.',
      fa: 'در ردیف Criteria شرط‌هایی مثل >=15، بازه بین دو مقدار (Between...And) یا الگوی Like "س*" بنویسید.',
    },
    {
      en: 'Conditions on the same Criteria row apply AND logic, while conditions on separate rows apply OR logic; click Run (!) to execute.',
      fa: 'شرط‌های هم‌سطر با منطق «و» (AND) و شرط‌های سطرهای جدا با منطق «یا» (OR) اجرا می‌شوند؛ سپس دکمه Run (!) را بزنید.',
    },
  ],
  'vid-m7-1': [
    {
      en: 'Cloud storage services like Google Drive and Microsoft OneDrive store your files safely online across devices.',
      fa: 'سرویس‌های فضای ابری مانند گوگل درایو و وان‌درایو فایل‌های شما را به‌صورت امن روی اینترنت و بین همه دستگاه‌ها نگهداری می‌کنند.',
    },
    {
      en: 'Upload files from your PC or phone, and automatic Sync keeps the latest version updated everywhere.',
      fa: 'فایل‌ها را از رایانه یا گوشی آپلود کنید تا همگام‌سازی خودکار (Sync) همیشه آخرین نسخه را در همه جا در دسترس نگه دارد.',
    },
    {
      en: 'Unlike physical USB drives that can be lost or damaged, cloud folders support instant sharing and Version History recovery.',
      fa: 'برخلاف فلش مموری که در معرض گم‌شدن و سوختن است، فضای ابری امکان اشتراک‌گذاری فوری و بازیابی نسخه‌های قبلی را می‌دهد.',
    },
  ],
};

export function buildBilingualTrainingLines(
  video: VideoResource,
  relatedLesson?: Lesson
): BilingualLine[] {
  if (MICROSOFT_BILINGUAL_SCRIPTS[video.id]) {
    return MICROSOFT_BILINGUAL_SCRIPTS[video.id];
  }

  const lines: BilingualLine[] = [];

  if (video.englishOverview) {
    const englishSentences = video.englishOverview
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const fullTranslation =
      video.offlinePersianTranslation || translateEnglishTextOffline(video.englishOverview);

    if (englishSentences.length === 1) {
      lines.push({ en: englishSentences[0], fa: fullTranslation });
    } else {
      englishSentences.forEach((enSentence, idx) => {
        const translated = translateEnglishTextOffline(enSentence);
        lines.push({
          en: enSentence,
          fa:
            translated !== enSentence
              ? translated
              : idx === 0 && video.offlinePersianTranslation
                ? video.offlinePersianTranslation
                : translateEnglishTextOffline(enSentence),
        });
      });
    }
  }

  if (relatedLesson?.englishSummary) {
    lines.push({
      en: relatedLesson.englishSummary,
      fa: relatedLesson.persianTranslationNote || translateEnglishTextOffline(relatedLesson.englishSummary),
    });
  }

  if (relatedLesson?.steps) {
    relatedLesson.steps.forEach((step) => {
      if (step.englishTerm) {
        lines.push({
          en: step.englishTerm,
          fa: step.persianTranslation || translateEnglishTextOffline(step.englishTerm),
        });
      }
    });
  }

  if (lines.length === 0) {
    lines.push({
      en: `${video.provider} — ${video.channelName}: ${video.topic}`,
      fa: video.offlinePersianTranslation || video.description,
    });
  }

  return lines;
}
