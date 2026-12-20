import React, { useMemo, useState } from 'react';
import { Award, BarChart3, ClipboardCheck, Layers, LineChart as LineChartIcon } from 'lucide-react';
import { SkillModule, UserLearningRecord } from '../types/icdl';
import { formatPersianDate, LEVEL_LABELS, toPersianDigits } from '../utils/assets';

export interface ModuleStatRow {
  mod: SkillModule;
  totalLessons: number;
  doneLessons: number;
  lessonPct: number;
  bestMcq: number | null;
  avgMcq: number | null;
  mcqCount: number;
  bestPractical: number | null;
  bestWritten: number | null;
  avgLessonQuiz: number | null;
}

export interface ExamTimelinePoint {
  id: string;
  submittedAt: string;
  kind: 'mcq' | 'written' | 'practical' | 'final';
  kindLabel: string;
  title: string;
  scorePercent: number;
  detailText: string;
}

export interface LevelProgressStat {
  level: 'beginner' | 'intermediate' | 'advanced';
  label: string;
  done: number;
  total: number;
  pct: number;
}

interface ProgressChartsProps {
  moduleMetrics: ModuleStatRow[];
  levelStats: LevelProgressStat[];
  timelinePoints: ExamTimelinePoint[];
  overallLessonPct: number;
  totalLessonsDone: number;
  totalLessonsCount: number;
  completedExercisesCount: number;
  totalExercisesCount: number;
  watchedVideosCount: number;
  totalVideosCount: number;
  avgLessonQuizPct: number | null;
  onStartMcqExam: () => void;
  onOpenModule: (moduleId: SkillModule['id']) => void;
}

export const ProgressKPISummary: React.FC<{
  overallLessonPct: number;
  totalLessonsDone: number;
  totalLessonsCount: number;
  avgExamPct: number | null;
  examCount: number;
  bestExamPct: number | null;
  completedExercisesCount: number;
  watchedVideosCount: number;
}> = ({
  overallLessonPct,
  totalLessonsDone,
  totalLessonsCount,
  avgExamPct,
  examCount,
  bestExamPct,
  completedExercisesCount,
  watchedVideosCount,
}) => {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>نرخ تکمیل کل دروس</span>
          <Layers className="h-4 w-4 text-sky-700 dark:text-sky-400" />
        </div>
        <div className="mt-2 text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">
          {toPersianDigits(overallLessonPct)}٪
        </div>
        <div className="mt-1 text-xs tabular-nums text-slate-500 dark:text-slate-400">
          {toPersianDigits(totalLessonsDone)} از {toPersianDigits(totalLessonsCount)} درس تکمیل‌شده
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>میانگین نمرات آزمون‌ها</span>
          <BarChart3 className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
        </div>
        <div className="mt-2 text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">
          {avgExamPct !== null ? `${toPersianDigits(avgExamPct)}٪` : '—'}
        </div>
        <div className="mt-1 text-xs tabular-nums text-slate-500 dark:text-slate-400">
          {examCount > 0 ? `بر اساس ${toPersianDigits(examCount)} آزمون ثبت‌شده` : 'هنوز آزمونی ثبت نشده است'}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>بالاترین نمره کسب‌شده</span>
          <Award className="h-4 w-4 text-amber-600 dark:text-amber-400" />
        </div>
        <div className="mt-2 text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">
          {bestExamPct !== null ? `${toPersianDigits(bestExamPct)}٪` : '—'}
        </div>
        <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          حد نصاب قبولی استاندارد: {toPersianDigits(70)}٪
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>تمرین عملی و ویدیوها</span>
          <ClipboardCheck className="h-4 w-4 text-indigo-700 dark:text-indigo-400" />
        </div>
        <div className="mt-2 text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">
          {toPersianDigits(completedExercisesCount + watchedVideosCount)} مورد
        </div>
        <div className="mt-1 text-xs tabular-nums text-slate-500 dark:text-slate-400">
          {toPersianDigits(completedExercisesCount)} تمرین تکمیل · {toPersianDigits(watchedVideosCount)} ویدیو دیده‌شده
        </div>
      </div>
    </div>
  );
};

export const ModuleComparisonBarChart: React.FC<{
  moduleMetrics: ModuleStatRow[];
  onOpenModule: (moduleId: SkillModule['id']) => void;
}> = ({ moduleMetrics, onOpenModule }) => {
  const [metricFilter, setMetricFilter] = useState<'all' | 'lessons' | 'exams'>('all');
  const [selectedModId, setSelectedModId] = useState<string>(moduleMetrics[0]?.mod.id || '');

  const selectedRow =
    moduleMetrics.find((m) => m.mod.id === selectedModId) || moduleMetrics[0];

  const chartHeight = 220;
  const topPad = 18;
  const bottomPad = 42;
  const plotHeight = chartHeight - topPad - bottomPad;
  const svgWidth = 700;
  const leftPad = 42;
  const rightPad = 16;
  const plotWidth = svgWidth - leftPad - rightPad;
  const groupWidth = plotWidth / Math.max(1, moduleMetrics.length);

  const yForPct = (pct: number) => topPad + plotHeight * (1 - Math.max(0, Math.min(100, pct)) / 100);
  const ticks = [0, 25, 50, 75, 100];

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            نمودار مقایسه‌ای ۷ مهارت (تکمیل دروس و نمرات آزمون‌ها)
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            برای مشاهده جزئیات دقیق هر مهارت، روی ستون‌های همان مهارت در نمودار کلیک کنید.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-950">
          {(
            [
              { id: 'all', label: 'همه شاخص‌ها' },
              { id: 'lessons', label: 'تکمیل دروس' },
              { id: 'exams', label: 'نمرات آزمون‌ها' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setMetricFilter(f.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition ${
                metricFilter === f.id
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="mt-4 flex flex-wrap items-center gap-5 text-xs text-slate-600 dark:text-slate-300">
        {(metricFilter === 'all' || metricFilter === 'lessons') && (
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-xs bg-sky-700 dark:bg-sky-500" />
            <span>درصد تکمیل دروس</span>
          </div>
        )}
        {(metricFilter === 'all' || metricFilter === 'exams') && (
          <>
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-xs bg-emerald-600 dark:bg-emerald-500" />
              <span>بهترین نمره تستی</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-xs bg-amber-500 dark:bg-amber-400" />
              <span>بهترین نمره عملی / تشریحی</span>
            </div>
          </>
        )}
        <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
          <span className="inline-block w-4 border-t-2 border-dashed border-rose-500" />
          <span>حد نصاب قبولی ({toPersianDigits(70)}٪)</span>
        </div>
      </div>

      {/* Grouped Bar Chart SVG */}
      <div className="mt-4 overflow-x-auto">
        <div dir="ltr" className="min-w-[540px]">
          <svg
            viewBox={`0 0 ${svgWidth} ${chartHeight}`}
            className="h-auto w-full select-none"
            role="img"
            aria-label="نمودار ستونی مقایسه پیشرفت دروس و نمرات آزمون در هفت مهارت"
          >
            {/* Horizontal grid lines */}
            {ticks.map((t) => {
              const y = yForPct(t);
              return (
                <g key={t}>
                  <line
                    x1={leftPad}
                    y1={y}
                    x2={svgWidth - rightPad}
                    y2={y}
                    className="stroke-slate-200 dark:stroke-slate-800"
                    strokeDasharray={t === 0 ? undefined : '3 3'}
                    strokeWidth="1"
                  />
                  <text
                    x={leftPad - 6}
                    y={y + 4}
                    textAnchor="end"
                    className="fill-slate-400 dark:fill-slate-500 text-[10px]"
                  >
                    {toPersianDigits(t)}٪
                  </text>
                </g>
              );
            })}

            {/* Passing threshold 70% */}
            <line
              x1={leftPad}
              y1={yForPct(70)}
              x2={svgWidth - rightPad}
              y2={yForPct(70)}
              stroke="#EF4444"
              strokeWidth="1.2"
              strokeDasharray="5 4"
              opacity="0.7"
            />

            {/* Module groups (RTL visual order: right-to-left or 1..7) */}
            {moduleMetrics.map((row, idx) => {
              const groupX = leftPad + (moduleMetrics.length - 1 - idx) * groupWidth;
              const isSelected = selectedRow?.mod.id === row.mod.id;

              const practOrWritten =
                row.bestPractical !== null && row.bestWritten !== null
                  ? Math.max(row.bestPractical, row.bestWritten)
                  : row.bestPractical ?? row.bestWritten;

              const bars: { key: string; value: number; colorClass: string; hasData: boolean }[] = [];
              if (metricFilter === 'all' || metricFilter === 'lessons') {
                bars.push({
                  key: 'lesson',
                  value: row.lessonPct,
                  colorClass: 'fill-sky-700 dark:fill-sky-500',
                  hasData: true,
                });
              }
              if (metricFilter === 'all' || metricFilter === 'exams') {
                bars.push({
                  key: 'mcq',
                  value: row.bestMcq ?? 0,
                  colorClass: 'fill-emerald-600 dark:fill-emerald-500',
                  hasData: row.bestMcq !== null,
                });
                bars.push({
                  key: 'pract',
                  value: practOrWritten ?? 0,
                  colorClass: 'fill-amber-500 dark:fill-amber-400',
                  hasData: practOrWritten !== null,
                });
              }

              const barW = Math.min(18, Math.max(10, (groupWidth - 20) / Math.max(1, bars.length)));
              const totalBarsW = bars.length * barW + (bars.length - 1) * 3;
              const startX = groupX + (groupWidth - totalBarsW) / 2;

              return (
                <g
                  key={row.mod.id}
                  onClick={() => setSelectedModId(row.mod.id)}
                  className="cursor-pointer"
                >
                  {isSelected && (
                    <rect
                      x={groupX + 3}
                      y={topPad - 6}
                      width={groupWidth - 6}
                      height={plotHeight + bottomPad - 2}
                      rx="8"
                      className="fill-sky-50/70 dark:fill-sky-950/30"
                    />
                  )}

                  {bars.map((b, bIdx) => {
                    const bx = startX + bIdx * (barW + 3);
                    const bh = Math.max(b.hasData && b.value > 0 ? 4 : 0, (b.value / 100) * plotHeight);
                    const by = yForPct(0) - bh;
                    return (
                      <g key={b.key}>
                        {!b.hasData && (
                          <rect
                            x={bx}
                            y={yForPct(0) - 3}
                            width={barW}
                            height={3}
                            rx="1.5"
                            className="fill-slate-200 dark:fill-slate-800"
                          />
                        )}
                        {b.hasData && (
                          <rect
                            x={bx}
                            y={by}
                            width={barW}
                            height={bh}
                            rx="3"
                            className={`${b.colorClass} transition-opacity hover:opacity-85`}
                          />
                        )}
                      </g>
                    );
                  })}

                  <text
                    x={groupX + groupWidth / 2}
                    y={chartHeight - 20}
                    textAnchor="middle"
                    className={`text-[10.5px] font-semibold ${
                      isSelected
                        ? 'fill-sky-800 dark:fill-sky-300'
                        : 'fill-slate-600 dark:fill-slate-400'
                    }`}
                  >
                    {row.mod.softwareName}
                  </text>
                  <text
                    x={groupX + groupWidth / 2}
                    y={chartHeight - 7}
                    textAnchor="middle"
                    className="fill-slate-400 dark:fill-slate-500 text-[9.5px]"
                  >
                    مهارت {toPersianDigits(row.mod.order)}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Selected Module Detailed Readout */}
      {selectedRow && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs dark:border-slate-800 dark:bg-slate-950/60">
          <div className="space-y-1">
            <div className="font-bold text-slate-900 dark:text-white">
              مهارت {toPersianDigits(selectedRow.mod.order)}: {selectedRow.mod.title}
            </div>
            <div className="flex flex-wrap items-center gap-3 tabular-nums text-slate-600 dark:text-slate-300">
              <span>
                تکمیل دروس:{' '}
                <strong className="text-sky-700 dark:text-sky-400">
                  {toPersianDigits(selectedRow.doneLessons)}/{toPersianDigits(selectedRow.totalLessons)} (
                  {toPersianDigits(selectedRow.lessonPct)}٪)
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                بهترین آزمون تستی:{' '}
                <strong className="text-emerald-700 dark:text-emerald-400">
                  {selectedRow.bestMcq !== null ? `${toPersianDigits(selectedRow.bestMcq)}٪` : 'ثبت نشده'}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                آزمون عملی:{' '}
                <strong className="text-amber-700 dark:text-amber-400">
                  {selectedRow.bestPractical !== null
                    ? `${toPersianDigits(selectedRow.bestPractical)}٪`
                    : 'ثبت نشده'}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                میانگین آزمونک درس:{' '}
                <strong>
                  {selectedRow.avgLessonQuiz !== null
                    ? `${toPersianDigits(selectedRow.avgLessonQuiz)}٪`
                    : '—'}
                </strong>
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onOpenModule(selectedRow.mod.id)}
            className="rounded-lg bg-sky-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-sky-800 whitespace-nowrap shrink-0"
          >
            مطالعه یا مرور این مهارت
          </button>
        </div>
      )}
    </section>
  );
};

export const ExamTimelineChart: React.FC<{
  timelinePoints: ExamTimelinePoint[];
  onStartMcqExam: () => void;
}> = ({ timelinePoints, onStartMcqExam }) => {
  const [filterKind, setFilterKind] = useState<'all' | 'mcq' | 'written_practical' | 'final'>('all');
  const [selectedPointId, setSelectedPointId] = useState<string>('');

  const filtered = useMemo(() => {
    return timelinePoints.filter((p) => {
      if (filterKind === 'mcq') return p.kind === 'mcq';
      if (filterKind === 'written_practical') return p.kind === 'written' || p.kind === 'practical';
      if (filterKind === 'final') return p.kind === 'final';
      return true;
    });
  }, [timelinePoints, filterKind]);

  const activePoint =
    filtered.find((p) => p.id === selectedPointId) || filtered[filtered.length - 1] || null;

  const svgWidth = 680;
  const chartHeight = 200;
  const leftPad = 42;
  const rightPad = 24;
  const topPad = 18;
  const bottomPad = 32;
  const plotW = svgWidth - leftPad - rightPad;
  const plotH = chartHeight - topPad - bottomPad;

  const yForPct = (pct: number) => topPad + plotH * (1 - Math.max(0, Math.min(100, pct)) / 100);
  const xForIdx = (idx: number, total: number) =>
    total <= 1 ? leftPad + plotW / 2 : leftPad + (idx / (total - 1)) * plotW;

  const linePath =
    filtered.length > 1
      ? filtered
          .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xForIdx(i, filtered.length)} ${yForPct(p.scorePercent)}`)
          .join(' ')
      : '';

  const areaPath =
    filtered.length > 1
      ? `${linePath} L ${xForIdx(filtered.length - 1, filtered.length)} ${yForPct(0)} L ${xForIdx(0, filtered.length)} ${yForPct(0)} Z`
      : '';

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div>
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
            <LineChartIcon className="h-4 w-4 text-sky-700 dark:text-sky-400" />
            <span>روند تغییر نمرات آزمون‌ها در طول زمان</span>
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            نمایش سیر پیشرفت واقعی شما در آزمون‌های چهارگزینه‌ای، تشریحی، عملی و آزمون جامع نهایی
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-950">
          {(
            [
              { id: 'all', label: 'همه آزمون‌ها' },
              { id: 'mcq', label: 'چهارگزینه‌ای' },
              { id: 'written_practical', label: 'عملی و تشریحی' },
              { id: 'final', label: 'آزمون جامع' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilterKind(f.id)}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition ${
                filterKind === f.id
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-5 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center dark:border-slate-700 dark:bg-slate-950/50">
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            هنوز نمره‌ای در این دسته‌بندی ثبت نشده است
          </p>
          <p className="mt-1 max-w-md text-xs leading-6 text-slate-500 dark:text-slate-400">
            پس از شرکت در اولین آزمون، نمودار روند پیشرفت نمرات به‌صورت خودکار اینجا رسم می‌شود تا رشد یادگیری خود را دنبال کنید.
          </p>
          <button
            type="button"
            onClick={onStartMcqExam}
            className="mt-4 rounded-lg bg-sky-700 px-4 py-2 text-xs font-medium text-white hover:bg-sky-800"
          >
            شروع آزمون چهارگزینه‌ای
          </button>
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          <div className="overflow-x-auto">
            <div dir="ltr" className="min-w-[500px]">
              <svg
                viewBox={`0 0 ${svgWidth} ${chartHeight}`}
                className="h-auto w-full select-none"
                role="img"
                aria-label="نمودار خطی روند نمرات آزمون‌ها"
              >
                <defs>
                  <linearGradient id="scoreAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0284C7" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#0284C7" stopOpacity="0.02" />
                  </linearGradient>
                </defs>

                {[0, 25, 50, 75, 100].map((t) => {
                  const y = yForPct(t);
                  return (
                    <g key={t}>
                      <line
                        x1={leftPad}
                        y1={y}
                        x2={svgWidth - rightPad}
                        y2={y}
                        className="stroke-slate-200 dark:stroke-slate-800"
                        strokeDasharray={t === 0 ? undefined : '3 3'}
                      />
                      <text
                        x={leftPad - 6}
                        y={y + 4}
                        textAnchor="end"
                        className="fill-slate-400 dark:fill-slate-500 text-[10px]"
                      >
                        {toPersianDigits(t)}٪
                      </text>
                    </g>
                  );
                })}

                <line
                  x1={leftPad}
                  y1={yForPct(70)}
                  x2={svgWidth - rightPad}
                  y2={yForPct(70)}
                  stroke="#10B981"
                  strokeWidth="1.2"
                  strokeDasharray="4 4"
                  opacity="0.7"
                />

                {areaPath && <path d={areaPath} fill="url(#scoreAreaGrad)" />}
                {linePath && (
                  <path
                    d={linePath}
                    fill="none"
                    stroke="#0369A1"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}

                {filtered.map((pt, idx) => {
                  const cx = xForIdx(idx, filtered.length);
                  const cy = yForPct(pt.scorePercent);
                  const selected = activePoint?.id === pt.id;
                  const pointColor =
                    pt.scorePercent >= 70
                      ? '#059669'
                      : pt.scorePercent >= 50
                        ? '#D97706'
                        : '#E11D48';
                  return (
                    <g
                      key={pt.id}
                      onClick={() => setSelectedPointId(pt.id)}
                      className="cursor-pointer"
                    >
                      {selected && (
                        <circle
                          cx={cx}
                          cy={cy}
                          r="10"
                          fill={pointColor}
                          opacity="0.18"
                        />
                      )}
                      <circle
                        cx={cx}
                        cy={cy}
                        r={selected ? 6 : 4.5}
                        fill={pointColor}
                        stroke="#FFFFFF"
                        strokeWidth="2"
                      />
                      <text
                        x={cx}
                        y={Math.max(12, cy - 9)}
                        textAnchor="middle"
                        className="fill-slate-700 dark:fill-slate-200 text-[10px] font-bold"
                      >
                        {toPersianDigits(pt.scorePercent)}٪
                      </text>
                      <text
                        x={cx}
                        y={chartHeight - 10}
                        textAnchor="middle"
                        className="fill-slate-400 dark:fill-slate-500 text-[9.5px]"
                      >
                        آزمون {toPersianDigits(idx + 1)}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {activePoint && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-xs dark:border-slate-800 dark:bg-slate-950/60">
              <div>
                <span className="font-bold text-slate-900 dark:text-white">{activePoint.title}</span>
                <span className="mx-2 text-slate-400">·</span>
                <span className="text-slate-600 dark:text-slate-300">{activePoint.kindLabel}</span>
                <span className="mx-2 text-slate-400">·</span>
                <span className="text-slate-500 dark:text-slate-400">
                  {formatPersianDate(activePoint.submittedAt)}
                </span>
              </div>
              <div className="font-bold tabular-nums text-sky-700 dark:text-sky-400">
                نمره: {toPersianDigits(activePoint.scorePercent)}٪ ({activePoint.detailText})
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};

export const LevelMasteryBreakdown: React.FC<{
  levelStats: LevelProgressStat[];
  overallLessonPct: number;
  totalLessonsDone: number;
  totalLessonsCount: number;
  learningRecord: UserLearningRecord;
}> = ({ levelStats, overallLessonPct, totalLessonsDone, totalLessonsCount, learningRecord }) => {
  const quizScores = Object.values(learningRecord.lessonQuizScores || {});
  const highCount = quizScores.filter((s) => s >= 80).length;
  const midCount = quizScores.filter((s) => s >= 50 && s < 80).length;
  const lowCount = quizScores.filter((s) => s < 50).length;
  const totalQuizzes = quizScores.length;

  const r = 46;
  const circumference = 2 * Math.PI * r;
  const dashOffset = circumference * (1 - Math.max(0, Math.min(100, overallLessonPct)) / 100);

  return (
    <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Donut + 3-Level Bars */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-7">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          درصد تکمیل دروس به تفکیک سطوح (مبتدی، متوسط، حرفه‌ای)
        </h2>

        <div className="mt-5 flex flex-col items-center gap-6 sm:flex-row">
          {/* SVG Donut Ring */}
          <div className="relative flex h-32 w-32 shrink-0 items-center justify-center">
            <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
              <circle
                cx="60"
                cy="60"
                r={r}
                fill="none"
                strokeWidth="12"
                className="stroke-slate-200 dark:stroke-slate-800"
              />
              <circle
                cx="60"
                cy="60"
                r={r}
                fill="none"
                strokeWidth="12"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                strokeLinecap="round"
                className="stroke-sky-700 dark:stroke-sky-500 transition-all duration-500"
              />
            </svg>
            <div className="absolute text-center">
              <div className="text-xl font-extrabold tabular-nums text-slate-900 dark:text-white">
                {toPersianDigits(overallLessonPct)}٪
              </div>
              <div className="text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                {toPersianDigits(totalLessonsDone)}/{toPersianDigits(totalLessonsCount)} درس
              </div>
            </div>
          </div>

          {/* 3-Level Horizontal Bars */}
          <div className="w-full flex-1 space-y-4">
            {levelStats.map((st) => {
              const barColor =
                st.level === 'beginner'
                  ? 'bg-emerald-600 dark:bg-emerald-500'
                  : st.level === 'intermediate'
                    ? 'bg-sky-700 dark:bg-sky-500'
                    : 'bg-indigo-700 dark:bg-indigo-500';
              return (
                <div key={st.level} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      سطح {LEVEL_LABELS[st.level]}
                    </span>
                    <span className="tabular-nums text-slate-600 dark:text-slate-300">
                      {toPersianDigits(st.done)} از {toPersianDigits(st.total)} درس ({toPersianDigits(st.pct)}٪)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                      style={{ width: `${st.pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Lesson Mini-Quiz Performance Distribution */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          تحلیل نمرات آزمونک‌های پایان درس
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          توزیع عملکرد شما در ارزیابی سریع انتهای هر درس
        </p>

        {totalQuizzes === 0 ? (
          <div className="mt-5 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-5 text-center text-xs leading-6 text-slate-500 dark:border-slate-700 dark:bg-slate-950/50 dark:text-slate-400">
            هنوز آزمونک پایان درسی ثبت نشده است. با اتمام هر درس و پاسخ به سوالات آن، آمار تسلط شما اینجا نمایش داده می‌شود.
          </div>
        ) : (
          <div className="mt-5 space-y-3.5 text-xs">
            {[
              {
                label: 'تسلط بالا (۸۰٪ تا ۱۰۰٪)',
                count: highCount,
                color: 'bg-emerald-600 dark:bg-emerald-500',
                textClass: 'text-emerald-700 dark:text-emerald-400',
              },
              {
                label: 'تسلط متوسط (۵۰٪ تا ۷۹٪)',
                count: midCount,
                color: 'bg-amber-500 dark:bg-amber-400',
                textClass: 'text-amber-700 dark:text-amber-400',
              },
              {
                label: 'نیاز به مرور مجدد (کمتر از ۵۰٪)',
                count: lowCount,
                color: 'bg-rose-600 dark:bg-rose-500',
                textClass: 'text-rose-700 dark:text-rose-400',
              },
            ].map((band) => {
              const bandPct = Math.round((band.count / Math.max(1, totalQuizzes)) * 100);
              return (
                <div key={band.label} className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-slate-700 dark:text-slate-300">{band.label}</span>
                    <span className={`font-bold tabular-nums ${band.textClass}`}>
                      {toPersianDigits(band.count)} درس ({toPersianDigits(bandPct)}٪)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full ${band.color}`}
                      style={{ width: `${bandPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
