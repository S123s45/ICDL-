import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpDown,
  CheckSquare,
  ClipboardPaste,
  Copy,
  Eye,
  FileArchive,
  FilePlus2,
  FileText,
  Folder,
  FolderInput,
  FolderPlus,
  HardDrive,
  LayoutGrid,
  Link2,
  List,
  Mail,
  Monitor,
  PanelLeft,
  PanelRight,
  Pencil,
  Pin,
  Printer,
  RotateCcw,
  Scissors,
  Search,
  Settings,
  Share2,
  Shield,
  SlidersHorizontal,
  Trash2,
  UserCircle,
  Clock,
} from 'lucide-react';
import { toPersianDigits } from '../../utils/assets';
import { RibbonBigBtn, RibbonGroup, RibbonMiniBtn } from './RibbonChrome';
import { SimSnapshot } from './types';

interface VFileItem {
  id: string;
  name: string;
  type: 'folder' | 'file';
  ext?: string;
  parentId: string | null;
  sizeKB: number;
  inTrash?: boolean;
  hidden?: boolean;
}

type ExplorerTab = 'home' | 'share' | 'view';
type ExplorerLayout = 'xl' | 'lg' | 'list' | 'details';
type SettingsSection = 'wallpaper' | 'display' | 'datetime' | 'accounts' | 'programs' | 'system';

const INITIAL_ITEMS: VFileItem[] = [
  { id: 'f-docs', name: 'Documents', type: 'folder', parentId: null, sizeKB: 0 },
  { id: 'f-dl', name: 'Downloads', type: 'folder', parentId: null, sizeKB: 0 },
  { id: 'f-icdl', name: 'ICDL_Practice', type: 'folder', parentId: null, sizeKB: 0 },
  { id: 'f-pics', name: 'Pictures', type: 'folder', parentId: null, sizeKB: 0 },
  { id: 'd-1', name: 'Report', type: 'file', ext: '.docx', parentId: null, sizeKB: 48 },
  { id: 'd-2', name: 'Budget', type: 'file', ext: '.xlsx', parentId: null, sizeKB: 64 },
  { id: 'd-3', name: 'Notes', type: 'file', ext: '.txt', parentId: null, sizeKB: 6 },
  { id: 'd-h', name: 'desktop', type: 'file', ext: '.ini', parentId: null, sizeKB: 2, hidden: true },
  { id: 'd-4', name: 'Certificate', type: 'file', ext: '.pdf', parentId: 'f-docs', sizeKB: 210 },
  { id: 'd-5', name: 'Slide_Demo', type: 'file', ext: '.pptx', parentId: 'f-icdl', sizeKB: 320 },
  { id: 'd-6', name: 'Desktop_Bg', type: 'file', ext: '.jpg', parentId: 'f-pics', sizeKB: 540 },
];

export const WindowsSim: React.FC<{
  onSnapshot: (snap: SimSnapshot) => void;
  initialView?: 'explorer' | 'settings' | 'trash';
  onWallpaperChange?: (w: 'sky' | 'slate' | 'emerald' | 'indigo') => void;
}> = ({ onSnapshot, initialView = 'explorer', onWallpaperChange }) => {
  const [activeApp, setActiveApp] = useState<'explorer' | 'settings'>(
    initialView === 'settings' ? 'settings' : 'explorer',
  );
  const [ribbonTab, setRibbonTab] = useState<ExplorerTab>('home');
  const [items, setItems] = useState<VFileItem[]>(INITIAL_ITEMS);
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [viewingTrash, setViewingTrash] = useState(initialView === 'trash');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [clipboard, setClipboard] = useState<{ mode: 'copy' | 'cut'; itemId: string } | null>(null);
  const [searchText, setSearchText] = useState('');
  const [renameDraft, setRenameDraft] = useState('');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [propsId, setPropsId] = useState<string | null>(null);
  const [newExtDraft, setNewExtDraft] = useState('.txt');
  const [newFolderName, setNewFolderName] = useState('');
  const [showNewFolderInput, setShowNewFolderInput] = useState(false);
  const [statusMsg, setStatusMsg] = useState('آماده — برای ورود به پوشه دابل‌کلیک کنید.');

  // Explorer View options
  const [showNavPane, setShowNavPane] = useState(true);
  const [showPreviewPane, setShowPreviewPane] = useState(false);
  const [layoutMode, setLayoutMode] = useState<ExplorerLayout>('lg');
  const [sortAsc, setSortAsc] = useState(true);
  const [showHidden, setShowHidden] = useState(false);
  const [pinnedQuick, setPinnedQuick] = useState<string[]>(['Documents', 'Downloads']);
  const [showExtensions, setShowExtensions] = useState(true);

  // Control Panel / Settings state
  const [settingsTab, setSettingsTab] = useState<SettingsSection>('wallpaper');
  const [wallpaper, setWallpaper] = useState<'sky' | 'slate' | 'emerald' | 'indigo'>('sky');
  const [resolution, setResolution] = useState<'1920×1080' | '1366×768' | '1280×720'>('1920×1080');
  const [keyboardLang, setKeyboardLang] = useState<'FA' | 'EN'>('FA');
  const [region, setRegion] = useState('Iran (fa-IR) · UTC+03:30');
  const [installedApps, setInstalledApps] = useState([
    'Microsoft Office 2021',
    'Google Chrome',
    'ICDL Academy Offline',
    'WinRAR 6.2',
  ]);

  // Metrics (preserved verbatim)
  const [foldersCreated, setFoldersCreated] = useState(0);
  const [itemsRenamed, setItemsRenamed] = useState(0);
  const [itemsCopied, setItemsCopied] = useState(0);
  const [itemsMoved, setItemsMoved] = useState(0);
  const [itemsDeleted, setItemsDeleted] = useState(0);
  const [itemsRestored, setItemsRestored] = useState(0);
  const [searchUsed, setSearchUsed] = useState(false);
  const [extensionChanged, setExtensionChanged] = useState(false);
  const [settingsChanged, setSettingsChanged] = useState(false);
  const [actions, setActions] = useState<string[]>([]);

  const logAction = (tag: string) => setActions((prev) => (prev.includes(tag) ? prev : [...prev, tag]));

  useEffect(() => {
    onSnapshot({
      moduleId: 'computer-essentials',
      actions,
      metrics: {
        foldersCreated,
        itemsRenamed,
        itemsCopied,
        itemsMoved,
        itemsDeleted,
        itemsRestored,
        searchUsed,
        extensionChanged,
        settingsChanged,
      },
    });
  }, [
    actions,
    foldersCreated,
    itemsRenamed,
    itemsCopied,
    itemsMoved,
    itemsDeleted,
    itemsRestored,
    searchUsed,
    extensionChanged,
    settingsChanged,
    onSnapshot,
  ]);

  const rootFolders = useMemo(
    () => items.filter((it) => it.type === 'folder' && !it.inTrash && it.parentId === null),
    [items],
  );
  const visibleItems = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    let list: VFileItem[];
    if (viewingTrash) list = items.filter((it) => it.inTrash);
    else if (q)
      list = items.filter(
        (it) => !it.inTrash && (showHidden || !it.hidden) && `${it.name}${it.ext || ''}`.toLowerCase().includes(q),
      );
    else
      list = items.filter(
        (it) => !it.inTrash && (showHidden || !it.hidden) && it.parentId === currentFolderId,
      );
    return [...list].sort((a, b) =>
      sortAsc ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name),
    );
  }, [items, viewingTrash, searchText, currentFolderId, showHidden, sortAsc]);

  const selectedItem = items.find((i) => i.id === selectedId) || null;
  const propsItem = items.find((i) => i.id === propsId) || null;
  const currentFolder = items.find((i) => i.id === currentFolderId) || null;
  const trashCount = items.filter((i) => i.inTrash).length;

  const handleCreateFolder = () => {
    const name = newFolderName.trim() || `New_Folder_${foldersCreated + 1}`;
    const newItem: VFileItem = {
      id: `folder_${Date.now()}`,
      name,
      type: 'folder',
      parentId: currentFolderId,
      sizeKB: 0,
    };
    setItems((prev) => [newItem, ...prev]);
    setSelectedId(newItem.id);
    setNewFolderName('');
    setShowNewFolderInput(false);
    setFoldersCreated((c) => c + 1);
    logAction('folder_created');
    setStatusMsg(`پوشه «${name}» ساخته شد.`);
  };

  const handleNewFile = () => {
    const f: VFileItem = {
      id: `txt_${Date.now()}`,
      name: `New_Text_${items.length + 1}`,
      type: 'file',
      ext: '.txt',
      parentId: currentFolderId,
      sizeKB: 1,
    };
    setItems((prev) => [f, ...prev]);
    setSelectedId(f.id);
    setStatusMsg(`فایل «${f.name}.txt» ایجاد شد.`);
  };

  const handlePaste = () => {
    if (!clipboard || viewingTrash) return;
    const src = items.find((i) => i.id === clipboard.itemId);
    if (!src) return;
    if (clipboard.mode === 'copy') {
      const cloned: VFileItem = {
        ...src,
        id: `cp_${Date.now()}`,
        name: `${src.name}_Copy`,
        parentId: currentFolderId,
        inTrash: false,
      };
      setItems((p) => [cloned, ...p]);
      setItemsCopied((c) => c + 1);
      logAction('copied');
      setStatusMsg(`«${cloned.name}» کپی شد.`);
    } else {
      setItems((p) => p.map((it) => (it.id === src.id ? { ...it, parentId: currentFolderId } : it)));
      setItemsMoved((c) => c + 1);
      logAction('moved');
      setClipboard(null);
      setStatusMsg(`«${src.name}» منتقل شد.`);
    }
  };

  const handleCompressZip = () => {
    if (!selectedItem || viewingTrash) return;
    const zipItem: VFileItem = {
      id: `zip_${Date.now()}`,
      name: selectedItem.name,
      type: 'file',
      ext: '.zip',
      parentId: currentFolderId,
      sizeKB: Math.max(12, Math.round(selectedItem.sizeKB * 0.6) || 24),
    };
    setItems((prev) => [zipItem, ...prev]);
    setSelectedId(zipItem.id);
    setExtensionChanged(true);
    logAction('compressed_zip');
    setStatusMsg(`فایل فشرده «${zipItem.name}.zip» ایجاد شد.`);
  };

  const handleEmptyRecycleBin = () => {
    if (!trashCount) return;
    setItems((prev) => prev.filter((it) => !it.inTrash));
    setSelectedId(null);
    setStatusMsg('سطل زباله به طور کامل خالی شد (Empty Recycle Bin).');
  };

  useEffect(() => {
    const onShortcut = (ev: Event) => {
      const shortcut = (ev as CustomEvent<{ shortcut?: string }>).detail?.shortcut;
      if (!shortcut) return;
      if (shortcut === 'F2' && selectedItem && !viewingTrash) {
        setRenamingId(selectedItem.id);
        setRenameDraft(selectedItem.name);
      } else if (shortcut === 'Ctrl+C' && selectedItem && !viewingTrash) {
        setClipboard({ mode: 'copy', itemId: selectedItem.id });
        setStatusMsg(`«${selectedItem.name}» کپی شد.`);
      } else if (shortcut === 'Ctrl+X' && selectedItem && !viewingTrash) {
        setClipboard({ mode: 'cut', itemId: selectedItem.id });
        setStatusMsg(`«${selectedItem.name}» آماده انتقال است.`);
      } else if (shortcut === 'Ctrl+V' && clipboard && !viewingTrash) {
        handlePaste();
      } else if (shortcut === 'Delete' && selectedItem && !viewingTrash) {
        setItems((p) => p.map((it) => (it.id === selectedItem.id ? { ...it, inTrash: true } : it)));
        setItemsDeleted((c) => c + 1);
        logAction('deleted');
        setSelectedId(null);
      }
    };
    window.addEventListener('icdl-sim-shortcut', onShortcut);
    return () => window.removeEventListener('icdl-sim-shortcut', onShortcut);
  });

  if (activeApp === 'settings') {
    const SECTIONS: { id: SettingsSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
      { id: 'wallpaper', label: 'Wallpaper & Theme', icon: Monitor },
      { id: 'display', label: 'Display', icon: SlidersHorizontal },
      { id: 'datetime', label: 'Date & Time / Region', icon: Clock },
      { id: 'accounts', label: 'User Accounts', icon: UserCircle },
      { id: 'programs', label: 'Programs and Features', icon: Shield },
      { id: 'system', label: 'System Info', icon: HardDrive },
    ];
    return (
      <div className="flex h-full flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-2 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-xs font-bold">
            <Settings className="h-4 w-4 text-sky-700" />
            <span>Control Panel / Settings</span>
          </div>
          <button
            type="button"
            onClick={() => {
              setActiveApp('explorer');
              setViewingTrash(false);
            }}
            className="rounded border border-slate-300 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold dark:border-slate-700 dark:bg-slate-800"
          >
            بازگشت به File Explorer
          </button>
        </div>

        <div dir="ltr" className="flex flex-1 overflow-hidden">
          <div className="hidden w-48 shrink-0 flex-col gap-0.5 border-r border-slate-200 bg-white p-2 text-xs sm:flex dark:border-slate-800 dark:bg-slate-900">
            {SECTIONS.map((sec) => {
              const Icon = sec.icon;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setSettingsTab(sec.id)}
                  className={`flex items-center gap-2 rounded-lg px-2.5 py-2 text-left font-medium transition ${
                    settingsTab === sec.id
                      ? 'bg-sky-100 font-bold text-sky-900 dark:bg-sky-950 dark:text-sky-200'
                      : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{sec.label}</span>
                </button>
              );
            })}
          </div>

          <div dir="rtl" className="flex-1 overflow-auto p-4">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {settingsTab === 'wallpaper' && (
                <div className="rounded-xl border border-slate-200 bg-white p-3.5 md:col-span-2 dark:border-slate-800 dark:bg-slate-900">
                  <div className="text-xs font-bold">والپیپر و رنگ دسکتاپ</div>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {(['sky', 'slate', 'emerald', 'indigo'] as const).map((w) => (
                      <button
                        key={w}
                        type="button"
                        onClick={() => {
                          setWallpaper(w);
                          onWallpaperChange?.(w);
                          setSettingsChanged(true);
                          logAction('settings');
                        }}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                          wallpaper === w
                            ? 'border-sky-700 bg-sky-700 text-white'
                            : 'border-slate-300 dark:border-slate-700'
                        }`}
                      >
                        {w === 'sky' ? 'ویندوز آبی' : w === 'slate' ? 'سرمه‌ای' : w === 'emerald' ? 'زمردی' : 'بنفش'}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {settingsTab === 'display' && (
                <>
                  <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
                    <div className="text-xs font-bold">رزولوشن نمایشگر (Display)</div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {(['1920×1080', '1366×768', '1280×720'] as const).map((res) => (
                        <button
                          key={res}
                          type="button"
                          onClick={() => {
                            setResolution(res);
                            setSettingsChanged(true);
                            logAction('settings');
                          }}
                          className={`font-mono-code rounded-lg border px-2.5 py-1 text-xs ${
                            resolution === res
                              ? 'border-sky-700 bg-sky-700 text-white'
                              : 'border-slate-300 dark:border-slate-700'
                          }`}
                        >
                          {res}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
                    <div className="text-xs font-bold">نمایش پسوند فایل‌ها</div>
                    <label className="mt-2 flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        checked={showExtensions}
                        onChange={(e) => {
                          setShowExtensions(e.target.checked);
                          setSettingsChanged(true);
                          setExtensionChanged(true);
                          logAction('settings');
                        }}
                      />
                      <span>File name extensions (.docx, .xlsx, .txt)</span>
                    </label>
                  </div>
                </>
              )}

              {settingsTab === 'datetime' && (
                <div className="rounded-xl border border-slate-200 bg-white p-3.5 md:col-span-2 dark:border-slate-800 dark:bg-slate-900">
                  <div className="text-xs font-bold">تاریخ، ساعت، منطقه و زبان صفحه‌کلید</div>
                  <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs">
                    <select
                      value={region}
                      onChange={(e) => {
                        setRegion(e.target.value);
                        setSettingsChanged(true);
                        logAction('settings');
                      }}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-950"
                    >
                      <option>Iran (fa-IR) · UTC+03:30</option>
                      <option>United States (en-US) · UTC-05:00</option>
                      <option>United Kingdom (en-GB) · UTC+00:00</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        setKeyboardLang((l) => (l === 'FA' ? 'EN' : 'FA'));
                        setSettingsChanged(true);
                        logAction('settings');
                      }}
                      className="rounded-lg border border-slate-300 px-3 py-1.5 font-semibold dark:border-slate-700"
                    >
                      زبان کیبورد: {keyboardLang}
                    </button>
                  </div>
                </div>
              )}

              {settingsTab === 'accounts' && (
                <div className="rounded-xl border border-slate-200 bg-white p-3.5 md:col-span-2 dark:border-slate-800 dark:bg-slate-900">
                  <div className="text-xs font-bold">حساب کاربری محلی (User Accounts)</div>
                  <div className="mt-3 flex items-center gap-3 rounded-lg bg-slate-50 p-3 dark:bg-slate-800">
                    <UserCircle className="h-10 w-10 text-sky-700" />
                    <div className="text-xs">
                      <div className="font-bold">مهارت‌جوی ICDL (Administrator)</div>
                      <div className="text-slate-500">Local Account · Password Protected</div>
                    </div>
                  </div>
                </div>
              )}

              {settingsTab === 'programs' && (
                <div className="rounded-xl border border-slate-200 bg-white p-3.5 md:col-span-2 dark:border-slate-800 dark:bg-slate-900">
                  <div className="mb-2 text-xs font-bold">برنامه‌های نصب‌شده (Programs and Features)</div>
                  <div className="space-y-1.5">
                    {installedApps.map((app) => (
                      <div
                        key={app}
                        className="flex items-center justify-between rounded border border-slate-200 px-3 py-1.5 text-xs dark:border-slate-700"
                      >
                        <span className="font-mono-code font-semibold">{app}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setInstalledApps((p) => p.filter((a) => a !== app));
                            setSettingsChanged(true);
                            logAction('settings');
                          }}
                          className="rounded border border-rose-300 px-2 py-0.5 text-[10px] font-bold text-rose-600 hover:bg-rose-50"
                        >
                          Uninstall
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {settingsTab === 'system' && (
                <div className="rounded-xl border border-slate-200 bg-white p-3.5 md:col-span-2 dark:border-slate-800 dark:bg-slate-900">
                  <div className="text-xs font-bold">مشخصات سیستم (System Info)</div>
                  <dl className="mt-2.5 grid grid-cols-2 gap-2 text-xs">
                    <dt className="text-slate-500">OS Edition:</dt>
                    <dd className="font-mono-code font-bold">Windows 11 Pro 64-bit</dd>
                    <dt className="text-slate-500">Processor:</dt>
                    <dd className="font-mono-code font-bold">Intel Core i7-1360P</dd>
                    <dt className="text-slate-500">Installed RAM:</dt>
                    <dd className="font-mono-code font-bold">16.0 GB</dd>
                    <dt className="text-slate-500">Display:</dt>
                    <dd className="font-mono-code font-bold">{resolution}</dd>
                  </dl>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* ==================== FILE EXPLORER RIBBON TABS (LTR) ==================== */}
      <div
        dir="ltr"
        className="flex items-end gap-0.5 bg-[#f3f3f3] px-1.5 pt-1 text-[11px] select-none dark:bg-slate-900"
      >
        <button
          type="button"
          onClick={() => setActiveApp('settings')}
          className="rounded-t bg-sky-700 px-3 py-1 font-bold text-white hover:bg-sky-800"
        >
          File
        </button>
        {(
          [
            { id: 'home', label: 'Home' },
            { id: 'share', label: 'Share' },
            { id: 'view', label: 'View' },
          ] as { id: ExplorerTab; label: string }[]
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setRibbonTab(t.id)}
            className={`rounded-t border border-b-0 px-3 py-1 font-semibold transition ${
              ribbonTab === t.id
                ? 'border-slate-300 bg-white text-sky-800 dark:border-slate-700 dark:bg-slate-950 dark:text-sky-300'
                : 'border-transparent text-slate-700 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ==================== EXPLORER RIBBON STRIP ==================== */}
      <div
        dir="ltr"
        className="flex items-stretch overflow-x-auto border-b border-slate-300 bg-white px-1 py-0.5 text-[11px] dark:border-slate-700 dark:bg-slate-950"
      >
        {ribbonTab === 'home' && (
          <>
            <RibbonGroup label="Clipboard">
              <RibbonBigBtn
                icon={<Pin className="h-4 w-4 text-sky-700" />}
                label="Pin"
                onClick={() => {
                  if (selectedItem && !pinnedQuick.includes(selectedItem.name)) {
                    setPinnedQuick((p) => [...p, selectedItem.name]);
                    setStatusMsg(`«${selectedItem.name}» به Quick access پین شد.`);
                  }
                }}
              />
              <RibbonBigBtn
                icon={<ClipboardPaste className="h-4 w-4 text-amber-600" />}
                label="Paste"
                disabled={!clipboard || viewingTrash}
                onClick={handlePaste}
              />
              <div className="flex flex-col gap-0.5">
                <RibbonMiniBtn
                  icon={<Copy className="h-3 w-3" />}
                  label="Copy"
                  disabled={!selectedItem || viewingTrash}
                  className="h-4 justify-start text-[9px]"
                  onClick={() => selectedItem && setClipboard({ mode: 'copy', itemId: selectedItem.id })}
                />
                <RibbonMiniBtn
                  icon={<Scissors className="h-3 w-3" />}
                  label="Cut"
                  disabled={!selectedItem || viewingTrash}
                  className="h-4 justify-start text-[9px]"
                  onClick={() => selectedItem && setClipboard({ mode: 'cut', itemId: selectedItem.id })}
                />
                <RibbonMiniBtn
                  icon={<Link2 className="h-3 w-3" />}
                  label="Copy path"
                  disabled={!selectedItem}
                  className="h-4 justify-start text-[9px]"
                  onClick={() =>
                    selectedItem &&
                    setStatusMsg(`مسیر کپی شد: C:\\Users\\ICDL\\${selectedItem.name}${selectedItem.ext || ''}`)
                  }
                />
              </div>
            </RibbonGroup>

            <RibbonGroup label="Organize">
              <RibbonBigBtn
                icon={<FolderInput className="h-4 w-4 text-amber-600" />}
                label="Move to"
                disabled={!selectedItem || viewingTrash}
                onClick={() => {
                  if (!selectedItem) return;
                  setClipboard({ mode: 'cut', itemId: selectedItem.id });
                  setStatusMsg('مقصد را باز کرده و Paste را بزنید.');
                }}
              />
              <RibbonBigBtn
                icon={<Copy className="h-4 w-4 text-sky-700" />}
                label="Copy to"
                disabled={!selectedItem || viewingTrash}
                onClick={() => {
                  if (!selectedItem) return;
                  setClipboard({ mode: 'copy', itemId: selectedItem.id });
                  setStatusMsg('مقصد را باز کرده و Paste را بزنید.');
                }}
              />
              <RibbonBigBtn
                icon={<Trash2 className="h-4 w-4 text-rose-600" />}
                label="Delete"
                disabled={!selectedItem}
                onClick={() => {
                  if (!selectedItem) return;
                  if (selectedItem.inTrash) {
                    setItems((p) => p.filter((it) => it.id !== selectedItem.id));
                  } else {
                    setItems((p) => p.map((it) => (it.id === selectedItem.id ? { ...it, inTrash: true } : it)));
                    setItemsDeleted((c) => c + 1);
                    logAction('deleted');
                  }
                  setSelectedId(null);
                }}
              />
              <RibbonBigBtn
                icon={<Pencil className="h-4 w-4 text-slate-700" />}
                label="Rename (F2)"
                disabled={!selectedItem || viewingTrash}
                onClick={() => {
                  if (!selectedItem) return;
                  setRenamingId(selectedItem.id);
                  setRenameDraft(selectedItem.name);
                }}
              />
              {viewingTrash && (
                <>
                  <RibbonBigBtn
                    icon={<RotateCcw className="h-4 w-4 text-emerald-700" />}
                    label="Restore"
                    disabled={!selectedItem}
                    onClick={() => {
                      if (!selectedItem) return;
                      setItems((p) => p.map((it) => (it.id === selectedItem.id ? { ...it, inTrash: false } : it)));
                      setItemsRestored((c) => c + 1);
                      logAction('restored');
                    }}
                  />
                  <RibbonBigBtn
                    icon={<Trash2 className="h-4 w-4 text-rose-700" />}
                    label="Empty Recycle Bin"
                    disabled={trashCount === 0}
                    onClick={handleEmptyRecycleBin}
                  />
                </>
              )}
            </RibbonGroup>

            <RibbonGroup label="New">
              <RibbonBigBtn
                icon={<FolderPlus className="h-4 w-4 text-amber-500" />}
                label="New folder"
                disabled={viewingTrash}
                onClick={() => setShowNewFolderInput((v) => !v)}
              />
              <RibbonBigBtn
                icon={<FilePlus2 className="h-4 w-4 text-sky-600" />}
                label="New item"
                disabled={viewingTrash}
                onClick={handleNewFile}
              />
            </RibbonGroup>

            <RibbonGroup label="Open & Select" last>
              <RibbonBigBtn
                icon={<Settings className="h-4 w-4 text-slate-600" />}
                label="Properties"
                disabled={!selectedItem}
                onClick={() => {
                  if (!selectedItem) return;
                  setPropsId(selectedItem.id);
                  setNewExtDraft(selectedItem.ext || '.txt');
                  setExtensionChanged(true);
                  logAction('properties');
                }}
              />
              <RibbonBigBtn
                icon={<CheckSquare className="h-4 w-4 text-emerald-700" />}
                label="Select all"
                onClick={() => visibleItems[0] && setSelectedId(visibleItems[0].id)}
              />
            </RibbonGroup>
          </>
        )}

        {ribbonTab === 'share' && (
          <RibbonGroup label="Send" last>
            <RibbonBigBtn
              icon={<Share2 className="h-4 w-4 text-sky-700" />}
              label="Share"
              disabled={!selectedItem}
              onClick={() => setStatusMsg(`لینک اشتراک‌گذاری «${selectedItem?.name}» ساخته شد.`)}
            />
            <RibbonBigBtn
              icon={<Mail className="h-4 w-4 text-indigo-600" />}
              label="Email"
              disabled={!selectedItem}
              onClick={() => setStatusMsg(`فایل «${selectedItem?.name}» آماده پیوست در ایمیل است.`)}
            />
            <RibbonBigBtn
              icon={<FileArchive className="h-4 w-4 text-amber-600" />}
              label="Zip"
              disabled={!selectedItem || viewingTrash}
              onClick={handleCompressZip}
            />
            <RibbonBigBtn
              icon={<Printer className="h-4 w-4 text-slate-600" />}
              label="Print"
              disabled={!selectedItem}
              onClick={() => setStatusMsg(`درخواست چاپ «${selectedItem?.name}» ارسال شد.`)}
            />
          </RibbonGroup>
        )}

        {ribbonTab === 'view' && (
          <>
            <RibbonGroup label="Panes">
              <RibbonBigBtn
                icon={<PanelLeft className="h-4 w-4 text-sky-700" />}
                label="Nav pane"
                active={showNavPane}
                onClick={() => setShowNavPane((v) => !v)}
              />
              <RibbonBigBtn
                icon={<PanelRight className="h-4 w-4 text-slate-600" />}
                label="Preview pane"
                active={showPreviewPane}
                onClick={() => setShowPreviewPane((v) => !v)}
              />
            </RibbonGroup>
            <RibbonGroup label="Layout">
              <RibbonBigBtn
                icon={<LayoutGrid className="h-4 w-4 text-amber-600" />}
                label="Extra large"
                active={layoutMode === 'xl'}
                onClick={() => setLayoutMode('xl')}
              />
              <RibbonBigBtn
                icon={<LayoutGrid className="h-4 w-4 text-sky-700" />}
                label="Large icons"
                active={layoutMode === 'lg'}
                onClick={() => setLayoutMode('lg')}
              />
              <RibbonBigBtn
                icon={<List className="h-4 w-4 text-slate-700" />}
                label="List"
                active={layoutMode === 'list'}
                onClick={() => setLayoutMode('list')}
              />
              <RibbonBigBtn
                icon={<Eye className="h-4 w-4 text-slate-700" />}
                label="Details"
                active={layoutMode === 'details'}
                onClick={() => setLayoutMode('details')}
              />
            </RibbonGroup>
            <RibbonGroup label="Current view">
              <RibbonBigBtn
                icon={<ArrowUpDown className="h-4 w-4 text-slate-700" />}
                label="Sort by"
                subLabel={sortAsc ? 'A→Z' : 'Z→A'}
                onClick={() => setSortAsc((v) => !v)}
              />
            </RibbonGroup>
            <RibbonGroup label="Show/hide" last>
              <div className="flex flex-col justify-center gap-1 px-1 text-[10px]">
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={showExtensions}
                    onChange={(e) => {
                      setShowExtensions(e.target.checked);
                      setExtensionChanged(true);
                    }}
                  />
                  <span>File name extensions</span>
                </label>
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={showHidden}
                    onChange={(e) => setShowHidden(e.target.checked)}
                  />
                  <span>Hidden items</span>
                </label>
              </div>
            </RibbonGroup>
          </>
        )}
      </div>

      {/* Breadcrumb + Search */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-white px-2.5 py-1.5 text-[11px] dark:border-slate-800 dark:bg-slate-950">
        <div
          dir="ltr"
          className="font-mono-code flex flex-1 items-center gap-1 rounded border border-slate-300 bg-slate-50 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
        >
          <button
            type="button"
            onClick={() => {
              setViewingTrash(false);
              setCurrentFolderId(null);
            }}
            className="text-sky-700 hover:underline dark:text-sky-400"
          >
            This PC &gt; Desktop
          </button>
          {currentFolder && !viewingTrash && <span>&gt; {currentFolder.name}</span>}
          {viewingTrash && <span className="font-bold text-rose-600">&gt; Recycle Bin</span>}
        </div>
        <div className="relative w-44">
          <Search className="pointer-events-none absolute right-2 top-1.5 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            value={searchText}
            onChange={(e) => {
              setSearchText(e.target.value);
              if (e.target.value.trim()) {
                setSearchUsed(true);
                logAction('search');
              }
            }}
            placeholder="Search..."
            className="w-full rounded border border-slate-300 bg-white py-1 pr-7 pl-2 text-[11px] dark:border-slate-700 dark:bg-slate-900"
          />
        </div>
      </div>

      {showNewFolderInput && !viewingTrash && (
        <div className="flex items-center gap-2 border-b border-slate-200 bg-amber-50 px-3 py-1.5 dark:bg-amber-950/30">
          <input
            type="text"
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            placeholder="نام پوشه جدید..."
            className="flex-1 rounded border border-amber-400 bg-white px-2 py-1 text-xs dark:bg-slate-900"
          />
          <button
            type="button"
            onClick={handleCreateFolder}
            className="rounded bg-amber-600 px-3 py-1 text-xs font-bold text-white"
          >
            ایجاد
          </button>
        </div>
      )}

      {/* Split: Nav Pane + Main File Area + Optional Preview Pane */}
      <div dir="ltr" className="flex flex-1 overflow-hidden">
        {showNavPane && (
          <div className="hidden w-40 shrink-0 flex-col gap-0.5 overflow-y-auto border-r border-slate-200 bg-slate-50 p-2 text-[11px] sm:flex dark:border-slate-800 dark:bg-slate-900">
            <div className="px-2 py-0.5 text-[10px] font-bold text-slate-400">Quick access</div>
            {pinnedQuick.map((q) => (
              <div key={q} className="flex items-center gap-1.5 rounded px-3 py-0.5 text-slate-600 dark:text-slate-300">
                <Pin className="h-3 w-3 text-sky-600" />
                <span className="truncate">{q}</span>
              </div>
            ))}
            <button
              type="button"
              onClick={() => {
                setViewingTrash(false);
                setCurrentFolderId(null);
              }}
              className={`mt-1 flex items-center gap-1.5 rounded px-2 py-1.5 text-left font-semibold ${
                !viewingTrash && !currentFolderId
                  ? 'bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-200'
                  : 'hover:bg-slate-200/60 dark:hover:bg-slate-800'
              }`}
            >
              <HardDrive className="h-3.5 w-3.5 text-sky-600" />
              <span>This PC</span>
            </button>
            {rootFolders.map((rf) => (
              <button
                key={rf.id}
                type="button"
                onClick={() => {
                  setViewingTrash(false);
                  setCurrentFolderId(rf.id);
                }}
                className={`flex items-center gap-1.5 rounded px-4 py-1 text-left ${
                  currentFolderId === rf.id && !viewingTrash
                    ? 'bg-amber-100 font-bold text-amber-900 dark:bg-amber-950/60 dark:text-amber-200'
                    : 'hover:bg-slate-200/60 dark:hover:bg-slate-800'
                }`}
              >
                <Folder className="h-3.5 w-3.5 text-amber-500" />
                <span className="truncate">{rf.name}</span>
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setViewingTrash(true);
                setSelectedId(null);
              }}
              className={`mt-2 flex items-center gap-1.5 rounded px-2 py-1.5 text-left font-semibold ${
                viewingTrash
                  ? 'bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-200'
                  : 'hover:bg-slate-200/60 dark:hover:bg-slate-800'
              }`}
            >
              <Trash2 className="h-3.5 w-3.5 text-rose-500" />
              <span>Recycle Bin ({toPersianDigits(trashCount)})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveApp('settings')}
              className="flex items-center gap-1.5 rounded px-2 py-1.5 text-left font-semibold hover:bg-slate-200/60 dark:hover:bg-slate-800"
            >
              <Settings className="h-3.5 w-3.5 text-slate-600" />
              <span>Control Panel</span>
            </button>
          </div>
        )}

        {/* File View */}
        <div dir="rtl" className="flex-1 overflow-auto p-3">
          {layoutMode === 'details' ? (
            <table dir="ltr" className="w-full border-collapse text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-left dark:border-slate-800 dark:bg-slate-900">
                <tr>
                  <th className="px-2 py-1.5">Name</th>
                  <th className="px-2 py-1.5">Type</th>
                  <th className="px-2 py-1.5">Size</th>
                </tr>
              </thead>
              <tbody>
                {visibleItems.map((item) => {
                  const displayName =
                    item.type === 'file' && showExtensions ? `${item.name}${item.ext || ''}` : item.name;
                  return (
                    <tr
                      key={item.id}
                      onClick={() => setSelectedId(item.id)}
                      onDoubleClick={() => {
                        if (item.type === 'folder' && !viewingTrash) {
                          setCurrentFolderId(item.id);
                          setSelectedId(null);
                        }
                      }}
                      className={`cursor-pointer border-b border-slate-100 dark:border-slate-800 ${
                        selectedId === item.id ? 'bg-sky-50 dark:bg-sky-950/50' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="flex items-center gap-2 px-2 py-1 font-mono-code">
                        {item.type === 'folder' ? (
                          <Folder className="h-4 w-4 text-amber-500" />
                        ) : (
                          <FileText className="h-4 w-4 text-sky-600" />
                        )}
                        {displayName}
                      </td>
                      <td className="px-2 py-1 text-slate-500">{item.type === 'folder' ? 'File folder' : item.ext}</td>
                      <td className="px-2 py-1 text-slate-500">{item.sizeKB ? `${item.sizeKB} KB` : '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div
              className={
                layoutMode === 'list'
                  ? 'flex flex-col gap-1'
                  : layoutMode === 'xl'
                    ? 'grid grid-cols-2 gap-3 sm:grid-cols-3'
                    : 'grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-5'
              }
            >
              {visibleItems.length === 0 ? (
                <div className="col-span-full py-10 text-center text-xs text-slate-400">
                  {viewingTrash ? 'سطل زباله خالی است.' : 'این پوشه خالی است.'}
                </div>
              ) : (
                visibleItems.map((item) => {
                  const isSel = item.id === selectedId;
                  const displayName =
                    item.type === 'file' && showExtensions ? `${item.name}${item.ext || ''}` : item.name;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedId(item.id)}
                      onDoubleClick={() => {
                        if (item.type === 'folder' && !viewingTrash) {
                          setCurrentFolderId(item.id);
                          setSelectedId(null);
                        }
                      }}
                      className={`flex rounded-lg border p-2 transition ${
                        layoutMode === 'list' ? 'flex-row items-center gap-2 text-right' : 'flex-col items-center gap-1 text-center'
                      } ${item.hidden ? 'opacity-60' : ''} ${
                        isSel
                          ? 'border-sky-600 bg-sky-50 ring-1 ring-sky-300 dark:bg-sky-950/60'
                          : 'border-transparent hover:border-slate-200 hover:bg-slate-50 dark:hover:border-slate-700 dark:hover:bg-slate-900'
                      }`}
                    >
                      {item.type === 'folder' ? (
                        <Folder className={`${layoutMode === 'xl' ? 'h-12 w-12' : layoutMode === 'list' ? 'h-5 w-5' : 'h-9 w-9'} text-amber-500`} />
                      ) : (
                        <FileText className={`${layoutMode === 'xl' ? 'h-12 w-12' : layoutMode === 'list' ? 'h-5 w-5' : 'h-9 w-9'} text-sky-600`} />
                      )}
                      <span className="font-mono-code max-w-full truncate text-[11px] font-medium">
                        {displayName}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          )}

          {renamingId && (
            <div className="mt-3 flex flex-wrap items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 p-2 text-xs dark:bg-amber-950/40">
              <span className="font-bold">نام جدید:</span>
              <input
                type="text"
                value={renameDraft}
                onChange={(e) => setRenameDraft(e.target.value)}
                className="flex-1 rounded border border-amber-400 bg-white px-2 py-1 dark:bg-slate-900"
              />
              <button
                type="button"
                onClick={() => {
                  if (!renameDraft.trim()) return;
                  setItems((p) =>
                    p.map((it) => (it.id === renamingId ? { ...it, name: renameDraft.trim() } : it)),
                  );
                  setItemsRenamed((c) => c + 1);
                  logAction('renamed');
                  setRenamingId(null);
                }}
                className="rounded bg-amber-600 px-3 py-1 font-bold text-white"
              >
                تأیید
              </button>
            </div>
          )}

          {propsItem && (
            <div className="mt-3 rounded-lg border border-sky-300 bg-sky-50 p-3 text-xs dark:bg-sky-950/40">
              <div className="font-bold">Properties: {propsItem.name}</div>
              {propsItem.type === 'file' && (
                <div className="mt-2 flex items-center gap-2">
                  <span>پسوند:</span>
                  <select
                    value={newExtDraft}
                    onChange={(e) => setNewExtDraft(e.target.value)}
                    className="font-mono-code rounded border border-slate-300 bg-white px-2 py-0.5 dark:bg-slate-900"
                  >
                    {['.txt', '.docx', '.xlsx', '.pptx', '.pdf', '.jpg', '.zip'].map((ext) => (
                      <option key={ext} value={ext}>
                        {ext}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setItems((p) =>
                      p.map((it) =>
                        it.id === propsItem.id && it.type === 'file' ? { ...it, ext: newExtDraft } : it,
                      ),
                    );
                    setExtensionChanged(true);
                    setPropsId(null);
                  }}
                  className="rounded bg-sky-700 px-3 py-1 font-bold text-white"
                >
                  ذخیره
                </button>
                <button
                  type="button"
                  onClick={() => setPropsId(null)}
                  className="rounded border border-slate-300 px-3 py-1"
                >
                  بستن
                </button>
              </div>
            </div>
          )}
        </div>

        {showPreviewPane && (
          <div className="hidden w-44 shrink-0 flex-col items-center justify-center border-l border-slate-200 bg-slate-50 p-3 text-center text-[11px] sm:flex dark:border-slate-800 dark:bg-slate-900">
            {selectedItem ? (
              <>
                {selectedItem.type === 'folder' ? (
                  <Folder className="h-12 w-12 text-amber-500" />
                ) : (
                  <FileText className="h-12 w-12 text-sky-600" />
                )}
                <div className="mt-2 font-mono-code font-bold">{selectedItem.name}{selectedItem.ext || ''}</div>
                <div className="mt-1 text-slate-500">
                  {selectedItem.type === 'folder' ? 'File folder' : `${selectedItem.sizeKB} KB`}
                </div>
              </>
            ) : (
              <span className="text-slate-400">Select a file to preview</span>
            )}
          </div>
        )}
      </div>

      {/* Status Bar */}
      <div className="flex items-center justify-between border-t border-slate-200 bg-slate-100 px-3 py-1 text-[10px] text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        <span>
          {toPersianDigits(visibleItems.length)} items · {statusMsg}
        </span>
        {clipboard && <span className="font-bold text-emerald-700">Clipboard: {clipboard.mode}</span>}
      </div>
    </div>
  );
};
