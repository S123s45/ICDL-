import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  CalendarCheck2,
  Cloud,
  Database,
  FileText,
  Globe,
  Monitor,
  Presentation,
  Table2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getCachedLessonIdsFromVault } from '../services/fileVault';
import { calculateStreakDays, loadHundredDayProgress } from '../services/hundredDayPlan';
import { getMergedMcqBank, getMergedWrittenBank, normalizeSkillModuleId } from '../services/storage';
import { DifficultyLevel, SkillModuleId } from '../types/icdl';
import { LEVEL_LABELS, toPersianDigits } from '../utils/assets';
import { ChapterExamModal } from './ChapterExamView';
import { OfflineCachedBadge, ResilientImage } from './CommonUI';
import { HorizontalPager } from './HorizontalPager';

const SHORT_SKILL_META: Record<
  SkillModuleId,
  { shortTitle: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  'computer-essentials': { shortTitle: 'ویندوز و رایانه', Icon: Monitor },
  'online-essentials': { shortTitle: 'اینترنت و ایمیل', Icon: Globe },
  'word-processing': { shortTitle: 'ورد (Word)', Icon: FileText },
  spreadsheets: { shortTitle: 'اکسل (Excel)', Icon: Table2 },
  presentation: { shortTitle: 'پاورپوینت', Icon: Presentation },
  database: { shortTitle: 'اکسس (Access)', Icon: Database },
  'digital-collaboration': { shortTitle: 'همکاری آنلاین و ابر', Icon: Cloud },
};

export const DashboardView: React.FC = () => {
  const { activeProfile, learningRecord, content, openModule, openLesson, setActiveSection } = useApp();

  if (!activeProfile || !learningRecord) return null;

  const lessons = Array.isArray(content?.lessons) ? content.lessons : [];
  const modules = Array.isArray(content?.modules) ? content.modules : [];
  const completedIds = Array.isArray(learningRecord.completedLessonIds)
    ? learningRecord.completedLessonIds
    : [];

  const totalLessons = lessons.length;
  const completedLessons = completedIds.filter((id) =>
    lessons.some((l) => l.id === id)
  ).length;
  const overallProgress = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  const lastLesson =
    lessons.find((l) => l.id === learningRecord.lastVisitedLessonId) ||
    lessons.find((l) => !completedIds.includes(l.id)) ||
    lessons[0];

  const moduleProgressList = modules.map((mod) => {
    const modLessons = lessons.filter((l) => l.moduleId === mod.id);
    const doneCount = modLessons.filter((l) => completedIds.includes(l.id)).length;
    const pct = modLessons.length > 0 ? Math.round((doneCount / modLessons.length) * 100) : 0;
    return { mod, pct };
  });

  return (
    <div className="space-y-2.5 sm:space-y-3">
      {/* Slim Single-Line Welcome Bar */}
      <section className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex min-w-0 items-center gap-1.5">
          <h1 className="truncate text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
            خوش آمدید، {activeProfile.name?.trim() || 'مهارت‌جو'}
          </h1>
          <span className="shrink-0 rounded-md bg-sky-50 px-1.5 py-0.5 text-[11px] font-bold tabular-nums text-sky-800 dark:bg-sky-950/60 dark:text-sky-300">
            {toPersianDigits(overallProgress)}٪
          </span>
        </div>

        {lastLesson && (
          <button
            type="button"
            onClick={() => openLesson(lastLesson.id)}
            className="inline-flex min-h-[30px] shrink-0 items-center gap-1 rounded-lg bg-sky-700 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-sky-800 whitespace-nowrap dark:bg-sky-600 dark:hover:bg-sky-500"
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>ادامه یادگیری</span>
          </button>
        )}
      </section>

      {/* Compact 100-Day Learning Challenge Shortcut Card */}
      {(() => {
        const planState = loadHundredDayProgress(activeProfile.id);
        const streak = calculateStreakDays(planState.completedDates);
        const completedSectionsCount = Object.values(planState.completedKeys).filter(Boolean).length;
        return (
          <button
            type="button"
            onClick={() => setActiveSection('hundred-day-plan')}
            className="flex w-full items-center justify-between gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/75 px-3 py-2 text-right transition hover:border-emerald-400 hover:bg-emerald-50 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:hover:border-emerald-700"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white shadow-sm">
                <CalendarCheck2 className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <div className="truncate text-xs font-extrabold text-emerald-950 dark:text-emerald-100">
                  📅 برنامه و چالش ۱۰۰ روزه یادگیری ICDL
                </div>
                <div className="truncate text-[10px] font-medium text-emerald-800 dark:text-emerald-300">
                  پوشش ۱۰۰٪ کل ۴۲ درس، ۷۰۰ سؤال، ۳۵۰ تمرین و ۳۵۰ آزمون عملی
                  {streak > 0 ? ` · 🔥 ${toPersianDigits(streak)} روز پیاپی` : ''}
                  {completedSectionsCount > 0 ? ` · ${toPersianDigits(completedSectionsCount)} بخش انجام‌شده` : ''}
                </div>
              </div>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-emerald-700 px-2.5 py-1 text-[11px] font-bold text-white">
              <span>ورود</span>
              <ArrowLeft className="h-3 w-3" />
            </span>
          </button>
        );
      })()}

      {/* All 7 ICDL Skills in One Compact 2-Column Grid (No Scrolling) */}
      <section className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
            مهارت‌های هفت‌گانه ICDL
          </h2>
          <button
            type="button"
            onClick={() => setActiveSection('modules')}
            className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-medium text-sky-700 hover:underline whitespace-nowrap shrink-0 dark:text-sky-400"
          >
            <span>سرفصل کامل و آزمون فصلی</span>
            <ArrowLeft className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
          {moduleProgressList.map(({ mod, pct }, idx) => {
            const meta = SHORT_SKILL_META[mod.id] || {
              shortTitle: mod.title,
              Icon: BookOpen,
            };
            const SkillIcon = meta.Icon;
            const isLastOdd = idx === moduleProgressList.length - 1 && moduleProgressList.length % 2 === 1;

            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => openModule(mod.id)}
                className={`flex flex-col justify-between gap-1.5 rounded-xl border border-slate-200 bg-white p-2.5 sm:p-3 text-right transition hover:border-sky-500 hover:bg-sky-50/40 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-500 dark:hover:bg-slate-800/70 ${
                  isLastOdd ? 'col-span-2' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-1.5 w-full">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-700 dark:bg-sky-950/70 dark:text-sky-300">
                      <SkillIcon className="h-3.5 w-3.5" />
                    </span>
                    <span className="truncate text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      مهارت {toPersianDigits(mod.order)}
                    </span>
                  </div>
                  <span className="shrink-0 text-[11px] sm:text-xs font-bold tabular-nums text-sky-700 dark:text-sky-400">
                    {toPersianDigits(pct)}٪
                  </span>
                </div>

                <h3 className="truncate text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                  {meta.shortTitle}
                </h3>

                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-sky-700 transition-all duration-300 dark:bg-sky-500"
                    style={{ width: `${Math.max(0, Math.min(100, pct))}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export const ModulesView: React.FC = () => {
  const { content, learningRecord, openModule, openLesson, setActiveSection } = useApp();
  const [modulePageIdx, setModulePageIdx] = useState(0);
  const [chapterExamModuleId, setChapterExamModuleId] = useState<SkillModuleId | null>(null);
  const [levelTabByModule, setLevelTabByModule] = useState<Record<string, DifficultyLevel>>({});
  const [cachedLessonIds, setCachedLessonIds] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    const sync = () => {
      void getCachedLessonIdsFromVault().then((ids) => setCachedLessonIds(new Set(ids)));
    };
    sync();
    window.addEventListener('icdl-offline-cache-updated', sync);
    return () => window.removeEventListener('icdl-offline-cache-updated', sync);
  }, []);

  if (!learningRecord) return null;

  const pagePages = content.modules.map((m) => ({
    id: m.id,
    label: `مهارت ${toPersianDigits(m.order)}: ${m.softwareName}`,
  }));
  const currentMod = content.modules[Math.min(modulePageIdx, content.modules.length - 1)] || content.modules[0];
  if (!currentMod) return null;

  const activeLvl: DifficultyLevel = levelTabByModule[currentMod.id] || 'beginner';
  const allModLessons = content.lessons
    .filter((l) => l.moduleId === currentMod.id)
    .sort((a, b) => a.order - b.order);
  const levelLessons = allModLessons.filter((l) => l.level === activeLvl);
  const doneCount = allModLessons.filter((l) => learningRecord.completedLessonIds.includes(l.id)).length;
  const pct = allModLessons.length > 0 ? Math.round((doneCount / allModLessons.length) * 100) : 0;
  const mcqCount = getMergedMcqBank(content.mcqQuestions, content.modules).filter(
    (q) => normalizeSkillModuleId(q.moduleId, content.modules) === currentMod.id
  ).length;
  const writtenCount = getMergedWrittenBank(content.writtenQuestions, content.modules).filter(
    (w) => normalizeSkillModuleId(w.moduleId, content.modules) === currentMod.id
  ).length;
  const pracCount = content.practicalTasks.filter((t) => t.moduleId === currentMod.id).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">سرفصل هفت مهارت ICDL</h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            {content.config.frameworkLabel} — هر فصل به سه سطح مبتدی، متوسط و حرفه‌ای تقسیم شده و آزمون جامع پایان فصل دارد.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setActiveSection('final-exam')}
          className="min-h-[40px] rounded-xl bg-sky-700 px-4 py-2 text-xs font-medium text-white hover:bg-sky-800 whitespace-nowrap shrink-0 dark:bg-sky-600 dark:hover:bg-sky-500"
        >
          آزمون جامع نهایی ۷ مهارت
        </button>
      </div>

      <HorizontalPager
        pages={pagePages}
        currentIndex={modulePageIdx}
        onChangeIndex={setModulePageIdx}
        prevLabel="فصل قبلی"
        nextLabel="فصل بعدی"
      >
        <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <ResilientImage
                imageKey={currentMod.imageKey}
                alt={currentMod.title}
                className="h-48 w-full object-cover lg:h-full"
              />
            </div>

            <div className="p-5 sm:p-6 space-y-4 lg:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>
                  مهارت {toPersianDigits(currentMod.order)} · {currentMod.softwareName}
                </span>
                <span className="font-semibold tabular-nums text-sky-700 dark:text-sky-400">
                  پیشرفت فصل: {toPersianDigits(pct)}٪ ({toPersianDigits(doneCount)} از {toPersianDigits(allModLessons.length)})
                </span>
              </div>

              <div>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">{currentMod.title}</h2>
                <p className="mt-1.5 text-xs sm:text-sm leading-6 text-slate-600 dark:text-slate-300">
                  {currentMod.summary}
                </p>
              </div>

              {/* 3-level split tabs: مبتدی / متوسط / حرفه‌ای */}
              <div className="grid grid-cols-3 gap-2 pt-1">
                {(['beginner', 'intermediate', 'advanced'] as DifficultyLevel[]).map((lvl) => {
                  const lvlCount = allModLessons.filter((l) => l.level === lvl).length;
                  const active = activeLvl === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setLevelTabByModule((prev) => ({ ...prev, [currentMod.id]: lvl }))}
                      className={`min-h-[42px] rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                        active
                          ? 'bg-sky-700 text-white border-sky-700'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      سطح {LEVEL_LABELS[lvl]} ({toPersianDigits(lvlCount)})
                    </button>
                  );
                })}
              </div>

              {/* Lessons for selected level */}
              <div className="space-y-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                {levelLessons.length === 0 ? (
                  <p className="text-xs text-slate-500 py-2">
                    در این سطح هنوز درسی ثبت نشده است.
                  </p>
                ) : (
                  levelLessons.map((lesson) => {
                    const isDone = learningRecord.completedLessonIds.includes(lesson.id);
                    const isCached = cachedLessonIds.has(lesson.id);
                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        onClick={() => openLesson(lesson.id)}
                        className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 px-3.5 py-3 text-right transition hover:border-sky-500"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white truncate">
                              {toPersianDigits(lesson.order)}. {lesson.title}
                            </span>
                            {isCached && <OfflineCachedBadge />}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            زمان مطالعه: {toPersianDigits(lesson.durationMinutes)} دقیقه · شامل تصویر، ویدیو، تمرین و آزمونک
                          </div>
                        </div>
                        <span
                          className={`shrink-0 text-xs font-semibold ${
                            isDone ? 'text-emerald-600 dark:text-emerald-400' : 'text-sky-700 dark:text-sky-400'
                          }`}
                        >
                          {isDone ? 'تکمیل‌شده ✓' : 'مطالعه درس'}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>

              {/* Chapter Actions: Enter Module + Chapter Comprehensive Exam */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {toPersianDigits(mcqCount)} سوال تستی · {toPersianDigits(writtenCount)} سوال تشریحی ·{' '}
                  {toPersianDigits(pracCount)} آزمون عملی
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setChapterExamModuleId(currentMod.id)}
                    className="min-h-[42px] rounded-xl bg-amber-600 hover:bg-amber-700 px-3.5 py-2 text-xs font-semibold text-white inline-flex items-center gap-1.5"
                  >
                    <Award className="w-4 h-4" />
                    <span>آزمون جامع این فصل (با پاسخ‌نامه)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openModule(currentMod.id)}
                    className="min-h-[42px] rounded-xl bg-sky-700 hover:bg-sky-800 px-3.5 py-2 text-xs font-semibold text-white"
                  >
                    ورود به درس‌های فصل
                  </button>
                </div>
              </div>
            </div>
          </div>
        </article>
      </HorizontalPager>

      {chapterExamModuleId && (
        <ChapterExamModal moduleId={chapterExamModuleId} onClose={() => setChapterExamModuleId(null)} />
      )}
    </div>
  );
};
