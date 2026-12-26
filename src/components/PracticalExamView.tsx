import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  FileUp,
  Laptop,
  ListChecks,
  MonitorPlay,
  Send,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { downloadTextFile, downloadVaultFile, saveFileToVault } from '../services/fileVault';
import { runPracticalFileAutoChecks } from '../services/storage';
import { PracticalSubmission, SkillModuleId } from '../types/icdl';
import { formatPersianDate, LEVEL_LABELS, toPersianDigits } from '../utils/assets';
import { HorizontalPager } from './HorizontalPager';
import {
  FileManagerSimulator,
  SimulatorCompletionPayload,
  SpreadsheetSimulator,
  WordSimulator,
} from './PracticalSimulators';

const EXAMS_PER_PAGE = 10;

export const PracticalExamView: React.FC = () => {
  const { activeProfile, content, learningRecord, recordPracticalSubmission, openSimulator } = useApp();

  const orderedModules = useMemo(
    () => [...content.modules].sort((a, b) => a.order - b.order),
    [content.modules]
  );

  const [selectedModuleId, setSelectedModuleId] = useState<SkillModuleId | ''>(
    () => orderedModules[0]?.id || content.practicalTasks[0]?.moduleId || ''
  );
  const [selectedTaskId, setSelectedTaskId] = useState(() => {
    const firstModId = orderedModules[0]?.id;
    const firstInMod = content.practicalTasks.find((t) => t.moduleId === firstModId);
    return firstInMod?.id || content.practicalTasks[0]?.id || '';
  });
  const [examPage, setExamPage] = useState(0);
  const [mode, setMode] = useState<'desktop_upload' | 'interactive_simulator'>('desktop_upload');
  const [workspacePage, setWorkspacePage] = useState(0);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [autoChecks, setAutoChecks] = useState<{ label: string; passed: boolean; detail: string }[]>([]);
  const [learnerNotes, setLearnerNotes] = useState('');
  const [uploading, setUploading] = useState(false);
  const [showProcedure, setShowProcedure] = useState(false);

  const completedTaskIds = useMemo(() => {
    const set = new Set<string>();
    if (!learningRecord) return set;
    for (const sub of learningRecord.practicalSubmissions) {
      set.add(sub.taskId);
    }
    return set;
  }, [learningRecord]);

  if (!activeProfile || !learningRecord) return null;

  const activeModule =
    orderedModules.find((m) => m.id === selectedModuleId) || orderedModules[0];
  const moduleTasks = content.practicalTasks.filter((t) => t.moduleId === activeModule?.id);
  const fallbackTasks = moduleTasks.length > 0 ? moduleTasks : content.practicalTasks;
  const activeTaskIndex = Math.max(
    0,
    fallbackTasks.findIndex((t) => t.id === selectedTaskId)
  );
  const task = fallbackTasks[activeTaskIndex] || fallbackTasks[0];
  if (!task) return null;

  const taskMod = content.modules.find((m) => m.id === task.moduleId);
  const totalMaxPoints = task.rubric.reduce((s, r) => s + r.maxPoints, 0);
  const taskSubmissions = learningRecord.practicalSubmissions.filter((s) => s.taskId === task.id);
  const moduleCompletedCount = fallbackTasks.filter((t) => completedTaskIds.has(t.id)).length;
  const moduleCompletionPct =
    fallbackTasks.length > 0 ? Math.round((moduleCompletedCount / fallbackTasks.length) * 100) : 0;

  const totalExamPages = Math.max(1, Math.ceil(fallbackTasks.length / EXAMS_PER_PAGE));
  const safeExamPage = Math.min(examPage, totalExamPages - 1);
  const pageStart = safeExamPage * EXAMS_PER_PAGE;
  const pagedTasks = fallbackTasks.slice(pageStart, pageStart + EXAMS_PER_PAGE);

  const resetTaskTransientState = () => {
    setSelectedFile(null);
    setAutoChecks([]);
    setLearnerNotes('');
    setMode('desktop_upload');
    setWorkspacePage(0);
    setShowProcedure(false);
  };

  const handleSelectModule = (moduleId: SkillModuleId) => {
    setSelectedModuleId(moduleId);
    const nextTasks = content.practicalTasks.filter((t) => t.moduleId === moduleId);
    if (nextTasks[0]) {
      setSelectedTaskId(nextTasks[0].id);
    }
    setExamPage(0);
    resetTaskTransientState();
  };

  const handleSelectTask = (taskId: string) => {
    setSelectedTaskId(taskId);
    const idx = fallbackTasks.findIndex((t) => t.id === taskId);
    if (idx >= 0) {
      setExamPage(Math.floor(idx / EXAMS_PER_PAGE));
    }
    resetTaskTransientState();
  };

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
      const autoPct = checks.length > 0 ? Math.round((passedCount / checks.length) * 100) : 100;
      const earnedPoints = Math.round((autoPct / 100) * totalMaxPoints);

      const feedbackText =
        autoPct >= 90
          ? `عالی! فایل «${stored.name}» تمام بررسی‌های خودکار هوشمند را با موفقیت پشت سر گذاشت (${toPersianDigits(passedCount)} از ${toPersianDigits(checks.length)} معیار). نمره شما ثبت شد.`
          : autoPct >= 60
          ? `فایل «${stored.name}» دریافت و به‌صورت خودکار تصحیح شد (${toPersianDigits(passedCount)} از ${toPersianDigits(checks.length)} معیار تأیید شد). برای نمره کامل، معیارهای نیازمند اصلاح را بررسی کرده و دوباره ارسال کنید.`
          : `فایل «${stored.name}» ثبت شد اما تنها ${toPersianDigits(passedCount)} از ${toPersianDigits(checks.length)} بررسی خودکار پاس شد. لطفاً نام فایل، پسوند مجاز و محتوای تکلیف را مطابق دستورالعمل اصلاح کرده و مجدداً بارگذاری نمایید.`;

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
        status: 'graded',
        criterionScores: {},
        totalMaxPoints,
        earnedPoints,
        instructorFeedback: feedbackText,
      };
      recordPracticalSubmission(submission);
      setSelectedFile(null);
      setAutoChecks([]);
      setLearnerNotes('');
      setWorkspacePage(2);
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
        'این ارزیابی به‌صورت خودکار در شبیه‌ساز آموزشی درون‌برنامه‌ای انجام و نمره آن در کارنامه شما ثبت شد. برای تسلط کامل می‌توانید فایل واقعی ساخته‌شده در نرم‌افزار دسکتاپ را نیز بارگذاری کنید.',
    };
    recordPracticalSubmission(submission);
    setWorkspacePage(2);
  };

  const isCurrentCompleted = completedTaskIds.has(task.id);
  const currentBestScore = taskSubmissions.reduce((best, s) => Math.max(best, s.earnedPoints), 0);

  return (
    <div className="space-y-5">
      <div className="border-b border-slate-200 pb-4 dark:border-slate-800">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
          سامانه آزمون‌های عملی ICDL (ارزیابی مهارت واقعی)
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
          اجرای پروژه در نرم‌افزار واقعی دسکتاپ (ویندوز، Word، Excel، PowerPoint، Access و ابزارهای آنلاین)، بارگذاری فایل با تصحیح هوشمند خودکار + شبیه‌ساز تعاملی
        </p>
      </div>

      {/* 7 Modules Selector */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {orderedModules.map((m) => {
          const modTasks = content.practicalTasks.filter((t) => t.moduleId === m.id);
          const doneCount = modTasks.filter((t) => completedTaskIds.has(t.id)).length;
          const active = m.id === activeModule?.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => handleSelectModule(m.id)}
              className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition whitespace-nowrap shrink-0 ${
                active
                  ? 'border-sky-700 bg-sky-700 text-white dark:border-sky-500 dark:bg-sky-600'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <span>
                {m.code} · {m.softwareName}
              </span>
              <span
                className={`rounded-md px-1.5 py-0.5 text-[11px] tabular-nums ${
                  active
                    ? 'bg-white/20 text-white'
                    : doneCount > 0 && doneCount === modTasks.length
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                }`}
              >
                {toPersianDigits(doneCount)}/{toPersianDigits(modTasks.length)}
              </span>
            </button>
          );
        })}
      </div>

      {/* Chapter Practical Exam Selector (Dropdown + Paginated 1..50 Grid) */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">
              انتخاب آزمون عملی — {activeModule?.title}
            </div>
            <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              تکمیل‌شده:{' '}
              <span className="font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                {toPersianDigits(moduleCompletedCount)}
              </span>{' '}
              از{' '}
              <span className="font-bold tabular-nums text-slate-700 dark:text-slate-200">
                {toPersianDigits(fallbackTasks.length)}
              </span>{' '}
              آزمون عملی این فصل ({toPersianDigits(moduleCompletionPct)}٪)
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={activeTaskIndex <= 0}
              onClick={() => handleSelectTask(fallbackTasks[activeTaskIndex - 1].id)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <ChevronRight className="h-3.5 w-3.5" />
              <span>آزمون قبلی</span>
            </button>
            <span className="text-xs font-bold tabular-nums text-slate-700 dark:text-slate-300">
              {toPersianDigits(activeTaskIndex + 1)} / {toPersianDigits(fallbackTasks.length)}
            </span>
            <button
              type="button"
              disabled={activeTaskIndex >= fallbackTasks.length - 1}
              onClick={() => handleSelectTask(fallbackTasks[activeTaskIndex + 1].id)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <span>آزمون بعدی</span>
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-emerald-600 transition-all duration-300 dark:bg-emerald-500"
            style={{ width: `${moduleCompletionPct}%` }}
          />
        </div>

        {/* Dropdown Selector */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <label
            htmlFor="practical-task-select"
            className="shrink-0 text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            لیست کشویی آزمون‌ها:
          </label>
          <select
            id="practical-task-select"
            value={task.id}
            onChange={(e) => handleSelectTask(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-900 focus:border-sky-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          >
            {fallbackTasks.map((t, idx) => {
              const done = completedTaskIds.has(t.id);
              return (
                <option key={t.id} value={t.id}>
                  {toPersianDigits(idx + 1)}. {t.title} ({LEVEL_LABELS[t.level]})
                  {done ? ' — ✅ تکمیل شده' : ''}
                </option>
              );
            })}
          </select>
        </div>

        {/* Paginated Range Tabs & Numbered Grid */}
        {fallbackTasks.length > 1 && (
          <div className="space-y-3 border-t border-slate-100 pt-3 dark:border-slate-800">
            {totalExamPages > 1 && (
              <div className="flex flex-wrap items-center gap-1.5">
                {Array.from({ length: totalExamPages }).map((_, pIdx) => {
                  const start = pIdx * EXAMS_PER_PAGE + 1;
                  const end = Math.min((pIdx + 1) * EXAMS_PER_PAGE, fallbackTasks.length);
                  const slice = fallbackTasks.slice(pIdx * EXAMS_PER_PAGE, end);
                  const sliceDone = slice.filter((t) => completedTaskIds.has(t.id)).length;
                  const activePage = pIdx === safeExamPage;
                  return (
                    <button
                      key={pIdx}
                      type="button"
                      onClick={() => setExamPage(pIdx)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition tabular-nums ${
                        activePage
                          ? 'border-sky-700 bg-sky-50 text-sky-800 dark:border-sky-500 dark:bg-sky-950/50 dark:text-sky-200'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-400 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span>
                        {toPersianDigits(start)}–{toPersianDigits(end)}
                      </span>
                      {sliceDone > 0 && (
                        <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                          ({toPersianDigits(sliceDone)} ✅)
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
              {pagedTasks.map((t, localIdx) => {
                const globalNum = pageStart + localIdx + 1;
                const active = t.id === task.id;
                const done = completedTaskIds.has(t.id);
                return (
                  <button
                    key={t.id}
                    type="button"
                    title={`${toPersianDigits(globalNum)}. ${t.title}${done ? ' (✅ تکمیل شده)' : ''}`}
                    onClick={() => handleSelectTask(t.id)}
                    className={`relative flex flex-col items-center justify-center rounded-lg border py-2 text-xs font-bold tabular-nums transition ${
                      active
                        ? 'border-sky-700 bg-sky-700 text-white shadow-sm dark:border-sky-500 dark:bg-sky-600'
                        : done
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span>{toPersianDigits(globalNum)}</span>
                    {done && (
                      <span
                        className={`text-[10px] leading-none mt-0.5 ${
                          active ? 'text-emerald-200' : 'text-emerald-600 dark:text-emerald-400'
                        }`}
                      >
                        ✅
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <HorizontalPager
        pages={[
          { id: 'task-exec', label: '۱. دستورالعمل و ارسال فایل' },
          { id: 'task-rubric', label: `۲. بارم‌بندی (${toPersianDigits(totalMaxPoints)})` },
          { id: 'task-history', label: `۳. سوابق ارسال (${toPersianDigits(taskSubmissions.length)})` },
        ]}
        currentIndex={workspacePage}
        onChangeIndex={setWorkspacePage}
        prevLabel="بخش قبلی"
        nextLabel="بخش بعدی"
      >
        {workspacePage === 0 && (
          <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>
                آزمون {toPersianDigits(activeTaskIndex + 1)} از {toPersianDigits(fallbackTasks.length)} ·{' '}
                {taskMod?.title} · نرم‌افزار هدف: {task.targetSoftware} · سطح {LEVEL_LABELS[task.level]}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {isCurrentCompleted && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>تکمیل شده (بهترین نمره: {toPersianDigits(currentBestScore)})</span>
                  </span>
                )}
                <span className="tabular-nums">
                  زمان پیشنهادی: {toPersianDigits(task.durationMinutes)} دقیقه
                </span>
              </div>
            </div>
            <h2 className="mt-2 text-lg font-bold text-slate-900 dark:text-white">{task.title}</h2>
            <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">{task.scenario}</p>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  openSimulator({
                    source: 'practical-exam',
                    moduleId: task.moduleId,
                    itemId: task.id,
                    title: task.title,
                    description: task.scenario,
                    steps: task.instructions,
                    expectedResult: task.expectedOutcomeDescription,
                    maxPoints: totalMaxPoints,
                    expectedFileName: task.expectedFileName,
                  })
                }
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-sky-700 px-4 py-2 text-xs sm:text-sm font-extrabold text-white shadow-sm transition hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500"
              >
                <span>🖥️ انجام در شبیه‌ساز کامپیوتر</span>
              </button>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                بدون نیاز به کامپیوتر یا نصب آفیس — نمره مستقیماً در کارنامه ثبت می‌شود
              </span>
            </div>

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
                  <span>اجرا در نرم‌افزار دسکتاپ + بارگذاری فایل</span>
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
                  <span>شبیه‌ساز تعاملی تمرین پایه</span>
                </button>
              </div>
            )}

            {mode === 'desktop_upload' ? (
              <div className="mt-5 space-y-5">
                <div className="rounded-xl border border-sky-200 bg-sky-50/70 px-4 py-2.5 text-xs font-medium text-sky-900 dark:border-sky-900/60 dark:bg-sky-950/30 dark:text-sky-200">
                  ارزیابی و تصحیح آزمون‌های عملی به‌صورت کاملاً خودکار و هوشمند توسط خود سامانه انجام می‌شود و نمره بلافاصله در کارنامه شما ثبت می‌گردد.
                </div>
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

                {task.stepByStepProcedure && task.stepByStepProcedure.length > 0 && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50/80 dark:border-slate-800 dark:bg-slate-950/60">
                    <button
                      type="button"
                      onClick={() => setShowProcedure((prev) => !prev)}
                      className="flex w-full items-center justify-between px-4 py-3 text-xs font-bold text-slate-800 dark:text-slate-200"
                    >
                      <span className="inline-flex items-center gap-2">
                        <ListChecks className="h-4 w-4 text-sky-700 dark:text-sky-400" />
                        <span>راهنمای اجرایی مرحله‌به‌مرحله (کلیدهای میانبر و مسیر منوها)</span>
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 transition-transform ${showProcedure ? 'rotate-180' : ''}`}
                      />
                    </button>
                    {showProcedure && (
                      <ol className="list-decimal space-y-1.5 border-t border-slate-200 px-8 py-3 text-xs leading-6 text-slate-600 dark:border-slate-800 dark:text-slate-300">
                        {task.stepByStepProcedure.map((step, i) => (
                          <li key={i}>{step}</li>
                        ))}
                      </ol>
                    )}
                  </div>
                )}

                {task.sampleFile && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950">
                    <div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-white">
                        فایل اولیه آزمون: <span className="font-mono-code">{task.sampleFile.fileName}</span>
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {task.sampleFile.description}
                      </div>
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

                <div className="space-y-3 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-5 dark:border-slate-700 dark:bg-slate-950/60">
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    بارگذاری فایل تکمیل‌شده ({task.expectedFileName})
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    فرمت‌های مجاز:{' '}
                    <span className="font-mono-code">{task.acceptedExtensions.join(', ')}</span> · فایل شما
                    به‌صورت آفلاین در حافظه محلی امن مرورگر (IndexedDB) ذخیره و تصحیح هوشمند می‌شود.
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
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                              {chk.label}:{' '}
                            </span>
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
                    placeholder="یادداشت شخصی درباره فایل یا مراحل انجام‌شده (اختیاری — در پرونده آموزشی شما ذخیره می‌شود)..."
                    className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs text-slate-900 focus:border-sky-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />

                  <button
                    type="button"
                    disabled={!selectedFile || uploading}
                    onClick={handleDesktopSubmit}
                    className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-5 py-2.5 text-xs font-medium text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Send className="h-4 w-4" />
                    <span>{uploading ? 'در حال ذخیره و تصحیح هوشمند...' : 'ارسال نهایی و تصحیح خودکار هوشمند'}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-5">
                {task.simulatorType === 'spreadsheet' && (
                  <SpreadsheetSimulator key={task.id} onComplete={handleSimulatorComplete} />
                )}
                {task.simulatorType === 'word' && (
                  <WordSimulator key={task.id} onComplete={handleSimulatorComplete} />
                )}
                {task.simulatorType === 'file-manager' && (
                  <FileManagerSimulator key={task.id} onComplete={handleSimulatorComplete} />
                )}
              </div>
            )}
          </div>
        )}

        {workspacePage === 1 && (
          <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              معیارهای ارزیابی و بارم‌بندی (جمع: {toPersianDigits(totalMaxPoints)} نمره)
            </h3>
            <p className="mt-1.5 text-xs leading-6 text-slate-500 dark:text-slate-400">
              {task.expectedOutcomeDescription}
            </p>
            <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {task.rubric.map((r) => (
                <div key={r.id} className="flex items-start justify-between gap-2 py-3 text-xs">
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
        )}

        {workspacePage === 2 && (
          <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              ارسال‌های ثبت‌شده شما برای این آزمون ({toPersianDigits(taskSubmissions.length)})
            </h3>
            {taskSubmissions.length === 0 ? (
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                هنوز فایلی یا تمرین شبیه‌سازی برای این آزمون عملی ارسال نکرده‌اید.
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
                      <span className="text-slate-500 dark:text-slate-400">
                        {formatPersianDate(sub.submittedAt)}
                      </span>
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
                          ارزیابی خودکار اپلیکیشن: {toPersianDigits(sub.autoScorePercent ?? 0)}٪ (ثبت‌شده در پرونده)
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
                        <strong>بازخورد هوشمند:</strong> {sub.instructorFeedback}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </HorizontalPager>
    </div>
  );
};
