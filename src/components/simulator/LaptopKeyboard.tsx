import React, { useState } from 'react';
import {
  deleteFromElement,
  emitSimShortcut,
  FA_DISPLAY_MAP,
  insertTextIntoElement,
} from './keyboardMap';

const F_KEYS = ['Esc', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12'];
const NUM_ROW = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='];
const ROW_1 = ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '[', ']'];
const ROW_2 = ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', "'"];
const ROW_3 = ['z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/'];

export const LaptopKeyboard: React.FC<{
  lang: 'FA' | 'EN';
  onToggleLang: () => void;
  getTarget: () => HTMLInputElement | HTMLTextAreaElement | null;
  onClose: () => void;
}> = ({ lang, onToggleLang, getTarget, onClose }) => {
  const [shift, setShift] = useState(false);
  const [caps, setCaps] = useState(false);
  const [ctrl, setCtrl] = useState(false);
  const [alt, setAlt] = useState(false);
  const [lastKeyMsg, setLastKeyMsg] = useState('');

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
    // Real Alt+Shift language toggle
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
      ch = (shift !== caps) ? raw.toUpperCase() : raw.toLowerCase();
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
        const nextPos = key === 'ArrowLeft' ? Math.max(0, pos - 1) : key === 'ArrowRight' ? Math.min(el.value.length, pos + 1) : pos;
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

  const keyBase =
    'flex h-6 sm:h-7 items-center justify-center rounded border border-slate-600 bg-slate-800 px-1 text-[10px] font-semibold text-white active:bg-sky-600 hover:bg-slate-700 transition select-none shrink-0';

  return (
    <div
      dir="ltr"
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.preventDefault()}
      className="z-[92] shrink-0 border-t border-slate-500/70 bg-slate-950/95 px-2 py-1.5 text-white shadow-2xl backdrop-blur"
    >
      {/* Top compact shortcuts strip */}
      <div className="mb-1 flex items-center justify-between gap-1 overflow-x-auto text-[9px]">
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => handleSpecial('Alt+Shift')} className="rounded bg-sky-700 px-2 py-0.5 font-bold hover:bg-sky-600">
            Alt+Shift ({lang})
          </button>
          {['Ctrl+C', 'Ctrl+V', 'Ctrl+X', 'Ctrl+Z', 'Ctrl+S', 'Ctrl+B'].map((combo) => (
            <button key={combo} type="button" onClick={() => handleShortcutCombo(combo)} className="rounded border border-slate-600 bg-slate-800 px-1.5 py-0.5 font-mono-code hover:bg-slate-700">
              {combo}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          {lastKeyMsg && <span dir="rtl" className="text-emerald-300 truncate max-w-[140px]">{lastKeyMsg}</span>}
          <button type="button" onClick={onClose} className="rounded bg-rose-600 px-2 py-0.5 font-bold hover:bg-rose-500">✕ بستن</button>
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
              ['F2', 'F5', 'F12'].includes(fk)
                ? 'border-amber-500/80 bg-amber-900/60 text-amber-200 hover:bg-amber-800'
                : 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-700'
            }`}
          >
            {fk}
          </button>
        ))}
      </div>

      {/* Number Row + Backspace + Delete */}
      <div className="mb-0.5 flex gap-0.5">
        {NUM_ROW.map((k) => (
          <button key={k} type="button" onClick={() => handleCharKey(k)} className={`${keyBase} flex-1 font-mono-code`}>
            {k}
          </button>
        ))}
        <button type="button" onClick={() => handleSpecial('Backspace')} className={`${keyBase} w-14 text-[9px]`}>
          ⌫ Back
        </button>
        <button type="button" onClick={() => handleSpecial('Delete')} className={`${keyBase} w-11 text-[9px]`}>
          Del
        </button>
      </div>

      {/* Row 1 */}
      <div className="mb-0.5 flex gap-0.5">
        <button type="button" onClick={() => handleSpecial('Tab')} className={`${keyBase} w-10 text-[9px]`}>Tab</button>
        {ROW_1.map((k) => (
          <button key={k} type="button" onClick={() => handleCharKey(k)} className={`${keyBase} flex-1`}>
            {renderCharLabel(k)}
          </button>
        ))}
      </div>

      {/* Row 2 */}
      <div className="mb-0.5 flex gap-0.5">
        <button type="button" onClick={() => handleSpecial('Caps')} className={`${keyBase} w-11 text-[9px] ${caps ? 'bg-sky-700 border-sky-400' : ''}`}>
          Caps
        </button>
        {ROW_2.map((k) => (
          <button key={k} type="button" onClick={() => handleCharKey(k)} className={`${keyBase} flex-1`}>
            {renderCharLabel(k)}
          </button>
        ))}
        <button type="button" onClick={() => handleSpecial('Enter')} className={`${keyBase} w-14 bg-sky-800 border-sky-600 text-[9px]`}>
          ↵ Enter
        </button>
      </div>

      {/* Row 3 */}
      <div className="mb-0.5 flex gap-0.5">
        <button type="button" onClick={() => handleSpecial('Shift')} className={`${keyBase} w-14 text-[9px] ${shift ? 'bg-sky-700 border-sky-400' : ''}`}>
          Shift
        </button>
        {ROW_3.map((k) => (
          <button key={k} type="button" onClick={() => handleCharKey(k)} className={`${keyBase} flex-1`}>
            {renderCharLabel(k)}
          </button>
        ))}
        <button type="button" onClick={() => handleSpecial('ArrowUp')} className={`${keyBase} w-8`}>↑</button>
        <button type="button" onClick={() => handleSpecial('Shift')} className={`${keyBase} w-12 text-[9px] ${shift ? 'bg-sky-700 border-sky-400' : ''}`}>
          Shift
        </button>
      </div>

      {/* Bottom Modifiers + Space + Arrows */}
      <div className="flex gap-0.5">
        <button type="button" onClick={() => handleSpecial('Ctrl')} className={`${keyBase} w-10 text-[9px] ${ctrl ? 'bg-sky-700 border-sky-400' : ''}`}>
          Ctrl
        </button>
        <button type="button" onClick={() => handleSpecial('Alt')} className={`${keyBase} w-9 text-[9px] ${alt ? 'bg-sky-700 border-sky-400' : ''}`}>
          Alt
        </button>
        <button type="button" onClick={() => handleSpecial('Space')} className={`${keyBase} flex-1 text-[9px]`}>
          {lang === 'FA' ? 'فاصله (فارسی)' : 'Space (English)'}
        </button>
        <button type="button" onClick={() => handleSpecial('Alt+Shift')} className={`${keyBase} w-12 text-[9px] bg-slate-700`}>
          {lang}
        </button>
        <button type="button" onClick={() => handleSpecial('ArrowLeft')} className={`${keyBase} w-8`}>←</button>
        <button type="button" onClick={() => handleSpecial('ArrowDown')} className={`${keyBase} w-8`}>↓</button>
        <button type="button" onClick={() => handleSpecial('ArrowRight')} className={`${keyBase} w-8`}>→</button>
      </div>
    </div>
  );
};
