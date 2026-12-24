import { Lesson } from '../types/icdl';

export const LESSONS_PART_2: Lesson[] = [
  // ==================== MODULE 5: PRESENTATION — POWERPOINT (6 MICRO-LESSONS) ====================
  {
    id: 'm5-l1',
    moduleId: 'presentation',
    level: 'beginner',
    order: 1,
    title: 'شروع کار با PowerPoint: ساخت ارائه، اسلاید جدید (Ctrl+M) و چیدمان',
    durationMinutes: 18,
    introduction:
      'نرم‌افزار PowerPoint برای ساخت اسلایدهای جذاب جهت تدریس، جلسات کاری و ارائه‌های دانشگاهی است. در اولین درس پاورپوینت یاد می‌گیریم چطور ارائه جدید بسازیم، اسلاید تازه اضافه کنیم (Ctrl + M)، چیدمان درست (Layout) را برگزینیم و ترتیب اسلایدها را مرتب کنیم.',
    englishSummary: 'Creating Presentations, New Slide (Ctrl+M vs Ctrl+N), Slide Layouts, and Slide Sorter View.',
    persianTranslationNote:
      'ترجمه منوها: Blank Presentation (ارائه خالی جدید)، New Slide (اسلاید جدید با Ctrl+M)، Layout (چیدمان آماده جایگاه تیتر و متن)، Slide Sorter (نمای مرتب‌سازی کوچک اسلایدها کنار هم).',
    objectives: [
      'تمایز میان فایل ارائه جدید (Ctrl + N) و افزودن اسلاید جدید در فایل فعلی (Ctrl + M)',
      'انتخاب چیدمان مناسب برای هر صفحه از Home > Layout (مثل Title Slide یا Two Content)',
      'جابه‌جایی ترتیب، کپی (Ctrl + D) و حذف اسلایدها در نمای Slide Sorter',
    ],
    prerequisites: ['آشنایی پایه با Word و تایپ فارسی'],
    steps: [
      {
        title: 'گام ۱: اسلاید اول (Title Slide) و افزودن اسلاید جدید با Ctrl + M',
        instruction:
          'وقتی Blank Presentation را باز می‌کنید، اسلاید اول کادر عنوان و زیرعنوان دارد. برای ساخت اسلاید بعدی از تب Home روی New Slide بزنید یا کلیدهای Ctrl + M را فشار دهید. یادتان باشد Ctrl + N یک فایل پاورپوینت کاملاً جدید باز می‌کند، اما Ctrl + M اسلاید جدید در همین ارائه می‌سازد!',
        englishTerm: 'Home > New Slide (Ctrl + M) vs New Presentation (Ctrl + N)',
        persianTranslation: 'خانه ← اسلاید جدید (در همین فایل) در برابر فایل جدید',
        shortcut: 'Ctrl + M (افزودن اسلاید جدید)',
      },
      {
        title: 'گام ۲: انتخاب چیدمان اسلاید (Layout) و قانون ۶×۶',
        instruction:
          'در تب Home > Layout می‌توانید قالب داخلی اسلاید را عوض کنید: Title and Content برای متن یا عکس، Two Content برای مقایسه دوتایی و Blank برای صفحه کاملاً آزاد. نکته طلایی: در پاورپوینت هیچ‌گاه پاراگراف بلند ننویسید! از قانون ۶×۶ پیروی کنید: حداکثر ۶ خط کوتاه و در هر خط حدود ۶ کلمه کلیدی.',
        englishTerm: 'Home > Slides > Layout & 6x6 Readability Rule',
        persianTranslation: 'خانه ← چیدمان اسلاید و قانون ایجاز ۶×۶',
        beginnerNote: 'به کادرهای نقطه‌چین آماده روی اسلاید Placeholder می‌گویند که کار تراز کردن تیتر و متن را خودکار انجام می‌دهند.',
      },
      {
        title: 'گام ۳: جابه‌جایی سریع اسلایدها در نمای Slide Sorter',
        instruction:
          'از پایین صفحه سمت راست یا تب View روی Slide Sorter کلیک کنید تا تمام اسلایدها به صورت کوچک کنار هم چیده شوند. اینجا می‌توانید اسلایدی را با ماوس بکشید و جابه‌جا کنید یا با Ctrl + D یک نسخه کپی (Duplicate) از اسلاید بسازید.',
        englishTerm: 'View > Slide Sorter / Duplicate Slide (Ctrl + D)',
        persianTranslation: 'نما ← مرتب‌سازی اسلایدها / تکثیر اسلاید',
      },
    ],
    visualCaption: 'محیط PowerPoint: نمای اسلایدها، انتخاب Layout مناسب و ستون بندانگشتی اسلایدها.',
    visualImageKey: 'powerpoint-slide',
    videoId: 'vid-m5-1',
    exerciseId: 'ex-m5-slides',
    realWorldExample: {
      title: 'ساختن اسکلت ارائه ۴ اسلایدی معرفی یک کتاب یا پروژه',
      scenario: 'می‌خواهید سریعاً اسلاید جلد، فهرست، مقایسه دو روش و جمع‌بندی را بسازید.',
      outcome: 'سه بار Ctrl + M می‌زنید، برای اسلاید سوم Layout مقایسه (Two Content) را می‌گذارید و با Slide Sorter ترتیبشان را بازبینی می‌کنید.',
    },
    examTips: [
      'سوال فرق Ctrl + M (اسلاید جدید) و Ctrl + N (ارائه جدید) در بیشتر آزمون‌های پاورپوینت تکرار می‌شود.',
      'نمای Slide Sorter بهترین نما برای تغییر ترتیب یا حذف گروهی اسلایدهاست.',
    ],
    commonMistakes: [
      'کپی کردن یک صفحه کامل متن Word داخل اسلاید که مخاطب را خسته و بی‌حوصله می‌کند.',
      'زدن Ctrl + N هنگام خواستن اسلاید جدید و ساخت تصادفی چند فایل پاورپوینت خالی.',
    ],
    endExercise: {
      title: 'ساخت اسکلت اولیه ۴ اسلایدی و مرتب‌سازی در Slide Sorter',
      steps: [
        'یک ارائه خالی باز کرده و در اسلاید اول عنوان «مهارت‌های دیجیتال» و نام خودتان را بنویسید.',
        'سه بار Ctrl + M بزنید و روی اسلاید ۳ از Home > Layout چیدمان Two Content را انتخاب کنید.',
        'وارد نمای View > Slide Sorter شوید و جای اسلاید ۳ و ۴ را با ماوس عوض کرده و دوباره برگردانید.',
      ],
    },
    reviewQuestions: [
      'در پاورپوینت تفاوت کلیدهای Ctrl + M و Ctrl + N چیست؟',
      'چرا قانون ۶×۶ در طراحی متن اسلایدها اهمیت دارد؟',
    ],
    summary:
      'با افزودن اسلاید از طریق Ctrl + M، انتخاب Layout درست، رعایت اختصار ۶×۶ و مرتب‌سازی در Slide Sorter، اسکلت استاندارد هر ارائه را به‌راحتی می‌سازید.',
    assessment: [
      {
        id: 'm5-l1-q1',
        question: 'کدام کلید میانبر برای افزودن یک اسلاید جدید در فایل پاورپوینت فعلی به کار می‌رود؟',
        options: ['Ctrl + N', 'Ctrl + M', 'Ctrl + S', 'F5'],
        correctIndex: 1,
        explanation: 'کلیدهای Ctrl + M یک اسلاید تازه در ارائه جاری ایجاد می‌کنند.',
        wrongOptionsReasons: [
          'Ctrl + N یک فایل ارائه کاملاً جدید و مجزا باز می‌کند.',
          'پاسخ صحیح است؛ Ctrl + M میانبر استاندارد New Slide است.',
          'Ctrl + S فایل ارائه را ذخیره می‌کند.',
          'F5 ارائه را در حالت تمام‌صفحه اجرا می‌کند.',
        ],
      },
      {
        id: 'm5-l1-q2',
        question: 'کدام نمای PowerPoint تمام اسلایدها را به‌صورت کوچک کنار هم نمایش می‌دهد و برای جابه‌جایی ترتیب آن‌ها ایده‌آل است؟',
        options: ['Normal View', 'Slide Sorter', 'Reading View', 'Notes Page'],
        correctIndex: 1,
        explanation: 'نمای Slide Sorter دید جامعی از کل اسلایدها به‌صورت شبکه‌ای می‌دهد و کشیدن و جابه‌جایی را ساده می‌کند.',
        wrongOptionsReasons: [
          'Normal View نمای اصلی ویرایش تک‌به‌تک اسلایدهاست.',
          'پاسخ صحیح است؛ Slide Sorter مخصوص مدیریت ترتیب و سازمان‌دهی اسلایدهاست.',
          'Reading View ارائه را برای مرور خواندنی درون پنجره نشان می‌دهد.',
          'Notes Page اسلاید را به همراه فضای یادداشت سخنران در زیر آن برای چاپ نمایش می‌دهد.',
        ],
      },
    ],
  },
  {
    id: 'm5-l2',
    moduleId: 'presentation',
    level: 'beginner',
    order: 2,
    title: 'انتخاب تم (Theme)، پالت رنگ، کنتراست متن و سایز استاندارد ۱۶:۹',
    durationMinutes: 18,
    introduction:
      'ظاهر اسلاید باید چشم مخاطب را جذب کند نه اینکه خواندن نوشته را سخت نماید! در این درس انتخاب تم آماده (Design Theme)، تغییر تنوع رنگی (Variants)، رعایت کنتراست رنگ قلم با پس‌زمینه و تنظیم نسبت صفحه عریض ۱۶:۹ را می‌آموزیم.',
    englishSummary: 'Design Themes, Theme Variants, Color Contrast, Font Sizing (24pt+ Body / 36pt+ Title), and Widescreen 16:9 Slide Size.',
    persianTranslationNote:
      'ترجمه منوها: Design > Themes (قالب‌های طراحی آماده)، Variants (تنوع رنگ همان قالب)، Format Background (تغییر رنگ یا تصویر پس‌زمینه)، Slide Size (اندازه عریض ۱۶:۹ یا استاندارد ۴:۳).',
    objectives: [
      'اعمال یک Theme هماهنگ در تب Design و انتخاب پالت رنگی ملایم از بخش Variants',
      'رعایت کنتراست قوی میان رنگ متن و پس‌زمینه (متن تیره روی پس‌زمینه روشن یا برعکس)',
      'تنظیم اندازه فونت خوانا (عنوان ۳۶ تا ۴۴، بدنه حداقل ۲۴) و نسبت صفحه عریض ۱۶:۹',
    ],
    prerequisites: ['مطالعه درس شروع کار با PowerPoint (m5-l1)'],
    steps: [
      {
        title: 'گام ۱: اعمال Theme و Variants از تب Design',
        instruction:
          'وارد تب Design شوید و از بخش Themes یک قالب تمیز و رسمی انتخاب کنید تا کل ارائه فونت، رنگ و چیدمان هماهنگ بگیرد. در سمت راست همان بخش، در قسمت Variants می‌توانید بدون عوض شدن ساختار تم، رنگ اصلی (مثلاً از آبی به سبز یا خاکی) را تغییر دهید.',
        englishTerm: 'Design > Themes & Design > Variants > Colors / Fonts',
        persianTranslation: 'طراحی ← تم‌های آماده و گزینه‌های تنوع رنگ',
      },
      {
        title: 'گام ۲: قانون کنتراست بالا و اندازه فونت استاندارد',
        instruction:
          'روی صفحه نمایش ویدئوپروژکتور در کلاس یا سالن، نوشته‌های کم‌رنگ ناخوانا می‌شوند! پس اگر پس‌زمینه روشن است متن را مشکی یا سرمه‌ای تیره بگذارید و اگر پس‌زمینه تیره است متن را سفید یا کرم روشن کنید. فونت متن اسلاید را کوچک‌تر از ۲۲–۲۴ نگذارید و تیتر را ۳۶ تا ۴۴ قرار دهید.',
        englishTerm: 'High Text-to-Background Contrast & Readable Font Size (>= 24pt)',
        persianTranslation: 'تضاد رنگ بالا میان متن و پس‌زمینه + قلم درشت خوانا',
        beginnerNote: 'از رنگ زرد روشن روی پس‌زمینه سفید یا قرمز تیره روی آبی تیره پرهیز کنید؛ این ترکیب‌ها چشم را آزار می‌دهند.',
      },
      {
        title: 'گام ۳: تنظیم سایز عریض ۱۶:۹ و پس‌زمینه دلخواه',
        instruction:
          'در تب Design > Slide Size مطمئن شوید گزینه Widescreen (16:9) فعال است تا اسلاید بدون نوار مشکی کناری روی لپ‌تاپ و تلویزیون تمام‌صفحه شود. اگر برای یک اسلاید خاص رنگ پس‌زمینه متفاوت می‌خواهید، از Format Background استفاده کنید و اگر برای کل ارائه می‌خواهید Apply to All را بزنید.',
        englishTerm: 'Design > Slide Size > Widescreen (16:9) & Format Background',
        persianTranslation: 'اندازه اسلاید عریض ۱۶:۹ و تنظیم رنگ یا شفافیت پس‌زمینه',
      },
    ],
    visualCaption: 'هماهنگی رنگ پس‌زمینه و کنتراست فونت در طراحی اسلاید عریض ۱۶:۹.',
    visualImageKey: 'powerpoint-slide',
    videoId: 'vid-m5-2',
    exerciseId: 'ex-m5-slides',
    realWorldExample: {
      title: 'اصلاح اسلایدی که هنگام پخش با پروژکتور متن‌هایش خوانده نمی‌شود',
      scenario: 'متن خاکستری ۱۲ پوینت روی عکس منظره شلوغ گذاشته شده و حضار ردیف عقب نمی‌بینند.',
      outcome: 'اندازه قلم را به ۲۶ افزایش می‌دهید، روی عکس یک لایه تیره با شفافیت ملایم یا کادر سفید می‌گذارید و تم تمیز اعمال می‌کنید.',
    },
    examTips: [
      'در تب Design گزینه Widescreen (16:9) استاندارد نمایشگرهای امروزی است و Standard (4:3) مخصوص مانیتورهای مربعی قدیمی بود.',
      'زدن دکمه Apply to All در Format Background پس‌زمینه را به تمام اسلایدها تعمیم می‌دهد.',
    ],
    commonMistakes: [
      'استفاده از تصاویر شلوغ به عنوان پس‌زمینه بدون گذاشتن کادر یا کم کردن شفافیت (Transparency).',
      'نوشتن متن با اندازه ۱۲ یا ۱۴ مثل صفحه Word روی اسلاید پاورپوینت.',
    ],
    endExercise: {
      title: 'اعمال تم و بهینه‌سازی خوانایی اسلاید',
      steps: [
        'در تب Design یک تم تمیز انتخاب کنید و در Variants رنگ‌بندی آن را یک بار عوض نمایید.',
        'در Slide Size بررسی کنید نسبت روی Widescreen (16:9) باشد.',
        'اندازه تیتر یک اسلاید را ۳۶ و متن نکاتش را ۲۶ قرار دهید و از فاصله دو متری به صفحه نگاه کنید که کاملاً خوانا باشد.',
      ],
    },
    reviewQuestions: [
      'چرا اندازه فونت ۱۲ که برای Word مناسب است، برای متن اسلاید PowerPoint نامناسب محسوب می‌شود؟',
      'تفاوت بخش Themes و Variants در تب Design چیست؟',
    ],
    summary:
      'تم یکپارچه، نسبت عریض ۱۶:۹، فونت درشت ۲۴+ و تضاد رنگ شفاف میان متن و پس‌زمینه باعث زیبایی و خوانایی بی‌نقص ارائه‌های شما می‌شوند.',
    assessment: [
      {
        id: 'm5-l2-q1',
        question: 'کدام استاندارد نسبت ابعاد (Slide Size) برای نمایش بدون حاشیه مشکی روی مانیتورها و تلویزیون‌های امروزی در PowerPoint توصیه می‌شود؟',
        options: ['Standard (4:3)', 'Widescreen (16:9)', 'A4 Portrait', 'Square (1:1)'],
        correctIndex: 1,
        explanation: 'نمایشگرها و ویدئوپروژکتورهای مدرن عمدتاً نسبت عریض 16:9 دارند.',
        wrongOptionsReasons: [
          'نسبت 4:3 مخصوص مانیتورهای قدیمی مربعی است و در صفحات عریض حاشیه خالی می‌اندازد.',
          'پاسخ صحیح است؛ Widescreen 16:9 استاندارد فعلی نمایش است.',
          'A4 سایز کاغذ چاپ عمودی است نه استاندارد اسلاید نمایشگر.',
          'نسبت 1:1 بیشتر در شبکه‌های اجتماعی کاربرد دارد نه ارائه پاورپوینت.',
        ],
      },
      {
        id: 'm5-l2-q2',
        question: 'برای آنکه متن یک اسلاید روی ویدئوپروژکتور از انتهای کلاس کاملاً واضح خوانده شود، کدام ترکیب استانداردتر است؟',
        options: [
          'فونت ۱۱ با رنگ زرد روشن روی پس‌زمینه سفید',
          'فونت ۲۴ تا ۲۸ با رنگ تیره روی پس‌زمینه روشن ساده و بدون شلوغی',
          'پاراگراف ۱۰ خطی با فونت ۱۴ روی تصویر پررنگ',
          'فونت قرمز روی پس‌زمینه سبز تیره',
        ],
        correctIndex: 1,
        explanation: 'فونت درشت حداقل ۲۴ و کنتراست بالای متن تیره روی زمینه ساده و خلوت کلید خوانایی است.',
        wrongOptionsReasons: [
          'زرد روشن روی سفید هیچ کنتراستی ندارد و فونت ۱۱ بسیار ریز است.',
          'پاسخ صحیح است؛ کنتراست بالا و اندازه درشت خوانایی را تضمین می‌کنند.',
          'پاراگراف بلند با فونت ریز روی عکس شلوغ مخاطب را خسته می‌کند.',
          'قرمز و سبز تیره تضاد خوانا و دلپذیری ایجاد نمی‌کنند.',
        ],
      },
    ],
  },
  {
    id: 'm5-l3',
    moduleId: 'presentation',
    level: 'intermediate',
    order: 3,
    title: 'درج تصویر، اشکال، SmartArt و تراز دقیق عناصر در اسلاید',
    durationMinutes: 20,
    introduction:
      'یک تصویر خوب به اندازه هزار کلمه پیام منتقل می‌کند! در این درس می‌آموزیم چطور تصاویر، آیکون‌ها، اشکال هندسی و نمودارهای گرافیکی SmartArt را در اسلاید بگذاریم، اضافه‌های تصویر را با Crop ببریم و عناصر را بدون کج‌وکولگی دقیق تراز کنیم.',
    englishSummary: 'Insert Pictures, Crop to Shape, Shapes & Icons, Convert List to SmartArt, and Arrange / Align Objects.',
    persianTranslationNote:
      'ترجمه منوها: Insert > Pictures (درج عکس)، Picture Format > Crop (بریدن اضافه‌های عکس)، Convert to SmartArt (تبدیل لیست متنی ساده به نمودار گرافیکی زیبا)، Arrange > Align (تراز دقیق عناصر با هم).',
    objectives: [
      'درج تصویر، حذف پس‌زمینه یا برش مرتب لبه‌های عکس با ابزار Crop',
      'تبدیل فوری یک فهرست بولت‌دار ساده به نمودار حرفه‌ای با Convert to SmartArt',
      'مرتب‌سازی و تراز کردن چند شکل هم‌زمان با Arrange > Align و Group (Ctrl + G)',
    ],
    prerequisites: ['آشنایی با ایجاد اسلاید و تم (m5-l1 و m5-l2)'],
    steps: [
      {
        title: 'گام ۱: درج عکس و برش تمیز (Crop / Crop to Shape)',
        instruction:
          'از Insert > Pictures عکس را اضافه کنید. اگر حاشیه عکس اضافی دارد، روی تب Picture Format > Crop بزنید و دستگیره‌های مشکی لبه‌ها را به داخل بکشید تا بریده شود. با زدن فلش زیر Crop > Crop to Shape حتی می‌توانید عکس را به‌شکل دایره یا مستطیل گوشه‌گرد درآورید!',
        englishTerm: 'Picture Format > Crop & Crop to Shape (Oval / Rounded Rectangle)',
        persianTranslation: 'قالب تصویر ← برش تصویر و برش درون شکل هندسی',
      },
      {
        title: 'گام ۲: تبدیل متن خشک به نمودار SmartArt در دو کلیک!',
        instruction:
          'یک ترفند فوق‌العاده در پاورپوینت: به جای نگه داشتن ۴ نکته خشک کنار هم، داخل کادر متن بولت‌دار راست‌کلیک کنید و Convert to SmartArt را بزنید (یا در تب Home > Paragraph انتخابش کنید) تا نکاتتان در یک ثانیه به باکس‌های رنگی و فلش‌های فرآیند زیبا تبدیل شوند!',
        englishTerm: 'Home > Convert to SmartArt (Process / Hierarchy / Cycle)',
        persianTranslation: 'تبدیل فوری لیست متنی به نمودار گرافیکی SmartArt',
      },
      {
        title: 'گام ۳: ترازبندی دقیق و گروه‌بندی (Align & Group)',
        instruction:
          'اگر سه باکس کشیده‌اید و ناهم‌ترازند، با نگه داشتن Shift هر سه را انتخاب کنید؛ در تب Home > Arrange > Align گزینه Align Top (هم‌ترازی از بالا) و Distribute Horizontally (فاصله افقی مساوی) را بزنید تا مثل کار یک طراح گرافیک تراز شوند! سپس با Ctrl + G آن‌ها را گروه (Group) کنید تا با هم جابه‌جا شوند.',
        englishTerm: 'Home > Arrange > Align (Distribute Horizontally) & Group (Ctrl + G)',
        persianTranslation: 'مرتب‌سازی ← تراز دقیق با فاصله یکسان و گروه‌بندی عناصر',
        shortcut: 'Ctrl + G (گروه‌بندی) · Ctrl + Shift + G (خارج کردن از گروه)',
      },
    ],
    visualCaption: 'چیدمان گرافیکی اسلاید با SmartArt، تصویر برش‌خورده و ابزارهای تراز Align.',
    visualImageKey: 'powerpoint-slide',
    videoId: 'vid-m5-3',
    exerciseId: 'ex-m5-slides',
    realWorldExample: {
      title: 'تبدیل ۴ مرحله کار به یک نمودار رنگارنگ بدون کشیدن دستی باکس‌ها',
      scenario: 'چهار مرحله ثبت‌نام را به صورت متنی تایپ کرده‌اید و اسلاید ساده و خسته‌کننده به نظر می‌رسد.',
      outcome: 'روی متن راست‌کلیک کرده و Convert to SmartArt > Continuous Block Process می‌زنید تا بلافاصله یک نمودار مرحله‌ای زیبا ساخته شود.',
    },
    examTips: [
      'با دستور Group (Ctrl + G) چند شکل و نوشته به یک واحد یکپارچه تبدیل می‌شوند تا موقع تغییر اندازه یا حرکت از هم نپاشند.',
      'ابزار Remove Background در Picture Format می‌تواند پس‌زمینه ساده پشت عکس‌ها را پاک کند.',
    ],
    commonMistakes: [
      'کشیدن چشمی اشکال با ماوس بدون استفاده از خطوط راهنمای قرمز (Smart Guides) یا Align.',
      'شلوغ کردن اسلاید با کلیپ‌آرت‌ها و استیکرهای قدیمی بی‌کیفیت.',
    ],
    endExercise: {
      title: 'تمرین SmartArt، برش دایره‌ای عکس و گروه‌بندی',
      steps: [
        'یک اسلاید خالی با Title and Content بسازید و ۳ مرحله متنی بنویسید، سپس با Convert to SmartArt آن را به نمودار فرآیند تبدیل کنید.',
        'در یک اسلاید دیگر عکسی وارد کنید و با Picture Format > Crop > Crop to Shape به دایره (Oval) ببرید.',
        'دو شکل ساده بکشید، هر دو را با Shift انتخاب کرده و از Arrange > Align هم‌تراز و با Ctrl + G گروه کنید.',
      ],
    },
    reviewQuestions: [
      'چگونه می‌توان یک فهرست ۴ موردی متنی را در پاورپوینت بدون کشیدن دستی کادرها به نمودار گرافیکی تبدیل کرد؟',
      'ابزار Group (Ctrl + G) چه کمکی به نظم اشکال داخل اسلاید می‌کند؟',
    ],
    summary:
      'با برش حرفه‌ای Crop، تبدیل متن به SmartArt و ترازبندی و گروه‌بندی با Align و Ctrl+G، اسلایدهای شما جلوه‌ای کاملاً گرافیکی و مهندسی می‌گیرند.',
    assessment: [
      {
        id: 'm5-l3-q1',
        question: 'کدام ویژگی PowerPoint یک فهرست متنی بولت‌دار را در چند ثانیه به اشکال گرافیکی و باکس‌های فرآیند تبدیل می‌کند؟',
        options: ['Format Painter', 'Convert to SmartArt', 'Slide Sorter', 'Watermark'],
        correctIndex: 1,
        explanation: 'گزینه Convert to SmartArt متن بولت‌دار انتخاب‌شده را مستقیماً به نمودارهای گرافیکی آماده تبدیل می‌کند.',
        wrongOptionsReasons: [
          'Format Painter فقط قالب قلم و رنگ را از یک متن به متن دیگر کپی می‌کند.',
          'پاسخ صحیح است؛ SmartArt برای تبدیل متن‌ها به دیاگرام‌های گرافیکی است.',
          'Slide Sorter نمای دیدن کل اسلایدها کنار هم است.',
          'Watermark تصویر یا متن کم‌رنگ پشت صفحه است.',
        ],
      },
      {
        id: 'm5-l3-q2',
        question: 'برای چسباندن سه شکل مختلف در اسلاید به هم تا به‌صورت یک شیء واحد حرکت کنند و تغییر اندازه یابند، کدام کلید میانبر به کار می‌رود؟',
        options: ['Ctrl + M', 'Ctrl + G', 'Ctrl + D', 'Ctrl + Z'],
        correctIndex: 1,
        explanation: 'پس از انتخاب چند شیء، کلید Ctrl + G دستور Group (گروه‌بندی) را اجرا می‌کند.',
        wrongOptionsReasons: [
          'Ctrl + M اسلاید جدید به ارائه اضافه می‌کند.',
          'پاسخ صحیح است؛ Ctrl + G عناصر انتخاب‌شده را گروه می‌کند.',
          'Ctrl + D از عنصر یا اسلاید انتخاب‌شده کپی می‌گیرد.',
          'Ctrl + Z آخرین تغییر را به عقب برمی‌گرداند.',
        ],
      },
    ],
  },
  {
    id: 'm5-l4',
    moduleId: 'presentation',
    level: 'intermediate',
    order: 4,
    title: 'درج جدول، نمودار عددی (Chart)، صدا و ویدیو در اسلایدها',
    durationMinutes: 20,
    introduction:
      'گاهی لازم است آمار فروش یا نمودار مقایسه را وسط ارائه نشان دهید یا یک کلیپ کوتاه و صدا پخش کنید. در این درس درج جدول تمیز، ساخت نمودار عددی (Chart) که داده آن در صفحه کوچک اکسل ویرایش می‌شود و افزودن فایل ویدیو و صدا را یاد می‌گیریم.',
    englishSummary: 'Inserting Tables, Data Charts (Column/Pie via Embedded Excel Grid), and Embedding Video / Audio Clips.',
    persianTranslationNote:
      'ترجمه منوها: Insert > Table (درج جدول)، Insert > Chart (درج نمودار آماری)، Edit Data (ویرایش اعداد نمودار)، Insert > Video / Audio (افزودن فیلم یا صدا روی اسلاید).',
    objectives: [
      'ساخت جدول خوانا داخل اسلاید بدون شلوغ کردن خانه‌ها با فونت ریز',
      'درج نمودار عددی (Column یا Pie Chart) و تغییر اعداد پیش‌فرض آن در پنجره جدول داده',
      'قرار دادن فایل ویدیو یا صدا روی اسلاید و تنظیم پخش خودکار یا با کلیک (Playback)',
    ],
    prerequisites: ['آشنایی پایه با PowerPoint و نمودارهای Excel'],
    steps: [
      {
        title: 'گام ۱: درج جدول خلاصه و خوانا در اسلاید',
        instruction:
          'از Insert > Table جدول موردنیاز را بسازید. برخلاف Word یا Excel، در پاورپوینت جدول نباید ۲۰ ستون و ۱۵ سطر ریز داشته باشد! حداکثر ۴–۵ ستون و ۵–۶ سطر با فونت ۱۸+ بگذارید تا از فاصله دور دیده شود.',
        englishTerm: 'Insert > Table & Table Design > Shading / Quick Styles',
        persianTranslation: 'درج ← جدول و انتخاب سبک رنگی ساده',
      },
      {
        title: 'گام ۲: درج نمودار آماری (Insert > Chart)',
        instruction:
          'به Insert > Chart بروید و نوع نمودار (مثلاً ستونی Clustered Column یا دایره‌ای Pie) را بزنید. بلافاصله یک پنجره کوچک اکسل باز می‌شود؛ به جای اعداد نمونه، برچسب‌ها و اعداد واقعی خودتان را بنویسید و پنجره کوچک داده را ببندید؛ نمودار فوراً روی اسلاید به‌روز می‌شود! از تب Chart Design > Quick Layout می‌توانید برچسب درصد یا عدد (Data Labels) را بالای میله‌ها بگذارید.',
        englishTerm: 'Insert > Chart > Edit Data & Chart Design > Add Chart Element > Data Labels',
        persianTranslation: 'درج ← نمودار ← ویرایش داده‌ها و افزودن برچسب عدد روی نمودار',
      },
      {
        title: 'گام ۳: افزودن ویدیو و صدا و تنظیم زمان پخش (Playback)',
        instruction:
          'از Insert > Video > This Device فیلم MP4 آموزشی خود را وارد اسلاید کنید. با کلیک روی ویدیو تب Playback در بالا می‌آید که در بخش Start می‌توانید انتخاب کنید ویدیو خودکار با آمدن اسلاید (Automatically) یا پس از کلیک شما (In Click Sequence) پخش شود. اگر حجم ارائه زیاد شد، از File > Info > Compress Media برای سبک کردن آن استفاده کنید.',
        englishTerm: 'Insert > Video / Audio & Playback > Start: Automatically / On Click',
        persianTranslation: 'درج ← ویدیو/صدا و تنظیم شروع پخش خودکار یا با کلیک',
      },
    ],
    visualCaption: 'نمودار ستونی با برچسب داده خوانا در کنار تنظیمات پخش رسانه روی اسلاید.',
    visualImageKey: 'powerpoint-slide',
    videoId: 'vid-m5-4',
    exerciseId: 'ex-m5-slides',
    realWorldExample: {
      title: 'نمایش مقایسه بودجه سه ماهه روی یک اسلاید به جای خواندن جدول شلوغ',
      scenario: 'چندین عدد درآمد و هزینه دارید و گفتن شفاهی آن‌ها برای مخاطبان گیج‌کننده است.',
      outcome: 'با Insert > Chart یک نمودار ستونی با برچسب عددی (Data Labels) روی میله‌ها می‌گذارید که پیام را در ۳ ثانیه منتقل می‌کند.',
    },
    examTips: [
      'برای نمایش خودکار موزیک پس‌زمینه روی کل اسلایدها، در تب Audio Playback گزینه Play in Background را انتخاب می‌کنند.',
      'نمایش Data Labels روی ستون‌های نمودار در پاورپوینت نیاز به محورهای شلوغ را کم می‌کند.',
    ],
    commonMistakes: [
      'کپی کردن عکس جدول ریز ۵۰ سطری اکسل داخل اسلاید که هیچ‌کس نمی‌تواند بخواند.',
      'پخش ناگهانی ویدیو با صدای بسیار بلند بدون تست قبل از شروع جلسه.',
    ],
    endExercise: {
      title: 'درج نمودار عددی با داده‌های واقعی در اسلاید',
      steps: [
        'یک اسلاید جدید با Ctrl + M بسازید و روی آیکون Insert Chart وسط اسلاید (یا از تب Insert > Chart) کلیک کنید.',
        'نوع Column را انتخاب کرده و در پنجره داده ۴ درس و میانگین ساعت مطالعه آن‌ها را جایگزین مقادیر انگلیسی نمایید.',
        'از علامت + کنار نمودار تیک Data Labels را بزنید تا اعداد دقیق بالای هر ستون نمایش داده شوند.',
      ],
    },
    reviewQuestions: [
      'پس از درج نمودار (Chart) در PowerPoint، چگونه اعداد و عناوین آن را تغییر می‌دهیم؟',
      'اگر بخواهیم یک فایل صوتی در پس‌زمینه تمام اسلایدهای ارائه پخش شود، در تب Playback کدام گزینه را فعال می‌کنیم؟',
    ],
    summary:
      'جداول جمع‌وجور، نمودارهای دارای Data Labels و رسانه‌های ویدیو/صدا با تنظیم دقیق Playback اسلایدهای شما را مستند و پویا می‌سازند.',
    assessment: [
      {
        id: 'm5-l4-q1',
        question: 'پس از درج یک نمودار (Chart) در اسلاید پاورپوینت و بستن پنجره داده‌ها، اگر بخواهیم یکی از اعداد نمودار را اصلاح کنیم چه می‌کنیم؟',
        options: [
          'کل نمودار را پاک کرده و از اول می‌سازیم',
          'روی نمودار کلیک کرده و در تب Chart Design گزینه Edit Data را می‌زنیم',
          'فقط با قلم روی صفحه خط می‌کشیم',
          'وارد نمای Slide Sorter می‌شویم',
        ],
        correctIndex: 1,
        explanation: 'گزینه Edit Data در تب Chart Design دوباره جدول داده‌های متصل به نمودار را برای ویرایش باز می‌کند.',
        wrongOptionsReasons: [
          'نیازی به حذف و ساخت مجدد نمودار نیست.',
          'پاسخ صحیح است؛ Edit Data جدول عددی نمودار را بازگشایی و ویرایش می‌کند.',
          'نوشتن روی صفحه عدد واقعی ستون نمودار را تغییر نمی‌دهد.',
          'Slide Sorter تنها نمای مرتب‌سازی کلی اسلایدهاست.',
        ],
      },
      {
        id: 'm5-l4-q2',
        question: 'برای نمایش دقیق مقدار عددی هر ستون بالای خود آن ستون در نمودار PowerPoint کدام گزینه را فعال می‌کنیم؟',
        options: ['Gridlines', 'Data Labels', 'Trendline', 'Slide Master'],
        correctIndex: 1,
        explanation: 'گزینه Data Labels مقدار عددی هر بخش یا ستون را مستقیماً روی یا بالای آن نمایش می‌دهد.',
        wrongOptionsReasons: [
          'Gridlines خطوط راهنمای زمینه نمودار است.',
          'پاسخ صحیح است؛ Data Labels برچسب اعداد را روی اجزای نمودار نشان می‌دهد.',
          'Trendline خط روند کلی صعودی یا نزولی رسم می‌کند.',
          'Slide Master مربوط به قالب کل ارائه است.',
        ],
      },
    ],
  },
  {
    id: 'm5-l5',
    moduleId: 'presentation',
    level: 'advanced',
    order: 5,
    title: 'اسلاید الگو (Slide Master)، شماره اسلاید و یادداشت سخنران',
    durationMinutes: 22,
    introduction:
      'اگر یک ارائه ۳۰ اسلایدی دارید و بخواهید لوگوی موسسه دقیقاً در گوشه بالا سمت چپ هر ۳۰ اسلاید قرار بگیرد، کپی کردن دستی وقت‌گیر و نامنظم است! راه‌حل حرفه‌ای، کار با اسلاید مادر یا Slide Master و تنظیم یادداشت‌های مخفی سخنران (Presenter View) است.',
    englishSummary: 'Slide Master (View > Slide Master), Slide Numbers (Don\'t Show on Title Slide), Speaker Notes, and Presenter View / Handouts.',
    persianTranslationNote:
      'ترجمه منوها: View > Slide Master (اسلاید الگو یا مادر که تغییراتش روی کل ارائه اعمال می‌شود)، Insert > Slide Number (شماره‌گذاری اسلایدها)، Don\'t show on title slide (مخفی کردن شماره روی اسلاید اول)، Speaker Notes (یادداشت سخنران پایین اسلاید).',
    objectives: [
      'اصلاح یکپارچه فونت، رنگ تیتر و درج لوگوی ثابت روی کل اسلایدها از طریق Slide Master',
      'درج شماره اسلاید و پاصفحه در تمام اسلایدها به جز اسلاید جلد (Title Slide)',
      'نوشتن یادداشت سخنران (Notes) برای دیدن در Presenter View و چاپ جزوه ۳ اسلایدی (Handouts)',
    ],
    prerequisites: ['تسلط بر طراحی اسلاید و تم (m5-l1 تا m5-l3)'],
    steps: [
      {
        title: 'گام ۱: کار با اسلاید مادر (View > Slide Master)',
        instruction:
          'به تب View بروید و روی Slide Master بزنید. در پنل سمت چپ به بالاترین اسلاید بزرگ (مادر اصلی) اسکرول کنید! هر لوگو، رنگ فونت تیتر یا خط تزئینی که روی آن مادر بالایی بگذارید، روی تمام اسلایدهای فعلی و آینده اعمال می‌شود. پس از اتمام حتماً دکمه قرمز Close Master View را بزنید تا به حالت عادی برگردید.',
        englishTerm: 'View > Slide Master (Select Top Master Slide) > Close Master View',
        persianTranslation: 'نما ← اسلاید الگو (انتخاب اسلاید اول بالایی) ← بستن نمای الگو',
      },
      {
        title: 'گام ۲: شماره اسلاید (جز اسلاید جلد)',
        instruction:
          'در تب Insert روی Slide Number کلیک کنید. تیک Slide number و در صورت نیاز Footer را بزنید و حتماً تیک مهم Don\'t show on title slide را فعال کنید، سپس Apply to All بزنید تا صفحه اول جلد بدون شماره و بقیه اسلایدها شماره‌دار شوند.',
        englishTerm: 'Insert > Slide Number > Check "Don\'t show on title slide" > Apply to All',
        persianTranslation: 'درج ← شماره اسلاید ← عدم نمایش روی اسلاید عنوان ← اعمال به همه',
      },
      {
        title: 'گام ۳: یادداشت سخنران (Presenter View) و چاپ جزوه (Handouts)',
        instruction:
          'در پایین صفحه پاورپوینت روی Notes کلیک کنید و نکات تکمیلی که قرار است شفاهی بگویید بنویسید. هنگام وصل بودن به پروژکتور و فعال بودن Presenter View، مخاطب روی پرده فقط اسلاید تمیز را می‌بیند، اما شما روی صفحه لپ‌تاپ خود اسلاید فعلی، اسلاید بعدی و یادداشت‌ها را می‌خوانید! برای چاپ جزوه کلاسی نیز در Ctrl + P به جای Full Page Slides گزینه Handouts > 3 Slides (دارای خط یادداشت برای حضار) را بزنید.',
        englishTerm: 'Speaker Notes / Presenter View & Print > Handouts (3 Slides per page)',
        persianTranslation: 'یادداشت سخنران / نمای سخنران و چاپ جزوه ۳ اسلایدی با خطوط یادداشت',
      },
    ],
    visualCaption: 'سلسله‌مراتب Slide Master، شماره‌گذاری اسلایدهای غیراز جلد و نمای Presenter View.',
    visualImageKey: 'powerpoint-slide',
    videoId: 'vid-m5-5',
    exerciseId: 'ex-m5-slides',
    realWorldExample: {
      title: 'حذف اضطراب فراموشی مطالب هنگام سخنرانی علمی',
      scenario: 'اسلایدها را خلوت و کوتاه ساخته‌اید اما نگرانید آمار دقیق را حین صحبت فراموش کنید.',
      outcome: 'آمار و نکات تکمیلی را در بخش Speaker Notes می‌نویسید و در ارائه با نمای Presenter View به‌راحتی از روی لپ‌تاپ می‌خوانید.',
    },
    examTips: [
      'در Slide Master ویرایش اسلاید مادر (بالاترین اسلاید درختواره) روی همه Layoutها اعمال می‌شود.',
      'حالت چاپ 3 Slides Handouts در آزمون‌ها مهم است چون تنها حالتی است که کنار اسلایدها خطوط افقی برای یادداشت‌برداری حضار چاپ می‌کند.',
    ],
    commonMistakes: [
      'فراموش کردن بستن Slide Master (ماندن در محیط ویرایش الگو و سردرگم شدن هنگام تایپ متن اسلاید!).',
      'تغییر دادن یکی از زیرمجموعه‌های Layout در Slide Master به جای اسلاید مادر بالایی.',
    ],
    endExercise: {
      title: 'درج لوگو در Slide Master و شماره‌گذاری غیر از صفحه اول',
      steps: [
        'وارد View > Slide Master شوید، اسلاید اول بالایی را برگزینید و یک دایره یا مستطیل کوچک رنگی به عنوان نشان در گوشه بالا بگذارید؛ سپس Close Master View را بزنید.',
        'به Insert > Slide Number بروید، تیک Slide number و Don\'t show on title slide را بزنید و Apply to All کنید.',
        'در بخش Notes پایین اسلاید ۲ یک جمله یادداشت سخنران بنویسید و در صفحه Print پیش‌نمایش Handouts > 3 Slides را ببینید.',
      ],
    },
    reviewQuestions: [
      'مزیت افزودن لوگو در Slide Master نسبت به کپی کردن آن در تک‌تک اسلایدها چیست؟',
      'چرا هنگام چاپ جزوه برای مهارت‌جویان، حالت 3 Slides در بخش Handouts محبوب است؟',
    ],
    summary:
      'Slide Master یکپارچگی کل ارائه را تضمین می‌کند، تیک Don\'t show on title slide جلد را تمیز نگه می‌دارد و Speaker Notes همراه دستیار شما در لحظه سخنرانی است.',
    assessment: [
      {
        id: 'm5-l5-q1',
        question: 'مزیت اصلی افزودن نشان (لوگو) یا تغییر فونت تیترها در نمای Slide Master چیست؟',
        options: [
          'لوگو فقط روی اسلاید آخر نمایش داده می‌شود',
          'تغییرات به‌صورت مرکزی و با جایگاه یکسان روی کل اسلایدهای ارائه اعمال می‌گردد',
          'حجم ارائه را ده برابر افزایش می‌دهد',
          'امکان ذخیره فایل با پسوند .pptx را غیرفعال می‌کند',
        ],
        correctIndex: 1,
        explanation: 'Slide Master الگوی مادر کل ارائه است و هر نشان یا سبک در آن به‌طور خودکار در تمام اسلایدها ظاهر و همگام می‌شود.',
        wrongOptionsReasons: [
          'تغییرات اسلاید مادر روی کل ارائه اعمال می‌شود نه فقط اسلاید آخر.',
          'پاسخ صحیح است؛ مدیریت مرکزی لوگو و فونت را ممکن می‌کند.',
          'اتفاقاً به جای کپی ۳۰ فایل عکس جداگانه، یک نمونه مشترک نگه می‌دارد و سبک‌تر است.',
          'هیچ محدودیتی برای فرمت .pptx ایجاد نمی‌کند.',
        ],
      },
      {
        id: 'm5-l5-q2',
        question: 'اگر بخواهید جزوه اسلایدها را طوری چاپ کنید که مخاطبان جلوی هر اسلاید خطوط آماده برای یادداشت‌برداری داشته باشند، در پنجره Print کدام چیدمان را انتخاب می‌کنید؟',
        options: ['Full Page Slides', '3 Slides (در بخش Handouts)', 'Outline View', '9 Slides Horizontal'],
        correctIndex: 1,
        explanation: 'در پاورپوینت تنها گزینه 3 Slides در بخش Handouts در سمت کنار اسلایدها خطوط افقی یادداشت قرار می‌دهد.',
        wrongOptionsReasons: [
          'Full Page Slides فقط یک اسلاید بزرگ تمام‌صفحه بدون جای خط‌دار یادداشت چاپ می‌کند.',
          'پاسخ صحیح است؛ چاپ ۳ اسلایدی به‌طور خودکار خطوط یادداشت‌برداری دارد.',
          'Outline فقط متن خام تیترها را بدون نمای اسلاید چاپ می‌کند.',
          '۹ اسلاید در یک صفحه فضایی برای خطوط یادداشت باقی نمی‌گذارد.',
        ],
      },
    ],
  },
  {
    id: 'm5-l6',
    moduleId: 'presentation',
    level: 'advanced',
    order: 6,
    title: 'گذار (Transitions)، انیمیشن، پیوند تعاملی (Hyperlink) و اجرای حرفه‌ای',
    durationMinutes: 22,
    introduction:
      'در آخرین درس پاورپوینت ارائه را زنده و تعاملی می‌کنیم! تفاوت دقیق Transition (حرکت بین اسلایدها) و Animation (حرکت اجزای داخل اسلاید)، ساخت فهرست کلیک‌پذیر برای پرش به اسلایدهای دیگر (Hyperlink) و کلیدهای میانبر اجرای سخنرانی (F5، Shift+F5، B) را یاد می‌گیریم.',
    englishSummary: 'Slide Transitions vs Object Animations, Interactive Hyperlinks (Place in This Document), and Slide Show Presentation Shortcuts.',
    persianTranslationNote:
      'ترجمه منوها: Transitions (جلوه حرکت هنگام تعویض از یک اسلاید به اسلاید بعد)، Animations (پویانمایی ورود یا خروج متن و عکس داخل اسلاید)، Hyperlink > Place in This Document (پیوند دکمه یا متن به اسلاید دیگر)، Action Button (دکمه آماده بازگشت به خانه).',
    objectives: [
      'تفکیک دقیق کاربرد تب Transitions (کل اسلاید) و تب Animations (اجزای درون اسلاید)',
      'ساخت پیوند تعاملی داخلی با Hyperlink (Ctrl+K > Place in This Document) و دکمه بازگشت به فهرست',
      'اجرای حرفه‌ای ارائه با F5 / Shift + F5 و میانبر سیاه/سفید کردن صفحه (B / W) حین پرسش و پاسخ',
    ],
    prerequisites: ['آشنایی با اسلایدها و Slide Master (m5-l1 تا m5-l5)'],
    steps: [
      {
        title: 'گام ۱: تفاوت Transition (گذار) و Animation (پویانمایی)',
        instruction:
          'در تب Transitions یک جلوه ملایم مثل Fade یا Push برگزینید و در سمت راست Apply To All را بزنید تا حرکت بین همه اسلایدها یکدست و آرام باشد. در تب Animations فقط وقتی می‌خواهید نکات یک لیست یکی‌یکی با کلیک شما ظاهر شوند (مثلاً Appear یا Fade) روی متن اعمال کنید؛ هرگز افکت‌های چرخشی پرزرق‌وبرق و خسته‌کننده استفاده نکنید!',
        englishTerm: 'Transitions (Between Slides) vs Animations (Objects Inside a Slide)',
        persianTranslation: 'گذار (حرکت بین دو اسلاید) در برابر پویانمایی (حرکت اشیای داخل اسلاید)',
      },
      {
        title: 'گام ۲: ساخت منوی تعاملی با Hyperlink و Action Button',
        instruction:
          'فرض کنید در اسلاید ۲ «فهرست» دارید. روی کلمه «فصل اول» خط بکشید، Ctrl + K بزنید، در سمت چپ Place in This Document را انتخاب کرده و به اسلاید ۳ وصل کنید! حالا در اسلاید ۳ هم از Insert > Shapes > Action Buttons دکمه خانه (Home) یا بازگشت را بکشید تا با کلیک به اسلاید فهرست برگردید.',
        englishTerm: 'Insert > Link (Ctrl + K) > Place in This Document & Action Buttons',
        persianTranslation: 'درج پیوند به اسلاید داخل همین سند و دکمه‌های بازگشت',
        shortcut: 'Ctrl + K (درج پیوند / Hyperlink)',
      },
      {
        title: 'گام ۳: میانبرهای طلایی لحظه اجرا (Slide Show)',
        instruction:
          'کلید F5 از اسلاید ۱ و Shift + F5 از اسلاید جاری اجرا می‌کند. وسط سخنرانی اگر خواستید حواس حضار به شما جمع شود و صفحه تاریک شود، کلید B (Black) را بزنید و برای بازگشت دوباره B بزنید! برای نوشتن خط قرمز موقت روی اسلاید هنگام تدریس نیز Ctrl + P (ابزار قلم) را بزنید.',
        englishTerm: 'F5 / Shift+F5 / B (Black Screen) / W (White Screen) / Esc (Exit)',
        persianTranslation: 'شروع از ابتدا / شروع از جاری / صفحه سیاه موقت / خروج',
        shortcut: 'F5 (شروع) · B (سیاه کردن صفحه حین سخنرانی) · Esc (خروج)',
      },
    ],
    visualCaption: 'مقایسه Transition و Animation به همراه دکمه‌های پیوند تعاملی در حالت نمایش F5.',
    visualImageKey: 'powerpoint-slide',
    videoId: 'vid-m5-6',
    exerciseId: 'ex-m5-slides',
    realWorldExample: {
      title: 'پرش سریع به بخش سوال‌وجواب یا جمع‌بندی هنگام ارائه زنده',
      scenario: 'در جلسه وقت کم می‌آورید و می‌خواهید بدون زدن ۱۵ بار کلید بعدی، مستقیم از فهرست به اسلاید ۸ بپرید.',
      outcome: 'روی عنوان فهرست که قبلاً با Ctrl + K (Place in This Document) به اسلاید ۸ لینک شده کلیک می‌کنید و بلافاصله روی اسلاید هدف هستید.',
    },
    examTips: [
      'در سوالات ICDL تفاوت Transition (بین اسلایدها) و Animation (درون اسلاید) بسیار رایج است.',
      'زدن کلید B در حالت نمایش Slide Show صفحه را برای استراحت چشم یا توضیح شفاهی سیاه می‌کند.',
    ],
    commonMistakes: [
      'اعمال افکت‌های انیمیشنی متفاوت و پرش‌دار روی تک‌تک کلمات و اشکال اسلاید.',
      'تست نکردن لینک‌های Hyperlink درون حالت اجرا (F5) پیش از جلسه.',
    ],
    endExercise: {
      title: 'اعمال گذار یکدست، پیوند داخلی و تست اجرای F5',
      steps: [
        'در تب Transitions جلوه Fade را برگزینید و روی Apply To All کلیک کنید.',
        'روی اسلاید ۳ یک انیمیشن ساده Appear یا Fade به لیست متنی بدهید.',
        'در اسلاید ۲ یک پیوند با Ctrl + K > Place in This Document به اسلاید ۴ ایجاد کنید، کلید F5 را بزنید و پرش را آزمایش کنید.',
      ],
    },
    reviewQuestions: [
      'در پاورپوینت تفاوت دقیق دو تب Transitions و Animations چیست؟',
      'چگونه هنگام اجرای تمام‌صفحه اسلایدها می‌توان صفحه پرده را موقتاً مشکی کرد تا توجه مخاطبان به سخنران برگردد؟',
    ],
    summary:
      'با به‌کارگیری Transitions یکدست، Animations هدفمند، لینک‌های داخلی Ctrl + K و میانبرهای F5 و B، ارائه‌ای زنده و تعاملی خواهید داشت.',
    assessment: [
      {
        id: 'm5-l6-q1',
        question: 'برای ایجاد جلوه حرکتی هنگام جابه‌جایی از اسلاید ۲ به اسلاید ۳ از کدام تب PowerPoint استفاده می‌کنیم؟',
        options: ['Animations', 'Transitions', 'Design', 'Review'],
        correctIndex: 1,
        explanation: 'تب Transitions جلوه‌های تغییر میان خود اسلایدها را تنظیم می‌کند.',
        wrongOptionsReasons: [
          'تب Animations برای حرکت دادن اجزای داخل یک اسلاید (مثل متن یا عکس) است.',
          'پاسخ صحیح است؛ Transitions مختص گذار بین اسلایدهاست.',
          'تب Design برای تم و رنگ پس‌زمینه اسلایدهاست.',
          'تب Review برای بررسی املا و ثبت نظر (Comments) است.',
        ],
      },
      {
        id: 'm5-l6-q2',
        question: 'هنگام اجرای ارائه در حالت تمام‌صفحه (Slide Show)، فشردن کدام کلید صفحه نمایش را موقتاً کاملاً سیاه می‌کند؟',
        options: ['F1', 'B', 'Esc', 'Ctrl + M'],
        correctIndex: 1,
        explanation: 'کلید B (مخفف Black) صفحه را در حین ارائه سیاه می‌کند و زدن دوباره آن تصویر اسلاید را برمی‌گرداند.',
        wrongOptionsReasons: [
          'کلید F1 راهنمای کلیدهای میانبر را باز می‌کند.',
          'پاسخ صحیح است؛ کلید B صفحه را برای تمرکز روی صحبت سخنران سیاه می‌کند.',
          'کلید Esc از نمایش تمام‌صفحه خارج می‌شود.',
          'Ctrl + M در حالت ویرایش اسلاید جدید می‌سازد.',
        ],
      },
    ],
  },

  // ==================== MODULE 6: DATABASE — ACCESS (6 MICRO-LESSONS) ====================
  {
    id: 'm6-l1',
    moduleId: 'database',
    level: 'beginner',
    order: 1,
    title: 'مفهوم پایگاه داده (Database)، تفاوت با Excel و ۴ شیء اصلی Access',
    durationMinutes: 18,
    introduction:
      'وقتی نام ۱۰۰ هزار مهارت‌جو و کتاب امانت‌گرفته شده را نگه می‌دارید، اکسل کند و پر از تکرار می‌شود؛ اینجاست که Microsoft Access (پایگاه داده رابطه‌ای) وارد میدان می‌شود! در این درس مفاهیم سطر (Record)، ستون (Field) و ۴ رکن اصلی Access را بسیار ساده می‌آموزیم.',
    englishSummary: 'Relational Database Concepts, Excel vs Access, Table Anatomy (Record/Field), and 4 Core Objects (Table, Query, Form, Report).',
    persianTranslationNote:
      'ترجمه ساده: Database (پایگاه داده ساخت‌یافته)، Table (جدول نگهداری داده‌ها)، Record (هر سطر کامل یک شخص/کالا)، Field (هر ستون مشخصه)، Query (پرس‌وجو برای فیلتر)، Form (فرم کاربرپسند ورود داده)، Report (گزارش رسمی قابل چاپ).',
    objectives: [
      'درک تفاوت کاربردی Excel (محاسبات و نمودار مالی) با Access (مدیریت حجم بالای داده‌های به‌هم‌پیوسته بدون تکرار)',
      'شناخت دقیق واژه‌های Record (سطر افقی) و Field (ستون عمودی) در جدول',
      'آشنایی با نقش ۴ شیء کلیدی اکسس: Table، Query، Form و Report',
    ],
    prerequisites: ['آشنایی مقدماتی با جدول در Word یا Excel'],
    steps: [
      {
        title: 'گام ۱: فرق اکسل و اکسس با یک مثال واقعی (کتابخانه)',
        instruction:
          'در اکسل اگر یک عضو ۲۰ کتاب امانت بگیرد، باید ۲۰ بار نام، کد ملی و تلفن او را تکرار کنید که هم حجم فایل زیاد می‌شود و هم با تغییر تلفن مجبورید ۲۰ جا را اصلاح کنید! در Access اطلاعات عضو فقط یک بار در جدول «اعضا» ذخیره و با شماره عضویت به جدول «امانت‌ها» وصل می‌شود.',
        englishTerm: 'Flat Spreadsheet (Excel) vs Relational Database (Access)',
        persianTranslation: 'جدول تکی (اکسل) در برابر پایگاه داده رابطه‌ای بدون تکرار (اکسس)',
      },
      {
        title: 'گام ۲: سطر (Record) و ستون (Field) در جدول پایگاه داده',
        instruction:
          'در یک جدول پایگاه داده، هر ستون عمودی یک ویژگی مشخص مثل «نام خانوادگی» یا «شماره تماس» است که به آن Field (فیلد) می‌گویند. هر سطر افقی که کل مشخصات یک فرد خاص (مثلاً آقای رضایی + موبایل + شهر) را نگه می‌دارد، Record (رکورد) نام دارد.',
        englishTerm: 'Column = Field | Row = Record | Cell = Data Value',
        persianTranslation: 'ستون = فیلد (مشخصه) | سطر = رکورد (یک موجودیت کامل)',
      },
      {
        title: 'گام ۳: چهار شیء اصلی Microsoft Access',
        instruction:
          'کل Access بر ۴ پایه استوار است: ۱) Table (جدول): مخزن ذخیره واقعی داده‌ها؛ ۲) Form (فرم): صفحه گرافیکی ساده و بدون خطر برای ورود و ویرایش داده‌ها؛ ۳) Query (پرس‌وجو): ابزار جستجو و استخراج رکوردهای شرطی (مثلاً مشتریان تهرانی)؛ ۴) Report (گزارش): خروجی رسمی، گروه‌بندی‌شده و آماده چاپ روی کاغذ.',
        englishTerm: '1. Table (Store) | 2. Form (Input) | 3. Query (Search) | 4. Report (Print)',
        persianTranslation: 'جدول (ذخیره) | فرم (ثبت داده) | پرس‌وجو (جستجو) | گزارش (چاپ)',
      },
    ],
    visualCaption: 'معماری ۴ شیء اصلی Microsoft Access و تفاوت سطر (Record) با ستون (Field).',
    visualImageKey: 'access-db',
    videoId: 'vid-m6-1',
    exerciseId: 'ex-m6-customers-db',
    realWorldExample: {
      title: 'مدیریت اطلاعات مشتریان یک فروشگاه با ۱۰۰۰۰ فاکتور',
      scenario: 'فروشنده می‌خواهد بداند هر مشتری اهل چه شهری است، فاکتورهای بالای ۱ میلیون را ببیند و قبض چاپ کند.',
      outcome: 'داده‌ها در Table ذخیره می‌شوند، کارمند با Form فاکتور می‌زند، مدیر با Query فروش بالای ۱ میلیون را فیلتر می‌کند و با Report لیست را چاپ می‌نماید.',
    },
    examTips: [
      'در آزمون اکسس تقریباً همیشه درباره تفاوت Record (سطر) و Field (ستون) سوال می‌آید.',
      'تفاوت Form (نمایش و ورود تعاملی داده روی مانیتور) و Report (چاپ رسمی و خلاصه‌سازی) را به خاطر بسپارید.',
    ],
    commonMistakes: [
      'ساخت همه فیلدهای مشتری و کالا و فاکتور درون یک جدول بزرگ به جای تفکیک جدول‌ها.',
      'اجازه دادن به کاربر عادی برای تایپ مستقیم درون Table به جای ساخت Form ایمن.',
    ],
    endExercise: {
      title: 'طراحی روی کاغذ ساختار یک پایگاه داده کوچک خانوادگی',
      steps: [
        'یک موضوع ساده مثل «کتابخانه خانه» یا «دفترچه تلفن و هدایا» انتخاب کنید.',
        'برای جدول اصلی ۳ تا ۴ Field (ستون) بنویسید و دو نمونه Record (سطر اطلاعات واقعی) مشخص کنید.',
        'تعیین کنید کاربر در Form چه چیزی ثبت می‌کند و مدیر در Query یا Report چه گزارشی می‌گیرد.',
      ],
    },
    reviewQuestions: [
      'در یک جدول مشتریان در Access، هر سطر و هر ستون به ترتیب چه نامی دارند؟',
      'وظیفه دو شیء Query و Report چه تفاوتی با یکدیگر دارد؟',
    ],
    summary:
      'Access با تفکیک داده‌ها در جداول بدون تکرار (متشکل از Field و Record) و ابزارهای Form، Query و Report مدیریت کلان اطلاعات را ساده و دقیق می‌کند.',
    assessment: [
      {
        id: 'm6-l1-q1',
        question: 'در یک جدول پایگاه داده Access، هر سطر افقی که کل مشخصات مربوط به یک مهارت‌جو یا یک کالا را نگه می‌دارد چه نام دارد؟',
        options: ['فیلد (Field)', 'رکورد (Record)', 'کلید خارجی', 'پرس‌وجو (Query)'],
        correctIndex: 1,
        explanation: 'هر سطر در جدول پایگاه داده یک Record (رکورد) و هر ستون یک Field (فیلد) است.',
        wrongOptionsReasons: [
          'فیلد نام ستون عمودی جدول است که یک نوع مشخصه (مثل کد ملی) را نشان می‌دهد.',
          'پاسخ صحیح است؛ هر سطر کامل یک رکورد نامیده می‌شود.',
          'کلید خارجی ستون رابط بین دو جدول است نه کل سطر.',
          'پرس‌وجو شیء مستقل برای جستجو و فیلتر اطلاعات است.',
        ],
      },
      {
        id: 'm6-l1-q2',
        question: 'کدام شیء در Microsoft Access منحصراً برای ورود، مشاهده و ویرایش آسان رکوردها روی صفحه توسط کاربر طراحی شده و کدام برای چاپ رسمی؟',
        options: [
          'Form برای چاپ رسمی و Report برای ورود داده',
          'Form برای ورود تعاملی داده و Report برای نمایش خلاصه و چاپ رسمی',
          'Table برای چاپ رسمی و Query برای ذخیره عکس',
          'هیچ‌کدام تفاوتی ندارند',
        ],
        correctIndex: 1,
        explanation: 'Form رابط ورود و ویرایش ایمن داده روی صفحه است و Report برای چیدمان رسمی و چاپ طراحی شده است.',
        wrongOptionsReasons: [
          'جای نقش Form و Report برعکس بیان شده است.',
          'پاسخ صحیح است؛ فرم برای تعامل و گزارش برای خروجی چاپی است.',
          'Table مخزن نگهداری داده‌هاست نه ابزار چاپ رسمی، و Query برای جستجوست.',
          'هر یک وظیفه کاملاً تخصصی و متفاوتی دارند.',
        ],
      },
    ],
  },
  {
    id: 'm6-l2',
    moduleId: 'database',
    level: 'beginner',
    order: 2,
    title: 'ساخت جدول در Design View و شناخت انواع داده‌ها (Data Types)',
    durationMinutes: 20,
    introduction:
      'در Access بر خلاف Word که می‌توانید هر متنی کنار عدد بنویسید، پیش از ورود اطلاعات باید نوع هر ستون (Data Type) را دقیق تعریف کنید! چرا شماره موبایل یا کد ملی را نباید Number بگذاریم؟ در این درس ساخت جدول در Design View و انتخاب نوع داده صحیح را می‌آموزیم.',
    englishSummary: 'Creating Databases (.accdb), Table Design View, Data Types (Short Text, Number, Currency, Date/Time, Yes/No, AutoNumber).',
    persianTranslationNote:
      'ترجمه منوها: Design View (نمای طراحی ساختار ستون‌های جدول)، Datasheet View (نمای وارد کردن ردیف اطلاعات)، Short Text (متن کوتاه تا ۲۵۵ حرف — مناسب کد ملی و موبایل!)، AutoNumber (شماره‌گذاری خودکار یکتا)، Currency (مبلغ مالی).',
    objectives: [
      'ساخت پایگاه داده .accdb و جابه‌جایی میان Design View (طراحی ستون‌ها) و Datasheet View (ورود رکورد)',
      'انتخاب دقیق نوع داده برای هر فیلد: Short Text، Number، Currency، Date/Time، Yes/No و AutoNumber',
      'فهمیدن دلیل حیاتی انتخاب Short Text (نه Number!) برای شماره موبایل، کد پستی و کد ملی',
    ],
    prerequisites: ['مطالعه درس مفهوم پایگاه داده (m6-l1)'],
    steps: [
      {
        title: 'گام ۱: تفاوت Design View و Datasheet View',
        instruction:
          'پس از ساخت Blank Database (فایل با پسوند .accdb)، از گوشه بالای تب Home / Table Fields روی خط‌کش و گونیا (Design View) کلیک کنید و نام جدول را بنویسید (مثلاً tblStudents). در Design View نام ستون‌ها (Field Name) و نوعشان (Data Type) را تعریف می‌کنیم؛ سپس با کلیک روی آیکون جدول (Datasheet View) رکوردها را تایپ می‌نماییم.',
        englishTerm: 'Create > Table > View > Design View vs Datasheet View',
        persianTranslation: 'ایجاد ← جدول ← نمای طراحی ساختار در برابر نمای ورود داده‌ها',
      },
      {
        title: 'گام ۲: جدول راهنمای انواع داده‌ها (Data Types)',
        instruction:
          '۱) AutoNumber: عدد خودکار افزایشی (عالی برای کد عضویت و شناسه). ۲) Short Text: حروف و اعدادی که عملیات جمع و ضرب رویشان انجام نمی‌شود (نام، آدرس، کد ملی، شماره موبایل، کد پستی). ۳) Number: اعدادی که در محاسبات ریاضی می‌آیند (تعداد کالا، سن، نمره). ۴) Currency: قیمت و حقوق (با دقت مالی بالا). ۵) Date/Time: تاریخ و ساعت. ۶) Yes/No: کادر تیک‌دار بله/خیر (مثل «تسویه شده؟»).',
        englishTerm: 'AutoNumber | Short Text | Number | Currency | Date/Time | Yes/No',
        persianTranslation: 'شماره خودکار | متن کوتاه | عدد محاسباتی | پول | تاریخ/زمان | بله/خیر',
      },
      {
        title: 'گام ۳: چرا شماره موبایل باید Short Text باشد نه Number؟',
        instruction:
          'این سوال بسیار مهم است! شماره موبایل با صفر شروع می‌شود (0912...)؛ اگر نوع فیلد را Number بگذارید، کامپیوتر صفر اول را بی‌ارزش فرض کرده و پاک می‌کند (می‌شود 912...)! همچنین هیچ‌کس دو شماره موبایل را با هم جمع یا ضرب نمی‌کند. پس کد ملی، شماره شناسنامه، کد پستی و تلفن همیشه باید Short Text باشند!',
        englishTerm: 'Phone / National ID / Postal Code -> ALWAYS Short Text!',
        persianTranslation: 'کد ملی، شماره موبایل و کد پستی ← همیشه از نوع Short Text!',
      },
    ],
    visualCaption: 'نمای Design View در Access: تعریف Field Name، انتخاب Data Type و Field Size.',
    visualImageKey: 'access-db',
    videoId: 'vid-m6-2',
    exerciseId: 'ex-m6-customers-db',
    realWorldExample: {
      title: 'جلوگیری از حذف شدن صفر اول ۱۰۰۰ شماره موبایل هنگام ثبت نام',
      scenario: 'در جدول مشتریان فیلد موبایل را اشتباهی Number گذاشته‌اید و همه شماره‌ها بدون صفر اول ذخیره می‌شوند.',
      outcome: 'نوع فیلد را در Design View روی Short Text با Field Size برابر 11 تنظیم می‌کنید تا تمام ارقام و صفر اول حفظ شوند.',
    },
    examTips: [
      'سوال «بهترین نوع داده برای شماره تلفن یا کد ملی در Access کدام است؟» — پاسخ قطعی: Short Text.',
      'تنظیم Field Size (مثلاً 50 برای نام یا 11 برای موبایل) باعث صرفه‌جویی در حافظه و کنترل طول ورودی می‌شود.',
    ],
    commonMistakes: [
      'گذاشتن نوع Number برای شماره تلفن و کد ملی که باعث پاک شدن صفرهای ابتدایی می‌شود.',
      'قرار دادن فاصله یا کاراکتر عجیب در نام انگلیسی فیلدها هنگام طراحی حرفه‌ای جدول.',
    ],
    endExercise: {
      title: 'طراحی فیلدهای جدول کتاب یا مخاطبان با نوع داده دقیق',
      steps: [
        'فیلدهای یک جدول مخاطبان را با ۵ ستون مشخص کنید: MemberID، FullName، Mobile، RegisterDate و Active.',
        'نوع داده دقیق هر ۵ مورد را به ترتیب تعیین کنید (AutoNumber، Short Text، Short Text، Date/Time، Yes/No).',
        'توضیح دهید چرا برای ستون Mobile نباید از نوع Number استفاده کرد.',
      ],
    },
    reviewQuestions: [
      'چرا برای فیلد «کد پستی» یا «شماره موبایل» باید نوع Short Text را به جای Number برگزید؟',
      'تفاوت دو نمای Design View و Datasheet View در کار با جدول Access چیست؟',
    ],
    summary:
      'انتخاب دقیق Data Type در نمای Design View (به‌ویژه Short Text برای کدها و شماره تلفن‌ها، AutoNumber برای شناسه و Currency برای مبالغ) ستون فقرات یک پایگاه داده بی‌نقص است.',
    assessment: [
      {
        id: 'm6-l2-q1',
        question: 'مناسب‌ترین نوع داده (Data Type) برای فیلد «شماره موبایل» یا «کد ملی» در جدول Microsoft Access کدام است؟',
        options: ['Number', 'Short Text', 'Currency', 'Yes/No'],
        correctIndex: 1,
        explanation: 'نوع Short Text صفرهای ابتدایی شماره موبایل و کد ملی را حفظ می‌کند، در حالی که نوع Number آن‌ها را حذف می‌نماید.',
        wrongOptionsReasons: [
          'نوع Number صفر ابتدایی شماره را پاک می‌کند و این اعداد عملیات ریاضی ندارند.',
          'پاسخ صحیح است؛ کدها و شماره تلفن‌ها همیشه باید Short Text باشند.',
          'Currency برای مقادیر پولی و محاسبات مالی است.',
          'Yes/No فقط مقادیر دوحالتی بله/خیر (تیک) را ذخیره می‌کند.',
        ],
      },
      {
        id: 'm6-l2-q2',
        question: 'اگر بخواهید ستون «وضعیت تاهل» یا «تسویه حساب شده» را تنها با یک کادر تیک‌دار ساده ثبت کنید، کدام Data Type مناسب است؟',
        options: ['AutoNumber', 'Yes/No', 'Date/Time', 'OLE Object'],
        correctIndex: 1,
        explanation: 'نوع داده Yes/No یک چک‌باکس دوحالته (درست/نادرست یا بله/خیر) ایجاد می‌کند.',
        wrongOptionsReasons: [
          'AutoNumber برای تولید عدد ترتیبی خودکار رکوردهاست.',
          'پاسخ صحیح است؛ Yes/No دقیقاً برای داده‌های دووضعیتی تیک‌دار است.',
          'Date/Time برای ثبت تاریخ و ساعت است.',
          'OLE Object برای فایل‌های تعبیه‌شده مثل عکس یا سند قدیمی به کار می‌رفت.',
        ],
      },
    ],
  },
  {
    id: 'm6-l3',
    moduleId: 'database',
    level: 'intermediate',
    order: 3,
    title: 'کلید اصلی (Primary Key)، قوانین اعتبارسنجی (Validation) و ورودی امن',
    durationMinutes: 20,
    introduction:
      'اگر دو نفر با اسم یکسان «علی رضایی» داشته باشیم، پایگاه داده چطور آن‌ها را از هم تشخیص دهد؟ و چطور جلوی ثبت اشتباه نمره منفی یا سن ۲۵۰ سال را بگیریم؟ در این درس مفهوم کلید اصلی (Primary Key) و ویژگی‌های کنترلی فیلدها (Validation Rule، Required و Input Mask) را می‌آموزیم.',
    englishSummary: 'Primary Key Uniqueness, Required Property, Validation Rule & Validation Text, and Input Mask.',
    persianTranslationNote:
      'ترجمه منوها: Primary Key (کلید اصلی یکتا با آیکون کلید طلایی)، Required (فیلد اجباری که نباید خالی بماند)، Validation Rule (قانون مجاز بودن عدد مثل >=0 And <=20)، Validation Text (پیام خطای فارسی به کاربر)، Input Mask (الگوی قالب ورود مثل شماره تلفن).',
    objectives: [
      'شناخت دو شرط اصلی Primary Key: یکتا بودن (Unique) و غیرخالی بودن (Not Null)',
      'انتخاب فیلد مناسب برای کلید اصلی (کد ملی/کد عضویت نه نام و نام خانوادگی!)',
      'نوشتن شرط کنترلی Validation Rule (مثلاً >=0) به همراه پیام راهنما (Validation Text) و اجباری کردن فیلد (Required = Yes)',
    ],
    prerequisites: ['آشنایی با ساخت جدول و انواع داده در Access (m6-l2)'],
    steps: [
      {
        title: 'گام ۱: کلید اصلی (Primary Key) — کارت شناسایی یکتای هر رکورد',
        instruction:
          'در هر جدول باید یک فیلد باشد که هیچ دو سطری مقدار یکسان در آن نداشته باشند و هرگز خالی نماند؛ به آن کلید اصلی می‌گویند (با آیکون کلید طلایی در Design View). نام و نام خانوادگی یا شهر هرگز نمی‌توانند کلید اصلی شوند چون ممکن است تکراری باشند! بهترین انتخاب AutoNumber (مثل CustomerID) یا کد ملی است.',
        englishTerm: 'Table Design > Primary Key (Unique & Not Null)',
        persianTranslation: 'کلید اصلی جدول (مقدار حتماً غیرتکراری و غیرخالی)',
      },
      {
        title: 'گام ۲: جلوگیری از خطای انسانی با Validation Rule و Required',
        instruction:
          'در پایین پنجره Design View بخش Field Properties وجود دارد. ۱) برای آنکه کاربر نتواند «نام مشتری» را خالی رها کند، خاصیت Required را روی Yes بگذارید. ۲) برای ستون «قیمت» یا «نمره» که نباید منفی شود، در Validation Rule بنویسید >=0 (یا برای نمره از ۰ تا ۲۰ بنویسید: >=0 And <=20) و در Validation Text بنویسید: «مقدار باید بین ۰ تا ۲۰ باشد!».',
        englishTerm: 'Field Properties > Required (Yes) | Validation Rule (>=0) | Validation Text',
        persianTranslation: 'ویژگی فیلد ← اجباری بودن | قانون اعتبارسنجی | متن خطای راهنما',
      },
      {
        title: 'گام ۳: راهنمای الگوی تایپ (Input Mask) و فهرست‌سازی (Indexed)',
        instruction:
          'اگر می‌خواهید هنگام تایپ کد پستی یا تلفن دقیقاً قالب مشخصی پر شود (مثلاً 0999-999-9999)، از Input Mask استفاده کنید. همچنین تنظیم Indexed روی Yes (No Duplicates) سرعت جستجو را بالا برده و از ورود تکراری (مثلاً کد ملی تکراری) جلوگیری می‌کند.',
        englishTerm: 'Input Mask & Indexed: Yes (No Duplicates)',
        persianTranslation: 'الگوی اجباری قالب ورود و جلوگیری از تکرار در فیلد',
      },
    ],
    visualCaption: 'علامت کلید اصلی (Primary Key) در Design View و پنجره Field Properties پایین آن.',
    visualImageKey: 'access-db',
    videoId: 'vid-m6-3',
    exerciseId: 'ex-m6-customers-db',
    realWorldExample: {
      title: 'جلوگیری از ثبت اشتباه قیمت منفی یا نمره ۲۱۰ در سیستم فروشگاه/مدرسه',
      scenario: 'اپراتور هنگام تایپ سریع به جای نمره ۱۹ اشتباهی تایپ می‌کند ۱۹۰ و بعداً میانگین کل خراب می‌شود.',
      outcome: 'با گذاشتن Validation Rule برابر >=0 And <=20 در جدول نمرات، Access همان لحظه خطا داده و اجازه ثبت ۱۹۰ را نمی‌دهد.',
    },
    examTips: [
      'چرا فیلد «نام» یا «نام خانوادگی» نمی‌تواند Primary Key باشد؟ به دلیل احتمال تشابه اسمی و تکراری شدن.',
      'تفاوت Validation Rule (محدودیت شرطی مقدار مثل >=0) با Input Mask (فرمت ظاهری کاراکترها) در امتحان پرتکرار است.',
    ],
    commonMistakes: [
      'تعریف کلید اصلی روی فیلد نام خانوادگی یا تاریخ تولد.',
      'نوشتن پیام خطا درون Validation Rule به جای Validation Text!',
    ],
    endExercise: {
      title: 'تعریف Primary Key و شرط نمره معتبر ۰ تا ۲۰',
      steps: [
        'برای جدول فرضی کارنامه با فیلدهای StudentID، FullName، NationalCode و Score کلید اصلی مناسب (StudentID) را مشخص کنید.',
        'برای فیلد Score شرط Validation Rule مناسب را بنویسید (Between 0 And 20 یا >=0 And <=20) همراه با پیام خطای فارسی در Validation Text.',
        'تعیین کنید فیلد FullName باید ویژگی Required برابر Yes داشته باشد تا سطر بی‌نام ثبت نشود.',
      ],
    },
    reviewQuestions: [
      'دو شرط اساسی که هر فیلد کلید اصلی (Primary Key) باید داشته باشد چیست؟',
      'تفاوت دو ویژگی Validation Rule و Validation Text در تنظیمات فیلد Access کدام است؟',
    ],
    summary:
      'انتخاب کلید اصلی یکتا، فعال‌سازی Required و اعمال Validation Rule در همان مرحله طراحی جدول، از ورود داده‌های غلط و تکراری جلوگیری می‌کند.',
    assessment: [
      {
        id: 'm6-l3-q1',
        question: 'کدام فیلد در جدول «مهارت‌جویان» به‌هیچ‌وجه برای انتخاب به عنوان کلید اصلی (Primary Key) مناسب نیست؟',
        options: ['کد عضویت یکتا (StudentID)', 'کد ملی (با فرض عدم تکرار)', 'نام و نام خانوادگی (FullName)', 'شناسه خودکار AutoNumber'],
        correctIndex: 2,
        explanation: 'کلید اصلی باید حتماً یکتا باشد؛ به دلیل احتمال تشابه اسمی، نام و نام خانوادگی می‌تواند تکراری شود و مناسب Primary Key نیست.',
        wrongOptionsReasons: [
          'کد عضویت یکتا مخصوص هر فرد است و بهترین گزینه برای کلید اصلی محسوب می‌شود.',
          'کد ملی برای هر شهروند یکتا است و قابل استفاده است.',
          'پاسخ صحیح است؛ افراد مختلف می‌توانند نام و نام خانوادگی مشابه داشته باشند.',
          'AutoNumber تضمین یکتایی کامل توسط خود Access می‌دهد.',
        ],
      },
      {
        id: 'm6-l3-q2',
        question: 'برای جلوگیری از ثبت عدد منفی در فیلد «قیمت کالا» داخل Design View جدول، در کدام ویژگی شرط >=0 را می‌نویسیم؟',
        options: ['Default Value', 'Validation Rule', 'Caption', 'Format'],
        correctIndex: 1,
        explanation: 'ویژگی Validation Rule قانون مجاز بودن مقدار ورودی را کنترل می‌کند و جلوی ورود مقدار خلاف شرط را می‌گیرد.',
        wrongOptionsReasons: [
          'Default Value فقط مقدار پیشنهادی پیش‌فرض برای رکورد جدید تعیین می‌کند.',
          'پاسخ صحیح است؛ Validation Rule محدوده یا شرط مجاز بودن مقدار را اعمال می‌کند.',
          'Caption تنها عنوان نمایشی فارسی ستون در فرم‌ها و گزارش‌هاست.',
          'Format نحوه ظاهر عدد (مثل تعداد اعشار یا علامت ارز) را تغییر می‌دهد.',
        ],
      },
    ],
  },
  {
    id: 'm6-l4',
    moduleId: 'database',
    level: 'intermediate',
    order: 4,
    title: 'ایجاد رابطه بین جداول (Relationships) و یکپارچگی ارجاعی',
    durationMinutes: 22,
    introduction:
      'قلب تپنده پایگاه داده رابطه‌ای در اتصال جدول‌ها به یکدیگر است! چطور جدول «مشتریان» را به جدول «سفارش‌ها» وصل کنیم و مانع شویم کسی برای مشتری خیالی فاکتور ثبت کند؟ در این درس کلید خارجی (Foreign Key)، رابطه یک‌به‌چند (One-to-Many) و تیک حیاتی Enforce Referential Integrity را یاد می‌گیریم.',
    englishSummary: 'Table Relationships (One-to-Many), Foreign Key, and Enforcing Referential Integrity.',
    persianTranslationNote:
      'ترجمه منوها: Database Tools > Relationships (پنجره ایجاد روابط بین جدول‌ها)، Foreign Key (کلید خارجی در جدول فرزند)، One-to-Many (رابطه یک‌به‌چند: یک مشتری می‌تواند چند سفارش داشته باشد)، Enforce Referential Integrity (اعمال یکپارچگی ارجاعی برای منع رکوردهای بی‌هویت).',
    objectives: [
      'تشخیص دقیق کلید اصلی (در جدول والد) از کلید خارجی (در جدول فرزند)',
      'تنظیم رابطه یک‌به‌چند (One-to-Many) در پنجره Relationships و رعایت هم‌خوانی نوع داده (AutoNumber با Number)',
      'درک اهمیت تیک Enforce Referential Integrity برای جلوگیری از داده‌های متناقض و یتیم',
    ],
    prerequisites: ['آشنایی با جدول و کلید اصلی (m6-l2 و m6-l3)'],
    steps: [
      {
        title: 'گام ۱: مفهوم جدول والد، جدول فرزند و کلید خارجی (Foreign Key)',
        instruction:
          'فرض کنید جدول اول Customers است با کلید اصلی CustomerID (نوع AutoNumber). هر مشتری می‌تواند چندین بار خرید کند؛ پس در جدول دوم یعنی Orders نیز یک ستون به نام CustomerID می‌سازیم تا بفهمیم هر سفارش مال کیست! به این ستون CustomerID در جدول Orders «کلید خارجی (Foreign Key)» می‌گویند. نکته فنی بسیار مهم: اگر کلید اصلی در جدول اول AutoNumber باشد، کلید خارجی هم‌نامش در جدول دوم حتماً باید Number (از نوع Long Integer) باشد!',
        englishTerm: 'Parent Primary Key (AutoNumber) ---> Child Foreign Key (Number)',
        persianTranslation: 'کلید اصلی جدول والد ← متصل به ← کلید خارجی هم‌نوع در جدول فرزند',
      },
      {
        title: 'گام ۲: کشیدن خط رابطه و تیک Enforce Referential Integrity',
        instruction:
          'پیش از برقراری رابطه، هر دو جدول باز را ببندید! به تب Database Tools > Relationships بروید و هر دو جدول را اضافه کنید. حالا CustomerID جدول مشتریان را با ماوس گرفته و روی CustomerID جدول سفارش‌ها رها کنید. در پنجره Edit Relationships حتماً تیک مهم Enforce Referential Integrity را بزنید تا کنار خط رابطه عدد 1 (در طرف مشتری) و علامت بی‌نهایت ∞ (در طرف سفارش‌ها) ظاهر شود!',
        englishTerm: 'Database Tools > Relationships > Enforce Referential Integrity (1 to ∞)',
        persianTranslation: 'ابزارهای پایگاه داده ← روابط ← اعمال یکپارچگی ارجاعی (یک‌به‌چند)',
        beginnerNote: 'اگر هنگام اتصال خطای «جدول باز است» گرفتید، کلید Ctrl + W را برای بستن تب جدول‌ها بزنید و دوباره تلاش کنید.',
      },
      {
        title: 'گام ۳: یکپارچگی ارجاعی دقیقاً چه محافظتی می‌کند؟',
        instruction:
          'با فعال شدن Enforce Referential Integrity دو محافظت حیاتی برقرار می‌شود: ۱) هیچ‌کس نمی‌تواند در جدول سفارش‌ها کدی مثل CustomerID = 999 ثبت کند در حالی که مشتری شماره ۹۹۹ در جدول مشتریان وجود ندارد! ۲) نمی‌توانید مشتری‌ای را که قبلاً سفارش ثبت‌شده دارد به‌راحتی از جدول مشتریان پاک کنید و سفارش‌هایش را یتیم بگذارید (مگر با تیک Cascade Delete).',
        englishTerm: 'Prevents Orphan Records & Invalid Foreign Keys',
        persianTranslation: 'جلوگیری از ثبت سفارش برای مشتری ناموجود و حفظ انسجام داده‌ها',
      },
    ],
    visualCaption: 'مدل رابطه یک‌به‌چند (1 به ∞) بین جدول مشتریان و سفارش‌ها با تیک Referential Integrity.',
    visualImageKey: 'access-db',
    videoId: 'vid-m6-4',
    exerciseId: 'ex-m6-customers-db',
    realWorldExample: {
      title: 'جلوگیری از ثبت فاکتور به شماره مشتری اشتباه در حسابداری',
      scenario: 'کارمند فروش می‌خواهد کد مشتری ۵۴ را وارد کند اما اشتباهی تایپ می‌کند ۴۵ که اصلاً وجود ندارد.',
      outcome: 'به لطف تیک Enforce Referential Integrity، سیستم فوری پیغام می‌دهد چنین مشتری در جدول مشتریان وجود ندارد و از خراب شدن گزارش مالی پیشگیری می‌شود.',
    },
    examTips: [
      'قانون طلایی: جدول والد با نوع AutoNumber به کلید خارجی جدول فرزند با نوع Number وصل می‌شود (نه دو AutoNumber به هم!).',
      'نشانگر ۱ و ∞ روی خط رابطه به معنی رابطه یک‌به‌چند (One-to-Many) است.',
    ],
    commonMistakes: [
      'تنظیم نوع کلید خارجی جدول سفارش‌ها روی AutoNumber یا Short Text به جای Number هنگام اتصال به AutoNumber جدول مادر.',
      'باز گذاشتن جدول‌ها حین تلاش برای ذخیره خط رابطه در پنجره Relationships.',
    ],
    endExercise: {
      title: 'مدل‌سازی کامل دو جدول مرتبط «نویسنده» و «کتاب‌ها»',
      steps: [
        'فیلدهای جدول Authors (شامل AuthorID از نوع AutoNumber به عنوان PK و AuthorName) و جدول Books (شامل BookID، Title و AuthorID) را یادداشت کنید.',
        'مشخص کنید نوع داده AuthorID در جدول Books چه باید باشد (Number) و نام نقش آن در جدول دوم چیست (Foreign Key).',
        'نوع رابطه بین یک نویسنده و کتاب‌هایش را تعیین کنید (One-to-Many) و فایده تیک Enforce Referential Integrity را مرور نمایید.',
      ],
    },
    reviewQuestions: [
      'اگر کلید اصلی جدول اول از نوع AutoNumber باشد، نوع داده کلید خارجی هم‌نام آن در جدول دوم چه باید باشد؟',
      'تیک Enforce Referential Integrity هنگام تعریف رابطه دو جدول دقیقاً جلوی چه خطاهایی را می‌گیرد؟',
    ],
    summary:
      'اتصال جدول والد و فرزند با کلید خارجی هم‌نوع، ایجاد رابطه یک‌به‌چند (1 تا ∞) و فعال‌سازی Enforce Referential Integrity سلامت داده‌های پایگاه داده را تضمین می‌کند.',
    assessment: [
      {
        id: 'm6-l4-q1',
        question: 'در رابطه یک‌به‌چند بین جدول «اعضا» و «امانت‌ها»، فیلد MemberID که در جدول امانت‌ها تکرار می‌شود چه نام دارد و چه نوعی باید داشته باشد (اگر در اعضا AutoNumber باشد)؟',
        options: [
          'کلید اصلی با نوع AutoNumber',
          'کلید خارجی (Foreign Key) با نوع Number',
          'گزارش چاپی با نوع Text',
          'کلید جایگزین با نوع Yes/No',
        ],
        correctIndex: 1,
        explanation: 'کلید اصلی یک جدول وقتی در جدول فرزند برای اتصال قرار می‌گیرد Foreign Key است و برای اتصال به AutoNumber باید نوع Number داشته باشد.',
        wrongOptionsReasons: [
          'MemberID در جدول فرزند تکراری است پس کلید اصلی نیست و نباید AutoNumber باشد.',
          'پاسخ صحیح است؛ کلید خارجی با نوع Number به AutoNumber جدول والد متصل می‌شود.',
          'گزارش یک شیء دیگر است و نوع داده Short Text برای اتصال به AutoNumber ناسازگار است.',
          'نوع Yes/No قابلیت نگهداری شناسه عددی را ندارد.',
        ],
      },
      {
        id: 'm6-l4-q2',
        question: 'فعال کردن گزینه Enforce Referential Integrity هنگام اتصال دو جدول در Access چه سودی دارد؟',
        options: [
          'تمام رکوردهای جدول را پاک می‌کند',
          'مانع ثبت کلید خارجی ناموجود در جدول فرزند و حذف ناگهانی رکوردهای دارای فرزند می‌شود',
          'رنگ خطوط جدول را تغییر می‌دهد',
          'جداول را به پاورپوینت منتقل می‌کند',
        ],
        correctIndex: 1,
        explanation: 'یکپارچگی ارجاعی (Referential Integrity) تضمین می‌کند هر رکورد فرزند حتماً به یک رکورد معتبر در جدول والد متصل باشد.',
        wrongOptionsReasons: [
          'هدف آن حفاظت از سلامت رکوردهاست نه پاک کردن آن‌ها.',
          'پاسخ صحیح است؛ از بروز رکوردهای یتیم و ناسازگار جلوگیری می‌کند.',
          'تنظیم رنگ جداول ارتباطی با یکپارچگی ارجاعی ندارد.',
          'این ویژگی داخلی روابط پایگاه داده است و ربطی به انتقال به پاورپوینت ندارد.',
        ],
      },
    ],
  },
  {
    id: 'm6-l5',
    moduleId: 'database',
    level: 'advanced',
    order: 5,
    title: 'طراحی پرس‌وجو (Query Design) و فیلتر شرطی داده‌ها با Criteria',
    durationMinutes: 22,
    introduction:
      'اگر ۵۰۰۰ مشتری داشته باشید و فقط لیست خریدهای بالای ۱ میلیون تومان در تهران را بخواهید، گشتن در جدول غیرممکن است! ابزار Query (پرس‌وجو) سوالات شما را در یک چشم بر هم زدن از پایگاه داده می‌پرسد و نتیجه مرتب‌شده را نشان می‌دهد. در این درس عملگرهای شرطی مثل >، Between و Like را می‌آموزیم.',
    englishSummary: 'Query Design View, Selecting Fields, Sorting, and Criteria Operators (>=, Between...And, Like "س*", And/Or).',
    persianTranslationNote:
      'ترجمه منوها: Create > Query Design (طراحی پرس‌وجو)، Run ! (اجرای پرس‌وجو)، Sort (مرتب‌سازی صعودی Ascending / نزولی Descending)، Show (تیک نمایش ستون در خروجی)، Criteria (ردیف شرط جستجو).',
    objectives: [
      'ساخت پرس‌وجو از تب Create > Query Design و افزودن فیلدها از یک یا دو جدول مرتبط',
      'نوشتن شرط‌های عددی و متنی در ردیف Criteria (مثل >=1000000، "تهران" و Between تاریخ‌ها)',
      'استفاده از عملگر قدرتمند Like با ستاره (مثل Like "م*" برای نام‌های شروع‌شده با م) و اجرای پرس‌وجو با دکمه Run (!)',
    ],
    prerequisites: ['آشنایی با جداول و روابط در Access (m6-l1 تا m6-l4)'],
    steps: [
      {
        title: 'گام ۱: ساخت Query و اضافه کردن فیلدهای موردنیاز',
        instruction:
          'به تب Create > Query Design بروید و جداول هدف (مثلاً Customers و Orders) را انتخاب و Add کنید. روی ستون‌هایی که می‌خواهید در نتیجه دیده شوند (مثلاً FullName، City و Amount) دابل کلیک کنید تا در شبکه پایین بنشینند. با کلیک روی علامت تعجب قرمز Run (!) در تب Query Design خروجی زنده را ببینید.',
        englishTerm: 'Create > Query Design > Add Tables > Run (!)',
        persianTranslation: 'ایجاد ← طراحی پرس‌وجو ← افزودن جداول ← اجرا',
      },
      {
        title: 'گام ۲: نوشتن شرط در ردیف Criteria (اعداد، متن، تاریخ و Like)',
        instruction:
          'در شبکه طراحی پایین یک ردیف به نام Criteria هست: ۱) شرط عدد: زیر ستون Amount بنویسید >1000000. ۲) شرط متن: زیر City بنویسید "تهران" (خود Access علامت گیومه می‌گذارد). ۳) شرط الگو با Like: اگر دنبال نام‌هایی هستید که با «س» شروع می‌شوند بنویسید Like "س*" (و اگر به «ی» ختم شوند Like "*ی"). ۴) برای بازه اعداد یا نمرات بنویسید: Between 15 And 20.',
        englishTerm: 'Criteria Row: >1000000 | "تهران" | Like "س*" | Between 15 And 20',
        persianTranslation: 'شرط عددی | شرط متنی | شروع با حرف خاص | بازه بین دو مقدار',
      },
      {
        title: 'گام ۳: تفاوت شرط هم‌زمان (And در یک ردیف) با جایگزین (Or در ردیف پایین)',
        instruction:
          'اگر در ردیف Criteria بنویسید City="تهران" و در همان ردیف بنویسید Amount>1000000، یعنی هر دو شرط هم‌زمان باید برقرار باشند (تهرانی باشد «و» خرید بالای ۱ میلیون). ولی اگر بخواهید مشتریان «تهران یا اصفهان» بیایند، «تهران» را در Criteria و «اصفهان» را در ردیف پایینی آن یعنی Or بنویسید!',
        englishTerm: 'Same Row (Criteria) = AND | Lower Row (Or) = OR',
        persianTranslation: 'دو شرط در یک سطر = هر دو با هم (AND) | در سطر Or پایین = یکی از این دو (OR)',
      },
    ],
    visualCaption: 'پنجره Query Design در Access: جداول متصل بالا، انتخاب فیلدها، Sort و ردیف Criteria پایین.',
    visualImageKey: 'access-db',
    videoId: 'vid-m6-5',
    exerciseId: 'ex-m6-customers-db',
    realWorldExample: {
      title: 'استخراج فوری لیست افراد تهرانی با خرید بالای ۵ میلیون به ترتیب نزولی مبلغ',
      scenario: 'در پایان ماه فهرست مشتریان ممتاز تهران را برای ارسال هدیه لازم دارید.',
      outcome: 'در Query Design ستون City را "تهران" و Amount را >=5000000 و Sort را Descending می‌گذارید و با زدن Run (!) فهرست دقیق ظاهر می‌شود.',
    },
    examTips: [
      'در شرط Like "س*" ستاره جایگزین صفر یا چند کاراکتر و علامت ? جایگزین دقیقاً یک کاراکتر در Access است.',
      'قرار دادن دو شرط در یک ردیف Criteria به معنی «و (AND)» و قرار دادن در ردیف Or پایین به معنی «یا (OR)» است.',
    ],
    commonMistakes: [
      'فراموش کردن بستن پنجره طراحی با زدن دکمه Run (!) برای دیدن نتیجه Query.',
      'گذاشتن شرط‌های «تهران» و «شیراز» در یک سطر زیر هم (که هیچ کس هم‌زمان ساکن دو شهر نیست و خروجی خالی می‌دهد!) به جای استفاده از ردیف Or.',
    ],
    endExercise: {
      title: 'نوشتن ۳ عبارت Criteria برای پرس‌وجوی فرضی',
      steps: [
        'شرطی برای یافتن کالاهایی که قیمتشان بین ۵۰۰٬۰۰۰ تا ۲٬۰۰۰٬۰۰۰ تومان است بنویسید (Between 500000 And 2000000).',
        'شرطی با Like برای پیدا کردن نام‌هایی که با حرف «م» شروع می‌شوند بنویسید (Like "م*").',
        'تعیین کنید اگر بخواهید نام شهر «تهران» یا «مشهد» در ستون City استخراج شود، کجا باید هر کلمه را بنویسید (Criteria و Or).',
      ],
    },
    reviewQuestions: [
      'عبارت Like "*پور" در ردیف Criteria یک پرس‌وجو چه رکوردهایی را بازیابی می‌کند؟',
      'در Query Design قرار دادن دو شرط در یک سطر (Criteria) چه فرقی با نوشتن شرط دوم در ردیف پایینی (Or) دارد؟',
    ],
    summary:
      'با تسلط بر Query Design، ردیف Criteria، عملگر Like و منطق سطری AND/OR، هر گونه گزارش تحلیلی را می‌توانید در چند ثانیه از هزاران رکورد استخراج کنید.',
    assessment: [
      {
        id: 'm6-l5-q1',
        question: 'شرط Like "آ*" در ردیف Criteria یک پرس‌وجو در Microsoft Access کدام رکوردها را نمایش می‌دهد؟',
        options: [
          'کلماتی که با حرف «آ» به پایان می‌رسند',
          'کلماتی که با حرف «آ» آغاز می‌شوند',
          'فقط مقادیری که دقیقاً یک حرف دارند',
          'رکوردهایی که فاقد حرف «آ» هستند',
        ],
        correctIndex: 1,
        explanation: 'علامت ستاره (*) پس از حرف «آ» نماینده هر تعداد کاراکتر بعدی است؛ پس کلمات شروع‌شده با «آ» را می‌یابد.',
        wrongOptionsReasons: [
          'برای کلمات ختم‌شده به یک حرف، ستاره باید قبل از حرف بیاید: Like "*آ".',
          'پاسخ صحیح است؛ الگوی "آ*" به معنای شروع با آ است.',
          'برای یک کاراکتر از علامت ? استفاده می‌شود نه ستاره *.',
          'برای حذف حرف باید از عملگر Not Like استفاده کرد.',
        ],
      },
      {
        id: 'm6-l5-q2',
        question: 'در طراحی Query برای یافتن مشتریانی که نمره آن‌ها از 70 تا 100 (شامل خود ۷۰ و ۱۰۰) است، کدام عبارت در Criteria صحیح‌تر است؟',
        options: ['>70 And <100', 'Between 70 And 100', 'Like "70-100"', 'Or 70, 100'],
        correctIndex: 1,
        explanation: 'عملگر استاندارد Between X And Y در Access بازه بسته از X تا Y (شامل دو سر بازه) را انتخاب می‌کند.',
        wrongOptionsReasons: [
          'علامت > و < بدون مساوی خود عدد ۷۰ و ۱۰۰ را شامل نمی‌شوند.',
          'پاسخ صحیح است؛ Between 70 And 100 شامل ۷۰، ۱۰۰ و تمام اعداد میانی است.',
          'عملگر Like برای الگوهای متنی است نه بازه عددی.',
          'Or 70, 100 سینتکس درستی برای بازه اعداد ندارد.',
        ],
      },
    ],
  },
  {
    id: 'm6-l6',
    moduleId: 'database',
    level: 'advanced',
    order: 6,
    title: 'ساخت فرم ورود داده (Form) و گزارش گروه‌بندی‌شده چاپی (Report)',
    durationMinutes: 20,
    introduction:
      'اپراتور ثبت نام نباید مستقیم داخل جداول خام پایگاه داده دستکاری کند و مدیر هم نمی‌خواهد برگه خط‌خطی جدول چاپ شده را ببیند! در آخرین درس Access یاد می‌گیریم در چند کلیک با Form Wizard صفحه ورود داده شیک و با Report Wizard گزارش گروه‌بندی‌شده آماده چاپ بسازیم.',
    englishSummary: 'Creating Data Entry Forms (Form Wizard, Navigation Buttons) and Grouped Printable Reports (Report Wizard, Sorting/Grouping).',
    persianTranslationNote:
      'ترجمه منوها: Create > Form / Form Wizard (جادوگر ساخت فرم ورود داده)، New Record > * (دکمه ثبت رکورد جدید پایین فرم)، Create > Report Wizard (جادوگر ساخت گزارش چاپی با گروه‌بندی بر اساس شهر یا دسته)، Print Preview (پیش‌نمایش چاپ گزارش).',
    objectives: [
      'ساخت Form سریع از روی جدول با Form یا Form Wizard و جابه‌جایی بین رکوردها',
      'طراحی گزارش رسمی از روی Table یا Query با Report Wizard همراه با گروه‌بندی (Grouping) بر اساس یک فیلد',
      'سفارشی‌سازی عنوان فارسی در Design View / Layout View و گرفتن پیش‌نمایش چاپ تمیز بدون بریدگی ستون',
    ],
    prerequisites: ['آشنایی با جدول و پرس‌وجو در Access (m6-l1 تا m6-l5)'],
    steps: [
      {
        title: 'گام ۱: ساخت فرم کاربرپسند ورود داده (Form Wizard)',
        instruction:
          'در پنل سمت چپ جدول یا پرس‌وجوی موردنظر را انتخاب کنید، وارد تب Create > Form (یا Form Wizard برای انتخاب فیلدهای دلخواه و چیدمان Columnar) شوید. بلافاصله فرمی ساخته می‌شود که فیلدها را مرتب زیر هم می‌چیند. از نوار پایین فرم می‌توانید بین رکوردها ورق بزنید و با آیکون ستاره زرد (New blank record) شخص جدید ثبت کنید.',
        englishTerm: 'Create > Form Wizard > Columnar Layout > New (Blank) Record',
        persianTranslation: 'ایجاد ← جادوگر ساخت فرم ← چیدمان ستونی و ثبت رکورد تازه',
      },
      {
        title: 'گام ۲: ساخت گزارش رسمی و گروه‌بندی‌شده (Report Wizard)',
        instruction:
          'برای خروجی کاغذی، جدول یا پرس‌وجوی دلخواه را انتخاب و روی Create > Report Wizard کلیک کنید. ۱) فیلدهای گزارش را ببرید. ۲) در مرحله Grouping Levels می‌توانید مثلاً فیلد City را انتخاب کنید تا مشتریان هر شهر زیر هم دسته‌بندی شوند! ۳) ترتیب مرتب‌سازی را تعیین و جهت صفحه (Portrait یا Landscape) را متناسب با تعداد ستون‌ها انتخاب کنید.',
        englishTerm: 'Create > Report Wizard > Grouping Levels (e.g., by City) > Print Preview',
        persianTranslation: 'ایجاد ← جادوگر ساخت گزارش ← دسته‌بندی و پیش‌نمایش چاپ',
      },
      {
        title: 'گام ۳: اصلاح بریدگی کادرها در Layout View قبل از چاپ',
        instruction:
          'اگر در پیش‌نمایش گزارش متنی نصفه افتاده یا ### دیده می‌شود، روی گزارش راست‌کلیک کرده و وارد Layout View شوید؛ عرض ستون‌ها را بکشید تا همه متن‌ها کامل خوانده شوند و تیتر بالای صفحه را فارسی و خوانا بنویسید.',
        englishTerm: 'Report > Layout View > Resize Columns & Verify Print Preview',
        persianTranslation: 'نمای چیدمان گزارش ← تنظیم عرض فیلدها و بازبینی چاپ',
      },
    ],
    visualCaption: 'مقایسه Form ورود تعاملی رکورد و Report گروه‌بندی‌شده بر اساس شهر آماده چاپ.',
    visualImageKey: 'access-db',
    videoId: 'vid-m6-6',
    exerciseId: 'ex-m6-customers-db',
    realWorldExample: {
      title: 'تحویل گزارش فصلی سفارش‌ها تفکیک‌شده بر اساس شهر به مدیر',
      scenario: 'فهرست ۵۰۰ مشتری دارید و مدیر می‌خواهد مشتریان هر شهر زیر نام آن شهر جدا و جمع زده چاپ شوند.',
      outcome: 'با Report Wizard روی Query، فیلد City را در مرحله Grouping اضافه می‌کنید و گزارش دسته‌بندی‌شده آماده چاپ تولید می‌شود.',
    },
    examTips: [
      'همیشه یادتان باشد Report را می‌توان هم از روی Table و هم از روی یک Query فیلترشده ساخت (که بسیار پرکاربرد است!).',
      'نمای Layout View در Access اجازه می‌دهد هم‌زمان با دیدن داده‌های واقعی، عرض جعبه‌ها و عنوان گزارش را تنظیم کنید.',
    ],
    commonMistakes: [
      'قرار دادن ۱۰ ستون در جهت عمودی Portrait که باعث نصف شدن گزارش در دو صفحه مجزا می‌شود (برای ستون‌های زیاد Landscape بگذارید).',
      'چاپ کردن مستقیم جدول خام Table به جای ساخت Report مرتب و خوانا.',
    ],
    endExercise: {
      title: 'طراحی ذهنی/عملی یک فرم ثبت نام و گزارش شهرها',
      steps: [
        'فهرست فیلدهایی را که برای Form ثبت مشتریان لازم است تعیین کنید (همه به جز کلید AutoNumber که خودکار ساخته می‌شود).',
        'مراحل اجرای Create > Report Wizard را روی یک Query شرطی مرور کنید و مشخص نمایید کدام فیلد برای Grouping مناسب است (مثلاً City).',
        'اگر در پیش‌نمایش چاپ یکی از ستون‌ها تنگ بود، نام نمایی را که برای کشیدن عرض آن استفاده می‌کنید به یاد آورید (Layout View).',
      ],
    },
    reviewQuestions: [
      'ساخت گزارش (Report) از روی یک Query چه مزیتی نسبت به ساخت گزارش مستقیم از روی Table دارد؟',
      'کاربرد مرحله Grouping در Report Wizard چیست؟',
    ],
    summary:
      'با Form ورود داده بدون خطا و ایمن می‌شود و با Report Wizard همراه با گروه‌بندی و پیش‌نمایش در Layout View، گزارش‌های رسمی پایگاه داده در چند کلیک آماده چاپ هستند.',
    assessment: [
      {
        id: 'm6-l6-q1',
        question: 'مزیت اصلی ساختن یک Report از روی یک Query به جای ساخت مستقیم آن از روی Table چیست؟',
        options: [
          'فقط از روی Query می‌توان رنگ پس‌زمینه را عوض کرد',
          'می‌توان داده‌های فیلترشده، شرطی و ترکیبی از چند جدول مرتبط را در گزارش چاپ کرد',
          'گزارش ساخته‌شده از Query نیاز به چاپگر ندارد',
          'باعث حذف خودکار جداول اصلی می‌شود',
        ],
        correctIndex: 1,
        explanation: 'وقتی منبع Report یک Query باشد، فقط رکوردهای فیلترشده و مرتبط از یک یا چند جدول در گزارش زیبا چاپ می‌شوند.',
        wrongOptionsReasons: [
          'تغییر رنگ در تمام گزارش‌ها بدون وابستگی به منبع امکان‌پذیر است.',
          'پاسخ صحیح است؛ ترکیب فیلتر و چند جدول در Query گزارش را بسیار هوشمندتر می‌کند.',
          'هر گزارشی برای چاپ یا PDF به پیش‌نمایش و چاپگر نیاز دارد.',
          'هیچ جدولی با ساخت گزارش حذف نمی‌شود.',
        ],
      },
      {
        id: 'm6-l6-q2',
        question: 'در طراحی Report در Access اگر بخواهید فهرست مشتریان بر اساس نام «شهر» دسته‌بندی شوند و مشتریان هر شهر زیر هم بیایند، از کدام قابلیت استفاده می‌کنید؟',
        options: ['Input Mask', 'Grouping (گروه‌بندی)', 'Primary Key', 'AutoNumber'],
        correctIndex: 1,
        explanation: 'ابزار Grouping در Report Wizard یا پنل Group & Sort رکوردهای دارای مقدار مشترک (مثل یک شهر) را زیر هم دسته‌بندی می‌کند.',
        wrongOptionsReasons: [
          'Input Mask قالب تایپ ورودی در جدول است.',
          'پاسخ صحیح است؛ Grouping گزارش را بر اساس شهر یا دسته مرتب و تفکیک می‌کند.',
          'Primary Key کلید یکتای هر سطر جدول است.',
          'AutoNumber فقط شماره‌گذار خودکار در جدول است.',
        ],
      },
    ],
  },

  // ==================== MODULE 7: DIGITAL SKILLS & CLOUD COLLABORATION (6 MICRO-LESSONS) ====================
  {
    id: 'm7-l1',
    moduleId: 'digital-collaboration',
    level: 'beginner',
    order: 1,
    title: 'مفهوم فضای ابری (Cloud Storage)، Google Drive و OneDrive و همگام‌سازی',
    durationMinutes: 18,
    introduction:
      'اگر گوشی یا فلش USB شما گم شود یا خراب گردد، فایل‌هایتان چه می‌شود؟ فضای ذخیره‌سازی ابری (Cloud Storage) مثل Google Drive و Microsoft OneDrive مثل یک گاوصندوق آنلاین امن است که فایل‌ها را نگه می‌دارد تا هم در گوشی و هم در لپ‌تاپ به آن‌ها دسترسی داشته باشید.',
    englishSummary: 'Cloud Storage Fundamentals (Google Drive & OneDrive), Cross-Device Syncing, and Cloud vs Local USB Backup.',
    persianTranslationNote:
      'ترجمه ساده: Cloud Storage (فضای ذخیره‌سازی ابری روی سرورهای امن اینترنتی)، Sync (همگام‌سازی خودکار بین موبایل و رایانه)، Upload (بارگذاری از دستگاه به ابر)، Download (دریافت از ابر روی دستگاه).',
    objectives: [
      'شناخت مفهوم واقعی ابر (Cloud) و مزایای آن نسبت به نگهداری فقط روی فلش مموری',
      'آشنایی با دو سرویس محبوب Google Drive (۱۵ گیگ رایگان با اکانت گوگل) و Microsoft OneDrive',
      'درک عملکرد همگام‌سازی (Sync) بین گوشی و کامپیوتر و مدیریت فضای رایگان ابری',
    ],
    prerequisites: ['آشنایی پایه با اینترنت و مرورگر (فصل دوم)'],
    steps: [
      {
        title: 'گام ۱: فضای ابری چیست و چه فرقی با فلش دارد؟',
        instruction:
          'وقتی فایلی را روی فلش یا هارد کامپیوتر می‌گذارید، فقط در همان یک مکان فیزیکی است و با سوختن یا گم شدن فلش از بین می‌رود. در فضای ابری (مثل Google Drive یا OneDrive)، فایل شما رمزنگاری‌شده روی سرورهای بسیار امن نگهداری می‌شود؛ می‌توانید با موبایل در سفر و با لپ‌تاپ در خانه هر دو به آخرین نسخه دسترسی داشته باشید.',
        englishTerm: 'Cloud Storage (Google Drive / OneDrive) vs Local USB Flash Drive',
        persianTranslation: 'فضای ابری چنددستگاهی در برابر حافظه فیزیکی تکی',
      },
      {
        title: 'گام ۲: تفاوت Upload، Download و Sync (همگام‌سازی)',
        instruction:
          'فرستادن فایل از گوشی یا کامپیوتر به فضای ابری Upload نام دارد و گرفتن آن روی دستگاه خودتان Download است. اگر برنامه همگام‌سازی (Sync) روی ویندوز یا گوشی روشن باشد، هر تغییری که روی پوشه ابری بدهید خودکار در همه دستگاه‌های دیگرتان نیز به‌روز می‌شود.',
        englishTerm: 'Upload (Local -> Cloud) | Download (Cloud -> Local) | Sync (Auto Mirror)',
        persianTranslation: 'بارگذاری به ابر | دریافت به دستگاه | همگام‌سازی دوطرفه خودکار',
      },
      {
        title: 'گام ۳: فضای ابری در همین اپلیکیشن آکادمی ICDL',
        instruction:
          'شما می‌توانید از بخش تنظیمات همین برنامه، نسخه کامل HTML یا پشتیبان اطلاعات خود را مستقیماً در Google Drive خود ذخیره کنید تا هر زمان روی دستگاه دیگری خواستید به آن دسترسی داشته باشید.',
        englishTerm: 'Offline HTML + Google Drive Cloud Export',
        persianTranslation: 'پشتیبان محلی آفلاین همراه با ذخیره امن ابری در گوگل درایو',
        beginnerNote: 'سرویس Google Drive و Gmail و Google Photos از یک سهمیه مشترک (معمولاً ۱۵ گیگابایت رایگان) استفاده می‌کنند.',
      },
    ],
    visualCaption: 'مدل همگام‌سازی ابری بین رایانه، تبلت و موبایل در Google Drive و OneDrive.',
    visualImageKey: 'cloud-security',
    videoId: 'vid-m7-1',
    exerciseId: 'ex-m7-cloud-security',
    realWorldExample: {
      title: 'ادامه دادن تمرین Word یا خواندن جزوه روی موبایل در مترو و تکمیل در خانه',
      scenario: 'صبح روی لپ‌تاپ یک سند نوشته‌اید و ظهر در مسیر می‌خواهید از گوشی آن را ببینید یا تغییر دهید.',
      outcome: 'چون فایل داخل پوشه همگام‌شده OneDrive یا Google Drive ذخیره شده، همان نسخه جدید بلافاصله روی موبایل شما آماده است.',
    },
    examTips: [
      'مزیت اصلی فضای ابری در آزمون‌ها: دسترسی از مکان‌ها و دستگاه‌های مختلف، همکاری گروهی هم‌زمان و نگهداری سابقه نسخه‌ها.',
      'آپلود و همگام‌سازی اولیه ابری نیازمند اتصال اینترنت است (البته با گزینه Make available offline می‌توان نسخه را روی دستگاه هم نگه داشت).',
    ],
    commonMistakes: [
      'پر کردن فضای رایگان ابری با ویدیوهای حجیم بی‌استفاده و مسدود شدن دریافت ایمیل جدید به علت پر شدن سهمیه.',
      'اعتماد صرف به ابر بدون نگه داشتن یک کپی مهم آفلاین از مدارک حیاتی.',
    ],
    endExercise: {
      title: 'آشنایی عملی با محیط Google Drive یا OneDrive',
      steps: [
        'در مرورگر یا اپلیکیشن موبایل وارد Google Drive (drive.google.com) یا OneDrive شوید.',
        'میزان فضای استفاده‌شده و فضای باقیمانده (Storage) را در پنل کناری بررسی کنید.',
        'در بخش تنظیمات همین برنامه، کارت ذخیره در Google Drive را ببینید و نحوه عملکرد آن را بشناسید.',
      ],
    },
    reviewQuestions: [
      'سه مزیت مهم ذخیره اسناد کاری و آموزشی در فضای ابری در مقایسه با یک فلش مموری چیست؟',
      'تفاوت دو واژه Upload و Sync در کار با فضای ابری چیست؟',
    ],
    summary:
      'فضای ابری با امکان همگام‌سازی چنددستگاهی (Sync)، دسترسی از همه‌جا و محافظت در برابر گم شدن سخت‌افزار، مکمل ایده‌آلی برای نگهداری فایل‌های مهم است.',
    assessment: [
      {
        id: 'm7-l1-q1',
        question: 'مزیت کلیدی ذخیره یک سند پروژه در فضای ابری (مانند Google Drive یا OneDrive) نسبت به نگهداری صرف روی یک فلش USB کدام است؟',
        options: [
          'افزایش سرعت پردازنده CPU رایانه',
          'دسترسی از دستگاه‌های گوناگون، همکاری هم‌زمان و در امان ماندن از گم شدن فلش',
          'حذف نیاز به داشتن گذرواژه امن',
          'همگام‌سازی دائمی بدون نیاز به اتصال اینترنت',
        ],
        correctIndex: 1,
        explanation: 'فضای ابری دسترسی چنددستگاهی، همکاری گروهی آنلاین و سابقه نسخه‌ها را حتی در صورت خرابی یا گم شدن فلش فراهم می‌کند.',
        wrongOptionsReasons: [
          'ذخیره‌سازی ابری تاثیری بر سخت‌افزار و فرکانس CPU ندارد.',
          'پاسخ صحیح است؛ دسترسی‌پذیری، همکاری و امنیت در برابر خرابی فیزیکی مزیت اصلی ابر است.',
          'حساب ابری اتفاقاً نیازمند رمز قوی و تایید دومرحله‌ای است.',
          'برای ارسال تغییرات و همگام‌سازی ابری اتصال اینترنت ضروری است.',
        ],
      },
      {
        id: 'm7-l1-q2',
        question: 'ارسال یک فایل PDF از حافظه موبایل یا لپ‌تاپ به داخل فضای Google Drive چه نام دارد؟',
        options: ['Download', 'Upload', 'Format', 'Archive'],
        correctIndex: 1,
        explanation: 'انتقال فایل از دستگاه کاربر به سرور اینترنتی یا ابری را Upload (بارگذاری) می‌گویند.',
        wrongOptionsReasons: [
          'Download برعکس است و به معنای دریافت فایل از اینترنت به دستگاه شماست.',
          'پاسخ صحیح است؛ Upload ارسال فایل از دستگاه به فضای ابری است.',
          'Format مربوط به قالب‌بندی متن یا پاک‌سازی درایو است.',
          'Archive به معنای بایگانی کردن فایل یا ایمیل است.',
        ],
      },
    ],
  },
  {
    id: 'm7-l2',
    moduleId: 'digital-collaboration',
    level: 'beginner',
    order: 2,
    title: 'ساخت فایل و پوشه ابری، آپلود/دانلود و کار آنلاین با اسناد',
    durationMinutes: 18,
    introduction:
      'اگر روی یک رایانه دیگر Word یا Excel نصب نباشد، چطور کار خود را راه بیندازیم؟ ابزارهای رایگان Google Docs/Sheets و Word/Excel Online این امکان را می‌دهند که مستقیم داخل مرورگر بنویسید و فایل‌های ابری را مرتب پوشه‌بندی و خروجی بگیرید.',
    englishSummary: 'Creating Cloud Folders & Online Docs (Google Docs/Office Online), Uploading, Downloading (PDF/DOCX), and Offline Access.',
    persianTranslationNote:
      'ترجمه منوها: + New > Folder (پوشه جدید در درایو)، File upload (بارگذاری فایل)، Download as .docx / .pdf (دانلود به فرمت آفیس یا PDF)، Make available offline (در دسترس بدون اینترنت).',
    objectives: [
      'ساخت پوشه‌های مرتب و بارگذاری فایل یا کل پوشه در فضای ابری (+ New > File upload)',
      'ایجاد سند آنلاین با Google Docs / Sheets و ذخیره خودکار هر حرف بدون دکمه Save',
      'خروجی گرفتن سند آنلاین روی کامپیوتر با فرمت .docx یا .pdf و حذف/بازیابی از Trash',
    ],
    prerequisites: ['آشنایی با فضای ابری (m7-l1)'],
    steps: [
      {
        title: 'گام ۱: ساخت پوشه ابری و بارگذاری فایل (+ New)',
        instruction:
          'در Google Drive یا OneDrive روی دکمه + New کلیک کنید: New folder برای ساخت پوشه منظم (مثلاً «تکالیف ICDL»)، File upload برای ارسال یک فایل و Folder upload برای ارسال یکجا کل یک پوشه از رایانه به ابر است.',
        englishTerm: '+ New > New Folder | File Upload | Folder Upload',
        persianTranslation: 'جدید ← پوشه تازه | بارگذاری فایل | بارگذاری یکجای پوشه',
      },
      {
        title: 'گام ۲: نوشتن مستقیم در Google Docs / Microsoft 365 Online',
        instruction:
          'با زدن + New > Google Docs (یا Word Online) یک محیط تایپ بسیار شبیه Word مستقیماً در مرورگر باز می‌شود. تفاوت جالبش با Word این است که هیچ دکمه Save ندارد؛ هر کلمه‌ای که تایپ می‌کنید همان ثانیه در ابر ذخیره می‌شود! اگر برق برود هیچ چیز پاک نمی‌شود.',
        englishTerm: '+ New > Google Docs / Google Sheets (Auto-Saved Continuously)',
        persianTranslation: 'ایجاد سند آنلاین با ذخیره آنی خودکار در هر لحظه',
      },
      {
        title: 'گام ۳: دانلود سند با فرمت Word یا PDF و مدیریت Trash',
        instruction:
          'وقتی سند آنلاین تمام شد، از منوی File > Download می‌توانید آن را به صورت Microsoft Word (.docx) یا PDF Document (.pdf) روی گوشی یا رایانه ذخیره کنید. همچنین اگر فایلی را از درایو پاک (Remove) کنید، ۳۰ روز در بخش Trash می‌ماند و قابل بازیابی (Restore) است.',
        englishTerm: 'File > Download > Microsoft Word (.docx) / PDF & Trash > Restore',
        persianTranslation: 'فایل ← دانلود به فرمت ورد یا PDF و بازیابی از سطل زباله',
      },
    ],
    visualCaption: 'محیط مدیریت فایل ابری: ایجاد پوشه، ویرایش آنلاین سند و خروجی مستقیم PDF/DOCX.',
    visualImageKey: 'cloud-security',
    videoId: 'vid-m7-2',
    exerciseId: 'ex-m7-cloud-security',
    realWorldExample: {
      title: 'تایپ یک نامه مهم در گوشی بدون داشتن برنامه سنگین آفیس',
      scenario: 'در سفر هستید، لپ‌تاپ همراهتان نیست و فوری باید یک نامه رسمی را اصلاح و PDF ارسال کنید.',
      outcome: 'با مرورگر یا اپلیکیشن Google Docs متن را سریع تایپ می‌کنید و از File > Download > PDF خروجی آماده ارسال می‌گیرید.',
    },
    examTips: [
      'در ویرایشگرهای ابری مثل Google Docs و Word Online ذخیره تغییرات به‌صورت لحظه‌ای و خودکار (AutoSave) انجام می‌شود.',
      'فایل‌های حذف‌شده در Google Drive یا OneDrive فوراً نابود نمی‌شوند و معمولاً تا ۳۰ روز در Trash / Recycle bin قابل بازیابی‌اند.',
    ],
    commonMistakes: [
      'نگرانی از گشتن دنبال دکمه Save در Google Docs در حالی که وضعیت «Saved to Drive» بالای صفحه فعال است.',
      'فراموش کردن تبدیل یا دانلود به PDF هنگام نیاز به ارسال فایل ثابت به مراکز اداری.',
    ],
    endExercise: {
      title: 'تمرین ساخت پوشه و خروجی PDF از سند آنلاین یا فایل آزمایشی',
      steps: [
        'وارد Google Drive یا فضای ابری خود شوید و با + New یک پوشه آزمایشی به نام «تمرین_ابری» بسازید.',
        'یک سند ساده متنی داخل آن ایجاد کنید، دو خط فارسی بنویسید و دقت کنید که بدون زدن Save بالای صفحه پیام ذخیره نشان داده می‌شود.',
        'از منوی File > Download نحوه ذخیره آن به دو فرمت .docx و .pdf را مشاهده کنید.',
      ],
    },
    reviewQuestions: [
      'چرا در Google Docs و Word Online معمولاً نگران از بین رفتن متن هنگام قطع ناگهانی برق یا بسته شدن تب نیستیم؟',
      'اگر فایلی را به اشتباه در Google Drive حذف کنیم تا چند روز و از کجا می‌توان آن را برگرداند؟',
    ],
    summary:
      'با سازمان‌دهی پوشه‌ها، کار آنلاین در اسناد ابری با ذخیره لحظه‌ای، خروجی آسان PDF/DOCX و آشنایی با سطل بازیافت ابری (Trash)، در هر شرایطی آماده کار هستید.',
    assessment: [
      {
        id: 'm7-l2-q1',
        question: 'هنگام تایپ یک گزارش درون ویرایشگر آنلاین Google Docs، تغییرات شما چگونه ذخیره می‌شوند؟',
        options: [
          'تنها پس از زدن دستی دکمه Save در پایان کار',
          'به‌صورت لحظه‌ای و خودکار روی فضای ابری هم‌زمان با تایپ',
          'فقط روی حافظه رم و با بستن مرورگر پاک می‌شوند',
          'فقط زمانی که فایل را به PDF تبدیل کنید',
        ],
        correctIndex: 1,
        explanation: 'سرویس‌های ویرایش آنلاین هر تغییر را در کسری از ثانیه به‌طور خودکار در فضای ابری ذخیره می‌کنند.',
        wrongOptionsReasons: [
          'برخلاف آفیس قدیمی دسکتاپ، ویرایشگر آنلاین دکمه Save اجباری ندارد و خودکار ذخیره می‌کند.',
          'پاسخ صحیح است؛ ذخیره آنی خودکار از از دست رفتن داده‌ها جلوگیری می‌کند.',
          'اطلاعات مستقیماً به فضای ابری منتقل و حفظ می‌شوند.',
          'تبدیل به PDF فقط خروجی می‌گیرد و ربطی به ذخیره سند اصلی ندارد.',
        ],
      },
      {
        id: 'm7-l2-q2',
        question: 'اگر در Google Drive یک فایل متنی آنلاین ساخته‌اید و می‌خواهید نسخه غیرقابل تغییر آن را برای چاپخانه یا دانشگاه بفرستید، از منوی File > Download کدام فرمت را برمی‌گزینید؟',
        options: ['.exe', '.pdf', '.zip', '.tmp'],
        correctIndex: 1,
        explanation: 'فرمت PDF چیدمان، فونت و صفحه‌بندی را در تمام دستگاه‌ها دقیقاً ثابت و آماده چاپ نگه می‌دارد.',
        wrongOptionsReasons: [
          '.exe فرمت برنامه اجرایی ویندوز است نه سند چاپی.',
          'پاسخ صحیح است؛ PDF استانداردترین فرمت ثابت برای ارسال و چاپ است.',
          '.zip فرمت آرشیو فشرده است نه فرمت مستقیم نمایش اسناد.',
          '.tmp فایل موقت سیستمی است.',
        ],
      },
    ],
  },
  {
    id: 'm7-l3',
    moduleId: 'digital-collaboration',
    level: 'intermediate',
    order: 3,
    title: 'اشتراک‌گذاری امن فایل‌ها و مدیریت دسترسی (Viewer / Commenter / Editor)',
    durationMinutes: 20,
    introduction:
      'یکی از بهترین کاربردهای ابزارهای ابری، کار تیمی روی یک فایل واحد است! اما اگر به همه اجازه تغییر بدهید، ممکن است کسی سهواً متن را پاک کند. در این درس تفاوت دقیق سه سطح دسترسی Viewer، Commenter و Editor و روش ساخت لینک اشتراک امن را یاد می‌گیریم.',
    englishSummary: 'File Sharing Permissions (Viewer vs Commenter vs Editor), Restricted vs Anyone with the Link, and Principle of Least Privilege.',
    persianTranslationNote:
      'ترجمه منوها: Share (اشتراک‌گذاری)، Viewer (فقط مشاهده — بدون تغییر)، Commenter (مشاهده + ثبت نظر و پیشنهاد)، Editor (اجازه ویرایش کامل)، Restricted (فقط افراد دعوت‌شده با ایمیل)، Anyone with the link (هر کسی که لینک را دارد).',
    objectives: [
      'تفکیک کامل سه سطح دسترسی استاندارد: Viewer، Commenter و Editor',
      'تنظیم امن لینک اشتراک‌گذاری (Restricted در برابر Anyone with the link) و پرهیز از افشای اسناد شخصی',
      'اجرای اصل «حداقل دسترسی لازم (Least Privilege)» هنگام کار گروهی روی اسناد',
    ],
    prerequisites: ['آشنایی با کار در فضای ابری (m7-l1 و m7-l2)'],
    steps: [
      {
        title: 'گام ۱: سه سطح دسترسی طلایی در اشتراک‌گذاری ابری',
        instruction:
          'وقتی روی دکمه Share کلیک می‌کنید، باید نقش هر همکار را دقیق تعیین کنید: ۱) Viewer (مشاهده‌گر): فقط می‌خواند و هیچ تغییری یا نظری نمی‌دهد (مناسب جزوه‌های کلاس). ۲) Commenter (نظردهنده): می‌خواند و می‌تواند کنار پاراگراف‌ها نظر (Comment) یا پیشنهاد اصلاح بگذارد بی‌آنکه متن اصلی را دست‌کاری کند! ۳) Editor (ویرایشگر): اجازه کامل ویرایش، افزودن و حتی حذف محتوا دارد.',
        englishTerm: 'Permissions: Viewer (Read) | Commenter (Read + Suggest) | Editor (Full Edit)',
        persianTranslation: 'مشاهده‌گر (فقط خواندن) | نظردهنده (پیشنهاد بدون دستکاری متن) | ویرایشگر (تغییر کامل)',
      },
      {
        title: 'گام ۲: تفاوت دسترسی خصوصی (Restricted) و لینک عمومی (Anyone with the link)',
        instruction:
          'در بخش General Access دو انتخاب مهم دارید: حالت Restricted امن‌ترین گزینه است؛ یعنی حتی اگر لینک فایل دست شخص دیگری بیفتد، تا ایمیلش در لیست نباشد باز نمی‌شود! اما حالت Anyone with the link باعث می‌شود هر کسی که لینک را دارد وارد شود (برای جزوه‌های عمومی عالی است، اما برای مدارک بانکی و خانوادگی هرگز استفاده نکنید!).',
        englishTerm: 'General Access: Restricted (Invited Emails Only) vs Anyone with the Link',
        persianTranslation: 'دسترسی محدود به ایمیل‌های مجاز در برابر دسترسی آزاد با لینک',
        beginnerNote: 'همچنین در چرخ‌دنده بالای پنجره Share می‌توانید تیک اجازه دانلود/چاپ (Viewers can download) را برای مدارک محرمانه بردارید.',
      },
      {
        title: 'گام ۳: همکاری هم‌زمان و ثبت یادداشت (@Mention)',
        instruction:
          'وقتی دو یا سه نفر هم‌زمان در یک سند Google Docs یا Word Online کار می‌کنند، مکان‌نمای رنگی هر شخص و تغییرات زنده را می‌بینید. با نوشتن علامت @ همراه نام همکار داخل یک Comment می‌توانید مستقیماً یک بخش را به او بسپارید (Task Assign).',
        englishTerm: 'Real-time Co-authoring & Comments (@mention)',
        persianTranslation: 'تایپ و ویرایش هم‌زمان چند کاربر و ارجاع نظر با @',
      },
    ],
    visualCaption: 'ماتریس سطوح دسترسی اشتراک‌گذاری ابری: Viewer، Commenter، Editor و تنظیم دسترسی Restricted.',
    visualImageKey: 'cloud-security',
    videoId: 'vid-m7-3',
    exerciseId: 'ex-m7-cloud-security',
    realWorldExample: {
      title: 'بازبینی پایان‌نامه یا مقاله توسط استاد راهنما بدون ترس از پاک شدن متن',
      scenario: 'فایل را می‌فرستید تا استاد راهنما اصلاحات پیشنهادی خود را بنویسد.',
      outcome: 'دسترسی استاد را روی Commenter می‌گذارید تا نظرات و پیشنهادها در حاشیه سند ثبت شوند و متن اصلی با تایید شما تغییر کند.',
    },
    examTips: [
      'در سوالات ICDL زیاد می‌پرسند: «اگر بخواهیم فرد فقط بتواند نظر بگذارد بدون تغییر مستقیم متن اصلی، کدام دسترسی را می‌دهیم؟» — پاسخ: Commenter.',
      'اصل «حداقل دسترسی» می‌گوید همیشه کمترین سطح دسترسی لازم (مثلاً Viewer به جای Editor) را بدهید.',
    ],
    commonMistakes: [
      'قرار دادن فایل حساس خانوادگی یا فهرست حقوق روی لینک عمومی Anyone with the link با دسترسی Editor!',
      'دادن دسترسی Editor به ۵۰ مهارت‌جو برای دانلود یک فایل PDF درسی به جای Viewer.',
    ],
    endExercise: {
      title: 'تمرین تنظیم دسترسی روی یک سند ابری آزمایشی',
      steps: [
        'روی یکی از فایل‌های آزمایشی در Google Drive روی گزینه Share کلیک کنید.',
        'بخش General Access را ببینید که پیش‌فرض روی Restricted قرار دارد و فهرست سه نقش Viewer، Commenter و Editor را مشاهده کنید.',
        'بررسی کنید اگر یک گروه ۱۰ نفره بخواهند جزوه درسی را فقط بخوانند، کدام نقش و کدام نوع لینک مناسب است (Viewer).',
      ],
    },
    reviewQuestions: [
      'تفاوت دقیق سطح دسترسی Commenter با Editor چیست؟',
      'چرا برای اسناد شخصی و مدارک شناسایی هیچ‌گاه نباید حالت Anyone with the link را انتخاب کرد؟',
    ],
    summary:
      'با تفکیک درست نقش‌های Viewer، Commenter و Editor و ترجیح دادن دسترسی Restricted برای اسناد خصوصی، همکاری آنلاین را با امنیت صددرصد تجربه می‌کنید.',
    assessment: [
      {
        id: 'm7-l3-q1',
        question: 'اگر بخواهید فایل برنامه سفر را با دوستانتان به اشتراک بگذارید تا فقط پیشنهادها و نظرات خود را در حاشیه بنویسند بدون اینکه متن اصلی جدول را تغییر دهند، کدام سطح دسترسی را انتخاب می‌کنید؟',
        options: ['Viewer', 'Commenter', 'Editor', 'Owner'],
        correctIndex: 1,
        explanation: 'سطح دسترسی Commenter به کاربر اجازه خواندن سند و ثبت نظر یا پیشنهاد اصلاح بدون دستکاری مستقیم متن را می‌دهد.',
        wrongOptionsReasons: [
          'Viewer فقط می‌تواند فایل را ببیند و اجازه درج نظر هم ندارد.',
          'پاسخ صحیح است؛ Commenter دقیقاً برای خواندن و نظر گذاشتن طراحی شده است.',
          'Editor دسترسی کامل به تغییر و حتی پاک کردن محتوای متن می‌دهد.',
          'Owner مالک اصلی فایل با اختیار حذف کل فایل و مدیریت دسترسی‌هاست.',
        ],
      },
      {
        id: 'm7-l3-q2',
        question: 'امن‌ترین تنظیم اشتراک‌گذاری (General Access) برای فایلی حاوی مدارک شناسایی خانواده در فضای ابری کدام است؟',
        options: [
          'Anyone with the link — Editor',
          'Anyone with the link — Viewer',
          'Restricted (فقط افراد مشخص و تاییدشده با ایمیل)',
          'انتشار در موتور جستجوی عمومی',
        ],
        correctIndex: 2,
        explanation: 'حالت Restricted اجازه باز شدن فایل را منحصراً به حساب‌های ایمیل مشخص‌شده می‌دهد و از دسترس عموم جلوگیری می‌کند.',
        wrongOptionsReasons: [
          'لینک عمومی با دسترسی ویرایش خطرناک‌ترین وضعیت ممکن برای اسناد حساس است.',
          'در لینک عمومی هر فردی که آدرس لینک به دستش برسد می‌تواند فایل را ببیند.',
          'پاسخ صحیح است؛ Restricted مانع دسترسی هر شخص غیرمجاز می‌شود.',
          'انتشار عمومی حریم خصوصی مدارک شناسایی را نقض می‌کند.',
        ],
      },
    ],
  },
  {
    id: 'm7-l4',
    moduleId: 'digital-collaboration',
    level: 'intermediate',
    order: 4,
    title: 'تقویم آنلاین (Google Calendar)، یادآورها و آداب جلسات ویدیویی',
    durationMinutes: 20,
    introduction:
      'هماهنگی کلاس آنلاین، جلسه کاری یا قرار خانوادگی با چند پیام پراکنده همیشه باعث فراموشی و تداخل ساعتی می‌شود! در این درس زمان‌بندی رویداد و جلسات تکرارشونده در تقویم آنلاین و آداب فنی و حرفه‌ای جلسات ویدیویی (Zoom / Google Meet) را می‌آموزیم.',
    englishSummary: 'Online Calendars (Scheduling, Recurring Events, Reminders, Time Zones) and Video Conferencing Etiquette (Mute, Window Share).',
    persianTranslationNote:
      'ترجمه منوها: Google Calendar / Outlook Calendar (تقویم آنلاین)، Recurring Event (رویداد تکرارشونده مثل هر هفته شنبه‌ها)، Time Zone (منطقه زمانی)، Mute Mic (بی‌صدا کردن میکروفن)، Share Window (اشتراک‌گذاری فقط یک پنجره خاص به جای کل صفحه).',
    objectives: [
      'ثبت رویداد در تقویم آنلاین همراه با یادآور (Notification)، دعوت مهمان‌ها و تنظیم تکرار هفتگی',
      'درک اهمیت منطقه زمانی (Time Zone) در جلسات آنلاین با افراد در کشورهای مختلف',
      'رعایت آداب حرفه‌ای جلسه ویدیویی: بی‌صدا کردن میکروفن هنگام گوش دادن و اشتراک‌گذاری صرفاً یک پنجره (Share Window)',
    ],
    prerequisites: ['آشنایی با ایمیل و اینترنت (فصل دوم)'],
    steps: [
      {
        title: 'گام ۱: زمان‌بندی هوشمند در تقویم آنلاین و رویداد تکرارشونده',
        instruction:
          'در Google Calendar (calendar.google.com) روی تاریخ کلیک کنید و + Create بزنید. عنوان (مثلاً «جلسه هفتگی مرور ICDL»)، ساعت شروع و پایان و یادآور (مثلاً ۳۰ دقیقه قبل) بگذارید. اگر کلاس هر هفته دوشنبه‌هاست، از گزینه Does not repeat حالت Weekly را برگزینید تا کل سال خودکار ثبت شود! با افزودن ایمیل مهمان‌ها (Add guests) تقویم لینک جلسه ویدیویی را برای همه می‌فرستد.',
        englishTerm: '+ Create > Title, Time, Reminder, Repeat (Weekly), & Video Link',
        persianTranslation: 'ایجاد رویداد ← عنوان، زمان، یادآور، تکرار هفتگی و لینک جلسه آنلاین',
      },
      {
        title: 'گام ۲: نکته مهم منطقه زمانی (Time Zone)',
        instruction:
          'اگر همکار یا عضو خانواده‌تان در شهر یا کشور دیگری زندگی می‌کند، تنظیم کردن دقیق Time Zone باعث می‌شود ساعت جلسه در تقویم هر فرد خودکار بر اساس ساعت محلی کشور خودش تبدیل و بدون اشتباه نشان داده شود.',
        englishTerm: 'Time Zone Auto-Conversion for International Participants',
        persianTranslation: 'تطبیق خودکار ساعت رویداد بر اساس منطقه زمانی هر شرکت‌کننده',
      },
      {
        title: 'گام ۳: آداب طلایی ایمنی و کیفیت در جلسه ویدیویی (Meet / Zoom)',
        instruction:
          '۱) هنگام ورود و زمانی که دیگران صحبت می‌کنند میکروفن را Mute (بی‌صدا) نگه دارید تا صدای نویز محیط آزاردهنده نشود. ۲) هرگز بدون بررسی کل دسکتاپ (Share Entire Screen) را به اشتراک نگذارید، چون اعلان پیام‌های خصوصی یا رمزها دیده می‌شود! همیشه گزینه Share a Window (یا a Tab) را برگزینید. ۳) قبل از جلسه نور جلو صورت و اتصال اینترنت را تست کنید.',
        englishTerm: 'Mute Microphone When Listening & Share Specific Window (Not Entire Screen)',
        persianTranslation: 'بی‌صدا کردن میکروفن حین گوش دادن و اشتراک تنها پنجره هدف برای حریم خصوصی',
      },
    ],
    visualCaption: 'مدیریت رویدادهای تکرارشونده در تقویم آنلاین و اشتراک امن یک پنجره در جلسه ویدیویی.',
    visualImageKey: 'cloud-security',
    videoId: 'vid-m7-4',
    exerciseId: 'ex-m7-cloud-security',
    realWorldExample: {
      title: 'جلوگیری از نمایش ناگهانی چت خصوصی حین ارائه پاورپوینت آنلاین',
      scenario: 'در جلسه Google Meet می‌خواهید فقط فایل پاورپوینت را به ۱۰ همکلاسی نشان دهید.',
      outcome: 'روی Present now > A window کلیک می‌کنید و فقط پنجره PowerPoint را برمی‌گزینید؛ بنابراین اگر روی سیستم پیامکی بیاید، در جلسه دیده نمی‌شود.',
    },
    examTips: [
      'چرا Share Window به جای Share Entire Screen توصیه می‌شود؟ به خاطر حفظ حریم خصوصی و جلوگیری از نمایش ناخواسته اعلان‌ها و فایل‌های دیگر.',
      'بستن میکروفن (Mute) زمانی که صحبت نمی‌کنید، جزو اصول پایه کیفیت صدای جلسات گروهی است.',
    ],
    commonMistakes: [
      'به اشتراک گذاشتن کل صفحه (Entire Screen) با تب‌های شخصی یا پیام‌رسان‌های باز.',
      'باز گذاشتن میکروفن در محیط شلوغ و ایجاد اکو در جلسه.',
    ],
    endExercise: {
      title: 'تنظیم یک یادآور تکرارشونده مطالعه هفتگی در تقویم',
      steps: [
        'اپلیکیشن تقویم گوشی یا Google Calendar را باز کنید و یک رویداد با نام «تمرین عملی ICDL» بسازید.',
        'یادآور (Reminder / Notification) را روی ۳۰ دقیقه قبل و تکرار را روی «هفتگی (Weekly)» تنظیم کنید.',
        'مرور کنید که در شروع یک تماس تصویری، اولین دکمه‌ای که برای ادب و کیفیت صدا چک می‌کنید دکمه Mute است.',
      ],
    },
    reviewQuestions: [
      'چرا در جلسات ویدیویی بهتر است گزینه Share a Window را به جای Share Entire Screen انتخاب کنیم؟',
      'نقش تنظیم Time Zone در دعوت‌نامه‌های تقویم آنلاین چیست؟',
    ],
    summary:
      'با استفاده از رویدادهای تکرارشونده تقویم، هماهنگی منطقه زمانی، بی‌صدا کردن میکروفن (Mute) و Share Window، جلسات آنلاین شما منظم و بدون حاشیه حریم خصوصی برگزار می‌شوند.',
    assessment: [
      {
        id: 'm7-l4-q1',
        question: 'در یک جلسه آنلاین ویدیویی، کدام رفتار برای حفظ حریم خصوصی هنگام نمایش اسلاید یا سند به دیگران استانداردتر است؟',
        options: [
          'اشتراک‌گذاری کل صفحه نمایش (Share Entire Screen) با پنجره‌های چت باز',
          'بی‌صدا نگه داشتن میکروفن هنگام گوش دادن و استفاده از Share Window برای نمایش فقط پنجره هدف',
          'ارسال رمز عبور ایمیل در چت عمومی جلسه',
          'باز گذاشتن دائم میکروفن برای شنیده شدن صدای محیط',
        ],
        correctIndex: 1,
        explanation: 'Mute کردن میکروفن نویز را حذف می‌کند و Share Window مانع نمایش تصادفی پنجره‌ها و اعلان‌های خصوصی روی پرده می‌شود.',
        wrongOptionsReasons: [
          'اشتراک کل صفحه ممکن است پیام‌های شخصی و رمزهای باز را به همه نشان دهد.',
          'پاسخ صحیح است؛ هم کیفیت صدا و هم حریم خصوصی را حفظ می‌کند.',
          'ارسال رمز عبور در چت عمومی کاملاً غیرایمن است.',
          'میکروفن باز در جلسات گروهی باعث اکو و اختلال صدای سخنران می‌شود.',
        ],
      },
      {
        id: 'm7-l4-q2',
        question: 'اگر کلاس آنلاین شما هر هفته سه‌شنبه‌ها ساعت ۱۸ برگزار می‌شود، از کدام قابلیت تقویم آنلاین استفاده می‌کنید تا هر هفته خودکار یادآوری کند؟',
        options: ['Delete Event', 'Recurring Event (تکرار هفتگی Weekly)', 'Print Calendar', 'Export Trash'],
        correctIndex: 1,
        explanation: 'قابلیت Recurring Event رویداد را در بازه‌های منظم هفتگی یا ماهانه به‌طور خودکار در تقویم تکرار می‌کند.',
        wrongOptionsReasons: [
          'Delete Event رویداد را از تقویم پاک می‌کند.',
          'پاسخ صحیح است؛ رویداد تکرارشونده یادآورها را خودکار تنظیم می‌کند.',
          'Print Calendar فقط نمای کاغذی می‌گیرد.',
          'هیچ ربطی به تکرار زمان‌بندی رویداد ندارد.',
        ],
      },
    ],
  },
  {
    id: 'm7-l5',
    moduleId: 'digital-collaboration',
    level: 'advanced',
    order: 5,
    title: 'امنیت حساب‌های دیجیتال: گذرواژه قوی، تایید دومرحله‌ای (2FA) و Wi-Fi عمومی',
    durationMinutes: 22,
    introduction:
      'اگر پسورد ایمیل یا فضای ابری شما ساده باشد (مثل 123456 یا تاریخ تولد)، تمام اسناد و عکس‌هایتان در خطر است! در این درس اصول ساخت رمز عبور نفوذناپذیر، فعال‌سازی قفل دوم (2FA) و خطرات اتصال به وای‌فای رایگان اماکن عمومی را یاد می‌گیریم.',
    englishSummary: 'Strong Passwords (12+ Chars, Unique), Two-Factor Authentication (2FA), Password Managers, and Public Wi-Fi Risks.',
    persianTranslationNote:
      'ترجمه ساده: Strong Password (گذرواژه قوی و ترکیبی بالای ۱۲ کاراکتر)، Password Manager (برنامه مدیریت رمز امن)، 2FA / Two-Factor Authentication (احراز هویت دومرحله‌ای با کد یک‌بارمصرف)، Public Wi-Fi (شبکه بی‌سیم رایگان عمومی مستعد شنود).',
    objectives: [
      'ساخت گذرواژه ایمن (حداقل ۱۲ کاراکتر، ترکیب حروف بزرگ/کوچک، عدد و نماد، و یکتا برای هر سایت)',
      'درک مکانیزم احراز هویت دومرحله‌ای (2FA) با برنامه Authenticator یا پیامک به عنوان سد دوم دفاعی',
      'پرهیز از ورود به بانک و حساب‌های حساس روی شبکه‌های Wi-Fi عمومی رایگان و به‌روزرسانی منظم گوشی/سیستم',
    ],
    prerequisites: ['آشنایی با امنیت وب و فیشینگ (m2-l6)'],
    steps: [
      {
        title: 'گام ۱: قوانین ۳ گانه گذرواژه قوی و یکتا',
        instruction:
          '۱) هرگز از اسم خودتان، شماره موبایل یا تاریخ تولد به عنوان رمز استفاده نکنید. ۲) طول رمز مهم‌ترین عامل قدرت آن است؛ حداقل ۱۲ تا ۱۶ کاراکتر شامل حروف بزرگ، کوچک، عدد و علامت مثل @ یا # بگذارید (مثلاً عبارت کوتاه با نماد). ۳) برای هر سایت مهم (ایمیل، بانک، درایو) رمز جداگانه بگذارید؛ چون اگر یک سایت کوچک هک شود و رمز ایمیلتان همان باشد، هکر به همه جا وارد می‌شود!',
        englishTerm: '12+ Characters + Mixed Types + Unique Password Per Service',
        persianTranslation: 'حداقل ۱۲ کاراکتر + ترکیب کاراکترها + رمز یکتا برای هر حساب',
      },
      {
        title: 'گام ۲: سپر طلایی احراز هویت دومرحله‌ای (2FA)',
        instruction:
          '2FA یعنی فقط دانستن رمز عبور برای ورود کافی نیست؛ علاوه بر رمز (چیزی که می‌دانید)، یک کد ۶ رقمی یک‌بارمصرف از گوشی شما (چیزی که دارید) هم خواسته می‌شود! حتی اگر هکر رمز شما را بدزدد، بدون دسترسی به گوشی و کد ۳۰ ثانیه‌ای Authenticator نمی‌تواند وارد اکانت Google یا تلگرام یا ایمیلتان شود.',
        englishTerm: '2FA = Something You Know (Password) + Something You Have (OTP / Authenticator)',
        persianTranslation: 'تایید دومرحله‌ای: رمز عبور + کد تایید یک‌بارمصرف لحظه‌ای',
        beginnerNote: 'به جای کد پیامکی که گاهی تاخیر دارد یا شبیه‌سازی می‌شود، برنامه‌هایی مثل Google Authenticator بسیار امن‌ترند.',
      },
      {
        title: 'گام ۳: خطر Wi-Fi رایگان فرودگاه، کافه و هتل',
        instruction:
          'شبکه‌های Wi-Fi عمومی و بدون رمز در کافه‌ها یا مترو توسط افراد دیگر همان شبکه قابل شنود هستند (حمله Man-in-the-Middle)! روی Wi-Fi عمومی هرگز وارد حساب بانکی نشوید و خرید اینترنتی انجام ندهید؛ برای کارهای مالی همیشه از اینترنت سیم‌کارت شخصی (4G/5G) استفاده کرده و اشتراک فایل (File Sharing) ویندوز را روی حالت Public Network خاموش بگذارید.',
        englishTerm: 'Avoid Banking on Public Wi-Fi & Use Mobile Data + Always Update OS/Apps',
        persianTranslation: 'پرهیز از کار بانکی روی وای‌فای عمومی و استفاده از اینترنت سیم‌کارت',
      },
    ],
    visualCaption: 'چهار رکن امنیت حساب کاربری: گذرواژه یکتا، احراز هویت 2FA، آپدیت سیستم و احتیاط در Wi-Fi عمومی.',
    visualImageKey: 'cloud-security',
    videoId: 'vid-m7-5',
    exerciseId: 'ex-m7-cloud-security',
    realWorldExample: {
      title: 'لو رفتن رمز یک سایت خرید اینترنتی بدون آسیب به ایمیل و گوگل درایو',
      scenario: 'یک فروشگاه اینترنتی هک می‌شود و فهرست رمزهای کاربرانش افشا می‌گردد.',
      outcome: 'چون رمز ایمیل شما با رمز آن فروشگاه کاملاً متفاوت بوده و روی ایمیل خود 2FA فعال کرده‌اید، حساب گوگل و فایل‌هایتان ۱۰۰٪ امن می‌مانند.',
    },
    examTips: [
      'در آزمون ICDL هدف اصلی 2FA ایجاد «لایه دوم امنیتی علاوه بر رمز عبور» است تا سرقت رمز به‌تنهایی منجر به نفوذ نشود.',
      'آسیب‌پذیری اصلی Wi-Fi عمومی رایگان امکان شنود داده‌های ردوبدل‌شده در شبکه مشترک است.',
    ],
    commonMistakes: [
      'تکرار یک رمز واحد برای جیمیل، شبکه‌های اجتماعی و ۱۰ سایت متفرقه.',
      'فعال نکردن 2FA روی حساب اصلی Google یا ایمیل به بهانه صرفه‌جویی ۱۰ ثانیه در ورود.',
    ],
    endExercise: {
      title: 'بازبینی امنیتی حساب و تست کیفیت رمز عبور',
      steps: [
        'وارد تنظیمات امنیتی حساب گوگل یا ایمیل خود شوید (Manage your Google Account > Security) و وضعیت 2-Step Verification را بررسی کنید.',
        'روی همین برنامه آکادمی، در بخش تنظیمات پروفایل برای جلوگیری از دسترسی دیگران یک رمز پین ۴ رقمی تعیین کنید (یا رمز پنل مدیر را به رمز دلخواه تغییر دهید).',
        'لیست حساب‌های حساس خود را مرور کرده و مطمئن شوید هیچ‌کدام رمز تکراری مشترک با سایت‌های متفرقه ندارند.',
      ],
    },
    reviewQuestions: [
      'چرا استفاده از یک رمز مشترک بسیار پیچیده برای تمام سایت‌ها باز هم خطرناک است؟',
      'در هنگام اتصال به Wi-Fi رایگان یک مکان عمومی، از انجام چه کارهایی باید جداً خودداری کرد؟',
    ],
    summary:
      'گذرواژه‌های ۱۲+ کاراکتری و یکتا، فعال‌سازی احراز هویت دومرحله‌ای (2FA) و پرهیز از عملیات مالی روی Wi-Fi عمومی، ضامن امنیت زندگی دیجیتال خانواده شما هستند.',
    assessment: [
      {
        id: 'm7-l5-q1',
        question: 'احراز هویت دومرحله‌ای (2FA) چگونه امنیت حساب ایمیل و فضای ابری را ارتقا می‌دهد؟',
        options: [
          'نیاز به تعیین رمز عبور را به طور کامل حذف می‌کند',
          'علاوه بر رمز عبور، یک کد یا تایید دوم (مانند کد پیامکی یا برنامه Authenticator) برای ورود مطالبه می‌کند',
          'فایل‌های داخل درایو را بدون نیاز به اینترنت ارسال می‌کند',
          'سرعت دانلود مرورگر را افزایش می‌دهد',
        ],
        correctIndex: 1,
        explanation: '2FA یک لایه تایید اضافه روی رمز عبور می‌گذارد تا افشای رمز به تنهایی باعث دسترسی مهاجم نشود.',
        wrongOptionsReasons: [
          '2FA جایگزین رمز عبور نیست بلکه مکمل دوم روی آن است.',
          'پاسخ صحیح است؛ ترکیب رمز عبور + تایید دوم امنیت حساب را چند برابر می‌کند.',
          'ارتباطی با انتقال فایل آفلاین ندارد.',
          'هیچ تاثیری بر پهنای باند و سرعت اینترنت ندارد.',
        ],
      },
      {
        id: 'm7-l5-q2',
        question: 'کدام اقدام هنگام استفاده از اینترنت Wi-Fi رایگان و عمومی در کافه یا فرودگاه صحیح و ایمن است؟',
        options: [
          'انجام سریع عملیات انتقال وجه بانکی و وارد کردن رمز دوم',
          'پرهیز از ورود به حساب‌های حساس و مالی، استفاده از اینترنت سیم‌کارت و چک کردن HTTPS',
          'باز کردن اشتراک فایل (File Sharing) برای همه افراد شبکه',
          'خاموش کردن فایروال ویندوز',
        ],
        correctIndex: 1,
        explanation: 'شبکه‌های عمومی در معرض شنود قرار دارند؛ بنابراین امور بانکی و ورود به حساب‌های مهم باید با اینترنت شخصی انجام شوند.',
        wrongOptionsReasons: [
          'عملیات بانکی روی وای‌فای عمومی پرخطرترین اقدام است.',
          'پاسخ صحیح است؛ پرهیز از تراکنش حساس روی شبکه ناامن بهترین رویه است.',
          'فعال کردن File Sharing روی شبکه عمومی فایل‌های سیستم را در دسترس دیگران قرار می‌دهد.',
          'خاموش کردن فایروال سیستم را در برابر نفوذ از همان شبکه بی‌پناه می‌گذارد.',
        ],
      },
    ],
  },
  {
    id: 'm7-l6',
    moduleId: 'digital-collaboration',
    level: 'advanced',
    order: 6,
    title: 'تاریخچه نسخه‌ها (Version History)، قانون ۳-۲-۱ بکاپ و خروجی آفلاین',
    durationMinutes: 20,
    introduction:
      'تصور کنید سه هفته روی یک پروژه یا برنامه درسی کار کرده‌اید و ناگهان اشتباهی بخش بزرگی را پاک می‌کنید یا فایلتان در مرورگر پاک می‌شود! در آخرین درس دوره هفت‌گانه ICDL، بازیابی نسخه‌های قبلی در ابر (Version History)، قانون طلایی پشتیبان‌گیری ۳-۲-۱ و کاربرد خروجی آفلاین/JSON را می‌آموزیم.',
    englishSummary: 'Version History Recovery in Cloud Docs, 3-2-1 Backup Strategy, Local JSON Backup, and Offline Single-File Archive.',
    persianTranslationNote:
      'ترجمه ساده: Version History (تاریخچه تغییرات قبلی سند برای بازگردانی نسخه سالم)، 3-2-1 Backup Rule (قانون طلایی ۳ کپی، ۲ رسانه متفاوت، ۱ نسخه خارج از محل/ابری)، JSON Backup (فایل پشتیبان سبک و استاندارد تنظیمات و پیشرفت آموزشی).',
    objectives: [
      'بازگردانی نسخه سالم قبلی یک سند آسیب‌دیده از طریق File > Version History در Google Drive و OneDrive',
      'اجرای قانون طلایی بکاپ ۳-۲-۱ برای حفاظت از اسناد و خاطرات ارزشمند خانواده',
      'تهیه و بازیابی منظم پشتیبان JSON و خروجی تک‌فایل HTML (در کامپیوتر یا Google Drive) در همین سامانه',
    ],
    prerequisites: ['آشنایی با فضای ابری و امنیت (m7-l1 تا m7-l5)'],
    steps: [
      {
        title: 'گام ۱: نجات فوری اشتباهات با تاریخچه نسخه‌ها (Version History)',
        instruction:
          'در Google Docs یا Google Drive (و همچنین OneDrive) هر بار سندی را ویرایش می‌کنید، سرورهای ابری نسخه‌های قبلی را با تاریخ و نام ویرایشگر نگه می‌دارند! اگر کسی اشتباهی متن دیروز را پاک کرد، به منوی File > Version history > See version history بروید (یا Ctrl + Alt + Shift + H)، نسخه سالم دیروز را پیدا کرده و دکمه سبز Restore this version را بزنید.',
        englishTerm: 'File > Version history > See version history > Restore this version',
        persianTranslation: 'فایل ← سابقه نسخه‌ها ← مشاهده و بازگرداندن نسخه سالم قبلی',
      },
      {
        title: 'گام ۲: قانون طلایی ۳-۲-۱ در پشتیبان‌گیری حرفه‌ای',
        instruction:
          'متخصصان فناوری اطلاعات به هیچ تک‌حافظه‌ای اعتماد نمی‌کنند و قانون ۳-۲-۱ را اجرا می‌کنند: «۳» نسخه از داده‌های حیاتی داشته باشید (فایل اصلی + ۲ کپی)، روی «۲» نوع رسانه متفاوت (مثلاً هارد لپ‌تاپ و فلش/هارد اکسترنال) و حداقل «۱» نسخه دور از دسترس رایانه اصلی (مثلاً در فضای ابری Google Drive یا هارد خاموش در منزل دیگر تا در برابر سرقت یا آتش‌سوزی یا باج‌افزار در امان باشد).',
        englishTerm: '3-2-1 Rule: 3 Copies | 2 Different Media | 1 Off-site / Cloud Copy',
        persianTranslation: 'قانون ۳-۲-۱: سه نسخه، در دو نوع حافظه مختلف، یکی در فضای ابری یا مکان مجزا',
      },
      {
        title: 'گام ۳: پشتیبان‌گیری JSON و فایل مستقل HTML در همین آکادمی ICDL',
        instruction:
          'اطلاعات آموزشی و سوابق آزمون‌های شما داخل مرورگر ذخیره می‌شوند و اگر کش مرورگر را پاک کنید از بین می‌روند؛ پس ماهی یک‌بار از تب «تنظیمات و پشتیبان» فایل JSON پشتیبان را دانلود کنید یا کل برنامه را به‌عنوان تک‌فایل HTML (index.html) در موبایل یا Google Drive ذخیره نمایید تا کل محتوا و دستاوردهایتان همیشه همراهتان باشد.',
        englishTerm: 'Local JSON Backup Export / Import & Single-File HTML / Google Drive Export',
        persianTranslation: 'دریافت فایل پشتیبان JSON و خروجی تک‌فایل HTML روی موبایل یا گوگل درایو',
      },
    ],
    visualCaption: 'معماری چرخه بکاپ ۳-۲-۱، بازیابی Version History ابری و پشتیبان‌گیری JSON در آکادمی.',
    visualImageKey: 'cloud-security',
    videoId: 'vid-m7-6',
    exerciseId: 'ex-m7-cloud-security',
    realWorldExample: {
      title: 'برگرداندن سند گزارش گروهی پس از پاک شدن تصادفی ۵ صفحه توسط یکی از اعضا',
      scenario: 'یکی از همکاران سهواً جدول مهم دیروز را از فایل Google Docs پاک کرده و فایل خودکار ذخیره شده است.',
      outcome: 'در چند ثانیه از File > Version history نسخه دیروز را انتخاب و Restore می‌کنید تا بدون هیچ زحمتی کار قبلی برگردد.',
    },
    examTips: [
      'در سوالات ICDL، ویژگی Version History در فضای ابری برای برگرداندن نسخه‌های قبلی یک فایل ویرایش‌شده کاربرد دارد.',
      'داده‌های ذخیره‌شده صرفاً در حافظه مرورگر (LocalStorage) با پاک کردن داده‌های سایت حذف می‌شوند، مگر آنکه فایل پشتیبان JSON تهیه کرده باشید.',
    ],
    commonMistakes: [
      'نگهداری کپی پشتیبان درون همان پوشه کنار فایل اصلی روی یک هارد خراب‌شونده (نقض قانون ۲ رسانه متفاوت!).',
      'پاک کردن کامل تاریخچه و داده‌های مرورگر پیش از گرفتن فایل پشتیبان JSON از نمرات و مدارک خود.',
    ],
    endExercise: {
      title: 'اجرای واقعی پشتیبان‌گیری آموزشی و تمرین چرخه ۳-۲-۱',
      steps: [
        'به بخش «تنظیمات و پشتیبان» در منوی همین برنامه بروید و دکمه «دریافت فایل پشتیبان (JSON)» را بزنید تا نحوه ذخیره ایمن سوابق را ببینید.',
        'برای تمرین قانون ۳-۲-۱، فایل پشتیبان را هم روی حافظه دستگاه و هم در صورت تمایل در Google Drive ذخیره کنید.',
        'در اسناد ابری خود مسیر File > Version history را بررسی نمایید تا در مواقع اضطراری آماده بازگردانی باشید.',
      ],
    },
    reviewQuestions: [
      'اگر بخشی از یک سند مشترک ابری سهواً توسط یکی از همکاران حذف و ذخیره شد، چگونه نسخه سالم قبلی را برمی‌گردانیم؟',
      'سه عدد در قانون پشتیبان‌گیری ۳-۲-۱ به ترتیب نماینده چه مواردی هستند؟',
    ],
    summary:
      'با تسلط بر بازیابی نسخه در Version History، قانون طلایی پشتیبان‌گیری ۳-۲-۱ و صدور منظم فایل پشتیبان JSON، تمام ۷ فصل ICDL را با آمادگی کامل و امنیت پایدار به پایان رساندید!',
    assessment: [
      {
        id: 'm7-l6-q1',
        question: 'در فضای ابری (مانند Google Drive یا OneDrive)، کدام قابلیت اجازه می‌دهد سندی را که اشتباهی تغییر داده یا خراب شده به نسخه سالم دیروز برگردانید؟',
        options: ['Share Link', 'Version History (سابقه نسخه‌ها)', 'Print Preview', 'Incognito Mode'],
        correctIndex: 1,
        explanation: 'ابزار Version History تغییرات قبلی فایل را ذخیره نگه می‌دارد و امکان بازیابی (Restore) هر نسخه پیشین را می‌دهد.',
        wrongOptionsReasons: [
          'Share Link فقط نشانی اشتراک‌گذاری فایل را می‌سازد و نسخه قدیمی برنمی‌گرداند.',
          'پاسخ صحیح است؛ Version History سابقه زمانی ویرایش‌ها را برای بازگردانی نگه می‌دارد.',
          'Print Preview پیش‌نمایش چاپ سند روی کاغذ است.',
          'Incognito Mode حالت مرور ناشناس بدون ذخیره سابقه در مرورگر است.',
        ],
      },
      {
        id: 'm7-l6-q2',
        question: 'هدف از وجود عدد «۱» در پایان قانون طلایی پشتیبان‌گیری ۳-۲-۱ (حفظ یک نسخه در محل مجزا یا فضای ابری) چیست؟',
        options: [
          'کاهش کیفیت عکس‌ها و فیلم‌ها',
          'حفظ فایل‌ها در برابر سرقت، خرابی فیزیکی محل یا باج‌افزار متصل به دستگاه اصلی',
          'افزایش مصرف برق رایانه',
          'مخفی کردن فایل از خود مالک',
        ],
        correctIndex: 1,
        explanation: 'اگر همه کپی‌ها در یک اتاق یا روی سیستم متصل به برق باشند، با یک حادثه یا باج‌افزار همگی از بین می‌روند؛ نسخه مجزا (Off-site/Cloud) بقای داده را تضمین می‌کند.',
        wrongOptionsReasons: [
          'نسخه پشتیبان کیفیت فایل‌های اصلی را تغییر نمی‌دهد.',
          'پاسخ صحیح است؛ جداسازی مکانی ریسک از دست رفتن هم‌زمان همه کپی‌ها را از بین می‌برد.',
          'پشتیبان ابری یا هارد خاموش مصرف برق مداوم برای رایانه ایجاد نمی‌کند.',
          'نسخه پشتیبان متعلق به مالک است تا در روز نیاز از آن استفاده کند.',
        ],
      },
    ],
  },
];
