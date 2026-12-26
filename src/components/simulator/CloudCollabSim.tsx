import React, { useEffect, useState } from 'react';
import {
  Clock,
  Cloud,
  Copy,
  FileSpreadsheet,
  FileText,
  FolderPlus,
  Globe,
  HardDrive,
  Plus,
  Presentation,
  Share2,
  Star,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { toPersianDigits } from '../../utils/assets';
import { SimSnapshot } from './types';

type PermLevel = 'view' | 'comment' | 'edit';
type DriveSection = 'my-drive' | 'shared' | 'recent' | 'starred' | 'trash';

interface CloudItem {
  id: string;
  name: string;
  type: 'folder' | 'file';
  sizeMB: number;
  permission: PermLevel;
  collaborators: string[];
  shared: boolean;
  starred?: boolean;
  inTrash?: boolean;
  publicLink?: boolean;
}

export const CloudCollabSim: React.FC<{ onSnapshot: (snap: SimSnapshot) => void }> = ({ onSnapshot }) => {
  const [section, setSection] = useState<DriveSection>('my-drive');
  const [newMenuOpen, setNewMenuOpen] = useState(false);
  const [items, setItems] = useState<CloudItem[]>([
    {
      id: 'c1',
      name: 'ICDL_Team_Project',
      type: 'folder',
      sizeMB: 0,
      permission: 'view',
      collaborators: ['ali@example.com'],
      shared: true,
      starred: true,
    },
    {
      id: 'c2',
      name: 'Weekly_Report.docx',
      type: 'file',
      sizeMB: 1.4,
      permission: 'view',
      collaborators: [],
      shared: false,
    },
    {
      id: 'c3',
      name: 'Budget_2025.xlsx',
      type: 'file',
      sizeMB: 0.8,
      permission: 'comment',
      collaborators: ['sara@example.com'],
      shared: true,
    },
  ]);
  const [selectedId, setSelectedId] = useState<string>('c2');
  const [newFolderName, setNewFolderName] = useState('');
  const [showFolderBox, setShowFolderBox] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<PermLevel>('edit');
  const [copiedMsg, setCopiedMsg] = useState('');

  // Grading metrics (preserved verbatim)
  const [cloudUploads, setCloudUploads] = useState(0);
  const [sharedFoldersCreated, setSharedFoldersCreated] = useState(0);
  const [permissionChanged, setPermissionChanged] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [collaboratorAdded, setCollaboratorAdded] = useState(false);
  const [actions, setActions] = useState<string[]>([]);

  const logAction = (t: string) => setActions((p) => (p.includes(t) ? p : [...p, t]));

  useEffect(() => {
    onSnapshot({
      moduleId: 'digital-collaboration',
      actions,
      metrics: {
        cloudUploads,
        sharedFoldersCreated,
        permissionChanged,
        linkCopied,
        collaboratorAdded,
      },
    });
  }, [actions, cloudUploads, sharedFoldersCreated, permissionChanged, linkCopied, collaboratorAdded, onSnapshot]);

  const visibleItems = items.filter((it) => {
    if (section === 'trash') return Boolean(it.inTrash);
    if (it.inTrash) return false;
    if (section === 'shared') return it.shared;
    if (section === 'starred') return Boolean(it.starred);
    return true;
  });

  const selected = items.find((i) => i.id === selectedId) || visibleItems[0];

  const handleUpload = (fileName?: string) => {
    const newFile: CloudItem = {
      id: `up_${Date.now()}`,
      name: fileName || `Uploaded_File_${cloudUploads + 1}.pdf`,
      type: 'file',
      sizeMB: 2.1,
      permission: 'view',
      collaborators: [],
      shared: false,
    };
    setItems((prev) => [newFile, ...prev]);
    setSelectedId(newFile.id);
    setCloudUploads((c) => c + 1);
    setNewMenuOpen(false);
    logAction('upload');
  };

  const handleCreateSharedFolder = () => {
    const name = newFolderName.trim() || `Shared_Folder_${sharedFoldersCreated + 1}`;
    const folder: CloudItem = {
      id: `fld_${Date.now()}`,
      name,
      type: 'folder',
      sizeMB: 0,
      permission: 'edit',
      collaborators: [],
      shared: true,
    };
    setItems((prev) => [folder, ...prev]);
    setSelectedId(folder.id);
    setNewFolderName('');
    setShowFolderBox(false);
    setSharedFoldersCreated((c) => c + 1);
    logAction('shared_folder');
  };

  const updatePerm = (perm: PermLevel) => {
    if (!selected) return;
    setItems((prev) =>
      prev.map((it) => (it.id === selected.id ? { ...it, permission: perm, shared: true } : it)),
    );
    setPermissionChanged(true);
    logAction('permission');
  };

  const togglePublicLink = () => {
    if (!selected) return;
    setItems((prev) =>
      prev.map((it) =>
        it.id === selected.id ? { ...it, publicLink: !it.publicLink, shared: true } : it,
      ),
    );
    setPermissionChanged(true);
    logAction('public_link');
  };

  const handleAddCollaborator = () => {
    const em = inviteEmail.trim();
    if (!em || !selected) return;
    setItems((prev) =>
      prev.map((it) =>
        it.id === selected.id
          ? {
              ...it,
              shared: true,
              permission: inviteRole,
              collaborators: it.collaborators.includes(em) ? it.collaborators : [...it.collaborators, em],
            }
          : it,
      ),
    );
    setInviteEmail('');
    setCollaboratorAdded(true);
    setPermissionChanged(true);
    logAction('collab');
  };

  const handleCopyLink = () => {
    if (!selected) return;
    const link = `https://cloud.icdl-academy.local/share/${selected.id}?access=${selected.permission}`;
    try {
      navigator.clipboard?.writeText(link).catch(() => {});
    } catch {
      // ignore offline clipboard restrictions
    }
    setLinkCopied(true);
    logAction('link_copied');
    setCopiedMsg(`لینک اشتراک‌گذاری کپی شد: ${link}`);
  };

  const usedMB = items.filter((i) => !i.inTrash).reduce((s, i) => s + i.sizeMB, 0);

  return (
    <div className="flex h-full flex-col overflow-hidden bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Header */}
      <div className="flex flex-wrap items-center gap-2 border-b border-indigo-900/20 bg-indigo-700 px-3 py-2 text-xs text-white">
        <Cloud className="h-4 w-4" />
        <span className="font-bold">Google Drive — فضای ابری و همکاری تیمی</span>
        <span className="mr-auto text-[11px] opacity-90">
          فضای مصرفی: {toPersianDigits(usedMB.toFixed(1))} MB / ۱۵ GB
        </span>
      </div>

      <div dir="ltr" className="flex flex-1 overflow-hidden">
        {/* Sidebar (My Drive / Shared with me / Recent / Starred / Trash) */}
        <div className="relative flex w-44 shrink-0 flex-col gap-1 border-r border-slate-200 bg-slate-50 p-2.5 text-xs dark:border-slate-800 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setNewMenuOpen((v) => !v)}
            className="mb-2 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 font-bold text-slate-800 shadow-sm hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <Plus className="h-4 w-4 text-indigo-700" />
            <span>New</span>
          </button>

          {newMenuOpen && (
            <div className="absolute top-12 left-2.5 z-20 w-44 rounded-lg border border-slate-300 bg-white py-1 text-xs shadow-xl dark:border-slate-700 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => {
                  setShowFolderBox(true);
                  setNewMenuOpen(false);
                }}
                className="flex w-full items-center gap-2 px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <FolderPlus className="h-3.5 w-3.5 text-amber-500" />
                <span>New folder</span>
              </button>
              <label className="flex w-full cursor-pointer items-center gap-2 px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800">
                <Upload className="h-3.5 w-3.5 text-indigo-600" />
                <span>File upload</span>
                <input type="file" className="hidden" onChange={(e) => handleUpload(e.target.files?.[0]?.name)} />
              </label>
              <div className="my-1 border-t border-slate-200 dark:border-slate-700" />
              <button
                type="button"
                onClick={() => handleUpload(`Untitled_Doc_${cloudUploads + 1}.gdoc`)}
                className="flex w-full items-center gap-2 px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <FileText className="h-3.5 w-3.5 text-blue-600" />
                <span>Google Docs</span>
              </button>
              <button
                type="button"
                onClick={() => handleUpload(`Untitled_Sheet_${cloudUploads + 1}.gsheet`)}
                className="flex w-full items-center gap-2 px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600" />
                <span>Google Sheets</span>
              </button>
              <button
                type="button"
                onClick={() => handleUpload(`Untitled_Slide_${cloudUploads + 1}.gslides`)}
                className="flex w-full items-center gap-2 px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Presentation className="h-3.5 w-3.5 text-amber-600" />
                <span>Google Slides</span>
              </button>
            </div>
          )}

          {(
            [
              { id: 'my-drive', label: 'My Drive', icon: HardDrive },
              { id: 'shared', label: 'Shared with me', icon: Users },
              { id: 'recent', label: 'Recent', icon: Clock },
              { id: 'starred', label: 'Starred', icon: Star },
              { id: 'trash', label: 'Trash', icon: Trash2 },
            ] as const
          ).map((sec) => {
            const Icon = sec.icon;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => setSection(sec.id)}
                className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-left font-medium ${
                  section === sec.id
                    ? 'bg-indigo-100 font-bold text-indigo-900 dark:bg-indigo-950 dark:text-indigo-200'
                    : 'hover:bg-slate-200/70 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{sec.label}</span>
              </button>
            );
          })}
        </div>

        {/* Main Drive Workspace */}
        <div dir="rtl" className="flex flex-1 flex-col overflow-auto p-3">
          {showFolderBox && (
            <div className="mb-3 flex items-center gap-2 rounded-lg border border-indigo-300 bg-indigo-50/70 px-3 py-2 dark:bg-indigo-950/30">
              <input
                type="text"
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                placeholder="نام پوشه اشتراکی..."
                className="flex-1 rounded-lg border border-indigo-300 bg-white px-2.5 py-1 text-xs dark:bg-slate-900 dark:text-white"
              />
              <button
                type="button"
                onClick={handleCreateSharedFolder}
                className="rounded-lg bg-indigo-700 px-3 py-1 text-xs font-bold text-white"
              >
                ایجاد
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
            {/* File List */}
            <div className="space-y-1.5 lg:col-span-6">
              {visibleItems.map((it) => (
                <button
                  key={it.id}
                  type="button"
                  onClick={() => setSelectedId(it.id)}
                  className={`flex w-full items-center justify-between gap-2 rounded-xl border p-2.5 text-right text-xs transition ${
                    it.id === selected?.id
                      ? 'border-indigo-600 bg-indigo-50 dark:border-indigo-500 dark:bg-indigo-950/40'
                      : 'border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2">
                    {it.type === 'folder' ? (
                      <FolderPlus className="h-4 w-4 shrink-0 text-amber-500" />
                    ) : (
                      <FileText className="h-4 w-4 shrink-0 text-indigo-600" />
                    )}
                    <span className="font-mono-code truncate font-semibold text-slate-900 dark:text-white">
                      {it.name}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    {it.publicLink && <Globe className="h-3.5 w-3.5 text-emerald-600" />}
                    {it.shared && (
                      <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                        {it.permission === 'edit'
                          ? 'Editor'
                          : it.permission === 'comment'
                            ? 'Commenter'
                            : 'Viewer'}
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>

            {/* Share Settings Panel */}
            {selected && (
              <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 text-xs lg:col-span-6 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                  <Share2 className="h-4 w-4 text-indigo-600" />
                  <span>Share Settings: {selected.name}</span>
                </div>

                {/* Public link toggle */}
                <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950">
                  <div className="flex items-center gap-2">
                    <Globe className="h-4 w-4 text-emerald-600" />
                    <span className="font-semibold">Anyone with the link</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(selected.publicLink)}
                    onChange={togglePublicLink}
                    className="h-4 w-4 accent-emerald-600"
                  />
                </label>

                <div>
                  <div className="mb-1.5 font-semibold text-slate-600 dark:text-slate-300">سطح دسترسی لینک:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { id: 'view', label: 'Viewer (مشاهده)' },
                        { id: 'comment', label: 'Commenter (نظر)' },
                        { id: 'edit', label: 'Editor (ویرایش)' },
                      ] as const
                    ).map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => updatePerm(p.id)}
                        className={`rounded-lg border px-2.5 py-1.5 font-semibold ${
                          selected.permission === p.id
                            ? 'border-indigo-700 bg-indigo-700 text-white'
                            : 'border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-950'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <input
                    type="email"
                    dir="ltr"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="email@example.com"
                    className="min-w-[140px] flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                  <select
                    value={inviteRole}
                    onChange={(e) => setInviteRole(e.target.value as PermLevel)}
                    className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-950"
                  >
                    <option value="view">Viewer</option>
                    <option value="comment">Commenter</option>
                    <option value="edit">Editor</option>
                  </select>
                  <button
                    type="button"
                    onClick={handleAddCollaborator}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-3 py-1.5 font-bold text-white dark:bg-slate-700"
                  >
                    <Users className="h-3.5 w-3.5" />
                    <span>افزودن</span>
                  </button>
                </div>

                {selected.collaborators.length > 0 && (
                  <div className="flex flex-wrap gap-1 text-[10px]">
                    {selected.collaborators.map((c) => (
                      <span
                        key={c}
                        className="rounded-full bg-indigo-100 px-2 py-0.5 font-mono-code text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-2 font-bold text-white hover:bg-emerald-800"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy link</span>
                </button>
                {copiedMsg && (
                  <div className="font-mono-code break-all rounded-lg bg-emerald-50 p-2 text-[10px] text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
                    {copiedMsg}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
