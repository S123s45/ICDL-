import React from 'react';
import { LessonVisualKey } from '../types/icdl';
import { toPersianDigits } from '../utils/assets';

// نمودار و تصویر اختصاصی سخت‌افزاری و نرم‌افزاری برای هر درس و موضوع
export const LessonHardwareDiagram: React.FC<{
  visualKey: LessonVisualKey;
  caption?: string;
}> = ({ visualKey, caption }) => {
  const titleMap: Record<LessonVisualKey, string> = {
    cpu: 'واحد پردازش مرکزی (CPU — مغز متفکر رایانه)',
    ram: 'حافظه موقت (RAM) در مقایسه با حافظه دائمی (SSD/HDD)',
    storage: 'هارد دیسک مکانیکی (HDD) و ذخیره‌سازهای دائمی',
    'ssd-nvme': 'حافظه حالت جامد پرسرعت (SATA SSD و M.2 NVMe)',
    motherboard: 'مادربرد (Motherboard) — برد اصلی و ارتباط‌دهنده قطعات',
    'power-supply': 'منبع تغذیه (Power Supply / PSU) — تأمین برق پایدار قطعات',
    ports: 'درگاه‌ها و پورت‌های ارتباطی (USB-A، USB-C، HDMI، LAN و جک صدا)',
    'keyboard-mouse': 'صفحه‌کلید و ماوس — ابزارهای اصلی ورود دستور و متن',
    'monitor-printer': 'نمایشگر (Monitor) و چاپگر (Printer) — ابزارهای خروجی',
    'windows-desktop': 'نمای میز کار ویندوز: منوی شروع، آیکون‌ها و نوار وظیفه',
    'windows-files': 'ساختار درختی پوشه‌ها، فایل‌ها و پسوندها در File Explorer',
    'word-doc': 'محیط واژه‌پرداز Word: چیدمان راست‌به‌چپ، پاراگراف و چاپ',
    'excel-sheet': 'ساختار صفحه‌گسترده Excel: ردیف‌ها، ستون‌ها، سلول و نوار فرمول',
    'powerpoint-slide': 'ساختار اسلاید در PowerPoint: عنوان، محتوا، نمودار و پیوند',
    'access-db': 'مدل رابطه‌ای پایگاه داده Access: کلید اصلی و اتصال جداول',
    'cloud-security': 'همگام‌سازی ابری و امنیت دیجیتال (HTTPS و رمز دومرحله‌ای)',
    hardware: 'اجزای سخت‌افزاری رایانه و تجهیزات جانبی',
    office: 'مجموعه نرم‌افزارهای اداری آفیس',
    network: 'شبکه اینترنت و ارتباطات آنلاین',
    workspace: 'محیط مطالعه دیجیتال آکادمی هوشمند ICDL',
  };

  const renderGraphic = () => {
    switch (visualKey) {
      case 'cpu':
        return (
          <svg viewBox="0 0 420 200" className="h-52 w-full" aria-label={titleMap.cpu}>
            <rect width="420" height="200" fill="#0F172A" rx="12" />
            <g stroke="#0369A1" strokeWidth="2" opacity="0.45">
              <line x1="30" y1="60" x2="145" y2="60" />
              <line x1="30" y1="100" x2="145" y2="100" />
              <line x1="30" y1="140" x2="145" y2="140" />
              <line x1="275" y1="60" x2="390" y2="60" />
              <line x1="275" y1="100" x2="390" y2="100" />
              <line x1="275" y1="140" x2="390" y2="140" />
            </g>
            <rect x="145" y="35" width="130" height="130" rx="10" fill="#1E293B" stroke="#38BDF8" strokeWidth="2.5" />
            <g fill="#F59E0B">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <React.Fragment key={i}>
                  <rect x={156 + i * 19} y="25" width="8" height="10" rx="2" />
                  <rect x={156 + i * 19} y="165" width="8" height="10" rx="2" />
                </React.Fragment>
              ))}
            </g>
            <rect x="165" y="55" width="90" height="90" rx="6" fill="#0284C7" opacity="0.25" stroke="#7DD3FC" />
            <rect x="173" y="63" width="34" height="34" rx="4" fill="#0EA5E9" />
            <rect x="213" y="63" width="34" height="34" rx="4" fill="#0EA5E9" />
            <rect x="173" y="103" width="34" height="34" rx="4" fill="#0284C7" />
            <rect x="213" y="103" width="34" height="34" rx="4" fill="#0284C7" />
            <text x="210" y="189" textAnchor="middle" fill="#E2E8F0" fontSize="11" fontWeight="bold">
              CPU · هسته‌های پردازشی و واحد کنترل (واحد سرعت: GHz)
            </text>
            <text x="75" y="52" textAnchor="middle" fill="#7DD3FC" fontSize="10">ورودی داده‌ها</text>
            <text x="345" y="52" textAnchor="middle" fill="#34D399" fontSize="10">خروجی پردازش</text>
          </svg>
        );
      case 'ram':
        return (
          <svg viewBox="0 0 420 200" className="h-52 w-full" aria-label={titleMap.ram}>
            <rect width="420" height="200" fill="#0F172A" rx="12" />
            <rect x="35" y="42" width="220" height="72" rx="6" fill="#065F46" stroke="#34D399" strokeWidth="2" />
            {[0, 1, 2, 3].map((i) => (
              <rect key={i} x={52 + i * 50} y="56" width="36" height="38" rx="3" fill="#0F172A" stroke="#6EE7B7" />
            ))}
            <rect x="42" y="114" width="206" height="9" rx="1" fill="#FBBF24" />
            <text x="145" y="144" textAnchor="middle" fill="#A7F3D0" fontSize="11" fontWeight="bold">
              حافظه RAM (موقت و پرسرعت)
            </text>
            <text x="145" y="162" textAnchor="middle" fill="#94A3B8" fontSize="10">
              با خاموش شدن برق پاک می‌شود
            </text>
            <text x="275" y="84" textAnchor="middle" fill="#38BDF8" fontSize="16" fontWeight="bold">⇄</text>
            <rect x="295" y="40" width="95" height="78" rx="8" fill="#1E293B" stroke="#38BDF8" strokeWidth="2" />
            <rect x="312" y="56" width="60" height="34" rx="4" fill="#0284C7" opacity="0.4" stroke="#7DD3FC" />
            <text x="342" y="77" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="bold">SSD</text>
            <text x="342" y="144" textAnchor="middle" fill="#BAE6FD" fontSize="11" fontWeight="bold">
              حافظه دائمی
            </text>
            <text x="342" y="162" textAnchor="middle" fill="#94A3B8" fontSize="10">
              ذخیره ماندگار فایل‌ها
            </text>
          </svg>
        );
      case 'storage':
        return (
          <svg viewBox="0 0 420 200" className="h-52 w-full" aria-label={titleMap.storage}>
            <rect width="420" height="200" fill="#0F172A" rx="12" />
            <rect x="24" y="34" width="115" height="122" rx="8" fill="#1E293B" stroke="#94A3B8" strokeWidth="2" />
            <circle cx="81" cy="84" r="34" fill="#334155" stroke="#CBD5E1" strokeWidth="2" />
            <circle cx="81" cy="84" r="10" fill="#0F172A" />
            <line x1="50" y1="126" x2="80" y2="94" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
            <text x="81" y="176" textAnchor="middle" fill="#E2E8F0" fontSize="10" fontWeight="bold">هارد دیسک HDD (مکانیکی)</text>
            <rect x="155" y="42" width="115" height="114" rx="8" fill="#0C4A6E" stroke="#38BDF8" strokeWidth="2" />
            <rect x="173" y="64" width="79" height="44" rx="4" fill="#0F172A" stroke="#7DD3FC" />
            <text x="212" y="90" textAnchor="middle" fill="#38BDF8" fontSize="13" fontWeight="bold">SATA SSD</text>
            <text x="212" y="176" textAnchor="middle" fill="#7DD3FC" fontSize="10" fontWeight="bold">درایو حالت جامد (بدون دیسک)</text>
            <rect x="292" y="62" width="102" height="58" rx="8" fill="#065F46" stroke="#34D399" strokeWidth="2" />
            <rect x="372" y="74" width="28" height="34" rx="2" fill="#CBD5E1" />
            <text x="332" y="95" textAnchor="middle" fill="#ECFDF5" fontSize="12" fontWeight="bold">USB</text>
            <text x="342" y="176" textAnchor="middle" fill="#6EE7B7" fontSize="10" fontWeight="bold">فلش مموری قابل حمل</text>
          </svg>
        );
      case 'ssd-nvme':
        return (
          <svg viewBox="0 0 420 200" className="h-52 w-full" aria-label={titleMap['ssd-nvme']}>
            <rect width="420" height="200" fill="#0F172A" rx="12" />
            {/* M.2 NVMe stick */}
            <rect x="36" y="44" width="230" height="54" rx="5" fill="#065F46" stroke="#34D399" strokeWidth="2" />
            <rect x="44" y="54" width="44" height="34" rx="3" fill="#1E293B" stroke="#94A3B8" />
            <rect x="100" y="54" width="54" height="34" rx="3" fill="#0F172A" stroke="#6EE7B7" />
            <rect x="164" y="54" width="54" height="34" rx="3" fill="#0F172A" stroke="#6EE7B7" />
            <rect x="246" y="52" width="20" height="38" rx="2" fill="#FBBF24" />
            <text x="150" y="118" textAnchor="middle" fill="#6EE7B7" fontSize="11" fontWeight="bold">
              M.2 NVMe SSD · سرعت تا ۷۰۰۰ MB/s
            </text>
            {/* Speed bar comparison */}
            <rect x="40" y="136" width="340" height="12" rx="6" fill="#1E293B" />
            <rect x="40" y="136" width="320" height="12" rx="6" fill="#10B981" />
            <text x="210" y="166" textAnchor="middle" fill="#BAE6FD" fontSize="10">
              مقایسه سرعت: NVMe (بسیار سریع) ≻ SATA SSD (سریع) ≻ HDD (اقتصادی و حجیم)
            </text>
            <rect x="292" y="34" width="98" height="72" rx="8" fill="#1E293B" stroke="#38BDF8" strokeWidth="2" />
            <text x="341" y="74" textAnchor="middle" fill="#7DD3FC" fontSize="11" fontWeight="bold">SATA SSD 2.5"</text>
          </svg>
        );
      case 'motherboard':
        return (
          <svg viewBox="0 0 420 200" className="h-52 w-full" aria-label={titleMap.motherboard}>
            <rect width="420" height="200" fill="#0F172A" rx="12" />
            <rect x="28" y="20" width="364" height="154" rx="8" fill="#1E293B" stroke="#38BDF8" strokeWidth="2" />
            {/* I/O Shield */}
            <rect x="38" y="32" width="28" height="90" rx="4" fill="#475569" stroke="#CBD5E1" />
            <text x="52" y="80" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="bold">I/O</text>
            {/* CPU Socket */}
            <rect x="112" y="36" width="80" height="76" rx="6" fill="#0C4A6E" stroke="#38BDF8" strokeWidth="2" />
            <text x="152" y="78" textAnchor="middle" fill="#E0F2FE" fontSize="10" fontWeight="bold">سوکت CPU</text>
            {/* RAM Slots */}
            {[0, 1, 2, 3].map((i) => (
              <rect key={i} x={224 + i * 16} y="32" width="8" height="84" rx="2" fill="#10B981" />
            ))}
            <text x="254" y="130" textAnchor="middle" fill="#6EE7B7" fontSize="10" fontWeight="bold">اسلات RAM</text>
            {/* PCIe & Chipset */}
            <rect x="92" y="134" width="120" height="12" rx="3" fill="#F59E0B" />
            <text x="152" y="160" textAnchor="middle" fill="#FDE68A" fontSize="9">شیار PCIe کارت گرافیک</text>
            <rect x="308" y="80" width="60" height="52" rx="6" fill="#334155" stroke="#94A3B8" />
            <text x="338" y="110" textAnchor="middle" fill="#E2E8F0" fontSize="9">چیپ‌ست و باتری BIOS</text>
            <text x="210" y="191" textAnchor="middle" fill="#E2E8F0" fontSize="10" fontWeight="bold">
              مادربرد · بستر ارتباط تمام قطعات سخت‌افزاری با یکدیگر
            </text>
          </svg>
        );
      case 'power-supply':
        return (
          <svg viewBox="0 0 420 200" className="h-52 w-full" aria-label={titleMap['power-supply']}>
            <rect width="420" height="200" fill="#0F172A" rx="12" />
            <rect x="44" y="34" width="160" height="122" rx="8" fill="#1E293B" stroke="#F59E0B" strokeWidth="2.5" />
            <circle cx="124" cy="95" r="44" fill="#0F172A" stroke="#475569" strokeWidth="2" />
            <circle cx="124" cy="95" r="12" fill="#F59E0B" />
            <text x="124" y="146" textAnchor="middle" fill="#FDE68A" fontSize="10" fontWeight="bold">فن خنک‌کننده PSU</text>
            {/* Power Rails */}
            <path d="M204 64 L268 64 M204 96 L268 96 M204 128 L268 128" stroke="#FBBF24" strokeWidth="4" />
            <rect x="268" y="42" width="122" height="106" rx="8" fill="#0C4A6E" stroke="#38BDF8" strokeWidth="2" />
            <text x="329" y="70" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="bold">کابل ۲۴ پین مادربرد</text>
            <text x="329" y="96" textAnchor="middle" fill="#7DD3FC" fontSize="10">کابل ۸ پین CPU</text>
            <text x="329" y="122" textAnchor="middle" fill="#6EE7B7" fontSize="10">کابل برق SATA / گرافیک</text>
            <text x="210" y="182" textAnchor="middle" fill="#E2E8F0" fontSize="10" fontWeight="bold">
              منبع تغذیه (PSU) · تبدیل برق شهری ۲۲۰V AC به برق پایدار ۱۲V / ۵V DC
            </text>
          </svg>
        );
      case 'ports':
        return (
          <svg viewBox="0 0 420 200" className="h-52 w-full" aria-label={titleMap.ports}>
            <rect width="420" height="200" fill="#0F172A" rx="12" />
            {/* USB-A */}
            <rect x="26" y="44" width="76" height="44" rx="6" fill="#1E293B" stroke="#38BDF8" strokeWidth="2" />
            <rect x="42" y="59" width="44" height="12" rx="2" fill="#0284C7" />
            <text x="64" y="108" textAnchor="middle" fill="#7DD3FC" fontSize="10" fontWeight="bold">USB 3.0 (آبی)</text>
            {/* USB-C */}
            <rect x="122" y="44" width="76" height="44" rx="6" fill="#1E293B" stroke="#34D399" strokeWidth="2" />
            <rect x="144" y="61" width="32" height="10" rx="5" fill="#10B981" />
            <text x="160" y="108" textAnchor="middle" fill="#6EE7B7" fontSize="10" fontWeight="bold">USB-C (دوطرفه)</text>
            {/* HDMI */}
            <rect x="218" y="44" width="84" height="44" rx="6" fill="#1E293B" stroke="#F59E0B" strokeWidth="2" />
            <polygon points="236,58 284,58 279,72 241,72" fill="#F59E0B" />
            <text x="260" y="108" textAnchor="middle" fill="#FDE68A" fontSize="10" fontWeight="bold">HDMI (تصویر+صدا)</text>
            {/* LAN RJ45 */}
            <rect x="320" y="44" width="76" height="44" rx="6" fill="#1E293B" stroke="#A78BFA" strokeWidth="2" />
            <rect x="342" y="54" width="32" height="24" rx="3" fill="#7C3AED" />
            <text x="358" y="108" textAnchor="middle" fill="#DDD6FE" fontSize="10" fontWeight="bold">LAN (شبکه)</text>
            <text x="210" y="156" textAnchor="middle" fill="#E2E8F0" fontSize="10" fontWeight="bold">
              درگاه‌های ارتباطی لپ‌تاپ و کیس · اتصال مانیتور، اینترنت کابلی، فلش و هدفون
            </text>
          </svg>
        );
      case 'keyboard-mouse':
        return (
          <svg viewBox="0 0 420 200" className="h-52 w-full" aria-label={titleMap['keyboard-mouse']}>
            <rect width="420" height="200" fill="#0F172A" rx="12" />
            <rect x="24" y="42" width="268" height="114" rx="10" fill="#1E293B" stroke="#38BDF8" strokeWidth="2" />
            {[0, 1, 2, 3].map((row) =>
              Array.from({ length: 10 }).map((_, col) => (
                <rect
                  key={`${row}-${col}`}
                  x={36 + col * 24}
                  y={55 + row * 22}
                  width={row === 3 && col === 3 ? 68 : 20}
                  height="16"
                  rx="3"
                  fill={row === 3 && col === 0 ? '#0284C7' : '#334155'}
                />
              ))
            )}
            <text x="158" y="178" textAnchor="middle" fill="#E2E8F0" fontSize="10" fontWeight="bold">صفحه‌کلید (ورودی متن و میانبرها)</text>
            <rect x="318" y="46" width="76" height="110" rx="34" fill="#1E293B" stroke="#34D399" strokeWidth="2" />
            <line x1="356" y1="46" x2="356" y2="92" stroke="#64748B" strokeWidth="2" />
            <line x1="318" y1="92" x2="394" y2="92" stroke="#64748B" strokeWidth="2" />
            <rect x="352" y="64" width="8" height="18" rx="4" fill="#38BDF8" />
            <text x="356" y="178" textAnchor="middle" fill="#6EE7B7" fontSize="10" fontWeight="bold">ماوس (کلیک چپ و راست)</text>
          </svg>
        );
      case 'monitor-printer':
        return (
          <svg viewBox="0 0 420 200" className="h-52 w-full" aria-label={titleMap['monitor-printer']}>
            <rect width="420" height="200" fill="#0F172A" rx="12" />
            <rect x="28" y="28" width="180" height="112" rx="8" fill="#1E293B" stroke="#38BDF8" strokeWidth="2.5" />
            <rect x="38" y="38" width="160" height="90" rx="4" fill="#0284C7" opacity="0.28" />
            <rect x="103" y="140" width="30" height="16" fill="#475569" />
            <rect x="82" y="156" width="72" height="7" rx="3" fill="#64748B" />
            <text x="118" y="88" textAnchor="middle" fill="#BAE6FD" fontSize="12" fontWeight="bold">نمایشگر (خروجی تصویر)</text>
            <text x="118" y="182" textAnchor="middle" fill="#E2E8F0" fontSize="10">واحد اندازه: اینچ و رزولوشن</text>
            <rect x="248" y="42" width="142" height="32" rx="4" fill="#E2E8F0" />
            <rect x="234" y="68" width="170" height="64" rx="8" fill="#334155" stroke="#34D399" strokeWidth="2" />
            <rect x="262" y="114" width="114" height="38" rx="3" fill="#F8FAFC" />
            <line x1="274" y1="126" x2="360" y2="126" stroke="#64748B" strokeWidth="2" />
            <line x1="274" y1="136" x2="345" y2="136" stroke="#64748B" strokeWidth="2" />
            <text x="319" y="182" textAnchor="middle" fill="#6EE7B7" fontSize="10" fontWeight="bold">چاپگر (خروجی کاغذی · DPI)</text>
          </svg>
        );
      case 'windows-desktop':
        return (
          <svg viewBox="0 0 420 200" className="h-52 w-full" aria-label={titleMap['windows-desktop']}>
            <rect width="420" height="200" fill="#0C4A6E" rx="12" />
            <rect x="355" y="22" width="42" height="34" rx="5" fill="#E0F2FE" opacity="0.9" />
            <text x="376" y="69" textAnchor="middle" fill="#FFFFFF" fontSize="9">This PC</text>
            <rect x="355" y="84" width="42" height="34" rx="5" fill="#FEF3C7" opacity="0.9" />
            <text x="376" y="131" textAnchor="middle" fill="#FFFFFF" fontSize="9">Documents</text>
            <rect x="22" y="34" width="170" height="122" rx="8" fill="#0F172A" opacity="0.94" stroke="#38BDF8" />
            <text x="107" y="56" textAnchor="middle" fill="#7DD3FC" fontSize="11" fontWeight="bold">منوی شروع (Start)</text>
            <rect x="38" y="68" width="38" height="30" rx="4" fill="#0284C7" />
            <rect x="86" y="68" width="38" height="30" rx="4" fill="#059669" />
            <rect x="134" y="68" width="38" height="30" rx="4" fill="#D97706" />
            <text x="107" y="128" textAnchor="middle" fill="#CBD5E1" fontSize="10">برنامه‌ها · تنظیمات · خاموش کردن</text>
            <rect x="0" y="166" width="420" height="34" fill="#0F172A" />
            <rect x="16" y="173" width="22" height="20" rx="4" fill="#38BDF8" />
            <rect x="48" y="175" width="90" height="16" rx="4" fill="#1E293B" />
            <text x="365" y="187" textAnchor="middle" fill="#E2E8F0" fontSize="10">FA · ۱۲:۳۰</text>
          </svg>
        );
      case 'windows-files':
        return (
          <svg viewBox="0 0 420 200" className="h-52 w-full" aria-label={titleMap['windows-files']}>
            <rect width="420" height="200" fill="#0F172A" rx="12" />
            <rect x="150" y="18" width="120" height="36" rx="6" fill="#0284C7" />
            <text x="210" y="40" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="bold">اسناد من (Documents)</text>
            <path d="M210 54 L210 76 L80 76 L80 94 M210 76 L340 76 L340 94 M210 76 L210 94" stroke="#64748B" strokeWidth="2" fill="none" />
            <rect x="26" y="94" width="108" height="34" rx="6" fill="#1E293B" stroke="#38BDF8" />
            <text x="80" y="115" textAnchor="middle" fill="#E2E8F0" fontSize="10">نامه‌ها (.docx)</text>
            <rect x="156" y="94" width="108" height="34" rx="6" fill="#1E293B" stroke="#34D399" />
            <text x="210" y="115" textAnchor="middle" fill="#E2E8F0" fontSize="10">جدول‌ها (.xlsx)</text>
            <rect x="286" y="94" width="108" height="34" rx="6" fill="#1E293B" stroke="#F59E0B" />
            <text x="340" y="115" textAnchor="middle" fill="#E2E8F0" fontSize="10">پشتیبان (.zip)</text>
            <text x="210" y="168" textAnchor="middle" fill="#94A3B8" fontSize="11">
              ساخت پوشه با Ctrl+Shift+N · تغییر نام با F2 · حذف دائم با Shift+Delete
            </text>
          </svg>
        );
      case 'word-doc':
        return (
          <svg viewBox="0 0 420 200" className="h-52 w-full" aria-label={titleMap['word-doc']}>
            <rect width="420" height="200" fill="#0F172A" rx="12" />
            <rect x="20" y="16" width="380" height="32" rx="6" fill="#1D4ED8" />
            <text x="360" y="36" textAnchor="end" fill="#FFFFFF" fontSize="10" fontWeight="bold">نوار ابزار Word (Home · Insert · Layout)</text>
            <rect x="85" y="58" width="250" height="126" rx="4" fill="#F8FAFC" />
            <rect x="120" y="72" width="180" height="12" rx="2" fill="#1E3A8A" />
            <rect x="108" y="94" width="204" height="7" rx="2" fill="#64748B" />
            <rect x="108" y="108" width="204" height="7" rx="2" fill="#64748B" />
            <rect x="135" y="122" width="177" height="7" rx="2" fill="#64748B" />
            <rect x="112" y="140" width="196" height="30" rx="3" fill="#DBEAFE" stroke="#3B82F6" />
            <text x="210" y="159" textAnchor="middle" fill="#1E3A8A" fontSize="9" fontWeight="bold">سند فارسی RTL · جدول · تصویر · فهرست</text>
          </svg>
        );
      case 'excel-sheet':
        return (
          <svg viewBox="0 0 420 200" className="h-52 w-full" aria-label={titleMap['excel-sheet']}>
            <rect width="420" height="200" fill="#0F172A" rx="12" />
            <rect x="20" y="16" width="380" height="28" rx="6" fill="#047857" />
            <text x="210" y="34" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="bold">fx =SUM(B2:B5) · نوار فرمول اکسل</text>
            <rect x="24" y="54" width="372" height="128" rx="6" fill="#1E293B" stroke="#10B981" />
            {[0, 1, 2, 3].map((r) => (
              <line key={r} x1="24" y1={84 + r * 26} x2="396" y2={84 + r * 26} stroke="#334155" />
            ))}
            {[1, 2, 3].map((c) => (
              <line key={c} x1={24 + c * 93} y1="54" x2={24 + c * 93} y2="182" stroke="#334155" />
            ))}
            <text x="70" y="73" textAnchor="middle" fill="#6EE7B7" fontSize="10" fontWeight="bold">ستون A</text>
            <text x="163" y="73" textAnchor="middle" fill="#6EE7B7" fontSize="10" fontWeight="bold">ستون B</text>
            <text x="256" y="73" textAnchor="middle" fill="#6EE7B7" fontSize="10" fontWeight="bold">ستون C</text>
            <text x="349" y="73" textAnchor="middle" fill="#6EE7B7" fontSize="10" fontWeight="bold">فرمول =</text>
          </svg>
        );
      case 'powerpoint-slide':
        return (
          <svg viewBox="0 0 420 200" className="h-52 w-full" aria-label={titleMap['powerpoint-slide']}>
            <rect width="420" height="200" fill="#0F172A" rx="12" />
            <rect x="20" y="24" width="84" height="148" rx="6" fill="#1E293B" stroke="#475569" />
            <rect x="30" y="34" width="64" height="36" rx="4" fill="#EA580C" opacity="0.85" />
            <rect x="30" y="78" width="64" height="36" rx="4" fill="#334155" />
            <rect x="30" y="122" width="64" height="36" rx="4" fill="#334155" />
            <rect x="116" y="24" width="282" height="148" rx="8" fill="#FFF7ED" stroke="#EA580C" strokeWidth="2" />
            <rect x="148" y="42" width="218" height="16" rx="3" fill="#C2410C" />
            <rect x="142" y="74" width="110" height="72" rx="6" fill="#FED7AA" />
            <rect x="266" y="74" width="110" height="72" rx="6" fill="#FFEDD5" stroke="#FB923C" />
            <text x="210" y="191" textAnchor="middle" fill="#FDBA74" fontSize="10" fontWeight="bold">PowerPoint · اسلاید، انیمیشن و اجرا با F5</text>
          </svg>
        );
      case 'access-db':
        return (
          <svg viewBox="0 0 420 200" className="h-52 w-full" aria-label={titleMap['access-db']}>
            <rect width="420" height="200" fill="#0F172A" rx="12" />
            <rect x="32" y="34" width="144" height="122" rx="8" fill="#1E293B" stroke="#F43F5E" strokeWidth="2" />
            <text x="104" y="56" textAnchor="middle" fill="#FDA4AF" fontSize="11" fontWeight="bold">جدول مشتریان</text>
            <text x="104" y="80" textAnchor="middle" fill="#FDE68A" fontSize="10">🔑 CustomerID (PK)</text>
            <text x="104" y="102" textAnchor="middle" fill="#CBD5E1" fontSize="10">FullName · City</text>
            <line x1="176" y1="80" x2="244" y2="80" stroke="#FBBF24" strokeWidth="2.5" />
            <text x="210" y="70" textAnchor="middle" fill="#FBBF24" fontSize="11" fontWeight="bold">۱ ─── ∞</text>
            <rect x="244" y="34" width="144" height="122" rx="8" fill="#1E293B" stroke="#38BDF8" strokeWidth="2" />
            <text x="316" y="56" textAnchor="middle" fill="#7DD3FC" fontSize="11" fontWeight="bold">جدول سفارش‌ها</text>
            <text x="316" y="80" textAnchor="middle" fill="#CBD5E1" fontSize="10">CustomerID (FK)</text>
            <text x="316" y="102" textAnchor="middle" fill="#CBD5E1" fontSize="10">OrderID · Amount</text>
            <text x="210" y="182" textAnchor="middle" fill="#E2E8F0" fontSize="10" fontWeight="bold">پایگاه داده رابطه‌ای Access · جدول، رابطه، Query، فرم و گزارش</text>
          </svg>
        );
      case 'cloud-security':
        return (
          <svg viewBox="0 0 420 200" className="h-52 w-full" aria-label={titleMap['cloud-security']}>
            <rect width="420" height="200" fill="#0F172A" rx="12" />
            <path d="M140 120 C112 120 96 102 100 80 C104 60 124 48 148 52 C164 32 198 30 220 48 C246 42 272 58 276 84 C298 86 312 104 306 122 Z" fill="#0369A1" opacity="0.45" stroke="#38BDF8" strokeWidth="2.5" />
            <rect x="182" y="72" width="56" height="44" rx="6" fill="#0F172A" stroke="#10B981" strokeWidth="2" />
            <text x="210" y="99" textAnchor="middle" fill="#34D399" fontSize="11" fontWeight="bold">HTTPS</text>
            <text x="210" y="154" textAnchor="middle" fill="#E2E8F0" fontSize="11" fontWeight="bold">فضای ابری ایمن · همگام‌سازی و تأیید دومرحله‌ای (2FA)</text>
          </svg>
        );
      default:
        return (
          <svg viewBox="0 0 420 200" className="h-52 w-full" aria-label={titleMap[visualKey]}>
            <rect width="420" height="200" fill="#0F172A" rx="12" />
            <rect x="24" y="24" width="372" height="152" rx="10" fill="#1E293B" stroke="#0284C7" strokeWidth="2" />
            <rect x="44" y="42" width="110" height="24" rx="5" fill="#0284C7" />
            <text x="99" y="58" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="bold">راهنمای تصویری</text>
            <rect x="44" y="82" width="332" height="20" rx="4" fill="#334155" />
            <rect x="44" y="112" width="260" height="16" rx="4" fill="#334155" opacity="0.7" />
            <text x="210" y="156" textAnchor="middle" fill="#7DD3FC" fontSize="12" fontWeight="bold">
              {titleMap[visualKey]}
            </text>
          </svg>
        );
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-950 dark:border-slate-800">
      {renderGraphic()}
      <div className="border-t border-slate-800 bg-slate-900 px-4 py-2.5 text-xs leading-6 text-slate-200">
        <span className="font-semibold text-sky-400">نقشه آموزشی اختصاصی: </span>
        {caption || titleMap[visualKey]}
      </div>
    </div>
  );
};

export function formatShortcutKeysPersian(keys: string[]): string {
  return keys.join(' + ');
}

export function getShortcutDifficultyCountLabel(count: number): string {
  return `${toPersianDigits(count)} میانبر`;
}
