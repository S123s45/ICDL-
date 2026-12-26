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
  MousePointer2,
  Presentation,
  RotateCw,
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

const renderAppIcon = (id: WinAppId, sizeClass = 'h-6 w-6') => {
  switch (id) {
    case 'explorer': return <HardDrive className={`${sizeClass} text-amber-300`} />;
    case 'recycle': return <Trash2 className={`${sizeClass} text-slate-200`} />;
    case 'settings': return <Settings className={`${sizeClass} text-sky-200`} />;
    case 'word': return <FileText className={`${sizeClass} text-white`} />;
    case 'excel': return <FileSpreadsheet className={`${sizeClass} text-white`} />;
    case 'powerpoint': return <Presentation className={`${sizeClass} text-white`} />;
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

  const [wallpaper, setWallpaper] = useState<'sky' | 'slate' | 'emerald' | 'indigo'>('sky');
  const [missionOpen, setMissionOpen] = useState(true);
  const [landscapeMode, setLandscapeMode] = useState(false);
  const [startMenuOpen, setStartMenuOpen] = useState(false);
  const [startSearch, setStartSearch] = useState('');
  const [sysLang, setSysLang] = useState<'FA' | 'EN'>('FA');
  const [clockText, setClockText] = useState('');
  const [dateText, setDateText] = useState('');
  const [selectedDesktopId, setSelectedDesktopId] = useState<string | null>(null);
  const [customIcons, setCustomIcons] = useState<DesktopCustomIcon[]>([]);
  const [evalResult, setEvalResult] = useState<SimEvalOutput | null>(null);
  const [recordedSuccess, setRecordedSuccess] = useState(false);
  const [showEvalModal, setShowEvalModal] = useState(false);

  // Virtual Mouse & Touchpad state
  const [mouseActive, setMouseActive] = useState(false);
  const [cursorPos, setCursorPos] = useState({ x: 180, y: 220 });
  const touchLastRef = useRef<{ x: number; y: number } | null>(null);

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

  // Windows stack
  const zCounterRef = useRef(20);
  const [windows, setWindows] = useState<OpenWindowState[]>([]);

  // Per-module snapshots so all actions across open windows are preserved
  const snapshotsRef = useRef<Partial<Record<SkillModuleId, SimSnapshot>>>({});
  const [activeEvalModule, setActiveEvalModule] = useState<SkillModuleId>(
    simulatorContext?.moduleId || 'computer-essentials'
  );

  // Live clock
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClockText(now.toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }));
      setDateText(now.toLocaleDateString('fa-IR'));
    };
    updateClock();
    const timer = window.setInterval(updateClock, 15000);
    return () => window.clearInterval(timer);
  }, []);

  const openAppWindow = useCallback((appId: WinAppId) => {
    const meta = APP_META[appId];
    setActiveEvalModule(meta.moduleId);
    setStartMenuOpen(false);
    setCtxMenu(null);
    zCounterRef.current += 1;
    const nextZ = zCounterRef.current;
    const isNarrow = typeof window !== 'undefined' && window.innerWidth < 768;
    setWindows((prev) => {
      const existing = prev.find((w) => w.id === appId);
      if (existing) {
        return prev.map((w) => (w.id === appId ? { ...w, minimized: false, z: nextZ } : w));
      }
      const offset = (prev.length % 5) * 22;
      return [
        ...prev,
        {
          id: appId,
          title: meta.title,
          headerBg: meta.headerBg,
          minimized: false,
          maximized: isNarrow,
          z: nextZ,
          x: 96 + offset,
          y: 18 + offset,
        },
      ];
    });
  }, []);

  // Auto-open the matching app when launched from any of the 350 exercises or 350 practical exams
  useEffect(() => {
    if (simulatorContext?.moduleId) {
      setActiveEvalModule(simulatorContext.moduleId);
      setEvalResult(null);
      setRecordedSuccess(false);
      setShowEvalModal(false);
      const targetApp = MODULE_DEFAULT_APP[simulatorContext.moduleId];
      openAppWindow(targetApp);
    }
  }, [simulatorContext?.itemId, simulatorContext?.source, simulatorContext?.moduleId, openAppWindow]);

  const handleSnapshot = useCallback((snap: SimSnapshot) => {
    snapshotsRef.current[snap.moduleId] = snap;
  }, []);

  const handleExitLab = () => {
    try {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
    } catch {
      // ignore
    }
    if (simulatorContext?.source === 'exercise') setActiveSection('exercises');
    else if (simulatorContext?.source === 'practical-exam') setActiveSection('practical-exams');
    else setActiveSection('dashboard');
  };

  const handleToggleLandscapeFullscreen = async () => {
    const next = !landscapeMode;
    setLandscapeMode(next);
    try {
      if (next) {
        if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
          await document.documentElement.requestFullscreen();
        }
        const ori = screen.orientation as unknown as { lock?: (o: string) => Promise<void> };
        if (ori?.lock) {
          await ori.lock('landscape').catch(() => {});
        }
      } else {
        if (document.fullscreenElement) {
          await document.exitFullscreen();
        }
        const ori = screen.orientation as unknown as { unlock?: () => void };
        ori?.unlock?.();
      }
    } catch {
      // graceful fallback on iOS/WebView
    }
  };

  const bringToFront = (id: WinAppId) => {
    zCounterRef.current += 1;
    const z = zCounterRef.current;
    setWindows((prev) => prev.map((w) => (w.id === id ? { ...w, z, minimized: false } : w)));
    setActiveEvalModule(APP_META[id].moduleId);
  };

  // Dragging window titlebar
  const startWindowDrag = (e: React.PointerEvent, id: WinAppId) => {
    const win = windows.find((w) => w.id === id);
    if (!win || win.maximized) return;
    bringToFront(id);
    const startX = e.clientX;
    const startY = e.clientY;
    const initX = win.x;
    const initY = win.y;
    const onMove = (ev: PointerEvent) => {
      setWindows((prev) =>
        prev.map((w) =>
          w.id === id ? { ...w, x: Math.max(0, initX + (ev.clientX - startX)), y: Math.max(0, initY + (ev.clientY - startY)) } : w
        )
      );
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  // Virtual touchpad drag & clicks
  const handleTouchpadMove = (e: React.TouchEvent | React.PointerEvent) => {
    const pt = 'touches' in e ? e.touches[0] : e;
    if (!pt) return;
    if (touchLastRef.current) {
      const dx = (pt.clientX - touchLastRef.current.x) * 1.9;
      const dy = (pt.clientY - touchLastRef.current.y) * 1.9;
      setCursorPos((p) => ({
        x: Math.max(4, Math.min(window.innerWidth - 10, p.x + dx)),
        y: Math.max(4, Math.min(window.innerHeight - 10, p.y + dy)),
      }));
    }
    touchLastRef.current = { x: pt.clientX, y: pt.clientY };
  };

  const fireVirtualClick = (button: 'left' | 'right') => {
    const el = document.elementFromPoint(cursorPos.x, cursorPos.y) as HTMLElement | null;
    if (!el) return;
    if (button === 'left') {
      el.focus?.();
      el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: cursorPos.x, clientY: cursorPos.y }));
    } else {
      el.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2, clientX: cursorPos.x, clientY: cursorPos.y }));
    }
  };

  // Create desktop shortcut item via context menu
  const createDesktopItem = (kind: DesktopCustomIcon['kind']) => {
    const count = customIcons.length + 1;
    const label = kind === 'folder' ? `New Folder ${count}` : kind === 'word' ? `Document_${count}.docx` : `Sheet_${count}.xlsx`;
    const newItem: DesktopCustomIcon = { id: `cust_${Date.now()}`, name: label, kind };
    setCustomIcons((prev) => [...prev, newItem]);
    // Log folder creation on computer-essentials snapshot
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
    const safeX = Math.min(clientX, Math.max(12, window.innerWidth - 205));
    const safeY = Math.min(clientY, Math.max(12, window.innerHeight - 250));
    setCtxSubNew(false);
    setCtxMenu({ x: safeX, y: safeY, targetType, targetId });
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
          'این آزمون عملی در شبیه‌ساز دسکتاپ ویندوز و آفیس با موفقیت ارزیابی و نمره آن مستقیماً در کارنامه اصلی شما ثبت شد.',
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

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col overflow-hidden select-none text-white"
      style={{ background: WALLPAPER_MAP[wallpaper] }}
      onClick={() => {
        setCtxMenu(null);
        setStartMenuOpen(false);
      }}
    >
      {/* ==================== TOP COLLAPSIBLE MISSION BAR ==================== */}
      <div className="z-[70] border-b border-white/15 bg-slate-950/90 px-2.5 py-1.5 backdrop-blur-md">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setMissionOpen((v) => !v)}
              className="inline-flex shrink-0 items-center gap-1 rounded-md bg-white/10 px-2 py-1 text-[11px] font-bold hover:bg-white/20"
            >
              {missionOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
              <span>مأموریت</span>
            </button>
            <div className="truncate text-xs font-bold text-sky-200">
              {simulatorContext && simulatorContext.source !== 'free'
                ? simulatorContext.title
                : '🖥️ محیط آزاد شبیه‌ساز ویندوز ۱۰/۱۱ و آفیس'}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => void handleToggleLandscapeFullscreen()}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold transition ${
                landscapeMode ? 'bg-sky-600 text-white' : 'bg-white/10 text-slate-100 hover:bg-white/20'
              }`}
            >
              <RotateCw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">چرخش افقی / تمام‌صفحه</span>
              <span className="sm:hidden">تمام‌صفحه</span>
            </button>
            <button
              type="button"
              onClick={() => setMouseActive((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold transition ${
                mouseActive ? 'bg-indigo-600 text-white' : 'bg-white/10 text-slate-100 hover:bg-white/20'
              }`}
            >
              <MousePointer2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">تاچ‌پد و ماوس مجازی</span>
              <span className="sm:hidden">ماوس</span>
            </button>
            <button
              type="button"
              onClick={handleEvaluateAndSave}
              className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1 text-[11px] font-extrabold text-white shadow hover:bg-emerald-500"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>بررسی و ثبت نتیجه</span>
            </button>
            <button
              type="button"
              onClick={handleExitLab}
              title="خروج از شبیه‌ساز"
              className="rounded-md bg-rose-600/80 p-1 text-white hover:bg-rose-600"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {missionOpen && simulatorContext && simulatorContext.source !== 'free' && (
          <div className="mt-1.5 max-h-24 overflow-y-auto border-t border-white/10 pt-1.5 text-[11px] leading-5 text-slate-200">
            {simulatorContext.description && <div className="font-medium text-white/95">{simulatorContext.description}</div>}
            {simulatorContext.steps && simulatorContext.steps.length > 0 && (
              <ol className="mt-1 list-decimal space-y-0.5 pr-4 text-slate-300">
                {simulatorContext.steps.map((s, idx) => (
                  <li key={idx}>{s}</li>
                ))}
              </ol>
            )}
          </div>
        )}
      </div>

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
        <div className="grid max-h-full w-fit grid-flow-col grid-rows-5 gap-2 p-3 sm:grid-rows-6">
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
                className={`flex w-[78px] flex-col items-center gap-1 rounded-lg p-1.5 text-center transition ${
                  isSel ? 'bg-white/25 ring-1 ring-white/50' : 'hover:bg-white/15'
                }`}
              >
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl shadow-md ${meta.iconBg}`}>
                  {renderAppIcon(appId, 'h-6 w-6')}
                </div>
                <span className="line-clamp-2 text-[10px] font-medium leading-tight text-white drop-shadow">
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
                className={`flex w-[78px] flex-col items-center gap-1 rounded-lg p-1.5 text-center transition ${
                  isSel ? 'bg-white/25 ring-1 ring-white/50' : 'hover:bg-white/15'
                }`}
              >
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl shadow-md ${c.kind === 'folder' ? 'bg-amber-500' : c.kind === 'word' ? 'bg-[#2B579A]' : 'bg-[#217346]'}`}>
                  {c.kind === 'folder' ? <Folder className="h-6 w-6 text-white" /> : c.kind === 'word' ? <FileText className="h-6 w-6 text-white" /> : <FileSpreadsheet className="h-6 w-6 text-white" />}
                </div>
                <span className="line-clamp-2 text-[10px] font-medium leading-tight text-white drop-shadow">
                  {c.name}
                </span>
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
                  : { left: win.x, top: win.y, width: 'min(92vw, 940px)', height: 'min(78vh, 580px)', zIndex: win.z }
              }
              className={`absolute flex flex-col overflow-hidden border border-slate-500/60 bg-white shadow-2xl dark:bg-slate-950 ${
                win.maximized ? 'rounded-none' : 'rounded-xl'
              }`}
            >
              {/* Colored Windows Title Bar */}
              <div
                onPointerDown={(e) => startWindowDrag(e, win.id)}
                className={`flex h-9 shrink-0 cursor-move items-center justify-between px-3 text-white ${win.headerBg}`}
              >
                <div className="flex min-w-0 items-center gap-2 text-xs font-bold">
                  {renderAppIcon(win.id, 'h-4 w-4')}
                  <span className="truncate">{win.title}</span>
                </div>
                <div dir="ltr" className="flex items-center gap-1" onPointerDown={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    onClick={() => setWindows((prev) => prev.map((w) => (w.id === win.id ? { ...w, minimized: true } : w)))}
                    title="Minimize"
                    className="rounded p-1 hover:bg-white/20"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setWindows((prev) => prev.map((w) => (w.id === win.id ? { ...w, maximized: !w.maximized } : w)))}
                    title="Maximize / Restore"
                    className="rounded p-1 hover:bg-white/20"
                  >
                    {win.maximized ? <Minimize2 className="h-3.5 w-3.5" /> : <Square className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setWindows((prev) => prev.filter((w) => w.id !== win.id))}
                    title="Close"
                    className="rounded p-1 hover:bg-rose-600"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Window Body */}
              <div className="flex-1 overflow-auto bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
                {win.id === 'explorer' && <WindowsSim onSnapshot={handleSnapshot} initialView="explorer" onWallpaperChange={setWallpaper} />}
                {win.id === 'recycle' && <WindowsSim onSnapshot={handleSnapshot} initialView="trash" onWallpaperChange={setWallpaper} />}
                {win.id === 'settings' && <WindowsSim onSnapshot={handleSnapshot} initialView="settings" onWallpaperChange={setWallpaper} />}
                {win.id === 'word' && <WordSim onSnapshot={handleSnapshot} />}
                {win.id === 'excel' && <ExcelSim onSnapshot={handleSnapshot} />}
                {win.id === 'powerpoint' && <PowerPointSim onSnapshot={handleSnapshot} />}
                {win.id === 'access' && <AccessSim onSnapshot={handleSnapshot} />}
                {win.id === 'chrome' && <div className="p-2"><InternetEmailSim onSnapshot={handleSnapshot} /></div>}
                {win.id === 'cloud' && <div className="p-2"><CloudCollabSim onSnapshot={handleSnapshot} /></div>}
              </div>
            </div>
          );
        })}

        {/* Rename Custom Desktop Icon Modal */}
        {renamingCustomId && (
          <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 p-4" onClick={(e) => e.stopPropagation()}>
            <div dir="rtl" className="w-full max-w-xs space-y-3 rounded-xl bg-white p-4 text-slate-900 shadow-2xl">
              <div className="text-xs font-bold">تغییر نام (Rename)</div>
              <input type="text" value={renameCustomDraft} onChange={(e) => setRenameCustomDraft(e.target.value)} className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs" autoFocus />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setRenamingCustomId(null)} className="rounded border border-slate-300 px-3 py-1 text-xs">انصراف</button>
                <button
                  type="button"
                  onClick={() => {
                    if (renameCustomDraft.trim()) {
                      setCustomIcons((p) => p.map((i) => (i.id === renamingCustomId ? { ...i, name: renameCustomDraft.trim() } : i)));
                    }
                    setRenamingCustomId(null);
                  }}
                  className="rounded bg-sky-700 px-3 py-1 text-xs font-bold text-white"
                >
                  تأیید
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Properties Dialog */}
        {propsDialog && (
          <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 p-4" onClick={(e) => e.stopPropagation()}>
            <div dir="rtl" className="w-full max-w-xs space-y-2 rounded-xl bg-white p-4 text-xs text-slate-900 shadow-2xl">
              <div className="font-bold">ویژگی‌ها (Properties)</div>
              <div>{propsDialog}</div>
              <button type="button" onClick={() => setPropsDialog(null)} className="mt-2 w-full rounded bg-sky-700 py-1.5 font-bold text-white">بستن</button>
            </div>
          </div>
        )}

        {/* Right-Click Context Menu */}
        {ctxMenu && (
          <div
            dir="rtl"
            onClick={(e) => e.stopPropagation()}
            style={{ left: ctxMenu.x, top: ctxMenu.y }}
            className="fixed z-[95] w-48 rounded-xl border border-slate-300 bg-white/95 p-1 text-xs text-slate-900 shadow-2xl backdrop-blur"
          >
            {ctxMenu.targetType === 'desktop' && (
              <>
                <button
                  type="button"
                  onClick={() => setCtxSubNew((v) => !v)}
                  className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 hover:bg-sky-50"
                >
                  <span>جدید (New)</span>
                  <span>◀</span>
                </button>
                {ctxSubNew && (
                  <div className="mr-2 space-y-0.5 rounded-lg bg-slate-50 p-1">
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
                    className="block w-full rounded-lg px-2.5 py-1.5 text-right hover:bg-sky-50"
                  >
                    Paste (جای‌گذاری)
                  </button>
                )}
                <button type="button" onClick={() => setCtxMenu(null)} className="block w-full rounded-lg px-2.5 py-1.5 text-right hover:bg-sky-50">Refresh (نوسازی)</button>
                <button type="button" onClick={() => openAppWindow('settings')} className="block w-full rounded-lg px-2.5 py-1.5 text-right hover:bg-sky-50">Display Settings</button>
              </>
            )}

            {ctxMenu.targetType === 'app' && ctxMenu.targetId && (
              <>
                <button type="button" onClick={() => openAppWindow(ctxMenu.targetId as WinAppId)} className="block w-full rounded-lg px-2.5 py-1.5 text-right font-bold hover:bg-sky-50">Open (باز کردن)</button>
                <button
                  type="button"
                  onClick={() => {
                    setPropsDialog(`برنامه: ${APP_META[ctxMenu.targetId as WinAppId].label} — نوع: Shortcut`);
                    setCtxMenu(null);
                  }}
                  className="block w-full rounded-lg px-2.5 py-1.5 text-right hover:bg-sky-50"
                >
                  Properties (ویژگی‌ها)
                </button>
              </>
            )}

            {ctxMenu.targetType === 'custom' && ctxMenu.targetId && (() => {
              const target = customIcons.find((i) => i.id === ctxMenu.targetId);
              if (!target) return null;
              return (
                <>
                  <button type="button" onClick={() => openAppWindow(target.kind === 'folder' ? 'explorer' : target.kind)} className="block w-full rounded-lg px-2.5 py-1.5 text-right font-bold hover:bg-sky-50">Open (باز کردن)</button>
                  <button
                    type="button"
                    onClick={() => {
                      setRenameCustomDraft(target.name);
                      setRenamingCustomId(target.id);
                      setCtxMenu(null);
                    }}
                    className="block w-full rounded-lg px-2.5 py-1.5 text-right hover:bg-sky-50"
                  >
                    Rename (تغییر نام)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setClipboardCustom(target);
                      setCtxMenu(null);
                    }}
                    className="block w-full rounded-lg px-2.5 py-1.5 text-right hover:bg-sky-50"
                  >
                    Copy (کپی)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCustomIcons((p) => p.filter((i) => i.id !== target.id));
                      setCtxMenu(null);
                    }}
                    className="block w-full rounded-lg px-2.5 py-1.5 text-right text-rose-600 hover:bg-rose-50"
                  >
                    Delete (حذف)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPropsDialog(`نام: ${target.name} · نوع: ${target.kind}`);
                      setCtxMenu(null);
                    }}
                    className="block w-full rounded-lg px-2.5 py-1.5 text-right hover:bg-sky-50"
                  >
                    Properties
                  </button>
                </>
              );
            })()}
          </div>
        )}

        {/* Evaluation Result Modal */}
        {showEvalModal && evalResult && (
          <div className="fixed inset-0 z-[98] flex items-center justify-center bg-black/60 p-4" onClick={(e) => e.stopPropagation()}>
            <div dir="rtl" className="w-full max-w-md space-y-3 rounded-2xl bg-white p-5 text-slate-900 shadow-2xl dark:bg-slate-900 dark:text-slate-100">
              <div className="flex items-center justify-between">
                <h3 className={`text-sm font-extrabold ${evalResult.passed ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}`}>
                  {evalResult.passed
                    ? `🎉 قبولی! امتیاز: ${toPersianDigits(evalResult.scorePercent)}٪`
                    : `⚠️ نیاز به تکمیل (${toPersianDigits(evalResult.scorePercent)}٪)`}
                </h3>
                <button type="button" onClick={() => setShowEvalModal(false)} className="rounded p-1 hover:bg-slate-100 dark:hover:bg-slate-800">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="max-h-60 space-y-2 overflow-y-auto">
                {evalResult.checks.map((c, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-xs">
                    {c.passed ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> : <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />}
                    <div>
                      <span className="font-bold">{c.label}: </span>
                      <span className="text-slate-600 dark:text-slate-300">{c.detail}</span>
                    </div>
                  </div>
                ))}
              </div>
              {recordedSuccess && evalResult.passed && simulatorContext && simulatorContext.source !== 'free' && (
                <div className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200">
                  ✅ امتیاز و تیک قبولی در کارنامه اصلی و حافظه localStorage ثبت شد.
                </div>
              )}
              <div className="flex flex-wrap justify-end gap-2 pt-1">
                <button type="button" onClick={() => setShowEvalModal(false)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold dark:border-slate-700">
                  ادامه کار در شبیه‌ساز
                </button>
                {recordedSuccess && evalResult.passed && (
                  <button type="button" onClick={handleExitLab} className="rounded-lg bg-emerald-700 px-3.5 py-1.5 text-xs font-bold text-white">
                    بازگشت به برنامه اصلی
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ==================== START MENU ==================== */}
      {startMenuOpen && (
        <div
          dir="rtl"
          onClick={(e) => e.stopPropagation()}
          className="fixed bottom-12 left-2 z-[85] w-80 max-w-[94vw] rounded-2xl border border-white/20 bg-slate-900/95 p-4 text-white shadow-2xl backdrop-blur-xl"
        >
          <div className="relative mb-3">
            <Search className="pointer-events-none absolute right-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={startSearch}
              onChange={(e) => setStartSearch(e.target.value)}
              placeholder="جستجو در برنامه‌ها..."
              className="w-full rounded-lg border border-white/15 bg-white/10 py-1.5 pr-8 pl-2 text-xs text-white placeholder:text-slate-400 focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            {filteredStartApps.map((appId) => (
              <button
                key={appId}
                type="button"
                onClick={() => openAppWindow(appId)}
                className="flex flex-col items-center gap-1 rounded-xl p-2 text-center hover:bg-white/10"
              >
                <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${APP_META[appId].iconBg}`}>
                  {renderAppIcon(appId, 'h-5 w-5')}
                </div>
                <span className="truncate text-[10px]">{APP_META[appId].label}</span>
              </button>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-white/15 pt-2.5">
            <span className="text-[11px] font-semibold text-slate-300">
              {activeProfile?.name || 'مهارت‌جو'}
            </span>
            <button
              type="button"
              onClick={handleExitLab}
              className="rounded-lg bg-rose-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-rose-500"
            >
              خروج از شبیه‌ساز
            </button>
          </div>
        </div>
      )}

      {/* ==================== VIRTUAL MOUSE & TOUCHPAD ==================== */}
      {mouseActive && (
        <>
          {/* Virtual Arrow Pointer */}
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            style={{ left: cursorPos.x, top: cursorPos.y }}
            className="pointer-events-none fixed z-[9999] drop-shadow-md"
          >
            <path d="M4 2L20 12L12.5 13.5L9.5 21L4 2Z" fill="#ffffff" stroke="#0f172a" strokeWidth="1.6" />
          </svg>

          {/* Compact Touchpad Widget */}
          <div
            dir="rtl"
            onClick={(e) => e.stopPropagation()}
            className="fixed bottom-13 right-2 z-[90] w-44 rounded-xl border border-white/25 bg-slate-900/90 p-2 text-white shadow-2xl backdrop-blur"
          >
            <div className="mb-1 flex items-center justify-between text-[10px] font-bold text-sky-300">
              <span>🖱️ تاچ‌پد مجازی</span>
              <button type="button" onClick={() => setMouseActive(false)} className="text-slate-300 hover:text-white">✕</button>
            </div>
            <div
              onTouchStart={(e) => {
                const t = e.touches[0];
                if (t) touchLastRef.current = { x: t.clientX, y: t.clientY };
              }}
              onTouchMove={handleTouchpadMove}
              onTouchEnd={() => (touchLastRef.current = null)}
              onPointerDown={(e) => {
                touchLastRef.current = { x: e.clientX, y: e.clientY };
              }}
              onPointerMove={(e) => {
                if (e.buttons === 1) handleTouchpadMove(e);
              }}
              onPointerUp={() => (touchLastRef.current = null)}
              className="flex h-20 touch-none items-center justify-center rounded-lg border border-white/20 bg-white/10 text-[10px] text-slate-300"
            >
              انگشت را بکشید
            </div>
            <div className="mt-1.5 grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => fireVirtualClick('left')}
                className="rounded-lg bg-sky-600 py-1 text-[10px] font-bold hover:bg-sky-500"
              >
                کلیک چپ
              </button>
              <button
                type="button"
                onClick={() => fireVirtualClick('right')}
                className="rounded-lg bg-slate-700 py-1 text-[10px] font-bold hover:bg-slate-600"
              >
                کلیک راست
              </button>
            </div>
          </div>
        </>
      )}

      {/* ==================== WINDOWS TASKBAR ==================== */}
      <div
        dir="ltr"
        onClick={(e) => e.stopPropagation()}
        className="z-[80] flex h-11 shrink-0 items-center justify-between gap-2 border-t border-white/15 bg-slate-950/90 px-2 backdrop-blur-xl"
      >
        {/* Start Button */}
        <button
          type="button"
          onClick={() => setStartMenuOpen((v) => !v)}
          className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-bold transition ${
            startMenuOpen ? 'bg-white/25' : 'hover:bg-white/15'
          }`}
        >
          <span className="grid grid-cols-2 gap-0.5">
            <span className="h-1.5 w-1.5 bg-sky-400" />
            <span className="h-1.5 w-1.5 bg-sky-400" />
            <span className="h-1.5 w-1.5 bg-sky-400" />
            <span className="h-1.5 w-1.5 bg-sky-400" />
          </span>
          <span className="hidden sm:inline">Start</span>
        </button>

        {/* Center Open Apps */}
        <div className="flex flex-1 items-center justify-center gap-1.5 overflow-x-auto">
          {windows.map((w) => (
            <button
              key={w.id}
              type="button"
              onClick={() =>
                w.minimized ? bringToFront(w.id) : setWindows((p) => p.map((x) => (x.id === w.id ? { ...x, minimized: true } : x)))
              }
              title={w.title}
              className={`relative flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs transition ${
                w.minimized ? 'bg-white/5 opacity-70' : 'bg-white/20'
              }`}
            >
              {renderAppIcon(w.id, 'h-4 w-4')}
              <span className={`absolute bottom-0.5 left-1/2 h-0.5 -translate-x-1/2 rounded-full ${w.minimized ? 'w-1.5 bg-slate-400' : 'w-4 bg-sky-400'}`} />
            </button>
          ))}
        </div>

        {/* Right System Tray */}
        <div className="flex shrink-0 items-center gap-2 text-[10px] text-slate-200">
          <button
            type="button"
            onClick={() => setSysLang((l) => (l === 'FA' ? 'EN' : 'FA'))}
            className="rounded px-1.5 py-0.5 font-bold hover:bg-white/15"
            title="تغییر زبان صفحه‌کلید"
          >
            {sysLang}
          </button>
          <Wifi className="hidden h-3.5 w-3.5 sm:block" />
          <Volume2 className="hidden h-3.5 w-3.5 sm:block" />
          <div className="flex flex-col items-end leading-tight tabular-nums">
            <span className="font-bold">{clockText}</span>
            <span className="text-[9px] text-slate-400">{dateText}</span>
          </div>
          <Maximize2
            className="hidden h-3 w-3 cursor-pointer text-slate-400 hover:text-white md:block"
            onClick={() => void handleToggleLandscapeFullscreen()}
          />
        </div>
      </div>
    </div>
  );
};
