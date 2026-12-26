import React, { useEffect, useMemo, useState } from 'react';
import { ArrowDownUp, BarChart3, Bold, PaintBucket, Save } from 'lucide-react';
import { toPersianDigits } from '../../utils/assets';
import { SimSnapshot } from './types';

type ExcelTab = 'file' | 'home' | 'insert' | 'formulas' | 'data';

const COLS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'];
const ROW_COUNT = 20;

function colToIdx(col: string): number {
  return col.toUpperCase().charCodeAt(0) - 65;
}

function parseRef(ref: string): { c: number; r: number } | null {
  const m = ref.trim().toUpperCase().match(/^([A-L])(\d{1,2})$/);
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
    if (/^[A-L]\d{1,2}$/i.test(t)) {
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
      } else if (/^[A-L]\d{1,2}$/i.test(trimmed)) {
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
      const ok =
        op === '>=' ? left >= right : op === '<=' ? left <= right : op === '>' ? left > right : op === '<' ? left < right : op === '=' ? left === right : left !== right;
      return ok ? tVal : fVal;
    }
    return '#VALUE!';
  }

  const arithReplaced = expr.replace(/\b([A-L]\d{1,2})\b/gi, (_, r) => String(getNum(r)));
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
  A1: 'کالا / عنوان',
  B1: 'تعداد',
  C1: 'قیمت واحد',
  D1: 'مبلغ کل',
  A2: 'کیبورد',
  B2: '5',
  C2: '800',
  A3: 'ماوس',
  B3: '8',
  C3: '450',
  A4: 'مانیتور',
  B4: '2',
  C4: '6500',
  A5: 'اسپیکر',
  B5: '4',
  C5: '900',
};

export const ExcelSim: React.FC<{ onSnapshot: (snap: SimSnapshot) => void }> = ({ onSnapshot }) => {
  const [ribbon, setRibbon] = useState<ExcelTab>('home');
  const [activeSheet, setActiveSheet] = useState<'Sheet1' | 'Sheet2'>('Sheet1');
  const [sheets, setSheets] = useState<Record<'Sheet1' | 'Sheet2', Record<string, string>>>({
    Sheet1: INITIAL_CELLS,
    Sheet2: { A1: 'گزارش دوم', B1: 'مقدار', A2: 'مورد ۱', B2: '120', A3: 'مورد ۲', B3: '340' },
  });
  const cells = sheets[activeSheet];
  const setCells = (updater: Record<string, string> | ((prev: Record<string, string>) => Record<string, string>)) => {
    setSheets((prev) => ({
      ...prev,
      [activeSheet]: typeof updater === 'function' ? updater(prev[activeSheet]) : updater,
    }));
  };
  const [selected, setSelected] = useState<string>('D2');
  const [boldCells, setBoldCells] = useState<Set<string>>(new Set(['A1', 'B1', 'C1', 'D1']));
  const [fillCells, setFillCells] = useState<Set<string>>(new Set(['A1', 'B1', 'C1', 'D1']));
  const [thousandsFmt, setThousandsFmt] = useState(false);
  const [rtlSheet, setRtlSheet] = useState(true);
  const [showChart, setShowChart] = useState(false);
  const [statusMsg, setStatusMsg] = useState('Ready · Book1.xlsx (Sheet1)');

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
        chartShown: showChart,
        rtlSheet,
      },
    });
  }, [actions, cellEditedCount, formulaInfo, formattedCell, sortedSheet, showChart, rtlSheet, onSnapshot]);

  const setCellValue = (addr: string, val: string) => {
    setCells((prev) => ({ ...prev, [addr]: val }));
    setCellEditedCount((c) => c + 1);
    if (val.trim().startsWith('=')) logAction('formula');
    else logAction('cell_edit');
  };

  const handleSortColC = () => {
    const rowItems = [2, 3, 4, 5].map((r) => ({
      a: cells[`A${r}`] || '',
      b: cells[`B${r}`] || '',
      c: cells[`C${r}`] || '',
    }));
    rowItems.sort((x, y) => Number(y.c || 0) - Number(x.c || 0));
    const next = { ...cells };
    rowItems.forEach((it, idx) => {
      const r = idx + 2;
      next[`A${r}`] = it.a;
      next[`B${r}`] = it.b;
      next[`C${r}`] = it.c;
    });
    setCells(next);
    setSortedSheet(true);
    logAction('sort');
    setStatusMsg('ستون C به‌صورت نزولی مرتب‌سازی شد.');
  };

  const chartData = [2, 3, 4, 5].map((r) => ({
    label: cells[`A${r}`] || `R${r}`,
    value: Math.max(0, Number(evalCellFormula(`C${r}`, cells)) || 0),
  }));
  const maxChartVal = Math.max(1, ...chartData.map((d) => d.value));

  const formatDisplay = (addr: string): string => {
    const val = evalCellFormula(addr, cells);
    if (thousandsFmt && val !== '' && !Number.isNaN(Number(val)) && !val.startsWith('#')) {
      return Number(val).toLocaleString('en-US');
    }
    return val;
  };

  return (
    <div className="flex h-full flex-col bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Ribbon Tabs */}
      <div className="flex items-center gap-0.5 overflow-x-auto bg-[#217346] px-2 pt-1 text-[11px] text-white">
        {(
          [
            { id: 'file', label: 'File' },
            { id: 'home', label: 'Home' },
            { id: 'insert', label: 'Insert' },
            { id: 'formulas', label: 'Formulas' },
            { id: 'data', label: 'Data' },
          ] as { id: ExcelTab; label: string }[]
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setRibbon(t.id)}
            className={`whitespace-nowrap rounded-t px-3 py-1 font-semibold transition ${
              ribbon === t.id
                ? 'bg-[#f3f4f6] text-[#217346] dark:bg-slate-900 dark:text-emerald-300'
                : t.id === 'file'
                ? 'bg-[#175534] hover:bg-[#124429]'
                : 'text-emerald-100 hover:bg-white/10'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Ribbon Content */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-300 bg-[#f3f4f6] px-2.5 py-1.5 text-[11px] dark:border-slate-700 dark:bg-slate-900">
        {ribbon === 'file' && (
          <button
            type="button"
            onClick={() => setStatusMsg('✅ فایل Book1.xlsx ذخیره شد.')}
            className="inline-flex items-center gap-1 rounded bg-[#217346] px-2.5 py-1 font-semibold text-white"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Save Workbook</span>
          </button>
        )}
        {ribbon === 'home' && (
          <>
            <span className="text-[9px] font-bold text-slate-400">Cells &amp; Font</span>
            <button
              type="button"
              onClick={() => {
                setBoldCells((p) => {
                  const n = new Set(p);
                  if (n.has(selected)) n.delete(selected);
                  else n.add(selected);
                  return n;
                });
                setFormattedCell(true);
                logAction('format');
              }}
              className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2 py-1 font-bold dark:border-slate-700 dark:bg-slate-950"
            >
              <Bold className="h-3.5 w-3.5" />
              <span>B</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setFillCells((p) => {
                  const n = new Set(p);
                  if (n.has(selected)) n.delete(selected);
                  else n.add(selected);
                  return n;
                });
                setFormattedCell(true);
                logAction('format');
              }}
              className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-950"
            >
              <PaintBucket className="h-3.5 w-3.5 text-[#217346]" />
              <span>Fill</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setThousandsFmt((v) => !v);
                setFormattedCell(true);
                logAction('format');
              }}
              className={`rounded border px-2 py-1 font-mono-code ${
                thousandsFmt ? 'border-[#217346] bg-[#217346] text-white' : 'border-slate-300 bg-white dark:bg-slate-950'
              }`}
            >
              000,000
            </button>
            <button
              type="button"
              onClick={() => {
                setRtlSheet((v) => !v);
                logAction('rtl');
              }}
              className="rounded border border-slate-300 bg-white px-2 py-1 font-semibold dark:border-slate-700 dark:bg-slate-950"
            >
              {rtlSheet ? 'Sheet RTL' : 'Sheet LTR'}
            </button>
          </>
        )}
        {ribbon === 'insert' && (
          <button
            type="button"
            onClick={() => {
              setShowChart((v) => !v);
              logAction('chart');
            }}
            className={`inline-flex items-center gap-1 rounded border px-2.5 py-1 font-semibold ${
              showChart ? 'border-[#217346] bg-[#217346] text-white' : 'border-slate-300 bg-white dark:bg-slate-950'
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            <span>Insert Column Chart</span>
          </button>
        )}
        {ribbon === 'formulas' && (
          <div className="flex flex-wrap items-center gap-1">
            <span className="text-[9px] font-bold text-slate-400">Functions</span>
            {['SUM', 'AVERAGE', 'COUNT', 'MAX', 'MIN'].map((fn) => (
              <button
                key={fn}
                type="button"
                onClick={() => setCellValue(selected, `=${fn}(C2:C5)`)}
                className="font-mono-code rounded border border-emerald-400 bg-emerald-50 px-2 py-0.5 font-bold text-emerald-900 hover:bg-emerald-100"
              >
                ={fn}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setCellValue(selected, '=IF(C2>1000,"گران","مناسب")')}
              className="font-mono-code rounded border border-emerald-400 bg-emerald-50 px-2 py-0.5 font-bold text-emerald-900 hover:bg-emerald-100"
            >
              =IF
            </button>
          </div>
        )}
        {ribbon === 'data' && (
          <button
            type="button"
            onClick={handleSortColC}
            className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 font-semibold dark:border-slate-700 dark:bg-slate-950"
          >
            <ArrowDownUp className="h-3.5 w-3.5 text-[#217346]" />
            <span>Sort Z→A (Col C)</span>
          </button>
        )}
      </div>

      {/* Name Box + Formula Bar */}
      <div className="flex items-center gap-2 border-b border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950">
        <span className="font-mono-code w-12 rounded border border-slate-300 bg-slate-50 py-0.5 text-center font-bold dark:border-slate-700 dark:bg-slate-900">
          {selected}
        </span>
        <span className="font-mono-code font-bold italic text-[#217346]">fx</span>
        <input
          type="text"
          dir="ltr"
          value={cells[selected] ?? ''}
          onChange={(e) => setCellValue(selected, e.target.value)}
          placeholder="مقدار یا فرمول مانند =SUM(C2:C5) یا =B2*C2 یا =IF(B2>3,&quot;زیاد&quot;,&quot;کم&quot;)"
          className="font-mono-code min-w-0 flex-1 rounded border border-slate-300 bg-white px-2 py-0.5 text-xs focus:border-[#217346] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
        />
      </div>

      {/* A1:J20 Grid */}
      <div className="flex-1 overflow-auto" dir={rtlSheet ? 'rtl' : 'ltr'}>
        <table className="w-full min-w-[740px] border-collapse text-xs">
          <thead className="sticky top-0 z-10 bg-slate-100 dark:bg-slate-800">
            <tr>
              <th className="w-9 border border-slate-300 py-1 text-center font-mono-code text-[10px] text-slate-500 dark:border-slate-700">
                #
              </th>
              {COLS.map((c) => (
                <th key={c} className="min-w-[68px] border border-slate-300 py-1 text-center font-mono-code font-bold text-slate-700 dark:border-slate-700 dark:text-slate-200">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: ROW_COUNT }, (_, i) => i + 1).map((r) => (
              <tr key={r}>
                <td className="border border-slate-200 bg-slate-50 text-center font-mono-code text-[10px] text-slate-500 dark:border-slate-800 dark:bg-slate-900">
                  {r}
                </td>
                {COLS.map((c) => {
                  const addr = `${c}${r}`;
                  const isSel = addr === selected;
                  return (
                    <td
                      key={addr}
                      onClick={() => setSelected(addr)}
                      className={`cursor-cell border px-1.5 py-1 transition ${
                        isSel
                          ? 'border-2 border-[#217346] bg-emerald-50/70 dark:bg-emerald-950/50'
                          : fillCells.has(addr)
                          ? 'border-slate-200 bg-sky-50 dark:border-slate-800 dark:bg-sky-950/40'
                          : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950'
                      } ${boldCells.has(addr) ? 'font-bold' : ''}`}
                    >
                      <div className="truncate text-[11px]">{formatDisplay(addr)}</div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Simple Bar Chart */}
      {showChart && (
        <div className="border-t border-slate-300 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900">
          <div className="mb-1.5 text-[11px] font-bold">نمودار ستونی (ستون C)</div>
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

      {/* Sheet Tabs + Status Bar */}
      <div className="flex items-center justify-between border-t border-slate-300 bg-[#217346] px-2 py-0.5 text-[10px] text-emerald-100">
        <div dir="ltr" className="flex items-center gap-1">
          {(['Sheet1', 'Sheet2'] as const).map((sh) => (
            <button
              key={sh}
              type="button"
              onClick={() => {
                setActiveSheet(sh);
                setStatusMsg(`Ready · Book1.xlsx (${sh})`);
              }}
              className={`rounded-t px-2.5 py-0.5 font-bold transition ${
                activeSheet === sh ? 'bg-white text-[#217346]' : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              {sh}
            </button>
          ))}
          <span className="mr-2 hidden sm:inline">{statusMsg}</span>
        </div>
        <span className="font-mono-code">A1:L20 · Formulas: {formulaInfo.count}</span>
      </div>
    </div>
  );
};
