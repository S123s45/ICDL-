import { PracticalExamTask } from '../../types/icdl';

// ==================== CHAPTER 5: PRESENTATION (MICROSOFT POWERPOINT) ====================
// 50 Unique Standard ICDL Practical Exams (prac-m5-powerpoint + prac-m5-2 .. prac-m5-50)
// Progression: Beginner (1..18) -> Intermediate (19..35) -> Advanced (36..50)
// Every rubric sums strictly to 100 points.

export const M5_PRACTICAL_BANK: PracticalExamTask[] = [
  {
    id: 'prac-m5-powerpoint',
    moduleId: 'presentation',
    title: 'آزمون عملی ۱: ارائه کامل ۵ اسلایدی با تم، تصویر، نمودار، گذار و پیوند داخلی',
    level: 'beginner',
    durationMinutes: 30,
    targetSoftware: 'Microsoft PowerPoint',
    expectedFileName: 'ICDL_PowerPoint_Exam.pptx',
    acceptedExtensions: ['.pptx', '.ppt', '.pdf'],
    scenario:
      'یک ارائه کامل ۵ اسلایدی با موضوع «مهارت‌های هفت‌گانه ICDL» شامل تم، تصویر، نمودار، گذار، انیمیشن و پیوند میان اسلایدها بسازید و پس از تست اجرا (F5) بارگذاری کنید.',
    instructions: [
      'یک ارائه جدید ایجاد کرده و یک تم (Theme) حرفه‌ای و خوانا از تب Design انتخاب نمایید.',
      'حداقل ۵ اسلاید با چیدمان‌های متناسب بسازید: جلد، فهرست، مهارت‌های آفیس، نمودار پیشرفت و جمع‌بندی.',
      'در اسلاید ۳ یک تصویر و در اسلاید ۴ یک نمودار ستونی (Chart) درج کنید.',
      'روی تمام اسلایدها یک گذار ملایم (Transition) اعمال کنید و برای تیتر یا لیست اسلاید ۳ یک انیمیشن ورودی (Animation) تنظیم نمایید.',
      'در اسلاید فهرست، پیوند (Hyperlink) به اسلایدهای داخلی ایجاد کرده و در اسلاید آخر دکمه بازگشت به فهرست بگذارید.',
      'ارائه را یک بار با کلید F5 اجرا و تست کرده، سپس با نام ICDL_PowerPoint_Exam.pptx ذخیره و بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'ارائه ۵ اسلایدی یکپارچه دارای تم، تصویر، نمودار، گذار یکنواخت، انیمیشن هدفمند و پیوندهای داخلی فعال در نمای Slide Show.',
    stepByStepProcedure: [
      'ایجاد Blank Presentation ← انتخاب Theme مناسب در تب Design.',
      'ساخت ۵ اسلاید با Ctrl+M و تنظیم Layout مناسب هر اسلاید.',
      'درج تصویر (Insert > Pictures) و نمودار (Insert > Chart) با داده‌های نمونه.',
      'اعمال Transition > Fade > Apply To All و تنظیم یک Animation ساده در تب Animations.',
      'درج Hyperlink (Ctrl+K > Place in This Document) روی فهرست و اسلاید جمع‌بندی.',
      'تست کامل با F5 و ذخیره فایل با نام ICDL_PowerPoint_Exam.pptx.',
    ],
    rubric: [
      { id: 'c1', label: 'انتخاب تم مناسب و ساختار منظم حداقل ۵ اسلاید', maxPoints: 20, guidance: 'کنتراست مناسب و متن‌های کوتاه.' },
      { id: 'c2', label: 'درج صحیح تصویر و نمودار عددی', maxPoints: 25, guidance: 'تراز و وضوح دیداری بالا.' },
      { id: 'c3', label: 'اعمال گذار اسلایدها (Transition) و انیمیشن کنترل‌شده', maxPoints: 20, guidance: 'عدم افراط در جلوه‌های حرکتی.' },
      { id: 'c4', label: 'عملکرد صحیح پیوندهای بین اسلایدها (Hyperlinks)', maxPoints: 25, guidance: 'آزمایش‌شده در حالت اجرا.' },
      { id: 'c5', label: 'ذخیره فایل با نام و پسوند استاندارد .pptx', maxPoints: 10, guidance: 'نام دقیق فایل.' },
    ],
  },
  {
    id: 'prac-m5-2',
    moduleId: 'presentation',
    title: 'آزمون عملی ۲: طراحی اسلاید جلد حرفه‌ای (Title Slide) با چیدمان RTL',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'Microsoft PowerPoint',
    expectedFileName: 'Title_Slide_M5_2.pptx',
    acceptedExtensions: ['.pptx', '.ppt', '.pdf'],
    scenario:
      'یک اسلاید جلد اثرگذار برای همایش «آموزش مهارت‌های دیجیتال» طراحی کنید که عنوان، زیرعنوان، نام ارائه‌دهنده و تاریخ کاملاً خوانا و متوازن باشند.',
    instructions: [
      'یک ارائه با چیدمان Title Slide ایجاد کنید.',
      'عنوان اصلی را با اندازه فونت حداقل ۴۰، زیرعنوان را ۲۲ و اطلاعات ارائه‌دهنده/تاریخ را ۱۶ تنظیم نمایید.',
      'جهت متن را RTL قرار دهید و از پس‌زمینه ساده با کنتراست بالا استفاده کنید.',
      'فایل را با نام Title_Slide_M5_2.pptx ذخیره و بارگذاری نمایید.',
    ],
    expectedOutcomeDescription:
      'اسلاید جلد شیک، متقارن و با سلسله‌مراتب بصری واضح.',
    stepByStepProcedure: [
      'Home > Layout > Title Slide.',
      'تنظیم سلسله‌مراتب اندازه و وزن فونت‌ها (RTL).',
      'بررسی فاصله‌های سفید (Whitespace) و ذخیره فایل.',
    ],
    rubric: [
      { id: 'c1', label: 'سلسله‌مراتب فونت عنوان، زیرعنوان و تاریخ', maxPoints: 40, guidance: 'تمایز روشن.' },
      { id: 'c2', label: 'کنتراست و ترازبندی RTL بی‌نقص', maxPoints: 40, guidance: 'خوانا از فاصله دور.' },
      { id: 'c3', label: 'سادگی و نام‌گذاری صحیح فایل', maxPoints: 20, guidance: 'پسوند .pptx.' },
    ],
  },
  {
    id: 'prac-m5-3',
    moduleId: 'presentation',
    title: 'آزمون عملی ۳: کاربرد ۴ چیدمان مختلف اسلاید (Slide Layouts)',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'Microsoft PowerPoint',
    expectedFileName: 'Slide_Layouts_M5_3.pptx',
    acceptedExtensions: ['.pptx', '.ppt', '.pdf'],
    scenario:
      'یک ارائه ۴ اسلایدی برای معرفی «کامپیوترهای رومیزی در برابر لپ‌تاپ» بسازید که در آن هر اسلاید از چیدمان استاندارد مناسب محتوای خود استفاده کند.',
    instructions: [
      'اسلاید ۱: Title Slide، اسلاید ۲: Title and Content، اسلاید ۳: Comparison (مقایسه دوتایی با تیتر ستون)، اسلاید ۴: Blank یا Picture with Caption.',
      'به‌جای پاک کردن کادرها و کشیدن دستی Text Box، از Placeholderهای استاندارد خود Layout استفاده نمایید.',
      'فایل را با نام Slide_Layouts_M5_3.pptx ذخیره و بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'ارائه ۴ اسلایدی منظم مبتنی بر Placeholderهای استاندارد PowerPoint.',
    stepByStepProcedure: [
      'استفاده از Home > New Slide > انتخاب Layout مناسب.',
      'تغییر چیدمان یک اسلاید موجود از Home > Layout.',
      'تکمیل محتوای کوتاه و ذخیره.',
    ],
    rubric: [
      { id: 'c1', label: 'استفاده دقیق از هر ۴ Slide Layout استاندارد', maxPoints: 50, guidance: 'تطابق چیدمان با موضوع.' },
      { id: 'c2', label: 'محتوای خلاصه و خوانای هر اسلاید', maxPoints: 30, guidance: 'پرهیز از متن طولانی.' },
      { id: 'c3', label: 'یکپارچگی ظاهری و ذخیره صحیح', maxPoints: 20, guidance: 'نام دقیق.' },
    ],
  },
  {
    id: 'prac-m5-4',
    moduleId: 'presentation',
    title: 'آزمون عملی ۴: مدیریت اسلایدها (تکثیر، جابه‌جایی، حذف و مخفی کردن Slide)',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'Microsoft PowerPoint',
    expectedFileName: 'Manage_Slides_M5_4.pptx',
    acceptedExtensions: ['.pptx', '.ppt', '.pdf'],
    scenario:
      'یک ارائه ۶ اسلایدی آماده کنید که یک اسلاید پشتیبان فنی در آن مخفی (Hide Slide) باشد تا در ارائه اصلی پرش شود اما برای پرسش‌وپاسخ حفظ گردد.',
    instructions: [
      '۶ اسلاید شماره‌گذاری‌شده از ۱ تا ۶ بسازید.',
      'یکی از اسلایدها را با Ctrl+D تکثیر (Duplicate) کرده و ترتیب اسلایدها را در پنل چپ با Drag & Drop اصلاح کنید.',
      'اسلاید «پیوست فنی» را با راست‌کلیک > Hide Slide مخفی کنید تا شماره آن خط‌خورده شود.',
      'فایل را با نام Manage_Slides_M5_4.pptx ذخیره و بارگذاری نمایید.',
    ],
    expectedOutcomeDescription:
      'ارائه مرتب با اسلاید مخفی واقعی که در اجرای F5 نمایش داده نمی‌شود.',
    stepByStepProcedure: [
      'تکثیر اسلاید با Ctrl+D و جابه‌جایی در نمای Normal یا Slide Sorter.',
      'راست‌کلیک روی اسلاید پیوست > Hide Slide.',
      'تست اجرای F5 برای اطمینان از رد شدن از اسلاید مخفی.',
    ],
    rubric: [
      { id: 'c1', label: 'ترتیب منطقی و تکثیر صحیح اسلایدها', maxPoints: 35, guidance: 'شماره‌گذاری مرتب.' },
      { id: 'c2', label: 'مخفی‌سازی واقعی اسلاید پیوست (Hide Slide)', maxPoints: 45, guidance: 'عدد خط‌خورده در پنل.' },
      { id: 'c3', label: 'ذخیره تمیز فایل .pptx', maxPoints: 20, guidance: 'نام دقیق.' },
    ],
  },
  {
    id: 'prac-m5-5',
    moduleId: 'presentation',
    title: 'آزمون عملی ۵: انتخاب Theme حرفه‌ای و تغییر Variants رنگ و فونت',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'Microsoft PowerPoint',
    expectedFileName: 'Theme_Variants_M5_5.pptx',
    acceptedExtensions: ['.pptx', '.ppt', '.pdf'],
    scenario:
      'یک ارائه ۴ اسلایدی معرفی برند بسازید و پالت رنگ و فونت آن را از طریق Design > Variants کاملاً سفارشی‌سازی نمایید.',
    instructions: [
      'یک تم ساده و مینیمال از تب Design > Themes انتخاب کنید.',
      'از تب Design > Variants > Colors یک پالت رنگ هماهنگ جدید (یا Customize Colors) بسازید.',
      'از Variants > Fonts ترکیب فونت فارسی یکدست را روی کل ارائه اعمال نمایید.',
      'فایل را با نام Theme_Variants_M5_5.pptx ذخیره و بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'ارائه ۴ اسلایدی کاملاً هم‌رنگ و هم‌فونت در قالب یک Theme واحد.',
    stepByStepProcedure: [
      'Design > Themes > انتخاب قالب پایه.',
      'Design > Variants > فلش More > Colors > Customize Colors.',
      'Fonts > Customize Fonts و ذخیره تم.',
    ],
    rubric: [
      { id: 'c1', label: 'انتخاب تم حرفه‌ای و تغییر پالت رنگ (Variants)', maxPoints: 45, guidance: 'کنتراست بالای متن.' },
      { id: 'c2', label: 'یکدست‌سازی فونت کل ارائه از Variants > Fonts', maxPoints: 35, guidance: 'نه تغییر دستی تک‌تک اسلایدها.' },
      { id: 'c3', label: 'ذخیره صحیح و ظاهر تمیز', maxPoints: 20, guidance: 'نام دقیق.' },
    ],
  },
  {
    id: 'prac-m5-6',
    moduleId: 'presentation',
    title: 'آزمون عملی ۶: تغییر نسبت ابعاد اسلاید (Widescreen 16:9 و Standard 4:3)',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'Microsoft PowerPoint',
    expectedFileName: 'Slide_Size_M5_6.pptx',
    acceptedExtensions: ['.pptx', '.ppt', '.pdf'],
    scenario:
      'ارائه‌ای را برای نمایش روی ویدئوپرژکتور عریض ۱۶:۹ آماده کنید و بدون بریدگی متن یا کشیدگی تصاویر به فرمت استاندارد دست یابید.',
    instructions: [
      'یک ارائه ۳ اسلایدی شامل متن و یک تصویر ایجاد کنید.',
      'وارد Design > Slide Size شوید و تفاوت گزینه Maximize با Ensure Fit را هنگام تغییر اندازه بررسی و در یادداشت اسلاید (Speaker Notes) بنویسید.',
      'نسبت نهایی را روی Widescreen (16:9) قرار داده و فایل Slide_Size_M5_6.pptx را بارگذاری نمایید.',
    ],
    expectedOutcomeDescription:
      'ارائه عریض ۱۶:۹ سالم بدون خروج عناصر از کادر و توضیح درست Ensure Fit.',
    stepByStepProcedure: [
      'Design > Slide Size > Custom Slide Size برای مشاهده ابعاد دقیق.',
      'تست تغییر به 4:3 و بازگشت به 16:9 با گزینه Ensure Fit.',
      'ثبت توضیح در Notes و ذخیره فایل.',
    ],
    rubric: [
      { id: 'c1', label: 'تنظیم دقیق نسبت 16:9 Widescreen', maxPoints: 35, guidance: 'بدون خروج متن از کادر.' },
      { id: 'c2', label: 'توضیح دقیق تفاوت Maximize و Ensure Fit در Notes', maxPoints: 45, guidance: 'عدم بریدگی محتوا.' },
      { id: 'c3', label: 'حفظ تناسب تصویر و نام فایل', maxPoints: 20, guidance: 'تمیز.' },
    ],
  },
  {
    id: 'prac-m5-7',
    moduleId: 'presentation',
    title: 'آزمون عملی ۷: سفارشی‌سازی پس‌زمینه اسلاید (Solid، Gradient، Picture)',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'Microsoft PowerPoint',
    expectedFileName: 'Backgrounds_M5_7.pptx',
    acceptedExtensions: ['.pptx', '.ppt', '.pdf'],
    scenario:
      'یک ارائه ۳ اسلایدی بسازید که در هر اسلاید یک نوع پس‌زمینه مجزا (رنگ ساده ملایم، گرادیان دو‌رنگ و تصویر کم‌رنگ با شفافیت بالا) با خوانایی کامل متن داشته باشد.',
    instructions: [
      'روی هر اسلاید با راست‌کلیک > Format Background پنل تنظیمات را باز کنید.',
      'اسلاید ۱: Gradient Fill دو‌رنگ ملایم؛ اسلاید ۲: Solid Fill روشن؛ اسلاید ۳: Picture Fill با تنظیم Transparency حداقل 65% برای خوانایی متن.',
      'عنوان هر اسلاید را طوری رنگ‌آمیزی کنید که کنتراست کامل با پس‌زمینه داشته باشد.',
      'فایل را با نام Backgrounds_M5_7.pptx ذخیره و بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'نمایش صحیح سه نوع پس‌زمینه حرفه‌ای با حفظ کامل خوانایی تمام متون.',
    stepByStepProcedure: [
      'راست‌کلیک روی فضای خالی اسلاید > Format Background.',
      'اعمال تنظیمات مجزا بدون زدن Apply to All.',
      'تنظیم Transparency برای اسلاید تصویری و ذخیره.',
    ],
    rubric: [
      { id: 'c1', label: 'اجرای واقعی سه نوع Fill متفاوت', maxPoints: 45, guidance: 'Gradient، Solid، Picture.' },
      { id: 'c2', label: 'شفافیت مناسب تصویر و کنتراست بالای متن', maxPoints: 40, guidance: 'خوانا بدون شلوغی.' },
      { id: 'c3', label: 'ذخیره سالم فایل .pptx', maxPoints: 15, guidance: 'نام دقیق.' },
    ],
  },
  {
    id: 'prac-m5-8',
    moduleId: 'presentation',
    title: 'آزمون عملی ۸: پیاده‌سازی قانون ۶×۶ و خلاصه‌سازی متن در اسلاید',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'Microsoft PowerPoint',
    expectedFileName: 'Rule_6x6_M5_8.pptx',
    acceptedExtensions: ['.pptx', '.ppt', '.pdf'],
    scenario:
      'یک پاراگراف طولانی ۱۲ خطی که برای ارائه روی پرده نامناسب است را به دو اسلاید تمیز با حداکثر ۵-۶ بولت کوتاه تبدیل کنید و جزئیات را به Speaker Notes ببرید.',
    instructions: [
      'یک پاراگراف طولانی را در اسلاید اول به عنوان «نسخه نامناسب (قبل)» قرار دهید.',
      'در اسلاید دوم و سوم همان محتوا را به شکل بولت‌های کوتاه (حداکثر ۶ کلمه در هر بولت) بازنویسی نمایید.',
      'تمام جملات توضیحی کامل را به کادر Notes پایین اسلاید منتقل کنید.',
      'فایل را با نام Rule_6x6_M5_8.pptx ذخیره و بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'تفاوت چشمگیر اسلاید شلوغ و اسلاید حرفه‌ای مطابق استاندارد ارائه سخنرانی.',
    stepByStepProcedure: [
      'استخراج کلمات کلیدی از پاراگراف طولانی.',
      'افزایش اندازه فونت بولت‌ها به حداقل ۲۲–۲۴ pt.',
      'انتقال جزئیات کامل به پنل Speaker Notes.',
    ],
    rubric: [
      { id: 'c1', label: 'خلاصه‌سازی مؤثر مطابق قانون ۶×۶', maxPoints: 45, guidance: 'جملات تلگرافی خوانا.' },
      { id: 'c2', label: 'حفظ کامل جزئیات درون Speaker Notes', maxPoints: 35, guidance: 'هیچ نکته‌ای حذف نشده باشد.' },
      { id: 'c3', label: 'سایز فونت بزرگ و فضای خالی مناسب', maxPoints: 20, guidance: 'خوانا از انتهای سالن.' },
    ],
  },
  {
    id: 'prac-m5-9',
    moduleId: 'presentation',
    title: 'آزمون عملی ۹: قالب‌بندی متون راست‌به‌چپ (RTL)، فاصله خطوط و لیست شماره‌دار',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'Microsoft PowerPoint',
    expectedFileName: 'RTL_Typography_M5_9.pptx',
    acceptedExtensions: ['.pptx', '.ppt', '.pdf'],
    scenario:
      'یک ارائه ۳ اسلایدی دوزبانه (فارسی + اصطلاحات انگلیسی) بدون به‌هم‌ریختگی پرانتز و نقطه‌گذاری تنظیم کنید.',
    instructions: [
      'در تمام کادرهای متنی جهت پاراگراف را روی Right-to-Left Text Direction قرار دهید.',
      'فاصله خطوط (Line Spacing) را روی 1.3 و فاصله بعد از هر بولت را روی 8 pt تنظیم نمایید.',
      'یک اسلاید شامل فهرست شماره‌دار و یک اسلاید شامل نقل‌قول با تورفتگی متناسب بسازید.',
      'فایل را با نام RTL_Typography_M5_9.pptx ذخیره و بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'نمایش بی‌نقص کلمات انگلیسی درون جملات فارسی همراه با فاصله‌گذاری استاندارد.',
    stepByStepProcedure: [
      'کلیک روی آیکون Right-to-Left در گروه Paragraph تب Home.',
      'تنظیم Line Spacing Options برای فاصله قبل و بعد از پاراگراف.',
      'بررسی درستی جای نقطه در انتهای خطوط.',
    ],
    rubric: [
      { id: 'c1', label: 'جهت RTL صحیح در جملات دوزبانه', maxPoints: 45, guidance: 'عدم پرش پرانتز و نقطه.' },
      { id: 'c2', label: 'تنظیم فاصله خطوط و لیست شماره‌دار', maxPoints: 35, guidance: 'خوانایی عالی.' },
      { id: 'c3', label: 'یکدستی فونت و ذخیره صحیح', maxPoints: 20, guidance: 'پسوند .pptx.' },
    ],
  },
  {
    id: 'prac-m5-10',
    moduleId: 'presentation',
    title: 'آزمون عملی ۱۰: درج، تغییر اندازه متناسب و Crop کردن تصاویر',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'Microsoft PowerPoint',
    expectedFileName: 'Image_Crop_M5_10.pptx',
    acceptedExtensions: ['.pptx', '.ppt', '.pdf'],
    scenario:
      'دو تصویر را در یک اسلاید تمام‌کادر و یک اسلاید مقایسه‌ای درج کرده و بدون کشیدگی (Distortion) با ابزار Crop تنظیم نمایید.',
    instructions: [
      'یک تصویر در اسلاید اول درج کرده و از گوشه (با حفظ نسبت ابعاد) اندازه آن را تنظیم کنید.',
      'در اسلاید دوم دو تصویر هم‌ارتفاع بسازید و بخش‌های اضافه را با Picture Format > Crop برش دهید.',
      'از یک Picture Style بسیار ملایم یا حاشیه باریک استفاده کرده و فایل Image_Crop_M5_10.pptx را بارگذاری نمایید.',
    ],
    expectedOutcomeDescription:
      'تصاویر تمیز، شارپ، هم‌اندازه و بدون هیچ‌گونه کشیدگی یا له شدن.',
    stepByStepProcedure: [
      'Insert > Pictures > This Device.',
      'برش تصویر با Picture Format > Crop > Aspect Ratio (مثل 16:9 یا 4:3).',
      'هم‌ترازی دو تصویر در یک ارتفاع واحد.',
    ],
    rubric: [
      { id: 'c1', label: 'حفظ نسبت ابعاد اصلی تصاویر (بدون کشیدگی)', maxPoints: 40, guidance: 'Aspect Ratio سالم.' },
      { id: 'c2', label: 'برش دقیق (Crop) و هم‌ارتفاعی در اسلاید ۲', maxPoints: 40, guidance: 'تراز دقیق.' },
      { id: 'c3', label: 'ظاهر شیک و ذخیره فایل', maxPoints: 20, guidance: 'نام دقیق.' },
    ],
  },
  {
    id: 'prac-m5-11',
    moduleId: 'presentation',
    title: 'آزمون عملی ۱۱: استفاده از لایه نیمه‌شفاف روی تصویر پس‌زمینه (Hero Overlay)',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'Microsoft PowerPoint',
    expectedFileName: 'Overlay_Hero_M5_11.pptx',
    acceptedExtensions: ['.pptx', '.ppt', '.pdf'],
    scenario:
      'وقتی متن سفید روی عکس پرجزئیات قرار می‌گیرد خوانایی از بین می‌رود. با قرار دادن یک مستطیل تیره نیمه‌شفاف بین عکس و متن این مشکل را حل کنید.',
    instructions: [
      'یک تصویر تمام‌صفحه روی اسلاید قرار دهید.',
      'یک مستطیل هم‌اندازه اسلاید روی آن کشیده، رنگ سرمه‌ای/مشکی بدون خط دور و Transparency 45% تا 60% تنظیم نمایید.',
      'تیتر سفید بزرگ و زیرعنوان را روی لایه Overlay قرار داده و ترتیب لایه‌ها را با Selection Pane کنترل کنید.',
      'فایل را با نام Overlay_Hero_M5_11.pptx ذخیره و بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'اسلاید جلد مدرن سینمایی با کنتراست بسیار عالی میان متن سفید و عکس پس‌زمینه.',
    stepByStepProcedure: [
      'درج عکس تمام‌صفحه > Send to Back.',
      'کشیدن Rectangle > Format Shape > Fill: Black / Transparency: 50% / Line: No Line.',
      'قرار دادن Text Box سفید در بالاترین لایه (Bring to Front).',
    ],
    rubric: [
      { id: 'c1', label: 'ترتیب صحیح لایه‌ها (عکس ← Overlay ← متن)', maxPoints: 40, guidance: 'کنترل در Selection Pane.' },
      { id: 'c2', label: 'تنظیم دقیق شفافیت و خوانایی بالای متن سفید', maxPoints: 45, guidance: 'کنتراست عالی.' },
      { id: 'c3', label: 'حذف حاشیه اضافی شکل و ذخیره فایل', maxPoints: 15, guidance: 'نام دقیق.' },
    ],
  },
  {
    id: 'prac-m5-12',
    moduleId: 'presentation',
    title: 'آزمون عملی ۱۲: طراحی کارت‌های اطلاعاتی سه‌گانه با Shapes، Align و Group',
    level: 'beginner',
    durationMinutes: 20,
    targetSoftware: 'Microsoft PowerPoint',
    expectedFileName: 'Info_Cards_M5_12.pptx',
    acceptedExtensions: ['.pptx', '.ppt', '.pdf'],
    scenario:
      'یک اسلاید معرفی «۳ مزیت اصلی دوره ICDL» بسازید که شامل ۳ کارت مستطیلی هم‌اندازه با فاصله کاملاً مساوی و تراز افقی دقیق باشد.',
    instructions: [
      'سه شکل مستطیل گردگوشه با ابعاد دقیقاً یکسان و سایه بسیار ملایم رسم کنید.',
      'درون هر کارت یک عنوان ضخیم، یک خط کوتاه جداکننده و یک توضیح دوسطری قرار دهید.',
      'هر سه کارت را انتخاب کرده، Align Top و Distribute Horizontally اعمال کنید تا فواصل دقیقاً برابر شود و محتوای هر کارت را Group نمایید.',
      'فایل را با نام Info_Cards_M5_12.pptx ذخیره و بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'اسلاید بسیار مرتب در سطح طراحی گرافیک حرفه‌ای با سه کارت هم‌تراز و هم‌فاصله.',
    stepByStepProcedure: [
      'ساخت کارت اول و کپی با Ctrl+D برای اطمینان از ابعاد یکسان.',
      'Shape Format > Align > Align Middle و Distribute Horizontally.',
      'گروه‌بندی اجزای هر کارت با Ctrl+G.',
    ],
    rubric: [
      { id: 'c1', label: 'یکدستی ابعاد هر ۳ کارت و حذف خط دور اضافی', maxPoints: 30, guidance: 'شیک و مدرن.' },
      { id: 'c2', label: 'اجرای واقعی Align و Distribute Horizontally', maxPoints: 40, guidance: 'فواصل کاملاً مساوی.' },
      { id: 'c3', label: 'گروه‌بندی تمیز (Group) و خوانایی متن', maxPoints: 30, guidance: 'نام دقیق.' },
    ],
  },
  {
    id: 'prac-m5-13',
    moduleId: 'presentation',
    title: 'آزمون عملی ۱۳: تبدیل بولت‌های متنی به دیاگرام حرفه‌ای SmartArt',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'Microsoft PowerPoint',
    expectedFileName: 'SmartArt_Process_M5_13.pptx',
    acceptedExtensions: ['.pptx', '.ppt', '.pdf'],
    scenario:
      'یک لیست ۴ مرحله‌ای متنی ساده را بدون تایپ مجدد با یک کلیک به نمودار فرایندی SmartArt (از راست به چپ) تبدیل کنید.',
    instructions: [
      'در اسلاید اول یک لیست ۴ موردی درباره چرخه یادگیری (مشاهده، تمرین، آزمون، گواهی) بنویسید.',
      'اسلاید را Duplicate کنید و در اسلاید دوم کادر متن را با Home > Convert to SmartArt به الگوی Process یا Cycle تبدیل نمایید.',
      'جهت SmartArt را Right to Left کرده و رنگ‌بندی هماهنگ با تم اعمال کنید.',
      'فایل را با نام SmartArt_Process_M5_13.pptx ذخیره و بارگذاری نمایید.',
    ],
    expectedOutcomeDescription:
      'مقایسه واضح اسلاید متنی قبل با دیاگرام بصری SmartArt راست‌به‌چپ.',
    stepByStepProcedure: [
      'راست‌کلیک روی متن لیست > Convert to SmartArt.',
      'SmartArt Design > Right to Left و Change Colors.',
      'حفظ سادگی و خوانایی متن درون شکل‌ها.',
    ],
    rubric: [
      { id: 'c1', label: 'تبدیل واقعی لیست به SmartArt', maxPoints: 45, guidance: 'قابل ویرایش از Text Pane.' },
      { id: 'c2', label: 'تنظیم جهت RTL و رنگ‌بندی هماهنگ', maxPoints: 35, guidance: 'خوانا.' },
      { id: 'c3', label: 'تکمیل هر دو اسلاید قبل و بعد', maxPoints: 20, guidance: 'مرتب.' },
    ],
  },
  {
    id: 'prac-m5-14',
    moduleId: 'presentation',
    title: 'آزمون عملی ۱۴: درج و قالب‌بندی جدول مقایسه‌ای در PowerPoint',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'Microsoft PowerPoint',
    expectedFileName: 'Slide_Table_M5_14.pptx',
    acceptedExtensions: ['.pptx', '.ppt', '.pdf'],
    scenario:
      'یک اسلاید مقایسه ۳ بسته آموزشی (پایه، کامل، سازمانی) در قالب جدول تمیز ۴ ستونی و ۵ سطری با خطوط افقی مینیمال طراحی کنید.',
    instructions: [
      'یک جدول ۴×۵ با Insert > Table درج کرده و جهت آن را RTL تنظیم نمایید.',
      'اطلاعات بسته‌ها را وارد کرده و همه سلول‌ها را از نظر عمودی وسط‌چین (Center Vertically) قرار دهید.',
      'خطوط عمودی اضافی را حذف یا کم‌رنگ کنید، سرستون را برجسته و عرض ستون‌ها را متعادل نمایید.',
      'فایل را با نام Slide_Table_M5_14.pptx ذخیره و بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'جدول مقایسه‌ای مدرن، خوانا و بدون شلوغی خطوط شبکه.',
    stepByStepProcedure: [
      'Insert > Table > انتخاب Banded Rows و Header Row در Table Design.',
      'تنظیم Table Direction: Right-to-Left.',
      'بزرگ کردن فونت به حداقل ۱۶–۱۸ pt برای نمایش خوب روی پرده.',
    ],
    rubric: [
      { id: 'c1', label: 'ساخت جدول ۴×۵ راست‌به‌چپ با تراز عمودی', maxPoints: 35, guidance: 'مرتب و متوازن.' },
      { id: 'c2', label: 'سادگی خطوط، رنگ‌بندی سرستون و کنتراست', maxPoints: 40, guidance: 'خوانایی بالا.' },
      { id: 'c3', label: 'سایز فونت مناسب اسلاید و ذخیره فایل', maxPoints: 25, guidance: 'نام دقیق.' },
    ],
  },
  {
    id: 'prac-m5-15',
    moduleId: 'presentation',
    title: 'آزمون عملی ۱۵: درج شماره اسلاید، تاریخ و Footer (به جز اسلاید جلد)',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'Microsoft PowerPoint',
    expectedFileName: 'Slide_Footers_M5_15.pptx',
    acceptedExtensions: ['.pptx', '.ppt', '.pdf'],
    scenario:
      'یک ارائه ۴ اسلایدی بسازید که روی اسلایدهای ۲ تا ۴ شماره اسلاید، تاریخ خودکار و عنوان ارائه در پاصفحه دیده شود، اما اسلاید ۱ (جلد) کاملاً تمیز بماند.',
    instructions: [
      'وارد Insert > Header & Footer شوید.',
      'تیک Date and time (Update automatically)، Slide number و Footer را بزنید و عنوان ارائه را در کادر Footer بنویسید.',
      'حتماً تیک Don’t show on title slide را فعال و روی Apply to All کلیک نمایید.',
      'فایل را با نام Slide_Footers_M5_15.pptx ذخیره و بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'نمایش یکپارچه اطلاعات پاصفحه تنها در اسلایدهای محتوا (۲ تا ۴) و جلد کاملاً خالی.',
    stepByStepProcedure: [
      'Insert > Header & Footer در تب Slide.',
      'تیک ۴ گزینه موردنظر شامل Don’t show on title slide.',
      'Apply to All و بررسی تک‌تک ۴ اسلاید.',
    ],
    rubric: [
      { id: 'c1', label: 'درج واقعی شماره اسلاید، تاریخ خودکار و Footer', maxPoints: 50, guidance: 'نه تایپ دستی.' },
      { id: 'c2', label: 'مخفی ماندن پاصفحه روی اسلاید جلد', maxPoints: 35, guidance: 'Don’t show on title slide.' },
      { id: 'c3', label: 'ظاهر متوازن و ذخیره صحیح', maxPoints: 15, guidance: 'نام دقیق.' },
    ],
  },
  {
    id: 'prac-m5-16',
    moduleId: 'presentation',
    title: 'آزمون عملی ۱۶: نوشتن یادداشت‌های سخنران (Speaker Notes) و چاپ Notes Pages',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'Microsoft PowerPoint',
    expectedFileName: 'Speaker_Notes_M5_16.pptx',
    acceptedExtensions: ['.pptx', '.pdf'],
    scenario:
      'برای یک ارائه ۴ اسلایدی، یادداشت‌های راهنمای اجرا (زمان‌بندی، نکات تأکیدی و مثال‌ها) را در پنل Speaker Notes بنویسید و خروجی چاپی Notes Pages بگیرید.',
    instructions: [
      'برای هر ۴ اسلاید حداقل ۳ خط یادداشت سخنران مفید در بخش Notes زیر اسلاید ثبت کنید.',
      'وارد View > Notes Page شوید و ظاهر چیدمان هر صفحه (تصویر اسلاید بالا + متن یادداشت پایین) را بررسی نمایید.',
      'ارائه را با نام Speaker_Notes_M5_16.pptx (یا PDF حالت Notes Pages) ذخیره و بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'ارائه آماده سخنرانی با یادداشت‌های کامل در تمام اسلایدها و تمیز بودن خود اسلایدها.',
    stepByStepProcedure: [
      'فعال‌سازی دکمه Notes در نوار وضعیت پایین PowerPoint.',
      'ثبت زمان تقریبی هر اسلاید در ابتدای یادداشت.',
      'بررسی در Print > Print Layout > Notes Pages.',
    ],
    rubric: [
      { id: 'c1', label: 'نگارش یادداشت سخنران مفید برای هر ۴ اسلاید', maxPoints: 50, guidance: 'زمان و نکات تکمیلی.' },
      { id: 'c2', label: 'خلاصه بودن متن روی خود اسلایدها', maxPoints: 30, guidance: 'پرهیز از کپی متن Notes روی اسلاید.' },
      { id: 'c3', label: 'بررسی نمای Notes Page و ذخیره فایل', maxPoints: 20, guidance: 'تمیز.' },
    ],
  },
  {
    id: 'prac-m5-17',
    moduleId: 'presentation',
    title: 'آزمون عملی ۱۷: تنظیم گذارهای یکپارچه اسلایدها (Transitions) و سرعت اجرا',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'Microsoft PowerPoint',
    expectedFileName: 'Transitions_M5_17.pptx',
    acceptedExtensions: ['.pptx', '.ppt', '.pdf'],
    scenario:
      'برای یک ارائه ۵ اسلایدی، گذارهای حرفه‌ای و یکنواخت (بدون جلوه‌های حواس‌پرت‌کن و طولانی) تنظیم کنید.',
    instructions: [
      'یک گذار حرفه‌ای ملایم مثل Fade یا Push انتخاب کرده و Duration را روی 0.50 تا 0.75 ثانیه تنظیم نمایید.',
      'از Effect Options جهت حرکت مناسب (برای RTL از راست به چپ) را انتخاب کرده و Apply To All را بزنید.',
      'از اضافه کردن صدای آزاردهنده (Sound: No Sound) پرهیز کرده و فایل Transitions_M5_17.pptx را بارگذاری نمایید.',
    ],
    expectedOutcomeDescription:
      'گذار یکدست، سریع و حرفه‌ای بین تمام ۵ اسلاید در اجرای Slide Show.',
    stepByStepProcedure: [
      'تب Transitions > انتخاب Fade یا Push.',
      'تنظیم Duration و Effect Options (From Right).',
      'کلیک روی Apply To All و تست با F5.',
    ],
    rubric: [
      { id: 'c1', label: 'انتخاب گذار حرفه‌ای و یکدست روی کل اسلایدها', maxPoints: 45, guidance: 'آیکون ستاره کنار تمام اسلایدها.' },
      { id: 'c2', label: 'سرعت استاندارد (۰.۵ تا ۱ ثانیه) و عدم وجود Sound مزاحم', maxPoints: 35, guidance: 'روان و غیرکسل‌کننده.' },
      { id: 'c3', label: 'جهت حرکت منطقی RTL و ذخیره فایل', maxPoints: 20, guidance: 'تست با F5.' },
    ],
  },
  {
    id: 'prac-m5-18',
    moduleId: 'presentation',
    title: 'آزمون عملی ۱۸: خروجی جزوه چاپی (Handouts: 3 Slides per Page) به PDF',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'Microsoft PowerPoint',
    expectedFileName: 'Handouts_M5_18.pdf',
    acceptedExtensions: ['.pdf', '.pptx'],
    scenario:
      'پیش از شروع کارگاه آموزشی می‌خواهید یک فایل PDF جزوه شرکت‌کنندگان بسازید که در هر صفحه ۳ اسلاید در کنار خطوط یادداشت‌برداری چاپ شود.',
    instructions: [
      'یک ارائه ۶ اسلایدی آماده داشته باشید.',
      'وارد File > Print شوید و در قسمت Slides گزینه Handouts > 3 Slides را انتخاب نمایید (تا خطوط یادداشت سمت راست/چپ ایجاد شوند).',
      'مقصد چاپ را Microsoft Print to PDF بگذارید و خروجی ۲ صفحه‌ای با نام Handouts_M5_18.pdf ذخیره و بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'فایل PDF دوصفحه‌ای مرتب شامل ۳ اسلاید در هر صفحه به همراه خطوط یادداشت‌برداری.',
    stepByStepProcedure: [
      'Ctrl+P > Full Page Slides > تغییر به 3 Slides.',
      'بررسی Frame Slides برای واضح بودن کادر هر اسلاید.',
      'ذخیره به PDF و کنترل باز شدن سالم.',
    ],
    rubric: [
      { id: 'c1', label: 'خروجی دقیق ۳ اسلاید در هر صفحه با خطوط یادداشت', maxPoints: 50, guidance: 'در دقیقاً ۲ صفحه برای ۶ اسلاید.' },
      { id: 'c2', label: 'کیفیت و خوانایی متون فارسی داخل اسلایدها', maxPoints: 30, guidance: 'کادر واضح دور هر اسلاید.' },
      { id: 'c3', label: 'نام‌گذاری دقیق فایل PDF', maxPoints: 20, guidance: 'Handouts_M5_18.pdf.' },
    ],
  },
  {
    id: 'prac-m5-19',
    moduleId: 'presentation',
    title: 'آزمون عملی ۱۹: کاربرد سه دسته انیمیشن (Entrance، Emphasis، Exit)',
    level: 'intermediate',
    durationMinutes: 20,
    targetSoftware: 'Microsoft PowerPoint',
    expectedFileName: 'Animation_Types_M5_19.pptx',
    acceptedExtensions: ['.pptx', '.ppt'],
    scenario:
      'یک اسلاید آموزشی بسازید که تفاوت سه دسته انیمیشن (ورودی سبز، تأکیدی زرد و خروجی قرمز) را روی یک شیء به‌طور عملی نشان دهد.',
    instructions: [
      'با استفاده از Add Animation (نه جایگزینی مستقیم!) روی یک شکل یا تصویر، ابتدا یک انیمیشن Entrance (سبز)، سپس Emphasis (زرد - Pulse) و در پایان Exit (قرمز) قرار دهید.',
      'روی هر سه انیمیشن برچسب توضیحی کوتاه بگذارید.',
      'پنل Animation Pane را باز کرده و مطمئن شوید هر سه انیمیشن به ترتیب صحیح لیست شده‌اند.',
      'فایل را با نام Animation_Types_M5_19.pptx ذخیره و بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'اجرای زنجیره‌ای ورود ← تأکید ← خروج روی یک شیء واحد با استفاده از Add Animation.',
    stepByStepProcedure: [
      'انتخاب شکل ← Animations > انتخاب یک Entrance.',
      'کلیک روی Add Animation > انتخاب Emphasis و دوباره Add Animation > Exit.',
      'باز کردن Animation Pane و تست اجرا با F5.',
    ],
    rubric: [
      { id: 'c1', label: 'استفاده صحیح از Add Animation برای افزودن هم‌زمان ۳ اثر', maxPoints: 50, guidance: 'عدم حذف اثر قبلی.' },
      { id: 'c2', label: 'حضور دقیق هر سه رنگ سبز، زرد و قرمز در Animation Pane', maxPoints: 35, guidance: 'ترتیب درست.' },
      { id: 'c3', label: 'روانی اجرا و ذخیره صحیح', maxPoints: 15, guidance: 'نام دقیق.' },
    ],
  },
  {
    id: 'prac-m5-20',
    moduleId: 'presentation',
    title: 'آزمون عملی ۲۰: زمان‌بندی خودکار با Animation Pane (With/After Previous)',
    level: 'intermediate',
    durationMinutes: 20,
    targetSoftware: 'Microsoft PowerPoint',
    expectedFileName: 'Animation_Timing_M5_20.pptx',
    acceptedExtensions: ['.pptx', '.ppt'],
    scenario:
      'یک اسلاید معرفی ۴ مرحله بسازید که بدون نیاز به کلیک مداوم، تیتر و ۴ مرحله با تأخیر نیم‌ثانیه‌ای منظم یکی پس از دیگری نمایش داده شوند.',
    instructions: [
      'یک تیتر و ۴ کارت/آیتم متنی ایجاد کنید.',
      'برای تیتر حالت Start: With Previous و برای ۴ آیتم بعدی Start: After Previous با Delay: 0.3s یا 0.5s تنظیم نمایید.',
      'در Animation Pane نوارهای زمانی را طوری تنظیم کنید که کل سکانس در حدود ۳–۴ ثانیه تمام شود.',
      'فایل را با نام Animation_Timing_M5_20.pptx ذخیره و بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'پخش خودکار و هماهنگ انیمیشن‌ها در طول زمان‌بندی استاندارد بدون کلیک اضافه.',
    stepByStepProcedure: [
      'Animations > باز کردن Animation Pane.',
      'تنظیم Start روی After Previous برای مراحل ۲ تا ۴ و افزودن Delay.',
      'اجرا با F5 و اندازه‌گیری زمان کل.',
    ],
    rubric: [
      { id: 'c1', label: 'کاربرد صحیح With Previous و After Previous', maxPoints: 45, guidance: 'عدم نیاز به کلیک بین مراحل.' },
      { id: 'c2', label: 'زمان‌بندی روان و متوازن کل سکانس (۳–۵ ثانیه)', maxPoints: 35, guidance: 'نه خیلی کند، نه ناگهانی.' },
      { id: 'c3', label: 'نظم گرافیکی و ذخیره سالم', maxPoints: 20, guidance: 'نام دقیق.' },
    ],
  },
  {
    id: 'prac-m5-21',
    moduleId: 'presentation',
    title: 'آزمون عملی ۲۱: انیمیشن مسیر حرکتی (Motion Path) روی دیاگرام ساده',
    level: 'intermediate',
    durationMinutes: 20,
    targetSoftware: 'Microsoft PowerPoint',
    expectedFileName: 'Motion_Path_M5_21.pptx',
    acceptedExtensions: ['.pptx', '.ppt'],
    scenario:
      'برای نمایش حرکت یک بسته از «انبار» به «مشتری» در یک اسلاید لجستیک، از انیمیشن Motion Path (Custom Path یا Line) استفاده نمایید.',
    instructions: [
      'دو ایستگاه («مبدأ» سمت راست و «مقصد» سمت چپ) با شکل و متن بسازید.',
      'یک آیکون/شکل کوچک (مثلاً دایره یا پیکان) ایجاد کرده و Animations > More Motion Paths > Lines یا Custom Path را اعمال نمایید.',
      'نقطه شروع و پایان مسیر را دقیقاً روی مرکز مبدأ و مقصد قرار دهید و Smooth Start/End را تنظیم کنید.',
      'فایل را با نام Motion_Path_M5_21.pptx ذخیره و بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'حرکت دقیق و نرم شیء از نقطه مبدأ تا مقصد در نمای Slide Show.',
    stepByStepProcedure: [
      'درج شکل متحرک > Animations > Motion Paths > Line.',
      'کشیدن نقطه قرمز انتهای مسیر تا روی آیکون مقصد.',
      'Effect Options > Smooth Start و Smooth End.',
    ],
    rubric: [
      { id: 'c1', label: 'اجرای واقعی انیمیشن Motion Path', maxPoints: 45, guidance: 'نقطه سبز و قرمز درست.' },
      { id: 'c2', label: 'انطباق دقیق نقطه شروع و پایان بر مبدأ و مقصد', maxPoints: 35, guidance: 'تست در F5.' },
      { id: 'c3', label: 'ظاهر تمیز اسلاید و نام فایل', maxPoints: 20, guidance: 'نام دقیق.' },
    ],
  },
  {
    id: 'prac-m5-22',
    moduleId: 'presentation',
    title: 'آزمون عملی ۲۲: درج و برجسته‌سازی داده‌های نمودار ستونی در اسلاید',
    level: 'intermediate',
    durationMinutes: 20,
    targetSoftware: 'Microsoft PowerPoint',
    expectedFileName: 'Chart_Story_M5_22.pptx',
    acceptedExtensions: ['.pptx', '.ppt', '.pdf'],
    scenario:
      'به جای نمایش یک جدول عددی خسته‌کننده، رشد فروش ۴ فصل را با یک نمودار ستونی بسازید که ستون بهترین فصل با رنگ متمایز (Callout) برجسته شده باشد.',
    instructions: [
      'از Insert > Chart یک Clustered Column Chart با داده‌های ۴ فصل (بهار تا زمستان) درج نمایید.',
      'عنوان اسلاید را نتیجه‌محور بنویسید (مثلاً «فصل پاییز با رشد ۳۵٪ رکورد فروش را شکست»).',
      'فقط ستون پاییز را دوبار انتخاب کرده و رنگ آن را متمایز (سبز یا آبی پررنگ) و بقیه را خاکستری روشن کنید و Data Labels را فعال نمایید.',
      'فایل را با نام Chart_Story_M5_22.pptx ذخیره و بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'نمودار داستانی حرفه‌ای (Data Storytelling) که پیام اصلی در ۲ ثانیه فهمیده می‌شود.',
    stepByStepProcedure: [
      'Insert > Chart > Column > ویرایش ۴ ردیف فصل.',
      'کلیک اول روی سری، کلیک دوم فقط روی ستون هدف برای تغییر Fill Color آن.',
      'حذف Gridlines اضافه و روشن کردن Data Labels.',
    ],
    rubric: [
      { id: 'c1', label: 'نمودار واقعی PowerPoint با داده‌های ۴ فصل', maxPoints: 35, guidance: 'قابل ویرایش در Excel.' },
      { id: 'c2', label: 'تکنیک برجسته‌سازی یک ستون کلیدی (Focus Color)', maxPoints: 40, guidance: 'تمایز واضح.' },
      { id: 'c3', label: 'عنوان نتیجه‌محور و حذف شلوغی محورها', maxPoints: 25, guidance: 'Data Labels واضح.' },
    ],
  },
  {
    id: 'prac-m5-23',
    moduleId: 'presentation',
    title: 'آزمون عملی ۲۳: نمودار دایره‌ای سهم بازار با درصد و جدا کردن برش (Explode Slice)',
    level: 'intermediate',
    durationMinutes: 20,
    targetSoftware: 'Microsoft PowerPoint',
    expectedFileName: 'Pie_Slide_M5_23.pptx',
    acceptedExtensions: ['.pptx', '.ppt', '.pdf'],
    scenario:
      'سهم ۴ رقیب در بازار آموزشی را روی یک اسلاید شفاف با نمودار Doughnut/Pie نشان دهید و سهم شرکت خود را با بیرون کشیدن برش برجسته کنید.',
    instructions: [
      'یک نمودار Pie یا Doughnut با دقیقاً ۴ بخش (جمع ۱۰۰٪) درج نمایید.',
      'بخش اول (سهم شرکت خودتان) را انتخاب کرده و اندکی به بیرون بکشید (Point Explosion).',
      'برچسب Category Name و Percentage را مستقیماً روی یا کنار برش‌ها نمایش دهید و Legend تکراری را حذف نمایید.',
      'فایل را با نام Pie_Slide_M5_23.pptx ذخیره و بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'نمودار سهم بازار تمیز و فوری بدون نیاز به رفت‌وبرگشت چشم بین Legend و برش‌ها.',
    stepByStepProcedure: [
      'Insert > Chart > Pie یا Doughnut.',
      'Format Data Series / Point > تنظیم Angle و Explosion حدود ۱۰٪.',
      'تنظیم Data Labels > More Options > Category Name + Percentage.',
    ],
    rubric: [
      { id: 'c1', label: 'درج صحیح Pie/Doughnut با ۴ دسته منطقی', maxPoints: 35, guidance: 'مجموع ۱۰۰٪.' },
      { id: 'c2', label: 'جدا کردن برش اصلی و حذف Legend تکراری', maxPoints: 35, guidance: 'برچسب مستقیم.' },
      { id: 'c3', label: 'پالت رنگ متوازن و خوانا', maxPoints: 30, guidance: 'زیبا.' },
    ],
  },
  {
    id: 'prac-m5-24',
    moduleId: 'presentation',
    title: 'آزمون عملی ۲۴: درج صدا و ویدیو (Media) با تنظیم Trim و پخش خودکار',
    level: 'intermediate',
    durationMinutes: 20,
    targetSoftware: 'Microsoft PowerPoint',
    expectedFileName: 'Media_Slide_M5_24.pptx',
    acceptedExtensions: ['.pptx', '.pdf'],
    scenario:
      'یک اسلاید معرفی چندرسانه‌ای بسازید که دارای یک فایل ویدیویی یا صوتی کوتاه برش‌خورده (Trim) و تنظیمات پخش کنترل‌شده باشد.',
    instructions: [
      'یک کلیپ کوتاه صوتی یا ویدیویی سبک (یا تنظیمات مستندشده در صورت نبود فایل رسانه) را با Insert > Video/Audio وارد نمایید.',
      'در تب Playback گزینه Trim Video/Audio را بررسی کرده و شروع پخش را روی In Click Sequence یا Automatically تنظیم کنید.',
      'در صورت استفاده از موسیقی پس‌زمینه، تیک Play Across Slides و Hide During Show را مستند یا فعال نمایید.',
      'فایل را با نام Media_Slide_M5_24.pptx ذخیره و بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'اسلاید چندرسانه‌ای تنظیم‌شده با آیکون مخفی حین اجرا و برش دقیق بازه زمانی.',
    stepByStepProcedure: [
      'Insert > Audio / Video > Audio on My PC یا Video on My PC.',
      'Playback > Trim Audio/Video و تنظیم Volume روی Medium.',
      'تیک Hide During Show برای آیکون صوت.',
    ],
    rubric: [
      { id: 'c1', label: 'درج صحیح رسانه یا تنظیم مستند Playback', maxPoints: 40, guidance: 'پشتیبانی آفلاین (Embed).' },
      { id: 'c2', label: 'تنظیم Trim، Volume و حالت Start', maxPoints: 35, guidance: 'دقیق.' },
      { id: 'c3', label: 'فعال‌سازی Hide During Show و کنترل حجم فایل', maxPoints: 25, guidance: 'عدم سنگینی بی‌مورد.' },
    ],
  },
  {
    id: 'prac-m5-25',
    moduleId: 'presentation',
    title: 'آزمون عملی ۲۵: درج لینک‌های بیرونی (Web) و ایمیل (mailto:) روی متون و آیکون‌ها',
    level: 'intermediate',
    durationMinutes: 15,
    targetSoftware: 'Microsoft PowerPoint',
    expectedFileName: 'Web_Hyperlinks_M5_25.pptx',
    acceptedExtensions: ['.pptx', '.pdf'],
    scenario:
      'اسلاید پایانی «ارتباط با ما» را با لینک‌های قابل کلیک به وب‌سایت رسمی، ایمیل مستقیم و شماره اسلاید فهرست مجهز کنید.',
    instructions: [
      'روی عنوان وب‌سایت یک Hyperlink به یک نشانی HTTPS معتبر با ScreenTip راهنما درج نمایید.',
      'روی آیکون یا دکمه «ارسال ایمیل» یک لینک Email Address (mailto:) همراه با Subject پیش‌فرض تنظیم کنید.',
      'یک دکمه «بازگشت به صفحه اول» با پیوند داخلی به Slide 1 بسازید و رنگ لینک‌ها را هماهنگ با تم اصلاح نمایید.',
      'فایل را با نام Web_Hyperlinks_M5_25.pptx ذخیره و بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'اسلاید تماس حرفه‌ای با سه نوع پیوند فعال (Web، Email و Internal Slide).',
    stepByStepProcedure: [
      'انتخاب شکل/متن > Ctrl+K.',
      'تست تب‌های Existing File or Web Page، Place in This Document و E-mail Address.',
      'آزمایش تمام پیوندها در نمای F5.',
    ],
    rubric: [
      { id: 'c1', label: 'پیوند وب HTTPS همراه با ScreenTip', maxPoints: 35, guidance: 'نمایش مرتب متن.' },
      { id: 'c2', label: 'پیوند mailto: با موضوع پیش‌فرض', maxPoints: 35, guidance: 'ساختار صحیح.' },
      { id: 'c3', label: 'پیوند داخلی به اسلاید اول و ظاهر حرفه‌ای', maxPoints: 30, guidance: 'فعال در F5.' },
    ],
  },
  {
    id: 'prac-m5-26',
    moduleId: 'presentation',
    title: 'آزمون عملی ۲۶: ساخت منوی ناوبری با Action Buttons استاندارد',
    level: 'intermediate',
    durationMinutes: 20,
    targetSoftware: 'Microsoft PowerPoint',
    expectedFileName: 'Action_Buttons_M5_26.pptx',
    acceptedExtensions: ['.pptx', '.ppt'],
    scenario:
      'یک ارائه ۵ اسلایدی آموزشی بسازید که در پایین اسلایدهای داخلی دکمه‌های گرافیکی آماده (Home، Previous، Next) قرار دارد و بدون صفحه‌کلید قابل حرکت است.',
    instructions: [
      'از مسیر Insert > Shapes > Action Buttons دکمه‌های Back/Previous، Home و Forward/Next را درج نمایید.',
      'اطمینان حاصل کنید Action Setting هر دکمه دقیقاً به اسلاید قبلی، اول و بعدی متصل است.',
      'اندازه و رنگ هر سه دکمه را یکدست و ظریف در گوشه پایین اسلاید تنظیم و در اسلایدهای ۲ تا ۵ کپی کنید.',
      'فایل را با نام Action_Buttons_M5_26.pptx ذخیره و بارگذاری نمایید.',
    ],
    expectedOutcomeDescription:
      'ناوبری تمام‌کلیکی روان و بدون خطا میان تمام اسلایدهای ارائه.',
    stepByStepProcedure: [
      'Insert > Shapes > گروه Action Buttons در پایین منو.',
      'تنظیم Hyperlink to در پنجره Action Settings.',
      'کپی دکمه‌ها با Align Bottom و تست در F5.',
    ],
    rubric: [
      { id: 'c1', label: 'درج صحیح ۳ نوع Action Button استاندارد', maxPoints: 40, guidance: 'Home، Prev، Next.' },
      { id: 'c2', label: 'عملکرد درست هر سه دکمه در کل اسلایدها', maxPoints: 40, guidance: 'آزمایش‌شده با F5.' },
      { id: 'c3', label: 'طراحی مینیمال و یکدست دکمه‌ها', maxPoints: 20, guidance: 'مزاحم محتوا نباشند.' },
    ],
  },
  {
    id: 'prac-m5-27',
    moduleId: 'presentation',
    title: 'آزمون عملی ۲۷: سازمان‌دهی ارائه بزرگ با Sections (بخش‌بندی)',
    level: 'intermediate',
    durationMinutes: 15,
    targetSoftware: 'Microsoft PowerPoint',
    expectedFileName: 'Sections_Org_M5_27.pptx',
    acceptedExtensions: ['.pptx', '.ppt'],
    scenario:
      'یک ارائه ۹ اسلایدی را در ۳ بخش منطقی («مقدمه»، «تحلیل داده‌ها» و «جمع‌بندی و برنامه اقدام») دسته‌بندی کنید تا مدیریت و جابه‌جایی دسته‌ای آن‌ها آسان شود.',
    instructions: [
      '۹ اسلاید ساده با عنوان مشخص بسازید.',
      'پیش از اسلاید ۱، اسلاید ۴ و اسلاید ۷ از Home > Section > Add Section سه بخش با نام‌های فارسی بسازید.',
      'در نمای Slide Sorter بخش‌ها را بررسی و در صورت نیاز بخش میانی را با Collapse جمع کنید.',
      'فایل را با نام Sections_Org_M5_27.pptx ذخیره و بارگذاری نمایید.',
    ],
    expectedOutcomeDescription:
      'ارائه منظم و ساختاری در ۳ Section قابل جمع‌کردن و جابه‌جایی گروهی.',
    stepByStepProcedure: [
      'راست‌کلیک بین دو اسلاید در پنل کوچک > Add Section.',
      'تغییر نام بخش با Rename Section.',
      'بررسی در View > Slide Sorter و ذخیره.',
    ],
    rubric: [
      { id: 'c1', label: 'ایجاد دقیق ۳ Section با نام‌گذاری معنادار', maxPoints: 50, guidance: 'اسلایدهای ۱-۳، ۴-۶ و ۷-۹.' },
      { id: 'c2', label: 'تنظیم عنوان‌های متناسب برای ۹ اسلاید', maxPoints: 30, guidance: 'یکپارچگی موضوعی.' },
      { id: 'c3', label: 'ذخیره سالم .pptx', maxPoints: 20, guidance: 'نام دقیق.' },
    ],
  },
  {
    id: 'prac-m5-28',
    moduleId: 'presentation',
    title: 'آزمون عملی ۲۸: بازبینی ساختار و زمان ارائه در نمای Slide Sorter',
    level: 'intermediate',
    durationMinutes: 15,
    targetSoftware: 'Microsoft PowerPoint',
    expectedFileName: 'Slide_Sorter_M5_28.pptx',
    acceptedExtensions: ['.pptx', '.ppt'],
    scenario:
      'یک ارائه ۷ اسلایدی را از نمای کلی Slide Sorter بررسی کنید، یکدستی بصری رنگ‌ها و ترتیب داستان را اصلاح و زمان نمایش خودکار اسلایدها را برای یک مرور سریع تنظیم نمایید.',
    instructions: [
      '۷ اسلاید شامل مقدمه، بدنه و پایان بسازید.',
      'وارد View > Slide Sorter شوید و اسلایدهای نامرتب را جابه‌جا کنید تا جریان منطقی شکل گیرد.',
      'در تب Transitions > Advance Slide مدت 4 ثانیه را برای ۳ اسلاید اول تست و در کل فایل ذخیره کنید.',
      'فایل را با نام Slide_Sorter_M5_28.pptx ذخیره و بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'ارائه ۷ اسلایدی خوش‌ساخت با ریتم مناسب و ثبت زمان‌های Advance Slide.',
    stepByStepProcedure: [
      'View > Slide Sorter (دید کلی تمام اسلایدها کنار هم).',
      'جابه‌جایی آسان اسلایدها و حذف ناهماهنگی‌های بصری.',
      'Transitions > Advance Slide > تیک After و ثبت زمان.',
    ],
    rubric: [
      { id: 'c1', label: 'جریان منطقی و یکدستی بصری کل ۷ اسلاید', maxPoints: 45, guidance: 'قابل مشاهده در Slide Sorter.' },
      { id: 'c2', label: 'تنظیم واقعی Advance Slide در ۳ اسلاید', maxPoints: 35, guidance: 'ثبت زمان زیر اسلایدها.' },
      { id: 'c3', label: 'ذخیره صحیح .pptx', maxPoints: 20, guidance: 'نام دقیق.' },
    ],
  },
  {
    id: 'prac-m5-29',
    moduleId: 'presentation',
    title: 'آزمون عملی ۲۹: استفاده از ابزارهای Presenter View و تنظیمات نمایشگر دوم',
    level: 'intermediate',
    durationMinutes: 15,
    targetSoftware: 'Microsoft PowerPoint',
    expectedFileName: 'Presenter_Guide_M5_29.pptx',
    acceptedExtensions: ['.pptx', '.pdf'],
    scenario:
      'آماده‌سازی یک ارائه برای سخنرانی واقعی در سالن همایش که روی لپ‌تاپ سخنران یادداشت‌ها و اسلاید بعدی و روی پرده فقط اسلاید فعلی نمایش داده شود.',
    instructions: [
      'وارد تب Slide Show شوید و گزینه Use Presenter View را فعال نمایید.',
      'یک اسلاید راهنما درباره کلیدهای میانبر اجرای حرفه‌ای (B = صفحه سیاه، W = صفحه سفید، Ctrl+P = قلم، Ctrl+L = لیزر، Esc = خروج، پرش با عدد اسلاید + Enter) بسازید.',
      'ارائه را با حداقل ۴ اسلاید و یادداشت سخنران کامل کرده و فایل Presenter_Guide_M5_29.pptx را بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'ارائه مجهز به تنظیمات Presenter View و چک‌لیست کامل میانبرهای سخنرانی زنده.',
    stepByStepProcedure: [
      'Slide Show > تیک Use Presenter View (تست با Alt+F5).',
      'ثبت ۶ میانبر کلیدی اجرا در یک اسلاید مرتب.',
      'تکمیل یادداشت‌های کوتاه در Notes و ذخیره.',
    ],
    rubric: [
      { id: 'c1', label: 'دقت ۶ کلید میانبر اجرای زنده Slide Show', maxPoints: 45, guidance: 'B، W، Ctrl+P، Ctrl+L، شماره+Enter، Esc.' },
      { id: 'c2', label: 'تنظیم Presenter View و درج Notes', maxPoints: 35, guidance: 'عملی.' },
      { id: 'c3', label: 'زیبایی اسلاید راهنما و نام فایل', maxPoints: 20, guidance: 'نام دقیق.' },
    ],
  },
  {
    id: 'prac-m5-30',
    moduleId: 'presentation',
    title: 'آزمون عملی ۳۰: ماسک کردن تصویر داخل اشکال هندسی (Crop to Shape)',
    level: 'intermediate',
    durationMinutes: 15,
    targetSoftware: 'Microsoft PowerPoint',
    expectedFileName: 'Shape_Mask_M5_30.pptx',
    acceptedExtensions: ['.pptx', '.pdf'],
    scenario:
      'یک اسلاید «معرفی اعضای تیم» با سه عکس پرسنلی دایره‌ای (یا شش‌ضلعی) هم‌اندازه بسازید تا ظاهری کاملاً یکدست و مدرن داشته باشد.',
    instructions: [
      'سه تصویر نمونه را روی اسلاید وارد کنید.',
      'ابتدا هر تصویر را با Crop > Aspect Ratio > 1:1 مربع کنید تا دایره کاملاً گرد شود (نه بیضی!).',
      'سپس از Crop > Crop to Shape شکل دایره (Oval) را اعمال و زیر هر عکس نام و سمت عضو تیم را تراز نمایید.',
      'فایل را با نام Shape_Mask_M5_30.pptx ذخیره و بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'اسلاید تیم بسیار حرفه‌ای با سه قاب دایره‌ای دقیق و هم‌اندازه.',
    stepByStepProcedure: [
      'Picture Format > Crop > Aspect Ratio > 1:1.',
      'Picture Format > Crop > Crop to Shape > Oval.',
      'هم‌ترازی نام‌ها و سمت‌ها در زیر هر دایره.',
    ],
    rubric: [
      { id: 'c1', label: 'دایره کامل (مربع کردن ۱:۱ پیش از Oval)', maxPoints: 45, guidance: 'بدون بیضی شدن.' },
      { id: 'c2', label: 'هم‌اندازه و هم‌فاصله بودن ۳ عضو تیم', maxPoints: 35, guidance: 'Align & Distribute.' },
      { id: 'c3', label: 'تایپوگرافی تمیز نام و سمت', maxPoints: 20, guidance: 'خوانا.' },
    ],
  },
  {
    id: 'prac-m5-31',
    moduleId: 'presentation',
    title: 'آزمون عملی ۳۱: همسان‌سازی رنگ برند با ابزار قطره‌چکان (Eyedropper)',
    level: 'intermediate',
    durationMinutes: 15,
    targetSoftware: 'Microsoft PowerPoint',
    expectedFileName: 'Brand_Eyedropper_M5_31.pptx',
    acceptedExtensions: ['.pptx', '.pdf'],
    scenario:
      'یک لوگو یا تصویر اصلی در اسلاید دارید و می‌خواهید رنگ تیترها، کادرها و نمودارها دقیقاً از رنگ‌های واقعی داخل همان تصویر استخراج شوند.',
    instructions: [
      'یک تصویر رنگی با ۲–۳ رنگ غالب روی اسلاید ۱ قرار دهید.',
      'سه مربع کوچک «پالت رنگ برند» بسازید و هرکدام را با ابزار Shape Fill > Eyedropper از روی تصویر رنگ‌آمیزی کنید.',
      'در اسلاید دوم تیتر، نوار تزئینی و بولت‌ها را دقیقاً با همان پالت استخراج‌شده طراحی کرده و فایل Brand_Eyedropper_M5_31.pptx را بارگذاری نمایید.',
    ],
    expectedOutcomeDescription:
      'هماهنگی رنگی ۱۰۰٪ حرفه‌ای میان عکس، تیترها و اشکال گرافیکی.',
    stepByStepProcedure: [
      'انتخاب شکل > Shape Fill > Eyedropper > کلیک روی پیکسل رنگ داخل تصویر.',
      'استفاده از رنگ‌های اخیر (Recent Colors) در اسلاید دوم.',
      'کنترل کنتراست کافی برای متن روی رنگ برند.',
    ],
    rubric: [
      { id: 'c1', label: 'استخراج واقعی ۳ رنگ هماهنگ از تصویر با Eyedropper', maxPoints: 45, guidance: 'ثبت پالت نمونه.' },
      { id: 'c2', label: 'کاربرد یکپارچه پالت در اسلاید دوم', maxPoints: 35, guidance: 'هارمونی بصری.' },
      { id: 'c3', label: 'کنتراست و خوانایی کامل', maxPoints: 20, guidance: 'نام دقیق.' },
    ],
  },
  {
    id: 'prac-m5-32',
    moduleId: 'presentation',
    title: 'آزمون عملی ۳۲: ساخت گرافیک سفارشی با Merge Shapes (Union / Subtract / Intersect)',
    level: 'intermediate',
    durationMinutes: 20,
    targetSoftware: 'Microsoft PowerPoint',
    expectedFileName: 'Merge_Shapes_M5_32.pptx',
    acceptedExtensions: ['.pptx', '.pdf'],
    scenario:
      'به کمک عملیات ترکیب اشکال (Boolean Shapes) در PowerPoint، سه شکل خلاقانه اختصاصی (مثلاً یک قاب تصویر هلالی یا آیکون ترکیبی و یک شکل برش‌خورده) بسازید.',
    instructions: [
      'یک اسلاید شامل ۳ نمونه واقعی ایجاد نمایید: یکی با Union (ادغام)، یکی با Subtract (کم کردن) و یکی با Fragment یا Intersect (اشتراک).',
      'زیر هر شکل نام عملیات به‌کاررفته و کاربرد آن در طراحی اسلاید را بنویسید.',
      'فایل را با نام Merge_Shapes_M5_32.pptx ذخیره و بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'ساخت اشکال برداری اختصاصی بدون نیاز به Photoshop یا Illustrator.',
    stepByStepProcedure: [
      'کشیدن دو شکل روی هم و انتخاب هر دو با Shift.',
      'Shape Format > Merge Shapes > Union / Subtract / Intersect.',
      'تأیید تبدیل دو شکل به یک شکل برداری واحد.',
    ],
    rubric: [
      { id: 'c1', label: 'اجرای دقیق هر ۳ عملیات Union، Subtract و Intersect', maxPoints: 60, guidance: 'اشکال نهایی واقعی باشند.' },
      { id: 'c2', label: 'خلاقیت و نظم چیدمان بر روی اسلاید', maxPoints: 25, guidance: 'تراز دقیق.' },
      { id: 'c3', label: 'برچسب‌گذاری واضح و ذخیره فایل', maxPoints: 15, guidance: 'نام دقیق.' },
    ],
  },
  {
    id: 'prac-m5-33',
    moduleId: 'presentation',
    title: 'آزمون عملی ۳۳: طراحی اسلاید خط زمانی (Timeline) افقی ۵ مرحله‌ای',
    level: 'intermediate',
    durationMinutes: 20,
    targetSoftware: 'Microsoft PowerPoint',
    expectedFileName: 'Timeline_M5_33.pptx',
    acceptedExtensions: ['.pptx', '.pdf'],
    scenario:
      'تاریخچه و نقشه راه یک پروژه در ۵ نقطه زمانی (مثلاً ۱۴۰۱ تا ۱۴۰۵ یا ماه‌های ۱ تا ۵) را به‌صورت یک Timeline افقی جذاب از راست به چپ طراحی کنید.',
    instructions: [
      'یک خط مرکزی افقی با ۵ دایره هم‌فاصله روی آن بکشید.',
      'متون توضیحی هر نقطه را به‌صورت یکی در میان (بالا و پایین خط مرکزی) قرار دهید تا فضای تنفس کافی وجود داشته باشد.',
      'شروع زمان از سمت راست (استاندارد فارسی) باشد و برای نقاط انیمیشن ورود ترتیبی بگذارید.',
      'فایل را با نام Timeline_M5_33.pptx ذخیره و بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'نقشه راه بسیار خوانا و متقارن با ترتیب زمانی درست فارسی.',
    stepByStepProcedure: [
      'کشیدن خط صاف با Shift + Line.',
      'ایجاد ۵ دایره شماره‌دار و توزیع افقی مساوی.',
      'قرار دادن برچسب‌ها متناوباً بالا و پایین و اتصال با خطوط نازک.',
    ],
    rubric: [
      { id: 'c1', label: 'تراز خط مرکزی و فاصله برابر ۵ نقطه زمانی', maxPoints: 40, guidance: 'تقارن عالی.' },
      { id: 'c2', label: 'ترتیب صحیح زمانی RTL و چیدمان بالا/پایین', maxPoints: 35, guidance: 'خوانا.' },
      { id: 'c3', label: 'رنگ‌بندی هماهنگ و انیمیشن ترتیبی', maxPoints: 25, guidance: 'نرم و ملایم.' },
    ],
  },
  {
    id: 'prac-m5-34',
    moduleId: 'presentation',
    title: 'آزمون عملی ۳۴: اسلاید داشبورد KPI با ۴ کارت عدد برجسته (Big Numbers)',
    level: 'intermediate',
    durationMinutes: 20,
    targetSoftware: 'Microsoft PowerPoint',
    expectedFileName: 'KPI_Slide_M5_34.pptx',
    acceptedExtensions: ['.pptx', '.pdf'],
    scenario:
      'نتایج کلیدی سالانه یک آموزشگاه (تعداد هنرجویان، نرخ قبولی ۹۴٪، تعداد دوره‌ها، رضایت ۴.۸ از ۵) را در یک اسلاید KPI مدرن نمایش دهید.',
    instructions: [
      '۴ عدد اصلی را با فونت بسیار درشت (۴۴ تا ۵۴ pt) و رنگ شاخص در ۴ ستون متوازن نمایش دهید.',
      'زیر هر عدد یک عنوان کوتاه، یک خط جداکننده ظریف و یک توضیح یک‌خطی مقایسه با سال قبل قرار دهید.',
      'از یک نمودار کوچک یا نوار پیشرفت در پایین اسلاید استفاده کرده و فایل KPI_Slide_M5_34.pptx را بارگذاری نمایید.',
    ],
    expectedOutcomeDescription:
      'اسلاید آماری مدیریتی خیره‌کننده که تمام دستاوردها در ۵ ثانیه درک می‌شوند.',
    stepByStepProcedure: [
      'طراحی یک کارت نمونه با عدد درشت و تکثیر ۴ بار.',
      'تراز افقی دقیق و Align Middle.',
      'بررسی کنتراست و فضای خالی اطراف.',
    ],
    rubric: [
      { id: 'c1', label: 'تاکید بصری واقعی روی ۴ عدد کلیدی (Big Numbers)', maxPoints: 45, guidance: 'تمایز واضح اندازه.' },
      { id: 'c2', label: 'ترازبندی و فاصله مساوی ۴ ستون', maxPoints: 35, guidance: 'هم‌سطح.' },
      { id: 'c3', label: 'زیبایی گرافیکی و پیام واضح', maxPoints: 20, guidance: 'نام دقیق.' },
    ],
  },
  {
    id: 'prac-m5-35',
    moduleId: 'presentation',
    title: 'آزمون عملی ۳۵: خروجی تصاویر باکیفیت PNG/JPG از اسلایدها',
    level: 'intermediate',
    durationMinutes: 15,
    targetSoftware: 'Microsoft PowerPoint',
    expectedFileName: 'Slides_Export_M5_35.zip',
    acceptedExtensions: ['.zip', '.png', '.pptx'],
    scenario:
      'سه اسلاید معرفی محصول را برای انتشار در شبکه‌های اجتماعی به‌صورت فایل‌های تصویری مستقل PNG با کیفیت بالا صادر کنید.',
    instructions: [
      'یک ارائه ۳ اسلایدی مرتب با فونت خوانا بسازید.',
      'از File > Save As فرمت PNG Portable Network Graphics را انتخاب و گزینه All Slides را بزنید.',
      'هر سه تصویر تولیدشده را بررسی کرده، در یک فایل ZIP قرار دهید و با نام Slides_Export_M5_35.zip بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'آرشیو ZIP شامل ۳ فایل تصویر سالم PNG بدون بریدگی متن.',
    stepByStepProcedure: [
      'F12 > Save as type: PNG > Save > کلیک روی All Slides.',
      'بررسی پوشه جدید ایجادشده و باز کردن هر تصویر.',
      'فشرده‌سازی تصاویر در Slides_Export_M5_35.zip.',
    ],
    rubric: [
      { id: 'c1', label: 'خروجی صحیح هر ۳ اسلاید با فرمت PNG', maxPoints: 45, guidance: 'بدون خطای باز شدن.' },
      { id: 'c2', label: 'کیفیت، وضوح و عدم بریدگی فونت‌های فارسی', maxPoints: 35, guidance: 'تمیز.' },
      { id: 'c3', label: 'بسته‌بندی درست ZIP و نام فایل', maxPoints: 20, guidance: 'نام دقیق.' },
    ],
  },
  {
    id: 'prac-m5-36',
    moduleId: 'presentation',
    title: 'آزمون عملی ۳۶: ویرایش Slide Master برای کنترل یکپارچه لوگو و فونت کل ارائه',
    level: 'advanced',
    durationMinutes: 25,
    targetSoftware: 'Microsoft PowerPoint',
    expectedFileName: 'Slide_Master_M5_36.pptx',
    acceptedExtensions: ['.pptx', '.ppt'],
    scenario:
      'یک شرکت می‌خواهد لوگوی کوچک و خط رنگی برند بدون کپی دستی روی تمام اسلایدهای داخلی دیده شود و در هیچ اسلایدی قابل جابه‌جایی تصادفی نباشد.',
    instructions: [
      'وارد View > Slide Master شوید و به بالاترین اسلاید مادر (Master Slide) بروید.',
      'فونت عنوان‌ها و بدنه را در اسلاید مادر یکپارچه کرده و یک نشان/لوگوی کوچک فرضی همراه با خط تزئینی پایین صفحه اضافه نمایید.',
      'از Close Master View خارج شوید و ۵ اسلاید جدید بسازید؛ تأیید کنید لوگو روی همه اسلایدها قفل است و در اسلاید جلد با تیک Hide Background Graphics مخفی می‌شود.',
      'فایل را با نام Slide_Master_M5_36.pptx ذخیره و بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'ارائه مبتنی بر Slide Master واقعی با عدم امکان جابه‌جایی لوگو در نمای Normal.',
    stepByStepProcedure: [
      'View > Slide Master > انتخاب اسلاید اول بزرگ (والد همه چیدمان‌ها).',
      'درج لوگو/شکل برند و تنظیم رنگ‌ها و فونت‌های مادر.',
      'Close Master View و تست روی اسلایدهای جدید.',
    ],
    rubric: [
      { id: 'c1', label: 'ویرایش واقعی اسلاید مادر در Slide Master', maxPoints: 50, guidance: 'لوگو در نمای Normal انتخاب نشود.' },
      { id: 'c2', label: 'اعمال یکپارچه فونت و رنگ برند روی ۵ اسلاید', maxPoints: 30, guidance: 'همسان.' },
      { id: 'c3', label: 'مخفی‌سازی تمیز لوگو در اسلاید جلد', maxPoints: 20, guidance: 'Hide Background Graphics.' },
    ],
  },
  {
    id: 'prac-m5-37',
    moduleId: 'presentation',
    title: 'آزمون عملی ۳۷: ساخت Custom Layout اختصاصی درون Slide Master',
    level: 'advanced',
    durationMinutes: 25,
    targetSoftware: 'Microsoft PowerPoint',
    expectedFileName: 'Custom_Layout_M5_37.pptx',
    acceptedExtensions: ['.pptx'],
    scenario:
      'یک قالب اسلاید اختصاصی «پروفایل کارمند» با سه Placeholder (جای عکس، نام و بیوگرافی) درون Slide Master طراحی کنید تا تیم HR بارها از آن استفاده کند.',
    instructions: [
      'در View > Slide Master روی Insert Layout کلیک کرده و نام آن را به «TeamProfile» تغییر (Rename) دهید.',
      'سه Placeholder استاندارد (Picture، Text/Title و Text) در موقعیت‌های دقیق و متوازن درج کنید.',
      'از Master View خارج شده و ۲ اسلاید جدید دقیقاً از الگوی TeamProfile بسازید و با ۲ نام نمونه پر کنید.',
      'فایل را با نام Custom_Layout_M5_37.pptx ذخیره و بارگذاری نمایید.',
    ],
    expectedOutcomeDescription:
      'الگوی قابل استفاده مجدد در منوی New Slide که پر کردن آن تنها چند ثانیه طول می‌کشد.',
    stepByStepProcedure: [
      'View > Slide Master > Insert Layout.',
      'Slide Master > Insert Placeholder > Picture و Text.',
      'Rename به TeamProfile و استفاده در نمای Normal.',
    ],
    rubric: [
      { id: 'c1', label: 'ساخت واقعی Custom Layout و نام‌گذاری TeamProfile', maxPoints: 45, guidance: 'موجود در گالری Layout.' },
      { id: 'c2', label: 'درج صحیح Picture و Text Placeholderها', maxPoints: 35, guidance: 'نه Text Box معمولی.' },
      { id: 'c3', label: 'ساخت ۲ اسلاید نمونه سالم از این الگو', maxPoints: 20, guidance: 'یکدست.' },
    ],
  },
  {
    id: 'prac-m5-38',
    moduleId: 'presentation',
    title: 'آزمون عملی ۳۸: ایجاد دو Theme/Master متفاوت در یک فایل ارائه واحد',
    level: 'advanced',
    durationMinutes: 25,
    targetSoftware: 'Microsoft PowerPoint',
    expectedFileName: 'Dual_Master_M5_38.pptx',
    acceptedExtensions: ['.pptx'],
    scenario:
      'ارائه مشترک دو دپارتمان «فنی» (تم آبی تیره) و «بازاریابی» (تم سبز/فیروزه‌ای) باید در یک فایل واحد با دو Slide Master مستقل طراحی شود.',
    instructions: [
      'در View > Slide Master از دکمه Insert Slide Master یک مستر دوم مستقل اضافه کنید.',
      'مستر اول را برای دپارتمان فنی (آبی) و مستر دوم را برای بازاریابی (سبز/فیروزه‌ای) رنگ‌بندی کنید.',
      'در ارائه نهایی حداقل ۲ اسلاید از مستر اول و ۲ اسلاید از مستر دوم بسازید و فایل Dual_Master_M5_38.pptx را بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'ارائه یکپارچه ۴+ اسلایدی با دو هویت بصری دپارتمانی کاملاً مدیریت‌شده در Slide Master.',
    stepByStepProcedure: [
      'View > Slide Master > Insert Slide Master.',
      'اعمال رنگ و عنوان متمایز روی هر مستر و فعال کردن Preserve.',
      'انتخاب مستر مناسب هر اسلاید از منوی Home > Layout.',
    ],
    rubric: [
      { id: 'c1', label: 'ایجاد واقعی دو Slide Master مستقل', maxPoints: 50, guidance: 'بدون تداخل رنگ.' },
      { id: 'c2', label: 'استفاده واقعی از هر دو مستر روی اسلایدها', maxPoints: 35, guidance: '۲ اسلاید آبی + ۲ اسلاید سبز.' },
      { id: 'c3', label: 'کنتراست و خوانایی هر دو تم', maxPoints: 15, guidance: 'تمیز.' },
    ],
  },
  {
    id: 'prac-m5-39',
    moduleId: 'presentation',
    title: 'آزمون عملی ۳۹: طراحی داستان‌سرایی روان با گذار Morph Transition',
    level: 'advanced',
    durationMinutes: 20,
    targetSoftware: 'Microsoft PowerPoint',
    expectedFileName: 'Morph_Story_M5_39.pptx',
    acceptedExtensions: ['.pptx'],
    scenario:
      'یک سکانس ۳ اسلایدی با گذار مدرن Morph بسازید که در آن یک شکل/کارت کلیدی از وسط اسلاید به گوشه رفته و بزرگ‌نمایی روی نکات دیگر به‌صورت سینمایی انجام شود.',
    instructions: [
      'اسلاید ۱ را با یک عنوان و یک شکل/دایره شاخص در مرکز بسازید.',
      'اسلاید را Duplicate کنید و در اسلاید ۲ شکل را کوچک کرده و به گوشه منتقل نمایید و متن توضیحی جدید اضافه کنید (و همین‌طور برای اسلاید ۳).',
      'روی اسلاید ۲ و ۳ گذار Transitions > Morph با مدت 1.00 ثانیه اعمال کرده و در F5 حرکت پیوسته را آزمایش نمایید.',
      'فایل را با نام Morph_Story_M5_39.pptx ذخیره و بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'حرکت سینمایی و روان اجزای مشترک میان ۳ اسلاید با Morph واقعی.',
    stepByStepProcedure: [
      'ساخت اسلاید ۱ ← Duplicate با Ctrl+D (برای حفظ هویت اشیا).',
      'تغییر اندازه/موقعیت شکل در اسلاید ۲ و ۳ بدون حذف آن.',
      'اعمال Transition > Morph روی اسلایدهای ۲ و ۳.',
    ],
    rubric: [
      { id: 'c1', label: 'اعمال واقعی Morph Transition روی اسلایدهای ۲ و ۳', maxPoints: 45, guidance: 'آزمایش در F5.' },
      { id: 'c2', label: 'حفظ هویت اشیا جهت تغییر شکل/موقعیت روان', maxPoints: 35, guidance: 'بدون پرش ناگهانی.' },
      { id: 'c3', label: 'خلاقیت و سادگی طراحی', maxPoints: 20, guidance: 'جذاب و حرفه‌ای.' },
    ],
  },
  {
    id: 'prac-m5-40',
    moduleId: 'presentation',
    title: 'آزمون عملی ۴۰: منوی تعاملی غیرخطی با Summary Zoom / Section Zoom',
    level: 'advanced',
    durationMinutes: 25,
    targetSoftware: 'Microsoft PowerPoint',
    expectedFileName: 'Interactive_Zoom_M5_40.pptx',
    acceptedExtensions: ['.pptx'],
    scenario:
      'برای یک جلسه مدیریتی که ممکن است مدیر بخواهد مستقیم سراغ بخش «بودجه» برود و سپس به فهرست برگردد، یک اسلاید Summary Zoom بسازید.',
    instructions: [
      'ارائه‌ای شامل حداقل ۶ اسلاید در ۳ Section مختلف ایجاد نمایید.',
      'از مسیر Insert > Zoom > Summary Zoom (یا معادل Hyperlink تصویری در نسخه‌های قدیمی) اسلاید منوی مرکزی با پیش‌نمایش هر ۳ بخش بسازید.',
      'گزینه Return to Zoom را فعال کنید تا پس از پایان هر بخش، ارائه خودکار به فهرست برگردد.',
      'فایل را با نام Interactive_Zoom_M5_40.pptx ذخیره و بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'منوی ناوبری مدرن و غیرخطی با بازگشت خودکار به اسلاید فهرست.',
    stepByStepProcedure: [
      'بخش‌بندی ۶ اسلاید به ۳ بخش.',
      'Insert > Zoom > Summary Zoom > انتخاب اسلاید اول هر بخش.',
      'بررسی Return to Zoom در نمای Slide Show.',
    ],
    rubric: [
      { id: 'c1', label: 'ساختار ۳ بخش مجزا با عنوان مشخص', maxPoints: 30, guidance: 'منظم.' },
      { id: 'c2', label: 'عملکرد واقعی Summary Zoom یا منوی تصویری تعاملی', maxPoints: 45, guidance: 'پرش و بازگشت روان.' },
      { id: 'c3', label: 'زیبایی چیدمان اسلاید منو', maxPoints: 25, guidance: 'خوانا.' },
    ],
  },
  {
    id: 'prac-m5-41',
    moduleId: 'presentation',
    title: 'آزمون عملی ۴۱: ساخت فایل نمایش خودکار نمایشگاهی (Kiosk Mode و .ppsx)',
    level: 'advanced',
    durationMinutes: 20,
    targetSoftware: 'Microsoft PowerPoint',
    expectedFileName: 'Kiosk_Show_M5_41.ppsx',
    acceptedExtensions: ['.ppsx', '.pptx'],
    scenario:
      'غرفه نمایشگاهی نیاز به یک ارائه ۴ اسلایدی دارد که با باز شدن فوراً تمام‌صفحه اجرا شود، خودکار هر ۵ ثانیه اسلاید عوض کند و در حلقه بی‌نهایت بچرخد.',
    instructions: [
      '۴ اسلاید معرفی محصول با متن بزرگ و تصاویر واضح طراحی کنید.',
      'در تب Transitions > Advance Slide تیک After: 00:05.00 را برای همه اسلایدها بزنید.',
      'در تب Slide Show > Set Up Slide Show گزینه Browsed at a kiosk (full screen) را انتخاب نمایید (خودکار Loop می‌شود).',
      'فایل را با فرمت PowerPoint Show (.ppsx) با نام Kiosk_Show_M5_41.ppsx ذخیره و بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'فایل .ppsx آماده اجرا در نمایشگر نمایشگاه بدون نیاز به کلیک یا دخالت اپراتور.',
    stepByStepProcedure: [
      'تنظیم Advance After 5 sec و Apply To All.',
      'Slide Show > Set Up Slide Show > Browsed at a kiosk.',
      'F12 > Save as type: PowerPoint Show (*.ppsx).',
    ],
    rubric: [
      { id: 'c1', label: 'ذخیره واقعی با پسوند .ppsx', maxPoints: 35, guidance: 'اجرای مستقیم تمام‌صفحه.' },
      { id: 'c2', label: 'تنظیم Kiosk Mode و Loop پیوسته', maxPoints: 40, guidance: 'تست در اجرا.' },
      { id: 'c3', label: 'زمان‌بندی خودکار ۵ ثانیه‌ای و خوانایی اسلایدها', maxPoints: 25, guidance: 'خوانا از دور.' },
    ],
  },
  {
    id: 'prac-m5-42',
    moduleId: 'presentation',
    title: 'آزمون عملی ۴۲: تمرین زمان‌بندی سخنرانی با Rehearse Timings',
    level: 'advanced',
    durationMinutes: 20,
    targetSoftware: 'Microsoft PowerPoint',
    expectedFileName: 'Rehearsed_M5_42.pptx',
    acceptedExtensions: ['.pptx'],
    scenario:
      'یک ارائه ۵ اسلایدی برای یک سخنرانی کوتاه ۶۰ ثانیه‌ای آماده شده است. با Rehearse Timings مدت دقیق هر اسلاید را بر اساس حجم مطلب آن ضبط کنید.',
    instructions: [
      '۵ اسلاید با حجم متن متفاوت بسازید (اسلاید جلد کوتاه‌تر، اسلاید نمودار طولانی‌تر).',
      'وارد Slide Show > Rehearse Timings شوید و برای هر اسلاید زمان متناسب (جمع حدود ۴۵ تا ۹۰ ثانیه) ثبت نمایید.',
      'هنگام پایان تمرین گزینه Yes (ذخیره زمان‌ها) را بزنید و در نمای Slide Sorter زمان‌های ثبت‌شده زیر هر اسلاید را بررسی کنید.',
      'فایل را با نام Rehearsed_M5_42.pptx ذخیره و بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'زمان‌بندی متناسب و واقعی ضبط‌شده زیر تک‌تک اسلایدها.',
    stepByStepProcedure: [
      'Slide Show > Rehearse Timings.',
      'تعیین زمان واقعی هر اسلاید با فشردن Space/Next.',
      'ذخیره زمان‌ها و کنترل در View > Slide Sorter.',
    ],
    rubric: [
      { id: 'c1', label: 'ثبت زمان واقعی متفاوت برای هر ۵ اسلاید', maxPoints: 50, guidance: 'متناسب با حجم اسلاید.' },
      { id: 'c2', label: 'مجموع زمان منطقی و ذخیره با Rehearse Timings', maxPoints: 30, guidance: 'تأیید در Slide Sorter.' },
      { id: 'c3', label: 'کیفیت محتوای ۵ اسلاید', maxPoints: 20, guidance: 'تمیز.' },
    ],
  },
  {
    id: 'prac-m5-43',
    moduleId: 'presentation',
    title: 'آزمون عملی ۴۳: جاسازی فونت‌ها (Embed Fonts) و بهینه‌سازی حجم تصاویر',
    level: 'advanced',
    durationMinutes: 20,
    targetSoftware: 'Microsoft PowerPoint',
    expectedFileName: 'Optimized_Deck_M5_43.pptx',
    acceptedExtensions: ['.pptx'],
    scenario:
      'ارائه‌ای با تصاویر حجیم آماده شده که قرار است روی لپ‌تاپ سالن همایش (بدون فونت‌های نصب‌شده شما) بدون به‌هم‌ریختگی اجرا شود.',
    instructions: [
      'وارد File > Options > Save شوید و تیک Embed fonts in the file (گزینه Embed all characters یا فقط کاراکترهای استفاده‌شده) را فعال کنید.',
      'روی یکی از تصاویر کلیک کرده و از Picture Format > Compress Pictures رزولوشن Web (150 ppi) یا E-mail را برای کاهش حجم اعمال نمایید (برای کل ارائه).',
      'در یک اسلاید پایانی مقایسه حجم فایل قبل و بعد را یادداشت کرده و فایل Optimized_Deck_M5_43.pptx را بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'ارائه کم‌حجم و مستقل که روی هر رایانه ویندوزی با همان فونت‌های دقیق باز می‌شود.',
    stepByStepProcedure: [
      'File > Options > Save > Embed fonts in the file.',
      'انتخاب تصویر > Picture Format > Compress Pictures > برداشتن Apply only to this picture.',
      'ذخیره و بررسی حجم جدید فایل.',
    ],
    rubric: [
      { id: 'c1', label: 'فعال‌سازی واقعی Embed Fonts در فایل', maxPoints: 45, guidance: 'جلوگیری از پرش فونت.' },
      { id: 'c2', label: 'فشرده‌سازی صحیح تصاویر با Compress Pictures', maxPoints: 35, guidance: 'حفظ وضوح روی پرده.' },
      { id: 'c3', label: 'گزارش مقایسه حجم قبل و بعد', maxPoints: 20, guidance: 'دقیق.' },
    ],
  },
  {
    id: 'prac-m5-44',
    moduleId: 'presentation',
    title: 'آزمون عملی ۴۴: خروجی ویدیویی MP4 از ارائه (Create a Video)',
    level: 'advanced',
    durationMinutes: 25,
    targetSoftware: 'Microsoft PowerPoint',
    expectedFileName: 'Promo_Video_M5_44.mp4',
    acceptedExtensions: ['.mp4', '.wmv', '.pptx'],
    scenario:
      'یک ارائه معرفی کوتاه ۳ اسلایدی همراه با گذار و انیمیشن را برای اشتراک‌گذاری در شبکه‌های اجتماعی به یک ویدیوی استاندارد MP4 تبدیل کنید.',
    instructions: [
      'یک ارائه ۳ اسلایدی تمیز با گذار ملایم و انیمیشن‌های زمان‌بندی‌شده (After Previous) بسازید.',
      'از مسیر File > Export > Create a Video کیفیت Full HD (1080p) یا HD (720p) و مدت هر اسلاید ۴ ثانیه را تنظیم نمایید.',
      'ویدیو را با نام Promo_Video_M5_44.mp4 ذخیره، پخش سالم آن را بررسی و بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'فایل ویدیویی روان MP4 با کیفیت شفاف و بدون خطای پخش.',
    stepByStepProcedure: [
      'تست کامل انیمیشن‌ها در F5.',
      'File > Export > Create a Video > Create Video.',
      'صبر برای پر شدن نوار وضعیت پایین صفحه و بررسی فایل MP4.',
    ],
    rubric: [
      { id: 'c1', label: 'تولید واقعی فایل ویدیویی MP4 سالم', maxPoints: 45, guidance: 'قابل پخش بدون خطا.' },
      { id: 'c2', label: 'هماهنگی زمان‌بندی اسلایدها و انیمیشن‌ها', maxPoints: 35, guidance: 'زمان کافی برای خواندن متن.' },
      { id: 'c3', label: 'وضوح تصویر و نام دقیق فایل', maxPoints: 20, guidance: '720p یا 1080p.' },
    ],
  },
  {
    id: 'prac-m5-45',
    moduleId: 'presentation',
    title: 'آزمون عملی ۴۵: انیمیشن شرطی تعاملی با Triggers',
    level: 'advanced',
    durationMinutes: 20,
    targetSoftware: 'Microsoft PowerPoint',
    expectedFileName: 'Triggered_Slide_M5_45.pptx',
    acceptedExtensions: ['.pptx'],
    scenario:
      'یک اسلاید پرسش‌وپاسخ تعاملی بسازید که وقتی مدرس روی دکمه «نمایش پاسخ» کلیک می‌کند، فقط همان کادر پاسخ ظاهر شود (نه با کلیک روی فضای خالی اسلاید).',
    instructions: [
      'دو پرسش کوتاه در دو طرف اسلاید به همراه دو دکمه «نمایش پاسخ» و دو کادر پاسخ بسازید.',
      'برای هر کادر پاسخ یک انیمیشن ورودی (مثل Fade یا Zoom) اعمال نمایید.',
      'از Animations > Trigger > On Click of نام دکمه متناظر را به‌عنوان محرک اختصاص دهید (توصیه می‌شود نام اشیا را در Selection Pane مرتب کنید).',
      'فایل را با نام Triggered_Slide_M5_45.pptx ذخیره و بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'اسلاید تعاملی کاملاً مستقل که هر پاسخ فقط با کلیک روی دکمه مخصوص خود ظاهر می‌شود.',
    stepByStepProcedure: [
      'نام‌گذاری دقیق دکمه‌ها در Home > Select > Selection Pane.',
      'انتخاب کادر پاسخ > Animations > Trigger > On Click of > انتخاب دکمه.',
      'تست ترتیب برعکس (ابتدا دکمه ۲، سپس دکمه ۱) در F5.',
    ],
    rubric: [
      { id: 'c1', label: 'نام‌گذاری شفاف اشیا در Selection Pane', maxPoints: 25, guidance: 'پرهیز از Rectangle 14.' },
      { id: 'c2', label: 'اتصال واقعی Trigger به هر دکمه متناظر', maxPoints: 55, guidance: 'تست در ترتیب دلخواه.' },
      { id: 'c3', label: 'طراحی تمیز اسلاید', maxPoints: 20, guidance: 'خوانا.' },
    ],
  },
  {
    id: 'prac-m5-46',
    moduleId: 'presentation',
    title: 'آزمون عملی ۴۶: تبدیل طرح کلی (Outline) از فایل متنی/Word به اسلاید',
    level: 'advanced',
    durationMinutes: 20,
    targetSoftware: 'Microsoft PowerPoint و Word',
    expectedFileName: 'From_Outline_M5_46.pptx',
    acceptedExtensions: ['.pptx', '.pdf'],
    scenario:
      'یک سند سرفصل از Word دارید که با Heading 1 (عنوان اسلاید) و Heading 2 (بولت‌های اسلاید) قالب‌بندی شده است. آن را مستقیم وارد PowerPoint کنید.',
    instructions: [
      'یک فایل Word کوتاه با ۴ عنوان Heading 1 و برای هرکدام ۳ زیربند Heading 2 آماده نمایید.',
      'در PowerPoint از مسیر Home > New Slide > Slides from Outline آن فایل را مستقیم وارد کنید تا ۴ اسلاید خودکار ساخته شوند.',
      'سپس یک تم حرفه‌ای و اسلاید جلد اضافه کرده و فایل From_Outline_M5_46.pptx را بارگذاری نمایید.',
    ],
    expectedOutcomeDescription:
      'تولید سریع ارائه ۴+ اسلایدی دقیقاً منطبق بر ساختار Headingهای سند Word.',
    stepByStepProcedure: [
      'استفاده از استایل‌های واقعی Heading 1 و Heading 2 در Word.',
      'PowerPoint > Home > New Slide > Slides from Outline.',
      'اعمال تم و Reset روی اسلایدها در صورت نیاز.',
    ],
    rubric: [
      { id: 'c1', label: 'ساختار دقیق تبدیل Heading 1 به تیتر اسلاید', maxPoints: 40, guidance: '۴ اسلاید منظم.' },
      { id: 'c2', label: 'تبدیل صحیح Heading 2 به بولت‌های هر اسلاید', maxPoints: 35, guidance: 'بدون تایپ مجدد.' },
      { id: 'c3', label: 'زیباسازی نهایی با تم و اسلاید جلد', maxPoints: 25, guidance: 'حرفه‌ای.' },
    ],
  },
  {
    id: 'prac-m5-47',
    moduleId: 'presentation',
    title: 'آزمون عملی ۴۷: بازبینی تیمی با Comments و مقایسه دو نسخه (Compare)',
    level: 'advanced',
    durationMinutes: 20,
    targetSoftware: 'Microsoft PowerPoint',
    expectedFileName: 'Reviewed_Deck_M5_47.pptx',
    acceptedExtensions: ['.pptx'],
    scenario:
      'پیش‌نویس ارائه مدیر باید توسط شما ویراستاری شود. یادداشت‌های بازبینی دقیق (Comments) ثبت کنید و نحوه مقایسه دو نسخه را مستند نمایید.',
    instructions: [
      'یک ارائه ۴ اسلایدی بسازید و حداقل ۳ Comment سازنده روی بخش‌های مختلف (مثل فونت، خوانایی نمودار و کوتاه کردن متن) با Review > New Comment درج کنید.',
      'یک نسخه دوم با دو اصلاح مشخص ایجاد کرده و تفاوت آن‌ها را با Review > Compare بررسی نمایید.',
      'فایل دارای یادداشت‌ها و خلاصه اصلاحات را با نام Reviewed_Deck_M5_47.pptx بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'ارائه دارای یادداشت‌های ویراستاری واقعی و گزارش مقایسه دو نسخه.',
    stepByStepProcedure: [
      'انتخاب شیء یا اسلاید > Review > New Comment.',
      'Review > Compare > انتخاب نسخه ویرایش‌شده برای مشاهده تغییرات در پنل Revisions.',
      'ذخیره نسخه نهایی.',
    ],
    rubric: [
      { id: 'c1', label: 'ثبت حداقل ۳ Comment دقیق و تخصصی', maxPoints: 45, guidance: 'متصل به عناصر درست.' },
      { id: 'c2', label: 'اجرای مستند Review > Compare', maxPoints: 35, guidance: 'گزارش دو تغییر مشخص.' },
      { id: 'c3', label: 'ذخیره سالم فایل .pptx', maxPoints: 20, guidance: 'نام دقیق.' },
    ],
  },
  {
    id: 'prac-m5-48',
    moduleId: 'presentation',
    title: 'آزمون عملی ۴۸: بررسی دسترس‌پذیری (Accessibility) و پاک‌سازی متادیتا (Inspector)',
    level: 'advanced',
    durationMinutes: 20,
    targetSoftware: 'Microsoft PowerPoint',
    expectedFileName: 'Clean_Accessible_M5_48.pptx',
    acceptedExtensions: ['.pptx'],
    scenario:
      'پیش از ارسال عمومی یک ارائه آموزشی روی وب، تمام تصاویر را دارای متن جایگزین (Alt Text) کنید، ترتیب خواندن (Reading Order) را اصلاح و یادداشت‌های خصوصی را با Inspector بررسی نمایید.',
    instructions: [
      'روی تمام تصاویر/نمودارهای اسلایدها Alt Text معنادار فارسی بنویسید.',
      'ابزار Review > Check Accessibility را اجرا کرده و تمام خطاهای Reading Order، Title و Alt Text را برطرف نمایید.',
      'ابزار File > Info > Check for Issues > Inspect Presentation را اجرا و موارد پنهان را بررسی کنید.',
      'فایل پاک‌سازی‌شده را با نام Clean_Accessible_M5_48.pptx ذخیره و بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'ارائه استاندارد دسترس‌پذیر با وضعیت بدون خطا در Accessibility Checker.',
    stepByStepProcedure: [
      'راست‌کلیک روی تصویر > View Alt Text.',
      'Review > Check Accessibility و بررسی پنل Reading Order.',
      'File > Info > Check for Issues > Inspect Document.',
    ],
    rubric: [
      { id: 'c1', label: 'افزودن Alt Text واقعی برای تمام تصاویر و نمودارها', maxPoints: 35, guidance: 'توصیف مفید.' },
      { id: 'c2', label: 'رفع هشدارهای Check Accessibility و Reading Order', maxPoints: 35, guidance: 'عنوان یکتا برای هر اسلاید.' },
      { id: 'c3', label: 'پاک‌سازی متادیتا و ذخیره سالم', maxPoints: 30, guidance: 'Inspect Presentation.' },
    ],
  },
  {
    id: 'prac-m5-49',
    moduleId: 'presentation',
    title: 'آزمون عملی ۴۹: ساخت بازی آزمون تعاملی (Quiz Game) با Hyperlinks و بازخورد',
    level: 'advanced',
    durationMinutes: 25,
    targetSoftware: 'Microsoft PowerPoint',
    expectedFileName: 'Interactive_Quiz_M5_49.pptx',
    acceptedExtensions: ['.pptx', '.ppsx'],
    scenario:
      'یک بازی آموزشی تعاملی در PowerPoint طراحی کنید که شامل اسلاید شروع، ۲ سؤال چهارگزینه‌ای، اسلاید «پاسخ درست!» و اسلاید «دوباره تلاش کنید» با دکمه‌های بازگشت باشد.',
    instructions: [
      'حداقل ۶ اسلاید بسازید: شروع، سؤال ۱، سؤال ۲، اسلاید تشویق «درست بود!»، اسلاید «نادرست / تلاش مجدد» و پایان.',
      'گزینه‌های هر سؤال را با Hyperlink به اسلاید درست یا نادرست متصل نمایید.',
      'روی اسلایدهای بازخورد دکمه‌های «سؤال بعدی» و «بازگشت» قرار دهید و گزینه Advance On Mouse Click را خاموش کنید تا تنها دکمه‌ها عمل کنند!',
      'فایل را با نام Interactive_Quiz_M5_49.pptx ذخیره و بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'بازی چهارگزینه‌ای کاملاً واقعی و قابل بازی در حالت Slide Show بدون پرش تصادفی با کلیک.',
    stepByStepProcedure: [
      'خاموش کردن Transitions > Advance Slide > On Mouse Click در تمام اسلایدها.',
      'اتصال تک‌تک گزینه‌ها با Ctrl+K > Place in This Document.',
      'تست تمام مسیرهای درست و غلط با F5.',
    ],
    rubric: [
      { id: 'c1', label: 'ساختار کامل ۶ اسلاید با بازخوردهای درست/نادرست', maxPoints: 35, guidance: 'منطقی و زیبا.' },
      { id: 'c2', label: 'اتصال بی‌نقص تمام پیوندهای گزینه‌ها و بازگشت', maxPoints: 40, guidance: 'صفر لینک شکسته.' },
      { id: 'c3', label: 'غیرفعال بودن کلیک خالی روی اسلاید', maxPoints: 25, guidance: 'کنترل کامل بازی.' },
    ],
  },
  {
    id: 'prac-m5-50',
    moduleId: 'presentation',
    title: 'آزمون عملی ۵۰ (پروژه جامع): ارائه حرفه‌ای ۱۰ اسلایدی Pitch Deck شرکتی',
    level: 'advanced',
    durationMinutes: 40,
    targetSoftware: 'Microsoft PowerPoint',
    expectedFileName: 'Executive_Pitch_M5_50.pptx',
    acceptedExtensions: ['.pptx', '.pdf'],
    scenario:
      'به‌عنوان پروژه نهایی فصل پنجم (PowerPoint)، یک Pitch Deck کامل ۱۰ اسلایدی در سطح مدیران ارشد برای معرفی یک استارتاپ آموزشی طراحی کنید که تمام تکنیک‌های حرفه‌ای ICDL را در بر بگیرد.',
    instructions: [
      'ساختار ۱۰ اسلاید شامل: جلد، فهرست تعاملی، مسئله، راه‌حل، نقشه راه (Timeline)، مدل درآمدی (جدول)، آمار بازار (نمودار برجسته‌شده)، تیم (ماسک دایره‌ای)، شاخص‌های کلیدی (KPI Cards) و اسلاید تماس پایانی.',
      'طراحی تمام پالت رنگ، فونت و لوگوی کوچک در Slide Master.',
      'استفاده از گذار یکپارچه (شامل حداقل یک اسلاید Morph)، انیمیشن کنترل‌شده، پیوندهای داخلی، Speaker Notes برای هر اسلاید و Embed Fonts.',
      'بررسی Accessibility و ذخیره نهایی با نام Executive_Pitch_M5_50.pptx (و در صورت تمایل خروجی PDF).',
    ],
    expectedOutcomeDescription:
      'ارائه اجرایی ۱۰ اسلایدی بی‌نقص در سطح استانداردهای طراحی بین‌المللی با پوشش ۱۰۰٪ تمام مهارت‌های PowerPoint.',
    stepByStepProcedure: [
      'تعریف تم، فونت‌ها و لوگو در Slide Master پیش از ساخت محتوا.',
      'ساختاردهی به بخش‌ها (Sections) و رعایت کامل قانون سادگی و کنتراست.',
      'افزودن یادداشت‌های سخنران و پیوندهای ناوبری.',
      'اجرای کامل F5، بررسی Check Accessibility و ذخیره فایل نهایی.',
    ],
    rubric: [
      { id: 'c1', label: 'Slide Master، یکپارچگی برند و ساختار ۱۰ اسلایدی', maxPoints: 25, guidance: 'حرفه‌ای و منسجم.' },
      { id: 'c2', label: 'تنوع بصری: Timeline، نمودار، جدول، KPI و عکس ماسک‌شده', maxPoints: 30, guidance: 'بدون شلوغی.' },
      { id: 'c3', label: 'گذار Morph، انیمیشن هدفمند و ناوبری تعاملی', maxPoints: 25, guidance: 'روان و بدون خطا.' },
      { id: 'c4', label: 'Speaker Notes کامل، Embed Fonts و Accessibility', maxPoints: 20, guidance: 'آماده ارائه رسمی.' },
    ],
  },
];
