import { PracticalExamTask } from '../../types/icdl';

// ==================== CHAPTER 6: DATABASE (MICROSOFT ACCESS) ====================
// 50 Unique Standard ICDL Practical Exams (prac-m6-access + prac-m6-2 .. prac-m6-50)
// Progression: Beginner (1..18) -> Intermediate (19..35) -> Advanced (36..50)
// Every rubric sums strictly to 100 points.

export const M6_PRACTICAL_BANK: PracticalExamTask[] = [
  {
    id: 'prac-m6-access',
    moduleId: 'database',
    title: 'آزمون عملی ۱: پایگاه داده رابطه‌ای هنرجویان و دوره‌ها (جدول، رابطه، Query، Form، Report)',
    level: 'beginner',
    durationMinutes: 35,
    targetSoftware: 'Microsoft Access',
    expectedFileName: 'ICDL_Access_Exam.accdb',
    acceptedExtensions: ['.accdb', '.mdb', '.zip'],
    scenario:
      'یک پایگاه داده رابطه‌ای برای ثبت اطلاعات «هنرجویان و دوره‌ها» بسازید که شامل دو جدول مرتبط، پرس‌وجو، فرم ورود داده و گزارش چاپی باشد.',
    instructions: [
      'یک پایگاه داده جدید با نام ICDL_Access_Exam.accdb ایجاد کنید.',
      'جدول Students با فیلدهای StudentID (AutoNumber/PK)، FullName (Short Text)، Phone (Short Text) و City (Short Text) بسازید و حداقل ۵ رکورد وارد نمایید.',
      'جدول Enrollments با فیلدهای EnrollID (AutoNumber/PK)، StudentID (Number)، CourseName (Short Text) و Score (Number) ایجاد کنید.',
      'بین دو جدول از طریق StudentID رابطه یک‌به‌چند (One-to-Many) همراه با تیک Enforce Referential Integrity برقرار کنید.',
      'یک Query بسازید که فقط هنرجویان با نمره ۷۰ و بالاتر را به ترتیب نزولی نمره نشان دهد.',
      'یک Form برای ورود داده جدول Students و یک Report برای چاپ نتایج Query طراحی کرده و فایل پایگاه داده را بارگذاری نمایید.',
    ],
    expectedOutcomeDescription:
      'فایل .accdb شامل ۲ جدول استاندارد با نوع داده‌های صحیح، رابطه یک‌به‌چند با یکپارچگی ارجاعی، پرس‌وجوی شرطی (>=70)، فرم ورود داده و گزارش آماده چاپ.',
    stepByStepProcedure: [
      'ساخت Blank Database با نام ICDL_Access_Exam.accdb.',
      'طراحی جدول Students در Design View (دقت به Short Text بودن Phone) و ثبت ۵ رکورد.',
      'طراحی جدول Enrollments در Design View و بستن هر دو جدول.',
      'Database Tools > Relationships ← اتصال StudentID دو جدول با تیک Enforce Referential Integrity.',
      'Create > Query Design ← افزودن فیلدها، نوشتن >=70 در Criteria فیلد Score و Sort: Descending.',
      'Create > Form Wizard برای Students و Create > Report Wizard برای Query.',
    ],
    rubric: [
      { id: 'c1', label: 'ساخت دو جدول با نوع داده‌های استاندارد و کلید اصلی', maxPoints: 25, guidance: 'شماره تماس از نوع Short Text باشد.' },
      { id: 'c2', label: 'برقراری رابطه یک‌به‌چند با Enforce Referential Integrity', maxPoints: 25, guidance: 'بدون خطای ناسازگاری نوع داده.' },
      { id: 'c3', label: 'ساخت Query با شرط >=70 و مرتب‌سازی نزولی', maxPoints: 20, guidance: 'نتیجه Run دقیق باشد.' },
      { id: 'c4', label: 'طراحی Form کاربرپسند و Report منظم آماده چاپ', maxPoints: 30, guidance: 'فرم و گزارش هر دو کامل و خوانا باشند.' },
    ],
  },
  {
    id: 'prac-m6-2',
    moduleId: 'database',
    title: 'آزمون عملی ۲: ایجاد پایگاه داده خالی و طراحی جدول کتابخانه در Design View',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'Microsoft Access',
    expectedFileName: 'Library_Start_M6_2.accdb',
    acceptedExtensions: ['.accdb', '.mdb', '.zip'],
    scenario:
      'یک کتابخانه کوچک محلی قصد دارد اطلاعات کتاب‌های خود را از دفترچه کاغذی به پایگاه داده منتقل کند. جدول پایه tblBooks را بسازید.',
    instructions: [
      'یک Blank Database جدید با نام Library_Start_M6_2.accdb بسازید.',
      'در نمای Design View جدول tblBooks را با فیلدهای BookID (AutoNumber/PK)، Title (Short Text)، Author (Short Text)، PublishYear (Number)، Available (Yes/No) ایجاد نمایید.',
      'توضیح کوتاه فارسی در ستون Description هر فیلد بنویسید و جدول را ذخیره کنید.',
      'حداقل ۵ کتاب واقعی در نمای Datasheet View ثبت و فایل را بارگذاری نمایید.',
    ],
    expectedOutcomeDescription:
      'پایگاه داده منظم دارای جدول tblBooks با نام‌گذاری استاندارد و ۵ رکورد کامل.',
    stepByStepProcedure: [
      'File > New > Blank Database.',
      'Create > Table Design و تعریف ۵ فیلد با Data Type دقیق.',
      'ذخیره جدول با نام tblBooks و ورود رکوردها در Datasheet View.',
    ],
    rubric: [
      { id: 'c1', label: 'ساخت صحیح جدول tblBooks در Design View', maxPoints: 40, guidance: 'کلید اصلی AutoNumber.' },
      { id: 'c2', label: 'انتخاب دقیق Data Type و Description هر فیلد', maxPoints: 30, guidance: 'Available از نوع Yes/No.' },
      { id: 'c3', label: 'ورود کامل ۵ رکورد کتاب', maxPoints: 30, guidance: 'بدون خطای ورود داده.' },
    ],
  },
  {
    id: 'prac-m6-3',
    moduleId: 'database',
    title: 'آزمون عملی ۳: انتخاب صحیح Data Type (چرا Phone و PostalCode متنی هستند؟)',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'Microsoft Access',
    expectedFileName: 'DataTypes_M6_3.accdb',
    acceptedExtensions: ['.accdb', '.mdb', '.zip'],
    scenario:
      'جدول مخاطبان شرکت باید شماره موبایل، کد پستی، تاریخ تولد، مبلغ اعتبار و وضعیت فعال بودن را بدون حذف صفر ابتدای اعداد ذخیره کند.',
    instructions: [
      'جدول tblContacts را با فیلدهای ContactID (AutoNumber)، FullName (Short Text)، Mobile (Short Text)، PostalCode (Short Text)، BirthDate (Date/Time)، Credit (Currency)، IsActive (Yes/No) و Bio (Long Text) بسازید.',
      '۵ رکورد نمونه وارد کنید و مطمئن شوید صفر ابتدای شماره موبایل (مثل 0912...) حفظ می‌شود.',
      'فایل را با نام DataTypes_M6_3.accdb ذخیره و بارگذاری نمایید.',
    ],
    expectedOutcomeDescription:
      'جدول کاملاً استاندارد که تمام ۸ نوع داده رایج Access را به‌درستی به کار برده است.',
    stepByStepProcedure: [
      'انتخاب Short Text برای هر فیلد عددی که روی آن عملیات جمع و ضرب انجام نمی‌شود (Mobile و PostalCode).',
      'انتخاب Currency برای مبالغ مالی و Date/Time برای تاریخ.',
      'ورود ۵ رکورد و بررسی حفظ صفر ابتدای شماره‌ها.',
    ],
    rubric: [
      { id: 'c1', label: 'انتخاب Short Text برای Mobile و PostalCode', maxPoints: 40, guidance: 'حفظ صفر اول.' },
      { id: 'c2', label: 'استفاده صحیح از Date/Time، Currency، Yes/No و Long Text', maxPoints: 35, guidance: 'انواع داده دقیق.' },
      { id: 'c3', label: 'ثبت کامل ۵ رکورد واقعی', maxPoints: 25, guidance: 'تمیز.' },
    ],
  },
  {
    id: 'prac-m6-4',
    moduleId: 'database',
    title: 'آزمون عملی ۴: تعریف Primary Key دستی (کد کالا) در برابر AutoNumber',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'Microsoft Access',
    expectedFileName: 'PrimaryKey_M6_4.accdb',
    acceptedExtensions: ['.accdb', '.mdb', '.zip'],
    scenario:
      'در یک سیستم انبارداری، هر کالا یک کد اختصاصی مانند P-101 دارد. باید دو جدول بسازید که تفاوت کلید اصلی دستی و کلید خودکار را نشان دهند.',
    instructions: [
      'جدول tblProducts با کلید اصلی دستی ProductCode (Short Text) و فیلدهای ProductName و Price ایجاد نمایید.',
      'جدول tblCategories با کلید اصلی خودکار CategoryID (AutoNumber) و CategoryName بسازید.',
      'سعی کنید یک رکورد تکراری با ProductCode یکسان ثبت کنید و در جدول یادداشت یا توضیح ارسال، پیام خطای Access را ثبت نمایید.',
      'فایل را با نام PrimaryKey_M6_4.accdb ذخیره و بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'درک عملی وظیفه کلید اصلی در جلوگیری از مقادیر تکراری و خالی (Null).',
    stepByStepProcedure: [
      'انتخاب ردیف فیلد و کلیک روی آیکون کلید Primary Key در تب Table Design.',
      'ورود حداقل ۴ رکورد در هر جدول.',
      'تست ورود کد تکراری و انصراف با Esc.',
    ],
    rubric: [
      { id: 'c1', label: 'تعریف درست کلید اصلی دستی و AutoNumber', maxPoints: 45, guidance: 'هر دو جدول.' },
      { id: 'c2', label: 'ورود داده‌های یکتای سالم در هر دو جدول', maxPoints: 30, guidance: 'حداقل ۴ رکورد.' },
      { id: 'c3', label: 'توضیح دو ویژگی اصلی Primary Key (یکتا و غیرخالی)', maxPoints: 25, guidance: 'دقیق.' },
    ],
  },
  {
    id: 'prac-m6-5',
    moduleId: 'database',
    title: 'آزمون عملی ۵: عملیات کامل روی رکوردها (افزودن، ویرایش، حذف و Navigation)',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'Microsoft Access',
    expectedFileName: 'Records_CRUD_M6_5.accdb',
    acceptedExtensions: ['.accdb', '.mdb', '.zip'],
    scenario:
      'فهرست کارکنان یک دفتر کوچک را در Datasheet View ثبت کنید، دو رکورد را اصلاح کرده و یک رکورد تستی را ایمن حذف نمایید.',
    instructions: [
      'جدول tblEmployees (EmpID، FullName، Dept، HireDate، Salary) بسازید.',
      '۸ رکورد وارد کنید؛ سپس حقوق ۲ نفر را ویرایش کرده و ۱ رکورد اشتباهی را با انتخاب کل سطر حذف نمایید.',
      'بررسی کنید چرا شماره AutoNumber رکورد حذف‌شده دوباره استفاده نمی‌شود و فایل Records_CRUD_M6_5.accdb را بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'جدول ۷ رکوردی تمیز و دقیق پس از اجرای چرخه کامل CRUD.',
    stepByStepProcedure: [
      'ورود ۸ رکورد و توجه به تغییر آیکون مداد به مثلث (ذخیره خودکار هر رکورد).',
      'کلیک روی Record Selector سمت چپ/راست سطر و زدن Delete.',
      'ذخیره فایل نهایی.',
    ],
    rubric: [
      { id: 'c1', label: 'ساخت استاندارد جدول و ثبت رکوردها', maxPoints: 35, guidance: 'انواع داده درست.' },
      { id: 'c2', label: 'اجرای دقیق ویرایش و حذف کامل رکورد', maxPoints: 35, guidance: 'باقی ماندن دقیقاً ۷ رکورد.' },
      { id: 'c3', label: 'درک رفتار AutoNumber پس از حذف رکورد', maxPoints: 30, guidance: 'عدم پر کردن شکاف شماره.' },
    ],
  },
  {
    id: 'prac-m6-6',
    moduleId: 'database',
    title: 'آزمون عملی ۶: مرتب‌سازی و فیلترکردن سریع در Datasheet View',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'Microsoft Access',
    expectedFileName: 'Datasheet_Filter_M6_6.accdb',
    acceptedExtensions: ['.accdb', '.mdb', '.zip'],
    scenario:
      'بدون ساخت Query جدید، از جدول ۱۲ کالای فروشگاه تنها کالاهای موجود با قیمت کمتر از ۵۰۰,۰۰۰ را در خود جدول فیلتر و مرتب کنید.',
    instructions: [
      'جدول tblItems شامل ۱۲ کالا در ۳ دسته‌بندی با قیمت‌های متنوع و فیلد InStock (Yes/No) بسازید.',
      'روی جدول Sort نزولی بر اساس قیمت اعمال کنید.',
      'فیلتر Filter by Selection / Number Filters را روی قیمت کمتر از ۵۰۰,۰۰۰ و وضعیت موجود اعمال کرده و چیدمان را ذخیره کنید.',
      'فایل را با نام Datasheet_Filter_M6_6.accdb ذخیره و بارگذاری نمایید.',
    ],
    expectedOutcomeDescription:
      'جدول مرتب‌شده با فیلتر واقعی فعال و قابلیت بازگشت فوری با Toggle Filter.',
    stepByStepProcedure: [
      'کلیک روی فلش کنار نام ستون در Datasheet View.',
      'اعمال Number Filters > Less Than و فیلتر Yes روی ستون InStock.',
      'ذخیره جدول با Ctrl+S.',
    ],
    rubric: [
      { id: 'c1', label: 'ایجاد جدول ۱۲ رکوردی کامل', maxPoints: 30, guidance: 'تنوع قیمت و دسته.' },
      { id: 'c2', label: 'اعمال هم‌زمان مرتب‌سازی و فیلتر', maxPoints: 45, guidance: 'آیکون قیف فعال.' },
      { id: 'c3', label: 'عدم حذف داده‌های اصلی', maxPoints: 25, guidance: 'تمام ۱۲ رکورد موجود باشند.' },
    ],
  },
  {
    id: 'prac-m6-7',
    moduleId: 'database',
    title: 'آزمون عملی ۷: بهینه‌سازی ظاهر Datasheet (عرض ستون، فونت و رنگ ردیف‌ها)',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'Microsoft Access',
    expectedFileName: 'Datasheet_Format_M6_7.accdb',
    acceptedExtensions: ['.accdb', '.mdb', '.zip'],
    scenario:
      'یک جدول مشتریان که نام‌های آن بریده شده و خوانایی پایینی دارد را با تنظیم فونت فارسی، ارتفاع سطر و AutoFit ستون‌ها استاندارد کنید.',
    instructions: [
      'جدول tblCustomers با ۶ رکورد شامل نام‌ها و نشانی‌های طولانی بسازید.',
      'عرض تمام ستون‌ها را متناسب با محتوا تنظیم کرده و ارتفاع ردیف‌ها را اندکی افزایش دهید.',
      'رنگ ردیف‌های یک‌درمیان (Alternate Row Color) را ملایم و فونت فارسی خوانا تنظیم نمایید و جدول را ذخیره کنید.',
      'فایل را با نام Datasheet_Format_M6_7.accdb بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'نمایش بسیار مرتب و خوانا بدون هیچ متن بریده‌شده در ستون‌ها.',
    stepByStepProcedure: [
      'Home > Text Formatting در نمای Datasheet.',
      'دوبار کلیک بین مرز سرستون‌ها برای AutoFit.',
      'تنظیم Alternate Row Color و Ctrl+S.',
    ],
    rubric: [
      { id: 'c1', label: 'AutoFit تمام ستون‌ها بدون بریدگی متن', maxPoints: 40, guidance: 'خوانایی کامل.' },
      { id: 'c2', label: 'فونت، ارتفاع سطر و رنگ متناوب مناسب', maxPoints: 40, guidance: 'کنتراست عالی.' },
      { id: 'c3', label: 'ذخیره چیدمان جدول', maxPoints: 20, guidance: 'نام دقیق.' },
    ],
  },
  {
    id: 'prac-m6-8',
    moduleId: 'database',
    title: 'آزمون عملی ۸: بهینه‌سازی Field Size برای صرفه‌جویی در حافظه',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'Microsoft Access',
    expectedFileName: 'Field_Size_M6_8.accdb',
    acceptedExtensions: ['.accdb', '.mdb', '.zip'],
    scenario:
      'در یک سیستم ثبت‌نام بزرگ، فیلدهای متنی و عددی نباید با حداکثر حجم پیش‌فرض (255 کاراکتر یا Double) رها شوند. Field Size هر فیلد را دقیق تنظیم کنید.',
    instructions: [
      'جدول tblStudentsOptimized را با فیلدهای: StudentCode (Short Text, Field Size: 10)، FullName (Short Text: 60)، Age (Number, Byte)، Score (Number, Single یا Byte)، ClassYear (Number, Integer) بسازید.',
      'توضیح کوتاهی در ستون Description بنویسید که چرا Byte برای سن کافی است.',
      '۵ رکورد ثبت کرده و فایل Field_Size_M6_8.accdb را بارگذاری نمایید.',
    ],
    expectedOutcomeDescription:
      'جدول بهینه‌سازی‌شده از نظر حافظه و دقت محدوده عددی.',
    stepByStepProcedure: [
      'انتخاب هر فیلد در Design View و ویرایش Field Size در پنل پایین (Field Properties).',
      'انتخاب Byte (۰ تا ۲۵۵) برای سن و Integer برای سال.',
      'ذخیره و ورود ۵ رکورد.',
    ],
    rubric: [
      { id: 'c1', label: 'تنظیم دقیق Field Size رشته‌ها (۱۰ و ۶۰)', maxPoints: 35, guidance: 'نه پیش‌فرض ۲۵۵.' },
      { id: 'c2', label: 'انتخاب بهینه Byte و Integer برای فیلدهای عددی', maxPoints: 40, guidance: 'متناسب با دامنه واقعی.' },
      { id: 'c3', label: 'ورود داده‌های سالم و توضیح فنی', maxPoints: 25, guidance: 'دقیق.' },
    ],
  },
  {
    id: 'prac-m6-9',
    moduleId: 'database',
    title: 'آزمون عملی ۹: تنظیم Caption فارسی و Default Value خودکار',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'Microsoft Access',
    expectedFileName: 'Default_Caption_M6_9.accdb',
    acceptedExtensions: ['.accdb', '.mdb', '.zip'],
    scenario:
      'برای تسریع ورود اطلاعات ثبت‌نام، نام فنی فیلدها باید انگلیسی باشد اما سرستون فارسی دیده شود و شهر پیش‌فرض «تهران» و تاریخ ثبت «امروز» خودکار درج شوند.',
    instructions: [
      'جدول tblRegistrations را با نام فیلدهای انگلیسی (RegID، FullName، City، RegDate، Active) بسازید.',
      'برای هر فیلد Caption فارسی معنادار تنظیم کنید.',
      'Default Value فیلد City را "تهران"، فیلد RegDate را =Date() و فیلد Active را Yes قرار دهید.',
      '۳ رکورد جدید وارد کرده (بدون تایپ تاریخ و شهر!) و فایل Default_Caption_M6_9.accdb را بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'سرستون‌های فارسی تمیز با مقداردهی خودکار شهر، تاریخ روز و وضعیت فعال.',
    stepByStepProcedure: [
      'در Design View و پنل General، مقدار Caption را به فارسی وارد نمایید.',
      'تنظیم Default Value: "تهران" و =Date() و True/Yes.',
      'تغییر به Datasheet View و مشاهده مقداردهی خودکار رکورد جدید.',
    ],
    rubric: [
      { id: 'c1', label: 'نام فیلد انگلیسی همراه با Caption فارسی', maxPoints: 35, guidance: 'روش استاندارد بین‌المللی.' },
      { id: 'c2', label: 'تنظیم دقیق Default Value برای City، Date و Active', maxPoints: 45, guidance: 'استفاده از =Date().' },
      { id: 'c3', label: 'ثبت ۳ رکورد جدید آزمایشی', maxPoints: 20, guidance: 'مقادیر خودکار ظاهر شوند.' },
    ],
  },
  {
    id: 'prac-m6-10',
    moduleId: 'database',
    title: 'آزمون عملی ۱۰: اجباری‌سازی فیلدهای کلیدی با Required و Allow Zero Length',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'Microsoft Access',
    expectedFileName: 'Required_Fields_M6_10.accdb',
    acceptedExtensions: ['.accdb', '.mdb', '.zip'],
    scenario:
      'کاربران فرم ثبت سفارش گاهی نام مشتری یا شماره تماس را خالی می‌گذارند. این دو فیلد را در سطح خود جدول اجباری کنید.',
    instructions: [
      'جدول tblOrdersBasic (OrderID، CustomerName، Phone، Notes) ایجاد نمایید.',
      'برای CustomerName و Phone ویژگی Required را Yes و Allow Zero Length را No قرار دهید.',
      'فیلد Notes را اختیاری (Required: No) بگذارید و ۵ رکورد معتبر ثبت کنید.',
      'فایل را با نام Required_Fields_M6_10.accdb ذخیره و بارگذاری نمایید.',
    ],
    expectedOutcomeDescription:
      'جدول محافظت‌شده در برابر ثبت نام یا تلفن خالی و جلوگیری از رشته تهی "".',
    stepByStepProcedure: [
      'Design View > انتخاب CustomerName > Required: Yes و Allow Zero Length: No.',
      'تکرار برای Phone.',
      'تست تلاش برای ذخیره رکورد بدون نام و مشاهده هشدار Access.',
    ],
    rubric: [
      { id: 'c1', label: 'تنظیم دقیق Required: Yes روی نام و تلفن', maxPoints: 40, guidance: 'اختیاری بودن Notes.' },
      { id: 'c2', label: 'تنظیم Allow Zero Length: No', maxPoints: 35, guidance: 'جلوگیری از "" مخفی.' },
      { id: 'c3', label: 'ورود ۵ رکورد سالم و ذخیره فایل', maxPoints: 25, guidance: 'تمیز.' },
    ],
  },
  {
    id: 'prac-m6-11',
    moduleId: 'database',
    title: 'آزمون عملی ۱۱: ساخت پرس‌وجوی انتخاب ساده (Select Query) با Wizard',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'Microsoft Access',
    expectedFileName: 'Simple_Query_M6_11.accdb',
    acceptedExtensions: ['.accdb', '.mdb', '.zip'],
    scenario:
      'از جدول کامل پرسنل که شامل ۱۰ ستون است، یک پرس‌وجوی ساده بسازید که فقط «نام»، «واحد» و «شماره تماس» را نمایش دهد.',
    instructions: [
      'جدول tblStaff با حداقل ۶ فیلد و ۸ رکورد ایجاد کنید.',
      'از مسیر Create > Query Wizard > Simple Query Wizard یک Query با نام qryStaffDirectory بسازید که تنها ۳ فیلد FullName، Dept و Phone را نمایش دهد.',
      'نتیجه را Run کرده و فایل Simple_Query_M6_11.accdb را بارگذاری نمایید.',
    ],
    expectedOutcomeDescription:
      'پرس‌وجوی سالم و تمیز که تنها ستون‌های مورد نیاز دایرکتوری تلفن را نشان می‌دهد.',
    stepByStepProcedure: [
      'Create > Query Wizard > Simple Query Wizard.',
      'انتخاب فقط ۳ فیلد خواسته‌شده و نام‌گذاری qryStaffDirectory.',
      'اجرا (Run) و بررسی خروجی.',
    ],
    rubric: [
      { id: 'c1', label: 'ایجاد جدول پایه سالم با ۸ رکورد', maxPoints: 30, guidance: 'کامل.' },
      { id: 'c2', label: 'ساخت دقیق qryStaffDirectory با فقط ۳ فیلد', maxPoints: 50, guidance: 'بدون ستون اضافه.' },
      { id: 'c3', label: 'نام‌گذاری استاندارد و اجرای سالم', maxPoints: 20, guidance: 'تمیز.' },
    ],
  },
  {
    id: 'prac-m6-12',
    moduleId: 'database',
    title: 'آزمون عملی ۱۲: فیلترکردن دقیق متنی و عددی در Query Design',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'Microsoft Access',
    expectedFileName: 'Query_Criteria_M6_12.accdb',
    acceptedExtensions: ['.accdb', '.mdb', '.zip'],
    scenario:
      'مدیر فروش فقط فهرست سفارش‌های مربوط به شهر «تهران» و یک پرس‌وجوی جداگانه برای سفارش‌های با مبلغ بالای ۱,۰۰۰,۰۰۰ می‌خواهد.',
    instructions: [
      'جدول tblSales با حداقل ۱۰ رکورد شامل شهرهای تهران، شیراز و اصفهان ایجاد کنید.',
      'پرس‌وجوی qryTehranSales را با شرط "تهران" در Criteria ستون City بسازید.',
      'پرس‌وجوی qryBigSales را با شرط >1000000 در Criteria ستون Amount بسازید و هر دو را ذخیره نمایید.',
      'فایل را با نام Query_Criteria_M6_12.accdb بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'دو پرس‌وجوی دقیق با اجرای بدون خطا و خروجی منطبق بر شروط متنی و عددی.',
    stepByStepProcedure: [
      'Create > Query Design > افزودن tblSales.',
      'تایپ "تهران" در ردیف Criteria ستون City و اجرای Run (!).',
      'تکرار برای شرط عددی >1000000 در Query دوم.',
    ],
    rubric: [
      { id: 'c1', label: 'دقت qryTehranSales (شرط متنی داخل گیومه)', maxPoints: 40, guidance: 'تعداد خروجی درست.' },
      { id: 'c2', label: 'دقت qryBigSales (شرط عددی >1000000)', maxPoints: 40, guidance: 'دقیق.' },
      { id: 'c3', label: 'کامل بودن داده جدول پایه (۱۰ رکورد)', maxPoints: 20, guidance: 'تمیز.' },
    ],
  },
  {
    id: 'prac-m6-13',
    moduleId: 'database',
    title: 'آزمون عملی ۱۳: مرتب‌سازی چندستونی درون Query Design',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'Microsoft Access',
    expectedFileName: 'Query_Sort_M6_13.accdb',
    acceptedExtensions: ['.accdb', '.mdb', '.zip'],
    scenario:
      'یک پرس‌وجوی کارنامه بسازید که رکوردها را ابتدا بر اساس «نام کلاس» به ترتیب صعودی (Ascending) و سپس داخل هر کلاس بر اساس «نمره» نزولی (Descending) نمایش دهد.',
    instructions: [
      'جدول tblGrades با ۱۲ رکورد در ۳ کلاس مختلف ایجاد کنید.',
      'در Query Design ستون ClassName را سمت چپ‌تر از Score قرار دهید (در Access اولویت مرتب‌سازی از چپ به راست است!).',
      'برای ClassName گزینه Sort: Ascending و برای Score گزینه Sort: Descending تنظیم کنید.',
      'پرس‌وجو را با نام qrySortedGrades ذخیره و فایل Query_Sort_M6_13.accdb را بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'خروجی کاملاً مرتب‌شده با رعایت اولویت دوگانه مرتب‌سازی چپ‌به‌راست در Access.',
    stepByStepProcedure: [
      'اطمینان از ترتیب ستون‌ها در طراحی Query (ClassName قبل از Score).',
      'تنظیم Sort هر دو ستون و اجرا (!).',
      'بررسی خروجی نهایی و ذخیره.',
    ],
    rubric: [
      { id: 'c1', label: 'ترتیب صحیح اولویت دو ستون در Query Design', maxPoints: 45, guidance: 'کلاس قبل از نمره.' },
      { id: 'c2', label: 'دقت Ascending روی کلاس و Descending روی نمره', maxPoints: 35, guidance: 'تست با خروجی Run.' },
      { id: 'c3', label: 'داده کافی در جدول پایه', maxPoints: 20, guidance: '۱۲ رکورد.' },
    ],
  },
  {
    id: 'prac-m6-14',
    moduleId: 'database',
    title: 'آزمون عملی ۱۴: پنهان کردن ستون شرط با برداشتن تیک Show در Query',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'Microsoft Access',
    expectedFileName: 'Hide_Criteria_M6_14.accdb',
    acceptedExtensions: ['.accdb', '.mdb', '.zip'],
    scenario:
      'می‌خواهید فهرست فقط «کالاهای فعال (Active = Yes)» را به مشتری بدهید، اما خود ستون True/False فعال بودن در خروجی نمایش داده نشود.',
    instructions: [
      'جدول tblCatalog (ItemID، ItemName، Price، IsActive) با حداقل ۸ رکورد (ترکیب Yes و No) ایجاد کنید.',
      'پرس‌وجوی qryActiveCatalog را طوری بسازید که روی IsActive شرط Yes اعمال شود اما تیک Show آن برداشته شود.',
      'پس از اجرای Run تأیید کنید فقط کالاهای فعال و تنها ستون‌های نام و قیمت دیده می‌شوند و فایل Hide_Criteria_M6_14.accdb را بارگذاری نمایید.',
    ],
    expectedOutcomeDescription:
      'فیلتر دقیق بر اساس فیلد پنهان بدون نمایش ستون اضافه در خروجی.',
    stepByStepProcedure: [
      'افزودن فیلدها در Query Design.',
      'نوشتن Yes در Criteria ستون IsActive و برداشتن تیک سطر Show.',
      'Run و ذخیره qryActiveCatalog.',
    ],
    rubric: [
      { id: 'c1', label: 'اعمال دقیق شرط Yes روی ستون IsActive', maxPoints: 40, guidance: 'حذف موارد غیرفعال.' },
      { id: 'c2', label: 'برداشتن واقعی تیک Show برای پنهان کردن ستون', maxPoints: 40, guidance: 'عدم نمایش در Datasheet خروجی.' },
      { id: 'c3', label: 'داده پایه سالم و نام‌گذاری دقیق', maxPoints: 20, guidance: 'تمیز.' },
    ],
  },
  {
    id: 'prac-m6-15',
    moduleId: 'database',
    title: 'آزمون عملی ۱۵: ایجاد فرم ساده ورود داده (Form) با Form Wizard',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'Microsoft Access',
    expectedFileName: 'Simple_Form_M6_15.accdb',
    acceptedExtensions: ['.accdb', '.mdb', '.zip'],
    scenario:
      'برای کارمند پذیرش یک فرم تمیز و خوانا بسازید تا به‌جای تایپ مستقیم درون جدول، اطلاعات اعضا را از طریق فرم وارد کند.',
    instructions: [
      'جدول tblMembers (MemberID، FullName، Phone، City، JoinDate) با ۵ رکورد بسازید.',
      'با Create > Form Wizard یک فرم ستونی (Columnar) با نام frmMembers ایجاد کنید.',
      'عنوان بالای فرم را به فارسی («فرم ثبت اعضای باشگاه») تغییر دهید و ۱ رکورد ششم را مستقیماً از طریق فرم اضافه نمایید.',
      'فایل را با نام Simple_Form_M6_15.accdb ذخیره و بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'فرم زیبا و کاربردی ورود داده متصل به جدول tblMembers همراه با ۶ رکورد نهایی.',
    stepByStepProcedure: [
      'Create > Form Wizard > انتخاب تمام فیلدها > Columnar.',
      'ویرایش عنوان در Layout View و بزرگ کردن برچسب‌ها.',
      'رفتن به Form View و افزودن رکورد جدید.',
    ],
    rubric: [
      { id: 'c1', label: 'ساخت صحیح فرم متصل frmMembers', maxPoints: 40, guidance: 'حالت Columnar.' },
      { id: 'c2', label: 'ویرایش عنوان فارسی و خوانایی فیلدها', maxPoints: 30, guidance: 'بدون بریدگی.' },
      { id: 'c3', label: 'ثبت واقعی رکورد ششم از طریق فرم', maxPoints: 30, guidance: 'وجود ۶ رکورد در جدول.' },
    ],
  },
  {
    id: 'prac-m6-16',
    moduleId: 'database',
    title: 'آزمون عملی ۱۶: افزودن عنوان، فونت و تراز راست‌به‌چپ روی فرم (Layout View)',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'Microsoft Access',
    expectedFileName: 'Styled_Form_M6_16.accdb',
    acceptedExtensions: ['.accdb', '.mdb', '.zip'],
    scenario:
      'ظاهر خام و شلوغ یک فرم ورود داده را با تنظیم رنگ سرصفحه، هم‌اندازه کردن کادرهای ورودی و تنظیم Orientation: Right-to-Left حرفه‌ای کنید.',
    instructions: [
      'یک فرم ساده متصل به جدول بسازید.',
      'در نمای Design View ویژگی Orientation فرم را روی Right-to-Left بگذارید و رنگ سرصفحه (Form Header) را سرمه‌ای با متن سفید کنید.',
      'تمام Text Boxها را از نظر عرض و ترازبندی هم‌اندازه و مرتب نمایید و فایل Styled_Form_M6_16.accdb را بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'فرم راست‌به‌چپ تمیز، متقارن و خوش‌رنگ در سطح نرم‌افزارهای اداری.',
    stepByStepProcedure: [
      'Design View > Property Sheet > Format > Orientation: Right-to-Left.',
      'تنظیم Back Color سرصفحه و یکسان‌سازی Width تمام کادرها.',
      'تست نمایش در Form View.',
    ],
    rubric: [
      { id: 'c1', label: 'تنظیم صحیح RTL روی فرم', maxPoints: 35, guidance: 'برچسب‌ها سمت راست کادرها.' },
      { id: 'c2', label: 'یکدستی عرض و تراز کادرهای ورودی', maxPoints: 35, guidance: 'تمیز و منظم.' },
      { id: 'c3', label: 'رنگ‌بندی حرفه‌ای سرصفحه و کنتراست', maxPoints: 30, guidance: 'خوانا.' },
    ],
  },
  {
    id: 'prac-m6-17',
    moduleId: 'database',
    title: 'آزمون عملی ۱۷: ساخت گزارش ساده چاپی (Report) و تنظیم Landscape',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'Microsoft Access',
    expectedFileName: 'Simple_Report_M6_17.accdb',
    acceptedExtensions: ['.accdb', '.mdb', '.zip'],
    scenario:
      'فهرست کالاهای موجود باید به‌صورت یک گزارش چاپی تمیز روی یک صفحه A4 افقی (بدون خروج هیچ ستونی به صفحه دوم) آماده شود.',
    instructions: [
      'از یک جدول ۷ ستونی (مثل محصولات) با Report Wizard گزارش rptProducts را بسازید.',
      'جهت گزارش را Landscape بگذارید و در Layout View عرض ستون‌ها را اصلاح کنید تا هیچ ستون یا ### از کادر صفحه خارج نشود.',
      'عنوان فارسی گزارش را در بالا تنظیم کرده و فایل Simple_Report_M6_17.accdb را بارگذاری نمایید.',
    ],
    expectedOutcomeDescription:
      'گزارش چاپی A4 افقی که تمام ۷ ستون آن در یک صفحه خوانا قرار می‌گیرند.',
    stepByStepProcedure: [
      'Create > Report Wizard > انتخاب Landscape.',
      'بررسی دقیق در Print Preview و حذف ### یا سرریز ستون.',
      'ذخیره rptProducts.',
    ],
    rubric: [
      { id: 'c1', label: 'ساخت گزارش متصل rptProducts با تمام ۷ ستون', maxPoints: 35, guidance: 'داده کامل.' },
      { id: 'c2', label: 'قرارگیری تمام ستون‌ها در ۱ عرض صفحه Landscape', maxPoints: 45, guidance: 'بدون صفحه دوم اضافی.' },
      { id: 'c3', label: 'عنوان فارسی و ظاهر حرفه‌ای', maxPoints: 20, guidance: 'خوانا.' },
    ],
  },
  {
    id: 'prac-m6-18',
    moduleId: 'database',
    title: 'آزمون عملی ۱۸: افزودن تاریخ خودکار، شماره صفحه و شمارش رکوردها در Report',
    level: 'beginner',
    durationMinutes: 15,
    targetSoftware: 'Microsoft Access',
    expectedFileName: 'Report_Footer_M6_18.accdb',
    acceptedExtensions: ['.accdb', '.mdb', '.zip'],
    scenario:
      'گزارش چاپی شرکت را با درج تاریخ و ساعت چاپ در سرصفحه، شماره صفحه در پاصفحه و تعداد کل رکوردها در انتهای گزارش کامل کنید.',
    instructions: [
      'یک گزارش rptMembersList ایجاد نمایید.',
      'از تب Report Design ابزارهای Date and Time و Page Numbers را درج کنید.',
      'در بخش Report Footer یک Text Box با فرمول =Count(*) قرار دهید تا تعداد کل رکوردها نمایش داده شود.',
      'فایل را با نام Report_Footer_M6_18.accdb ذخیره و بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'گزارش رسمی کامل با تاریخ خودکار، شماره صفحه و شمارشگر واقعی تعداد رکوردها.',
    stepByStepProcedure: [
      'Design View > Date and Time و Page Numbers (Page N of M).',
      'گسترش بخش Report Footer و درج Text Box با مقدار =Count(*).',
      'بررسی در Print Preview.',
    ],
    rubric: [
      { id: 'c1', label: 'درج واقعی Date and Time و Page Numbers', maxPoints: 40, guidance: 'پویا.' },
      { id: 'c2', label: 'شمارش خودکار کل رکوردها با =Count(*)', maxPoints: 40, guidance: 'در Report Footer.' },
      { id: 'c3', label: 'ظاهر منظم و خوانایی چاپی', maxPoints: 20, guidance: 'نام دقیق.' },
    ],
  },
  {
    id: 'prac-m6-19',
    moduleId: 'database',
    title: 'آزمون عملی ۱۹: پرس‌وجو با کاراکترهای جانشین (Wildcards: Like، * و ?)',
    level: 'intermediate',
    durationMinutes: 20,
    targetSoftware: 'Microsoft Access',
    expectedFileName: 'Wildcards_M6_19.accdb',
    acceptedExtensions: ['.accdb', '.mdb', '.zip'],
    scenario:
      'می‌خواهید از بانک اسامی و کدهای کارمندی، تمام افرادی که نام خانوادگی‌شان با «م» شروع می‌شود یا کدشان قالب مشخص ۴ کاراکتری دارد را استخراج کنید.',
    instructions: [
      'جدول tblPeople با ۱۰ رکورد شامل نام، فامیلی و کد ۴ کاراکتری (مثل A102، B204) بسازید.',
      'پرس‌وجوی qryStartsWithM با شرط Like "م*" روی فامیلی بسازید.',
      'پرس‌وجوی qryPatternCode با شرط Like "A???" روی کد ایجاد نمایید و فایل Wildcards_M6_19.accdb را بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'تسلط عملی بر کاراکترهای * (چند کاراکتر) و ? (یک کاراکتر) درون Like.',
    stepByStepProcedure: [
      'Query Design > Criteria: Like "م*".',
      'Query دوم > Criteria: Like "A???" (یا الگوی کدهای واردشده).',
      'اجرا و تأیید دقیق رکوردهای بازیابی‌شده.',
    ],
    rubric: [
      { id: 'c1', label: 'دقت شرط Like با * برای پیشوند متنی', maxPoints: 40, guidance: 'خروجی صحیح.' },
      { id: 'c2', label: 'دقت شرط Like با ? برای تطابق طول دقیق', maxPoints: 40, guidance: 'تشخیص تفاوت ? و *.' },
      { id: 'c3', label: 'داده متنوع ۱۰ رکوردی', maxPoints: 20, guidance: 'تمیز.' },
    ],
  },
  {
    id: 'prac-m6-20',
    moduleId: 'database',
    title: 'آزمون عملی ۲۰: شروط ترکیبی AND و OR در Query Design',
    level: 'intermediate',
    durationMinutes: 20,
    targetSoftware: 'Microsoft Access',
    expectedFileName: 'And_Or_Query_M6_20.accdb',
    acceptedExtensions: ['.accdb', '.mdb', '.zip'],
    scenario:
      'یک گزارش فروش باید فقط فاکتورهایی را بیاورد که «(شهر = تهران AND مبلغ > ۱,۰۰۰,۰۰۰) OR (شهر = شیراز AND مبلغ > ۵۰۰,۰۰۰)».',
    instructions: [
      'جدول tblInvoices با حداقل ۱۲ رکورد در شهرهای مختلف بسازید.',
      'در Query Design ردیف Criteria را برای شرط اول (تهران و >1000000) و ردیف Or پایین‌تر را برای شرط دوم (شیراز و >500000) پر کنید.',
      'نتیجه Run را بررسی کرده و فایل And_Or_Query_M6_20.accdb را بارگذاری نمایید.',
    ],
    expectedOutcomeDescription:
      'ترکیب بدون خطای AND (در یک سطر) و OR (در دو سطر مختلف) در شبکه طراحی Query.',
    stepByStepProcedure: [
      'قرار دادن دو شرط AND در یک ردیف افقی (Criteria).',
      'قرار دادن دو شرط بعدی در ردیف پایین‌تر (Or).',
      'بازبینی دقیق خروجی در SQL View برای یادگیری عمیق‌تر.',
    ],
    rubric: [
      { id: 'c1', label: 'قرارگیری درست شروط AND در یک سطر', maxPoints: 40, guidance: 'عدم اشتباه سطر.' },
      { id: 'c2', label: 'قرارگیری درست شروط OR در سطر مجزا', maxPoints: 40, guidance: 'مطابق پرانتزبندی منطقی.' },
      { id: 'c3', label: 'صحت عددی نتایج خروجی', maxPoints: 20, guidance: 'تست‌شده.' },
    ],
  },
  {
    id: 'prac-m6-21',
    moduleId: 'database',
    title: 'آزمون عملی ۲۱: فیلتر بازه زمانی و عددی با عملگر Between ... And ...',
    level: 'intermediate',
    durationMinutes: 20,
    targetSoftware: 'Microsoft Access',
    expectedFileName: 'Between_Query_M6_21.accdb',
    acceptedExtensions: ['.accdb', '.mdb', '.zip'],
    scenario:
      'مدیر مالی می‌خواهد تراکنش‌های ثبت‌شده بین دو تاریخ مشخص و با مبلغ بین ۲۰۰,۰۰۰ تا ۸۰۰,۰۰۰ را در یک Query جداگانه ببیند.',
    instructions: [
      'جدول tblPayments با ۱۲ رکورد شامل تاریخ‌های واقعی (Date/Time) و مبالغ متنوع ایجاد نمایید.',
      'پرس‌وجوی qryPeriodPayments بسازید که روی تاریخ شرط Between #1/1/2025# And #3/31/2025# (یا بازه مطابق داده‌های خودتان) و روی مبلغ Between 200000 And 800000 اعمال کند.',
      'اجرا کرده و فایل Between_Query_M6_21.accdb را بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'پرس‌وجوی بازه‌ای دقیق با استفاده صحیح از علامت # برای تاریخ در Access.',
    stepByStepProcedure: [
      'توجه به فرمت تاریخ در Access هنگام استفاده از #mm/dd/yyyy#.',
      'قرار دادن هر دو شرط Between در سطر Criteria.',
      'تست مقادیر مرزی و ذخیره.',
    ],
    rubric: [
      { id: 'c1', label: 'استفاده صحیح از عملگر Between ... And برای تاریخ با #', maxPoints: 45, guidance: 'فرمت Date واقعی.' },
      { id: 'c2', label: 'دقت بازه عددی مبلغ', maxPoints: 35, guidance: 'شامل دو سر بازه.' },
      { id: 'c3', label: 'داده سالم ۱۲ رکوردی', maxPoints: 20, guidance: 'تمیز.' },
    ],
  },
  {
    id: 'prac-m6-22',
    moduleId: 'database',
    title: 'آزمون عملی ۲۲: پرس‌وجو با In(...) و یافتن مقادیر گمشده (Is Null / Is Not Null)',
    level: 'intermediate',
    durationMinutes: 20,
    targetSoftware: 'Microsoft Access',
    expectedFileName: 'Null_In_Query_M6_22.accdb',
    acceptedExtensions: ['.accdb', '.mdb', '.zip'],
    scenario:
      'در جدول مشتریان، ایمیل ۳ نفر ثبت نشده است. می‌خواهید فهرست کسانی که ایمیل ندارند و فهرست مشتریان سه شهر منتخب را با Query بیابید.',
    instructions: [
      'جدول tblClients با ۱۰ رکورد بسازید (ایمیل دقیقاً ۳ رکورد خالی باشد).',
      'پرس‌وجوی qryMissingEmail با شرط Is Null روی فیلد Email بسازید.',
      'پرس‌وجوی qryTargetCities با شرط In("تهران","اصفهان","مشهد") روی فیلد City ایجاد کنید و فایل Null_In_Query_M6_22.accdb را بارگذاری نمایید.',
    ],
    expectedOutcomeDescription:
      'دو پرس‌وجوی تمیز برای کشف نواقص داده (Is Null) و فیلتر چندمقداری (In).',
    stepByStepProcedure: [
      'Query Design > Criteria: Is Null (نه "" و نه =Null).',
      'Query دوم > Criteria: In("تهران","اصفهان","مشهد").',
      'اجرا و تأیید دقیق خروجی‌ها.',
    ],
    rubric: [
      { id: 'c1', label: 'دقت qryMissingEmail با Is Null', maxPoints: 45, guidance: 'بازگشت دقیقاً ۳ رکورد.' },
      { id: 'c2', label: 'دقت qryTargetCities با عملگر In(...)', maxPoints: 35, guidance: 'ساختار کوتاه‌تر از ORهای پیاپی.' },
      { id: 'c3', label: 'نظم پایگاه داده', maxPoints: 20, guidance: 'تمیز.' },
    ],
  },
  {
    id: 'prac-m6-23',
    moduleId: 'database',
    title: 'آزمون عملی ۲۳: تعریف Input Mask برای شماره تلفن و کد ملی',
    level: 'intermediate',
    durationMinutes: 20,
    targetSoftware: 'Microsoft Access',
    expectedFileName: 'Input_Mask_M6_23.accdb',
    acceptedExtensions: ['.accdb', '.mdb', '.zip'],
    scenario:
      'برای یکدست شدن قالب ورود شماره موبایل (0912-345-6789) و کد ۱۰ رقمی ملی، روی فیلدهای جدول Input Mask استاندارد قرار دهید.',
    instructions: [
      'جدول tblCitizens (CitizenID، FullName، Mobile، NationalCode) بسازید.',
      'روی Mobile قالب Input Mask به شکل 0000-000-0000 و روی NationalCode قالب 0000000000 تنظیم نمایید (عدد 0 یعنی ورود رقم اجباری).',
      'تست کنید که هنگام تایپ حرف الفبا Access اجازه ورود نمی‌دهد؛ ۴ رکورد ثبت و فایل Input_Mask_M6_23.accdb را بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'الگوی ورود داده اجباری و یکپارچه برای جلوگیری از ورود حروف یا کم بودن ارقام.',
    stepByStepProcedure: [
      'Design View > فیلد Mobile > Input Mask.',
      'درج الگوی 0000-000-0000 (یا استفاده از Input Mask Wizard).',
      'تغییر به Datasheet View و تست واقعی تایپ حروف و ارقام.',
    ],
    rubric: [
      { id: 'c1', label: 'اجرای واقعی Input Mask روی Mobile', maxPoints: 40, guidance: 'ارقام اجباری (0).' },
      { id: 'c2', label: 'اجرای واقعی Input Mask روی کد ۱۰ رقمی', maxPoints: 40, guidance: 'جلوگیری از کمتر از ۱۰ رقم.' },
      { id: 'c3', label: 'ثبت ۴ رکورد معتبر', maxPoints: 20, guidance: 'تمیز.' },
    ],
  },
  {
    id: 'prac-m6-24',
    moduleId: 'database',
    title: 'آزمون عملی ۲۴: تنظیم Validation Rule و Validation Text فارسی',
    level: 'intermediate',
    durationMinutes: 20,
    targetSoftware: 'Microsoft Access',
    expectedFileName: 'Validation_Rule_M6_24.accdb',
    acceptedExtensions: ['.accdb', '.mdb', '.zip'],
    scenario:
      'در سیستم نمره‌دهی، هیچ نمره‌ای نباید کمتر از ۰ یا بیشتر از ۲۰ (یا ۱۰۰) باشد و قیمت کالا نباید صفر یا منفی ثبت شود.',
    instructions: [
      'جدول tblExamScores (ID، Student، Score، ExamPrice) بسازید.',
      'برای فیلد Score قانون Validation Rule را Between 0 And 100 و Validation Text را پیام خطای واضح فارسی قرار دهید.',
      'برای ExamPrice قانون >0 همراه با پیام خطای مناسب تعریف کنید، ۵ رکورد سالم ثبت و فایل Validation_Rule_M6_24.accdb را بارگذاری نمایید.',
    ],
    expectedOutcomeDescription:
      'محافظت منطقی از صحت داده‌ها در سطح موتور پایگاه داده با پیام‌های فارسی راهنما.',
    stepByStepProcedure: [
      'Design View > Field Properties > Validation Rule و Validation Text.',
      'ذخیره جدول و تست ورود نمره 120 یا قیمت -50.',
      'تأیید نمایش پیام خطای فارسی اختصاصی.',
    ],
    rubric: [
      { id: 'c1', label: 'دقت Validation Rule روی Score (Between 0 And 100)', maxPoints: 40, guidance: 'بازگشت خطا روی ۱۰۱.' },
      { id: 'c2', label: 'دقت قانون >0 روی قیمت', maxPoints: 30, guidance: 'جلوگیری از صفر و منفی.' },
      { id: 'c3', label: 'وضوح Validation Text فارسی', maxPoints: 30, guidance: 'راهنمایی دقیق کاربر.' },
    ],
  },
  {
    id: 'prac-m6-25',
    moduleId: 'database',
    title: 'آزمون عملی ۲۵: استفاده از Lookup Wizard برای فیلدهای لیست کشویی',
    level: 'intermediate',
    durationMinutes: 20,
    targetSoftware: 'Microsoft Access',
    expectedFileName: 'Lookup_Field_M6_25.accdb',
    acceptedExtensions: ['.accdb', '.mdb', '.zip'],
    scenario:
      'برای حذف غلط‌های تایپی نام دپارتمان‌ها در جدول کارکنان، یک جدول کوچک مرجع tblDepartments ساخته و ستون دپارتمان را با لیست کشویی به آن متصل کنید.',
    instructions: [
      'جدول مرجع tblDepartments (DeptID/PK، DeptName) را با ۴ واحد بسازید.',
      'در جدول tblStaff2 از Lookup Wizard مقدار ستون DeptID را از جدول tblDepartments دریافت نمایید (Value List یا متصل به جدول — ترجیحاً متصل به جدول).',
      'تیک Limit To List را فعال نگه دارید، ۶ رکورد ثبت کرده و فایل Lookup_Field_M6_25.accdb را بارگذاری نمایید.',
    ],
    expectedOutcomeDescription:
      'ورود داده سریع با لیست کشویی استاندارد بدون امکان ثبت نام دپارتمان جعلی.',
    stepByStepProcedure: [
      'ایجاد و پر کردن tblDepartments.',
      'در طراحی tblStaff2 انتخاب Data Type > Lookup Wizard روی DeptID.',
      'انتخاب جدول مرجع، پنهان کردن ستون کلید و فعال بودن Limit To List.',
    ],
    rubric: [
      { id: 'c1', label: 'ایجاد جدول مرجع مستقل tblDepartments', maxPoints: 30, guidance: '۴ دپارتمان.' },
      { id: 'c2', label: 'اتصال صحیح Lookup با Limit To List', maxPoints: 50, guidance: 'لیست کشویی سالم در Datasheet و Form.' },
      { id: 'c3', label: 'ثبت ۶ رکورد معتبر', maxPoints: 20, guidance: 'تمیز.' },
    ],
  },
  {
    id: 'prac-m6-26',
    moduleId: 'database',
    title: 'آزمون عملی ۲۶: ایندکس‌گذاری فیلدها (Indexed: No Duplicates vs Duplicates OK)',
    level: 'intermediate',
    durationMinutes: 15,
    targetSoftware: 'Microsoft Access',
    expectedFileName: 'Indexes_M6_26.accdb',
    acceptedExtensions: ['.accdb', '.mdb', '.zip'],
    scenario:
      'برای افزایش سرعت جستجو روی فیلد فامیلی و جلوگیری از ثبت ایمیل تکراری (با وجود اینکه کلید اصلی AutoNumber است)، ایندکس‌های مناسب تعریف کنید.',
    instructions: [
      'جدول tblUsers (UserID/PK AutoNumber، Email، LastName، City) بسازید.',
      'ویژگی Indexed فیلد Email را روی Yes (No Duplicates) و فیلد LastName را روی Yes (Duplicates OK) تنظیم نمایید.',
      'توضیح کوتاهی در Description درباره مزیت و هزینه ایندکس‌گذاری بنویسید و فایل Indexes_M6_26.accdb را بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'تضمین یکتایی ایمیل و سرعت بالای جستجوی فامیلی با تنظیم صحیح ایندکس.',
    stepByStepProcedure: [
      'Design View > انتخاب Email > Indexed: Yes (No Duplicates).',
      'انتخاب LastName > Indexed: Yes (Duplicates OK).',
      'مشاهده فهرست Indexes از دکمه Indexes در نوار ابزار Table Design.',
    ],
    rubric: [
      { id: 'c1', label: 'تنظیم Indexed: Yes (No Duplicates) روی Email', maxPoints: 45, guidance: 'جلوگیری از ایمیل تکراری.' },
      { id: 'c2', label: 'تنظیم Indexed: Yes (Duplicates OK) روی LastName', maxPoints: 35, guidance: 'سرعت جستجو.' },
      { id: 'c3', label: 'توضیح فنی کاربرد و هزینه Index', maxPoints: 20, guidance: 'دقیق.' },
    ],
  },
  {
    id: 'prac-m6-27',
    moduleId: 'database',
    title: 'آزمون عملی ۲۷: برقراری رابطه One-to-Many بین مشتریان و سفارش‌ها',
    level: 'intermediate',
    durationMinutes: 20,
    targetSoftware: 'Microsoft Access',
    expectedFileName: 'OneToMany_M6_27.accdb',
    acceptedExtensions: ['.accdb', '.mdb', '.zip'],
    scenario:
      'یک فروشگاه اینترنتی نیاز به ثبت چند سفارش برای هر مشتری دارد. ساختار رابطه‌ای یک‌به‌چند صحیح را بین tblCustomers و tblOrders بسازید.',
    instructions: [
      'جدول tblCustomers (CustomerID AutoNumber/PK، Name، City) و tblOrders (OrderID AutoNumber/PK، CustomerID Number/Long Integer، OrderDate، Amount) ایجاد کنید.',
      'دقت کنید نوع داده کلید خارجی CustomerID دقیقاً Long Integer باشد (هم‌نوع AutoNumber).',
      'در Relationships رابطه یک‌به‌چند را ایجاد کنید و Subdatasheet علامت + کنار هر مشتری را بررسی نمایید.',
      'فایل را با نام OneToMany_M6_27.accdb ذخیره و بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'رابطه استاندارد یک‌به‌چند (علامت 1 و ∞) بدون خطای ناسازگاری نوع داده.',
    stepByStepProcedure: [
      'بستن تمام جداول پیش از باز کردن Relationships.',
      'Database Tools > Relationships > کشیدن CustomerID از tblCustomers روی tblOrders.',
      'بررسی نمایش نوع رابطه One-To-Many و ذخیره.',
    ],
    rubric: [
      { id: 'c1', label: 'تطابق دقیق نوع داده PK و FK (Long Integer)', maxPoints: 35, guidance: 'بدون خطای Type Mismatch.' },
      { id: 'c2', label: 'برقراری صحیح رابطه One-To-Many', maxPoints: 45, guidance: 'مشاهده در پنجره Relationships.' },
      { id: 'c3', label: 'ورود داده‌های نمونه مرتبط در هر دو جدول', maxPoints: 20, guidance: 'چند سفارش برای یک مشتری.' },
    ],
  },
  {
    id: 'prac-m6-28',
    moduleId: 'database',
    title: 'آزمون عملی ۲۸: فعال‌سازی Enforce Referential Integrity و تست رکورد یتیم',
    level: 'intermediate',
    durationMinutes: 20,
    targetSoftware: 'Microsoft Access',
    expectedFileName: 'Ref_Integrity_M6_28.accdb',
    acceptedExtensions: ['.accdb', '.mdb', '.zip'],
    scenario:
      'باید مطمئن شوید هیچ سفارشی برای یک CustomerID ناموجود در جدول مشتریان ثبت نمی‌شود و هیچ مشتری دارای سفارش تصادفاً حذف نمی‌گردد.',
    instructions: [
      'روی رابطه One-to-Many جدول مشتریان و سفارش‌ها تیک Enforce Referential Integrity را فعال نمایید (نمایش 1 و ∞).',
      'در جدول سفارش‌ها تلاش کنید رکوردی با CustomerID=9999 ثبت کنید و پیام خطای جلوگیری Access را مشاهده و در توضیح ارسال بنویسید.',
      'بررسی کنید اگر بخواهید مشتری دارای سفارش را حذف کنید چه پیامی دریافت می‌شود و فایل Ref_Integrity_M6_28.accdb را بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'پایگاه داده ایمن بدون هیچ رکورد یتیم (Orphan Record) با فعال بودن واقعی Enforce Referential Integrity.',
    stepByStepProcedure: [
      'دوبار کلیک روی خط رابطه در Relationships.',
      'تیک Enforce Referential Integrity > OK.',
      'تست واقعی ثبت رکورد یتیم و حذف والد.',
    ],
    rubric: [
      { id: 'c1', label: 'فعال‌سازی واقعی Enforce Referential Integrity (۱ و ∞)', maxPoints: 50, guidance: 'روی خط رابطه دیده شود.' },
      { id: 'c2', label: 'تست و ثبت دلیل جلوگیری از رکورد یتیم', maxPoints: 30, guidance: 'دقیق.' },
      { id: 'c3', label: 'پاکیزگی داده‌های هر دو جدول', maxPoints: 20, guidance: 'نام دقیق.' },
    ],
  },
  {
    id: 'prac-m6-29',
    moduleId: 'database',
    title: 'آزمون عملی ۲۹: تحلیل و تنظیم Cascade Update و خطر Cascade Delete',
    level: 'intermediate',
    durationMinutes: 20,
    targetSoftware: 'Microsoft Access',
    expectedFileName: 'Cascade_Demo_M6_29.accdb',
    acceptedExtensions: ['.accdb', '.mdb', '.zip'],
    scenario:
      'یک جدول دسته‌بندی با کد متنی (DeptCode) به جدول کارمندان متصل است. رفتار Cascade Update و ریسک بالای Cascade Delete را بررسی کنید.',
    instructions: [
      'رابطه یک‌به‌چند میان tblDepts (DeptCode/Short Text PK) و tblStaff (DeptCode/Short Text FK) را با Referential Integrity بسازید.',
      'گزینه Cascade Update Related Fields را فعال کنید (و Cascade Delete را با توضیح ریسک پاک شدن تاریخچه مالی خاموش بگذارید یا روی پایگاه تمرینی تست نمایید).',
      'کد یک دپارتمان را تغییر دهید و بررسی کنید در جدول کارمندان خودکار به‌روز می‌شود؛ فایل Cascade_Demo_M6_29.accdb را بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'تغییر خودکار کلید خارجی در جدول فرزند هنگام ویرایش کد والد + آگاهی از ریسک Cascade Delete.',
    stepByStepProcedure: [
      'ویرایش خط رابطه > تیک Enforce Referential Integrity + Cascade Update.',
      'تغییر یک DeptCode در جدول والد و بررسی جدول فرزند.',
      'ثبت توضیح ریسک Cascade Delete در فایل گزارش/توضیحات.',
    ],
    rubric: [
      { id: 'c1', label: 'اجرای واقعی Cascade Update روی دو جدول مرتبط', maxPoints: 50, guidance: 'کلید دستی Short Text.' },
      { id: 'c2', label: 'تحلیل دقیق خطر Cascade Delete در سیستم‌های واقعی', maxPoints: 30, guidance: 'از دست رفتن سوابق مالی/فاکتورها.' },
      { id: 'c3', label: 'نظم ساختار جداول', maxPoints: 20, guidance: 'تمیز.' },
    ],
  },
  {
    id: 'prac-m6-30',
    moduleId: 'database',
    title: 'آزمون عملی ۳۰: پرس‌وجوی چندجدولی (Multi-Table Inner Join Query)',
    level: 'intermediate',
    durationMinutes: 20,
    targetSoftware: 'Microsoft Access',
    expectedFileName: 'Join_Query_M6_30.accdb',
    acceptedExtensions: ['.accdb', '.mdb', '.zip'],
    scenario:
      'گزارش نهایی فروش باید به‌جای کد عددی مشتری و کد کالا، نام واقعی مشتری، شهر، نام کالا و مبلغ کل را در یک خروجی واحد نمایش دهد.',
    instructions: [
      'سه جدول مرتبط بسازید: tblCustomers، tblProducts و tblOrders.',
      'یک Query با نام qryFullOrders بسازید که هر سه جدول را در Query Design اضافه کرده و فقط فیلدهای خوانای انسانی (نام مشتری، نام کالا، تعداد، قیمت، تاریخ) را نمایش دهد.',
      'خروجی Run را بررسی کرده و فایل Join_Query_M6_30.accdb را بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'پرس‌وجوی سه جدولی دقیق بدون هیچ کد عددی خام غیرضروری در خروجی.',
    stepByStepProcedure: [
      'Create > Query Design > افزودن هم‌زمان هر ۳ جدول.',
      'اطمینان از اتصال صحیح خطوط Join میان کلیدها.',
      'انتخاب فیلدهای خوانا و اجرای Run.',
    ],
    rubric: [
      { id: 'c1', label: 'طراحی صحیح سه جدول مرتبط', maxPoints: 30, guidance: 'روابط بدون خطا.' },
      { id: 'c2', label: 'ساخت دقیق qryFullOrders با نمایش نام‌ها به جای کد', maxPoints: 50, guidance: 'Inner Join سالم.' },
      { id: 'c3', label: 'دقت تعداد رکوردهای خروجی', maxPoints: 20, guidance: 'بدون ضرب دکارتی.' },
    ],
  },
  {
    id: 'prac-m6-31',
    moduleId: 'database',
    title: 'آزمون عملی ۳۱: فیلد محاسباتی پویا درون Query با Expression Builder',
    level: 'intermediate',
    durationMinutes: 20,
    targetSoftware: 'Microsoft Access',
    expectedFileName: 'Calc_Query_M6_31.accdb',
    acceptedExtensions: ['.accdb', '.mdb', '.zip'],
    scenario:
      'اصل پایگاه داده می‌گوید «جمع کل = تعداد × قیمت» را در جدول ذخیره نکنید، بلکه در Query محاسبه کنید. ستون‌های محاسباتی مبلغ کل، مالیات ۹٪ و مبلغ نهایی بسازید.',
    instructions: [
      'جدول tblOrderLines (LineID، ItemName، Qty، UnitPrice) با ۸ رکورد بسازید (بدون ستون Total در جدول!).',
      'در Query Design سه فیلد محاسباتی جدید تعریف کنید: LineTotal: [Qty]*[UnitPrice]، Tax: [LineTotal]*0.09 و GrandTotal: [Qty]*[UnitPrice]*1.09.',
      'فرمت نمایش هر سه ستون محاسباتی را Currency یا Standard قرار دهید و فایل Calc_Query_M6_31.accdb را بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'پرس‌وجوی محاسباتی پویا بدون ذخیره داده تکراری و مشتق‌شده در جدول.',
    stepByStepProcedure: [
      'نوشتن نام مستعار همراه دونقطه در ردیف Field شبکه طراحی Query.',
      'استفاده از Expression Builder برای جلوگیری از غلط املایی نام فیلدها.',
      'تنظیم Property Sheet > Format: Standard یا Currency.',
    ],
    rubric: [
      { id: 'c1', label: 'عدم ذخیره ستون Total در خود جدول خام', maxPoints: 25, guidance: 'اصل طراحی رابطه‌ای.' },
      { id: 'c2', label: 'دقت ۳ عبارت محاسباتی LineTotal، Tax و GrandTotal', maxPoints: 55, guidance: 'بدون خطای #Error یا پرامپت.' },
      { id: 'c3', label: 'قالب‌بندی عددی خوانا', maxPoints: 20, guidance: 'هزارگان.' },
    ],
  },
  {
    id: 'prac-m6-32',
    moduleId: 'database',
    title: 'آزمون عملی ۳۲: پرس‌وجوی تجمیعی (Totals / Group By: Sum، Avg، Count)',
    level: 'intermediate',
    durationMinutes: 20,
    targetSoftware: 'Microsoft Access',
    expectedFileName: 'Totals_Query_M6_32.accdb',
    acceptedExtensions: ['.accdb', '.mdb', '.zip'],
    scenario:
      'مدیر فروش می‌خواهد به‌تفکیک هر دسته‌بندی کالا، تعداد فروش، مجموع درآمد و میانگین مبلغ هر سفارش را در یک جدول خلاصه ببیند.',
    instructions: [
      'جدول tblSalesData با ۱۵ رکورد در ۳ دسته مختلف ایجاد کنید.',
      'در Query Design دکمه Totals (نماد Σ) را فعال نمایید تا ردیف Total ظاهر شود.',
      'روی Category گزینه Group By، و روی Amount سه ستون جداگانه با توابع Count، Sum و Avg قرار دهید.',
      'فایل را با نام Totals_Query_M6_32.accdb ذخیره و بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'خلاصه آماری سه‌سطری دقیق معادل PivotTable در محیط Access.',
    stepByStepProcedure: [
      'کلیک روی آیکون Totals (Σ) در تب Query Design.',
      'قرار دادن نام فیلد Amount سه بار در ستون‌های مجزا.',
      'تغییر ردیف Total به Count، Sum و Avg و اجرای Run.',
    ],
    rubric: [
      { id: 'c1', label: 'فعال‌سازی واقعی Totals (Group By)', maxPoints: 35, guidance: '۳ سطر نتیجه برای ۳ دسته.' },
      { id: 'c2', label: 'محاسبه دقیق Count، Sum و Avg', maxPoints: 45, guidance: 'بدون خطا.' },
      { id: 'c3', label: 'نام مستعار فارسی و فرمت عددی', maxPoints: 20, guidance: 'خوانا.' },
    ],
  },
  {
    id: 'prac-m6-33',
    moduleId: 'database',
    title: 'آزمون عملی ۳۳: پرس‌وجوی پارامتریک تعاملی (Parameter Query)',
    level: 'intermediate',
    durationMinutes: 20,
    targetSoftware: 'Microsoft Access',
    expectedFileName: 'Param_Query_M6_33.accdb',
    acceptedExtensions: ['.accdb', '.mdb', '.zip'],
    scenario:
      'کاربر بدون ویرایش طراحی Query باید بتواند هنگام اجرا نام شهر و حداقل مبلغ را در یک پنجره محاوره‌ای کوچک وارد کرده و همان لحظه نتیجه را دریافت کند.',
    instructions: [
      'جدول tblOrdersParam با ۱۲ رکورد در ۴ شهر ایجاد نمایید.',
      'در Query Design برای فیلد City شرط [نام شهر را وارد کنید:] و برای Amount شرط >=[حداقل مبلغ را وارد کنید:] بنویسید.',
      'پرس‌وجو را ۲ بار با دو شهر مختلف تست کرده و فایل Param_Query_M6_33.accdb را بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'پرس‌وجوی تعاملی انعطاف‌پذیر که با تغییر ورودی کاربر فیلتر لحظه‌ای انجام می‌دهد.',
    stepByStepProcedure: [
      'نوشتن متن فارسی درخواست درون کروشه دقیقاً در ردیف Criteria.',
      'اجرا (Run) و وارد کردن مقدار دقیق.',
      'اطمینان از نبود خطای تایپی نام فیلد واقعی در کروشه.',
    ],
    rubric: [
      { id: 'c1', label: 'تعریف درست دو پارامتر تعاملی در کروشه', maxPoints: 50, guidance: 'نام شهر و حداقل مبلغ.' },
      { id: 'c2', label: 'عملکرد صحیح شرط >= روی پارامتر عددی', maxPoints: 30, guidance: 'بدون خطای نوع داده.' },
      { id: 'c3', label: 'داده سالم ۱۲ رکوردی', maxPoints: 20, guidance: 'تمیز.' },
    ],
  },
  {
    id: 'prac-m6-34',
    moduleId: 'database',
    title: 'آزمون عملی ۳۴: طراحی فرم حرفه‌ای با Combo Box و اصلاح Tab Order',
    level: 'intermediate',
    durationMinutes: 20,
    targetSoftware: 'Microsoft Access',
    expectedFileName: 'Pro_Form_M6_34.accdb',
    acceptedExtensions: ['.accdb', '.mdb', '.zip'],
    scenario:
      'یک فرم ثبت سفارش بسازید که کاربر با فشردن کلید Tab به‌ترتیب منطقی از بالا به پایین بین فیلدها حرکت کند و مشتری را از یک Combo Box انتخاب نماید.',
    instructions: [
      'جدول مشتریان و جدول سفارش‌ها را بسازید و روی tblOrders یک فرم طراحی نمایید.',
      'کادر متنی CustomerID را به Combo Box متصل به tblCustomers (نمایش نام، ذخیره ID) تبدیل کنید.',
      'از Form Design > Tab Order ترتیب حرکت کلید Tab را با Auto Order یا جابه‌جایی دستی اصلاح کرده و فایل Pro_Form_M6_34.accdb را بارگذاری نمایید.',
    ],
    expectedOutcomeDescription:
      'فرم ورود اطلاعات بسیار سریع با انتخاب نام مشتری از Combo Box و حرکت منطقی Tab.',
    stepByStepProcedure: [
      'در Design View فرم: راست‌کلیک روی CustomerID > Change To > Combo Box (یا درج از نوار ابزار).',
      'تنظیم Row Source، Column Count: 2 و Column Widths: 0cm;3cm.',
      'تنظیم Tab Order از تب Form Design.',
    ],
    rubric: [
      { id: 'c1', label: 'اجرای واقعی Combo Box متصل به جدول مشتریان', maxPoints: 45, guidance: 'نمایش نام و ذخیره کلید.' },
      { id: 'c2', label: 'اصلاح واقعی ترتیب Tab Order', maxPoints: 35, guidance: 'پیمایش روان.' },
      { id: 'c3', label: 'چیدمان تمیز فرم RTL', maxPoints: 20, guidance: 'خوانا.' },
    ],
  },
  {
    id: 'prac-m6-35',
    moduleId: 'database',
    title: 'آزمون عملی ۳۵: گزارش گروه‌بندی‌شده (Grouped Report) با جمع جزئی و جمع کل',
    level: 'intermediate',
    durationMinutes: 25,
    targetSoftware: 'Microsoft Access',
    expectedFileName: 'Grouped_Report_M6_35.accdb',
    acceptedExtensions: ['.accdb', '.mdb', '.zip'],
    scenario:
      'گزارش چاپی فروش شرکت باید سفارش‌ها را بر اساس «شهر» گروه‌بندی کند، زیر هر شهر جمع فروش آن شهر را بنویسد و در انتهای گزارش جمع کل کشور را چاپ نماید.',
    instructions: [
      'از جدول فروش (حداقل ۱۲ رکورد در ۳ شهر) با Report Wizard یک گزارش با Grouping روی فیلد City بسازید.',
      'در Summary Options گزینه Sum را برای فیلد Amount فعال کنید تا هم جمع جزئی (City Footer) و هم جمع کل (Report Footer) ساخته شوند.',
      'بررسی کنید تمام برچسب‌ها و اعداد خوانا و بدون ### در Print Preview دیده می‌شوند و فایل Grouped_Report_M6_35.accdb را بارگذاری نمایید.',
    ],
    expectedOutcomeDescription:
      'گزارش مدیریتی رسمی دارای گروه‌بندی شهری، جمع جزئی هر شهر و جمع نهایی کل.',
    stepByStepProcedure: [
      'Create > Report Wizard > افزودن فیلد City در مرحله Grouping Levels.',
      'کلیک روی Summary Options > تیک Sum کنار Amount.',
      'بررسی در Print Preview و اصلاح عرض جعبه‌های جمع.',
    ],
    rubric: [
      { id: 'c1', label: 'گروه‌بندی واقعی روی فیلد City', maxPoints: 35, guidance: 'هر شهر در بخش مجزا.' },
      { id: 'c2', label: 'جمع جزئی هر شهر (=Sum) و جمع کل نهایی', maxPoints: 45, guidance: 'صحت ریاضی ۱۰۰٪.' },
      { id: 'c3', label: 'ظاهر تمیز Print Preview بدون ###', maxPoints: 20, guidance: 'آماده چاپ.' },
    ],
  },
  {
    id: 'prac-m6-36',
    moduleId: 'database',
    title: 'آزمون عملی ۳۶: پیاده‌سازی رابطه چندبه‌چند (Many-to-Many) با جدول واسط',
    level: 'advanced',
    durationMinutes: 25,
    targetSoftware: 'Microsoft Access',
    expectedFileName: 'ManyToMany_M6_36.accdb',
    acceptedExtensions: ['.accdb', '.mdb', '.zip'],
    scenario:
      'هر «سفارش» می‌تواند شامل چند «کالا» باشد و هر «کالا» در چند «سفارش» فروخته می‌شود. این رابطه را با یک جدول واسط (Junction Table) پیاده‌سازی کنید.',
    instructions: [
      'سه جدول بسازید: tblOrders (OrderID/PK)، tblProducts (ProductID/PK، ProductName، Price) و جدول واسط tblOrderDetails (OrderID/Number، ProductID/Number، Quantity، UnitPrice).',
      'کلید اصلی جدول واسط را کلید ترکیبی (Composite PK: OrderID + ProductID) قرار دهید تا یک کالا دو بار در یک سفارش تکرار نشود.',
      'دو رابطه یک‌به‌چند با Enforce Referential Integrity برقرار کرده و حداقل ۶ ردیف جزئیات سفارش ثبت نمایید.',
      'فایل را با نام ManyToMany_M6_36.accdb ذخیره و بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'مدل استاندارد حرفه‌ای سیستم فروشگاهی بدون افزونگی و با کلید اصلی ترکیبی صحیح.',
    stepByStepProcedure: [
      'در طراحی tblOrderDetails با Shift هر دو فیلد OrderID و ProductID را انتخاب کرده و Primary Key بزنید.',
      'در Relationships دو خط یک‌به‌چند به جدول واسط وصل کنید.',
      'ورود داده‌های واقعی و تست جلوگیری از تکرار یک کالا در یک سفارش.',
    ],
    rubric: [
      { id: 'c1', label: 'طراحی صحیح هر سه جدول شامل جدول واسط', maxPoints: 35, guidance: 'استاندارد 3NF.' },
      { id: 'c2', label: 'تعریف دقیق Composite Primary Key در جدول واسط', maxPoints: 30, guidance: 'جفت OrderID و ProductID.' },
      { id: 'c3', label: 'دو رابطه 1:N با Enforce Referential Integrity', maxPoints: 35, guidance: 'بدون خطا.' },
    ],
  },
  {
    id: 'prac-m6-37',
    moduleId: 'database',
    title: 'آزمون عملی ۳۷: نرمال‌سازی (Normalization) یک جدول خام اکسل تا سطح 3NF',
    level: 'advanced',
    durationMinutes: 25,
    targetSoftware: 'Microsoft Access',
    expectedFileName: 'Normalized_3NF_M6_37.accdb',
    acceptedExtensions: ['.accdb', '.mdb', '.zip'],
    scenario:
      'یک جدول مسطح پر از اطلاعات تکراری (نام مشتری، شهر، تلفن، نام کالا، دسته کالا، قیمت در هر ردیف سفارش!) دریافت کرده‌اید. آن را به جداول نرمال 3NF بشکنید.',
    instructions: [
      'موجودیت‌های مستقل (مشتریان، دسته‌بندی‌ها، کالاها، سفارش‌ها و اقلام سفارش) را در جداول مجزا تفکیک نمایید.',
      'تمام روابط را با کلیدهای اصلی و خارجی و Referential Integrity متصل کنید.',
      'در یک Query تمام داده‌های اولیه را مجدداً با Join بازسازی نمایید تا اثبات شود هیچ اطلاعاتی گم نشده است.',
      'فایل را با نام Normalized_3NF_M6_37.accdb ذخیره و بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'تبدیل کامل جدول پرخطای مسطح به معماری رابطه‌ای تمیز بدون افزونگی داده.',
    stepByStepProcedure: [
      'حذف تکرار اطلاعات مشتری و کالا از جدول سفارش.',
      'جداسازی نام دسته کالا به tblCategories.',
      'ساخت Query بازسازی‌کننده نمای اولیه.',
    ],
    rubric: [
      { id: 'c1', label: 'حذف کامل افزونگی داده در طراحی جداول (3NF)', maxPoints: 45, guidance: 'تفکیک درست موجودیت‌ها.' },
      { id: 'c2', label: 'صحت روابط و Referential Integrity', maxPoints: 30, guidance: 'بدون جدول جزیره‌ای.' },
      { id: 'c3', label: 'بازسازی موفق اطلاعات با Query چندجدولی', maxPoints: 25, guidance: 'بدون افت داده.' },
    ],
  },
  {
    id: 'prac-m6-38',
    moduleId: 'database',
    title: 'آزمون عملی ۳۸: پرس‌وجوی Outer Join (یافتن مشتریان بدون هیچ سفارش)',
    level: 'advanced',
    durationMinutes: 20,
    targetSoftware: 'Microsoft Access',
    expectedFileName: 'Outer_Join_M6_38.accdb',
    acceptedExtensions: ['.accdb', '.mdb', '.zip'],
    scenario:
      'در بازاریابی می‌خواهید تمام مشتریان ثبت‌نام‌شده را همراه با تعداد سفارش‌هایشان ببینید — حتی مشتریانی که هنوز هیچ خریدی نکرده‌اند (عدد ۰)!',
    instructions: [
      'جدول tblCustomers (۶ مشتری) و tblOrders (سفارش فقط برای ۴ مشتری) ایجاد نمایید.',
      'در Query Design روی خط اتصال دو جدول دوبار کلیک کرده و Join Property شماره ۲ (Include ALL records from tblCustomers...) را انتخاب کنید (Left Join).',
      'در یک Query دوم با شرط Is Null روی OrderID فقط ۲ مشتری بدون سفارش را استخراج نمایید و فایل Outer_Join_M6_38.accdb را بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'درک و اجرای واقعی Left Outer Join به‌جای Inner Join پیش‌فرض.',
    stepByStepProcedure: [
      'دوبار کلیک روی خط Join درون Query Design.',
      'انتخاب گزینه 2 یا 3 تا فلش جهت‌دار روی خط ظاهر شود.',
      'اجرا و تأیید نمایش همه ۶ مشتری (از جمله ۲ نفر با سفارش خالی).',
    ],
    rubric: [
      { id: 'c1', label: 'تنظیم واقعی Left/Right Outer Join (فلش جهت‌دار)', maxPoints: 45, guidance: 'نمایش کل ۶ مشتری.' },
      { id: 'c2', label: 'استخراج دقیق ۲ مشتری بدون سفارش با Is Null', maxPoints: 35, guidance: 'دقیق.' },
      { id: 'c3', label: 'نظم پایگاه داده', maxPoints: 20, guidance: 'نام دقیق.' },
    ],
  },
  {
    id: 'prac-m6-39',
    moduleId: 'database',
    title: 'آزمون عملی ۳۹: ساخت پرس‌وجوی ماتریسی (Crosstab Query)',
    level: 'advanced',
    durationMinutes: 20,
    targetSoftware: 'Microsoft Access',
    expectedFileName: 'Crosstab_M6_39.accdb',
    acceptedExtensions: ['.accdb', '.mdb', '.zip'],
    scenario:
      'یک جدول خلاصه دوطرفه (مثل ماتریس اکسل) بسازید که سطرها «دسته‌بندی کالا»، ستون‌ها «نام شهر» و داخل خانه‌ها «مجموع مبلغ فروش» باشد.',
    instructions: [
      'جدول tblRegionalSales با حداقل ۱۵ رکورد (۳ دسته × ۴ شهر) ایجاد نمایید.',
      'از Create > Query Wizard > Crosstab Query Wizard یک پرس‌وجو با نام qrySalesMatrix بسازید.',
      'Category به‌عنوان Row Heading، City به‌عنوان Column Heading و Sum of Amount به‌عنوان Value انتخاب شوند.',
      'فایل را با نام Crosstab_M6_39.accdb ذخیره و بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'جدول ماتریسی دقیق دوطرفه با ستون جمع کل ردیفی در کنار هر دسته.',
    stepByStepProcedure: [
      'Create > Query Wizard > Crosstab Query Wizard.',
      'انتخاب سطر، ستون و تابع تجمیع Sum.',
      'اجرا و بررسی صحت مقادیر.',
    ],
    rubric: [
      { id: 'c1', label: 'اجرای واقعی Crosstab Query (qrySalesMatrix)', maxPoints: 50, guidance: 'ماتریس سالم.' },
      { id: 'c2', label: 'دقت تجمیع Sum و مجموع ردیفی', maxPoints: 30, guidance: 'مطابق داده خام.' },
      { id: 'c3', label: 'کامل بودن داده جدول پایه', maxPoints: 20, guidance: '۱۵ رکورد.' },
    ],
  },
  {
    id: 'prac-m6-40',
    moduleId: 'database',
    title: 'آزمون عملی ۴۰: یافتن تکراری‌ها و داده‌های بی‌معادل (Find Duplicates / Unmatched)',
    level: 'advanced',
    durationMinutes: 20,
    targetSoftware: 'Microsoft Access',
    expectedFileName: 'Data_Audit_M6_40.accdb',
    acceptedExtensions: ['.accdb', '.mdb', '.zip'],
    scenario:
      'برای ممیزی سلامت یک پایگاه داده واردشده از بیرون، باید شماره‌های تماس تکراری و همچنین فاکتورهایی که مشتری آن‌ها در جدول مشتریان نیست را پیدا کنید.',
    instructions: [
      'دو جدول (یکی دارای ۲ شماره تلفن تکراری عمدی، دیگری دارای ۱ رکورد بی‌معادل) بسازید.',
      'با Find Duplicates Query Wizard شماره‌های تکراری را شناسایی و ذخیره نمایید.',
      'با Find Unmatched Query Wizard رکوردهای بدون همتا را استخراج کنید و فایل Data_Audit_M6_40.accdb را بارگذاری نمایید.',
    ],
    expectedOutcomeDescription:
      'دو پرس‌وجوی ممیزی استاندارد برای کشف خطاهای کیفیت داده.',
    stepByStepProcedure: [
      'Create > Query Wizard > Find Duplicates Query Wizard.',
      'Create > Query Wizard > Find Unmatched Query Wizard.',
      'اجرا و کنترل دقیق رکوردهای کشف‌شده.',
    ],
    rubric: [
      { id: 'c1', label: 'کشف دقیق رکوردهای تکراری با Find Duplicates', maxPoints: 45, guidance: 'شمارش صحیح تکرار.' },
      { id: 'c2', label: 'کشف دقیق رکورد بی‌معادل با Find Unmatched', maxPoints: 40, guidance: 'بدون خطا.' },
      { id: 'c3', label: 'نام‌گذاری شفاف پرس‌وجوها', maxPoints: 15, guidance: 'مرتب.' },
    ],
  },
  {
    id: 'prac-m6-41',
    moduleId: 'database',
    title: 'آزمون عملی ۴۱: پرس‌وجوی ساخت جدول (Make-Table Query) برای بایگانی سالانه',
    level: 'advanced',
    durationMinutes: 20,
    targetSoftware: 'Microsoft Access',
    expectedFileName: 'MakeTable_M6_41.accdb',
    acceptedExtensions: ['.accdb', '.mdb', '.zip'],
    scenario:
      'در پایان سال مالی لازم است تمام سفارش‌های سال قبل (مثلاً قبل از 2025) در یک جدول مستقل بایگانی با نام tblOrdersArchive_2024 کپی شوند.',
    instructions: [
      'جدول tblOrdersAll با ۱۰ رکورد شامل تاریخ‌های دو سال مختلف ایجاد نمایید.',
      'یک Query بسازید و نوع آن را از Query Design > Query Type به Make Table تغییر دهید.',
      'نام جدول مقصد را tblOrdersArchive_2024 تعیین کرده، شرط سال را تنظیم و Query را Run کنید تا جدول جدید ساخته شود.',
      'فایل را با نام MakeTable_M6_41.accdb ذخیره و بارگذاری نمایید.',
    ],
    expectedOutcomeDescription:
      'حفظ جدول اصلی + ایجاد جدول بایگانی جدید تنها با رکوردهای سال هدف.',
    stepByStepProcedure: [
      'Query Design > انتخاب Make Table > وارد کردن نام جدول مقصد.',
      'ثبت شرط روی فیلد تاریخ و کلیک روی Run (!).',
      'تأیید ساخت جدول جدید در پنل Navigation.',
    ],
    rubric: [
      { id: 'c1', label: 'ساخت واقعی Make-Table Query', maxPoints: 45, guidance: 'نوع Action Query صحیح.' },
      { id: 'c2', label: 'ایجاد جدول tblOrdersArchive_2024 با رکوردهای درست', maxPoints: 40, guidance: 'فقط سال هدف.' },
      { id: 'c3', label: 'سالم ماندن جدول اصلی', maxPoints: 15, guidance: 'بدون حذف.' },
    ],
  },
  {
    id: 'prac-m6-42',
    moduleId: 'database',
    title: 'آزمون عملی ۴۲: افزایش قیمت گروهی با Update Query و افزودن داده با Append Query',
    level: 'advanced',
    durationMinutes: 25,
    targetSoftware: 'Microsoft Access',
    expectedFileName: 'Update_Append_M6_42.accdb',
    acceptedExtensions: ['.accdb', '.mdb', '.zip'],
    scenario:
      'قیمت تمام کالاهای دسته «دیجیتال» باید یکجا ۱۰٪ افزایش یابد و ۳ کالای جدید از یک جدول موقت به جدول اصلی افزوده شوند (حتماً پس از پشتیبان‌گیری از جدول!).',
    instructions: [
      'ابتدا از جدول tblProducts یک کپی پشتیبان (tblProducts_Backup) بگیرید.',
      'یک Update Query بسازید که فقط برای Category="دیجیتال" مقدار Price را به [Price]*1.10 به‌روز کند.',
      'یک جدول کوچک tblNewProducts با ۳ کالا بسازید و با Append Query آن را به جدول اصلی اضافه نمایید.',
      'فایل را با نام Update_Append_M6_42.accdb ذخیره و بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'اجرای ایمن و دقیق هر دو Action Query پس از تهیه نسخه پشتیبان.',
    stepByStepProcedure: [
      'کپی و پیست جدول اصلی به‌عنوان Backup (Structure and Data).',
      'Query Design > Update > وارد کردن [Price]*1.10 در Update To.',
      'Query Design > Append > اتصال فیلدهای هم‌نام و اجرا.',
    ],
    rubric: [
      { id: 'c1', label: 'تهیه نسخه پشتیبان پیش از اجرای Action Query', maxPoints: 20, guidance: 'tblProducts_Backup.' },
      { id: 'c2', label: 'دقت Update Query (فقط ۱۰٪ روی دسته دیجیتال)', maxPoints: 40, guidance: 'سایر دسته‌ها دست‌نخورده.' },
      { id: 'c3', label: 'دقت Append Query و اضافه شدن ۳ رکورد جدید', maxPoints: 40, guidance: 'بدون رکورد تکراری.' },
    ],
  },
  {
    id: 'prac-m6-43',
    moduleId: 'database',
    title: 'آزمون عملی ۴۳: حذف ایمن رکوردهای قدیمی با Delete Query',
    level: 'advanced',
    durationMinutes: 20,
    targetSoftware: 'Microsoft Access',
    expectedFileName: 'Delete_Query_M6_43.accdb',
    acceptedExtensions: ['.accdb', '.mdb', '.zip'],
    scenario:
      'رکوردهای «لغوشده» (Status = "Canceled") که متعلق به بیش از ۱ سال پیش هستند باید به‌صورت ایمن با Delete Query پاک‌سازی شوند.',
    instructions: [
      'یک جدول با ۱۰ رکورد (۳ رکورد لغوشده قدیمی + ۷ رکورد سالم) و یک کپی پشتیبان ایجاد نمایید.',
      'ابتدا در حالت Select Query پیش‌نمایش دقیق ۳ رکورد هدف را ببینید (بهترین رویه امنیتی!).',
      'سپس نوع را به Delete تغییر داده و اجرا کنید تا دقیقاً ۷ رکورد باقی بماند و فایل Delete_Query_M6_43.accdb را بارگذاری نمایید.',
    ],
    expectedOutcomeDescription:
      'پاک‌سازی هدفمند و دقیق بدون حذف هیچ رکورد فعال یا غیرهدف.',
    stepByStepProcedure: [
      'نوشتن شرط دقیق در Select Query و بررسی چشمی خروجی.',
      'تبدیل به Delete Query و کلیک روی Run.',
      'تأیید باقی ماندن ۷ رکورد سالم.',
    ],
    rubric: [
      { id: 'c1', label: 'تنظیم دقیق شرط ترکیبی حذف (Status و Date)', maxPoints: 45, guidance: 'فقط ۳ رکورد هدف.' },
      { id: 'c2', label: 'تهیه نسخه پشتیبان و حفظ کامل ۷ رکورد سالم', maxPoints: 35, guidance: 'اصول ایمنی.' },
      { id: 'c3', label: 'ذخیره سالم Delete Query', maxPoints: 20, guidance: 'نام دقیق.' },
    ],
  },
  {
    id: 'prac-m6-44',
    moduleId: 'database',
    title: 'آزمون عملی ۴۴: طراحی فرم اصلی و زیرفرم (Main Form + Subform) فاکتور',
    level: 'advanced',
    durationMinutes: 25,
    targetSoftware: 'Microsoft Access',
    expectedFileName: 'Subform_Invoice_M6_44.accdb',
    acceptedExtensions: ['.accdb', '.mdb', '.zip'],
    scenario:
      'یک فرم حرفه‌ای فروش بسازید که در بالا مشخصات مشتری و شماره فاکتور دیده شود و در پایین داخل یک Subform تمام اقلام همان فاکتور به‌صورت جدولی قابل ثبت باشد.',
    instructions: [
      'جداول مرتبط tblOrders و tblOrderDetails را آماده داشته باشید.',
      'یک فرم اصلی (frmOrderEntry) برای tblOrders بسازید و tblOrderDetails را به‌عنوان Subform داخل آن درج نمایید.',
      'مطمئن شوید Link Master Fields و Link Child Fields دقیقاً روی OrderID متصل هستند و ۲ فاکتور با چند قلم کالا بررسی کنید.',
      'فایل را با نام Subform_Invoice_M6_44.accdb ذخیره و بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'فرم فاکتور یک‌به‌چند کاملاً حرفه‌ای که با جابه‌جایی فاکتور، اقلام پایین فوراً تغییر می‌کنند.',
    stepByStepProcedure: [
      'Create > Form Wizard > انتخاب فیلدهای هر دو جدول هم‌زمان (Form with subform).',
      'بررسی ویژگی Link Master/Child Fields در Property Sheet زیرفرم.',
      'تست ثبت یک قلم جدید داخل زیرفرم.',
    ],
    rubric: [
      { id: 'c1', label: 'ساخت صحیح Main Form و Subform متصل', maxPoints: 50, guidance: 'تطابق Link Master/Child.' },
      { id: 'c2', label: 'نمایش دقیق اقلام هر فاکتور هنگام پیمایش', maxPoints: 30, guidance: 'آزمایش روی ۲+ فاکتور.' },
      { id: 'c3', label: 'آراستگی ظاهری و RTL', maxPoints: 20, guidance: 'خوانا.' },
    ],
  },
  {
    id: 'prac-m6-45',
    moduleId: 'database',
    title: 'آزمون عملی ۴۵: طراحی منوی اصلی (Navigation Form / Switchboard)',
    level: 'advanced',
    durationMinutes: 20,
    targetSoftware: 'Microsoft Access',
    expectedFileName: 'Navigation_Menu_M6_45.accdb',
    acceptedExtensions: ['.accdb', '.mdb', '.zip'],
    scenario:
      'کاربر نهایی نباید در پنل پیچیده جداول و Queryها سردرگم شود. یک صفحه منوی اصلی (Navigation Form) با تب‌های دسترسی سریع بسازید.',
    instructions: [
      'در پایگاه داده خود حداقل ۲ فرم و ۲ گزارش آماده داشته باشید.',
      'از Create > Navigation > Vertical Tabs یک فرم منوی اصلی بسازید و فرم‌ها و گزارش‌ها را درون تب‌های آن بکشید و رها کنید.',
      'از File > Options > Current Database گزینه Display Form را روی نام منوی اصلی قرار دهید تا هنگام باز شدن فایل مستقیماً منو باز شود.',
      'فایل را با نام Navigation_Menu_M6_45.accdb ذخیره و بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'ظاهر شبیه نرم‌افزارهای مستقل تجاری که کاربر با یک کلیک بین فرم‌ها و گزارش‌ها جابه‌جا می‌شود.',
    stepByStepProcedure: [
      'Create > Navigation > Vertical Tabs (یا Horizontal Tabs).',
      'کشیدن فرم‌ها و گزارش‌ها از Navigation Pane روی کادر [Add New].',
      'تنظیم Display Form در Current Database Options.',
    ],
    rubric: [
      { id: 'c1', label: 'ایجاد Navigation Form با حداقل ۴ دکمه/تب فعال', maxPoints: 45, guidance: 'فرم‌ها و گزارش‌ها.' },
      { id: 'c2', label: 'تنظیم Display Form جهت اجرای خودکار هنگام باز شدن', maxPoints: 35, guidance: 'تست بستن و باز کردن فایل.' },
      { id: 'c3', label: 'ظاهر حرفه‌ای و عنوان فارسی', maxPoints: 20, guidance: 'خوانا.' },
    ],
  },
  {
    id: 'prac-m6-46',
    moduleId: 'database',
    title: 'آزمون عملی ۴۶: افزودن دکمه‌های عملیاتی (Command Buttons) روی فرم',
    level: 'advanced',
    durationMinutes: 20,
    targetSoftware: 'Microsoft Access',
    expectedFileName: 'Form_Buttons_M6_46.accdb',
    acceptedExtensions: ['.accdb', '.mdb', '.zip'],
    scenario:
      'روی فرم ثبت‌نام اعضای خود ۵ دکمه فارسی کاربردی (رکورد جدید، ذخیره، حذف، چاپ گزارش و بستن فرم) با Command Button Wizard قرار دهید.',
    instructions: [
      'یک فرم ورود داده و یک گزارش آماده داشته باشید.',
      'در نمای Design View با روشن بودن Use Control Wizards پنج دکمه عملیاتی در پایین فرم (Form Footer) ایجاد کنید.',
      'عنوان تمام دکمه‌ها را به فارسی روشن بنویسید و عملکرد تک‌تک آن‌ها را در Form View آزمایش نمایید.',
      'فایل را با نام Form_Buttons_M6_46.accdb ذخیره و بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'فرم خودکفا با ۵ دکمه فعال و بدون خطا برای کاربری کاملاً ساده.',
    stepByStepProcedure: [
      'Form Design > Button > کشیدن در Form Footer.',
      'انتخاب عملیات Record Operations (Add/Save/Delete)، Report Operations و Form Operations.',
      'تست واقعی تمام ۵ دکمه.',
    ],
    rubric: [
      { id: 'c1', label: 'درج و عملکرد صحیح هر ۵ دکمه عملیاتی', maxPoints: 60, guidance: 'هر دکمه ۱۲ نمره.' },
      { id: 'c2', label: 'هم‌اندازی، تراز و برچسب فارسی دکمه‌ها', maxPoints: 25, guidance: 'مرتب.' },
      { id: 'c3', label: 'ذخیره سالم پایگاه داده', maxPoints: 15, guidance: 'نام دقیق.' },
    ],
  },
  {
    id: 'prac-m6-47',
    moduleId: 'database',
    title: 'آزمون عملی ۴۷: قالب‌بندی شرطی در Report و خروجی چاپی به PDF',
    level: 'advanced',
    durationMinutes: 20,
    targetSoftware: 'Microsoft Access',
    expectedFileName: 'Cond_Report_M6_47.accdb',
    acceptedExtensions: ['.accdb', '.pdf', '.zip'],
    scenario:
      'در گزارش کارنامه هنرجویان، هر نمره زیر ۷۰ باید به‌صورت خودکار قرمز و ضخیم و هر نمره ۹۰ به بالا سبز شود تا مدیر فوراً وضعیت را ببیند.',
    instructions: [
      'گزارش rptScoresReport را روی جدول نمرات (شامل مقادیر زیر ۷۰، متوسط و بالای ۹۰) ایجاد نمایید.',
      'روی جعبه متن نمره در Design View گزینه Format > Conditional Formatting را باز کرده و ۲ قانون (کمتر از ۷۰ قرمز؛ بزرگ‌تر یا مساوی ۹۰ سبز) ثبت کنید.',
      'گزارش را در Print Preview بررسی کرده و یک نسخه PDF نیز تهیه نمایید؛ فایل Cond_Report_M6_47.accdb (یا PDF/ZIP) را بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'گزارش پویا که رنگ نمرات در آن کاملاً خودکار بر اساس مقدار تغییر می‌کند.',
    stepByStepProcedure: [
      'انتخاب Text Box نمره > Report Design/Format > Conditional Formatting.',
      'تعریف دو New Rule مستقل و تأیید.',
      'External Data > PDF or XPS برای تهیه نسخه چاپی.',
    ],
    rubric: [
      { id: 'c1', label: 'اجرای واقعی ۲ قانون Conditional Formatting', maxPoints: 50, guidance: 'قرمز زیر ۷۰ و سبز ۹۰+.' },
      { id: 'c2', label: 'کیفیت چاپ و خوانایی در Print Preview / PDF', maxPoints: 30, guidance: 'بدون بریدگی.' },
      { id: 'c3', label: 'تنوع مناسب نمرات در جدول پایه', maxPoints: 20, guidance: 'آزمایش هر سه بازه.' },
    ],
  },
  {
    id: 'prac-m6-48',
    moduleId: 'database',
    title: 'آزمون عملی ۴۸: ورود داده از Excel/CSV (Import) و صدور گزارش به Excel/PDF',
    level: 'advanced',
    durationMinutes: 20,
    targetSoftware: 'Microsoft Access و Excel',
    expectedFileName: 'Import_Export_M6_48.accdb',
    acceptedExtensions: ['.accdb', '.zip'],
    scenario:
      'لیست کالاهای جدید فروشگاه در یک فایل CSV/Excel است. آن را مستقیم به جدول Access وارد کنید و سپس یک خروجی تمیز به Excel بگیرید.',
    instructions: [
      'فایل starter زیر را دانلود و از مسیر External Data > New Data Source > From File > Text File/Excel به‌عنوان یک جدول جدید با نام tblImportedProducts وارد نمایید.',
      'حتماً گزینه First Row Contains Field Names را تیک بزنید و ProductID را Primary Key تعیین کنید.',
      'روی جدول ساخته‌شده یک Query کوتاه ساخته و خروجی آن را به Excel/PDF صادر نمایید و فایل Import_Export_M6_48.accdb را بارگذاری کنید.',
    ],
    sampleFile: {
      fileName: 'access_import_products.csv',
      mimeType: 'text/csv;charset=utf-8',
      description: 'فایل داده خام جهت Import مستقیم به Microsoft Access',
      content: '\uFEFFProductID,ProductName,Category,UnitPrice\n101,Mouse Wireless,Accessories,450000\n102,Keyboard Persian,Accessories,780000\n103,Monitor 24 Inch,Display,8900000\n104,USB Flash 64GB,Storage,320000\n105,Headset Office,Audio,1150000\n',
    },
    expectedOutcomeDescription:
      'جدول سالم واردشده با سرستون‌های درست، کلید اصلی صحیح و نوع عددی قیمت.',
    stepByStepProcedure: [
      'External Data > New Data Source > From File > Text File.',
      'انتخاب Delimited > Comma > تیک First Row Contains Field Names.',
      'انتخاب نوع داده Currency/Long Integer برای UnitPrice و ذخیره جدول.',
    ],
    rubric: [
      { id: 'c1', label: 'Import دقیق تمام ۵ رکورد با سرستون‌های واقعی', maxPoints: 45, guidance: 'بدون خطای ImportErrors.' },
      { id: 'c2', label: 'تنظیم صحیح Primary Key و نوع عددی قیمت', maxPoints: 30, guidance: 'نه Short Text برای قیمت.' },
      { id: 'c3', label: 'ساخت Query و خروجی استاندارد', maxPoints: 25, guidance: 'تمیز.' },
    ],
  },
  {
    id: 'prac-m6-49',
    moduleId: 'database',
    title: 'آزمون عملی ۴۹: ساخت ماکرو ساده (AutoExec) و Compact & Repair Database',
    level: 'advanced',
    durationMinutes: 20,
    targetSoftware: 'Microsoft Access',
    expectedFileName: 'Macro_Compact_M6_49.accdb',
    acceptedExtensions: ['.accdb', '.zip'],
    scenario:
      'می‌خواهید هنگام باز شدن پایگاه داده یک پیام خوش‌آمدگویی کوتاه فارسی نمایش داده و منوی اصلی باز شود؛ همچنین حجم فایل را با Compact & Repair بهینه کنید.',
    instructions: [
      'یک ماکرو با نام دقیق AutoExec از مسیر Create > Macro بسازید که شامل دو اکشن MessageBox (پیام خوش‌آمدگویی فارسی) و OpenForm باشد.',
      'فایل را ببندید و دوباره باز کنید تا اجرای خودکار ماکروی AutoExec را تأیید نمایید.',
      'در پایان ابزار Database Tools > Compact and Repair Database را اجرا کرده و فایل بهینه‌شده Macro_Compact_M6_49.accdb را بارگذاری کنید.',
    ],
    expectedOutcomeDescription:
      'اجرای خودکار خوش‌آمدگویی و باز شدن فرم هنگام ورود + فایل فشرده و تعمیرشده سالم.',
    stepByStepProcedure: [
      'Create > Macro > افزودن MessageBox و OpenForm.',
      'ذخیره دقیقاً با نام AutoExec.',
      'اجرای Database Tools > Compact and Repair Database پیش از ارسال.',
    ],
    rubric: [
      { id: 'c1', label: 'ساخت صحیح ماکروی AutoExec با ۲ اکشن فعال', maxPoints: 50, guidance: 'تست با باز کردن مجدد.' },
      { id: 'c2', label: 'اجرای واقعی و توضیح کاربرد Compact and Repair', maxPoints: 30, guidance: 'کاهش حجم و رفع خطا.' },
      { id: 'c3', label: 'اشاره به Split Database (Front-end/Back-end)', maxPoints: 20, guidance: 'در توضیحات ارسال.' },
    ],
  },
  {
    id: 'prac-m6-50',
    moduleId: 'database',
    title: 'آزمون عملی ۵۰ (پروژه جامع): سامانه کامل مدیریت فروشگاه / آموزشگاه در Access',
    level: 'advanced',
    durationMinutes: 45,
    targetSoftware: 'Microsoft Access',
    expectedFileName: 'Capstone_Database_M6_50.accdb',
    acceptedExtensions: ['.accdb', '.zip'],
    scenario:
      'به‌عنوان پروژه نهایی فصل ششم (Access)، یک پایگاه داده تمام‌عیار تجاری یا آموزشی حداقل با ۴ جدول نرمال، روابط 1:N و M:N، پرس‌وجوهای تحلیلی، فرم Main+Subform، منوی Navigation و گزارش چاپی بسازید.',
    instructions: [
      'حداقل ۴ جدول نرمال 3NF با Primary Keyهای صحیح، Field Size بهینه، Input Mask و Validation Rule بسازید و هر جدول حداقل ۵ رکورد مرتبط داشته باشد.',
      'تمام روابط را با Enforce Referential Integrity پیاده‌سازی کنید (شامل یک رابطه Many-to-Many با جدول واسط).',
      'حداقل ۳ Query بسازید: یک Multi-Table Query دارای فیلد محاسباتی، یک Totals/Group By Query و یک Parameter Query.',
      'یک Main Form + Subform با دکمه‌های عملیاتی، یک Navigation Form به‌عنوان صفحه شروع، و یک Grouped Report آماده چاپ دارای جمع جزئی/کل و قالب‌بندی شرطی طراحی کنید و فایل را با Compact & Repair ذخیره نمایید.',
    ],
    expectedOutcomeDescription:
      'نرم‌افزار کامل دسکتاپ پایگاه داده در Microsoft Access که تمام سرفصل‌های ICDL را با استاندارد صنعتی پوشش می‌دهد.',
    stepByStepProcedure: [
      'طراحی معماری جداول (ER) روی کاغذ پیش از ساخت در Access.',
      'ایجاد جداول، قواعد اعتبارسنجی، روابط و ورود داده‌های واقعی.',
      'ساخت ۳ Query تخصصی و تست دقیق نتایج.',
      'ساخت فرم فاکتور/ثبت‌نام Subform، گزارش گروه‌بندی‌شده و Navigation Form.',
      'اجرای Compact & Repair و بررسی باز شدن روان فایل.',
    ],
    rubric: [
      { id: 'c1', label: '۴+ جدول نرمال 3NF با اعتبارسنجی و روابط کامل', maxPoints: 30, guidance: 'شامل یک M:N با جدول واسط.' },
      { id: 'c2', label: 'سه Query تخصصی (Join+Calc، Totals، Parameter)', maxPoints: 25, guidance: 'خروجی دقیق بدون خطا.' },
      { id: 'c3', label: 'فرم Main+Subform، دکمه‌ها و منوی Navigation', maxPoints: 25, guidance: 'تجربه کاربری عالی.' },
      { id: 'c4', label: 'گزارش گروه‌بندی‌شده چاپی و Compact & Repair', maxPoints: 20, guidance: 'آماده تحویل واقعی.' },
    ],
  },
];
