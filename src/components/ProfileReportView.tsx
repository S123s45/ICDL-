import React, { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Printer,
  RotateCcw,
  TrendingDown,
  TrendingUp,
  Upload,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { downloadTextFile } from '../services/fileVault';
import { DifficultyLevel } from '../types/icdl';
import { formatPersianDate, GENERATED_IMAGES, LEVEL_LABELS, toPersianDigits } from '../utils/assets';
import { ProfileAvatar, ProgressBar } from './CommonUI';
import { HorizontalPager } from './HorizontalPager';
import {
  ExamTimelineChart,
  ExamTimelinePoint,
  LevelMasteryBreakdown,
  LevelProgressStat,
  ModuleComparisonBarChart,
  ModuleStatRow,
  ProgressKPISummary,
} from './ProgressCharts';

const REPORT_PAGES = [
  { id: 'charts-overview', label: 'نمودارهای مقایسه ۷ مهارت' },
  { id: 'timeline-levels', label: 'روند نمرات و سطوح دروس' },
  { id: 'table-topics', label: 'جدول تفصیلی و نقاط ضعف' },
  { id: 'certificate-recovery', label: 'گواهی و بازیابی پیشرفت' },
];

export const ProfileReportView: React.FC = () => {
  const {
    activeProfile,
    learningRecord,
    content,
    openModule,
    openLesson,
    setActiveSection,
    resetMyProgressWithBackup,
    applyContentUpdatePackage,
    importBackupJson,
  } = useApp();
  const [recoveryNotice, setRecoveryNotice] = useState('');
  const [pageIdx, setPageIdx] = useState(0);

  const computed = useMemo(() => {
    if (!learningRecord) return null;

    const moduleMetrics: ModuleStatRow[] = content.modules.map((mod) => {
      const lessons = content.lessons.filter((l) => l.moduleId === mod.id);
      const doneLessons = lessons.filter((l) => learningRecord.completedLessonIds.includes(l.id)).length;
      const lessonPct = lessons.length > 0 ? Math.round((doneLessons / lessons.length) * 100) : 0;

      const modMcq = learningRecord.mcqAttempts.filter((a) => a.moduleId === mod.id);
      const bestMcq = modMcq.length > 0 ? Math.max(...modMcq.map((a) => a.scorePercent)) : null;
      const avgMcq =
        modMcq.length > 0
          ? Math.round(modMcq.reduce((sum, a) => sum + a.scorePercent, 0) / modMcq.length)
          : null;

      const modPractical = learningRecord.practicalSubmissions.filter((s) => s.moduleId === mod.id);
      const bestPractical =
        modPractical.length > 0
          ? Math.max(
              ...modPractical.map((s) =>
                s.status === 'graded' && s.totalMaxPoints > 0
                  ? Math.round((s.earnedPoints / s.totalMaxPoints) * 100)
                  : s.autoScorePercent ?? 0
              )
            )
          : null;

      const modWritten = learningRecord.writtenSubmissions.filter((s) => s.moduleId === mod.id);
      const bestWritten =
        modWritten.length > 0
          ? Math.max(
              ...modWritten.map((s) =>
                s.totalMaxPoints > 0 ? Math.round((s.earnedPoints / s.totalMaxPoints) * 100) : 0
              )
            )
          : null;

      const modQuizScores = lessons
        .map((l) => learningRecord.lessonQuizScores[l.id])
        .filter((v): v is number => typeof v === 'number');
      const avgLessonQuiz =
        modQuizScores.length > 0
          ? Math.round(modQuizScores.reduce((sum, s) => sum + s, 0) / modQuizScores.length)
          : null;

      return {
        mod,
        totalLessons: lessons.length,
        doneLessons,
        lessonPct,
        bestMcq,
        avgMcq,
        mcqCount: modMcq.length,
        bestPractical,
        bestWritten,
        avgLessonQuiz,
      };
    });

    const levels: DifficultyLevel[] = ['beginner', 'intermediate', 'advanced'];
    const levelStats: LevelProgressStat[] = levels.map((lvl) => {
      const lvlLessons = content.lessons.filter((l) => l.level === lvl);
      const done = lvlLessons.filter((l) => learningRecord.completedLessonIds.includes(l.id)).length;
      return {
        level: lvl,
        label: LEVEL_LABELS[lvl],
        done,
        total: lvlLessons.length,
        pct: lvlLessons.length > 0 ? Math.round((done / lvlLessons.length) * 100) : 0,
      };
    });

    const timelinePoints: ExamTimelinePoint[] = [];

    learningRecord.mcqAttempts.forEach((a) => {
      const modTitle =
        a.moduleId === 'all'
          ? 'آزمون ترکیبی ۷ مهارت'
          : content.modules.find((m) => m.id === a.moduleId)?.softwareName || a.moduleId;
      timelinePoints.push({
        id: a.id,
        submittedAt: a.submittedAt,
        kind: 'mcq',
        kindLabel: 'آزمون چهارگزینه‌ای',
        title: modTitle,
        scorePercent: a.scorePercent,
        detailText: `${toPersianDigits(a.correctCount)} از ${toPersianDigits(a.totalQuestions)} صحیح`,
      });
    });

    learningRecord.writtenSubmissions.forEach((w) => {
      const modTitle =
        w.moduleId === 'all'
          ? 'آزمون تشریحی ترکیبی'
          : content.modules.find((m) => m.id === w.moduleId)?.softwareName || w.moduleId;
      const pct = w.totalMaxPoints > 0 ? Math.round((w.earnedPoints / w.totalMaxPoints) * 100) : 0;
      timelinePoints.push({
        id: w.id,
        submittedAt: w.submittedAt,
        kind: 'written',
        kindLabel: w.status === 'graded' ? 'آزمون تشریحی (نهایی)' : 'آزمون تشریحی (پیش‌ارزیابی)',
        title: modTitle,
        scorePercent: pct,
        detailText: `${toPersianDigits(w.earnedPoints)} از ${toPersianDigits(w.totalMaxPoints)} نمره`,
      });
    });

    learningRecord.practicalSubmissions.forEach((p) => {
      const modTitle = content.modules.find((m) => m.id === p.moduleId)?.softwareName || p.moduleId;
      const pct =
        p.status === 'graded' && p.totalMaxPoints > 0
          ? Math.round((p.earnedPoints / p.totalMaxPoints) * 100)
          : p.autoScorePercent ?? 0;
      timelinePoints.push({
        id: p.id,
        submittedAt: p.submittedAt,
        kind: 'practical',
        kindLabel: p.mode === 'interactive_simulator' ? 'شبیه‌ساز عملی' : 'فایل عملی',
        title: modTitle,
        scorePercent: pct,
        detailText:
          p.status === 'graded'
            ? `${toPersianDigits(p.earnedPoints)} از ${toPersianDigits(p.totalMaxPoints)} نمره`
            : `پیش‌بررسی خودکار ${toPersianDigits(pct)}٪`,
      });
    });

    learningRecord.finalExamAttempts.forEach((f) => {
      timelinePoints.push({
        id: f.id,
        submittedAt: f.submittedAt,
        kind: 'final',
        kindLabel: 'آزمون جامع نهایی',
        title: '۷ مهارت ICDL',
        scorePercent: f.combinedScorePercent,
        detailText: `تستی ${toPersianDigits(f.mcqScorePercent)}٪`,
      });
    });

    timelinePoints.sort((a, b) => a.submittedAt.localeCompare(b.submittedAt));

    const totalLessonsCount = content.lessons.length;
    const totalLessonsDone = learningRecord.completedLessonIds.filter((id) =>
      content.lessons.some((l) => l.id === id)
    ).length;
    const overallLessonPct =
      totalLessonsCount > 0 ? Math.round((totalLessonsDone / totalLessonsCount) * 100) : 0;

    const avgExamPct =
      timelinePoints.length > 0
        ? Math.round(
            timelinePoints.reduce((sum, pt) => sum + pt.scorePercent, 0) / timelinePoints.length
          )
        : null;
    const bestExamPct =
      timelinePoints.length > 0 ? Math.max(...timelinePoints.map((pt) => pt.scorePercent)) : null;

    const quizVals = Object.values(learningRecord.lessonQuizScores || {});
    const avgLessonQuizPct =
      quizVals.length > 0 ? Math.round(quizVals.reduce((a, b) => a + b, 0) / quizVals.length) : null;

    const topicTotals: Record<string, { correct: number; total: number }> = {};
    learningRecord.mcqAttempts.forEach((a) => {
      Object.entries(a.topicBreakdown).forEach(([topic, s]) => {
        if (!topicTotals[topic]) topicTotals[topic] = { correct: 0, total: 0 };
        topicTotals[topic].correct += s.correct;
        topicTotals[topic].total += s.total;
      });
    });
    const evaluatedTopics = Object.entries(topicTotals).map(([topic, s]) => ({
      topic,
      pct: Math.round((s.correct / Math.max(1, s.total)) * 100),
      correct: s.correct,
      total: s.total,
    }));

    return {
      moduleMetrics,
      levelStats,
      timelinePoints,
      totalLessonsCount,
      totalLessonsDone,
      overallLessonPct,
      avgExamPct,
      bestExamPct,
      avgLessonQuizPct,
      evaluatedTopics,
      strongTopics: evaluatedTopics.filter((t) => t.pct >= 75).sort((a, b) => b.pct - a.pct),
      weakTopics: evaluatedTopics.filter((t) => t.pct < 75).sort((a, b) => a.pct - b.pct),
    };
  }, [content.lessons, content.modules, learningRecord]);

  if (!activeProfile || !learningRecord || !computed) return null;

  const {
    moduleMetrics,
    levelStats,
    timelinePoints,
    totalLessonsCount,
    totalLessonsDone,
    overallLessonPct,
    avgExamPct,
    bestExamPct,
    avgLessonQuizPct,
    evaluatedTopics,
    strongTopics,
    weakTopics,
  } = computed;

  const firstLesson = content.lessons[0];

  const handleResetWithBackup = () => {
    const backup = resetMyProgressWithBackup();
    if (backup) {
      const safeName = activeProfile.name.replace(/\s+/g, '_');
      downloadTextFile(
        `ICDL_Backup_${safeName}_${new Date().toISOString().slice(0, 10)}.json`,
        JSON.stringify(backup, null, 2),
        'application/json;charset=utf-8'
      );
      setRecoveryNotice(
        'فایل پشتیبان سابقه قبلی شما دانلود شد و پیشرفت فعلی برای مرور از ابتدا بازنشانی گردید. هر زمان خواستید می‌توانید از همین بخش فایل پشتیبان را برگردانید.'
      );
    }
  };

  const handleRestoreBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      let isContentUpdate = false;
      try {
        const probe = JSON.parse(text) as { scope?: string };
        isContentUpdate = probe?.scope === 'content_update';
      } catch {
        // handled by importBackupJson
      }
      if (isContentUpdate) {
        const res = await applyContentUpdatePackage(text);
        setRecoveryNotice(res.ok ? `${res.message} در حال تازه‌سازی برنامه...` : res.message);
        if (res.ok) {
          window.setTimeout(() => {
            window.location.reload();
          }, 900);
        }
      } else {
        const res = importBackupJson(text);
        setRecoveryNotice(res.message);
      }
    } finally {
      e.target.value = '';
    }
  };

  const renderCertificateCard = () => (
    <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
          <Award className="h-5 w-5 text-sky-700 dark:text-sky-400" />
          <span>گواهی پایان دوره مهارت‌های هفت‌گانه ICDL (ویژه آکادمی هوشمند ICDL)</span>
        </h2>
        {learningRecord.certificateApproved && (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="h-4 w-4" />
            تأییدشده در سامانه هوشمند
          </span>
        )}
      </div>

      {learningRecord.certificateApproved ? (
        <div className="relative overflow-hidden rounded-xl border border-slate-300 bg-white p-8 text-center text-slate-900 shadow-sm sm:p-12">
          <img
            src={GENERATED_IMAGES.certificate}
            alt="قاب گواهی پایان دوره"
            referrerPolicy="no-referrer"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35"
          />
          <div className="relative z-10 mx-auto max-w-2xl space-y-4">
            <div className="text-xs font-semibold text-sky-900">آکادمی هوشمند ICDL · آموزش تخصصی مهارت‌های رایانه</div>
            <h3 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">گواهی پایان دوره ICDL</h3>
            <p className="text-sm leading-8 text-slate-700">
              بدینوسیله گواهی می‌شود <strong className="text-base text-slate-950">{activeProfile.name}</strong> دوره جامع مهارت‌های هفت‌گانه رایانه ({content.config.frameworkLabel}) شامل مبانی رایانه، اینترنت، Word، Excel، PowerPoint، Access و مهارت‌های دیجیتال را در <strong>آکادمی هوشمند ICDL</strong> با موفقیت به پایان رسانده است.
            </p>
            <div className="flex flex-wrap items-center justify-around gap-4 border-t border-slate-300/80 pt-5 text-xs text-slate-700">
              <div>
                <div className="text-slate-500">تاریخ صدور</div>
                <div className="mt-1 font-bold">
                  {formatPersianDate(learningRecord.certificateApprovedAt || new Date().toISOString())}
                </div>
              </div>
              <div>
                <div className="text-slate-500">پیشرفت ثبت‌شده دروس</div>
                <div className="mt-1 font-bold tabular-nums">{toPersianDigits(overallLessonPct)}٪</div>
              </div>
              <div>
                <div className="text-slate-500">تأییدکننده</div>
                <div className="mt-1 font-bold">{learningRecord.certificateApprovedBy || 'سیستم هوشمند آکادمی'}</div>
              </div>
              <div className="flex flex-col items-center">
                <svg
                  viewBox="0 0 136 136"
                  className="h-24 w-24 -rotate-6 text-sky-800 drop-shadow-xs"
                  role="img"
                  aria-label="مهر رسمی آکادمی هوشمند ICDL"
                >
                  <circle cx="68" cy="68" r="62" fill="#F0F9FF" fillOpacity="0.88" stroke="#0369A1" strokeWidth="3" />
                  <circle cx="68" cy="68" r="55" fill="none" stroke="#0369A1" strokeWidth="1.2" strokeDasharray="3 3" />
                  <circle cx="68" cy="68" r="40" fill="none" stroke="#0284C7" strokeWidth="1.2" />
                  <path d="M68 17 L70 22 L75 22 L71 25 L72.5 30 L68 27 L63.5 30 L65 25 L61 22 L66 22 Z" fill="#D97706" />
                  <rect x="30" y="54" width="76" height="28" rx="6" fill="#0369A1" />
                  <text x="68" y="67" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="800">
                    آکادمی هوشمند
                  </text>
                  <text x="68" y="78" textAnchor="middle" fill="#FDE68A" fontSize="10.5" fontWeight="800">
                    ICDL
                  </text>
                  <text x="68" y="96" textAnchor="middle" fill="#075985" fontSize="7.5" fontWeight="700">
                    تأیید رسمی پایان دوره
                  </text>
                  <text x="68" y="114" textAnchor="middle" fill="#0369A1" fontSize="7" fontWeight="700">
                    ★ استاندارد مهارت‌های هفت‌گانه ★
                  </text>
                </svg>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 text-sm leading-7 text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
          گواهی پایان دوره پس از تکمیل مهارت‌ها و ثبت تأیید در سامانه صادر و قابل چاپ می‌شود. (توجه: این گواهی صرفاً یادبود آموزشی شخصی و خودارزیابی است و گواهی‌نامه رسمی بین‌المللی نیست.)
        </div>
      )}
    </section>
  );

  const renderModuleTable = () => (
    <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
      <h2 className="text-base font-bold text-slate-900 dark:text-white">
        گزارش عددی پیشرفت و نمرات به تفکیک هر هفت مهارت
      </h2>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full border-collapse text-right text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
              <th className="py-2.5 pr-2 font-semibold">مهارت ICDL</th>
              <th className="px-3 py-2.5 font-semibold">تکمیل دروس</th>
              <th className="px-3 py-2.5 font-semibold">بهترین نمره تستی</th>
              <th className="px-3 py-2.5 font-semibold">میانگین تستی</th>
              <th className="px-3 py-2.5 font-semibold">بهترین عملی</th>
              <th className="px-3 py-2.5 font-semibold">آزمونک درس</th>
              <th className="no-print py-2.5 pl-2 font-semibold">اقدام</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {moduleMetrics.map(
              ({ mod, totalLessons, doneLessons, lessonPct, bestMcq, avgMcq, bestPractical, avgLessonQuiz }) => (
                <tr key={mod.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                  <td className="py-3 pr-2 font-semibold text-slate-900 dark:text-white">
                    {toPersianDigits(mod.order)}. {mod.title}
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-24">
                        <ProgressBar percent={lessonPct} />
                      </div>
                      <span className="tabular-nums text-slate-600 dark:text-slate-300">
                        {toPersianDigits(doneLessons)}/{toPersianDigits(totalLessons)} ({toPersianDigits(lessonPct)}٪)
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-3 tabular-nums text-slate-700 dark:text-slate-300">
                    {bestMcq !== null ? `${toPersianDigits(bestMcq)}٪` : '—'}
                  </td>
                  <td className="px-3 py-3 tabular-nums text-slate-700 dark:text-slate-300">
                    {avgMcq !== null ? `${toPersianDigits(avgMcq)}٪` : '—'}
                  </td>
                  <td className="px-3 py-3 tabular-nums text-slate-700 dark:text-slate-300">
                    {bestPractical !== null ? `${toPersianDigits(bestPractical)}٪` : '—'}
                  </td>
                  <td className="px-3 py-3 tabular-nums text-slate-700 dark:text-slate-300">
                    {avgLessonQuiz !== null ? `${toPersianDigits(avgLessonQuiz)}٪` : '—'}
                  </td>
                  <td className="no-print py-3 pl-2">
                    <button
                      type="button"
                      onClick={() => openModule(mod.id)}
                      className="font-medium text-sky-700 hover:underline dark:text-sky-400"
                    >
                      ادامه مطالعه
                    </button>
                  </td>
                </tr>
              )
            )}
          </tbody>
        </table>
      </div>
    </section>
  );

  return (
    <div className="space-y-6">
      {/* Header Profile Card */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-4">
          <ProfileAvatar
            name={activeProfile.name}
            avatarId={activeProfile.avatarId}
            avatarDataUrl={activeProfile.avatarDataUrl}
            size="lg"
          />
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              کارنامه و تحلیل آماری پیشرفت: {activeProfile.name}
            </h1>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>مهارت‌جو</span>
              <span aria-hidden="true">·</span>
              <span>تاریخ عضویت: {formatPersianDate(activeProfile.createdAt)}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">پیشرفت کل دروس: {toPersianDigits(overallLessonPct)}٪</span>
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="no-print inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-800 hover:bg-slate-100 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <Printer className="h-4 w-4" />
          <span>چاپ کارنامه و گواهی</span>
        </button>
      </section>

      {/* Screen Horizontal Pager View */}
      <div className="no-print">
        <HorizontalPager
          pages={REPORT_PAGES}
          currentIndex={pageIdx}
          onChangeIndex={setPageIdx}
          prevLabel="صفحه قبلی گزارش"
          nextLabel="صفحه بعدی گزارش"
        >
          {pageIdx === 0 && (
            <div className="space-y-6">
              <ProgressKPISummary
                overallLessonPct={overallLessonPct}
                totalLessonsDone={totalLessonsDone}
                totalLessonsCount={totalLessonsCount}
                avgExamPct={avgExamPct}
                examCount={timelinePoints.length}
                bestExamPct={bestExamPct}
                completedExercisesCount={learningRecord.completedExerciseIds.length}
                watchedVideosCount={learningRecord.watchedVideoIds.length}
              />
              <ModuleComparisonBarChart
                moduleMetrics={moduleMetrics}
                onOpenModule={openModule}
              />
            </div>
          )}

          {pageIdx === 1 && (
            <div className="space-y-6">
              <ExamTimelineChart
                timelinePoints={timelinePoints}
                onStartMcqExam={() => setActiveSection('mcq-exams')}
              />
              <LevelMasteryBreakdown
                levelStats={levelStats}
                overallLessonPct={overallLessonPct}
                totalLessonsDone={totalLessonsDone}
                totalLessonsCount={totalLessonsCount}
                learningRecord={learningRecord}
              />
            </div>
          )}

          {pageIdx === 2 && (
            <div className="space-y-6">
              {renderModuleTable()}

              {/* Topic Accuracy Chart + Strengths & Weaknesses */}
              {evaluatedTopics.length > 0 && (
                <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    درصد پاسخگویی صحیح به تفکیک سرفصل‌های امتحانی
                  </h2>
                  <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                    {evaluatedTopics
                      .slice()
                      .sort((a, b) => b.pct - a.pct)
                      .map((t) => {
                        const barColor =
                          t.pct >= 75
                            ? 'bg-emerald-600 dark:bg-emerald-500'
                            : t.pct >= 50
                              ? 'bg-amber-500 dark:bg-amber-400'
                              : 'bg-rose-600 dark:bg-rose-500';
                        return (
                          <div key={t.topic} className="space-y-1.5 rounded-lg border border-slate-100 p-3 dark:border-slate-800">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-semibold text-slate-800 dark:text-slate-200">{t.topic}</span>
                              <span className="font-bold tabular-nums text-slate-700 dark:text-slate-300">
                                {toPersianDigits(t.pct)}٪ ({toPersianDigits(t.correct)}/{toPersianDigits(t.total)})
                              </span>
                            </div>
                            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                              <div className={`h-full rounded-full ${barColor}`} style={{ width: `${t.pct}%` }} />
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </section>
              )}

              <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                  <h2 className="flex items-center gap-2 text-sm font-bold text-emerald-800 dark:text-emerald-300">
                    <TrendingUp className="h-4 w-4" />
                    <span>نقاط قوت شناسایی‌شده</span>
                  </h2>
                  {strongTopics.length === 0 ? (
                    <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                      پس از ثبت آزمون‌های چهارگزینه‌ای، مباحثی که بالای ۷۵٪ پاسخ صحیح داده‌اید اینجا نمایش داده می‌شوند.
                    </p>
                  ) : (
                    <div className="mt-3 space-y-2">
                      {strongTopics.map((t) => (
                        <div key={t.topic} className="flex justify-between text-xs">
                          <span className="text-slate-800 dark:text-slate-200">{t.topic}</span>
                          <span className="font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                            {toPersianDigits(t.pct)}٪
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                  <h2 className="flex items-center gap-2 text-sm font-bold text-amber-800 dark:text-amber-300">
                    <TrendingDown className="h-4 w-4" />
                    <span>مباحث نیازمند تمرین بیشتر</span>
                  </h2>
                  {weakTopics.length === 0 ? (
                    <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                      مبحث ضعیفی در سوابق فعلی شما ثبت نشده است.
                    </p>
                  ) : (
                    <div className="mt-3 space-y-2">
                      {weakTopics.map((t) => (
                        <div key={t.topic} className="flex justify-between text-xs">
                          <span className="text-slate-800 dark:text-slate-200">{t.topic}</span>
                          <span className="font-bold tabular-nums text-amber-700 dark:text-amber-400">
                            {toPersianDigits(t.pct)}٪
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            </div>
          )}

          {pageIdx === 3 && (
            <div className="space-y-6">
              {/* Progress Review From Start & Recovery Card */}
              <section className="space-y-3 rounded-xl border border-sky-200 bg-sky-50/50 p-5 dark:border-sky-900/60 dark:bg-sky-950/20">
                <div>
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                    مرور دوباره از اولین درس و بازیابی پیشرفت مهارت‌جو
                  </h2>
                  <p className="mt-1 text-xs leading-6 text-slate-600 dark:text-slate-300">
                    می‌توانید تمامی درس‌ها را بدون پاک کردن سوابق از اولین درس مرور کنید، یا پیش از بازنشانی پیشرفت، یک نسخه پشتیبان خودکار ذخیره کرده و در صورت نیاز دوباره بازیابی کنید.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {firstLesson && (
                    <button
                      type="button"
                      onClick={() => openLesson(firstLesson.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-sky-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-sky-800"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>مرور درس‌ها از اولین درس</span>
                    </button>
                  )}

                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800">
                    <Upload className="h-3.5 w-3.5" />
                    <span>بازیابی پیشرفت از فایل پشتیبان (JSON)</span>
                    <input type="file" accept=".json,application/json" onChange={handleRestoreBackup} className="hidden" />
                  </label>

                  <button
                    type="button"
                    onClick={handleResetWithBackup}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-medium text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200 dark:hover:bg-amber-900/50"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>بازنشانی پیشرفت (با ذخیره پشتیبان خودکار)</span>
                  </button>
                </div>

                {recoveryNotice && (
                  <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">{recoveryNotice}</p>
                )}
              </section>

              {renderCertificateCard()}
            </div>
          )}
        </HorizontalPager>
      </div>

      {/* Print-only Full Report (renders all sections cleanly when user prints report & certificate) */}
      <div className="hidden print:block space-y-6">
        <ProgressKPISummary
          overallLessonPct={overallLessonPct}
          totalLessonsDone={totalLessonsDone}
          totalLessonsCount={totalLessonsCount}
          avgExamPct={avgExamPct}
          examCount={timelinePoints.length}
          bestExamPct={bestExamPct}
          completedExercisesCount={learningRecord.completedExerciseIds.length}
          watchedVideosCount={learningRecord.watchedVideoIds.length}
        />
        {renderModuleTable()}
        {renderCertificateCard()}
      </div>
    </div>
  );
};
