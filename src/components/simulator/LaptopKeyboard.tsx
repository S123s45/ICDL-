import React, { useState } from 'react';
import { X } from 'lucide-react';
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

function normalizeActiveKey(key?: string | null): string {
  if (!key) return '';
  if (key === ' ') return 'Space';
  if (key === 'Escape') return 'Esc';
  if (FA_TO_EN_KEY_MAP[key]) return FA_TO_EN_KEY_MAP[key];
  if (key.length === 1) return key.toLowerCase();
  return key;
}

export const LaptopKeyboard: React.FC<{
  lang: 'FA' | 'EN';
  activeKey?: string | null;
  onToggleLang: () => void;
  getTarget: () => HTMLInputElement | HTMLTextAreaElement | null;
  onClose: () => void;
}> = ({ lang, activeKey, onToggleLang, getTarget, onClose }) => {
  const [shift, setShift] = useState(false);
  const [caps, setCaps] = useState(false);
  const [ctrl, setCtrl] = useState(false);
  const [alt, setAlt] = useState(false);
  const [lastKeyMsg, setLastKeyMsg] = useState('');

  const litKey = normalizeActiveKey(activeKey);
  const isLit = (k: string) => litKey !== '' && litKey.toLowerCase() === k.toLowerCase();

  const focusTarget = (): HTMLInputElement | HTMLTextAreaElement | null => {
    const el = getTarget();
    if (el && document.body.contains(el)) {
      el.focus();
      return el;
    }
    return null;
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
    const el = focusTarget();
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
    const el = focusTarget();
    if (key === 'Backspace') {
      if (el) deleteFromElement(el, 'backspace');
      return;
    }
    if (key === 'Delete') {
      if (el) deleteFromElement(el, 'delete');
      else emitSimShortcut('Delete');
      return;
    }
    if (key === 'Enter') {
      if (el instanceof HTMLTextAreaElement) insertTextIntoElement(el, '\n');
      else emitSimShortcut('Enter');
      return;
    }
    if (key === 'Tab') {
      if (el) insertTextIntoElement(el, '    ');
      return;
    }
    if (key === 'Space') {
      if (el) insertTextIntoElement(el, ' ');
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
      }
    }
  };

  const renderCharLabel = (k: string) => {
    if (lang === 'FA') {
      if (shift && k === 'h') return 'آ';
      if (shift && k === 'c') return 'ژ';
      return FA_DISPLAY_MAP[k] || k;
    }
    return shift !== caps ? k.toUpperCase() : k.toLowerCase();
  };

  const getKeyClass = (k: string, extra = '') => {
    const active = isLit(k);
    return `flex h-6 sm:h-7 items-center justify-center rounded-md border px-1 text-[10px] font-semibold transition-all duration-100 select-none shrink-0 ${
      active
        ? 'border-sky-300 bg-sky-500 text-white shadow-[0_0_12px_rgba(56,189,248,0.8)] scale-95'
        : 'border-white/15 bg-slate-800/90 text-white hover:bg-slate-700 active:bg-sky-600'
    } ${extra}`;
  };

  return (
    <div
      dir="ltr"
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.preventDefault()}
      className="relative z-[92] mx-auto mb-1 w-[min(98%,780px)] shrink-0 rounded-2xl border border-white/20 bg-slate-900/88 px-2.5 pt-2 pb-1.5 text-white shadow-2xl backdrop-blur-2xl"
    >
      {/* Top corner compact close X + shortcuts strip */}
      <div className="mb-1 flex items-center justify-between gap-1.5 text-[9px]">
        <div className="flex min-w-0 items-center gap-1 overflow-x-auto">
          <button
            type="button"
            onClick={() => handleSpecial('Alt+Shift')}
            className="shrink-0 rounded-md bg-sky-600 px-2 py-0.5 font-bold hover:bg-sky-500"
          >
            Alt+Shift ({lang})
          </button>
          {['Ctrl+C', 'Ctrl+V', 'Ctrl+X', 'Ctrl+Z', 'Ctrl+S', 'Ctrl+B', 'Alt+Tab'].map((combo) => (
            <button
              key={combo}
              type="button"
              onClick={() => handleShortcutCombo(combo)}
              className="font-mono-code shrink-0 rounded-md border border-white/15 bg-white/10 px-1.5 py-0.5 hover:bg-white/20"
            >
              {combo}
            </button>
          ))}
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {lastKeyMsg && (
            <span dir="rtl" className="max-w-[120px] truncate text-sky-300">
              {lastKeyMsg}
            </span>
          )}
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
      <div className="mb-1 grid grid-cols-[repeat(13,minmax(0,1fr))] gap-0.5">
        {F_KEYS.map((fk) => (
          <button
            key={fk}
            type="button"
            onClick={() => handleSpecial(fk)}
            className={`flex h-5 items-center justify-center rounded border text-[9px] font-bold transition ${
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
      <div className="mb-0.5 flex gap-0.5">
        {NUM_ROW.map((k) => (
          <button key={k} type="button" onClick={() => handleCharKey(k)} className={getKeyClass(k, 'flex-1 font-mono-code')}>
            {k}
          </button>
        ))}
        <button type="button" onClick={() => handleSpecial('Backspace')} className={getKeyClass('Backspace', 'w-14 text-[9px]')}>
          ⌫ Back
        </button>
        <button type="button" onClick={() => handleSpecial('Delete')} className={getKeyClass('Delete', 'w-10 text-[9px]')}>
          Del
        </button>
      </div>

      {/* Row 1 */}
      <div className="mb-0.5 flex gap-0.5">
        <button type="button" onClick={() => handleSpecial('Tab')} className={getKeyClass('Tab', 'w-10 text-[9px]')}>
          Tab
        </button>
        {ROW_1.map((k) => (
          <button key={k} type="button" onClick={() => handleCharKey(k)} className={getKeyClass(k, 'flex-1')}>
            <span className="leading-none">{renderCharLabel(k)}</span>
            {lang === 'FA' && <span className="ml-0.5 hidden text-[7px] text-slate-400 sm:inline">{k}</span>}
          </button>
        ))}
      </div>

      {/* Row 2 */}
      <div className="mb-0.5 flex gap-0.5">
        <button
          type="button"
          onClick={() => handleSpecial('Caps')}
          className={getKeyClass('CapsLock', `w-11 text-[9px] ${caps ? 'bg-sky-700 border-sky-400' : ''}`)}
        >
          Caps
        </button>
        {ROW_2.map((k) => (
          <button key={k} type="button" onClick={() => handleCharKey(k)} className={getKeyClass(k, 'flex-1')}>
            <span className="leading-none">{renderCharLabel(k)}</span>
            {lang === 'FA' && <span className="ml-0.5 hidden text-[7px] text-slate-400 sm:inline">{k}</span>}
          </button>
        ))}
        <button type="button" onClick={() => handleSpecial('Enter')} className={getKeyClass('Enter', 'w-14 bg-sky-700/80 border-sky-500 text-[9px]')}>
          ↵ Enter
        </button>
      </div>

      {/* Row 3 */}
      <div className="mb-0.5 flex gap-0.5">
        <button
          type="button"
          onClick={() => handleSpecial('Shift')}
          className={getKeyClass('Shift', `w-14 text-[9px] ${shift ? 'bg-sky-700 border-sky-400' : ''}`)}
        >
          Shift
        </button>
        {ROW_3.map((k) => (
          <button key={k} type="button" onClick={() => handleCharKey(k)} className={getKeyClass(k, 'flex-1')}>
            <span className="leading-none">{renderCharLabel(k)}</span>
            {lang === 'FA' && <span className="ml-0.5 hidden text-[7px] text-slate-400 sm:inline">{k}</span>}
          </button>
        ))}
        <button type="button" onClick={() => handleSpecial('ArrowUp')} className={getKeyClass('ArrowUp', 'w-8')}>
          ↑
        </button>
        <button
          type="button"
          onClick={() => handleSpecial('Shift')}
          className={getKeyClass('Shift', `w-11 text-[9px] ${shift ? 'bg-sky-700 border-sky-400' : ''}`)}
        >
          Shift
        </button>
      </div>

      {/* Bottom Modifiers + Space + Arrows */}
      <div className="flex gap-0.5">
        <button
          type="button"
          onClick={() => handleSpecial('Ctrl')}
          className={getKeyClass('Control', `w-10 text-[9px] ${ctrl ? 'bg-sky-700 border-sky-400' : ''}`)}
        >
          Ctrl
        </button>
        <button
          type="button"
          onClick={() => handleSpecial('Alt')}
          className={getKeyClass('Alt', `w-9 text-[9px] ${alt ? 'bg-sky-700 border-sky-400' : ''}`)}
        >
          Alt
        </button>
        <button type="button" onClick={() => handleSpecial('Space')} className={getKeyClass('Space', 'flex-1 text-[9px]')}>
          {lang === 'FA' ? 'فاصله · فارسی' : 'Space · English'}
        </button>
        <button type="button" onClick={() => handleSpecial('Alt+Shift')} className={getKeyClass('Lang', 'w-11 text-[9px] bg-slate-700')}>
          {lang}
        </button>
        <button type="button" onClick={() => handleSpecial('ArrowLeft')} className={getKeyClass('ArrowLeft', 'w-8')}>
          ←
        </button>
        <button type="button" onClick={() => handleSpecial('ArrowDown')} className={getKeyClass('ArrowDown', 'w-8')}>
          ↓
        </button>
        <button type="button" onClick={() => handleSpecial('ArrowRight')} className={getKeyClass('ArrowRight', 'w-8')}>
          →
        </button>
      </div>
    </div>
  );
};
