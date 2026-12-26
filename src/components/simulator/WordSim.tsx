import React, { useEffect, useState } from 'react';
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  BarChart3,
  Bold,
  Bookmark,
  BookOpen,
  Calendar,
  Camera,
  ClipboardPaste,
  Columns2,
  Copy,
  FilePlus2,
  FileText,
  Heading,
  Highlighter,
  ImagePlus,
  IndentDecrease,
  IndentIncrease,
  Italic,
  LayoutGrid,
  Link2,
  List,
  ListOrdered,
  Mail,
  MessageSquare,
  Paintbrush,
  PaintBucket,
  Replace,
  Scissors,
  Search,
  Shapes,
  Smile,
  SpellCheck,
  Strikethrough,
  Subscript,
  Superscript,
  Table as TableIcon,
  Type,
  Underline,
} from 'lucide-react';
import { toPersianDigits } from '../../utils/assets';
import { OfficeBackstage, RibbonBigBtn, RibbonGroup, RibbonMiniBtn } from './RibbonChrome';
import { SimSnapshot } from './types';

type RibbonTab = 'home' | 'insert' | 'design' | 'layout' | 'references' | 'mailings' | 'review' | 'view';

export const WordSim: React.FC<{ onSnapshot: (snap: SimSnapshot) => void }> = ({ onSnapshot }) => {
  const [ribbon, setRibbon] = useState<RibbonTab>('home');
  const [backstageOpen, setBackstageOpen] = useState(false);

  const [titleText, setTitleText] = useState('گزارش آموزشی مهارت‌های ICDL');
  const [bodyText, setBodyText] = useState(
    'این سند در محیط شبیه‌ساز دسکتاپ Microsoft Word ایجاد شده است. می‌توانید مستقیماً روی صفحه A4 تایپ کنید و از تمام تب‌های نوار ابزار Ribbon بالای صفحه استفاده نمایید.'
  );
  const [fontFamily, setFontFamily] = useState('Calibri');
  const [fontSize, setFontSize] = useState<number>(14);
  const [textColor, setTextColor] = useState('#1e293b');
  const [highlightColor, setHighlightColor] = useState('');
  const [paraShading, setParaShading] = useState('');
  const [paraBorder, setParaBorder] = useState(false);
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [isUnderline, setIsUnderline] = useState(false);
  const [isStrike, setIsStrike] = useState(false);
  const [subSup, setSubSup] = useState<'none' | 'sub' | 'sup'>('none');
  const [listMode, setListMode] = useState<'none' | 'bullet' | 'number' | 'multi'>('none');
  const [indentLevel, setIndentLevel] = useState(0);
  const [lineSpacing, setLineSpacing] = useState<'1.5' | '1.8' | '2.2'>('1.8');
  const [alignment, setAlignment] = useState<'right' | 'center' | 'left' | 'justify'>('right');
  const [isRtl, setIsRtl] = useState(true);
  const [activeStyle, setActiveStyle] = useState<'Normal' | 'No Spacing' | 'Heading 1' | 'Heading 2' | 'Title' | 'Subtitle'>('Normal');
  const [formatPainter, setFormatPainter] = useState(false);
  const [clipboardText, setClipboardText] = useState('');

  // Insert / Design / Layout / View state
  const [showTablePicker, setShowTablePicker] = useState(false);
  const [tableHover, setTableHover] = useState<{ r: number; c: number }>({ r: 3, c: 3 });
  const [tableDims, setTableDims] = useState<{ r: number; c: number } | null>(null);
  const [hasImage, setHasImage] = useState(false);
  const [hasShape, setHasShape] = useState(false);
  const [hasSmartArt, setHasSmartArt] = useState(false);
  const [hasChart, setHasChart] = useState(false);
  const [hasHeader, setHasHeader] = useState(false);
  const [hasFooter, setHasFooter] = useState(false);
  const [hasPageNumber, setHasPageNumber] = useState(false);
  const [wordArtText, setWordArtText] = useState('');
  const [textBoxText, setTextBoxText] = useState('');
  const [watermark, setWatermark] = useState('');
  const [pageBorder, setPageBorder] = useState(false);
  const [margin, setMargin] = useState<'normal' | 'narrow' | 'wide'>('normal');
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('portrait');
  const [paperSize, setPaperSize] = useState<'A4' | 'A5'>('A4');
  const [columns, setColumns] = useState<1 | 2>(1);
  const [pageTint, setPageTint] = useState<'#ffffff' | '#f0f9ff' | '#fefce8' | '#f8fafc'>('#ffffff');
  const [trackChanges, setTrackChanges] = useState(false);
  const [showRuler, setShowRuler] = useState(true);
  const [showGridlines, setShowGridlines] = useState(false);
  const [readMode, setReadMode] = useState(false);
  const [zoom, setZoom] = useState<number>(100);
  const [commentText, setCommentText] = useState('');
  const [findOpen, setFindOpen] = useState(false);
  const [findQuery, setFindQuery] = useState('');
  const [replaceQuery, setReplaceQuery] = useState('');
  const [statusMsg, setStatusMsg] = useState('Document1.docx — Ready');

  // Automated grading metrics
  const [fontChanged, setFontChanged] = useState(false);
  const [fontSizeChanged, setFontSizeChanged] = useState(false);
  const [boldItalicUnderlineUsed, setBoldItalicUnderlineUsed] = useState(false);
  const [alignmentChanged, setAlignmentChanged] = useState(false);
  const [rtlToggled, setRtlToggled] = useState(false);
  const [marginChanged, setMarginChanged] = useState(false);
  const [reviewUsed, setReviewUsed] = useState(false);
  const [textEdited, setTextEdited] = useState(false);
  const [actions, setActions] = useState<string[]>([]);

  const logAction = (t: string) => setActions((p) => (p.includes(t) ? p : [...p, t]));

  useEffect(() => {
    const onShortcut = (ev: Event) => {
      const s = (ev as CustomEvent<{ shortcut?: string }>).detail?.shortcut;
      if (s === 'Ctrl+B') {
        setIsBold((v) => !v);
        setBoldItalicUnderlineUsed(true);
        logAction('bold');
      } else if (s === 'Ctrl+S') {
        setStatusMsg('سند ذخیره شد (Document1.docx).');
        logAction('saved');
      } else if (s === 'F12') {
        setBackstageOpen(true);
        logAction('saved');
      }
    };
    window.addEventListener('icdl-sim-shortcut', onShortcut);
    return () => window.removeEventListener('icdl-sim-shortcut', onShortcut);
  }, []);

  useEffect(() => {
    onSnapshot({
      moduleId: 'word-processing',
      actions,
      metrics: {
        fontChanged,
        fontSizeChanged,
        boldItalicUnderlineUsed,
        alignmentChanged,
        rtlToggled,
        tableInserted: Boolean(tableDims),
        imageInserted: hasImage || hasShape || hasChart || hasSmartArt,
        pageNumberAdded: hasPageNumber,
        marginChanged,
        reviewUsed,
        textEdited,
      },
    });
  }, [
    actions,
    fontChanged,
    fontSizeChanged,
    boldItalicUnderlineUsed,
    alignmentChanged,
    rtlToggled,
    tableDims,
    hasImage,
    hasShape,
    hasChart,
    hasSmartArt,
    hasPageNumber,
    marginChanged,
    reviewUsed,
    textEdited,
    onSnapshot,
  ]);

  const wordCount = `${titleText} ${bodyText}`
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  const padClass = margin === 'wide' ? 'p-9 sm:p-11' : margin === 'narrow' ? 'p-3' : 'p-6 sm:p-7';
  const alignClass =
    alignment === 'center'
      ? 'text-center'
      : alignment === 'left'
      ? 'text-left'
      : alignment === 'justify'
      ? 'text-justify'
      : 'text-right';

  const applyStylePreset = (st: typeof activeStyle) => {
    setActiveStyle(st);
    setFontChanged(true);
    setFontSizeChanged(true);
    if (st === 'Title') {
      setFontSize(22); setIsBold(true); setTextColor('#1d4ed8');
    } else if (st === 'Subtitle') {
      setFontSize(15); setIsItalic(true); setTextColor('#475569');
    } else if (st === 'Heading 1') {
      setFontSize(18); setIsBold(true); setTextColor('#2B579A');
    } else if (st === 'Heading 2') {
      setFontSize(16); setIsBold(true); setTextColor('#334155');
    } else if (st === 'No Spacing') {
      setLineSpacing('1.5'); setFontSize(12); setIsBold(false);
    } else {
      setLineSpacing('1.8'); setFontSize(14); setIsBold(false); setIsItalic(false); setTextColor('#1e293b');
    }
    logAction('style');
  };

  const handleBackstageAction = (act: 'new' | 'open' | 'save' | 'saveAs' | 'print' | 'pdf' | 'close') => {
    if (act === 'new') {
      setTitleText('سند جدید'); setBodyText(''); setTableDims(null); setTextEdited(true); setStatusMsg('سند خالی جدید ایجاد شد.');
    } else if (act === 'save' || act === 'saveAs') {
      logAction('saved'); setStatusMsg(act === 'save' ? 'سند ذخیره شد (Document1.docx).' : 'سند با نام جدید ذخیره شد.');
    } else if (act === 'print') setStatusMsg('پیش‌نمایش چاپ (Print Preview) آماده شد.');
    else if (act === 'pdf') { logAction('saved'); setStatusMsg('فایل خروجی Document1.pdf ایجاد شد.'); }
    else if (act === 'open') setStatusMsg('سند نمونه ICDL_Sample.docx باز شد.');
    setBackstageOpen(false);
  };

  const rulerMarks = Array.from({ length: 19 }, (_, i) => i + 1);

  return (
    <div className="relative flex h-full flex-col bg-[#e6e7ea] text-slate-900 dark:bg-slate-800 dark:text-slate-100">
      {backstageOpen && (
        <OfficeBackstage
          appName="Microsoft Word"
          docName="Document1.docx"
          brandColor="#2B579A"
          onClose={() => setBackstageOpen(false)}
          onAction={handleBackstageAction}
        />
      )}

      {/* ==================== WORD RIBBON TAB BAR (ALL 9 TABS, LTR) ==================== */}
      <div dir="ltr" className="flex items-end gap-0.5 overflow-x-auto bg-[#2B579A] px-1.5 pt-1 text-[11px] text-white select-none">
        <button
          type="button"
          onClick={() => setBackstageOpen(true)}
          className="whitespace-nowrap rounded-t bg-[#1c3d72] px-3.5 py-1 font-bold hover:bg-[#16305c]"
        >
          File
        </button>
        {(
          [
            { id: 'home', label: 'Home' },
            { id: 'insert', label: 'Insert' },
            { id: 'design', label: 'Design' },
            { id: 'layout', label: 'Layout' },
            { id: 'references', label: 'References' },
            { id: 'mailings', label: 'Mailings' },
            { id: 'review', label: 'Review' },
            { id: 'view', label: 'View' },
          ] as { id: RibbonTab; label: string }[]
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setRibbon(t.id);
              setShowTablePicker(false);
            }}
            className={`whitespace-nowrap rounded-t px-2.5 py-1 font-semibold transition ${
              ribbon === t.id
                ? 'bg-[#f3f4f6] text-[#2B579A] shadow-sm dark:bg-slate-900 dark:text-sky-300'
                : 'text-blue-100 hover:bg-white/10'
            }`}
          >
            {t.label}
          </button>
        ))}
        <span className="ml-auto hidden truncate pr-2 pb-1 text-[10px] text-blue-200/85 md:inline">
          💡 Tell me what you want to do...
        </span>
      </div>

      {/* ==================== MULTI-GROUP RIBBON STRIP (LTR) ==================== */}
      <div
        dir="ltr"
        className="flex items-stretch overflow-x-auto border-b border-slate-300 bg-[#f3f4f6] px-1 py-0.5 text-[11px] shadow-sm dark:border-slate-700 dark:bg-slate-900"
      >
        {ribbon === 'home' && (
          <>
            <RibbonGroup label="Clipboard">
              <RibbonBigBtn
                icon={<ClipboardPaste className="h-5 w-5 text-[#2B579A]" />}
                label="Paste"
                onClick={() => {
                  if (clipboardText) { setBodyText((t) => `${t} ${clipboardText}`); setTextEdited(true); }
                  setStatusMsg(clipboardText ? 'متن از Clipboard درج شد.' : 'کلیپ‌بورد خالی است.');
                }}
              />
              <div className="flex flex-col gap-0.5">
                <RibbonMiniBtn icon={<Scissors className="h-3 w-3 text-slate-600" />} label="Cut" onClick={() => setClipboardText(bodyText.slice(0, 24))} />
                <RibbonMiniBtn icon={<Copy className="h-3 w-3 text-slate-600" />} label="Copy" onClick={() => setClipboardText(titleText || bodyText.slice(0, 24))} />
                <RibbonMiniBtn icon={<Paintbrush className="h-3 w-3 text-amber-600" />} label="Format Painter" active={formatPainter} onClick={() => setFormatPainter((v) => !v)} />
              </div>
            </RibbonGroup>

            <RibbonGroup label="Font">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-1">
                  <select
                    value={fontFamily}
                    onChange={(e) => { setFontFamily(e.target.value); setFontChanged(true); logAction('font'); }}
                    className="h-6 w-28 rounded border border-slate-300 bg-white px-1 text-[10px] dark:border-slate-700 dark:bg-slate-950"
                  >
                    <option value="Calibri">Calibri (Body)</option>
                    <option value="Tahoma">Tahoma</option>
                    <option value="Arial">Arial</option>
                    <option value="B Nazanin, serif">B Nazanin</option>
                    <option value="Vazirmatn, sans-serif">Vazirmatn</option>
                  </select>
                  <select
                    value={fontSize}
                    onChange={(e) => { setFontSize(Number(e.target.value)); setFontSizeChanged(true); logAction('fontsize'); }}
                    className="h-6 w-12 rounded border border-slate-300 bg-white px-1 text-[10px] dark:border-slate-700 dark:bg-slate-950"
                  >
                    {[10, 11, 12, 14, 16, 18, 22, 26].map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <RibbonMiniBtn label="A▲" onClick={() => { setFontSize((s) => Math.min(28, s + 2)); setFontSizeChanged(true); }} />
                  <RibbonMiniBtn label="A▼" onClick={() => { setFontSize((s) => Math.max(10, s - 2)); setFontSizeChanged(true); }} />
                  <RibbonMiniBtn
                    label="Aa"
                    title="Change Case"
                    onClick={() => {
                      setTitleText((t) => (t === t.toUpperCase() ? t.toLowerCase() : t.toUpperCase()));
                      setTextEdited(true);
                    }}
                  />
                </div>
                <div className="flex items-center gap-0.5">
                  <RibbonMiniBtn icon={<Bold className="h-3.5 w-3.5" />} active={isBold} onClick={() => { setIsBold((v) => !v); setBoldItalicUnderlineUsed(true); logAction('bold'); }} />
                  <RibbonMiniBtn icon={<Italic className="h-3.5 w-3.5" />} active={isItalic} onClick={() => { setIsItalic((v) => !v); setBoldItalicUnderlineUsed(true); logAction('italic'); }} />
                  <RibbonMiniBtn icon={<Underline className="h-3.5 w-3.5" />} active={isUnderline} onClick={() => { setIsUnderline((v) => !v); setBoldItalicUnderlineUsed(true); logAction('underline'); }} />
                  <RibbonMiniBtn icon={<Strikethrough className="h-3.5 w-3.5" />} active={isStrike} onClick={() => { setIsStrike((v) => !v); setBoldItalicUnderlineUsed(true); }} />
                  <RibbonMiniBtn icon={<Subscript className="h-3.5 w-3.5" />} active={subSup === 'sub'} onClick={() => setSubSup((v) => (v === 'sub' ? 'none' : 'sub'))} />
                  <RibbonMiniBtn icon={<Superscript className="h-3.5 w-3.5" />} active={subSup === 'sup'} onClick={() => setSubSup((v) => (v === 'sup' ? 'none' : 'sup'))} />
                  <RibbonMiniBtn icon={<Highlighter className="h-3.5 w-3.5 text-amber-500" />} active={Boolean(highlightColor)} onClick={() => setHighlightColor((c) => (c ? '' : '#fef08a'))} />
                  <label className="inline-flex h-6 cursor-pointer items-center gap-0.5 rounded px-1 hover:bg-slate-200 dark:hover:bg-slate-800" title="Font Color">
                    <span className="border-b-2 text-[11px] font-extrabold leading-none" style={{ borderColor: textColor }}>A</span>
                    <input type="color" value={textColor} onChange={(e) => { setTextColor(e.target.value); setFontChanged(true); }} className="sr-only" />
                  </label>
                </div>
              </div>
            </RibbonGroup>

            <RibbonGroup label="Paragraph">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-0.5">
                  <RibbonMiniBtn icon={<List className="h-3.5 w-3.5" />} active={listMode === 'bullet'} onClick={() => { setListMode('bullet'); setBodyText((t) => (t.startsWith('• ') ? t : `• ${t.replace(/\n/g, '\n• ')}`)); }} />
                  <RibbonMiniBtn icon={<ListOrdered className="h-3.5 w-3.5" />} active={listMode === 'number'} onClick={() => { setListMode('number'); setBodyText((t) => (t.startsWith('1. ') ? t : `1. ${t}`)); }} />
                  <RibbonMiniBtn label="1.a" active={listMode === 'multi'} title="Multilevel List" onClick={() => { setListMode('multi'); setBodyText((t) => `1. بخش اول\n   1.1 زیربخش\n${t}`); }} />
                  <RibbonMiniBtn icon={<IndentDecrease className="h-3.5 w-3.5" />} onClick={() => setIndentLevel((i) => Math.max(0, i - 1))} />
                  <RibbonMiniBtn icon={<IndentIncrease className="h-3.5 w-3.5" />} onClick={() => setIndentLevel((i) => Math.min(4, i + 1))} />
                  <RibbonMiniBtn label={isRtl ? 'RTL¶' : 'LTR¶'} active={isRtl} onClick={() => { setIsRtl((v) => !v); setRtlToggled(true); logAction('rtl'); }} />
                </div>
                <div className="flex items-center gap-0.5">
                  {([{ id: 'left', icon: AlignLeft }, { id: 'center', icon: AlignCenter }, { id: 'right', icon: AlignRight }, { id: 'justify', icon: AlignJustify }] as const).map((a) => {
                    const Icon = a.icon;
                    return <RibbonMiniBtn key={a.id} icon={<Icon className="h-3.5 w-3.5" />} active={alignment === a.id} onClick={() => { setAlignment(a.id); setAlignmentChanged(true); logAction('align'); }} />;
                  })}
                  <select value={lineSpacing} onChange={(e) => setLineSpacing(e.target.value as typeof lineSpacing)} className="h-6 rounded border border-slate-300 bg-white px-1 text-[9px] dark:border-slate-700 dark:bg-slate-950">
                    <option value="1.5">1.0</option>
                    <option value="1.8">1.5</option>
                    <option value="2.2">2.0</option>
                  </select>
                  <RibbonMiniBtn icon={<PaintBucket className="h-3.5 w-3.5 text-sky-600" />} active={Boolean(paraShading)} onClick={() => setParaShading((c) => (c ? '' : '#e0f2fe'))} />
                  <RibbonMiniBtn label="▦" title="Borders" active={paraBorder} onClick={() => setParaBorder((v) => !v)} />
                </div>
              </div>
            </RibbonGroup>

            <RibbonGroup label="Styles">
              <div className="flex items-center gap-1">
                {(['Normal', 'No Spacing', 'Heading 1', 'Heading 2', 'Title', 'Subtitle'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => applyStylePreset(st)}
                    className={`flex h-12 min-w-[52px] flex-col items-center justify-center rounded border px-1.5 transition ${
                      activeStyle === st
                        ? 'border-[#2B579A] bg-blue-50 ring-1 ring-[#2B579A] dark:bg-sky-950'
                        : 'border-slate-300 bg-white hover:border-slate-400 dark:border-slate-700 dark:bg-slate-950'
                    }`}
                  >
                    <span className={`leading-none ${st === 'Title' ? 'text-xs font-extrabold' : st === 'Heading 1' ? 'text-[11px] font-bold text-[#2B579A]' : st === 'Heading 2' ? 'text-[10px] font-bold text-slate-600' : st === 'Subtitle' ? 'text-[10px] italic text-slate-500' : 'text-[10px]'}`}>
                      AaBbCc
                    </span>
                    <span className="mt-1 truncate text-[8px] text-slate-500">{st}</span>
                  </button>
                ))}
              </div>
            </RibbonGroup>

            <RibbonGroup label="Editing" last>
              <div className="flex flex-col gap-0.5">
                <RibbonMiniBtn icon={<Search className="h-3 w-3" />} label="Find" active={findOpen} onClick={() => setFindOpen((v) => !v)} />
                <RibbonMiniBtn icon={<Replace className="h-3 w-3" />} label="Replace" onClick={() => setFindOpen(true)} />
                <RibbonMiniBtn label="Select" onClick={() => setStatusMsg('کل متن سند انتخاب شد (Ctrl+A).')} />
              </div>
            </RibbonGroup>
          </>
        )}

        {ribbon === 'insert' && (
          <>
            <RibbonGroup label="Pages">
              <RibbonBigBtn icon={<FilePlus2 className="h-4 w-4 text-[#2B579A]" />} label="Cover Page" onClick={() => { setTitleText('صفحه جلد گزارش ICDL'); setTextEdited(true); }} />
              <RibbonBigBtn icon={<FileText className="h-4 w-4 text-slate-600" />} label="Blank Page" onClick={() => setBodyText((t) => `${t}\n\n— صفحه جدید —\n`)} />
              <RibbonBigBtn icon={<Heading className="h-4 w-4 text-slate-600" />} label="Page Break" onClick={() => setBodyText((t) => `${t}\n─── Page Break ───\n`)} />
            </RibbonGroup>
            <RibbonGroup label="Tables">
              <div className="relative">
                <RibbonBigBtn icon={<TableIcon className="h-5 w-5 text-[#2B579A]" />} label="Table" active={showTablePicker || Boolean(tableDims)} onClick={() => setShowTablePicker((v) => !v)} />
                {showTablePicker && (
                  <div className="absolute top-full left-0 z-40 mt-1 rounded-lg border border-slate-300 bg-white p-2 shadow-xl dark:border-slate-700 dark:bg-slate-900">
                    <div className="mb-1 text-center text-[9px] font-bold">{tableHover.r} × {tableHover.c} Table</div>
                    <div className="grid grid-cols-5 gap-0.5">
                      {[1, 2, 3, 4].map((r) =>
                        [1, 2, 3, 4, 5].map((c) => (
                          <button
                            key={`${r}-${c}`}
                            type="button"
                            onMouseEnter={() => setTableHover({ r, c })}
                            onClick={() => { setTableDims({ r, c }); setShowTablePicker(false); logAction('table'); }}
                            className={`h-4 w-4 border ${r <= tableHover.r && c <= tableHover.c ? 'border-amber-500 bg-amber-200' : 'border-slate-300 bg-slate-50'}`}
                          />
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            </RibbonGroup>
            <RibbonGroup label="Illustrations">
              <RibbonBigBtn icon={<ImagePlus className="h-4 w-4 text-emerald-700" />} label="Pictures" active={hasImage} onClick={() => { setHasImage((v) => !v); logAction('image'); }} />
              <RibbonBigBtn icon={<Shapes className="h-4 w-4 text-indigo-600" />} label="Shapes" active={hasShape} onClick={() => { setHasShape((v) => !v); logAction('image'); }} />
              <RibbonBigBtn icon={<Smile className="h-4 w-4 text-amber-600" />} label="Icons" onClick={() => setBodyText((t) => `${t} ⭐`)} />
              <RibbonBigBtn icon={<LayoutGrid className="h-4 w-4 text-sky-700" />} label="SmartArt" active={hasSmartArt} onClick={() => setHasSmartArt((v) => !v)} />
              <RibbonBigBtn icon={<BarChart3 className="h-4 w-4 text-blue-700" />} label="Chart" active={hasChart} onClick={() => setHasChart((v) => !v)} />
              <RibbonBigBtn icon={<Camera className="h-4 w-4 text-slate-600" />} label="Screenshot" onClick={() => { setHasImage(true); logAction('image'); }} />
            </RibbonGroup>
            <RibbonGroup label="Links">
              <RibbonBigBtn icon={<Link2 className="h-4 w-4 text-sky-700" />} label="Link" onClick={() => setBodyText((t) => `${t} https://academy.icdl.local`)} />
              <RibbonBigBtn icon={<Bookmark className="h-4 w-4 text-amber-600" />} label="Bookmark" onClick={() => setStatusMsg('نشانک (Bookmark) ثبت شد.')} />
            </RibbonGroup>
            <RibbonGroup label="Header & Footer">
              <RibbonBigBtn icon={<FileText className="h-4 w-4 text-sky-700" />} label="Header" active={hasHeader} onClick={() => setHasHeader((v) => !v)} />
              <RibbonBigBtn icon={<FileText className="h-4 w-4 text-slate-600" />} label="Footer" active={hasFooter} onClick={() => setHasFooter((v) => !v)} />
              <RibbonBigBtn icon={<ListOrdered className="h-4 w-4 text-[#2B579A]" />} label="Page No." active={hasPageNumber} onClick={() => { setHasPageNumber((v) => !v); logAction('page_number'); }} />
            </RibbonGroup>
            <RibbonGroup label="Text">
              <RibbonBigBtn icon={<Type className="h-4 w-4 text-slate-700" />} label="Text Box" onClick={() => setTextBoxText((v) => (v ? '' : 'جعبه متن (Text Box): نکته کلیدی'))} />
              <RibbonBigBtn icon={<Type className="h-4 w-4 text-indigo-700" />} label="WordArt" onClick={() => setWordArtText((v) => (v ? '' : 'ICDL ACADEMY'))} />
              <RibbonBigBtn icon={<Calendar className="h-4 w-4 text-emerald-700" />} label="Date & Time" onClick={() => setBodyText((t) => `${t} ${new Date().toLocaleDateString('fa-IR')}`)} />
            </RibbonGroup>
            <RibbonGroup label="Symbols" last>
              <RibbonBigBtn icon={<span className="text-base font-bold text-[#2B579A]">π</span>} label="Equation" onClick={() => setBodyText((t) => `${t} E = mc²`)} />
              <RibbonBigBtn icon={<span className="text-base font-bold text-slate-700">Ω</span>} label="Symbol" onClick={() => setBodyText((t) => `${t} © ® Ω π`)} />
            </RibbonGroup>
          </>
        )}

        {ribbon === 'design' && (
          <RibbonGroup label="Page Background & Themes" last>
            <RibbonBigBtn icon={<Type className="h-4 w-4 text-slate-500" />} label="Watermark" active={Boolean(watermark)} onClick={() => setWatermark((w) => (w ? '' : 'CONFIDENTIAL'))} />
            <RibbonBigBtn icon={<LayoutGrid className="h-4 w-4 text-[#2B579A]" />} label="Page Borders" active={pageBorder} onClick={() => setPageBorder((v) => !v)} />
            {([{ hex: '#ffffff', label: 'White' }, { hex: '#f0f9ff', label: 'Ice Blue' }, { hex: '#fefce8', label: 'Cream' }, { hex: '#f8fafc', label: 'Soft Gray' }] as const).map((c) => (
              <RibbonBigBtn
                key={c.hex}
                label={c.label}
                active={pageTint === c.hex}
                icon={<span className="h-4 w-6 rounded border border-slate-400" style={{ backgroundColor: c.hex }} />}
                onClick={() => { setPageTint(c.hex); setFontChanged(true); }}
              />
            ))}
          </RibbonGroup>
        )}

        {ribbon === 'layout' && (
          <>
            <RibbonGroup label="Page Setup">
              {(['normal', 'narrow', 'wide'] as const).map((m) => (
                <RibbonBigBtn key={m} label={m === 'normal' ? 'Normal' : m === 'narrow' ? 'Narrow' : 'Wide'} subLabel={m === 'normal' ? '2.5cm' : m === 'narrow' ? '1.2cm' : '3.5cm'} active={margin === m} icon={<FileText className="h-4 w-4 text-[#2B579A]" />} onClick={() => { setMargin(m); setMarginChanged(true); logAction('margin'); }} />
              ))}
              <RibbonBigBtn label={orientation === 'portrait' ? 'Portrait' : 'Landscape'} icon={<FileText className={`h-4 w-4 ${orientation === 'landscape' ? 'rotate-90' : ''}`} />} onClick={() => { setOrientation((o) => (o === 'portrait' ? 'landscape' : 'portrait')); setMarginChanged(true); logAction('orientation'); }} />
              <RibbonBigBtn label={`Size: ${paperSize}`} icon={<FileText className="h-4 w-4 text-slate-600" />} onClick={() => setPaperSize((p) => (p === 'A4' ? 'A5' : 'A4'))} />
              <RibbonBigBtn label={`${columns} Columns`} active={columns === 2} icon={<Columns2 className="h-4 w-4 text-indigo-700" />} onClick={() => setColumns((c) => (c === 1 ? 2 : 1))} />
            </RibbonGroup>
            <RibbonGroup label="Paragraph" last>
              <div className="flex flex-col gap-1 px-1 text-[10px]">
                <div className="flex items-center gap-1"><span>Indent:</span><RibbonMiniBtn label="-" onClick={() => setIndentLevel((i) => Math.max(0, i - 1))} /><span className="font-bold">{indentLevel}</span><RibbonMiniBtn label="+" onClick={() => setIndentLevel((i) => Math.min(4, i + 1))} /></div>
                <div className="flex items-center gap-1"><span>Spacing:</span><RibbonMiniBtn label="1.5" active={lineSpacing === '1.8'} onClick={() => setLineSpacing('1.8')} /><RibbonMiniBtn label="2.0" active={lineSpacing === '2.2'} onClick={() => setLineSpacing('2.2')} /></div>
              </div>
            </RibbonGroup>
          </>
        )}

        {ribbon === 'references' && (
          <RibbonGroup label="Table of Contents & Footnotes" last>
            <RibbonBigBtn icon={<BookOpen className="h-4 w-4 text-[#2B579A]" />} label="Table of Contents" onClick={() => { setBodyText((t) => `فهرست مطالب:\n۱. مقدمه\n۲. گزارش اصلی\n\n${t}`); setTextEdited(true); }} />
            <RibbonBigBtn icon={<FileText className="h-4 w-4 text-slate-600" />} label="Insert Footnote" onClick={() => { setBodyText((t) => `${t}\n[پاورقی ۱: مرجع رسمی ICDL]`); setTextEdited(true); }} />
          </RibbonGroup>
        )}

        {ribbon === 'mailings' && (
          <RibbonGroup label="Create & Start Mail Merge" last>
            <RibbonBigBtn icon={<Mail className="h-4 w-4 text-[#2B579A]" />} label="Envelopes" onClick={() => setStatusMsg('قالب پاکت نامه (Envelope) آماده شد.')} />
            <RibbonBigBtn icon={<FileText className="h-4 w-4 text-slate-600" />} label="Labels" onClick={() => setStatusMsg('برچسب پستی ایجاد شد.')} />
            <RibbonBigBtn icon={<Mail className="h-4 w-4 text-emerald-700" />} label="Start Mail Merge" onClick={() => setStatusMsg('فرآیند Mail Merge آغاز شد.')} />
            <RibbonBigBtn icon={<PlusIconShim />} label="Insert Merge Field" onClick={() => setBodyText((t) => `${t} «نام_مهارت‌جو»`)} />
          </RibbonGroup>
        )}

        {ribbon === 'review' && (
          <>
            <RibbonGroup label="Proofing">
              <RibbonBigBtn icon={<SpellCheck className="h-4 w-4 text-emerald-700" />} label="Spelling & Grammar" onClick={() => { setStatusMsg('غلط‌یابی انجام شد — خطایی یافت نشد.'); setReviewUsed(true); logAction('spellcheck'); }} />
              <RibbonBigBtn icon={<FileText className="h-4 w-4 text-sky-700" />} label="Word Count" subLabel={`${wordCount}`} onClick={() => { setStatusMsg(`تعداد کلمات: ${toPersianDigits(wordCount)}`); setReviewUsed(true); }} />
            </RibbonGroup>
            <RibbonGroup label="Comments & Tracking" last>
              <RibbonBigBtn icon={<MessageSquare className="h-4 w-4 text-amber-600" />} label="New Comment" onClick={() => { setCommentText('یادداشت بازبینی: تیتر و پاراگراف تأیید شد.'); setReviewUsed(true); logAction('comment'); }} />
              <RibbonBigBtn icon={<FileText className="h-4 w-4 text-rose-600" />} label="Track Changes" active={trackChanges} onClick={() => { setTrackChanges((v) => !v); setReviewUsed(true); }} />
            </RibbonGroup>
          </>
        )}

        {ribbon === 'view' && (
          <>
            <RibbonGroup label="Views">
              <RibbonBigBtn icon={<BookOpen className="h-4 w-4 text-[#2B579A]" />} label="Read Mode" active={readMode} onClick={() => setReadMode((v) => !v)} />
              <RibbonBigBtn icon={<FileText className="h-4 w-4 text-[#2B579A]" />} label="Print Layout" active={!readMode} onClick={() => setReadMode(false)} />
            </RibbonGroup>
            <RibbonGroup label="Show">
              <div className="flex flex-col gap-1 px-2 text-[10px]">
                <label className="flex cursor-pointer items-center gap-1.5"><input type="checkbox" checked={showRuler} onChange={(e) => setShowRuler(e.target.checked)} /><span>Ruler</span></label>
                <label className="flex cursor-pointer items-center gap-1.5"><input type="checkbox" checked={showGridlines} onChange={(e) => setShowGridlines(e.target.checked)} /><span>Gridlines</span></label>
              </div>
            </RibbonGroup>
            <RibbonGroup label="Zoom" last>
              {[80, 100, 120].map((z) => (
                <RibbonBigBtn key={z} label={`${z}%`} active={zoom === z} icon={<Search className="h-4 w-4 text-[#2B579A]" />} onClick={() => setZoom(z)} />
              ))}
            </RibbonGroup>
          </>
        )}
      </div>

      {/* Inline Find/Replace */}
      {findOpen && (
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-300 bg-sky-50 px-3 py-1.5 text-[11px] dark:border-slate-700 dark:bg-sky-950/60">
          <input type="text" value={findQuery} onChange={(e) => setFindQuery(e.target.value)} placeholder="Find..." className="rounded border border-slate-300 bg-white px-2 py-0.5 dark:bg-slate-900" />
          <input type="text" value={replaceQuery} onChange={(e) => setReplaceQuery(e.target.value)} placeholder="Replace with..." className="rounded border border-slate-300 bg-white px-2 py-0.5 dark:bg-slate-900" />
          <button type="button" onClick={() => { if (!findQuery) return; setBodyText((t) => t.split(findQuery).join(replaceQuery)); setTextEdited(true); }} className="rounded bg-[#2B579A] px-2.5 py-0.5 font-bold text-white">Replace All</button>
          <button type="button" onClick={() => setFindOpen(false)} className="mr-auto text-slate-500">✕</button>
        </div>
      )}

      {/* Horizontal Ruler */}
      {showRuler && (
        <div dir="ltr" className="flex h-5 items-end justify-between border-b border-slate-300 bg-white px-8 text-[9px] font-mono-code text-slate-400 select-none dark:border-slate-700 dark:bg-slate-950">
          {rulerMarks.map((n) => (
            <div key={n} className="flex flex-col items-center">
              {n % 2 === 0 && <span>{n}</span>}
              <span className={`w-px bg-slate-300 dark:bg-slate-600 ${n % 2 === 0 ? 'h-2' : 'h-1'}`} />
            </div>
          ))}
        </div>
      )}

      {/* Workspace + Centered White A4 Paper (matches Word screenshot) */}
      <div className="relative flex flex-1 overflow-auto bg-[#e6e7ea] p-3 sm:p-5 dark:bg-slate-800">
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          className={`relative mx-auto min-h-[360px] w-full origin-top rounded-sm bg-white text-slate-900 shadow-[0_2px_12px_rgba(0,0,0,0.18)] transition-all ${padClass} ${
            pageBorder ? 'border-4 border-double border-[#2B579A]' : 'border border-slate-300'
          } ${orientation === 'landscape' ? 'max-w-4xl' : paperSize === 'A5' ? 'max-w-lg' : 'max-w-2xl'}`}
          style={{
            fontFamily,
            color: textColor,
            backgroundColor: pageTint,
            transform: zoom === 100 ? undefined : `scale(${zoom / 100})`,
            backgroundImage: showGridlines
              ? 'linear-gradient(to right, rgba(148,163,184,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.18) 1px, transparent 1px)'
              : undefined,
            backgroundSize: showGridlines ? '24px 24px' : undefined,
          }}
        >
          {watermark && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
              <span className="-rotate-45 text-5xl font-black tracking-widest text-slate-300/45 select-none">{watermark}</span>
            </div>
          )}
          {hasHeader && <div className="mb-3 border-b border-slate-200 pb-1 text-center text-[10px] text-slate-400">سرصفحه (Header) — آکادمی هوشمند ICDL</div>}
          {wordArtText && <div className="mb-2 text-center text-2xl font-black text-indigo-700 drop-shadow">{wordArtText}</div>}
          <input
            type="text"
            value={titleText}
            onChange={(e) => { setTitleText(e.target.value); setTextEdited(true); }}
            className={`relative z-10 w-full border-b border-transparent bg-transparent pb-1 font-bold focus:border-sky-400 focus:outline-none ${alignClass}`}
            style={{ fontSize: `${fontSize + 4}px`, fontStyle: isItalic ? 'italic' : 'normal', textDecoration: isUnderline ? 'underline' : isStrike ? 'line-through' : 'none' }}
          />
          <textarea
            rows={readMode ? 10 : 7}
            value={bodyText}
            onChange={(e) => { setBodyText(e.target.value); setTextEdited(true); }}
            className={`relative z-10 mt-2 w-full resize-y bg-transparent focus:outline-none ${alignClass} ${columns === 2 ? 'columns-2' : ''} ${paraBorder ? 'border border-slate-400 p-2' : ''}`}
            style={{
              fontSize: `${fontSize}px`,
              fontWeight: isBold ? 700 : 400,
              fontStyle: isItalic ? 'italic' : 'normal',
              textDecoration: isUnderline ? 'underline' : isStrike ? 'line-through' : 'none',
              lineHeight: lineSpacing,
              backgroundColor: paraShading || highlightColor || 'transparent',
              paddingRight: isRtl ? `${indentLevel * 16}px` : undefined,
              paddingLeft: !isRtl ? `${indentLevel * 16}px` : undefined,
              verticalAlign: subSup === 'sub' ? 'sub' : subSup === 'sup' ? 'super' : undefined,
            }}
          />
          {textBoxText && <div className="relative z-10 my-2 rounded border border-slate-400 bg-white px-3 py-2 text-xs shadow-sm">{textBoxText}</div>}
          {hasImage && <div className="relative z-10 my-3 flex h-24 items-center justify-center rounded border border-dashed border-sky-400 bg-sky-50 text-xs font-semibold text-sky-800">🖼️ تصویر درج‌شده در صفحه {paperSize}</div>}
          {hasShape && <div className="relative z-10 my-2 inline-flex rounded-full bg-indigo-100 px-4 py-1 text-xs font-bold text-indigo-800">◆ شکل هندسی (Shape)</div>}
          {hasSmartArt && <div className="relative z-10 my-2 flex items-center gap-1.5 text-[11px] font-bold"><span className="rounded bg-blue-100 px-2.5 py-1 text-blue-800">ورودی</span><span>←</span><span className="rounded bg-blue-100 px-2.5 py-1 text-blue-800">پردازش</span><span>←</span><span className="rounded bg-emerald-100 px-2.5 py-1 text-emerald-800">خروجی</span></div>}
          {hasChart && <div className="relative z-10 my-3 flex h-16 items-end gap-2 rounded border border-slate-200 bg-slate-50 p-2">{[40, 75, 55, 90].map((h, i) => <div key={i} className="flex-1 rounded-t bg-[#2B579A]" style={{ height: `${h}%` }} />)}</div>}
          {tableDims && (
            <table className="relative z-10 my-3 w-full border-collapse text-xs text-slate-800">
              <tbody>
                {Array.from({ length: tableDims.r }).map((_, rIdx) => (
                  <tr key={rIdx} className={rIdx === 0 ? 'bg-slate-100 font-bold' : ''}>
                    {Array.from({ length: tableDims.c }).map((__, cIdx) => (
                      <td key={cIdx} className="border border-slate-300 px-2 py-1 text-center">{rIdx === 0 ? `ستون ${toPersianDigits(cIdx + 1)}` : `سلول ${toPersianDigits(rIdx)},${toPersianDigits(cIdx + 1)}`}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {commentText && <div className="relative z-10 mt-2 rounded border-r-4 border-amber-400 bg-amber-50 px-2.5 py-1 text-[11px] text-amber-900">{commentText}</div>}
          {(hasFooter || hasPageNumber) && <div className="relative z-10 mt-4 border-t border-slate-200 pt-2 text-center text-[11px] text-slate-500">{hasFooter ? 'پاصفحه (Footer) — ' : ''}{hasPageNumber ? 'صفحه ۱ از ۱' : 'گزارش'}</div>}
        </div>
      </div>

      {/* Bottom Status Bar with Zoom Slider (matches Word screenshot) */}
      <div dir="ltr" className="flex items-center justify-between border-t border-slate-300 bg-[#f3f4f6] px-3 py-1 text-[10px] text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
        <div className="flex items-center gap-3">
          <span>{toPersianDigits(wordCount)} words</span>
          <span>{isRtl ? 'Persian (Iran)' : 'English (United States)'}</span>
          {trackChanges && <span className="font-bold text-rose-600">Track Changes: On</span>}
          <span className="hidden text-slate-500 md:inline">{statusMsg}</span>
        </div>
        <div className="flex items-center gap-2">
          <input type="range" min={80} max={120} step={10} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} className="h-1 w-20 accent-[#2B579A]" />
          <span className="w-8 text-right font-mono-code">{zoom}%</span>
        </div>
      </div>
    </div>
  );
};

const PlusIconShim: React.FC = () => <span className="text-base font-bold text-[#2B579A]">+</span>;
