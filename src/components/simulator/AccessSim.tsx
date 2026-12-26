import React, { useEffect, useMemo, useState } from 'react';
import {
  Code2,
  Database,
  Download,
  FileSpreadsheet,
  FileText,
  Filter,
  FormInput,
  KeyRound,
  LayoutTemplate,
  Link2,
  Play,
  Plus,
  Printer,
  Search,
  Table as TableIcon,
  Tag,
  Trash2,
  Wand2,
  Wrench,
  X,
} from 'lucide-react';
import { toPersianDigits } from '../../utils/assets';
import { OfficeBackstage, RibbonBigBtn, RibbonGroup, RibbonMiniBtn } from './RibbonChrome';
import { SimSnapshot } from './types';

type AccessDataType = 'Short Text' | 'Number' | 'Date/Time' | 'Currency' | 'Yes/No';
type AccessRibbonTab = 'home' | 'create' | 'external' | 'tools' | 'design';

interface DbField {
  id: string;
  name: string;
  type: AccessDataType;
  isPrimaryKey: boolean;
}

const DATA_TYPES: AccessDataType[] = ['Short Text', 'Number', 'Date/Time', 'Currency', 'Yes/No'];

export const AccessSim: React.FC<{ onSnapshot: (snap: SimSnapshot) => void }> = ({ onSnapshot }) => {
  const [ribbon, setRibbon] = useState<AccessRibbonTab>('create');
  const [backstageOpen, setBackstageOpen] = useState(false);
  const [view, setView] = useState<'design' | 'datasheet' | 'query' | 'form' | 'report'>('datasheet');
  const [tableName, setTableName] = useState('Students');
  const [fields, setFields] = useState<DbField[]>([
    { id: 'f1', name: 'StudentID', type: 'Number', isPrimaryKey: true },
    { id: 'f2', name: 'FullName', type: 'Short Text', isPrimaryKey: false },
    { id: 'f3', name: 'Score', type: 'Number', isPrimaryKey: false },
    { id: 'f4', name: 'Tuition', type: 'Currency', isPrimaryKey: false },
  ]);
  const [records, setRecords] = useState<Record<string, string>[]>([
    { StudentID: '101', FullName: 'سارا رضایی', Score: '92', Tuition: '2500000' },
    { StudentID: '102', FullName: 'علی کریمی', Score: '78', Tuition: '2500000' },
    { StudentID: '103', FullName: 'مریم نوری', Score: '85', Tuition: '2800000' },
  ]);
  const [activeRecIdx, setActiveRecIdx] = useState(0);
  const [recordSearch, setRecordSearch] = useState('');
  const [newFieldName, setNewFieldName] = useState('');
  const [newFieldType, setNewFieldType] = useState<AccessDataType>('Short Text');
  const [queryField, setQueryField] = useState('Score');
  const [queryOp, setQueryOp] = useState<'=' | '>' | '<' | 'contains'>('>');
  const [queryValue, setQueryValue] = useState('80');
  const [queryRan, setQueryRan] = useState(false);
  const [sharePointOpen, setSharePointOpen] = useState(false);
  const [statusMsg, setStatusMsg] = useState('Datasheet View');

  // Grading metrics (preserved verbatim)
  const [fieldsAdded, setFieldsAdded] = useState(0);
  const [primaryKeySet, setPrimaryKeySet] = useState(false);
  const [actions, setActions] = useState<string[]>([]);

  const logAction = (t: string) => setActions((p) => (p.includes(t) ? p : [...p, t]));
  const dataTypesUsed = useMemo(() => Array.from(new Set(fields.map((f) => f.type))), [fields]);

  useEffect(() => {
    onSnapshot({
      moduleId: 'database',
      actions,
      metrics: {
        tablesCount: 1,
        fieldsAdded,
        dataTypesUsed,
        primaryKeySet,
        recordsCount: records.length,
        queryRun: queryRan,
      },
    });
  }, [actions, fieldsAdded, dataTypesUsed, primaryKeySet, records.length, queryRan, onSnapshot]);

  const filteredRecords = useMemo(() => {
    const q = recordSearch.trim().toLowerCase();
    if (!q) return records;
    return records.filter((rec) =>
      fields.some((f) => (rec[f.name] ?? '').toString().toLowerCase().includes(q)),
    );
  }, [records, recordSearch, fields]);

  const queryResults = useMemo(() => {
    if (!queryRan) return [];
    const q = queryValue.trim().toLowerCase();
    return records.filter((rec) => {
      const val = (rec[queryField] ?? '').toString();
      if (queryOp === 'contains') return val.toLowerCase().includes(q);
      if (queryOp === '=') return val.toLowerCase() === q;
      const nVal = Number(val);
      const nQ = Number(queryValue);
      if (Number.isNaN(nVal) || Number.isNaN(nQ)) return false;
      return queryOp === '>' ? nVal > nQ : nVal < nQ;
    });
  }, [queryRan, records, queryField, queryOp, queryValue]);

  const addBlankRecord = () => {
    const blank: Record<string, string> = {};
    fields.forEach((f) => {
      blank[f.name] = f.name === 'StudentID' ? String(101 + records.length) : '';
    });
    setRecords((p) => [...p, blank]);
    setActiveRecIdx(records.length);
    logAction('record_added');
    setStatusMsg('رکورد جدید اضافه شد.');
  };

  return (
    <div className="relative flex h-full flex-col bg-[#e9ecef] text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {backstageOpen && (
        <OfficeBackstage
          appName="Microsoft Access"
          docName={`${tableName}.accdb`}
          brandColor="#A4373A"
          onClose={() => setBackstageOpen(false)}
          onAction={(act) => {
            if (act === 'save' || act === 'saveAs') setStatusMsg('پایگاه داده ذخیره شد.');
            setBackstageOpen(false);
          }}
        />
      )}

      {/* ==================== CRIMSON ACCESS RIBBON TAB BAR (LTR) ==================== */}
      <div
        dir="ltr"
        className="flex items-end gap-0.5 overflow-x-auto bg-[#A4373A] px-1.5 pt-1 text-[11px] text-white select-none"
      >
        <button
          type="button"
          onClick={() => setBackstageOpen(true)}
          className="whitespace-nowrap rounded-t bg-[#84292c] px-3.5 py-1 font-bold hover:bg-[#6e2124]"
        >
          File
        </button>
        {(
          [
            { id: 'home', label: 'Home' },
            { id: 'create', label: 'Create' },
            { id: 'external', label: 'External Data' },
            { id: 'tools', label: 'Database Tools' },
            { id: 'design', label: 'Design' },
          ] as { id: AccessRibbonTab; label: string }[]
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setRibbon(t.id)}
            className={`whitespace-nowrap rounded-t px-2.5 py-1 font-semibold transition ${
              ribbon === t.id
                ? 'bg-[#f3f2f1] text-[#A4373A] shadow-sm dark:bg-slate-900 dark:text-rose-300'
                : 'text-rose-50 hover:bg-white/10'
            }`}
          >
            {t.label}
          </button>
        ))}
        <span className="ml-auto hidden items-center self-center pr-2 text-[10px] text-rose-100/90 md:inline-flex">
          💡 Tell me what you want to do
        </span>
      </div>

      {/* ==================== MULTI-GROUP RIBBON STRIP (Screenshot Match) ==================== */}
      <div
        dir="ltr"
        className="relative flex items-stretch overflow-x-auto border-b border-slate-300 bg-[#f3f2f1] px-1 py-0.5 text-[11px] shadow-sm dark:border-slate-700 dark:bg-slate-900"
      >
        {ribbon === 'home' && (
          <>
            <RibbonGroup label="Views">
              <RibbonBigBtn
                icon={<TableIcon className="h-5 w-5 text-[#A4373A]" />}
                label="View"
                subLabel={view === 'design' ? 'Design' : 'Datasheet'}
                onClick={() => setView((v) => (v === 'design' ? 'datasheet' : 'design'))}
              />
            </RibbonGroup>
            <RibbonGroup label="Records">
              <RibbonBigBtn icon={<Plus className="h-5 w-5 text-emerald-700" />} label="New" onClick={addBlankRecord} />
              <RibbonBigBtn
                icon={<Play className="h-5 w-5 text-rose-700" />}
                label="Run (!)"
                onClick={() => {
                  setView('query');
                  setQueryRan(true);
                  logAction('query_run');
                  setStatusMsg('کوئری اجرا شد (!).');
                }}
              />
            </RibbonGroup>
            <RibbonGroup label="Sort & Filter" last>
              <RibbonBigBtn
                icon={<Filter className="h-5 w-5 text-amber-600" />}
                label="Filter"
                onClick={() => {
                  setView('query');
                  setStatusMsg('حالت فیلتر / Query باز شد.');
                }}
              />
              <RibbonBigBtn
                icon={<Search className="h-5 w-5 text-slate-600" />}
                label="Find"
                onClick={() => setView('datasheet')}
              />
            </RibbonGroup>
          </>
        )}

        {ribbon === 'create' && (
          <>
            <RibbonGroup label="Templates">
              <RibbonBigBtn
                icon={<LayoutTemplate className="h-5 w-5 text-slate-500" />}
                label="App Parts"
                onClick={() => setStatusMsg('قالب آماده (Application Parts) بارگذاری شد.')}
              />
            </RibbonGroup>
            <RibbonGroup label="Tables">
              <RibbonBigBtn
                icon={<TableIcon className="h-5 w-5 text-[#A4373A]" />}
                label="Table"
                active={view === 'datasheet'}
                onClick={() => {
                  setView('datasheet');
                  setStatusMsg('Datasheet View');
                }}
              />
              <RibbonBigBtn
                icon={<Wrench className="h-5 w-5 text-sky-700" />}
                label="Table Design"
                active={view === 'design'}
                onClick={() => {
                  setView('design');
                  setStatusMsg('Design View');
                }}
              />
              <RibbonBigBtn
                icon={<Database className="h-5 w-5 text-emerald-700" />}
                label="SharePoint"
                active={sharePointOpen}
                onClick={() => setSharePointOpen((v) => !v)}
              />
            </RibbonGroup>
            <RibbonGroup label="Queries">
              <RibbonBigBtn
                icon={<Wand2 className="h-5 w-5 text-amber-600" />}
                label="Query Wizard"
                onClick={() => {
                  setView('query');
                  setStatusMsg('Query Wizard باز شد.');
                }}
              />
              <RibbonBigBtn
                icon={<Search className="h-5 w-5 text-emerald-700" />}
                label="Query Design"
                active={view === 'query'}
                onClick={() => {
                  setView('query');
                  setStatusMsg('Query Design View');
                }}
              />
            </RibbonGroup>
            <RibbonGroup label="Forms">
              <RibbonBigBtn
                icon={<FormInput className="h-5 w-5 text-sky-700" />}
                label="Form"
                active={view === 'form'}
                onClick={() => {
                  setView('form');
                  setStatusMsg(`Form View — ${tableName}`);
                }}
              />
              <RibbonBigBtn
                icon={<Wrench className="h-5 w-5 text-slate-600" />}
                label="Form Design"
                onClick={() => {
                  setView('form');
                  setStatusMsg('Form Design باز شد.');
                }}
              />
              <div className="flex flex-col gap-0.5">
                <RibbonMiniBtn
                  icon={<FileText className="h-3 w-3" />}
                  label="Blank Form"
                  className="h-4 justify-start text-[9px]"
                  onClick={() => setView('form')}
                />
                <RibbonMiniBtn
                  icon={<Wand2 className="h-3 w-3 text-amber-600" />}
                  label="Form Wizard"
                  className="h-4 justify-start text-[9px]"
                  onClick={() => setView('form')}
                />
              </div>
            </RibbonGroup>
            <RibbonGroup label="Reports">
              <RibbonBigBtn
                icon={<Printer className="h-5 w-5 text-[#A4373A]" />}
                label="Report"
                active={view === 'report'}
                onClick={() => {
                  setView('report');
                  setStatusMsg(`Report View — ${tableName}`);
                }}
              />
              <RibbonBigBtn
                icon={<Wrench className="h-5 w-5 text-slate-600" />}
                label="Report Design"
                onClick={() => {
                  setView('report');
                  setStatusMsg('Report Design باز شد.');
                }}
              />
              <div className="flex flex-col gap-0.5">
                <RibbonMiniBtn
                  icon={<Wand2 className="h-3 w-3 text-amber-600" />}
                  label="Report Wizard"
                  className="h-4 justify-start text-[9px]"
                  onClick={() => {
                    setView('report');
                    setStatusMsg('Report Wizard اجرا شد.');
                  }}
                />
                <RibbonMiniBtn
                  icon={<Tag className="h-3 w-3" />}
                  label="Labels"
                  className="h-4 justify-start text-[9px]"
                  onClick={() => setStatusMsg('قالب برچسب (Labels) آماده شد.')}
                />
              </div>
            </RibbonGroup>
            <RibbonGroup label="Macros & Code" last>
              <RibbonBigBtn
                icon={<Code2 className="h-5 w-5 text-violet-700" />}
                label="Macro"
                onClick={() => setStatusMsg('ویرایشگر Macro باز شد.')}
              />
              <div className="flex flex-col gap-0.5">
                <RibbonMiniBtn
                  label="Module"
                  className="h-4 justify-start text-[9px]"
                  onClick={() => setStatusMsg('ماژول VBA ایجاد شد.')}
                />
                <RibbonMiniBtn
                  label="Class Module"
                  className="h-4 justify-start text-[9px]"
                  onClick={() => setStatusMsg('Class Module باز شد.')}
                />
                <RibbonMiniBtn
                  label="Visual Basic"
                  className="h-4 justify-start text-[9px]"
                  onClick={() => setStatusMsg('پنجره Visual Basic (Alt+F11)')}
                />
              </div>
            </RibbonGroup>
          </>
        )}

        {ribbon === 'external' && (
          <RibbonGroup label="Import & Export" last>
            <RibbonBigBtn
              icon={<FileSpreadsheet className="h-5 w-5 text-[#217346]" />}
              label="Excel"
              onClick={() => setStatusMsg('جدول با فرمت Excel صادر/وارد شد.')}
            />
            <RibbonBigBtn
              icon={<FileText className="h-5 w-5 text-slate-600" />}
              label="Text File"
              onClick={() => setStatusMsg('فایل متنی (CSV/TXT) آماده است.')}
            />
            <RibbonBigBtn
              icon={<Download className="h-5 w-5 text-[#A4373A]" />}
              label="PDF / XPS"
              onClick={() => setStatusMsg('خروجی PDF از جدول ساخته شد.')}
            />
          </RibbonGroup>
        )}

        {ribbon === 'tools' && (
          <RibbonGroup label="Relationships" last>
            <RibbonBigBtn
              icon={<Link2 className="h-5 w-5 text-[#A4373A]" />}
              label="Relationships"
              onClick={() => setStatusMsg('نمای روابط بین جداول (Relationships) باز شد.')}
            />
            <RibbonBigBtn
              icon={<Database className="h-5 w-5 text-sky-700" />}
              label="Compact & Repair"
              onClick={() => setStatusMsg('پایگاه داده بهینه‌سازی شد.')}
            />
          </RibbonGroup>
        )}

        {ribbon === 'design' && (
          <>
            <RibbonGroup label="Views">
              <RibbonBigBtn
                icon={<TableIcon className="h-5 w-5 text-[#A4373A]" />}
                label="Datasheet"
                onClick={() => setView('datasheet')}
              />
            </RibbonGroup>
            <RibbonGroup label="Tools" last>
              <RibbonBigBtn
                icon={<KeyRound className="h-5 w-5 text-amber-600" />}
                label="Primary Key"
                active={primaryKeySet}
                onClick={() => {
                  setFields((p) => p.map((x, i) => ({ ...x, isPrimaryKey: i === 0 })));
                  setPrimaryKeySet(true);
                  logAction('pk_set');
                  setStatusMsg('کلید اصلی (Primary Key) روی اولین فیلد تنظیم شد.');
                }}
              />
              <RibbonBigBtn
                icon={<Plus className="h-5 w-5 text-emerald-700" />}
                label="Insert Rows"
                onClick={() => {
                  setView('design');
                  setStatusMsg('برای افزودن فیلد جدید از پایین جدول استفاده کنید.');
                }}
              />
              <RibbonBigBtn
                icon={<Play className="h-5 w-5 text-rose-700" />}
                label="Run (!)"
                onClick={() => {
                  setView('query');
                  setQueryRan(true);
                  logAction('query_run');
                }}
              />
            </RibbonGroup>
          </>
        )}
      </div>

      {/* SharePoint Lists dropdown overlay matching screenshot */}
      {sharePointOpen && ribbon === 'create' && (
        <div
          dir="ltr"
          className="absolute top-[102px] left-28 z-20 w-44 rounded border border-slate-300 bg-white py-1 text-xs shadow-xl dark:border-slate-700 dark:bg-slate-900"
        >
          {['Contacts', 'Tasks', 'Issues', 'Events', 'Custom'].map((tpl) => (
            <button
              key={tpl}
              type="button"
              onClick={() => {
                setSharePointOpen(false);
                setStatusMsg(`لیست ${tpl} از SharePoint افزوده شد.`);
              }}
              className="flex w-full items-center gap-2 px-3 py-1.5 text-left hover:bg-rose-50 dark:hover:bg-slate-800"
            >
              <TableIcon className="h-3.5 w-3.5 text-[#A4373A]" />
              <span>{tpl}</span>
            </button>
          ))}
        </div>
      )}

      {/* ==================== MAIN SPLIT: NAVIGATION PANE + TABBED WORKSPACE ==================== */}
      <div dir="ltr" className="flex flex-1 overflow-hidden">
        {/* Left Navigation Pane (matching screenshot) */}
        <div className="hidden w-40 shrink-0 flex-col border-r border-slate-300 bg-white text-[11px] sm:flex dark:border-slate-700 dark:bg-slate-900">
          <div className="border-b border-slate-200 bg-[#f6f6f6] px-2.5 py-1.5 font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300">
            All Access Objects
          </div>
          <div className="flex-1 overflow-y-auto p-1.5">
            <div className="px-1.5 py-1 text-sm font-normal text-[#A4373A]">Tables</div>
            <button
              type="button"
              onClick={() => setView('datasheet')}
              className={`flex w-full items-center gap-1.5 rounded px-2 py-1 text-left transition ${
                view === 'datasheet' || view === 'design'
                  ? 'bg-[#f4d7d9] font-semibold text-slate-900 dark:bg-rose-950/70 dark:text-white'
                  : 'hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <TableIcon className="h-3.5 w-3.5 text-sky-700" />
              <span className="truncate">{tableName}</span>
            </button>
            <div className="mt-2 px-1.5 py-1 text-xs font-semibold text-slate-500">Queries</div>
            <button
              type="button"
              onClick={() => setView('query')}
              className={`flex w-full items-center gap-1.5 rounded px-2 py-1 text-left transition ${
                view === 'query'
                  ? 'bg-[#f4d7d9] font-semibold text-slate-900 dark:bg-rose-950/70 dark:text-white'
                  : 'hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Search className="h-3.5 w-3.5 text-emerald-600" />
              <span className="truncate">qry_{tableName}</span>
            </button>
            <div className="mt-2 px-1.5 py-1 text-xs font-semibold text-slate-500">Forms &amp; Reports</div>
            <button
              type="button"
              onClick={() => setView('form')}
              className={`flex w-full items-center gap-1.5 rounded px-2 py-1 text-left transition ${
                view === 'form'
                  ? 'bg-[#f4d7d9] font-semibold text-slate-900 dark:bg-rose-950/70 dark:text-white'
                  : 'hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <FormInput className="h-3.5 w-3.5 text-sky-600" />
              <span className="truncate">frm_{tableName}</span>
            </button>
            <button
              type="button"
              onClick={() => setView('report')}
              className={`flex w-full items-center gap-1.5 rounded px-2 py-1 text-left transition ${
                view === 'report'
                  ? 'bg-[#f4d7d9] font-semibold text-slate-900 dark:bg-rose-950/70 dark:text-white'
                  : 'hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Printer className="h-3.5 w-3.5 text-[#A4373A]" />
              <span className="truncate">rpt_{tableName}</span>
            </button>
          </div>
        </div>

        {/* Center Document Window */}
        <div className="flex flex-1 flex-col overflow-hidden bg-white dark:bg-slate-950">
          {/* Document Tabs */}
          <div className="flex items-center justify-between border-b border-slate-300 bg-[#f0f0f0] px-1 pt-1 text-[11px] dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center gap-0.5">
              {(
                [
                  { id: 'datasheet', label: `${tableName}` },
                  { id: 'design', label: `${tableName} (Design)` },
                  { id: 'query', label: `qry_${tableName}` },
                  { id: 'form', label: `frm_${tableName}` },
                  { id: 'report', label: `rpt_${tableName}` },
                ] as const
              ).map((dt) => (
                <button
                  key={dt.id}
                  type="button"
                  onClick={() => setView(dt.id)}
                  className={`rounded-t border border-b-0 px-2.5 py-1 transition ${
                    view === dt.id
                      ? 'border-slate-300 bg-white font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white'
                      : 'border-transparent text-slate-600 hover:bg-white/60 dark:text-slate-400'
                  }`}
                >
                  {dt.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setView('datasheet')}
              className="mr-1 rounded p-0.5 text-slate-500 hover:bg-slate-200"
              title="Close tab"
            >
              <X className="h-3 w-3" />
            </button>
          </div>

          <div dir="rtl" className="flex-1 overflow-auto p-2.5">
            {view === 'design' && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <label className="font-bold">نام جدول:</label>
                  <input
                    type="text"
                    dir="ltr"
                    value={tableName}
                    onChange={(e) => setTableName(e.target.value)}
                    className="font-mono-code rounded border border-slate-300 bg-white px-2 py-0.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                <div className="overflow-x-auto rounded border border-slate-300 dark:border-slate-700">
                  <table className="w-full border-collapse text-xs">
                    <thead className="bg-slate-100 dark:bg-slate-900">
                      <tr>
                        <th className="border-b border-slate-200 px-2 py-1.5">Primary Key</th>
                        <th className="border-b border-slate-200 px-2 py-1.5 text-right">Field Name</th>
                        <th className="border-b border-slate-200 px-2 py-1.5 text-right">Data Type</th>
                        <th className="border-b border-slate-200 px-2 py-1.5">حذف</th>
                      </tr>
                    </thead>
                    <tbody>
                      {fields.map((f) => (
                        <tr key={f.id} className="border-b border-slate-100 dark:border-slate-800">
                          <td className="px-2 py-1.5 text-center">
                            <button
                              type="button"
                              onClick={() => {
                                setFields((p) => p.map((x) => ({ ...x, isPrimaryKey: x.id === f.id })));
                                setPrimaryKeySet(true);
                                logAction('pk_set');
                              }}
                              className={`rounded p-1 ${
                                f.isPrimaryKey ? 'bg-amber-100 text-amber-700' : 'text-slate-400 hover:bg-slate-100'
                              }`}
                            >
                              <KeyRound className="h-3.5 w-3.5" />
                            </button>
                          </td>
                          <td className="font-mono-code px-2 py-1.5 font-bold">{f.name}</td>
                          <td className="px-2 py-1.5">
                            <select
                              value={f.type}
                              onChange={(e) => {
                                const val = e.target.value as AccessDataType;
                                setFields((p) => p.map((x) => (x.id === f.id ? { ...x, type: val } : x)));
                              }}
                              className="font-mono-code rounded border border-slate-300 bg-white px-1.5 py-0.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                            >
                              {DATA_TYPES.map((dt) => (
                                <option key={dt} value={dt}>
                                  {dt}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-2 py-1.5 text-center">
                            <button
                              type="button"
                              disabled={fields.length <= 1}
                              onClick={() => setFields((p) => p.filter((x) => x.id !== f.id))}
                              className="text-rose-500 disabled:opacity-30"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="flex flex-wrap items-center gap-2 rounded border border-dashed border-slate-300 bg-slate-50 p-2.5 dark:border-slate-700 dark:bg-slate-900">
                  <input
                    type="text"
                    dir="ltr"
                    value={newFieldName}
                    onChange={(e) => setNewFieldName(e.target.value)}
                    placeholder="نام فیلد جدید..."
                    className="font-mono-code flex-1 rounded border border-slate-300 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-950"
                  />
                  <select
                    value={newFieldType}
                    onChange={(e) => setNewFieldType(e.target.value as AccessDataType)}
                    className="font-mono-code rounded border border-slate-300 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-950"
                  >
                    {DATA_TYPES.map((dt) => (
                      <option key={dt} value={dt}>
                        {dt}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      const clean = newFieldName.trim();
                      if (!clean) return;
                      setFields((p) => [...p, { id: `f_${Date.now()}`, name: clean, type: newFieldType, isPrimaryKey: false }]);
                      setNewFieldName('');
                      setFieldsAdded((c) => c + 1);
                      logAction('field_added');
                    }}
                    className="inline-flex items-center gap-1 rounded bg-[#A4373A] px-2.5 py-1 text-xs font-bold text-white"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Field</span>
                  </button>
                </div>
              </div>
            )}

            {view === 'datasheet' && (
              <div className="overflow-x-auto border border-slate-300 dark:border-slate-700">
                <table dir="ltr" className="w-full border-collapse text-xs">
                  <thead className="bg-[#f0f0f0] dark:bg-slate-900">
                    <tr>
                      <th className="w-6 border border-slate-300 px-1 py-1 text-center text-slate-400">▸</th>
                      {fields.map((f) => (
                        <th
                          key={f.id}
                          className="font-mono-code border border-slate-300 px-2 py-1 text-left font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
                        >
                          {f.isPrimaryKey ? '🔑 ' : ''}
                          {f.name}
                        </th>
                      ))}
                      <th className="border border-slate-300 px-2 py-1 text-left text-[10px] font-normal italic text-slate-400">
                        Click to Add
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRecords.map((rec, rIdx) => (
                      <tr
                        key={rIdx}
                        onClick={() => setActiveRecIdx(rIdx)}
                        className={rIdx === activeRecIdx ? 'bg-rose-50/70 dark:bg-rose-950/30' : ''}
                      >
                        <td className="border border-slate-300 bg-[#f0f0f0] px-1 text-center text-[10px] text-slate-600 dark:border-slate-700 dark:bg-slate-900">
                          {rIdx === activeRecIdx ? '▸' : ''}
                        </td>
                        {fields.map((f) => (
                          <td key={f.id} className="border border-slate-300 p-0 dark:border-slate-700">
                            <input
                              type="text"
                              value={rec[f.name] ?? ''}
                              onChange={(e) =>
                                setRecords((p) =>
                                  p.map((row, i) => (i === rIdx ? { ...row, [f.name]: e.target.value } : row)),
                                )
                              }
                              className="w-full bg-transparent px-2 py-1 text-xs focus:bg-sky-50 focus:outline-none dark:focus:bg-slate-800"
                            />
                          </td>
                        ))}
                        <td className="border border-slate-300 px-2 py-1 dark:border-slate-700" />
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {view === 'query' && (
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2 rounded border border-slate-200 bg-slate-50 p-2.5 text-xs dark:border-slate-800 dark:bg-slate-900">
                  <select
                    value={queryField}
                    onChange={(e) => setQueryField(e.target.value)}
                    className="font-mono-code rounded border border-slate-300 bg-white px-2 py-1 dark:bg-slate-950"
                  >
                    {fields.map((f) => (
                      <option key={f.id} value={f.name}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={queryOp}
                    onChange={(e) => setQueryOp(e.target.value as typeof queryOp)}
                    className="font-mono-code rounded border border-slate-300 bg-white px-2 py-1 dark:bg-slate-950"
                  >
                    <option value=">">&gt;</option>
                    <option value="<">&lt;</option>
                    <option value="=">=</option>
                    <option value="contains">LIKE</option>
                  </select>
                  <input
                    type="text"
                    value={queryValue}
                    onChange={(e) => setQueryValue(e.target.value)}
                    className="w-24 rounded border border-slate-300 bg-white px-2 py-1 dark:bg-slate-950"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setQueryRan(true);
                      logAction('query_run');
                    }}
                    className="inline-flex items-center gap-1 rounded bg-rose-700 px-3 py-1 font-bold text-white"
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>Run (!)</span>
                  </button>
                </div>
                <div dir="ltr" className="font-mono-code rounded bg-slate-900 px-3 py-2 text-[11px] text-emerald-300">
                  SELECT * FROM {tableName} WHERE {queryField}{' '}
                  {queryOp === 'contains' ? `LIKE '%${queryValue}%'` : `${queryOp} '${queryValue}'`};
                </div>
                {queryRan && (
                  <div className="space-y-1 text-xs">
                    <div className="font-bold">نتایج: {toPersianDigits(queryResults.length)} رکورد</div>
                    {queryResults.map((r, i) => (
                      <div key={i} className="rounded bg-slate-100 px-2.5 py-1 dark:bg-slate-900">
                        {fields.map((f) => `${f.name}: ${r[f.name] ?? ''}`).join(' · ')}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {view === 'form' && (
              <div className="mx-auto max-w-md space-y-2.5 rounded border border-slate-300 bg-[#f8f9fa] p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                <div className="border-b-2 border-[#A4373A] pb-1.5 text-sm font-bold text-[#A4373A]">
                  فرم ورود اطلاعات — {tableName}
                </div>
                {fields.map((f) => (
                  <div key={f.id} className="flex items-center gap-2 text-xs">
                    <label className="w-28 font-mono-code font-bold">{f.name}:</label>
                    <input
                      type="text"
                      value={records[activeRecIdx]?.[f.name] ?? ''}
                      onChange={(e) =>
                        setRecords((p) =>
                          p.map((row, i) => (i === activeRecIdx ? { ...row, [f.name]: e.target.value } : row)),
                        )
                      }
                      className="flex-1 rounded border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-950"
                    />
                  </div>
                ))}
              </div>
            )}

            {view === 'report' && (
              <div className="mx-auto max-w-xl rounded border border-slate-300 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                <div className="mb-3 flex items-center justify-between border-b-2 border-[#A4373A] pb-2">
                  <span className="text-sm font-extrabold text-[#A4373A]">گزارش رسمی جدول {tableName}</span>
                  <span className="text-[10px] text-slate-500">{toPersianDigits(records.length)} رکورد</span>
                </div>
                <table className="w-full border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-100 dark:bg-slate-800">
                      {fields.map((f) => (
                        <th key={f.id} className="border border-slate-300 px-2 py-1 text-right font-mono-code">
                          {f.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {records.map((r, i) => (
                      <tr key={i}>
                        {fields.map((f) => (
                          <td key={f.id} className="border border-slate-200 px-2 py-1">
                            {r[f.name] ?? ''}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Record Navigation Footer (exact screenshot match) */}
          <div className="flex flex-wrap items-center gap-2 border-t border-slate-300 bg-[#f0f0f0] px-2.5 py-1 text-[10px] text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
            <span className="font-semibold">Record:</span>
            <button type="button" onClick={() => setActiveRecIdx(0)} className="px-1 hover:bg-slate-200">
              |◄
            </button>
            <button
              type="button"
              onClick={() => setActiveRecIdx((i) => Math.max(0, i - 1))}
              className="px-1 hover:bg-slate-200"
            >
              ◄
            </button>
            <span className="rounded border border-slate-300 bg-white px-2 py-0.5 font-mono-code dark:border-slate-700 dark:bg-slate-950">
              {Math.min(activeRecIdx + 1, Math.max(1, filteredRecords.length))} of {filteredRecords.length}
            </span>
            <button
              type="button"
              onClick={() => setActiveRecIdx((i) => Math.min(filteredRecords.length - 1, i + 1))}
              className="px-1 hover:bg-slate-200"
            >
              ►
            </button>
            <button
              type="button"
              onClick={() => setActiveRecIdx(Math.max(0, filteredRecords.length - 1))}
              className="px-1 hover:bg-slate-200"
            >
              ►|
            </button>
            <button
              type="button"
              onClick={addBlankRecord}
              title="New Record"
              className="rounded px-1.5 py-0.5 font-bold text-[#A4373A] hover:bg-rose-100"
            >
              ✳
            </button>
            <span className="border-l border-slate-300 pl-2 text-slate-500">
              {recordSearch.trim() ? 'Filtered' : 'No Filter'}
            </span>
            <div className="ml-auto flex items-center gap-1">
              <span>Search</span>
              <input
                type="text"
                value={recordSearch}
                onChange={(e) => setRecordSearch(e.target.value)}
                placeholder="Filter rows..."
                className="w-28 rounded border border-slate-300 bg-white px-1.5 py-0.5 text-[10px] dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          </div>
        </div>
      </div>

      {/* ==================== BOTTOM STATUS BAR (Screenshot Match) ==================== */}
      <div
        dir="ltr"
        className="flex items-center justify-between border-t border-slate-300 bg-[#f3f2f1] px-2.5 py-0.5 text-[10px] text-slate-700 select-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
      >
        <span>
          {view === 'design'
            ? 'Design View'
            : view === 'datasheet'
              ? 'Datasheet View'
              : view === 'query'
                ? 'Query View'
                : view === 'form'
                  ? 'Form View'
                  : 'Report View'}{' '}
          · {statusMsg}
        </span>
        <div className="flex items-center gap-2">
          <span className="hidden text-slate-500 sm:inline">Num Lock</span>
          <button
            type="button"
            onClick={() => setView('datasheet')}
            className={`rounded px-1 ${view === 'datasheet' ? 'bg-slate-300 font-bold dark:bg-slate-700' : ''}`}
          >
            Sheet
          </button>
          <button
            type="button"
            onClick={() => setView('query')}
            className={`rounded px-1 ${view === 'query' ? 'bg-slate-300 font-bold dark:bg-slate-700' : ''}`}
          >
            SQL
          </button>
          <button
            type="button"
            onClick={() => setView('design')}
            className={`rounded px-1 ${view === 'design' ? 'bg-slate-300 font-bold dark:bg-slate-700' : ''}`}
          >
            Design
          </button>
        </div>
      </div>
    </div>
  );
};
