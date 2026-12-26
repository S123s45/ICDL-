import React, { useEffect, useState } from 'react';
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  FilePlus2,
  ImagePlus,
  Italic,
  MessageSquare,
  Save,
  SpellCheck,
  Table as TableIcon,
  Underline,
} from 'lucide-react';
import { toPersianDigits } from '../../utils/assets';
import { SimSnapshot } from './types';

type RibbonTab = 'file' | 'home' | 'insert' | 'layout' | 'references' | 'review' | 'view';

export const WordSim: React.FC<{ onSnapshot: (snap: SimSnapshot) => void }> = ({ onSnapshot }) => {
  const [ribbon, setRibbon] = useState<RibbonTab>('home');
  const [titleText, setTitleText] = useState('گزارش آموزشی مهارت‌های ICDL');
  const [bodyText, setBodyText] = useState(
    'این سند در محیط شبیه‌ساز دسکتاپ Microsoft Word ایجاد شده است. می‌توانید مستقیماً روی صفحه A4 تایپ کنید و از نوار ابزار Ribbon بالای صفحه برای تنظیم فونت، اندازه، ترازبندی، حاشیه، جدول، تصویر و شماره صفحه استفاده نمایید.'
  );
  const [fontFamily, setFontFamily] = useState('Tahoma');
  const [fontSize, setFontSize] = useState<'12' | '14' | '16' | '18' | '22'>('14');
  const [textColor, setTextColor] = useState('#1e293b');
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [isUnderline, setIsUnderline] = useState(false);
  const [alignment, setAlignment] = useState<'right' | 'center' | 'left' | 'justify'>('right');
  const [isRtl, setIsRtl] = useState(true);
  const [hasTable, setHasTable] = useState(false);
  const [hasImage, setHasImage] = useState(false);
  const [hasPageNumber, setHasPageNumber] = useState(false);
  const [margin, setMargin] = useState<'normal' | 'narrow' | 'wide'>('normal');
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('portrait');
  const [commentText, setCommentText] = useState('');
  const [statusMsg, setStatusMsg] = useState('سند آماده ویرایش — Document1.docx');

  // Metrics
  const [fontChanged, setFontChanged] = useState(false);
  const [fontSizeChanged, setFontSizeChanged] = useState(false);
  const [boldItalicUnderlineUsed, setBoldItalicUnderlineUsed] = useState(false);
  const [alignmentChanged, setAlignmentChanged] = useState(false);
  const [rtlToggled, setRtlToggled] = useState(false);
  const [marginChanged, setMarginChanged] = useState(false);
  const [reviewUsed, setReviewUsed] = useState(false);
  const [textEdited, setTextEdited] = useState(false);
  const [actions, setActions] = useState<string[]>([]);

  const logAction = (t: string) => setActions((p) => (p.includes(t) ? p : [...p, t]));

  useEffect(() => {
    const onShortcut = (ev: Event) => {
      const s = (ev as CustomEvent<{ shortcut?: string }>).detail?.shortcut;
      if (s === 'Ctrl+B') {
        setIsBold((v) => !v);
        setBoldItalicUnderlineUsed(true);
        logAction('bold');
      } else if (s === 'Ctrl+S') {
        setStatusMsg('✅ سند با میانبر Ctrl+S ذخیره شد (Document1.docx).');
        logAction('saved');
      } else if (s === 'F12') {
        setStatusMsg('💾 پنجره ذخیره با نام (Save As — F12) اجرا شد.');
        logAction('saved');
      }
    };
    window.addEventListener('icdl-sim-shortcut', onShortcut);
    return () => window.removeEventListener('icdl-sim-shortcut', onShortcut);
  }, []);

  useEffect(() => {
    onSnapshot({
      moduleId: 'word-processing',
      actions,
      metrics: {
        fontChanged,
        fontSizeChanged,
        boldItalicUnderlineUsed,
        alignmentChanged,
        rtlToggled,
        tableInserted: hasTable,
        imageInserted: hasImage,
        pageNumberAdded: hasPageNumber,
        marginChanged,
        reviewUsed,
        textEdited,
      },
    });
  }, [
    actions,
    fontChanged,
    fontSizeChanged,
    boldItalicUnderlineUsed,
    alignmentChanged,
    rtlToggled,
    hasTable,
    hasImage,
    hasPageNumber,
    marginChanged,
    reviewUsed,
    textEdited,
    onSnapshot,
  ]);

  const wordCount = `${titleText} ${bodyText}`
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  const padClass = margin === 'wide' ? 'p-9 sm:p-12' : margin === 'narrow' ? 'p-3 sm:p-4' : 'p-6 sm:p-8';
  const alignClass =
    alignment === 'center'
      ? 'text-center'
      : alignment === 'left'
      ? 'text-left'
      : alignment === 'justify'
      ? 'text-justify'
      : 'text-right';

  const rulerMarks = Array.from({ length: 17 }, (_, i) => i);

  return (
    <div className="flex h-full flex-col bg-slate-200 text-slate-900 dark:bg-slate-800 dark:text-slate-100">
      {/* Ribbon Tab Bar */}
      <div className="flex items-center gap-0.5 overflow-x-auto bg-[#2B579A] px-2 pt-1 text-[11px] text-white">
        {(
          [
            { id: 'file', label: 'File' },
            { id: 'home', label: 'Home' },
            { id: 'insert', label: 'Insert' },
            { id: 'layout', label: 'Layout' },
            { id: 'references', label: 'References' },
            { id: 'review', label: 'Review' },
            { id: 'view', label: 'View' },
          ] as { id: RibbonTab; label: string }[]
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setRibbon(t.id)}
            className={`whitespace-nowrap rounded-t px-3 py-1 font-semibold transition ${
              ribbon === t.id
                ? 'bg-[#f3f4f6] text-[#2B579A] dark:bg-slate-900 dark:text-sky-300'
                : t.id === 'file'
                ? 'bg-[#1e3f73] hover:bg-[#17335d]'
                : 'text-blue-100 hover:bg-white/10'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Ribbon Groups Strip */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-300 bg-[#f3f4f6] px-2.5 py-1.5 text-[11px] dark:border-slate-700 dark:bg-slate-900">
        {ribbon === 'file' && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setTitleText('سند جدید');
                setBodyText('');
                setTextEdited(true);
                setStatusMsg('سند جدید ایجاد شد.');
              }}
              className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 font-medium hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800"
            >
              <FilePlus2 className="h-3.5 w-3.5 text-[#2B579A]" />
              <span>سند جدید (New)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setStatusMsg('✅ سند با نام Document1.docx ذخیره شد.');
                logAction('saved');
              }}
              className="inline-flex items-center gap-1 rounded bg-[#2B579A] px-2.5 py-1 font-semibold text-white"
            >
              <Save className="h-3.5 w-3.5" />
              <span>ذخیره (Save)</span>
            </button>
          </div>
        )}

        {ribbon === 'home' && (
          <>
            {/* Font Group */}
            <div className="flex flex-wrap items-center gap-1 border-l border-slate-300 pl-2 dark:border-slate-700">
              <span className="text-[9px] font-bold text-slate-400">Font</span>
              <select
                value={fontFamily}
                onChange={(e) => {
                  setFontFamily(e.target.value);
                  setFontChanged(true);
                  logAction('font');
                }}
                className="rounded border border-slate-300 bg-white px-1.5 py-1 text-[11px] dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="Tahoma">Tahoma</option>
                <option value="Arial">Arial</option>
                <option value="B Nazanin, serif">B Nazanin</option>
                <option value="Vazirmatn, sans-serif">Vazirmatn</option>
              </select>
              <select
                value={fontSize}
                onChange={(e) => {
                  setFontSize(e.target.value as typeof fontSize);
                  setFontSizeChanged(true);
                  logAction('fontsize');
                }}
                className="rounded border border-slate-300 bg-white px-1 py-1 text-[11px] dark:border-slate-700 dark:bg-slate-950"
              >
                {(['12', '14', '16', '18', '22'] as const).map((s) => (
                  <option key={s} value={s}>
                    {toPersianDigits(s)}
                  </option>
                ))}
              </select>
              <div className="inline-flex overflow-hidden rounded border border-slate-300 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => {
                    setIsBold((v) => !v);
                    setBoldItalicUnderlineUsed(true);
                    logAction('bold');
                  }}
                  className={`p-1 ${isBold ? 'bg-[#2B579A] text-white' : 'bg-white dark:bg-slate-950'}`}
                  title="Bold (Ctrl+B)"
                >
                  <Bold className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsItalic((v) => !v);
                    setBoldItalicUnderlineUsed(true);
                    logAction('italic');
                  }}
                  className={`p-1 ${isItalic ? 'bg-[#2B579A] text-white' : 'bg-white dark:bg-slate-950'}`}
                  title="Italic (Ctrl+I)"
                >
                  <Italic className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsUnderline((v) => !v);
                    setBoldItalicUnderlineUsed(true);
                    logAction('underline');
                  }}
                  className={`p-1 ${isUnderline ? 'bg-[#2B579A] text-white' : 'bg-white dark:bg-slate-950'}`}
                  title="Underline (Ctrl+U)"
                >
                  <Underline className="h-3.5 w-3.5" />
                </button>
              </div>
              <input
                type="color"
                value={textColor}
                onChange={(e) => {
                  setTextColor(e.target.value);
                  setFontChanged(true);
                }}
                title="رنگ متن"
                className="h-6 w-6 cursor-pointer rounded border border-slate-300 bg-white p-0.5"
              />
            </div>

            {/* Paragraph Group */}
            <div className="flex flex-wrap items-center gap-1">
              <span className="text-[9px] font-bold text-slate-400">Paragraph</span>
              <div className="inline-flex overflow-hidden rounded border border-slate-300 dark:border-slate-700">
                {(
                  [
                    { id: 'right', icon: AlignRight },
                    { id: 'center', icon: AlignCenter },
                    { id: 'left', icon: AlignLeft },
                    { id: 'justify', icon: AlignJustify },
                  ] as const
                ).map((a) => {
                  const Icon = a.icon;
                  return (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => {
                        setAlignment(a.id);
                        setAlignmentChanged(true);
                        logAction('align');
                      }}
                      className={`p-1 ${alignment === a.id ? 'bg-[#2B579A] text-white' : 'bg-white dark:bg-slate-950'}`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsRtl((v) => !v);
                  setRtlToggled(true);
                  logAction('rtl');
                }}
                className={`rounded border px-2 py-1 font-semibold ${
                  isRtl ? 'border-[#2B579A] bg-[#2B579A] text-white' : 'border-slate-300 bg-white dark:bg-slate-950'
                }`}
              >
                {isRtl ? 'RTL' : 'LTR'}
              </button>
            </div>
          </>
        )}

        {ribbon === 'insert' && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[9px] font-bold text-slate-400">Tables &amp; Media</span>
            <button
              type="button"
              onClick={() => {
                setHasTable((v) => !v);
                logAction('table');
              }}
              className={`inline-flex items-center gap-1 rounded border px-2.5 py-1 font-semibold ${
                hasTable ? 'border-[#2B579A] bg-[#2B579A] text-white' : 'border-slate-300 bg-white dark:bg-slate-950'
              }`}
            >
              <TableIcon className="h-3.5 w-3.5" />
              <span>Table 3×3</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setHasImage((v) => !v);
                logAction('image');
              }}
              className={`inline-flex items-center gap-1 rounded border px-2.5 py-1 font-semibold ${
                hasImage ? 'border-[#2B579A] bg-[#2B579A] text-white' : 'border-slate-300 bg-white dark:bg-slate-950'
              }`}
            >
              <ImagePlus className="h-3.5 w-3.5" />
              <span>Picture</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setHasPageNumber((v) => !v);
                logAction('page_number');
              }}
              className={`rounded border px-2.5 py-1 font-semibold ${
                hasPageNumber ? 'border-[#2B579A] bg-[#2B579A] text-white' : 'border-slate-300 bg-white dark:bg-slate-950'
              }`}
            >
              Page Number
            </button>
          </div>
        )}

        {ribbon === 'layout' && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[9px] font-bold text-slate-400">Page Setup</span>
            {(['normal', 'narrow', 'wide'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMargin(m);
                  setMarginChanged(true);
                  logAction('margin');
                }}
                className={`rounded border px-2 py-1 font-medium ${
                  margin === m ? 'border-[#2B579A] bg-[#2B579A] text-white' : 'border-slate-300 bg-white dark:bg-slate-950'
                }`}
              >
                {m === 'normal' ? 'Normal (2.5cm)' : m === 'narrow' ? 'Narrow (1.2cm)' : 'Wide (3.5cm)'}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setOrientation((o) => (o === 'portrait' ? 'landscape' : 'portrait'));
                setMarginChanged(true);
                logAction('orientation');
              }}
              className="rounded border border-slate-300 bg-white px-2.5 py-1 font-semibold dark:border-slate-700 dark:bg-slate-950"
            >
              {orientation === 'portrait' ? 'Portrait' : 'Landscape'}
            </button>
          </div>
        )}

        {ribbon === 'references' && (
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setBodyText((t) => `فهرست مطالب:\n۱. مقدمه\n۲. گزارش اصلی\n\n${t}`);
                setTextEdited(true);
                setStatusMsg('فهرست مطالب (Table of Contents) درج شد.');
              }}
              className="rounded border border-slate-300 bg-white px-2.5 py-1 font-semibold dark:border-slate-700 dark:bg-slate-950"
            >
              Table of Contents
            </button>
            <button
              type="button"
              onClick={() => {
                setBodyText((t) => `${t}\n[پاورقی ۱: منبع استاندارد ICDL]`);
                setTextEdited(true);
              }}
              className="rounded border border-slate-300 bg-white px-2.5 py-1 font-semibold dark:border-slate-700 dark:bg-slate-950"
            >
              Insert Footnote
            </button>
          </div>
        )}

        {ribbon === 'review' && (
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setStatusMsg('✅ غلط‌یابی املایی انجام شد — خطایی یافت نشد.');
                setReviewUsed(true);
                logAction('spellcheck');
              }}
              className="inline-flex items-center gap-1 rounded border border-emerald-400 bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-800"
            >
              <SpellCheck className="h-3.5 w-3.5" />
              <span>Spelling &amp; Grammar</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setCommentText('یادداشت بازبینی: ساختار پاراگراف و تیتر استاندارد است.');
                setReviewUsed(true);
                logAction('comment');
              }}
              className="inline-flex items-center gap-1 rounded border border-amber-400 bg-amber-50 px-2.5 py-1 font-semibold text-amber-800"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              <span>New Comment</span>
            </button>
          </div>
        )}

        {ribbon === 'view' && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded bg-white px-2.5 py-1 font-semibold border border-slate-300 dark:border-slate-700 dark:bg-slate-950">Print Layout ✓</span>
            <span className="rounded bg-white px-2.5 py-1 font-semibold border border-slate-300 dark:border-slate-700 dark:bg-slate-950">Ruler ✓</span>
            <span className="rounded bg-white px-2.5 py-1 font-semibold border border-slate-300 dark:border-slate-700 dark:bg-slate-950">Zoom: 100%</span>
          </div>
        )}
      </div>

      {/* Horizontal Ruler */}
      <div
        dir="ltr"
        className="flex h-5 items-end justify-between border-b border-slate-300 bg-white px-8 text-[9px] font-mono-code text-slate-400 select-none dark:border-slate-700 dark:bg-slate-950"
      >
        {rulerMarks.map((n) => (
          <div key={n} className="flex flex-col items-center">
            {n % 2 === 0 && <span>{n}</span>}
            <span className={`w-px bg-slate-300 dark:bg-slate-600 ${n % 2 === 0 ? 'h-2' : 'h-1'}`} />
          </div>
        ))}
      </div>

      {/* Workspace with Vertical Ruler + A4 Paper */}
      <div className="relative flex flex-1 overflow-auto bg-[#e2e5ea] p-3 sm:p-5 dark:bg-slate-800">
        {/* Vertical Ruler */}
        <div
          dir="ltr"
          className="hidden sm:flex w-5 shrink-0 flex-col items-end justify-between rounded-l border border-slate-300 bg-white py-6 pr-0.5 text-[8px] font-mono-code text-slate-400 select-none"
        >
          {[0, 2, 4, 6, 8, 10, 12].map((n) => (
            <span key={n}>{n}</span>
          ))}
        </div>

        {/* White A4 Paper */}
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          className={`mx-auto min-h-[340px] w-full rounded-sm border border-slate-300 bg-white text-slate-900 shadow-lg transition-all ${padClass} ${
            orientation === 'landscape' ? 'max-w-4xl' : 'max-w-2xl'
          }`}
          style={{ fontFamily, color: textColor }}
        >
          <input
            type="text"
            value={titleText}
            onChange={(e) => {
              setTitleText(e.target.value);
              setTextEdited(true);
            }}
            className={`w-full border-b border-transparent bg-transparent pb-1 font-bold focus:border-sky-400 focus:outline-none ${alignClass}`}
            style={{
              fontSize: `${Number(fontSize) + 4}px`,
              fontStyle: isItalic ? 'italic' : 'normal',
              textDecoration: isUnderline ? 'underline' : 'none',
            }}
          />
          <textarea
            rows={7}
            value={bodyText}
            onChange={(e) => {
              setBodyText(e.target.value);
              setTextEdited(true);
            }}
            className={`mt-2 w-full resize-y bg-transparent leading-7 focus:outline-none ${alignClass}`}
            style={{
              fontSize: `${fontSize}px`,
              fontWeight: isBold ? 700 : 400,
              fontStyle: isItalic ? 'italic' : 'normal',
              textDecoration: isUnderline ? 'underline' : 'none',
            }}
          />

          {hasImage && (
            <div className="my-3 flex h-24 items-center justify-center rounded border border-dashed border-sky-400 bg-sky-50 text-xs font-semibold text-sky-800">
              🖼️ تصویر درج‌شده در صفحه A4
            </div>
          )}

          {hasTable && (
            <table className="my-3 w-full border-collapse text-xs text-slate-800">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-slate-300 px-2 py-1">ردیف</th>
                  <th className="border border-slate-300 px-2 py-1">عنوان</th>
                  <th className="border border-slate-300 px-2 py-1">وضعیت</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border border-slate-300 px-2 py-1 text-center">۱</td>
                  <td className="border border-slate-300 px-2 py-1">بخش اول</td>
                  <td className="border border-slate-300 px-2 py-1 text-emerald-700">تکمیل شده</td>
                </tr>
                <tr>
                  <td className="border border-slate-300 px-2 py-1 text-center">۲</td>
                  <td className="border border-slate-300 px-2 py-1">بخش دوم</td>
                  <td className="border border-slate-300 px-2 py-1 text-sky-700">در حال بررسی</td>
                </tr>
              </tbody>
            </table>
          )}

          {commentText && (
            <div className="mt-2 rounded border-r-4 border-amber-400 bg-amber-50 px-2.5 py-1 text-[11px] text-amber-900">
              {commentText}
            </div>
          )}

          {hasPageNumber && (
            <div className="mt-4 border-t border-slate-200 pt-2 text-center text-[11px] text-slate-500">
              — صفحه ۱ از ۱ —
            </div>
          )}
        </div>
      </div>

      {/* Word Status Bar */}
      <div className="flex items-center justify-between border-t border-slate-300 bg-[#2B579A] px-3 py-1 text-[10px] text-blue-100">
        <span>Page 1 of 1 · {toPersianDigits(wordCount)} words · {isRtl ? 'FA (RTL)' : 'EN (LTR)'}</span>
        <span className="truncate">{statusMsg}</span>
      </div>
    </div>
  );
};
