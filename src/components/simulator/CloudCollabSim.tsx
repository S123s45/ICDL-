import React, { useEffect, useState } from 'react';
import { Cloud, Copy, FileText, FolderPlus, Share2, Upload, Users } from 'lucide-react';
import { toPersianDigits } from '../../utils/assets';
import { SimSnapshot } from './types';

type PermLevel = 'view' | 'comment' | 'edit';

interface CloudItem {
  id: string;
  name: string;
  type: 'folder' | 'file';
  sizeMB: number;
  permission: PermLevel;
  collaborators: string[];
  shared: boolean;
}

export const CloudCollabSim: React.FC<{ onSnapshot: (snap: SimSnapshot) => void }> = ({ onSnapshot }) => {
  const [items, setItems] = useState<CloudItem[]>([
    { id: 'c1', name: 'ICDL_Team_Project', type: 'folder', sizeMB: 0, permission: 'view', collaborators: ['ali@example.com'], shared: true },
    { id: 'c2', name: 'Weekly_Report.docx', type: 'file', sizeMB: 1.4, permission: 'view', collaborators: [], shared: false },
    { id: 'c3', name: 'Budget_2025.xlsx', type: 'file', sizeMB: 0.8, permission: 'comment', collaborators: ['sara@example.com'], shared: true },
  ]);
  const [selectedId, setSelectedId] = useState<string>('c2');
  const [newFolderName, setNewFolderName] = useState('');
  const [showFolderBox, setShowFolderBox] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [copiedMsg, setCopiedMsg] = useState('');

  // Metrics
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

  const selected = items.find((i) => i.id === selectedId) || items[0];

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
    setItems((prev) => prev.map((it) => (it.id === selected.id ? { ...it, permission: perm, shared: true } : it)));
    setPermissionChanged(true);
    logAction('permission');
  };

  const handleAddCollaborator = () => {
    const em = inviteEmail.trim();
    if (!em) return;
    setItems((prev) =>
      prev.map((it) =>
        it.id === selected.id
          ? { ...it, shared: true, collaborators: it.collaborators.includes(em) ? it.collaborators : [...it.collaborators, em] }
          : it
      )
    );
    setInviteEmail('');
    setCollaboratorAdded(true);
    logAction('collab');
  };

  const handleCopyLink = () => {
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

  const usedMB = items.reduce((s, i) => s + i.sizeMB, 0);

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-950">
      {/* Header */}
      <div className="flex flex-wrap items-center gap-2 border-b border-indigo-900/20 bg-indigo-700 px-3 py-2 text-xs text-white">
        <Cloud className="h-4 w-4" />
        <span className="font-bold">درایو ابری و همکاری تیمی</span>
        <span className="mr-auto text-[11px] opacity-90">
          فضای مصرفی: {toPersianDigits(usedMB.toFixed(1))} MB / ۱۵ GB
        </span>
      </div>

      {/* Action Bar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-slate-50 p-2.5 text-xs dark:border-slate-800 dark:bg-slate-900">
        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-indigo-700 px-3 py-1.5 font-bold text-white hover:bg-indigo-800">
          <Upload className="h-3.5 w-3.5" />
          <span>آپلود فایل</span>
          <input
            type="file"
            className="hidden"
            onChange={(e) => handleUpload(e.target.files?.[0]?.name)}
          />
        </label>
        <button
          type="button"
          onClick={() => handleUpload()}
          className="rounded-lg border border-indigo-300 bg-indigo-50 px-3 py-1.5 font-semibold text-indigo-800 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-200"
        >
          + آپلود فایل نمونه
        </button>
        <button
          type="button"
          onClick={() => setShowFolderBox((v) => !v)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <FolderPlus className="h-3.5 w-3.5" />
          <span>پوشه اشتراکی جدید</span>
        </button>
      </div>

      {showFolderBox && (
        <div className="flex items-center gap-2 border-b border-slate-200 bg-indigo-50/60 px-3 py-2 dark:border-slate-800 dark:bg-indigo-950/30">
          <input
            type="text"
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            placeholder="نام پوشه اشتراکی..."
            className="flex-1 rounded-lg border border-indigo-300 bg-white px-2.5 py-1.5 text-xs dark:bg-slate-900 dark:text-white"
          />
          <button
            type="button"
            onClick={handleCreateSharedFolder}
            className="rounded-lg bg-indigo-700 px-3 py-1.5 text-xs font-bold text-white"
          >
            ایجاد
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 p-3 md:grid-cols-12">
        {/* Drive File List */}
        <div className="space-y-1.5 md:col-span-6">
          {items.map((it) => (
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
              <div className="flex items-center gap-2 min-w-0">
                {it.type === 'folder' ? (
                  <FolderPlus className="h-4 w-4 shrink-0 text-amber-500" />
                ) : (
                  <FileText className="h-4 w-4 shrink-0 text-indigo-600" />
                )}
                <span className="font-mono-code truncate font-semibold text-slate-900 dark:text-white">
                  {it.name}
                </span>
              </div>
              {it.shared && (
                <span className="shrink-0 rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                  {it.permission === 'edit' ? 'ویرایش' : it.permission === 'comment' ? 'نظر' : 'مشاهده'}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Share & Permissions Panel */}
        {selected && (
          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 text-xs md:col-span-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
              <Share2 className="h-4 w-4 text-indigo-600" />
              <span>تنظیمات اشتراک‌گذاری: {selected.name}</span>
            </div>
            <div>
              <div className="mb-1.5 font-semibold text-slate-600 dark:text-slate-300">سطح دسترسی لینک:</div>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'view', label: 'فقط مشاهده (View)' },
                    { id: 'comment', label: 'نظر دادن (Comment)' },
                    { id: 'edit', label: 'ویرایش کامل (Edit)' },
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
            <div className="flex gap-2">
              <input
                type="email"
                dir="ltr"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="email@example.com"
                className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
              <button
                type="button"
                onClick={handleAddCollaborator}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-3 py-1.5 font-bold text-white dark:bg-slate-700"
              >
                <Users className="h-3.5 w-3.5" />
                <span>افزودن</span>
              </button>
            </div>
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-2 font-bold text-white hover:bg-emerald-800"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>کپی لینک اشتراک‌گذاری</span>
            </button>
            {copiedMsg && (
              <div className="rounded-lg bg-emerald-50 p-2 font-mono-code text-[10px] break-all text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
                {copiedMsg}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
