import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cloud,
  Database,
  FileSpreadsheet,
  FileText,
  Folder,
  Globe,
  HardDrive,
  Maximize2,
  Minimize2,
  Minus,
  Search,
  Settings,
  Square,
  Trash2,
  Volume2,
  Wifi,
  X,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PracticalSubmission, SkillModuleId } from '../types/icdl';
import { toPersianDigits } from '../utils/assets';
import { AccessSim } from './simulator/AccessSim';
import { CloudCollabSim } from './simulator/CloudCollabSim';
import { evaluateSimulatorSnapshot } from './simulator/evaluator';
import { ExcelSim } from './simulator/ExcelSim';
import { InternetEmailSim } from './simulator/InternetEmailSim';
import { emitSimShortcut, EN_TO_FA_MAP, insertTextIntoElement } from './simulator/keyboardMap';
import { LaptopKeyboard } from './simulator/LaptopKeyboard';
import { PowerPointSim } from './simulator/PowerPointSim';
import { createEmptySnapshot, SimEvalOutput, SimSnapshot } from './simulator/types';
import { WindowsSim } from './simulator/WindowsSim';
import { WordSim } from './simulator/WordSim';

type WinAppId =
  | 'explorer'
  | 'recycle'
  | 'settings'
  | 'chrome'
  | 'word'
  | 'excel'
  | 'powerpoint'
  | 'access'
  | 'cloud';

interface OpenWindowState {
  id: WinAppId;
  title: string;
  headerBg: string;
  minimized: boolean;
  maximized: boolean;
  z: number;
  x: number;
  y: number;
}

interface DesktopCustomIcon {
  id: string;
  name: string;
  kind: 'folder' | 'word' | 'excel';
}

const APP_META: Record<WinAppId, { title: string; label: string; moduleId: SkillModuleId; headerBg: string; iconBg: string }> = {
  explorer: { title: 'File Explorer — This PC', label: 'This PC', moduleId: 'computer-essentials', headerBg: 'bg-[#C79318]', iconBg: 'bg-amber-500' },
  recycle: { title: 'Recycle Bin', label: 'Recycle Bin', moduleId: 'computer-essentials', headerBg: 'bg-[#C79318]', iconBg: 'bg-slate-600' },
  settings: { title: 'Control Panel / Settings', label: 'Control Panel', moduleId: 'computer-essentials', headerBg: 'bg-slate-700', iconBg: 'bg-slate-600' },
  word: { title: 'Document1.docx — Microsoft Word', label: 'Microsoft Word', moduleId: 'word-processing', headerBg: 'bg-[#2B579A]', iconBg: 'bg-[#2B579A]' },
  excel: { title: 'Book1.xlsx — Microsoft Excel', label: 'Microsoft Excel', moduleId: 'spreadsheets', headerBg: 'bg-[#217346]', iconBg: 'bg-[#217346]' },
  powerpoint: { title: 'Presentation1.pptx — PowerPoint', label: 'PowerPoint', moduleId: 'presentation', headerBg: 'bg-[#D24726]', iconBg: 'bg-[#D24726]' },
  access: { title: 'Students.accdb — Microsoft Access', label: 'Microsoft Access', moduleId: 'database', headerBg: 'bg-[#A4373A]', iconBg: 'bg-[#A4373A]' },
  chrome: { title: 'Google Chrome — وب و ایمیل', label: 'Google Chrome', moduleId: 'online-essentials', headerBg: 'bg-blue-800', iconBg: 'bg-blue-600' },
  cloud: { title: 'Cloud Drive — فضای ابری', label: 'Cloud Drive', moduleId: 'digital-collaboration', headerBg: 'bg-indigo-700', iconBg: 'bg-indigo-600' },
};

const MODULE_DEFAULT_APP: Record<SkillModuleId, WinAppId> = {
  'computer-essentials': 'explorer',
  'online-essentials': 'chrome',
  'word-processing': 'word',
  spreadsheets: 'excel',
  presentation: 'powerpoint',
  database: 'access',
  'digital-collaboration': 'cloud',
};

const renderAppIcon = (id: WinAppId, sizeClass = 'h-5 w-5') => {
  switch (id) {
    case 'explorer': return <HardDrive className={`${sizeClass} text-amber-200`} />;
    case 'recycle': return <Trash2 className={`${sizeClass} text-slate-200`} />;
    case 'settings': return <Settings className={`${sizeClass} text-sky-200`} />;
    case 'word': return <FileText className={`${sizeClass} text-white`} />;
    case 'excel': return <FileSpreadsheet className={`${sizeClass} text-white`} />;
    case 'powerpoint': return <FileText className={`${sizeClass} text-white`} />;
    case 'access': return <Database className={`${sizeClass} text-white`} />;
    case 'chrome': return <Globe className={`${sizeClass} text-white`} />;
    case 'cloud': return <Cloud className={`${sizeClass} text-white`} />;
  }
};

const WALLPAPER_MAP = {
  sky: 'radial-gradient(circle at 60% 40%, #3b82f6 0%, #1d4ed8 32%, #0f172a 100%)',
  slate: 'radial-gradient(circle at 50% 35%, #475569 0%, #1e293b 45%, #020617 100%)',
  emerald: 'radial-gradient(circle at 60% 35%, #10b981 0%, #065f46 42%, #022c22 100%)',
  indigo: 'radial-gradient(circle at 55% 40%, #6366f1 0%, #3730a3 40%, #1e1b4b 100%)',
};

export const ComputerLabView: React.FC = () => {
  const {
    activeProfile,
    simulatorContext,
    setActiveSection,
    completeExerciseViaSimulator,
    recordPracticalSubmission,
  } = useApp();

  const [isPortrait, setIsPortrait] = useState<boolean>(
    () => typeof window !== 'undefined' && window.innerHeight > window.innerWidth
  );
  const [wallpaper, setWallpaper] = useState<'sky' | 'slate' | 'emerald' | 'indigo'>('sky');
  const [missionOpen, setMissionOpen] = useState(false);
  const [startMenuOpen, setStartMenuOpen] = useState(false);
  const [startSearch, setStartSearch] = useState('');
  const [sysLang, setSysLang] = useState<'FA' | 'EN'>('FA');
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [clockText, setClockText] = useState('');
  const [dateText, setDateText] = useState('');
  const [selectedDesktopId, setSelectedDesktopId] = useState<string | null>(null);
  const [customIcons, setCustomIcons] = useState<DesktopCustomIcon[]>([]);
  const [evalResult, setEvalResult] = useState<SimEvalOutput | null>(null);
  const [recordedSuccess, setRecordedSuccess] = useState(false);
  const [showEvalModal, setShowEvalModal] = useState(false);

  // Virtual Mouse & Touchpad state
  const [mouseActive, setMouseActive] = useState(false);
  const [cursorPos, setCursorPos] = useState({ x: 240, y: 180 });
  const touchLastRef = useRef<{ x: number; y: number } | null>(null);

  // Last focused text input/textarea inside the laptop simulator
  const lastFocusedInputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);

  // Right-click context menu state
  const [ctxMenu, setCtxMenu] = useState<{
    x: number;
    y: number;
    targetType: 'desktop' | 'app' | 'custom';
    targetId?: string;
  } | null>(null);
  const [ctxSubNew, setCtxSubNew] = useState(false);
  const [renamingCustomId, setRenamingCustomId] = useState<string | null>(null);
  const [renameCustomDraft, setRenameCustomDraft] = useState('');
  const [clipboardCustom, setClipboardCustom] = useState<DesktopCustomIcon | null>(null);
  const [propsDialog, setPropsDialog] = useState<string | null>(null);
  const longPressTimerRef = useRef<number | null>(null);

  const zCounterRef = useRef(20);
  const [windows, setWindows] = useState<OpenWindowState[]>([]);
  const snapshotsRef = useRef<Partial<Record<SkillModuleId, SimSnapshot>>>({});
  const [activeEvalModule, setActiveEvalModule] = useState<SkillModuleId>(
    simulatorContext?.moduleId || 'computer-essentials'
  );

  // Convert viewport client coordinates into laptop desktop space (handles forced 90° rotation)
  const toDeskCoords = useCallback(
    (clientX: number, clientY: number) => {
      if (!isPortrait) return { x: clientX, y: clientY };
      return { x: clientY, y: window.innerWidth - clientX };
    },
    [isPortrait]
  );

  // Convert delta drag vectors into rotated desktop space
  const toDeskDelta = useCallback(
    (dx: number, dy: number) => {
      if (!isPortrait) return { dx, dy };
      return { dx: dy, dy: -dx };
    },
    [isPortrait]
  );

  const deskWidth = isPortrait ? (typeof window !== 'undefined' ? window.innerHeight : 800) : (typeof window !== 'undefined' ? window.innerWidth : 1024);
  const deskHeight = isPortrait ? (typeof window !== 'undefined' ? window.innerWidth : 400) : (typeof window !== 'undefined' ? window.innerHeight : 768);

  // Track viewport orientation & try native landscape lock on mount
  useEffect(() => {
    const onResize = () => setIsPortrait(window.innerHeight > window.innerWidth);
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    try {
      const ori = screen.orientation as unknown as { lock?: (o: string) => Promise<void> };
      ori?.lock?.('landscape').catch(() => {});
    } catch {
      // safe fallback: CSS 90deg rotation already enforces landscape
    }
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
      try {
        const ori = screen.orientation as unknown as { unlock?: () => void };
        ori?.unlock?.();
      } catch {
        // ignore
      }
    };
  }, []);

  // Track live clock & Persian date
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClockText(now.toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }));
      setDateText(now.toLocaleDateString('fa-IR'));
    };
    updateClock();
    const t = window.setInterval(updateClock, 15000);
    return () => window.clearInterval(t);
  }, []);

  // Track last focused input inside simulator so on-screen keyboard types right into it
  useEffect(() => {
    const onFocusIn = (e: FocusEvent) => {
      const t = e.target;
      if (t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement) {
        if (rootRef.current?.contains(t)) {
          lastFocusedInputRef.current = t;
        }
      }
    };
    document.addEventListener('focusin', onFocusIn);
    return () => document.removeEventListener('focusin', onFocusIn);
  }, []);

  // Global FA/EN auto-conversion of physical/phone English keystrokes when sysLang === 'FA'
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) return;

      // Alt+Shift switches global laptop language
      if (e.altKey && e.key === 'Shift') {
        e.preventDefault();
        setSysLang((l) => (l === 'FA' ? 'EN' : 'FA'));
        return;
      }

      // Forward function keys & Ctrl shortcuts directly to simulator apps
      if (['F2', 'F5', 'F12'].includes(e.key)) {
        e.preventDefault();
        emitSimShortcut(e.key);
        return;
      }
      if (e.ctrlKey && !e.altKey) {
        const up = e.key.toUpperCase();
        if (['B', 'S', 'C', 'V', 'X', 'Z'].includes(up)) {
          emitSimShortcut(`Ctrl+${up}`);
          if (up === 'S' || up === 'B') e.preventDefault();
          return;
        }
      }

      // Auto-convert English keyboard keys to Windows Persian when sysLang === 'FA'
      if (sysLang === 'FA' && !e.ctrlKey && !e.metaKey && !e.altKey && e.key.length === 1) {
        const target = e.target;
        if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
          if (target.type === 'email' || target.type === 'url' || target.type === 'password' || target.type === 'number') {
            return;
          }
          // Leave Excel formulas starting with '=' untouched in English
          if (target.value.startsWith('=')) return;
          const mapped = EN_TO_FA_MAP[e.key];
          if (mapped) {
            e.preventDefault();
            insertTextIntoElement(target, mapped);
          }
        }
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [sysLang]);

  const openAppWindow = useCallback((appId: WinAppId) => {
    const meta = APP_META[appId];
    setActiveEvalModule(meta.moduleId);
    setStartMenuOpen(false);
    setCtxMenu(null);
    zCounterRef.current += 1;
    const nextZ = zCounterRef.current;
    setWindows((prev) => {
      const existing = prev.find((w) => w.id === appId);
      if (existing) {
        return prev.map((w) => (w.id === appId ? { ...w, minimized: false, z: nextZ } : w));
      }
      const offset = (prev.length % 4) * 18;
      return [
        ...prev,
        {
          id: appId,
          title: meta.title,
          headerBg: meta.headerBg,
          minimized: false,
          maximized: true,
          z: nextZ,
          x: 88 + offset,
          y: 12 + offset,
        },
      ];
    });
  }, []);

  // Auto-open matching app when launched from any of the 350 exercises / 350 practical exams
  useEffect(() => {
    if (simulatorContext?.moduleId) {
      setActiveEvalModule(simulatorContext.moduleId);
      setEvalResult(null);
      setRecordedSuccess(false);
      setShowEvalModal(false);
      openAppWindow(MODULE_DEFAULT_APP[simulatorContext.moduleId]);
    }
  }, [simulatorContext?.itemId, simulatorContext?.source, simulatorContext?.moduleId, openAppWindow]);

  const handleSnapshot = useCallback((snap: SimSnapshot) => {
    snapshotsRef.current[snap.moduleId] = snap;
  }, []);

  const handleExitLab = () => {
    try {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    } catch {
      // ignore
    }
    if (simulatorContext?.source === 'exercise') setActiveSection('exercises');
    else if (simulatorContext?.source === 'practical-exam') setActiveSection('practical-exams');
    else setActiveSection('dashboard');
  };

  const bringToFront = (id: WinAppId) => {
    zCounterRef.current += 1;
    const z = zCounterRef.current;
    setWindows((prev) => prev.map((w) => (w.id === id ? { ...w, z, minimized: false } : w)));
    setActiveEvalModule(APP_META[id].moduleId);
  };

  const startWindowDrag = (e: React.PointerEvent, id: WinAppId) => {
    const win = windows.find((w) => w.id === id);
    if (!win || win.maximized) return;
    bringToFront(id);
    const startX = e.clientX;
    const startY = e.clientY;
    const initX = win.x;
    const initY = win.y;
    const onMove = (ev: PointerEvent) => {
      const { dx, dy } = toDeskDelta(ev.clientX - startX, ev.clientY - startY);
      setWindows((prev) =>
        prev.map((w) => (w.id === id ? { ...w, x: Math.max(0, initX + dx), y: Math.max(0, initY + dy) } : w))
      );
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  // Virtual touchpad drag & click
  const handleTouchpadMove = (e: React.TouchEvent | React.PointerEvent) => {
    const pt = 'touches' in e ? e.touches[0] : e;
    if (!pt) return;
    if (touchLastRef.current) {
      const { dx, dy } = toDeskDelta(pt.clientX - touchLastRef.current.x, pt.clientY - touchLastRef.current.y);
      setCursorPos((p) => ({
        x: Math.max(4, Math.min(deskWidth - 10, p.x + dx * 1.9)),
        y: Math.max(4, Math.min(deskHeight - 10, p.y + dy * 1.9)),
      }));
    }
    touchLastRef.current = { x: pt.clientX, y: pt.clientY };
  };

  const fireVirtualClick = (button: 'left' | 'right') => {
    // Map desk coordinates back to viewport coordinates for elementFromPoint
    const clientX = isPortrait ? window.innerWidth - cursorPos.y : cursorPos.x;
    const clientY = isPortrait ? cursorPos.x : cursorPos.y;
    const el = document.elementFromPoint(clientX, clientY) as HTMLElement | null;
    if (!el) return;
    if (button === 'left') {
      el.focus?.();
      el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX, clientY }));
    } else {
      el.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2, clientX, clientY }));
    }
  };

  const createDesktopItem = (kind: DesktopCustomIcon['kind']) => {
    const count = customIcons.length + 1;
    const label = kind === 'folder' ? `New Folder ${count}` : kind === 'word' ? `Document_${count}.docx` : `Sheet_${count}.xlsx`;
    setCustomIcons((prev) => [...prev, { id: `cust_${Date.now()}`, name: label, kind }]);
    const cur = snapshotsRef.current['computer-essentials'] || createEmptySnapshot('computer-essentials');
    snapshotsRef.current['computer-essentials'] = {
      ...cur,
      actions: cur.actions.includes('folder_created') ? cur.actions : [...cur.actions, 'folder_created'],
      metrics: { ...cur.metrics, foldersCreated: (cur.metrics.foldersCreated || 0) + 1 },
    };
    setCtxMenu(null);
    setCtxSubNew(false);
  };

  const openCtxAt = (clientX: number, clientY: number, targetType: 'desktop' | 'app' | 'custom', targetId?: string) => {
    const pos = toDeskCoords(clientX, clientY);
    setCtxSubNew(false);
    setCtxMenu({
      x: Math.min(Math.max(6, pos.x), Math.max(12, deskWidth - 195)),
      y: Math.min(Math.max(30, pos.y), Math.max(30, deskHeight - 210)),
      targetType,
      targetId,
    });
  };

  const handleEvaluateAndSave = () => {
    const targetMod = simulatorContext?.moduleId || activeEvalModule;
    const snap = snapshotsRef.current[targetMod] || createEmptySnapshot(targetMod);
    const result = evaluateSimulatorSnapshot(snap, simulatorContext);
    setEvalResult(result);
    setShowEvalModal(true);

    if (!result.passed) {
      setRecordedSuccess(false);
      return;
    }
    if (simulatorContext?.source === 'exercise' && simulatorContext.itemId) {
      completeExerciseViaSimulator(
        simulatorContext.itemId,
        Math.max(1, simulatorContext.steps?.length || 1),
        result.scorePercent
      );
      setRecordedSuccess(true);
    } else if (simulatorContext?.source === 'practical-exam' && simulatorContext.itemId && activeProfile) {
      const totalMaxPoints = simulatorContext.maxPoints || 100;
      const earnedPoints = Math.round((result.scorePercent / 100) * totalMaxPoints);
      const submission: PracticalSubmission = {
        id: `prac_lab_${Date.now()}`,
        profileId: activeProfile.id,
        profileName: activeProfile.name,
        taskId: simulatorContext.itemId,
        moduleId: simulatorContext.moduleId,
        mode: 'interactive_simulator',
        submittedAt: new Date().toISOString(),
        learnerNotes: result.summaryNote,
        autoChecks: result.checks,
        autoScorePercent: result.scorePercent,
        status: 'graded',
        criterionScores: {},
        totalMaxPoints,
        earnedPoints,
        instructorFeedback:
          'این آزمون عملی در شبیه‌ساز افقی لپ‌تاپ ویندوز و آفیس با موفقیت ارزیابی و نمره آن مستقیماً در کارنامه اصلی شما ثبت شد.',
      };
      recordPracticalSubmission(submission);
      setRecordedSuccess(true);
    } else {
      setRecordedSuccess(true);
    }
  };

  const DESKTOP_APPS: WinAppId[] = ['explorer', 'recycle', 'settings', 'word', 'excel', 'powerpoint', 'access', 'chrome', 'cloud'];
  const filteredStartApps = DESKTOP_APPS.filter((id) =>
    APP_META[id].label.toLowerCase().includes(startSearch.trim().toLowerCase())
  );

  // Forced-landscape container style (rotates 90° seamlessly if phone is held vertically)
  const containerStyle: React.CSSProperties = isPortrait
    ? {
        position: 'fixed',
        top: '50%',
        left: '50%',
        width: '100dvh',
        height: '100dvw',
        transform: 'translate(-50%, -50%) rotate(90deg)',
        transformOrigin: 'center center',
        background: WALLPAPER_MAP[wallpaper],
      }
    : {
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100dvh',
        background: WALLPAPER_MAP[wallpaper],
      };

  return (
    <div
      ref={rootRef}
      style={containerStyle}
      className="z-50 flex flex-col overflow-hidden select-none text-white"
      onClick={() => {
        setCtxMenu(null);
        setStartMenuOpen(false);
      }}
    >
      {/* ==================== ULTRA-SLIM 28px TOP BAR ==================== */}
      <div className="z-[70] flex h-[28px] shrink-0 items-center justify-between gap-2 border-b border-white/15 bg-slate-950/95 px-2 text-[10px]">
        <div className="flex min-w-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => setMissionOpen((v) => !v)}
            className="inline-flex h-5 shrink-0 items-center gap-0.5 rounded bg-white/15 px-1.5 font-bold hover:bg-white/25"
          >
            {missionOpen ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            <span>مأموریت</span>
          </button>
          <span className="truncate font-semibold text-sky-200">
            {simulatorContext && simulatorContext.source !== 'free'
              ? simulatorContext.title
              : 'دسکتاپ لپ‌تاپ ویندوز ۱۱ و آفیس'}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => setKeyboardOpen((v) => !v)}
            className={`inline-flex h-5 items-center gap-1 rounded px-2 font-bold transition ${
              keyboardOpen ? 'bg-sky-600 text-white' : 'bg-white/10 hover:bg-white/20'
            }`}
          >
            <span>⌨️ کیبورد لپ‌تاپ</span>
          </button>
          <button
            type="button"
            onClick={() => setMouseActive((v) => !v)}
            className={`inline-flex h-5 items-center gap-1 rounded px-2 font-bold transition ${
              mouseActive ? 'bg-indigo-600 text-white' : 'bg-white/10 hover:bg-white/20'
            }`}
          >
            <span>🖱️ تاچ‌پد</span>
          </button>
          <button
            type="button"
            onClick={handleEvaluateAndSave}
            className="inline-flex h-5 items-center gap-1 rounded bg-emerald-600 px-2 font-extrabold text-white hover:bg-emerald-500"
          >
            <span>✅ بررسی و ثبت نتیجه</span>
          </button>
          <button
            type="button"
            onClick={handleExitLab}
            className="inline-flex h-5 items-center gap-0.5 rounded bg-rose-600 px-2 font-bold text-white hover:bg-rose-500"
          >
            <span>✕ خروج</span>
          </button>
        </div>
      </div>

      {/* Expandable Mission Drawer */}
      {missionOpen && (
        <div
          dir="rtl"
          className="absolute top-[28px] right-2 left-2 z-[94] max-h-36 overflow-y-auto rounded-b-xl border border-sky-400/50 bg-slate-950/95 p-2.5 text-[11px] text-slate-100 shadow-2xl backdrop-blur"
        >
          {simulatorContext && simulatorContext.source !== 'free' ? (
            <>
              <div className="font-bold text-sky-300">{simulatorContext.title}</div>
              {simulatorContext.description && <p className="mt-1 text-slate-300">{simulatorContext.description}</p>}
              {simulatorContext.steps && simulatorContext.steps.length > 0 && (
                <ol className="mt-1.5 list-decimal space-y-0.5 pr-4 text-slate-200">
                  {simulatorContext.steps.map((s, idx) => (
                    <li key={idx}>{s}</li>
                  ))}
                </ol>
              )}
            </>
          ) : (
            <div>محیط آزاد تمرین لپ‌تاپ: هر برنامه دلخواه را از آیکون‌های دسکتاپ یا منوی Start باز کنید.</div>
          )}
        </div>
      )}

      {/* ==================== DESKTOP AREA ==================== */}
      <div
        dir="ltr"
        className="relative flex-1 overflow-hidden"
        onContextMenu={(e) => {
          e.preventDefault();
          openCtxAt(e.clientX, e.clientY, 'desktop');
        }}
        onTouchStart={(e) => {
          const t = e.touches[0];
          if (!t) return;
          longPressTimerRef.current = window.setTimeout(() => {
            openCtxAt(t.clientX, t.clientY, 'desktop');
          }, 550);
        }}
        onTouchEnd={() => {
          if (longPressTimerRef.current) window.clearTimeout(longPressTimerRef.current);
        }}
        onTouchMove={() => {
          if (longPressTimerRef.current) window.clearTimeout(longPressTimerRef.current);
        }}
      >
        {/* Left-Side Desktop Icons */}
        <div className="grid max-h-full w-fit grid-flow-col grid-rows-4 gap-1.5 p-2 sm:grid-rows-5">
          {DESKTOP_APPS.map((appId) => {
            const meta = APP_META[appId];
            const isSel = selectedDesktopId === appId;
            return (
              <button
                key={appId}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedDesktopId(appId);
                }}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  openAppWindow(appId);
                }}
                onContextMenu={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setSelectedDesktopId(appId);
                  openCtxAt(e.clientX, e.clientY, 'app', appId);
                }}
                className={`flex w-[70px] flex-col items-center gap-0.5 rounded-lg p-1 text-center transition ${
                  isSel ? 'bg-white/25 ring-1 ring-white/50' : 'hover:bg-white/15'
                }`}
              >
                <div className={`flex h-9 w-9 items-center justify-center rounded-lg shadow ${meta.iconBg}`}>
                  {renderAppIcon(appId, 'h-5 w-5')}
                </div>
                <span className="line-clamp-2 text-[9px] font-medium leading-tight text-white drop-shadow">
                  {meta.label}
                </span>
              </button>
            );
          })}

          {customIcons.map((c) => {
            const isSel = selectedDesktopId === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedDesktopId(c.id);
                }}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  openAppWindow(c.kind === 'folder' ? 'explorer' : c.kind);
                }}
                onContextMenu={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setSelectedDesktopId(c.id);
                  openCtxAt(e.clientX, e.clientY, 'custom', c.id);
                }}
                className={`flex w-[70px] flex-col items-center gap-0.5 rounded-lg p-1 text-center transition ${
                  isSel ? 'bg-white/25 ring-1 ring-white/50' : 'hover:bg-white/15'
                }`}
              >
                <div className={`flex h-9 w-9 items-center justify-center rounded-lg shadow ${c.kind === 'folder' ? 'bg-amber-500' : c.kind === 'word' ? 'bg-[#2B579A]' : 'bg-[#217346]'}`}>
                  {c.kind === 'folder' ? <Folder className="h-5 w-5 text-white" /> : c.kind === 'word' ? <FileText className="h-5 w-5 text-white" /> : <FileSpreadsheet className="h-5 w-5 text-white" />}
                </div>
                <span className="line-clamp-2 text-[9px] font-medium leading-tight text-white drop-shadow">{c.name}</span>
              </button>
            );
          })}
        </div>

        {/* Open Floating Windows */}
        {windows.map((win) => {
          if (win.minimized) return null;
          return (
            <div
              key={win.id}
              dir="rtl"
              onMouseDown={() => bringToFront(win.id)}
              onContextMenu={(e) => e.stopPropagation()}
              style={
                win.maximized
                  ? { inset: 0, zIndex: win.z }
                  : { left: win.x, top: win.y, width: '82%', height: '86%', zIndex: win.z }
              }
              className={`absolute flex flex-col overflow-hidden border border-slate-500/60 bg-white shadow-2xl dark:bg-slate-950 ${
                win.maximized ? 'rounded-none' : 'rounded-lg'
              }`}
            >
              {/* Colored Windows Title Bar */}
              <div
                onPointerDown={(e) => startWindowDrag(e, win.id)}
                className={`flex h-7 shrink-0 cursor-move items-center justify-between px-2.5 text-white ${win.headerBg}`}
              >
                <div className="flex min-w-0 items-center gap-1.5 text-[11px] font-bold">
                  {renderAppIcon(win.id, 'h-3.5 w-3.5')}
                  <span className="truncate">{win.title}</span>
                </div>
                <div dir="ltr" className="flex items-center gap-0.5" onPointerDown={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    onClick={() => setWindows((prev) => prev.map((w) => (w.id === win.id ? { ...w, minimized: true } : w)))}
                    className="rounded p-0.5 hover:bg-white/20"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setWindows((prev) => prev.map((w) => (w.id === win.id ? { ...w, maximized: !w.maximized } : w)))}
                    className="rounded p-0.5 hover:bg-white/20"
                  >
                    {win.maximized ? <Minimize2 className="h-3 w-3" /> : <Square className="h-3 w-3" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setWindows((prev) => prev.filter((w) => w.id !== win.id))}
                    className="rounded p-0.5 hover:bg-rose-600"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Window Content */}
              <div className="flex-1 overflow-auto bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
                {win.id === 'explorer' && <WindowsSim onSnapshot={handleSnapshot} initialView="explorer" onWallpaperChange={setWallpaper} />}
                {win.id === 'recycle' && <WindowsSim onSnapshot={handleSnapshot} initialView="trash" onWallpaperChange={setWallpaper} />}
                {win.id === 'settings' && <WindowsSim onSnapshot={handleSnapshot} initialView="settings" onWallpaperChange={setWallpaper} />}
                {win.id === 'word' && <WordSim onSnapshot={handleSnapshot} />}
                {win.id === 'excel' && <ExcelSim onSnapshot={handleSnapshot} />}
                {win.id === 'powerpoint' && <PowerPointSim onSnapshot={handleSnapshot} />}
                {win.id === 'access' && <AccessSim onSnapshot={handleSnapshot} />}
                {win.id === 'chrome' && <InternetEmailSim onSnapshot={handleSnapshot} />}
                {win.id === 'cloud' && <div className="p-2"><CloudCollabSim onSnapshot={handleSnapshot} /></div>}
              </div>
            </div>
          );
        })}

        {/* Context Menu */}
        {ctxMenu && (
          <div
            dir="rtl"
            onClick={(e) => e.stopPropagation()}
            style={{ left: ctxMenu.x, top: ctxMenu.y }}
            className="absolute z-[95] w-44 rounded-lg border border-slate-300 bg-white/95 p-1 text-[11px] text-slate-900 shadow-2xl"
          >
            {ctxMenu.targetType === 'desktop' && (
              <>
                <button type="button" onClick={() => setCtxSubNew((v) => !v)} className="flex w-full items-center justify-between rounded px-2 py-1 hover:bg-sky-50">
                  <span>New (جدید)</span>
                  <span>◀</span>
                </button>
                {ctxSubNew && (
                  <div className="mr-2 rounded bg-slate-50 p-1">
                    <button type="button" onClick={() => createDesktopItem('folder')} className="block w-full rounded px-2 py-1 text-right hover:bg-sky-100">📁 Folder</button>
                    <button type="button" onClick={() => createDesktopItem('word')} className="block w-full rounded px-2 py-1 text-right hover:bg-sky-100">📝 Word Document</button>
                    <button type="button" onClick={() => createDesktopItem('excel')} className="block w-full rounded px-2 py-1 text-right hover:bg-sky-100">📊 Excel Worksheet</button>
                  </div>
                )}
                {clipboardCustom && (
                  <button
                    type="button"
                    onClick={() => {
                      setCustomIcons((p) => [...p, { ...clipboardCustom, id: `cp_${Date.now()}`, name: `${clipboardCustom.name}_Copy` }]);
                      setCtxMenu(null);
                    }}
                    className="block w-full rounded px-2 py-1 text-right hover:bg-sky-50"
                  >
                    Paste
                  </button>
                )}
                <button type="button" onClick={() => setCtxMenu(null)} className="block w-full rounded px-2 py-1 text-right hover:bg-sky-50">Refresh</button>
                <button type="button" onClick={() => openAppWindow('settings')} className="block w-full rounded px-2 py-1 text-right hover:bg-sky-50">Display Settings</button>
              </>
            )}
            {ctxMenu.targetType === 'app' && ctxMenu.targetId && (
              <>
                <button type="button" onClick={() => openAppWindow(ctxMenu.targetId as WinAppId)} className="block w-full rounded px-2 py-1 text-right font-bold hover:bg-sky-50">Open</button>
                <button
                  type="button"
                  onClick={() => {
                    setPropsDialog(`برنامه: ${APP_META[ctxMenu.targetId as WinAppId].label}`);
                    setCtxMenu(null);
                  }}
                  className="block w-full rounded px-2 py-1 text-right hover:bg-sky-50"
                >
                  Properties
                </button>
              </>
            )}
            {ctxMenu.targetType === 'custom' && ctxMenu.targetId && (() => {
              const target = customIcons.find((i) => i.id === ctxMenu.targetId);
              if (!target) return null;
              return (
                <>
                  <button type="button" onClick={() => openAppWindow(target.kind === 'folder' ? 'explorer' : target.kind)} className="block w-full rounded px-2 py-1 text-right font-bold hover:bg-sky-50">Open</button>
                  <button type="button" onClick={() => { setRenameCustomDraft(target.name); setRenamingCustomId(target.id); setCtxMenu(null); }} className="block w-full rounded px-2 py-1 text-right hover:bg-sky-50">Rename</button>
                  <button type="button" onClick={() => { setClipboardCustom(target); setCtxMenu(null); }} className="block w-full rounded px-2 py-1 text-right hover:bg-sky-50">Copy</button>
                  <button type="button" onClick={() => { setCustomIcons((p) => p.filter((i) => i.id !== target.id)); setCtxMenu(null); }} className="block w-full rounded px-2 py-1 text-right text-rose-600 hover:bg-rose-50">Delete</button>
                  <button type="button" onClick={() => { setPropsDialog(`نام: ${target.name} · نوع: ${target.kind}`); setCtxMenu(null); }} className="block w-full rounded px-2 py-1 text-right hover:bg-sky-50">Properties</button>
                </>
              );
            })()}
          </div>
        )}

        {/* Rename Custom Icon Dialog */}
        {renamingCustomId && (
          <div className="absolute inset-0 z-[96] flex items-center justify-center bg-black/50 p-4" onClick={(e) => e.stopPropagation()}>
            <div dir="rtl" className="w-64 space-y-2 rounded-xl bg-white p-3 text-xs text-slate-900 shadow-2xl">
              <div className="font-bold">تغییر نام (Rename)</div>
              <input type="text" value={renameCustomDraft} onChange={(e) => setRenameCustomDraft(e.target.value)} className="w-full rounded border border-slate-300 px-2 py-1" autoFocus />
              <div className="flex justify-end gap-1.5">
                <button type="button" onClick={() => setRenamingCustomId(null)} className="rounded border px-2 py-1">انصراف</button>
                <button
                  type="button"
                  onClick={() => {
                    if (renameCustomDraft.trim()) setCustomIcons((p) => p.map((i) => (i.id === renamingCustomId ? { ...i, name: renameCustomDraft.trim() } : i)));
                    setRenamingCustomId(null);
                  }}
                  className="rounded bg-sky-700 px-2.5 py-1 font-bold text-white"
                >
                  تأیید
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Properties Dialog */}
        {propsDialog && (
          <div className="absolute inset-0 z-[96] flex items-center justify-center bg-black/50 p-4" onClick={(e) => e.stopPropagation()}>
            <div dir="rtl" className="w-64 space-y-2 rounded-xl bg-white p-3 text-xs text-slate-900 shadow-2xl">
              <div className="font-bold">Properties</div>
              <div>{propsDialog}</div>
              <button type="button" onClick={() => setPropsDialog(null)} className="w-full rounded bg-sky-700 py-1 font-bold text-white">بستن</button>
            </div>
          </div>
        )}

        {/* Evaluation Modal */}
        {showEvalModal && evalResult && (
          <div className="absolute inset-0 z-[98] flex items-center justify-center bg-black/60 p-3" onClick={(e) => e.stopPropagation()}>
            <div dir="rtl" className="w-full max-w-md space-y-2.5 rounded-2xl bg-white p-4 text-slate-900 shadow-2xl dark:bg-slate-900 dark:text-slate-100">
              <div className="flex items-center justify-between">
                <h3 className={`text-sm font-extrabold ${evalResult.passed ? 'text-emerald-700' : 'text-amber-700'}`}>
                  {evalResult.passed ? `🎉 قبولی! امتیاز: ${toPersianDigits(evalResult.scorePercent)}٪` : `⚠️ نیاز به تکمیل (${toPersianDigits(evalResult.scorePercent)}٪)`}
                </h3>
                <button type="button" onClick={() => setShowEvalModal(false)}><X className="h-4 w-4" /></button>
              </div>
              <div className="max-h-48 space-y-1.5 overflow-y-auto text-xs">
                {evalResult.checks.map((c, idx) => (
                  <div key={idx} className="flex items-start gap-1.5">
                    {c.passed ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> : <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />}
                    <div><span className="font-bold">{c.label}: </span><span>{c.detail}</span></div>
                  </div>
                ))}
              </div>
              {recordedSuccess && evalResult.passed && simulatorContext && simulatorContext.source !== 'free' && (
                <div className="rounded bg-emerald-50 px-2.5 py-1.5 text-[11px] font-bold text-emerald-800">
                  ✅ امتیاز و تیک قبولی در کارنامه اصلی و حافظه localStorage ثبت شد.
                </div>
              )}
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowEvalModal(false)} className="rounded border px-3 py-1 text-xs">ادامه کار</button>
                {recordedSuccess && evalResult.passed && (
                  <button type="button" onClick={handleExitLab} className="rounded bg-emerald-700 px-3 py-1 text-xs font-bold text-white">بازگشت به برنامه</button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Virtual Mouse Pointer & Touchpad */}
        {mouseActive && (
          <>
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              style={{ left: cursorPos.x, top: cursorPos.y }}
              className="pointer-events-none absolute z-[9999] drop-shadow"
            >
              <path d="M4 2L20 12L12.5 13.5L9.5 21L4 2Z" fill="#fff" stroke="#0f172a" strokeWidth="1.6" />
            </svg>
            <div
              dir="rtl"
              onClick={(e) => e.stopPropagation()}
              className="absolute bottom-2 right-2 z-[93] w-40 rounded-xl border border-white/25 bg-slate-900/90 p-1.5 text-white shadow-2xl"
            >
              <div className="mb-1 flex items-center justify-between text-[9px] font-bold text-sky-300">
                <span>🖱️ تاچ‌پد</span>
                <button type="button" onClick={() => setMouseActive(false)}>✕</button>
              </div>
              <div
                onTouchStart={(e) => {
                  const t = e.touches[0];
                  if (t) touchLastRef.current = { x: t.clientX, y: t.clientY };
                }}
                onTouchMove={handleTouchpadMove}
                onTouchEnd={() => (touchLastRef.current = null)}
                onPointerDown={(e) => { touchLastRef.current = { x: e.clientX, y: e.clientY }; }}
                onPointerMove={(e) => { if (e.buttons === 1) handleTouchpadMove(e); }}
                onPointerUp={() => (touchLastRef.current = null)}
                className="flex h-16 touch-none items-center justify-center rounded border border-white/20 bg-white/10 text-[9px] text-slate-300"
              >
                لمس و حرکت
              </div>
              <div className="mt-1 grid grid-cols-2 gap-1">
                <button type="button" onClick={() => fireVirtualClick('left')} className="rounded bg-sky-600 py-0.5 text-[9px] font-bold">کلیک چپ</button>
                <button type="button" onClick={() => fireVirtualClick('right')} className="rounded bg-slate-700 py-0.5 text-[9px] font-bold">کلیک راست</button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* ==================== START MENU ==================== */}
      {startMenuOpen && (
        <div
          dir="rtl"
          onClick={(e) => e.stopPropagation()}
          className="absolute bottom-9 left-2 z-[95] w-72 rounded-xl border border-white/20 bg-slate-900/95 p-3 text-white shadow-2xl backdrop-blur-xl"
        >
          <div className="relative mb-2">
            <Search className="pointer-events-none absolute right-2 top-1.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={startSearch}
              onChange={(e) => setStartSearch(e.target.value)}
              placeholder="جستجو در برنامه‌ها..."
              className="w-full rounded border border-white/15 bg-white/10 py-1 pr-7 pl-2 text-[11px] text-white"
            />
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {filteredStartApps.map((appId) => (
              <button key={appId} type="button" onClick={() => openAppWindow(appId)} className="flex flex-col items-center gap-0.5 rounded-lg p-1.5 hover:bg-white/10">
                <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${APP_META[appId].iconBg}`}>{renderAppIcon(appId, 'h-4 w-4')}</div>
                <span className="truncate text-[9px]">{APP_META[appId].label}</span>
              </button>
            ))}
          </div>
          <div className="mt-2 flex items-center justify-between border-t border-white/15 pt-2">
            <span className="text-[10px] text-slate-300">{activeProfile?.name || 'مهارت‌جو'}</span>
            <button type="button" onClick={handleExitLab} className="rounded bg-rose-600 px-2.5 py-0.5 text-[10px] font-bold">خروج از شبیه‌ساز</button>
          </div>
        </div>
      )}

      {/* ==================== ON-SCREEN LAPTOP KEYBOARD ==================== */}
      {keyboardOpen && (
        <LaptopKeyboard
          lang={sysLang}
          onToggleLang={() => setSysLang((l) => (l === 'FA' ? 'EN' : 'FA'))}
          getTarget={() => lastFocusedInputRef.current}
          onClose={() => setKeyboardOpen(false)}
        />
      )}

      {/* ==================== WINDOWS 11 TASKBAR ==================== */}
      <div
        dir="ltr"
        onClick={(e) => e.stopPropagation()}
        className="z-[80] flex h-9 shrink-0 items-center justify-between gap-2 border-t border-white/15 bg-slate-950/95 px-2 text-[10px]"
      >
        <button
          type="button"
          onClick={() => setStartMenuOpen((v) => !v)}
          className={`inline-flex h-7 items-center gap-1.5 rounded px-2 font-bold ${startMenuOpen ? 'bg-white/25' : 'hover:bg-white/15'}`}
        >
          <span className="grid grid-cols-2 gap-0.5">
            <span className="h-1.5 w-1.5 bg-sky-400" />
            <span className="h-1.5 w-1.5 bg-sky-400" />
            <span className="h-1.5 w-1.5 bg-sky-400" />
            <span className="h-1.5 w-1.5 bg-sky-400" />
          </span>
          <span>Start</span>
        </button>

        <div className="flex flex-1 items-center justify-center gap-1 overflow-x-auto">
          {windows.map((w) => (
            <button
              key={w.id}
              type="button"
              onClick={() => (w.minimized ? bringToFront(w.id) : setWindows((p) => p.map((x) => (x.id === w.id ? { ...x, minimized: true } : x))))}
              className={`relative flex h-7 items-center gap-1 rounded px-2 ${w.minimized ? 'bg-white/5 opacity-70' : 'bg-white/20'}`}
              title={w.title}
            >
              {renderAppIcon(w.id, 'h-4 w-4')}
              <span className={`absolute bottom-0.5 left-1/2 h-0.5 -translate-x-1/2 rounded-full ${w.minimized ? 'w-1.5 bg-slate-400' : 'w-4 bg-sky-400'}`} />
            </button>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-2 text-slate-200">
          <button
            type="button"
            onClick={() => setSysLang((l) => (l === 'FA' ? 'EN' : 'FA'))}
            className={`rounded px-1.5 py-0.5 font-bold transition ${
              sysLang === 'FA' ? 'bg-sky-700 text-white' : 'bg-amber-600 text-white'
            }`}
            title="تغییر زبان تایپ کل لپ‌تاپ (Alt+Shift)"
          >
            {sysLang}
          </button>
          <Wifi className="h-3.5 w-3.5" />
          <Volume2 className="h-3.5 w-3.5" />
          <div className="flex flex-col items-end leading-none tabular-nums">
            <span className="font-bold">{clockText}</span>
            <span className="text-[8px] text-slate-400">{dateText}</span>
          </div>
          <Maximize2 className="h-3 w-3 cursor-pointer text-slate-400 hover:text-white" onClick={() => setWindows((p) => p.map((w) => ({ ...w, maximized: !w.maximized })))} />
        </div>
      </div>
    </div>
  );
};
