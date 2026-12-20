import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  ExternalLink,
  Languages,
  Lightbulb,
  ListChecks,
  Play,
  Target,
  Wrench,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { parseEmbedVideoUrl } from '../services/storage';
import { DifficultyLevel, SkillModuleId } from '../types/icdl';
import { LEVEL_LABELS, toPersianDigits, translateEnglishTextOffline } from '../utils/assets';
import { ChapterExamModal } from './ChapterExamView';
import { ResilientImage } from './CommonUI';
import { HorizontalPager } from './HorizontalPager';

export const LessonsView: React.FC = () => {
  const {
    content,
    learningRecord,
    selectedModuleId,
    selectedLessonId,
    openModule,
    openLesson,
    markLessonComplete,
    markVideoWatched,
    setActiveSection,
  } = useApp();

  const [activeModule, setActiveModule] = useState<SkillModuleId | 'all'>(selectedModuleId || 'computer-essentials');
  const [levelFilter, setLevelFilter] = useState<DifficultyLevel | 'all'>('all');
  const [lessonSlide, setLessonSlide] = useState(0);
  const [showPersianTranslation, setShowPersianTranslation] = useState(true);
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [showChapterExam, setShowChapterExam] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  useEffect(() => {
    if (selectedModuleId) setActiveModule(selectedModuleId);
  }, [selectedModuleId]);

  const filteredLessons = useMemo(() => {
    return content.lessons
      .filter((l) => (activeModule === 'all' ? true : l.moduleId === activeModule))
      .filter((l) => (levelFilter === 'all' ? true : l.level === levelFilter))
      .sort((a, b) => (a.moduleId === b.moduleId ? a.order - b.order : a.moduleId.localeCompare(b.moduleId)));
  }, [content.lessons, activeModule, levelFilter]);

  const currentLesson = useMemo(() => {
    if (selectedLessonId) {
      const exact = content.lessons.find((l) => l.id === selectedLessonId);
      if (exact) return exact;
    }
    return filteredLessons[0] || content.lessons[0];
  }, [selectedLessonId, content.lessons, filteredLessons]);

  useEffect(() => {
    setQuizAnswers({});
    setQuizSubmitted(false);
    setLessonSlide(0);
    setShowVideoModal(false);
  }, [currentLesson?.id]);

  if (!learningRecord || !currentLesson) return null;

  const currentMod = content.modules.find((m) => m.id === currentLesson.moduleId);
  const isLessonCompleted = learningRecord.completedLessonIds.includes(currentLesson.id);
  const linkedVideo =
    content.videos.find((v) => v.id === currentLesson.videoId) ||
    content.videos.find((v) => v.moduleId === currentLesson.moduleId && v.level === currentLesson.level) ||
    content.videos.find((v) => v.moduleId === currentLesson.moduleId);
  const linkedExercise =
    content.exercises.find((e) => e.id === currentLesson.exerciseId) ||
    content.exercises.find((e) => e.moduleId === currentLesson.moduleId);

  const parsedVideo = linkedVideo ? parseEmbedVideoUrl(linkedVideo.url) : { embedUrl: null, provider: 'Other' as const };

  const handleSubmitMiniAssessment = () => {
    setQuizSubmitted(true);
    const total = currentLesson.assessment.length;
    if (total === 0) {
      markLessonComplete(currentLesson.id, 100);
      return;
    }
    let correct = 0;
    currentLesson.assessment.forEach((q) => {
      if (quizAnswers[q.id] === q.correctIndex) correct += 1;
    });
    const score = Math.round((correct / total) * 100);
    markLessonComplete(currentLesson.id, score);
  };

  const slides = [
    { id: 'intro', label: 'معرفی و ترجمه' },
    { id: 'media', label: 'تصویر و ویدیوی درس' },
    { id: 'steps', label: 'آموزش گام‌به‌گام' },
    { id: 'tips', label: 'نکات آزمون و جمع‌بندی' },
    { id: 'quiz', label: 'تمرین و آزمونک درس' },
  ];

  return (
    <div className="space-y-5">
      {/* Module & Level Filter Bar */}
      <div className="space-y-3 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">درس‌های گام‌به‌گام ICDL</h1>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              آموزش ساده و روان برای دانشجویان از صفر تا سطح حرفه‌ای — صفحات هر درس را به‌صورت افقی ورق بزنید.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-900">
              {(['all', 'beginner', 'intermediate', 'advanced'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevelFilter(lvl)}
                  className={`min-h-[36px] rounded-lg px-3 py-1 text-xs font-medium transition whitespace-nowrap shrink-0 ${
                    levelFilter === lvl
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {lvl === 'all' ? 'همه سطوح' : LEVEL_LABELS[lvl]}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setShowChapterExam(true)}
              className="min-h-[40px] rounded-xl bg-amber-600 hover:bg-amber-700 px-3.5 py-2 text-xs font-semibold text-white inline-flex items-center gap-1.5"
            >
              <Award className="h-4 w-4" />
              <span>آزمون جامع این فصل</span>
            </button>
          </div>
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setActiveModule('all')}
            className={`min-h-[38px] rounded-xl border px-3 py-1.5 text-xs font-medium transition whitespace-nowrap shrink-0 ${
              activeModule === 'all'
                ? 'border-sky-700 bg-sky-700 text-white dark:border-sky-500 dark:bg-sky-600'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            همه مهارت‌ها ({toPersianDigits(content.lessons.length)})
          </button>
          {content.modules.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setActiveModule(m.id);
                openModule(m.id);
              }}
              className={`min-h-[38px] rounded-xl border px-3 py-1.5 text-xs font-medium transition whitespace-nowrap shrink-0 ${
                activeModule === m.id
                  ? 'border-sky-700 bg-sky-700 text-white dark:border-sky-500 dark:bg-sky-600'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {toPersianDigits(m.order)}. {m.softwareName}
            </button>
          ))}
        </div>

        {/* Horizontal clickable lesson selector pills inside the selected module/level */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {filteredLessons.map((lesson) => {
            const active = lesson.id === currentLesson.id;
            const done = learningRecord.completedLessonIds.includes(lesson.id);
            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => openLesson(lesson.id)}
                className={`min-h-[42px] shrink-0 max-w-[260px] rounded-xl border px-3 py-2 text-right transition flex items-center gap-2 ${
                  active
                    ? 'border-sky-600 bg-sky-50 text-sky-950 ring-1 ring-sky-600 dark:border-sky-400 dark:bg-sky-950/50 dark:text-sky-100'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                <span className="truncate text-xs font-semibold">{lesson.title}</span>
                {done && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Horizontal Slide-based Lesson Reader */}
      <article className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-slate-900 space-y-5">
        <header className="border-b border-slate-200 pb-4 dark:border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <div className="flex flex-wrap items-center gap-2">
              <span>{currentMod?.title}</span>
              <span aria-hidden="true">·</span>
              <span>سطح {LEVEL_LABELS[currentLesson.level]}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {toPersianDigits(currentLesson.durationMinutes)} دقیقه مطالعه
              </span>
              {isLessonCompleted && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                    تکمیل‌شده (نمره آزمونک: {toPersianDigits(learningRecord.lessonQuizScores[currentLesson.id] ?? 100)}٪)
                  </span>
                </>
              )}
            </div>
            <button
              type="button"
              onClick={() => setShowPersianTranslation((v) => !v)}
              className="min-h-[36px] inline-flex items-center gap-1.5 rounded-lg border border-sky-300 bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-900 hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/40 dark:text-sky-200"
            >
              <Languages className="h-3.5 w-3.5" />
              <span>{showPersianTranslation ? 'مخفی کردن ترجمه فارسی آفلاین' : 'ترجمه متون انگلیسی به فارسی (آفلاین)'}</span>
            </button>
          </div>
          <h2 className="mt-2 text-lg sm:text-xl font-bold leading-snug text-slate-900 dark:text-white">
            {currentLesson.title}
          </h2>
        </header>

        <HorizontalPager
          pages={slides}
          currentIndex={lessonSlide}
          onChangeIndex={setLessonSlide}
          prevLabel="صفحه قبلی درس"
          nextLabel="صفحه بعدی درس"
        >
          {/* Slide 0: Introduction, Objectives, Prerequisites & Offline Translation */}
          {lessonSlide === 0 && (
            <div className="space-y-4">
              <p className="text-sm leading-8 text-slate-700 dark:text-slate-200">{currentLesson.introduction}</p>

              {(currentLesson.englishSummary || currentLesson.persianTranslationNote) && (
                <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-4 dark:border-sky-900 dark:bg-sky-950/30 space-y-2">
                  {currentLesson.englishSummary && (
                    <div dir="ltr" className="text-xs font-mono-code text-slate-700 dark:text-slate-300">
                      EN: {currentLesson.englishSummary}
                    </div>
                  )}
                  {showPersianTranslation && (
                    <div className="text-xs sm:text-sm leading-7 text-sky-950 dark:text-sky-100">
                      <strong>ترجمه فارسی (آفلاین):</strong>{' '}
                      {currentLesson.persianTranslationNote ||
                        translateEnglishTextOffline(currentLesson.englishSummary || '')}
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                    <Target className="h-4 w-4 text-sky-700 dark:text-sky-400" />
                    <span>اهداف یادگیری</span>
                  </h3>
                  <ul className="mt-2.5 space-y-1.5 text-xs leading-6 text-slate-700 dark:text-slate-300">
                    {currentLesson.objectives.map((obj, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <ChevronRight className="mt-1 h-3.5 w-3.5 shrink-0 rotate-180 text-sky-600" />
                        <span>{obj}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                    <BookOpen className="h-4 w-4 text-sky-700 dark:text-sky-400" />
                    <span>پیش‌نیازهای درس</span>
                  </h3>
                  <ul className="mt-2.5 space-y-1.5 text-xs leading-6 text-slate-700 dark:text-slate-300">
                    {currentLesson.prerequisites.map((pre, idx) => (
                      <li key={idx}>• {pre}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Slide 1: Dedicated Hardware Diagram + Linked Video */}
          {lessonSlide === 1 && (
            <div className="space-y-4">
              <figure className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                <ResilientImage
                  imageKey={currentLesson.visualImageKey}
                  alt={currentLesson.visualCaption}
                  className="max-h-72 w-full object-contain"
                />
                <figcaption className="border-t border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
                  <strong>تصویر اختصاصی درس:</strong> {currentLesson.visualCaption}
                </figcaption>
              </figure>

              {linkedVideo && (
                <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-4 dark:border-sky-900 dark:bg-sky-950/30 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-xs text-sky-700 dark:text-sky-300 font-semibold">
                        ویدیو و آموزش مرتبط با همین درس · {linkedVideo.provider} · {linkedVideo.duration}
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">{linkedVideo.title}</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        markVideoWatched(linkedVideo.id);
                        setShowVideoModal(true);
                      }}
                      className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl bg-sky-700 hover:bg-sky-800 px-4 py-2 text-xs font-semibold text-white"
                    >
                      <Play className="h-4 w-4" />
                      <span>پخش مستقیم ویدیو / آموزش</span>
                    </button>
                  </div>
                  <p className="text-xs leading-6 text-slate-700 dark:text-slate-300">{linkedVideo.description}</p>
                  {showPersianTranslation && linkedVideo.offlinePersianTranslation && (
                    <div className="rounded-lg bg-white/80 dark:bg-slate-900/80 p-3 text-xs leading-6 text-slate-800 dark:text-slate-200">
                      <strong>راهنمای فارسی آفلاین این منبع:</strong> {linkedVideo.offlinePersianTranslation}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Slide 2: Step-by-step Instruction & Real-World Example */}
          {lessonSlide === 2 && (
            <div className="space-y-4">
              <div className="space-y-3">
                {currentLesson.steps.map((step, idx) => (
                  <div key={idx} className="rounded-xl border border-slate-200 p-4 dark:border-slate-800 space-y-2">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">{step.title}</h4>
                    <p className="text-xs sm:text-sm leading-7 text-slate-700 dark:text-slate-300">{step.instruction}</p>
                    {step.englishTerm && (
                      <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 px-3 py-2 text-xs space-y-1">
                        <div dir="ltr" className="font-mono-code text-slate-700 dark:text-slate-200">
                          {step.englishTerm}
                        </div>
                        {showPersianTranslation && step.persianTranslation && (
                          <div className="text-sky-800 dark:text-sky-300 font-medium">
                            ترجمه فارسی: {step.persianTranslation}
                          </div>
                        )}
                      </div>
                    )}
                    {step.shortcut && (
                      <div className="rounded-md bg-slate-100 px-3 py-1.5 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                        <span className="font-semibold">میانبر کلیدی: </span>
                        <span className="font-mono-code font-medium">{step.shortcut}</span>
                      </div>
                    )}
                    {step.beginnerNote && (
                      <p className="text-xs leading-6 text-sky-800 dark:text-sky-300">
                        نکته ساده برای مبتدی‌ها: {step.beginnerNote}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  مثال کاربردی دنیای واقعی: {currentLesson.realWorldExample.title}
                </h3>
                <p className="mt-2 text-xs leading-7 text-slate-700 dark:text-slate-300">
                  <strong>موقعیت:</strong> {currentLesson.realWorldExample.scenario}
                </p>
                <p className="mt-1 text-xs leading-7 text-slate-700 dark:text-slate-300">
                  <strong>نتیجه و راه‌حل:</strong> {currentLesson.realWorldExample.outcome}
                </p>
              </div>
            </div>
          )}

          {/* Slide 3: Exam Tips, Common Mistakes, Review Questions & Summary */}
          {lessonSlide === 3 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/20">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-emerald-900 dark:text-emerald-300">
                    <Lightbulb className="h-4 w-4" />
                    <span>نکات طلایی آزمون ICDL</span>
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-xs leading-6 text-emerald-950 dark:text-emerald-200">
                    {currentLesson.examTips.map((tip, i) => (
                      <li key={i}>• {tip}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4 dark:border-amber-900/60 dark:bg-amber-950/20">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-amber-900 dark:text-amber-300">
                    <AlertTriangle className="h-4 w-4" />
                    <span>اشتباهات رایج</span>
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-xs leading-6 text-amber-950 dark:text-amber-200">
                    {currentLesson.commonMistakes.map((m, i) => (
                      <li key={i}>• {m}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">پرسش‌های مرور مفهومی</h3>
                <ul className="mt-2 space-y-1 text-xs leading-6 text-slate-700 dark:text-slate-300">
                  {currentLesson.reviewQuestions.map((q, i) => (
                    <li key={i}>
                      {toPersianDigits(i + 1)}. {q}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">جمع‌بندی درس</h3>
                <p className="mt-1.5 text-xs leading-7 text-slate-700 dark:text-slate-300">{currentLesson.summary}</p>
              </div>
            </div>
          )}

          {/* Slide 4: End Exercise + Linked Practical Exercise + Mini Lesson Assessment */}
          {lessonSlide === 4 && (
            <div className="space-y-5">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/50 space-y-2">
                <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                  <ListChecks className="h-4 w-4 text-sky-700 dark:text-sky-400" />
                  <span>تمرین پایان درس: {currentLesson.endExercise.title}</span>
                </h3>
                <ol className="list-decimal space-y-1.5 pr-5 text-xs leading-6 text-slate-700 dark:text-slate-300">
                  {currentLesson.endExercise.steps.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ol>
                {linkedExercise && (
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => setActiveSection('exercises')}
                      className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg border border-sky-300 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-sky-700 dark:text-sky-300"
                    >
                      <Wrench className="h-3.5 w-3.5" />
                      <span>باز کردن تمرین عملی مرتبط: {linkedExercise.title}</span>
                    </button>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  آزمونک اختصاصی همین درس (ثبت تکمیل)
                </h3>
                {currentLesson.assessment.map((q, idx) => (
                  <div key={q.id} className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      {toPersianDigits(idx + 1)}. {q.question}
                    </div>
                    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {q.options.map((opt, optIdx) => {
                        const picked = quizAnswers[q.id] === optIdx;
                        const isCorrect = optIdx === q.correctIndex;
                        let style =
                          'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800';
                        if (quizSubmitted) {
                          if (isCorrect) {
                            style =
                              'border-emerald-600 bg-emerald-50 text-emerald-950 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-200';
                          } else if (picked && !isCorrect) {
                            style =
                              'border-rose-600 bg-rose-50 text-rose-950 dark:border-rose-500 dark:bg-rose-950/50 dark:text-rose-200';
                          }
                        } else if (picked) {
                          style =
                            'border-sky-700 bg-sky-50 text-sky-950 dark:border-sky-500 dark:bg-sky-950/50 dark:text-sky-100';
                        }
                        return (
                          <button
                            key={optIdx}
                            type="button"
                            disabled={quizSubmitted}
                            onClick={() => setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                            className={`min-h-[42px] rounded-lg border px-3 py-2 text-right text-xs font-medium transition ${style}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {quizSubmitted && (
                      <p className="mt-3 text-xs leading-6 text-slate-600 dark:text-slate-300">
                        <strong>پاسخ تشریحی:</strong> {q.explanation}
                      </p>
                    )}
                  </div>
                ))}

                <div className="flex flex-wrap items-center justify-between gap-3">
                  {!quizSubmitted ? (
                    <button
                      type="button"
                      onClick={handleSubmitMiniAssessment}
                      disabled={
                        currentLesson.assessment.length > 0 &&
                        Object.keys(quizAnswers).length < currentLesson.assessment.length
                      }
                      className="min-h-[44px] rounded-xl bg-sky-700 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-sky-600 dark:hover:bg-sky-500"
                    >
                      ثبت پاسخ‌ها و تکمیل درس
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setQuizAnswers({});
                        setQuizSubmitted(false);
                      }}
                      className="min-h-[42px] rounded-xl border border-slate-300 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      آزمونک مجدد
                    </button>
                  )}
                  {!isLessonCompleted && !quizSubmitted && (
                    <button
                      type="button"
                      onClick={() => markLessonComplete(currentLesson.id, 100)}
                      className="text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                    >
                      علامت‌گذاری مطالعه بدون آزمونک
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </HorizontalPager>
      </article>

      {/* Direct Video / Microsoft Guide Modal */}
      {showVideoModal && linkedVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4">
          <div className="w-full max-w-3xl overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 text-white shadow-2xl">
            <div className="flex items-center justify-between gap-4 border-b border-slate-800 px-5 py-3">
              <div className="truncate text-sm font-bold">{linkedVideo.title}</div>
              <button
                type="button"
                onClick={() => setShowVideoModal(false)}
                aria-label="بستن"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {parsedVideo.embedUrl ? (
              <div className="aspect-video w-full bg-black">
                <iframe
                  src={parsedVideo.embedUrl}
                  title={linkedVideo.title}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <div className="p-5 space-y-3 bg-slate-900">
                <div className="text-xs text-sky-300 font-semibold">
                  منبع رسمی {linkedVideo.provider} · ترجمه و راهنمای آفلاین در دسترس شماست:
                </div>
                {linkedVideo.englishOverview && (
                  <div dir="ltr" className="p-3 rounded-lg bg-slate-800 text-xs font-mono-code text-slate-200">
                    {linkedVideo.englishOverview}
                  </div>
                )}
                <div className="p-3.5 rounded-lg bg-sky-950/60 border border-sky-800 text-xs sm:text-sm leading-7 text-sky-100">
                  <strong>ترجمه فارسی (آفلاین):</strong>{' '}
                  {linkedVideo.offlinePersianTranslation ||
                    translateEnglishTextOffline(linkedVideo.englishOverview || linkedVideo.description)}
                </div>
                <a
                  href={linkedVideo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-500 px-4 py-2 text-xs font-semibold text-white"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>باز کردن مستقیم آموزش در سایت رسمی (در صورت اتصال اینترنت)</span>
                </a>
              </div>
            )}
          </div>
        </div>
      )}

      {showChapterExam && currentMod && (
        <ChapterExamModal moduleId={currentMod.id} onClose={() => setShowChapterExam(false)} />
      )}
    </div>
  );
};
