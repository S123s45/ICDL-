/**
 * Standard Windows 10/11 Persian (ISIRI 2901) keyboard mapping.
 * Used both for the on-screen laptop keyboard labels and for auto-converting
 * physical/phone English keystrokes when the laptop simulator language is set to FA.
 */
export const EN_TO_FA_MAP: Record<string, string> = {
  q: 'ض', w: 'ص', e: 'ث', r: 'ق', t: 'ف', y: 'غ', u: 'ع', i: 'ه', o: 'خ', p: 'ح', '[': 'ج', ']': 'چ',
  a: 'ش', s: 'س', d: 'ی', f: 'ب', g: 'ل', h: 'ا', j: 'ت', k: 'ن', l: 'م', ';': 'ک', "'": 'گ',
  z: 'ظ', x: 'ط', c: 'ز', v: 'ر', b: 'ذ', n: 'د', m: 'پ', ',': 'و',
  Q: 'ْ', W: 'ٌ', E: 'ٍ', R: 'ً', T: 'ُ', Y: 'ِ', U: 'َ', I: 'ّ', O: ']', P: '[', '{': '}', '}': '{',
  A: 'ؤ', S: 'ئ', D: 'ي', F: 'إ', G: 'أ', H: 'آ', J: 'ة', K: '»', L: '«', ':': ':', '"': '؛',
  Z: 'ك', X: 'ٓ', C: 'ژ', V: 'ٰ', B: '‌', N: 'ٔ', M: 'ء',
};

export const FA_DISPLAY_MAP: Record<string, string> = {
  q: 'ض', w: 'ص', e: 'ث', r: 'ق', t: 'ف', y: 'غ', u: 'ع', i: 'ه', o: 'خ', p: 'ح', '[': 'ج', ']': 'چ',
  a: 'ش', s: 'س', d: 'ی', f: 'ب', g: 'ل', h: 'ا', j: 'ت', k: 'ن', l: 'م', ';': 'ک', "'": 'گ',
  z: 'ظ', x: 'ط', c: 'ز', v: 'ر', b: 'ذ', n: 'د', m: 'پ', ',': 'و', '.': '.', '/': '/',
};

/** Reverse map so typing Persian characters on a phone/physical keyboard highlights the matching key. */
export const FA_TO_EN_KEY_MAP: Record<string, string> = Object.entries(FA_DISPLAY_MAP).reduce(
  (acc, [en, fa]) => {
    acc[fa] = en;
    return acc;
  },
  { آ: 'h', ژ: 'c', ي: 'd', ك: 'z' } as Record<string, string>
);

/**
 * Safely updates a React-controlled <input> or <textarea> value and fires an 'input' event
 * so React state stays 100% synchronized.
 */
export function setNativeElementValue(el: HTMLInputElement | HTMLTextAreaElement, value: string): void {
  const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  const descriptor = Object.getOwnPropertyDescriptor(proto, 'value');
  if (descriptor?.set) {
    descriptor.set.call(el, value);
  } else {
    el.value = value;
  }
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

/** Inserts text at the active cursor selection inside an input or textarea. */
export function insertTextIntoElement(el: HTMLInputElement | HTMLTextAreaElement, text: string): void {
  const start = el.selectionStart ?? el.value.length;
  const end = el.selectionEnd ?? el.value.length;
  const next = el.value.slice(0, start) + text + el.value.slice(end);
  setNativeElementValue(el, next);
  try {
    const pos = start + text.length;
    el.setSelectionRange(pos, pos);
  } catch {
    // ignore for non-selectable input types
  }
}

/** Deletes one character backward (Backspace) or forward (Delete). */
export function deleteFromElement(el: HTMLInputElement | HTMLTextAreaElement, mode: 'backspace' | 'delete'): void {
  const start = el.selectionStart ?? el.value.length;
  const end = el.selectionEnd ?? el.value.length;
  let next = el.value;
  let nextPos = start;
  if (start !== end) {
    next = el.value.slice(0, start) + el.value.slice(end);
  } else if (mode === 'backspace' && start > 0) {
    next = el.value.slice(0, start - 1) + el.value.slice(start);
    nextPos = start - 1;
  } else if (mode === 'delete' && start < el.value.length) {
    next = el.value.slice(0, start) + el.value.slice(start + 1);
  }
  setNativeElementValue(el, next);
  try {
    el.setSelectionRange(nextPos, nextPos);
  } catch {
    // ignore
  }
}

export function emitSimShortcut(shortcut: string): void {
  window.dispatchEvent(new CustomEvent('icdl-sim-shortcut', { detail: { shortcut } }));
}
