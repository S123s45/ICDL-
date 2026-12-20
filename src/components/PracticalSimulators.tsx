import React, { useMemo, useState } from 'react';
import {
  AlignCenter,
  AlignJustify,
  AlignRight,
  Archive,
  ArrowDownUp,
  CheckCircle2,
  Copy,
  FilePlus,
  FolderPlus,
  Table as TableIcon,
  XCircle,
} from 'lucide-react';
import { toPersianDigits } from '../utils/assets';

export interface SimulatorCompletionPayload {
  scorePercent: number;
  checks: { label: string; passed: boolean; detail: string }[];
  summaryNote: string;
}

// ==================== 1. INTERACTIVE SPREADSHEET SIMULATOR ====================
interface SheetRow {
  item: string;
  qty: number;
  unitPrice: number;
  totalFormula: string;
}

export const SpreadsheetSimulator: React.FC<{
  onComplete: (payload: SimulatorCompletionPayload) => void;
}> = ({ onComplete }) => {
  const [rows, setRows] = useState<SheetRow[]>([
    { item: 'لپ‌تاپ آموزشی', qty: 3, unitPrice: 28000000, totalFormula: '' },
    { item: 'چاپگر لیزری', qty: 2, unitPrice: 11500000, totalFormula: '' },
    { item: 'صفحه‌کلید فارسی', qty: 8, unitPrice: 950000, totalFormula: '' },
    { item: 'نمایشگر ۲۴ اینچ', qty: 4, unitPrice: 9200000, totalFormula: '' },
  ]);
  const [sumFormula, setSumFormula] = useState('');
  const [avgFormula, setAvgFormula] = useState('');
  const [formattedThousands, setFormattedThousands] = useState(false);
  const [sortedDesc, setSortedDesc] = useState(false);

  const evaluateRowTotal = (row: SheetRow, idx: number): { value: number | null; isFormula: boolean } => {
    const f = row.totalFormula.trim().toUpperCase().replace(/\s+/g, '');
    const rNum = idx + 2;
    if (f === `=B${rNum}*C${rNum}` || f === `=C${rNum}*B${rNum}`) {
      return { value: row.qty * row.unitPrice, isFormula: true };
    }
    if (f.startsWith('=')) {
      const m = f.match(/^=([BC])(\d+)\*([BC])(\d+)$/);
      if (m && Number(m[2]) === rNum && Number(m[4]) === rNum && m[1] !== m[3]) {
        return { value: row.qty * row.unitPrice, isFormula: true };
      }
    }
    return { value: null, isFormula: false };
  };

  const rowValues = rows.map((r, i) => evaluateRowTotal(r, i));
  const allRowsValid = rowValues.every((v) => v.isFormula && v.value !== null);
  const numericTotals = rowValues.map((v, i) => v.value ?? rows[i].qty * rows[i].unitPrice);

  const sumOk = /^=SUM\(D2:D5\)$/i.test(sumFormula.trim().replace(/\s+/g, ''));
  const avgOk = /^=AVERAGE\(D2:D5\)$/i.test(avgFormula.trim().replace(/\s+/g, ''));
  const computedSum = sumOk ? numericTotals.reduce((a, b) => a + b, 0) : null;
  const computedAvg = avgOk ? Math.round(numericTotals.reduce((a, b) => a + b, 0) / numericTotals.length) : null;

  const formatNum = (n: number) =>
    formattedThousands ? toPersianDigits(n.toLocaleString('en-US')) : toPersianDigits(n);

  const handleAutoFillRowFormulas = () => {
    setRows((prev) => prev.map((r, i) => ({ ...r, totalFormula: `=B${i + 2}*C${i + 2}` })));
  };

  const handleSortByTotal = () => {
    setRows((prev) => {
      const sorted = [...prev].sort((a, b) => b.qty * b.unitPrice - a.qty * a.unitPrice);
      return sorted.map((r, i) => ({
        ...r,
        totalFormula: r.totalFormula ? `=B${i + 2}*C${i + 2}` : '',
      }));
    });
    setSortedDesc(true);
  };

  const checks = useMemo(
    () => [
      {
        label: 'فرمول ضرب ستون مبلغ کل (D2 تا D5)',
        passed: allRowsValid,
        detail: allRowsValid
          ? 'تمام ۴ سطر با فرمول استاندارد =B2*C2 تا =B5*C5 محاسبه شدند.'
          : 'در سلول‌های D2 تا D5 فرمول =B2*C2 (و به ترتیب تا سطر ۵) را بنویسید یا دکمه AutoFill را بزنید.',
      },
      {
        label: 'تابع جمع کل =SUM(D2:D5)',
        passed: sumOk,
        detail: sumOk ? 'تابع SUM دقیقاً صحیح است.' : 'در سلول D6 عبارت =SUM(D2:D5) را وارد کنید.',
      },
      {
        label: 'تابع میانگین =AVERAGE(D2:D5)',
        passed: avgOk,
        detail: avgOk ? 'تابع AVERAGE دقیقاً صحیح است.' : 'در سلول D7 عبارت =AVERAGE(D2:D5) را وارد کنید.',
      },
      {
        label: 'مرتب‌سازی نزولی و قالب‌بندی جداکننده هزارگان',
        passed: sortedDesc && formattedThousands,
        detail:
          sortedDesc && formattedThousands
            ? 'جدول مرتب‌سازی شده و قالب‌بندی هزارگان فعال است.'
            : 'از نوار ابزار بالا هر دو گزینه مرتب‌سازی نزولی و جداکننده هزارگان را اعمال کنید.',
      },
    ],
    [allRowsValid, sumOk, avgOk, sortedDesc, formattedThousands]
  );

  const scorePercent = Math.round((checks.filter((c) => c.passed).length / checks.length) * 100);

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-amber-300 bg-amber-50/70 p-3 text-xs leading-6 text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
        <strong>شبیه‌ساز آموزشی درون‌برنامه‌ای (صفحه‌گسترده):</strong> این محیط برای تمرین سریع فرمول‌نویسی طراحی شده است و جایگزین نرم‌افزار واقعی Microsoft Excel نیست. برای ارزیابی کامل، فایل واقعی خود را در تب «آزمون عملی دسکتاپ» بارگذاری کنید.
      </div>

      {/* Mini Ribbon Toolbar */}
      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-800 dark:bg-slate-950">
        <button
          type="button"
          onClick={handleAutoFillRowFormulas}
          className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          اعمال الگوی Fill Handle روی D2:D5
        </button>
        <button
          type="button"
          onClick={handleSortByTotal}
          className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium ${
            sortedDesc
              ? 'border-sky-700 bg-sky-700 text-white'
              : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
          }`}
        >
          <ArrowDownUp className="h-3.5 w-3.5" />
          <span>مرتب‌سازی نزولی مبلغ</span>
        </button>
        <button
          type="button"
          onClick={() => setFormattedThousands((v) => !v)}
          className={`rounded-md border px-3 py-1.5 text-xs font-medium ${
            formattedThousands
              ? 'border-sky-700 bg-sky-700 text-white'
              : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
          }`}
        >
          قالب‌بندی هزارگان (000,000)
        </button>
      </div>

      {/* Spreadsheet Grid */}
      <div className="overflow-x-auto rounded-lg border border-slate-300 dark:border-slate-700">
        <table className="w-full border-collapse text-right text-xs">
          <thead>
            <tr className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              <th className="border border-slate-300 px-2 py-2 text-center font-mono-code dark:border-slate-700">#</th>
              <th className="border border-slate-300 px-3 py-2 dark:border-slate-700">A · نام کالا</th>
              <th className="border border-slate-300 px-3 py-2 dark:border-slate-700">B · تعداد</th>
              <th className="border border-slate-300 px-3 py-2 dark:border-slate-700">C · قیمت واحد</th>
              <th className="border border-slate-300 px-3 py-2 dark:border-slate-700">D · فرمول مبلغ کل</th>
              <th className="border border-slate-300 px-3 py-2 dark:border-slate-700">نتیجه زنده</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, idx) => {
              const evalRes = rowValues[idx];
              const rowNum = idx + 2;
              return (
                <tr key={row.item} className="bg-white dark:bg-slate-900">
                  <td className="border border-slate-200 bg-slate-50 px-2 py-2 text-center font-mono-code text-slate-500 dark:border-slate-800 dark:bg-slate-950">
                    {rowNum}
                  </td>
                  <td className="border border-slate-200 px-3 py-2 font-medium text-slate-900 dark:border-slate-800 dark:text-white">
                    {row.item}
                  </td>
                  <td className="border border-slate-200 px-3 py-2 tabular-nums text-slate-700 dark:border-slate-800 dark:text-slate-300">
                    {toPersianDigits(row.qty)}
                  </td>
                  <td className="border border-slate-200 px-3 py-2 tabular-nums text-slate-700 dark:border-slate-800 dark:text-slate-300">
                    {formatNum(row.unitPrice)}
                  </td>
                  <td className="border border-slate-200 p-1.5 dark:border-slate-800">
                    <input
                      type="text"
                      value={row.totalFormula}
                      onChange={(e) =>
                        setRows((prev) =>
                          prev.map((r, i) => (i === idx ? { ...r, totalFormula: e.target.value } : r))
                        )
                      }
                      placeholder={`=B${rowNum}*C${rowNum}`}
                      className="font-mono-code w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-900 focus:border-sky-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    />
                  </td>
                  <td className="border border-slate-200 px-3 py-2 font-semibold tabular-nums text-emerald-700 dark:border-slate-800 dark:text-emerald-400">
                    {evalRes.value !== null ? formatNum(evalRes.value) : '—'}
                  </td>
                </tr>
              );
            })}
            <tr className="bg-slate-50/70 dark:bg-slate-950/70">
              <td className="border border-slate-200 px-2 py-2 text-center font-mono-code text-slate-500 dark:border-slate-800">
                6
              </td>
              <td colSpan={3} className="border border-slate-200 px-3 py-2 font-bold text-slate-900 dark:border-slate-800 dark:text-white">
                جمع کل (سلول D6)
              </td>
              <td className="border border-slate-200 p-1.5 dark:border-slate-800">
                <input
                  type="text"
                  value={sumFormula}
                  onChange={(e) => setSumFormula(e.target.value)}
                  placeholder="=SUM(D2:D5)"
                  className="font-mono-code w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-900 focus:border-sky-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </td>
              <td className="border border-slate-200 px-3 py-2 font-bold tabular-nums text-sky-700 dark:border-slate-800 dark:text-sky-400">
                {computedSum !== null ? formatNum(computedSum) : '—'}
              </td>
            </tr>
            <tr className="bg-slate-50/70 dark:bg-slate-950/70">
              <td className="border border-slate-200 px-2 py-2 text-center font-mono-code text-slate-500 dark:border-slate-800">
                7
              </td>
              <td colSpan={3} className="border border-slate-200 px-3 py-2 font-bold text-slate-900 dark:border-slate-800 dark:text-white">
                میانگین (سلول D7)
              </td>
              <td className="border border-slate-200 p-1.5 dark:border-slate-800">
                <input
                  type="text"
                  value={avgFormula}
                  onChange={(e) => setAvgFormula(e.target.value)}
                  placeholder="=AVERAGE(D2:D5)"
                  className="font-mono-code w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-900 focus:border-sky-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </td>
              <td className="border border-slate-200 px-3 py-2 font-bold tabular-nums text-sky-700 dark:border-slate-800 dark:text-sky-400">
                {computedAvg !== null ? formatNum(computedAvg) : '—'}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Live Auto Checks */}
      <div className="space-y-2 rounded-lg border border-slate-200 p-4 dark:border-slate-800">
        <div className="flex items-center justify-between text-xs font-bold text-slate-900 dark:text-white">
          <span>ارزیابی خودکار شبیه‌ساز</span>
          <span className="tabular-nums text-sky-700 dark:text-sky-400">امتیاز فعلی: {toPersianDigits(scorePercent)}٪</span>
        </div>
        {checks.map((c) => (
          <div key={c.label} className="flex items-start gap-2 text-xs">
            {c.passed ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            ) : (
              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
            )}
            <div>
              <span className="font-semibold text-slate-800 dark:text-slate-200">{c.label}: </span>
              <span className="text-slate-600 dark:text-slate-400">{c.detail}</span>
            </div>
          </div>
        ))}
        <div className="pt-2">
          <button
            type="button"
            onClick={() =>
              onComplete({
                scorePercent,
                checks,
                summaryNote: `ثبت نتیجه شبیه‌ساز صفحه‌گسترده با نمره خودکار ${scorePercent}٪`,
              })
            }
            className="rounded-lg bg-emerald-700 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-800"
          >
            ثبت نتیجه شبیه‌ساز در پرونده عملی
          </button>
        </div>
      </div>
    </div>
  );
};

// ==================== 2. INTERACTIVE WORD PROCESSOR SIMULATOR ====================
export const WordSimulator: React.FC<{
  onComplete: (payload: SimulatorCompletionPayload) => void;
}> = ({ onComplete }) => {
  const [titleText, setTitleText] = useState('گزارش عملکرد فصل بهار');
  const [bodyText, setBodyText] = useState(
    'در سه‌ماهه نخست سال جاری، برنامه‌های آموزشی مهارت‌های هفت‌گانه ICDL به صورت منظم اجرا شد و تمرین‌های عملی تکمیل گردید.'
  );
  const [isRtl, setIsRtl] = useState(false);
  const [titleSize, setTitleSize] = useState<'12' | '16'>('12');
  const [alignment, setAlignment] = useState<'right' | 'center' | 'justify'>('right');
  const [lineSpacing, setLineSpacing] = useState<'1.0' | '1.5'>('1.0');
  const [hasTable, setHasTable] = useState(false);
  const [hasPageNumber, setHasPageNumber] = useState(false);
  const [marginCm, setMarginCm] = useState<'1' | '2'>('1');

  const checks = useMemo(
    () => [
      {
        label: 'فعال‌سازی جهت پاراگراف راست‌به‌چپ (RTL)',
        passed: isRtl,
        detail: isRtl ? 'جهت متن استاندارد فارسی فعال است.' : 'دکمه «جهت RTL» را از نوار ابزار فعال کنید.',
      },
      {
        label: 'تنظیم اندازه عنوان ۱۶ و فاصله خطوط ۱.۵ با تراز Justify',
        passed: titleSize === '16' && lineSpacing === '1.5' && alignment === 'justify',
        detail:
          titleSize === '16' && lineSpacing === '1.5' && alignment === 'justify'
            ? 'قالب‌بندی عنوان و پاراگراف استاندارد است.'
            : 'اندازه عنوان را ۱۶، فاصله خط را ۱.۵ و تراز متن را Justify تنظیم کنید.',
      },
      {
        label: 'درج جدول ساختاریافته در سند',
        passed: hasTable,
        detail: hasTable ? 'جدول ۳×۳ درون سند درج شده است.' : 'دکمه «درج جدول» را بزنید.',
      },
      {
        label: 'تنظیم حاشیه ۲ سانتی‌متر و درج شماره صفحه در پاصفحه',
        passed: marginCm === '2' && hasPageNumber,
        detail:
          marginCm === '2' && hasPageNumber
            ? 'حاشیه چاپی ۲ سانتی‌متر و شماره صفحه در پاصفحه تنظیم شده است.'
            : 'حاشیه صفحه را روی ۲ سانتی‌متر بگذارید و شماره صفحه را فعال کنید.',
      },
    ],
    [isRtl, titleSize, lineSpacing, alignment, hasTable, marginCm, hasPageNumber]
  );

  const scorePercent = Math.round((checks.filter((c) => c.passed).length / checks.length) * 100);

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-amber-300 bg-amber-50/70 p-3 text-xs leading-6 text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
        <strong>شبیه‌ساز آموزشی درون‌برنامه‌ای (واژه‌پرداز):</strong> برای تمرین تنظیمات کلیدی Word طراحی شده است و جایگزین فایل واقعی .docx نیست.
      </div>

      {/* Ribbon Controls */}
      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-800 dark:bg-slate-950">
        <button
          type="button"
          onClick={() => setIsRtl((v) => !v)}
          className={`rounded-md border px-2.5 py-1.5 text-xs font-medium ${
            isRtl ? 'border-sky-700 bg-sky-700 text-white' : 'border-slate-300 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
          }`}
        >
          جهت پاراگراف RTL
        </button>
        <button
          type="button"
          onClick={() => setTitleSize((v) => (v === '16' ? '12' : '16'))}
          className={`rounded-md border px-2.5 py-1.5 text-xs font-medium ${
            titleSize === '16' ? 'border-sky-700 bg-sky-700 text-white' : 'border-slate-300 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
          }`}
        >
          عنوان {toPersianDigits(titleSize)}pt
        </button>
        <button
          type="button"
          onClick={() => setLineSpacing((v) => (v === '1.5' ? '1.0' : '1.5'))}
          className={`rounded-md border px-2.5 py-1.5 text-xs font-medium ${
            lineSpacing === '1.5' ? 'border-sky-700 bg-sky-700 text-white' : 'border-slate-300 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
          }`}
        >
          فاصله خط {lineSpacing}
        </button>
        <div className="inline-flex overflow-hidden rounded-md border border-slate-300 dark:border-slate-700">
          <button
            type="button"
            onClick={() => setAlignment('right')}
            title="راست‌چین"
            className={`p-1.5 ${alignment === 'right' ? 'bg-sky-700 text-white' : 'bg-white text-slate-700 dark:bg-slate-900 dark:text-slate-300'}`}
          >
            <AlignRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setAlignment('center')}
            title="وسط‌چین"
            className={`p-1.5 ${alignment === 'center' ? 'bg-sky-700 text-white' : 'bg-white text-slate-700 dark:bg-slate-900 dark:text-slate-300'}`}
          >
            <AlignCenter className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setAlignment('justify')}
            title="تراز دوطرفه Justify"
            className={`p-1.5 ${alignment === 'justify' ? 'bg-sky-700 text-white' : 'bg-white text-slate-700 dark:bg-slate-900 dark:text-slate-300'}`}
          >
            <AlignJustify className="h-4 w-4" />
          </button>
        </div>
        <button
          type="button"
          onClick={() => setHasTable((v) => !v)}
          className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium ${
            hasTable ? 'border-sky-700 bg-sky-700 text-white' : 'border-slate-300 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
          }`}
        >
          <TableIcon className="h-3.5 w-3.5" />
          <span>درج جدول</span>
        </button>
        <button
          type="button"
          onClick={() => setMarginCm((v) => (v === '2' ? '1' : '2'))}
          className={`rounded-md border px-2.5 py-1.5 text-xs font-medium ${
            marginCm === '2' ? 'border-sky-700 bg-sky-700 text-white' : 'border-slate-300 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
          }`}
        >
          حاشیه {toPersianDigits(marginCm)} سانتی‌متر
        </button>
        <button
          type="button"
          onClick={() => setHasPageNumber((v) => !v)}
          className={`rounded-md border px-2.5 py-1.5 text-xs font-medium ${
            hasPageNumber ? 'border-sky-700 bg-sky-700 text-white' : 'border-slate-300 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
          }`}
        >
          شماره صفحه
        </button>
      </div>

      {/* Simulated A4 Paper */}
      <div
        dir={isRtl ? 'rtl' : 'ltr'}
        className={`rounded-lg border border-slate-300 bg-white text-slate-900 shadow-sm transition-all dark:border-slate-700 ${
          marginCm === '2' ? 'p-8 sm:p-10' : 'p-4'
        }`}
      >
        <input
          type="text"
          value={titleText}
          onChange={(e) => setTitleText(e.target.value)}
          className={`w-full border-b border-transparent bg-transparent text-center font-bold text-slate-900 focus:border-sky-400 focus:outline-none ${
            titleSize === '16' ? 'text-xl' : 'text-sm'
          }`}
        />
        <textarea
          rows={4}
          value={bodyText}
          onChange={(e) => setBodyText(e.target.value)}
          className={`mt-4 w-full resize-none bg-transparent text-sm text-slate-800 focus:outline-none ${
            lineSpacing === '1.5' ? 'leading-8' : 'leading-5'
          } ${alignment === 'justify' ? 'text-justify' : alignment === 'center' ? 'text-center' : 'text-right'}`}
        />
        {hasTable && (
          <table className="mt-4 w-full border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100">
                <th className="border border-slate-300 px-3 py-1.5">مهارت</th>
                <th className="border border-slate-300 px-3 py-1.5">ساعت تمرین</th>
                <th className="border border-slate-300 px-3 py-1.5">وضعیت</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-slate-300 px-3 py-1.5">واژه‌پرداز Word</td>
                <td className="border border-slate-300 px-3 py-1.5">۱۰ ساعت</td>
                <td className="border border-slate-300 px-3 py-1.5">تکمیل‌شده</td>
              </tr>
              <tr>
                <td className="border border-slate-300 px-3 py-1.5">صفحه‌گسترده Excel</td>
                <td className="border border-slate-300 px-3 py-1.5">۱۲ ساعت</td>
                <td className="border border-slate-300 px-3 py-1.5">در حال تمرین</td>
              </tr>
            </tbody>
          </table>
        )}
        {hasPageNumber && (
          <div className="mt-6 border-t border-slate-200 pt-2 text-center text-xs text-slate-500">
            صفحه ۱ از ۱
          </div>
        )}
      </div>

      {/* Auto Check */}
      <div className="space-y-2 rounded-lg border border-slate-200 p-4 dark:border-slate-800">
        <div className="flex items-center justify-between text-xs font-bold text-slate-900 dark:text-white">
          <span>ارزیابی خودکار شبیه‌ساز واژه‌پرداز</span>
          <span className="tabular-nums text-sky-700 dark:text-sky-400">امتیاز فعلی: {toPersianDigits(scorePercent)}٪</span>
        </div>
        {checks.map((c) => (
          <div key={c.label} className="flex items-start gap-2 text-xs">
            {c.passed ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            ) : (
              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
            )}
            <div>
              <span className="font-semibold text-slate-800 dark:text-slate-200">{c.label}: </span>
              <span className="text-slate-600 dark:text-slate-400">{c.detail}</span>
            </div>
          </div>
        ))}
        <div className="pt-2">
          <button
            type="button"
            onClick={() =>
              onComplete({
                scorePercent,
                checks,
                summaryNote: `ثبت نتیجه شبیه‌ساز واژه‌پرداز با نمره خودکار ${scorePercent}٪`,
              })
            }
            className="rounded-lg bg-emerald-700 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-800"
          >
            ثبت نتیجه شبیه‌ساز در پرونده عملی
          </button>
        </div>
      </div>
    </div>
  );
};

// ==================== 3. INTERACTIVE FILE MANAGER SIMULATOR ====================
interface SimNode {
  id: string;
  name: string;
  type: 'folder' | 'file' | 'zip';
  parentId: string;
}

export const FileManagerSimulator: React.FC<{
  onComplete: (payload: SimulatorCompletionPayload) => void;
}> = ({ onComplete }) => {
  const [nodes, setNodes] = useState<SimNode[]>([
    { id: 'root', name: 'Documents', type: 'folder', parentId: '' },
  ]);
  const [currentFolderId, setCurrentFolderId] = useState('root');
  const [newName, setNewName] = useState('');

  const currentFolder = nodes.find((n) => n.id === currentFolderId) || nodes[0];
  const children = nodes.filter((n) => n.parentId === currentFolderId);

  const addNode = (type: 'folder' | 'file') => {
    const clean = newName.trim();
    if (!clean) return;
    setNodes((prev) => [
      ...prev,
      { id: `node_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`, name: clean, type, parentId: currentFolderId },
    ]);
    setNewName('');
  };

  const copyFileToBackup = (node: SimNode) => {
    const backupFolder = nodes.find((n) => n.type === 'folder' && n.name.toLowerCase() === 'backup');
    if (!backupFolder) return;
    setNodes((prev) => [
      ...prev,
      { id: `copy_${Date.now()}`, name: node.name, type: node.type, parentId: backupFolder.id },
    ]);
  };

  const compressRootExamFolder = () => {
    const examFolder = nodes.find((n) => n.type === 'folder' && n.name === 'ICDL_Computer_Exam');
    if (!examFolder) return;
    if (nodes.some((n) => n.name === 'ICDL_Computer_Exam.zip')) return;
    setNodes((prev) => [
      ...prev,
      { id: `zip_${Date.now()}`, name: 'ICDL_Computer_Exam.zip', type: 'zip', parentId: examFolder.parentId },
    ]);
  };

  const examFolder = nodes.find((n) => n.type === 'folder' && n.name === 'ICDL_Computer_Exam');
  const docsFolder = examFolder && nodes.find((n) => n.parentId === examFolder.id && n.type === 'folder' && n.name === 'Docs');
  const backupFolder =
    examFolder && nodes.find((n) => n.parentId === examFolder.id && n.type === 'folder' && n.name === 'Backup');
  const fileInDocs =
    docsFolder && nodes.some((n) => n.parentId === docsFolder.id && n.name === 'System_Info.txt');
  const fileInBackup =
    backupFolder && nodes.some((n) => n.parentId === backupFolder.id && n.name === 'System_Info.txt');
  const zipExists = nodes.some((n) => n.type === 'zip' && n.name === 'ICDL_Computer_Exam.zip');

  const checks = [
    {
      label: 'ساخت پوشه ICDL_Computer_Exam و زیرپوشه‌های Docs و Backup',
      passed: Boolean(examFolder && docsFolder && backupFolder),
      detail:
        examFolder && docsFolder && backupFolder
          ? 'ساختار پوشه‌ها دقیقاً ساخته شده است.'
          : 'ابتدا پوشه ICDL_Computer_Exam را بسازید، وارد آن شوید و پوشه‌های Docs و Backup را ایجاد کنید.',
    },
    {
      label: 'ساخت فایل System_Info.txt در پوشه Docs',
      passed: Boolean(fileInDocs),
      detail: fileInDocs ? 'فایل در پوشه Docs موجود است.' : 'وارد پوشه Docs شوید و فایل System_Info.txt را ایجاد کنید.',
    },
    {
      label: 'کپی فایل System_Info.txt در پوشه Backup',
      passed: Boolean(fileInBackup),
      detail: fileInBackup ? 'کپی فایل در Backup تأیید شد.' : 'دکمه «کپی به Backup» کنار فایل را بزنید.',
    },
    {
      label: 'فشرده‌سازی پوشه به ICDL_Computer_Exam.zip',
      passed: zipExists,
      detail: zipExists ? 'فایل فشرده ZIP ساخته شد.' : 'دکمه «فشرده‌سازی به ZIP» را بزنید.',
    },
  ];

  const scorePercent = Math.round((checks.filter((c) => c.passed).length / checks.length) * 100);

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-amber-300 bg-amber-50/70 p-3 text-xs leading-6 text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
        <strong>شبیه‌ساز مدیریت فایل و پوشه:</strong> برای تمرین ساختار پوشه‌بندی ویندوز بدون نیاز به خروج از برنامه.
      </div>

      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="نام پوشه یا فایل (مثلاً ICDL_Computer_Exam)"
          className="font-mono-code min-w-[210px] flex-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
        />
        <button
          type="button"
          onClick={() => addNode('folder')}
          className="inline-flex items-center gap-1 rounded-md bg-sky-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-sky-800"
        >
          <FolderPlus className="h-3.5 w-3.5" />
          <span>پوشه جدید</span>
        </button>
        <button
          type="button"
          onClick={() => addNode('file')}
          className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <FilePlus className="h-3.5 w-3.5" />
          <span>فایل جدید</span>
        </button>
        <button
          type="button"
          onClick={compressRootExamFolder}
          disabled={!examFolder}
          className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <Archive className="h-3.5 w-3.5" />
          <span>فشرده‌سازی به ZIP</span>
        </button>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2 text-xs dark:border-slate-800">
          <span className="font-mono-code font-semibold text-slate-800 dark:text-slate-200">
            مسیر فعلی: /{currentFolder.name}
          </span>
          {currentFolder.parentId && (
            <button
              type="button"
              onClick={() => setCurrentFolderId(currentFolder.parentId)}
              className="font-medium text-sky-700 hover:underline dark:text-sky-400"
            >
              بازگشت به پوشه والد
            </button>
          )}
        </div>

        {children.length === 0 ? (
          <p className="py-4 text-center text-xs text-slate-400">این پوشه خالی است.</p>
        ) : (
          <div className="space-y-2">
            {children.map((node) => (
              <div
                key={node.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-800"
              >
                <button
                  type="button"
                  onClick={() => node.type === 'folder' && setCurrentFolderId(node.id)}
                  className="font-mono-code font-semibold text-slate-900 hover:text-sky-700 dark:text-white dark:hover:text-sky-400"
                >
                  {node.type === 'folder' ? '📁 ' : node.type === 'zip' ? '🗜️ ' : '📄 '}
                  {node.name}
                </button>
                <div className="flex items-center gap-2">
                  {node.type === 'folder' && (
                    <button
                      type="button"
                      onClick={() => setCurrentFolderId(node.id)}
                      className="text-sky-700 hover:underline dark:text-sky-400"
                    >
                      باز کردن
                    </button>
                  )}
                  {node.type === 'file' && backupFolder && (
                    <button
                      type="button"
                      onClick={() => copyFileToBackup(node)}
                      className="inline-flex items-center gap-1 rounded border border-slate-300 px-2 py-1 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
                    >
                      <Copy className="h-3 w-3" />
                      <span>کپی به Backup</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-2 rounded-lg border border-slate-200 p-4 dark:border-slate-800">
        <div className="flex items-center justify-between text-xs font-bold text-slate-900 dark:text-white">
          <span>ارزیابی خودکار شبیه‌ساز مدیریت فایل</span>
          <span className="tabular-nums text-sky-700 dark:text-sky-400">امتیاز فعلی: {toPersianDigits(scorePercent)}٪</span>
        </div>
        {checks.map((c) => (
          <div key={c.label} className="flex items-start gap-2 text-xs">
            {c.passed ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            ) : (
              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
            )}
            <div>
              <span className="font-semibold text-slate-800 dark:text-slate-200">{c.label}: </span>
              <span className="text-slate-600 dark:text-slate-400">{c.detail}</span>
            </div>
          </div>
        ))}
        <div className="pt-2">
          <button
            type="button"
            onClick={() =>
              onComplete({
                scorePercent,
                checks,
                summaryNote: `ثبت نتیجه شبیه‌ساز مدیریت فایل با نمره خودکار ${scorePercent}٪`,
              })
            }
            className="rounded-lg bg-emerald-700 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-800"
          >
            ثبت نتیجه شبیه‌ساز در پرونده عملی
          </button>
        </div>
      </div>
    </div>
  );
};
