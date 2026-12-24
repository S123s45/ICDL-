import { PracticalExamTask } from '../../types/icdl';

// ==================== CHAPTER 7: DIGITAL SKILLS, COLLABORATION & CLOUD ====================
// 50 Unique Standard ICDL Practical Exams (prac-m7-collaboration + prac-m7-2 .. prac-m7-50)
// Progression: Beginner (1..18) -> Intermediate (19..35) -> Advanced (36..50)
// Every rubric sums strictly to 100 points.

export const M7_PRACTICAL_BANK: PracticalExamTask[] = [
  {
    id: 'prac-m7-collaboration',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۱: طرح جامع همکاری آنلاین، سطوح دسترسی ابری و پشتیبان‌گیری',
    level: 'beginner',
    durationMinutes: 20,
    targetSoftware: 'ابزارهای همکاری آنلاین و سامانه پشتیبان‌گیری',
    expectedFileName: 'ICDL_Digital_Exam.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf', '.json'],
    scenario:
      'توانایی تنظیم سطوح دسترسی فضای ابری، زمان‌بندی جلسه آنلاین امن و مدیریت حریم خصوصی و پشتیبان‌گیری داده‌ها را در یک طرح عملی ارائه دهید.',
    instructions: [
      'فایل الگوی زیر را دانلود کرده و یک برنامه همکاری آنلاین برای یک تیم ۴ نفره خانوادگی/دوستانه تکمیل کنید.',
      'برای هر سند (فایل بودجه، فایل عکس‌ها، صورت‌جلسه) سطح دسترسی دقیق هر نفر (Viewer/Commenter/Editor) و دلیل آن را مشخص کنید.',
      'چک‌لیست برگزاری ایمن یک جلسه آنلاین (صدا، اشتراک پنجره، یادآور تقویم) و برنامه پشتیبان‌گیری ماهانه را تکمیل نمایید.',
      'فایل تکمیل‌شده را با نام ICDL_Digital_Exam.txt ذخیره و بارگذاری کنید.',
    ],
    sampleFile: {
      fileName: 'ICDL_Digital_Exam.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'قالب خام آزمون عملی مهارت هفتم (همکاری آنلاین و امنیت)',
      content: 'آزمون عملی ۱ - مهارت‌های دیجیتال و همکاری آنلاین\n==============================================\n۱. ماتریس دسترسی فضای ابری:\n- سند بودجه مشترک:\n- آلبوم تصاویر:\n- مدارک خصوصی:\n\n۲. تنظیمات تقویم و جلسه آنلاین ایمن:\n- زمان‌بندی تکرارشونده:\n- نکات اشتراک‌گذاری صفحه و صدا:\n\n۳. برنامه امنیت و پشتیبان‌گیری:\n- سیاست گذرواژه و 2FA:\n- برنامه پشتیبان‌گیری محلی:\n',
    },
    expectedOutcomeDescription:
      'طرح عملی کامل و اجرایی برای همکاری امن ابری، مدیریت جلسات آنلاین و حفاظت از داده‌های شخصی و پشتیبان‌گیری.',
    stepByStepProcedure: [
      'دانلود فایل الگو و تعیین دقیق سطوح دسترسی با رعایت اصل حداقل دسترسی.',
      'تدوین تنظیمات ایمن جلسه ویدیویی و رویداد تکرارشونده تقویم.',
      'تکمیل برنامه رمز عبور قوی، 2FA و پشتیبان‌گیری آفلاین و بارگذاری فایل.',
    ],
    rubric: [
      { id: 'c1', label: 'طراحی دقیق ماتریس دسترسی ابری و حفظ حریم خصوصی', maxPoints: 40, guidance: 'تفکیک درست Viewer/Commenter/Editor.' },
      { id: 'c2', label: 'تنظیمات کامل تقویم و آداب فنی/امنیتی جلسه آنلاین', maxPoints: 30, guidance: 'اشاره به Share Window، Mute و Recurring.' },
      { id: 'c3', label: 'برنامه کاربردی رمز عبور، 2FA و پشتیبان‌گیری محلی', maxPoints: 30, guidance: 'قابلیت اجرای واقعی در زندگی روزمره.' },
    ],
  },
  {
    id: 'prac-m7-2',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۲: مقایسه ۳ سرویس فضای ابری (Google Drive، OneDrive، Dropbox)',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'مرورگر وب و ویرایشگر متن',
    expectedFileName: 'Cloud_Compare_M7_2.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf'],
    scenario:
      'یک تیم آموزشی کوچک قصد انتخاب فضای ابری مناسب برای ذخیره و ویرایش مشترک فایل‌ها را دارد. سه سرویس مطرح را مقایسه و یک گزینه پیشنهاد کنید.',
    instructions: [
      'فایل الگو را دانلود کرده و فضای رایگان، سازگاری آفیس/اسناد، اپلیکیشن موبایل و امنیت ۲FA را برای هر سه سرویس ثبت کنید.',
      'بر اساس نیاز یک کاربر فارسی‌زبان دارای ویندوز و اندروید یک گزینه نهایی انتخاب و دلیل آن را بنویسید.',
      'فایل را با نام Cloud_Compare_M7_2.txt بارگذاری نمایید.',
    ],
    sampleFile: {
      fileName: 'Cloud_Compare_M7_2.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'جدول مقایسه سرویس‌های فضای ابری',
      content: 'آزمون عملی ۲ - مقایسه فضای ابری\n===============================\n- Google Drive (فضای رایگان، مزایا، معایب):\n- OneDrive (فضای رایگان، مزایا، معایب):\n- Dropbox (فضای رایگان، مزایا، معایب):\n\nانتخاب نهایی و دلیل:\n',
    },
    expectedOutcomeDescription:
      'مقایسه دقیق و منطقی سه سرویس ابری معتبر با نتیجه‌گیری مبتنی بر نیاز واقعی.',
    stepByStepProcedure: [
      'مقایسه ظرفیت رایگان (15GB، 5GB، 2GB) و همگام‌سازی فایل‌ها.',
      'بررسی ابزارهای ویرایش هم‌زمانDocs/Word.',
      'ثبت پیشنهاد نهایی و بارگذاری فایل.',
    ],
    rubric: [
      { id: 'c1', label: 'دقت اطلاعات ظرفیت و امکانات ۳ سرویس', maxPoints: 45, guidance: 'اعداد و ویژگی‌های واقعی.' },
      { id: 'c2', label: 'مقایسه مزایا و محدودیت‌ها', maxPoints: 30, guidance: 'واقع‌بینانه.' },
      { id: 'c3', label: 'توجیه منطقی انتخاب نهایی', maxPoints: 25, guidance: 'مبتنی بر نیاز کاربر.' },
    ],
  },
  {
    id: 'prac-m7-3',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۳: طراحی ساختار پوشه‌بندی استاندارد در فضای ابری',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'فضای ابری / ویرایشگر متن',
    expectedFileName: 'Cloud_Folders_M7_3.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf'],
    scenario:
      'فضای ابری فعلی پر از ده‌ها فایل رهاشده در ریشه (Root) با نام‌هایی مثل final2 و scan1 است. یک درخت پوشه‌بندی و قرارداد نام‌گذاری حرفه‌ای بسازید.',
    instructions: [
      'یک ساختار درختی سه‌سطحی شامل حداقل ۵ پوشه اصلی شماره‌گذاری‌شده (مثل 01_آموزش، 02_مالی...) طراحی کنید.',
      'قالب نام‌گذاری استاندارد فایل‌ها (شامل تاریخ YYYY-MM-DD، موضوع، نسخه) را با ۳ مثال واقعی بنویسید.',
      'دلیل جلوگیری از نام‌هایی مثل final_new_last.docx را توضیح دهید و فایل Cloud_Folders_M7_3.txt را بارگذاری کنید.',
    ],
    sampleFile: {
      fileName: 'Cloud_Folders_M7_3.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'الگوی ساختار درختی فضای ابری',
      content: 'آزمون عملی ۳ - ساختار پوشه‌بندی ابری\n=====================================\nساختار درختی ۳ سطحی پیشنهادی:\n\nالگوی نام‌گذاری فایل:\nمثال ۱:\nمثال ۲:\nمثال ۳:\n\nچرا شماره‌گذاری پوشه‌ها و قالب تاریخ ISO مفید است؟\n',
    },
    expectedOutcomeDescription:
      'معماری تمیز و قابل مقیاس برای دسترسی چندثانیه‌ای به هر فایل در فضای ابری.',
    stepByStepProcedure: [
      'شماره‌گذاری دو رقمی پوشه‌های اصلی برای مرتب‌سازی ثابت.',
      'استفاده از تاریخ YYYY-MM-DD جهت چیدمان خودکار زمانی.',
      'تکمیل فایل الگو و ارسال.',
    ],
    rubric: [
      { id: 'c1', label: 'منطقی و سه‌سطحی بودن درخت پوشه‌ها', maxPoints: 45, guidance: 'حداقل ۵ پوشه اصلی.' },
      { id: 'c2', label: 'استاندارد نام‌گذاری فایل‌ها با ۳ مثال واضح', maxPoints: 35, guidance: 'تاریخ + موضوع + نسخه.' },
      { id: 'c3', label: 'توضیح مزیت مرتب‌سازی الفبایی و جستجو', maxPoints: 20, guidance: 'دقیق.' },
    ],
  },
  {
    id: 'prac-m7-4',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۴: بارگذاری امن فایل در ابر و مدیریت تبدیل فرمت خودکار',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'Google Drive / OneDrive / ویرایشگر متن',
    expectedFileName: 'Cloud_Upload_M7_4.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf'],
    scenario:
      'پیش از بارگذاری فایل‌های آفیس (.docx/.xlsx) در فضای ابری، باید تصمیم بگیرید آیا فایل به فرمت ابری تبدیل شود یا با پسوند اصلی ذخیره بماند.',
    instructions: [
      'تفاوت ذخیره یک فایل با فرمت اصلی (.docx) در برابر تبدیل به Google Docs را از نظر چیدمان فونت فارسی و ویرایش هم‌زمان مقایسه کنید.',
      'چک‌لیست ۳ مرحله‌ای پیش از آپلود فایل‌های مهم (نام‌گذاری، بررسی حجم، بررسی نبود رمز خام) را بنویسید.',
      'فایل را با نام Cloud_Upload_M7_4.txt بارگذاری نمایید.',
    ],
    sampleFile: {
      fileName: 'Cloud_Upload_M7_4.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'مقایسه آپلود با فرمت اصلی و فرمت ابری',
      content: 'آزمون عملی ۴ - بارگذاری و فرمت فایل ابری\n=========================================\n- مزایا و محدودیت‌های حفظ فرمت اصلی (.docx / .xlsx):\n- مزایا و محدودیت‌های تبدیل به فرمت ابری (Google Docs / Sheets):\n- چک‌لیست ۳ مرحله‌ای پیش از آپلود:\n  ۱.\n  ۲.\n  ۳.\n',
    },
    expectedOutcomeDescription:
      'آگاهی کامل از تفاوت فرمت اصلی و ابری و اجرای بارگذاری استاندارد و ایمن.',
    stepByStepProcedure: [
      'بررسی گزینه Convert uploads در تنظیمات Google Drive.',
      'مقایسه حفظ چیدمان چاپی با سهولت همکاری آنلاین.',
      'تکمیل فایل الگو و ارسال.',
    ],
    rubric: [
      { id: 'c1', label: 'مقایسه دقیق حفظ فرمت اصلی و تبدیل ابری', maxPoints: 50, guidance: 'توجه به فونت فارسی و ماکروها.' },
      { id: 'c2', label: 'چک‌لیست ایمن سه‌مرحله‌ای پیش از آپلود', maxPoints: 35, guidance: 'عملی و مشخص.' },
      { id: 'c3', label: 'نظم نگارش فایل', maxPoints: 15, guidance: 'تمیز.' },
    ],
  },
  {
    id: 'prac-m7-5',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۵: تفکیک عملی سطوح دسترسی Viewer، Commenter و Editor',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'فضای ابری / ویرایشگر متن',
    expectedFileName: 'Access_Roles_M7_5.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf'],
    scenario:
      'یک فایل آیین‌نامه دوره در فضای ابری قرار دارد که ۴ نقش مختلف (مدیر دوره، ویراستار، ناظر فنی و هنرجویان) باید به آن دسترسی داشته باشند.',
    instructions: [
      'برای هر یک از ۴ نقش بالا سطح دسترسی درست (Owner / Editor / Commenter / Viewer) را انتخاب نمایید.',
      'در یک ستون یا جمله کوتاه، دلیل هر انتخاب را با استناد به اصل حداقل دسترسی (Least Privilege) بیان کنید.',
      'فایل Access_Roles_M7_5.txt را ذخیره و بارگذاری نمایید.',
    ],
    sampleFile: {
      fileName: 'Access_Roles_M7_5.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'ماتریس تخصیص سطوح دسترسی ابری',
      content: 'آزمون عملی ۵ - سطوح دسترسی ابری\n===============================\n- مدیر دوره (نقش + دلیل):\n- ویراستار متن (نقش + دلیل):\n- ناظر فنی / بازبین (نقش + دلیل):\n- هنرجویان (نقش + دلیل):\n\nچرا اصل حداقل دسترسی از خطای انسانی جلوگیری می‌کند؟\n',
    },
    expectedOutcomeDescription:
      'تخصیص دقیق هر چهار نقش بدون دادن حق ویرایش غیرضروری به هنرجویان یا ناظران.',
    stepByStepProcedure: [
      'تطبیق نیاز هر نقش (مالکیت، ویرایش، نظر دادن، فقط مشاهده).',
      'بررسی پیامد ویرایش تصادفی آیین‌نامه توسط هنرجویان.',
      'تکمیل و ارسال فایل.',
    ],
    rubric: [
      { id: 'c1', label: 'تخصیص صحیح سطح دسترسی به هر ۴ نقش', maxPoints: 55, guidance: 'هنرجویان حتماً Viewer.' },
      { id: 'c2', label: 'استدلال دقیق بر پایه اصل حداقل دسترسی', maxPoints: 30, guidance: 'کاهش خطای انسانی.' },
      { id: 'c3', label: 'قالب تمیز فایل', maxPoints: 15, guidance: 'خوانا.' },
    ],
  },
  {
    id: 'prac-m7-6',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۶: پایش ظرفیت فضای ابری (Quota) و پاک‌سازی فایل‌های سنگین',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'فضای ابری / ویرایشگر متن',
    expectedFileName: 'Quota_Cleanup_M7_6.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf'],
    scenario:
      'ظرفیت حساب ابری شما ۹۸٪ پر شده و ایمیل جدید دریافت نمی‌کنید. برنامه پاک‌سازی هدفمند و سریع برای آزادسازی حداقل ۳۰٪ فضا طراحی کنید.',
    instructions: [
      'مسیر یافتن بزرگ‌ترین فایل‌ها در فضای ابری (مرتب‌سازی بر اساس Storage used / File size) را بنویسید.',
      '۴ منبع رایج پرشدن پنهان فضا (سطل زباله Trash، پیوست‌های حجیم ایمیل، پشتیبان ویدیوهای موبایل، نسخه‌های تکراری) را اولویت‌بندی کنید.',
      'توضیح دهید چرا بعد از Delete کردن فایل تا زمان خالی کردن Trash فضا آزاد نمی‌شود.',
      'فایل Quota_Cleanup_M7_6.txt را بارگذاری نمایید.',
    ],
    sampleFile: {
      fileName: 'Quota_Cleanup_M7_6.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'برنامه آزادسازی ظرفیت فضای ابری',
      content: 'آزمون عملی ۶ - مدیریت ظرفیت فضای ابری\n======================================\n- مسیر پیدا کردن بزرگ‌ترین فایل‌ها:\n- ۴ منبع پرکننده فضا و اقدام اصلاحی:\n  ۱.\n  ۲.\n  ۳.\n  ۴.\n- نقش سطل زباله (Trash) در محاسبه فضای مصرفی:\n',
    },
    expectedOutcomeDescription:
      'طرح سریع و ایمن آزادسازی فضای ابری بدون حذف تصادفی اسناد حیاتی.',
    stepByStepProcedure: [
      'مراجعه به بخش Storage / Manage storage حساب ابری.',
      'بازبینی ایمیل‌های دارای پیوست بزرگ با has:attachment larger:10M.',
      'خالی کردن Trash پس از اطمینان از نداشتن نیاز به فایل‌ها.',
    ],
    rubric: [
      { id: 'c1', label: 'معرفی دقیق ابزار مرتب‌سازی بر اساس حجم فایل', maxPoints: 30, guidance: 'Storage View.' },
      { id: 'c2', label: 'شناسایی درست ۴ عامل پر شدن فضا (ایمیل، Trash، ویدیو...)', maxPoints: 45, guidance: 'ذکر اشتراک فضا بین Drive و Gmail.' },
      { id: 'c3', label: 'توضیح دقیق Empty Trash و ذخیره فایل', maxPoints: 25, guidance: 'آزادسازی واقعی فضا.' },
    ],
  },
  {
    id: 'prac-m7-7',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۷: همگام‌سازی دسکتاپ (Files On-Demand / Selective Sync)',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'OneDrive / Google Drive for Desktop',
    expectedFileName: 'Selective_Sync_M7_7.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf'],
    scenario:
      'لپ‌تاپ شما فقط ۵۰ گیگابایت فضای خالی دارد، اما پوشه ابری شرکت ۲۰۰ گیگابایت است. چگونه بدون پر کردن حافظه لپ‌تاپ به تمام فایل‌ها دسترسی داشته باشید؟',
    instructions: [
      'مفهوم Files On-Demand (یا Stream files در Google Drive) را در برابر Mirror/Download all توضیح دهید.',
      'معنای ۳ نماد وضعیت فایل (آیکون ابر آبی، تیک سبز توخالی، تیک سبز توپر) را دقیق مشخص کنید.',
      'تعیین کنید کدام پوشه باید Always keep on this device باشد (مثل اسناد سفر کاری بدون اینترنت) و فایل Selective_Sync_M7_7.txt را بارگذاری نمایید.',
    ],
    sampleFile: {
      fileName: 'Selective_Sync_M7_7.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'راهنمای همگام‌سازی هوشمند ابری',
      content: 'آزمون عملی ۷ - همگام‌سازی انتخابی و Files On-Demand\n==================================================\n- تفاوت Stream (Online-only) و Mirror (Offline copy):\n- معنای آیکون ابر آبی:\n- معنای آیکون تیک سبز توخالی:\n- معنای آیکون تیک سبز توپر:\n- کدام پوشه برای استفاده آفلاین انتخاب می‌شود و چرا؟\n',
    },
    expectedOutcomeDescription:
      'درک دقیق مکانیسم حفظ فضای SSD در عین دسترسی همه‌جا به آرشیو بزرگ ابری.',
    stepByStepProcedure: [
      'بررسی آیکون‌های وضعیت داخل پوشه OneDrive یا Google Drive در File Explorer.',
      'آشنایی با راست‌کلیک > Free up space و Always keep on this device.',
      'تکمیل فایل الگو و ارسال.',
    ],
    rubric: [
      { id: 'c1', label: 'تفکیک درست Stream در برابر Mirror', maxPoints: 35, guidance: 'مصرف فضا.' },
      { id: 'c2', label: 'توضیح دقیق هر ۳ آیکون وضعیت همگام‌سازی', maxPoints: 45, guidance: 'ابر، تیک توخالی، تیک توپر.' },
      { id: 'c3', label: 'مثال کاربردی استفاده آفلاین', maxPoints: 20, guidance: 'سفر یا نبود اینترنت.' },
    ],
  },
  {
    id: 'prac-m7-8',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۸: ثبت و تنظیم حرفه‌ای یک رویداد در تقویم آنلاین',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'تقویم آنلاین (Google / Outlook Calendar)',
    expectedFileName: 'Calendar_Event_M7_8.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf'],
    scenario:
      'برای یک کارگاه آموزشی ۲ ساعته، یک رویداد استاندارد در تقویم آنلاین تعریف کنید تا تمام شرکت‌کنندگان مکان/لینک، دستور جلسه و یادآور دقیق دریافت نمایند.',
    instructions: [
      'تمام فیلدهای کلیدی رویداد (عنوان دقیق، تاریخ، ساعت شروع و پایان، مکان یا لینک، شرح/Agenda، یادآور ۲۴ ساعت و ۳۰ دقیقه قبل، فهرست مهمان‌ها) را تکمیل کنید.',
      'توضیح دهید چرا افزودن توضیح «لوازم مورد نیاز» در بخش Description از پیام‌های تکراری جلوگیری می‌کند.',
      'فایل Calendar_Event_M7_8.txt را ذخیره و بارگذاری کنید.',
    ],
    sampleFile: {
      fileName: 'Calendar_Event_M7_8.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'قالب استاندارد رویداد تقویم آنلاین',
      content: 'آزمون عملی ۸ - ثبت رویداد در تقویم آنلاین\n==========================================\n- عنوان:\n- تاریخ و بازه ساعت:\n- مکان / لینک جلسه:\n- یادآورها (Notifications):\n- وضعیت نمایش (Busy / Free):\n- شرح و دستور کار:\n- ایمیل‌های نمونه مهمان‌ها:\n',
    },
    expectedOutcomeDescription:
      'رویداد کامل و بدون ابهام آماده ارسال برای همه شرکت‌کنندگان.',
    stepByStepProcedure: [
      'ساخت رویداد جدید و بررسی نبود تداخل زمانی (Find a time).',
      'تنظیم ۲ یادآور مناسب و ذخیره شرح کامل.',
      'تکمیل فایل الگو و ارسال.',
    ],
    rubric: [
      { id: 'c1', label: 'کامل بودن تمام ۷ فیلد استاندارد رویداد', maxPoints: 50, guidance: 'عنوان، زمان، لینک، شرح.' },
      { id: 'c2', label: 'تنظیم منطقی یادآورهای دوگانه و وضعیت Busy', maxPoints: 30, guidance: 'جلوگیری از تداخل وقت.' },
      { id: 'c3', label: 'وضوح نگارش و ساختار فایل', maxPoints: 20, guidance: 'تمیز.' },
    ],
  },
  {
    id: 'prac-m7-9',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۹: تعریف رویدادهای تکرارشونده (Recurring) و ویرایش استثناها',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'تقویم آنلاین',
    expectedFileName: 'Recurring_Event_M7_9.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf'],
    scenario:
      'جلسات بررسی پروژه هر دوشنبه و چهارشنبه ساعت ۱۰ صبح برگزار می‌شود، اما دوشنبه هفته آینده تعطیل رسمی است و باید تنها همان یک جلسه تغییر یابد.',
    instructions: [
      'الگوی Custom Recurrence مناسب (هفتگی، روزهای دوشنبه و چهارشنبه، تاریخ پایان مشخص) را تعریف نمایید.',
      'تفاوت سه گزینه ویرایش در تقویم («This event»، «This and following events» و «All events») را دقیق بنویسید.',
      'مشخص کنید برای لغو یا جابه‌جایی فقط جلسه تعطیل هفته آینده کدام گزینه انتخاب می‌شود و فایل Recurring_Event_M7_9.txt را بارگذاری کنید.',
    ],
    sampleFile: {
      fileName: 'Recurring_Event_M7_9.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'تنظیمات رویداد تکرارشونده و ویرایش استثنا',
      content: 'آزمون عملی ۹ - رویداد تکرارشونده\n================================\n- الگوی دقیق تکرار (Custom Recurrence):\n- تاریخ یا تعداد پایان (Ends):\n- تفاوت ۳ گزینه ویرایش (This / Following / All):\n- انتخاب صحیح برای تغییر فقط جلسه هفته آینده و دلیل:\n',
    },
    expectedOutcomeDescription:
      'تنظیم درست جلسات تکراری و تغییر امن یک جلسه استثنا بدون خراب شدن کل سلسله جلسات.',
    stepByStepProcedure: [
      'انتخاب Repeat > Custom در تقویم آنلاین.',
      'انتخاب روزهای هفته و تاریخ پایان.',
      'ثبت پاسخ دقیق تفاوت سه حالت ویرایش و ارسال فایل.',
    ],
    rubric: [
      { id: 'c1', label: 'تعریف دقیق الگوی Custom Recurrence', maxPoints: 40, guidance: 'دوشنبه/چهارشنبه با تاریخ پایان.' },
      { id: 'c2', label: 'تفکیک درست ۳ گزینه ویرایش رویداد', maxPoints: 40, guidance: 'This vs Following vs All.' },
      { id: 'c3', label: 'انتخاب صحیح برای جلسه تعطیل', maxPoints: 20, guidance: 'This event.' },
    ],
  },
  {
    id: 'prac-m7-10',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۱۰: هماهنگی جلسه تیمی بین‌المللی با مناطق زمانی (Time Zones)',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'تقویم آنلاین / ساعت جهانی',
    expectedFileName: 'TimeZones_M7_10.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf'],
    scenario:
      'سه همکار در تهران (UTC+3:30)، لندن (UTC+0) و تورنتو (UTC-5) باید یک جلسه ۱ ساعته مشترک در ساعت کاری معقول هر سه شهر برگزار کنند.',
    instructions: [
      'ساعت هم‌پوشانی مناسب میان این سه منطقه زمانی (در نظر گرفتن اختلاف ساعت استاندارد) را پیدا کنید.',
      'ساعت شروع و پایان جلسه را دقیقاً برای هر سه شهر محاسبه و ثبت نمایید.',
      'توضیح دهید چرا نوشتن تنها «ساعت ۴ بعدازظهر» در دعوت‌نامه بدون ذکر منطقه زمانی خطای رایجی است و فایل TimeZones_M7_10.txt را بارگذاری کنید.',
    ],
    sampleFile: {
      fileName: 'TimeZones_M7_10.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'محاسبه زمان جلسه بین‌المللی',
      content: 'آزمون عملی ۱۰ - مدیریت مناطق زمانی\n===================================\nساعت پیشنهادی جلسه مشترک:\n- تهران (UTC+3:30):\n- لندن (UTC+0):\n- تورنتو (UTC-5):\n\nدلیل اهمیت افزودن Time Zone در تقویم:\n',
    },
    expectedOutcomeDescription:
      'محاسبه ریاضی بدون خطا برای ساعت هر سه شهر در بازه کاری معقول.',
    stepByStepProcedure: [
      'شروع از یک زمان پایه (مثلاً UTC یا تهران).',
      'کم کردن ۳.۵ ساعت برای لندن و ۸.۵ ساعت از تهران برای تورنتو.',
      'اطمینان از معقول بودن ساعت هر سه شهر (مثلاً ۱۷:۳۰ تهران، ۱۴:۰۰ لندن، ۰۹:۰۰ تورنتو).',
    ],
    rubric: [
      { id: 'c1', label: 'دقت محاسبه ریاضی اختلاف ساعت هر ۳ شهر', maxPoints: 55, guidance: 'تطابق کامل ساعت‌ها.' },
      { id: 'c2', label: 'انتخاب بازه کاری منطقی برای هر ۳ نفر', maxPoints: 25, guidance: 'نه نیمه‌شب.' },
      { id: 'c3', label: 'توضیح نقش تنظیم خودکار Time Zone در تقویم', maxPoints: 20, guidance: 'دقیق.' },
    ],
  },
  {
    id: 'prac-m7-11',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۱۱: چک‌لیست آماده‌سازی فنی صدا و تصویر پیش از جلسه آنلاین',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'Google Meet / Zoom / Teams',
    expectedFileName: 'AV_Check_M7_11.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf'],
    scenario:
      'پنج دقیقه قبل از شروع یک مصاحبه شغلی آنلاین، باید از سلامت میکروفون، وب‌کم، نورپردازی و اینترنت مطمئن شوید.',
    instructions: [
      'یک چک‌لیست ۶ مرحله‌ای فنی و محیطی (تست میکروفون، نور از روبه‌رو نه پشت سر، زاویه دوربین، بستن برنامه‌های پرمصرف اینترنت، پس‌زمینه مرتب، شارژر و هدفون) آماده کنید.',
      'یک برنامه جایگزین (Plan B) در صورت قطع اینترنت Wi-Fi بنویسید.',
      'فایل AV_Check_M7_11.txt را ذخیره و بارگذاری نمایید.',
    ],
    sampleFile: {
      fileName: 'AV_Check_M7_11.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'چک‌لیست پیش از جلسه ویدیویی مهم',
      content: 'آزمون عملی ۱۱ - آمادگی فنی جلسه آنلاین\n=======================================\nچک‌لیست ۶ مرحله‌ای (۵ دقیقه قبل از جلسه):\n۱.\n۲.\n۳.\n۴.\n۵.\n۶.\n\nبرنامه جایگزین (Plan B) هنگام قطع اینترنت:\n',
    },
    expectedOutcomeDescription:
      'چک‌لیست عملی و کامل که ریسک اختلالات فنی در جلسات حساس را به حداقل می‌رساند.',
    stepByStepProcedure: [
      'تست صفحه Pre-join در نرم‌افزار جلسه آنلاین.',
      'تنظیم نورپردازی و استفاده از هدفون برای حذف اکو.',
      'تکمیل فایل الگو و ارسال.',
    ],
    rubric: [
      { id: 'c1', label: 'کامل بودن هر ۶ مورد فنی و محیطی', maxPoints: 60, guidance: 'نور، صدا، زاویه، پهنای باند.' },
      { id: 'c2', label: 'برنامه جایگزین واقعی (Hotspot / تماس صوتی)', maxPoints: 25, guidance: 'اجرایی.' },
      { id: 'c3', label: 'نظم و خوانایی چک‌لیست', maxPoints: 15, guidance: 'تمیز.' },
    ],
  },
  {
    id: 'prac-m7-12',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۱۲: آداب حرفه‌ای جلسه آنلاین (Mute، Raise Hand، Chat)',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'ابزارهای جلسه آنلاین',
    expectedFileName: 'Meeting_Etiquette_M7_12.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf'],
    scenario:
      'برای یک کلاس آنلاین ۳۰ نفره، یک برگه کوتاه «قوانین طلایی حضور در جلسه» تدوین کنید تا صداهای مزاحم و قطع کردن صحبت مدرس به صفر برسد.',
    instructions: [
      '۶ قانون روشن برای استفاده درست از Mute، دوربین، Raise Hand، کادر Chat و ارسال سؤال بنویسید.',
      'مشخص کنید چه نوع پیامی را باید در Public Chat و چه پیامی را در Direct Message فرستاد.',
      'فایل Meeting_Etiquette_M7_12.txt را ذخیره و بارگذاری کنید.',
    ],
    sampleFile: {
      fileName: 'Meeting_Etiquette_M7_12.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'منشور آداب جلسات و کلاس‌های آنلاین',
      content: 'آزمون عملی ۱۲ - آداب حرفه‌ای جلسه آنلاین\n========================================\n۶ قانون طلایی:\n۱.\n۲.\n۳.\n۴.\n۵.\n۶.\n\nتفاوت کاربرد چت عمومی و پیام خصوصی در جلسه:\n',
    },
    expectedOutcomeDescription:
      'منشور شفاف، کوتاه و قابل نصب در صفحه شروع کلاس‌های مجازی.',
    stepByStepProcedure: [
      'تأکید بر Mute هنگام عدم صحبت و استفاده از Push-to-Talk یا Raise Hand.',
      'پرهیز از ارسال لینک نامرتبط یا گفت‌وگوی جانبی در چت عمومی.',
      'تکمیل فایل الگو و ارسال.',
    ],
    rubric: [
      { id: 'c1', label: 'جامعیت و کاربردی بودن ۶ قانون طلایی', maxPoints: 60, guidance: 'Mute، Raise Hand، Chat، تمرکز.' },
      { id: 'c2', label: 'تفکیک درست پیام عمومی و خصوصی', maxPoints: 25, guidance: 'مثال واقعی.' },
      { id: 'c3', label: 'لحن محترمانه و ساختار واضح', maxPoints: 15, guidance: 'خوانا.' },
    ],
  },
  {
    id: 'prac-m7-13',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۱۳: طراحی چک‌لیست وظایف مشترک (Shared To-Do List)',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'Google Tasks / Microsoft To Do / ویرایشگر متن',
    expectedFileName: 'Shared_Tasks_M7_13.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf'],
    scenario:
      'یک پروژه برگزاری جشن/کارگاه با ۶ کار مشخص دارید که باید بین ۳ نفر تقسیم شود و برای هر کار مسئول، مهلت و اولویت تعیین گردد.',
    instructions: [
      'حداقل ۶ وظیفه عملی و مشخص (با فعل اجرایی شروع شود، مثل «رزرو سالن») تعریف نمایید.',
      'برای هر وظیفه مسئول (Owner)، سررسید (Due Date)، اولویت (High/Med/Low) و وضعیت را مشخص کنید.',
      'فایل Shared_Tasks_M7_13.txt را ذخیره و بارگذاری نمایید.',
    ],
    sampleFile: {
      fileName: 'Shared_Tasks_M7_13.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'جدول تقسیم وظایف مشترک تیمی',
      content: 'آزمون عملی ۱۳ - مدیریت وظایف مشترک\n===================================\nفرمت: [اولویت] عنوان کار | مسئول | سررسید | وضعیت\n۱.\n۲.\n۳.\n۴.\n۵.\n۶.\n',
    },
    expectedOutcomeDescription:
      'فهرست وظایف شفاف بدون ابهام در مسئولیت یا زمان تحویل.',
    stepByStepProcedure: [
      'استفاده از عبارات دقیق قابل اندازه‌گیری برای هر تسک.',
      'تخصیص هر وظیفه به تنها یک مسئول مشخص.',
      'تکمیل فایل الگو و ارسال.',
    ],
    rubric: [
      { id: 'c1', label: 'شفافیت و اجرایی بودن ۶ وظیفه', maxPoints: 40, guidance: 'شروع با فعل اقدام.' },
      { id: 'c2', label: 'تخصیص دقیق یک مسئول، سررسید و اولویت برای هر کار', maxPoints: 45, guidance: 'عدم ابهام.' },
      { id: 'c3', label: 'نظم جدول نهایی', maxPoints: 15, guidance: 'خوانا.' },
    ],
  },
  {
    id: 'prac-m7-14',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۱۴: ساختاردهی یادداشت‌های مشترک جلسه (Collaborative Notes)',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'Google Keep / OneNote / ویرایشگر متن',
    expectedFileName: 'Meeting_Notes_M7_14.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf'],
    scenario:
      'یک یادداشت مشترک استاندارد برای ثبت تصمیمات و کارهای بعدی یک جلسه ۴۵ دقیقه‌ای بسازید تا حتی غایبان هم در ۲ دقیقه کاملاً در جریان قرار گیرند.',
    instructions: [
      'الگوی صورت‌جلسه شامل تاریخ، حاضرین/غایبین، دستور کار، تصمیم‌های گرفته‌شده (Decisions) و اقدامات بعدی (Action Items) را پر کنید.',
      'تصمیم‌ها را از بحث‌های پراکنده جدا کنید تا خروجی بسیار شفاف باشد.',
      'فایل Meeting_Notes_M7_14.txt را ذخیره و بارگذاری نمایید.',
    ],
    sampleFile: {
      fileName: 'Meeting_Notes_M7_14.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'قالب استاندارد یادداشت مشترک جلسه',
      content: 'آزمون عملی ۱۴ - یادداشت مشترک جلسه\n===================================\n- عنوان و تاریخ:\n- حاضرین / غایبین:\n- خلاصه مباحث:\n- تصمیمات نهایی (Decisions):\n- اقدامات بعدی (Action Items + مسئول + مهلت):\n',
    },
    expectedOutcomeDescription:
      'صورت‌جلسه کوتاه، دقیق و قابل پیگیری برای کل اعضای تیم.',
    stepByStepProcedure: [
      'تفکیک شفاف بحث از تصمیم نهایی.',
      'ثبت حداقل ۳ تصمیم و ۳ Action Item مشخص.',
      'ذخیره و ارسال فایل.',
    ],
    rubric: [
      { id: 'c1', label: 'کامل بودن بخش‌های تاریخ، حاضرین و خلاصه', maxPoints: 30, guidance: 'دقیق.' },
      { id: 'c2', label: 'تفکیک روشن Decisions از Action Items', maxPoints: 50, guidance: 'با مسئول و مهلت.' },
      { id: 'c3', label: 'اختصار و خوانایی بالا', maxPoints: 20, guidance: 'زیر ۲ دقیقه قابل مطالعه.' },
    ],
  },
  {
    id: 'prac-m7-15',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۱۵: طراحی پرسش‌نامه نظرسنجی آنلاین کوتاه (Forms / Polls)',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'Google Forms / Microsoft Forms / متن',
    expectedFileName: 'Online_Survey_M7_15.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf'],
    scenario:
      'یک نظرسنجی ۵ سؤالی برای سنجش رضایت شرکت‌کنندگان پس از پایان دوره آموزشی طراحی کنید که بدون خسته کردن مخاطب داده دقیق جمع‌آوری کند.',
    instructions: [
      'یک توضیح کوتاه معرفی و هدف نظرسنجی (و اشاره به ناشناس بودن پاسخ‌ها در صورت نیاز) بنویسید.',
      '۵ سؤال با حداقل ۳ نوع فیلد متفاوت (چندگزینه‌ای، مقیاس امتیاز ۱ تا ۵، متن کوتاه تشریحی) طراحی و اجباری/اختیاری بودن هرکدام را مشخص نمایید.',
      'فایل Online_Survey_M7_15.txt را ذخیره و بارگذاری کنید.',
    ],
    sampleFile: {
      fileName: 'Online_Survey_M7_15.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'طرح ۵ سؤالی فرم نظرسنجی آنلاین',
      content: 'آزمون عملی ۱۵ - طراحی پرسش‌نامه آنلاین\n=======================================\n- عنوان و مقدمه فرم:\n- آیا اطلاعات شخصی جمع‌آوری می‌شود؟ (چرا بله/خیر):\n\nسؤال ۱ (نوع فیلد | اجباری/اختیاری):\nسؤال ۲ (نوع فیلد | اجباری/اختیاری):\nسؤال ۳ (نوع فیلد | اجباری/اختیاری):\nسؤال ۴ (نوع فیلد | اجباری/اختیاری):\nسؤال ۵ (نوع فیلد | اجباری/اختیاری):\n',
    },
    expectedOutcomeDescription:
      'فرم نظرسنجی استاندارد با سوالات بی‌طرف، متنوع و قابل تحلیل در صفحه‌گسترده.',
    stepByStepProcedure: [
      'پرهیز از سؤالات جهت‌دار و مرکب.',
      'اختیاری گذاشتن سؤال متنی آخر برای افزایش نرخ تکمیل.',
      'تکمیل فایل الگو و ارسال.',
    ],
    rubric: [
      { id: 'c1', label: 'تنوع حداقل ۳ نوع سؤال استاندارد', maxPoints: 40, guidance: 'تستی، طیفی، متنی.' },
      { id: 'c2', label: 'تعیین درست اجباری/اختیاری و حفظ حریم خصوصی', maxPoints: 35, guidance: 'کم‌کردن داده اضافی.' },
      { id: 'c3', label: 'نگارش حرفه‌ای و بی‌طرف سؤالات', maxPoints: 25, guidance: 'قابل تحلیل عددی.' },
    ],
  },
  {
    id: 'prac-m7-16',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۱۶: ایمنی ساخت و اسکن کدهای QR (پیشگیری از Quishing)',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'دوربین/اسکنر و ویرایشگر متن',
    expectedFileName: 'QR_Safety_M7_16.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf'],
    scenario:
      'برچسب یک QR Code ناشناس روی یک برگه پرداخت پارکینگ یا پوستر دیواری چسبانده شده است. اصول ایمنی اسکن QR Code را مستند کنید.',
    instructions: [
      'تعریف حمله Quishing (فیشینگ از طریق QR Code) را در ۲ خط بنویسید.',
      '۴ اقدام احتیاطی پیش از باز کردن لینک داخل QR Code (بررسی فیزیکی برچسب روی برچسب، پیش‌نمایش URL، بررسی HTTPS و دامنه اصلی، عدم پرداخت سریع) را درج نمایید.',
      '۲ کاربرد سالم و حرفه‌ای QR Code در همکاری دیجیتال معرفی کرده و فایل QR_Safety_M7_16.txt را بارگذاری کنید.',
    ],
    sampleFile: {
      fileName: 'QR_Safety_M7_16.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'راهنمای ایمنی اسکن و تولید QR Code',
      content: 'آزمون عملی ۱۶ - ایمنی QR Code (Quishing)\n=========================================\n- تعریف کوتاه Quishing:\n- ۴ اقدام ایمنی پیش از کلیک روی لینک QR:\n  ۱.\n  ۲.\n  ۳.\n  ۴.\n- ۲ کاربرد مفید و امن QR Code:\n',
    },
    expectedOutcomeDescription:
      'آگاهی کامل از تهدیدات نوین QR Code و نحوه بررسی امن لینک‌ها در موبایل.',
    stepByStepProcedure: [
      'فعال نگه داشتن پیش‌نمایش لینک در اسکنر دوربین.',
      'تأیید دامنه قبل از وارد کردن هرگونه اطلاعات شخصی یا بانکی.',
      'تکمیل و ارسال فایل.',
    ],
    rubric: [
      { id: 'c1', label: 'توضیح دقیق Quishing', maxPoints: 30, guidance: 'فیشینگ با QR.' },
      { id: 'c2', label: 'فهرست ۴ اقدام پیشگیرانه واقعی', maxPoints: 45, guidance: 'بررسی برچسب، پیش‌نمایش URL، دامنه.' },
      { id: 'c3', label: '۲ کاربرد سالم و حرفه‌ای', maxPoints: 25, guidance: 'مثلاً وای‌فای مهمان یا فرم نظرسنجی.' },
    ],
  },
  {
    id: 'prac-m7-17',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۱۷: بازیابی فایل حذف‌شده از سطل زباله ابری (Trash 30-Day)',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'فضای ابری / ویرایشگر متن',
    expectedFileName: 'Cloud_Recovery_M7_17.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf'],
    scenario:
      'یک همکار گزارش مالی مشترک را اشتباهاً حذف کرده است. روند دقیق بازیابی آن از سطل زباله ابری و نکات مهلت زمانی را بنویسید.',
    instructions: [
      'مراحل بازیابی یک فایل حذف‌شده در Google Drive یا OneDrive (Trash/Recycle bin > Restore) را گام‌به‌گام ثبت کنید.',
      'بازه معمول نگهداری فایل در سطل زباله ابری (۳۰ روز) و شرایطی که دیگر قابل بازیابی نیست (Delete forever / Empty trash) را بنویسید.',
      'چک‌لیست پیشگیری (محدود کردن Editorها و پشتیبان‌گیری مستقل) را اضافه کرده و فایل Cloud_Recovery_M7_17.txt را بارگذاری کنید.',
    ],
    sampleFile: {
      fileName: 'Cloud_Recovery_M7_17.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'راهنمای بازیابی فایل حذف‌شده از ابر',
      content: 'آزمون عملی ۱۷ - بازیابی فایل ابری\n================================\n- مراحل گام‌به‌گام بازیابی از Trash/Recycle bin:\n- بازه نگهداری پیش‌فرض:\n- در چه حالتی بازیابی غیرممکن می‌شود؟\n- ۲ راه پیشگیری از حذف تصادفی:\n',
    },
    expectedOutcomeDescription:
      'تسلط بر نجات فایل‌های حذف‌شده در فضای ابری و کاهش ریسک حذف دائمی.',
    stepByStepProcedure: [
      'بررسی بخش Trash/Bin در Google Drive و Recycle Bin در OneDrive.',
      'توجه به تفاوت Remove دسترسی با Delete دائم.',
      'تکمیل فایل الگو و ارسال.',
    ],
    rubric: [
      { id: 'c1', label: 'مراحل صحیح بازیابی از Trash/Recycle bin', maxPoints: 40, guidance: 'روشن و گام‌به‌گام.' },
      { id: 'c2', label: 'آگاهی از مهلت ۳۰ روزه و حد بازیابی', maxPoints: 35, guidance: 'Delete forever.' },
      { id: 'c3', label: 'ارائه ۲ راهکار پیشگیری واقعی', maxPoints: 25, guidance: 'حداقل دسترسی و بکاپ.' },
    ],
  },
  {
    id: 'prac-m7-18',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۱۸: اصول ساخت عبارت عبور قوی (Passphrase) و امنیت پایه حساب',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'ویرایشگر متن',
    expectedFileName: 'Passphrase_M7_18.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf'],
    scenario:
      'به‌جای رمزهای ضعیف و تکراری (مثل 123456 یا نام و سال تولد)، یک راهنمای کاربردی ساخت Passphrase طولانی، یکتا و به‌یادماندنی بنویسید.',
    instructions: [
      'هرگز رمز عبور واقعی خود را ننویسید! تنها ۲ مثال ساختگی آموزشی از Passphrase قوی (۱۴+ کاراکتر، ترکیب ۴ واژه تصادفی + نماد) ارائه دهید.',
      '۴ خطای مرگبار در مدیریت گذرواژه‌ها (تکرار رمز در چند سایت، استفاده از نام شخصی، یادداشت روی کاغذ کنار مانیتور، ارسال رمز در چت/ایمیل) را توضیح دهید.',
      'فایل Passphrase_M7_18.txt را ذخیره و بارگذاری نمایید.',
    ],
    sampleFile: {
      fileName: 'Passphrase_M7_18.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'راهنمای ساخت Passphrase امن (بدون رمز واقعی!)',
      content: 'آزمون عملی ۱۸ - ساخت Passphrase قوی\n====================================\n۲ مثال آموزشی فرضی (هرگز رمز واقعی خود را ننویسید):\n۱.\n۲.\n\nچهار خطای رایج رمز عبور و راه‌حل آن:\n۱.\n۲.\n۳.\n۴.\n',
    },
    expectedOutcomeDescription:
      'درک برتری طول و یکتایی (Passphrase) بر پیچیدگی کوتاه و پرهیز از تکرار رمز.',
    stepByStepProcedure: [
      'تأکید بر حداقل طول ۱۴ کاراکتر و یکتا بودن هر حساب.',
      'معرفی Password Manager به‌عنوان راهکار نگهداری.',
      'تکمیل فایل الگو و ارسال.',
    ],
    rubric: [
      { id: 'c1', label: 'ارائه ۲ مثال ساختگی استاندارد Passphrase طولانی', maxPoints: 40, guidance: 'حداقل ۱۴ کاراکتر و غیرقابل حدس.' },
      { id: 'c2', label: 'تشریح ۴ خطای رایج رمز عبور', maxPoints: 40, guidance: 'تکرار، اطلاعات شخصی، چت، یادداشت باز.' },
      { id: 'c3', label: 'عدم درج هیچ رمز واقعی و ساختار منظم', maxPoints: 20, guidance: 'ایمن.' },
    ],
  },
  {
    id: 'prac-m7-19',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۱۹: مدیریت ویرایش هم‌زمان (Real-Time Co-Editing) و حل تعارض',
    level: 'intermediate',
    durationMinutes: 20,
    targetSoftware: 'Google Docs / Word Online / متن',
    expectedFileName: 'CoEditing_M7_19.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf'],
    scenario:
      '۳ همکار به‌طور هم‌زمان روی یک پروپوزال مشترک در ابر کار می‌کنند و هرکدام قسمتی از متن را تغییر می‌دهند. آیین‌نامه همکاری بدون تداخل (Conflict) بنویسید.',
    instructions: [
      'تفاوت حالت‌های Editing، Suggesting (Track Changes) و Viewing را برای تیم ۳ نفره شرح دهید.',
      'چهار قانون کاری برای جلوگیری از پاک کردن تصادفی متن یکدیگر (تقسیم بخش‌ها، کار در حالت Suggesting هنگام بازبینی، بررسی رنگ مکان‌نما، هماهنگی قبل از حذف بخش بزرگ) تعیین نمایید.',
      'فایل CoEditing_M7_19.txt را بارگذاری کنید.',
    ],
    sampleFile: {
      fileName: 'CoEditing_M7_19.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'قواعد ویرایش هم‌زمان بدون تعارض',
      content: 'آزمون عملی ۱۹ - ویرایش هم‌زمان اسناد\n=====================================\n- کاربرد حالت Editing:\n- کاربرد حالت Suggesting:\n- کاربرد حالت Viewing:\n\nچهار قانون تیمی برای جلوگیری از تداخل ویرایش‌ها:\n۱.\n۲.\n۳.\n۴.\n',
    },
    expectedOutcomeDescription:
      'پروتکل روان و عملی برای همکاری هم‌زمان چند نویسنده روی یک سند زنده.',
    stepByStepProcedure: [
      'مقایسه ویرایش مستقیم با پیشنهاد تغییر (Suggesting).',
      'اختصاص بخش مشخص به هر عضو تیم.',
      'ذخیره فایل الگو و ارسال.',
    ],
    rubric: [
      { id: 'c1', label: 'تفکیک دقیق سه حالت Editing / Suggesting / Viewing', maxPoints: 45, guidance: 'مثال کاربردی.' },
      { id: 'c2', label: '۴ قانون عملی جلوگیری از تعارض ویرایش', maxPoints: 40, guidance: 'قابل اجرا در تیم.' },
      { id: 'c3', label: 'وضوح نگارش و ساختار', maxPoints: 15, guidance: 'خوانا.' },
    ],
  },
  {
    id: 'prac-m7-20',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۲۰: مدیریت تاریخچه نسخه‌ها (Version History) و بازگردانی سالم',
    level: 'intermediate',
    durationMinutes: 20,
    targetSoftware: 'Google Docs/Sheets / OneDrive',
    expectedFileName: 'Version_History_M7_20.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf'],
    scenario:
      'دو روز پیش فرمول‌های یک جدول بودجه مشترک توسط یکی از اعضا خراب شده، اما پس از آن داده‌های جدید دیگری هم وارد شده است. چگونه بدون از دست دادن داده‌های جدید مشکل را حل می‌کنید؟',
    instructions: [
      'مراحل باز کردن Version History (Ctrl+Alt+Shift+H در Google Docs/Sheets یا File > Info > Version History در Office) را بنویسید.',
      'توضیح دهید چرا به‌جای Restore مستقیم، ابتدا «Make a copy» از نسخه سالم یا مقایسه آن هوشمندانه‌تر است.',
      'اهمیت نام‌گذاری نقاط عطف (Name this version) قبل از تغییرات بزرگ را شرح داده و فایل Version_History_M7_20.txt را بارگذاری کنید.',
    ],
    sampleFile: {
      fileName: 'Version_History_M7_20.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'پروتکل استفاده امن از Version History',
      content: 'آزمون عملی ۲۰ - تاریخچه نسخه‌ها (Version History)\n===============================================\n- مسیر/میانبر مشاهده Version History:\n- مقایسه Restore مستقیم با Make a copy از نسخه قبلی:\n- مزایای نام‌گذاری نسخه‌های مهم (Name this version):\n',
    },
    expectedOutcomeDescription:
      'حل هوشمندانه خرابی اسناد مشترک بدون از دست رفتن اطلاعات تازه ثبت‌شده.',
    stepByStepProcedure: [
      'بازبینی تاریخچه نسخه‌ها و تشخیص دقیق فرد/زمان تغییر.',
      'تهیه کپی از نسخه سالم پیش از بازگردانی یا کپی فقط فرمول خراب‌شده.',
      'تکمیل فایل الگو و ارسال.',
    ],
    rubric: [
      { id: 'c1', label: 'ثبت دقیق مسیر یا میانبر Version History', maxPoints: 30, guidance: 'Google / OneDrive.' },
      { id: 'c2', label: 'راهکار هوشمندانه جلوگیری از از دست رفتن داده‌های جدید', maxPoints: 45, guidance: 'Make a copy و مقایسه.' },
      { id: 'c3', label: 'توضیح ارزش Name this version', maxPoints: 25, guidance: 'نقاط عطف (Milestones).' },
    ],
  },
  {
    id: 'prac-m7-21',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۲۱: مدیریت نظرات (@mention)، ارجاع وظیفه و بستن Threadها',
    level: 'intermediate',
    durationMinutes: 15,
    targetSoftware: 'Google Workspace / Microsoft 365',
    expectedFileName: 'Comments_Mention_M7_21.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf'],
    scenario:
      'یک سند گزارش دارای ۱۵ نظر باز است و هیچ‌کس نمی‌داند کدام کار تمام شده و کدام یک بر عهده چه کسی است. فرایند منظم Commenting را مستند کنید.',
    instructions: [
      'نحوه استفاده از @email یا @name برای ارسال اعلان فوری و Assign کردن وظیفه به همکار مشخص را بنویسید.',
      'چک‌لیست نوشتن یک نظر سازنده و کوتاه (اشاره به مسئله + پیشنهاد اصلاح + مهلت) را با ۲ مثال نشان دهید.',
      'توضیح دهید چه زمانی باید دکمه Resolve زده شود و فایل Comments_Mention_M7_21.txt را بارگذاری کنید.',
    ],
    sampleFile: {
      fileName: 'Comments_Mention_M7_21.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'قواعد حرفه‌ای ثبت نظر و @mention در اسناد',
      content: 'آزمون عملی ۲۱ - مدیریت Comments و @mention\n==========================================\n- کاربرد @mention و Assign to:\n- ۲ مثال از کامنت حرفه‌ای و دقیق:\n  ۱.\n  ۲.\n- چه کسی و چه زمانی باید Thread را Resolve کند؟\n',
    },
    expectedOutcomeDescription:
      'فرایند شفاف پیگیری نظرات بدون گم شدن هیچ اصلاح مهمی در حاشیه اسناد.',
    stepByStepProcedure: [
      'تخصیص هر نظر با @mention و تیک Assign.',
      'نوشتن پیشنهاد دقیق به‌جای «اینجا بده».',
      'توضیح بستن نظر فقط پس از اعمال اصلاح و ارسال فایل.',
    ],
    rubric: [
      { id: 'c1', label: 'درک کامل @mention و Assign کردن تسک', maxPoints: 35, guidance: 'مسئولیت روشن.' },
      { id: 'c2', label: 'کیفیت ۲ مثال کامنت حرفه‌ای و سازنده', maxPoints: 40, guidance: 'دقیق و محترمانه.' },
      { id: 'c3', label: 'قانون صحیح Resolve کردن نظرات', maxPoints: 25, guidance: 'پس از بررسی نهایی.' },
    ],
  },
  {
    id: 'prac-m7-22',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۲۲: تنظیمات امنیتی پیشرفته لینک اشتراک‌گذاری (انقضا و منع دانلود)',
    level: 'intermediate',
    durationMinutes: 20,
    targetSoftware: 'فضای ابری / ویرایشگر متن',
    expectedFileName: 'Link_Security_M7_22.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf'],
    scenario:
      'یک جزوه آموزشی اختصاصی را باید برای ۱۰ روز فقط برای مشاهده (بدون امکان دانلود/چاپ/کپی آسان) در اختیار متقاضیان قرار دهید.',
    instructions: [
      'تنظیمات امنیتی مورد نیاز لینک (Restricted به ایمیل‌های مشخص، Expiration Date 10 روزه، Disable options to download/print/copy) را دقیق مستند کنید.',
      'توضیح دهید چرا با وجود غیرفعال کردن دکمه Download، باز هم کاربر ممکن است اسکرین‌شات بگیرد و راهکار مکمل آن (واترمارک و قرارداد محرمانگی) چیست.',
      'فایل Link_Security_M7_22.txt را ذخیره و بارگذاری کنید.',
    ],
    sampleFile: {
      fileName: 'Link_Security_M7_22.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'پیکربندی ایمن لینک فایل‌های حساس ابری',
      content: 'آزمون عملی ۲۲ - امنیت پیشرفته لینک‌های ابری\n===========================================\n- تنظیمات دقیق دسترسی:\n- تاریخ انقضا (Expiration Date):\n- وضعیت Download/Print/Copy:\n- محدودیت واقعی این تنظیمات در برابر اسکرین‌شات و راهکار مکمل:\n',
    },
    expectedOutcomeDescription:
      'طرح دقیق و واقع‌بینانه برای توزیع محدود و زمان‌دار محتوای اختصاصی در فضای ابری.',
    stepByStepProcedure: [
      'بررسی چرخ‌دنده تنظیمات درون پنجره Share فضای ابری.',
      'ثبت محدودیت فنی اسکرین‌شات و اهمیت واترمارک.',
      'ذخیره و ارسال فایل.',
    ],
    rubric: [
      { id: 'c1', label: 'تنظیم دقیق Restricted، Expiration و Disable Download', maxPoints: 50, guidance: 'هر ۳ کنترل.' },
      { id: 'c2', label: 'درک واقع‌بینانه محدودیت در برابر اسکرین‌شات', maxPoints: 35, guidance: 'ارائه راهکار مکمل.' },
      { id: 'c3', label: 'نظم و خوانایی گزارش', maxPoints: 15, guidance: 'تمیز.' },
    ],
  },
  {
    id: 'prac-m7-23',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۲۳: اشتراک‌گذاری ایمن پوشه پروژه با پیمانکار بیرونی',
    level: 'intermediate',
    durationMinutes: 20,
    targetSoftware: 'فضای ابری / ویرایشگر متن',
    expectedFileName: 'External_Share_M7_23.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf'],
    scenario:
      'یک طراح گرافیک خارج از سازمان باید به مدت ۳ هفته روی پوشه تبلیغات کار کند، اما به هیچ عنوان نباید پوشه‌های مالی و قراردادهای داخلی را ببیند.',
    instructions: [
      'معماری جداسازی پوشه بیرونی (Shared_External) از پوشه‌های داخلی شرکت را طراحی کنید.',
      'مراحل دقیق اعطای دسترسی در شروع همکاری و مراحل لغو فوری دسترسی (Revoke Access) در روز پایان قرارداد را بنویسید.',
      'فایل External_Share_M7_23.txt را ذخیره و بارگذاری نمایید.',
    ],
    sampleFile: {
      fileName: 'External_Share_M7_23.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'پروتکل همکاری امن با پیمانکار بیرونی',
      content: 'آزمون عملی ۲۳ - اشتراک‌گذاری با افراد خارج سازمان\n===============================================\n- ساختار پوشه مجزا برای پیمانکار:\n- چک‌لیست شروع همکاری (روز اول):\n- چک‌لیست پایان همکاری و لغو دسترسی (روز آخر):\n',
    },
    expectedOutcomeDescription:
      'جلوگیری کامل از نشت اطلاعات داخلی هنگام همکاری کوتاه‌مدت با افراد بیرون تیم.',
    stepByStepProcedure: [
      'عدم اشتراک‌گذاری پوشه ریشه (Root) هرگز!',
      'ساخت یک پوشه اختصاصی فقط برای فایل‌های تحویلی پیمانکار.',
      'تنظیم یادآور در تقویم برای Revoke Access پس از ۳ هفته.',
    ],
    rubric: [
      { id: 'c1', label: 'جداسازی دقیق پوشه خارجی از اسناد داخلی', maxPoints: 40, guidance: 'اصل عدم اشتراک ریشه.' },
      { id: 'c2', label: 'چک‌لیست شروع و یادآور پایان (Revoke Access)', maxPoints: 45, guidance: 'جلوگیری از دسترسی ماندگار.' },
      { id: 'c3', label: 'وضوح نگارش و ساختار', maxPoints: 15, guidance: 'تمیز.' },
    ],
  },
  {
    id: 'prac-m7-24',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۲۴: تنظیمات حریم خصوصی تقویم مشترک (Free/Busy vs Details)',
    level: 'intermediate',
    durationMinutes: 15,
    targetSoftware: 'تقویم آنلاین',
    expectedFileName: 'Calendar_Privacy_M7_24.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf'],
    scenario:
      'می‌خواهید همکارانتان بتوانند برای هماهنگی جلسات ببینند چه ساعاتی «آزاد» یا «مشغول» هستید، اما عنوان جلسات پزشکی یا خصوصی شما را نبینند.',
    instructions: [
      'تفاوت سطوح اشتراک‌گذاری تقویم (See only free/busy، See all event details، Make changes to events) را مقایسه نمایید.',
      'روش علامت‌گذاری یک رویداد خاص به‌عنوان Private را توضیح دهید.',
      'سیاست پیشنهادی برای مدیر، همکاران و دستیار اجرایی ثبت کرده و فایل Calendar_Privacy_M7_24.txt را بارگذاری کنید.',
    ],
    sampleFile: {
      fileName: 'Calendar_Privacy_M7_24.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'ماتریس حریم خصوصی تقویم مشترک',
      content: 'آزمون عملی ۲۴ - حریم خصوصی تقویم مشترک\n=======================================\n- تفاوت Free/Busy با All event details:\n- کاربرد گزینه Visibility: Private روی یک رویداد:\n- سطح دسترسی مناسب برای:\n  * همکاران عمومی:\n  * دستیار اجرایی / هماهنگ‌کننده:\n  * مدیر مستقیم:\n',
    },
    expectedOutcomeDescription:
      'تعادل حرفه‌ای میان شفافیت زمان‌بندی تیمی و حفظ کامل حریم خصوصی.',
    stepByStepProcedure: [
      'بررسی Settings > Share with specific people در تقویم آنلاین.',
      'انتخاب See only free/busy برای کل سازمان.',
      'تکمیل فایل الگو و ارسال.',
    ],
    rubric: [
      { id: 'c1', label: 'تفکیک درست ۳ سطح دسترسی تقویم', maxPoints: 45, guidance: 'دقیق.' },
      { id: 'c2', label: 'تخصیص منطقی به هر ۳ نقش سازمانی', maxPoints: 35, guidance: 'رعایت حریم خصوصی.' },
      { id: 'c3', label: 'کاربرد رویداد Private', maxPoints: 20, guidance: 'عملی.' },
    ],
  },
  {
    id: 'prac-m7-25',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۲۵: ایمن‌سازی جلسه آنلاین در برابر مزاحمان (Waiting Room و Host Controls)',
    level: 'intermediate',
    durationMinutes: 20,
    targetSoftware: 'Zoom / Google Meet / Teams',
    expectedFileName: 'Meeting_Security_M7_25.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf'],
    scenario:
      'در یک وبینار عمومی لینک جلسه ناخواسته در شبکه‌های اجتماعی پخش شده است. تنظیمات امنیتی جلوگیری از ورود مزاحمان (Zoombombing) را مستند کنید.',
    instructions: [
      '۵ کنترل کلیدی میزبان (Waiting Room/Lobby، Passcode، محدود کردن Screen Share فقط به میزبان، Lock Meeting پس از شروع، Remove/Report کاربر مزاحم) را شرح دهید.',
      'دلیل استفاده از لینک یک‌بارمصرف/جدید برای هر جلسه مهم به‌جای Personal Meeting ID ثابت را بنویسید.',
      'فایل Meeting_Security_M7_25.txt را ذخیره و بارگذاری کنید.',
    ],
    sampleFile: {
      fileName: 'Meeting_Security_M7_25.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'تنظیمات امنیتی میزبان جلسات آنلاین',
      content: 'آزمون عملی ۲۵ - ایمن‌سازی جلسات آنلاین\n======================================\nپنج کنترل امنیتی کلیدی میزبان:\n۱.\n۲.\n۳.\n۴.\n۵.\n\nچرا نباید برای وبینار عمومی از Personal Meeting ID ثابت استفاده کرد؟\n',
    },
    expectedOutcomeDescription:
      'پروتکل جامع برگزاری وبینار ایمن با کنترل کامل میزبان بر ورود و محتوا.',
    stepByStepProcedure: [
      'فعال‌سازی Waiting Room و محدود کردن Screen Sharing به Host Only.',
      'بررسی دکمه Security حین جلسه برای Lock Meeting.',
      'تکمیل فایل الگو و ارسال.',
    ],
    rubric: [
      { id: 'c1', label: 'توضیح دقیق هر ۵ کنترل امنیتی میزبان', maxPoints: 60, guidance: 'Lobby، Passcode، Host-only share، Lock، Remove.' },
      { id: 'c2', label: 'تحلیل خطر لینک ثابت Personal Meeting ID', maxPoints: 25, guidance: 'ورود ناخواسته در جلسات بعدی.' },
      { id: 'c3', label: 'نظم و وضوح نگارش', maxPoints: 15, guidance: 'تمیز.' },
    ],
  },
  {
    id: 'prac-m7-26',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۲۶: پروتکل ایمن اشتراک‌گذاری صفحه (Window در برابر Entire Screen)',
    level: 'intermediate',
    durationMinutes: 15,
    targetSoftware: 'ابزارهای جلسه آنلاین',
    expectedFileName: 'ScreenShare_Privacy_M7_26.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf'],
    scenario:
      'یکی از کارکنان هنگام اشتراک‌گذاری کل دسکتاپ در جلسه با مشتری، ناخواسته پیام چت شخصی و ایمیل‌های محرمانه خود را به همه نمایش داده است!',
    instructions: [
      'تفاوت Share Entire Screen، Share Window و Share Browser Tab را از نظر حریم خصوصی و کاربرد در جدول مقایسه نمایید.',
      'چک‌لیست ۴ مرحله‌ای پیش از زدن دکمه Share Screen (خاموش کردن اعلان‌ها / Do Not Disturb، بستن تب‌های شخصی، استفاده از پروفایل کاری، انتخاب Window به‌جای Screen) را بنویسید.',
      'فایل ScreenShare_Privacy_M7_26.txt را بارگذاری کنید.',
    ],
    sampleFile: {
      fileName: 'ScreenShare_Privacy_M7_26.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'پروتکل حریم خصوصی هنگام اشتراک صفحه',
      content: 'آزمون عملی ۲۶ - ایمنی اشتراک‌گذاری صفحه\n========================================\nمقایسه:\n- Entire Screen:\n- Specific Window:\n- Browser Tab:\n\nچک‌لیست ۴ مرحله‌ای پیش از Share:\n۱.\n۲.\n۳.\n۴.\n',
    },
    expectedOutcomeDescription:
      'جلوگیری قطعی از افشای سهوی اعلان‌ها، رمزها و مکاتبات در جلسات آنلاین.',
    stepByStepProcedure: [
      'اولویت‌دهی به Share Tab برای ویدیو و Share Window برای پاورپوینت/اکسل.',
      'فعال‌سازی Focus Assist / Do Not Disturb در ویندوز.',
      'تکمیل فایل الگو و ارسال.',
    ],
    rubric: [
      { id: 'c1', label: 'مقایسه دقیق ۳ حالت اشتراک صفحه', maxPoints: 45, guidance: 'سطح ریسک و کاربرد.' },
      { id: 'c2', label: 'چک‌لیست ۴ مرحله‌ای پیشگیرانه عملی', maxPoints: 40, guidance: 'DND، تب‌های شخصی، پروفایل کاری.' },
      { id: 'c3', label: 'ساختار تمیز و خوانا', maxPoints: 15, guidance: 'دقیق.' },
    ],
  },
  {
    id: 'prac-m7-27',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۲۷: طراحی تابلوی مدیریت پروژه Kanban (To Do / Doing / Done)',
    level: 'intermediate',
    durationMinutes: 20,
    targetSoftware: 'Trello / Planner / ویرایشگر متن',
    expectedFileName: 'Kanban_Board_M7_27.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf'],
    scenario:
      'یک پروژه تولید محتوای آموزشی شامل ۱۰ کار مختلف را در قالب یک تابلوی Kanban چهارستونه سازمان‌دهی کنید تا پیشرفت کار برای همه شفاف باشد.',
    instructions: [
      'چهار ستون اصلی (Backlog/صف، To Do/برای انجام، In Progress/در حال انجام، Done/تکمیل‌شده) تعریف نمایید.',
      '۱۰ کارت واقعی پروژه را در این ۴ ستون توزیع کرده و برای هر کارت برچسب دسته (Label)، مسئول و تاریخ تحویل بگذارید.',
      'قانون سقف کار در جریان (WIP Limit، مثلاً حداکثر ۳ کار هم‌زمان در In Progress) را توضیح داده و فایل Kanban_Board_M7_27.txt را بارگذاری کنید.',
    ],
    sampleFile: {
      fileName: 'Kanban_Board_M7_27.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'الگوی تابلوی Kanban چهارستونه',
      content: 'آزمون عملی ۲۷ - تابلوی مدیریت پروژه Kanban\n===========================================\n[Backlog]\n\n[To Do]\n\n[In Progress] (WIP Limit: 3)\n\n[Done]\n\nچرا محدود کردن تعداد کارهای هم‌زمان (WIP Limit) سرعت تیم را بالا می‌برد؟\n',
    },
    expectedOutcomeDescription:
      'تابلوی شفاف و استاندارد برای کنترل جریان کار تیمی بدون گلوگاه.',
    stepByStepProcedure: [
      'تعریف ۴ مرحله جریان کار و توزیع ۱۰ کارت.',
      'رعایت سقف WIP Limit برای جلوگیری از چندوظیفگی مخرب.',
      'تکمیل فایل الگو و ارسال.',
    ],
    rubric: [
      { id: 'c1', label: 'توزیع منطقی ۱۰ کارت با مسئول/تاریخ در ۴ ستون', maxPoints: 50, guidance: 'رئالیستی و دقیق.' },
      { id: 'c2', label: 'درک کاربرد واقعی WIP Limit', maxPoints: 30, guidance: 'تمرکز و اتمام به‌موقع.' },
      { id: 'c3', label: 'وضوح چیدمان متنی', maxPoints: 20, guidance: 'خوانا.' },
    ],
  },
  {
    id: 'prac-m7-28',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۲۸: سازمان‌دهی کانال‌های چت کاری و استفاده از Threads',
    level: 'intermediate',
    durationMinutes: 15,
    targetSoftware: 'Teams / Slack / پیام‌رسان کاری',
    expectedFileName: 'Team_Chat_M7_28.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf'],
    scenario:
      'در یک گروه چت واحد، پیام‌های مالی، پشتیبانی، شوخی و اطلاعیه‌های مهم قاطی شده و مطالب مهم گم می‌شوند. ساختار کانال‌ها و آداب Threads را طراحی کنید.',
    instructions: [
      '۵ کانال موضوعی استاندارد (مانند #اطلاعیه‌ها، #پروژه-اصلی، #فنی، #مالی، #گفت‌وگوی-آزاد) با هدف هر کانال تعریف کنید.',
      'تفاوت ارسال پیام اصلی جدید با پاسخ در Thread (رشته پیام) را توضیح دهید.',
      'قانون «تبدیل پیام مهم به وظیفه/ایمیل» برای جلوگیری از گم شدن تصمیمات در چت را بنویسید و فایل Team_Chat_M7_28.txt را بارگذاری کنید.',
    ],
    sampleFile: {
      fileName: 'Team_Chat_M7_28.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'معماری کانال‌های ارتباطی تیم',
      content: 'آزمون عملی ۲۸ - سازمان‌دهی چت کاری\n===================================\nپنج کانال پیشنهادی و کاربرد هرکدام:\n۱.\n۲.\n۳.\n۴.\n۵.\n\nمزیت استفاده از Thread در برابر ارسال پیام پراکنده:\nچرا تصمیمات مهم نباید فقط داخل چت بمانند؟\n',
    },
    expectedOutcomeDescription:
      'محیط گفت‌وگوی تیمی آرام، قابل جستجو و بدون ازدحام اطلاعاتی.',
    stepByStepProcedure: [
      'جداسازی اطلاع‌رسانی یک‌طرفه (#اطلاعیه‌ها) از بحث‌های روزمره.',
      'استفاده از Thread برای پیگیری یک موضوع واحد.',
      'مستندسازی تصمیمات نهایی در سند مرکزی.',
    ],
    rubric: [
      { id: 'c1', label: 'طراحی منطقی ۵ کانال تخصصی', maxPoints: 40, guidance: 'بدون تداخل موضوع.' },
      { id: 'c2', label: 'درک دقیق مزایای Threads', maxPoints: 30, guidance: 'نظم و کاهش شلوغی.' },
      { id: 'c3', label: 'ثبت تصمیمات در مرجع ماندگار خارج از چت', maxPoints: 30, guidance: 'جستجوپذیری.' },
    ],
  },
  {
    id: 'prac-m7-29',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۲۹: برنامه سلامت دیجیتال (Digital Wellbeing) و مدیریت اعلان‌ها',
    level: 'intermediate',
    durationMinutes: 15,
    targetSoftware: 'تنظیمات ویندوز / موبایل',
    expectedFileName: 'Digital_Wellbeing_M7_29.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf'],
    scenario:
      'بمباران اعلان‌های شبکه‌های اجتماعی و پیام‌رسان‌ها تمرکز کاری و کیفیت خواب شما را کاهش داده است. یک برنامه عملی تنظیم اعلان‌ها طراحی کنید.',
    instructions: [
      'اعلان اپلیکیشن‌ها را در ۳ دسته «فوری (تلفن/بانک/تقویم)»، «بازه زمانی مشخص (ایمیل/چت کاری)» و «خاموش (شبکه‌های اجتماعی/بازی)» تقسیم نمایید.',
      'تنظیمات عملی Focus Mode / Do Not Disturb در ساعت کاری و شب (مثلاً ۲۲:۳۰ تا ۰۷:۰۰) را ثبت کنید.',
      'فایل Digital_Wellbeing_M7_29.txt را ذخیره و بارگذاری نمایید.',
    ],
    sampleFile: {
      fileName: 'Digital_Wellbeing_M7_29.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'برنامه مدیریت اعلان‌ها و سلامت دیجیتال',
      content: 'آزمون عملی ۲۹ - سلامت دیجیتال و تمرکز\n=====================================\nدسته ۱ (اعلان فعال فوری):\nدسته ۲ (بررسی دسته‌ای روزانه):\nدسته ۳ (اعلان کاملاً خاموش):\n\nزمان‌بندی Do Not Disturb / Focus:\n۲ نکته ارگونومی و استراحت چشم (قانون ۲۰-۲۰-۲۰):\n',
    },
    expectedOutcomeDescription:
      'طرح متوازن برای افزایش تمرکز عمیق و محافظت از سلامت جسم و چشم.',
    stepByStepProcedure: [
      'بررسی Screen Time / Digital Wellbeing روی موبایل.',
      'زمان‌بندی DND و رعایت قانون ۲۰-۲۰-۲۰ چشم.',
      'تکمیل فایل الگو و ارسال.',
    ],
    rubric: [
      { id: 'c1', label: 'دسته‌بندی هوشمندانه ۳ سطح اعلان‌ها', maxPoints: 45, guidance: 'حذف اعلان‌های مزاحم.' },
      { id: 'c2', label: 'برنامه Focus / DND واقعی', maxPoints: 30, guidance: 'ساعت کاری و خواب.' },
      { id: 'c3', label: 'رعایت اصول ارگونومی و قانون ۲۰-۲۰-۲۰', maxPoints: 25, guidance: 'عملی.' },
    ],
  },
  {
    id: 'prac-m7-30',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۳۰: ممیزی دسترسی اپلیکیشن‌های موبایل (Permissions Audit)',
    level: 'intermediate',
    durationMinutes: 15,
    targetSoftware: 'Android / iOS Settings',
    expectedFileName: 'Mobile_Permissions_M7_30.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf'],
    scenario:
      'یک اپلیکیشن چراغ‌قوه یا ویرایشگر عکس ساده درخواست دسترسی دائمی به «موقعیت مکانی»، «مخاطبین» و «میکروفون» دارد! این ریسک را تحلیل و ممیزی کنید.',
    instructions: [
      '۵ دسترسی حساس موبایل (Camera، Microphone، Location، Contacts، Storage/Photos) را فهرست کرده و برای هرکدام نمونه اپلیکیشن مجاز و غیرمجاز بنویسید.',
      'تفاوت گزینه Allow all the time با Only while using the app در Location و نقش Auto-revoke permissions در حذف دسترسی برنامه‌های بلااستفاده را شرح دهید.',
      'فایل Mobile_Permissions_M7_30.txt را بارگذاری کنید.',
    ],
    sampleFile: {
      fileName: 'Mobile_Permissions_M7_30.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'برگه ممیزی مجوزهای حریم خصوصی موبایل',
      content: 'آزمون عملی ۳۰ - ممیزی مجوزهای موبایل\n====================================\n- Camera (مجاز / مشکوک):\n- Microphone (مجاز / مشکوک):\n- Location (مجاز / مشکوک):\n- Contacts (مجاز / مشکوک):\n- Photos/Files (مجاز / مشکوک):\n\nتفاوت «Only while using» با «All the time»:\n',
    },
    expectedOutcomeDescription:
      'شناسایی دقیق مجوزهای غیرضروری و محدودسازی آگاهانه حریم خصوصی موبایل.',
    stepByStepProcedure: [
      'مراجعه به Settings > Privacy / Permission manager در گوشی.',
      'لغو دسترسی‌های نامرتبط با کارکرد اصلی هر برنامه.',
      'تکمیل فایل الگو و ارسال.',
    ],
    rubric: [
      { id: 'c1', label: 'تحلیل درست هر ۵ مجوز حساس با مثال', maxPoints: 55, guidance: 'تشخیص دسترسی مشکوک.' },
      { id: 'c2', label: 'درک دقیق Only while using و Auto-revoke', maxPoints: 30, guidance: 'دقیق.' },
      { id: 'c3', label: 'نظم گزارش', maxPoints: 15, guidance: 'خوانا.' },
    ],
  },
  {
    id: 'prac-m7-31',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۳۱: رمزنگاری سرتاسری (E2EE) و امنیت پیام‌رسان‌ها',
    level: 'intermediate',
    durationMinutes: 15,
    targetSoftware: 'پیام‌رسان‌ها / ویرایشگر متن',
    expectedFileName: 'E2EE_Messaging_M7_31.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf'],
    scenario:
      'همکاران قصد دارند اطلاعات حساس مالی را در یک گروه پیام‌رسان ارسال کنند. تفاوت رمزنگاری حین انتقال (TLS) با رمزنگاری سرتاسری (E2EE) را توضیح دهید.',
    instructions: [
      'تفاوت فنی TLS (در مسیر تا سرور) و E2EE (عدم امکان خواندن پیام حتی توسط خود شرکت ارائه‌دهنده سرور) را با زبانی ساده مقایسه کنید.',
      'نقش ویژگی‌هایی مثل Disappearing Messages و تایید کد امنیتی (Safety Number) و قفل برنامه با اثرانگشت را بنویسید.',
      'فایل E2EE_Messaging_M7_31.txt را ذخیره و بارگذاری نمایید.',
    ],
    sampleFile: {
      fileName: 'E2EE_Messaging_M7_31.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'مقایسه رمزنگاری پیام‌رسان‌ها',
      content: 'آزمون عملی ۳۱ - رمزنگاری سرتاسری (E2EE)\n=======================================\n- رمزنگاری حین انتقال (Server-side / TLS):\n- رمزنگاری سرتاسری (End-to-End Encryption):\n- نقش Safety Number و Disappearing Messages:\n- آیا حتی با E2EE ارسال رمز کارت بانکی در پیام‌رسان کار درستی است؟ (چرا):\n',
    },
    expectedOutcomeDescription:
      'درک صحیح سطح حفاظت E2EE و محدودیت‌های آن روی دستگاه مقصد.',
    stepByStepProcedure: [
      'بررسی قفل امنیتی گفت‌وگوها و گزینه Encryption.',
      'یادآوری اینکه اگر گوشی طرف مقابل هک یا بدون قفل باشد E2EE از آن محافظت نمی‌کند.',
      'تکمیل فایل الگو و ارسال.',
    ],
    rubric: [
      { id: 'c1', label: 'تفکیک دقیق TLS در برابر E2EE', maxPoints: 45, guidance: 'توانایی خواندن توسط سرور.' },
      { id: 'c2', label: 'معرفی صحیح Safety Number و پیام‌های زمان‌دار', maxPoints: 30, guidance: 'کاربردی.' },
      { id: 'c3', label: 'تحلیل ریسک دستگاه مقصد (Endpoint)', maxPoints: 25, guidance: 'واقع‌بینانه.' },
    ],
  },
  {
    id: 'prac-m7-32',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۳۲: برنامه پشتیبان‌گیری خودکار عکس‌ها و مخاطبین گوشی',
    level: 'intermediate',
    durationMinutes: 15,
    targetSoftware: 'موبایل / Google Photos / iCloud',
    expectedFileName: 'Phone_Backup_M7_32.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf'],
    scenario:
      'اگر همین امروز گوشی موبایل گم شود یا بسوزد، چطور مطمئن شویم تمام عکس‌های خانوادگی، مخاطبین و یادداشت‌ها ظرف چند دقیقه روی گوشی جدید برمی‌گردند؟',
    instructions: [
      'فرایند پشتیبان‌گیری خودکار عکس‌ها (فقط روی Wi-Fi)، مخاطبین (همگام‌سازی با حساب ایمیل)، پیام‌رسان‌ها و اسناد مهم گوشی را تنظیم و مستند کنید.',
      'روش پشتیبان‌گیری فصلی آفلاین (انتقال کپی به هارد اکسترنال خانگی) را نیز بیفزایید.',
      'فایل Phone_Backup_M7_32.txt را بارگذاری کنید.',
    ],
    sampleFile: {
      fileName: 'Phone_Backup_M7_32.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'برنامه پشتیبان‌گیری جامع گوشی هوشمند',
      content: 'آزمون عملی ۳۲ - پشتیبان‌گیری گوشی هوشمند\n=========================================\n- عکس‌ها و ویدیوها (روش + تنظیم Wi-Fi):\n- مخاطبین (Contacts Sync):\n- چت‌ها و اسناد مهم:\n- نسخه آفلاین فصلی (هارد اکسترنال):\n- تست بازیابی سالانه:\n',
    },
    expectedOutcomeDescription:
      'برنامه اجرایی مطمئن که در زمان سرقت یا خرابی گوشی از از بین رفتن خاطرات و داده‌ها جلوگیری می‌کند.',
    stepByStepProcedure: [
      'اطمینان از روشن بودن Back up on Wi-Fi only.',
      'تأیید ذخیره‌سازی مخاطبین در حساب ابری و نه فقط روی سیم‌کارت.',
      'تکمیل فایل الگو و ارسال.',
    ],
    rubric: [
      { id: 'c1', label: 'پوشش کامل عکس‌ها، مخاطبین و پیام‌ها', maxPoints: 50, guidance: 'تنظیم Wi-Fi only.' },
      { id: 'c2', label: 'اضافه کردن لایه آفلاین فصلی', maxPoints: 30, guidance: 'عدم اتکای ۱۰۰٪ به یک سرویس.' },
      { id: 'c3', label: 'توجه به تست بازیابی دوره‌ای', maxPoints: 20, guidance: 'مطمئن.' },
    ],
  },
  {
    id: 'prac-m7-33',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۳۳: پیاده‌سازی استراتژی پشتیبان‌گیری طلایی ۳-۲-۱',
    level: 'intermediate',
    durationMinutes: 20,
    targetSoftware: 'سامانه پشتیبان‌گیری / ویرایشگر متن',
    expectedFileName: 'Backup_321_M7_33.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf'],
    scenario:
      'برای یک استودیوی طراحی/حسابداری خانگی با ۲۰۰ گیگابایت پروژه حیاتی، یک برنامه واقعی دقیقاً منطبق بر قانون طلایی ۳-۲-۱ تدوین کنید.',
    instructions: [
      'توضیح دهید سه عدد ۳ (سه نسخه)، ۲ (دو رسانه متفاوت) و ۱ (یک نسخه خارج از محل/آفلاین) در طرح شما دقیقاً کجا ذخیره می‌شوند.',
      'دوره تکرار پشتیبان‌گیری (روزانه/هفتگی/ماهانه) و تفاوت Full Backup با Incremental Backup را بنویسید.',
      'فایل Backup_321_M7_33.txt را ذخیره و بارگذاری کنید.',
    ],
    sampleFile: {
      fileName: 'Backup_321_M7_33.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'معماری پشتیبان‌گیری طلایی ۳-۲-۱',
      content: 'آزمون عملی ۳۳ - قانون پشتیبان‌گیری ۳-۲-۱\n=========================================\n- نسخه ۱ (اصلی روی چه دستگاهی):\n- نسخه ۲ (رسانه دوم محلی):\n- نسخه ۳ (نسخه خارج از محل / ابری رمزنگاری‌شده):\n\nزمان‌بندی اجرا (Full vs Incremental):\nبرنامه تست بازیابی (Restore Drill):\n',
    },
    expectedOutcomeDescription:
      'طرح مقاوم در برابر خرابی هارد، سرقت، آتش‌سوزی و باج‌افزار.',
    stepByStepProcedure: [
      'تفکیک ۳ کپی از جمله ۱ نسخه جداشده از شبکه (Air-gapped) یا Offsite.',
      'تعیین دوره تست واقعی بازگردانی فایل‌ها.',
      'تکمیل فایل الگو و ارسال.',
    ],
    rubric: [
      { id: 'c1', label: 'تطابق دقیق طرح با هر ۳ عدد قانون ۳-۲-۱', maxPoints: 50, guidance: '۳ کپی، ۲ رسانه، ۱ Offsite.' },
      { id: 'c2', label: 'تفاوت Full و Incremental و زمان‌بندی', maxPoints: 30, guidance: 'دقیق.' },
      { id: 'c3', label: 'گنجاندن تست بازیابی واقعی', maxPoints: 20, guidance: 'بکاپ تست‌نشده بکاپ نیست!' },
    ],
  },
  {
    id: 'prac-m7-34',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۳۴: مدیریت دسترسی آفلاین اسناد ابری و حل تعارض همگام‌سازی',
    level: 'intermediate',
    durationMinutes: 15,
    targetSoftware: 'Google Drive / OneDrive',
    expectedFileName: 'Offline_Conflict_M7_34.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf'],
    scenario:
      'قرار است ۴ ساعت در پرواز بدون اینترنت روی یک فایل گزارش کار کنید. دو عضو دیگر هم ممکن است هم‌زمان در دفتر همان فایل را تغییر دهند.',
    instructions: [
      'مراحل آماده‌سازی فایل برای حالت Offline Access در Google Drive / OneDrive را بنویسید.',
      'توضیح دهید وقتی مجدداً به اینترنت وصل می‌شوید چرا ممکن است فایل Conflict Copy (نسخه تعارض) تولید شود و روش صحیح ادغام آن چیست.',
      'فایل Offline_Conflict_M7_34.txt را بارگذاری نمایید.',
    ],
    sampleFile: {
      fileName: 'Offline_Conflict_M7_34.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'مدیریت کار آفلاین و تعارض همگام‌سازی ابری',
      content: 'آزمون عملی ۳۴ - دسترسی آفلاین و Sync Conflict\n=============================================\n- مراحل فعال‌سازی Available offline:\n- علت ایجاد فایل Conflict Copy:\n- روش امن مقایسه و ادغام دو نسخه:\n',
    },
    expectedOutcomeDescription:
      'مدیریت بدون استرس کار در سفر بدون از دست رفتن هیچ تغییر تیمی.',
    stepByStepProcedure: [
      'روشن کردن Available offline پیش از قطع اینترنت.',
      'هماهنگی قبلی با تیم جهت جلوگیری از تغییر هم‌زمان بخش واحد.',
      'مقایسه نسخه‌ها پس از اتصال مجدد.',
    ],
    rubric: [
      { id: 'c1', label: 'مراحل صحیح فعال‌سازی Available Offline', maxPoints: 35, guidance: 'قبل از قطع اینترنت.' },
      { id: 'c2', label: 'تحلیل درست علت Sync Conflict', maxPoints: 35, guidance: 'تغییر هم‌زمان دو دستگاه.' },
      { id: 'c3', label: 'روش ایمن مقایسه و ادغام بدون بازنویسی', maxPoints: 30, guidance: 'دقیق.' },
    ],
  },
  {
    id: 'prac-m7-35',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۳۵: حفاظت از محدوده فرمول‌ها در صفحه‌گسترده مشترک ابری',
    level: 'intermediate',
    durationMinutes: 20,
    targetSoftware: 'Google Sheets / Excel Online',
    expectedFileName: 'Protected_Ranges_M7_35.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf'],
    scenario:
      'یک جدول بودجه مشترک در اختیار ۱۰ عضو است که باید فقط ستون «هزینه واقعی» خودشان را پر کنند، اما نباید فرمول‌های جمع کل یا ستون بودجه مصوب را خراب کنند.',
    instructions: [
      'مراحل قفل کردن محدوده فرمول‌ها با Data > Protect sheets and ranges در Google Sheets (یا Protect Sheet در Excel) را شرح دهید.',
      'تفکیک کنید در بخش Set permissions گزینه Show a warning چه فرقی با Restrict who can edit دارد.',
      'استراتژی تفکیک کاربرگ ورودی از کاربرگ گزارش نهایی را بنویسید و فایل Protected_Ranges_M7_35.txt را بارگذاری کنید.',
    ],
    sampleFile: {
      fileName: 'Protected_Ranges_M7_35.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'معماری حفاظت از فرمول در شیت مشترک',
      content: 'آزمون عملی ۳۵ - حفاظت از محدوده در شیت مشترک\n=============================================\n- مراحل Protect sheets and ranges:\n- تفاوت Warning با Restrict editing:\n- نقشه دسترسی کاربرگ‌ها (Input در برابر Dashboard):\n',
    },
    expectedOutcomeDescription:
      'معماری مطمئن همکاری گروهی روی جداول مالی بدون خطای تخریب فرمول‌ها.',
    stepByStepProcedure: [
      'قفل کردن کل کاربرگ به جز سلول‌های مجاز ورود داده (Except certain cells).',
      'تخصیص مجوز ویرایش محدوده‌های حساس فقط به مدیر مالی.',
      'تکمیل فایل الگو و ارسال.',
    ],
    rubric: [
      { id: 'c1', label: 'توضیح دقیق مراحل Protect sheets and ranges', maxPoints: 40, guidance: 'استثنا کردن سلول‌های ورودی.' },
      { id: 'c2', label: 'تفکیک درست Warning و Restrict editing', maxPoints: 30, guidance: 'دقیق.' },
      { id: 'c3', label: 'طراحی جداسازی ورودی از داشبورد نهایی', maxPoints: 30, guidance: 'حرفه‌ای.' },
    ],
  },
  {
    id: 'prac-m7-36',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۳۶: ممیزی فصلی دسترسی‌های ابری (Zero-Trust Access Review)',
    level: 'advanced',
    durationMinutes: 25,
    targetSoftware: 'فضای ابری / ویرایشگر متن',
    expectedFileName: 'Access_Audit_M7_36.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf'],
    scenario:
      'در یک شرکت ۱۲ نفره، طی دو سال گذشته کارمندان قدیمی، کارآموزان و ده‌ها لینک عمومی روی پوشه‌های حساس باقی مانده‌اند. گزارش ممیزی و اصلاح تدوین کنید.',
    instructions: [
      'فرایند ۴ مرحله‌ای کشف لینک‌های عمومی، شناسایی ایمیل‌های خارج از سازمان، حذف کاربران جداشده و تقلیل Editorهای اضافی را بنویسید.',
      'یک جدول نمونه ممیزی با ۵ فایل حساس (وضعیت فعلی ← خطر ← اقدام اصلاحی) طراحی نمایید.',
      'فایل Access_Audit_M7_36.txt را بارگذاری کنید.',
    ],
    sampleFile: {
      fileName: 'Access_Audit_M7_36.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'برگه ممیزی فصلی دسترسی‌های ابری',
      content: 'آزمون عملی ۳۶ - ممیزی دسترسی ابری (Zero-Trust)\n==============================================\nمراحل ۴ گانه ممیزی:\n۱.\n۲.\n۳.\n۴.\n\nجدول ۵ فایل نمونه (نام | دسترسی فعلی | ریسک | اقدام اصلاحی):\n۱.\n۲.\n۳.\n۴.\n۵.\n',
    },
    expectedOutcomeDescription:
      'گزارش ممیزی حرفه‌ای مطابق رویکرد Zero-Trust جهت بستن تمام درزهای اطلاعاتی.',
    stepByStepProcedure: [
      'جستجوی فایل‌های دارای وضعیت Anyone with the link.',
      'اولویت‌دهی به پوشه‌های حقوق، قرارداد و اطلاعات مشتریان.',
      'تکمیل فایل الگو و ارسال.',
    ],
    rubric: [
      { id: 'c1', label: 'فرایند کامل ۴ مرحله‌ای ممیزی', maxPoints: 40, guidance: 'فصلی و قابل تکرار.' },
      { id: 'c2', label: 'کیفیت جدول ۵ فایل حساس و اقدام اصلاحی', maxPoints: 45, guidance: 'واقع‌بینانه.' },
      { id: 'c3', label: 'اشاره به فرهنگ بازبینی دوره‌ای', maxPoints: 15, guidance: 'دقیق.' },
    ],
  },
  {
    id: 'prac-m7-37',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۳۷: سناریوی بازیابی از باج‌افزار (Ransomware) با نسخه پشتیبان آفلاین',
    level: 'advanced',
    durationMinutes: 25,
    targetSoftware: 'ویرایشگر متن',
    expectedFileName: 'Ransomware_Recovery_M7_37.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf'],
    scenario:
      'رایانه دفتر دچار باج‌افزار شده و تمام فایل‌ها به پسوند ناشناس رمزنگاری شده‌اند. خوشبختانه شما از قانون ۳-۲-۱ استفاده کرده‌اید؛ برنامه واکنش را بنویسید.',
    instructions: [
      '۶ اقدام فوری (قطع شبکه و اینترنت، خاموش کردن Sync ابری برای جلوگیری از آلودگی کپی‌های ابری، عدم پرداخت باج، حفظ شواهد و اطلاع به IT، پاک‌سازی کامل سیستم از منبع تمیز، بازیابی از بکاپ آفلاین/Version History) را اولویت‌بندی نمایید.',
      'توضیح دهید چرا یک هارد اکسترنال همیشه متصل به کامپیوتر در برابر باج‌افزار امن نیست.',
      'فایل Ransomware_Recovery_M7_37.txt را بارگذاری کنید.',
    ],
    sampleFile: {
      fileName: 'Ransomware_Recovery_M7_37.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'پلی‌بوک واکنش و بازیابی از باج‌افزار',
      content: 'آزمون عملی ۳۷ - بازیابی از باج‌افزار\n====================================\n۶ اقدام حیاتی به ترتیب اولویت:\n۱.\n۲.\n۳.\n۴.\n۵.\n۶.\n\nچرا بکاپ همیشه متصل (Always-plugged HDD) ممکن است رمزنگاری شود؟\n',
    },
    expectedOutcomeDescription:
      'پلی‌بوک دقیق، آرام و فنی برای توقف گسترش آلودگی و بازیابی سالم داده‌ها.',
    stepByStepProcedure: [
      'اولویت اول: ایزوله کردن فوری دستگاه آلوده از شبکه.',
      'جلوگیری از همگام‌سازی فایل‌های رمزنگاری‌شده با ابر.',
      'بازگردانی تنها روی سیستم‌عامل پاک و به‌روزشده.',
    ],
    rubric: [
      { id: 'c1', label: 'ترتیب صحیح هر ۶ اقدام واکنش و بازیابی', maxPoints: 60, guidance: 'قطع شبکه و توقف Sync در ابتدا.' },
      { id: 'c2', label: 'تحلیل خطر هارد همیشه متصل', maxPoints: 25, guidance: 'اهمیت Air-gap.' },
      { id: 'c3', label: 'عدم پرداخت باج و گزارش فنی', maxPoints: 15, guidance: 'استاندارد امنیت.' },
    ],
  },
  {
    id: 'prac-m7-38',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۳۸: معماری مدیریت رمز عبور (Password Manager) و کدهای بازیابی',
    level: 'advanced',
    durationMinutes: 20,
    targetSoftware: 'Bitwarden / Keepass / ویرایشگر متن',
    expectedFileName: 'Password_Vault_M7_38.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf'],
    scenario:
      'برای مدیریت ۶۰ حساب آنلاین کاری و شخصی، یک طرح استاندارد استفاده از Password Manager (مثل Bitwarden یا KeePass آفلاین) همراه با کدهای بازیابی بنویسید.',
    instructions: [
      'مزایای یک Master Password قوی در برابر به خاطر سپردن ۶۰ رمز ضعیف را شرح دهید.',
      'نقش Emergency Recovery Codes (کدهای یک‌بارمصرف بازیابی 2FA) و محل امن نگهداری آفلاین آن‌ها را مشخص نمایید.',
      'فرایند Export رمزنگاری‌شده از Vault هر ۶ ماه یک بار را در فایل Password_Vault_M7_38.txt مستند و بارگذاری کنید.',
    ],
    sampleFile: {
      fileName: 'Password_Vault_M7_38.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'معماری امن استفاده از Password Manager',
      content: 'آزمون عملی ۳۸ - مدیریت حرفه‌ای رمز عبور\n========================================\n- انتخاب ابزار (Cloud Encrypted یا Offline KeePass) و دلیل:\n- استراتژی نگهداری Master Password:\n- نگهداری امن Recovery Codes:\n- برنامه پشتیبان‌گیری رمزنگاری‌شده از Vault:\n',
    },
    expectedOutcomeDescription:
      'طرح قابل اتکای مدیریت گذرواژه‌ها با حفاظت کامل در برابر قفل شدن حساب (Lockout).',
    stepByStepProcedure: [
      'مقایسه مدیر رمز ابری Zero-Knowledge با آفلاین محلی.',
      'پرهیز از ذخیره کدهای بازیابی درون همان Vault قفل‌شده.',
      'تکمیل فایل الگو و ارسال.',
    ],
    rubric: [
      { id: 'c1', label: 'معماری منطقی انتخاب ابزار و Master Password', maxPoints: 40, guidance: 'اشاره به Zero-Knowledge.' },
      { id: 'c2', label: 'نگهداری امن Recovery Codes خارج از همان حساب', maxPoints: 35, guidance: 'چاپ فیزیکی امن/گاوصندوق.' },
      { id: 'c3', label: 'پشتیبان‌گیری رمزنگاری‌شده دوره‌ای', maxPoints: 25, guidance: 'عملی.' },
    ],
  },
  {
    id: 'prac-m7-39',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۳۹: برنامه مهاجرت حساب‌ها به Passkeys و احراز هویت ضد‌فیشینگ',
    level: 'advanced',
    durationMinutes: 20,
    targetSoftware: 'مرورگر وب / حساب کاربری',
    expectedFileName: 'Passkeys_Plan_M7_39.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf'],
    scenario:
      'تیم شما می‌خواهد روی حساب‌های حساس (ایمیل، ابر، مخزن کد) از رمز عبور سنتی به سمت Passkeys / FIDO2 حرکت کند. نقشه مهاجرت تدوین کنید.',
    instructions: [
      'مفهوم Passkey (کلید عمومی/خصوصی متصل به دامنه واقعی سایت) و دلیل ضد‌فیشینگ بودن آن را در ۳ سطر توضیح دهید.',
      'یک جدول اولویت مهاجرت برای ۵ دسته حساب (ایمیل اصلی، بانک، فضای ابری، شبکه‌های اجتماعی، سایر سایت‌ها) بسازید.',
      'نکته داشتن یک کلید یا روش بازیابی پشتیبان را ثبت کرده و فایل Passkeys_Plan_M7_39.txt را بارگذاری کنید.',
    ],
    sampleFile: {
      fileName: 'Passkeys_Plan_M7_39.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'نقشه مهاجرت به Passkeys و امنیت ضد‌فیشینگ',
      content: 'آزمون عملی ۳۹ - مهاجرت به Passkeys\n===================================\n- چرا Passkey ضد‌فیشینگ است؟\n- اولویت‌بندی ۵ دسته حساب برای فعال‌سازی:\n  ۱.\n  ۲.\n  ۳.\n  ۴.\n  ۵.\n- روش پشتیبان در صورت گم شدن موبایل اصلی:\n',
    },
    expectedOutcomeDescription:
      'دانش به‌روز و طرح مهاجرت ایمن به استانداردهای نسل جدید احراز هویت.',
    stepByStepProcedure: [
      'توضیح تطابق اجباری کلید با دامنه واقعی (Domain Binding).',
      'اولویت‌دهی به حساب ایمیل اصلی چون کلید بازیابی سایر حساب‌هاست.',
      'تکمیل فایل الگو و ارسال.',
    ],
    rubric: [
      { id: 'c1', label: 'تبیین فنی ساده دلیل ضد‌فیشینگ بودن Passkey', maxPoints: 40, guidance: 'کلید رمزنگاری + تطابق دامنه.' },
      { id: 'c2', label: 'اولویت‌بندی درست ۵ حساب (ایمیل اصلی در صدر)', maxPoints: 35, guidance: 'منطقی.' },
      { id: 'c3', label: 'برنامه پشتیبان و جلوگیری از قفل شدن', maxPoints: 25, guidance: 'عملی.' },
    ],
  },
  {
    id: 'prac-m7-40',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۴۰: چک‌لیست Onboarding و Offboarding دیجیتال کارکنان',
    level: 'advanced',
    durationMinutes: 25,
    targetSoftware: 'ویرایشگر متن',
    expectedFileName: 'OnOffBoarding_M7_40.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf'],
    scenario:
      'یک کارمند جدید هفته آینده استخدام می‌شود و کارمند قبلی ماه آینده شرکت را ترک می‌کند. دو چک‌لیست دقیق ورود و خروج دیجیتال طراحی نمایید.',
    instructions: [
      'چک‌لیست ورود (Onboarding): ایجاد ایمیل شرکتی، فعال‌سازی 2FA، اعطای دسترسی‌های حداقلی، آموزش سیاست رمز و تحویل سخت‌افزار.',
      'چک‌لیست خروج (Offboarding): تغییر رمز/قطع نشست، انتقال مالکیت فایل‌های ابری پیش از حذف حساب، حذف از گروه‌های چت و تقویم‌ها، لغو OAuth/VPN و تحویل دستگاه.',
      'فایل OnOffBoarding_M7_40.txt را بارگذاری کنید.',
    ],
    sampleFile: {
      fileName: 'OnOffBoarding_M7_40.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'چک‌لیست جامع ورود و خروج دیجیتال همکاران',
      content: 'آزمون عملی ۴۰ - Onboarding و Offboarding دیجیتال\n================================================\nبخش ۱ - ورود همکار جدید (۶ بند):\n\nبخش ۲ - خروج همکار قبلی (۷ بند):\n\nچرا انتقال مالکیت فایل‌ها قبل از حذف حساب بسیار مهم است؟\n',
    },
    expectedOutcomeDescription:
      'سند اجرایی کامل مدیریت چرخه عمر دسترسی‌های دیجیتال در سازمان.',
    stepByStepProcedure: [
      'اطمینان از نبود شکاف امنیتی در روز قطع همکاری.',
      'تأکید بر Transfer Ownership فایل‌های کارمند خروجی پیش از حذف ایمیل.',
      'تکمیل فایل الگو و ارسال.',
    ],
    rubric: [
      { id: 'c1', label: 'کامل بودن چک‌لیست Onboarding (ایمیل، 2FA، آموزش)', maxPoints: 35, guidance: 'اجرایی.' },
      { id: 'c2', label: 'کامل بودن چک‌لیست Offboarding و قطع فوری دسترسی', maxPoints: 45, guidance: 'گروه‌ها، کلود، VPN.' },
      { id: 'c3', label: 'تأکید دقیق بر انتقال مالکیت فایل‌ها پیش از حذف حساب', maxPoints: 20, guidance: 'حفظ اسناد سازمانی.' },
    ],
  },
  {
    id: 'prac-m7-41',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۴۱: تدوین منشور دورکاری و ارتباط ناهم‌زمان (Async Communication)',
    level: 'advanced',
    durationMinutes: 20,
    targetSoftware: 'ویرایشگر متن',
    expectedFileName: 'Async_Charter_M7_41.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf'],
    scenario:
      'تیم دورکار از جلسات زیاد و پیام‌های فوری نیمه‌شب خسته شده است. یک منشور کوتاه ارتباطی (زمان پاسخ ایمیل/چت، زمان جلسه و ساعات آرام) طراحی کنید.',
    instructions: [
      'ماتریس «چه پیامی در کدام کانال؟» بسازید (ایمیل رسمی، چت کوتاه، تابلوی Kanban، جلسه زنده، تلفن اضطراری).',
      'زمان انتظار پاسخ (SLA) برای هر کانال و قانون «عدم انتظار پاسخ خارج از ساعات کاری» را مشخص کنید.',
      'فایل Async_Charter_M7_41.txt را ذخیره و بارگذاری کنید.',
    ],
    sampleFile: {
      fileName: 'Async_Charter_M7_41.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'منشور ارتباطات ناهم‌زمان و دورکاری سالم',
      content: 'آزمون عملی ۴۱ - منشور دورکاری و ارتباط ناهم‌زمان\n================================================\n- چت کاری (کاربرد + زمان پاسخ):\n- ایمیل (کاربرد + زمان پاسخ):\n- تابلوی پروژه (کاربرد + زمان پاسخ):\n- جلسه آنلاین (چه زمانی ضروری است؟):\n- تلفن اضطراری (تنها در چه شرایطی؟):\n\nقوانین ساعات آرام و کاهش جلسات تکراری:\n',
    },
    expectedOutcomeDescription:
      'منشور حرفه‌ای افزایش تمرکز تیم دورکار و پیشگیری از فرسودگی شغلی دیجیتال.',
    stepByStepProcedure: [
      'تطبیق هر نوع ارتباط با ابزار درست.',
      'تعیین SLA واقع‌بینانه (چت چند ساعت، ایمیل ۲۴ ساعت کاری).',
      'تکمیل و ارسال فایل.',
    ],
    rubric: [
      { id: 'c1', label: 'تفکیک دقیق ۵ کانال ارتباطی با SLA مناسب', maxPoints: 50, guidance: 'روشن و واقعی.' },
      { id: 'c2', label: 'قوانین کاهش جلسات غیرضروری', maxPoints: 25, guidance: 'تبدیل گزارش وضعیت به متن.' },
      { id: 'c3', label: 'رعایت مرز کار و زندگی شخصی', maxPoints: 25, guidance: 'ساعات آرام.' },
    ],
  },
  {
    id: 'prac-m7-42',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۴۲: پلی‌بوک گم شدن یا سرقت لپ‌تاپ و گوشی کاری',
    level: 'advanced',
    durationMinutes: 25,
    targetSoftware: 'ویرایشگر متن',
    expectedFileName: 'Lost_Device_M7_42.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf'],
    scenario:
      'یکی از اعضای تیم گزارش داده که لپ‌تاپ یا گوشی متصل به ایمیل و فضای ابری شرکت دزدیده شده است. برنامه واکنش ۳۰ دقیقه اول را بنویسید.',
    instructions: [
      'اقدامات فوری به ترتیب اولویت (مکان‌یابی/قفل از راه دور با Find My Device، قطع نشست تمام حساب‌ها و Revoke توکن‌ها، تغییر رمز ایمیل/ابر/VPN، Remote Wipe در صورت اطمینان از سرقت، اطلاع به واحد امنیت و اپراتور سیم‌کارت) را ثبت کنید.',
      'توضیح دهید چرا رمزنگاری دیسک (BitLocker / FileVault) و قفل صفحه قوی قبل از وقوع سرقت حیاتی است.',
      'فایل Lost_Device_M7_42.txt را بارگذاری کنید.',
    ],
    sampleFile: {
      fileName: 'Lost_Device_M7_42.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'پلی‌بوک ۳۰ دقیقه اول سرقت دستگاه کاری',
      content: 'آزمون عملی ۴۲ - واکنش به گم شدن/سرقت دستگاه\n===========================================\nاقدامات ۳۰ دقیقه اول به ترتیب:\n۱.\n۲.\n۳.\n۴.\n۵.\n\nچرا رمزنگاری دیسک (BitLocker) پیش از سرقت سرنوشت‌ساز است؟\n',
    },
    expectedOutcomeDescription:
      'برنامه دقیق و فوری کنترل آسیب که مانع افشای داده‌های شرکت از دستگاه مسروقه می‌شود.',
    stepByStepProcedure: [
      'تمرکز بر ابطال سریع نشست‌ها و قفل/پاک‌سازی از راه دور.',
      'اشاره به مسدودسازی سیم‌کارت جهت محافظت از پیامک‌های بانکی/OTP.',
      'تکمیل فایل الگو و ارسال.',
    ],
    rubric: [
      { id: 'c1', label: 'کامل بودن اقدامات فوری (قفل، Wipe، Revoke، سیم‌کارت)', maxPoints: 60, guidance: 'اولویت‌بندی درست.' },
      { id: 'c2', label: 'اهمیت رمزنگاری دیسک پیش از وقوع حادثه', maxPoints: 25, guidance: 'BitLocker/FileVault.' },
      { id: 'c3', label: 'وضوح و قابلیت اجرای سریع', maxPoints: 15, guidance: 'تمیز.' },
    ],
  },
  {
    id: 'prac-m7-43',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۴۳: ممیزی اپلیکیشن‌های شخص ثالث متصل به حساب (OAuth Apps)',
    level: 'advanced',
    durationMinutes: 20,
    targetSoftware: 'Google / Microsoft Account Security',
    expectedFileName: 'OAuth_Audit_M7_43.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf'],
    scenario:
      'در طول چند سال با گزینه «Sign in with Google/Microsoft» به ده‌ها سایت و ابزار مختلف اجازه دسترسی داده‌اید. چگونه این مجوزها را بررسی و خطرناک‌ها را حذف کنید؟',
    instructions: [
      'مسیر مشاهده برنامه‌های متصل در Google Account (Security > Third-party apps & services) یا Microsoft Account را بنویسید.',
      'سه سطح خطر مجوز (فقط دیدن ایمیل پایه، خواندن/تغییر فایل‌های Drive، خواندن/ارسال ایمیل Gmail) را تحلیل کنید.',
      'قانون پیشگیری هنگام کلیک روی «Continue with Google» در آینده را ثبت کرده و فایل OAuth_Audit_M7_43.txt را بارگذاری کنید.',
    ],
    sampleFile: {
      fileName: 'OAuth_Audit_M7_43.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'برگه ممیزی دسترسی OAuth شخص ثالث',
      content: 'آزمون عملی ۴۳ - ممیزی برنامه‌های متصل (OAuth)\n=============================================\n- مسیر بررسی در Google و Microsoft:\n- مقایسه ریسک ۳ نوع Scope (پروفایل پایه / Drive / Gmail):\n- معیار تصمیم برای لغو دسترسی (Remove access):\n- قانون پیشگیری برای آینده:\n',
    },
    expectedOutcomeDescription:
      'کنترل کامل دسترسی اپلیکیشن‌های بیرونی به داده‌های ابری و ایمیل شما.',
    stepByStepProcedure: [
      'بازبینی فهرست برنامه‌های بلااستفاده بیش از ۶ ماه.',
      'بررسی دقیق متن صفحه‌ی رضایت OAuth قبل از زدن Allow.',
      'تکمیل فایل الگو و ارسال.',
    ],
    rubric: [
      { id: 'c1', label: 'ثبت مسیر دقیق ممیزی در حساب‌های ابری', maxPoints: 30, guidance: 'Google/Microsoft.' },
      { id: 'c2', label: 'تحلیل درست سطح ریسک Scopeهای مختلف', maxPoints: 45, guidance: 'تمایز پروفایل با Drive/Gmail.' },
      { id: 'c3', label: 'معیار پاک‌سازی و قانون آینده', maxPoints: 25, guidance: 'عملی.' },
    ],
  },
  {
    id: 'prac-m7-44',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۴۴: تفکیک فضای تیمی مشترک (Shared Drive) از درایو شخصی',
    level: 'advanced',
    durationMinutes: 20,
    targetSoftware: 'Google Workspace / SharePoint',
    expectedFileName: 'Shared_Drive_M7_44.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf'],
    scenario:
      'وقتی فایل‌های مهم تیم در «My Drive» شخصی یک کارمند ساخته می‌شود، با ترک شرکت توسط او فایل‌ها در معرض گم شدن قرار می‌گیرند. راهکار معماری Shared Drive را شرح دهید.',
    instructions: [
      'تفاوت مالکیت فایل در درایو شخصی (مالک: یک فرد) در برابر Shared Drive / SharePoint (مالک: سازمان) را مقایسه نمایید.',
      '۴ دسته اسنادی که حتماً باید در فضای تیمی باشند و ۳ دسته که فقط در درایو شخصی قرار می‌گیرند را مشخص کنید.',
      'مراحل انتقال فایل‌های پراکنده از پوشه‌های شخصی به Shared Drive را بنویسید و فایل Shared_Drive_M7_44.txt را بارگذاری کنید.',
    ],
    sampleFile: {
      fileName: 'Shared_Drive_M7_44.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'معماری جداسازی Shared Drive از درایو شخصی',
      content: 'آزمون عملی ۴۴ - Shared Drive در برابر درایو شخصی\n================================================\n- تفاوت مالکیت فایل:\n- چه فایل‌هایی باید در Shared Drive باشند (۴ مورد):\n- چه فایل‌هایی فقط در درایو شخصی بمانند (۳ مورد):\n- مراحل انتقال ایمن:\n',
    },
    expectedOutcomeDescription:
      'تضمین تداوم مالکیت سازمانی اسناد حتی پس از تغییر و جابه‌جایی کارکنان.',
    stepByStepProcedure: [
      'مقایسه ریسک حذف حساب کاربری فرد در دو حالت.',
      'تعیین دسترسی‌های سطح درایو مشترک (Manager / Content Manager / Viewer).',
      'تکمیل فایل الگو و ارسال.',
    ],
    rubric: [
      { id: 'c1', label: 'تبیین دقیق تفاوت مالکیت فردی و سازمانی', maxPoints: 40, guidance: 'تداوم کسب‌وکار.' },
      { id: 'c2', label: 'تفکیک صحیح فایل‌های تیمی و شخصی', maxPoints: 35, guidance: '۴ و ۳ مورد.' },
      { id: 'c3', label: 'مراحل انتقال منظم بدون شکستن لینک‌ها', maxPoints: 25, guidance: 'اطلاع‌رسانی.' },
    ],
  },
  {
    id: 'prac-m7-45',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۴۵: بایگانی پروژه‌های پایان‌یافته و سیاست نگهداری داده (Retention)',
    level: 'advanced',
    durationMinutes: 20,
    targetSoftware: 'فضای ابری / ویرایشگر متن',
    expectedFileName: 'Data_Retention_M7_45.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf'],
    scenario:
      'پروژه‌های ۳ سال پیش هنوز در کنار پروژه‌های فعال قرار دارند و دسترسی ویرایش همه باز است. یک سیاست ساده بایگانی و مدت نگهداری داده تدوین کنید.',
    instructions: [
      'فرایند بستن یک پروژه تمام‌شده (نهایی کردن فایل‌ها، تبدیل به PDF/Read-only، انتقال به پوشه Archive_YYYY، کاهش دسترسی به Viewer، یادداشت خلاصه) را بنویسید.',
      'مدت نگهداری پیشنهادی برای ۴ دسته اطلاعات (پیش‌نویس‌های موقت، اسناد پروژه‌های مشتریان، فاکتورهای مالی، رزومه متقاضیان قدیمی) را تعیین نمایید.',
      'فایل Data_Retention_M7_45.txt را ذخیره و بارگذاری کنید.',
    ],
    sampleFile: {
      fileName: 'Data_Retention_M7_45.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'سیاست بایگانی و نگهداری داده سازمانی',
      content: 'آزمون عملی ۴۵ - بایگانی و Data Retention\n========================================\nفرایند ۵ مرحله‌ای بستن و بایگانی پروژه:\n\nمدت نگهداری پیشنهادی:\n- پیش‌نویس‌های موقت:\n- اسناد پروژه‌های مشتریان:\n- فاکتورهای مالی:\n- رزومه متقاضیان قدیمی:\n',
    },
    expectedOutcomeDescription:
      'سیاست منظم جهت کاهش شلوغی فضای ابری و رعایت اصول حفاظت از داده‌های شخصی.',
    stepByStepProcedure: [
      'اصل نگهداری داده تنها تا زمان نیاز قانونی/کاری.',
      'قفل کردن پروژه‌های آرشیوی در حالت Read-only.',
      'تکمیل فایل الگو و ارسال.',
    ],
    rubric: [
      { id: 'c1', label: 'فرایند کامل ۵ مرحله‌ای بستن و بایگانی پروژه', maxPoints: 45, guidance: 'تبدیل به Viewer.' },
      { id: 'c2', label: 'تعیین منطقی مدت نگهداری برای هر ۴ دسته', maxPoints: 40, guidance: 'توجه به حریم خصوصی رزومه‌ها.' },
      { id: 'c3', label: 'نظم و خوانایی سند', maxPoints: 15, guidance: 'دقیق.' },
    ],
  },
  {
    id: 'prac-m7-46',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۴۶: استانداردسازی دسترس‌پذیری اسناد و جلسات دیجیتال',
    level: 'advanced',
    durationMinutes: 20,
    targetSoftware: 'Word / PowerPoint / Meet / متن',
    expectedFileName: 'Accessibility_Std_M7_46.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf'],
    scenario:
      'یک راهنمای عملی برای تیم تولید محتوا بنویسید تا تمام فایل‌های PDF/اسلاید و جلسات آنلاین برای افراد دارای محدودیت بینایی یا شنوایی نیز قابل استفاده باشد.',
    instructions: [
      '۵ اصل دسترس‌پذیری اسناد و اسلایدها (Heading واقعی، Alt Text برای تصاویر، کنتراست رنگ کافی، پرهیز از تکیه صرف به رنگ، فونت خوانا و اندازه مناسب) را با توضیح اجرایی بنویسید.',
      '۳ اصل دسترس‌پذیری جلسات آنلاین (فعال‌سازی زیرنویس Captions، ارسال دستور جلسه متنی از قبل، توصیف شفاهی نمودار هنگام ارائه) را اضافه کنید.',
      'فایل Accessibility_Std_M7_46.txt را بارگذاری نمایید.',
    ],
    sampleFile: {
      fileName: 'Accessibility_Std_M7_46.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'استاندارد دسترس‌پذیری اسناد و جلسات',
      content: 'آزمون عملی ۴۶ - دسترس‌پذیری دیجیتال (Accessibility)\n==================================================\nپنج اصل برای اسناد و اسلایدها:\n۱.\n۲.\n۳.\n۴.\n۵.\n\nسه اصل برای جلسات آنلاین:\n۱.\n۲.\n۳.\n',
    },
    expectedOutcomeDescription:
      'استاندارد فراگیر و انسانی که دسترسی همه مخاطبان به محتوای دیجیتال را تضمین می‌کند.',
    stepByStepProcedure: [
      'استفاده از استانداردهای عمومی WCAG (کنتراست و ساختار معنایی).',
      'تست قابلیت استفاده از ابزارهای Check Accessibility و Live Captions.',
      'تکمیل فایل الگو و ارسال.',
    ],
    rubric: [
      { id: 'c1', label: 'کامل بودن ۵ اصل دسترس‌پذیری اسناد', maxPoints: 55, guidance: 'Alt Text، کنتراست، Heading.' },
      { id: 'c2', label: 'کامل بودن ۳ اصل جلسات آنلاین', maxPoints: 30, guidance: 'Captions و توضیح شفاهی.' },
      { id: 'c3', label: 'نگارش واضح و کاربردی', maxPoints: 15, guidance: 'تمیز.' },
    ],
  },
  {
    id: 'prac-m7-47',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۴۷: ارزیابی سیاست حریم خصوصی و محل ذخیره داده سرویس‌های ابری',
    level: 'advanced',
    durationMinutes: 20,
    targetSoftware: 'مرورگر وب و ویرایشگر متن',
    expectedFileName: 'Privacy_Review_M7_47.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf'],
    scenario:
      'پیش از آنکه شرکت یک سرویس ابری یا اپلیکیشن آنلاین رایگان جدید را برای کل تیم تصویب کند، چک‌لیست ارزیابی حقوقی و حریم خصوصی آن را پر نمایید.',
    instructions: [
      '۶ سؤال کلیدی پیش از انتخاب ابزار ابری (کدام داده‌ها جمع‌آوری می‌شود؟ آیا به شخص ثالث فروخته می‌شود؟ رمزنگاری دارد؟ امکان Export کامل داده در صورت خروج هست؟ محل نگهداری سرورها؟ سیاست حذف حساب؟) را پاسخ‌دهی و توضیح دهید.',
      'ریسک «قفل شدن در فروشنده» (Vendor Lock-in) را در دو خط شرح دهید.',
      'فایل Privacy_Review_M7_47.txt را بارگذاری کنید.',
    ],
    sampleFile: {
      fileName: 'Privacy_Review_M7_47.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'چک‌لیست ارزیابی ابزارهای ابری جدید',
      content: 'آزمون عملی ۴۷ - ارزیابی حریم خصوصی ابزار ابری\n==============================================\nشش سؤال کلیدی پیش از استفاده سازمانی:\n۱.\n۲.\n۳.\n۴.\n۵.\n۶.\n\nتعریف و راه پیشگیری از Vendor Lock-in:\n',
    },
    expectedOutcomeDescription:
      'نگاه نقادانه و حرفه‌ای هنگام ورود ابزارهای جدید آنلاین به سازمان.',
    stepByStepProcedure: [
      'جستجوی بخش Privacy Policy و Data Export در مستندات سرویس.',
      'اطمینان از پشتیبانی فرمت‌های باز مثل PDF، CSV و HTML.',
      'تکمیل فایل الگو و ارسال.',
    ],
    rubric: [
      { id: 'c1', label: 'تحلیل دقیق هر ۶ معیار حریم خصوصی و امنیت', maxPoints: 60, guidance: 'اشاره به مالکیت داده و Export.' },
      { id: 'c2', label: 'توضیح دقیق Vendor Lock-in و راه پیشگیری', maxPoints: 25, guidance: 'فرمت‌های استاندارد باز.' },
      { id: 'c3', label: 'نظم و ساختار حرفه‌ای', maxPoints: 15, guidance: 'خوانا.' },
    ],
  },
  {
    id: 'prac-m7-48',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۴۸: بهره‌وری با اتوماسیون ساده و حفاظت از داده‌های محرمانه',
    level: 'advanced',
    durationMinutes: 20,
    targetSoftware: 'ابزارهای آنلاین / ویرایشگر متن',
    expectedFileName: 'Safe_Automation_M7_48.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf'],
    scenario:
      'اعضای تیم برای خلاصه‌سازی متن‌ها یا خودکارسازی کارهای تکراری به ابزارهای آنلاین و هوش مصنوعی رو آورده‌اند. یک راهنمای استفاده ایمن و پربازده بنویسید.',
    instructions: [
      '۳ نمونه کار تکراری مناسب اتوماسیون (مثل دسته‌بندی ایمیل، یادآور خودکار تقویم، خلاصه‌سازی متون عمومی) را پیشنهاد دهید.',
      'فهرست ۴ نوع داده‌ای که هرگز نباید در ابزارهای عمومی آنلاین یا هوش مصنوعی رایگان وارد شود (رمزها، اطلاعات مشتریان/کد ملی، قراردادهای محرمانه، اسناد مالی) را ثبت نمایید.',
      'ضرورت بازبینی انسانی (Human-in-the-Loop) پیش از ارسال خروجی را توضیح داده و فایل Safe_Automation_M7_48.txt را بارگذاری کنید.',
    ],
    sampleFile: {
      fileName: 'Safe_Automation_M7_48.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'راهنمای استفاده مسئولانه از اتوماسیون و ابزارهای آنلاین',
      content: 'آزمون عملی ۴۸ - اتوماسیون ایمن و محرمانگی\n=========================================\n۳ کاربرد مفید و امن:\n۱.\n۲.\n۳.\n\n۴ نوع داده ممنوع برای ورود در ابزارهای عمومی:\n۱.\n۲.\n۳.\n۴.\n\nچرا بازبینی انسانی (Human-in-the-Loop) الزامی است؟\n',
    },
    expectedOutcomeDescription:
      'تعادل حرفه‌ای میان افزایش سرعت با ابزارهای نوین و حفاظت کامل از اسرار کاری.',
    stepByStepProcedure: [
      'شناسایی داده‌های حساس (PII و محرمانه) و حذف نام‌ها پیش از پردازش.',
      'کنترل دقت علمی و نگارشی خروجی‌ها توسط انسان.',
      'تکمیل فایل الگو و ارسال.',
    ],
    rubric: [
      { id: 'c1', label: '۳ مثال واقعی و مفید اتوماسیون ایمن', maxPoints: 30, guidance: 'صرفه‌جویی در زمان.' },
      { id: 'c2', label: 'مشخص کردن دقیق ۴ دسته داده ممنوع', maxPoints: 45, guidance: 'PII، رمز، مالی، قرارداد.' },
      { id: 'c3', label: 'تبیین اهمیت بازبینی انسانی', maxPoints: 25, guidance: 'کاهش خطا و توهم محتوا.' },
    ],
  },
  {
    id: 'prac-m7-49',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۴۹: تدوین دفترچه اضطراری تداوم کار و بازیابی (DR Binder)',
    level: 'advanced',
    durationMinutes: 25,
    targetSoftware: 'ویرایشگر متن',
    expectedFileName: 'DR_Binder_M7_49.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf'],
    scenario:
      'یک کسب‌وکار کوچک یا خانواده می‌خواهد دفترچه راهنمای اضطراری بازیابی دیجیتال داشته باشد تا در صورت هر حادثه غیرمترقبه، مسیر دسترسی به اطلاعات حیاتی روشن باشد.',
    instructions: [
      'موجودی دارایی‌های دیجیتال حیاتی (ایمیل اصلی، مدارک اسکن‌شده، فایل‌های مالی، دامنه‌ها، بکاپ‌های آفلاین) را دسته‌بندی کنید — بدون نوشتن هیچ رمز عبور واقعی!',
      'محل نگهداری فیزیکی نسخه چاپی راهنما، افراد مجاز تماس اضطراری و برنامه بازبینی ۶ ماهه را مشخص نمایید.',
      'فایل DR_Binder_M7_49.txt را بارگذاری کنید.',
    ],
    sampleFile: {
      fileName: 'DR_Binder_M7_49.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'قالب دفترچه اضطراری بازیابی دیجیتال (بدون رمز واقعی!)',
      content: 'آزمون عملی ۴۹ - دفترچه بازیابی اضطراری (DR Binder)\n===================================================\n۱. فهرست دارایی‌های حیاتی (نام، سرویس، محل بکاپ):\n۲. روش بازیابی قانونی (بدون ثبت رمز خام):\n۳. مخاطبان اضطراری و مسئولان:\n۴. محل امن نگهداری نسخه آفلاین:\n۵. تاریخ بازبینی دوره‌ای بعدی:\n',
    },
    expectedOutcomeDescription:
      'سند کاربردی و ایمن بازیابی دیجیتال که آرامش خاطر واقعی برای خانه یا دفتر ایجاد می‌کند.',
    stepByStepProcedure: [
      'اطمینان از نبود هرگونه گذرواژه یا شماره کارت در فایل متنی.',
      'تکمیل دقیق محل نگهداری نسخه‌های پشتیبان و مسئول هر بخش.',
      'ذخیره و بارگذاری فایل.',
    ],
    rubric: [
      { id: 'c1', label: 'فهرست جامع دارایی‌های حیاتی و محل بکاپ‌ها', maxPoints: 40, guidance: 'کامل و واقعی.' },
      { id: 'c2', label: 'رعایت امنیت (عدم درج رمز خام) و مخاطبان اضطراری', maxPoints: 40, guidance: 'بسیار مهم.' },
      { id: 'c3', label: 'برنامه بازبینی ۶ ماهه', maxPoints: 20, guidance: 'به‌روز بودن دائم.' },
    ],
  },
  {
    id: 'prac-m7-50',
    moduleId: 'digital-collaboration',
    title: 'آزمون عملی ۵۰ (پروژه جامع نهایی): طرح تحول دیجیتال، فضای ابری و امنیت یک تیم',
    level: 'advanced',
    durationMinutes: 40,
    targetSoftware: 'تمام ابزارهای همکاری آنلاین و ویرایشگر متن',
    expectedFileName: 'Digital_MasterPlan_M7_50.txt',
    acceptedExtensions: ['.txt', '.docx', '.pdf'],
    scenario:
      'به‌عنوان پروژه نهایی هفتمین و آخرین فصل آکادمی هوشمند ICDL، یک سند جامع معماری دیجیتال، همکاری ابری، جلسات آنلاین و امنیت داده برای یک سازمان ۱۰ نفره تدوین کنید.',
    instructions: [
      'فصل ۱: معماری فضای ابری (Shared Drive، درخت پوشه ۳ سطحی، نام‌گذاری ISO، ماتریس دسترسی حداقل).',
      'فصل ۲: ابزارهای همکاری و تقویم (قوانین ویرایش هم‌زمان، کانبان، کانال‌های چت، آداب جلسات امن و Time Zones).',
      'فصل ۳: امنیت حساب و دستگاه (Passphrase، مدیر رمز، 2FA/Passkeys، ممیزی OAuth و Onboarding/Offboarding).',
      'فصل ۴: پشتیبان‌گیری و تداوم کسب‌وکار (طرح ۳-۲-۱، تست بازیابی، واکنش به باج‌افزار/سرقت دستگاه و ممیزی فصلی).',
      'سند کامل را با نام Digital_MasterPlan_M7_50.txt ذخیره و بارگذاری نمایید.',
    ],
    sampleFile: {
      fileName: 'Digital_MasterPlan_M7_50.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'قالب پروژه نهایی جامع مهارت هفتم ICDL',
      content: 'طرح جامع تحول دیجیتال، فضای ابری و امنیت داده (پروژه پایانی فصل ۷)\n===================================================================\nفصل ۱ - معماری فضای ابری و سطوح دسترسی:\n\nفصل ۲ - همکاری هم‌زمان، مدیریت پروژه و جلسات آنلاین:\n\nفصل ۳ - امنیت هویت، رمزها، مجوزها و چرخه عمر کارکنان:\n\nفصل ۴ - پشتیبان‌گیری ۳-۲-۱، واکنش به حوادث و تداوم کار:\n\nتقویم ممیزی دوره‌ای و امضای مدیر طرح:\n',
    },
    expectedOutcomeDescription:
      'سند جامع در سطح مدیر فناوری اطلاعات که تمام ۵۰ مهارت فصل هفتم و استانداردهای مدرن کار دیجیتال را پوشش می‌دهد.',
    stepByStepProcedure: [
      'تلفیق دستاوردهای تمام ۴۹ آزمون قبلی در ۴ فصل منسجم و اجرایی.',
      'تعیین مسئول، بازه زمانی و شاخص سنجش برای هر فصل.',
      'بازبینی نهایی خوانایی و بارگذاری پروژه پایانی ۳۵۰امین آزمون عملی آکادمی.',
    ],
    rubric: [
      { id: 'c1', label: 'فصل ۱: معماری ابری، نام‌گذاری و کنترل دسترسی', maxPoints: 25, guidance: 'Shared Drive و Least Privilege.' },
      { id: 'c2', label: 'فصل ۲: همکاری، کانبان، چت و جلسات امن', maxPoints: 25, guidance: 'روان و بدون تداخل.' },
      { id: 'c3', label: 'فصل ۳: هویت دیجیتال، رمز، 2FA/Passkeys و Offboarding', maxPoints: 25, guidance: 'امنیت پیشگیرانه.' },
      { id: 'c4', label: 'فصل ۴: استراتژی ۳-۲-۱ و واکنش به باج‌افزار/سرقت', maxPoints: 25, guidance: 'تداوم واقعی کسب‌وکار.' },
    ],
  },
];
