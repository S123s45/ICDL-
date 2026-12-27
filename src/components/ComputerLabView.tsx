import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  Cloud,
  Database,
  FileSpreadsheet,
  FileText,
  Folder,
  Globe,
  HardDrive,
  Keyboard,
  LayoutGrid,
  Minimize2,
  Minus,
  MousePointer2,
  Power,
  Presentation,
  Search,
  Settings,
  Square,
  Trash2,
  Volume2,
  Wifi,
  X,
  XCircle,
} from 'lucide-react';
import laptopDeskHero from '../assets/images/laptop_desk_hero.jpg';
import win11BloomWallpaper from '../assets/images/win11_bloom_wallpaper.jpg';
import { useApp } from '../context/AppContext';
import { PracticalSubmission, SkillModuleId } from '../types/icdl';
import { toPersianDigits } from '../utils/assets';
import { AccessSim } from './simulator/AccessSim';
import { CloudCollabSim } from './simulator/CloudCollabSim';
import { evaluateSimulatorSnapshot } from './simulator/evaluator';
import { ExcelSim } from './simulator/ExcelSim';
import { InternetEmailSim } from './simulator/InternetEmailSim';
import { emitSimShortcut, EN_TO_FA_MAP, insertTextIntoElement } from './simulator/keyboardMap';
import { LaptopKeyboard, scrollElementCaretIntoView } from './simulator/LaptopKeyboard';
import { PowerPointSim } from './simulator/PowerPointSim';
import { createEmptySnapshot, SimEvalOutput, SimSnapshot } from './simulator/types';
import { WindowsSim } from './simulator/WindowsSim';
import { WordSim } from './simulator/WordSim';

type PowerStage = 'power-off' | 'booting' | 'desktop';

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
  w: number;
  h: number;
}

interface DesktopCustomIcon {
  id: string;
  name: string;
  kind: 'folder' | 'word' | 'excel';
}

const APP_META: Record<WinAppId, { title: string; label: string; moduleId: SkillModuleId; headerBg: string; iconBg: string }> = {
  explorer: { title: 'File Explorer — This PC', label: 'This PC', moduleId: 'computer-essentials', headerBg: 'bg-[#1e293b]', iconBg: 'bg-amber-500' },
  recycle: { title: 'Recycle Bin', label: 'Recycle Bin', moduleId: 'computer-essentials', headerBg: 'bg-[#1e293b]', iconBg: 'bg-slate-600' },
  settings: { title: 'Control Panel / Settings', label: 'Settings', moduleId: 'computer-essentials', headerBg: 'bg-[#0f172a]', iconBg: 'bg-sky-700' },
  word: { title: 'Document1.docx — Microsoft Word', label: 'Microsoft Word', moduleId: 'word-processing', headerBg: 'bg-[#2B579A]', iconBg: 'bg-[#2B579A]' },
  excel: { title: 'Book1.xlsx — Microsoft Excel', label: 'Microsoft Excel', moduleId: 'spreadsheets', headerBg: 'bg-[#217346]', iconBg: 'bg-[#217346]' },
  powerpoint: { title: 'Presentation1.pptx — PowerPoint', label: 'PowerPoint', moduleId: 'presentation', headerBg: 'bg-[#D24726]', iconBg: 'bg-[#D24726]' },
  access: { title: 'Students.accdb — Microsoft Access', label: 'Microsoft Access', moduleId: 'database', headerBg: 'bg-[#A4373A]', iconBg: 'bg-[#A4373A]' },
  chrome: { title: 'Google Chrome — وب و ایمیل', label: 'Google Chrome', moduleId: 'online-essentials', headerBg: 'bg-[#1d4ed8]', iconBg: 'bg-blue-600' },
  cloud: { title: 'Cloud Drive — فضای ابری', label: 'Cloud Drive', moduleId: 'digital-collaboration', headerBg: 'bg-[#4338ca]', iconBg: 'bg-indigo-600' },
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

const DESKTOP_APPS: WinAppId[] = ['explorer', 'recycle', 'settings', 'word', 'excel', 'powerpoint', 'access', 'chrome', 'cloud'];

const renderAppIcon = (id: WinAppId, sizeClass = 'h-5 w-5') => {
  switch (id) {
    case 'explorer': return <HardDrive className={`${sizeClass} text-amber-100`} />;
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

const WALLPAPER_CSS: Record<'sky' | 'slate' | 'emerald' | 'indigo', React.CSSProperties> = {
  sky: {
    backgroundImage: `url(${win11BloomWallpaper})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundColor: '#0c1e4a',
  },
  slate: {
    background: 'radial-gradient(circle at 50% 35%, #475569 0%, #1e293b 48%, #020617 100%)',
  },
  emerald: {
    background: 'radial-gradient(circle at 58% 35%, #10b981 0%, #065f46 45%, #022c22 100%)',
  },
  indigo: {
    background: 'radial-gradient(circle at 55% 40%, #6366f1 0%, #3730a3 44%, #1e1b4b 100%)',
  },
};

export const ComputerLabView: React.FC = () => {
  const {
    activeProfile,
    simulatorContext,
    setActiveSection,
    completeExerciseViaSimulator,
    recordPracticalSubmission,
  } = useApp();

  const [powerStage, setPowerStage] = useState<PowerStage>('power-off');
  const [isPortrait, setIsPortrait] = useState<boolean>(
    () => typeof window !== 'undefined' && window.innerHeight > window.innerWidth
  );
  const [wallpaper, setWallpaper] = useState<'sky' | 'slate' | 'emerald' | 'indigo'>('sky');
  const [fabOpen, setFabOpen] = useState(false);
  const [fabPos, setFabPos] = useState<{ x: number; y: number }>({ x: 10, y: 132 });
  const fabDraggedRef = useRef(false);
  const [missionOpen, setMissionOpen] = useState(false);
  const [startMenuOpen, setStartMenuOpen] = useState(false);
  const [startSearch, setStartSearch] = useState('');
  const [altTabOpen, setAltTabOpen] = useState(false);
  const [sysLang, setSysLang] = useState<'FA' | 'EN'>('FA');
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [vkHeight, setVkHeight] = useState(0);
  const [nativeKbHeight, setNativeKbHeight] = useState(0);
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const activeKeyTimerRef = useRef<number | null>(null);

  const [clockText, setClockText] = useState('');
  const [dateText, setDateText] = useState('');
  const [selectedDesktopId, setSelectedDesktopId] = useState<string | null>(null);
  const [customIcons, setCustomIcons] = useState<DesktopCustomIcon[]>([]);
  const [evalResult, setEvalResult] = useState<SimEvalOutput | null>(null);
  const [recordedSuccess, setRecordedSuccess] = useState(false);
  const [showEvalModal, setShowEvalModal] = useState(false);

  // Virtual Mouse & Touchpad state
  const [mouseActive, setMouseActive] = useState(false);
  const [cursorPos, setCursorPos] = useState({ x: 260, y: 180 });
  const touchLastRef = useRef<{ x: number; y: number } | null>(null);

  const lastFocusedInputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);

  // Acrylic right-click context menu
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
  const bootTimerRef = useRef<number | null>(null);

  const deskWidth = isPortrait
    ? typeof window !== 'undefined' ? window.innerHeight : 800
    : typeof window !== 'undefined' ? window.innerWidth : 1024;
  const deskHeight = isPortrait
    ? typeof window !== 'undefined' ? window.innerWidth : 400
    : typeof window !== 'undefined' ? window.innerHeight : 768;

  // Map viewport client coords into laptop desktop space (handles forced 90° rotation)
  const toDeskCoords = useCallback(
    (clientX: number, clientY: number) => {
      if (!isPortrait) return { x: clientX, y: clientY };
      return { x: clientY, y: window.innerWidth - clientX };
    },
    [isPortrait]
  );

  const toDeskDelta = useCallback(
    (dx: number, dy: number) => {
      if (!isPortrait) return { dx, dy };
      return { dx: dy, dy: -dx };
    },
    [isPortrait]
  );

  const openAppWindow = useCallback((appId: WinAppId) => {
    const meta = APP_META[appId];
    setActiveEvalModule(meta.moduleId);
    setStartMenuOpen(false);
    setCtxMenu(null);
    setAltTabOpen(false);
    zCounterRef.current += 1;
    const nextZ = zCounterRef.current;
    setWindows((prev) => {
      const existing = prev.find((w) => w.id === appId);
      if (existing) {
        return prev.map((w) => (w.id === appId ? { ...w, minimized: false, z: nextZ } : w));
      }
      const offset = (prev.length % 4) * 20;
      return [
        ...prev,
        {
          id: appId,
          title: meta.title,
          headerBg: meta.headerBg,
          minimized: false,
          maximized: true,
          z: nextZ,
          x: 78 + offset,
          y: 16 + offset,
          w: 680,
          h: 390,
        },
      ];
    });
  }, []);

  const handlePowerOnLaptop = () => {
    try {
      const el = document.documentElement;
      el.requestFullscreen?.().catch(() => {});
    } catch {
      // safe fallback
    }
    try {
      const ori = screen.orientation as unknown as { lock?: (o: string) => Promise<void> };
      ori?.lock?.('landscape').catch(() => {});
    } catch {
      // CSS 90deg rotation already enforces landscape
    }
    setPowerStage('booting');
    if (bootTimerRef.current) window.clearTimeout(bootTimerRef.current);
    bootTimerRef.current = window.setTimeout(() => {
      setPowerStage('desktop');
      if (simulatorContext?.moduleId) {
        openAppWindow(MODULE_DEFAULT_APP[simulatorContext.moduleId]);
      }
    }, 1550);
  };

  useEffect(() => {
    const onResize = () => setIsPortrait(window.innerHeight > window.innerWidth);
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
      if (bootTimerRef.current) window.clearTimeout(bootTimerRef.current);
      if (activeKeyTimerRef.current) window.clearTimeout(activeKeyTimerRef.current);
      try {
        const ori = screen.orientation as unknown as { unlock?: () => void };
        ori?.unlock?.();
      } catch {
        // ignore
      }
    };
  }, []);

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

  // Track last focused input inside laptop simulator and keep it scrolled above open keyboard
  useEffect(() => {
    const onFocusIn = (e: FocusEvent) => {
      const t = e.target;
      if ((t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement) && rootRef.current?.contains(t)) {
        lastFocusedInputRef.current = t;
        if (keyboardOpen || nativeKbHeight > 0) {
          window.requestAnimationFrame(() => scrollElementCaretIntoView(t));
        }
      }
    };
    document.addEventListener('focusin', onFocusIn);
    return () => document.removeEventListener('focusin', onFocusIn);
  }, [keyboardOpen, nativeKbHeight]);

  // Track mobile native on-screen keyboard height via visualViewport
  useEffect(() => {
    if (typeof window === 'undefined' || !window.visualViewport) return;
    const vv = window.visualViewport;
    const updateViewportInset = () => {
      const inset = Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop));
      setNativeKbHeight(inset > 80 ? inset : 0);
    };
    updateViewportInset();
    vv.addEventListener('resize', updateViewportInset);
    vv.addEventListener('scroll', updateViewportInset);
    return () => {
      vv.removeEventListener('resize', updateViewportInset);
      vv.removeEventListener('scroll', updateViewportInset);
    };
  }, []);

  // Re-scroll active typing field whenever virtual or native keyboard opens or changes height
  useEffect(() => {
    if (!keyboardOpen) {
      setVkHeight(0);
      return;
    }
    const timer = window.setTimeout(() => {
      scrollElementCaretIntoView(lastFocusedInputRef.current);
    }, 60);
    return () => window.clearTimeout(timer);
  }, [keyboardOpen, vkHeight, nativeKbHeight]);

  // Alt+Tab cycling helper
  const cycleAltTab = useCallback(() => {
    setWindows((prev) => {
      if (prev.length === 0) return prev;
      const sorted = [...prev].sort((a, b) => b.z - a.z);
      const next = sorted.length > 1 ? sorted[1] : sorted[0];
      zCounterRef.current += 1;
      const nextZ = zCounterRef.current;
      setActiveEvalModule(APP_META[next.id].moduleId);
      return prev.map((w) => (w.id === next.id ? { ...w, minimized: false, z: nextZ } : w));
    });
    setAltTabOpen(true);
    window.setTimeout(() => setAltTabOpen(false), 1100);
  }, []);

  useEffect(() => {
    const onShortcut = (ev: Event) => {
      const s = (ev as CustomEvent<{ shortcut?: string }>).detail?.shortcut;
      if (s === 'Alt+Tab') cycleAltTab();
    };
    window.addEventListener('icdl-sim-shortcut', onShortcut);
    return () => window.removeEventListener('icdl-sim-shortcut', onShortcut);
  }, [cycleAltTab]);

  // Global FA/EN conversion + live key illumination on virtual keyboard
  useEffect(() => {
    if (powerStage !== 'desktop') return;
    const flashKey = (k: string) => {
      setActiveKey(k);
      if (activeKeyTimerRef.current) window.clearTimeout(activeKeyTimerRef.current);
      activeKeyTimerRef.current = window.setTimeout(() => setActiveKey(null), 190);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (!rootRef.current?.contains(e.target as Node) && e.target !== document.body) return;
      flashKey(e.key);

      if (e.altKey && e.key === 'Shift') {
        e.preventDefault();
        setSysLang((l) => (l === 'FA' ? 'EN' : 'FA'));
        return;
      }
      if (e.altKey && e.key === 'Tab') {
        e.preventDefault();
        cycleAltTab();
        return;
      }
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

      // Sync global FA/EN typing language across all text inputs (skip Excel formulas & emails/URLs/numbers)
      const target = e.target;
      if (sysLang === 'FA' && !e.ctrlKey && !e.metaKey && !e.altKey && e.key.length === 1) {
        if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
          if (['email', 'url', 'password', 'number'].includes(target.type)) return;
          if (target.value.startsWith('=')) return;
          const mapped = EN_TO_FA_MAP[e.key];
          if (mapped) {
            e.preventDefault();
            insertTextIntoElement(target, mapped);
            window.requestAnimationFrame(() => scrollElementCaretIntoView(target));
            return;
          }
        }
      }
      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
        window.requestAnimationFrame(() => scrollElementCaretIntoView(target));
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [powerStage, sysLang, cycleAltTab]);

  // Reset eval state when launched from a different exercise/exam
  useEffect(() => {
    if (simulatorContext?.moduleId) {
      setActiveEvalModule(simulatorContext.moduleId);
      setEvalResult(null);
      setRecordedSuccess(false);
      setShowEvalModal(false);
    }
  }, [simulatorContext?.itemId, simulatorContext?.source, simulatorContext?.moduleId]);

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

  const startWindowResize = (e: React.PointerEvent, id: WinAppId) => {
    e.stopPropagation();
    const win = windows.find((w) => w.id === id);
    if (!win || win.maximized) return;
    bringToFront(id);
    const startX = e.clientX;
    const startY = e.clientY;
    const initW = win.w;
    const initH = win.h;
    const onMove = (ev: PointerEvent) => {
      const { dx, dy } = toDeskDelta(ev.clientX - startX, ev.clientY - startY);
      setWindows((prev) =>
        prev.map((w) =>
          w.id === id ? { ...w, w: Math.max(320, initW + dx), h: Math.max(220, initH + dy) } : w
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

  // Virtual touchpad movement & clicks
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
    const label =
      kind === 'folder' ? `New Folder ${count}` : kind === 'word' ? `Document_${count}.docx` : `Sheet_${count}.xlsx`;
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
      x: Math.min(Math.max(8, pos.x), Math.max(12, deskWidth - 205)),
      y: Math.min(Math.max(8, pos.y), Math.max(12, deskHeight - 230)),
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
    setMissionOpen(false);
    setFabOpen(false);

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
          'این آزمون عملی در شبیه‌ساز حرفه‌ای لپ‌تاپ ویندوز ۱۱ و آفیس با موفقیت ارزیابی و نمره آن مستقیماً در کارنامه اصلی شما ثبت شد.',
      };
      recordPracticalSubmission(submission);
      setRecordedSuccess(true);
    } else {
      setRecordedSuccess(true);
    }
  };

  const filteredStartApps = DESKTOP_APPS.filter((id) =>
    APP_META[id].label.toLowerCase().includes(startSearch.trim().toLowerCase())
  );

  // Extra bottom padding on the active scrollable window workspace when keyboard is open
  // (virtual keyboard already shrinks the flex container above it; native mobile keyboard adds explicit scroll buffer)
  const activeWindowBottomPad = keyboardOpen
    ? Math.max(12, Math.round(Math.min(vkHeight, 120) * 0.25)) + nativeKbHeight
    : nativeKbHeight;

  // Forced-landscape container style when powered on / booting
  const landscapeContainerStyle: React.CSSProperties = isPortrait
    ? {
        position: 'fixed',
        top: '50%',
        left: '50%',
        width: '100dvh',
        height: '100dvw',
        transform: 'translate(-50%, -50%) rotate(90deg)',
        transformOrigin: 'center center',
        ...WALLPAPER_CSS[wallpaper],
      }
    : {
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        width: '100vw',
        height: nativeKbHeight > 0 ? `${Math.max(260, window.innerHeight - nativeKbHeight)}px` : '100dvh',
        ...WALLPAPER_CSS[wallpaper],
      };

  // ==================== STAGE 1: REALISTIC LAPTOP POWER-ON ====================
  if (powerStage === 'power-off') {
    return (
      <div
        dir="rtl"
        className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-slate-950 text-white"
      >
        <img
          src={laptopDeskHero}
          alt="لپ‌تاپ روی میز کار"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-slate-950/60" />

        <button
          type="button"
          onClick={handleExitLab}
          className="absolute top-4 right-4 z-20 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-slate-900/70 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-xl transition hover:bg-slate-800/90"
        >
          <X className="h-4 w-4" />
          <span>بازگشت به برنامه</span>
        </button>

        {/* Interactive Desk & Power Button Focal Card */}
        <div
          onClick={handlePowerOnLaptop}
          className="relative z-10 flex cursor-pointer flex-col items-center px-6 text-center"
        >
          <div className="mb-3 text-xs font-medium tracking-wide text-sky-200">
            آزمایشگاه عملی ICDL · محیط واقعی دسکتاپ
          </div>
          <h1 className="max-w-xl text-balance text-2xl font-extrabold text-white drop-shadow-lg sm:text-4xl">
            لپ‌تاپ آموزشی ویندوز ۱۱ و آفیس
          </h1>
          <p className="mt-2 max-w-md text-xs leading-6 text-slate-200 sm:text-sm">
            {simulatorContext && simulatorContext.source !== 'free'
              ? `مأموریت آماده اجرا: ${simulatorContext.title}`
              : 'برای ورود به حالت افقی تمام‌صفحه و بوت دسکتاپ ویندوز ۱۱، دکمه پاور را لمس کنید.'}
          </p>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handlePowerOnLaptop();
            }}
            className="group mt-7 inline-flex items-center gap-3 rounded-full border border-sky-300/60 bg-sky-600/90 px-7 py-3.5 text-sm font-extrabold text-white shadow-[0_0_40px_rgba(14,165,233,0.65)] backdrop-blur-xl transition-all duration-200 hover:scale-105 hover:bg-sky-500 active:scale-95"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 ring-1 ring-white/40 transition group-hover:bg-white/30">
              <Power className="h-4 w-4 text-white" />
            </span>
            <span>⏻ روشن کردن لپ‌تاپ</span>
          </button>

          <div className="mt-4 text-[11px] text-slate-300/90">
            ویندوز ۱۱ · Word · Excel · PowerPoint · Access · Chrome · کیبورد دوزبانه FA/EN
          </div>
        </div>
      </div>
    );
  }

  // ==================== STAGE 2: WINDOWS 11 BOOT ANIMATION ====================
  if (powerStage === 'booting') {
    const bootStyle: React.CSSProperties = isPortrait
      ? {
          position: 'fixed',
          top: '50%',
          left: '50%',
          width: '100dvh',
          height: '100dvw',
          transform: 'translate(-50%, -50%) rotate(90deg)',
          transformOrigin: 'center center',
        }
      : { position: 'fixed', inset: 0, width: '100vw', height: '100dvh' };

    return (
      <div
        style={bootStyle}
        className="z-50 flex flex-col items-center justify-center bg-black text-white select-none"
      >
        <div className="grid grid-cols-2 gap-2.5 drop-shadow-[0_0_32px_rgba(56,189,248,0.65)]">
          <span className="h-10 w-10 rounded-tl-md bg-gradient-to-br from-sky-400 to-blue-600" />
          <span className="h-10 w-10 rounded-tr-md bg-gradient-to-br from-sky-300 to-blue-500" />
          <span className="h-10 w-10 rounded-bl-md bg-gradient-to-br from-blue-500 to-indigo-700" />
          <span className="h-10 w-10 rounded-br-md bg-gradient-to-br from-sky-400 to-blue-700" />
        </div>
        <div className="mt-10 h-8 w-8 animate-spin rounded-full border-[3px] border-white/15 border-t-sky-400" />
        <p dir="rtl" className="mt-5 text-xs font-medium tracking-wide text-slate-300">
          در حال راه‌اندازی Windows 11...
        </p>
      </div>
    );
  }

  // ==================== STAGE 3: WINDOWS 11 DESKTOP OS (ZERO TOP BAR) ====================
  return (
    <div
      ref={rootRef}
      style={landscapeContainerStyle}
      className="z-50 flex flex-col overflow-hidden select-none text-white"
      onClick={() => {
        setCtxMenu(null);
        setStartMenuOpen(false);
        setFabOpen(false);
      }}
    >
      {/* ==================== DESKTOP SURFACE ==================== */}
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
          }, 560);
        }}
        onTouchEnd={() => {
          if (longPressTimerRef.current) window.clearTimeout(longPressTimerRef.current);
        }}
        onTouchMove={() => {
          if (longPressTimerRef.current) window.clearTimeout(longPressTimerRef.current);
        }}
      >
        {/* Subtle scrim for icon readability */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-slate-950/20 via-transparent to-slate-950/35" />

        {/* Desktop Icons Grid */}
        <div className="relative z-[2] grid max-h-full w-fit grid-flow-col grid-rows-4 gap-1.5 p-2.5 sm:grid-rows-5">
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
                className={`flex w-[74px] flex-col items-center gap-1 rounded-xl p-1.5 text-center transition ${
                  isSel
                    ? 'bg-sky-400/30 ring-1 ring-sky-200/70 backdrop-blur-sm'
                    : 'hover:bg-white/15'
                }`}
              >
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl shadow-lg ring-1 ring-white/25 ${meta.iconBg}`}>
                  {renderAppIcon(appId, 'h-5 w-5')}
                </div>
                <span className="line-clamp-2 text-[10px] font-medium leading-tight text-white [text-shadow:0_1px_4px_rgba(0,0,0,0.9)]">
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
                className={`flex w-[74px] flex-col items-center gap-1 rounded-xl p-1.5 text-center transition ${
                  isSel
                    ? 'bg-sky-400/30 ring-1 ring-sky-200/70 backdrop-blur-sm'
                    : 'hover:bg-white/15'
                }`}
              >
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl shadow-lg ring-1 ring-white/25 ${
                    c.kind === 'folder' ? 'bg-amber-500' : c.kind === 'word' ? 'bg-[#2B579A]' : 'bg-[#217346]'
                  }`}
                >
                  {c.kind === 'folder' ? (
                    <Folder className="h-5 w-5 text-white" />
                  ) : c.kind === 'word' ? (
                    <FileText className="h-5 w-5 text-white" />
                  ) : (
                    <FileSpreadsheet className="h-5 w-5 text-white" />
                  )}
                </div>
                <span className="line-clamp-2 text-[10px] font-medium leading-tight text-white [text-shadow:0_1px_4px_rgba(0,0,0,0.9)]">
                  {c.name}
                </span>
              </button>
            );
          })}
        </div>

        {/* Open Floating Draggable & Resizable Windows */}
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
                  : {
                      left: win.x,
                      top: Math.max(0, Math.min(win.y, Math.max(0, deskHeight - 160 - (keyboardOpen ? vkHeight : 0)))),
                      width: Math.min(win.w, deskWidth - 16),
                      height: Math.max(
                        180,
                        Math.min(win.h, deskHeight - 60 - (keyboardOpen ? vkHeight : 0) - (isPortrait ? 0 : nativeKbHeight)),
                      ),
                      zIndex: win.z,
                    }
              }
              className={`absolute flex flex-col overflow-hidden border border-white/25 bg-white shadow-[0_24px_60px_rgba(0,0,0,0.55)] dark:bg-slate-950 ${
                win.maximized ? 'rounded-none' : 'rounded-xl'
              }`}
            >
              {/* Title Bar */}
              <div
                onPointerDown={(e) => startWindowDrag(e, win.id)}
                className={`flex h-8 shrink-0 cursor-move items-center justify-between px-3 text-white ${win.headerBg}`}
              >
                <div className="flex min-w-0 items-center gap-2 text-[11px] font-semibold">
                  {renderAppIcon(win.id, 'h-4 w-4')}
                  <span className="truncate">{win.title}</span>
                </div>
                <div dir="ltr" className="flex items-center gap-1" onPointerDown={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    onClick={() =>
                      setWindows((prev) => prev.map((w) => (w.id === win.id ? { ...w, minimized: true } : w)))
                    }
                    className="rounded p-1 hover:bg-white/20"
                    title="Minimize"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setWindows((prev) =>
                        prev.map((w) => (w.id === win.id ? { ...w, maximized: !w.maximized } : w))
                      )
                    }
                    className="rounded p-1 hover:bg-white/20"
                    title={win.maximized ? 'Restore' : 'Maximize'}
                  >
                    {win.maximized ? <Minimize2 className="h-3.5 w-3.5" /> : <Square className="h-3 w-3" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setWindows((prev) => prev.filter((w) => w.id !== win.id))}
                    className="rounded p-1 hover:bg-rose-600"
                    title="Close"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Window Body — shrinks & pads bottom dynamically so text never hides under keyboard */}
              <div
                style={activeWindowBottomPad > 0 ? { paddingBottom: `${activeWindowBottomPad}px` } : undefined}
                className="flex-1 overflow-auto bg-white text-slate-900 transition-[padding-bottom] duration-150 dark:bg-slate-950 dark:text-slate-100"
              >
                {win.id === 'explorer' && (
                  <WindowsSim onSnapshot={handleSnapshot} initialView="explorer" onWallpaperChange={setWallpaper} />
                )}
                {win.id === 'recycle' && (
                  <WindowsSim onSnapshot={handleSnapshot} initialView="trash" onWallpaperChange={setWallpaper} />
                )}
                {win.id === 'settings' && (
                  <WindowsSim onSnapshot={handleSnapshot} initialView="settings" onWallpaperChange={setWallpaper} />
                )}
                {win.id === 'word' && <WordSim onSnapshot={handleSnapshot} />}
                {win.id === 'excel' && <ExcelSim onSnapshot={handleSnapshot} />}
                {win.id === 'powerpoint' && <PowerPointSim onSnapshot={handleSnapshot} />}
                {win.id === 'access' && <AccessSim onSnapshot={handleSnapshot} />}
                {win.id === 'chrome' && <InternetEmailSim onSnapshot={handleSnapshot} />}
                {win.id === 'cloud' && (
                  <div className="p-2">
                    <CloudCollabSim onSnapshot={handleSnapshot} />
                  </div>
                )}
              </div>

              {/* Corner Resize Handle when windowed */}
              {!win.maximized && (
                <div
                  onPointerDown={(e) => startWindowResize(e, win.id)}
                  className="absolute right-0 bottom-0 h-4 w-4 cursor-se-resize bg-gradient-to-tl from-slate-400/70 to-transparent"
                  title="تغییر اندازه پنجره"
                />
              )}
            </div>
          );
        })}

        {/* ==================== DRAGGABLE FLOATING LAB MENU (TOP-LEFT BELOW CONTROLS) ==================== */}
        <div
          dir="rtl"
          onClick={(e) => e.stopPropagation()}
          style={{ left: fabPos.x, top: fabPos.y }}
          className="absolute z-[94] flex flex-col items-start gap-1.5"
        >
          <button
            type="button"
            onPointerDown={(e) => {
              fabDraggedRef.current = false;
              const startX = e.clientX;
              const startY = e.clientY;
              const initX = fabPos.x;
              const initY = fabPos.y;
              const onMove = (ev: PointerEvent) => {
                const { dx, dy } = toDeskDelta(ev.clientX - startX, ev.clientY - startY);
                if (Math.abs(dx) > 5 || Math.abs(dy) > 5) fabDraggedRef.current = true;
                setFabPos({
                  x: Math.max(4, Math.min(deskWidth - 130, initX + dx)),
                  y: Math.max(4, Math.min(deskHeight - 76, initY + dy)),
                });
              };
              const onUp = () => {
                window.removeEventListener('pointermove', onMove);
                window.removeEventListener('pointerup', onUp);
              };
              window.addEventListener('pointermove', onMove);
              window.addEventListener('pointerup', onUp);
            }}
            onClick={() => {
              if (!fabDraggedRef.current) setFabOpen((v) => !v);
            }}
            className="inline-flex h-8 cursor-grab touch-none items-center gap-1.5 rounded-full border border-white/25 bg-slate-900/80 px-3 text-[11px] font-bold text-white shadow-2xl backdrop-blur-2xl transition hover:bg-slate-800/95 active:cursor-grabbing"
            title="منوی آزمایشگاه (قابل جابه‌جایی)"
          >
            <LayoutGrid className="h-3.5 w-3.5 text-sky-300" />
            <span>منوی آزمایشگاه</span>
          </button>

          {fabOpen && (
            <div className="w-56 overflow-hidden rounded-2xl border border-white/20 bg-slate-900/82 p-1.5 text-[11px] text-white shadow-2xl backdrop-blur-2xl">
              <button
                type="button"
                onClick={() => {
                  setMissionOpen(true);
                  setFabOpen(false);
                }}
                className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-right font-semibold transition hover:bg-white/15"
              >
                <ClipboardCheck className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>صورت تمرین و ثبت نتیجه</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setKeyboardOpen((v) => !v);
                  setFabOpen(false);
                }}
                className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-right font-semibold transition hover:bg-white/15 ${
                  keyboardOpen ? 'bg-sky-600/40' : ''
                }`}
              >
                <span className="flex items-center gap-2">
                  <Keyboard className="h-4 w-4 shrink-0 text-sky-300" />
                  <span>کیبورد مجازی لپ‌تاپ</span>
                </span>
                <span className="text-[10px] text-slate-300">{keyboardOpen ? 'باز' : 'بسته'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMouseActive((v) => !v);
                  setFabOpen(false);
                }}
                className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-right font-semibold transition hover:bg-white/15 ${
                  mouseActive ? 'bg-indigo-600/40' : ''
                }`}
              >
                <span className="flex items-center gap-2">
                  <MousePointer2 className="h-4 w-4 shrink-0 text-indigo-300" />
                  <span>تاچ‌پد و ماوس مجازی</span>
                </span>
                <span className="text-[10px] text-slate-300">{mouseActive ? 'باز' : 'بسته'}</span>
              </button>
              <div className="my-1 border-t border-white/15" />
              <button
                type="button"
                onClick={() => {
                  setFabOpen(false);
                  handleExitLab();
                }}
                className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-right font-bold text-rose-300 transition hover:bg-rose-600/30 hover:text-rose-100"
              >
                <Power className="h-4 w-4 shrink-0" />
                <span>خاموش کردن لپ‌تاپ و خروج</span>
              </button>
            </div>
          )}
        </div>

        {/* Mission & Evaluation Drawer */}
        {missionOpen && (
          <div
            dir="rtl"
            onClick={(e) => e.stopPropagation()}
            className="absolute inset-0 z-[96] flex items-center justify-center bg-black/50 p-3 backdrop-blur-sm"
          >
            <div className="w-full max-w-md space-y-3 rounded-2xl border border-white/20 bg-slate-900/92 p-4 text-xs text-white shadow-2xl backdrop-blur-2xl">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-sky-300">
                  {simulatorContext && simulatorContext.source !== 'free'
                    ? simulatorContext.title
                    : 'محیط آزاد لپ‌تاپ ویندوز ۱۱ و آفیس'}
                </h3>
                <button
                  type="button"
                  onClick={() => setMissionOpen(false)}
                  className="rounded-full p-1 hover:bg-white/15"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {simulatorContext && simulatorContext.source !== 'free' ? (
                <>
                  {simulatorContext.description && (
                    <p className="leading-6 text-slate-200">{simulatorContext.description}</p>
                  )}
                  {simulatorContext.steps && simulatorContext.steps.length > 0 && (
                    <ol className="max-h-40 list-decimal space-y-1 overflow-y-auto pr-5 text-slate-200">
                      {simulatorContext.steps.map((s, idx) => (
                        <li key={idx}>{s}</li>
                      ))}
                    </ol>
                  )}
                </>
              ) : (
                <p className="leading-6 text-slate-300">
                  هر نرم‌افزار دلخواه را از آیکون‌های دسکتاپ یا منوی Start باز کنید، تمرین کنید و سپس نتیجه را ارزیابی نمایید.
                </p>
              )}
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setMissionOpen(false)}
                  className="rounded-xl border border-white/20 px-3 py-1.5 hover:bg-white/10"
                >
                  ادامه کار
                </button>
                <button
                  type="button"
                  onClick={handleEvaluateAndSave}
                  className="rounded-xl bg-emerald-600 px-4 py-1.5 font-extrabold text-white shadow hover:bg-emerald-500"
                >
                  بررسی و ثبت نتیجه در کارنامه
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Acrylic Glass Right-Click Context Menu */}
        {ctxMenu && (
          <div
            dir="rtl"
            onClick={(e) => e.stopPropagation()}
            style={{ left: ctxMenu.x, top: ctxMenu.y }}
            className="absolute z-[95] w-48 rounded-xl border border-white/20 bg-slate-900/82 p-1.5 text-[11px] text-white shadow-2xl backdrop-blur-2xl"
          >
            {ctxMenu.targetType === 'desktop' && (
              <>
                <button
                  type="button"
                  onClick={() => setCtxSubNew((v) => !v)}
                  className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 hover:bg-white/15"
                >
                  <span>New (جدید)</span>
                  <span>◀</span>
                </button>
                {ctxSubNew && (
                  <div className="mr-2 mt-0.5 space-y-0.5 rounded-lg bg-white/10 p-1">
                    <button
                      type="button"
                      onClick={() => createDesktopItem('folder')}
                      className="block w-full rounded px-2 py-1 text-right hover:bg-sky-500/40"
                    >
                      📁 Folder
                    </button>
                    <button
                      type="button"
                      onClick={() => createDesktopItem('word')}
                      className="block w-full rounded px-2 py-1 text-right hover:bg-sky-500/40"
                    >
                      📝 Word Document
                    </button>
                    <button
                      type="button"
                      onClick={() => createDesktopItem('excel')}
                      className="block w-full rounded px-2 py-1 text-right hover:bg-sky-500/40"
                    >
                      📊 Excel Worksheet
                    </button>
                  </div>
                )}
                {clipboardCustom && (
                  <button
                    type="button"
                    onClick={() => {
                      setCustomIcons((p) => [
                        ...p,
                        { ...clipboardCustom, id: `cp_${Date.now()}`, name: `${clipboardCustom.name}_Copy` },
                      ]);
                      setCtxMenu(null);
                    }}
                    className="block w-full rounded-lg px-2.5 py-1.5 text-right hover:bg-white/15"
                  >
                    Paste
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setCtxMenu(null)}
                  className="block w-full rounded-lg px-2.5 py-1.5 text-right hover:bg-white/15"
                >
                  Refresh
                </button>
                <div className="my-1 border-t border-white/10" />
                <button
                  type="button"
                  onClick={() => openAppWindow('settings')}
                  className="block w-full rounded-lg px-2.5 py-1.5 text-right hover:bg-white/15"
                >
                  Display Settings
                </button>
              </>
            )}
            {ctxMenu.targetType === 'app' && ctxMenu.targetId && (
              <>
                <button
                  type="button"
                  onClick={() => openAppWindow(ctxMenu.targetId as WinAppId)}
                  className="block w-full rounded-lg px-2.5 py-1.5 text-right font-bold hover:bg-white/15"
                >
                  Open
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPropsDialog(`برنامه: ${APP_META[ctxMenu.targetId as WinAppId].label}`);
                    setCtxMenu(null);
                  }}
                  className="block w-full rounded-lg px-2.5 py-1.5 text-right hover:bg-white/15"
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
                  <button
                    type="button"
                    onClick={() => openAppWindow(target.kind === 'folder' ? 'explorer' : target.kind)}
                    className="block w-full rounded-lg px-2.5 py-1.5 text-right font-bold hover:bg-white/15"
                  >
                    Open
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRenameCustomDraft(target.name);
                      setRenamingCustomId(target.id);
                      setCtxMenu(null);
                    }}
                    className="block w-full rounded-lg px-2.5 py-1.5 text-right hover:bg-white/15"
                  >
                    Rename (F2)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setClipboardCustom(target);
                      setCtxMenu(null);
                    }}
                    className="block w-full rounded-lg px-2.5 py-1.5 text-right hover:bg-white/15"
                  >
                    Copy
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCustomIcons((p) => p.filter((i) => i.id !== target.id));
                      setCtxMenu(null);
                    }}
                    className="block w-full rounded-lg px-2.5 py-1.5 text-right text-rose-300 hover:bg-rose-500/30"
                  >
                    Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPropsDialog(`نام: ${target.name} · نوع: ${target.kind}`);
                      setCtxMenu(null);
                    }}
                    className="block w-full rounded-lg px-2.5 py-1.5 text-right hover:bg-white/15"
                  >
                    Properties
                  </button>
                </>
              );
            })()}
          </div>
        )}

        {/* Rename Custom Icon Dialog */}
        {renamingCustomId && (
          <div className="absolute inset-0 z-[97] flex items-center justify-center bg-black/50 p-4" onClick={(e) => e.stopPropagation()}>
            <div dir="rtl" className="w-64 space-y-2 rounded-xl border border-white/20 bg-slate-900/95 p-3 text-xs text-white shadow-2xl backdrop-blur-xl">
              <div className="font-bold">تغییر نام (Rename · F2)</div>
              <input
                type="text"
                value={renameCustomDraft}
                onChange={(e) => setRenameCustomDraft(e.target.value)}
                className="w-full rounded border border-white/20 bg-slate-800 px-2 py-1 text-white"
                autoFocus
              />
              <div className="flex justify-end gap-1.5">
                <button type="button" onClick={() => setRenamingCustomId(null)} className="rounded border border-white/20 px-2 py-1">
                  انصراف
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (renameCustomDraft.trim()) {
                      setCustomIcons((p) =>
                        p.map((i) => (i.id === renamingCustomId ? { ...i, name: renameCustomDraft.trim() } : i))
                      );
                    }
                    setRenamingCustomId(null);
                  }}
                  className="rounded bg-sky-600 px-2.5 py-1 font-bold text-white"
                >
                  تأیید
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Properties Dialog */}
        {propsDialog && (
          <div className="absolute inset-0 z-[97] flex items-center justify-center bg-black/50 p-4" onClick={(e) => e.stopPropagation()}>
            <div dir="rtl" className="w-64 space-y-2 rounded-xl border border-white/20 bg-slate-900/95 p-3 text-xs text-white shadow-2xl backdrop-blur-xl">
              <div className="font-bold">Properties</div>
              <div className="text-slate-200">{propsDialog}</div>
              <button type="button" onClick={() => setPropsDialog(null)} className="w-full rounded bg-sky-600 py-1 font-bold text-white">
                بستن
              </button>
            </div>
          </div>
        )}

        {/* Alt+Tab Switcher Overlay */}
        {altTabOpen && windows.length > 0 && (
          <div className="pointer-events-none absolute inset-0 z-[98] flex items-center justify-center">
            <div className="flex items-center gap-2 rounded-2xl border border-white/25 bg-slate-900/80 p-3 shadow-2xl backdrop-blur-2xl">
              {windows.map((w) => (
                <div key={w.id} className="flex flex-col items-center gap-1 rounded-xl bg-white/10 px-3 py-2 text-[10px]">
                  {renderAppIcon(w.id, 'h-6 w-6')}
                  <span className="max-w-[70px] truncate">{APP_META[w.id].label}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Evaluation Result Modal */}
        {showEvalModal && evalResult && (
          <div className="absolute inset-0 z-[99] flex items-center justify-center bg-black/60 p-3" onClick={(e) => e.stopPropagation()}>
            <div dir="rtl" className="w-full max-w-md space-y-2.5 rounded-2xl border border-white/20 bg-white p-4 text-slate-900 shadow-2xl dark:bg-slate-900 dark:text-slate-100">
              <div className="flex items-center justify-between">
                <h3 className={`text-sm font-extrabold ${evalResult.passed ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}`}>
                  {evalResult.passed
                    ? `قبولی! امتیاز: ${toPersianDigits(evalResult.scorePercent)}٪`
                    : `نیاز به تکمیل (${toPersianDigits(evalResult.scorePercent)}٪)`}
                </h3>
                <button type="button" onClick={() => setShowEvalModal(false)}>
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="max-h-48 space-y-1.5 overflow-y-auto text-xs">
                {evalResult.checks.map((c, idx) => (
                  <div key={idx} className="flex items-start gap-1.5">
                    {c.passed ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    ) : (
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    )}
                    <div>
                      <span className="font-bold">{c.label}: </span>
                      <span>{c.detail}</span>
                    </div>
                  </div>
                ))}
              </div>
              {recordedSuccess && evalResult.passed && simulatorContext && simulatorContext.source !== 'free' && (
                <div className="rounded-lg bg-emerald-50 px-2.5 py-1.5 text-[11px] font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200">
                  امتیاز و تیک قبولی در کارنامه اصلی و حافظه localStorage ثبت شد.
                </div>
              )}
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowEvalModal(false)} className="rounded-lg border px-3 py-1 text-xs">
                  ادامه کار
                </button>
                {recordedSuccess && evalResult.passed && (
                  <button type="button" onClick={handleExitLab} className="rounded-lg bg-emerald-700 px-3 py-1 text-xs font-bold text-white">
                    بازگشت به برنامه
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Virtual Mouse Pointer & Touchpad with crisp corner X close button */}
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
              className="absolute right-2.5 bottom-2.5 z-[93] w-44 rounded-2xl border border-white/20 bg-slate-900/85 p-2 text-white shadow-2xl backdrop-blur-2xl"
            >
              <div className="mb-1 flex items-center justify-between text-[10px] font-bold text-sky-300">
                <span>🖱️ تاچ‌پد و ماوس</span>
                <button
                  type="button"
                  onClick={() => setMouseActive(false)}
                  aria-label="بستن تاچ‌پد"
                  title="بستن تاچ‌پد مجازی"
                  className="flex h-5 w-5 items-center justify-center rounded-full bg-rose-600 text-white hover:bg-rose-500"
                >
                  <X className="h-3 w-3" />
                </button>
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
                className="flex h-16 touch-none items-center justify-center rounded-xl border border-white/15 bg-white/10 text-[10px] text-slate-300"
              >
                لمس و حرکت نشانگر
              </div>
              <div className="mt-1.5 grid grid-cols-2 gap-1">
                <button type="button" onClick={() => fireVirtualClick('left')} className="rounded-lg bg-sky-600 py-1 text-[10px] font-bold hover:bg-sky-500">
                  کلیک چپ
                </button>
                <button type="button" onClick={() => fireVirtualClick('right')} className="rounded-lg bg-slate-700 py-1 text-[10px] font-bold hover:bg-slate-600">
                  کلیک راست
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* ==================== START MENU (WINDOWS 11 ACRYLIC) ==================== */}
      {startMenuOpen && (
        <div
          dir="rtl"
          onClick={(e) => e.stopPropagation()}
          className="absolute bottom-12 left-1/2 z-[95] w-[min(92vw,340px)] -translate-x-1/2 rounded-2xl border border-white/20 bg-slate-900/82 p-3.5 text-white shadow-2xl backdrop-blur-2xl"
        >
          <div className="relative mb-3">
            <Search className="pointer-events-none absolute top-2 right-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={startSearch}
              onChange={(e) => setStartSearch(e.target.value)}
              placeholder="جستجو در برنامه‌ها و فایل‌ها..."
              className="w-full rounded-full border border-white/15 bg-white/10 py-1.5 pr-8 pl-3 text-[11px] text-white placeholder:text-slate-400 focus:border-sky-400 focus:outline-none"
            />
          </div>
          <div className="mb-1.5 text-[10px] font-semibold text-slate-300">برنامه‌های پین‌شده</div>
          <div className="grid grid-cols-3 gap-1.5">
            {filteredStartApps.map((appId) => (
              <button
                key={appId}
                type="button"
                onClick={() => openAppWindow(appId)}
                className="flex flex-col items-center gap-1 rounded-xl p-2 transition hover:bg-white/12"
              >
                <div className={`flex h-9 w-9 items-center justify-center rounded-xl shadow ${APP_META[appId].iconBg}`}>
                  {renderAppIcon(appId, 'h-4 w-4')}
                </div>
                <span className="max-w-full truncate text-[9px]">{APP_META[appId].label}</span>
              </button>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-white/15 pt-2.5">
            <span className="text-[10px] font-medium text-slate-200">{activeProfile?.name || 'مهارت‌جو'}</span>
            <button
              type="button"
              onClick={handleExitLab}
              className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1 text-[10px] font-bold hover:bg-rose-500"
            >
              <Power className="h-3 w-3" />
              <span>خاموش کردن</span>
            </button>
          </div>
        </div>
      )}

      {/* ==================== FLOATING BILINGUAL LAPTOP KEYBOARD ==================== */}
      {keyboardOpen && (
        <LaptopKeyboard
          lang={sysLang}
          activeKey={activeKey}
          maxWidth={deskWidth}
          toDeskDelta={toDeskDelta}
          onToggleLang={() => setSysLang((l) => (l === 'FA' ? 'EN' : 'FA'))}
          getTarget={() => lastFocusedInputRef.current}
          onHeightChange={setVkHeight}
          onClose={() => {
            setKeyboardOpen(false);
            setVkHeight(0);
          }}
        />
      )}

      {/* ==================== WINDOWS 11 GLASS TASKBAR ==================== */}
      <div
        dir="ltr"
        onClick={(e) => e.stopPropagation()}
        className="relative z-[80] flex h-10 shrink-0 items-center justify-between border-t border-white/15 bg-slate-950/72 px-3 text-[10px] backdrop-blur-2xl"
      >
        {/* Left subtle spacer so center icons stay balanced */}
        <div className="hidden w-24 items-center gap-1.5 sm:flex">
          <span className="text-[10px] font-medium text-slate-300/90">Win 11</span>
        </div>

        {/* Center Start Button + Open Apps */}
        <div className="flex flex-1 items-center justify-center gap-1.5 overflow-x-auto">
          <button
            type="button"
            onClick={() => setStartMenuOpen((v) => !v)}
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition ${
              startMenuOpen ? 'bg-white/25' : 'hover:bg-white/15'
            }`}
            title="Start"
          >
            <span className="grid grid-cols-2 gap-0.5">
              <span className="h-2 w-2 rounded-[1px] bg-sky-400" />
              <span className="h-2 w-2 rounded-[1px] bg-sky-300" />
              <span className="h-2 w-2 rounded-[1px] bg-blue-500" />
              <span className="h-2 w-2 rounded-[1px] bg-sky-400" />
            </span>
          </button>

          {windows.map((w) => (
            <button
              key={w.id}
              type="button"
              onClick={() =>
                w.minimized
                  ? bringToFront(w.id)
                  : setWindows((p) => p.map((x) => (x.id === w.id ? { ...x, minimized: true } : x)))
              }
              className={`relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition ${
                w.minimized ? 'opacity-65 hover:bg-white/10' : 'bg-white/20 shadow-inner'
              }`}
              title={w.title}
            >
              {renderAppIcon(w.id, 'h-4 w-4')}
              <span
                className={`absolute bottom-0.5 left-1/2 h-[3px] -translate-x-1/2 rounded-full transition-all ${
                  w.minimized ? 'w-1.5 bg-slate-400' : 'w-4 bg-sky-400'
                }`}
              />
            </button>
          ))}
        </div>

        {/* Right System Tray (FA/EN, Wi-Fi, Volume, Clock/Date) */}
        <div className="flex shrink-0 items-center gap-2 text-slate-100">
          <button
            type="button"
            onClick={() => setSysLang((l) => (l === 'FA' ? 'EN' : 'FA'))}
            className={`rounded-md px-1.5 py-0.5 text-[10px] font-extrabold transition ${
              sysLang === 'FA' ? 'bg-sky-600 text-white' : 'bg-amber-600 text-white'
            }`}
            title="تغییر زبان تایپ کل لپ‌تاپ (Alt+Shift)"
          >
            {sysLang}
          </button>
          <Wifi className="h-3.5 w-3.5 text-slate-200" />
          <Volume2 className="h-3.5 w-3.5 text-slate-200" />
          <div className="flex flex-col items-end leading-tight tabular-nums">
            <span className="text-[10px] font-bold">{clockText}</span>
            <span className="text-[8px] text-slate-300">{dateText}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
