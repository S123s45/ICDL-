import { PracticalExercise } from '../../types/icdl';

export const M5_EXERCISE_BANK: PracticalExercise[] = [
  // ==================== BEGINNER (1–18) ====================
  {
    id: 'ex-m5-1',
    moduleId: 'presentation',
    level: 'beginner',
    title: 'تمرین ۱: آشنایی با محیط PowerPoint، نماهای نمایش و ذخیره اولیه',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'با فضای کاری PowerPoint شامل پنل اسلایدها، فضای طراحی، بخش یادداشت و نماهای Normal، Slide Sorter و Reading View آشنا شوید.',
    requiredSteps: [
      'یک ارائه خالی (Blank Presentation) در Microsoft PowerPoint ایجاد کنید.',
      'در اسلاید اول عنوان «اولین ارائه من» و زیرعنوان نام و نام خانوادگی خود را تایپ نمایید.',
      'از نوار وضعیت پایین صفحه یا تب View بین نماهای Normal، Slide Sorter و Reading View جابه‌جا شوید.',
      'فایل را با کلیدهای Ctrl+S و نام «My_First_Deck.pptx» ذخیره کنید.',
    ],
    expectedResult:
      'یک ارائه ساده و ذخیره شده با پسوند .pptx همراه با آشنایی عملی با سه نمای اصلی برنامه.',
    rubric: [
      { id: 'r1', label: 'تایپ صحیح عنوان و زیرعنوان در اسلاید اول', maxPoints: 40, guidance: 'متن‌ها داخل Placeholderهای استاندارد باشند.' },
      { id: 'r2', label: 'بررسی و جابه‌جایی بین نماهای مختلف نمایش', maxPoints: 30, guidance: 'حداقل سه نما آزمایش شوند.' },
      { id: 'r3', label: 'ذخیره صحیح با پسوند .pptx و نام مشخص', maxPoints: 30, guidance: 'فایل در پوشه تمرین ذخیره شود.' },
    ],
  },
  {
    id: 'ex-m5-2',
    moduleId: 'presentation',
    level: 'beginner',
    title: 'تمرین ۲: تنظیم اندازه و نسبت اسلاید (16:9 در برابر 4:3)',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'نسبت تصویر ارائه را متناسب با مانیتورهای عریض امروزی یا ویدئوپروژکتورهای قدیمی تنظیم و تفاوت چیدمان را بررسی کنید.',
    requiredSteps: [
      'یک ارائه با ۲ اسلاید دارای متن و یک مربع کامل ایجاد کنید.',
      'از مسیر Design > Slide Size نسبت Standard (4:3) را انتخاب کرده و رفتار Ensure Fit را ببینید.',
      'دوباره Slide Size را روی Widescreen (16:9) برگردانید و کادرهای متن را بازآرایی کنید.',
      'در Custom Slide Size ابعاد صفحه A4 عمودی (Portrait) را برای یک پوستر آموزشی امتحان کرده و روی 16:9 ذخیره نمایید.',
    ],
    expectedResult:
      'ارائه نهایی با نسبت استاندارد عریض 16:9 بدون دفرمه‌شدن شکل‌ها و متن‌ها.',
    rubric: [
      { id: 'r1', label: 'آزمایش تغییر نسبت 4:3 به 16:9 با گزینه مناسب', maxPoints: 40, guidance: 'از کشیدگی غیرطبیعی محتوا جلوگیری شود.' },
      { id: 'r2', label: 'تنظیم و بررسی ابعاد دلخواه در Custom Slide Size', maxPoints: 30, guidance: 'ابعاد Portrait به درستی تست شود.' },
      { id: 'r3', label: 'تحویل نسخه نهایی منظم در نسبت 16:9', maxPoints: 30, guidance: 'تمام کادرها داخل محدوده اسلاید باشند.' },
    ],
  },
  {
    id: 'ex-m5-3',
    moduleId: 'presentation',
    level: 'beginner',
    title: 'تمرین ۳: ساخت اسلاید با چیدمان‌های استاندارد (Slide Layouts)',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'به جای قراردادن دستی کادرها روی اسلاید خالی، از چیدمان‌های آماده PowerPoint برای سرعت و نظم ارائه استفاده کنید.',
    requiredSteps: [
      'اسلاید ۱ را با Layout از نوع Title Slide تکمیل کنید.',
      'اسلاید ۲ را با Title and Content بسازید و سه نکته کلیدی بنویسید.',
      'اسلاید ۳ را با Two Content ایجاد کرده و در دو ستون، مقایسه «مزایا» و «معایب» را درج نمایید.',
      'اسلاید ۴ را با Section Header و اسلاید ۵ را با Comparison بسازید و ذخیره کنید.',
    ],
    expectedResult:
      'پنج اسلاید متمایز که هر کدام از Layout متناسب با محتوای خود بهره می‌برند.',
    rubric: [
      { id: 'r1', label: 'استفاده دقیق از ۴ چیدمان مختلف (Title, Content, Two Content, Comparison)', maxPoints: 50, guidance: 'چیدمان‌ها از Home > New Slide انتخاب شوند.' },
      { id: 'r2', label: 'ورود متن‌های مرتبط و خلاصه در هر اسلاید', maxPoints: 30, guidance: 'متن‌ها خوانا و مرتب باشند.' },
      { id: 'r3', label: 'حفظ ساختار یکنواخت و ذخیره فایل', maxPoints: 20, guidance: 'عدم استفاده بی‌مورد از Blank برای همه اسلایدها.' },
    ],
  },
  {
    id: 'ex-m5-4',
    moduleId: 'presentation',
    level: 'beginner',
    title: 'تمرین ۴: انتخاب تم (Theme) هماهنگ و سفارشی‌سازی Variants',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'با انتخاب یک تم حرفه‌ای و تنظیم پالت رنگی در بخش Variants، ظاهر تمام اسلایدها را یکپارچه و چشم‌نواز کنید.',
    requiredSteps: [
      'ارائه ۴ اسلایدی قبلی را باز کرده و از تب Design یک تم رسمی و خلوت انتخاب نمایید.',
      'در بخش Variants یکی از ترکیب‌های رنگی سازگار با موضوع آموزش را امتحان کنید.',
      'از منوی کشویی Variants > Colors یک پالت اختصاصی با رنگ اصلی آبی یا سبز تیره بسازید.',
      'تأثیر تغییر تم روی خوانایی تیترها و کنتراست متن پس‌زمینه را در همه ۴ اسلاید بررسی و ذخیره کنید.',
    ],
    expectedResult:
      'ارائه‌ای با هویت بصری یکدست، پالت رنگی متوازن و کنتراست عالی در تمام صفحات.',
    rubric: [
      { id: 'r1', label: 'اعمال یک Theme مناسب و حرفه‌ای روی کل ارائه', maxPoints: 35, guidance: 'تم شلوغ و کم‌کنتراست نباشد.' },
      { id: 'r2', label: 'تنظیم رنگ سفارشی از مسیر Variants > Colors', maxPoints: 40, guidance: 'هماهنگی رنگی در کل ارائه حفظ شود.' },
      { id: 'r3', label: 'بررسی خوانایی تمام ۴ اسلاید پس از تغییر تم', maxPoints: 25, guidance: 'هیچ متنی با پس‌زمینه هم‌رنگ نشود.' },
    ],
  },
  {
    id: 'ex-m5-5',
    moduleId: 'presentation',
    level: 'beginner',
    title: 'تمرین ۵: تنظیم جهت راست‌به‌چپ (RTL) و نگارش استاندارد فارسی',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'به‌هم‌ریختگی علامت‌های نگارشی، پرانتزها و اعداد در جملات دوزبانه را با فعال‌کردن جهت پاراگراف RTL برطرف کنید.',
    requiredSteps: [
      'یک اسلاید Title and Content ایجاد کرده و یک پاراگراف فارسی شامل کلمه انگلیسی (مثلاً: «نسخه Microsoft Office 365 در سال 2026») تایپ کنید.',
      'کادر متن را انتخاب کرده و از تب Home دکمه Right-to-Left Text Direction را فعال نمایید.',
      'تراز متن را روی Align Right قرار دهید تا نقطه پایان جمله و پرانتزها در سمت صحیح نمایش یابند.',
      'مطمئن شوید گلوله‌های فهرست (Bullets) نیز به سمت راست متن منتقل شده‌اند و ذخیره کنید.',
    ],
    expectedResult:
      'متن فارسی دوزبانه با علائم نگارشی دقیق، پرانتزهای درست و فهرست بولت‌دار راست‌به‌چپ.',
    rubric: [
      { id: 'r1', label: 'فعال‌سازی صحیح Right-to-Left Text Direction', maxPoints: 45, guidance: 'با Align Right خالی اشتباه گرفته نشود.' },
      { id: 'r2', label: 'نمایش صحیح پرانتزها و عبارات ترکیبی فارسی/انگلیسی', maxPoints: 35, guidance: 'نقطه در انتهای چپ خط باشد.' },
      { id: 'r3', label: 'قرار گرفتن صحیح بولت‌ها در سمت راست متن', maxPoints: 20, guidance: 'ترتیب بصری کاملاً طبیعی باشد.' },
    ],
  },
  {
    id: 'ex-m5-6',
    moduleId: 'presentation',
    level: 'beginner',
    title: 'تمرین ۶: سلسله‌مراتب فونت، اندازه خوانا و کنتراست در اسلاید',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'یک اسلاید پرمتن و ناخوانا را به یک اسلاید استاندارد با تیتر درشت، بولت‌های کوتاه و کنتراست رنگی واضح بازطراحی کنید.',
    requiredSteps: [
      'یک پاراگراف طولانی ۱۰ خطی در اسلاید اول وارد کنید تا مشکل شلوغی را ببینید.',
      'اسلاید را Duplicate کنید و در اسلاید دوم متن را به ۴ بولت کوتاه (هر کدام حداکثر ۷ کلمه) خلاصه نمایید.',
      'اندازه تیتر را روی 36 Bold و اندازه بولت‌ها را روی 22 تنظیم کنید و یک فونت فارسی خوانا برگزینید.',
      'کنتراست رنگی متن و پس‌زمینه را به گونه‌ای تنظیم کنید که از فاصله چندمتری هم راحت خوانده شود.',
    ],
    expectedResult:
      'مقایسه واضح «قبل و بعد» که نشان‌دهنده استانداردسازی اندازه قلم، اختصار و کنتراست عالی است.',
    rubric: [
      { id: 'r1', label: 'خلاصه‌سازی پاراگراف طولانی به ۴ بولت کوتاه', maxPoints: 40, guidance: 'پرهیز از دیوار متن در اسلاید.' },
      { id: 'r2', label: 'تنظیم اندازه تیتر (36+) و متن (20+) با فونت خوانا', maxPoints: 35, guidance: 'سلسله‌مراتب بصری روشن باشد.' },
      { id: 'r3', label: 'رعایت کنتراست بالا و فضای خالی مناسب', maxPoints: 25, guidance: 'حداقل ۳۰٪ فضای اسلاید آزاد باشد.' },
    ],
  },
  {
    id: 'ex-m5-7',
    moduleId: 'presentation',
    level: 'beginner',
    title: 'تمرین ۷: تنظیم فهرست‌های بولت‌دار، شماره‌دار و سطوح تورفتگی',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'سرفصل‌های یک دوره آموزشی را با فهرست‌های چندسطحی، تغییر نماد بولت و فاصله‌گذاری استاندارد خطوط منظم کنید.',
    requiredSteps: [
      'در یک اسلاید ۵ عنوان اصلی و زیر هر عنوان ۲ زیرموضوع بنویسید.',
      'زیرموضوع‌ها را انتخاب کرده و با کلید Tab (یا Increase List Level) یک سطح تو ببرید.',
      'در کادر Bullets and Numbering رنگ بولت‌های سطح اول را با رنگ تم هماهنگ کنید و اندازه آن‌ها را 110% بگذارید.',
      'فاصله خطوط (Line Spacing) را روی 1.5 و فاصله پس از پاراگراف را روی 8 pt تنظیم نمایید.',
    ],
    expectedResult:
      'فهرست چندسطحی کاملاً خوانا با بولت‌های هم‌رنگ تم و فاصله‌گذاری یکنواخت.',
    rubric: [
      { id: 'r1', label: 'ساخت صحیح دو سطح فهرست با Increase List Level', maxPoints: 35, guidance: 'سطوح فرعی به شکل خودکار کوچک‌تر شوند.' },
      { id: 'r2', label: 'سفارشی‌سازی رنگ و اندازه نماد بولت', maxPoints: 30, guidance: 'هماهنگ با پالت رنگی اسلاید.' },
      { id: 'r3', label: 'تنظیم دقیق Line Spacing روی 1.5', maxPoints: 35, guidance: 'خوانایی راحت خطوط فارسی.' },
    ],
  },
  {
    id: 'ex-m5-8',
    moduleId: 'presentation',
    level: 'beginner',
    title: 'تمرین ۸: جابه‌جایی، کپی (Duplicate) و مرتب‌سازی اسلایدها',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'مدیریت سریع ترتیب اسلایدها در نمای Slide Sorter و تکثیر الگو برای صرفه‌جویی در زمان طراحی.',
    requiredSteps: [
      'یک ارائه ۶ اسلایدی با عنوان‌های شماره‌گذاری‌شده «گام ۱» تا «گام ۶» ایجاد کنید.',
      'اسلاید «گام ۳» را انتخاب کرده و با Ctrl+D یک کپی (Duplicate) از آن بسازید و نامش را «گام تکمیلی» بگذارید.',
      'وارد نمای Slide Sorter شوید و ترتیب اسلایدها را با Drag & Drop به صورت معکوس یا دلخواه بازچینی کنید.',
      'یکی از اسلایدهای آزمایشی اضافی را با Delete حذف کرده و فایل را ذخیره نمایید.',
    ],
    expectedResult:
      'ارائه مرتب‌شده با مهارت کامل در تکثیر، جابه‌جایی و حذف اسلایدها در نمای Slide Sorter.',
    rubric: [
      { id: 'r1', label: 'کپی صحیح اسلاید با Ctrl+D و ویرایش عنوان کپی', maxPoints: 35, guidance: 'قالب اسلاید اصلی حفظ شود.' },
      { id: 'r2', label: 'جابه‌جایی درست اسلایدها در Slide Sorter', maxPoints: 40, guidance: 'ترتیب نهایی منطقی و پیوسته باشد.' },
      { id: 'r3', label: 'حذف صحیح اسلاید اضافی و ذخیره ارائه', maxPoints: 25, guidance: 'اسلاید بدون عنوان باقی نماند.' },
    ],
  },
  {
    id: 'ex-m5-9',
    moduleId: 'presentation',
    level: 'beginner',
    title: 'تمرین ۹: درج تصویر، حفظ تناسب (Aspect Ratio) و برش (Crop)',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'تصاویر را بدون کشیدگی یا افت کیفیت داخل اسلاید قرار دهید و بخش‌های اضافی حاشیه تصویر را با ابزار Crop حذف کنید.',
    requiredSteps: [
      'دو تصویر مرتبط از رایانه یا Stock Images در یک اسلاید Two Content درج کنید.',
      'تغییر اندازه تصاویر را فقط از گوشه‌ها انجام دهید (نه دستگیره‌های وسط) تا چهره یا شکل کشیده نشود.',
      'یکی از تصاویر را انتخاب کرده و از Picture Format > Crop بخش‌های اضافی اطراف سوژه را برش بزنید.',
      'هر دو تصویر را هم‌اندازه کنید و با خطوط راهنما در کنار یکدیگر تراز نمایید.',
    ],
    expectedResult:
      'دو تصویر باکیفیت و هم‌ارتفاع بدون کشیدگی نامتناسب و با برش دقیق روی موضوع اصلی.',
    rubric: [
      { id: 'r1', label: 'حفظ تناسب ابعاد تصویر هنگام تغییر اندازه', maxPoints: 40, guidance: 'هیچ اعوجاج افقی/عمودی دیده نشود.' },
      { id: 'r2', label: 'برش دقیق بخش اضافی با ابزار Crop', maxPoints: 35, guidance: 'سوژه اصلی کاملاً مرکز توجه باشد.' },
      { id: 'r3', label: 'ترازبندی تمیز دو تصویر در کنار هم', maxPoints: 25, guidance: 'فاصله مناسب از لبه‌های اسلاید.' },
    ],
  },
  {
    id: 'ex-m5-10',
    moduleId: 'presentation',
    level: 'beginner',
    title: 'تمرین ۱۰: قاب‌بندی تصویر، سایه ملایم و برش به شکل (Crop to Shape)',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'تصویر ساده را با برش دایره‌ای یا شش‌ضلعی، کادر ظریف و سایه ملایم به یک عنصر گرافیکی حرفه‌ای تبدیل کنید.',
    requiredSteps: [
      'یک تصویر مربعی یا افقی در اسلاید جدید قرار دهید.',
      'از مسیر Picture Format > Crop > Crop to Shape شکل دایره (Oval) را انتخاب نمایید (در صورت نیاز Aspect Ratio را 1:1 بگذارید).',
      'یک کادر نازک (Picture Border) به ضخامت 3 pt هم‌رنگ با تم اصلی به تصویر اضافه کنید.',
      'یک سایه ملایم (Drop Shadow) از بخش Picture Effects اعمال کرده و زیر آن عنوان معرفی بنویسید.',
    ],
    expectedResult:
      'یک تصویر پروفایل یا معرفی کاملاً دایره‌ای با کادر تمیز و سایه ظریف روی اسلاید.',
    rubric: [
      { id: 'r1', label: 'برش دقیق تصویر به شکل دایره کامل (نسبت 1:1)', maxPoints: 40, guidance: 'بیضی کشیده ایجاد نشود.' },
      { id: 'r2', label: 'اعمال کادر 3 pt هم‌رنگ پالت ارائه', maxPoints: 30, guidance: 'رنگ هماهنگ با تم باشد.' },
      { id: 'r3', label: 'افزودن سایه ظریف و متعادل بدون اغراق', maxPoints: 30, guidance: 'جلوه بصری حرفه‌ای و تمیز.' },
    ],
  },
  {
    id: 'ex-m5-11',
    moduleId: 'presentation',
    level: 'beginner',
    title: 'تمرین ۱۱: رسم اشکال هندسی (Shapes)، رنگ‌آمیزی و درج متن داخلی',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'سه کارت اطلاعاتی مدرن با اشکال مستطیل گوشه‌گرد، پیکان‌های ارتباطی و متن خوانای داخل شکل طراحی کنید.',
    requiredSteps: [
      'در یک اسلاید Blank سه مستطیل گوشه‌گرد (Rounded Rectangle) هم‌اندازه با کلید Shift یا Copy بسازید.',
      'رنگ داخل (Shape Fill) را متمایز اما هم‌خانواده انتخاب کرده و خط دور (Shape Outline) را روی No Outline بگذارید.',
      'روی هر شکل کلیک کرده و مستقیم تیتر یک مرحله (مثل «برنامه‌ریزی»، «اجرا»، «ارزیابی») را تایپ نمایید.',
      'با اشکال Arrow بین کارت‌ها ارتباط بصری ایجاد کرده و فایل را ذخیره کنید.',
    ],
    expectedResult:
      'یک اسلاید اینفوگرافیک ساده و بسیار خوانا ساخته‌شده فقط با اشکال هندسی استاندارد.',
    rubric: [
      { id: 'r1', label: 'رسم سه کارت هم‌اندازه و یکنواخت بدون خط دور شلوغ', maxPoints: 35, guidance: 'No Outline ظاهر مدرن می‌سازد.' },
      { id: 'r2', label: 'تایپ مستقیم متن داخل شکل و تراز وسط', maxPoints: 35, guidance: 'از TextBox جداگانه اضافه استفاده نشود.' },
      { id: 'r3', label: 'ارتباط منطقی کارت‌ها با پیکان‌های تمیز', maxPoints: 30, guidance: 'جریان خوانش از راست به چپ رعایت شود.' },
    ],
  },
  {
    id: 'ex-m5-12',
    moduleId: 'presentation',
    level: 'beginner',
    title: 'تمرین ۱۲: گروه‌بندی (Group) و مدیریت لایه‌ها (Bring Forward / Send Backward)',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'ترکیب چند شکل و متن را به یک شیء واحد گروه‌بندی کنید و ترتیب هم‌پوشانی لایه‌ها را دقیق کنترل نمایید.',
    requiredSteps: [
      'سه شکل هم‌پوشان (دایره، مربع و ستاره) با رنگ‌های مختلف رسم کنید.',
      'از Selection Pane نام‌های اشیاء را ببینید و با Bring Forward / Send Backward لایه میانی را به جلو بیاورید.',
      'سه شکل را با نگه داشتن Shift (یا کادر انتخاب) انتخاب کرده و با Ctrl+G گروه‌بندی (Group) کنید.',
      'کل گروه را به گوشه دیگر اسلاید منتقل کرده و بدون به هم ریختن اجزا کوچک‌تر نمایید.',
    ],
    expectedResult:
      'یک عنصر گرافیکی چندلایه با ترتیب نمایش صحیح که به عنوان یک واحد یکپارچه جابه‌جا و تغییر اندازه می‌شود.',
    rubric: [
      { id: 'r1', label: 'تنظیم دقیق ترتیب روی‌هم قرار گرفتن لایه‌ها', maxPoints: 35, guidance: 'در Selection Pane قابل بررسی است.' },
      { id: 'r2', label: 'گروه‌بندی صحیح تمام اجزا با Group', maxPoints: 40, guidance: 'با کلیک و حرکت، همه اجزا با هم تکان بخورند.' },
      { id: 'r3', label: 'تغییر اندازه یکپارچه بدون دفرمه شدن', maxPoints: 25, guidance: 'تناسب داخلی حفظ شود.' },
    ],
  },
  {
    id: 'ex-m5-13',
    moduleId: 'presentation',
    level: 'beginner',
    title: 'تمرین ۱۳: ترازبندی و توزیع دقیق با Align و Distribute',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'پنج آیکون یا کارت پراکنده را تنها با دو کلیک دقیقاً روی یک خط افقی و با فاصله مساوی از هم بچینید.',
    requiredSteps: [
      '۵ مربع کوچک را به شکل کاملاً نامنظم و با فواصل نابرابر در اسلاید پخش کنید.',
      'همه ۵ مربع را انتخاب کرده و از Shape Format > Align گزینه Align Middle را بزنید.',
      'دوباره در همان منو گزینه Distribute Horizontally را فعال کنید تا فاصله بین مربع‌ها کاملاً مساوی شود.',
      'از تب View گزینه‌های Gridlines و Guides را فعال کرده و کل مجموعه را دقیقاً وسط اسلاید قرار دهید.',
    ],
    expectedResult:
      'پنج کارت در یک ردیف تراز میلی‌متری با فواصل دقیقاً برابر و مرکزیت کامل در صفحه.',
    rubric: [
      { id: 'r1', label: 'تراز افقی دقیق همه ۵ عنصر با Align Middle', maxPoints: 35, guidance: 'بدون تنظیم چشمی و کجی.' },
      { id: 'r2', label: 'مساوی‌کردن فواصل با Distribute Horizontally', maxPoints: 40, guidance: 'فاصله تمام جفت‌های مجاور برابر باشد.' },
      { id: 'r3', label: 'قرارگیری متقارن کل ردیف در وسط اسلاید', maxPoints: 25, guidance: 'حاشیه چپ و راست برابر باشد.' },
    ],
  },
  {
    id: 'ex-m5-14',
    moduleId: 'presentation',
    level: 'beginner',
    title: 'تمرین ۱۴: طراحی پس‌زمینه اسلاید (Gradient، تصویر و شفافیت)',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'با ابزار Format Background یک پس‌زمینه گرادینت ملایم و همچنین یک پس‌زمینه تصویری شفاف و خوانا بسازید.',
    requiredSteps: [
      'در اسلاید ۱ روی فضای خالی کلیک راست کرده و Format Background را باز کنید.',
      'گزینه Gradient Fill را با دو رنگ هم‌خانواده ملایم (از آبی بسیار روشن تا سفید) تنظیم نمایید.',
      'در اسلاید ۲ یک تصویر به عنوان Background انتخاب کرده و مقدار Transparency آن را روی 70% بگذارید تا متن رویش خوانا شود.',
      'با کلید Apply to All تست کنید و تفاوت اعمال روی یک اسلاید در برابر کل ارائه را بررسی نمایید.',
    ],
    expectedResult:
      'اسلایدهایی با پس‌زمینه مدرن گرادینت یا تصویری ملایم که خوانایی متن روی آن‌ها کاملاً حفظ شده است.',
    rubric: [
      { id: 'r1', label: 'طراحی گرادینت هماهنگ دو رنگ در اسلاید اول', maxPoints: 35, guidance: 'انتقال رنگ لطیف و طبیعی باشد.' },
      { id: 'r2', label: 'استفاده از Transparency بالا روی تصویر پس‌زمینه', maxPoints: 40, guidance: 'متن فارسی روی تصویر بدون زحمت خوانده شود.' },
      { id: 'r3', label: 'حفظ تمایز و عدم شلوغی اسلایدها', maxPoints: 25, guidance: 'پس‌زمینه حواس مخاطب را پرت نکند.' },
    ],
  },
  {
    id: 'ex-m5-15',
    moduleId: 'presentation',
    level: 'beginner',
    title: 'تمرین ۱۵: درج کادر متن (Text Box)، چرخش زاویه و حاشیه داخلی',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'با Text Box یادداشت‌های حاشیه‌ای، برچسب‌های مورب یا نقل‌قول‌های برجسته را با کنترل دقیق فاصله داخلی بسازید.',
    requiredSteps: [
      'از Insert > Text Box دو کادر متن در اسلاید اضافه کنید: یکی برای نقل‌قول و یکی برای برچسب «جدید».',
      'برچسب «جدید» را حدود 30 درجه بچرخانید و رنگ پس‌زمینه نارنجی و متن سفید بدهید.',
      'برای کادر نقل‌قول از Format Shape > Text Options مقدار Internal Margins را از هر طرف 0.4 cm تنظیم نمایید.',
      'یک خط عمودی ضخیم رنگی کنار نقل‌قول بگذارید تا ظاهر مجله‌ای و حرفه‌ای پیدا کند.',
    ],
    expectedResult:
      'یک اسلاید نقل‌قول مدرن با برچسب چرخیده و کادر متن دارای حاشیه داخلی استاندارد.',
    rubric: [
      { id: 'r1', label: 'درج و چرخش دقیق برچسب متنی', maxPoints: 30, guidance: 'زاویه خوانا و مناسب باشد.' },
      { id: 'r2', label: 'تنظیم Internal Margins برای کادر نقل‌قول', maxPoints: 35, guidance: 'متن به لبه‌ها نچسبد.' },
      { id: 'r3', label: 'زیبایی چیدمان و خط تزئینی کنار متن', maxPoints: 35, guidance: 'هماهنگ با تم ارائه.' },
    ],
  },
  {
    id: 'ex-m5-16',
    moduleId: 'presentation',
    level: 'beginner',
    title: 'تمرین ۱۶: افزودن شماره اسلاید، تاریخ و پاصفحه (به‌جز اسلاید جلد)',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'شماره اسلاید، تاریخ خودکار و نام ارائه را به پاصفحه تمام صفحات اضافه کنید به طوری که روی صفحه جلد نمایش داده نشود.',
    requiredSteps: [
      'یک ارائه ۴ اسلایدی ایجاد کنید که اسلاید ۱ جلد عنوان باشد.',
      'از تب Insert روی Header & Footer کلیک کرده و گزینه‌های Date and time، Slide number و Footer را تیک بزنید.',
      'در کادر Footer عبارت «آکادمی هوشمند ICDL» را وارد کنید.',
      'حتماً تیک Don\'t show on title slide را فعال کرده و دکمه Apply to All را بزنید.',
    ],
    expectedResult:
      'شماره صفحه، تاریخ و نام پاصفحه روی اسلایدهای ۲ تا ۴ ظاهر شده و اسلاید جلد کاملاً تمیز و بدون شماره است.',
    rubric: [
      { id: 'r1', label: 'فعال‌سازی Date، Slide Number و متن Footer', maxPoints: 40, guidance: 'در اسلایدهای محتوا دیده شوند.' },
      { id: 'r2', label: 'فعال‌سازی گزینه Don\'t show on title slide', maxPoints: 40, guidance: 'روی اسلاید ۱ هیچ شماره‌ای نباشد.' },
      { id: 'r3', label: 'تکمیل درست در تمام اسلایدهای داخلی با Apply to All', maxPoints: 20, guidance: 'موقعیت شماره در همه صفحات ثابت باشد.' },
    ],
  },
  {
    id: 'ex-m5-17',
    moduleId: 'presentation',
    level: 'beginner',
    title: 'تمرین ۱۷: نوشتن یادداشت‌های ارائه‌دهنده (Speaker Notes) و بازبینی املایی',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'به جای شلوغ‌کردن اسلاید با متن زیاد، توضیحات کامل سخنرانی خود را در بخش Notes پایین صفحه ثبت کنید.',
    requiredSteps: [
      'در یک ارائه ۳ اسلایدی، روی دکمه Notes در نوار پایین کلیک کنید تا کادر یادداشت باز شود.',
      'برای هر اسلاید ۲ تا ۳ جمله توضیح گفتاری که قرار است مخاطب بشنود بنویسید (بدون کپی در متن اسلاید).',
      'از تب Review ابزار Spelling را برای بررسی املایی کلمات انگلیسی یا خطاهای تایپی اجرا کنید.',
      'وارد View > Notes Page شوید و پیش‌نمایش چاپ یادداشت‌های سخنران را بررسی نمایید.',
    ],
    expectedResult:
      'ارائه‌ای خلوت با یادداشت‌های کامل سخنرانی برای هر ۳ اسلاید، قابل مشاهده در نمای Notes Page.',
    rubric: [
      { id: 'r1', label: 'ثبت توضیحات مرتبط سخنران در پنل Notes هر اسلاید', maxPoints: 45, guidance: 'یادداشت با متن اسلاید متفاوت و تکمیلی باشد.' },
      { id: 'r2', label: 'بررسی نمای Notes Page', maxPoints: 30, guidance: 'صفحه ترکیبی اسلاید و یادداشت مرتب باشد.' },
      { id: 'r3', label: 'پاک‌سازی خطاهای املایی و نگارشی', maxPoints: 25, guidance: 'کیفیت نگارشی دقیق.' },
    ],
  },
  {
    id: 'ex-m5-18',
    moduleId: 'presentation',
    level: 'beginner',
    title: 'تمرین ۱۸: اجرای Slide Show تمام‌صفحه و خروجی استاندارد PDF',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'ارائه را با میان‌برهای حرفه‌ای اجرا کنید و یک نسخه PDF سبک و ثابت برای ارسال بدون تغییر فونت بسازید.',
    requiredSteps: [
      'با کلید F5 ارائه را از اسلاید اول اجرا کرده و با فلش‌های صفحه‌کلید و کلیک حرکت کنید.',
      'با کلیدهای Shift+F5 ارائه را مستقیماً از اسلاید فعلی شروع نمایید و با کلید B صفحه را موقتاً سیاه کنید.',
      'از کلید Esc برای خروج استفاده کرده و از File > Export > Create PDF/XPS خروجی PDF بگیرید.',
      'فایل PDF ساخته‌شده را باز کرده و از عدم جابه‌جایی فونت و تصاویر مطمئن شوید.',
    ],
    expectedResult:
      'تسلط عملی بر میان‌برهای اجرای ارائه همراه با یک فایل PDF سالم و دقیق منطبق بر اسلایدها.',
    rubric: [
      { id: 'r1', label: 'تفاوت کاربرد F5 و Shift+F5 و میان‌بر B در نمایش', maxPoints: 35, guidance: 'نمایش روان و بدون مکث.' },
      { id: 'r2', label: 'تولید موفق فایل PDF از مسیر Export', maxPoints: 40, guidance: 'فایل PDF مستقل باز شود.' },
      { id: 'r3', label: 'صحت نمایش متن فارسی و تصاویر در PDF خروجی', maxPoints: 25, guidance: 'هیچ کاراکتر به‌هم‌ریخته‌ای نباشد.' },
    ],
  },

  // ==================== INTERMEDIATE (19–35) ====================
  {
    id: 'ex-m5-19',
    moduleId: 'presentation',
    level: 'intermediate',
    title: 'تمرین ۱۹: درج و قالب‌بندی جدول اطلاعاتی حرفه‌ای در اسلاید',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'یک جدول مقایسه‌ای ۴×۵ از بسته‌های آموزشی در اسلاید درج کنید و آن را با استایل مدرن، سایه‌زنی و ادغام سلول بیارایید.',
    requiredSteps: [
      'از Insert > Table یک جدول ۴ ستونه و ۵ سطری ایجاد کنید.',
      'ستون‌های «نام دوره، مدت ساعت، سطح، شهریه» را تکمیل و سطر اول را Bold و وسط‌چین کنید.',
      'دو سلول در سطر پایین را با Merge Cells ادغام کرده و عبارت «تخفیف ویژه ثبت‌نام گروهی» را بنویسید.',
      'با Table Design رنگ‌های هماهنگ تم را انتخاب کرده و فقط خطوط افقی ظریف (No Vertical Borders) بگذارید.',
    ],
    expectedResult:
      'یک جدول کاملاً تمیز، کم‌خط و چشم‌نواز که در کمتر از ۳ ثانیه توسط مخاطب مقایسه می‌شود.',
    rubric: [
      { id: 'r1', label: 'ایجاد دقیق ساختار جدول و ورود داده‌های کامل', maxPoints: 30, guidance: 'سلول‌ها مرتب و هم‌تراز باشند.' },
      { id: 'r2', label: 'استفاده صحیح از Merge Cells و وسط‌چین عمودی', maxPoints: 35, guidance: 'متن در مرکز سلول قرار گیرد.' },
      { id: 'r3', label: 'تنظیم استایل و حذف خطوط عمودی شلوغ', maxPoints: 35, guidance: 'ظاهر مدرن و خوانا.' },
    ],
  },
  {
    id: 'ex-m5-20',
    moduleId: 'presentation',
    level: 'intermediate',
    title: 'تمرین ۲۰: تبدیل فهرست متنی به گرافیک SmartArt فرآیندی',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'بولت‌های ساده را یک‌باره به نمودار گرافیکی فرآیند (Process SmartArt) تبدیل کرده و رنگ و سبک سه‌بعدی ملایم اعمال کنید.',
    requiredSteps: [
      'در یک اسلاید ۴ مرحله «تحلیل نیاز، طراحی، پیاده‌سازی، پشتیبانی» را به شکل بولت تایپ نمایید.',
      'کادر متن را انتخاب کرده و از Home > Convert to SmartArt یک الگوی Process (مانند Basic Chevron Process) برگزینید.',
      'جهت راست‌به‌چپ SmartArt را با دکمه Right to Left در تب SmartArt Design تنظیم کنید.',
      'با Change Colors یک پالت رنگی هماهنگ با تم اعمال کرده و اندازه کادر را در صفحه متوازن نمایید.',
    ],
    expectedResult:
      'یک نمودار فرآیندی شفاف که مراحل را از راست به چپ با رنگ‌بندی زیبا نشان می‌دهد.',
    rubric: [
      { id: 'r1', label: 'تبدیل صحیح متن بولت به SmartArt فرآیندی', maxPoints: 40, guidance: 'تمام ۴ مرحله درون اشکال قرار گیرند.' },
      { id: 'r2', label: 'تنظیم جهت Right to Left برای جریان فارسی', maxPoints: 35, guidance: 'مرحله اول در سمت راست باشد.' },
      { id: 'r3', label: 'انتخاب رنگ و استایل هماهنگ تم', maxPoints: 25, guidance: 'متن داخل اشکال خوانا باشد.' },
    ],
  },
  {
    id: 'ex-m5-21',
    moduleId: 'presentation',
    level: 'intermediate',
    title: 'تمرین ۲۱: ساخت نمودار سازمانی با Hierarchy SmartArt',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'چارت سازمانی یک آموزشگاه را شامل مدیر، معاونین و واحدهای زیرمجموعه در PowerPoint بسازید.',
    requiredSteps: [
      'از Insert > SmartArt > Hierarchy الگوی Organization Chart را انتخاب کنید.',
      'با پنل متنی (Text Pane) سمت چپ نام «مدیر آموزشگاه» را در سطح اول قرار دهید.',
      'دو معاون «آموزش» و «اداری» را در سطح دوم و زیر هر کدام دو واحد فرعی با Add Shape Below اضافه نمایید.',
      'با SmartArt Design چیدمان متوازن و فونت خوانای فارسی روی تمام جعبه‌ها اعمال کنید.',
    ],
    expectedResult:
      'نمودار سازمانی سلسله‌مراتبی متوازن و استاندارد با ۳ سطح مدیریتی کامل.',
    rubric: [
      { id: 'r1', label: 'ایجاد دقیق ۳ سطح سلسله‌مراتب با Text Pane', maxPoints: 45, guidance: 'زیرمجموعه‌ها درست متصل شوند.' },
      { id: 'r2', label: 'ویرایش رنگ و استایل متناسب با موضوع رسمی', maxPoints: 30, guidance: 'تمایز رنگی بین سطوح دیده شود.' },
      { id: 'r3', label: 'خوانایی فونت در تمام جعبه‌های چارت', maxPoints: 25, guidance: 'هیچ متنی از کادر بیرون نزند.' },
    ],
  },
  {
    id: 'ex-m5-22',
    moduleId: 'presentation',
    level: 'intermediate',
    title: 'تمرین ۲۲: درج نمودار ستونی (Column Chart) و ویرایش داده‌ها',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'یک گزارش آماری از تعداد ثبت‌نام ۴ فصل سال را به نمودار ستونی قابل ویرایش مستقیم در PowerPoint تبدیل کنید.',
    requiredSteps: [
      'در یک اسلاید Title and Content روی آیکون Insert Chart کلیک کرده و Clustered Column را انتخاب کنید.',
      'در پنجره شیت اکسل بازشده، برچسب‌ها را به «بهار، تابستان، پاییز، زمستان» و ارقام را برای دو دوره «حضوری» و «آنلاین» وارد نمایید.',
      'ردیف یا ستون اضافی نمونه را حذف کرده و پنجره داده را ببندید.',
      'عنوان نمودار را فارسی کرده، رنگ ستون‌ها را با تم هماهنگ سازید و خطوط شبکه اضافی (Gridlines) را حذف کنید.',
    ],
    expectedResult:
      'نمودار ستونی دو سری شفاف و بدون شلوغی با اعداد دقیق و عنوان فارسی خوانا.',
    rubric: [
      { id: 'r1', label: 'تغییر داده‌های نمونه با اطلاعات واقعی در Edit Data', maxPoints: 40, guidance: 'هیچ داده پیش‌فرض Category1 باقی نماند.' },
      { id: 'r2', label: 'پاک‌سازی نویز بصری و تنظیم عنوان فارسی', maxPoints: 35, guidance: 'خوانایی بالا روی اسلاید.' },
      { id: 'r3', label: 'تناسب رنگ ستون‌ها با پالت ارائه', maxPoints: 25, guidance: 'راهنمای Legend واضح باشد.' },
    ],
  },
  {
    id: 'ex-m5-23',
    moduleId: 'presentation',
    level: 'intermediate',
    title: 'تمرین ۲۳: رسم نمودار دایره‌ای و خطی با برچسب داده (Data Labels)',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'سهم بازار را با نمودار دایره‌ای درصدی و روند رشد ۵ ساله را با نمودار خطی شفاف روی دو اسلاید متوالی نمایش دهید.',
    requiredSteps: [
      'در اسلاید ۱ یک نمودار Pie از سهم ۴ بخش (مثلاً ۴۰٪، ۳۰٪، ۲۰٪، ۱۰٪) بسازید.',
      'از Chart Elements گزینه Data Labels را روی Percentage و Category Name قرار دهید و Legend تکراری را خاموش کنید.',
      'در اسلاید ۲ یک نمودار Line با Markers برای روند رشد کاربران در سال‌های ۱۴۰۱ تا ۱۴۰۵ طراحی نمایید.',
      'مقدار عددی دقیق بالای هر نقطه خطی را فعال کرده و یکی از برش‌های دایره را کمی بیرون (Explode) بکشید.',
    ],
    expectedResult:
      'دو اسلاید تحلیلی حرفه‌ای که هر کدام دقیقاً نوع نمودار مناسب نوع داده خود را استفاده می‌کنند.',
    rubric: [
      { id: 'r1', label: 'انتخاب صحیح Pie برای سهم و Line برای روند زمانی', maxPoints: 35, guidance: 'هر اسلاید یک پیام عددی شفاف داشته باشد.' },
      { id: 'r2', label: 'نمایش دقیق Data Labels و حذف Legend تکراری', maxPoints: 40, guidance: 'برچسب‌ها خوانا و بدون تداخل.' },
      { id: 'r3', label: 'تاکید بصری ملایم روی مهم‌ترین بخش داده', maxPoints: 25, guidance: 'ظاهر ارائه حرفه‌ای.' },
    ],
  },
  {
    id: 'ex-m5-24',
    moduleId: 'presentation',
    level: 'intermediate',
    title: 'تمرین ۲۴: اعمال گذار اسلایدها (Transitions) یکدست با کنترل زمان',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'به جای افکت‌های شلوغ و متفاوت روی هر صفحه، یک گذار نرم و حرفه‌ای را با مدت زمان کنترل‌شده روی ارائه تنظیم کنید.',
    requiredSteps: [
      'یک ارائه ۵ اسلایدی آماده کرده و وارد تب Transitions شوید.',
      'یک گذار استاندارد و رسمی (مثل Fade یا Push) را انتخاب نمایید.',
      'مدت زمان (Duration) را روی 0.75 ثانیه قرار دهید و Sound را روی [No Sound] نگه دارید.',
      'روی Apply To All کلیک کرده و با F5 روانی گذار را بین همه صفحات بررسی کنید.',
    ],
    expectedResult:
      'گذار نرم، سریع و هماهنگ بین تمام اسلایدها بدون ایجاد خستگی یا تأخیر برای مخاطب.',
    rubric: [
      { id: 'r1', label: 'انتخاب گذار رسمی و پرهیز از جلوه‌های شلوغ', maxPoints: 35, guidance: 'Fade یا Push توصیه می‌شود.' },
      { id: 'r2', label: 'تنظیم Duration زیر ۱ ثانیه و بدون صدا', maxPoints: 30, guidance: 'ریتم سریع و دلنشین.' },
      { id: 'r3', label: 'اعمال یکدست روی تمام اسلایدها با Apply To All', maxPoints: 35, guidance: 'علامت ستاره کنار تمام اسلایدها باشد.' },
    ],
  },
  {
    id: 'ex-m5-25',
    moduleId: 'presentation',
    level: 'intermediate',
    title: 'تمرین ۲۵: افزودن انیمیشن ورودی (Entrance) با کنترل ترتیب اجرا',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'بولت‌های یک اسلاید آموزشی را مرحله‌به‌مرحله همراه با توضیحات سخنران روی صفحه ظاهر کنید.',
    requiredSteps: [
      'در یک اسلاید ۴ کارت یا ۴ خط بولت ایجاد کنید.',
      'روی عناصر یک انیمیشن ورودی ملایم (مثل Appear، Fade یا Float In) از تب Animations اعمال کنید.',
      'گزینه Start را برای مورد اول On Click و برای بقیه به دلخواه On Click یا After Previous بگذارید.',
      'شماره ترتیب نمایش روی هر عنصر را بررسی کرده و در Slide Show تست نمایید.',
    ],
    expectedResult:
      'ورود منظم و هدفمند نکات در هنگام ارائه بدون گیج شدن مخاطب با افکت‌های اغراق‌شده.',
    rubric: [
      { id: 'r1', label: 'انتخاب انیمیشن ورودی ملایم و سریع', maxPoints: 35, guidance: 'از افکت‌های پرشی و طولانی پرهیز شود.' },
      { id: 'r2', label: 'تنظیم منطقی ترتیب ورود عناصر (۱ تا ۴)', maxPoints: 40, guidance: 'هم‌جهت با خوانش فارسی.' },
      { id: 'r3', label: 'تنظیم درست حالت Start در ارائه زنده', maxPoints: 25, guidance: 'بدون خطا و گیر در Slide Show.' },
    ],
  },
  {
    id: 'ex-m5-26',
    moduleId: 'presentation',
    level: 'intermediate',
    title: 'تمرین ۲۶: زمان‌بندی دقیق جلوه‌ها در پنل Animation Pane',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'با استفاده از پنل پیشرفته Animation Pane، هم‌زمانی، تأخیر (Delay) و مدت‌زمان (Duration) چند انیمیشن را تنظیم کنید.',
    requiredSteps: [
      'روی یک اسلاید عنوان، آیکون و زیرعنوان، سه انیمیشن Fade اعمال کنید.',
      'از تب Animations روی Animation Pane کلیک کرده تا نوار زمانی انیمیشن‌ها در سمت راست باز شود.',
      'عنصر دوم را روی Start With Previous و عنصر سوم را روی Start After Previous با Delay برابر 0.3s بگذارید.',
      'روی دکمه Play From در بالای پنل بزنید و ترتیب روان و خودکار را تأیید نمایید.',
    ],
    expectedResult:
      'یک توالی انیمیشن هماهنگ و روان بدون نیاز به کلیک اضافه برای هر زیرعنصر کوچک.',
    rubric: [
      { id: 'r1', label: 'بازکردن و مدیریت صحیح آیتم‌ها در Animation Pane', maxPoints: 30, guidance: 'تمام سه آیتم در لیست دیده شوند.' },
      { id: 'r2', label: 'ترکیب درست With Previous و After Previous با Delay', maxPoints: 45, guidance: 'اجرای نردبانی و روان.' },
      { id: 'r3', label: 'تست موفق توالی در نمای Slide Show', maxPoints: 25, guidance: 'هیچ عنصری پشت کلیک اضافه گیر نکند.' },
    ],
  },
  {
    id: 'ex-m5-27',
    moduleId: 'presentation',
    level: 'intermediate',
    title: 'تمرین ۲۷: ترکیب انیمیشن تأکیدی (Emphasis) و خروجی (Exit)',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'در یک اسلاید سؤال و جواب کلاسی، گزینه صحیح را با انیمیشن تأکیدی برجسته کنید و گزینه‌های نادرست را محو نمایید.',
    requiredSteps: [
      'یک اسلاید شامل یک سؤال چهارگزینه‌ای طراحی کنید.',
      'برای ۳ گزینه غلط انیمیشن خروجی (Exit > Fade) با کلیک دوم تنظیم نمایید.',
      'برای گزینه صحیح با دکمه Add Animation (نه جایگزین کردن!) انیمیشن تأکیدی (Emphasis > Pulse یا Fill Color) اضافه کنید.',
      'در Animation Pane ترتیب را طوری بچینید که هنگام کلیک، غلط‌ها محو و پاسخ درست برجسته شود.',
    ],
    expectedResult:
      'یک اسلاید تعاملی آموزشی که پاسخ صحیح را با جلوه بصری شفاف و تمیز به مخاطب معرفی می‌کند.',
    rubric: [
      { id: 'r1', label: 'استفاده از Add Animation بدون حذف افکت قبلی', maxPoints: 40, guidance: 'در Animation Pane چند اثر حفظ شوند.' },
      { id: 'r2', label: 'اعمال درست Exit برای غلط‌ها و Emphasis برای درست', maxPoints: 40, guidance: 'منطق سؤال کاملاً درست عمل کند.' },
      { id: 'r3', label: 'اجرای روان در Slide Show', maxPoints: 20, guidance: 'ترتیب کلیک‌ها واضح باشد.' },
    ],
  },
  {
    id: 'ex-m5-28',
    moduleId: 'presentation',
    level: 'intermediate',
    title: 'تمرین ۲۸: درج آیکون‌های برداری (Icons) و رنگ‌آمیزی یکپارچه',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'به جای تصاویر پیکسلی بی‌کیفیت، از آیکون‌های برداری SVG داخلی PowerPoint برای ساخت اسلاید معرفی خدمات استفاده کنید.',
    requiredSteps: [
      'در یک اسلاید چهار ستون برای ویژگی‌های محصول طراحی کنید.',
      'از Insert > Icons چهار آیکون برداری مرتبط انتخاب و درج نمایید (یا اشکال برداری معادل).',
      'رنگ تمام آیکون‌ها را در Graphics Format > Graphics Fill دقیقاً مطابق رنگ اصلی تم تنظیم کنید.',
      'هر آیکون را درون یک دایره رنگی روشن قرار دهید و با عنوان زیر آن تراز و Group نمایید.',
    ],
    expectedResult:
      'اسلاید مدرن با آیکون‌های برداری تیز، هم‌رنگ تم و گروه‌بندی‌شده با تیترها.',
    rubric: [
      { id: 'r1', label: 'درج ۴ آیکون مرتبط و باکیفیت برداری', maxPoints: 35, guidance: 'وضوح در هر اندازه حفظ شود.' },
      { id: 'r2', label: 'تغییر رنگ یکدست آیکون‌ها مطابق پالت ارائه', maxPoints: 35, guidance: 'آیکون‌های سیاه خام باقی نمانند.' },
      { id: 'r3', label: 'تراز دقیق و گروه‌بندی هر آیکون با عنوانش', maxPoints: 30, guidance: 'ظاهر متقارن و شکیل.' },
    ],
  },
  {
    id: 'ex-m5-29',
    moduleId: 'presentation',
    level: 'intermediate',
    title: 'تمرین ۲۹: درج فایل صوتی و تنظیم پخش پس‌زمینه (Play Across Slides)',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'یک موسیقی ملایم بی‌کلام را روی کل ارائه تنظیم کنید به طوری که آیکون بلندگو حین نمایش مخفی بماند.',
    requiredSteps: [
      'یک فایل صوتی کوتاه MP3 را از Insert > Audio > Audio on My PC در اسلاید اول درج کنید.',
      'در تب Playback گزینه Play in Background را بزنید (یا Start: Automatically، Play Across Slides، Loop until Stopped را فعال نمایید).',
      'تیک Hide During Show را بزنید تا آیکون بلندگو روی اسلاید دیده نشود.',
      'میزان صدا (Volume) را روی Low قرار دهید تا هنگام سخنرانی مزاحم نباشد و ذخیره کنید.',
    ],
    expectedResult:
      'پخش خودکار، ملایم و پیوسته صوت در پس‌زمینه تمامی اسلایدها بدون نمایش آیکون مزاحم.',
    rubric: [
      { id: 'r1', label: 'درج صوت و فعال‌سازی Play Across Slides و Loop', maxPoints: 45, guidance: 'با رفتن به اسلاید ۲ صدا قطع نشود.' },
      { id: 'r2', label: 'فعال‌سازی Hide During Show', maxPoints: 30, guidance: 'آیکون حین نمایش پنهان باشد.' },
      { id: 'r3', label: 'تنظیم Volume روی Low یا Medium مناسب', maxPoints: 25, guidance: 'مناسب ارائه کلاسی/کاری.' },
    ],
  },
  {
    id: 'ex-m5-30',
    moduleId: 'presentation',
    level: 'intermediate',
    title: 'تمرین ۳۰: درج ویدیو، برش زمانی (Trim Video) و انتخاب Poster Frame',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'یک کلیپ آموزشی را داخل اسلاید جایگذاری کنید، ابتدا و انتهای اضافی آن را ببرید و یک تصویر کاور جذاب بگذارید.',
    requiredSteps: [
      'از Insert > Video > This Device یک ویدیوی کوتاه داخل اسلاید درج کنید.',
      'از تب Playback گزینه Trim Video را باز کرده و با دستگیره‌های سبز و قرمز، تنها ۱۰ ثانیه مفید وسط ویدیو را انتخاب کنید.',
      'از تب Video Format > Poster Frame یک تصویر کاور تمیز روی ویدیو قرار دهید تا صفحه سیاه نمایش داده نشود.',
      'یک کادر نازک یا سایه ملایم به ویدیو بدهید و پخش آن را در Slide Show امتحان نمایید.',
    ],
    expectedResult:
      'ویدیوی کوتاه و برش‌خورده با تصویر کاور حرفه‌ای و پخش روان درون همان اسلاید.',
    rubric: [
      { id: 'r1', label: 'برش دقیق زمان شروع و پایان با Trim Video', maxPoints: 40, guidance: 'مدت پخش فقط بخش انتخابی باشد.' },
      { id: 'r2', label: 'تنظیم تصویر کاور مناسب با Poster Frame', maxPoints: 35, guidance: 'اسلاید پیش از پخش سیاه نباشد.' },
      { id: 'r3', label: 'قالب‌بندی تمیز و پخش صحیح در Slide Show', maxPoints: 25, guidance: 'قاب ویدیو متناسب با اسلاید.' },
    ],
  },
  {
    id: 'ex-m5-31',
    moduleId: 'presentation',
    level: 'intermediate',
    title: 'تمرین ۳۱: ایجاد پیوند (Hyperlink) داخلی و خارجی روی متن و شکل',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'فهرست مطالب ارائه را با پیوندهای داخلی به اسلایدهای مقصد و یک لینک خارجی به وب‌سایت آموزشی زنده و تعاملی کنید.',
    requiredSteps: [
      'در یک ارائه ۵ اسلایدی، اسلاید ۲ را به عنوان «فهرست مطالب» طراحی کنید.',
      'برای هر آیتم فهرست با Ctrl+K (یا Insert > Link) گزینه Place in This Document را زده و به اسلاید هدف لینک دهید.',
      'در اسلاید آخر یک پیوند خارجی معتبر (مثلاً https://example.com) با متن نمایشی کوتاه ایجاد کنید.',
      'در حالت Slide Show تمام پیوندها را کلیک کنید و از پرش دقیق مطمئن شوید.',
    ],
    expectedResult:
      'ارائه غیرخطی و تعاملی که به کاربر اجازه می‌دهد مستقیم از فهرست به هر فصل بپرد.',
    rubric: [
      { id: 'r1', label: 'ساخت پیوندهای داخلی سالم (Place in This Document)', maxPoints: 45, guidance: 'هر آیتم به اسلاید دقیق خودش برود.' },
      { id: 'r2', label: 'درج صحیح پیوند وب با متن نمایشی خوانا', maxPoints: 30, guidance: 'نشانی خام طولانی نمایش داده نشود.' },
      { id: 'r3', label: 'آزمایش و صحت عملکرد همه لینک‌ها در Slide Show', maxPoints: 25, guidance: 'هیچ لینک شکسته نباشد.' },
    ],
  },
  {
    id: 'ex-m5-32',
    moduleId: 'presentation',
    level: 'intermediate',
    title: 'تمرین ۳۲: طراحی دکمه‌های عملیاتی (Action Buttons) ناوبری',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'دکمه‌های گرافیکی آماده «خانه»، «صفحه قبلی» و «صفحه بعدی» را در پایین اسلایدها قرار دهید تا ارائه شبیه یک اپلیکیشن شود.',
    requiredSteps: [
      'از Insert > Shapes در انتهای فهرست (Action Buttons) آیکون Home، Back و Next را روی اسلاید ۳ درج کنید.',
      'در پنجره Action Settings اکشن کلیک Home را روی Slide 2 (فهرست) یا First Slide تنظیم نمایید.',
      'دکمه‌ها را با اندازه کوچک و رنگ ملایم هماهنگ با تم در گوشه پایین اسلاید بچینید.',
      'مجموعه دکمه‌ها را روی سایر اسلایدهای داخلی کپی کرده و عملکرد همگی را در Slide Show آزمایش کنید.',
    ],
    expectedResult:
      'دکمه‌های ناوبری یکدست و کارآمد در گوشه پایین صفحات برای کنترل سریع ارائه بدون صفحه‌کلید.',
    rubric: [
      { id: 'r1', label: 'استفاده از Action Buttons با پیوند صحیح در Action Settings', maxPoints: 45, guidance: 'هر سه دکمه هدف دقیق داشته باشند.' },
      { id: 'r2', label: 'طراحی ظریف، کوچک و هماهنگ با تم ارائه', maxPoints: 30, guidance: 'دکمه‌ها حواس مخاطب را پرت نکنند.' },
      { id: 'r3', label: 'قرارگیری ثابت در تمام اسلایدهای داخلی', maxPoints: 25, guidance: 'پرش بین صفحات ثابت باشد.' },
    ],
  },
  {
    id: 'ex-m5-33',
    moduleId: 'presentation',
    level: 'intermediate',
    title: 'تمرین ۳۳: سازمان‌دهی ارائه بزرگ با Sections (بخش‌بندی)',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'یک ارائه چندفصلی را در پنل اسلایدها با Sections دسته‌بندی کنید تا ویرایش و جابه‌جایی فصول ساده شود.',
    requiredSteps: [
      'یک ارائه ۹ اسلایدی بسازید (۳ اسلاید مقدمه، ۳ اسلاید آموزش اصلی، ۳ اسلاید جمع‌بندی).',
      'بالای اسلاید ۱ راست‌کلیک کرده Add Section بزنید و نام آن را «مقدمه» بگذارید.',
      'مشابه آن بخش‌های «آموزش اصلی» (بالای اسلاید ۴) و «جمع‌بندی» (بالای اسلاید ۷) را ایجاد نمایید.',
      'بخش‌ها را Collapse کنید و با کشیدن نام یک Section، کل اسلایدهای آن فصل را هم‌زمان جابه‌جا کنید.',
    ],
    expectedResult:
      'ارائه ۹ اسلایدی کاملاً ساختاریافته در سه Section نام‌گذاری‌شده و قابل جمع‌شدن.',
    rubric: [
      { id: 'r1', label: 'ایجاد و نام‌گذاری فارسی دقیق ۳ Section', maxPoints: 45, guidance: 'هر بخش دقیقاً اسلایدهای مرتبط را بپوشاند.' },
      { id: 'r2', label: 'توانایی Collapse/Expand و جابه‌جایی یکپارچه بخش', maxPoints: 35, guidance: 'اسلایدهای بخش با هم جابه‌جا شوند.' },
      { id: 'r3', label: 'نظم نهایی در نمای Slide Sorter', maxPoints: 20, guidance: 'ساختار منطقی و تمیز.' },
    ],
  },
  {
    id: 'ex-m5-34',
    moduleId: 'presentation',
    level: 'intermediate',
    title: 'تمرین ۳۴: مخفی‌سازی اسلایدها (Hide Slide) برای نسخه‌های پشتیبان',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'اسلایدهای دارای جزئیات اضافه یا پاسخ تمرین‌ها را بدون حذف از فایل، برای اجرای اصلی پنهان کنید.',
    requiredSteps: [
      'در یک ارائه ۶ اسلایدی، دو اسلاید جزئیات فنی (مثلاً اسلاید ۳ و ۵) قرار دهید.',
      'روی اسلاید ۳ کلیک راست کرده و گزینه Hide Slide را بزنید (شماره آن خط‌خورده می‌شود).',
      'ارائه را با F5 اجرا کنید و ببینید برنامه خودکار از اسلاید ۲ به ۴ می‌پرد.',
      'حین Slide Show عدد 3 و سپس Enter را بزنید تا ببینید در صورت پرسش مخاطب، اسلاید مخفی همچنان قابل نمایش است.',
    ],
    expectedResult:
      'اسلایدهای پشتیبان با موفقیت مخفی شده‌اند اما بدون حذف اطلاعات در مواقع نیاز با شماره اسلاید باز می‌شوند.',
    rubric: [
      { id: 'r1', label: 'مخفی‌سازی دقیق اسلایدهای پشتیبان با Hide Slide', maxPoints: 40, guidance: 'نشانه خط‌خوردگی روی شماره دیده شود.' },
      { id: 'r2', label: 'پرش صحیح هنگام اجرای خطی Slide Show', maxPoints: 35, guidance: 'اسلاید مخفی خودکار نمایش داده نشود.' },
      { id: 'r3', label: 'فراخوانی دستی اسلاید مخفی با شماره + Enter', maxPoints: 25, guidance: 'تکنیک حرفه‌ای پاسخ به پرسش‌ها.' },
    ],
  },
  {
    id: 'ex-m5-slides',
    moduleId: 'presentation',
    level: 'intermediate',
    title: 'تمرین ۳۵: طراحی ارائه حرفه‌ای ۶ اسلایدی با تم، نمودار، انیمیشن و پیوند در PowerPoint',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'یک ارائه آموزشی ۶ اسلایدی با موضوع «راهنمای ایمنی دیجیتال خانواده» طراحی کنید که شامل تم یکدست، SmartArt، نمودار، گذار اسلاید و منوی پیوند تعاملی باشد.',
    requiredSteps: [
      'یک ارائه جدید با نسبت 16:9 و یک تم تمیز و خوانا ایجاد کنید.',
      'اسلاید ۱: عنوان و نام ارائه‌دهنده | اسلاید ۲: فهرست مطالب با پیوند (Hyperlink) به اسلایدهای ۳ تا ۶.',
      'اسلاید ۳: نکات رمز عبور قوی با SmartArt | اسلاید ۴: درج یک تصویر مرتبط و کادربندی تمیز.',
      'اسلاید ۵: یک نمودار ستونی از ساعات استفاده هفتگی از دستگاه‌ها | اسلاید ۶: جمع‌بندی همراه دکمه بازگشت به فهرست.',
      'گذار ملایم Fade را روی کل ارائه (Apply To All) اعمال کرده، شماره اسلاید را در همه صفحات به جز صفحه اول فعال کنید و با نام «Digital_Safety_Deck.pptx» ذخیره نمایید.',
    ],
    sampleFile: {
      fileName: 'presentation_outline.txt',
      mimeType: 'text/plain;charset=utf-8',
      description: 'متن ساختار پیشنهادی اسلایدها برای کپی سریع در PowerPoint',
      content: 'اسلاید ۱: راهنمای ایمنی دیجیتال خانواده\nاسلاید ۲: فهرست (۱. رمز عبور قوی | ۲. امنیت مرورگر | ۳. آمار کاربری | ۴. جمع‌بندی)\nاسلاید ۳: چهار قانون گذرواژه ایمن (حداقل ۱۲ کاراکتر، ترکیب نمادها، رمز یکتا، فعال‌سازی 2FA)\nاسلاید ۴: نشانه‌های سایت معتبر (پروتکل HTTPS، دامنه صحیح، نبود لینک مشکوک)\nاسلاید ۵: میانگین ساعات هفتگی (آموزش: ۶، کار: ۱۰، مطالعه: ۴، تفریح: ۵)\nاسلاید ۶: جمع‌بندی و دکمه بازگشت به فهرست\n',
    },
    expectedResult:
      'ارائه ۶ اسلایدی یکپارچه، بدون شلوغی متن، دارای پیوندهای فعال میان فهرست و اسلایدها، گذار یکنواخت و شماره اسلاید غیرفعال روی جلد.',
    rubric: [
      { id: 'r1', label: 'ساختار ۶ اسلاید با تم هماهنگ و فونت خوانا', maxPoints: 25, guidance: 'کنتراست بالا و پرهیز از متن‌های طولانی.' },
      { id: 'r2', label: 'درج صحیح SmartArt، تصویر و نمودار عددی', maxPoints: 30, guidance: 'ترازبندی تمیز عناصر.' },
      { id: 'r3', label: 'عملکرد دقیق پیوندهای بین اسلایدها (Hyperlinks)', maxPoints: 25, guidance: 'پرش به اسلاید هدف و بازگشت به فهرست.' },
      { id: 'r4', label: 'اعمال گذار یکدست و شماره‌گذاری صحیح اسلایدها', maxPoints: 20, guidance: 'صفحه جلد بدون شماره باشد.' },
    ],
  },

  // ==================== ADVANCED (36–50) ====================
  {
    id: 'ex-m5-36',
    moduleId: 'presentation',
    level: 'advanced',
    title: 'تمرین ۳۶: سفارشی‌سازی Slide Master برای لوگوی ثابت و فونت کل ارائه',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'به جای کپی‌کردن دستی لوگو روی ده‌ها اسلاید، آن را یک‌بار در Slide Master قرار دهید تا در کل ارائه قفل و یکپارچه باشد.',
    requiredSteps: [
      'یک ارائه ۵ اسلایدی باز کنید و از تب View روی Slide Master کلیک نمایید.',
      'حتماً اسلاید شماره ۱ (مادر اصلی در بالاترین سطح لیست سمت چپ) را انتخاب کنید.',
      'یک لوگو یا نماد کوچک در گوشه بالا-چپ درج کرده و فونت تیترها را روی یک فونت فارسی ثابت تنظیم کنید.',
      'دکمه Close Master View را بزنید و مطمئن شوید لوگو روی تمام اسلایدهای داخلی ظاهر شده و قابل جابه‌جایی تصادفی نیست.',
    ],
    expectedResult:
      'تمام اسلایدها به شکل یکپارچه و قفل‌شده دارای لوگوی سازمانی و تایپوگرافی هماهنگ هستند.',
    rubric: [
      { id: 'r1', label: 'ویرایش اسلاید مادر اصلی در View > Slide Master', maxPoints: 45, guidance: 'روی اسلاید اول بالای درخت اعمال شود.' },
      { id: 'r2', label: 'ثابت‌شدن لوگو و فونت در کل اسلایدهای ارائه', maxPoints: 35, guidance: 'کاربر عادی نتواند لوگو را حرکت دهد.' },
      { id: 'r3', label: 'بستن صحیح Master View و بررسی نتیجه نهایی', maxPoints: 20, guidance: 'تداخل با متن‌های اسلاید نباشد.' },
    ],
  },
  {
    id: 'ex-m5-37',
    moduleId: 'presentation',
    level: 'advanced',
    title: 'تمرین ۳۷: ساخت Custom Layout اختصاصی داخل Slide Master',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'یک الگوی صفحه جدید به نام «کارت معرفی مدرس» با جایگاه‌های آماده عکس و متن بسازید تا هر بار با یک کلیک قابل استفاده باشد.',
    requiredSteps: [
      'وارد View > Slide Master شوید و با Insert Layout یک چیدمان جدید بسازید و نامش را «Trainer Profile» بگذارید.',
      'از Insert Placeholder یک Picture Placeholder در سمت راست و یک Text Placeholder در سمت چپ درج نمایید.',
      'یک نوار رنگی ظریف ثابت پایین چیدمان طراحی کنید و Close Master View را بزنید.',
      'در نمای Normal روی New Slide کلیک کنید و اسلاید جدید خود را با چیدمان «Trainer Profile» پر نمایید.',
    ],
    expectedResult:
      'یک Layout قابل استفاده مجدد در منوی New Slide که طراحی پروفایل‌های متعدد را ظرف چند ثانیه ممکن می‌کند.',
    rubric: [
      { id: 'r1', label: 'ایجاد و نام‌گذاری صحیح Layout جدید در Master', maxPoints: 35, guidance: 'در منوی New Slide قابل انتخاب باشد.' },
      { id: 'r2', label: 'درج درست Placeholderهای تصویر و متن', maxPoints: 40, guidance: 'آیکون درج عکس روی Placeholder فعال باشد.' },
      { id: 'r3', label: 'ساخت موفق حداقل یک اسلاید واقعی با این الگو', maxPoints: 25, guidance: 'چیدمان تمیز و حرفه‌ای.' },
    ],
  },
  {
    id: 'ex-m5-38',
    moduleId: 'presentation',
    level: 'advanced',
    title: 'تمرین ۳۸: طراحی اسلایدهای پویا با گذار سینمایی Morph',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'با قابلیت قدرتمند Morph حرکت نرم، تغییر اندازه و چرخش اشیاء بین دو اسلاید متوالی را بدون انیمیشن‌های پیچیده بسازید.',
    requiredSteps: [
      'در اسلاید ۱ یک دایره بزرگ رنگی در مرکز و یک عنوان درشت زیر آن قرار دهید.',
      'اسلاید ۱ را Duplicate کنید (Ctrl+D) تا اسلاید ۲ با همان اشیاء ساخته شود.',
      'در اسلاید ۲ دایره را کوچک‌تر کرده و به گوشه بالا-راست ببرید، متن دوم را وارد کرده و روی اسلاید ۲ گذار Transitions > Morph بگذارید.',
      'اسلاید ۳ را برای مرحله بعدی اضافه کرده و در Slide Show حرکت نرم و پیوسته اشیاء را تست کنید.',
    ],
    expectedResult:
      'ارائه سینمایی با انتقال بی‌نقص و روان اشیاء میان اسلایدها (در حد ویدیو موشن‌گرافیک ساده).',
    rubric: [
      { id: 'r1', label: 'تکثیر اسلاید اصلی برای حفظ هویت اشیاء مشترک', maxPoints: 35, guidance: 'کپی با Ctrl+D انجام شود.' },
      { id: 'r2', label: 'تغییر موقعیت/اندازه و اعمال Morph روی اسلاید مقصد', maxPoints: 45, guidance: 'حرکت نرم و بدون پرش اجرا شود.' },
      { id: 'r3', label: 'کیفیت زیبایی و هماهنگی در Slide Show', maxPoints: 20, guidance: 'Duration حدود 1 تا 1.5 ثانیه.' },
    ],
  },
  {
    id: 'ex-m5-39',
    moduleId: 'presentation',
    level: 'advanced',
    title: 'تمرین ۳۹: ساخت منوی تعاملی با Slide Zoom و Summary Zoom',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'ارائه خود را مانند یک صفحه تعاملی Prezi طراحی کنید تا هنگام کلیک روی هر سرفصل، دوربین به آن بخش زوم کرده و دوباره بازگردد.',
    requiredSteps: [
      'یک ارائه بخش‌بندی‌شده با ۳ فصل (هر فصل حداقل ۲ اسلاید) ایجاد کنید.',
      'در اسلاید ۲ از Insert > Zoom > Summary Zoom استفاده کرده و اسلاید آغازین هر ۳ فصل را انتخاب نمایید.',
      'یا با Slide Zoom تصاویر بندانگشتی زنده فصل‌ها را روی منو بچینید و تیک Return to Zoom را در تب Zoom بزنید.',
      'در Slide Show روی فصل اول کلیک کنید و بازگشت خودکار دوربین به منوی اصلی را بررسی نمایید.',
    ],
    expectedResult:
      'ارائه غیرخطی و بسیار چشم‌نواز با بزرگ‌نمایی زنده به درون هر فصل و بازگشت خودکار به فهرست.',
    rubric: [
      { id: 'r1', label: 'ساخت صحیح Summary Zoom یا Slide Zoom سه‌فصلی', maxPoints: 45, guidance: 'کارت‌های زنده به اسلاید هدف متصل باشند.' },
      { id: 'r2', label: 'فعال‌سازی گزینه Return to Zoom', maxPoints: 35, guidance: 'پس از پایان فصل به منو برگردد.' },
      { id: 'r3', label: 'تنظیم چیدمان تمیز صفحه فهرست تعاملی', maxPoints: 20, guidance: 'بدون هم‌پوشانی کارت‌ها.' },
    ],
  },
  {
    id: 'ex-m5-40',
    moduleId: 'presentation',
    level: 'advanced',
    title: 'تمرین ۴۰: انیمیشن مسیر حرکت سفارشی (Motion Paths)',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'یک آیکون یا شیء را دقیقاً روی مسیر دلخواه (خط مستقیم، قوس یا مسیر آزاد) از نقطه A به نقطه B حرکت دهید.',
    requiredSteps: [
      'در یک اسلاید، سه ایستگاه «شروع»، «میانه» و «پایان» را با دایره‌های شماره‌دار طراحی کنید.',
      'یک آیکون (مثلاً هواپیما، فلش یا خودرو) روی نقطه شروع قرار دهید.',
      'از Animations > Motion Paths گزینه Lines یا Custom Path را انتخاب کرده و نقطه پایان را دقیقاً روی ایستگاه هدف بکشید.',
      'گزینه‌های Smooth Start و Smooth End را در Effect Options تنظیم کرده و در Slide Show تست نمایید.',
    ],
    expectedResult:
      'حرکت روان و دقیق آیکون دقیقاً از ایستگاه مبدا تا مقصد با شتاب‌گیری طبیعی.',
    rubric: [
      { id: 'r1', label: 'رسم دقیق نقطه شروع و پایان مسیر Motion Path', maxPoints: 45, guidance: 'آیکون روی مرکز دایره هدف بایستد.' },
      { id: 'r2', label: 'تنظیم Smooth Start/End و مدت زمان منطقی', maxPoints: 30, guidance: 'حرکت خیلی سریع یا خیلی کند نباشد.' },
      { id: 'r3', label: 'ظاهر منظم ایستگاه‌ها و مسیر گرافیکی', maxPoints: 25, guidance: 'قابلیت درک سریع فرآیند.' },
    ],
  },
  {
    id: 'ex-m5-41',
    moduleId: 'presentation',
    level: 'advanced',
    title: 'تمرین ۴۱: انیمیشن شرطی تعاملی با Trigger (ماشه کلیک)',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'پاسخ یا توضیحات تکمیلی را طوری برنامه‌ریزی کنید که تنها هنگام کلیک مستقیم روی یک دکمه خاص نمایش داده شوند.',
    requiredSteps: [
      'یک اسلاید شامل سه کلید «نکته ۱»، «نکته ۲» و «نکته ۳» و سه باکس توضیح در پایین آن بسازید.',
      'برای هر باکس توضیح انیمیشن ورودی Fade اضافه نمایید.',
      'در تب Animations روی Trigger > On Click of زده و هر باکس را به دکمه متناظر خودش متصل کنید.',
      'در Slide Show دکمه‌ها را به ترتیب دلخواه (مثلاً ابتدا ۳ و سپس ۱) کلیک کرده و نمایش دقیق باکس مربوطه را بررسی کنید.',
    ],
    expectedResult:
      'یک اسلاید تعاملی کاملاً شبیه وب‌اپلیکیشن که به کلیک کاربر روی هر تب/دکمه پاسخ مستقل می‌دهد.',
    rubric: [
      { id: 'r1', label: 'اتصال صحیح هر ۳ باکس توضیح به Trigger دکمه متناظر', maxPoints: 50, guidance: 'نام دکمه‌ها در Selection Pane واضح باشد.' },
      { id: 'r2', label: 'عملکرد مستقل کلیک در هر ترتیب دلخواه', maxPoints: 35, guidance: 'وابسته به ترتیب خطی نباشد.' },
      { id: 'r3', label: 'تمیزی طراحی و وضوح حالت تعاملی برای کاربر', maxPoints: 15, guidance: 'راهنمای کوتاه «کلیک کنید» درج شود.' },
    ],
  },
  {
    id: 'ex-m5-42',
    moduleId: 'presentation',
    level: 'advanced',
    title: 'تمرین ۴۲: تایپوگرافی مدرن با قرار دادن تصویر درون متن (Intersect)',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'یک اسلاید جلد مجله‌ای بسازید که داخل حروف ضخیم عنوان، یک تصویر مناظر یا فناوری دیده شود.',
    requiredSteps: [
      'یک تصویر باکیفیت افقی روی کل اسلاید قرار دهید.',
      'روی تصویر یک عنوان خیلی درشت و ضخیم (اندازه 110+ Bold) بنویسید.',
      'ابتدا تصویر را انتخاب کنید، سپس با Shift متن را اضافه انتخاب نمایید و از Shape Format > Merge Shapes گزینه Intersect را بزنید.',
      'یا از Text Options > Text Fill > Picture or texture fill استفاده کنید و سایه بسیار ظریفی به متن بدهید.',
    ],
    expectedResult:
      'یک اسلاید جلد خلاقانه و باکیفیت که تصویر دقیقاً درون حروف تیتر نمایش داده می‌شود.',
    rubric: [
      { id: 'r1', label: 'ترکیب دقیق تصویر و متن درشت با Intersect یا Text Fill', maxPoints: 50, guidance: 'وضوح برش حروف بالا باشد.' },
      { id: 'r2', label: 'انتخاب فونت ضخیم و تصویر پرکنتراست', maxPoints: 30, guidance: 'عنوان به راحتی خوانده شود.' },
      { id: 'r3', label: 'پس‌زمینه تمیز و تعادل بصری اسلاید جلد', maxPoints: 20, guidance: 'حاشیه خالی متناسب.' },
    ],
  },
  {
    id: 'ex-m5-43',
    moduleId: 'presentation',
    level: 'advanced',
    title: 'تمرین ۴۳: ابزارهای طراحی برداری (Eyedropper و Merge Shapes)',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'با ابزار قطره‌چکان رنگ دقیق لوگو را استخراج کنید و با Combine، Subtract و Union اشکال گرافیکی یکتا بسازید.',
    requiredSteps: [
      'یک تصویر رنگی یا لوگو را در اسلاید درج کنید.',
      'یک مستطیل بکشید و با Shape Fill > Eyedropper یکی از رنگ‌های دقیق روی لوگو را بردارید.',
      'دو دایره هم‌پوشان رسم کرده و از Merge Shapes عملیات Subtract (برش هلالی) و در مثال دیگر Union را آزمایش کنید.',
      'از شکل ساخته‌شده برای ایجاد یک قاب گرافیکی اختصاصی در کنار تصویر استفاده نمایید.',
    ],
    expectedResult:
      'طرح گرافیکی اختصاصی هم‌رنگ دقیق تصویر بدون نیاز به نرم‌افزارهای سنگین طراحی.',
    rubric: [
      { id: 'r1', label: 'نمونه‌برداری دقیق رنگ با ابزار Eyedropper', maxPoints: 35, guidance: 'رنگ دقیقاً منطبق بر لوگو باشد.' },
      { id: 'r2', label: 'ساخت موفق حداقل دو شکل جدید با Subtract و Union', maxPoints: 45, guidance: 'خروجی یک شیء برداری واحد شود.' },
      { id: 'r3', label: 'ترکیب تمیز در اسلاید نهایی', maxPoints: 20, guidance: 'ظاهر منظم و حرفه‌ای.' },
    ],
  },
  {
    id: 'ex-m5-44',
    moduleId: 'presentation',
    level: 'advanced',
    title: 'تمرین ۴۴: کار با Presenter View و ابزارهای نشانگر حین ارائه',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'ارائه در حالت دو نمایشگر را شبیه‌سازی کنید و با نشانگر لیزری، قلم حاشیه‌نویسی و See All Slides سخنرانی حرفه‌ای اجرا نمایید.',
    requiredSteps: [
      'در تب Slide Show تیک Use Presenter View را فعال کنید.',
      'حتی با یک مانیتور، ارائه را اجرا کرده و با Alt+F5 وارد نمای Presenter View شوید.',
      'با ابزار Laser Pointer (Ctrl+L) و Highlighter روی نکات کلیدی اسلاید تمرکز ایجاد کنید.',
      'با دکمه See All Slides مستقیم به یک اسلاید دیگر بپرید و حاشیه‌نویسی‌های موقت را در خروج Discard نمایید.',
    ],
    expectedResult:
      'تسلط عملی بر ابزارهای کنترل زنده ارائه، تایمر سخنرانی، یادداشت‌های خصوصی و نشانگر لیزری.',
    rubric: [
      { id: 'r1', label: 'فعال‌سازی و ورود درست به نمای Presenter View', maxPoints: 40, guidance: 'مشاهده اسلاید بعدی و یادداشت هم‌زمان.' },
      { id: 'r2', label: 'کاربرد عملی Laser Pointer و See All Slides', maxPoints: 35, guidance: 'میان‌برها سریع اجرا شوند.' },
      { id: 'r3', label: 'پاک‌سازی صحیح خطوط آزمایشی پس از پایان ارائه', maxPoints: 25, guidance: 'اسلاید اصلی کثیف ذخیره نشود.' },
    ],
  },
  {
    id: 'ex-m5-45',
    moduleId: 'presentation',
    level: 'advanced',
    title: 'تمرین ۴۵: زمان‌بندی خودکار (Rehearse Timings) و حالت کیوسک (Kiosk Mode)',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'ارائه‌ای بسازید که برای نمایشگاه یا مانیتور سالن انتظار به صورت خودکار با زمان‌بندی دقیق ورق بخورد و تکرار شود.',
    requiredSteps: [
      'یک ارائه ۴ اسلایدی تبلیغاتی/اطلاع‌رسانی ایجاد کنید.',
      'از Slide Show > Rehearse Timings اجرا را آغاز کرده، هر اسلاید را ۴ تا ۵ ثانیه نگه دارید و زمان‌ها را ذخیره کنید.',
      'در Set Up Slide Show گزینه Browsed at a kiosk (full screen) را فعال نمایید.',
      'مطمئن شوید گزینه Use Timings فعال است و با F5 چرخه خودکار و بی‌انتهای ارائه را بررسی کنید.',
    ],
    expectedResult:
      'ارائه کیوسکی کاملاً خودکار که با زمان ثبت‌شده هر صفحه را ورق می‌زند و پس از پایان از نو شروع می‌شود.',
    rubric: [
      { id: 'r1', label: 'ثبت زمان‌بندی منطقی با Rehearse Timings', maxPoints: 40, guidance: 'زمان هر اسلاید در Slide Sorter دیده شود.' },
      { id: 'r2', label: 'فعال‌سازی دقیق حالت Browsed at a kiosk', maxPoints: 35, guidance: 'تیک Loop continuously خودکار فعال می‌شود.' },
      { id: 'r3', label: 'تست اجرای خودکار و برگشت به اسلاید اول', maxPoints: 25, guidance: 'بدون نیاز به کلیک دست.' },
    ],
  },
  {
    id: 'ex-m5-46',
    moduleId: 'presentation',
    level: 'advanced',
    title: 'تمرین ۴۶: ساخت Custom Slide Shows برای دو مخاطب مختلف در یک فایل',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'به جای نگه‌داری دو فایل جداگانه برای «مدیریت» و «تیم فنی»، دو لیست پخش مجزا در همان یک فایل PowerPoint بسازید.',
    requiredSteps: [
      'یک ارائه ۶ اسلایدی آماده کنید (مثلاً ۲ اسلاید کلی، ۲ اسلاید مالی مدیریتی، ۲ اسلاید فنی).',
      'از مسیر Slide Show > Custom Slide Show > Custom Shows یک نمایش به نام «نسخه مدیریت» با اسلایدهای ۱، ۲، ۳ و ۴ بسازید.',
      'یک نمایش دوم به نام «نسخه فنی» با اسلایدهای ۱، ۲، ۵ و ۶ تعریف نمایید.',
      'با دکمه Show هر دو نسخه را مستقل اجرا و صحت ترتیب را تأیید کنید.',
    ],
    expectedResult:
      'یک فایل واحد که دو ارائه هدفمند و متمایز را برای دو گروه مخاطب بدون تکرار فایل‌ها مدیریت می‌کند.',
    rubric: [
      { id: 'r1', label: 'ساخت دو نمایش سفارشی با نام‌گذاری شفاف', maxPoints: 45, guidance: 'هر دو در منوی Custom Show موجود باشند.' },
      { id: 'r2', label: 'انتخاب دقیق اسلایدهای مرتبط در هر نسخه', maxPoints: 35, guidance: 'ترتیب منطقی رعایت شود.' },
      { id: 'r3', label: 'اجرای موفق هر دو نمایش مستقل', maxPoints: 20, guidance: 'بدون خطا یا نمایش اسلاید اضافی.' },
    ],
  },
  {
    id: 'ex-m5-47',
    moduleId: 'presentation',
    level: 'advanced',
    title: 'تمرین ۴۷: تنظیمات چاپ جزوه (Handouts) با خطوط یادداشت‌برداری',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'ارائه را به شکل یک جزوه کلاسی تمیز با ۳ اسلاید در هر صفحه همراه با خطوط نقطه‌چین یادداشت‌برداری چاپ/PDF کنید.',
    requiredSteps: [
      'وارد File > Print شوید و به جای Full Page Slides گزینه Handouts > 3 Slides را انتخاب کنید.',
      'گزینه Frame Slides را فعال کرده تا دور اسلایدهای سفید کادر ظریف بیفتد.',
      'از Edit Header & Footer بخش Notes and Handouts نام دوره و تاریخ چاپ را وارد نمایید.',
      'با Print Preview صفحه‌آرایی را بررسی کرده و خروجی را روی PDF ذخیره کنید.',
    ],
    expectedResult:
      'جزوه چاپی و PDF استاندارد شامل ۳ اسلاید کوچک سمت چپ و خطوط یادداشت‌برداری مخاطبان در کنار آن.',
    rubric: [
      { id: 'r1', label: 'انتخاب صحیح طرح چاپی 3 Slides Handout', maxPoints: 40, guidance: 'خطوط یادداشت‌برداری کنار اسلایدها ظاهر شوند.' },
      { id: 'r2', label: 'فعال‌سازی Frame Slides و سرصفحه/پاصفحه جزوه', maxPoints: 35, guidance: 'اطلاعات دوره بالای برگه دیده شود.' },
      { id: 'r3', label: 'ذخیره خروجی مرتب PDF', maxPoints: 25, guidance: 'صفحه‌بندی بدون بریدگی.' },
    ],
  },
  {
    id: 'ex-m5-48',
    moduleId: 'presentation',
    level: 'advanced',
    title: 'تمرین ۴۸: فشرده‌سازی تصاویر و جاسازی فونت‌ها (Embed Fonts)',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'حجم فایل سنگین PowerPoint را بهینه کنید و فونت فارسی استفاده‌شده را داخل فایل جاسازی نمایید تا در سیستم دیگر به هم نریزد.',
    requiredSteps: [
      'یکی از تصاویر ارائه را انتخاب کرده و از Picture Format > Compress Pictures وضوح Email یا Web (150 ppi) را روی تمام تصاویر اعمال کنید.',
      'مسیر File > Options > Save را باز کرده و تیک Embed fonts in the file را بزنید.',
      'گزینه Embed only the characters used in the presentation را برای سبک‌تر ماندن فایل انتخاب نمایید.',
      'حجم فایل قبل و بعد از فشرده‌سازی را مقایسه و با Save As ذخیره کنید.',
    ],
    expectedResult:
      'ارائه سبک، سریع و ایمن که روی هر رایانه دیگری حتی بدون نصب فونت فارسی شما، بدون به‌هم‌ریختگی باز می‌شود.',
    rubric: [
      { id: 'r1', label: 'فشرده‌سازی صحیح تمام تصاویر در Compress Pictures', maxPoints: 40, guidance: 'تیک Apply only to this picture برداشته شود.' },
      { id: 'r2', label: 'فعال‌سازی دقیق Embed fonts in the file', maxPoints: 40, guidance: 'جاسازی فونت ذخیره گردد.' },
      { id: 'r3', label: 'مقایسه منطقی حجم و حفظ کیفیت بصری', maxPoints: 20, guidance: 'تصاویر تار یا پیکسلی نشوند.' },
    ],
  },
  {
    id: 'ex-m5-49',
    moduleId: 'presentation',
    level: 'advanced',
    title: 'تمرین ۴۹: خروجی ویدیویی (MP4)، فایل نمایش مستقیم (PPSX) و رمزگذاری',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'ارائه را به سه قالب کاربردی تبدیل کنید: ویدیوی قابل انتشار در شبکه‌ها، فایل اجرای مستقیم PPSX و نسخه محافظت‌شده با رمز عبور.',
    requiredSteps: [
      'از File > Export > Create a Video کیفیت Full HD (1080p) و زمان 5 ثانیه برای هر اسلاید تنظیم کرده و خروجی MP4 بسازید.',
      'با Save As یک نسخه با پسوند PowerPoint Show (*.ppsx) ذخیره کنید تا با دوبار کلیک مستقیم تمام‌صفحه اجرا شود.',
      'در File > Info > Protect Presentation گزینه Encrypt with Password را بررسی کرده و یک نسخه رمزدار ذخیره نمایید.',
      'هر سه خروجی را تست کنید و کاربرد هر کدام را در یادداشت پایین اسلاید آخر بنویسید.',
    ],
    expectedResult:
      'تولید سه خروجی حرفه‌ای و سالم شامل MP4، PPSX و فایل اصلی رمزگذاری‌شده.',
    rubric: [
      { id: 'r1', label: 'ساخت موفق ویدیوی MP4 با کیفیت 1080p', maxPoints: 35, guidance: 'ویدیو روان و بدون افت کیفیت باشد.' },
      { id: 'r2', label: 'ذخیره صحیح نسخه اجرای مستقیم .ppsx', maxPoints: 35, guidance: 'با دوبار کلیک وارد Slide Show شود.' },
      { id: 'r3', label: 'اعمال صحیح رمز عبور با Encrypt with Password', maxPoints: 30, guidance: 'رمز هنگام بازگشایی درخواست شود.' },
    ],
  },
  {
    id: 'ex-m5-50',
    moduleId: 'presentation',
    level: 'advanced',
    title: 'تمرین ۵۰: پروژه پایانی ارائه مدیریتی ۱۰ اسلایدی کامل در PowerPoint',
    softwareTarget: 'Microsoft PowerPoint',
    description:
      'تمامی مهارت‌های آموخته‌شده فصل ۵ را در یک ارائه جامع ۱۰ اسلایدی (گزارش عملکرد سالانه یا معرفی طرح کسب‌وکار) یکپارچه کنید.',
    requiredSteps: [
      'در Slide Master تم رنگی اختصاصی، فونت فارسی یکدست و لوگوی ثابت گوشه اسلاید را تعریف کنید.',
      'شامل: اسلاید ۱ جلد مدرن، اسلاید ۲ منوی تعاملی (Summary Zoom یا Hyperlink)، اسلاید ۳–۴ اهداف با SmartArt و آیکون‌های برداری.',
      'اسلاید ۵–۶ جدول مقایسه‌ای تمیز و دو نمودار (ستونی و دایره‌ای) بدون نویز بصری.',
      'اسلاید ۷–۸ نقطه عطف با گذار Morph و یک عکس برش‌خورده با Crop to Shape همراه Speaker Notes برای همه صفحات.',
      'اسلاید ۹–۱۰ نتیجه‌گیری و راه‌های ارتباطی با دکمه بازگشت به خانه؛ خروجی نهایی را در دو قالب PPTX و PDF ذخیره نمایید.',
    ],
    expectedResult:
      'یک ارائه مدیریتی ۱۰ اسلایدی بی‌نقص، یکپارچه، تعاملی و کاملاً آماده اجرا در جلسات رسمی و دفاعیه.',
    rubric: [
      { id: 'r1', label: 'طراحی یکدست در Slide Master و رعایت سلسله‌مراتب تایپوگرافی', maxPoints: 25, guidance: 'تمامی اسلایدها هویت واحد داشته باشند.' },
      { id: 'r2', label: 'کیفیت محتوای بصری (SmartArt، نمودار، جدول، آیکون و عکس)', maxPoints: 25, guidance: 'پرهیز از شلوغی و دیوار متن.' },
      { id: 'r3', label: 'اجرای صحیح ناوبری تعاملی (Zoom/Links) و گذار Morph', maxPoints: 25, guidance: 'تمام لینک‌ها و انیمیشن‌ها روان باشند.' },
      { id: 'r4', label: 'یادداشت‌های سخنران، شماره‌گذاری صحیح و دو خروجی PPTX/PDF', maxPoints: 25, guidance: 'صفحه جلد بدون شماره و PDF کاملاً سالم.' },
    ],
  },
];
