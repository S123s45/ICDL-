import React, { useEffect, useMemo, useState } from 'react';
import { Database, KeyRound, Play, Plus, Table as TableIcon, Trash2 } from 'lucide-react';
import { toPersianDigits } from '../../utils/assets';
import { SimSnapshot } from './types';

type AccessDataType = 'Short Text' | 'Number' | 'Date/Time' | 'Currency' | 'Yes/No';

interface DbField {
  id: string;
  name: string;
  type: AccessDataType;
  isPrimaryKey: boolean;
}

const DATA_TYPES: AccessDataType[] = ['Short Text', 'Number', 'Date/Time', 'Currency', 'Yes/No'];

export const AccessSim: React.FC<{ onSnapshot: (snap: SimSnapshot) => void }> = ({ onSnapshot }) => {
  const [view, setView] = useState<'design' | 'datasheet' | 'query'>('design');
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
  const [newFieldName, setNewFieldName] = useState('');
  const [newFieldType, setNewFieldType] = useState<AccessDataType>('Short Text');
  const [queryField, setQueryField] = useState('Score');
  const [queryOp, setQueryOp] = useState<'=' | '>' | '<' | 'contains'>('>');
  const [queryValue, setQueryValue] = useState('80');
  const [queryRan, setQueryRan] = useState(false);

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

  return (
    <div className="flex h-full flex-col bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Ribbon */}
      <div className="flex items-center gap-0.5 overflow-x-auto bg-[#A4373A] px-2 pt-1 text-[11px] text-white">
        {(
          [
            { id: 'design', label: 'Design View' },
            { id: 'datasheet', label: 'Datasheet View' },
            { id: 'query', label: 'Query Design' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setView(t.id)}
            className={`whitespace-nowrap rounded-t px-3 py-1 font-semibold ${
              view === t.id ? 'bg-[#f3f4f6] text-[#A4373A] dark:bg-slate-900 dark:text-rose-300' : 'text-rose-100 hover:bg-white/10'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Main Split: Objects Pane + Workspace */}
      <div className="flex flex-1 overflow-hidden">
        <div className="hidden w-40 shrink-0 flex-col border-l border-slate-300 bg-slate-100 p-2 text-[11px] sm:flex dark:border-slate-700 dark:bg-slate-900">
          <div className="mb-1.5 font-bold text-slate-500">All Access Objects</div>
          <div className="flex items-center gap-1.5 rounded bg-rose-100 px-2 py-1 font-bold text-[#A4373A] dark:bg-rose-950/60 dark:text-rose-300">
            <Database className="h-3.5 w-3.5" />
            <span className="truncate">{tableName}</span>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-3 space-y-3">
          {view === 'design' && (
            <>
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
                            className={`rounded p-1 ${f.isPrimaryKey ? 'bg-amber-100 text-amber-700' : 'text-slate-400 hover:bg-slate-100'}`}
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
                              <option key={dt} value={dt}>{dt}</option>
                            ))}
                          </select>
                        </td>
                        <td className="px-2 py-1.5 text-center">
                          <button type="button" disabled={fields.length <= 1} onClick={() => setFields((p) => p.filter((x) => x.id !== f.id))} className="text-rose-500 disabled:opacity-30">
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
                    <option key={dt} value={dt}>{dt}</option>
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
            </>
          )}

          {view === 'datasheet' && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1 font-bold">
                  <TableIcon className="h-3.5 w-3.5 text-[#A4373A]" />
                  Records: {toPersianDigits(records.length)}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const blank: Record<string, string> = {};
                    fields.forEach((f) => {
                      blank[f.name] = f.name === 'StudentID' ? String(101 + records.length) : '';
                    });
                    setRecords((p) => [...p, blank]);
                    logAction('record_added');
                  }}
                  className="inline-flex items-center gap-1 rounded bg-[#A4373A] px-2.5 py-1 font-bold text-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>New Record</span>
                </button>
              </div>
              <div className="overflow-x-auto rounded border border-slate-300 dark:border-slate-700">
                <table className="w-full border-collapse text-xs">
                  <thead className="bg-slate-100 dark:bg-slate-900">
                    <tr>
                      {fields.map((f) => (
                        <th key={f.id} className="font-mono-code border border-slate-200 px-2 py-1 dark:border-slate-800">
                          {f.isPrimaryKey ? '🔑 ' : ''}{f.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {records.map((rec, rIdx) => (
                      <tr key={rIdx}>
                        {fields.map((f) => (
                          <td key={f.id} className="border border-slate-200 p-1 dark:border-slate-800">
                            <input
                              type="text"
                              value={rec[f.name] ?? ''}
                              onChange={(e) => setRecords((p) => p.map((row, i) => (i === rIdx ? { ...row, [f.name]: e.target.value } : row)))}
                              className="w-full bg-transparent px-1 py-0.5 text-xs focus:outline-none"
                            />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {view === 'query' && (
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2 rounded border border-slate-200 bg-slate-50 p-2.5 text-xs dark:border-slate-800 dark:bg-slate-900">
                <select value={queryField} onChange={(e) => setQueryField(e.target.value)} className="font-mono-code rounded border border-slate-300 bg-white px-2 py-1 dark:bg-slate-950">
                  {fields.map((f) => (
                    <option key={f.id} value={f.name}>{f.name}</option>
                  ))}
                </select>
                <select value={queryOp} onChange={(e) => setQueryOp(e.target.value as typeof queryOp)} className="font-mono-code rounded border border-slate-300 bg-white px-2 py-1 dark:bg-slate-950">
                  <option value=">">&gt;</option>
                  <option value="<">&lt;</option>
                  <option value="=">=</option>
                  <option value="contains">LIKE</option>
                </select>
                <input type="text" value={queryValue} onChange={(e) => setQueryValue(e.target.value)} className="w-24 rounded border border-slate-300 bg-white px-2 py-1 dark:bg-slate-950" />
                <button
                  type="button"
                  onClick={() => {
                    setQueryRan(true);
                    logAction('query_run');
                  }}
                  className="inline-flex items-center gap-1 rounded bg-emerald-700 px-3 py-1 font-bold text-white"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>Run Query</span>
                </button>
              </div>
              <div dir="ltr" className="font-mono-code rounded bg-slate-900 px-3 py-2 text-[11px] text-emerald-300">
                SELECT * FROM {tableName} WHERE {queryField} {queryOp === 'contains' ? `LIKE '%${queryValue}%'` : `${queryOp} '${queryValue}'`};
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
        </div>
      </div>

      <div className="flex items-center justify-between bg-[#A4373A] px-3 py-1 text-[10px] text-rose-100">
        <span>{view === 'design' ? 'Design View' : view === 'datasheet' ? 'Datasheet View' : 'Query View'}</span>
        <span>{tableName} · {toPersianDigits(records.length)} rows</span>
      </div>
    </div>
  );
};
