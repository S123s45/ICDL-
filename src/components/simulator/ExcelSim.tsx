import React, { useEffect, useMemo, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDownUp,
  BarChart3,
  Bold,
  ClipboardPaste,
  Copy,
  Delete,
  Filter,
  Italic,
  Lock,
  PaintBucket,
  Plus,
  Scissors,
  Search,
  Sigma,
  Table as TableIcon,
  WrapText,
} from 'lucide-react';
import { toPersianDigits } from '../../utils/assets';
import { OfficeBackstage, RibbonBigBtn, RibbonGroup, RibbonMiniBtn } from './RibbonChrome';
import { SimSnapshot } from './types';

type ExcelTab = 'home' | 'insert' | 'layout' | 'formulas' | 'data' | 'review' | 'view';

const COLS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M'];
const ROW_COUNT = 20;

function colToIdx(col: string): number {
  return col.toUpperCase().charCodeAt(0) - 65;
}

function parseRef(ref: string): { c: number; r: number } | null {
  const m = ref.trim().toUpperCase().match(/^([A-M])(\d{1,2})$/);
  if (!m) return null;
  const r = Number(m[2]);
  if (r < 1 || r > ROW_COUNT) return null;
  return { c: colToIdx(m[1]), r };
}

function expandRange(rangeStr: string): string[] {
  const parts = rangeStr.split(':');
  if (parts.length !== 2) return [rangeStr.trim().toUpperCase()];
  const s = parseRef(parts[0]);
  const e = parseRef(parts[1]);
  if (!s || !e) return [];
  const res: string[] = [];
  for (let r = Math.min(s.r, e.r); r <= Math.max(s.r, e.r); r++) {
    for (let c = Math.min(s.c, e.c); c <= Math.max(s.c, e.c); c++) {
      res.push(`${COLS[c]}${r}`);
    }
  }
  return res;
}

function safeArithmetic(input: string): number {
  const tokens = input.match(/\d+(\.\d+)?|[+\-*/()]/g) || [];
  let pos = 0;
  const parseExpr = (): number => {
    let val = parseTerm();
    while (tokens[pos] === '+' || tokens[pos] === '-') {
      const op = tokens[pos++];
      const rhs = parseTerm();
      val = op === '+' ? val + rhs : val - rhs;
    }
    return val;
  };
  const parseTerm = (): number => {
    let val = parseFactor();
    while (tokens[pos] === '*' || tokens[pos] === '/') {
      const op = tokens[pos++];
      const rhs = parseFactor();
      val = op === '*' ? val * rhs : rhs === 0 ? NaN : val / rhs;
    }
    return val;
  };
  const parseFactor = (): number => {
    const t = tokens[pos++];
    if (t === '(') {
      const v = parseExpr();
      pos++;
      return v;
    }
    if (t === '-') return -parseFactor();
    return Number(t);
  };
  return parseExpr();
}

function evalCellFormula(addr: string, cells: Record<string, string>, visited = new Set<string>()): string {
  const raw = (cells[addr] ?? '').trim();
  if (!raw.startsWith('=')) return raw;
  if (visited.has(addr)) return '#REF!';
  visited.add(addr);

  const expr = raw.slice(1).trim();
  const getNum = (token: string): number => {
    const t = token.trim();
    if (/^[A-M]\d{1,2}$/i.test(t)) {
      const v = evalCellFormula(t.toUpperCase(), cells, new Set(visited));
      const n = Number(v.replace(/,/g, ''));
      return Number.isFinite(n) ? n : 0;
    }
    const n = Number(t.replace(/,/g, ''));
    return Number.isFinite(n) ? n : 0;
  };

  const rangeNums = (arg: string): number[] => {
    const out: number[] = [];
    for (const part of arg.split(',')) {
      const trimmed = part.trim();
      if (trimmed.includes(':')) {
        for (const ref of expandRange(trimmed)) {
          const v = evalCellFormula(ref, cells, new Set(visited)).trim();
          const n = Number(v.replace(/,/g, ''));
          if (v !== '' && Number.isFinite(n)) out.push(n);
        }
      } else if (/^[A-M]\d{1,2}$/i.test(trimmed)) {
        const v = evalCellFormula(trimmed.toUpperCase(), cells, new Set(visited)).trim();
        const n = Number(v.replace(/,/g, ''));
        if (v !== '' && Number.isFinite(n)) out.push(n);
      } else {
        const n = Number(trimmed.replace(/,/g, ''));
        if (trimmed !== '' && Number.isFinite(n)) out.push(n);
      }
    }
    return out;
  };

  const fnMatch = expr.match(/^(SUM|AVERAGE|COUNT|MAX|MIN)\(([^)]+)\)$/i);
  if (fnMatch) {
    const fn = fnMatch[1].toUpperCase();
    const nums = rangeNums(fnMatch[2]);
    if (fn === 'COUNT') return String(nums.length);
    if (nums.length === 0) return '0';
    if (fn === 'SUM') return String(nums.reduce((a, b) => a + b, 0));
    if (fn === 'AVERAGE') return String(Math.round((nums.reduce((a, b) => a + b, 0) / nums.length) * 100) / 100);
    if (fn === 'MAX') return String(Math.max(...nums));
    if (fn === 'MIN') return String(Math.min(...nums));
  }

  const ifMatch = expr.match(/^IF\(([^,]+),([^,]+),([^)]+)\)$/i);
  if (ifMatch) {
    const cond = ifMatch[1].trim();
    const tVal = ifMatch[2].trim().replace(/^["']|["']$/g, '');
    const fVal = ifMatch[3].trim().replace(/^["']|["']$/g, '');
    const cmp = cond.match(/^(.+?)(>=|<=|<>|!=|=|>|<)(.+)$/);
    if (cmp) {
      const left = getNum(cmp[1]);
      const op = cmp[2];
      const right = getNum(cmp[3]);
      const ok = op === '>=' ? left >= right : op === '<=' ? left <= right : op === '>' ? left > right : op === '<' ? left < right : op === '=' ? left === right : left !== right;
      return ok ? tVal : fVal;
    }
    return '#VALUE!';
  }

  const arithReplaced = expr.replace(/\b([A-M]\d{1,2})\b/gi, (_, r) => String(getNum(r)));
  if (/^[\d.\s+\-*/()]+$/.test(arithReplaced)) {
    try {
      const val = safeArithmetic(arithReplaced);
      return Number.isFinite(val) ? String(Math.round(val * 100) / 100) : '#ERR!';
    } catch {
      return '#ERR!';
    }
  }
  return '#NAME?';
}

const INITIAL_CELLS: Record<string, string> = {
  A1: 'کالا / عنوان', B1: 'تعداد', C1: 'قیمت واحد', D1: 'مبلغ کل',
  A2: 'کیبورد', B2: '5', C2: '800',
  A3: 'ماوس', B3: '8', C3: '450',
  A4: 'مانیتور', B4: '2', C4: '6500',
  A5: 'اسپیکر', B5: '4', C5: '900',
};

export const ExcelSim: React.FC<{ onSnapshot: (snap: SimSnapshot) => void }> = ({ onSnapshot }) => {
  const [ribbon, setRibbon] = useState<ExcelTab>('home');
  const [backstageOpen, setBackstageOpen] = useState(false);
  const [activeSheet, setActiveSheet] = useState<'Sheet1' | 'Sheet2' | 'Sheet3'>('Sheet1');
  const [sheets, setSheets] = useState<Record<'Sheet1' | 'Sheet2' | 'Sheet3', Record<string, string>>>({
    Sheet1: INITIAL_CELLS,
    Sheet2: { A1: 'گزارش دوم', B1: 'مقدار', A2: 'مورد ۱', B2: '120', A3: 'مورد ۲', B3: '340' },
    Sheet3: { A1: 'جمع‌بندی', B1: 'یادداشت' },
  });
  const cells = sheets[activeSheet];
  const setCells = (updater: Record<string, string> | ((prev: Record<string, string>) => Record<string, string>)) => {
    setSheets((prev) => ({
      ...prev,
      [activeSheet]: typeof updater === 'function' ? updater(prev[activeSheet]) : updater,
    }));
  };
  const [selected, setSelected] = useState<string>('D2');
  const [clipCell, setClipCell] = useState('');
  const [boldCells, setBoldCells] = useState<Set<string>>(new Set(['A1', 'B1', 'C1', 'D1']));
  const [italicCells, setItalicCells] = useState<Set<string>>(new Set());
  const [fillCells, setFillCells] = useState<Set<string>>(new Set(['A1', 'B1', 'C1', 'D1']));
  const [cellAlign, setCellAlign] = useState<'left' | 'center' | 'right'>('right');
  const [wrapText, setWrapText] = useState(false);
  const [mergedNote, setMergedNote] = useState(false);
  const [numFmt, setNumFmt] = useState<'plain' | 'comma' | 'currency' | 'percent'>('plain');
  const [decimals, setDecimals] = useState(0);
  const [condFmt, setCondFmt] = useState(false);
  const [tableFmt, setTableFmt] = useState(false);
  const [filterOn, setFilterOn] = useState(false);
  const [protectedSheet, setProtectedSheet] = useState(false);
  const [freezePanes, setFreezePanes] = useState(true);
  const [rtlSheet, setRtlSheet] = useState(true);
  const [chartType, setChartType] = useState<'none' | 'column' | 'line' | 'pie' | 'bar'>('none');
  const [showGridlines, setShowGridlines] = useState(true);
  const [zoom, setZoom] = useState(100);
  const [statusMsg, setStatusMsg] = useState('Select destination and press ENTER or choose Paste');

  const [cellEditedCount, setCellEditedCount] = useState(0);
  const [formattedCell, setFormattedCell] = useState(false);
  const [sortedSheet, setSortedSheet] = useState(false);
  const [actions, setActions] = useState<string[]>([]);

  const logAction = (t: string) => setActions((p) => (p.includes(t) ? p : [...p, t]));

  const formulaInfo = useMemo(() => {
    const used = new Set<string>();
    let count = 0;
    Object.values(cells).forEach((val) => {
      const v = val.trim().toUpperCase();
      if (v.startsWith('=')) {
        count++;
        ['SUM', 'AVERAGE', 'COUNT', 'MAX', 'MIN', 'IF'].forEach((fn) => {
          if (v.includes(`${fn}(`)) used.add(fn);
        });
      }
    });
    return { count, used: Array.from(used) };
  }, [cells]);

  useEffect(() => {
    onSnapshot({
      moduleId: 'spreadsheets',
      actions,
      metrics: {
        cellEditedCount,
        formulasCount: formulaInfo.count,
        usedFunctions: formulaInfo.used,
        formattedCell,
        sortedSheet,
        chartShown: chartType !== 'none',
        rtlSheet,
      },
    });
  }, [actions, cellEditedCount, formulaInfo, formattedCell, sortedSheet, chartType, rtlSheet, onSnapshot]);

  const setCellValue = (addr: string, val: string) => {
    if (protectedSheet) {
      setStatusMsg('برگه محافظت شده است (Protected Sheet).');
      return;
    }
    setCells((prev) => ({ ...prev, [addr]: val }));
    setCellEditedCount((c) => c + 1);
    if (val.trim().startsWith('=')) logAction('formula');
    else logAction('cell_edit');
  };

  const handleSortColC = (asc = false) => {
    const rowItems = [2, 3, 4, 5].map((r) => ({ a: cells[`A${r}`] || '', b: cells[`B${r}`] || '', c: cells[`C${r}`] || '' }));
    rowItems.sort((x, y) => (asc ? Number(x.c || 0) - Number(y.c || 0) : Number(y.c || 0) - Number(x.c || 0)));
    const next = { ...cells };
    rowItems.forEach((it, idx) => { const r = idx + 2; next[`A${r}`] = it.a; next[`B${r}`] = it.b; next[`C${r}`] = it.c; });
    setCells(next);
    setSortedSheet(true);
    logAction('sort');
    setStatusMsg(asc ? 'ستون C به‌صورت صعودی مرتب شد.' : 'ستون C به‌صورت نزولی مرتب شد.');
  };

  const chartData = [2, 3, 4, 5].map((r) => ({
    label: cells[`A${r}`] || `R${r}`,
    value: Math.max(0, Number(evalCellFormula(`C${r}`, cells)) || 0),
  }));
  const maxChartVal = Math.max(1, ...chartData.map((d) => d.value));

  const formatDisplay = (addr: string): string => {
    const val = evalCellFormula(addr, cells);
    if (val !== '' && !Number.isNaN(Number(val)) && !val.startsWith('#')) {
      const n = Number(val);
      const opts = { minimumFractionDigits: decimals, maximumFractionDigits: decimals };
      if (numFmt === 'comma') return n.toLocaleString('en-US', opts);
      if (numFmt === 'currency') return `$${n.toLocaleString('en-US', opts)}`;
      if (numFmt === 'percent') return `${n.toFixed(decimals)}%`;
      if (decimals > 0) return n.toFixed(decimals);
    }
    return val;
  };

  const toggleInSet = (setter: React.Dispatch<React.SetStateAction<Set<string>>>, addr: string) => {
    setter((p) => { const n = new Set(p); if (n.has(addr)) n.delete(addr); else n.add(addr); return n; });
    setFormattedCell(true); logAction('format');
  };

  return (
    <div className="relative flex h-full flex-col bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {backstageOpen && (
        <OfficeBackstage
          appName="Microsoft Excel"
          docName="Book1.xlsx"
          brandColor="#217346"
          onClose={() => setBackstageOpen(false)}
          onAction={(act) => { setStatusMsg(act === 'print' ? 'پیش‌نمایش چاپ آماده است.' : 'Book1.xlsx ذخیره شد.'); setBackstageOpen(false); }}
        />
      )}

      {/* ==================== EXCEL RIBBON TAB BAR (ALL 8 TABS, LTR) ==================== */}
      <div dir="ltr" className="flex items-end gap-0.5 overflow-x-auto bg-[#217346] px-1.5 pt-1 text-[11px] text-white select-none">
        <button type="button" onClick={() => setBackstageOpen(true)} className="whitespace-nowrap rounded-t bg-[#165231] px-3.5 py-1 font-bold hover:bg-[#113f26]">File</button>
        {(
          [
            { id: 'home', label: 'Home' },
            { id: 'insert', label: 'Insert' },
            { id: 'layout', label: 'Page Layout' },
            { id: 'formulas', label: 'Formulas' },
            { id: 'data', label: 'Data' },
            { id: 'review', label: 'Review' },
            { id: 'view', label: 'View' },
          ] as { id: ExcelTab; label: string }[]
        ).map((t) => (
          <button key={t.id} type="button" onClick={() => setRibbon(t.id)} className={`whitespace-nowrap rounded-t px-2.5 py-1 font-semibold transition ${ribbon === t.id ? 'bg-[#f3f4f6] text-[#217346] shadow-sm dark:bg-slate-900 dark:text-emerald-300' : 'text-emerald-100 hover:bg-white/10'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* ==================== MULTI-GROUP RIBBON STRIP (LTR) ==================== */}
      <div dir="ltr" className="flex items-stretch overflow-x-auto border-b border-slate-300 bg-[#f3f4f6] px-1 py-0.5 text-[11px] shadow-sm dark:border-slate-700 dark:bg-slate-900">
        {ribbon === 'home' && (
          <>
            <RibbonGroup label="Clipboard">
              <RibbonBigBtn icon={<ClipboardPaste className="h-5 w-5 text-[#217346]" />} label="Paste" onClick={() => clipCell && setCellValue(selected, clipCell)} />
              <div className="flex flex-col gap-0.5">
                <RibbonMiniBtn icon={<Scissors className="h-3 w-3" />} label="Cut" onClick={() => { setClipCell(cells[selected] || ''); setCellValue(selected, ''); }} />
                <RibbonMiniBtn icon={<Copy className="h-3 w-3" />} label="Copy" onClick={() => setClipCell(cells[selected] || '')} />
              </div>
            </RibbonGroup>
            <RibbonGroup label="Font">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-0.5">
                  <select className="h-6 w-20 rounded border border-slate-300 bg-white px-1 text-[10px] dark:border-slate-700 dark:bg-slate-950"><option>Calibri</option><option>Tahoma</option></select>
                  <select className="h-6 w-10 rounded border border-slate-300 bg-white px-0.5 text-[10px] dark:border-slate-700 dark:bg-slate-950"><option>11</option><option>12</option></select>
                </div>
                <div className="flex items-center gap-0.5">
                  <RibbonMiniBtn icon={<Bold className="h-3 w-3" />} active={boldCells.has(selected)} onClick={() => toggleInSet(setBoldCells, selected)} />
                  <RibbonMiniBtn icon={<Italic className="h-3 w-3" />} active={italicCells.has(selected)} onClick={() => toggleInSet(setItalicCells, selected)} />
                  <RibbonMiniBtn icon={<PaintBucket className="h-3 w-3 text-[#217346]" />} active={fillCells.has(selected)} onClick={() => toggleInSet(setFillCells, selected)} />
                </div>
              </div>
            </RibbonGroup>
            <RibbonGroup label="Alignment">
              <div className="flex flex-col gap-0.5">
                <div className="flex items-center gap-0.5">
                  <RibbonMiniBtn icon={<AlignLeft className="h-3 w-3" />} active={cellAlign === 'left'} onClick={() => setCellAlign('left')} />
                  <RibbonMiniBtn icon={<AlignCenter className="h-3 w-3" />} active={cellAlign === 'center'} onClick={() => setCellAlign('center')} />
                  <RibbonMiniBtn icon={<AlignRight className="h-3 w-3" />} active={cellAlign === 'right'} onClick={() => setCellAlign('right')} />
                  <RibbonMiniBtn icon={<WrapText className="h-3 w-3" />} active={wrapText} title="Wrap Text" onClick={() => setWrapText((v) => !v)} />
                </div>
                <RibbonMiniBtn label={mergedNote ? 'Unmerge' : 'Merge & Center'} active={mergedNote} onClick={() => { setMergedNote((v) => !v); setFormattedCell(true); }} />
              </div>
            </RibbonGroup>
            <RibbonGroup label="Number">
              <div className="flex flex-col gap-0.5">
                <select value={numFmt} onChange={(e) => { setNumFmt(e.target.value as typeof numFmt); setFormattedCell(true); }} className="h-6 rounded border border-slate-300 bg-white px-1 text-[10px] dark:border-slate-700 dark:bg-slate-950">
                  <option value="plain">General</option><option value="currency">Accounting ($)</option><option value="percent">Percent (%)</option><option value="comma">Comma (,)</option>
                </select>
                <div className="flex items-center gap-0.5">
                  <RibbonMiniBtn label="$" active={numFmt === 'currency'} onClick={() => { setNumFmt('currency'); setFormattedCell(true); }} />
                  <RibbonMiniBtn label="%" active={numFmt === 'percent'} onClick={() => { setNumFmt('percent'); setFormattedCell(true); }} />
                  <RibbonMiniBtn label="," active={numFmt === 'comma'} onClick={() => { setNumFmt('comma'); setFormattedCell(true); }} />
                  <RibbonMiniBtn label=".00" onClick={() => setDecimals((d) => Math.min(3, d + 1))} />
                  <RibbonMiniBtn label=".0" onClick={() => setDecimals((d) => Math.max(0, d - 1))} />
                </div>
              </div>
            </RibbonGroup>
            <RibbonGroup label="Styles">
              <RibbonBigBtn icon={<TableIcon className="h-4 w-4 text-amber-600" />} label="Cond. Fmt" active={condFmt} onClick={() => { setCondFmt((v) => !v); setFormattedCell(true); }} />
              <RibbonBigBtn icon={<TableIcon className="h-4 w-4 text-[#217346]" />} label="As Table" active={tableFmt} onClick={() => { setTableFmt((v) => !v); setFormattedCell(true); }} />
              <RibbonBigBtn icon={<PaintBucket className="h-4 w-4 text-sky-600" />} label="Cell Styles" onClick={() => toggleInSet(setFillCells, selected)} />
            </RibbonGroup>
            <RibbonGroup label="Cells">
              <div className="flex flex-col gap-0.5">
                <RibbonMiniBtn icon={<Plus className="h-3 w-3 text-[#217346]" />} label="Insert" onClick={() => setCellValue(selected, '0')} />
                <RibbonMiniBtn icon={<Delete className="h-3 w-3 text-rose-600" />} label="Delete" onClick={() => setCellValue(selected, '')} />
                <RibbonMiniBtn label="Format" onClick={() => setFormattedCell(true)} />
              </div>
            </RibbonGroup>
            <RibbonGroup label="Editing" last>
              <RibbonBigBtn icon={<Sigma className="h-5 w-5 text-[#217346]" />} label="AutoSum ∑" onClick={() => setCellValue(selected, '=SUM(C2:C5)')} />
              <div className="flex flex-col gap-0.5">
                <RibbonMiniBtn icon={<ArrowDownUp className="h-3 w-3 text-[#217346]" />} label="Sort & Filter" onClick={() => handleSortColC(false)} />
                <RibbonMiniBtn label="Clear" onClick={() => setCellValue(selected, '')} />
                <RibbonMiniBtn icon={<Search className="h-3 w-3" />} label="Find & Select" onClick={() => setStatusMsg(`سلول فعال: ${selected}`)} />
              </div>
            </RibbonGroup>
          </>
        )}

        {ribbon === 'insert' && (
          <>
            <RibbonGroup label="Tables">
              <RibbonBigBtn icon={<TableIcon className="h-4 w-4 text-[#217346]" />} label="PivotTable" onClick={() => setTableFmt(true)} />
              <RibbonBigBtn icon={<TableIcon className="h-4 w-4 text-slate-700" />} label="Table" active={tableFmt} onClick={() => setTableFmt((v) => !v)} />
            </RibbonGroup>
            <RibbonGroup label="Charts" last>
              {(['column', 'line', 'pie', 'bar'] as const).map((ct) => (
                <RibbonBigBtn key={ct} icon={<BarChart3 className="h-4 w-4 text-[#217346]" />} label={`${ct.charAt(0).toUpperCase() + ct.slice(1)} Chart`} active={chartType === ct} onClick={() => { setChartType((c) => (c === ct ? 'none' : ct)); logAction('chart'); }} />
              ))}
            </RibbonGroup>
          </>
        )}

        {ribbon === 'layout' && (
          <RibbonGroup label="Page Setup & Sheet Options" last>
            <RibbonBigBtn icon={<TableIcon className="h-4 w-4 text-[#217346]" />} label={rtlSheet ? 'RTL Sheet ✓' : 'LTR Sheet'} onClick={() => { setRtlSheet((v) => !v); logAction('rtl'); }} />
            <RibbonBigBtn icon={<TableIcon className="h-4 w-4 text-slate-600" />} label="Print Area" onClick={() => setStatusMsg('محدوده چاپ A1:D5 تنظیم شد.')} />
            <label className="flex cursor-pointer items-center gap-1.5 px-2 text-xs"><input type="checkbox" checked={showGridlines} onChange={(e) => setShowGridlines(e.target.checked)} /><span>Gridlines</span></label>
          </RibbonGroup>
        )}

        {ribbon === 'formulas' && (
          <RibbonGroup label="Function Library" last>
            <RibbonBigBtn icon={<span className="font-mono-code font-bold italic text-[#217346]">fx</span>} label="Insert Func" onClick={() => setCellValue(selected, '=SUM(C2:C5)')} />
            {['SUM', 'AVERAGE', 'COUNT', 'MAX', 'MIN'].map((fn) => (
              <RibbonBigBtn key={fn} icon={<Sigma className="h-4 w-4 text-[#217346]" />} label={`=${fn}`} onClick={() => setCellValue(selected, `=${fn}(C2:C5)`)} />
            ))}
            <RibbonBigBtn icon={<span className="font-mono-code text-xs font-bold text-[#217346]">IF</span>} label="Logical IF" onClick={() => setCellValue(selected, '=IF(C2>1000,"گران","مناسب")')} />
          </RibbonGroup>
        )}

        {ribbon === 'data' && (
          <RibbonGroup label="Sort & Filter · Data Tools" last>
            <RibbonBigBtn icon={<ArrowDownUp className="h-4 w-4 text-[#217346]" />} label="Sort A→Z" onClick={() => handleSortColC(true)} />
            <RibbonBigBtn icon={<ArrowDownUp className="h-4 w-4 text-sky-700" />} label="Sort Z→A" onClick={() => handleSortColC(false)} />
            <RibbonBigBtn icon={<Filter className="h-4 w-4 text-[#217346]" />} label="Filter" active={filterOn} onClick={() => setFilterOn((v) => !v)} />
            <RibbonBigBtn icon={<TableIcon className="h-4 w-4 text-slate-600" />} label="Text to Cols" onClick={() => setStatusMsg('ابزار Text to Columns آماده است.')} />
            <RibbonBigBtn icon={<Delete className="h-4 w-4 text-rose-600" />} label="Remove Dup." onClick={() => setStatusMsg('رکوردهای تکراری بررسی شدند.')} />
            <RibbonBigBtn icon={<TableIcon className="h-4 w-4 text-emerald-700" />} label="Validation" onClick={() => setStatusMsg('قانون اعتبارسنجی (Data Validation) ثبت شد.')} />
          </RibbonGroup>
        )}

        {ribbon === 'review' && (
          <RibbonGroup label="Protect" last>
            <RibbonBigBtn icon={<Lock className="h-5 w-5 text-amber-600" />} label={protectedSheet ? 'Unprotect' : 'Protect Sheet'} active={protectedSheet} onClick={() => setProtectedSheet((v) => !v)} />
          </RibbonGroup>
        )}

        {ribbon === 'view' && (
          <RibbonGroup label="Show & Window" last>
            <RibbonBigBtn icon={<TableIcon className="h-4 w-4 text-[#217346]" />} label="Freeze Panes" active={freezePanes} onClick={() => setFreezePanes((v) => !v)} />
            <label className="flex cursor-pointer items-center gap-1.5 px-2 text-xs"><input type="checkbox" checked={showGridlines} onChange={(e) => setShowGridlines(e.target.checked)} /><span>Gridlines</span></label>
          </RibbonGroup>
        )}
      </div>

      {/* Name Box + Formula Bar (matches Excel screenshot) */}
      <div dir="ltr" className="flex items-center gap-2 border-b border-slate-300 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-950">
        <span className="font-mono-code w-14 rounded border border-slate-300 bg-slate-50 py-0.5 text-center font-bold dark:border-slate-700 dark:bg-slate-900">{selected}</span>
        <span className="font-mono-code font-bold italic text-[#217346]">fx</span>
        <input
          type="text"
          dir="ltr"
          value={cells[selected] ?? ''}
          onChange={(e) => setCellValue(selected, e.target.value)}
          placeholder='=SUM(C2:C5) یا =B2*C2 یا =IF(C2>1000,"گران","مناسب")'
          className="font-mono-code min-w-0 flex-1 rounded border border-slate-300 bg-white px-2 py-0.5 text-xs focus:border-[#217346] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
        />
      </div>

      {/* A1:M20 Grid */}
      <div className="flex-1 overflow-auto" dir={rtlSheet ? 'rtl' : 'ltr'}>
        <table className="w-full min-w-[780px] border-collapse text-xs">
          <thead className={`${freezePanes ? 'sticky top-0 z-10' : ''} bg-[#e8eef7] dark:bg-slate-800`}>
            <tr>
              <th className="w-9 border border-slate-300 py-1 text-center font-mono-code text-[10px] text-slate-600 dark:border-slate-700">#</th>
              {COLS.map((c) => (
                <th key={c} className="min-w-[66px] border border-slate-300 py-1 text-center font-mono-code font-bold text-slate-700 dark:border-slate-700 dark:text-slate-200">
                  {c}{filterOn ? ' ▾' : ''}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: ROW_COUNT }, (_, i) => i + 1).map((r) => (
              <tr key={r} className={tableFmt && r % 2 === 0 ? 'bg-emerald-50/50 dark:bg-emerald-950/20' : ''}>
                <td className="border border-slate-300 bg-[#e8eef7]/70 text-center font-mono-code text-[10px] text-slate-600 dark:border-slate-800 dark:bg-slate-900">{r}</td>
                {COLS.map((c) => {
                  const addr = `${c}${r}`;
                  const isSel = addr === selected;
                  const rawNum = Number(evalCellFormula(addr, cells));
                  const hiCond = condFmt && c === 'C' && r >= 2 && Number.isFinite(rawNum) && rawNum >= 900;
                  return (
                    <td
                      key={addr}
                      onClick={() => setSelected(addr)}
                      className={`cursor-cell px-1.5 py-0.5 transition ${
                        cellAlign === 'center' ? 'text-center' : cellAlign === 'left' ? 'text-left' : 'text-right'
                      } ${
                        isSel
                          ? 'border-2 border-[#217346] bg-emerald-50/70 dark:bg-emerald-950/50'
                          : hiCond
                          ? 'border border-amber-300 bg-amber-100 text-amber-900'
                          : fillCells.has(addr)
                          ? `${showGridlines ? 'border border-slate-200 dark:border-slate-800' : 'border border-transparent'} bg-sky-50 dark:bg-sky-950/40`
                          : `${showGridlines ? 'border border-slate-200 dark:border-slate-800' : 'border border-transparent'} bg-white dark:bg-slate-950`
                      } ${boldCells.has(addr) ? 'font-bold' : ''} ${italicCells.has(addr) ? 'italic' : ''}`}
                    >
                      <div className={`${wrapText ? 'whitespace-normal' : 'truncate'} text-[11px]`}>{formatDisplay(addr)}</div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Chart */}
      {chartType !== 'none' && (
        <div className="border-t border-slate-300 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900">
          <div className="mb-1.5 text-[11px] font-bold">نمودار ({chartType}) — ستون C</div>
          <div className="flex h-24 items-end gap-3 rounded border border-slate-200 bg-white px-4 pt-3 pb-1 dark:border-slate-800 dark:bg-slate-950">
            {chartData.map((d) => (
              <div key={d.label} className="flex flex-1 flex-col items-center gap-0.5">
                <span className="text-[9px] font-bold tabular-nums text-[#217346]">{toPersianDigits(d.value)}</span>
                <div className="flex h-14 w-full items-end justify-center">
                  <div className="w-6 rounded-t bg-[#217346]" style={{ height: `${Math.max(4, Math.round((d.value / maxChartVal) * 100))}%` }} />
                </div>
                <span className="truncate text-[9px]">{d.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sheet1 | Sheet2 | Sheet3 Tabs + Status Bar (matches Excel screenshot) */}
      <div dir="ltr" className="flex items-center justify-between border-t border-slate-300 bg-[#e4ecf7] px-2 py-0.5 text-[10px] text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
        <div className="flex items-center gap-0.5">
          {(['Sheet1', 'Sheet2', 'Sheet3'] as const).map((sh) => (
            <button
              key={sh}
              type="button"
              onClick={() => { setActiveSheet(sh); setStatusMsg(`Ready · Book1.xlsx (${sh})`); }}
              className={`rounded-t border px-2.5 py-0.5 font-bold transition ${
                activeSheet === sh
                  ? 'border-b-0 border-slate-400 bg-white text-[#217346] dark:bg-slate-950'
                  : 'border-transparent bg-slate-200/70 text-slate-600 hover:bg-white/70'
              }`}
            >
              {sh}
            </button>
          ))}
          <span className="ml-3 hidden truncate text-slate-500 md:inline">{statusMsg}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono-code">A1:M20 · Formulas: {formulaInfo.count}</span>
          <input type="range" min={80} max={120} step={10} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} className="h-1 w-16 accent-[#217346]" />
          <span className="font-mono-code">{zoom}%</span>
        </div>
      </div>
    </div>
  );
};
