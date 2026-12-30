import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Bookmark,
  BookOpen,
  CalendarCheck2,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Flame,
  GraduationCap,
  Monitor,
  Play,
  PlayCircle,
  Sparkles,
  Target,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  buildHundredDayPlan,
  calculateStreakDays,
  computeDayCompletion,
  DayPlanEntry,
  HundredDayProgressState,
  isDaySectionDone,
  loadHundredDayProgress,
  recordStudyDateToday,
  saveHundredDayProgress,
} from '../services/hundredDayPlan';
import { getMergedMcqBank, getMergedWrittenBank } from '../services/storage';
import { toPersianDigits } from '../utils/assets';

type PhaseFilter = 'all' | 'mastery' | 'final-review';

export const HundredDayPlanView: React.FC = () => {
  const {
    activeProfile,
    learningRecord,
    content,
    openLesson,
    openModule,
    openSimulator,
    openLibraryMediaFromSearch,
    setActiveSection,
  } = useApp();

  const profileId = activeProfile?.id || 'guest';
  const [progress, setProgress] = useState<HundredDayProgressState>(() =>
    loadHundredDayProgress(profileId),
  );
  const [phaseFilter, setPhaseFilter] = useState<PhaseFilter>('all');
  const [selectedDayNum, setSelectedDayNum] = useState<number>(1);
  const [quizModalDay, setQuizModalDay] = useState<DayPlanEntry | null>(null);
  const [revealedWrittenIds, setRevealedWrittenIds] = useState<Record<string, boolean>>({});
  const detailPanelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setProgress(loadHundredDayProgress(profileId));
  }, [profileId]);

  const updateProgress = (updater: (prev: HundredDayProgressState) => HundredDayProgressState) => {
    setProgress((prev) => {
      const next = updater(prev);
      saveHundredDayProgress(profileId, next);
      return next;
    });
  };

  const mcqBank = useMemo(
    () => getMergedMcqBank(content.mcqQuestions, content.modules),
    [content.mcqQuestions, content.modules],
  );
  const writtenBank = useMemo(
    () => getMergedWrittenBank(content.writtenQuestions, content.modules),
    [content.writtenQuestions, content.modules],
  );

  const days = useMemo(
    () =>
      buildHundredDayPlan({
        modules: content.modules,
        lessons: content.lessons,
        videos: content.videos,
        exercises: content.exercises,
        mcqQuestions: mcqBank,
        writtenQuestions: writtenBank,
        practicalTasks: content.practicalTasks,
      }),
    [content.modules, content.lessons, content.videos, content.exercises, mcqBank, writtenBank, content.practicalTasks],
  );

  const dayStats = useMemo(
    () => days.map((d) => ({ day: d, ...computeDayCompletion(d, progress, learningRecord) })),
    [days, progress, learningRecord],
  );

  const completedDaysCount = useMemo(
    () => dayStats.filter((s) => s.isComplete).length,
    [dayStats],
  );
  const overallPercent = Math.round((completedDaysCount / 100) * 100);
  const streakDays = useMemo(
    () => calculateStreakDays(progress.completedDates),
    [progress.completedDates],
  );

  const firstActiveDay = useMemo(
    () => dayStats.find((s) => !s.isComplete)?.day.day || 1,
    [dayStats],
  );

  const visibleDays = useMemo(() => {
    if (phaseFilter === 'mastery') return dayStats.filter((s) => s.day.phase === 'mastery');
    if (phaseFilter === 'final-review') return dayStats.filter((s) => s.day.phase === 'final-review');
    return dayStats;
  }, [dayStats, phaseFilter]);

  const selectedEntry = days.find((d) => d.day === selectedDayNum) || days[0];

  const handleContinueActiveDay = () => {
    setPhaseFilter('all');
    setSelectedDayNum(firstActiveDay);
    window.setTimeout(() => {
      detailPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const toggleSectionManual = (
    dayNum: number,
    sectionKey: 'lesson' | 'video' | 'exercise' | 'quiz' | 'practical' | 'review' | 'final-exam',
  ) => {
    const key = `d${dayNum}_${sectionKey}`;
    updateProgress((prev) => {
      const nextVal = !prev.completedKeys[key];
      const nextKeys = { ...prev.completedKeys, [key]: nextVal };
      const updated = { ...prev, completedKeys: nextKeys };
      return nextVal ? recordStudyDateToday(updated) : updated;
    });
  };

  const markSectionDone = (
    dayNum: number,
    sectionKey: 'lesson' | 'video' | 'exercise' | 'quiz' | 'practical' | 'review' | 'final-exam',
  ) => {
    const key = `d${dayNum}_${sectionKey}`;
    updateProgress((prev) =>
      recordStudyDateToday({
        ...prev,
        completedKeys: { ...prev.completedKeys, [key]: true },
      }),
    );
  };

  const handleAnswerMcq = (day: DayPlanEntry, questionId: string, optionIdx: number) => {
    updateProgress((prev) => {
      const nextAnswers = { ...prev.answeredMcq, [questionId]: optionIdx };
      const mcqs = day.questions.filter((q) => q.kind === 'mcq');
      const allAnswered = mcqs.length > 0 && mcqs.every((q) => nextAnswers[q.id] !== undefined);
      const nextKeys = allAnswered
        ? { ...prev.completedKeys, [`d${day.day}_quiz`]: true }
        : prev.completedKeys;
      return recordStudyDateToday({
        ...prev,
        answeredMcq: nextAnswers,
        completedKeys: nextKeys,
      });
    });
  };

  const bookmarkedCount = learningRecord?.bookmarkedLessonIds?.length || 0;
  const wrongMcqCount = useMemo(() => {
    if (!learningRecord) return 0;
    let count = 0;
    learningRecord.mcqAttempts.forEach((att) => {
      Object.entries(att.answers).forEach(([qId, idx]) => {
        const q = mcqBank.find((m) => m.id === qId);
        if (q && q.correctIndex !== idx) count += 1;
      });
    });
    return count;
  }, [learningRecord, mcqBank]);

  return (
    <div dir="rtl" className="space-y-4">
      {/* ==================== TOP DASHBOARD ==================== */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                <CalendarCheck2 className="h-5 w-5" />
              </span>
              <h1 className="text-base font-extrabold text-slate-900 sm:text-xl dark:text-white">
                📅 برنامه و چالش ۱۰۰ روزه یادگیری ICDL
              </h1>
            </div>
            <p className="text-xs leading-6 text-slate-600 dark:text-slate-400">
              توزیع ۱۰۰٪ کل مطالب برنامه در ۱۰۰ روز متوالی: {toPersianDigits(content.lessons.length)} درس ·{' '}
              {toPersianDigits(content.exercises.length)} تمرین عملی ·{' '}
              {toPersianDigits(mcqBank.length + writtenBank.length)} سؤال تستی و تشریحی ·{' '}
              {toPersianDigits(content.practicalTasks.length)} آزمون عملی
            </p>
          </div>

          <button
            type="button"
            onClick={handleContinueActiveDay}
            className="inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.98] sm:text-sm"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>▶️ ادامه از روز فعال من (روز {toPersianDigits(firstActiveDay)})</span>
          </button>
        </div>

        {/* Metrics Row */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-3 dark:border-sky-900/60 dark:bg-sky-950/30">
            <div className="text-[11px] font-semibold text-sky-800 dark:text-sky-300">پیشرفت کل چالش</div>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="text-2xl font-extrabold tabular-nums text-sky-950 dark:text-white">
                {toPersianDigits(overallPercent)}٪
              </span>
              <span className="text-[11px] text-sky-700 dark:text-sky-300">از ۱۰۰٪</span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-sky-200/80 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-sky-600 transition-all duration-300"
                style={{ width: `${overallPercent}%` }}
              />
            </div>
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 dark:border-emerald-900/60 dark:bg-emerald-950/30">
            <div className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
              روزهای تکمیل‌شده
            </div>
            <div className="mt-1 flex items-center gap-2">
              <Award className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
              <span className="text-2xl font-extrabold tabular-nums text-emerald-950 dark:text-white">
                {toPersianDigits(completedDaysCount)} از ۱۰۰ روز
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 dark:border-amber-900/60 dark:bg-amber-950/30">
            <div className="text-[11px] font-semibold text-amber-800 dark:text-amber-300">
              زنجیره مطالعه روزانه
            </div>
            <div className="mt-1 flex items-center gap-2">
              <Flame className="h-6 w-6 text-amber-600 dark:text-amber-400" />
              <span className="text-2xl font-extrabold tabular-nums text-amber-950 dark:text-white">
                🔥 {toPersianDigits(streakDays)} روز پیاپی
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== SELECTED DAY DETAILED PANEL ==================== */}
      {selectedEntry && (
        <section
          ref={detailPanelRef}
          className="scroll-mt-20 rounded-2xl border-2 border-sky-500/70 bg-white p-4 shadow-md sm:p-5 dark:border-sky-500/60 dark:bg-slate-900"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-lg px-2.5 py-0.5 text-xs font-extrabold ${
                    selectedEntry.phase === 'final-review'
                      ? 'bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200'
                      : 'bg-sky-100 text-sky-900 dark:bg-sky-950/60 dark:text-sky-200'
                  }`}
                >
                  روز {toPersianDigits(selectedEntry.day)}
                </span>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {selectedEntry.subtitle}
                </span>
              </div>
              <h2 className="mt-1.5 text-base font-extrabold text-slate-900 sm:text-lg dark:text-white">
                {selectedEntry.title}
              </h2>
            </div>

            {computeDayCompletion(selectedEntry, progress, learningRecord).isComplete && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4" />
                <span>این روز کامل شد!</span>
              </span>
            )}
          </div>

          {selectedEntry.phase === 'mastery' ? (
            <div className="mt-4 space-y-3">
              {/* 1. Lesson */}
              {selectedEntry.primaryLesson && (() => {
                const done = isDaySectionDone({
                  day: selectedEntry,
                  sectionKey: 'lesson',
                  progress,
                  learningRecord,
                });
                return (
                  <div
                    className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3 transition ${
                      done
                        ? 'border-emerald-300 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/30'
                        : 'border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-950/50'
                    }`}
                  >
                    <div className="flex min-w-0 flex-1 items-start gap-2.5">
                      <button
                        type="button"
                        onClick={() => toggleSectionManual(selectedEntry.day, 'lesson')}
                        className="mt-0.5 shrink-0 text-emerald-600"
                        title="تغییر وضعیت انجام"
                      >
                        {done ? <CheckCircle2 className="h-5 w-5" /> : <Circle className="h-5 w-5 text-slate-400" />}
                      </button>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900 dark:text-white">
                          <BookOpen className="h-4 w-4 shrink-0 text-sky-600" />
                          <span>۱. مطالعه درسنامه جامع</span>
                        </div>
                        <div className="mt-0.5 truncate text-xs text-slate-600 dark:text-slate-300">
                          {selectedEntry.primaryLesson.title}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        markSectionDone(selectedEntry.day, 'lesson');
                        openLesson(selectedEntry.primaryLesson!.id);
                      }}
                      className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-lg bg-sky-700 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-sky-800"
                    >
                      <span>شروع</span>
                    </button>
                  </div>
                );
              })()}

              {/* 2. Videos */}
              {selectedEntry.videos.length > 0 && (() => {
                const done = isDaySectionDone({
                  day: selectedEntry,
                  sectionKey: 'video',
                  progress,
                  learningRecord,
                });
                const firstVid = selectedEntry.videos[0];
                return (
                  <div
                    className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3 transition ${
                      done
                        ? 'border-emerald-300 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/30'
                        : 'border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-950/50'
                    }`}
                  >
                    <div className="flex min-w-0 flex-1 items-start gap-2.5">
                      <button
                        type="button"
                        onClick={() => toggleSectionManual(selectedEntry.day, 'video')}
                        className="mt-0.5 shrink-0 text-emerald-600"
                        title="تغییر وضعیت انجام"
                      >
                        {done ? <CheckCircle2 className="h-5 w-5" /> : <Circle className="h-5 w-5 text-slate-400" />}
                      </button>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900 dark:text-white">
                          <PlayCircle className="h-4 w-4 shrink-0 text-rose-600" />
                          <span>۲. تماشای ویدیوهای آموزشی مرتبط ({toPersianDigits(selectedEntry.videos.length)})</span>
                        </div>
                        <div className="mt-0.5 truncate text-xs text-slate-600 dark:text-slate-300">
                          {selectedEntry.videos.map((v) => v.title).join(' · ')}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        markSectionDone(selectedEntry.day, 'video');
                        if (firstVid.id) openLibraryMediaFromSearch(firstVid.id, firstVid.title);
                        else setActiveSection('videos');
                      }}
                      className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-rose-700"
                    >
                      <span>شروع</span>
                    </button>
                  </div>
                );
              })()}

              {/* 3. Practical Exercises in Laptop Simulator */}
              {selectedEntry.exercises.length > 0 && (() => {
                const done = isDaySectionDone({
                  day: selectedEntry,
                  sectionKey: 'exercise',
                  progress,
                  learningRecord,
                });
                return (
                  <div
                    className={`rounded-xl border p-3 transition ${
                      done
                        ? 'border-emerald-300 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/30'
                        : 'border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-950/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleSectionManual(selectedEntry.day, 'exercise')}
                          className="shrink-0 text-emerald-600"
                          title="تغییر وضعیت انجام"
                        >
                          {done ? <CheckCircle2 className="h-5 w-5" /> : <Circle className="h-5 w-5 text-slate-400" />}
                        </button>
                        <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900 dark:text-white">
                          <Monitor className="h-4 w-4 text-indigo-600" />
                          <span>
                            ۳. انجام تمرین‌های عملی در شبیه‌ساز لپ‌تاپ ({toPersianDigits(selectedEntry.exercises.length)} تمرین)
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="mt-2 space-y-1.5 pr-7">
                      {selectedEntry.exercises.map((ex) => {
                        const exDone = Boolean(learningRecord?.completedExerciseIds.includes(ex.id));
                        return (
                          <div
                            key={ex.id}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200/80 bg-white px-2.5 py-2 text-xs dark:border-slate-800 dark:bg-slate-900"
                          >
                            <div className="flex min-w-0 flex-1 items-center gap-1.5">
                              {exDone && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />}
                              <span className="truncate font-medium">{ex.title}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                markSectionDone(selectedEntry.day, 'exercise');
                                openSimulator({
                                  source: 'exercise',
                                  moduleId: ex.moduleId,
                                  itemId: ex.id,
                                  title: ex.title,
                                  description: ex.description,
                                  steps: ex.requiredSteps,
                                  expectedResult: ex.expectedResult,
                                });
                              }}
                              className="shrink-0 rounded-md bg-indigo-700 px-3 py-1 text-[11px] font-bold text-white hover:bg-indigo-800"
                            >
                              شروع
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {/* 4. MCQ & Written Questions */}
              {selectedEntry.questions.length > 0 && (() => {
                const done = isDaySectionDone({
                  day: selectedEntry,
                  sectionKey: 'quiz',
                  progress,
                  learningRecord,
                });
                const mcqCount = selectedEntry.questions.filter((q) => q.kind === 'mcq').length;
                const writtenCount = selectedEntry.questions.filter((q) => q.kind === 'written').length;
                return (
                  <div
                    className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3 transition ${
                      done
                        ? 'border-emerald-300 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/30'
                        : 'border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-950/50'
                    }`}
                  >
                    <div className="flex min-w-0 flex-1 items-start gap-2.5">
                      <button
                        type="button"
                        onClick={() => toggleSectionManual(selectedEntry.day, 'quiz')}
                        className="mt-0.5 shrink-0 text-emerald-600"
                        title="تغییر وضعیت انجام"
                      >
                        {done ? <CheckCircle2 className="h-5 w-5" /> : <Circle className="h-5 w-5 text-slate-400" />}
                      </button>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900 dark:text-white">
                          <ClipboardCheck className="h-4 w-4 shrink-0 text-amber-600" />
                          <span>
                            ۴. پاسخ به سؤالات تستی و تشریحی ({toPersianDigits(selectedEntry.questions.length)} سؤال)
                          </span>
                        </div>
                        <div className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                          {toPersianDigits(mcqCount)} تستی + {toPersianDigits(writtenCount)} تشریحی همراه با پاسخنامه تشریحی
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setQuizModalDay(selectedEntry)}
                      className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-lg bg-amber-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-amber-700"
                    >
                      <span>شروع</span>
                    </button>
                  </div>
                );
              })()}

              {/* 5. Daily Practical Exam */}
              {selectedEntry.practicalTasks.length > 0 && (() => {
                const done = isDaySectionDone({
                  day: selectedEntry,
                  sectionKey: 'practical',
                  progress,
                  learningRecord,
                });
                const doneTaskIds = new Set(learningRecord?.practicalSubmissions.map((p) => p.taskId) || []);
                return (
                  <div
                    className={`rounded-xl border p-3 transition ${
                      done
                        ? 'border-emerald-300 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/30'
                        : 'border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-950/50'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleSectionManual(selectedEntry.day, 'practical')}
                        className="shrink-0 text-emerald-600"
                        title="تغییر وضعیت انجام"
                      >
                        {done ? <CheckCircle2 className="h-5 w-5" /> : <Circle className="h-5 w-5 text-slate-400" />}
                      </button>
                      <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900 dark:text-white">
                        <Target className="h-4 w-4 text-emerald-600" />
                        <span>
                          ۵. شرکت در آزمون عملی روزانه ({toPersianDigits(selectedEntry.practicalTasks.length)} آزمون)
                        </span>
                      </div>
                    </div>
                    <div className="mt-2 space-y-1.5 pr-7">
                      {selectedEntry.practicalTasks.map((task) => {
                        const maxPts = task.rubric.reduce((s, r) => s + r.maxPoints, 0) || 100;
                        return (
                          <div
                            key={task.id}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200/80 bg-white px-2.5 py-2 text-xs dark:border-slate-800 dark:bg-slate-900"
                          >
                            <div className="flex min-w-0 flex-1 items-center gap-1.5">
                              {doneTaskIds.has(task.id) && (
                                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                              )}
                              <span className="truncate font-medium">{task.title}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                markSectionDone(selectedEntry.day, 'practical');
                                openSimulator({
                                  source: 'practical-exam',
                                  moduleId: task.moduleId,
                                  itemId: task.id,
                                  title: task.title,
                                  description: task.scenario,
                                  steps: task.instructions,
                                  expectedResult: task.expectedOutcomeDescription,
                                  maxPoints: maxPts,
                                  expectedFileName: task.expectedFileName,
                                });
                              }}
                              className="shrink-0 rounded-md bg-emerald-700 px-3 py-1 text-[11px] font-bold text-white hover:bg-emerald-800"
                            >
                              شروع
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}
            </div>
          ) : (
            /* Golden Final Review Days 91–100 */
            <div className="mt-4 space-y-3">
              {(() => {
                const reviewDone = isDaySectionDone({
                  day: selectedEntry,
                  sectionKey: 'review',
                  progress,
                  learningRecord,
                });
                const examDone = isDaySectionDone({
                  day: selectedEntry,
                  sectionKey: 'final-exam',
                  progress,
                  learningRecord,
                });
                return (
                  <>
                    <div
                      className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3 ${
                        reviewDone
                          ? 'border-emerald-300 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/30'
                          : 'border-amber-200 bg-amber-50/60 dark:border-amber-900/50 dark:bg-amber-950/20'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <button
                          type="button"
                          onClick={() => toggleSectionManual(selectedEntry.day, 'review')}
                          className="mt-0.5 text-emerald-600"
                        >
                          {reviewDone ? <CheckCircle2 className="h-5 w-5" /> : <Circle className="h-5 w-5 text-slate-400" />}
                        </button>
                        <div>
                          <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900 dark:text-white">
                            <Sparkles className="h-4 w-4 text-amber-600" />
                            <span>مرور نکات کلیدی، درس‌های نشان‌شده ({toPersianDigits(bookmarkedCount)}) و غلط‌های قبلی ({toPersianDigits(wrongMcqCount)})</span>
                          </div>
                          <div className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                            {selectedEntry.subtitle}
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedEntry.moduleId && (
                          <button
                            type="button"
                            onClick={() => {
                              markSectionDone(selectedEntry.day, 'review');
                              openModule(selectedEntry.moduleId!);
                            }}
                            className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-700"
                          >
                            مرور مهارت
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            markSectionDone(selectedEntry.day, 'review');
                            setActiveSection('bookmarks-notes');
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-amber-400 bg-white px-3 py-1.5 text-xs font-bold text-amber-900 dark:bg-slate-900 dark:text-amber-200"
                        >
                          <Bookmark className="h-3.5 w-3.5" />
                          <span>نشان‌شده‌ها</span>
                        </button>
                      </div>
                    </div>

                    <div
                      className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3 ${
                        examDone
                          ? 'border-emerald-300 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/30'
                          : 'border-sky-200 bg-sky-50/60 dark:border-sky-900/50 dark:bg-sky-950/20'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <button
                          type="button"
                          onClick={() => toggleSectionManual(selectedEntry.day, 'final-exam')}
                          className="mt-0.5 text-emerald-600"
                        >
                          {examDone ? <CheckCircle2 className="h-5 w-5" /> : <Circle className="h-5 w-5 text-slate-400" />}
                        </button>
                        <div>
                          <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900 dark:text-white">
                            <GraduationCap className="h-4 w-4 text-sky-700" />
                            <span>آزمون جامع نهایی ICDL (شبیه‌سازی رسمی فنی‌وحرفه‌ای)</span>
                          </div>
                          <div className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                            ارزیابی ترکیبی زمان‌دار از تمام ۷ مهارت همراه با کارنامه دقیق
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          markSectionDone(selectedEntry.day, 'final-exam');
                          setActiveSection('final-exam');
                        }}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-emerald-700 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-800"
                      >
                        <span>شروع آزمون جامع</span>
                      </button>
                    </div>
                  </>
                );
              })()}
            </div>
          )}
        </section>
      )}

      {/* ==================== PHASE TABS & 100 DAY CARDS GRID ==================== */}
      <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
            تقویم ۱۰۰ روزه مطالعه (روی هر روز کلیک کنید)
          </h3>
          <div className="flex flex-wrap gap-1.5 text-xs">
            {(
              [
                { id: 'all', label: 'همه ۱۰۰ روز' },
                { id: 'mastery', label: 'روز ۱ تا ۹۰ (آموزش)' },
                { id: 'final-review', label: 'روز ۹۱ تا ۱۰۰ (جمع‌بندی)' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setPhaseFilter(t.id)}
                className={`rounded-lg px-3 py-1.5 font-semibold transition ${
                  phaseFilter === t.id
                    ? 'bg-sky-700 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-10">
          {visibleDays.map(({ day, done, total, isComplete }) => {
            const isSelected = day.day === selectedDayNum;
            const isGolden = day.phase === 'final-review';
            return (
              <button
                key={day.day}
                type="button"
                onClick={() => {
                  setSelectedDayNum(day.day);
                  window.setTimeout(() => {
                    detailPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                  }, 40);
                }}
                className={`flex flex-col items-center justify-center rounded-xl border p-2 text-center transition ${
                  isComplete
                    ? 'border-emerald-500 bg-emerald-500 text-white shadow-sm'
                    : isSelected
                      ? 'border-sky-600 bg-sky-50 text-sky-950 ring-2 ring-sky-300 dark:bg-sky-950/60 dark:text-white'
                      : isGolden
                        ? 'border-amber-300 bg-amber-50/80 text-amber-950 hover:border-amber-500 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-200'
                        : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-sky-400 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200'
                }`}
              >
                <span className="text-xs font-extrabold tabular-nums">
                  {isComplete ? '✓ ' : ''}
                  {toPersianDigits(day.day)}
                </span>
                <span
                  className={`mt-0.5 text-[10px] font-medium tabular-nums ${
                    isComplete ? 'text-emerald-50' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {toPersianDigits(done)}/{toPersianDigits(total)}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* ==================== INLINE DAILY QUIZ MODAL (MCQ + WRITTEN + ANSWER KEY) ==================== */}
      {quizModalDay && (
        <div
          dir="rtl"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-3 backdrop-blur-sm"
          onClick={() => setQuizModalDay(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between border-b border-slate-200 bg-amber-50 px-4 py-3 dark:border-slate-800 dark:bg-amber-950/40">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  📝 سؤالات روز {toPersianDigits(quizModalDay.day)} ({toPersianDigits(quizModalDay.questions.length)} سؤال)
                </h3>
                <p className="text-[11px] text-slate-600 dark:text-slate-300">
                  پاسخ صحیح و توضیحات تشریحی بلافاصله نمایش داده می‌شوند.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setQuizModalDay(null)}
                className="rounded-lg p-1.5 hover:bg-amber-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-4 text-xs">
              {quizModalDay.questions.map((item, idx) => {
                if (item.kind === 'mcq' && item.mcq) {
                  const q = item.mcq;
                  const chosen = progress.answeredMcq[q.id];
                  const isAnswered = chosen !== undefined;
                  return (
                    <div
                      key={q.id}
                      className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/50"
                    >
                      <div className="font-bold leading-6 text-slate-900 dark:text-white">
                        {toPersianDigits(idx + 1)}. {q.question}
                      </div>
                      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                        {q.options.map((opt, optIdx) => {
                          const isCorrect = optIdx === q.correctIndex;
                          const isPicked = optIdx === chosen;
                          let cls =
                            'border-slate-300 bg-white text-slate-800 hover:border-sky-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100';
                          if (isAnswered) {
                            if (isCorrect)
                              cls = 'border-emerald-600 bg-emerald-100 font-bold text-emerald-950 dark:bg-emerald-950/60 dark:text-emerald-200';
                            else if (isPicked)
                              cls = 'border-rose-500 bg-rose-100 text-rose-900 dark:bg-rose-950/60 dark:text-rose-200';
                          }
                          return (
                            <button
                              key={optIdx}
                              type="button"
                              onClick={() => handleAnswerMcq(quizModalDay, q.id, optIdx)}
                              className={`rounded-lg border px-2.5 py-2 text-right transition ${cls}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {isAnswered && (
                        <div className="rounded-lg bg-sky-50 p-2 leading-5 text-sky-900 dark:bg-sky-950/50 dark:text-sky-200">
                          <strong>پاسخنامه تشریحی:</strong> {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                }

                if (item.kind === 'written' && item.written) {
                  const w = item.written;
                  const revealed = Boolean(revealedWrittenIds[w.id]);
                  return (
                    <div
                      key={w.id}
                      className="space-y-2 rounded-xl border border-indigo-200 bg-indigo-50/50 p-3 dark:border-indigo-900/50 dark:bg-indigo-950/20"
                    >
                      <div className="font-bold leading-6 text-slate-900 dark:text-white">
                        {toPersianDigits(idx + 1)}. [تشریحی] {w.prompt}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedWrittenIds((prev) => ({ ...prev, [w.id]: !prev[w.id] }))
                        }
                        className="rounded-lg bg-indigo-700 px-3 py-1 text-[11px] font-bold text-white"
                      >
                        {revealed ? 'پنهان کردن پاسخ تشریحی' : 'نمایش پاسخ تشریحی'}
                      </button>
                      {revealed && (
                        <div className="rounded-lg bg-white p-2.5 leading-6 text-slate-800 dark:bg-slate-900 dark:text-slate-200">
                          {w.suggestedAnswer}
                        </div>
                      )}
                    </div>
                  );
                }
                return null;
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 px-4 py-2.5 dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  markSectionDone(quizModalDay.day, 'quiz');
                  setQuizModalDay(null);
                }}
                className="rounded-xl bg-emerald-700 px-4 py-1.5 text-xs font-bold text-white hover:bg-emerald-800"
              >
                ثبت تکمیل سؤالات امروز
              </button>
              <button
                type="button"
                onClick={() => setQuizModalDay(null)}
                className="rounded-xl border border-slate-300 px-3.5 py-1.5 text-xs font-semibold dark:border-slate-700"
              >
                بستن
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
