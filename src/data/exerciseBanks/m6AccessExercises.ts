import { PracticalExercise } from '../../types/icdl';

export const M6_EXERCISE_BANK: PracticalExercise[] = [
  // ==================== BEGINNER (1–18) ====================
  {
    id: 'ex-m6-1',
    moduleId: 'database',
    level: 'beginner',
    title: 'تمرین ۱: آشنایی با محیط Access و ساخت پایگاه داده خالی اولیه',
    softwareTarget: 'Microsoft Access',
    description:
      'با محیط کاری Microsoft Access، پنل اشیاء (Navigation Pane) و نقش چهار جزء اصلی Table، Query، Form و Report آشنا شوید.',
    requiredSteps: [
      'برنامه Microsoft Access را باز کرده و گزینه Blank Database را انتخاب کنید.',
      'پیش از زدن Create، نام فایل را «Library_Practice.accdb» و مسیر ذخیره را پوشه ICDL_Practice تعیین نمایید.',
      'در محیط بازشده، بخش Navigation Pane در کنار صفحه و نوار تب‌های Create و Database Tools را بررسی کنید.',
      'یک جدول آزمایشی را ببندید و فایل را بدون خطا ذخیره نمایید.',
    ],
    expectedResult:
      'یک فایل پایگاه داده خالی و سالم با پسوند .accdb ذخیره شده در مسیر مشخص.',
    rubric: [
      { id: 'r1', label: 'ایجاد پایگاه داده با نام و مسیر صحیح پیش از Create', maxPoints: 45, guidance: 'پسوند فایل .accdb باشد.' },
      { id: 'r2', label: 'شناسایی پنل Navigation Pane و تب Create', maxPoints: 30, guidance: 'چهار بخش اصلی شناخته شوند.' },
      { id: 'r3', label: 'بستن و ذخیره تمیز بدون جدول اضافی', maxPoints: 25, guidance: 'فایل مجدداً سالم باز شود.' },
    ],
  },
  {
    id: 'ex-m6-2',
    moduleId: 'database',
    level: 'beginner',
    title: 'تمرین ۲: ساخت نخستین جدول در نمای Datasheet View',
    softwareTarget: 'Microsoft Access',
    description:
      'سریع‌ترین روش ساخت جدول و افزودن ستون‌های اولیه را مستقیم در نمای جدولی Datasheet View تمرین کنید.',
    requiredSteps: [
      'از تب Create روی Table کلیک کنید تا یک جدول جدید در Datasheet View باز شود.',
      'روی Click to Add کلیک کرده و به ترتیب فیلدهای Short Text با نام BookTitle و Author بسازید.',
      'یک فیلد Number با نام PublishYear و یک فیلد Currency با نام Price اضافه نمایید.',
      'با Ctrl+S جدول را با نام «tblBooks» ذخیره کرده و ۳ کتاب نمونه ثبت کنید.',
    ],
    expectedResult:
      'جدول tblBooks دارای ۴ فیلد تعریف‌شده با انواع داده مناسب و ۳ رکورد نمونه کامل.',
    rubric: [
      { id: 'r1', label: 'تعریف درست ۴ فیلد با نوع داده مناسب', maxPoints: 40, guidance: 'سال از نوع Number و قیمت Currency باشد.' },
      { id: 'r2', label: 'نام‌گذاری استاندارد جدول (tblBooks)', maxPoints: 30, guidance: 'بدون فاصله و کاراکتر غیرمجاز.' },
      { id: 'r3', label: 'ثبت کامل ۳ رکورد واقعی بدون خطا', maxPoints: 30, guidance: 'تمام سلول‌ها پر باشند.' },
    ],
  },
  {
    id: 'ex-m6-3',
    moduleId: 'database',
    level: 'beginner',
    title: 'تمرین ۳: طراحی حرفه‌ای جدول در نمای Design View',
    softwareTarget: 'Microsoft Access',
    description:
      'در نمای حرفه‌ای Design View ساختار دقیق فیلدهای یک جدول کارکنان را همراه با انتخاب هوشمند نوع داده طراحی کنید.',
    requiredSteps: [
      'از Create > Table Design یک جدول جدید بسازید و نام آن را «tblEmployees» بگذارید.',
      'فیلدهای EmpID (AutoNumber)، FirstName (Short Text)، LastName (Short Text)، HireDate (Date/Time) و Salary (Currency) را وارد نمایید.',
      'نوع داده هر فیلد را دقیق انتخاب کرده و دلیل انتخاب Date/Time برای تاریخ استخدام را بررسی کنید.',
      'جدول را ذخیره کرده و به Datasheet View بروید تا ساختار را مشاهده نمایید.',
    ],
    expectedResult:
      'جدول tblEmployees با طراحی استاندارد و تفکیک صحیح انواع داده‌های متنی، عددی، تاریخ و پولی.',
    rubric: [
      { id: 'r1', label: 'تعریف دقیق فیلدها در نمای Design View', maxPoints: 45, guidance: 'املای انگلیسی نام فیلدها یکدست باشد.' },
      { id: 'r2', label: 'انتخاب کاملاً صحیح Data Type برای هر ۵ فیلد', maxPoints: 35, guidance: 'حقوق Currency و تاریخ استخدام Date/Time.' },
      { id: 'r3', label: 'ذخیره و نمایش سالم در Datasheet View', maxPoints: 20, guidance: 'بدون خطای ناسازگاری.' },
    ],
  },
  {
    id: 'ex-m6-4',
    moduleId: 'database',
    level: 'beginner',
    title: 'تمرین ۴: تعیین کلید اصلی (Primary Key) و جلوگیری از تکرار رکورد',
    softwareTarget: 'Microsoft Access',
    description:
      'اهمیت کلید اصلی را در شناسایی یکتای هر سطر جدول درک کرده و خطای ثبت کلید تکراری را عملاً آزمایش کنید.',
    requiredSteps: [
      'یک جدول به نام «tblProducts» بسازید و فیلد ProductCode (Short Text یا Number) را به عنوان فیلد اول تعریف کنید.',
      'در نمای Design View روی ردیف ProductCode کلیک کرده و دکمه کلید طلایی (Primary Key) را فعال نمایید.',
      'در Datasheet View دو کالا با کد 1001 و 1002 ثبت کنید، سپس سعی کنید یک ردیف سوم دوباره با کد 1001 بسازید.',
      'پیام خطای Duplicate values in the index را مشاهده کرده و کد ردیف سوم را به 1003 اصلاح نمایید.',
    ],
    expectedResult:
      'جدول دارای کلید اصلی فعال که از ثبت دو رکورد با شناسه یکسان جلوگیری می‌کند.',
    rubric: [
      { id: 'r1', label: 'تنظیم صحیح Primary Key روی فیلد یکتا', maxPoints: 40, guidance: 'آیکون کلید کنار ProductCode باشد.' },
      { id: 'r2', label: 'آزمایش عملی جلوگیری از ورود کلید تکراری', maxPoints: 35, guidance: 'درک پیام خطای یکتایی.' },
      { id: 'r3', label: 'ذخیره ۳ رکورد با کدهای متمایز و سالم', maxPoints: 25, guidance: 'کدهای 1001، 1002 و 1003.' },
    ],
  },
  {
    id: 'ex-m6-5',
    moduleId: 'database',
    level: 'beginner',
    title: 'تمرین ۵: تنظیم بهینه Field Size و حفظ صفر ابتدای موبایل و کد ملی',
    softwareTarget: 'Microsoft Access',
    description:
      'از هدر رفتن فضای پایگاه داده با کاهش Field Size جلوگیری کنید و دلیل تعریف شماره موبایل به عنوان Short Text را در عمل ببینید.',
    requiredSteps: [
      'در Design View جدول «tblMembers» فیلدهای NationalCode، Mobile و Province را با نوع Short Text بسازید.',
      'در کادر Field Properties پایین صفحه، Field Size را برای NationalCode روی 10 و برای Mobile روی 11 تنظیم نمایید.',
      'در Datasheet View یک موبایل مثل 09123456789 و یک کد ملی با صفر اول مثل 0012345678 وارد کنید.',
      'تأیید کنید هیچ صفری از ابتدای شماره‌ها حذف نشده است و بیش از 10 کاراکتر در کد ملی پذیرفته نمی‌شود.',
    ],
    expectedResult:
      'جدول بهینه با طول مجاز دقیق برای کد ملی و موبایل همراه با حفظ کامل صفرهای ابتدایی.',
    rubric: [
      { id: 'r1', label: 'انتخاب Short Text (نه Number) برای موبایل و کد ملی', maxPoints: 40, guidance: 'صفر ابتدایی حفظ شود.' },
      { id: 'r2', label: 'تنظیم دقیق Field Size برابر 10 و 11', maxPoints: 35, guidance: 'جلوگیری از ورود کاراکتر اضافی.' },
      { id: 'r3', label: 'ثبت موفق حداقل ۳ رکورد معتبر', maxPoints: 25, guidance: 'بدون بریدگی یا خطا.' },
    ],
  },
  {
    id: 'ex-m6-6',
    moduleId: 'database',
    level: 'beginner',
    title: 'تمرین ۶: درج عنوان فارسی با Caption و راهنمای فیلد در Description',
    softwareTarget: 'Microsoft Access',
    description:
      'نام‌های فنی انگلیسی ستون‌ها را در پشت‌صحنه حفظ کنید، اما به کمک Caption سرستون فارسی خوانا به کاربر نهایی نمایش دهید.',
    requiredSteps: [
      'جدول tblEmployees را در Design View باز کنید.',
      'برای فیلد FirstName ویژگی Caption را «نام» و برای LastName را «نام خانوادگی» تنظیم نمایید.',
      'برای HireDate و Salary به ترتیب Captionهای «تاریخ استخدام» و «حقوق ماهانه» بگذارید و در Description توضیح راهنمای ورود داده بنویسید.',
      'به Datasheet View بروید و نمایش سرستون‌های فارسی را بررسی کنید.',
    ],
    expectedResult:
      'جدولی با ساختار فنی تمیز انگلیسی در Queryها و رابط کاربری کاملاً فارسی و گویا در جدول و فرم‌ها.',
    rubric: [
      { id: 'r1', label: 'حفظ نام انگلیسی فیلدها و افزودن Caption فارسی', maxPoints: 45, guidance: 'نام فیلد اصلی فارسی یا دارای فاصله نشود.' },
      { id: 'r2', label: 'تکمیل Description برای راهنمایی کاربر', maxPoints: 30, guidance: 'در نوار وضعیت پایین نمایش می‌یابد.' },
      { id: 'r3', label: 'نمایش خوانای سرستون‌ها در Datasheet View', maxPoints: 25, guidance: 'بدون بریدگی عبارت‌ها.' },
    ],
  },
  {
    id: 'ex-m6-7',
    moduleId: 'database',
    level: 'beginner',
    title: 'تمرین ۷: جلوگیری از ثبت اطلاعات ناقص با Required و Allow Zero Length',
    softwareTarget: 'Microsoft Access',
    description:
      'فیلدهای حیاتی جدول را اجباری کنید تا هیچ کاربری نتواند یک مشتری یا کارآموز را بدون نام و شماره تماس ثبت نماید.',
    requiredSteps: [
      'در جدول tblMembers برای فیلدهای FullName و Mobile ویژگی Required را روی Yes قرار دهید.',
      'برای همین دو فیلد متنی ویژگی Allow Zero Length را روی No تنظیم نمایید تا رشته خالی پذیرفته نشود.',
      'وارد Datasheet View شوید و تلاش کنید یک رکورد جدید را بدون تایپ FullName ذخیره کنید.',
      'پیام اخطار Access را بررسی کرده و سپس نام را تکمیل و ذخیره نمایید.',
    ],
    expectedResult:
      'کنترل کیفیت داده فعال که از ثبت رکوردهای ناقص یا بی‌نام جلوگیری می‌کند.',
    rubric: [
      { id: 'r1', label: 'تنظیم Required = Yes برای فیلدهای ضروری', maxPoints: 40, guidance: 'حداقل دو فیلد حیاتی.' },
      { id: 'r2', label: 'تنظیم Allow Zero Length = No', maxPoints: 35, guidance: 'عدم پذیرش رشته "".' },
      { id: 'r3', label: 'تست موفق خطای ثبت ناقص و تکمیل رکورد', maxPoints: 25, guidance: 'ذخیره سالم پس از اصلاح.' },
    ],
  },
  {
    id: 'ex-m6-8',
    moduleId: 'database',
    level: 'beginner',
    title: 'تمرین ۸: تعیین مقدار پیش‌فرض (Default Value) برای سرعت ورود داده',
    softwareTarget: 'Microsoft Access',
    description:
      'برای ستون‌هایی که بیشتر اوقات مقدار ثابتی دارند (مثل شهر تهران یا تاریخ امروز)، مقدار پیش‌فرض خودکار تعریف کنید.',
    requiredSteps: [
      'در جدول «tblOrders» در Design View روی فیلد OrderDate کلیک کرده و Default Value را برابر Date() بگذارید.',
      'برای فیلد City مقدار پیش‌فرض «تهران» را داخل کوتیشن ("تهران") ثبت کنید.',
      'برای فیلد Status مقدار پیش‌فرض «در حال بررسی» قرار دهید.',
      'در Datasheet View به سطر جدید بروید و پر شدن خودکار این سه فیلد را بررسی نمایید.',
    ],
    expectedResult:
      'هر رکورد جدید به صورت خودکار دارای تاریخ روز، شهر پیش‌فرض و وضعیت اولیه است.',
    rubric: [
      { id: 'r1', label: 'استفاده دقیق از تابع Date() برای تاریخ پیش‌فرض', maxPoints: 35, guidance: 'تاریخ روز سیستم خودکار درج شود.' },
      { id: 'r2', label: 'ثبت مقادیر متنی پیش‌فرض در کوتیشن انگلیسی', maxPoints: 40, guidance: 'برای شهر و وضعیت.' },
      { id: 'r3', label: 'آزمایش درج یک رکورد جدید در Datasheet View', maxPoints: 25, guidance: 'امکان تغییر دستی مقدار نیز باقی بماند.' },
    ],
  },
  {
    id: 'ex-m6-9',
    moduleId: 'database',
    level: 'beginner',
    title: 'تمرین ۹: ورود، ویرایش و حذف رکوردها و درک ذخیره خودکار رکورد',
    softwareTarget: 'Microsoft Access',
    description:
      'با رفتار ویژه Access در ذخیره آنی هر رکورد هنگام ترک سطر و مفهوم آیکون‌های مداد و فلش در نوار کناری آشنا شوید.',
    requiredSteps: [
      'یک جدول با ۵ رکورد آماده را در Datasheet View باز کنید.',
      'شروع به ویرایش یک سلول کنید و به ظاهر شدن آیکون مداد (Pencil) در ستون انتخابگر سطر توجه نمایید.',
      'با زدن Shift+Enter یا رفتن به سطر بعدی، رکورد را ذخیره کنید و ببینید مداد ناپدید می‌شود.',
      'یکی از رکوردهای آزمایشی را با کلیک روی انتخابگر سمت چپ آن انتخاب و با کلید Delete به طور کامل حذف کنید.',
    ],
    expectedResult:
      'تسلط کامل بر چرخه افزودن، ویرایش و حذف ایمن رکوردها در نمای Datasheet.',
    rubric: [
      { id: 'r1', label: 'ویرایش صحیح مقادیر و درک حالت مداد (Dirty Record)', maxPoints: 35, guidance: 'ثبت بدون نیاز به Ctrl+S.' },
      { id: 'r2', label: 'حذف دقیق یک رکورد کامل با تأیید پیام هشدار', maxPoints: 40, guidance: 'حذف برگشت‌ناپذیر است.' },
      { id: 'r3', label: 'سلامت ۴ رکورد باقی‌مانده در جدول', maxPoints: 25, guidance: 'بدون رکورد خالی.' },
    ],
  },
  {
    id: 'ex-m6-10',
    moduleId: 'database',
    level: 'beginner',
    title: 'تمرین ۱۰: کار با نوع داده Yes/No (چک‌باکس) و Long Text',
    softwareTarget: 'Microsoft Access',
    description:
      'وضعیت‌های دوتایی (مثل تسویه‌شده/نشده یا فعال/غیرفعال) را با کادر تیک Yes/No و توضیحات بلند را با Long Text پیاده‌سازی کنید.',
    requiredSteps: [
      'در جدول tblMembers دو فیلد جدید اضافه کنید: IsActive با نوع Yes/No و Notes با نوع Long Text.',
      'در Design View برای فیلد IsActive مقدار Default Value را روی Yes بگذارید.',
      'در Datasheet View تیک برخی اعضا را فعال و برخی را غیرفعال کنید و برای دو عضو یادداشت چندجمله‌ای بنویسید.',
      'جدول را ذخیره و رفتار مرتب‌سازی روی ستون Yes/No را بررسی نمایید.',
    ],
    expectedResult:
      'جدولی با چک‌باکس تمیز برای وضعیت فعالیت و فضای نامحدود برای توضیحات تکمیلی اعضا.',
    rubric: [
      { id: 'r1', label: 'تعریف درست نوع داده Yes/No و مقدار پیش‌فرض', maxPoints: 40, guidance: 'به صورت کادر تیک نمایش یابد.' },
      { id: 'r2', label: 'استفاده از Long Text برای یادداشت‌های چندخطی', maxPoints: 35, guidance: 'محدود به 255 کاراکتر نباشد.' },
      { id: 'r3', label: 'ثبت داده‌های متنوع روی حداقل ۴ رکورد', maxPoints: 25, guidance: 'هم تیک‌دار و هم بدون تیک.' },
    ],
  },
  {
    id: 'ex-m6-11',
    moduleId: 'database',
    level: 'beginner',
    title: 'تمرین ۱۱: مرتب‌سازی و فیلتر سریع رکوردها (Filter by Selection)',
    softwareTarget: 'Microsoft Access',
    description:
      'بدون نوشتن کوئری، سریع‌ترین روش یافتن رکوردهای یک شهر یا مبلغ مشخص را مستقیم در جدول با ابزارهای Filter و Sort اجرا کنید.',
    requiredSteps: [
      'فایل جدول مشتریان دارای حداقل ۸ رکورد را باز کنید.',
      'روی ستون مبلغ یا حقوق کلیک کرده و Sort Largest to Smallest بزنید.',
      'در ستون شهر روی کلمه «تهران» کلیک کرده و از تب Home > Filter > Selection گزینه Equals "تهران" را انتخاب نمایید.',
      'سپس با دکمه Toggle Filter فیلتر را خاموش/روشن کنید و در پایان با Clear All Filters همه رکوردها را برگردانید.',
    ],
    expectedResult:
      'مهارت در فیلترکردن لحظه‌ای رکوردها و بازگرداندن جدول به حالت اولیه بدون حذف داده.',
    rubric: [
      { id: 'r1', label: 'اجرای صحیح مرتب‌سازی نزولی عددی', maxPoints: 30, guidance: 'بزرگ‌ترین مقدار در ردیف اول.' },
      { id: 'r2', label: 'فیلتر سریع با Selection و تست Toggle Filter', maxPoints: 45, guidance: 'فقط رکوردهای تهران دیده شوند.' },
      { id: 'r3', label: 'پاک‌سازی صحیح فیلتر و حفظ همه داده‌ها', maxPoints: 25, guidance: 'هیچ رکوردی حذف نشده باشد.' },
    ],
  },
  {
    id: 'ex-m6-12',
    moduleId: 'database',
    level: 'beginner',
    title: 'تمرین ۱۲: سفارشی‌سازی ظاهر Datasheet (عرض ستون، Freeze و Hide Fields)',
    softwareTarget: 'Microsoft Access',
    description:
      'نمای جدولی پرستون را با ثابت‌کردن ستون نام و پنهان‌کردن موقت ستون‌های فرعی بسیار خواناتر کنید.',
    requiredSteps: [
      'یک جدول با حداقل ۶ ستون در Datasheet View باز کنید.',
      'روی مرز بین سرستون‌ها دوبار کلیک کنید تا عرض تمام ستون‌ها خودکار متناسب شود.',
      'روی ستون FullName کلیک راست کرده و Freeze Fields را بزنید تا همیشه در کنار صفحه ثابت بماند.',
      'یکی از ستون‌های غیرضروری را Hide Fields کنید، سپس با راست‌کلیک روی سرستون‌ها و Unhide Fields دوباره آن را ظاهر نمایید.',
    ],
    expectedResult:
      'نمای جدولی کاملاً خوانا با ستون کلیدی ثابت‌شده و آشنایی با پنهان/آشکارسازی ستون‌ها.',
    rubric: [
      { id: 'r1', label: 'تنظیم دقیق عرض ستون‌ها بدون بریدگی متن', maxPoints: 30, guidance: 'همه عناوین کامل دیده شوند.' },
      { id: 'r2', label: 'اعمال Freeze Fields روی ستون نام', maxPoints: 40, guidance: 'ستون هنگام اسکرول ثابت بماند.' },
      { id: 'r3', label: 'آزمایش صحیح Hide و Unhide ستون‌ها', maxPoints: 30, guidance: 'داده‌ها حفظ شوند.' },
    ],
  },
  {
    id: 'ex-m6-13',
    moduleId: 'database',
    level: 'beginner',
    title: 'تمرین ۱۳: جست‌وجو و جایگزینی دقیق با Find & Replace',
    softwareTarget: 'Microsoft Access',
    description:
      'با ابزار Find & Replace در یک ستون مشخص خطاهای تایپی نام شهرها یا پیشوندها را یک‌باره اصلاح کنید.',
    requiredSteps: [
      'یک جدول دارای نام چند شهر (که نام یکی از آن‌ها به دو صورت غلط و درست تایپ شده) باز کنید.',
      'مکان‌نما را داخل ستون «شهر» قرار دهید و Ctrl+F (یا Ctrl+H) بزنید.',
      'مطمئن شوید گزینه Look in روی Current field قرار دارد تا بقیه ستون‌ها دست‌نخورده بمانند.',
      'عبارت اشتباه را با عبارت صحیح با Replace All جایگزین کرده و نتیجه را ذخیره نمایید.',
    ],
    expectedResult:
      'اصلاح یکپارچه ستون هدف بدون هیچ تغییر ناخواسته‌ای در سایر فیلدهای جدول.',
    rubric: [
      { id: 'r1', label: 'محدودکردن جست‌وجو به ستون جاری (Current field)', maxPoints: 40, guidance: 'سایر ستون‌ها تغییر نکنند.' },
      { id: 'r2', label: 'جایگزینی یکدست با Replace All', maxPoints: 35, guidance: 'همه موارد غلط اصلاح شوند.' },
      { id: 'r3', label: 'بررسی نهایی داده‌های جدول', maxPoints: 25, guidance: 'یکپارچگی متنی کامل.' },
    ],
  },
  {
    id: 'ex-m6-14',
    moduleId: 'database',
    level: 'beginner',
    title: 'تمرین ۱۴: ورود داده از فایل Excel یا CSV با Import Wizard',
    softwareTarget: 'Microsoft Access',
    description:
      'داده‌های موجود در فایل CSV یا Excel را بدون تایپ مجدد مستقیم به یک جدول جدید در Microsoft Access وارد کنید.',
    requiredSteps: [
      'فایل نمونه students_import.csv را دانلود کنید.',
      'در Access از مسیر External Data > New Data Source > From File > Text File فایل CSV را انتخاب نمایید.',
      'گزینه Delimited با جداکننده Comma و تیک First Row Contains Field Names را فعال کنید.',
      'نام جدول مقصد را «tblStudents» بگذارید، کلید اصلی AutoNumber را با ویزارد بسازید و Import را تمام نمایید.',
    ],
    sampleFile: {
      fileName: 'students_import.csv',
      mimeType: 'text/csv;charset=utf-8',
      description: 'فهرست خام کارآموزان برای Import مستقیم در Access',
      content: '\uFEFFFullName,Course,City,Score\nمریم حسینی,ICDL,تهران,92\nامیر نوری,Excel,شیراز,85\nسارا محمدی,Access,اصفهان,96\nرضا کریمی,Word,مشهد,78\nنگار رضایی,PowerPoint,تبریز,89\n',
    },
    expectedResult:
      'جدول tblStudents شامل تمام ۵ رکورد واردشده از فایل CSV همراه با کلید اصلی یکتا.',
    rubric: [
      { id: 'r1', label: 'انتخاب صحیح First Row Contains Field Names', maxPoints: 35, guidance: 'سرستون‌ها به عنوان رکورد اول وارد نشوند.' },
      { id: 'r2', label: 'تفکیک درست ستون‌ها با جداکننده Comma و UTF-8', maxPoints: 40, guidance: 'حروف فارسی کاملاً خوانا باشند.' },
      { id: 'r3', label: 'تعیین کلید اصلی و نام‌گذاری tblStudents', maxPoints: 25, guidance: 'تمام ۵ رکورد کامل باشند.' },
    ],
  },
  {
    id: 'ex-m6-15',
    moduleId: 'database',
    level: 'beginner',
    title: 'تمرین ۱۵: خروجی‌گرفتن (Export) از جدول به Excel و PDF',
    softwareTarget: 'Microsoft Access',
    description:
      'اطلاعات استخراج‌شده از پایگاه داده را در قالب فایل Excel قابل تحلیل و سند PDF قابل چاپ خروجی بگیرید.',
    requiredSteps: [
      'جدول tblStudents را در Navigation Pane انتخاب کنید.',
      'از مسیر External Data > Export > Excel با تیک Export data with formatting and layout خروجی «Students_Export.xlsx» بگیرید.',
      'مجدداً از External Data > PDF or XPS یک نسخه PDF به نام «Students_List.pdf» بسازید.',
      'هر دو فایل خروجی را باز کرده و صحت خوانایی متون فارسی را بررسی نمایید.',
    ],
    expectedResult:
      'دو فایل سالم Excel و PDF منطبق با محتوای جدول پایگاه داده Access.',
    rubric: [
      { id: 'r1', label: 'خروجی سالم با قالب‌بندی به فرمت .xlsx', maxPoints: 40, guidance: 'فایل در Excel کامل باز شود.' },
      { id: 'r2', label: 'خروجی چاپی تمیز به فرمت .pdf', maxPoints: 40, guidance: 'ستون‌ها خوانا و بدون بریدگی باشند.' },
      { id: 'r3', label: 'صحت کدگذاری فارسی در هر دو خروجی', maxPoints: 20, guidance: 'بدون کاراکتر ناخوانا.' },
    ],
  },
  {
    id: 'ex-m6-16',
    moduleId: 'database',
    level: 'beginner',
    title: 'تمرین ۱۶: ساخت پرس‌وجوی ساده انتخابی با Query Wizard',
    softwareTarget: 'Microsoft Access',
    description:
      'با استفاده از Simple Query Wizard تنها ستون‌های موردنیاز از یک جدول را انتخاب کرده و به عنوان پرس‌وجوی ذخیره‌شده نگه دارید.',
    requiredSteps: [
      'از تب Create روی Query Wizard کلیک کرده و Simple Query Wizard را انتخاب کنید.',
      'جدول tblStudents را برگزینید و فقط فیلدهای FullName، Course و Score را به لیست Selected Fields منتقل نمایید.',
      'نام پرس‌وجو را «qryStudentScores» بگذارید و Finish را بزنید.',
      'در نمای Datasheet تغییر یکی از نمرات در جدول اصلی را بررسی کرده و ببینید در Query نیز فوری به‌روز می‌شود.',
    ],
    expectedResult:
      'پرس‌وجوی انتخابی پویا که فقط ۳ ستون کلیدی را از جدول اصلی نمایش می‌دهد.',
    rubric: [
      { id: 'r1', label: 'ساخت موفق پرس‌وجو با Simple Query Wizard', maxPoints: 40, guidance: 'نام آن qryStudentScores باشد.' },
      { id: 'r2', label: 'انتخاب دقیق تنها ۳ فیلد موردنظر', maxPoints: 35, guidance: 'ستون‌های اضافی نمایش داده نشوند.' },
      { id: 'r3', label: 'درک پویایی اتصال Query به Table', maxPoints: 25, guidance: 'تغییر در جدول در Query بازتاب یابد.' },
    ],
  },
  {
    id: 'ex-m6-17',
    moduleId: 'database',
    level: 'beginner',
    title: 'تمرین ۱۷: ساخت فرم سریع ورود داده با ابزار Form',
    softwareTarget: 'Microsoft Access',
    description:
      'یک فرم کاربرپسند بسازید تا کاربر بدون دیدن نمای شلوغ جدولی، رکوردها را یکی‌یکی وارد و مرور کند.',
    requiredSteps: [
      'جدول tblStudents را در Navigation Pane انتخاب کرده و روی Create > Form کلیک کنید.',
      'با نوار پیمایش پایین فرم (Record Navigation Bar) بین رکوردهای اول تا آخر جابه‌جا شوید.',
      'روی دکمه New (blank) Record کلیک کرده و یک دانشجوی ششم را از طریق فرم ثبت نمایید.',
      'فرم را با نام «frmStudents» ذخیره کرده و اضافه شدن رکورد در جدول اصلی را تأیید کنید.',
    ],
    expectedResult:
      'فرم استاندارد frmStudents که مستقیماً به جدول متصل است و یک رکورد جدید را با موفقیت ثبت کرده است.',
    rubric: [
      { id: 'r1', label: 'ایجاد و ذخیره صحیح فرم با نام frmStudents', maxPoints: 35, guidance: 'تمام فیلدهای جدول روی فرم باشند.' },
      { id: 'r2', label: 'ثبت موفق یک رکورد جدید از طریق فرم', maxPoints: 40, guidance: 'رکورد در tblStudents دیده شود.' },
      { id: 'r3', label: 'تسلط بر دکمه‌های پیمایش رکوردها', maxPoints: 25, guidance: 'جابه‌جایی روان بین رکوردها.' },
    ],
  },
  {
    id: 'ex-m6-18',
    moduleId: 'database',
    level: 'beginner',
    title: 'تمرین ۱۸: تولید گزارش چاپی ساده با Report Wizard',
    softwareTarget: 'Microsoft Access',
    description:
      'داده‌های جدول یا پرس‌وجو را به یک گزارش شکیل آماده چاپ تبدیل کرده و در نمای Print Preview کنترل کنید.',
    requiredSteps: [
      'از Create > Report Wizard جدول tblStudents (یا پرس‌وجوی qryStudentScores) را انتخاب نمایید.',
      'مرتب‌سازی (Sort) گزارش را بر اساس فیلد FullName به صورت Ascending تنظیم کنید.',
      'طرح Tabular و جهت Portrait را برگزینید و نام گزارش را «rptStudentList» بگذارید.',
      'گزارش را در نمای Print Preview باز کرده و مطمئن شوید هیچ فیلدی از حاشیه صفحه بیرون نزده است.',
    ],
    expectedResult:
      'گزارش مرتب و آماده چاپ rptStudentList همراه با تاریخ و شماره صفحه خودکار در پایین برگه.',
    rubric: [
      { id: 'r1', label: 'ساخت موفق گزارش با Report Wizard و نام rptStudentList', maxPoints: 35, guidance: 'مرتب‌سازی الفبایی اعمال شود.' },
      { id: 'r2', label: 'بررسی تمیزی برگه در Print Preview', maxPoints: 40, guidance: 'بدون خطای ### یا بریدگی متن.' },
      { id: 'r3', label: 'ذخیره و آمادگی برای چاپ/PDF', maxPoints: 25, guidance: 'ظاهر منظم و رسمی.' },
    ],
  },

  // ==================== INTERMEDIATE (19–35) ====================
  {
    id: 'ex-m6-19',
    moduleId: 'database',
    level: 'intermediate',
    title: 'تمرین ۱۹: تعریف قانون اعتبارسنجی (Validation Rule و Validation Text)',
    softwareTarget: 'Microsoft Access',
    description:
      'با تعریف قوانین منطقی روی فیلد نمره و سن، از ورود مقادیر غیرواقعی (مثل نمره 150 یا سن منفی) جلوگیری کنید.',
    requiredSteps: [
      'در Design View جدول tblStudents روی فیلد Score کلیک کنید.',
      'ویژگی Validation Rule را برابر >=0 And <=100 (یا Between 0 And 100) تنظیم نمایید.',
      'در Validation Text پیام فارسی «نمره باید عددی بین ۰ تا ۱۰۰ باشد» را تایپ کنید.',
      'در Datasheet View عدد 120 را امتحان کرده و نمایش دقیق پیام فارسی خود را تأیید نمایید.',
    ],
    expectedResult:
      'قانون اعتبارسنجی فعال که هر عدد خارج از بازه ۰ تا ۱۰۰ را با پیام فارسی شفاف رد می‌کند.',
    rubric: [
      { id: 'r1', label: 'نگارش دقیق عبارت شرطی در Validation Rule', maxPoints: 45, guidance: 'اعداد مرزی 0 و 100 پذیرفته شوند.' },
      { id: 'r2', label: 'نوشتن پیام فارسی روشن در Validation Text', maxPoints: 30, guidance: 'به‌جای پیام فنی انگلیسی ظاهر شود.' },
      { id: 'r3', label: 'تست موفق رد مقدار غیرمجاز 120', maxPoints: 25, guidance: 'اصلاح به مقدار صحیح ممکن باشد.' },
    ],
  },
  {
    id: 'ex-m6-20',
    moduleId: 'database',
    level: 'intermediate',
    title: 'تمرین ۲۰: ساخت الگوی ورودی استاندارد با Input Mask',
    softwareTarget: 'Microsoft Access',
    description:
      'با استفاده از Input Mask، قالب ورود کد ملی، شماره موبایل و کد پستی را به صورت خودکار و خطاناپذیر راهنمایی کنید.',
    requiredSteps: [
      'در Design View جدول tblMembers روی فیلد Mobile کلیک کنید.',
      'ویژگی Input Mask را روی 0900-000-0000 یا با Input Mask Wizard روی قالب 11 رقمی عددی قرار دهید.',
      'برای فیلد PostalCode الگوی 00000-00000 را تنظیم کرده و گزینه ذخیره با یا بدون خط تیره را بررسی نمایید.',
      'در Datasheet View تلاش کنید حرف الفبا در فیلد موبایل تایپ نمایید و ببینید برنامه اجازه نمی‌دهد.',
    ],
    expectedResult:
      'فیلدهای کدپستی و موبایل دارای الگوی تایپ خودکار که فقط ارقام مجاز و طول دقیق را می‌پذیرند.',
    rubric: [
      { id: 'r1', label: 'تعریف صحیح Input Mask با کاراکتر 0 برای ارقام اجباری', maxPoints: 45, guidance: 'حروف الفبا پذیرفته نشوند.' },
      { id: 'r2', label: 'اجرای دقیق الگو روی دو فیلد مختلف', maxPoints: 35, guidance: 'موبایل و کد پستی.' },
      { id: 'r3', label: 'ثبت موفق حداقل ۲ رکورد منطبق با الگو', maxPoints: 20, guidance: 'ظاهر استاندارد و منظم.' },
    ],
  },
  {
    id: 'ex-m6-21',
    moduleId: 'database',
    level: 'intermediate',
    title: 'تمرین ۲۱: ساخت لیست کشویی ثابت با Lookup Wizard',
    softwareTarget: 'Microsoft Access',
    description:
      'برای جلوگیری از غلط‌های املایی در نام واحد یا مدرک تحصیلی، یک منوی کشویی انتخابی داخل جدول بسازید.',
    requiredSteps: [
      'در Design View جدول tblEmployees یک فیلد جدید به نام Department اضافه کرده و نوع داده آن را Lookup Wizard انتخاب کنید.',
      'گزینه I will type in the values that I want را بزنید.',
      'مقادیر «فروش»، «مالی»، «فنی»، «آموزش» و «اداری» را در ستون وارد نمایید.',
      'تیک Limit To List را فعال کنید تا کاربر نتواند متن متفرقه تایپ کند و در Datasheet View تست نمایید.',
    ],
    expectedResult:
      'فیلد Department دارای منوی کشویی واقعی با مقادیر یکدست و محدود به لیست مجاز.',
    rubric: [
      { id: 'r1', label: 'ساخت صحیح Combo Box با Lookup Wizard', maxPoints: 40, guidance: 'در نمای Datasheet پیکان کشویی دیده شود.' },
      { id: 'r2', label: 'ورود کامل ۵ واحد سازمانی بدون خطای املایی', maxPoints: 30, guidance: 'لیست فارسی مرتب باشد.' },
      { id: 'r3', label: 'فعال‌سازی Limit To List و تست رد مقدار متفرقه', maxPoints: 30, guidance: 'داده یکدست باقی بماند.' },
    ],
  },
  {
    id: 'ex-m6-22',
    moduleId: 'database',
    level: 'intermediate',
    title: 'تمرین ۲۲: تعریف Lookup از جدول مرجع (استان‌ها و شهرها)',
    softwareTarget: 'Microsoft Access',
    description:
      'به جای تایپ دستی نام شهر در جدول مشتریان، لیست کشویی آن را مستقیماً به جدول مرجع tblCities متصل کنید.',
    requiredSteps: [
      'جدول مرجع «tblCities» با دو فیلد CityID (AutoNumber/PK) و CityName (Short Text) بسازید و ۵ شهر ثبت نمایید.',
      'در tblMembers فیلد جدید CityID را با نوع Lookup Wizard بسازید و گزینه اول (Look up values from another table) را بزنید.',
      'جدول tblCities را انتخاب کرده و CityName را به لیست نمایشی اضافه کنید (با پنهان‌کردن ستون کلید).',
      'در Datasheet View نام شهر را از منوی کشویی انتخاب کرده و ذخیره کنید.',
    ],
    expectedResult:
      'اتصال پویا بین جدول اعضا و جدول مرجع شهرها بدون تکرار و غلط املایی نام شهر.',
    rubric: [
      { id: 'r1', label: 'ایجاد جدول مرجع tblCities با ۵ رکورد معتبر', maxPoints: 30, guidance: 'دارای Primary Key باشد.' },
      { id: 'r2', label: 'اتصال صحیح Lookup Wizard به tblCities', maxPoints: 45, guidance: 'نمایش نام شهر به جای عدد شناسه.' },
      { id: 'r3', label: 'ثبت موفق شهر برای رکوردهای جدول اعضا', maxPoints: 25, guidance: 'بدون خطای ناسازگاری نوع داده.' },
    ],
  },
  {
    id: 'ex-m6-23',
    moduleId: 'database',
    level: 'intermediate',
    title: 'تمرین ۲۳: شاخص‌گذاری (Indexed) و جلوگیری از کد ملی تکراری',
    softwareTarget: 'Microsoft Access',
    description:
      'سرعت جست‌وجو روی فیلدهای کلیدی را بالا ببرید و روی فیلدی که کلید اصلی نیست نیز شرط عدم تکرار اعمال کنید.',
    requiredSteps: [
      'در Design View جدول tblMembers فیلد NationalCode (که کلید اصلی نیست) را انتخاب نمایید.',
      'ویژگی Indexed را روی Yes (No Duplicates) تنظیم کنید.',
      'روی فیلد LastName گزینه Indexed را روی Yes (Duplicates OK) بگذارید تا جست‌وجو و مرتب‌سازی آن سریع‌تر شود.',
      'در Datasheet View سعی کنید یک کد ملی تکراری ثبت کرده و مسدودشدن آن را آزمایش نمایید.',
    ],
    expectedResult:
      'تنظیم دقیق شاخص‌گذاری یکتا برای کد ملی و شاخص‌گذاری دارای تکرار مجاز برای نام خانوادگی.',
    rubric: [
      { id: 'r1', label: 'تنظیم Indexed = Yes (No Duplicates) برای کد ملی', maxPoints: 45, guidance: 'کد ملی تکراری رد شود.' },
      { id: 'r2', label: 'تنظیم Indexed = Yes (Duplicates OK) برای نام خانوادگی', maxPoints: 30, guidance: 'دو نفر با فامیلی یکسان مجاز باشند.' },
      { id: 'r3', label: 'آزمایش موفق خطای تکرار در Datasheet View', maxPoints: 25, guidance: 'داده سالم حفظ شود.' },
    ],
  },
  {
    id: 'ex-m6-24',
    moduleId: 'database',
    level: 'intermediate',
    title: 'تمرین ۲۴: قالب‌بندی نمایش اعداد، تاریخ و متن با Format',
    softwareTarget: 'Microsoft Access',
    description:
      'ظاهر نمایشی تاریخ‌ها، مبالغ و کدهای انگلیسی را بدون دستکاری مقدار ذخیره شده با ویژگی Format یکدست کنید.',
    requiredSteps: [
      'در Design View جدول tblOrders روی فیلد OrderDate ویژگی Format را روی yyyy/mm/dd یا Short Date تنظیم نمایید.',
      'روی فیلد Amount قالب #,##0 یا Standard با Decimal Places برابر 0 قرار دهید.',
      'در جدول tblProducts روی یک فیلد کد انگلیسی علامت > در Format بگذارید تا حروف همیشه بزرگ نمایش داده شوند.',
      'در Datasheet View ظاهر تمیز تاریخ‌ها، مبالغ هزارگان و کدهای بزرگ را تأیید کنید.',
    ],
    expectedResult:
      'نمایش کاملاً حرفه‌ای و یکنواخت تاریخ، ارقام پولی و کدهای محصول در جدول و گزارش‌ها.',
    rubric: [
      { id: 'r1', label: 'قالب‌بندی استاندارد تاریخ و اعداد با 0 رقم اعشار', maxPoints: 40, guidance: 'جداکننده هزارگان دیده شود.' },
      { id: 'r2', label: 'استفاده صحیح از نماد > برای نمایش حروف بزرگ', maxPoints: 35, guidance: 'حتی در صورت تایپ با حروف کوچک.' },
      { id: 'r3', label: 'ذخیره و بررسی نتیجه در Datasheet View', maxPoints: 25, guidance: 'داده‌ها خوانا و منظم.' },
    ],
  },
  {
    id: 'ex-m6-25',
    moduleId: 'database',
    level: 'intermediate',
    title: 'تمرین ۲۵: آماده‌سازی دو جدول نرمال‌شده با کلید خارجی (Foreign Key)',
    softwareTarget: 'Microsoft Access',
    description:
      'به جای ثبت تکراری نام و تلفن دانشجو در هر سطر ثبت‌نام، داده‌ها را به دو جدول نرمال‌شده متصل با کلید خارجی تفکیک کنید.',
    requiredSteps: [
      'یک جدول «tblTrainees» با TraineeID (AutoNumber/PK)، FullName و Phone بسازید.',
      'جدول دوم «tblEnrollments» را با EnrollID (AutoNumber/PK)، TraineeID (Number / Long Integer)، CourseTitle و EnrollDate ایجاد کنید.',
      'مطمئن شوید نوع داده TraineeID در جدول دوم دقیقاً Number > Long Integer (هم‌نوع با AutoNumber جدول اول) است.',
      '۳ دانشجو در جدول اول و ۵ ثبت‌نام مرتبط در جدول دوم درج نمایید.',
    ],
    expectedResult:
      'ساختار پایگاه داده نرمال‌شده دو جدولی بدون افزونگی داده، آماده برقراری رابطه رسمی.',
    rubric: [
      { id: 'r1', label: 'تفکیک درست فیلدها بین دو جدول بدون تکرار نام/تلفن', maxPoints: 40, guidance: 'هر جدول یک موجودیت مستقل باشد.' },
      { id: 'r2', label: 'هم‌نوع‌سازی دقیق AutoNumber و Number (Long Integer)', maxPoints: 40, guidance: 'پیش‌نیاز اصلی رابطه سالم.' },
      { id: 'r3', label: 'ثبت داده‌های منطبق در هر دو جدول', maxPoints: 20, guidance: 'هیچ شناسه نامعتبری ثبت نشود.' },
    ],
  },
  {
    id: 'ex-m6-26',
    moduleId: 'database',
    level: 'intermediate',
    title: 'تمرین ۲۶: برقراری رابطه یک‌به‌چند (One-to-Many) در Relationships',
    softwareTarget: 'Microsoft Access',
    description:
      'دو جدول نرمال‌شده tblTrainees و tblEnrollments را در پنجره گرافیکی Relationships به هم متصل کنید.',
    requiredSteps: [
      'پیش از باز کردن پنجره Relationships، تمام جدول‌های باز را ببندید.',
      'از مسیر Database Tools > Relationships هر دو جدول tblTrainees و tblEnrollments را اضافه نمایید.',
      'فیلد TraineeID (کلید اصلی) از tblTrainees را بکشید و دقیقاً روی TraineeID (کلید خارجی) در tblEnrollments رها کنید.',
      'نوع رابطه One-To-Many را تأیید کرده و روی Save پنجره Relationships کلیک نمایید.',
    ],
    expectedResult:
      'نمایش خط رابطه سالم یک‌به‌چند (نماد 1 در سمت دانشجو و ∞ در سمت ثبت‌نام) در پنجره Relationships.',
    rubric: [
      { id: 'r1', label: 'بستن جدول‌ها پیش از ایجاد رابطه و افزودن درست هر دو', maxPoints: 25, guidance: 'خطای قفل جدول رخ ندهد.' },
      { id: 'r2', label: 'اتصال دقیق کلید اصلی به کلید خارجی هم‌نام', maxPoints: 45, guidance: 'نوع رابطه One-To-Many شود.' },
      { id: 'r3', label: 'ذخیره تمیز چیدمان پنجره Relationships', maxPoints: 30, guidance: 'پس از بستن و بازکردن باقی بماند.' },
    ],
  },
  {
    id: 'ex-m6-27',
    moduleId: 'database',
    level: 'intermediate',
    title: 'تمرین ۲۷: فعال‌سازی Enforce Referential Integrity و تست خطای رکورد یتیم',
    softwareTarget: 'Microsoft Access',
    description:
      'یکپارچگی ارجاعی را روشن کنید تا Access جلوی ثبت سفارش یا ثبت‌نام برای شناسه‌ای که در جدول اصلی وجود ندارد را بگیرد.',
    requiredSteps: [
      'در پنجره Relationships روی خط رابطه دو جدول دوبار کلیک کنید.',
      'تیک گزینه Enforce Referential Integrity را بزنید و OK کنید (علامت 1 و ∞ باید ظاهر شود).',
      'جدول tblEnrollments را باز کنید و سعی کنید رکوردی با TraineeID ناموجود (مثلاً 999) وارد نمایید.',
      'پیام خطای «a related record is required» را بررسی کرده و شناسه را به یک مقدار معتبر اصلاح کنید.',
    ],
    expectedResult:
      'قفل یکپارچگی ارجاعی کاملاً فعال است و از ایجاد رکورد یتیم (Orphan Record) جلوگیری می‌کند.',
    rubric: [
      { id: 'r1', label: 'فعال‌سازی موفق Enforce Referential Integrity', maxPoints: 45, guidance: 'نمادهای 1 و ∞ روی خط رابطه ظاهر شوند.' },
      { id: 'r2', label: 'تست عملی مسدود شدن شناسه ناموجود 999', maxPoints: 35, guidance: 'تایید عملکرد صحیح قفل.' },
      { id: 'r3', label: 'ثبت رکورد جایگزین معتبر بدون خطا', maxPoints: 20, guidance: 'یکپارچگی کامل حفظ شود.' },
    ],
  },
  {
    id: 'ex-m6-28',
    moduleId: 'database',
    level: 'intermediate',
    title: 'تمرین ۲۸: بررسی Cascade Update و Cascade Delete در روابط',
    softwareTarget: 'Microsoft Access',
    description:
      'تأثیر به‌روزرسانی آبشاری و حذف آبشاری رکوردهای وابسته را با احتیاط در یک پایگاه داده تمرینی آزمایش کنید.',
    requiredSteps: [
      'یک کپی پشتیبان از پایگاه داده تمرینی تهیه کنید تا روی داده اصلی آزمایش نشود.',
      'در پنجره Relationships گزینه Edit Relationship را باز کرده و تیک Cascade Update Related Fields و Cascade Delete Related Records را بزنید.',
      'در یک جفت جدول دارای کلید اصلی دستی (نه AutoNumber)، شناسه والد را تغییر دهید و تغییر خودکار در جدول فرزند را ببینید.',
      'یک والد تستی را حذف کرده و هشدار حذف رکوردهای مرتبط در جدول فرزند را بررسی نمایید.',
    ],
    expectedResult:
      'درک دقیق عملکرد و ریسک Cascade Delete برای تصمیم‌گیری حرفه‌ای در پایگاه‌های داده واقعی.',
    rubric: [
      { id: 'r1', label: 'فعال‌سازی درست گزینه‌های Cascade در Edit Relationship', maxPoints: 35, guidance: 'پس از Referential Integrity فعال شوند.' },
      { id: 'r2', label: 'مشاهده عملی به‌روزرسانی و حذف آبشاری در جدول فرزند', maxPoints: 45, guidance: 'هر دو حالت تست شوند.' },
      { id: 'r3', label: 'رعایت احتیاط و تهیه نسخه پشتیبان پیش از آزمایش', maxPoints: 20, guidance: 'عدم از دست رفتن داده‌های اصلی.' },
    ],
  },
  {
    id: 'ex-m6-29',
    moduleId: 'database',
    level: 'intermediate',
    title: 'تمرین ۲۹: طراحی Query چندجدولی در نمای Query Design View',
    softwareTarget: 'Microsoft Access',
    description:
      'نام دانشجو را از جدول اول و عنوان دوره و تاریخ ثبت‌نام را از جدول دوم در یک نمای یکپارچه Query ترکیب کنید.',
    requiredSteps: [
      'از تب Create وارد Query Design شوید و هر دو جدول tblTrainees و tblEnrollments را اضافه نمایید.',
      'مطمئن شوید خط رابطه بین دو جدول به طور خودکار در بالای صفحه دیده می‌شود.',
      'فیلدهای FullName و Phone را از جدول اول و CourseTitle و EnrollDate را از جدول دوم به گرید پایین اضافه کنید.',
      'مرتب‌سازی (Sort) را روی EnrollDate نزولی (Descending) بگذارید، Run (!) بزنید و با نام «qryEnrollReport» ذخیره کنید.',
    ],
    expectedResult:
      'پرس‌وجوی چندجدولی تمیز که داده‌های مرتبط از دو جدول را به ترتیب جدیدترین ثبت‌نام نمایش می‌دهد.',
    rubric: [
      { id: 'r1', label: 'افزودن صحیح دو جدول با خط رابطه فعال', maxPoints: 35, guidance: 'ایجاد نشدن ضرب دکارتی (تکرار بی‌دلیل).' },
      { id: 'r2', label: 'انتخاب فیلدهای درست از هر دو جدول', maxPoints: 35, guidance: 'ترتیب منطقی ستون‌ها.' },
      { id: 'r3', label: 'مرتب‌سازی نزولی بر اساس تاریخ و ذخیره Query', maxPoints: 30, guidance: 'جدیدترین رکورد در صدر لیست.' },
    ],
  },
  {
    id: 'ex-m6-30',
    moduleId: 'database',
    level: 'intermediate',
    title: 'تمرین ۳۰: فیلتر عددی و تاریخ با عملگرهای > و Between در Query',
    softwareTarget: 'Microsoft Access',
    description:
      'سفارش‌های ثبت‌شده در یک بازه زمانی مشخص یا دارای مبلغ بالاتر از آستانه را با شرط‌های دقیق Query استخراج کنید.',
    requiredSteps: [
      'یک Query جدید روی جدول سفارش‌ها (tblOrders) در Design View ایجاد کنید.',
      'در ردیف Criteria زیر ستون Amount شرط >5000000 را وارد نمایید و خروجی را بررسی کنید.',
      'سپس در ستون OrderDate شرط بازه زمانی Between #2026/01/01# And #2026/06/30# را اضافه نمایید.',
      'توجه کنید Access دور تاریخ‌ها علامت # می‌گذارد؛ پرس‌وجو را با نام «qryFilteredOrders» ذخیره کنید.',
    ],
    expectedResult:
      'استخراج دقیق فقط سفارش‌هایی که هم بالای ۵ میلیون و هم در نیمه اول سال قرار دارند.',
    rubric: [
      { id: 'r1', label: 'نوشتن دقیق شرط عددی >5000000 بدون ویرگول', maxPoints: 35, guidance: 'جداکننده هزارگان داخل Criteria مجاز نیست.' },
      { id: 'r2', label: 'استفاده درست از Between و علامت # برای تاریخ', maxPoints: 40, guidance: 'بازه زمانی دو طرفه دقیق فیلتر شود.' },
      { id: 'r3', label: 'ذخیره سالم و تأیید خروجی با Run', maxPoints: 25, guidance: 'فقط رکوردهای منطبق نمایش یابند.' },
    ],
  },
  {
    id: 'ex-m6-31',
    moduleId: 'database',
    level: 'intermediate',
    title: 'تمرین ۳۱: جست‌وجوی الگویی متنی با Like و کاراکترهای * و ?',
    softwareTarget: 'Microsoft Access',
    description:
      'مشتریانی را که نامشان با حرف خاصی شروع می‌شود یا کد کالای آن‌ها الگوی مشخصی دارد با عملگر Like پیدا کنید.',
    requiredSteps: [
      'یک Query در Design View روی جدول مشتریان/محصولات بسازید.',
      'در ردیف Criteria زیر ستون FullName عبارت Like "م*" را وارد کرده و Run بزنید تا تمام نام‌های شروع‌شونده با «م» بیایند.',
      'در پرس‌وجوی دوم یا همان کوئری، الگوی Like "*رضایی*" را برای یافتن هر کجای متن آزمایش کنید.',
      'برای فیلد کد ۳ حرفی یا ۴ حرفی، الگوی Like "P10?" را جهت یافتن دقیقاً یک کاراکتر جانشین امتحان و ذخیره نمایید.',
    ],
    expectedResult:
      'تسلط عملی بر تفاوت * (هر تعداد کاراکتر) و ? (دقیقاً یک کاراکتر) در جست‌وجوهای پایگاه داده.',
    rubric: [
      { id: 'r1', label: 'استفاده صحیح از Like همراه * برای پیشوند/پسوند', maxPoints: 45, guidance: 'دقت در کوتیشن انگلیسی.' },
      { id: 'r2', label: 'تست درست کاراکتر ? برای دقیقاً یک حرف/رقم', maxPoints: 30, guidance: 'نتیجه محدود به طول الگو باشد.' },
      { id: 'r3', label: 'ذخیره Query با نام استاندارد', maxPoints: 25, guidance: 'اجرای بدون خطا.' },
    ],
  },
  {
    id: 'ex-m6-32',
    moduleId: 'database',
    level: 'intermediate',
    title: 'تمرین ۳۲: ترکیب شرط‌های منطقی AND، OR و عملگر In در Query',
    softwareTarget: 'Microsoft Access',
    description:
      'تفاوت قرار دادن دو شرط در یک سطر (AND) و در دو سطر مجزا (OR) را در Query Design View عملاً اجرا و مقایسه کنید.',
    requiredSteps: [
      'در Query Design جدول سفارش‌ها، شرط «تهران» را در ستون City و >2000000 را در همان ردیف Criteria ستون Amount بنویسید (منطق AND) و اجرا کنید.',
      'سپس در ردیف Or پایین، شهر «شیراز» را بنویسید (منطق OR) و تفاوت تعداد رکوردهای برگشتی را بررسی نمایید.',
      'یک پرس‌وجوی دیگر با شرط کوتاه In ("تهران","اصفهان","مشهد") در ستون City بسازید.',
      'نتیجه را با نام «qryLogicFilters» ذخیره کنید.',
    ],
    expectedResult:
      'درک قطعی و بدون خطای منطق ترکیبی AND/OR و عملگر کوتاه In در طراحی پرس‌وجوها.',
    rubric: [
      { id: 'r1', label: 'قراردهی درست شروط هم‌سطر برای AND', maxPoints: 35, guidance: 'هر دو شرط هم‌زمان برقرار باشند.' },
      { id: 'r2', label: 'قراردهی درست شرط در ردیف or برای OR', maxPoints: 35, guidance: 'خروجی شامل رکوردهای شیراز هم بشود.' },
      { id: 'r3', label: 'کاربرد تمیز عملگر In برای لیست چند شهری', maxPoints: 30, guidance: 'کوتاه‌تر و خواناتر از سه Or متوالی.' },
    ],
  },
  {
    id: 'ex-m6-33',
    moduleId: 'database',
    level: 'intermediate',
    title: 'تمرین ۳۳: یافتن رکوردهای دارای فیلد خالی با Is Null و Is Not Null',
    softwareTarget: 'Microsoft Access',
    description:
      'اطلاعات ناقصی مانند مشتریانی که هنوز ایمیل یا یادداشتی برایشان ثبت نشده را با شرط Is Null فوراً شناسایی کنید.',
    requiredSteps: [
      'در یک جدول، ایمیل یا تلفن ۲ رکورد را عمداً خالی بگذارید.',
      'یک Query جدید ساخته و در ردیف Criteria ستون ایمیل عبارت Is Null را بنویسید (به جای "").',
      'اجرا کرده و تأیید کنید دقیقاً همان ۲ رکورد فاقد ایمیل نمایش داده می‌شوند.',
      'پرس‌وجو را با شرط Is Not Null تغییر دهید یا نسخه دوم را ذخیره نمایید تا رکوردهای کامل را ببینید.',
    ],
    expectedResult:
      'تفکیک دقیق رکوردهای ناقص از رکوردهای کامل با عملگر استاندارد SQL یعنی Is Null / Is Not Null.',
    rubric: [
      { id: 'r1', label: 'استفاده دقیق از Is Null (نه =Null)', maxPoints: 45, guidance: 'دقیقاً رکوردهای خالی را برگرداند.' },
      { id: 'r2', label: 'تست صحیح Is Not Null برای رکوردهای کامل', maxPoints: 35, guidance: 'مکمل خروجی اول باشد.' },
      { id: 'r3', label: 'ذخیره تمیز پرس‌وجوی کنترل کیفیت داده', maxPoints: 20, guidance: 'نام‌گذاری گویا.' },
    ],
  },
  {
    id: 'ex-m6-34',
    moduleId: 'database',
    level: 'intermediate',
    title: 'تمرین ۳۴: سفارشی‌سازی ظاهر فرم در Layout View و Design View',
    softwareTarget: 'Microsoft Access',
    description:
      'یک فرم ساده ساخته‌شده با ویزارد را به فرمی زیبا، مرتب و راست‌به‌چپ با تیتر فارسی، رنگ تم و تراز دقیق تبدیل کنید.',
    requiredSteps: [
      'فرم frmStudents را در نمای Layout View باز کنید.',
      'عنوان بالای فرم را به «فرم ثبت و ویرایش اطلاعات کارآموزان» تغییر داده و رنگ نوار سرصفحه را با تم آبی تیره هماهنگ نمایید.',
      'از Tab Order در Design View مطمئن شوید با زدن کلید Tab مکان‌نما به ترتیب منطقی از بالا به پایین حرکت می‌کند.',
      'برچسب‌ها (Labels) را فارسی، تراز راست و خوانا تنظیم کرده و فرم را ذخیره کنید.',
    ],
    expectedResult:
      'یک فرم حرفه‌ای، تمیز و آماده کار روزمره کاربر نهایی با حرکت روان کلید Tab.',
    rubric: [
      { id: 'r1', label: 'ویرایش تیتر، رنگ‌بندی و فونت فارسی خوانا در سرصفحه فرم', maxPoints: 35, guidance: 'ظاهر منظم و رسمی.' },
      { id: 'r2', label: 'تراز دقیق کادرهای متن و برچسب‌های فارسی', maxPoints: 35, guidance: 'عدم هم‌پوشانی کنترل‌ها.' },
      { id: 'r3', label: 'تنظیم صحیح ترتیب Tab Order', maxPoints: 30, guidance: 'ورود داده سریع با صفحه‌کلید.' },
    ],
  },
  {
    id: 'ex-m6-35',
    moduleId: 'database',
    level: 'intermediate',
    title: 'تمرین ۳۵: ساخت گزارش گروه‌بندی‌شده همراه با جمع کل (Summary Options)',
    softwareTarget: 'Microsoft Access',
    description:
      'یک گزارش مدیریتی بسازید که فروش را بر اساس شهر گروه‌بندی کند و در پایان هر شهر و کل گزارش، جمع مبالغ را نشان دهد.',
    requiredSteps: [
      'با Create > Report Wizard جدول/کوئری سفارش‌ها را انتخاب کنید.',
      'در مرحله گروه‌بندی (Grouping)، فیلد City را به عنوان سطح گروه اضافه نمایید.',
      'در مرحله Sort، فیلد Amount را نزولی گذاشته و با کلیک روی Summary Options تیک Sum را برای Amount بزنید.',
      'گزارش را در Print Preview باز کرده، عرض ستون‌ها را اصلاح نمایید تا هیچ ### نمایش داده نشود و ذخیره کنید.',
    ],
    expectedResult:
      'گزارش گروه‌بندی‌شده حرفه‌ای با سرگروه شهر، جمع فرعی هر شهر و جمع کل نهایی در پایین گزارش.',
    rubric: [
      { id: 'r1', label: 'گروه‌بندی دقیق رکوردها بر اساس فیلد City', maxPoints: 35, guidance: 'زیر هر شهر فقط سفارش‌های همان شهر باشند.' },
      { id: 'r2', label: 'فعال‌سازی Sum در Summary Options برای جمع فرعی و کل', maxPoints: 40, guidance: 'اعداد جمع کاملاً درست باشند.' },
      { id: 'r3', label: 'رفع بریدگی و ### در Print Preview', maxPoints: 25, guidance: 'گزارش آماده چاپ باشد.' },
    ],
  },

  // ==================== ADVANCED (36–50) ====================
  {
    id: 'ex-m6-36',
    moduleId: 'database',
    level: 'advanced',
    title: 'تمرین ۳۶: ساخت پرس‌وجوی پارامتری (Parameter Query) تعاملی',
    softwareTarget: 'Microsoft Access',
    description:
      'پرس‌وجویی طراحی کنید که هنگام اجرا یک پنجره سؤال باز کند تا کاربر نام شهر دلخواه را تایپ کرده و فقط همان نتایج را ببیند.',
    requiredSteps: [
      'یک Query جدید روی جدول سفارش‌ها یا مشتریان در Design View باز کنید.',
      'در ردیف Criteria زیر ستون City عبارت [نام شهر مورد نظر را وارد کنید:] را داخل کروشه انگلیسی قرار دهید.',
      'توجه کنید نام داخل کروشه دقیقاً نباید با نام یک فیلد موجود یکی باشد.',
      'پرس‌وجو را Run کنید، در پنجره بازشده «تهران» بنویسید و سپس بار دیگر با «شیراز» اجرا کرده و ذخیره نمایید.',
    ],
    expectedResult:
      'یک پرس‌وجوی پویا و قابل استفاده مجدد بدون نیاز به تغییر Criteria در Design View.',
    rubric: [
      { id: 'r1', label: 'استفاده دقیق از کروشه انگلیسی [...] در Criteria', maxPoints: 45, guidance: 'پنجره Enter Parameter Value باز شود.' },
      { id: 'r2', label: 'متفاوت بودن متن پیام با نام اصلی فیلد', maxPoints: 25, guidance: 'جلوگیری از ابهام داخلی.' },
      { id: 'r3', label: 'تست موفق روی دو ورودی شهر مختلف', maxPoints: 30, guidance: 'خروجی دقیق منطبق با ورودی.' },
    ],
  },
  {
    id: 'ex-m6-37',
    moduleId: 'database',
    level: 'advanced',
    title: 'تمرین ۳۷: افزودن فیلد محاسباتی (Calculated Field) در Query',
    softwareTarget: 'Microsoft Access',
    description:
      'به جای ذخیره تکراری حاصل‌ضرب‌ها در جدول اصلی، فیلدهای «مبلغ مالیات» و «مبلغ قابل پرداخت» را پویا در Query محاسبه کنید.',
    requiredSteps: [
      'یک Query جدید در Design View روی جدول سفارش‌ها (شامل فیلد Amount) باز نمایید.',
      'در یک ستون خالی ردیف Field با Builder یا تایپ دستی عبارت TaxAmount: [Amount]*0.10 را وارد کنید.',
      'در ستون خالی بعدی عبارت FinalPayable: [Amount]+[TaxAmount] یا [Amount]*1.10 را بنویسید.',
      'در Property Sheet هر ستون محاسباتی، Format را روی Standard یا Currency بگذارید و Run کنید.',
    ],
    expectedResult:
      'پرس‌وجوی مالی پویا که مالیات و مبلغ نهایی را در لحظه بدون افزونگی داده در جدول محاسبه می‌کند.',
    rubric: [
      { id: 'r1', label: 'نگارش درست نام‌مستعار: [فرمول] در ردیف Field', maxPoints: 45, guidance: 'استفاده از دونقطه : و کروشه [] دور نام فیلد.' },
      { id: 'r2', label: 'محاسبه دقیق مالیات ۱۰٪ و مبلغ قابل پرداخت', maxPoints: 35, guidance: 'نتایج عددی دقیق باشند.' },
      { id: 'r3', label: 'قالب‌بندی خوانای هزارگان/پولی ستون‌های جدید', maxPoints: 20, guidance: 'اعشار اضافی حذف شود.' },
    ],
  },
  {
    id: 'ex-m6-38',
    moduleId: 'database',
    level: 'advanced',
    title: 'تمرین ۳۸: پرس‌وجوی تجمیعی (Totals Query) با Group By، Sum و Count',
    softwareTarget: 'Microsoft Access',
    description:
      'خلاصه آماری کل سفارش‌ها شامل تعداد، مجموع، میانگین و بیشترین سفارش هر شهر را با دکمه Totals (Σ) در Query استخراج کنید.',
    requiredSteps: [
      'در Query Design جدول سفارش‌ها، فیلدهای City، OrderID و Amount را اضافه کنید (مجموعاً ۴ ستون اگر Amount را دوبار برای Sum و Avg بگذارید).',
      'از تب Query Design روی دکمه Totals (نماد Σ) کلیک کنید تا ردیف Total در پایین ظاهر شود.',
      'برای City گزینه Group By، برای OrderID گزینه Count، برای اولین Amount گزینه Sum و برای دومین Amount گزینه Avg انتخاب نمایید.',
      'پرس‌وجو را اجرا کرده و با نام «qryCitySummary» ذخیره کنید.',
    ],
    expectedResult:
      'گزارش خلاصه یک ردیف به‌ازای هر شهر با تعداد، جمع کل و میانگین سفارش‌های آن شهر.',
    rubric: [
      { id: 'r1', label: 'فعال‌سازی صحیح دکمه Totals (Σ)', maxPoints: 25, guidance: 'ردیف Total در گرید دیده شود.' },
      { id: 'r2', label: 'تنظیم دقیق Group By، Count، Sum و Avg', maxPoints: 50, guidance: 'هر فیلد دقیقاً تابع درست خودش را بگیرد.' },
      { id: 'r3', label: 'صحت عددی خروجی و ذخیره پرس‌وجو', maxPoints: 25, guidance: 'جمع Count برابر کل سفارش‌ها باشد.' },
    ],
  },
  {
    id: 'ex-m6-39',
    moduleId: 'database',
    level: 'advanced',
    title: 'تمرین ۳۹: استفاده از توابع IIf و توابع تاریخ/متن داخل Query',
    softwareTarget: 'Microsoft Access',
    description:
      'منطق شرطی مانند تابع IF اکسل را با IIf در Access پیاده‌سازی کنید و نام/سال سفارش را با توابع محاسباتی استخراج نمایید.',
    requiredSteps: [
      'یک Query جدید روی جدول مشتریان/سفارش‌ها در Design View باز کنید.',
      'یک فیلد محاسباتی به شکل OrderTier: IIf([Amount]>=5000000,"ویژه","عادی") بنویسید.',
      'یک فیلد دوم به شکل OrderYear: Year([OrderDate]) برای استخراج سال سفارش ایجاد نمایید.',
      'پرس‌وجو را اجرا کرده و مطمئن شوید تمام سطرها برچسب صحیح «ویژه» یا «عادی» گرفته‌اند.',
    ],
    expectedResult:
      'طبقه‌بندی خودکار سفارش‌ها و استخراج سال بدون نیاز به ستون اضافه در جدول اصلی.',
    rubric: [
      { id: 'r1', label: 'نگارش درست تابع سه آرگومانی IIf (با دو حرف I)', maxPoints: 45, guidance: 'نه IF تک حرفی.' },
      { id: 'r2', label: 'استخراج صحیح سال با Year([OrderDate])', maxPoints: 30, guidance: 'خروجی عدد ۴ رقمی سال باشد.' },
      { id: 'r3', label: 'دقت برچسب‌گذاری روی تمام رکوردها', maxPoints: 25, guidance: 'مرز 5 میلیون ویژه باشد.' },
    ],
  },
  {
    id: 'ex-m6-40',
    moduleId: 'database',
    level: 'advanced',
    title: 'تمرین ۴۰: پیاده‌سازی رابطه چندبه‌چند (Many-to-Many) با جدول واسط',
    softwareTarget: 'Microsoft Access',
    description:
      'مدل واقعی فاکتور فروش را که در آن هر سفارش چند کالا دارد و هر کالا در چند سفارش می‌آید، با یک جدول واسط (Junction Table) طراحی کنید.',
    requiredSteps: [
      'سه جدول بسازید: tblInvoices (InvoiceID/PK)، tblItems (ItemID/PK، ItemName، UnitPrice).',
      'جدول واسط tblInvoiceDetails را با InvoiceID (Number) و ItemID (Number) و Quantity (Number) بسازید.',
      'با نگه داشتن Ctrl هر دو فیلد InvoiceID و ItemID را انتخاب کرده و Primary Key ترکیبی (Composite Key) بزنید.',
      'در Relationships دو رابطه One-to-Many با Referential Integrity از tblInvoices و tblItems به جدول واسط برقرار نمایید.',
    ],
    expectedResult:
      'معماری استاندارد چندبه‌چند با جدول واسط و کلید اصلی ترکیبی آماده استفاده در سیستم‌های فروش واقعی.',
    rubric: [
      { id: 'r1', label: 'طراحی دقیق ۳ جدول شامل جدول واسط tblInvoiceDetails', maxPoints: 35, guidance: 'مقدار Quantity در جدول واسط باشد.' },
      { id: 'r2', label: 'ساخت صحیح کلید اصلی ترکیبی (Composite Key)', maxPoints: 35, guidance: 'آیکون کلید کنار هر دو فیلد.' },
      { id: 'r3', label: 'برقراری دو رابطه 1-به-چند با یکپارچگی ارجاعی', maxPoints: 30, guidance: 'بدون خطای اتصال.' },
    ],
  },
  {
    id: 'ex-m6-41',
    moduleId: 'database',
    level: 'advanced',
    title: 'تمرین ۴۱: تغییر Join Properties (Left Join) برای یافتن رکوردهای بی‌سفارش',
    softwareTarget: 'Microsoft Access',
    description:
      'مشتریانی را که در سیستم ثبت شده‌اند اما تاکنون هیچ سفارشی ثبت نکرده‌اند با تبدیل Inner Join به Left Join شناسایی کنید.',
    requiredSteps: [
      'اطمینان حاصل کنید حداقل ۱ مشتری در tblCustomers هیچ رکوردی در tblOrders ندارد.',
      'یک Query دو جدولی از tblCustomers و tblOrders بسازید و خط Join بین دو جدول را دوبار کلیک کنید.',
      'گزینه ۲ (Include ALL records from tblCustomers and only those records from tblOrders...) را انتخاب نمایید.',
      'روی ستون OrderID شرط Is Null بگذارید تا دقیقاً لیست مشتریان بدون سفارش نمایش داده شود.',
    ],
    expectedResult:
      'فهرست دقیق مشتریان ثبت‌نام‌شده بدون هیچ خریدی، قابل استفاده برای پیگیری‌های بازاریابی.',
    rubric: [
      { id: 'r1', label: 'تغییر صحیح نوع Join به Left Join (پیکان جهت‌دار)', maxPoints: 45, guidance: 'پیکان به سمت tblOrders اشاره کند.' },
      { id: 'r2', label: 'استفاده از Is Null روی OrderID برای فیلتر بی‌سفارش‌ها', maxPoints: 35, guidance: 'دقیقاً مشتری فاقد سفارش بیاید.' },
      { id: 'r3', label: 'تایید نتیجه با داده‌های واقعی دو جدول', maxPoints: 20, guidance: 'بدون خطا.' },
    ],
  },
  {
    id: 'ex-m6-42',
    moduleId: 'database',
    level: 'advanced',
    title: 'تمرین ۴۲: ساخت پرس‌وجوی متقاطع (Crosstab Query)',
    softwareTarget: 'Microsoft Access',
    description:
      'یک جدول خلاصه ماتریسی مشابه PivotTable اکسل بسازید که شهرها در سطر، دسته‌بندی یا سال در ستون و جمع فروش در تقاطع باشد.',
    requiredSteps: [
      'از Create > Query Wizard گزینه Crosstab Query Wizard را انتخاب نمایید.',
      'جدول یا پرس‌وجوی فروش را برگزینید.',
      'فیلد City را به عنوان Row Heading، فیلد Category یا Month را Column Heading و Sum از Amount را در تقاطع تعیین کنید.',
      'گزارش ماتریسی را با نام «qrySalesCrosstab» ذخیره و خروجی آن را بررسی نمایید.',
    ],
    expectedResult:
      'پرس‌وجوی ماتریسی گویا که مقایسه هم‌زمان شهرها و دوره‌ها/دسته‌ها را در یک نگاه فراهم می‌کند.',
    rubric: [
      { id: 'r1', label: 'ساخت موفق Crosstab Query با انتخاب صحیح Row/Column', maxPoints: 45, guidance: 'ساختار ماتریسی درست باشد.' },
      { id: 'r2', label: 'انتخاب تابع Sum روی فیلد عددی در تقاطع‌ها', maxPoints: 35, guidance: 'جمع ردیف‌ها دقیق باشد.' },
      { id: 'r3', label: 'ذخیره سالم و خوانایی گزارش', maxPoints: 20, guidance: 'بدون بریدگی سرستون.' },
    ],
  },
  {
    id: 'ex-m6-43',
    moduleId: 'database',
    level: 'advanced',
    title: 'تمرین ۴۳: پرس‌وجوهای عملیاتی Make Table و Append Query',
    softwareTarget: 'Microsoft Access',
    description:
      'برای بایگانی سفارش‌های قدیمی، ابتدا یک جدول آرشیو با Make Table بسازید و سپس رکوردهای جدیدتر را با Append به آن منتقل کنید.',
    requiredSteps: [
      'یک Select Query برای سفارش‌های سال قبل طراحی کنید و پیش‌نمایش آن را تأیید نمایید.',
      'نوع پرس‌وجو را به Make Table تغییر دهید، نام جدول مقصد را «tblOrdersArchive» بگذارید و یک بار Run (!) کنید.',
      'یک پرس‌وجوی دوم از سفارش‌های فصل جدید بسازید و با تغییر به Append Query جدول مقصد را همان tblOrdersArchive تعیین کنید.',
      'پیش از Run با نمای Datasheet بررسی کنید و پس از اجرا افزایش تعداد رکوردهای جدول آرشیو را تأیید نمایید.',
    ],
    expectedResult:
      'ایجاد جدول آرشیو جدید و الحاق ایمن رکوردهای اضافی با درک تفاوت Make Table و Append.',
    rubric: [
      { id: 'r1', label: 'ساخت جدول tblOrdersArchive با Make Table Query', maxPoints: 40, guidance: 'داده‌های انتخابی دقیق منتقل شوند.' },
      { id: 'r2', label: 'الحاق رکوردهای جدید با Append Query بدون بازنویسی', maxPoints: 40, guidance: 'داده‌های قبلی آرشیو حفظ شوند.' },
      { id: 'r3', label: 'بررسی تطابق نام فیلدها پیش از اجرا', maxPoints: 20, guidance: 'بدون خطای نوع داده.' },
    ],
  },
  {
    id: 'ex-m6-44',
    moduleId: 'database',
    level: 'advanced',
    title: 'تمرین ۴۴: استفاده ایمن از Update Query و Delete Query',
    softwareTarget: 'Microsoft Access',
    description:
      'با احتیاط حرفه‌ای قیمت یک دسته کالا را یک‌باره ۱۰٪ افزایش دهید (Update) و رکوردهای باطل‌شده آزمایشی را پاک کنید (Delete).',
    requiredSteps: [
      'پیش از هر تغییری یک کپی پشتیبان از جدول کالاها با نام tblProducts_Backup بسازید.',
      'یک Select Query برای فقط دسته «لوازم اداری» بسازید تا دقیقاً رکوردهای هدف را ببینید.',
      'آن را به Update Query تبدیل کرده و در ردیف Update To ستون Price عبارت [Price]*1.10 را وارد و Run نمایید.',
      'در یک پرس‌وجوی جداگانه رکوردهای با برچسب آزمایشی «TEST» را با Delete Query (ابتدا View سپس Run) حذف کنید.',
    ],
    expectedResult:
      'به‌روزرسانی دقیق ۱۰٪ فقط روی گروه هدف و حذف سالم رکوردهای آزمایشی همراه با داشتن بکاپ قبلی.',
    rubric: [
      { id: 'r1', label: 'تهیه نسخه پشتیبان جدول پیش از اجرای کوئری عملیاتی', maxPoints: 25, guidance: 'اصل مهم ایمنی پایگاه داده.' },
      { id: 'r2', label: 'اجرای درست Update Query با شرط محدودکننده دسته', maxPoints: 40, guidance: 'سایر دسته‌ها تغییر قیمت نکنند.' },
      { id: 'r3', label: 'اجرای امن Delete Query فقط روی رکوردهای آزمایشی', maxPoints: 35, guidance: 'ابتدا پیش‌نمایش بررسی شود.' },
    ],
  },
  {
    id: 'ex-m6-45',
    moduleId: 'database',
    level: 'advanced',
    title: 'تمرین ۴۵: طراحی فرم اصلی و زیرفرم (Main Form + Subform)',
    softwareTarget: 'Microsoft Access',
    description:
      'یک صفحه کاری واقعی فروش بسازید که در بالا مشخصات مشتری و دقیقاً پایین آن لیست سفارش‌های همان مشتری نمایش یابد.',
    requiredSteps: [
      'از Create > Form Wizard ابتدا تمام فیلدهای tblCustomers و سپس فیلدهای موردنیاز tblOrders را انتخاب نمایید.',
      'در مرحله بعد نحوه نمایش داده‌ها را «by tblCustomers» با گزینه Form with subform(s) انتخاب کنید.',
      'نمای زیرفرم را Datasheet یا Tabular بگذارید و ذخیره نمایید.',
      'با جابه‌جایی بین مشتریان در فرم اصلی، تغییر خودکار سفارش‌های نمایش‌داده‌شده در زیرفرم را آزمایش کنید.',
    ],
    expectedResult:
      'فرم یکپارچه مشتری-سفارش که با تغییر هر مشتری، تمام فاکتورهای مرتبط او به صورت خودکار همگام می‌شوند.',
    rubric: [
      { id: 'r1', label: 'انتخاب صحیح حالت Form with subform(s) در ویزارد', maxPoints: 40, guidance: 'وابسته به رابطه سالم دو جدول.' },
      { id: 'r2', label: 'همگام‌سازی خودکار زیرفرم هنگام تغییر مشتری', maxPoints: 40, guidance: 'فقط سفارش‌های همان مشتری نمایش یابند.' },
      { id: 'r3', label: 'چیدمان خوانا و بدون بریدگی ستون‌های زیرفرم', maxPoints: 20, guidance: 'عرض مناسب پنجره‌ها.' },
    ],
  },
  {
    id: 'ex-m6-46',
    moduleId: 'database',
    level: 'advanced',
    title: 'تمرین ۴۶: افزودن دکمه‌های عملیاتی (Command Buttons) به فرم',
    softwareTarget: 'Microsoft Access',
    description:
      'برای سهولت کار کاربر نهایی، دکمه‌های «رکورد جدید»، «ذخیره»، «حذف» و «چاپ گزارش» را روی فرم اضافه کنید.',
    requiredSteps: [
      'فرم frmStudents را در نمای Design View باز کنید و در قسمت Form Footer فضا باز نمایید.',
      'با فعال‌بودن Use Control Wizards ابزار Button را از Form Design روی فوتر فرم بکشید.',
      'سه دکمه ایجاد کنید: Add New Record، Save Record و Open Report (متصل به rptStudentList).',
      'برچسب دکمه‌ها را فارسی کنید و در نمای Form View عملکرد تک‌تک آن‌ها را آزمایش نمایید.',
    ],
    expectedResult:
      'یک فرم حرفه‌ای مجهز به دکمه‌های فارسی کاربردی بدون نیاز به تسلط کاربر بر منوهای Access.',
    rubric: [
      { id: 'r1', label: 'ساخت صحیح ۳ دکمه عملیاتی با ویزارد فعال', maxPoints: 45, guidance: 'اکشن هر دکمه درست تعریف شود.' },
      { id: 'r2', label: 'نام‌گذاری و چیدمان منظم دکمه‌ها با عنوان فارسی', maxPoints: 25, guidance: 'هم‌اندازه و تراز در فوتر.' },
      { id: 'r3', label: 'اجرای بدون خطای هر سه دکمه در Form View', maxPoints: 30, guidance: 'گزارش با کلیک مستقیم باز شود.' },
    ],
  },
  {
    id: 'ex-m6-47',
    moduleId: 'database',
    level: 'advanced',
    title: 'تمرین ۴۷: ساخت فرم منوی اصلی (Navigation Form) برای کل سیستم',
    softwareTarget: 'Microsoft Access',
    description:
      'یک داشبورد منودار تمیز بسازید که تمام فرم‌ها و گزارش‌های پایگاه داده را در تب‌های کناری یا بالایی یکپارچه کند.',
    requiredSteps: [
      'از Create > Navigation گزینه Vertical Tabs, Right (یا Horizontal Tabs) را انتخاب کنید.',
      'فرم‌ها (frmCustomers، frmStudents) و گزارش‌ها (rptStudentList) را با Drag & Drop به دکمه [Add New] منو بکشید.',
      'عنوان هر تب را به فارسی روان («مشتریان»، «کارآموزان»، «گزارش‌ها») تغییر دهید و نام فرم را «frmMainMenu» بگذارید.',
      'در File > Options > Current Database گزینه Display Form را روی frmMainMenu تنظیم کنید تا هنگام بازشدن فایل مستقیم اجرا شود.',
    ],
    expectedResult:
      'یک نرم‌افزار کوچک دسکتاپ واقعی که به محض بازشدن فایل Access، مستقیماً با منوی فارسی شروع می‌شود.',
    rubric: [
      { id: 'r1', label: 'ساخت صحیح Navigation Form و اتصال فرم‌ها/گزارش‌ها', maxPoints: 40, guidance: 'تمام تب‌ها بدون خطا باز شوند.' },
      { id: 'r2', label: 'فارسی‌سازی تب‌ها و عنوان اصلی منو', maxPoints: 25, guidance: 'ظاهر منظم و حرفه‌ای.' },
      { id: 'r3', label: 'تنظیم Display Form در Current Database', maxPoints: 35, guidance: 'بازگشایی خودکار هنگام اجرا.' },
    ],
  },
  {
    id: 'ex-m6-48',
    moduleId: 'database',
    level: 'advanced',
    title: 'تمرین ۴۸: گزارش پیشرفته با کادر محاسباتی و کنترل چاپ در Design View',
    softwareTarget: 'Microsoft Access',
    description:
      'در بخش Report Footer یک گزارش، تعداد کل رکوردها، جمع و میانگین را با کادرهای فرمول‌دار Text Box اضافه کرده و چاپ تمیز بگیرید.',
    requiredSteps: [
      'گزارش سفارش‌ها را در نمای Design View باز کنید و بخش Report Footer را کمی بلندتر نمایید.',
      'یک کنترل Text Box اضافه کرده و در Control Source آن عبارت =Count(*) را برای نمایش تعداد کل سفارش‌ها بنویسید.',
      'دو Text Box دیگر با فرمول‌های =Sum([Amount]) و =Avg([Amount]) اضافه کرده و Format را روی Standard قرار دهید.',
      'در Page Setup جهت را Landscape بگذارید، با Print Preview بررسی کنید و یک خروجی PDF تمیز ذخیره نمایید.',
    ],
    expectedResult:
      'گزارش تحلیلی کامل دارای شاخص‌های کلیدی در Report Footer و صفحه‌آرایی چاپی بدون بریدگی.',
    rubric: [
      { id: 'r1', label: 'درج درست کادرهای فرمول‌دار =Count(*)، =Sum و =Avg', maxPoints: 45, guidance: 'در بخش Report Footer (نه Page Footer).' },
      { id: 'r2', label: 'قالب‌بندی فارسی برچسب‌ها و جداکننده هزارگان', maxPoints: 30, guidance: 'بدون خطای #Error یا #Name?.' },
      { id: 'r3', label: 'تنظیم چاپ بدون صفحه خالی اضافی و خروجی PDF', maxPoints: 25, guidance: 'عرض گزارش از عرض کاغذ تجاوز نکند.' },
    ],
  },
  {
    id: 'ex-m6-49',
    moduleId: 'database',
    level: 'advanced',
    title: 'تمرین ۴۹: بهینه‌سازی (Compact & Repair)، پشتیبان‌گیری و رمزگذاری فایل',
    softwareTarget: 'Microsoft Access',
    description:
      'از یک پایگاه داده واقعی نگهداری کنید: حجم اضافه را فشرده نمایید، نسخه پشتیبان تاریخ‌دار بسازید و رمز بازگشایی بگذارید.',
    requiredSteps: [
      'از Database Tools > Compact and Repair Database پایگاه داده را فشرده و ترمیم کنید.',
      'از File > Save As > Back Up Database یک نسخه پشتیبان رسمی با تاریخ روز تهیه نمایید.',
      'فایل را ببندید، با File > Open گزینه Open Exclusive را انتخاب کرده و از File > Info > Encrypt with Password یک رمز عبور تستی بگذارید.',
      'دوباره فایل را باز کنید و صحت درخواست رمز ورود را تأیید نمایید.',
    ],
    expectedResult:
      'پایگاه داده سالم، بهینه، دارای نسخه پشتیبان جداگانه و محافظت‌شده در برابر دسترسی غیرمجاز.',
    rubric: [
      { id: 'r1', label: 'اجرای موفق Compact and Repair و بررسی سلامت اشیاء', maxPoints: 30, guidance: 'حجم و سرعت بهینه شود.' },
      { id: 'r2', label: 'ساخت فایل Back Up Database مجزا', maxPoints: 35, guidance: 'نام دارای تاریخ روز.' },
      { id: 'r3', label: 'درک و اجرای Open Exclusive برای Encrypt with Password', maxPoints: 35, guidance: 'رمز هنگام بازشدن فایل درخواست شود.' },
    ],
  },
  {
    id: 'ex-m6-customers-db',
    moduleId: 'database',
    level: 'advanced',
    title: 'تمرین ۵۰: ساخت پایگاه داده مشتریان و سفارش‌ها با رابطه، Query، فرم و گزارش در Access',
    softwareTarget: 'Microsoft Access',
    description:
      'یک پایگاه داده دو جدولی بسازید، رابطه یک‌به‌چند برقرار کنید، پرس‌وجوی فیلترشده بنویسید و فرم ورود داده به همراه گزارش گروه‌بندی‌شده تولید کنید.',
    requiredSteps: [
      'یک پایگاه داده جدید با نام «Customers_DB.accdb» بسازید.',
      'جدول Customers را با فیلدهای CustomerID (AutoNumber/PK)، FullName (Short Text/Required)، City (Short Text) و Mobile (Short Text) بسازید و داده‌های فایل CSV نمونه زیر را وارد (Import) کنید.',
      'جدول Orders را با OrderID (AutoNumber/PK)، CustomerID (Number)، OrderDate (Date/Time) و Amount (Currency) بسازید و بین دو جدول رابطه One-to-Many با تیک Enforce Referential Integrity برقرار کنید.',
      'یک Query بسازید که سفارش‌های بالای ۱٬۰۰۰٬۰۰۰ تومان را همراه نام مشتری نمایش دهد، یک Form برای ثبت مشتری و یک Report گروه‌بندی‌شده بر اساس شهر ایجاد نمایید.',
    ],
    sampleFile: {
      fileName: 'customers_import.csv',
      mimeType: 'text/csv;charset=utf-8',
      description: 'فایل CSV نمونه مشتریان برای Import در Microsoft Access',
      content: '\uFEFFFullName,City,Mobile\nعلی رضایی,تهران,09121112233\nزهرا کریمی,اصفهان,09132223344\nحسین محمدی,شیراز,09173334455\nفاطمه نادری,تهران,09124445566\nمهدی شریفی,مشهد,09155556677\n',
    },
    expectedResult:
      'فایل پایگاه داده Access شامل ۲ جدول مرتبط با یکپارچگی ارجاعی، حداقل ۱ پرس‌وجوی شرطی فعال، ۱ فرم ورود داده و ۱ گزارش گروه‌بندی‌شده.',
    rubric: [
      { id: 'r1', label: 'طراحی دقیق دو جدول، نوع داده‌ها و کلیدهای اصلی', maxPoints: 30, guidance: 'شماره موبایل از نوع Short Text باشد.' },
      { id: 'r2', label: 'برقراری رابطه یک‌به‌چند با Enforce Referential Integrity', maxPoints: 25, guidance: 'بدون خطای ناسازگاری نوع داده.' },
      { id: 'r3', label: 'ساخت Query شرطی با خروجی صحیح', maxPoints: 25, guidance: 'شرط عددی به‌درستی فیلتر کند.' },
      { id: 'r4', label: 'طراحی Form و Report قابل چاپ و گروه‌بندی‌شده', maxPoints: 20, guidance: 'خوانا و بدون بریدگی فیلد.' },
    ],
  },
];
