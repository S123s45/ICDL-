export const OFFLINE_TTS_MESSAGE =
  'برای استفاده از ترجمه و صدای هوشمند فارسی لطفاً اینترنت خود را روشن کنید';

export type GeminiAudioStatus = 'idle' | 'loading' | 'playing' | 'error';

export interface GeminiTranslateSpeakResult {
  translatedText: string;
  audioBase64: string | null;
  mimeType: string | null;
}

const MAX_CACHE_ENTRIES = 25;
const resultCache = new Map<string, GeminiTranslateSpeakResult>();

let activeAudioEl: HTMLAudioElement | null = null;
let activeObjectUrl: string | null = null;
let activeKey: string | null = null;
let activeAbort: AbortController | null = null;

type Listener = (state: { key: string | null; status: GeminiAudioStatus; message?: string }) => void;
const listeners = new Set<Listener>();

function emit(state: { key: string | null; status: GeminiAudioStatus; message?: string }) {
  listeners.forEach((fn) => {
    try {
      fn(state);
    } catch {
      // ignore subscriber error
    }
  });
}

export function subscribeGeminiAudio(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function isOfflineForGemini(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const proto = window.location.protocol;
    if (proto === 'file:' || proto === 'content:') return true;
  } catch {
    return true;
  }
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return true;
  }
  return false;
}

export function stopGeminiAudio(): void {
  if (activeAbort) {
    try {
      activeAbort.abort();
    } catch {
      // ignore
    }
    activeAbort = null;
  }
  if (activeAudioEl) {
    try {
      activeAudioEl.pause();
      activeAudioEl.currentTime = 0;
      activeAudioEl.src = '';
    } catch {
      // ignore
    }
    activeAudioEl = null;
  }
  if (activeObjectUrl) {
    try {
      URL.revokeObjectURL(activeObjectUrl);
    } catch {
      // ignore
    }
    activeObjectUrl = null;
  }
  const prevKey = activeKey;
  activeKey = null;
  if (prevKey !== null) {
    emit({ key: null, status: 'idle' });
  }
}

function base64ToAudioBlob(base64: string, mimeType: string): Blob {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType || 'audio/wav' });
}

function setCache(cacheKey: string, value: GeminiTranslateSpeakResult) {
  if (resultCache.has(cacheKey)) {
    resultCache.delete(cacheKey);
  } else if (resultCache.size >= MAX_CACHE_ENTRIES) {
    const oldest = resultCache.keys().next().value;
    if (oldest) resultCache.delete(oldest);
  }
  resultCache.set(cacheKey, value);
}

export async function translateAndSpeakPersian(
  rawText: string,
  options?: {
    key?: string;
    mode?: 'translate_and_speak' | 'translate_only' | 'speak_only';
    voice?: 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr';
    playAudio?: boolean;
  }
): Promise<GeminiTranslateSpeakResult> {
  const text = rawText.trim();
  const key = options?.key || text.slice(0, 64);
  const mode = options?.mode || 'translate_and_speak';
  const voice = options?.voice || 'Kore';
  const shouldPlay = options?.playAudio !== false && mode !== 'translate_only';

  if (!text) {
    throw new Error('لطفاً متنی برای ترجمه یا پخش صوتی وارد کنید.');
  }

  if (isOfflineForGemini()) {
    emit({ key, status: 'error', message: OFFLINE_TTS_MESSAGE });
    throw new Error(OFFLINE_TTS_MESSAGE);
  }

  stopGeminiAudio();
  activeKey = key;
  emit({ key, status: 'loading' });

  const cacheKey = `${mode}::${voice}::${text}`;
  let payload = resultCache.get(cacheKey);

  if (!payload) {
    const controller = new AbortController();
    activeAbort = controller;

    let response: Response;
    try {
      response = await fetch('/api/gemini/translate-and-speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, mode, voice }),
        signal: controller.signal,
      });
    } catch (err) {
      if (activeAbort === controller) activeAbort = null;
      if (err instanceof DOMException && err.name === 'AbortError') {
        emit({ key: null, status: 'idle' });
        throw err;
      }
      emit({ key, status: 'error', message: OFFLINE_TTS_MESSAGE });
      throw new Error(OFFLINE_TTS_MESSAGE);
    }

    if (activeAbort === controller) activeAbort = null;

    let data: {
      translatedText?: string;
      audioBase64?: string | null;
      mimeType?: string | null;
      error?: string;
    } = {};

    try {
      data = (await response.json()) as typeof data;
    } catch {
      // ignore non-JSON fallback
    }

    if (!response.ok) {
      const msg =
        response.status === 0 || response.status === 404
          ? OFFLINE_TTS_MESSAGE
          : data.error || 'خطا در دریافت ترجمه و صدای هوشمند فارسی.';
      emit({ key, status: 'error', message: msg });
      throw new Error(msg);
    }

    payload = {
      translatedText: (data.translatedText || text).trim(),
      audioBase64: data.audioBase64 || null,
      mimeType: data.mimeType || 'audio/wav',
    };
    setCache(cacheKey, payload);
  }

  if (shouldPlay && payload.audioBase64) {
    try {
      const blob = base64ToAudioBlob(payload.audioBase64, payload.mimeType || 'audio/wav');
      const objectUrl = URL.createObjectURL(blob);
      const audio = new Audio(objectUrl);
      activeAudioEl = audio;
      activeObjectUrl = objectUrl;
      activeKey = key;

      audio.onended = () => {
        if (activeAudioEl === audio) {
          stopGeminiAudio();
        }
      };
      audio.onerror = () => {
        if (activeAudioEl === audio) {
          stopGeminiAudio();
          emit({ key, status: 'error', message: 'پخش فایل صوتی در این مرورگر انجام نشد.' });
        }
      };

      emit({ key, status: 'playing' });
      await audio.play();
    } catch {
      stopGeminiAudio();
      emit({ key, status: 'error', message: 'برای پخش صدا، دوباره روی دکمه پخش بزنید.' });
    }
  } else {
    activeKey = null;
    emit({ key: null, status: 'idle' });
  }

  return payload;
}
