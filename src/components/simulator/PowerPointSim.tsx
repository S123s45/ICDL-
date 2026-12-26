import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Play, Plus, Trash2, X } from 'lucide-react';
import { toPersianDigits } from '../../utils/assets';
import { SimSnapshot } from './types';

type PptTab = 'home' | 'insert' | 'design' | 'transitions' | 'slideshow';
type SlideLayout = 'title' | 'title_content' | 'two_column' | 'blank';
type SlideTheme = 'light' | 'ocean' | 'sunset' | 'emerald' | 'dark';

interface SlideData {
  id: string;
  layout: SlideLayout;
  title: string;
  body: string;
  bodyRight: string;
  notes: string;
  transition: 'none' | 'fade' | 'slide' | 'zoom';
}

const THEME_CLASSES: Record<SlideTheme, string> = {
  light: 'bg-white text-slate-900 border-slate-300',
  ocean: 'bg-gradient-to-br from-sky-800 to-indigo-900 text-white border-sky-700',
  sunset: 'bg-gradient-to-br from-orange-500 to-rose-700 text-white border-orange-400',
  emerald: 'bg-gradient-to-br from-emerald-700 to-teal-900 text-white border-emerald-600',
  dark: 'bg-slate-900 text-slate-100 border-slate-700',
};

export const PowerPointSim: React.FC<{ onSnapshot: (snap: SimSnapshot) => void }> = ({ onSnapshot }) => {
  const [tab, setTab] = useState<PptTab>('home');
  const [slides, setSlides] = useState<SlideData[]>([
    {
      id: 'sl-1',
      layout: 'title',
      title: 'ارائه پروژه پایانی ICDL',
      body: 'نام مهارت‌جو · آکادمی هوشمند ICDL',
      bodyRight: '',
      notes: 'مقدمه ارائه',
      transition: 'none',
    },
  ]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [theme, setTheme] = useState<SlideTheme>('light');
  const [showMode, setShowMode] = useState(false);

  const [layoutChanged, setLayoutChanged] = useState(false);
  const [themeChanged, setThemeChanged] = useState(false);
  const [textEditedPpt, setTextEditedPpt] = useState(false);
  const [slideShowStarted, setSlideShowStarted] = useState(false);
  const [transitionChanged, setTransitionChanged] = useState(false);
  const [actions, setActions] = useState<string[]>([]);

  const logAction = (t: string) => setActions((p) => (p.includes(t) ? p : [...p, t]));

  useEffect(() => {
    const onShortcut = (ev: Event) => {
      const s = (ev as CustomEvent<{ shortcut?: string }>).detail?.shortcut;
      if (s === 'F5') {
        setShowMode(true);
        setSlideShowStarted(true);
        logAction('slideshow');
      } else if (s === 'Esc') {
        setShowMode(false);
      }
    };
    window.addEventListener('icdl-sim-shortcut', onShortcut);
    return () => window.removeEventListener('icdl-sim-shortcut', onShortcut);
  }, []);

  useEffect(() => {
    onSnapshot({
      moduleId: 'presentation',
      actions,
      metrics: {
        slidesCount: slides.length,
        layoutChanged,
        themeChanged,
        textEditedPpt,
        slideShowStarted,
        transitionChanged,
      },
    });
  }, [actions, slides.length, layoutChanged, themeChanged, textEditedPpt, slideShowStarted, transitionChanged, onSnapshot]);

  const current = slides[activeIdx] || slides[0];
  const updateCurrent = (patch: Partial<SlideData>) =>
    setSlides((prev) => prev.map((s, i) => (i === activeIdx ? { ...s, ...patch } : s)));

  const addSlide = () => {
    const next: SlideData = {
      id: `sl_${Date.now()}`,
      layout: 'title_content',
      title: `عنوان اسلاید ${toPersianDigits(slides.length + 1)}`,
      body: '• نکته کلیدی اول\n• نکته کلیدی دوم',
      bodyRight: 'محتوای ستون دوم',
      notes: '',
      transition: 'fade',
    };
    setSlides((prev) => [...prev, next]);
    setActiveIdx(slides.length);
    logAction('slide_added');
  };

  return (
    <div className="flex h-full flex-col bg-slate-200 text-slate-900 dark:bg-slate-800 dark:text-slate-100">
      {/* Ribbon Tabs */}
      <div className="flex items-center gap-0.5 overflow-x-auto bg-[#D24726] px-2 pt-1 text-[11px] text-white">
        {(
          [
            { id: 'home', label: 'Home' },
            { id: 'insert', label: 'Insert' },
            { id: 'design', label: 'Design' },
            { id: 'transitions', label: 'Transitions' },
            { id: 'slideshow', label: 'Slide Show' },
          ] as { id: PptTab; label: string }[]
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`whitespace-nowrap rounded-t px-3 py-1 font-semibold ${
              tab === t.id ? 'bg-[#f3f4f6] text-[#D24726] dark:bg-slate-900 dark:text-orange-300' : 'text-orange-100 hover:bg-white/10'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Ribbon Content */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-300 bg-[#f3f4f6] px-2.5 py-1.5 text-[11px] dark:border-slate-700 dark:bg-slate-900">
        {tab === 'home' && (
          <>
            <button type="button" onClick={addSlide} className="inline-flex items-center gap-1 rounded bg-[#D24726] px-2.5 py-1 font-bold text-white">
              <Plus className="h-3.5 w-3.5" />
              <span>New Slide</span>
            </button>
            <select
              value={current.layout}
              onChange={(e) => {
                updateCurrent({ layout: e.target.value as SlideLayout });
                setLayoutChanged(true);
                logAction('layout');
              }}
              className="rounded border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-950"
            >
              <option value="title">Layout: Title</option>
              <option value="title_content">Layout: Title &amp; Content</option>
              <option value="two_column">Layout: Two Columns</option>
              <option value="blank">Layout: Blank</option>
            </select>
          </>
        )}
        {tab === 'insert' && (
          <button
            type="button"
            onClick={() => {
              updateCurrent({ body: `${current.body}\n• مورد جدید` });
              setTextEditedPpt(true);
            }}
            className="rounded border border-slate-300 bg-white px-2.5 py-1 font-semibold dark:border-slate-700 dark:bg-slate-950"
          >
            + Insert Text Bullet
          </button>
        )}
        {tab === 'design' && (
          <div className="flex flex-wrap items-center gap-1.5">
            {(['light', 'ocean', 'sunset', 'emerald', 'dark'] as SlideTheme[]).map((th) => (
              <button
                key={th}
                type="button"
                onClick={() => {
                  setTheme(th);
                  setThemeChanged(true);
                  logAction('theme');
                }}
                className={`rounded border px-2 py-1 font-medium ${
                  theme === th ? 'border-[#D24726] bg-[#D24726] text-white' : 'border-slate-300 bg-white dark:bg-slate-950'
                }`}
              >
                {th === 'light' ? 'روشن' : th === 'ocean' ? 'اقیانوسی' : th === 'sunset' ? 'غروب' : th === 'emerald' ? 'زمردی' : 'تاریک'}
              </button>
            ))}
          </div>
        )}
        {tab === 'transitions' && (
          <div className="flex flex-wrap items-center gap-1.5">
            {(['none', 'fade', 'slide', 'zoom'] as SlideData['transition'][]).map((tr) => (
              <button
                key={tr}
                type="button"
                onClick={() => {
                  updateCurrent({ transition: tr });
                  setTransitionChanged(true);
                  logAction('transition');
                }}
                className={`rounded border px-2 py-1 font-medium ${
                  current.transition === tr ? 'border-[#D24726] bg-[#D24726] text-white' : 'border-slate-300 bg-white dark:bg-slate-950'
                }`}
              >
                {tr}
              </button>
            ))}
          </div>
        )}
        <button
          type="button"
          onClick={() => {
            setShowMode(true);
            setSlideShowStarted(true);
            logAction('slideshow');
          }}
          className="mr-auto inline-flex items-center gap-1 rounded bg-emerald-700 px-3 py-1 font-bold text-white"
        >
          <Play className="h-3.5 w-3.5" />
          <span>Slide Show</span>
        </button>
      </div>

      {/* Main Split: Thumbnails Left (LTR) + Stage Center */}
      <div dir="ltr" className="flex flex-1 flex-col overflow-hidden sm:flex-row">
        <div className="flex gap-2 overflow-x-auto border-b border-slate-300 bg-slate-100 p-2 sm:w-40 sm:flex-col sm:overflow-y-auto sm:border-r sm:border-b-0 dark:border-slate-700 dark:bg-slate-900">
          {slides.map((s, idx) => (
            <div
              key={s.id}
              onClick={() => setActiveIdx(idx)}
              dir="rtl"
              className={`min-w-[110px] cursor-pointer rounded border p-2 transition ${
                idx === activeIdx
                  ? 'border-[#D24726] bg-orange-50 ring-2 ring-orange-200 dark:bg-orange-950/40'
                  : 'border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-950'
              }`}
            >
              <div className="flex items-center justify-between text-[9px] font-bold text-slate-500">
                <span>{toPersianDigits(idx + 1)}</span>
                {slides.length > 1 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSlides((prev) => prev.filter((_, i) => i !== idx));
                      setActiveIdx(Math.max(0, activeIdx - 1));
                    }}
                    className="text-rose-500"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                )}
              </div>
              <div className="mt-1 truncate text-[10px] font-semibold">{s.title || '(خالی)'}</div>
            </div>
          ))}
        </div>

        <div dir="rtl" className="flex flex-1 flex-col gap-2 overflow-auto p-3 sm:p-5">
          <div className={`mx-auto flex min-h-[240px] w-full max-w-3xl flex-1 flex-col justify-center rounded-md border p-6 shadow-xl transition ${THEME_CLASSES[theme]}`}>
            {current.layout !== 'blank' && (
              <input
                type="text"
                value={current.title}
                onChange={(e) => {
                  updateCurrent({ title: e.target.value });
                  setTextEditedPpt(true);
                }}
                className="w-full bg-transparent text-center text-xl font-extrabold focus:outline-none"
              />
            )}
            {current.layout === 'two_column' ? (
              <div className="mt-4 grid grid-cols-2 gap-3">
                <textarea
                  rows={5}
                  value={current.body}
                  onChange={(e) => {
                    updateCurrent({ body: e.target.value });
                    setTextEditedPpt(true);
                  }}
                  className="rounded bg-black/5 p-2 text-xs focus:outline-none"
                />
                <textarea
                  rows={5}
                  value={current.bodyRight}
                  onChange={(e) => {
                    updateCurrent({ bodyRight: e.target.value });
                    setTextEditedPpt(true);
                  }}
                  className="rounded bg-black/5 p-2 text-xs focus:outline-none"
                />
              </div>
            ) : current.layout !== 'blank' ? (
              <textarea
                rows={4}
                value={current.body}
                onChange={(e) => {
                  updateCurrent({ body: e.target.value });
                  setTextEditedPpt(true);
                }}
                className={`mt-3 w-full bg-transparent text-sm leading-7 focus:outline-none ${current.layout === 'title' ? 'text-center' : 'text-right'}`}
              />
            ) : (
              <div className="text-center text-xs opacity-60">اسلاید خالی</div>
            )}
          </div>
          <input
            type="text"
            value={current.notes}
            onChange={(e) => updateCurrent({ notes: e.target.value })}
            placeholder="Speaker Notes (یادداشت ارائه‌دهنده)..."
            className="mx-auto w-full max-w-3xl rounded border border-slate-300 bg-white px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-950"
          />
        </div>
      </div>

      {/* Status Bar */}
      <div className="flex items-center justify-between bg-[#D24726] px-3 py-1 text-[10px] text-orange-100">
        <span>Slide {toPersianDigits(activeIdx + 1)} of {toPersianDigits(slides.length)}</span>
        <span>Theme: {theme}</span>
      </div>

      {/* Fullscreen Slide Show */}
      {showMode && (
        <div className="fixed inset-0 z-[100] flex flex-col bg-slate-950/95 p-4 text-white">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold">
              Slide Show — {toPersianDigits(activeIdx + 1)} / {toPersianDigits(slides.length)}
            </span>
            <button type="button" onClick={() => setShowMode(false)} className="inline-flex items-center gap-1 rounded bg-white/15 px-3 py-1 text-xs font-bold">
              <X className="h-4 w-4" />
              <span>خروج</span>
            </button>
          </div>
          <div className="flex flex-1 items-center justify-center py-4">
            <div className={`flex min-h-[280px] w-full max-w-3xl flex-col justify-center rounded-xl border p-8 shadow-2xl ${THEME_CLASSES[theme]}`}>
              <h2 className="text-center text-2xl sm:text-3xl font-extrabold">{current.title}</h2>
              <p className="mt-4 whitespace-pre-line text-center text-sm sm:text-base leading-8 opacity-90">{current.body}</p>
            </div>
          </div>
          <div className="flex items-center justify-center gap-3">
            <button type="button" disabled={activeIdx <= 0} onClick={() => setActiveIdx((i) => Math.max(0, i - 1))} className="inline-flex items-center gap-1 rounded bg-white/15 px-4 py-2 text-xs font-bold disabled:opacity-40">
              <ChevronRight className="h-4 w-4" />
              <span>قبلی</span>
            </button>
            <button type="button" disabled={activeIdx >= slides.length - 1} onClick={() => setActiveIdx((i) => Math.min(slides.length - 1, i + 1))} className="inline-flex items-center gap-1 rounded bg-[#D24726] px-4 py-2 text-xs font-bold disabled:opacity-40">
              <span>بعدی</span>
              <ChevronLeft className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
