import React, { useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Copy,
  Database,
  Globe,
  Info,
  Languages,
  Loader2,
  Square,
  Volume2,
} from 'lucide-react';
import {
  AudioSourceKind,
  GeminiAudioStatus,
  OFFLINE_AUDIO_NOTICE,
  getInstantOfflineTranslation,
  stopGeminiAudio,
  subscribeGeminiAudio,
  translateAndSpeakPersian,
} from '../services/geminiAudio';

function getNoticeIcon(source: AudioSourceKind) {
  if (source === 'cache') return <Database className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-700 dark:text-sky-300" />;
  return <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-700 dark:text-sky-300" />;
}

export const GeminiSpeakButton: React.FC<{
  text: string;
  buttonKey: string;
  fallbackPersian?: string;
  label?: string;
  compact?: boolean;
  onTranslated?: (translatedText: string) => void;
  className?: string;
}> = ({
  text,
  buttonKey,
  fallbackPersian,
  label = 'ترجمه و پخش صوتی به فارسی',
  compact = true,
  onTranslated,
  className = '',
}) => {
  const [status, setStatus] = useState<GeminiAudioStatus>('idle');
  const [notice, setNotice] = useState<string | null>(null);
  const [source, setSource] = useState<AudioSourceKind>('none');
  const [translatedInline, setTranslatedInline] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeGeminiAudio((state) => {
      if (state.key === buttonKey) {
        setStatus(state.status);
        if (state.source) setSource(state.source);
        if (state.notice) {
          setNotice(state.notice);
        } else if (state.status === 'idle' && state.source === 'none') {
          setNotice(null);
        }
      } else if (state.key !== buttonKey) {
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

    // Show offline translation IMMEDIATELY before any async work
    const instant = getInstantOfflineTranslation(text, fallbackPersian);
    if (instant.translatedText) {
      setTranslatedInline(instant.translatedText);
      if (onTranslated) onTranslated(instant.translatedText);
    }

    const res = await translateAndSpeakPersian(text, {
      key: buttonKey,
      fallbackPersian,
      playAudio: true,
      onInstantTranslation: (translated) => {
        setTranslatedInline(translated);
        if (onTranslated) onTranslated(translated);
      },
    });

    if (res.translatedText) {
      setTranslatedInline(res.translatedText);
      if (onTranslated) onTranslated(res.translatedText);
    }
    setSource(res.source);
    if (res.notice) setNotice(res.notice);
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
            ? 'border-sky-500 bg-sky-100 text-sky-950 hover:bg-sky-200 dark:border-sky-600 dark:bg-sky-900/70 dark:text-sky-100'
            : isBusy
              ? 'border-sky-300 bg-sky-50 text-sky-900 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-200'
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

      {notice && (
        <div className="flex items-start gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1.5 text-[11px] leading-5 text-sky-900 dark:border-sky-800/80 dark:bg-sky-950/45 dark:text-sky-100">
          {getNoticeIcon(source)}
          <span>{notice}</span>
        </div>
      )}

      {translatedInline && !onTranslated && (
        <div className="rounded-lg border border-sky-200 bg-white px-3 py-2 text-sm leading-7 font-medium text-slate-900 dark:border-sky-900 dark:bg-slate-900 dark:text-slate-100">
          <strong className="block text-[11px] font-bold text-sky-800 dark:text-sky-300 mb-0.5">
            ترجمه فارسی:
          </strong>
          {translatedInline}
        </div>
      )}
    </div>
  );
};

export const GeminiTranslatorBox: React.FC<{
  defaultText?: string;
  defaultPersian?: string;
  contextTitle?: string;
}> = ({ defaultText = '', defaultPersian, contextTitle }) => {
  const [expanded, setExpanded] = useState(false);
  const [inputText, setInputText] = useState(defaultText);
  const [translatedText, setTranslatedText] = useState('');
  const [status, setStatus] = useState<GeminiAudioStatus>('idle');
  const [source, setSource] = useState<AudioSourceKind>('none');
  const [notice, setNotice] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const BOX_KEY = 'lesson-smart-translator-box';

  useEffect(() => {
    const unsubscribe = subscribeGeminiAudio((state) => {
      if (state.key === BOX_KEY) {
        setStatus(state.status);
        if (state.source) setSource(state.source);
        if (state.notice) {
          setNotice(state.notice);
        } else if (state.status === 'idle' && state.source === 'none') {
          setNotice(null);
        }
      } else {
        setStatus((prev) => (prev === 'loading' || prev === 'playing' ? 'idle' : prev));
      }
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    setInputText(defaultText || '');
    setTranslatedText('');
    setNotice(null);
  }, [defaultText]);

  const handleInstantTranslateOnly = () => {
    const clean = inputText.trim();
    if (!clean) {
      setNotice('ابتدا یک عبارت یا جمله انگلیسی یا فارسی وارد کنید.');
      return;
    }
    const hint = clean === defaultText.trim() ? defaultPersian : undefined;
    const instant = getInstantOfflineTranslation(clean, hint);
    setTranslatedText(instant.translatedText);
    setSource('offline-text');
    setNotice(
      instant.isExact
        ? 'ترجمه دقیق بلافاصله از بانک آفلاین داخلی نمایش داده شد.'
        : 'ترجمه فوری با دیکشنری آفلاین داخلی انجام شد.'
    );
  };

  const handleTranslateAndSpeak = async () => {
    const clean = inputText.trim();
    if (!clean) {
      setNotice('ابتدا یک عبارت یا جمله انگلیسی یا فارسی وارد کنید.');
      return;
    }
    const hint = clean === defaultText.trim() ? defaultPersian : undefined;

    // 1. Display offline translation instantly with zero wait
    const instant = getInstantOfflineTranslation(clean, hint);
    setTranslatedText(instant.translatedText);

    // 2. Check IndexedDB cache -> try Gemini online proxy -> graceful calm offline fallback
    const res = await translateAndSpeakPersian(clean, {
      key: BOX_KEY,
      fallbackPersian: hint,
      playAudio: true,
      onInstantTranslation: (translated) => {
        setTranslatedText(translated);
      },
    });

    setTranslatedText(res.translatedText);
    setSource(res.source);
    setNotice(res.notice || OFFLINE_AUDIO_NOTICE);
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
            مترجم و روخوان هوشمند صوتی فارسی (آفلاینِ اول)
            {contextTitle ? ` · ${contextTitle}` : ''}
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {isPlaying && (
            <span className="text-[11px] font-bold text-sky-700 dark:text-sky-300">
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
        <div className="border-t border-indigo-200/80 bg-white/95 p-3.5 sm:p-4 dark:border-indigo-900/60 dark:bg-slate-900/90 space-y-3">
          <p className="text-[11px] leading-6 text-slate-600 dark:text-slate-300">
            ترجمه فارسی تمام ۴۲ درس و بیش از ۳۰۰ اصطلاح تخصصی ICDL به‌صورت ۱۰۰٪ آفلاین و آنی نمایش داده می‌شود. هر صدای فارسی که آنلاین تولید شود نیز خودکار در حافظه گوشی (IndexedDB) ذخیره می‌شود تا دفعات بعدی بدون اینترنت پخش گردد.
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
              onClick={handleInstantTranslateOnly}
              className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-sky-300 bg-sky-50 px-3.5 py-1.5 text-xs font-bold text-sky-900 transition hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-100"
            >
              <Globe className="h-4 w-4" />
              <span>ترجمه به فارسی</span>
            </button>

            <button
              type="button"
              disabled={isBusy}
              onClick={() => void handleTranslateAndSpeak()}
              className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl bg-indigo-700 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-indigo-800 disabled:opacity-60"
            >
              {isBusy ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>در حال آماده‌سازی صدا...</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-4 w-4" />
                  <span>ترجمه و پخش صوتی</span>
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
                className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-sky-400 bg-sky-100 px-3 py-1.5 text-xs font-bold text-sky-950 hover:bg-sky-200 dark:border-sky-700 dark:bg-sky-900/70 dark:text-sky-100"
              >
                <Square className="h-3.5 w-3.5 fill-current" />
                <span>توقف پخش</span>
              </button>
            )}
          </div>

          {notice && (
            <div className="flex items-start gap-2 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-xs leading-6 text-sky-900 dark:border-sky-800/80 dark:bg-sky-950/45 dark:text-sky-100">
              {getNoticeIcon(source)}
              <span>{notice}</span>
            </div>
          )}

          {translatedText && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5 dark:border-emerald-900/60 dark:bg-emerald-950/25 space-y-2">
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
              <p className="text-sm sm:text-base font-medium leading-8 text-slate-900 dark:text-white">
                {translatedText}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
