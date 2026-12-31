import { MICROSOFT_OFFICIAL_GUIDES } from '../data/microsoftGuides';
import {
  findExactOfflineTranslation,
  registerOfflineTranslationPairs,
  translateEnglishTextOffline,
} from '../utils/offlineTranslations';
import { getCachedAudioClip, saveCachedAudioClip } from './audioCache';

// Auto-register all official Microsoft Guide English/Persian pairs into the offline bank.
try {
  const pairs: Array<{ en: string; fa: string }> = [];
  for (const guide of Object.values(MICROSOFT_OFFICIAL_GUIDES)) {
    if (guide.englishOverview && guide.persianOverview) {
      pairs.push({ en: guide.englishOverview, fa: guide.persianOverview });
    }
    for (const topic of guide.officialTopics) {
      if (topic.en && topic.fa) {
        pairs.push({ en: topic.en, fa: topic.fa });
      }
    }
  }
  registerOfflineTranslationPairs(pairs);
} catch {
  // ignore in restricted environments
}

export const OFFLINE_AUDIO_NOTICE = 'حالت آفلاین: پخش صوتی محلی فعال است';
export const CACHED_AUDIO_NOTICE = 'در حال پخش صدای فارسی ذخیره‌شده در حافظه آفلاین';
export const ONLINE_AUDIO_NOTICE = 'در حال پخش صدای طبیعی فارسی (آنلاین)';

export type GeminiAudioStatus = 'idle' | 'loading' | 'playing';
export type AudioSourceKind = 'none' | 'offline-text' | 'local-tts' | 'cache' | 'gemini';

export interface GeminiTranslateSpeakResult {
  translatedText: string;
  audioPlayed: boolean;
  source: AudioSourceKind;
  notice?: string;
}

const REQUEST_TIMEOUT_MS = 8500;

let activeAudioEl: HTMLAudioElement | null = null;
let activeObjectUrl: string | null = null;
let activeKey: string | null = null;
let activeAbort: AbortController | null = null;
let activeTimeout: ReturnType<typeof setTimeout> | null = null;

type AudioStateEvent = {
  key: string | null;
  status: GeminiAudioStatus;
  source?: AudioSourceKind;
  notice?: string;
};

type Listener = (state: AudioStateEvent) => void;
const listeners = new Set<Listener>();

function emit(state: AudioStateEvent) {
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

export function getInstantOfflineTranslation(rawText: string, fallbackPersian?: string): {
  translatedText: string;
  isExact: boolean;
} {
  const clean = rawText.trim();
  if (!clean) return { translatedText: '', isExact: false };

  if (fallbackPersian && fallbackPersian.trim()) {
    return { translatedText: fallbackPersian.trim(), isExact: true };
  }

  const exact = findExactOfflineTranslation(clean);
  if (exact) {
    return { translatedText: exact, isExact: true };
  }

  const translated = translateEnglishTextOffline(clean);
  return { translatedText: translated || clean, isExact: false };
}

export function stopGeminiAudio(): void {
  if (activeTimeout) {
    clearTimeout(activeTimeout);
    activeTimeout = null;
  }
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
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // ignore
  }
  const prevKey = activeKey;
  activeKey = null;
  if (prevKey !== null) {
    emit({ key: null, status: 'idle', source: 'none' });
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

function playWavBase64(
  key: string,
  base64: string,
  mimeType: string,
  source: 'cache' | 'gemini',
  notice: string
): Promise<boolean> {
  return new Promise<boolean>((resolve) => {
    try {
      const blob = base64ToAudioBlob(base64, mimeType);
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
        }
        resolve(false);
      };

      emit({ key, status: 'playing', source, notice });
      void audio
        .play()
        .then(() => resolve(true))
        .catch(() => {
          if (activeAudioEl === audio) {
            stopGeminiAudio();
          }
          resolve(false);
        });
    } catch {
      resolve(false);
    }
  });
}

function speakWithLocalBrowser(key: string, textToRead: string, rawFallback: string): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !window.speechSynthesis) {
    return false;
  }

  try {
    const synth = window.speechSynthesis;
    synth.cancel();

    const voices = synth.getVoices ? synth.getVoices() : [];
    const persianVoice = voices.find(
      (v) => v.lang && (v.lang.toLowerCase().startsWith('fa') || v.name.toLowerCase().includes('persian'))
    );
    const englishVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('en'));

    // Prefer Persian speech when Persian voice exists; otherwise read original English if available or Persian default
    const usePersian = Boolean(persianVoice) || !/[A-Za-z]{3,}/.test(rawFallback);
    const utteranceText = (usePersian ? textToRead : rawFallback).slice(0, 600);
    const utter = new SpeechSynthesisUtterance(utteranceText);
    utter.rate = 0.95;

    if (persianVoice && usePersian) {
      utter.voice = persianVoice;
      utter.lang = persianVoice.lang;
    } else if (!usePersian && englishVoice) {
      utter.voice = englishVoice;
      utter.lang = englishVoice.lang;
    } else {
      utter.lang = usePersian ? 'fa-IR' : 'en-US';
    }

    activeKey = key;
    utter.onend = () => {
      if (activeKey === key) {
        activeKey = null;
        emit({ key: null, status: 'idle', source: 'none' });
      }
    };
    utter.onerror = () => {
      if (activeKey === key) {
        activeKey = null;
        emit({ key, status: 'idle', source: 'local-tts', notice: OFFLINE_AUDIO_NOTICE });
      }
    };

    emit({ key, status: 'playing', source: 'local-tts', notice: OFFLINE_AUDIO_NOTICE });
    synth.speak(utter);
    return true;
  } catch {
    return false;
  }
}

export async function translateAndSpeakPersian(
  rawText: string,
  options?: {
    key?: string;
    voice?: 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr';
    fallbackPersian?: string;
    playAudio?: boolean;
    onInstantTranslation?: (translatedText: string, isExact: boolean) => void;
  }
): Promise<GeminiTranslateSpeakResult> {
  const text = rawText.trim();
  const key = options?.key || text.slice(0, 64);
  const voice = options?.voice || 'Kore';
  const shouldPlay = options?.playAudio !== false;

  if (!text) {
    return { translatedText: '', audioPlayed: false, source: 'none' };
  }

  // 1. INSTANT Offline-First Translation (0ms, zero internet/VPN wait)
  const offline = getInstantOfflineTranslation(text, options?.fallbackPersian);
  if (options?.onInstantTranslation) {
    options.onInstantTranslation(offline.translatedText, offline.isExact);
  }

  if (!shouldPlay) {
    return {
      translatedText: offline.translatedText,
      audioPlayed: false,
      source: 'offline-text',
      notice: offline.isExact ? 'ترجمه دقیق از بانک آفلاین داخلی' : 'ترجمه فوری از دیکشنری آفلاین داخلی',
    };
  }

  stopGeminiAudio();
  activeKey = key;
  emit({ key, status: 'loading', source: 'offline-text' });

  // 2. Check persistent IndexedDB audio cache first (instant offline natural Persian WAV!)
  const cached = await getCachedAudioClip(text, voice);
  if (cached && cached.audioBase64) {
    const finalText = cached.translatedText || offline.translatedText;
    if (options?.onInstantTranslation && finalText !== offline.translatedText) {
      options.onInstantTranslation(finalText, true);
    }
    const ok = await playWavBase64(key, cached.audioBase64, cached.mimeType, 'cache', CACHED_AUDIO_NOTICE);
    if (ok) {
      return {
        translatedText: finalText,
        audioPlayed: true,
        source: 'cache',
        notice: CACHED_AUDIO_NOTICE,
      };
    }
  }

  // 3. Try online server-side Gemini proxy if online and not running via file:/content:
  if (!isOfflineForGemini()) {
    const controller = new AbortController();
    activeAbort = controller;
    activeTimeout = setTimeout(() => {
      try {
        controller.abort();
      } catch {
        // ignore
      }
    }, REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch('/api/gemini/translate-and-speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: offline.isExact ? offline.translatedText : text,
          mode: offline.isExact ? 'speak_only' : 'translate_and_speak',
          voice,
        }),
        signal: controller.signal,
      });

      if (activeTimeout) {
        clearTimeout(activeTimeout);
        activeTimeout = null;
      }
      if (activeAbort === controller) {
        activeAbort = null;
      }

      if (response.ok) {
        const data = (await response.json()) as {
          translatedText?: string;
          audioBase64?: string | null;
          mimeType?: string | null;
        };

        const finalText = offline.isExact
          ? offline.translatedText
          : (data.translatedText || offline.translatedText).trim();

        if (options?.onInstantTranslation && finalText) {
          options.onInstantTranslation(finalText, true);
        }

        if (data.audioBase64) {
          // Cache WAV clip persistently in IndexedDB for future offline replay
          void saveCachedAudioClip(text, finalText, data.audioBase64, data.mimeType || 'audio/wav', voice);

          const ok = await playWavBase64(
            key,
            data.audioBase64,
            data.mimeType || 'audio/wav',
            'gemini',
            ONLINE_AUDIO_NOTICE
          );
          if (ok) {
            return {
              translatedText: finalText,
              audioPlayed: true,
              source: 'gemini',
              notice: ONLINE_AUDIO_NOTICE,
            };
          }
        }
      }
    } catch {
      // Quietly fall through to calm offline local playback (no red/yellow error boxes!)
      if (activeTimeout) {
        clearTimeout(activeTimeout);
        activeTimeout = null;
      }
      if (activeAbort === controller) {
        activeAbort = null;
      }
    }
  }

  // 4. Calm Offline-First Fallback: Local browser speechSynthesis + large readable Persian text
  const spokeLocally = speakWithLocalBrowser(key, offline.translatedText, text);
  if (!spokeLocally) {
    activeKey = null;
    emit({ key, status: 'idle', source: 'local-tts', notice: OFFLINE_AUDIO_NOTICE });
  }

  return {
    translatedText: offline.translatedText,
    audioPlayed: spokeLocally,
    source: 'local-tts',
    notice: OFFLINE_AUDIO_NOTICE,
  };
}
