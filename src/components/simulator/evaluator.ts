import { SimulatorLaunchContext } from '../../types/icdl';
import { SimCheckResult, SimEvalOutput, SimSnapshot } from './types';

function buildCorpus(ctx?: SimulatorLaunchContext | null): string {
  if (!ctx) return '';
  return [ctx.title || '', ctx.description || '', ...(ctx.steps || []), ctx.expectedResult || '']
    .join(' ')
    .toLowerCase();
}

function hasAny(corpus: string, keywords: string[]): boolean {
  return keywords.some((k) => corpus.includes(k.toLowerCase()));
}

export function evaluateSimulatorSnapshot(
  snapshot: SimSnapshot,
  ctx?: SimulatorLaunchContext | null
): SimEvalOutput {
  const m = snapshot.metrics;
  const corpus = buildCorpus(ctx);
  const checks: SimCheckResult[] = [];
  const usedFns = (m.usedFunctions || []).map((f) => f.toUpperCase());
  const usedTypes = (m.dataTypesUsed || []).map((t) => t.toLowerCase());

  switch (snapshot.moduleId) {
    case 'computer-essentials': {
      const wantFolder = hasAny(corpus, ['پوشه', 'folder', 'دایرکتوری', 'new folder']);
      const wantRename = hasAny(corpus, ['تغییر نام', 'rename', 'f2', 'نام‌گذاری']);
      const wantCopy = hasAny(corpus, ['کپی', 'copy', 'paste', 'رونوشت']);
      const wantMove = hasAny(corpus, ['انتقال', 'move', 'cut', 'جابه‌جا', 'جابجا']);
      const wantDelete = hasAny(corpus, ['حذف', 'سطل', 'recycle', 'delete', 'پاک']);
      const wantSearch = hasAny(corpus, ['جستجو', 'search', 'پیدا']);
      const wantExt = hasAny(corpus, ['پسوند', 'extension', 'ویژگی', 'properties', 'نوع فایل']);
      const wantSettings = hasAny(corpus, ['تنظیمات', 'control panel', 'settings', 'کنترل پنل', 'زبان', 'صفحه نمایش', 'رزولوشن', 'ساعت', 'تاریخ', 'پس‌زمینه', 'تسکبار']);
      const wantStart = hasAny(corpus, ['start', 'استارت', 'منو', 'برنامه', 'دسکتاپ']);

      if (wantFolder)
        checks.push({
          label: 'ساخت پوشه جدید در File Explorer',
          passed: (m.foldersCreated || 0) > 0,
          detail: (m.foldersCreated || 0) > 0 ? 'پوشه جدید با موفقیت ساخته شد.' : 'از نوار بالای File Explorer روی دکمه «پوشه جدید» کلیک کنید.',
        });
      if (wantRename)
        checks.push({
          label: 'تغییر نام فایل یا پوشه',
          passed: (m.itemsRenamed || 0) > 0,
          detail: (m.itemsRenamed || 0) > 0 ? 'تغییر نام انجام شد.' : 'یک فایل یا پوشه را انتخاب کرده و دکمه «تغییر نام» را بزنید.',
        });
      if (wantCopy)
        checks.push({
          label: 'کپی و جای‌گذاری فایل/پوشه',
          passed: (m.itemsCopied || 0) > 0,
          detail: (m.itemsCopied || 0) > 0 ? 'عملیات کپی با موفقیت انجام شد.' : 'روی فایل یا پوشه کلیک کرده، دکمه «کپی» و سپس «جای‌گذاری» را بزنید.',
        });
      if (wantMove)
        checks.push({
          label: 'انتقال فایل یا پوشه',
          passed: (m.itemsMoved || 0) > 0,
          detail: (m.itemsMoved || 0) > 0 ? 'انتقال فایل/پوشه ثبت شد.' : 'یک مورد را انتخاب کنید، «برش / انتقال» را بزنید و داخل یک پوشه جای‌گذاری کنید.',
        });
      if (wantDelete)
        checks.push({
          label: 'حذف به سطل زباله (Recycle Bin)',
          passed: (m.itemsDeleted || 0) > 0 || (m.itemsRestored || 0) > 0,
          detail: (m.itemsDeleted || 0) > 0 ? 'مورد انتخاب‌شده به سطل زباله منتقل شد.' : 'یک فایل/پوشه را انتخاب کرده و دکمه «حذف» را بزنید.',
        });
      if (wantSearch)
        checks.push({
          label: 'جستجو در File Explorer',
          passed: Boolean(m.searchUsed),
          detail: m.searchUsed ? 'جستجو با موفقیت انجام شد.' : 'در کادر جستجوی بالای File Explorer بخشی از نام یک فایل را تایپ کنید.',
        });
      if (wantExt)
        checks.push({
          label: 'تغییر پسوند یا بررسی ویژگی فایل',
          passed: Boolean(m.extensionChanged),
          detail: m.extensionChanged ? 'ویژگی/پسوند فایل بررسی و تغییر یافت.' : 'روی یک فایل کلیک کرده و دکمه «ویژگی / پسوند» را بزنید.',
        });
      if (wantSettings)
        checks.push({
          label: 'تغییر تنظیمات در Control Panel / Settings',
          passed: Boolean(m.settingsChanged),
          detail: m.settingsChanged ? 'تنظیمات سیستم‌عامل با موفقیت اعمال شد.' : 'به تب «تنظیمات / Control Panel» بروید و یکی از گزینه‌ها را تغییر دهید.',
        });
      if (wantStart)
        checks.push({
          label: 'استفاده از منوی Start و دسکتاپ',
          passed: Boolean(m.startMenuOpened),
          detail: m.startMenuOpened ? 'منوی Start باز و بررسی شد.' : 'روی دکمه «Start» در گوشه نوار وظیفه کلیک کنید.',
        });

      if (checks.length === 0) {
        checks.push(
          {
            label: 'ایجاد یا تغییر نام یک فایل/پوشه در File Explorer',
            passed: (m.foldersCreated || 0) > 0 || (m.itemsRenamed || 0) > 0,
            detail: (m.foldersCreated || 0) > 0 || (m.itemsRenamed || 0) > 0 ? 'مدیریت پوشه انجام شد.' : 'در File Explorer حداقل یک پوشه جدید بسازید یا نام یک فایل را تغییر دهید.',
          },
          {
            label: 'انجام عملیات تکمیلی (جستجو، تنظیمات، کپی/انتقال یا منوی Start)',
            passed: Boolean(
              m.searchUsed ||
                m.settingsChanged ||
                m.startMenuOpened ||
                (m.itemsCopied || 0) > 0 ||
                (m.itemsMoved || 0) > 0 ||
                (m.itemsDeleted || 0) > 0 ||
                m.extensionChanged
            ),
            detail: 'یک عملیات مدیریتی دیگر (مانند تغییر تنظیمات یا کپی/جستجو/حذف) را انجام دهید.',
          }
        );
      }
      break;
    }

    case 'online-essentials': {
      const wantBrowser = hasAny(corpus, ['مرورگر', 'آدرس', 'url', 'وب', 'سایت', 'browser']);
      const wantSearch = hasAny(corpus, ['جستجو', 'سرچ', 'گوگل', 'search']);
      const wantBookmark = hasAny(corpus, ['بوکمارک', 'نشانک', 'bookmark', 'علاقه‌مندی']);
      const wantHistory = hasAny(corpus, ['تاریخچه', 'history', 'بازدید']);
      const wantEmail = hasAny(corpus, ['ایمیل', 'email', 'mail', 'ارسال', 'نامه', 'compose']);
      const wantCc = hasAny(corpus, ['cc', 'bcc', 'رونوشت']);
      const wantAttach = hasAny(corpus, ['پیوست', 'attachment', 'ضمیمه', 'فایل']);
      const wantReply = hasAny(corpus, ['پاسخ', 'reply', 'forward']);

      if (wantBrowser)
        checks.push({
          label: 'باز کردن آدرس وب در مرورگر',
          passed: Boolean(m.navigatedUrl),
          detail: m.navigatedUrl ? 'آدرس وب در مرورگر باز شد.' : 'در تب «مرورگر وب»، یک نشانی در نوار آدرس وارد کرده و دکمه رفتن را بزنید.',
        });
      if (wantSearch)
        checks.push({
          label: 'انجام جستجو در مرورگر',
          passed: Boolean(m.webSearched),
          detail: m.webSearched ? 'جستجوی وب انجام شد.' : 'در کادر جستجوی مرورگر یک عبارت تایپ کرده و جستجو را بزنید.',
        });
      if (wantBookmark)
        checks.push({
          label: 'افزودن صفحه به بوکمارک (نشانک‌ها)',
          passed: Boolean(m.bookmarkAdded),
          detail: m.bookmarkAdded ? 'صفحه به نشانک‌ها اضافه شد.' : 'روی آیکون ستاره (بوکمارک) کنار نوار آدرس مرورگر کلیک کنید.',
        });
      if (wantHistory)
        checks.push({
          label: 'بررسی تاریخچه مرورگر (History)',
          passed: Boolean(m.historyViewed),
          detail: m.historyViewed ? 'بخش تاریخچه مشاهده شد.' : 'در مرورگر روی دکمه «تاریخچه» کلیک کنید.',
        });
      if (wantEmail)
        checks.push({
          label: 'ارسال ایمیل جدید از بخش Compose',
          passed: Boolean(m.emailSent),
          detail: m.emailSent ? 'ایمیل جدید ارسال و در پوشه ارسال‌شده ذخیره شد.' : 'به تب «ایمیل» بروید، «ایمیل جدید» را بزنید و پس از تکمیل، دکمه ارسال را بزنید.',
        });
      if (wantCc)
        checks.push({
          label: 'وارد کردن گیرنده CC یا BCC',
          passed: Boolean(m.emailCcOrBccUsed),
          detail: m.emailCcOrBccUsed ? 'فیلد CC/BCC تکمیل شد.' : 'در فرم ارسال ایمیل، بخش CC یا BCC را تکمیل کنید.',
        });
      if (wantAttach)
        checks.push({
          label: 'افزودن فایل پیوست به ایمیل',
          passed: Boolean(m.emailAttachmentAdded),
          detail: m.emailAttachmentAdded ? 'پیوست به ایمیل اضافه شد.' : 'در فرم ایمیل روی دکمه «پیوست فایل» کلیک کنید.',
        });
      if (wantReply)
        checks.push({
          label: 'پاسخ دادن (Reply) به ایمیل دریافتی',
          passed: Boolean(m.emailReplied),
          detail: m.emailReplied ? 'پاسخ به ایمیل ثبت شد.' : 'در صندوق ورودی (Inbox)، روی یک ایمیل کلیک کرده و دکمه «پاسخ» را بزنید.',
        });

      if (checks.length === 0) {
        checks.push(
          {
            label: 'انجام یک عملیات در مرورگر وب (آدرس، جستجو یا بوکمارک)',
            passed: Boolean(m.navigatedUrl || m.webSearched || m.bookmarkAdded || m.historyViewed),
            detail: 'در تب «مرورگر وب» یک جستجو انجام دهید، آدرسی باز کنید یا صفحه را بوکمارک کنید.',
          },
          {
            label: 'انجام یک عملیات در ایمیل (ارسال، پاسخ یا پیوست)',
            passed: Boolean(m.emailSent || m.emailReplied || m.emailAttachmentAdded),
            detail: 'به تب «ایمیل» بروید و یک ایمیل ارسال یا پاسخ دهید.',
          }
        );
      }
      break;
    }

    case 'word-processing': {
      const wantFont = hasAny(corpus, ['فونت', 'font', 'قلم', 'اندازه', 'size', 'سایز']);
      const wantStyle = hasAny(corpus, ['bold', 'ضخیم', 'italic', 'مورب', 'underline', 'زیرخط', 'تأکید', 'قالب']);
      const wantAlign = hasAny(corpus, ['تراز', 'justify', 'center', 'وسط', 'راست', 'rtl', 'چپ', 'پاراگراف']);
      const wantTable = hasAny(corpus, ['جدول', 'table', 'سطر', 'ستون']);
      const wantImg = hasAny(corpus, ['تصویر', 'عکس', 'image', 'picture']);
      const wantPageNum = hasAny(corpus, ['شماره صفحه', 'page number', 'پاصفحه', 'سرصفحه', 'footer', 'header']);
      const wantMargin = hasAny(corpus, ['حاشیه', 'margin', 'صفحه', 'جهت صفحه', 'landscape', 'layout', 'a4']);
      const wantReview = hasAny(corpus, ['review', 'املا', 'غلط', 'یادداشت', 'comment', 'شمارش کلمات', 'بازبینی']);

      if (wantFont)
        checks.push({
          label: 'تغییر فونت یا اندازه متن از تب Home',
          passed: Boolean(m.fontChanged || m.fontSizeChanged),
          detail: m.fontChanged || m.fontSizeChanged ? 'فونت/اندازه متن تنظیم شد.' : 'از تب Home در نوار ابزار، نوع فونت یا اندازه متن را تغییر دهید.',
        });
      if (wantStyle)
        checks.push({
          label: 'اعمال قالب Bold / Italic / Underline',
          passed: Boolean(m.boldItalicUnderlineUsed),
          detail: m.boldItalicUnderlineUsed ? 'قالب‌بندی ظاهری متن اعمال شد.' : 'از تب Home یکی از دکمه‌های B / I / U را فعال کنید.',
        });
      if (wantAlign)
        checks.push({
          label: 'تنظیم ترازبندی یا جهت پاراگراف (RTL)',
          passed: Boolean(m.alignmentChanged || m.rtlToggled),
          detail: m.alignmentChanged || m.rtlToggled ? 'ترازبندی یا جهت متن تنظیم شد.' : 'از تب Home ترازبندی (راست/وسط/Justify) یا جهت RTL را تنظیم کنید.',
        });
      if (wantTable)
        checks.push({
          label: 'درج جدول از تب Insert',
          passed: Boolean(m.tableInserted),
          detail: m.tableInserted ? 'جدول داخل سند درج شد.' : 'به تب Insert بروید و دکمه «درج جدول» را بزنید.',
        });
      if (wantImg)
        checks.push({
          label: 'درج تصویر از تب Insert',
          passed: Boolean(m.imageInserted),
          detail: m.imageInserted ? 'تصویر در سند قرار گرفت.' : 'به تب Insert بروید و دکمه «درج تصویر» را بزنید.',
        });
      if (wantPageNum)
        checks.push({
          label: 'درج شماره صفحه از تب Insert',
          passed: Boolean(m.pageNumberAdded),
          detail: m.pageNumberAdded ? 'شماره صفحه در پاصفحه اضافه شد.' : 'به تب Insert بروید و گزینه «شماره صفحه» را فعال کنید.',
        });
      if (wantMargin)
        checks.push({
          label: 'تنظیم حاشیه یا چیدمان صفحه از تب Layout',
          passed: Boolean(m.marginChanged),
          detail: m.marginChanged ? 'حاشیه/چیدمان صفحه تنظیم شد.' : 'به تب Layout بروید و مقدار حاشیه یا جهت صفحه را تغییر دهید.',
        });
      if (wantReview)
        checks.push({
          label: 'بررسی متن/غلط‌یابی یا یادداشت از تب Review',
          passed: Boolean(m.reviewUsed),
          detail: m.reviewUsed ? 'ابزار بازبینی Review استفاده شد.' : 'به تب Review بروید و غلط‌یابی یا درج یادداشت را بزنید.',
        });

      if (checks.length === 0) {
        checks.push(
          {
            label: 'ویرایش متن یا قالب‌بندی در تب Home',
            passed: Boolean(m.textEdited || m.fontChanged || m.fontSizeChanged || m.boldItalicUnderlineUsed || m.alignmentChanged || m.rtlToggled),
            detail: 'متن سند را ویرایش کنید یا از تب Home قالب‌بندی (Bold، اندازه، ترازبندی) اعمال کنید.',
          },
          {
            label: 'استفاده از ابزارهای Insert یا Layout (جدول، تصویر، شماره صفحه یا حاشیه)',
            passed: Boolean(m.tableInserted || m.imageInserted || m.pageNumberAdded || m.marginChanged || m.reviewUsed),
            detail: 'از تب Insert یا Layout حداقل یک مورد (مثل درج جدول، شماره صفحه یا تغییر حاشیه) را انجام دهید.',
          }
        );
      }
      break;
    }

    case 'spreadsheets': {
      const wantSum = hasAny(corpus, ['sum', 'جمع', 'مجموع']);
      const wantAvg = hasAny(corpus, ['average', 'میانگین', 'معدل']);
      const wantCount = hasAny(corpus, ['count', 'تعداد', 'شمارش']);
      const wantMaxMin = hasAny(corpus, ['max', 'min', 'بیشترین', 'کمترین', 'حداکثر', 'حداقل']);
      const wantIf = hasAny(corpus, ['if(', 'تابع if', 'شرط', 'قبول', 'مردود']);
      const wantSort = hasAny(corpus, ['مرتب', 'sort', 'صعودی', 'نزولی']);
      const wantChart = hasAny(corpus, ['نمودار', 'chart', 'گراف']);
      const wantFormat = hasAny(corpus, ['هزارگان', 'قالب', 'رنگ', 'درصد', 'bold', 'format', 'واحد پول']);
      const wantRtl = hasAny(corpus, ['راست‌به‌چپ', 'راست به چپ', 'rtl']);

      if (wantSum)
        checks.push({
          label: 'استفاده از فرمول =SUM(...) در نوار فرمول',
          passed: usedFns.includes('SUM'),
          detail: usedFns.includes('SUM') ? 'تابع SUM با موفقیت محاسبه شد.' : 'یک سلول خالی انتخاب کرده و فرمولی مانند =SUM(C2:C5) را در نوار فرمول بنویسید.',
        });
      if (wantAvg)
        checks.push({
          label: 'استفاده از فرمول =AVERAGE(...)',
          passed: usedFns.includes('AVERAGE'),
          detail: usedFns.includes('AVERAGE') ? 'تابع AVERAGE محاسبه شد.' : 'در یک سلول خالی فرمولی مانند =AVERAGE(C2:C5) وارد کنید.',
        });
      if (wantCount)
        checks.push({
          label: 'استفاده از فرمول =COUNT(...)',
          passed: usedFns.includes('COUNT'),
          detail: usedFns.includes('COUNT') ? 'تابع COUNT محاسبه شد.' : 'در یک سلول خالی فرمولی مانند =COUNT(C2:C5) وارد کنید.',
        });
      if (wantMaxMin)
        checks.push({
          label: 'استفاده از تابع MAX یا MIN',
          passed: usedFns.includes('MAX') || usedFns.includes('MIN'),
          detail: usedFns.includes('MAX') || usedFns.includes('MIN') ? 'تابع MAX/MIN محاسبه شد.' : 'در یک سلول خالی =MAX(C2:C5) یا =MIN(C2:C5) را بنویسید.',
        });
      if (wantIf)
        checks.push({
          label: 'استفاده از تابع شرطی =IF(...)',
          passed: usedFns.includes('IF'),
          detail: usedFns.includes('IF') ? 'تابع شرطی IF محاسبه شد.' : 'یک سلول را انتخاب کرده و فرمولی مثل =IF(C2>10000,"عالی","معمولی") وارد کنید.',
        });
      if (wantSort)
        checks.push({
          label: 'مرتب‌سازی داده‌های جدول (Sort)',
          passed: Boolean(m.sortedSheet),
          detail: m.sortedSheet ? 'داده‌ها مرتب‌سازی شدند.' : 'روی یکی از دکمه‌های مرتب‌سازی (صعودی/نزولی) در نوار ابزار کلیک کنید.',
        });
      if (wantChart)
        checks.push({
          label: 'نمایش نمودار از داده‌ها (Chart)',
          passed: Boolean(m.chartShown),
          detail: m.chartShown ? 'نمودار ستونی ایجاد شد.' : 'روی دکمه «نمایش نمودار» در نوار ابزار کلیک کنید.',
        });
      if (wantFormat)
        checks.push({
          label: 'قالب‌بندی سلول (رنگ، ضخیم یا جداکننده هزارگان)',
          passed: Boolean(m.formattedCell),
          detail: m.formattedCell ? 'قالب‌بندی سلول اعمال شد.' : 'یکی از گزینه‌های Bold، رنگ سلول یا جداکننده هزارگان را فعال کنید.',
        });
      if (wantRtl)
        checks.push({
          label: 'تنظیم جهت کاربرگ راست‌به‌چپ (RTL)',
          passed: Boolean(m.rtlSheet),
          detail: m.rtlSheet ? 'جهت کاربرگ RTL فعال است.' : 'دکمه «جهت RTL» را در نوار ابزار فعال کنید.',
        });

      if (checks.length === 0) {
        checks.push(
          {
            label: 'ویرایش سلول یا نوشتن فرمول در نوار فرمول',
            passed: (m.cellEditedCount || 0) > 0 || (m.formulasCount || 0) > 0,
            detail: 'حداقل یک سلول از جدول A1:H15 را ویرایش کرده یا یک فرمول مانند =SUM(C2:C5) بنویسید.',
          },
          {
            label: 'اعمال ابزار صفحه‌گسترده (قالب‌بندی، مرتب‌سازی یا نمودار)',
            passed: Boolean(m.formattedCell || m.sortedSheet || m.chartShown || (m.formulasCount || 0) > 0),
            detail: 'یک فرمول محاسباتی، قالب‌بندی سلول، مرتب‌سازی یا نمودار را اجرا کنید.',
          }
        );
      }
      break;
    }

    case 'presentation': {
      const wantSlide = hasAny(corpus, ['اسلاید جدید', 'slide', 'افزودن اسلاید', 'جدید']);
      const wantLayout = hasAny(corpus, ['layout', 'چیدمان', 'دو ستون', 'ستونه']);
      const wantTheme = hasAny(corpus, ['تم', 'theme', 'پس‌زمینه', 'رنگ', 'طراحی']);
      const wantShow = hasAny(corpus, ['slide show', 'نمایش', 'پخش', 'f5', 'ارائه']);
      const wantTrans = hasAny(corpus, ['transition', 'گذار', 'انیمیشن', 'جلوه']);

      if (wantSlide)
        checks.push({
          label: 'افزودن اسلاید جدید به ارائه',
          passed: (m.slidesCount || 1) >= 2,
          detail: (m.slidesCount || 1) >= 2 ? `ارائه دارای ${m.slidesCount} اسلاید است.` : 'دکمه «+ اسلاید جدید» را از پنل اسلایدها بزنید.',
        });
      if (wantLayout)
        checks.push({
          label: 'تغییر چیدمان (Layout) اسلاید',
          passed: Boolean(m.layoutChanged),
          detail: m.layoutChanged ? 'چیدمان اسلاید تغییر یافت.' : 'از نوار ابزار بالا یکی از گزینه‌های Layout را انتخاب کنید.',
        });
      if (wantTheme)
        checks.push({
          label: 'تغییر تم یا پس‌زمینه اسلاید',
          passed: Boolean(m.themeChanged),
          detail: m.themeChanged ? 'تم ارائه اعمال شد.' : 'از نوار ابزار، یکی از تم‌های رنگی پس‌زمینه را انتخاب کنید.',
        });
      if (wantTrans)
        checks.push({
          label: 'تنظیم افکت گذار (Transition)',
          passed: Boolean(m.transitionChanged),
          detail: m.transitionChanged ? 'جلوه گذار بین اسلایدها انتخاب شد.' : 'یک نوع Transition (مانند Fade یا Slide) انتخاب کنید.',
        });
      if (wantShow)
        checks.push({
          label: 'اجرای نمایش اسلاید (Slide Show)',
          passed: Boolean(m.slideShowStarted),
          detail: m.slideShowStarted ? 'نمایش اسلاید اجرا شد.' : 'روی دکمه «اجرای Slide Show» کلیک کنید.',
        });

      if (checks.length === 0) {
        checks.push(
          {
            label: 'افزودن یا ویرایش اسلاید',
            passed: (m.slidesCount || 1) >= 2 || Boolean(m.textEditedPpt),
            detail: 'یک اسلاید جدید اضافه کنید یا عنوان/متن اسلاید را ویرایش نمایید.',
          },
          {
            label: 'تغییر تم/چیدمان یا اجرای Slide Show',
            passed: Boolean(m.themeChanged || m.layoutChanged || m.slideShowStarted || m.transitionChanged),
            detail: 'تم پس‌زمینه یا چیدمان را تغییر دهید یا Slide Show را اجرا کنید.',
          }
        );
      }
      break;
    }

    case 'database': {
      const wantPK = hasAny(corpus, ['کلید اصلی', 'primary key', 'id', 'شاخص']);
      const wantTypes = hasAny(corpus, ['نوع داده', 'data type', 'number', 'date', 'currency', 'short text', 'متن', 'عدد', 'تاریخ', 'پولی']);
      const wantField = hasAny(corpus, ['فیلد', 'ستون', 'field', 'جدول', 'table']);
      const wantQuery = hasAny(corpus, ['کوئری', 'query', 'پرس‌وجو', 'پرس و جو', 'جستجو', 'فیلتر']);
      const wantRecord = hasAny(corpus, ['رکورد', 'داده', 'record', 'ثبت', 'وارد']);

      if (wantField)
        checks.push({
          label: 'ساخت جدول یا افزودن فیلد در Table Design',
          passed: (m.fieldsAdded || 0) > 0 || (m.tablesCount || 1) > 1,
          detail: (m.fieldsAdded || 0) > 0 || (m.tablesCount || 1) > 1 ? 'ساختار جدول ویرایش شد.' : 'در نمای «طراحی جدول (Table Design)» حداقل یک فیلد جدید اضافه کنید.',
        });
      if (wantTypes)
        checks.push({
          label: 'انتخاب نوع داده مناسب (Short Text / Number / Date/Time / Currency)',
          passed: usedTypes.length >= 2,
          detail: usedTypes.length >= 2 ? 'انواع داده مختلف تعریف شدند.' : 'نوع داده فیلدها را بین Short Text، Number، Date/Time یا Currency تنظیم کنید.',
        });
      if (wantPK)
        checks.push({
          label: 'تنظیم کلید اصلی (Primary Key)',
          passed: Boolean(m.primaryKeySet),
          detail: m.primaryKeySet ? 'کلید اصلی روی فیلد مشخص تنظیم شد.' : 'روی آیکون کلید (Primary Key) کنار نام یکی از فیلدها کلیک کنید.',
        });
      if (wantRecord)
        checks.push({
          label: 'ثبت رکورد جدید در نمای Datasheet',
          passed: (m.recordsCount || 0) >= 4,
          detail: (m.recordsCount || 0) >= 4 ? 'رکورد جدید اضافه شد.' : 'به نمای «داده‌ها (Datasheet)» بروید و حداقل یک رکورد جدید ثبت کنید.',
        });
      if (wantQuery)
        checks.push({
          label: 'اجرای کوئری و جستجو (Query)',
          passed: Boolean(m.queryRun),
          detail: m.queryRun ? 'کوئری با موفقیت اجرا شد.' : 'به تب «کوئری / جستجو» بروید و دکمه «اجرای کوئری» را بزنید.',
        });

      if (checks.length === 0) {
        checks.push(
          {
            label: 'تعریف یا ویرایش فیلد و کلید اصلی در Table Design',
            passed: (m.fieldsAdded || 0) > 0 || Boolean(m.primaryKeySet),
            detail: 'در نمای Table Design یک فیلد اضافه کنید یا کلید اصلی را تنظیم نمایید.',
          },
          {
            label: 'ثبت رکورد یا اجرای کوئری (Query)',
            passed: Boolean(m.queryRun) || (m.recordsCount || 0) >= 4,
            detail: 'در تب Datasheet یک رکورد اضافه کنید یا در تب Query جستجو را اجرا کنید.',
          }
        );
      }
      break;
    }

    case 'digital-collaboration': {
      const wantUpload = hasAny(corpus, ['آپلود', 'upload', 'بارگذاری', 'افزودن فایل']);
      const wantFolder = hasAny(corpus, ['پوشه', 'folder', 'دایرکتوری', 'مشترک', 'اشتراکی']);
      const wantPerm = hasAny(corpus, ['دسترسی', 'permission', 'مشاهده', 'ویرایش', 'نظر', 'مجوز', 'edit', 'view']);
      const wantLink = hasAny(corpus, ['لینک', 'link', 'کپی', 'اشتراک']);

      if (wantUpload)
        checks.push({
          label: 'آپلود فایل در فضای ابری',
          passed: (m.cloudUploads || 0) > 0,
          detail: (m.cloudUploads || 0) > 0 ? 'فایل در درایو ابری بارگذاری شد.' : 'روی دکمه «آپلود فایل» در بالای فضای ابری کلیک کنید.',
        });
      if (wantFolder)
        checks.push({
          label: 'ساخت پوشه اشتراکی',
          passed: (m.sharedFoldersCreated || 0) > 0,
          detail: (m.sharedFoldersCreated || 0) > 0 ? 'پوشه اشتراکی ساخته شد.' : 'روی دکمه «پوشه اشتراکی جدید» کلیک کنید.',
        });
      if (wantPerm)
        checks.push({
          label: 'تنظیم سطح دسترسی (مشاهده / ویرایش)',
          passed: Boolean(m.permissionChanged),
          detail: m.permissionChanged ? 'سطح دسترسی تنظیم شد.' : 'یک فایل یا پوشه را انتخاب کرده و سطح دسترسی را در پنل اشتراک‌گذاری تغییر دهید.',
        });
      if (wantLink)
        checks.push({
          label: 'کپی لینک اشتراک‌گذاری',
          passed: Boolean(m.linkCopied),
          detail: m.linkCopied ? 'لینک اشتراک‌گذاری کپی شد.' : 'در پنل اشتراک‌گذاری، دکمه «کپی لینک» را بزنید.',
        });

      if (checks.length === 0) {
        checks.push(
          {
            label: 'آپلود فایل یا ساخت پوشه اشتراکی',
            passed: (m.cloudUploads || 0) > 0 || (m.sharedFoldersCreated || 0) > 0,
            detail: 'یک فایل آپلود کنید یا یک پوشه اشتراکی جدید بسازید.',
          },
          {
            label: 'تنظیم سطح دسترسی یا کپی لینک اشتراک‌گذاری',
            passed: Boolean(m.permissionChanged || m.linkCopied || m.collaboratorAdded),
            detail: 'روی یک مورد بزنید، سطح دسترسی (مشاهده/ویرایش) را تنظیم یا لینک را کپی کنید.',
          }
        );
      }
      break;
    }
  }

  const passedCount = checks.filter((c) => c.passed).length;
  const scorePercent = checks.length > 0 ? Math.round((passedCount / checks.length) * 100) : 0;
  const passed = scorePercent >= 70;

  return {
    scorePercent,
    passed,
    checks,
    summaryNote: passed
      ? `تکمیل در شبیه‌ساز کامپیوتر ICDL با امتیاز ${scorePercent}٪ (${passedCount} از ${checks.length} معیار تأیید شد).`
      : `بررسی ناقص در شبیه‌ساز (${passedCount} از ${checks.length} معیار انجام شد — ${scorePercent}٪).`,
  };
}
