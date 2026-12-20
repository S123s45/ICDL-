import React, { useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  FileSpreadsheet,
  GraduationCap,
  Keyboard,
  MessageSquarePlus,
  PlayCircle,
  Wrench,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DifficultyLevel, SkillModuleId } from '../types/icdl';
import { LEVEL_LABELS, toPersianDigits } from '../utils/assets';
import { ChapterExamModal } from './ChapterExamView';
import { ProgressBar, ResilientImage } from './CommonUI';
import { HorizontalPager } from './HorizontalPager';

export const DashboardView: React.FC = () => {
  const { activeProfile, learningRecord, content, openModule, openLesson, setActiveSection } = useApp();
  const [skillPage, setSkillPage] = useState(0);

  if (!activeProfile || !learningRecord) return null;

  const totalLessons = content.lessons.length;
  const completedLessons = learningRecord.completedLessonIds.filter((id) =>
    content.lessons.some((l) => l.id === id)
  ).length;
  const overallProgress = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  const avgMcqScore =
    learningRecord.mcqAttempts.length > 0
      ? Math.round(
          learningRecord.mcqAttempts.reduce((sum, a) => sum + a.scorePercent, 0) /
            learningRecord.mcqAttempts.length
        )
      : null;

  const lastLesson =
    content.lessons.find((l) => l.id === learningRecord.lastVisitedLessonId) ||
    content.lessons.find((l) => !learningRecord.completedLessonIds.includes(l.id)) ||
    content.lessons[0];

  const moduleProgressList = content.modules.map((mod) => {
    const modLessons = content.lessons.filter((l) => l.moduleId === mod.id);
    const doneCount = modLessons.filter((l) => learningRecord.completedLessonIds.includes(l.id)).length;
    const pct = modLessons.length > 0 ? Math.round((doneCount / modLessons.length) * 100) : 0;
    return { mod, total: modLessons.length, done: doneCount, pct };
  });

  // Paginate skill cards horizontally (4 per page -> 2 crisp horizontal pages)
  const pageSize = 4;
  const totalSkillPages = Math.max(1, Math.ceil(moduleProgressList.length / pageSize));
  const safeSkillPage = Math.min(skillPage, totalSkillPages - 1);
  const visibleSkills = moduleProgressList.slice(safeSkillPage * pageSize, (safeSkillPage + 1) * pageSize);

  // Identify weak topics from MCQ attempts
  const topicStats: Record<string, { correct: number; total: number }> = {};
  learningRecord.mcqAttempts.forEach((att) => {
    Object.entries(att.topicBreakdown).forEach(([topic, stat]) => {
      if (!topicStats[topic]) topicStats[topic] = { correct: 0, total: 0 };
      topicStats[topic].correct += stat.correct;
      topicStats[topic].total += stat.total;
    });
  });
  const weakTopics = Object.entries(topicStats)
    .map(([topic, s]) => ({ topic, pct: Math.round((s.correct / Math.max(1, s.total)) * 100) }))
    .filter((t) => t.pct < 75)
    .sort((a, b) => a.pct - b.pct)
    .slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Hero Split */}
      <section className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-7">
          <div>
            <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
              {content.config.frameworkLabel} · پنل دانشجو
            </p>
            <h1 className="mt-1.5 text-xl font-bold leading-snug text-slate-900 text-balance dark:text-white sm:text-2xl">
              خوش آمدید، {activeProfile.name}
            </h1>
            <p className="mt-2.5 max-w-2xl text-xs sm:text-sm leading-7 text-slate-600 dark:text-slate-300">
              آموزش ساده و قدم‌به‌قدم هفت مهارت رایانه از صفر مطلق تا سطح حرفه‌ای. تمام بخش‌ها از منوی همبرگری بالا قابل دسترسی است و می‌توانید بدون نیاز به اینترنت مطالعه کنید.
            </p>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-slate-200 pt-4 dark:border-slate-800">
            {lastLesson && (
              <button
                type="button"
                onClick={() => openLesson(lastLesson.id)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-sky-700 px-4 py-2 text-xs sm:text-sm font-medium text-white transition hover:bg-sky-800 whitespace-nowrap shrink-0 dark:bg-sky-600 dark:hover:bg-sky-500"
              >
                <BookOpen className="h-4 w-4" />
                <span>ادامه یادگیری: {lastLesson.title.slice(0, 28)}...</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setActiveSection('shortcuts')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs sm:text-sm font-medium text-slate-800 transition hover:bg-slate-100 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
            >
              <Keyboard className="h-4 w-4 text-sky-700 dark:text-sky-400" />
              <span>میانبرهای کیبورد</span>
            </button>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
          <ResilientImage
            imageKey="workspace"
            alt="میز مطالعه دیجیتال آکادمی خانگی ICDL"
            className="h-48 w-full object-cover lg:h-full"
          />
        </div>
      </section>

      {/* 4-column KPI strip */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500 dark:text-slate-400">پیشرفت کل دوره</div>
          <div className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {toPersianDigits(overallProgress)}٪
          </div>
          <div className="mt-2">
            <ProgressBar percent={overallProgress} label="پیشرفت کل دوره" />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500 dark:text-slate-400">درس‌های تکمیل‌شده</div>
          <div className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {toPersianDigits(completedLessons)} از {toPersianDigits(totalLessons)}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">در ۷ مهارت مستقل</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500 dark:text-slate-400">میانگین آزمون‌های تستی</div>
          <div className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {avgMcqScore !== null ? `${toPersianDigits(avgMcqScore)}٪` : 'ثبت نشده'}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {toPersianDigits(learningRecord.mcqAttempts.length)} آزمون انجام‌شده
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500 dark:text-slate-400">تمرین و آزمون عملی</div>
          <div className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {toPersianDigits(learningRecord.practicalSubmissions.length)} ارسال
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {toPersianDigits(learningRecord.completedExerciseIds.length)} تمرین تکمیل‌شده
          </div>
        </div>
      </section>

      {/* 7 Skills Horizontal Pager */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">مهارت‌های هفت‌گانه ICDL</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              صفحات را به‌صورت افقی ورق بزنید و وارد درس‌های مبتدی، متوسط و حرفه‌ای شوید.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveSection('modules')}
            className="inline-flex items-center gap-1 text-xs font-medium text-sky-700 hover:underline whitespace-nowrap shrink-0 dark:text-sky-400"
          >
            <span>سرفصل کامل و آزمون فصلی</span>
            <ArrowLeft className="h-3.5 w-3.5" />
          </button>
        </div>

        <HorizontalPager
          pages={[
            { id: 'skills-1', label: 'مهارت‌های ۱ تا ۴' },
            { id: 'skills-2', label: 'مهارت‌های ۵ تا ۷' },
          ]}
          currentIndex={safeSkillPage}
          onChangeIndex={setSkillPage}
          prevLabel="مهارت‌های قبلی"
          nextLabel="مهارت‌های بعدی"
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {visibleSkills.map(({ mod, total, done, pct }) => (
              <button
                key={mod.id}
                type="button"
                onClick={() => openModule(mod.id)}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 text-right transition hover:border-sky-500 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-500"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>
                      مهارت {toPersianDigits(mod.order)} · {mod.softwareName}
                    </span>
                    <span className="font-semibold tabular-nums text-slate-700 dark:text-slate-300">
                      {toPersianDigits(pct)}٪
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-base font-bold text-slate-900 dark:text-white">{mod.title}</h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-6 text-slate-600 dark:text-slate-400">
                    {mod.summary}
                  </p>
                </div>
                <div className="mt-3 space-y-1.5">
                  <ProgressBar percent={pct} />
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>
                      {toPersianDigits(done)} از {toPersianDigits(total)} درس
                    </span>
                    <span className="font-medium text-sky-700 dark:text-sky-400">ورود به فصل</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </HorizontalPager>
      </section>

      {/* Quick Study Paths + Weak Topics */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:col-span-7">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">دسترسی سریع ابزارهای دانشجو</h2>
          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setActiveSection('mcq-exams')}
              className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 text-right transition hover:border-sky-500 hover:bg-slate-50 dark:border-slate-800 dark:hover:border-sky-500 dark:hover:bg-slate-800/60"
            >
              <ClipboardCheck className="h-5 w-5 shrink-0 text-sky-700 dark:text-sky-400" />
              <div>
                <div className="text-sm font-semibold text-slate-900 dark:text-white">آزمون چهارگزینه‌ای</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {toPersianDigits(content.mcqQuestions.length)} سوال دسته‌بندی‌شده
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveSection('practical-exams')}
              className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 text-right transition hover:border-sky-500 hover:bg-slate-50 dark:border-slate-800 dark:hover:border-sky-500 dark:hover:bg-slate-800/60"
            >
              <Wrench className="h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400" />
              <div>
                <div className="text-sm font-semibold text-slate-900 dark:text-white">آزمون عملی و شبیه‌سازها</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Word، Excel و مدیریت فایل
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveSection('videos')}
              className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 text-right transition hover:border-sky-500 hover:bg-slate-50 dark:border-slate-800 dark:hover:border-sky-500 dark:hover:bg-slate-800/60"
            >
              <PlayCircle className="h-5 w-5 shrink-0 text-sky-700 dark:text-sky-400" />
              <div>
                <div className="text-sm font-semibold text-slate-900 dark:text-white">کتابخانه ویدیو و فایل آفلاین</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  پخش مستقیم + ذخیره یک‌باره آفلاین
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveSection('feedback')}
              className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 text-right transition hover:border-sky-500 hover:bg-slate-50 dark:border-slate-800 dark:hover:border-sky-500 dark:hover:bg-slate-800/60"
            >
              <MessageSquarePlus className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
              <div>
                <div className="text-sm font-semibold text-slate-900 dark:text-white">نظرات و پیشنهادات</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  ارسال پیام محرمانه به مالک برنامه
                </div>
              </div>
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">وضعیت مرور و گواهی دانشجو</h2>
          {weakTopics.length > 0 ? (
            <div className="mt-3 space-y-2.5">
              <p className="text-xs text-slate-600 dark:text-slate-400">
                بر اساس آزمون‌های اخیر، مرور این مباحث بیشترین اثر را در ارتقای نمره دارد:
              </p>
              {weakTopics.map((item) => (
                <div
                  key={item.topic}
                  className="flex items-center justify-between border-b border-slate-100 pb-2 text-xs last:border-b-0 dark:border-slate-800"
                >
                  <span className="font-medium text-slate-800 dark:text-slate-200">{item.topic}</span>
                  <span className="font-semibold tabular-nums text-amber-700 dark:text-amber-400">
                    دقت {toPersianDigits(item.pct)}٪
                  </span>
                </div>
              ))}
              <button
                type="button"
                onClick={() => setActiveSection('lessons')}
                className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-sky-700 hover:underline dark:text-sky-400"
              >
                <span>مشاهده درس‌ها برای مرور</span>
                <ArrowLeft className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <div className="mt-3 space-y-3 text-xs sm:text-sm leading-7 text-slate-600 dark:text-slate-400">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>
                  همه مباحث مطالعه یا آزمون‌داده‌شده در وضعیت مطلوب هستند. در پایان هر فصل می‌توانید آزمون جامع آن فصل یا آزمون نهایی ۷ مهارت را بدهید.
                </span>
              </div>
              {learningRecord.certificateApproved && (
                <button
                  type="button"
                  onClick={() => setActiveSection('profile')}
                  className="inline-flex items-center gap-2 rounded-lg border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-medium text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200"
                >
                  <Award className="h-4 w-4" />
                  <span>گواهی پایان دوره تأیید شده است — مشاهده و چاپ</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setActiveSection('final-exam')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:underline dark:text-sky-400"
              >
                <GraduationCap className="h-4 w-4" />
                <span>رفتن به آزمون جامع نهایی ۷ مهارت</span>
              </button>
            </div>
          )}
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
  const mcqCount = content.mcqQuestions.filter((q) => q.moduleId === currentMod.id).length;
  const writtenCount = content.writtenQuestions.filter((w) => w.moduleId === currentMod.id).length;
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
                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        onClick={() => openLesson(lesson.id)}
                        className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 px-3.5 py-3 text-right transition hover:border-sky-500"
                      >
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white truncate">
                            {toPersianDigits(lesson.order)}. {lesson.title}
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
