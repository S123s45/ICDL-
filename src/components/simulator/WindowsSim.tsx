import React, { useEffect, useMemo, useState } from 'react';
import {
  ClipboardPaste,
  Copy,
  FileArchive,
  FileText,
  Folder,
  FolderPlus,
  HardDrive,
  Pencil,
  RotateCcw,
  Scissors,
  Search,
  Settings,
  Trash2,
} from 'lucide-react';
import { toPersianDigits } from '../../utils/assets';
import { SimSnapshot } from './types';

interface VFileItem {
  id: string;
  name: string;
  type: 'folder' | 'file';
  ext?: string;
  parentId: string | null;
  sizeKB: number;
  inTrash?: boolean;
}

const INITIAL_ITEMS: VFileItem[] = [
  { id: 'f-docs', name: 'Documents', type: 'folder', parentId: null, sizeKB: 0 },
  { id: 'f-dl', name: 'Downloads', type: 'folder', parentId: null, sizeKB: 0 },
  { id: 'f-icdl', name: 'ICDL_Practice', type: 'folder', parentId: null, sizeKB: 0 },
  { id: 'f-pics', name: 'Pictures', type: 'folder', parentId: null, sizeKB: 0 },
  { id: 'd-1', name: 'Report', type: 'file', ext: '.docx', parentId: null, sizeKB: 48 },
  { id: 'd-2', name: 'Budget', type: 'file', ext: '.xlsx', parentId: null, sizeKB: 64 },
  { id: 'd-3', name: 'Notes', type: 'file', ext: '.txt', parentId: null, sizeKB: 6 },
  { id: 'd-4', name: 'Certificate', type: 'file', ext: '.pdf', parentId: 'f-docs', sizeKB: 210 },
  { id: 'd-5', name: 'Slide_Demo', type: 'file', ext: '.pptx', parentId: 'f-icdl', sizeKB: 320 },
  { id: 'd-6', name: 'Desktop_Bg', type: 'file', ext: '.jpg', parentId: 'f-pics', sizeKB: 540 },
];

export const WindowsSim: React.FC<{
  onSnapshot: (snap: SimSnapshot) => void;
  initialView?: 'explorer' | 'settings' | 'trash';
  onWallpaperChange?: (w: 'sky' | 'slate' | 'emerald' | 'indigo') => void;
}> = ({ onSnapshot, initialView = 'explorer', onWallpaperChange }) => {
  const [activeApp, setActiveApp] = useState<'explorer' | 'settings'>(initialView === 'settings' ? 'settings' : 'explorer');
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

  // Settings state
  const [wallpaper, setWallpaper] = useState<'sky' | 'slate' | 'emerald' | 'indigo'>('sky');
  const [resolution, setResolution] = useState<'1920×1080' | '1366×768' | '1280×720'>('1920×1080');
  const [keyboardLang, setKeyboardLang] = useState<'FA' | 'EN'>('FA');
  const [showExtensions, setShowExtensions] = useState(true);

  // Metrics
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

  const rootFolders = useMemo(() => items.filter((it) => it.type === 'folder' && !it.inTrash && it.parentId === null), [items]);
  const visibleItems = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (viewingTrash) return items.filter((it) => it.inTrash);
    if (q) return items.filter((it) => !it.inTrash && `${it.name}${it.ext || ''}`.toLowerCase().includes(q));
    return items.filter((it) => !it.inTrash && it.parentId === currentFolderId);
  }, [items, viewingTrash, searchText, currentFolderId]);

  const selectedItem = items.find((i) => i.id === selectedId) || null;
  const propsItem = items.find((i) => i.id === propsId) || null;
  const currentFolder = items.find((i) => i.id === currentFolderId) || null;
  const trashCount = items.filter((i) => i.inTrash).length;

  const handleCreateFolder = () => {
    const name = newFolderName.trim() || `New_Folder_${foldersCreated + 1}`;
    const newItem: VFileItem = { id: `folder_${Date.now()}`, name, type: 'folder', parentId: currentFolderId, sizeKB: 0 };
    setItems((prev) => [newItem, ...prev]);
    setSelectedId(newItem.id);
    setNewFolderName('');
    setShowNewFolderInput(false);
    setFoldersCreated((c) => c + 1);
    logAction('folder_created');
    setStatusMsg(`پوشه «${name}» ساخته شد.`);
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

  // Respond to laptop keyboard shortcuts (F2, Ctrl+C, Ctrl+X, Ctrl+V, Delete)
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
        const src = items.find((i) => i.id === clipboard.itemId);
        if (!src) return;
        if (clipboard.mode === 'copy') {
          const cloned: VFileItem = { ...src, id: `cp_${Date.now()}`, name: `${src.name}_Copy`, parentId: currentFolderId, inTrash: false };
          setItems((p) => [cloned, ...p]);
          setItemsCopied((c) => c + 1);
          logAction('copied');
        } else {
          setItems((p) => p.map((it) => (it.id === src.id ? { ...it, parentId: currentFolderId } : it)));
          setItemsMoved((c) => c + 1);
          logAction('moved');
          setClipboard(null);
        }
      } else if (shortcut === 'Delete' && selectedItem && !viewingTrash) {
        setItems((p) => p.map((it) => (it.id === selectedItem.id ? { ...it, inTrash: true } : it)));
        setItemsDeleted((c) => c + 1);
        logAction('deleted');
        setSelectedId(null);
      }
    };
    window.addEventListener('icdl-sim-shortcut', onShortcut);
    return () => window.removeEventListener('icdl-sim-shortcut', onShortcut);
  }, [selectedItem, viewingTrash, clipboard, items, currentFolderId]);

  if (activeApp === 'settings') {
    return (
      <div className="flex h-full flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-2.5 dark:border-slate-800 dark:bg-slate-900">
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
            باز کردن File Explorer
          </button>
        </div>
        <div className="flex-1 overflow-auto p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
              <div className="text-xs font-bold">والپیپر و رنگ دسکتاپ</div>
              <div className="mt-2 flex flex-wrap gap-1.5">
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
                    className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
                      wallpaper === w ? 'border-sky-700 bg-sky-700 text-white' : 'border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    {w === 'sky' ? 'ویندوز آبی' : w === 'slate' ? 'سرمه‌ای' : w === 'emerald' ? 'زمردی' : 'بنفش'}
                  </button>
                ))}
              </div>
            </div>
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
                      resolution === res ? 'border-sky-700 bg-sky-700 text-white' : 'border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    {res}
                  </button>
                ))}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
              <div className="text-xs font-bold">زبان صفحه‌کلید</div>
              <button
                type="button"
                onClick={() => {
                  setKeyboardLang((l) => (l === 'FA' ? 'EN' : 'FA'));
                  setSettingsChanged(true);
                  logAction('settings');
                }}
                className="mt-2 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold dark:border-slate-700"
              >
                تغییر زبان (فعلی: {keyboardLang})
              </button>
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
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Explorer Toolbar */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] dark:border-slate-800 dark:bg-slate-900">
        {!viewingTrash && (
          <button
            type="button"
            onClick={() => setShowNewFolderInput((v) => !v)}
            className="inline-flex items-center gap-1 rounded bg-amber-500 px-2.5 py-1 font-bold text-slate-950 hover:bg-amber-400"
          >
            <FolderPlus className="h-3.5 w-3.5" />
            <span>New Folder</span>
          </button>
        )}
        <button
          type="button"
          disabled={!selectedItem || viewingTrash}
          onClick={() => {
            if (!selectedItem) return;
            setRenamingId(selectedItem.id);
            setRenameDraft(selectedItem.name);
          }}
          className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2 py-1 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800"
        >
          <Pencil className="h-3.5 w-3.5" />
          <span>Rename</span>
        </button>
        <button
          type="button"
          disabled={!selectedItem || viewingTrash}
          onClick={() => selectedItem && setClipboard({ mode: 'copy', itemId: selectedItem.id })}
          className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2 py-1 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800"
        >
          <Copy className="h-3.5 w-3.5" />
          <span>Copy</span>
        </button>
        <button
          type="button"
          disabled={!selectedItem || viewingTrash}
          onClick={() => selectedItem && setClipboard({ mode: 'cut', itemId: selectedItem.id })}
          className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2 py-1 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800"
        >
          <Scissors className="h-3.5 w-3.5" />
          <span>Cut</span>
        </button>
        <button
          type="button"
          disabled={!clipboard || viewingTrash}
          onClick={() => {
            if (!clipboard) return;
            const src = items.find((i) => i.id === clipboard.itemId);
            if (!src) return;
            if (clipboard.mode === 'copy') {
              const cloned: VFileItem = { ...src, id: `cp_${Date.now()}`, name: `${src.name}_Copy`, parentId: currentFolderId, inTrash: false };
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
          }}
          className="inline-flex items-center gap-1 rounded border border-emerald-400 bg-emerald-50 px-2 py-1 text-emerald-800 disabled:opacity-40"
        >
          <ClipboardPaste className="h-3.5 w-3.5" />
          <span>Paste</span>
        </button>
        <button
          type="button"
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
          className="inline-flex items-center gap-1 rounded border border-rose-300 bg-rose-50 px-2 py-1 text-rose-700 disabled:opacity-40"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>Delete</span>
        </button>
        {viewingTrash && (
          <button
            type="button"
            disabled={!selectedItem}
            onClick={() => {
              if (!selectedItem) return;
              setItems((p) => p.map((it) => (it.id === selectedItem.id ? { ...it, inTrash: false } : it)));
              setItemsRestored((c) => c + 1);
              logAction('restored');
            }}
            className="inline-flex items-center gap-1 rounded bg-emerald-700 px-2 py-1 font-bold text-white disabled:opacity-40"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Restore</span>
          </button>
        )}
        <button
          type="button"
          disabled={!selectedItem || viewingTrash}
          onClick={handleCompressZip}
          className="inline-flex items-center gap-1 rounded border border-indigo-300 bg-indigo-50 px-2 py-1 text-indigo-800 disabled:opacity-40 dark:border-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-200"
          title="Send to > Compressed (zipped) folder"
        >
          <FileArchive className="h-3.5 w-3.5" />
          <span>Zip</span>
        </button>
        <button
          type="button"
          disabled={!selectedItem}
          onClick={() => {
            if (!selectedItem) return;
            setPropsId(selectedItem.id);
            setNewExtDraft(selectedItem.ext || '.txt');
            setExtensionChanged(true);
            logAction('properties');
          }}
          className="rounded border border-slate-300 bg-white px-2 py-1 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800"
        >
          Properties
        </button>
      </div>

      {/* Breadcrumb + Search */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-white px-2.5 py-1.5 text-[11px] dark:border-slate-800 dark:bg-slate-950">
        <div dir="ltr" className="flex flex-1 items-center gap-1 rounded border border-slate-300 bg-slate-50 px-2 py-1 font-mono-code dark:border-slate-700 dark:bg-slate-900">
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
          <button type="button" onClick={handleCreateFolder} className="rounded bg-amber-600 px-3 py-1 text-xs font-bold text-white">
            ایجاد
          </button>
        </div>
      )}

      {/* Split: Left Folder Tree (LTR) + Main Content */}
      <div dir="ltr" className="flex flex-1 overflow-hidden">
        <div className="hidden w-40 shrink-0 flex-col gap-0.5 overflow-y-auto border-r border-slate-200 bg-slate-50 p-2 text-[11px] sm:flex dark:border-slate-800 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => {
              setViewingTrash(false);
              setCurrentFolderId(null);
            }}
            className={`flex items-center gap-1.5 rounded px-2 py-1.5 text-left font-semibold ${
              !viewingTrash && !currentFolderId ? 'bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-200' : 'hover:bg-slate-200/60 dark:hover:bg-slate-800'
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
                currentFolderId === rf.id && !viewingTrash ? 'bg-amber-100 font-bold text-amber-900 dark:bg-amber-950/60 dark:text-amber-200' : 'hover:bg-slate-200/60 dark:hover:bg-slate-800'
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
              viewingTrash ? 'bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-200' : 'hover:bg-slate-200/60 dark:hover:bg-slate-800'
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

        {/* File Grid */}
        <div dir="rtl" className="flex-1 overflow-auto p-3">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-5">
            {visibleItems.length === 0 ? (
              <div className="col-span-full py-10 text-center text-xs text-slate-400">
                {viewingTrash ? 'سطل زباله خالی است.' : 'این پوشه خالی است.'}
              </div>
            ) : (
              visibleItems.map((item) => {
                const isSel = item.id === selectedId;
                const displayName = item.type === 'file' && showExtensions ? `${item.name}${item.ext || ''}` : item.name;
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
                    className={`flex flex-col items-center gap-1 rounded-lg border p-2.5 text-center transition ${
                      isSel
                        ? 'border-sky-600 bg-sky-50 ring-1 ring-sky-300 dark:bg-sky-950/60'
                        : 'border-transparent hover:border-slate-200 hover:bg-slate-50 dark:hover:border-slate-700 dark:hover:bg-slate-900'
                    }`}
                  >
                    {item.type === 'folder' ? (
                      <Folder className="h-9 w-9 text-amber-500" />
                    ) : (
                      <FileText className="h-9 w-9 text-sky-600" />
                    )}
                    <span className="font-mono-code max-w-full truncate text-[11px] font-medium">{displayName}</span>
                  </button>
                );
              })
            )}
          </div>

          {renamingId && (
            <div className="mt-3 flex flex-wrap items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 p-2 text-xs dark:bg-amber-950/40">
              <span className="font-bold">نام جدید:</span>
              <input type="text" value={renameDraft} onChange={(e) => setRenameDraft(e.target.value)} className="flex-1 rounded border border-amber-400 bg-white px-2 py-1 dark:bg-slate-900" />
              <button
                type="button"
                onClick={() => {
                  if (!renameDraft.trim()) return;
                  setItems((p) => p.map((it) => (it.id === renamingId ? { ...it, name: renameDraft.trim() } : it)));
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
                  <select value={newExtDraft} onChange={(e) => setNewExtDraft(e.target.value)} className="font-mono-code rounded border border-slate-300 bg-white px-2 py-0.5 dark:bg-slate-900">
                    {['.txt', '.docx', '.xlsx', '.pptx', '.pdf', '.jpg', '.zip'].map((ext) => (
                      <option key={ext} value={ext}>{ext}</option>
                    ))}
                  </select>
                </div>
              )}
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setItems((p) => p.map((it) => (it.id === propsItem.id && it.type === 'file' ? { ...it, ext: newExtDraft } : it)));
                    setExtensionChanged(true);
                    setPropsId(null);
                  }}
                  className="rounded bg-sky-700 px-3 py-1 font-bold text-white"
                >
                  ذخیره
                </button>
                <button type="button" onClick={() => setPropsId(null)} className="rounded border border-slate-300 px-3 py-1">
                  بستن
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Status Bar */}
      <div className="flex items-center justify-between border-t border-slate-200 bg-slate-100 px-3 py-1 text-[10px] text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        <span>{toPersianDigits(visibleItems.length)} items · {statusMsg}</span>
        {clipboard && <span className="font-bold text-emerald-700">Clipboard: {clipboard.mode}</span>}
      </div>
    </div>
  );
};
