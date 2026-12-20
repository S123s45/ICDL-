import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Play,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MCQExamAttempt, SkillModuleId } from '../types/icdl';
import { formatDurationSeconds, formatPersianDate, LEVEL_LABELS, toPersianDigits } from '../utils/assets';

export const MCQExamView: React.FC = () => {
  const { content, learningRecord, saveMcqDraft, recordMcqAttempt } = useApp();
  const [selectedModule, setSelectedModule] = useState<SkillModuleId | 'all'>('all');
  const [viewingAttempt, setViewingAttempt] = useState<MCQExamAttempt | null>(null);
  const [confirmSubmit, setConfirmSubmit] = useState(false);

  const draft = learningRecord?.activeMcqDraft;

  const activeQuestions = useMemo(() => {
    if (!draft) return [];
    return draft.questionIds
      .map((id) => content.mcqQuestions.find((q) => q.id === id))
      .filter((q): q is NonNullable<typeof q> => Boolean(q));
  }, [draft, content.mcqQuestions]);

  // Countdown timer tick
  useEffect(() => {
    if (!draft) return;
    if (draft.remainingSeconds <= 0) {
      handleFinalizeExam();
      return;
    }
    const timer = setInterval(() => {
      saveMcqDraft({
        ...draft,
        remainingSeconds: Math.max(0, draft.remainingSeconds - 1),
      });
    }, 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft?.startedAt, draft?.remainingSeconds]);

  if (!learningRecord) return null;

  const startNewExam = (moduleChoice: SkillModuleId | 'all') => {
    const pool =
      moduleChoice === 'all'
        ? content.mcqQuestions
        : content.mcqQuestions.filter((q) => q.moduleId === moduleChoice);
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, moduleChoice === 'all' ? 14 : pool.length);
    const duration = Math.max(5, shuffled.length) * 60;
    setViewingAttempt(null);
    setConfirmSubmit(false);
    saveMcqDraft({
      moduleId: moduleChoice,
      questionIds: shuffled.map((q) => q.id),
      answers: {},
      bookmarkedIds: [],
      currentIndex: 0,
      remainingSeconds: duration,
      startedAt: new Date().toISOString(),
    });
  };

  const handleSelectOption = (questionId: string, optionIndex: number) => {
    if (!draft) return;
    saveMcqDraft({
      ...draft,
      answers: { ...draft.answers, [questionId]: optionIndex },
    });
  };

  const handleToggleBookmark = (questionId: string) => {
    if (!draft) return;
    const exists = draft.bookmarkedIds.includes(questionId);
    saveMcqDraft({
      ...draft,
      bookmarkedIds: exists
        ? draft.bookmarkedIds.filter((id) => id !== questionId)
        : [...draft.bookmarkedIds, questionId],
    });
  };

  const handleFinalizeExam = () => {
    if (!draft) return;
    const topicBreakdown: Record<string, { correct: number; total: number }> = {};
    let correctCount = 0;

    activeQuestions.forEach((q) => {
      if (!topicBreakdown[q.topic]) topicBreakdown[q.topic] = { correct: 0, total: 0 };
      topicBreakdown[q.topic].total += 1;
      if (draft.answers[q.id] === q.correctIndex) {
        correctCount += 1;
        topicBreakdown[q.topic].correct += 1;
      }
    });

    const total = activeQuestions.length;
    const scorePercent = total > 0 ? Math.round((correctCount / total) * 100) : 0;
    const elapsed = Math.max(
      1,
      Math.round((Date.now() - new Date(draft.startedAt).getTime()) / 1000)
    );

    const attempt: MCQExamAttempt = {
      id: `mcq_${Date.now()}`,
      moduleId: draft.moduleId,
      startedAt: draft.startedAt,
      submittedAt: new Date().toISOString(),
      durationSeconds: elapsed,
      questionIds: draft.questionIds,
      answers: draft.answers,
      scorePercent,
      correctCount,
      totalQuestions: total,
      topicBreakdown,
    };

    recordMcqAttempt(attempt);
    setViewingAttempt(attempt);
    setConfirmSubmit(false);
  };

  // ACTIVE EXAM INTERFACE
  if (draft && activeQuestions.length > 0) {
    const q = activeQuestions[Math.min(draft.currentIndex, activeQuestions.length - 1)];
    const answeredCount = Object.keys(draft.answers).length;
    const isBookmarked = draft.bookmarkedIds.includes(q.id);
    const mod = content.modules.find((m) => m.id === q.moduleId);

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <h1 className="text-lg font-bold text-slate-900 dark:text-white">
              آزمون چهارگزینه‌ای در حال اجرا
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              پاسخ‌های شما به‌صورت خودکار ذخیره می‌شوند · پاسخ‌داده‌شده: {toPersianDigits(answeredCount)} از{' '}
              {toPersianDigits(activeQuestions.length)}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {learningRecord.settings.examShowTimer && (
              <div
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-bold tabular-nums ${
                  draft.remainingSeconds < 60
                    ? 'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200'
                    : 'border-slate-200 bg-slate-50 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white'
                }`}
              >
                <Clock className="h-4 w-4" />
                <span>{formatDurationSeconds(draft.remainingSeconds)}</span>
              </div>
            )}
            <button
              type="button"
              onClick={() =>
                learningRecord.settings.examConfirmBeforeSubmit ? setConfirmSubmit(true) : handleFinalizeExam()
              }
              className="rounded-lg bg-emerald-700 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-800 whitespace-nowrap shrink-0"
            >
              پایان و ثبت نهایی آزمون
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Question Card */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3 dark:border-slate-800">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                سوال {toPersianDigits(draft.currentIndex + 1)} از {toPersianDigits(activeQuestions.length)} ·{' '}
                {mod?.softwareName} · {q.topic} · سطح {LEVEL_LABELS[q.level]}
              </div>
              <button
                type="button"
                onClick={() => handleToggleBookmark(q.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                  isBookmarked
                    ? 'border-amber-400 bg-amber-50 text-amber-900 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-200'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <Bookmark className="h-3.5 w-3.5" />
                <span>{isBookmarked ? 'نشان‌گذاری‌شده' : 'نشان‌گذاری برای مرور'}</span>
              </button>
            </div>

            <h2 className="mt-5 text-base font-bold leading-8 text-slate-900 dark:text-white">{q.question}</h2>

            <div className="mt-5 space-y-2.5">
              {q.options.map((opt, idx) => {
                const selected = draft.answers[q.id] === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectOption(q.id, idx)}
                    className={`flex w-full items-center gap-3 rounded-xl border p-4 text-right text-sm transition ${
                      selected
                        ? 'border-sky-700 bg-sky-50 font-semibold text-sky-950 dark:border-sky-500 dark:bg-sky-950/50 dark:text-sky-100'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span
                      className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-xs font-bold tabular-nums ${
                        selected
                          ? 'border-sky-700 bg-sky-700 text-white dark:border-sky-500 dark:bg-sky-500'
                          : 'border-slate-300 text-slate-500 dark:border-slate-700 dark:text-slate-400'
                      }`}
                    >
                      {toPersianDigits(idx + 1)}
                    </span>
                    <span className="leading-6">{opt}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
              <button
                type="button"
                disabled={draft.currentIndex === 0}
                onClick={() => saveMcqDraft({ ...draft, currentIndex: Math.max(0, draft.currentIndex - 1) })}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium text-slate-800 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <ChevronRight className="h-4 w-4" />
                <span>سوال قبلی</span>
              </button>
              <button
                type="button"
                disabled={draft.currentIndex >= activeQuestions.length - 1}
                onClick={() =>
                  saveMcqDraft({
                    ...draft,
                    currentIndex: Math.min(activeQuestions.length - 1, draft.currentIndex + 1),
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-sky-700 px-4 py-2 text-xs font-medium text-white hover:bg-sky-800 disabled:opacity-40 dark:bg-sky-600 dark:hover:bg-sky-500"
              >
                <span>سوال بعدی</span>
                <ChevronLeft className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Navigator Grid */}
          <aside className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:col-span-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">نقشه سوالات</h3>
            <div className="mt-3 grid grid-cols-5 gap-2">
              {activeQuestions.map((item, idx) => {
                const isCurrent = idx === draft.currentIndex;
                const isAnswered = draft.answers[item.id] !== undefined;
                const marked = draft.bookmarkedIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => saveMcqDraft({ ...draft, currentIndex: idx })}
                    className={`relative rounded-lg border py-2 text-xs font-bold tabular-nums transition ${
                      isCurrent
                        ? 'border-sky-700 bg-sky-700 text-white'
                        : isAnswered
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300'
                    }`}
                  >
                    {toPersianDigits(idx + 1)}
                    {marked && (
                      <span
                        title="نشان‌گذاری‌شده"
                        className="absolute top-0.5 left-0.5 text-[10px] text-amber-600 dark:text-amber-400"
                      >
                        ★
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <div className="mt-4 space-y-1 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
              <div>پاسخ‌داده‌شده: {toPersianDigits(answeredCount)} سوال</div>
              <div>نشان‌گذاری‌شده: {toPersianDigits(draft.bookmarkedIds.length)} سوال</div>
              <div>پاسخ‌داده‌نشده: {toPersianDigits(activeQuestions.length - answeredCount)} سوال</div>
            </div>
            <button
              type="button"
              onClick={() => saveMcqDraft(undefined)}
              className="mt-4 w-full rounded-lg border border-slate-300 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              انصراف از آزمون فعلی
            </button>
          </aside>
        </div>

        {confirmSubmit && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
            <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">تأیید ثبت نهایی آزمون</h3>
              <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">
                شما به {toPersianDigits(answeredCount)} سوال از {toPersianDigits(activeQuestions.length)} سوال پاسخ داده‌اید. پس از ثبت نهایی، نمره، پاسخ‌های صحیح و تحلیل نقاط ضعف نمایش داده می‌شود.
              </p>
              <div className="mt-5 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmSubmit(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  بازگشت و مرور
                </button>
                <button
                  type="button"
                  onClick={handleFinalizeExam}
                  className="rounded-lg bg-emerald-700 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-800"
                >
                  ثبت نهایی و مشاهده کارنامه
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // RESULT REPORT VIEW (After submission or when reviewing past attempt)
  if (viewingAttempt) {
    const attemptQuestions = viewingAttempt.questionIds
      .map((id) => content.mcqQuestions.find((q) => q.id === id))
      .filter((q): q is NonNullable<typeof q> => Boolean(q));
    const passed = viewingAttempt.scorePercent >= 70;

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              کارنامه آزمون چهارگزینه‌ای · {formatPersianDate(viewingAttempt.submittedAt)}
            </div>
            <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
              نمره نهایی: {toPersianDigits(viewingAttempt.scorePercent)}٪ ({toPersianDigits(viewingAttempt.correctCount)} از{' '}
              {toPersianDigits(viewingAttempt.totalQuestions)} پاسخ صحیح)
            </h1>
            <p className={`mt-1 text-sm font-medium ${passed ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}`}>
              {passed
                ? 'وضعیت: قبولی مطلوب — تسلط شما در این بخش مناسب است.'
                : 'وضعیت: نیازمند مرور بیشتر — پاسخ‌نامه تشریحی زیر را بررسی کنید.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setViewingAttempt(null)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-700 px-4 py-2.5 text-xs font-medium text-white hover:bg-sky-800"
          >
            <RotateCcw className="h-4 w-4" />
            <span>بازگشت به صفحه آزمون‌ها</span>
          </button>
        </div>

        {/* Topic Breakdown */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">تحلیل نقاط قوت و ضعف بر اساس مبحث</h2>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Object.entries(viewingAttempt.topicBreakdown).map(([topic, stat]) => {
              const pct = Math.round((stat.correct / Math.max(1, stat.total)) * 100);
              return (
                <div key={topic} className="rounded-lg border border-slate-200 p-3.5 dark:border-slate-800">
                  <div className="text-xs font-semibold text-slate-900 dark:text-white">{topic}</div>
                  <div className="mt-1 flex items-center justify-between text-xs tabular-nums">
                    <span className="text-slate-500 dark:text-slate-400">
                      {toPersianDigits(stat.correct)} از {toPersianDigits(stat.total)} صحیح
                    </span>
                    <span
                      className={
                        pct >= 70
                          ? 'font-bold text-emerald-700 dark:text-emerald-400'
                          : 'font-bold text-amber-700 dark:text-amber-400'
                      }
                    >
                      {toPersianDigits(pct)}٪ ({pct >= 70 ? 'نقطه قوت' : 'نیاز به مرور'})
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Detailed Answer Key Review */}
        <section className="space-y-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">بررسی پاسخ‌ها و توضیحات آموزشی</h2>
          {attemptQuestions.map((q, idx) => {
            const picked = viewingAttempt.answers[q.id];
            const isCorrect = picked === q.correctIndex;
            return (
              <div
                key={q.id}
                className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    {toPersianDigits(idx + 1)}. {q.question}
                  </div>
                  {isCorrect ? (
                    <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="h-4 w-4" />
                      صحیح
                    </span>
                  ) : (
                    <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-rose-700 dark:text-rose-400">
                      <XCircle className="h-4 w-4" />
                      نادرست
                    </span>
                  )}
                </div>
                <div className="mt-3 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                  <div>
                    پاسخ شما:{' '}
                    <strong className={isCorrect ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}>
                      {picked !== undefined ? q.options[picked] : 'پاسخ داده نشده'}
                    </strong>
                  </div>
                  <div>
                    پاسخ صحیح:{' '}
                    <strong className="text-emerald-700 dark:text-emerald-400">{q.options[q.correctIndex]}</strong>
                  </div>
                  <p className="mt-2 rounded-lg bg-slate-50 p-3 leading-6 text-slate-700 dark:bg-slate-950 dark:text-slate-300">
                    <strong>توضیح آموزشی:</strong> {q.explanation}
                  </p>
                </div>
              </div>
            );
          })}
        </section>
      </div>
    );
  }

  // LANDING / EXAM LAUNCHER
  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4 dark:border-slate-800">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">سامانه آزمون‌های چهارگزینه‌ای ICDL</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          بانک سوالات دسته‌بندی‌شده با زمان‌سنج، ذخیره خودکار پاسخ‌ها، نشان‌گذاری سوال، تصحیح فوری و تحلیل نقاط ضعف
        </p>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">شروع آزمون جدید</h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <button
            type="button"
            onClick={() => setSelectedModule('all')}
            className={`rounded-xl border p-4 text-right transition ${
              selectedModule === 'all'
                ? 'border-sky-700 bg-sky-50/70 dark:border-sky-500 dark:bg-sky-950/40'
                : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800'
            }`}
          >
            <div className="text-sm font-bold text-slate-900 dark:text-white">آزمون ترکیبی ۷ مهارت</div>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">۱۴ سوال تصادفی · ۱۴ دقیقه</div>
          </button>

          {content.modules.map((mod) => {
            const count = content.mcqQuestions.filter((q) => q.moduleId === mod.id).length;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => setSelectedModule(mod.id)}
                className={`rounded-xl border p-4 text-right transition ${
                  selectedModule === mod.id
                    ? 'border-sky-700 bg-sky-50/70 dark:border-sky-500 dark:bg-sky-950/40'
                    : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800'
                }`}
              >
                <div className="text-sm font-bold text-slate-900 dark:text-white">{mod.softwareName}</div>
                <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {toPersianDigits(count)} سوال · {toPersianDigits(Math.max(5, count))} دقیقه
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            پاسخ‌های صحیح تنها پس از ثبت نهایی آزمون نمایش داده می‌شوند.
          </p>
          <button
            type="button"
            onClick={() => startNewExam(selectedModule)}
            className="inline-flex items-center gap-2 rounded-lg bg-sky-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-sky-800 whitespace-nowrap shrink-0 dark:bg-sky-600 dark:hover:bg-sky-500"
          >
            <Play className="h-4 w-4" />
            <span>شروع آزمون چهارگزینه‌ای</span>
          </button>
        </div>
      </section>

      {/* Past Attempts */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">سوابق آزمون‌های چهارگزینه‌ای شما</h2>
        {learningRecord.mcqAttempts.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
            هنوز در آزمون چهارگزینه‌ای شرکت نکرده‌اید.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
            {learningRecord.mcqAttempts.map((att) => {
              const modLabel =
                att.moduleId === 'all'
                  ? 'آزمون ترکیبی ۷ مهارت'
                  : content.modules.find((m) => m.id === att.moduleId)?.title || att.moduleId;
              return (
                <div key={att.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">{modLabel}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {formatPersianDate(att.submittedAt)} · {toPersianDigits(att.correctCount)} از{' '}
                      {toPersianDigits(att.totalQuestions)} صحیح
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span
                      className={`text-sm font-bold tabular-nums ${
                        att.scorePercent >= 70
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {toPersianDigits(att.scorePercent)}٪
                    </span>
                    <button
                      type="button"
                      onClick={() => setViewingAttempt(att)}
                      className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      مشاهده کارنامه و پاسخ‌نامه
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
