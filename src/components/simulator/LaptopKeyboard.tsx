import React, { useCallback, useEffect, useRef, useState } from 'react';
import { GripHorizontal, Minus, Plus, X } from 'lucide-react';
import {
  deleteFromElement,
  emitSimShortcut,
  FA_DISPLAY_MAP,
  FA_TO_EN_KEY_MAP,
  insertTextIntoElement,
} from './keyboardMap';

const F_KEYS = ['Esc', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12'];
const NUM_ROW = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='];
const ROW_1 = ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '[', ']'];
const ROW_2 = ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', "'"];
const ROW_3 = ['z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/'];

type SizePreset = 'sm' | 'md' | 'lg';

const PRESET_SCALES: Record<SizePreset, number> = {
  sm: 0.72,
  md: 0.92,
  lg: 1.12,
};

const STORAGE_KEY = 'icdl_vk_scale';
const MIN_SCALE = 0.62;
const MAX_SCALE = 1.24;

function clampScale(val: number): number {
  return Math.max(MIN_SCALE, Math.min(MAX_SCALE, Math.round(val * 100) / 100));
}

function normalizeActiveKey(key?: string | null): string {
  if (!key) return '';
  if (key === ' ') return 'Space';
  if (key === 'Escape') return 'Esc';
  if (FA_TO_EN_KEY_MAP[key]) return FA_TO_EN_KEY_MAP[key];
  if (key.length === 1) return key.toLowerCase();
  return key;
}

/**
 * Ensures the active typing input, textarea caret line, or selected spreadsheet cell
 * stays clearly scrolled into view above the open virtual keyboard.
 */
export function scrollElementCaretIntoView(
  el: HTMLInputElement | HTMLTextAreaElement | null,
): void {
  if (!el || !document.body.contains(el)) return;

  try {
    el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
  } catch {
    try {
      el.scrollIntoView(false);
    } catch {
      // ignore unsupported browsers
    }
  }

  // For multi-line textareas (Word page, PowerPoint slide, Email compose), also scroll caret line inside textarea
  if (el instanceof HTMLTextAreaElement) {
    try {
      const selPos = el.selectionStart ?? el.value.length;
      const beforeCaret = el.value.slice(0, selPos);
      const lineIdx = beforeCaret.split('\n').length - 1;
      const cs = window.getComputedStyle(el);
      const lineHeight = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.45 || 20;
      const paddingTop = parseFloat(cs.paddingTop) || 0;
      const approxCaretY = paddingTop + lineIdx * lineHeight;
      const viewTop = el.scrollTop;
      const viewBottom = viewTop + el.clientHeight;
      if (approxCaretY < viewTop) {
        el.scrollTop = Math.max(0, approxCaretY - lineHeight);
      } else if (approxCaretY + lineHeight > viewBottom) {
        el.scrollTop = approxCaretY + lineHeight * 1.5 - el.clientHeight;
      }

      // If textarea itself is tall inside a scrollable parent container, scroll parent to show the caret line
      let parent = el.parentElement;
      while (parent) {
        const ps = window.getComputedStyle(parent);
        const canScrollY =
          (ps.overflowY === 'auto' || ps.overflowY === 'scroll') &&
          parent.scrollHeight > parent.clientHeight + 2;
        if (canScrollY) {
          const elRect = el.getBoundingClientRect();
          const pRect = parent.getBoundingClientRect();
          const caretOffsetInEl = Math.max(0, Math.min(el.clientHeight, approxCaretY - el.scrollTop));
          const caretViewportY = elRect.top + caretOffsetInEl;
          const margin = Math.max(24, lineHeight * 1.4);
          if (caretViewportY > pRect.bottom - margin) {
            parent.scrollTop += caretViewportY - (pRect.bottom - margin);
          } else if (caretViewportY < pRect.top + margin) {
            parent.scrollTop -= pRect.top + margin - caretViewportY;
          }
          break;
        }
        parent = parent.parentElement;
      }
    } catch {
      // ignore measurement edge cases
    }
  }
}

export const LaptopKeyboard: React.FC<{
  lang: 'FA' | 'EN';
  activeKey?: string | null;
  maxWidth?: number;
  toDeskDelta?: (dx: number, dy: number) => { dx: number; dy: number };
  onToggleLang: () => void;
  getTarget: () => HTMLInputElement | HTMLTextAreaElement | null;
  onHeightChange?: (heightPx: number) => void;
  onClose: () => void;
}> = ({ lang, activeKey, maxWidth = 780, toDeskDelta, onToggleLang, getTarget, onHeightChange, onClose }) => {
  const [shift, setShift] = useState(false);
  const [caps, setCaps] = useState(false);
  const [ctrl, setCtrl] = useState(false);
  const [alt, setAlt] = useState(false);
  const [lastKeyMsg, setLastKeyMsg] = useState('');
  const [scale, setScale] = useState<number>(() => {
    try {
      const saved = Number(window.localStorage.getItem(STORAGE_KEY));
      if (!Number.isNaN(saved) && saved >= MIN_SCALE && saved <= MAX_SCALE) return saved;
    } catch {
      // ignore storage restrictions
    }
    return 0.92;
  });
  const [dragOffsetX, setDragOffsetX] = useState(0);
  const [isResizing, setIsResizing] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);

  const applyScale = useCallback((nextRaw: number) => {
    const next = clampScale(nextRaw);
    setScale(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, String(next));
    } catch {
      // ignore
    }
  }, []);

  const activePreset: SizePreset | null =
    Math.abs(scale - PRESET_SCALES.sm) < 0.06
      ? 'sm'
      : Math.abs(scale - PRESET_SCALES.md) < 0.06
      ? 'md'
      : Math.abs(scale - PRESET_SCALES.lg) < 0.06
      ? 'lg'
      : null;

  // Report live rendered keyboard height back to ComputerLabView so viewport shrinks accurately
  useEffect(() => {
    const el = containerRef.current;
    if (!el || !onHeightChange) return;
    const report = () => onHeightChange(Math.round(el.getBoundingClientRect().height));
    report();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(report);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', report);
    return () => window.removeEventListener('resize', report);
  }, [onHeightChange, scale]);

  // Whenever keyboard opens or resizes, keep active input/caret clearly visible
  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      scrollElementCaretIntoView(getTarget());
    });
    return () => window.cancelAnimationFrame(raf);
  }, [scale, getTarget]);

  const litKey = normalizeActiveKey(activeKey);
  const isLit = (k: string) => litKey !== '' && litKey.toLowerCase() === k.toLowerCase();

  const focusAndScrollTarget = (): HTMLInputElement | HTMLTextAreaElement | null => {
    const el = getTarget();
    if (el && document.body.contains(el)) {
      try {
        el.focus({ preventScroll: true });
      } catch {
        el.focus();
      }
      return el;
    }
    return null;
  };

  const scheduleScrollIntoView = (el: HTMLInputElement | HTMLTextAreaElement | null) => {
    if (!el) return;
    window.requestAnimationFrame(() => scrollElementCaretIntoView(el));
  };

  const handleShortcutCombo = (combo: string) => {
    emitSimShortcut(combo);
    setLastKeyMsg(`میانبر اجرا شد: ${combo}`);
    setCtrl(false);
    setAlt(false);
    setShift(false);
  };

  const handleCharKey = (raw: string) => {
    if (ctrl) {
      const upper = raw.toUpperCase();
      if (['C', 'V', 'X', 'Z', 'S', 'B', 'A'].includes(upper)) {
        handleShortcutCombo(`Ctrl+${upper}`);
        return;
      }
    }
    const el = focusAndScrollTarget();
    let ch = raw;
    if (lang === 'FA') {
      if (shift && raw === 'h') ch = 'آ';
      else if (shift && raw === 'c') ch = 'ژ';
      else ch = FA_DISPLAY_MAP[raw] || raw;
    } else {
      ch = shift !== caps ? raw.toUpperCase() : raw.toLowerCase();
    }
    if (el) {
      insertTextIntoElement(el, ch);
      scheduleScrollIntoView(el);
    }
    setLastKeyMsg(ch);
    if (shift) setShift(false);
  };

  const handleSpecial = (key: string) => {
    if (key === 'Esc' || /^F\d{1,2}$/.test(key)) {
      emitSimShortcut(key);
      setLastKeyMsg(`کلید ${key} ارسال شد`);
      return;
    }
    if (key === 'Alt+Shift') {
      onToggleLang();
      setLastKeyMsg(lang === 'FA' ? 'زبان به EN تغییر کرد' : 'زبان به FA تغییر کرد');
      return;
    }
    if (key === 'Shift') {
      if (alt) {
        onToggleLang();
        setAlt(false);
        return;
      }
      setShift((v) => !v);
      return;
    }
    if (key === 'Alt') {
      if (shift) {
        onToggleLang();
        setShift(false);
        return;
      }
      setAlt((v) => !v);
      return;
    }
    if (key === 'Ctrl') {
      setCtrl((v) => !v);
      return;
    }
    if (key === 'Caps') {
      setCaps((v) => !v);
      return;
    }
    const el = focusAndScrollTarget();
    if (key === 'Backspace') {
      if (el) {
        deleteFromElement(el, 'backspace');
        scheduleScrollIntoView(el);
      }
      return;
    }
    if (key === 'Delete') {
      if (el) {
        deleteFromElement(el, 'delete');
        scheduleScrollIntoView(el);
      } else {
        emitSimShortcut('Delete');
      }
      return;
    }
    if (key === 'Enter') {
      if (el instanceof HTMLTextAreaElement) {
        insertTextIntoElement(el, '\n');
        scheduleScrollIntoView(el);
      } else {
        emitSimShortcut('Enter');
        scheduleScrollIntoView(el);
      }
      return;
    }
    if (key === 'Tab') {
      if (el) {
        insertTextIntoElement(el, '    ');
        scheduleScrollIntoView(el);
      }
      return;
    }
    if (key === 'Space') {
      if (el) {
        insertTextIntoElement(el, ' ');
        scheduleScrollIntoView(el);
      }
      return;
    }
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(key)) {
      emitSimShortcut(key);
      if (el) {
        const pos = el.selectionStart ?? el.value.length;
        const nextPos =
          key === 'ArrowLeft'
            ? Math.max(0, pos - 1)
            : key === 'ArrowRight'
            ? Math.min(el.value.length, pos + 1)
            : pos;
        try {
          el.setSelectionRange(nextPos, nextPos);
        } catch {
          // ignore
        }
        scheduleScrollIntoView(el);
      }
    }
  };

  // Drag top edge or corner handle to resize keyboard smoothly & proportionally
  const startResizeDrag = (e: React.PointerEvent, mode: 'vertical' | 'corner') => {
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX;
    const startY = e.clientY;
    const initScale = scale;
    setIsResizing(true);

    const onMove = (ev: PointerEvent) => {
      const rawDx = ev.clientX - startX;
      const rawDy = ev.clientY - startY;
      const { dx, dy } = toDeskDelta ? toDeskDelta(rawDx, rawDy) : { dx: rawDx, dy: rawDy };
      // Dragging top edge upward (negative dy) increases scale; dragging downward shrinks it
      const deltaYScale = -dy / 220;
      const deltaXScale = mode === 'corner' ? dx / 420 : 0;
      applyScale(initScale + deltaYScale + deltaXScale);
    };

    const onUp = () => {
      setIsResizing(false);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  // Drag keyboard left/right along the bottom rail
  const startHorizontalMove = (e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX;
    const startY = e.clientY;
    const initOffset = dragOffsetX;

    const onMove = (ev: PointerEvent) => {
      const { dx } = toDeskDelta ? toDeskDelta(ev.clientX - startX, ev.clientY - startY) : { dx: ev.clientX - startX };
      setDragOffsetX(Math.max(-180, Math.min(180, initOffset + dx)));
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const renderCharLabel = (k: string) => {
    if (lang === 'FA') {
      if (shift && k === 'h') return 'آ';
      if (shift && k === 'c') return 'ژ';
      return FA_DISPLAY_MAP[k] || k;
    }
    return shift !== caps ? k.toUpperCase() : k.toLowerCase();
  };

  // Proportional dimensions derived directly from scale
  const keyHeight = Math.round(28 * scale);
  const fKeyHeight = Math.round(19 * scale);
  const keyFontPx = Math.max(8.5, Math.round(11 * scale * 10) / 10);
  const subFontPx = Math.max(6.5, Math.round(7.5 * scale * 10) / 10);
  const rowGapPx = Math.max(2, Math.round(3 * scale));
  const targetWidth = Math.min(Math.max(280, maxWidth - 12), Math.round(790 * Math.max(0.76, scale)));
  const wUnit = (basePx: number) => Math.round(basePx * Math.max(0.72, scale));

  const getKeyClass = (k: string, extra = '') => {
    const active = isLit(k);
    return `flex items-center justify-center rounded-md border px-0.5 font-semibold transition-colors duration-100 select-none shrink-0 ${
      active
        ? 'border-sky-300 bg-sky-500 text-white shadow-[0_0_12px_rgba(56,189,248,0.8)] scale-95'
        : 'border-white/15 bg-slate-800/90 text-white hover:bg-slate-700 active:bg-sky-600'
    } ${extra}`;
  };

  return (
    <div
      ref={containerRef}
      dir="ltr"
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.preventDefault()}
      style={{
        width: `${targetWidth}px`,
        transform: dragOffsetX ? `translateX(${dragOffsetX}px)` : undefined,
        paddingLeft: `${Math.round(8 * scale)}px`,
        paddingRight: `${Math.round(8 * scale)}px`,
        paddingBottom: `${Math.max(4, Math.round(6 * scale))}px`,
      }}
      className={`relative z-[92] mx-auto mb-1 max-w-[99%] shrink-0 rounded-2xl border bg-slate-900/92 pt-1 text-white shadow-2xl backdrop-blur-2xl transition-[border-color] ${
        isResizing ? 'border-sky-400 ring-1 ring-sky-400/50' : 'border-white/20'
      }`}
    >
      {/* Top Edge Vertical Resize Grip Handle */}
      <div
        onPointerDown={(e) => startResizeDrag(e, 'vertical')}
        title="برای کوچک یا بزرگ کردن کیبورد به بالا/پایین بکشید"
        className="group -mt-0.5 mb-1 flex h-2.5 w-full cursor-ns-resize touch-none items-center justify-center"
      >
        <span className="h-1 w-14 rounded-full bg-white/30 transition group-hover:w-20 group-hover:bg-sky-400" />
      </div>

      {/* Top corner resize corner handle (top-right for intuitive dragging) */}
      <div
        onPointerDown={(e) => startResizeDrag(e, 'corner')}
        title="کشیدن گوشه برای تغییر اندازه متناسب"
        className="absolute top-0.5 right-0.5 z-10 h-3.5 w-3.5 cursor-nesw-resize touch-none rounded-tr-xl bg-gradient-to-bl from-sky-400/45 to-transparent hover:from-sky-400/80"
      />

      {/* Toolbar: Language/Shortcuts + Size Presets + (- / +) + Move + Close X */}
      <div className="mb-1 flex flex-wrap items-center justify-between gap-1 text-[9px]">
        <div className="flex min-w-0 items-center gap-1 overflow-x-auto">
          <button
            type="button"
            onClick={() => handleSpecial('Alt+Shift')}
            className="shrink-0 rounded-md bg-sky-600 px-1.5 py-0.5 font-bold hover:bg-sky-500"
          >
            Alt+Shift ({lang})
          </button>
          {['Ctrl+C', 'Ctrl+V', 'Ctrl+X', 'Ctrl+Z', 'Ctrl+S', 'Ctrl+B', 'Alt+Tab'].map((combo) => (
            <button
              key={combo}
              type="button"
              onClick={() => handleShortcutCombo(combo)}
              className="font-mono-code hidden shrink-0 rounded-md border border-white/15 bg-white/10 px-1.5 py-0.5 hover:bg-white/20 sm:inline-flex"
            >
              {combo}
            </button>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {lastKeyMsg && (
            <span dir="rtl" className="hidden max-w-[90px] truncate text-sky-300 md:inline">
              {lastKeyMsg}
            </span>
          )}

          {/* Size presets: کوچک / متوسط / بزرگ */}
          <div dir="rtl" className="flex items-center overflow-hidden rounded-md border border-white/15 bg-white/5">
            {(
              [
                { id: 'sm', label: 'کوچک' },
                { id: 'md', label: 'متوسط' },
                { id: 'lg', label: 'بزرگ' },
              ] as const
            ).map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyScale(PRESET_SCALES[preset.id])}
                title={`اندازه ${preset.label}`}
                className={`px-1.5 py-0.5 text-[9px] font-bold transition ${
                  activePreset === preset.id
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-200 hover:bg-white/15'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          {/* Fine (- / +) scale controls */}
          <div className="flex items-center gap-0.5 rounded-md border border-white/15 bg-white/5 px-0.5">
            <button
              type="button"
              onClick={() => applyScale(scale - 0.08)}
              aria-label="کوچک‌تر کردن کیبورد"
              title="کوچک‌تر کردن کیبورد (-)"
              className="flex h-4 w-4 items-center justify-center rounded hover:bg-white/15"
            >
              <Minus className="h-2.5 w-2.5" />
            </button>
            <span className="min-w-[26px] text-center font-mono-code text-[8px] text-slate-300">
              {Math.round(scale * 100)}%
            </span>
            <button
              type="button"
              onClick={() => applyScale(scale + 0.08)}
              aria-label="بزرگ‌تر کردن کیبورد"
              title="بزرگ‌تر کردن کیبورد (+)"
              className="flex h-4 w-4 items-center justify-center rounded hover:bg-white/15"
            >
              <Plus className="h-2.5 w-2.5" />
            </button>
          </div>

          {/* Horizontal move handle */}
          <button
            type="button"
            onPointerDown={startHorizontalMove}
            onDoubleClick={() => setDragOffsetX(0)}
            title="جابه‌جایی افقی کیبورد (دابل‌کلیک برای وسط‌چین)"
            className="flex h-5 w-5 cursor-grab touch-none items-center justify-center rounded-md border border-white/15 bg-white/10 text-slate-200 hover:bg-white/20 active:cursor-grabbing"
          >
            <GripHorizontal className="h-3 w-3" />
          </button>

          {/* Close X */}
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن کیبورد"
            title="بستن کیبورد مجازی"
            className="flex h-5 w-5 items-center justify-center rounded-full bg-rose-600 text-white shadow hover:bg-rose-500"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Function Keys Row */}
      <div
        style={{ gap: `${rowGapPx}px`, marginBottom: `${rowGapPx}px` }}
        className="grid grid-cols-[repeat(13,minmax(0,1fr))]"
      >
        {F_KEYS.map((fk) => (
          <button
            key={fk}
            type="button"
            onClick={() => handleSpecial(fk)}
            style={{ height: `${fKeyHeight}px`, fontSize: `${Math.max(7.5, Math.round(9 * scale * 10) / 10)}px` }}
            className={`flex items-center justify-center rounded border font-bold transition ${
              isLit(fk)
                ? 'border-sky-300 bg-sky-500 text-white shadow-[0_0_10px_rgba(56,189,248,0.8)]'
                : ['F2', 'F5', 'F12'].includes(fk)
                ? 'border-amber-400/60 bg-amber-900/50 text-amber-200 hover:bg-amber-800/70'
                : 'border-white/10 bg-slate-950/70 text-slate-300 hover:bg-slate-800'
            }`}
          >
            {fk}
          </button>
        ))}
      </div>

      {/* Number Row + Backspace + Delete */}
      <div style={{ gap: `${rowGapPx}px`, marginBottom: `${rowGapPx}px` }} className="flex">
        {NUM_ROW.map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => handleCharKey(k)}
            style={{ height: `${keyHeight}px`, fontSize: `${keyFontPx}px` }}
            className={getKeyClass(k, 'flex-1 font-mono-code')}
          >
            {k}
          </button>
        ))}
        <button
          type="button"
          onClick={() => handleSpecial('Backspace')}
          style={{ height: `${keyHeight}px`, width: `${wUnit(56)}px`, fontSize: `${Math.max(7.5, keyFontPx - 1)}px` }}
          className={getKeyClass('Backspace')}
        >
          ⌫ Back
        </button>
        <button
          type="button"
          onClick={() => handleSpecial('Delete')}
          style={{ height: `${keyHeight}px`, width: `${wUnit(38)}px`, fontSize: `${Math.max(7.5, keyFontPx - 1)}px` }}
          className={getKeyClass('Delete')}
        >
          Del
        </button>
      </div>

      {/* Row 1 */}
      <div style={{ gap: `${rowGapPx}px`, marginBottom: `${rowGapPx}px` }} className="flex">
        <button
          type="button"
          onClick={() => handleSpecial('Tab')}
          style={{ height: `${keyHeight}px`, width: `${wUnit(40)}px`, fontSize: `${Math.max(7.5, keyFontPx - 1)}px` }}
          className={getKeyClass('Tab')}
        >
          Tab
        </button>
        {ROW_1.map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => handleCharKey(k)}
            style={{ height: `${keyHeight}px`, fontSize: `${keyFontPx}px` }}
            className={getKeyClass(k, 'flex-1')}
          >
            <span className="leading-none">{renderCharLabel(k)}</span>
            {lang === 'FA' && scale >= 0.78 && (
              <span style={{ fontSize: `${subFontPx}px` }} className="ml-0.5 hidden text-slate-400 sm:inline">
                {k}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Row 2 */}
      <div style={{ gap: `${rowGapPx}px`, marginBottom: `${rowGapPx}px` }} className="flex">
        <button
          type="button"
          onClick={() => handleSpecial('Caps')}
          style={{ height: `${keyHeight}px`, width: `${wUnit(44)}px`, fontSize: `${Math.max(7.5, keyFontPx - 1)}px` }}
          className={getKeyClass('CapsLock', caps ? 'bg-sky-700 border-sky-400' : '')}
        >
          Caps
        </button>
        {ROW_2.map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => handleCharKey(k)}
            style={{ height: `${keyHeight}px`, fontSize: `${keyFontPx}px` }}
            className={getKeyClass(k, 'flex-1')}
          >
            <span className="leading-none">{renderCharLabel(k)}</span>
            {lang === 'FA' && scale >= 0.78 && (
              <span style={{ fontSize: `${subFontPx}px` }} className="ml-0.5 hidden text-slate-400 sm:inline">
                {k}
              </span>
            )}
          </button>
        ))}
        <button
          type="button"
          onClick={() => handleSpecial('Enter')}
          style={{ height: `${keyHeight}px`, width: `${wUnit(58)}px`, fontSize: `${Math.max(7.5, keyFontPx - 1)}px` }}
          className={getKeyClass('Enter', 'bg-sky-700/80 border-sky-500')}
        >
          ↵ Enter
        </button>
      </div>

      {/* Row 3 */}
      <div style={{ gap: `${rowGapPx}px`, marginBottom: `${rowGapPx}px` }} className="flex">
        <button
          type="button"
          onClick={() => handleSpecial('Shift')}
          style={{ height: `${keyHeight}px`, width: `${wUnit(54)}px`, fontSize: `${Math.max(7.5, keyFontPx - 1)}px` }}
          className={getKeyClass('Shift', shift ? 'bg-sky-700 border-sky-400' : '')}
        >
          Shift
        </button>
        {ROW_3.map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => handleCharKey(k)}
            style={{ height: `${keyHeight}px`, fontSize: `${keyFontPx}px` }}
            className={getKeyClass(k, 'flex-1')}
          >
            <span className="leading-none">{renderCharLabel(k)}</span>
            {lang === 'FA' && scale >= 0.78 && (
              <span style={{ fontSize: `${subFontPx}px` }} className="ml-0.5 hidden text-slate-400 sm:inline">
                {k}
              </span>
            )}
          </button>
        ))}
        <button
          type="button"
          onClick={() => handleSpecial('ArrowUp')}
          style={{ height: `${keyHeight}px`, width: `${wUnit(32)}px`, fontSize: `${keyFontPx}px` }}
          className={getKeyClass('ArrowUp')}
        >
          ↑
        </button>
        <button
          type="button"
          onClick={() => handleSpecial('Shift')}
          style={{ height: `${keyHeight}px`, width: `${wUnit(44)}px`, fontSize: `${Math.max(7.5, keyFontPx - 1)}px` }}
          className={getKeyClass('Shift', shift ? 'bg-sky-700 border-sky-400' : '')}
        >
          Shift
        </button>
      </div>

      {/* Bottom Modifiers + Space + Arrows */}
      <div style={{ gap: `${rowGapPx}px` }} className="flex">
        <button
          type="button"
          onClick={() => handleSpecial('Ctrl')}
          style={{ height: `${keyHeight}px`, width: `${wUnit(40)}px`, fontSize: `${Math.max(7.5, keyFontPx - 1)}px` }}
          className={getKeyClass('Control', ctrl ? 'bg-sky-700 border-sky-400' : '')}
        >
          Ctrl
        </button>
        <button
          type="button"
          onClick={() => handleSpecial('Alt')}
          style={{ height: `${keyHeight}px`, width: `${wUnit(36)}px`, fontSize: `${Math.max(7.5, keyFontPx - 1)}px` }}
          className={getKeyClass('Alt', alt ? 'bg-sky-700 border-sky-400' : '')}
        >
          Alt
        </button>
        <button
          type="button"
          onClick={() => handleSpecial('Space')}
          style={{ height: `${keyHeight}px`, fontSize: `${Math.max(8, keyFontPx - 1)}px` }}
          className={getKeyClass('Space', 'flex-1')}
        >
          {lang === 'FA' ? 'فاصله · فارسی' : 'Space · English'}
        </button>
        <button
          type="button"
          onClick={() => handleSpecial('Alt+Shift')}
          style={{ height: `${keyHeight}px`, width: `${wUnit(42)}px`, fontSize: `${Math.max(7.5, keyFontPx - 1)}px` }}
          className={getKeyClass('Lang', 'bg-slate-700')}
        >
          {lang}
        </button>
        <button
          type="button"
          onClick={() => handleSpecial('ArrowLeft')}
          style={{ height: `${keyHeight}px`, width: `${wUnit(32)}px`, fontSize: `${keyFontPx}px` }}
          className={getKeyClass('ArrowLeft')}
        >
          ←
        </button>
        <button
          type="button"
          onClick={() => handleSpecial('ArrowDown')}
          style={{ height: `${keyHeight}px`, width: `${wUnit(32)}px`, fontSize: `${keyFontPx}px` }}
          className={getKeyClass('ArrowDown')}
        >
          ↓
        </button>
        <button
          type="button"
          onClick={() => handleSpecial('ArrowRight')}
          style={{ height: `${keyHeight}px`, width: `${wUnit(32)}px`, fontSize: `${keyFontPx}px` }}
          className={getKeyClass('ArrowRight')}
        >
          →
        </button>
      </div>
    </div>
  );
};
