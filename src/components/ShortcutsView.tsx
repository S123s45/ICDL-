import React, { useEffect, useMemo, useState } from 'react';
import { Keyboard, Search, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { KEYBOARD_SHORTCUTS, SHORTCUT_CATEGORIES } from '../data/shortcutsData';
import { KeyboardShortcutItem } from '../types/icdl';
import { LEVEL_LABELS, toPersianDigits, translateShortcutKeyOffline } from '../utils/assets';
import { Card, HighlightText, OfflineTranslateButton, PageHeader } from './CommonUI';
import { HorizontalPager } from './HorizontalPager';

interface KeyDef {
  code: string;
  label: string;
  span?: string;
}

// Complete 16-column QWERTY visual layout (every row sums to 16 columns)
const KEYBOARD_ROWS: KeyDef[][] = [
  [
    { code: 'Escape', label: 'Esc' },
    { code: 'F1', label: 'F1' },
    { code: 'F2', label: 'F2' },
    { code: 'F3', label: 'F3' },
    { code: 'F4', label: 'F4' },
    { code: 'F5', label: 'F5' },
    { code: 'F6', label: 'F6' },
    { code: 'F7', label: 'F7' },
    { code: 'F8', label: 'F8' },
    { code: 'F9', label: 'F9' },
    { code: 'F10', label: 'F10' },
    { code: 'F11', label: 'F11' },
    { code: 'F12', label: 'F12' },
    { code: 'PrintScreen', label: 'PrtSc' },
    { code: 'Insert', label: 'Ins' },
    { code: 'Delete', label: 'Del' },
  ],
  [
    { code: 'Backquote', label: '~' },
    { code: 'Digit1', label: '1' },
    { code: 'Digit2', label: '2' },
    { code: 'Digit3', label: '3' },
    { code: 'Digit4', label: '4' },
    { code: 'Digit5', label: '5' },
    { code: 'Digit6', label: '6' },
    { code: 'Digit7', label: '7' },
    { code: 'Digit8', label: '8' },
    { code: 'Digit9', label: '9' },
    { code: 'Digit0', label: '0' },
    { code: 'Minus', label: '-' },
    { code: 'Equal', label: '=' },
    { code: 'Backspace', label: 'Backspace', span: 'col-span-2' },
    { code: 'Home', label: 'Home' },
  ],
  [
    { code: 'Tab', label: 'Tab', span: 'col-span-2' },
    { code: 'KeyQ', label: 'Q' },
    { code: 'KeyW', label: 'W' },
    { code: 'KeyE', label: 'E' },
    { code: 'KeyR', label: 'R' },
    { code: 'KeyT', label: 'T' },
    { code: 'KeyY', label: 'Y' },
    { code: 'KeyU', label: 'U' },
    { code: 'KeyI', label: 'I' },
    { code: 'KeyO', label: 'O' },
    { code: 'KeyP', label: 'P' },
    { code: 'BracketLeft', label: '[' },
    { code: 'BracketRight', label: ']' },
    { code: 'Backslash', label: '\\' },
    { code: 'PageUp', label: 'PgUp' },
  ],
  [
    { code: 'CapsLock', label: 'Caps', span: 'col-span-2' },
    { code: 'KeyA', label: 'A' },
    { code: 'KeyS', label: 'S' },
    { code: 'KeyD', label: 'D' },
    { code: 'KeyF', label: 'F' },
    { code: 'KeyG', label: 'G' },
    { code: 'KeyH', label: 'H' },
    { code: 'KeyJ', label: 'J' },
    { code: 'KeyK', label: 'K' },
    { code: 'KeyL', label: 'L' },
    { code: 'Semicolon', label: ';' },
    { code: 'Quote', label: "'" },
    { code: 'Enter', label: 'Enter', span: 'col-span-2' },
    { code: 'PageDown', label: 'PgDn' },
  ],
  [
    { code: 'ShiftLeft', label: 'Shift', span: 'col-span-2' },
    { code: 'KeyZ', label: 'Z' },
    { code: 'KeyX', label: 'X' },
    { code: 'KeyC', label: 'C' },
    { code: 'KeyV', label: 'V' },
    { code: 'KeyB', label: 'B' },
    { code: 'KeyN', label: 'N' },
    { code: 'KeyM', label: 'M' },
    { code: 'Comma', label: ',' },
    { code: 'Period', label: '.' },
    { code: 'Slash', label: '/' },
    { code: 'ShiftRight', label: 'Shift', span: 'col-span-2' },
    { code: 'ArrowUp', label: '↑' },
    { code: 'End', label: 'End' },
  ],
  [
    { code: 'ControlLeft', label: 'Ctrl' },
    { code: 'MetaLeft', label: 'Win' },
    { code: 'AltLeft', label: 'Alt' },
    { code: 'Space', label: 'Space (فاصله)', span: 'col-span-7' },
    { code: 'AltRight', label: 'Alt' },
    { code: 'FnKey', label: 'Fn' },
    { code: 'ControlRight', label: 'Ctrl' },
    { code: 'ArrowLeft', label: '←' },
    { code: 'ArrowDown', label: '↓' },
    { code: 'ArrowRight', label: '→' },
  ],
];

const PAGE_SIZE = 4;

export const ShortcutsView: React.FC = () => {
  const { selectedShortcutId, searchHighlightQuery, setSearchHighlightQuery } = useApp();
  const [category, setCategory] = useState<'all' | KeyboardShortcutItem['category']>('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(KEYBOARD_SHORTCUTS[0]?.id || '');
  const [pageIdx, setPageIdx] = useState(0);
  const [translateKeys, setTranslateKeys] = useState(false);

  useEffect(() => {
    if (!selectedShortcutId) return;
    const idx = KEYBOARD_SHORTCUTS.findIndex((s) => s.id === selectedShortcutId);
    if (idx !== -1) {
      setCategory('all');
      setQuery('');
      setSelectedId(selectedShortcutId);
      setPageIdx(Math.floor(idx / PAGE_SIZE));
    }
  }, [selectedShortcutId]);

  const activeHighlight = query.trim() || searchHighlightQuery;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return KEYBOARD_SHORTCUTS.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (q) {
        const hay = `${item.title} ${item.keys.join(' ')} ${item.simpleExplanation} ${item.exampleUsage}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [category, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePageIdx = Math.min(pageIdx, totalPages - 1);
  const pageItems = filtered.slice(safePageIdx * PAGE_SIZE, (safePageIdx + 1) * PAGE_SIZE);

  const selectedShortcut =
    filtered.find((s) => s.id === selectedId) || pageItems[0] || KEYBOARD_SHORTCUTS[0];

  const activeCodes = new Set(selectedShortcut?.keyCodes || []);

  const pages = Array.from({ length: totalPages }, (_, idx) => ({
    id: `sc-page-${idx}`,
    label: `صفحه ${toPersianDigits(idx + 1)}`,
  }));

  return (
    <div className="space-y-5">
      <PageHeader
        title="آموزش میانبرهای کیبورد رایانه (با نقشه کامل و تصویری صفحه‌کلید)"
        subtitle="روی هر میانبر کلیک کنید تا جای دقیق کلیدهای آن روی تصویر کامل کیبورد (شامل کلیدهای F1 تا F12، PrtSc، Home و کلیدهای جهت‌نما) روشن شود."
      />

      {/* Full Visual Interactive Keyboard Map */}
      <Card className="p-4 sm:p-5 bg-slate-50/80 dark:bg-slate-900/90">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Keyboard className="w-5 h-5 text-sky-700 dark:text-sky-400" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              نقشه موقعیت کلیدها روی صفحه‌کلید کامل
            </h2>
          </div>
          {selectedShortcut && (
            <div className="flex flex-wrap items-center gap-2">
              <div dir={translateKeys ? 'rtl' : 'ltr'} className="flex flex-wrap items-center gap-1.5">
                {selectedShortcut.keys.map((k, idx) => (
                  <React.Fragment key={`${k}-${idx}`}>
                    <span className="px-2.5 py-1 rounded-lg bg-sky-700 text-white font-mono-code text-xs font-bold shadow-xs">
                      {translateKeys ? translateShortcutKeyOffline(k) : k}
                    </span>
                    {idx < selectedShortcut.keys.length - 1 && (
                      <span className="text-xs font-bold text-slate-400">+</span>
                    )}
                  </React.Fragment>
                ))}
              </div>
              <OfflineTranslateButton
                isTranslated={translateKeys}
                onToggle={() => setTranslateKeys((v) => !v)}
                compact
              />
            </div>
          )}
        </div>

        {/* LTR QWERTY visual layout matching physical PC keyboards */}
        <div dir="ltr" className="overflow-x-auto pb-1">
          <div className="min-w-[740px] space-y-1.5 p-3 rounded-xl bg-slate-200/80 dark:bg-slate-950 border border-slate-300 dark:border-slate-800">
            {KEYBOARD_ROWS.map((row, rIdx) => (
              <div key={rIdx} className="grid grid-cols-[repeat(16,minmax(0,1fr))] gap-1">
                {row.map((key) => {
                  const isHighlighted = activeCodes.has(key.code);
                  return (
                    <div
                      key={key.code}
                      className={`${key.span || 'col-span-1'} h-9 rounded-lg border flex items-center justify-center text-[10px] font-mono-code font-semibold select-none transition-all ${
                        isHighlighted
                          ? 'bg-sky-600 text-white border-sky-400 ring-2 ring-amber-400 shadow-sm scale-[1.04]'
                          : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700'
                      }`}
                    >
                      {key.label}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {selectedShortcut && (
          <div className="mt-4 p-4 rounded-xl bg-white dark:bg-slate-950 border border-sky-200 dark:border-sky-900 space-y-2">
            {searchHighlightQuery && (
              <div className="flex items-center justify-between gap-2 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-[11px] text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100">
                <span>
                  نتیجه جستجو برای <strong>«{searchHighlightQuery}»</strong> برجسته شده است.
                </span>
                <button
                  type="button"
                  onClick={() => setSearchHighlightQuery('')}
                  className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 hover:bg-amber-200/70 dark:hover:bg-amber-900"
                >
                  <X className="h-3 w-3" />
                  <span>پاک کردن</span>
                </button>
              </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                <HighlightText text={selectedShortcut.title} query={activeHighlight} />
              </h3>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                سطح: {LEVEL_LABELS[selectedShortcut.level]}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              <HighlightText text={selectedShortcut.simpleExplanation} query={activeHighlight} />
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1 text-xs">
              <div className="p-2.5 rounded-lg bg-sky-50 dark:bg-sky-950/40 text-sky-900 dark:text-sky-100">
                <strong>مثال کاربردی:</strong>{' '}
                <HighlightText text={selectedShortcut.exampleUsage} query={activeHighlight} />
              </div>
              <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 text-amber-900 dark:text-amber-100">
                <strong>کجای کیبورد است؟</strong>{' '}
                <HighlightText text={selectedShortcut.keyboardLocationHint} query={activeHighlight} />
              </div>
            </div>
          </div>
        )}
      </Card>

      {/* Search & Categories */}
      <Card className="p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPageIdx(0);
              }}
              placeholder="جستجو (مثلاً پیست، چاپ، حذف، F4، Ctrl+V، PrtSc)..."
              className="w-full min-h-[44px] pr-9 pl-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {SHORTCUT_CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setCategory(c.id);
                  setPageIdx(0);
                }}
                className={`min-h-[40px] shrink-0 px-3 py-1.5 rounded-xl text-xs font-medium border ${
                  category === c.id
                    ? 'bg-sky-700 text-white border-sky-700'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
      </Card>

      <HorizontalPager
        pages={pages}
        currentIndex={safePageIdx}
        onChangeIndex={setPageIdx}
        prevLabel="میانبرهای قبلی"
        nextLabel="میانبرهای بعدی"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {pageItems.map((sc) => {
            const active = selectedShortcut?.id === sc.id;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => setSelectedId(sc.id)}
                className={`text-right p-4 rounded-xl border transition-all flex flex-col gap-2 ${
                  active
                    ? 'bg-sky-50 dark:bg-sky-950/50 border-sky-600 ring-1 ring-sky-600'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-sky-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2 w-full">
                  <span className="text-sm font-bold text-slate-900 dark:text-white">
                    <HighlightText text={sc.title} query={activeHighlight} />
                  </span>
                  <div dir="ltr" className="flex items-center gap-1 shrink-0">
                    {sc.keys.map((k, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded-md bg-slate-800 dark:bg-slate-700 text-white font-mono-code text-[11px]"
                      >
                        <HighlightText text={k} query={activeHighlight} />
                      </span>
                    ))}
                  </div>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  <HighlightText text={sc.simpleExplanation} query={activeHighlight} />
                </p>
              </button>
            );
          })}
        </div>
      </HorizontalPager>
    </div>
  );
};
