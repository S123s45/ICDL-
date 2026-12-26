import React, { useEffect, useState } from 'react';
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  BarChart3,
  Bold,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ClipboardPaste,
  Copy,
  Eraser,
  Eye,
  FileText,
  Film,
  Grid,
  Highlighter,
  ImagePlus,
  Italic,
  Layers,
  LayoutGrid,
  LayoutTemplate,
  List,
  ListOrdered,
  MessageSquare,
  MousePointer2,
  PaintBucket,
  Palette,
  Play,
  Plus,
  Replace,
  RotateCcw,
  Scissors,
  Search,
  Shapes,
  Sparkles,
  Square,
  StickyNote,
  Strikethrough,
  Table as TableIcon,
  Trash2,
  Type,
  Underline,
  Volume2,
  X,
} from 'lucide-react';
import { toPersianDigits } from '../../utils/assets';
import { OfficeBackstage, RibbonBigBtn, RibbonGroup, RibbonMiniBtn } from './RibbonChrome';
import { SimSnapshot } from './types';

type PptTab = 'home' | 'insert' | 'design' | 'transitions' | 'animations' | 'slideshow' | 'review' | 'view';
type SlideLayout = 'title' | 'title_content' | 'two_column' | 'blank';
type SlideTheme = 'light' | 'ocean' | 'sunset' | 'emerald' | 'dark';
type ViewMode = 'normal' | 'sorter' | 'notes';

interface SlideData {
  id: string;
  layout: SlideLayout;
  title: string;
  body: string;
  bodyRight: string;
  notes: string;
  transition: 'none' | 'fade' | 'slide' | 'zoom' | 'reveal' | 'shape';
  duration: string;
  animation: string;
  hasShape?: boolean;
  shapeFill?: string;
  shapeOutline?: string;
  hasTable?: boolean;
  hasSmartArt?: boolean;
  hasChart?: boolean;
  hasVideo?: boolean;
  hasAudio?: boolean;
  hasHeader?: boolean;
  hasSlideNum?: boolean;
}

const THEME_CLASSES: Record<SlideTheme, string> = {
  light: 'bg-white text-slate-900 border-slate-300',
  ocean: 'bg-gradient-to-br from-sky-800 to-indigo-900 text-white border-sky-700',
  sunset: 'bg-gradient-to-br from-orange-500 to-rose-700 text-white border-orange-400',
  emerald: 'bg-gradient-to-br from-emerald-700 to-teal-900 text-white border-emerald-600',
  dark: 'bg-slate-900 text-slate-100 border-slate-700',
};

const THEME_SWATCHES: { id: SlideTheme; label: string; bg: string }[] = [
  { id: 'light', label: 'Office', bg: 'linear-gradient(135deg,#fff 0%,#e2e8f0 100%)' },
  { id: 'ocean', label: 'Ocean', bg: 'linear-gradient(135deg,#075985 0%,#312e81 100%)' },
  { id: 'sunset', label: 'Sunset', bg: 'linear-gradient(135deg,#f97316 0%,#be123c 100%)' },
  { id: 'emerald', label: 'Emerald', bg: 'linear-gradient(135deg,#047857 0%,#134e4a 100%)' },
  { id: 'dark', label: 'Slate', bg: 'linear-gradient(135deg,#334155 0%,#0f172a 100%)' },
];

export const PowerPointSim: React.FC<{ onSnapshot: (snap: SimSnapshot) => void }> = ({ onSnapshot }) => {
  const [tab, setTab] = useState<PptTab>('home');
  const [backstageOpen, setBackstageOpen] = useState(false);
  const [slides, setSlides] = useState<SlideData[]>([
    {
      id: 'sl-1',
      layout: 'title',
      title: 'ارائه پروژه پایانی ICDL',
      body: 'نام مهارت‌جو · آکادمی هوشمند ICDL',
      bodyRight: '',
      notes: '',
      transition: 'none',
      duration: '1.0s',
      animation: 'None',
      shapeFill: '#e0f2fe',
      shapeOutline: '#0284c7',
    },
  ]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [theme, setTheme] = useState<SlideTheme>('light');
  const [showMode, setShowMode] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('normal');
  const [showNotesBar, setShowNotesBar] = useState(true);
  const [showGridlines, setShowGridlines] = useState(false);
  const [showRuler, setShowRuler] = useState(false);
  const [zoom, setZoom] = useState(100);
  const [fontName, setFontName] = useState('Calibri Light (Headings)');
  const [fontSize, setFontSize] = useState(60);
  const [slideBold, setSlideBold] = useState(false);
  const [slideItalic, setSlideItalic] = useState(false);
  const [slideUnderline, setSlideUnderline] = useState(false);
  const [slideStrike, setSlideStrike] = useState(false);
  const [slideColor, setSlideColor] = useState('');
  const [slideAlign, setSlideAlign] = useState<'right' | 'center' | 'left' | 'justify'>('center');
  const [selectedPlaceholder, setSelectedPlaceholder] = useState<'title' | 'body' | null>('title');
  const [findBoxOpen, setFindBoxOpen] = useState(false);
  const [findText, setFindText] = useState('');
  const [replaceText, setReplaceText] = useState('');
  const [comments, setComments] = useState<string[]>([]);
  const [statusMsg, setStatusMsg] = useState('Presentation1.pptx — Ready');

  // Grading metrics (preserved verbatim)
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

  const addSlide = (layout: SlideLayout = 'title_content') => {
    const next: SlideData = {
      id: `sl_${Date.now()}`,
      layout,
      title: `عنوان اسلاید ${toPersianDigits(slides.length + 1)}`,
      body: '• نکته کلیدی اول\n• نکته کلیدی دوم',
      bodyRight: 'محتوای ستون دوم',
      notes: '',
      transition: 'fade',
      duration: '1.0s',
      animation: 'Fade In',
      shapeFill: '#e0f2fe',
      shapeOutline: '#0284c7',
    };
    setSlides((prev) => [...prev, next]);
    setActiveIdx(slides.length);
    logAction('slide_added');
    setStatusMsg(`اسلاید جدید (${layout}) اضافه شد.`);
  };

  const applyTransitionToAll = () => {
    setSlides((prev) => prev.map((s) => ({ ...s, transition: current.transition, duration: current.duration })));
    setTransitionChanged(true);
    logAction('transition_all');
    setStatusMsg(`افکت ${current.transition} روی تمام اسلایدها اعمال شد.`);
  };

  const handleReplace = () => {
    if (!findText) return;
    setSlides((prev) =>
      prev.map((s) => ({
        ...s,
        title: s.title.split(findText).join(replaceText),
        body: s.body.split(findText).join(replaceText),
      })),
    );
    setTextEditedPpt(true);
    setStatusMsg(`«${findText}» با «${replaceText}» جایگزین شد.`);
    setFindBoxOpen(false);
  };

  const displayTitlePx = Math.max(18, Math.min(34, Math.round(fontSize * 0.45)));

  return (
    <div className="relative flex h-full flex-col bg-[#e6e6e6] text-slate-900 dark:bg-slate-800 dark:text-slate-100">
      {backstageOpen && (
        <OfficeBackstage
          appName="Microsoft PowerPoint"
          docName="Presentation1.pptx"
          brandColor="#D24726"
          onClose={() => setBackstageOpen(false)}
          onAction={(act) => {
            if (act === 'new') addSlide('title');
            else if (act === 'save' || act === 'saveAs') setStatusMsg('ارائه ذخیره شد (Presentation1.pptx).');
            else if (act === 'print') setStatusMsg('پیش‌نمایش چاپ اسلایدها آماده است.');
            else if (act === 'pdf') setStatusMsg('خروجی PDF آماده دانلود است.');
            setBackstageOpen(false);
          }}
        />
      )}

      {/* ==================== OFFICE ORANGE TAB BAR (LTR) ==================== */}
      <div
        dir="ltr"
        className="flex items-end gap-0.5 overflow-x-auto bg-[#D24726] px-1.5 pt-1 text-[11px] text-white select-none"
      >
        <button
          type="button"
          onClick={() => setBackstageOpen(true)}
          className="whitespace-nowrap rounded-t bg-[#b4391d] px-3.5 py-1 font-bold hover:bg-[#9c3017]"
        >
          File
        </button>
        {(
          [
            { id: 'home', label: 'Home' },
            { id: 'insert', label: 'Insert' },
            { id: 'design', label: 'Design' },
            { id: 'transitions', label: 'Transitions' },
            { id: 'animations', label: 'Animations' },
            { id: 'slideshow', label: 'Slide Show' },
            { id: 'review', label: 'Review' },
            { id: 'view', label: 'View' },
          ] as { id: PptTab; label: string }[]
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`whitespace-nowrap rounded-t px-2.5 py-1 font-semibold transition ${
              tab === t.id
                ? 'bg-[#f3f2f1] text-[#D24726] shadow-sm dark:bg-slate-900 dark:text-orange-300'
                : 'text-orange-50 hover:bg-white/10'
            }`}
          >
            {t.label}
          </button>
        ))}
        <span className="ml-auto hidden items-center gap-1 self-center pr-2 text-[10px] text-orange-100/90 md:inline-flex">
          💡 Tell me what you want to do
        </span>
      </div>

      {/* ==================== MULTI-GROUP RIBBON STRIP (LTR) ==================== */}
      <div
        dir="ltr"
        className="flex items-stretch overflow-x-auto border-b border-slate-300 bg-[#f3f2f1] px-1 py-0.5 text-[11px] shadow-sm dark:border-slate-700 dark:bg-slate-900"
      >
        {tab === 'home' && (
          <>
            <RibbonGroup label="Clipboard">
              <RibbonBigBtn
                icon={<ClipboardPaste className="h-5 w-5 text-[#D24726]" />}
                label="Paste"
                onClick={() => setStatusMsg('محتوا از Clipboard جایگذاری شد.')}
              />
              <div className="flex flex-col gap-0.5">
                <RibbonMiniBtn icon={<Scissors className="h-3 w-3" />} onClick={() => setStatusMsg('عنصر Cut شد.')} title="Cut" />
                <RibbonMiniBtn icon={<Copy className="h-3 w-3" />} onClick={() => setStatusMsg('عنصر Copy شد.')} title="Copy" />
                <RibbonMiniBtn
                  icon={<Eraser className="h-3 w-3 text-amber-600" />}
                  onClick={() => setStatusMsg('Format Painter فعال شد.')}
                  title="Format Painter"
                />
              </div>
            </RibbonGroup>

            <RibbonGroup label="Slides">
              <RibbonBigBtn
                icon={<Plus className="h-5 w-5 text-[#D24726]" />}
                label="New Slide"
                onClick={() => addSlide('title_content')}
              />
              <div className="flex flex-col gap-0.5">
                <select
                  value={current.layout}
                  onChange={(e) => {
                    updateCurrent({ layout: e.target.value as SlideLayout });
                    setLayoutChanged(true);
                    logAction('layout');
                  }}
                  className="h-5 rounded border border-slate-300 bg-white px-1 text-[10px] dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="title">Layout: Title Slide</option>
                  <option value="title_content">Layout: Title &amp; Content</option>
                  <option value="two_column">Layout: Two Content</option>
                  <option value="blank">Layout: Blank</option>
                </select>
                <RibbonMiniBtn
                  icon={<RotateCcw className="h-3 w-3" />}
                  label="Reset"
                  className="h-5 justify-start"
                  onClick={() => updateCurrent({ body: '• نکته کلیدی اول\n• نکته کلیدی دوم' })}
                />
                <RibbonMiniBtn
                  icon={<Layers className="h-3 w-3" />}
                  label="Section"
                  className="h-5 justify-start"
                  onClick={() => setStatusMsg('بخش جدید (Section) افزوده شد.')}
                />
              </div>
            </RibbonGroup>

            <RibbonGroup label="Font">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-0.5">
                  <select
                    value={fontName}
                    onChange={(e) => setFontName(e.target.value)}
                    className="h-5 w-32 rounded border border-slate-300 bg-white px-1 text-[10px] dark:border-slate-700 dark:bg-slate-950"
                  >
                    <option value="Calibri Light (Headings)">Calibri Light (Headings)</option>
                    <option value="Calibri">Calibri</option>
                    <option value="Vazirmatn">Vazirmatn</option>
                    <option value="Arial">Arial</option>
                  </select>
                  <select
                    value={fontSize}
                    onChange={(e) => setFontSize(Number(e.target.value))}
                    className="h-5 w-11 rounded border border-slate-300 bg-white px-1 text-[10px] dark:border-slate-700 dark:bg-slate-950"
                  >
                    {[18, 24, 32, 44, 60, 72].map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <RibbonMiniBtn label="A▲" className="h-5 px-1" onClick={() => setFontSize((s) => Math.min(72, s + 4))} />
                  <RibbonMiniBtn label="A▼" className="h-5 px-1" onClick={() => setFontSize((s) => Math.max(16, s - 4))} />
                  <RibbonMiniBtn
                    icon={<Eraser className="h-3 w-3" />}
                    className="h-5 px-1"
                    title="Clear All Formatting"
                    onClick={() => {
                      setSlideBold(false);
                      setSlideItalic(false);
                      setSlideUnderline(false);
                      setSlideStrike(false);
                      setSlideColor('');
                    }}
                  />
                </div>
                <div className="flex items-center gap-0.5">
                  <RibbonMiniBtn
                    icon={<Bold className="h-3 w-3" />}
                    active={slideBold}
                    className="h-5 px-1"
                    onClick={() => setSlideBold((v) => !v)}
                  />
                  <RibbonMiniBtn
                    icon={<Italic className="h-3 w-3" />}
                    active={slideItalic}
                    className="h-5 px-1"
                    onClick={() => setSlideItalic((v) => !v)}
                  />
                  <RibbonMiniBtn
                    icon={<Underline className="h-3 w-3" />}
                    active={slideUnderline}
                    className="h-5 px-1"
                    onClick={() => setSlideUnderline((v) => !v)}
                  />
                  <RibbonMiniBtn
                    icon={<Strikethrough className="h-3 w-3" />}
                    active={slideStrike}
                    className="h-5 px-1"
                    onClick={() => setSlideStrike((v) => !v)}
                  />
                  <RibbonMiniBtn
                    label="Aa"
                    className="h-5 px-1"
                    onClick={() => updateCurrent({ title: current.title.toUpperCase() })}
                  />
                  <RibbonMiniBtn
                    icon={<Highlighter className="h-3 w-3 text-amber-500" />}
                    className="h-5 px-1"
                    onClick={() => setStatusMsg('هایلایت متن تنظیم شد.')}
                  />
                  <button
                    type="button"
                    title="Font Color"
                    onClick={() => setSlideColor((c) => (c === '#D24726' ? '#1e40af' : c === '#1e40af' ? '' : '#D24726'))}
                    className="inline-flex h-5 flex-col items-center justify-center rounded px-1 hover:bg-slate-200 dark:hover:bg-slate-800"
                  >
                    <span className="text-[10px] font-bold leading-none">A</span>
                    <span className="h-0.5 w-3" style={{ backgroundColor: slideColor || '#dc2626' }} />
                  </button>
                </div>
              </div>
            </RibbonGroup>

            <RibbonGroup label="Paragraph">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-0.5">
                  <RibbonMiniBtn
                    icon={<List className="h-3 w-3" />}
                    className="h-5 px-1"
                    onClick={() => {
                      updateCurrent({ body: `${current.body}\n• مورد جدید` });
                      setTextEditedPpt(true);
                    }}
                  />
                  <RibbonMiniBtn
                    icon={<ListOrdered className="h-3 w-3" />}
                    className="h-5 px-1"
                    onClick={() => {
                      updateCurrent({ body: `1. ${current.body.replace(/\n/g, '\n2. ')}` });
                      setTextEditedPpt(true);
                    }}
                  />
                  <RibbonMiniBtn
                    icon={<LayoutTemplate className="h-3 w-3 text-emerald-700" />}
                    className="h-5 px-1"
                    title="Convert to SmartArt"
                    onClick={() => updateCurrent({ hasSmartArt: !current.hasSmartArt })}
                  />
                </div>
                <div className="flex items-center gap-0.5">
                  <RibbonMiniBtn
                    icon={<AlignLeft className="h-3 w-3" />}
                    active={slideAlign === 'left'}
                    className="h-5 px-1"
                    onClick={() => setSlideAlign('left')}
                  />
                  <RibbonMiniBtn
                    icon={<AlignCenter className="h-3 w-3" />}
                    active={slideAlign === 'center'}
                    className="h-5 px-1"
                    onClick={() => setSlideAlign('center')}
                  />
                  <RibbonMiniBtn
                    icon={<AlignRight className="h-3 w-3" />}
                    active={slideAlign === 'right'}
                    className="h-5 px-1"
                    onClick={() => setSlideAlign('right')}
                  />
                  <RibbonMiniBtn
                    icon={<AlignJustify className="h-3 w-3" />}
                    active={slideAlign === 'justify'}
                    className="h-5 px-1"
                    onClick={() => setSlideAlign('justify')}
                  />
                </div>
              </div>
            </RibbonGroup>

            <RibbonGroup label="Drawing">
              <div className="grid grid-cols-4 gap-0.5 rounded border border-slate-300 bg-white p-0.5 dark:border-slate-700 dark:bg-slate-950">
                {['↗', '□', '○', '△', '◇', '★', '→', '⬭'].map((glyph) => (
                  <button
                    key={glyph}
                    type="button"
                    onClick={() => {
                      updateCurrent({ hasShape: true });
                      setStatusMsg(`شکل هندسی (${glyph}) درج شد.`);
                    }}
                    className="flex h-5 w-5 items-center justify-center rounded text-[10px] hover:bg-orange-100 dark:hover:bg-slate-800"
                    title="Insert Shape"
                  >
                    {glyph}
                  </button>
                ))}
              </div>
              <RibbonBigBtn
                icon={<Layers className="h-4 w-4 text-amber-600" />}
                label="Arrange"
                onClick={() => setStatusMsg('ترتیب لایه‌ها (Bring to Front) تنظیم شد.')}
              />
              <RibbonBigBtn
                icon={<Palette className="h-4 w-4 text-[#D24726]" />}
                label="Quick Styles"
                onClick={() => {
                  setTheme((th) => (th === 'light' ? 'ocean' : th === 'ocean' ? 'sunset' : 'light'));
                  setThemeChanged(true);
                  logAction('theme');
                }}
              />
              <div className="flex flex-col gap-0.5">
                <RibbonMiniBtn
                  icon={<PaintBucket className="h-3 w-3 text-sky-600" />}
                  label="Shape Fill"
                  className="h-4 px-1 text-[9px]"
                  onClick={() => {
                    updateCurrent({
                      hasShape: true,
                      shapeFill: current.shapeFill === '#fef3c7' ? '#e0f2fe' : '#fef3c7',
                    });
                    setStatusMsg('رنگ داخل شکل (Shape Fill) تغییر کرد.');
                  }}
                />
                <RibbonMiniBtn
                  icon={<Square className="h-3 w-3 text-slate-600" />}
                  label="Shape Outline"
                  className="h-4 px-1 text-[9px]"
                  onClick={() => {
                    updateCurrent({
                      hasShape: true,
                      shapeOutline: current.shapeOutline === '#D24726' ? '#0284c7' : '#D24726',
                    });
                    setStatusMsg('خط دور شکل (Shape Outline) تغییر کرد.');
                  }}
                />
                <RibbonMiniBtn
                  icon={<Sparkles className="h-3 w-3 text-indigo-600" />}
                  label="Shape Effects"
                  className="h-4 px-1 text-[9px]"
                  onClick={() => setStatusMsg('سایه و افکت سه‌بعدی شکل اعمال شد.')}
                />
              </div>
            </RibbonGroup>

            <RibbonGroup label="Editing" last>
              <div className="flex flex-col gap-0.5">
                <RibbonMiniBtn
                  icon={<Search className="h-3 w-3" />}
                  label="Find"
                  className="h-4 justify-start text-[9px]"
                  onClick={() => setFindBoxOpen(true)}
                />
                <RibbonMiniBtn
                  icon={<Replace className="h-3 w-3" />}
                  label="Replace"
                  className="h-4 justify-start text-[9px]"
                  onClick={() => setFindBoxOpen(true)}
                />
                <RibbonMiniBtn
                  icon={<MousePointer2 className="h-3 w-3" />}
                  label="Select"
                  className="h-4 justify-start text-[9px]"
                  onClick={() => setSelectedPlaceholder('title')}
                />
              </div>
            </RibbonGroup>
          </>
        )}

        {tab === 'insert' && (
          <>
            <RibbonGroup label="Slides">
              <RibbonBigBtn
                icon={<Plus className="h-5 w-5 text-[#D24726]" />}
                label="New Slide"
                onClick={() => addSlide('title_content')}
              />
            </RibbonGroup>
            <RibbonGroup label="Tables">
              <RibbonBigBtn
                icon={<TableIcon className="h-5 w-5 text-[#D24726]" />}
                label="Table"
                active={current.hasTable}
                onClick={() => updateCurrent({ hasTable: !current.hasTable })}
              />
            </RibbonGroup>
            <RibbonGroup label="Images">
              <RibbonBigBtn
                icon={<ImagePlus className="h-5 w-5 text-emerald-700" />}
                label="Pictures"
                onClick={() => {
                  updateCurrent({ body: `${current.body}\n[🖼️ تصویر درج شد]` });
                  setTextEditedPpt(true);
                }}
              />
            </RibbonGroup>
            <RibbonGroup label="Illustrations">
              <RibbonBigBtn
                icon={<Shapes className="h-5 w-5 text-indigo-600" />}
                label="Shapes"
                active={current.hasShape}
                onClick={() => updateCurrent({ hasShape: !current.hasShape })}
              />
              <RibbonBigBtn
                icon={<LayoutTemplate className="h-5 w-5 text-sky-700" />}
                label="SmartArt"
                active={current.hasSmartArt}
                onClick={() => updateCurrent({ hasSmartArt: !current.hasSmartArt })}
              />
              <RibbonBigBtn
                icon={<BarChart3 className="h-5 w-5 text-amber-600" />}
                label="Chart"
                active={current.hasChart}
                onClick={() => updateCurrent({ hasChart: !current.hasChart })}
              />
            </RibbonGroup>
            <RibbonGroup label="Text">
              <RibbonBigBtn
                icon={<Type className="h-5 w-5 text-slate-700" />}
                label="Text Box"
                onClick={() => {
                  updateCurrent({ body: `${current.body}\n• کادر متن جدید` });
                  setTextEditedPpt(true);
                }}
              />
              <RibbonBigBtn
                icon={<FileText className="h-5 w-5 text-slate-600" />}
                label="Header & Footer"
                active={current.hasHeader}
                onClick={() => updateCurrent({ hasHeader: !current.hasHeader })}
              />
              <RibbonBigBtn
                icon={<Sparkles className="h-5 w-5 text-orange-600" />}
                label="WordArt"
                onClick={() => {
                  updateCurrent({ title: `✨ ${current.title}` });
                  setTextEditedPpt(true);
                }}
              />
              <RibbonBigBtn
                icon={<FileText className="h-5 w-5 text-[#D24726]" />}
                label="Slide No."
                active={current.hasSlideNum}
                onClick={() => updateCurrent({ hasSlideNum: !current.hasSlideNum })}
              />
            </RibbonGroup>
            <RibbonGroup label="Media" last>
              <RibbonBigBtn
                icon={<Film className="h-5 w-5 text-violet-600" />}
                label="Video"
                active={current.hasVideo}
                onClick={() => {
                  updateCurrent({ hasVideo: !current.hasVideo });
                  setStatusMsg('ویدیو درون اسلاید درج شد.');
                }}
              />
              <RibbonBigBtn
                icon={<Volume2 className="h-5 w-5 text-teal-600" />}
                label="Audio"
                active={current.hasAudio}
                onClick={() => {
                  updateCurrent({ hasAudio: !current.hasAudio });
                  setStatusMsg('فایل صوتی درون اسلاید درج شد.');
                }}
              />
            </RibbonGroup>
          </>
        )}

        {tab === 'design' && (
          <RibbonGroup label="Themes Gallery" last>
            <div className="flex items-center gap-1.5 py-0.5">
              {THEME_SWATCHES.map((sw) => (
                <button
                  key={sw.id}
                  type="button"
                  onClick={() => {
                    setTheme(sw.id);
                    setThemeChanged(true);
                    logAction('theme');
                  }}
                  className={`flex flex-col items-center rounded border p-1 transition ${
                    theme === sw.id ? 'border-[#D24726] ring-2 ring-orange-300' : 'border-slate-300 hover:border-slate-500'
                  }`}
                >
                  <span className="h-8 w-14 rounded-sm border border-black/15" style={{ background: sw.bg }} />
                  <span className="mt-0.5 text-[9px] font-semibold">{sw.label}</span>
                </button>
              ))}
            </div>
          </RibbonGroup>
        )}

        {tab === 'transitions' && (
          <>
            <RibbonGroup label="Transition to This Slide">
              {(['none', 'fade', 'slide', 'zoom', 'reveal', 'shape'] as SlideData['transition'][]).map((tr) => (
                <RibbonBigBtn
                  key={tr}
                  label={tr.charAt(0).toUpperCase() + tr.slice(1)}
                  active={current.transition === tr}
                  icon={<Sparkles className="h-4 w-4 text-[#D24726]" />}
                  onClick={() => {
                    updateCurrent({ transition: tr });
                    setTransitionChanged(true);
                    logAction('transition');
                  }}
                />
              ))}
            </RibbonGroup>
            <RibbonGroup label="Timing" last>
              <div className="flex items-center gap-2 px-1 text-[10px]">
                <div className="flex flex-col gap-0.5">
                  <label className="font-semibold">Duration:</label>
                  <select
                    value={current.duration}
                    onChange={(e) => {
                      updateCurrent({ duration: e.target.value });
                      setTransitionChanged(true);
                    }}
                    className="h-6 rounded border border-slate-300 bg-white px-1 dark:border-slate-700 dark:bg-slate-950"
                  >
                    <option value="0.5s">0.50 s</option>
                    <option value="1.0s">1.00 s</option>
                    <option value="1.5s">1.50 s</option>
                    <option value="2.0s">2.00 s</option>
                  </select>
                </div>
                <RibbonBigBtn
                  icon={<Layers className="h-4 w-4 text-[#D24726]" />}
                  label="Apply To All"
                  onClick={applyTransitionToAll}
                />
              </div>
            </RibbonGroup>
          </>
        )}

        {tab === 'animations' && (
          <RibbonGroup label="Animation Gallery (Entrance)" last>
            {['None', 'Appear', 'Fade In', 'Fly In', 'Zoom', 'Float In'].map((anim) => (
              <RibbonBigBtn
                key={anim}
                label={anim}
                active={current.animation === anim}
                icon={<Sparkles className="h-4 w-4 text-emerald-600" />}
                onClick={() => {
                  updateCurrent({ animation: anim });
                  setTransitionChanged(true);
                  logAction('animation');
                }}
              />
            ))}
          </RibbonGroup>
        )}

        {tab === 'slideshow' && (
          <RibbonGroup label="Start Slide Show" last>
            <RibbonBigBtn
              icon={<Play className="h-5 w-5 text-emerald-700" />}
              label="From Beginning"
              subLabel="F5"
              onClick={() => {
                setActiveIdx(0);
                setShowMode(true);
                setSlideShowStarted(true);
                logAction('slideshow');
              }}
            />
            <RibbonBigBtn
              icon={<Play className="h-5 w-5 text-[#D24726]" />}
              label="From Current"
              subLabel="Shift+F5"
              onClick={() => {
                setShowMode(true);
                setSlideShowStarted(true);
                logAction('slideshow');
              }}
            />
          </RibbonGroup>
        )}

        {tab === 'review' && (
          <>
            <RibbonGroup label="Proofing">
              <RibbonBigBtn
                icon={<BookOpen className="h-5 w-5 text-sky-700" />}
                label="Spelling"
                onClick={() => setStatusMsg('بررسی املایی تمام اسلایدها انجام شد: خطایی یافت نشد.')}
              />
            </RibbonGroup>
            <RibbonGroup label="Comments" last>
              <RibbonBigBtn
                icon={<MessageSquare className="h-5 w-5 text-[#D24726]" />}
                label="New Comment"
                onClick={() => {
                  setComments((c) => [...c, `یادداشت روی اسلاید ${toPersianDigits(activeIdx + 1)}`]);
                  setStatusMsg('نظر (Comment) جدید به اسلاید افزوده شد.');
                }}
              />
              <RibbonBigBtn
                icon={<Eye className="h-5 w-5 text-slate-600" />}
                label={`Show (${comments.length})`}
                onClick={() => setStatusMsg(comments.length ? comments[comments.length - 1] : 'هنوز نظری ثبت نشده.')}
              />
            </RibbonGroup>
          </>
        )}

        {tab === 'view' && (
          <>
            <RibbonGroup label="Presentation Views">
              <RibbonBigBtn
                icon={<FileText className="h-5 w-5 text-[#D24726]" />}
                label="Normal"
                active={viewMode === 'normal'}
                onClick={() => setViewMode('normal')}
              />
              <RibbonBigBtn
                icon={<LayoutGrid className="h-5 w-5 text-slate-700" />}
                label="Slide Sorter"
                active={viewMode === 'sorter'}
                onClick={() => setViewMode('sorter')}
              />
              <RibbonBigBtn
                icon={<StickyNote className="h-5 w-5 text-amber-600" />}
                label="Notes Page"
                active={viewMode === 'notes'}
                onClick={() => setViewMode('notes')}
              />
            </RibbonGroup>
            <RibbonGroup label="Show" last>
              <div className="flex flex-col justify-center gap-1 px-1 text-[10px]">
                <label className="flex items-center gap-1.5">
                  <input type="checkbox" checked={showRuler} onChange={(e) => setShowRuler(e.target.checked)} />
                  <span>Ruler</span>
                </label>
                <label className="flex items-center gap-1.5">
                  <input type="checkbox" checked={showGridlines} onChange={(e) => setShowGridlines(e.target.checked)} />
                  <span>Gridlines</span>
                </label>
                <label className="flex items-center gap-1.5">
                  <input type="checkbox" checked={showNotesBar} onChange={(e) => setShowNotesBar(e.target.checked)} />
                  <span>Notes</span>
                </label>
              </div>
            </RibbonGroup>
          </>
        )}
      </div>

      {/* Find & Replace inline bar */}
      {findBoxOpen && (
        <div
          dir="ltr"
          className="flex flex-wrap items-center gap-1.5 border-b border-orange-300 bg-orange-50 px-3 py-1 text-[11px] dark:bg-slate-900"
        >
          <span className="font-bold text-[#D24726]">Find &amp; Replace:</span>
          <input
            type="text"
            value={findText}
            onChange={(e) => setFindText(e.target.value)}
            placeholder="Find what..."
            className="rounded border border-slate-300 bg-white px-2 py-0.5 text-[11px] dark:bg-slate-950"
          />
          <input
            type="text"
            value={replaceText}
            onChange={(e) => setReplaceText(e.target.value)}
            placeholder="Replace with..."
            className="rounded border border-slate-300 bg-white px-2 py-0.5 text-[11px] dark:bg-slate-950"
          />
          <button type="button" onClick={handleReplace} className="rounded bg-[#D24726] px-2.5 py-0.5 font-bold text-white">
            Replace All
          </button>
          <button type="button" onClick={() => setFindBoxOpen(false)} className="ml-auto rounded p-0.5 hover:bg-orange-200">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* ==================== MAIN SPLIT (Screenshot Layout) ==================== */}
      {viewMode === 'sorter' ? (
        <div className="grid flex-1 grid-cols-2 gap-4 overflow-auto bg-[#e6e6e6] p-5 sm:grid-cols-3 md:grid-cols-4 dark:bg-slate-800">
          {slides.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setActiveIdx(idx);
                setViewMode('normal');
              }}
              className={`flex aspect-video flex-col items-center justify-center rounded border-2 p-2 text-center shadow transition ${
                idx === activeIdx ? 'border-[#D24726] ring-2 ring-orange-300' : 'border-slate-300'
              } ${THEME_CLASSES[theme]}`}
            >
              <span className="text-[10px] font-extrabold">{s.title || 'Slide'}</span>
              <span className="mt-1 text-[8px] opacity-70">Slide {toPersianDigits(idx + 1)}</span>
            </button>
          ))}
        </div>
      ) : (
        <div dir="ltr" className="flex flex-1 overflow-hidden">
          {/* Left Orange-Bordered Thumbnail Strip */}
          <div className="hidden w-36 shrink-0 flex-col gap-2 overflow-y-auto border-r border-slate-300 bg-[#f0f0f0] p-2 sm:flex dark:border-slate-700 dark:bg-slate-900">
            {slides.map((s, idx) => (
              <div
                key={s.id}
                onClick={() => setActiveIdx(idx)}
                className="group flex cursor-pointer items-start gap-1.5"
              >
                <span
                  className={`w-3 text-right text-[10px] font-bold ${
                    idx === activeIdx ? 'text-[#D24726]' : 'text-slate-500'
                  }`}
                >
                  {idx + 1}
                </span>
                <div
                  className={`relative flex aspect-video flex-1 flex-col justify-center overflow-hidden border-2 p-1 text-center transition ${
                    idx === activeIdx
                      ? 'border-[#D24726] shadow-sm'
                      : 'border-slate-300 group-hover:border-orange-300'
                  } ${THEME_CLASSES[theme]}`}
                >
                  <div className="truncate text-[8px] font-bold">{s.title}</div>
                  {slides.length > 1 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSlides((prev) => prev.filter((_, i) => i !== idx));
                        setActiveIdx(Math.max(0, activeIdx - 1));
                      }}
                      className="absolute top-0.5 right-0.5 hidden rounded bg-rose-600 p-0.5 text-white group-hover:block"
                      title="Delete slide"
                    >
                      <Trash2 className="h-2.5 w-2.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Center Slide Stage + Notes Bar */}
          <div className="flex flex-1 flex-col overflow-hidden">
            {showRuler && (
              <div className="flex h-4 items-center justify-center border-b border-slate-300 bg-white px-4 font-mono-code text-[8px] text-slate-400">
                {Array.from({ length: 13 }, (_, i) => i - 6).map((n) => (
                  <span key={n} className="w-8 text-center">
                    {Math.abs(n)}
                  </span>
                ))}
              </div>
            )}

            <div
              dir="rtl"
              className="flex flex-1 items-center justify-center overflow-auto bg-[#e6e6e6] p-4 dark:bg-slate-800"
              style={
                showGridlines
                  ? {
                      backgroundImage: 'radial-gradient(#94a3b8 0.7px, transparent 0.7px)',
                      backgroundSize: '14px 14px',
                    }
                  : undefined
              }
            >
              <div
                style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'center center' }}
                className={`relative flex aspect-video w-full max-w-[680px] flex-col justify-center border p-6 shadow-md transition ${THEME_CLASSES[theme]}`}
              >
                {current.hasHeader && (
                  <div className="mb-2 text-center text-[10px] opacity-75">آکادمی هوشمند ICDL — ارائه رسمی</div>
                )}

                {current.layout !== 'blank' && (
                  <div
                    onClick={() => setSelectedPlaceholder('title')}
                    className={`relative p-2 transition ${
                      selectedPlaceholder === 'title'
                        ? 'border border-dashed border-slate-500'
                        : 'border border-dashed border-slate-300/80 hover:border-slate-400'
                    }`}
                  >
                    {selectedPlaceholder === 'title' && (
                      <>
                        <span className="pointer-events-none absolute -top-5 left-1/2 flex h-4 w-4 -translate-x-1/2 items-center justify-center rounded-full border border-slate-400 bg-white text-[9px] text-slate-600">
                          ↻
                        </span>
                        <span className="pointer-events-none absolute -top-1 -left-1 h-2 w-2 rounded-full border border-slate-500 bg-white" />
                        <span className="pointer-events-none absolute -top-1 -right-1 h-2 w-2 rounded-full border border-slate-500 bg-white" />
                        <span className="pointer-events-none absolute -bottom-1 -left-1 h-2 w-2 rounded-full border border-slate-500 bg-white" />
                        <span className="pointer-events-none absolute -bottom-1 -right-1 h-2 w-2 rounded-full border border-slate-500 bg-white" />
                      </>
                    )}
                    <input
                      type="text"
                      value={current.title}
                      placeholder="Click to add title"
                      onFocus={() => setSelectedPlaceholder('title')}
                      onChange={(e) => {
                        updateCurrent({ title: e.target.value });
                        setTextEditedPpt(true);
                      }}
                      style={{
                        fontFamily: fontName,
                        fontSize: `${displayTitlePx}px`,
                        fontWeight: slideBold ? 800 : 600,
                        fontStyle: slideItalic ? 'italic' : 'normal',
                        textDecoration: slideUnderline
                          ? 'underline'
                          : slideStrike
                            ? 'line-through'
                            : 'none',
                        color: slideColor || undefined,
                        textAlign: slideAlign,
                      }}
                      className="w-full bg-transparent placeholder:text-slate-400 focus:outline-none"
                    />
                  </div>
                )}

                {current.layout === 'two_column' ? (
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    <textarea
                      rows={4}
                      value={current.body}
                      placeholder="Click to add text"
                      onChange={(e) => {
                        updateCurrent({ body: e.target.value });
                        setTextEditedPpt(true);
                      }}
                      className="border border-dashed border-slate-300 bg-transparent p-2 text-xs focus:border-slate-500 focus:outline-none"
                    />
                    <textarea
                      rows={4}
                      value={current.bodyRight}
                      placeholder="Click to add text"
                      onChange={(e) => {
                        updateCurrent({ bodyRight: e.target.value });
                        setTextEditedPpt(true);
                      }}
                      className="border border-dashed border-slate-300 bg-transparent p-2 text-xs focus:border-slate-500 focus:outline-none"
                    />
                  </div>
                ) : current.layout !== 'blank' ? (
                  <div
                    onClick={() => setSelectedPlaceholder('body')}
                    className={`mt-1 p-2 transition ${
                      selectedPlaceholder === 'body'
                        ? 'border border-dashed border-slate-500'
                        : 'border border-dashed border-slate-300/80 hover:border-slate-400'
                    }`}
                  >
                    <textarea
                      rows={3}
                      value={current.body}
                      placeholder="Click to add subtitle"
                      onFocus={() => setSelectedPlaceholder('body')}
                      onChange={(e) => {
                        updateCurrent({ body: e.target.value });
                        setTextEditedPpt(true);
                      }}
                      style={{
                        textAlign: slideAlign,
                        fontStyle: slideItalic ? 'italic' : 'normal',
                      }}
                      className="w-full resize-none bg-transparent text-sm leading-6 placeholder:text-slate-400 focus:outline-none"
                    />
                  </div>
                ) : (
                  <div className="text-center text-xs opacity-60">اسلاید خالی</div>
                )}

                {/* Inserted visual objects */}
                <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
                  {current.hasShape && (
                    <div
                      style={{
                        backgroundColor: current.shapeFill || '#e0f2fe',
                        borderColor: current.shapeOutline || '#0284c7',
                      }}
                      className="inline-flex items-center gap-1 rounded border-2 px-3 py-1 text-[10px] font-bold text-slate-900"
                    >
                      ◆ شکل هندسی (Shape)
                    </div>
                  )}
                  {current.hasSmartArt && (
                    <div className="flex items-center gap-1 text-[10px] font-bold">
                      <span className="rounded bg-sky-500/25 px-2 py-0.5">گام ۱</span>
                      <span>→</span>
                      <span className="rounded bg-sky-500/25 px-2 py-0.5">گام ۲</span>
                      <span>→</span>
                      <span className="rounded bg-sky-500/25 px-2 py-0.5">نتیجه</span>
                    </div>
                  )}
                  {current.hasChart && (
                    <div className="flex h-10 w-36 items-end gap-1 rounded bg-black/10 p-1">
                      {[35, 70, 50, 95].map((h, i) => (
                        <div key={i} className="flex-1 rounded-t bg-amber-400" style={{ height: `${h}%` }} />
                      ))}
                    </div>
                  )}
                  {current.hasVideo && (
                    <div className="inline-flex items-center gap-1 rounded bg-violet-600/90 px-2.5 py-1 text-[10px] font-bold text-white">
                      <Film className="h-3 w-3" /> Video.mp4
                    </div>
                  )}
                  {current.hasAudio && (
                    <div className="inline-flex items-center gap-1 rounded bg-teal-600/90 px-2.5 py-1 text-[10px] font-bold text-white">
                      <Volume2 className="h-3 w-3" /> Audio.mp3
                    </div>
                  )}
                </div>

                {current.hasTable && (
                  <table className="mx-auto mt-2 w-full max-w-xs border-collapse text-[10px]">
                    <tbody>
                      <tr>
                        <td className="border border-current/30 px-2 py-0.5 font-bold">عنوان</td>
                        <td className="border border-current/30 px-2 py-0.5 font-bold">مقدار</td>
                      </tr>
                      <tr>
                        <td className="border border-current/30 px-2 py-0.5">بخش اول</td>
                        <td className="border border-current/30 px-2 py-0.5">۸۵٪</td>
                      </tr>
                    </tbody>
                  </table>
                )}

                {current.hasSlideNum && (
                  <span className="absolute bottom-2 left-3 text-[10px] opacity-75">
                    {toPersianDigits(activeIdx + 1)}
                  </span>
                )}
              </div>
            </div>

            {/* Bottom "Click to add notes" bar */}
            {(showNotesBar || viewMode === 'notes') && (
              <div
                dir="ltr"
                className={`border-t border-slate-300 bg-white px-3 py-1 dark:border-slate-700 dark:bg-slate-900 ${
                  viewMode === 'notes' ? 'h-24' : 'h-8'
                }`}
              >
                <textarea
                  value={current.notes}
                  onChange={(e) => updateCurrent({ notes: e.target.value })}
                  placeholder="Click to add notes"
                  className="h-full w-full resize-none bg-transparent text-[11px] text-slate-700 placeholder:text-slate-400 focus:outline-none dark:text-slate-200"
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== DESKTOP STATUS BAR (Screenshot Match) ==================== */}
      <div
        dir="ltr"
        className="flex items-center justify-between border-t border-slate-300 bg-[#f3f2f1] px-2.5 py-0.5 text-[10px] text-slate-700 select-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
      >
        <div className="flex items-center gap-3">
          <span className="font-medium">
            Slide {activeIdx + 1} of {slides.length}
          </span>
          <span className="hidden text-slate-500 sm:inline">English (United States)</span>
          <span className="hidden truncate text-slate-500 md:inline">· {statusMsg}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowNotesBar((v) => !v)}
            className={`hidden items-center gap-1 rounded px-1.5 py-0.5 sm:inline-flex ${
              showNotesBar ? 'bg-slate-200 font-semibold dark:bg-slate-800' : 'hover:bg-slate-200'
            }`}
          >
            <StickyNote className="h-3 w-3" />
            Notes
          </button>
          <button
            type="button"
            onClick={() => setViewMode('normal')}
            title="Normal View"
            className={`rounded p-0.5 ${viewMode === 'normal' ? 'bg-slate-300 dark:bg-slate-700' : 'hover:bg-slate-200'}`}
          >
            <FileText className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode('sorter')}
            title="Slide Sorter"
            className={`rounded p-0.5 ${viewMode === 'sorter' ? 'bg-slate-300 dark:bg-slate-700' : 'hover:bg-slate-200'}`}
          >
            <Grid className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={() => {
              setShowMode(true);
              setSlideShowStarted(true);
              logAction('slideshow');
            }}
            title="Slide Show (F5)"
            className="rounded p-0.5 hover:bg-slate-200"
          >
            <Play className="h-3 w-3 text-[#D24726]" />
          </button>
          <div className="flex items-center gap-1 pl-1">
            <button type="button" onClick={() => setZoom((z) => Math.max(60, z - 10))} className="px-0.5 font-bold">
              −
            </button>
            <input
              type="range"
              min={60}
              max={130}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="h-1 w-16 accent-[#D24726]"
            />
            <button type="button" onClick={() => setZoom((z) => Math.min(130, z + 10))} className="px-0.5 font-bold">
              +
            </button>
            <span className="w-8 text-right font-mono-code">{zoom}%</span>
          </div>
        </div>
      </div>

      {/* Fullscreen Slide Show */}
      {showMode && (
        <div className="fixed inset-0 z-[100] flex flex-col bg-slate-950/95 p-4 text-white">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold">
              Slide Show — {toPersianDigits(activeIdx + 1)} / {toPersianDigits(slides.length)}
            </span>
            <button
              type="button"
              onClick={() => setShowMode(false)}
              className="inline-flex items-center gap-1 rounded bg-white/15 px-3 py-1 text-xs font-bold"
            >
              <X className="h-4 w-4" />
              <span>خروج (Esc)</span>
            </button>
          </div>
          <div className="flex flex-1 items-center justify-center py-4">
            <div className={`flex min-h-[280px] w-full max-w-3xl flex-col justify-center rounded-xl border p-8 shadow-2xl ${THEME_CLASSES[theme]}`}>
              <h2 className="text-center text-2xl font-extrabold sm:text-3xl">{current.title}</h2>
              <p className="mt-4 whitespace-pre-line text-center text-sm leading-8 opacity-90 sm:text-base">{current.body}</p>
            </div>
          </div>
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              disabled={activeIdx <= 0}
              onClick={() => setActiveIdx((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1 rounded bg-white/15 px-4 py-2 text-xs font-bold disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
              <span>قبلی</span>
            </button>
            <button
              type="button"
              disabled={activeIdx >= slides.length - 1}
              onClick={() => setActiveIdx((i) => Math.min(slides.length - 1, i + 1))}
              className="inline-flex items-center gap-1 rounded bg-[#D24726] px-4 py-2 text-xs font-bold disabled:opacity-40"
            >
              <span>بعدی</span>
              <ChevronLeft className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
