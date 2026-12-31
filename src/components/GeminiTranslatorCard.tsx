import React, { useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Copy,
  Languages,
  Loader2,
  Square,
  Volume2,
  WifiOff,
} from 'lucide-react';
import {
  GeminiAudioStatus,
  OFFLINE_TTS_MESSAGE,
  stopGeminiAudio,
  subscribeGeminiAudio,
  translateAndSpeakPersian,
} from '../services/geminiAudio';

export const GeminiSpeakButton: React.FC<{
  text: string;
  buttonKey: string;
  label?: string;
  compact?: boolean;
  onTranslated?: (translatedText: string) => void;
  className?: string;
}> = ({
  text,
  buttonKey,
  label = 'ترجمه و پخش صوتی به فارسی',
  compact = true,
  onTranslated,
  className = '',
}) => {
  const [status, setStatus] = useState<GeminiAudioStatus>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [translatedInline, setTranslatedInline] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeGeminiAudio((state) => {
      if (state.key === buttonKey) {
        setStatus(state.status);
        if (state.status === 'error' && state.message) {
          setErrorMsg(state.message);
        } else if (state.status === 'loading' || state.status === 'playing') {
          setErrorMsg(null);
        }
      } else {
        setStatus((prev) => (prev === 'loading' || prev === 'playing' ? 'idle' : prev));
      }
    });
    return unsubscribe;
  }, [buttonKey]);

  const handleClick = async () => {
    if (status === 'playing' || status === 'loading') {
      stopGeminiAudio();
      setStatus('idle');
      return;
    }

    setErrorMsg(null);
    try {
      const res = await translateAndSpeakPersian(text, {
        key: buttonKey,
        mode: 'translate_and_speak',
        playAudio: true,
      });
      if (res.translatedText) {
        setTranslatedInline(res.translatedText);
        if (onTranslated) onTranslated(res.translatedText);
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setErrorMsg(err instanceof Error ? err.message : OFFLINE_TTS_MESSAGE);
      setStatus('error');
    }
  };

  const isBusy = status === 'loading';
  const isPlaying = status === 'playing';

  return (
    <div className="space-y-1.5">
      <button
        type="button"
        onClick={() => void handleClick()}
        aria-pressed={isPlaying}
        className={`inline-flex items-center gap-1.5 rounded-lg border font-semibold transition whitespace-nowrap shrink-0 ${
          compact ? 'min-h-[30px] px-2.5 py-1 text-[11px]' : 'min-h-[36px] px-3 py-1.5 text-xs'
        } ${
          isPlaying
            ? 'border-rose-300 bg-rose-50 text-rose-800 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200'
            : isBusy
              ? 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200'
              : 'border-indigo-300 bg-indigo-50 text-indigo-900 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-200 dark:hover:bg-indigo-900/50'
        } ${className}`}
      >
        {isBusy ? (
          <>
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            <span>در حال آماده‌سازی صدا...</span>
          </>
        ) : isPlaying ? (
          <>
            <Square className="h-3 w-3 fill-current" />
            <span>توقف پخش</span>
          </>
        ) : (
          <>
            <Volume2 className="h-3.5 w-3.5" />
            <span>{label}</span>
          </>
        )}
      </button>

      {errorMsg && (
        <div className="flex items-start gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-[11px] leading-5 text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100">
          <WifiOff className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700 dark:text-amber-300" />
          <span>{errorMsg}</span>
        </div>
      )}

      {translatedInline && !onTranslated && (
        <div className="rounded-lg border border-indigo-200 bg-indigo-50/70 px-2.5 py-1.5 text-[11px] leading-6 text-indigo-950 dark:border-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-100">
          <strong>ترجمه روان فارسی:</strong> {translatedInline}
        </div>
      )}
    </div>
  );
};

export const GeminiTranslatorBox: React.FC<{
  defaultText?: string;
  contextTitle?: string;
}> = ({ defaultText = '', contextTitle }) => {
  const [expanded, setExpanded] = useState(false);
  const [inputText, setInputText] = useState(defaultText);
  const [translatedText, setTranslatedText] = useState('');
  const [status, setStatus] = useState<GeminiAudioStatus>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const BOX_KEY = 'lesson-smart-translator-box';

  useEffect(() => {
    const unsubscribe = subscribeGeminiAudio((state) => {
      if (state.key === BOX_KEY) {
        setStatus(state.status);
        if (state.status === 'error' && state.message) {
          setErrorMsg(state.message);
        } else if (state.status === 'loading' || state.status === 'playing') {
          setErrorMsg(null);
        }
      } else {
        setStatus((prev) => (prev === 'loading' || prev === 'playing' ? 'idle' : prev));
      }
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    setInputText(defaultText || '');
  }, [defaultText]);

  const handleTranslateAndSpeak = async () => {
    const clean = inputText.trim();
    if (!clean) {
      setErrorMsg('لطفاً متن انگلیسی یا فارسی مورد نظر را در کادر بالا وارد کنید.');
      return;
    }
    setErrorMsg(null);
    try {
      const res = await translateAndSpeakPersian(clean, {
        key: BOX_KEY,
        mode: 'translate_and_speak',
        playAudio: true,
      });
      setTranslatedText(res.translatedText);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setErrorMsg(err instanceof Error ? err.message : OFFLINE_TTS_MESSAGE);
      setStatus('error');
    }
  };

  const handleCopy = async () => {
    if (!translatedText) return;
    try {
      await navigator.clipboard.writeText(translatedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const isBusy = status === 'loading';
  const isPlaying = status === 'playing';

  return (
    <div className="rounded-2xl border border-indigo-200 bg-indigo-50/50 dark:border-indigo-900/70 dark:bg-indigo-950/25 overflow-hidden">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-right transition hover:bg-indigo-100/60 dark:hover:bg-indigo-950/45"
      >
        <div className="flex items-center gap-2 min-w-0">
          <Languages className="h-4 w-4 shrink-0 text-indigo-700 dark:text-indigo-300" />
          <span className="truncate text-xs sm:text-sm font-bold text-indigo-950 dark:text-indigo-100">
            مترجم و روخوان هوشمند صوتی فارسی
            {contextTitle ? ` · ${contextTitle}` : ''}
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {isPlaying && (
            <span className="text-[11px] font-bold text-rose-700 dark:text-rose-300">
              در حال پخش...
            </span>
          )}
          {expanded ? (
            <ChevronUp className="h-4 w-4 text-indigo-700 dark:text-indigo-300" />
          ) : (
            <ChevronDown className="h-4 w-4 text-indigo-700 dark:text-indigo-300" />
          )}
        </div>
      </button>

      {expanded && (
        <div className="border-t border-indigo-200/80 bg-white/90 p-3.5 sm:p-4 dark:border-indigo-900/60 dark:bg-slate-900/85 space-y-3">
          <p className="text-[11px] leading-6 text-slate-600 dark:text-slate-300">
            هر اصطلاح یا متن انگلیسی و فارسی ICDL را وارد کنید تا ابتدا به فارسی روان ترجمه شده و سپس با صدای طبیعی فارسی خوانده شود (نیازمند اینترنت).
          </p>

          <textarea
            rows={2}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="مثال: Conditional Formatting highlights cells based on rules."
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs leading-6 text-slate-900 focus:border-indigo-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isBusy}
              onClick={() => void handleTranslateAndSpeak()}
              className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl bg-indigo-700 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-indigo-800 disabled:opacity-60"
            >
              {isBusy ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>در حال ترجمه و ساخت صدای فارسی...</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-4 w-4" />
                  <span>ترجمه و پخش صوتی به فارسی</span>
                </>
              )}
            </button>

            {isPlaying && (
              <button
                type="button"
                onClick={() => {
                  stopGeminiAudio();
                  setStatus('idle');
                }}
                className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-800 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200"
              >
                <Square className="h-3.5 w-3.5 fill-current" />
                <span>توقف پخش</span>
              </button>
            )}

            {isPlaying && (
              <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                در حال پخش صوتی با صدای طبیعی فارسی...
              </span>
            )}
          </div>

          {errorMsg && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs leading-6 text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100">
              <WifiOff className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-300" />
              <span>{errorMsg}</span>
            </div>
          )}

          {translatedText && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 dark:border-emerald-900/60 dark:bg-emerald-950/30 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-emerald-900 dark:text-emerald-200">
                  ترجمه روان و آموزشی فارسی:
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopy()}
                  className="inline-flex items-center gap-1 rounded-md border border-emerald-300 bg-white px-2 py-0.5 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-50 dark:border-emerald-800 dark:bg-slate-900 dark:text-emerald-200"
                >
                  <Copy className="h-3 w-3" />
                  <span>{copied ? 'کپی شد' : 'کپی'}</span>
                </button>
              </div>
              <p className="text-xs sm:text-sm leading-7 text-slate-800 dark:text-slate-100">
                {translatedText}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
