import React from 'react';
import {
  ArrowRight,
  FilePlus2,
  FileText,
  FolderOpen,
  Printer,
  Save,
  SaveAll,
  X,
} from 'lucide-react';

/**
 * Authentic Microsoft Office 2019/2021 Desktop Ribbon group container
 * with centered bottom caption and right-side vertical hairline divider.
 */
export const RibbonGroup: React.FC<{
  label: string;
  children: React.ReactNode;
  last?: boolean;
}> = ({ label, children, last = false }) => (
  <div
    className={`flex shrink-0 flex-col justify-between px-2 pt-1 pb-0.5 ${
      last ? '' : 'border-r border-slate-300/90 dark:border-slate-700'
    }`}
  >
    <div className="flex min-h-[54px] items-center gap-1">{children}</div>
    <div className="mt-0.5 text-center text-[9px] font-medium leading-none text-slate-500 dark:text-slate-400">
      {label}
    </div>
  </div>
);

/** Large vertical Ribbon command button (e.g., Paste, New Slide, Table, Run !). */
export const RibbonBigBtn: React.FC<{
  icon: React.ReactNode;
  label: string;
  subLabel?: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  title?: string;
  accentClass?: string;
}> = ({ icon, label, subLabel, active, disabled, onClick, title, accentClass = 'bg-slate-200 dark:bg-slate-700' }) => (
  <button
    type="button"
    disabled={disabled}
    title={title || label}
    onClick={onClick}
    className={`flex min-w-[44px] flex-col items-center justify-center gap-0.5 rounded px-1.5 py-1 text-[9px] font-semibold leading-tight transition disabled:opacity-40 ${
      active
        ? `${accentClass} ring-1 ring-slate-400/70`
        : 'text-slate-800 hover:bg-slate-200/80 dark:text-slate-100 dark:hover:bg-slate-800'
    }`}
  >
    <span className="flex h-6 w-6 items-center justify-center">{icon}</span>
    <span className="whitespace-nowrap">{label}</span>
    {subLabel && <span className="text-[8px] font-normal text-slate-500">{subLabel}</span>}
  </button>
);

/** Compact horizontal/icon Ribbon command button. */
export const RibbonMiniBtn: React.FC<{
  icon?: React.ReactNode;
  label?: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  title?: string;
  className?: string;
}> = ({ icon, label, active, disabled, onClick, title, className = '' }) => (
  <button
    type="button"
    disabled={disabled}
    title={title || label}
    onClick={onClick}
    className={`inline-flex h-6 items-center justify-center gap-1 rounded px-1.5 text-[10px] font-medium whitespace-nowrap transition disabled:opacity-40 ${
      active
        ? 'bg-sky-200/90 text-slate-950 ring-1 ring-sky-500/60 dark:bg-sky-800 dark:text-white'
        : 'text-slate-800 hover:bg-slate-200/90 dark:text-slate-100 dark:hover:bg-slate-800'
    } ${className}`}
  >
    {icon}
    {label && <span>{label}</span>}
  </button>
);

/** Full-panel Office File Backstage View (Word/Excel/PowerPoint/Access). */
export const OfficeBackstage: React.FC<{
  appName: string;
  docName: string;
  brandColor: string;
  onClose: () => void;
  onAction: (action: 'new' | 'open' | 'save' | 'saveAs' | 'print' | 'pdf' | 'close') => void;
}> = ({ appName, docName, brandColor, onClose, onAction }) => (
  <div
    dir="ltr"
    className="absolute inset-0 z-30 flex overflow-hidden bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-slate-100"
  >
    <div
      style={{ backgroundColor: brandColor }}
      className="flex w-44 shrink-0 flex-col gap-0.5 py-3 text-xs text-white"
    >
      <button
        type="button"
        onClick={onClose}
        className="mx-3 mb-3 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/50 hover:bg-white/15"
        title="Back"
      >
        <ArrowRight className="h-4 w-4 rotate-180" />
      </button>
      {(
        [
          { id: 'new', label: 'New (جدید)', icon: FilePlus2 },
          { id: 'open', label: 'Open (باز کردن)', icon: FolderOpen },
          { id: 'save', label: 'Save (ذخیره)', icon: Save },
          { id: 'saveAs', label: 'Save As (ذخیره با نام)', icon: SaveAll },
          { id: 'print', label: 'Print (چاپ)', icon: Printer },
          { id: 'pdf', label: 'Export PDF', icon: FileText },
          { id: 'close', label: 'Close (بستن سند)', icon: X },
        ] as const
      ).map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onAction(item.id)}
            className="flex items-center gap-2.5 px-4 py-2 text-left font-medium hover:bg-white/15"
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span className="truncate">{item.label}</span>
          </button>
        );
      })}
    </div>

    <div dir="rtl" className="flex-1 overflow-auto p-6">
      <div className="text-lg font-extrabold" style={{ color: brandColor }}>
        {appName} — منوی File (Backstage)
      </div>
      <div className="mt-1 text-xs text-slate-600 dark:text-slate-400">
        سند فعال: <span className="font-mono-code font-bold">{docName}</span>
      </div>
      <div className="mt-5 grid max-w-xl grid-cols-2 gap-3 sm:grid-cols-3">
        {[
          { label: 'سند خالی جدید', sub: 'Blank Document', act: 'new' as const },
          { label: 'ذخیره سریع', sub: 'Ctrl+S', act: 'save' as const },
          { label: 'ذخیره با نام', sub: 'Save As (F12)', act: 'saveAs' as const },
          { label: 'پیش‌نمایش چاپ', sub: 'Ctrl+P', act: 'print' as const },
          { label: 'خروجی PDF', sub: 'Export Document', act: 'pdf' as const },
          { label: 'بازگشت به ویرایش', sub: 'Esc', act: 'close' as const },
        ].map((card) => (
          <button
            key={card.label}
            type="button"
            onClick={() => onAction(card.act)}
            className="rounded-xl border border-slate-300 bg-white p-3 text-right shadow-sm transition hover:border-slate-500 hover:shadow dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="text-xs font-bold">{card.label}</div>
            <div className="mt-0.5 text-[10px] text-slate-500">{card.sub}</div>
          </button>
        ))}
      </div>
    </div>
  </div>
);
