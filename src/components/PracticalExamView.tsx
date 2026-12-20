import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Download,
  FileUp,
  Laptop,
  MonitorPlay,
  Send,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { downloadTextFile, downloadVaultFile, saveFileToVault } from '../services/fileVault';
import { runPracticalFileAutoChecks } from '../services/storage';
import { PracticalSubmission } from '../types/icdl';
import { formatPersianDate, LEVEL_LABELS, toPersianDigits } from '../utils/assets';
import {
  FileManagerSimulator,
  SimulatorCompletionPayload,
  SpreadsheetSimulator,
  WordSimulator,
} from './PracticalSimulators';

export const PracticalExamView: React.FC = () => {
  const { activeProfile, content, learningRecord, recordPracticalSubmission } = useApp();
  const [selectedTaskId, setSelectedTaskId] = useState(content.practicalTasks[0]?.id || '');
  const [mode, setMode] = useState<'desktop_upload' | 'interactive_simulator'>('desktop_upload');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [autoChecks, setAutoChecks] = useState<{ label: string; passed: boolean; detail: string }[]>([]);
  const [learnerNotes, setLearnerNotes] = useState('');
  const [uploading, setUploading] = useState(false);

  if (!activeProfile || !learningRecord) return null;

  const task = content.practicalTasks.find((t) => t.id === selectedTaskId) || content.practicalTasks[0];
  if (!task) return null;

  const taskMod = content.modules.find((m) => m.id === task.moduleId);
  const totalMaxPoints = task.rubric.reduce((s, r) => s + r.maxPoints, 0);
  const taskSubmissions = learningRecord.practicalSubmissions.filter((s) => s.taskId === task.id);

  const handleFileChange = async (file?: File) => {
    if (!file) return;
    setSelectedFile(file);
    const checks = await runPracticalFileAutoChecks(file, task);
    setAutoChecks(checks);
  };

  const handleDesktopSubmit = async () => {
    if (!selectedFile) return;
    setUploading(true);
    try {
      const stored = await saveFileToVault(selectedFile);
      const checks = autoChecks.length > 0 ? autoChecks : await runPracticalFileAutoChecks(selectedFile, task);
      const passedCount = checks.filter((c) => c.passed).length;
      const autoPct = checks.length > 0 ? Math.round((passedCount / checks.length) * 100) : 0;

      const submission: PracticalSubmission = {
        id: `prac_sub_${Date.now()}`,
        profileId: activeProfile.id,
        profileName: activeProfile.name,
        taskId: task.id,
        moduleId: task.moduleId,
        mode: 'desktop_upload',
        submittedAt: new Date().toISOString(),
        fileId: stored.id,
        fileName: stored.name,
        fileSize: stored.size,
        learnerNotes: learnerNotes.trim(),
        autoChecks: checks,
        autoScorePercent: autoPct,
        status: 'pending_review',
        criterionScores: {},
        totalMaxPoints,
        earnedPoints: 0,
      };
      recordPracticalSubmission(submission);
      setSelectedFile(null);
      setAutoChecks([]);
      setLearnerNotes('');
    } finally {
      setUploading(false);
    }
  };

  const handleSimulatorComplete = (payload: SimulatorCompletionPayload) => {
    const earned = Math.round((payload.scorePercent / 100) * totalMaxPoints);
    const submission: PracticalSubmission = {
      id: `prac_sim_${Date.now()}`,
      profileId: activeProfile.id,
      profileName: activeProfile.name,
      taskId: task.id,
      moduleId: task.moduleId,
      mode: 'interactive_simulator',
      submittedAt: new Date().toISOString(),
      learnerNotes: payload.summaryNote,
      autoChecks: payload.checks,
      autoScorePercent: payload.scorePercent,
      status: 'graded',
      criterionScores: {},
      totalMaxPoints,
      earnedPoints: earned,
      instructorFeedback:
        'این ارزیابی به‌صورت خودکار در شبیه‌ساز آموزشی درون‌برنامه‌ای انجام شده است. برای دریافت ارزیابی نهایی دسکتاپ، فایل ساخته‌شده در نرم‌افزار واقعی را نیز بارگذاری کنید.',
    };
    recordPracticalSubmission(submission);
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4 dark:border-slate-800">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          سامانه آزمون‌های عملی ICDL (ارزیابی مهارت واقعی)
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          اجرای تکلیف در نرم‌افزار واقعی دسکتاپ (Word، Excel، PowerPoint، Access و ویندوز)، بارگذاری فایل نهایی با بررسی ساختاری خودکار و نمره‌دهی بر اساس روبریک توسط مالک / مدیر + شبیه‌سازهای تعاملی تمرین پایه
        </p>
      </div>

      {/* 7 Practical Skill Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {content.practicalTasks.map((t) => {
          const m = content.modules.find((mod) => mod.id === t.moduleId);
          const active = t.id === task.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setSelectedTaskId(t.id);
                setSelectedFile(null);
                setAutoChecks([]);
                setMode('desktop_upload');
              }}
              className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition whitespace-nowrap shrink-0 ${
                active
                  ? 'border-sky-700 bg-sky-700 text-white dark:border-sky-500 dark:bg-sky-600'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {m?.code} · {m?.softwareName}
            </button>
          );
        })}
      </div>

      {/* Main Practical Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left/Right Instructions + Workflow */}
        <div className="space-y-5 lg:col-span-7">
          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>
                {taskMod?.title} · نرم‌افزار هدف: {task.targetSoftware} · سطح {LEVEL_LABELS[task.level]}
              </span>
              <span className="tabular-nums">زمان پیشنهادی: {toPersianDigits(task.durationMinutes)} دقیقه</span>
            </div>
            <h2 className="mt-2 text-lg font-bold text-slate-900 dark:text-white">{task.title}</h2>
            <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">{task.scenario}</p>

            {/* Mode Switcher when Simulator is available */}
            {task.simulatorType && (
              <div className="mt-4 flex flex-wrap gap-2 rounded-lg bg-slate-100 p-1 dark:bg-slate-950">
                <button
                  type="button"
                  onClick={() => setMode('desktop_upload')}
                  className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium transition ${
                    mode === 'desktop_upload'
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  <Laptop className="h-4 w-4" />
                  <span>روش اصلی: اجرا در نرم‌افزار دسکتاپ + بارگذاری فایل</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMode('interactive_simulator')}
                  className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium transition ${
                    mode === 'interactive_simulator'
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  <MonitorPlay className="h-4 w-4" />
                  <span>شبیه‌ساز تعاملی تمرین پایه (درون‌برنامه‌ای)</span>
                </button>
              </div>
            )}

            {mode === 'desktop_upload' ? (
              <div className="mt-5 space-y-5">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    گام‌های الزامی آزمون عملی
                  </h3>
                  <ol className="mt-2.5 list-decimal space-y-2 pr-5 text-xs leading-7 text-slate-700 dark:text-slate-300">
                    {task.instructions.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ol>
                </div>

                {task.sampleFile && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950">
                    <div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-white">
                        فایل اولیه آزمون: <span className="font-mono-code">{task.sampleFile.fileName}</span>
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{task.sampleFile.description}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        downloadTextFile(
                          task.sampleFile!.fileName,
                          task.sampleFile!.content,
                          task.sampleFile!.mimeType
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>دانلود فایل اولیه</span>
                    </button>
                  </div>
                )}

                {/* File Upload Zone */}
                <div className="space-y-3 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-5 dark:border-slate-700 dark:bg-slate-950/60">
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    بارگذاری فایل تکمیل‌شده ({task.expectedFileName})
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    فرمت‌های مجاز: <span className="font-mono-code">{task.acceptedExtensions.join(', ')}</span> · فایل شما به‌صورت آفلاین در حافظه محلی امن مرورگر (IndexedDB) ذخیره شده و برای بررسی مالک / مدیر در دسترس قرار می‌گیرد.
                  </p>
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-sky-700 px-4 py-2 text-xs font-medium text-white hover:bg-sky-800">
                    <FileUp className="h-4 w-4" />
                    <span>{selectedFile ? `تغییر فایل (${selectedFile.name})` : 'انتخاب فایل از دستگاه'}</span>
                    <input
                      type="file"
                      accept={task.acceptedExtensions.join(',')}
                      onChange={(e) => handleFileChange(e.target.files?.[0])}
                      className="hidden"
                    />
                  </label>

                  {autoChecks.length > 0 && (
                    <div className="mt-3 space-y-2 rounded-lg border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        نتیجه پیش‌بررسی خودکار فایل بارگذاری‌شده:
                      </div>
                      {autoChecks.map((chk, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-xs">
                          {chk.passed ? (
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                          ) : (
                            <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                          )}
                          <div>
                            <span className="font-semibold text-slate-800 dark:text-slate-200">{chk.label}: </span>
                            <span className="text-slate-600 dark:text-slate-400">{chk.detail}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <textarea
                    rows={2}
                    value={learnerNotes}
                    onChange={(e) => setLearnerNotes(e.target.value)}
                    placeholder="توضیح کوتاه برای مالک / مدیر (اختیاری — مثلاً نسخه نرم‌افزار آفیس یا نکاتی که انجام داده‌اید)..."
                    className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs text-slate-900 focus:border-sky-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />

                  <button
                    type="button"
                    disabled={!selectedFile || uploading}
                    onClick={handleDesktopSubmit}
                    className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-5 py-2.5 text-xs font-medium text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Send className="h-4 w-4" />
                    <span>{uploading ? 'در حال ذخیره...' : 'ارسال نهایی فایل برای ارزیابی'}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-5">
                {task.simulatorType === 'spreadsheet' && (
                  <SpreadsheetSimulator onComplete={handleSimulatorComplete} />
                )}
                {task.simulatorType === 'word' && <WordSimulator onComplete={handleSimulatorComplete} />}
                {task.simulatorType === 'file-manager' && (
                  <FileManagerSimulator onComplete={handleSimulatorComplete} />
                )}
              </div>
            )}
          </div>
        </div>

        {/* Rubric + Submission History */}
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              معیارهای ارزیابی و بارم‌بندی (جمع: {toPersianDigits(totalMaxPoints)} نمره)
            </h3>
            <p className="mt-1.5 text-xs leading-6 text-slate-500 dark:text-slate-400">
              {task.expectedOutcomeDescription}
            </p>
            <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {task.rubric.map((r) => (
                <div key={r.id} className="flex items-start justify-between gap-2 py-2.5 text-xs">
                  <div>
                    <div className="font-semibold text-slate-800 dark:text-slate-200">{r.label}</div>
                    <div className="mt-0.5 text-slate-500 dark:text-slate-400">{r.guidance}</div>
                  </div>
                  <span className="shrink-0 font-bold tabular-nums text-sky-700 dark:text-sky-400">
                    {toPersianDigits(r.maxPoints)} نمره
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Learner's Submissions for this Task */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              ارسال‌های ثبت‌شده شما برای این مهارت ({toPersianDigits(taskSubmissions.length)})
            </h3>
            {taskSubmissions.length === 0 ? (
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                هنوز فایلی یا تمرین شبیه‌سازی برای این مهارت ارسال نکرده‌اید.
              </p>
            ) : (
              <div className="mt-3 space-y-3">
                {taskSubmissions.map((sub) => (
                  <div
                    key={sub.id}
                    className="space-y-2 rounded-lg border border-slate-200 p-3.5 text-xs dark:border-slate-800"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {sub.mode === 'desktop_upload' ? 'فایل نرم‌افزار واقعی' : 'شبیه‌ساز آموزشی'}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">{formatPersianDate(sub.submittedAt)}</span>
                    </div>
                    {sub.fileName && sub.fileId && (
                      <button
                        type="button"
                        onClick={() => downloadVaultFile(sub.fileId!, sub.fileName)}
                        className="inline-flex items-center gap-1 font-medium text-sky-700 hover:underline dark:text-sky-400"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span className="font-mono-code">{sub.fileName}</span>
                      </button>
                    )}
                    <div className="flex items-center gap-1.5">
                      {sub.status === 'graded' ? (
                        <span className="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          نمره نهایی: {toPersianDigits(sub.earnedPoints)} از {toPersianDigits(sub.totalMaxPoints)}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-medium text-amber-700 dark:text-amber-400">
                          <Clock className="h-3.5 w-3.5" />
                          در انتظار بررسی مالک / مدیر (پیش‌بررسی خودکار: {toPersianDigits(sub.autoScorePercent ?? 0)}٪)
                        </span>
                      )}
                    </div>
                    {sub.mistakesIdentified && (
                      <div className="rounded bg-amber-50 p-2 text-amber-950 dark:bg-amber-950/40 dark:text-amber-200">
                        <strong>خطاهای شناسایی‌شده:</strong> {sub.mistakesIdentified}
                      </div>
                    )}
                    {sub.instructorFeedback && (
                      <div className="rounded bg-slate-50 p-2 leading-6 text-slate-700 dark:bg-slate-950 dark:text-slate-300">
                        <strong>بازخورد:</strong> {sub.instructorFeedback}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
