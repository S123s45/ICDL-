/**
 * Built-in 100% Offline English-to-Persian Translation Dictionary for ICDL Academy.
 * Covers all 42 Microsoft Learn / Video overviews, all 42 Lesson English summaries,
 * Microsoft training titles, keyboard keys, and comprehensive ICDL technical terms.
 * Works completely offline with zero external API or internet connection.
 */

const EXACT_PERSIAN_DICTIONARY: Record<string, string> = {
  // ===== Microsoft Learn Channel & Provider Titles =====
  'Microsoft Learn': 'آموزش رسمی مایکروسافت لرن',
  'Microsoft Support Official Training': 'آموزش رسمی پشتیبانی مایکروسافت',
  'Microsoft Support Training': 'آموزش رسمی پشتیبانی مایکروسافت',
  'Microsoft Edge Official Guide': 'راهنمای رسمی مرورگر مایکروسافت اج',
  'Microsoft Outlook Official Training': 'آموزش رسمی ایمیل مایکروسافت اوت‌لوک',
  'Microsoft 365 Word Training': 'آموزش رسمی مایکروسافت ۳۶۵ — ورد (Word)',
  'Microsoft Word Page Layout Guide': 'راهنمای صفحه‌آرایی و چاپ مایکروسافت ورد',
  'Microsoft 365 Excel Training': 'آموزش رسمی مایکروسافت ۳۶۵ — اکسل (Excel)',
  'Microsoft Excel Charts Guide': 'راهنمای نمودارها، مرتب‌سازی و فیلتر اکسل',
  'Microsoft 365 PowerPoint Training': 'آموزش رسمی مایکروسافت ۳۶۵ — پاورپوینت',
  'Microsoft PowerPoint Charts & Media': 'راهنمای نمودار و چندرسانه‌ای مایکروسافت پاورپوینت',
  'Microsoft 365 Access Training': 'آموزش رسمی مایکروسافت ۳۶۵ — اکسس (Access)',
  'Microsoft Access Queries Guide': 'راهنمای طراحی پرس‌وجو (کوئری) در مایکروسافت اکسس',
  'Microsoft OneDrive Official Training': 'آموزش رسمی فضای ابری مایکروسافت وان‌درایو',

  // ===== Module English Titles (7 Skills) =====
  'Computer Essentials & IT Fundamentals': 'مفاهیم پایه فناوری اطلاعات و کار با رایانه',
  'Online Essentials & Internet Communication': 'مفاهیم پایه اینترنت و ارتباطات آنلاین',
  'Word Processing': 'واژه‌پرداز (مایکروسافت ورد)',
  'Spreadsheets': 'صفحه‌گسترده (مایکروسافت اکسل)',
  'Presentation': 'ارائه مطالب (مایکروسافت پاورپوینت)',
  'Using Databases': 'کار با پایگاه داده (مایکروسافت اکسس)',
  'Digital Skills & Online Collaboration': 'مهارت‌های دیجیتال، فضای ابری و همکاری آنلاین',

  // ===== All 42 Video & Microsoft Training English Overviews =====
  'Computer Hardware Basics: How the CPU (processor), RAM (temporary workspace memory), and Motherboard work together inside a desktop or laptop.':
    'مبانی سخت‌افزار رایانه: نحوه همکاری پردازنده مرکزی (CPU)، حافظه موقت پرسرعت (RAM) و برد اصلی (مادربرد) در رایانه رومیزی و لپ‌تاپ.',
  'Permanent storage comparison: mechanical HDD vs SATA SSD vs M.2 NVMe SSD, Power Supply Unit (PSU), storage units (Bit to TB), and USB-A/USB-C/HDMI ports.':
    'مقایسه حافظه‌های دائمی (هارد مکانیکی HDD در برابر SSD و M.2 NVMe)، منبع تغذیه (پاور)، واحدهای اندازه‌گیری حافظه (از Bit تا TB) و شناخت درگاه‌های USB-A، USB-C و HDMI.',
  'Get started with Windows desktop: mouse clicks, Start Menu, Taskbar, Minimize/Maximize/Close window buttons, and keyboard language switching.':
    'آموزش رسمی شروع کار با میز کار ویندوز: کلیک چپ و راست ماوس، منوی شروع (Start)، نوار وظیفه (Taskbar)، دکمه‌های کوچک‌سازی، تمام‌صفحه و بستن پنجره و تغییر سریع زبان کیبورد بین فارسی و انگلیسی.',
  'Windows File Explorer essentials: creating folders, copying (Ctrl+C) vs moving/cutting (Ctrl+X), renaming with F2, wildcard search (*.pdf), and ZIP compression.':
    'اصول مدیریت فایل در File Explorer ویندوز: ساخت پوشه جدید، تفاوت کپی (Ctrl+C) و جابه‌جایی/برش (Ctrl+X)، تغییر نام سریع با کلید F2، جستجوی الگو محور (*.pdf) و فشرده‌سازی فایل‌ها به فرمت ZIP.',
  'Input vs Output peripherals (keyboard, mouse, scanner vs monitor, printer, speakers), Display scaling in Settings (Win+I), and cancelling jobs in the Printer Queue.':
    'تفاوت دستگاه‌های ورودی و خروجی (کیبورد، ماوس و اسکنر در برابر مانیتور، چاپگر و بلندگو)، تنظیم مقیاس و وضوح نمایشگر در تنظیمات ویندوز (Win+I) و لغو اسناد ارسال‌شده در صف چاپگر.',
  'Protecting your PC from malware and ransomware using Windows Security, offline backups, Win+L screen locking, and the 20-20-20 ergonomics rule.':
    'محافظت از رایانه در برابر بدافزارها و باج‌افزارها با آنتی‌ویروس ویندوز، تهیه نسخه پشتیبان آفلاین، قفل فوری صفحه با Win+L و رعایت قانون ارگونومی ۲۰-۲۰-۲۰ برای سلامت چشم و بدن.',
  'Understanding web URLs, HTTPS encryption, top-level domains (.edu, .gov, .org, .com), and managing browser tabs including Ctrl+Shift+T.':
    'شناخت ساختار نشانی اینترنتی (URL)، ارتباط امن رمزنگاری‌شده HTTPS، مفهوم پسوند دامنه‌های معتبر (.edu دانشگاهی، .gov دولتی، .org و .com) و مدیریت برگه‌های مرورگر از جمله بازیابی تب بسته‌شده با Ctrl+Shift+T.',
  'Organizing browser bookmarks into folders (Ctrl+D), navigating browsing history (Ctrl+H), and managing downloaded files safely (Ctrl+J).':
    'دسته‌بندی نشانک‌های مرورگر در پوشه‌ها (Ctrl+D)، مرور تاریخچه بازدید صفحات (Ctrl+H) و مدیریت ایمن فایل‌های دانلودشده (Ctrl+J).',
  'Using Google search operators ("exact phrase", -exclude, filetype:pdf, site:domain.com) and spotting Sponsored ads vs credible sources.':
    'به‌کارگیری عملگرهای حرفه‌ای جستجو در گوگل (جستجوی دقیق با گیومه، حذف کلمه با خط تیره، یافتن فایل با filetype:pdf و جستجوی درون‌سایتی با site:) همراه با تشخیص لینک‌های تبلیغاتی از منابع معتبر.',
  'Email fundamentals: username@domain structure, clear Subject lines, and the privacy difference between To, CC (Carbon Copy), and BCC (Blind Carbon Copy).':
    'اصول کار با ایمیل رسمی: ساختار نشانی username@domain، نوشتن موضوع (Subject) روشن و تفاوت حفظ حریم خصوصی در بخش‌های گیرنده اصلی (To)، رونوشت آشکار (CC) و رونوشت مخفی (BCC).',
  'Attaching files safely, choosing Reply vs Reply All vs Forward, and organizing Inbox, Sent, Drafts, Spam/Junk, and Trash folders.':
    'پیوست کردن ایمن فایل‌ها، تفاوت بین پاسخ به فرستنده (Reply)، پاسخ به همه (Reply All) و هدایت پیام (Forward) و مدیریت پوشه‌های صندوق ورودی، ارسالی‌ها، پیش‌نویس، هرزنامه و زباله‌دان.',
  'Spotting phishing domains and urgency traps, why HTTPS only encrypts transit (still check exact domain!), and private Incognito browsing.':
    'شناسایی تله‌های فیشینگ و پیام‌های جعلی اضطراری، درک این نکته که HTTPS فقط مسیر ارسال را رمزنگاری می‌کند (همیشه نشانی دقیق دامنه را بررسی کنید) و مرور خصوصی در حالت Incognito.',
  'Create a blank Word document, insert clean Page Breaks (Ctrl+Enter), configure Persian Right-to-Left direction, and format fonts with Format Painter.':
    'ساخت سند خالی در مایکروسافت ورد، افزودن صفحه جدید استاندارد با Page Break (Ctrl+Enter)، تنظیم جهت تایپ راست‌به‌چپ فارسی (RTL) و قالب‌بندی فونت با ابزار قلم‌موی قالب (Format Painter).',
  'Format Word paragraphs cleanly using Justify (Ctrl+J), 1.5 line spacing, bulleted/numbered lists, and Find & Replace (Ctrl+H).':
    'صفحه‌آرایی تمیز پاراگراف‌ها در ورد با تراز دوطرفه Justify (Ctrl+J)، فاصله خطوط ۱.۵، فهرست‌های بولت‌دار و شماره‌دار و جستجو و جایگزینی سریع (Ctrl+H).',
  'Build and format tables in Word: Insert Table, set RTL table direction, Merge Cells, add rows with Tab, and style header rows with Shading.':
    'ساخت و زیباسازی جدول در ورد: درج جدول، تنظیم جهت جدول از راست‌به‌چپ، ادغام سلول‌ها (Merge Cells)، افزودن ردیف با کلید Tab و رنگ‌آمیزی ردیف تیتر با Shading.',
  'Insert images in Word, resize from corners to keep aspect ratio, apply Wrap Text (Square/In Front of Text), and add Shapes and SmartArt diagrams.':
    'درج تصویر در ورد، تغییر اندازه اصولی از گوشه‌ها برای حفظ تناسب، تنظیم نحوه چرخش متن دور عکس (Wrap Text) و افزودن اشکال هندسی و نمودارهای هوشمند SmartArt.',
  'Add Headers, Footers, and Page Numbers in Word, hide numbering on cover pages via Different First Page, configure A4 Margins, and export to PDF.':
    'افزودن سرصفحه، پاصفحه و شماره‌گذاری صفحات در ورد، حذف شماره از صفحه جلد با گزینه Different First Page، تنظیم حاشیه‌های استاندارد برگه A4 و ذخیره خروجی PDF.',
  'Use Heading 1/2 Styles to generate an automatic Table of Contents, update it with Update Table, and mass-produce letters using Mail Merge from Excel.':
    'استفاده از سبک‌های تیتر (Heading 1 و Heading 2) برای ساخت فهرست مطالب خودکار، به‌روزرسانی شماره صفحات با Update Table و تولید انبوه نامه‌های اداری با Mail Merge از فایل اکسل.',
  'Excel workspace basics: Workbook vs Worksheet, cell addressing (Column+Row), Sheet Right-to-Left layout, Comma number formatting, and fixing ### column width.':
    'مبانی محیط کار اکسل: تفاوت کتاب کار (Workbook) و کاربرگ (Worksheet)، آدرس‌دهی سلول (ستون+سطر)، راست‌به‌چپ کردن کاربرگ فارسی، قالب‌بندی جداکننده هزارگان و رفع مشکل نمایش علامت ### با تنظیم عرض ستون.',
  'Start Excel formulas with =, use cell references instead of hardcoded numbers (+, -, *, /), apply parentheses precedence, and copy formulas using Fill Handle.':
    'شروع تمام فرمول‌های اکسل با علامت مساوی (=)، استفاده از آدرس سلول‌ها به‌جای عدد ثابت در چهار عمل اصلی، رعایت اولویت پرانتزها و کپی سریع فرمول با دسته پرکننده (Fill Handle).',
  'Master core Excel functions: =SUM(), AutoSum (Alt+=), =AVERAGE(), =MAX(), =MIN(), and the difference between =COUNT() and =COUNTA().':
    'تسلط بر توابع اصلی اکسل: جمع خودکار SUM و Alt+=، میانگین AVERAGE، بیشترین MAX، کمترین MIN و تفاوت کلیدی COUNT (فقط اعداد) و COUNTA (همه سلول‌های غیرخالی).',
  'Lock fixed cells with Absolute References ($H$1 using the F4 key) and build dynamic logical rules using =IF(test, "Pass", "Fail").':
    'قفل کردن آدرس سلول ثابت با ارجاع مطلق ($H$1 با کلید F4) و ساخت فرمول‌های شرطی هوشمند با تابع =IF(شرط, نتیجه درست, نتیجه نادرست).',
  'Create Column, Line (time trends), and Pie (% share) charts in Excel without total rows, select non-adjacent columns with Ctrl, and apply Sort & Filter.':
    'رسم نمودارهای ستونی (مقایسه)، خطی (روند زمانی) و دایره‌ای (درصد سهم) در اکسل بدون انتخاب ردیف جمع کل، انتخاب ستون‌های غیرمجاور با کلید Ctrl و مرتب‌سازی و فیلتر کردن داده‌ها.',
  'Troubleshoot Excel formula errors (#DIV/0!, #NAME?, #VALUE!, #REF!), lock headers while scrolling via Freeze Panes, and configure Fit Columns + Print Titles.':
    'عیب‌یابی خطاهای رایج فرمول در اکسل (#DIV/0!، #NAME?، #VALUE!، #REF!)، ثابت نگه داشتن ردیف عناوین هنگام اسکرول با Freeze Panes و تنظیم چاپ تمام ستون‌ها در یک صفحه.',
  'PowerPoint basics: New Slide (Ctrl+M vs Ctrl+N), picking Slide Layouts, keeping text concise with the 6x6 rule, and reordering slides in Slide Sorter.':
    'اصول شروع کار با پاورپوینت: افزودن اسلاید جدید (تفاوت Ctrl+M و Ctrl+N)، انتخاب چیدمان مناسب (Slide Layout)، خلاصه‌نویسی بر اساس قانون ۶×۶ و مرتب‌سازی اسلایدها در نمای Slide Sorter.',
  'Applying Design Themes and Variants, maintaining high text contrast and 24pt+ readability for projectors, and verifying Widescreen 16:9 slide size.':
    'اعمال پوسته‌ها و تم‌های طراحی در پاورپوینت، رعایت کنتراست رنگی بالا و اندازه قلم ۲۴ پوینت به بالا برای خوانایی روی ویدئو پروژکتور و تنظیم نسبت صفحه عریض ۱۶:۹.',
  'Crop images to shapes, convert bullet lists instantly using Convert to SmartArt, align objects evenly, and group elements with Ctrl+G.':
    'برش دادن تصاویر در قالب اشکال هندسی، تبدیل فوری فهرست متنی به نمودار گرافیکی SmartArt، تراز کردن دقیق المان‌ها و گروه‌بندی اشیاء با Ctrl+G.',
  'Add clean PowerPoint tables, insert data Charts and update values via Edit Data + Data Labels, and embed audio/video with Playback settings.':
    'درج جدول‌های خوانا در پاورپوینت، رسم نمودار آماری و ویرایش اعداد آن از طریق Edit Data و افزودن برچسب داده، و قرار دادن صدا و ویدیو همراه با تنظیمات بخش Playback.',
  'Edit the top Slide Master layout for consistent logos and fonts, enable Slide Numbers while hiding on Title Slide, and use Speaker Notes / 3 Slides Handouts.':
    'ویرایش اسلاید مادر (Slide Master) برای یکدستی لوگو و فونت در کل اسلایدها، فعال‌سازی شماره اسلاید با مخفی کردن در اسلاید اول و استفاده از یادداشت سخنران و چاپ جزوه ۳ اسلاید در صفحه.',
  'Transitions vs Animations, creating interactive internal Hyperlinks (Ctrl+K > Place in This Document) & Action Buttons, and F5 / Shift+F5 / B shortcuts.':
    'تفاوت جلوه گذار بین اسلایدها (Transition) با انیمیشن اشیاء، ساخت پیوندهای تعاملی درون ارائه با Ctrl+K و دکمه‌های عملیاتی، و میانبرهای اجرای ارائه (F5، Shift+F5 و کلید B).',
  'Introduction to Microsoft Access relational databases: Excel vs Access, Records (rows) vs Fields (columns), and the 4 core objects (Table, Form, Query, Report).':
    'آشنایی با پایگاه داده رابطه‌ای مایکروسافت اکسس: تفاوت اکسل و اکسس، تعریف رکورد (سطر) و فیلد (ستون) و نقش ۴ رکن اصلی یعنی جدول (Table)، فرم (Form)، پرس‌وجو (Query) و گزارش (Report).',
  'Create Access tables in Design View vs Datasheet View and pick proper Data Types (AutoNumber, Short Text for phone/ID, Number, Currency, Date/Time, Yes/No).':
    'طراحی جدول در اکسس در نمای Design View و ورود داده در Datasheet View همراه با انتخاب نوع داده صحیح (AutoNumber، Short Text برای کد ملی و تلفن، Number، Currency، تاریخ و بله/خیر).',
  'Enforce record uniqueness with a Primary Key, set Required=Yes, and stop bad data entry using Validation Rule, Validation Text, and Input Mask.':
    'تضمین یکتایی هر رکورد با کلید اصلی (Primary Key)، اجباری کردن فیلد با Required=Yes و جلوگیری از ورود داده اشتباه با قوانین اعتبارسنجی (Validation Rule) و الگوی ورودی (Input Mask).',
  'Create One-to-Many table relationships in Database Tools > Relationships, match AutoNumber PK with Number Foreign Key, and enforce Referential Integrity.':
    'ایجاد رابطه یک‌به‌چند میان جداول در بخش Database Tools > Relationships، اتصال کلید اصلی AutoNumber به کلید خارجی از نوع Number و فعال‌سازی یکپارچگی ارجاعی (Referential Integrity).',
  'Design selective Queries in Access: choose fields, apply Criteria (>=, Between...And, Like "س*"), combine AND vs OR rows, and execute with Run (!).':
    'طراحی پرس‌وجوهای شرطی در اکسس: انتخاب ستون‌های مورد نیاز، اعمال شرط‌های جستجو (مثل >=، Between...And و Like "س*")، ترکیب منطقی AND و OR و اجرای نتیجه با دکمه Run (!).',
  'Create user-friendly data entry Forms via Form Wizard and grouped printable Reports from Queries using Report Wizard and Layout View.':
    'ساخت فرم‌های کاربرپسند ثبت اطلاعات با Form Wizard و طراحی گزارش‌های چاپی دسته‌بندی‌شده از روی پرس‌وجوها با Report Wizard و نمای Layout View.',
  'Use Cloud Storage (Google Drive & OneDrive) to upload, download, and sync files safely across mobile and desktop devices.':
    'استفاده از فضای ذخیره‌سازی ابری (گوگل درایو و وان‌درایو) برای بارگذاری، دریافت و همگام‌سازی خودکار و امن فایل‌ها بین گوشی موبایل و رایانه.',
  'Create cloud folders, upload files, edit documents live in Google Docs with continuous AutoSave, download as .docx/.pdf, and restore from Trash.':
    'ساخت پوشه در فضای ابری، بارگذاری فایل، ویرایش آنلاین و هم‌زمان اسناد در Google Docs با ذخیره خودکار دائمی، دانلود با فرمت Word/PDF و بازیابی فایل‌ها از سطل زباله.',
  'Share cloud documents securely by setting Viewer, Commenter, or Editor roles and restricting private files to invited emails rather than public links.':
    'اشتراک‌گذاری امن اسناد ابری با تعیین سطح دسترسی بیننده (Viewer)، نظرگذار (Commenter) یا ویرایشگر (Editor) و محدود کردن فایل‌های محرمانه به ایمیل‌های مجاز به‌جای لینک عمومی.',
  'Schedule recurring events and reminders in Google Calendar across Time Zones, and practice video call privacy with Mute and Share Window.':
    'زمان‌بندی رویدادها و جلسات تکرارشونده با یادآور در تقویم آنلاین و هماهنگی منطقه زمانی، همراه با رعایت حریم خصوصی در تماس تصویری (قطع میکروفن و اشتراک‌گذاری فقط یک پنجره).',
  'Protect accounts with unique 12+ character passwords, Two-Factor Authentication (2FA / Authenticator), and avoid banking on unsecured public Wi-Fi.':
    'حفاظت از حساب‌های کاربری با رمز عبور یکتای بالای ۱۲ کاراکتر، فعال‌سازی تأیید دو مرحله‌ای (2FA) و پرهیز از کارهای بانکی در شبکه‌های وای‌فای عمومی ناامن.',
  'Restore damaged cloud docs using Version History, apply the 3-2-1 backup strategy, and export/import local JSON and HTML backups in ICDL Academy.':
    'بازیابی نسخه‌های قبلی اسناد ابری با تاریخچه تغییرات (Version History)، اجرای قانون طلایی پشتیبان‌گیری ۳-۲-۱ و تهیه و بازیابی نسخه پشتیبان کامل از برنامه.',

  // ===== All 42 Lesson English Summaries =====
  'Permanent Storage (HDD vs SATA SSD vs NVMe M.2), Power Supply Unit (PSU), and Standard Ports (USB-A, USB-C, HDMI).':
    'مقایسه حافظه‌های دائمی (هارد دیسک، SSD و NVMe M.2)، منبع تغذیه (پاور) و درگاه‌های استاندارد USB-A، USB-C و HDMI.',
  'Windows Desktop, Taskbar, Mouse Clicks, Window Controls (Minimize/Maximize/Close), and Keyboard Language Switching.':
    'میز کار ویندوز، نوار وظیفه، کلیک‌های ماوس، دکمه‌های کنترل پنجره و تغییر زبان صفحه‌کلید.',
  'Windows File Explorer, Folder Hierarchy, Copy vs Cut, File Extensions, Recycle Bin vs Shift+Delete, and ZIP Archives.':
    'مرورگر فایل‌های ویندوز، ساختار درختی پوشه‌ها، تفاوت کپی و برش، پسوند فایل‌ها، سطل زباله در برابر حذف دائمی و فایل‌های فشرده ZIP.',
  'Input vs Output Peripherals (Monitor, Printer, Scanner, Webcam), Display Resolution, Print Queue, and Windows Settings.':
    'تجهیزات ورودی و خروجی (مانیتور، چاپگر، اسکنر و وب‌کم)، وضوح تصویر نمایشگر، صف چاپ و تنظیمات ویندوز.',
  'Malware & Ransomware Protection, Windows Security/Updates, Offline Backup Strategy (3-2-1), and Computer Ergonomics.':
    'محافظت در برابر بدافزار و باج‌افزار، امنیت و به‌روزرسانی ویندوز، راهبرد پشتیبان‌گیری آفلاین ۳-۲-۱ و ارگونومی کار با رایانه.',
  'Web Browsers, URL Anatomy (HTTPS, Domain, Top-Level Domain), and Opening Tabs (Ctrl+T / Ctrl+Shift+T).':
    'مرورگرهای وب، اجزای نشانی اینترنتی (HTTPS و نام دامنه) و مدیریت برگه‌ها با میانبرهای Ctrl+T و Ctrl+Shift+T.',
  'Bookmarks/Favorites (Ctrl+D), Browsing History (Ctrl+H), and Downloads Folder Management (Ctrl+J).':
    'مدیریت نشانک‌ها (Ctrl+D)، تاریخچه مرورگر (Ctrl+H) و پوشه فایل‌های دانلودشده (Ctrl+J).',
  'Advanced Search Operators ("exact phrase", -exclude, filetype:pdf, site:domain) and Source Credibility Evaluation.':
    'عملگرهای جستجوی پیشرفته در وب ("عبارت دقیق"، -حذف، filetype:pdf، site:) و ارزیابی اعتبار منابع اطلاعاتی.',
  'Email Anatomy (username@domain), Composing Messages (Subject, Body), and To vs CC vs BCC Privacy.':
    'ساختار آدرس ایمیل، نگارش پیام استاندارد (موضوع و متن) و تفاوت حریم خصوصی در بخش‌های To، CC و BCC.',
  'Email Attachments (25MB limit), Reply vs Reply All vs Forward, Inbox Folders (Sent, Drafts, Spam, Trash).':
    'فایل‌های پیوست ایمیل، تفاوت پاسخ و پاسخ به همه و هدایت پیام، و پوشه‌های اصلی صندوق ایمیل.',
  'Phishing Detection, HTTPS & Digital Certificates Limitations, Cookies Management, and Incognito / Private Browsing.':
    'تشخیص حملات فیشینگ، محدودیت‌های گواهی HTTPS، مدیریت کوکی‌ها و مرور خصوصی در حالت ناشناس.',
  'Creating Word Documents, New Page / Page Break (Ctrl+Enter), Persian RTL Text Direction, and Font Formatting.':
    'ایجاد سند جدید در ورد، درج شکست صفحه (Ctrl+Enter)، جهت‌دهی راست‌به‌چپ فارسی و قالب‌بندی فونت‌ها.',
  'Paragraph Formatting (Justify Ctrl+J, Line Spacing 1.5, Bullets & Numbering) and Find & Replace (Ctrl+F / Ctrl+H).':
    'قالب‌بندی پاراگراف (تراز هم‌تراز، فاصله خطوط ۱.۵، فهرست شماره‌ای) و جستجو و جایگزینی (Ctrl+F و Ctrl+H).',
  'Insert Table, Table RTL Direction, Insert Rows/Columns, Merge & Split Cells, Borders & Shading.':
    'درج جدول، راست‌به‌چپ کردن جدول، افزودن سطر و ستون، ادغام و تقسیم سلول‌ها، کادربندی و سایه‌زنی.',
  'Insert Pictures, Resizing Proportionally, Wrap Text (Square/Tight/In Front of Text), Shapes, and SmartArt.':
    'درج تصویر، تغییر اندازه متناسب، تنظیم التفاف متن دور عکس، اشکال هندسی و نمودارهای SmartArt.',
  'Headers & Footers, Page Numbers, Different First Page, Page Setup (Margins, Orientation, A4 Size), and Print / Save as PDF.':
    'سرصفحه و پاصفحه، شماره‌گذاری صفحه، صفحه اول متفاوت، تنظیم حاشیه و جهت برگه A4 و چاپ یا خروجی PDF.',
  'Heading Styles (Heading 1/2), Automatic Table of Contents (References Tab), Track Changes, and Mail Merge.':
    'سبک‌های سرتیتر، ساخت فهرست مطالب خودکار، پیگیری تغییرات و ادغام پستی نامه‌ها.',
  'Excel Workbook vs Worksheet, Columns/Rows/Cell Address (e.g., B3), Sheet Right-to-Left, and Cell Formatting.':
    'کتاب کار و کاربرگ اکسل، ستون‌ها، سطرها و آدرس سلول، راست‌به‌چپ کردن کاربرگ و قالب‌بندی عددی سلول‌ها.',
  'AutoFill / Fill Handle (Dates, Series), Starting Formulas with =, Basic Arithmetic (+, -, *, /), and Dynamic Recalculation.':
    'پرکردن خودکار سری‌ها و تاریخ‌ها، نوشتن فرمول با علامت =، عملیات ریاضی پایه و محاسبه پویا با آدرس سلول‌ها.',
  'Core Excel Functions: =SUM(), =AVERAGE(), =MAX(), =MIN(), =COUNT() vs =COUNTA(), and AutoSum (Alt + =).':
    'توابع کلیدی اکسل: SUM، AVERAGE، MAX، MIN، تفاوت COUNT و COUNTA و جمع خودکار با Alt+=.',
  'Relative vs Absolute References ($A$1 / F4 Key) and Conditional Logic with =IF(condition, value_if_true, value_if_false).':
    'ارجاع نسبی در برابر ارجاع مطلق ($A$1 با کلید F4) و منطق شرطی با تابع =IF.',
  'Excel Charts (Column, Line, Pie), Selecting Data Without Totals, Sorting (A-Z / Largest-Smallest), and AutoFilter.':
    'نمودارهای اکسل (ستونی، خطی، دایره‌ای)، انتخاب داده بدون ردیف جمع، مرتب‌سازی و فیلتر خودکار.',
  'Excel Formula Errors (#DIV/0!, #NAME?, #VALUE!, #REF!) and Print Setup (Print Titles, Fit Sheet on One Page, Gridlines).':
    'خطاهای فرمول اکسل (#DIV/0!، #NAME?، #VALUE!، #REF!) و تنظیمات چاپ (تکرار عناوین و جا دادن جدول در یک صفحه).',
  'Creating Presentations, New Slide (Ctrl+M vs Ctrl+N), Slide Layouts, and Slide Sorter View.':
    'ساخت فایل ارائه پاورپوینت، افزودن اسلاید جدید، چیدمان اسلایدها و نمای مرتب‌سازی اسلایدها.',
  'Design Themes, Theme Variants, Color Contrast, Font Sizing (24pt+ Body / 36pt+ Title), and Widescreen 16:9 Slide Size.':
    'تم‌های طراحی و رنگ‌بندی، کنتراست خوانا، اندازه فونت استاندارد ارائه و ابعاد عریض ۱۶:۹.',
  'Insert Pictures, Crop to Shape, Shapes & Icons, Convert List to SmartArt, and Arrange / Align Objects.':
    'درج تصویر، برش درون شکل، اشکال و آیکون‌ها، تبدیل متن به SmartArt و ترازبندی اشیاء.',
  'Inserting Tables, Data Charts (Column/Pie via Embedded Excel Grid), and Embedding Video / Audio Clips.':
    'درج جدول، نمودارهای آماری متصل به جدول داده و قرار دادن فایل‌های ویدیویی و صوتی در اسلاید.',
  "Slide Master (View > Slide Master), Slide Numbers (Don't Show on Title Slide), Speaker Notes, and Presenter View / Handouts.":
    'اسلاید الگو (Slide Master)، شماره‌گذاری اسلایدها بدون اسلاید اول، یادداشت سخنران و نمای ارائه.',
  'Slide Transitions vs Object Animations, Interactive Hyperlinks (Place in This Document), and Slide Show Presentation Shortcuts.':
    'گذار بین اسلایدها در برابر انیمیشن اشیاء، پیوندهای تعاملی درون ارائه و میانبرهای اجرای نمایش.',
  'Relational Database Concepts, Excel vs Access, Table Anatomy (Record/Field), and 4 Core Objects (Table, Query, Form, Report).':
    'مفاهیم پایگاه داده رابطه‌ای، مقایسه اکسل و اکسس، ساختار جدول (رکورد و فیلد) و چهار شیء اصلی اکسس.',
  'Creating Databases (.accdb), Table Design View, Data Types (Short Text, Number, Currency, Date/Time, Yes/No, AutoNumber).':
    'ساخت پایگاه داده با پسوند accdb، نمای طراحی جدول و انتخاب نوع داده‌های استاندارد در اکسس.',
  'Primary Key Uniqueness, Required Property, Validation Rule & Validation Text, and Input Mask.':
    'یکتایی کلید اصلی، ویژگی اجباری بودن فیلد، قوانین اعتبارسنجی داده و الگوی ورودی (Input Mask).',
  'Table Relationships (One-to-Many), Foreign Key, and Enforcing Referential Integrity.':
    'روابط یک‌به‌چند میان جداول، مفهوم کلید خارجی و اعمال یکپارچگی ارجاعی.',
  'Query Design View, Selecting Fields, Sorting, and Criteria Operators (>=, Between...And, Like "س*", And/Or).':
    'نمای طراحی پرس‌وجو، انتخاب فیلدها، مرتب‌سازی و عملگرهای شرطی جستجو در اکسس.',
  'Creating Data Entry Forms (Form Wizard, Navigation Buttons) and Grouped Printable Reports (Report Wizard, Sorting/Grouping).':
    'ساخت فرم‌های ورود داده با جادوگر فرم و تهیه گزارش‌های چاپی دسته‌بندی‌شده با جادوگر گزارش.',
  'Cloud Storage Fundamentals (Google Drive & OneDrive), Cross-Device Syncing, and Cloud vs Local USB Backup.':
    'مبانی فضای ذخیره‌سازی ابری (گوگل درایو و وان‌درایو)، همگام‌سازی بین دستگاه‌ها و مقایسه با فلش مموری.',
  'Creating Cloud Folders & Online Docs (Google Docs/Office Online), Uploading, Downloading (PDF/DOCX), and Offline Access.':
    'ساخت پوشه و سند آنلاین در فضای ابری، بارگذاری، دریافت خروجی PDF/Word و دسترسی آفلاین.',
  'File Sharing Permissions (Viewer vs Commenter vs Editor), Restricted vs Anyone with the Link, and Principle of Least Privilege.':
    'سطوح دسترسی اشتراک‌گذاری فایل (بیننده، نظرگذار، ویرایشگر) و اصل کمترین دسترسی مجاز.',
  'Online Calendars (Scheduling, Recurring Events, Reminders, Time Zones) and Video Conferencing Etiquette (Mute, Window Share).':
    'تقویم آنلاین، رویدادهای تکرارشونده و مناطق زمانی، و آداب امنیتی جلسات ویدیویی.',
  'Strong Passwords (12+ Chars, Unique), Two-Factor Authentication (2FA), Password Managers, and Public Wi-Fi Risks.':
    'رمزهای عبور قوی و یکتا، احراز هویت دو مرحله‌ای، مدیر رمز عبور و خطرات شبکه‌های وای‌فای عمومی.',
  'Version History Recovery in Cloud Docs, 3-2-1 Backup Strategy, Local JSON Backup, and Offline Single-File Archive.':
    'بازیابی تاریخچه نسخه‌ها در اسناد ابری، راهبرد پشتیبان ۳-۲-۱، پشتیبان‌گیری محلی JSON و بایگانی آفلاین.',
};

const PHRASE_TRANSLATION_PAIRS: [RegExp, string][] = [
  [/Computer Essentials & IT Fundamentals/gi, 'مفاهیم پایه فناوری اطلاعات و کار با رایانه'],
  [/Online Essentials & Internet Communication/gi, 'مفاهیم پایه اینترنت و ارتباطات آنلاین'],
  [/Digital Skills & Online Collaboration/gi, 'مهارت‌های دیجیتال و همکاری آنلاین'],
  [/Microsoft Support Official Training/gi, 'آموزش رسمی پشتیبانی مایکروسافت'],
  [/Microsoft 365 Training Center/gi, 'مرکز آموزش رسمی مایکروسافت ۳۶۵'],
  [/Microsoft Support Training/gi, 'آموزش رسمی پشتیبانی مایکروسافت'],
  [/Microsoft Edge Official Guide/gi, 'راهنمای رسمی مرورگر مایکروسافت اج'],
  [/Microsoft Outlook Official Training/gi, 'آموزش رسمی مایکروسافت اوت‌لوک'],
  [/Microsoft OneDrive Official Training/gi, 'آموزش رسمی مایکروسافت وان‌درایو'],
  [/Microsoft PowerPoint Charts & Media/gi, 'راهنمای نمودار و چندرسانه‌ای پاورپوینت'],
  [/Microsoft Word Page Layout Guide/gi, 'راهنمای صفحه‌آرایی و چاپ ورد'],
  [/Microsoft Excel Charts Guide/gi, 'راهنمای نمودارها و فیلتر اکسل'],
  [/Microsoft Access Queries Guide/gi, 'راهنمای طراحی کوئری در اکسس'],
  [/Microsoft 365 Word Training/gi, 'آموزش رسمی مایکروسافت ۳۶۵ (ورد)'],
  [/Microsoft 365 Excel Training/gi, 'آموزش رسمی مایکروسافت ۳۶۵ (اکسل)'],
  [/Microsoft 365 PowerPoint Training/gi, 'آموزش رسمی مایکروسافت ۳۶۵ (پاورپوینت)'],
  [/Microsoft 365 Access Training/gi, 'آموزش رسمی مایکروسافت ۳۶۵ (اکسس)'],
  [/Microsoft Learn/gi, 'آموزش رسمی مایکروسافت لرن'],
  [/Microsoft PowerPoint/gi, 'مایکروسافت پاورپوینت'],
  [/Microsoft Access/gi, 'مایکروسافت اکسس'],
  [/Microsoft Excel/gi, 'مایکروسافت اکسل'],
  [/Microsoft Word/gi, 'مایکروسافت ورد'],
  [/Microsoft Edge/gi, 'مایکروسافت اج'],
  [/Computer Essentials/gi, 'مفاهیم پایه رایانه'],
  [/Online Essentials/gi, 'مفاهیم پایه اینترنت'],
  [/Word Processing/gi, 'واژه‌پرداز ورد'],
  [/Spreadsheets/gi, 'صفحه‌گسترده اکسل'],
  [/Using Databases/gi, 'کار با پایگاه داده اکسس'],
  [/Presentation/gi, 'ارائه مطالب پاورپوینت'],
  [/Table of Contents/gi, 'فهرست مطالب خودکار'],
  [/Referential Integrity/gi, 'یکپارچگی ارجاعی'],
  [/Different First Page/gi, 'تفاوت صفحه اول (حذف شماره از جلد)'],
  [/Right-to-Left Text Direction/gi, 'جهت متن راست‌به‌چپ فارسی'],
  [/Sheet Right-to-Left/gi, 'چیدمان راست‌به‌چپ کاربرگ'],
  [/Format Painter/gi, 'قلم‌موی کپی قالب (Format Painter)'],
  [/Find & Replace/gi, 'جستجو و جایگزینی'],
  [/File Explorer/gi, 'مرورگر فایل‌های ویندوز'],
  [/Recycle Bin/gi, 'سطل زباله ویندوز'],
  [/Start Menu/gi, 'منوی شروع (Start)'],
  [/Taskbar/gi, 'نوار وظیفه پایین صفحه'],
  [/Blank Document/gi, 'سند خالی جدید'],
  [/Page Break/gi, 'شکست صفحه (صفحه جدید)'],
  [/Insert Table/gi, 'درج جدول'],
  [/Merge Cells/gi, 'ادغام سلول‌ها'],
  [/Page Layout/gi, 'چیدمان و تنظیمات صفحه'],
  [/Page Setup/gi, 'تنظیمات چاپ و صفحه'],
  [/Page Number/gi, 'شماره‌گذاری صفحه'],
  [/Header \/ Footer/gi, 'سرصفحه و پاصفحه'],
  [/Headers & Footers/gi, 'سرصفحه و پاصفحه'],
  [/Wrap Text/gi, 'چرخش و جای‌گذاری متن دور تصویر'],
  [/Mail Merge/gi, 'ادغام پستی (تولید انبوه نامه)'],
  [/Fill Handle/gi, 'دسته پرکننده خودکار (Fill Handle)'],
  [/AutoFill/gi, 'پرکردن خودکار سری‌ها'],
  [/AutoSum/gi, 'جمع خودکار'],
  [/Absolute Reference/gi, 'ارجاع مطلق (آدرس قفل‌شده)'],
  [/Relative Reference/gi, 'ارجاع نسبی'],
  [/Freeze Panes/gi, 'ثابت نگه داشتن سطر/ستون عناوین'],
  [/Print Titles/gi, 'تکرار ردیف عناوین در صفحات چاپ'],
  [/Slide Master/gi, 'اسلاید مادر (الگوی کل اسلایدها)'],
  [/Slide Sorter/gi, 'نمای مرتب‌سازی اسلایدها'],
  [/Slide Show/gi, 'اجرای تمام‌صفحه ارائه'],
  [/New Slide/gi, 'افزودن اسلاید جدید'],
  [/Speaker Notes/gi, 'یادداشت‌های سخنران'],
  [/Design View/gi, 'نمای طراحی ساختار'],
  [/Datasheet View/gi, 'نمای برگه داده (جدول)'],
  [/Form Wizard/gi, 'جادوگر ساخت فرم'],
  [/Report Wizard/gi, 'جادوگر ساخت گزارش چاپی'],
  [/Primary Key/gi, 'کلید اصلی یکتا'],
  [/Foreign Key/gi, 'کلید خارجی'],
  [/Validation Rule/gi, 'قانون اعتبارسنجی داده'],
  [/Validation Text/gi, 'پیام خطای اعتبارسنجی'],
  [/Input Mask/gi, 'الگوی اجباری ورود داده'],
  [/Data Types/gi, 'انواع داده فیلدها'],
  [/Short Text/gi, 'متن کوتاه'],
  [/AutoNumber/gi, 'شماره‌گذاری خودکار'],
  [/Motherboard/gi, 'مادربرد (برد اصلی)'],
  [/Power Supply/gi, 'منبع تغذیه (پاور)'],
  [/Touchscreen/gi, 'صفحه لمسی'],
  [/Windows Security/gi, 'امنیت داخلی ویندوز'],
  [/Windows 11/gi, 'ویندوز ۱۱'],
  [/Windows/gi, 'ویندوز'],
  [/Printer Queue/gi, 'صف چاپگر'],
  [/Two-Factor Authentication/gi, 'احراز هویت دو مرحله‌ای'],
  [/Version History/gi, 'تاریخچه نسخه‌ها و ویرایش‌ها'],
  [/Cloud Storage/gi, 'فضای ذخیره‌سازی ابری'],
  [/Google Drive/gi, 'گوگل درایو'],
  [/Google Docs/gi, 'گوگل داکس (اسناد آنلاین)'],
  [/Google Calendar/gi, 'تقویم گوگل'],
  [/OneDrive/gi, 'فضای ابری وان‌درایو'],
  [/Incognito \/ Private/gi, 'مرور خصوصی (ناشناس)'],
  [/Incognito/gi, 'حالت مرور خصوصی (ناشناس)'],
  [/Phishing/gi, 'فیشینگ (کلاهبرداری اینترنتی)'],
  [/Ransomware/gi, 'باج‌افزار (قفل‌کننده فایل‌ها)'],
  [/Malware/gi, 'بدافزار'],
  [/Bookmark/gi, 'نشانک (ذخیره نشانی سایت)'],
  [/Bookmarks/gi, 'نشانک‌ها'],
  [/Browsing History/gi, 'تاریخچه مرور وب'],
  [/Hyperlink/gi, 'پیوند (لینک تعاملی)'],
  [/Shortcut/gi, 'کلید میانبر'],
  [/Header/gi, 'سرصفحه'],
  [/Footer/gi, 'پاصفحه'],
  [/Margins/gi, 'حاشیه‌های صفحه'],
  [/Justify/gi, 'تراز هم‌تراز از دو طرف'],
  [/Formula/gi, 'فرمول محاسباتی'],
  [/Function/gi, 'تابع آماده'],
  [/Column Chart/gi, 'نمودار ستونی'],
  [/Line Chart/gi, 'نمودار خطی'],
  [/Pie Chart/gi, 'نمودار دایره‌ای'],
  [/Workbook/gi, 'کتاب کار اکسل'],
  [/Worksheet/gi, 'کاربرگ (شیت)'],
  [/Query/gi, 'پرس‌وجو (کوئری)'],
  [/Queries/gi, 'پرس‌وجوها'],
  [/Criteria/gi, 'شرط جستجو'],
  [/Download/gi, 'دانلود / دریافت'],
  [/Upload/gi, 'بارگذاری / آپلود'],
  [/Settings/gi, 'تنظیمات'],
  [/Password/gi, 'رمز عبور'],
  [/Database/gi, 'پایگاه داده'],
  [/Attachment/gi, 'فایل پیوست'],
  [/Reply All/gi, 'پاسخ به همه'],
  [/Forward/gi, 'هدایت پیام'],
  [/Reply/gi, 'پاسخ'],
  [/Drafts/gi, 'پیش‌نویس‌ها'],
  [/Trash/gi, 'سطل زباله'],
  [/Inbox/gi, 'صندوق ورودی'],
  [/Viewer/gi, 'فقط بیننده'],
  [/Commenter/gi, 'نظرگذار'],
  [/Editor/gi, 'ویرایشگر'],
  // ===== Expanded ICDL 7-Skill Phrases, Ribbon Commands & Formulas =====
  [/Conditional Formatting/gi, 'قالب‌بندی شرطی'],
  [/Data Validation/gi, 'اعتبارسنجی داده‌ها'],
  [/Text Wrapping/gi, 'شکستن خودکار متن در سلول'],
  [/Wrap Text/gi, 'شکستن متن / التفاف متن'],
  [/Merge & Center/gi, 'ادغام و وسط‌چین کردن'],
  [/Orientation/gi, 'جهت صفحه (عمودی / افقی)'],
  [/Portrait/gi, 'عمودی (Portrait)'],
  [/Landscape/gi, 'افقی (Landscape)'],
  [/Line Spacing/gi, 'فاصله بین خطوط'],
  [/Bullets & Numbering/gi, 'نشانه‌گذاری و شماره‌گذاری فهرست'],
  [/Track Changes/gi, 'پیگیری تغییرات سند'],
  [/Update Table/gi, 'به‌روزرسانی فهرست مطالب'],
  [/Insert Citation/gi, 'درج ارجاع و منبع'],
  [/Watermark/gi, 'نقش پس‌زمینه (واترمارک)'],
  [/Page Border/gi, 'کادر دور صفحه'],
  [/Page Color/gi, 'رنگ پس‌زمینه صفحه'],
  [/Drop Cap/gi, 'حرف آغازین بزرگ'],
  [/Find & Select/gi, 'جستجو و انتخاب'],
  [/Sort & Filter/gi, 'مرتب‌سازی و فیلتر'],
  [/PivotTable|Pivot Table/gi, 'جدول محوری (خلاصه‌سازی داده)'],
  [/Sparklines/gi, 'نمودارهای کوچک درون‌سلولی'],
  [/Cell Styles/gi, 'سبک‌های آماده سلول'],
  [/Format as Table/gi, 'قالب‌بندی به شکل جدول'],
  [/Number Format/gi, 'قالب عددی سلول'],
  [/Accounting/gi, 'حسابداری (مالی)'],
  [/Currency/gi, 'ارز / واحد پول'],
  [/Percentage/gi, 'درصد (٪)'],
  [/Comma Style/gi, 'جداکننده هزارگان'],
  [/Increase Decimal/gi, 'افزایش رقم اعشار'],
  [/Decrease Decimal/gi, 'کاهش رقم اعشار'],
  [/Remove Duplicates/gi, 'حذف ردیف‌های تکراری'],
  [/Text to Columns/gi, 'تقسیم متن به چند ستون'],
  [/Flash Fill/gi, 'پر کردن هوشمند الگو'],
  [/Goal Seek/gi, 'یافتن مقدار هدف'],
  [/Data Labels/gi, 'برچسب‌های عددی روی نمودار'],
  [/Legend/gi, 'راهنمای رنگ نمودار'],
  [/Axis Title/gi, 'عنوان محور نمودار'],
  [/Gridlines/gi, 'خطوط راهنمای شبکه'],
  [/Print Area/gi, 'محدوده مشخص چاپ'],
  [/Fit Sheet on One Page/gi, 'جا دادن کل کاربرگ در یک صفحه'],
  [/Slide Layout/gi, 'چیدمان اسلاید'],
  [/Slide Transition/gi, 'جلوه گذار بین اسلایدها'],
  [/Transitions/gi, 'جلوه‌های گذار اسلاید'],
  [/Animations/gi, 'انیمیشن‌های اشیاء'],
  [/Animation Pane/gi, 'پنجره مدیریت انیمیشن‌ها'],
  [/Trigger/gi, 'اجرای مشروط با کلیک'],
  [/Action Button/gi, 'دکمه عملیاتی تعاملی'],
  [/Presenter View/gi, 'نمای ویژه سخنران'],
  [/Rehearse Timings/gi, 'تمرین و زمان‌بندی ارائه'],
  [/Eyedropper/gi, 'قطره‌چکان انتخاب رنگ'],
  [/Shape Fill/gi, 'رنگ درون شکل'],
  [/Shape Outline/gi, 'رنگ و ضخامت خط دور شکل'],
  [/Shape Effects/gi, 'سایه و جلوه شکل'],
  [/Bring to Front/gi, 'آوردن به جلوترین لایه'],
  [/Send to Back/gi, 'بردن به پشت‌ترین لایه'],
  [/Group Objects/gi, 'گروه‌بندی اشیاء'],
  [/Crop to Shape/gi, 'برش تصویر درون شکل'],
  [/Remove Background/gi, 'حذف پس‌زمینه تصویر'],
  [/SmartArt/gi, 'نمودار گرافیکی هوشمند (SmartArt)'],
  [/Handouts/gi, 'جزوه چاپی چند اسلاید در صفحه'],
  [/Reading View/gi, 'نمای مطالعه'],
  [/Normal View/gi, 'نمای عادی طراحی'],
  [/Table Design/gi, 'طراحی ساختار جدول'],
  [/Query Design/gi, 'طراحی پرس‌وجو'],
  [/Query Wizard/gi, 'جادوگر ساخت پرس‌وجو'],
  [/Relationship/gi, 'رابطه بین جداول'],
  [/Relationships/gi, 'روابط میان جدول‌ها'],
  [/One-to-Many/gi, 'رابطه یک‌به‌چند'],
  [/Many-to-Many/gi, 'رابطه چندبه‌چند'],
  [/One-to-One/gi, 'رابطه یک‌به‌یک'],
  [/Field Size/gi, 'حداکثر طول مجاز فیلد'],
  [/Default Value/gi, 'مقدار پیش‌فرض خودکار'],
  [/Indexed/gi, 'شاخص‌گذاری‌شده برای جستجوی سریع'],
  [/Lookup Wizard/gi, 'لیست انتخاب کشویی از جدول دیگر'],
  [/Long Text/gi, 'متن طولانی (توضیحات)'],
  [/Date\/Time/gi, 'تاریخ و ساعت'],
  [/Yes\/No/gi, 'بله / خیر (منطقی)'],
  [/Navigation Pane/gi, 'نوار پیمایش اشیاء پایگاه داده'],
  [/Compact and Repair/gi, 'فشرده‌سازی و ترمیم پایگاه داده'],
  [/Switchboard/gi, 'صفحه اصلی منوی اکسس'],
  [/Print Preview/gi, 'پیش‌نمایش پیش از چاپ'],
  [/File Extension/gi, 'پسوند فایل'],
  [/Control Panel/gi, 'پانل کنترل تنظیمات'],
  [/Task Manager/gi, 'مدیریت برنامه‌ها و پردازش‌ها'],
  [/Device Manager/gi, 'مدیریت سخت‌افزارها'],
  [/Disk Cleanup/gi, 'پاکسازی فایل‌های اضافی دیسک'],
  [/Defragment/gi, 'یکپارچه‌سازی دیسک'],
  [/Screen Resolution/gi, 'وضوح تصویر نمایشگر'],
  [/Display Scaling/gi, 'مقیاس بزرگ‌نمایی نمایشگر'],
  [/Night Light/gi, 'نور گرم شبانه محافظ چشم'],
  [/Airplane Mode/gi, 'حالت پرواز'],
  [/Wi-Fi/gi, 'شبکه بی‌سیم وای‌فای'],
  [/Bluetooth/gi, 'بلوتوث'],
  [/Clipboard/gi, 'حافظه موقت کپی (کلیپ‌بورد)'],
  [/Snipping Tool/gi, 'ابزار برش تصویر از صفحه'],
  [/Compression|Compress/gi, 'فشرده‌سازی'],
  [/Extract All/gi, 'خارج کردن فایل‌ها از حالت فشرده'],
  [/Hidden Files/gi, 'فایل‌های مخفی سیستم'],
  [/Read-only/gi, 'فقط خواندنی (بدون اجازه تغییر)'],
  [/Wildcard/gi, 'کاراکتر جایگزین جستجو (* و ?)'],
  [/Folder Hierarchy/gi, 'ساختار درختی پوشه‌ها'],
  [/Peripheral/gi, 'دستگاه جانبی'],
  [/Scanner/gi, 'اسکنر (ورودی تصویر)'],
  [/Webcam/gi, 'دوربین وب (وب‌کم)'],
  [/Speakers/gi, 'بلندگوها'],
  [/Monitor/gi, 'صفحه نمایش (مانیتور)'],
  [/Printer/gi, 'چاپگر (پرینتر)'],
  [/Hard Drive|HDD/gi, 'هارد دیسک مکانیکی'],
  [/SSD/gi, 'حافظه پرسرعت SSD'],
  [/USB/gi, 'درگاه فلش و تجهیزات جانبی'],
  [/HDMI/gi, 'کابل انتقال تصویر و صدا (HDMI)'],
  [/Search Engine/gi, 'موتور جستجو'],
  [/Search Operator/gi, 'عملگر جستجوی حرفه‌ای'],
  [/URL/gi, 'نشانی اینترنتی وب‌سایت'],
  [/Domain Name|Domain/gi, 'نام دامنه وب‌سایت'],
  [/HTTPS/gi, 'پروتکل امن و رمزنگاری‌شده وب'],
  [/Cookie|Cookies/gi, 'کوکی‌ها (فایل‌های کوچک اطلاعات مرور)'],
  [/Cache/gi, 'حافظه پنهان مرورگر'],
  [/Popup|Pop-up/gi, 'پنجره بازشو (پاپ‌آپ)'],
  [/Firewall/gi, 'دیواره آتش (محافظ شبکه)'],
  [/Antivirus/gi, 'آنتی‌ویروس'],
  [/Encryption/gi, 'رمزنگاری اطلاعات'],
  [/Spam|Junk/gi, 'هرزنامه (ایمیل ناخواسته)'],
  [/Signature/gi, 'امضای دیجیتال یا متنی ایمیل'],
  [/Out of Office/gi, 'پاسخ خودکار در زمان عدم حضور'],
  [/Carbon Copy|CC/gi, 'رونوشت آشکار (CC)'],
  [/Blind Carbon Copy|BCC/gi, 'رونوشت مخفی (BCC)'],
  [/Subject/gi, 'موضوع ایمیل'],
  [/Recurring Event/gi, 'رویداد تکرارشونده در تقویم'],
  [/Time Zone/gi, 'منطقه زمانی'],
  [/Mute Mic|Mute/gi, 'بی‌صدا کردن میکروفن'],
  [/Share Screen/gi, 'اشتراک‌گذاری صفحه‌نمایش'],
  [/Share Window/gi, 'اشتراک‌گذاری فقط یک پنجره'],
  [/Backup/gi, 'نسخه پشتیبان'],
  [/Restore/gi, 'بازیابی'],
  [/Sync|Syncing/gi, 'همگام‌سازی خودکار'],
  [/Offline Access/gi, 'دسترسی بدون اینترنت'],
  [/Restricted/gi, 'محدود فقط به افراد مجاز'],
  [/Anyone with the link/gi, 'هر کسی که لینک را دارد'],
  [/Make available offline/gi, 'ذخیره برای دسترسی آفلاین'],
  [/Password Manager/gi, 'مدیریت‌کننده رمزهای عبور'],
  [/Ergonomics/gi, 'ارگونومی و سلامت کار با رایانه'],
  // ===== Common Words for Custom Sentence Word-by-Word Fallback =====
  [/\bhighlights\b/gi, 'برجسته می‌کند'],
  [/\bhighlight\b/gi, 'برجسته کردن'],
  [/\bcells\b/gi, 'سلول‌ها'],
  [/\bcell\b/gi, 'سلول'],
  [/\bbased on\b/gi, 'بر اساس'],
  [/\brules\b/gi, 'قوانین'],
  [/\brule\b/gi, 'قانون'],
  [/\bcreate\b/gi, 'ایجاد'],
  [/\bopen\b/gi, 'باز کردن'],
  [/\bclose\b/gi, 'بستن'],
  [/\bsave\b/gi, 'ذخیره'],
  [/\bdelete\b/gi, 'حذف'],
  [/\brename\b/gi, 'تغییر نام'],
  [/\bcopy\b/gi, 'کپی'],
  [/\bpaste\b/gi, 'جایگذاری'],
  [/\bcut\b/gi, 'برش'],
  [/\bmove\b/gi, 'جابه‌جایی'],
  [/\bselect\b/gi, 'انتخاب'],
  [/\bformat\b/gi, 'قالب‌بندی'],
  [/\bfont\b/gi, 'قلم (فونت)'],
  [/\bcolor\b/gi, 'رنگ'],
  [/\bsize\b/gi, 'اندازه'],
  [/\btable\b/gi, 'جدول'],
  [/\bchart\b/gi, 'نمودار'],
  [/\bslide\b/gi, 'اسلاید'],
  [/\bfolder\b/gi, 'پوشه'],
  [/\bfiles\b/gi, 'فایل‌ها'],
  [/\bfile\b/gi, 'فایل'],
  [/\bdocument\b/gi, 'سند'],
  [/\breport\b/gi, 'گزارش'],
  [/\bform\b/gi, 'فرم'],
  [/\bfield\b/gi, 'فیلد'],
  [/\brecord\b/gi, 'رکورد'],
  [/\brow\b/gi, 'سطر'],
  [/\brows\b/gi, 'سطرها'],
  [/\bcolumn\b/gi, 'ستون'],
  [/\bcolumns\b/gi, 'ستون‌ها'],
  [/\bprint\b/gi, 'چاپ'],
  [/\bsearch\b/gi, 'جستجو'],
  [/\bfilter\b/gi, 'فیلتر'],
  [/\bsort\b/gi, 'مرتب‌سازی'],
  [/\bshare\b/gi, 'اشتراک‌گذاری'],
  [/\bprotect\b/gi, 'محافظت'],
  [/\bsecurity\b/gi, 'امنیت'],
  [/\bprivacy\b/gi, 'حریم خصوصی'],
  [/\bnetwork\b/gi, 'شبکه'],
  [/\binternet\b/gi, 'اینترنت'],
  [/\bemail\b/gi, 'ایمیل'],
  [/\bbrowser\b/gi, 'مرورگر'],
  [/\bkeyboard\b/gi, 'صفحه‌کلید'],
  [/\bmouse\b/gi, 'ماوس'],
  [/\bscreen\b/gi, 'صفحه‌نمایش'],
  [/\bdesktop\b/gi, 'میز کار'],
  [/\bwindow\b/gi, 'پنجره'],
  [/\bbutton\b/gi, 'دکمه'],
  [/\bmenu\b/gi, 'منو'],
  [/\busing\b/gi, 'با استفاده از'],
  [/\bwith\b/gi, 'با'],
  [/\band\b/gi, 'و'],
  [/\bin\b/gi, 'در'],
];

const KEY_PERSIAN_LABELS: Record<string, string> = {
  Ctrl: 'کنترل (Ctrl)',
  Shift: 'شیفت (Shift)',
  Alt: 'آلت (Alt)',
  Win: 'کلید پنجره (Win)',
  Enter: 'اینتر (تأیید/خط بعد)',
  Tab: 'تَب (پَرش)',
  Esc: 'انصراف (Esc)',
  Del: 'حذف (Delete)',
  Delete: 'حذف (Delete)',
  Backspace: 'حذف به عقب',
  Space: 'فاصله (Space)',
  'PrtSc': 'عکس از صفحه',
  Home: 'ابتدای خط',
  End: 'انتهای خط',
  F1: 'راهنما (F1)',
  F2: 'تغییر نام (F2)',
  F4: 'قفل آدرس/تکرار (F4)',
  F5: 'نوسازی/اجرای اسلاید (F5)',
  F11: 'تمام‌صفحه مرورگر (F11)',
  F12: 'ذخیره با نام جدید (F12)',
};

export function translateShortcutKeyOffline(keyLabel: string): string {
  const trimmed = keyLabel.trim();
  if (KEY_PERSIAN_LABELS[trimmed]) return KEY_PERSIAN_LABELS[trimmed];
  return `کلید ${trimmed}`;
}

export function findExactOfflineTranslation(text: string): string | null {
  if (!text) return null;
  const trimmed = text.trim();
  if (!trimmed) return null;
  if (EXACT_PERSIAN_DICTIONARY[trimmed]) {
    return EXACT_PERSIAN_DICTIONARY[trimmed];
  }
  const normalized = trimmed.replace(/\s+/g, ' ').toLowerCase();
  for (const [key, value] of Object.entries(EXACT_PERSIAN_DICTIONARY)) {
    if (key.replace(/\s+/g, ' ').toLowerCase() === normalized) {
      return value;
    }
  }
  return null;
}

export function translateEnglishTextOffline(text: string): string {
  if (!text) return '';
  const trimmed = text.trim();
  if (!trimmed) return '';

  // 1. Exact Built-in Dictionary Match (100% fluent Persian)
  const exact = findExactOfflineTranslation(trimmed);
  if (exact) {
    return exact;
  }

  // 2. Phrase-by-phrase & word-by-word built-in ICDL terminology translation fallback
  let out = trimmed;
  for (const [pattern, replacement] of PHRASE_TRANSLATION_PAIRS) {
    out = out.replace(pattern, replacement);
  }
  return out;
}

export function registerOfflineTranslationPairs(pairs: Array<{ en: string; fa: string }>): void {
  for (const item of pairs) {
    const en = item.en?.trim();
    const fa = item.fa?.trim();
    if (en && fa && !EXACT_PERSIAN_DICTIONARY[en]) {
      EXACT_PERSIAN_DICTIONARY[en] = fa;
    }
  }
}
