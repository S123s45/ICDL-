import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, ChevronLeft, ChevronRight, FileText, Layers, ListChecks, X, XCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  evaluateWrittenSemanticConcepts,
  getMergedMcqBank,
  getMergedWrittenBank,
  isCustomMcqQuestionId,
  normalizeSkillModuleId,
} from '../services/storage';
import { DifficultyLevel, MCQQuestion, SkillModuleId } from '../types/icdl';
import { LEVEL_LABELS, toPersianDigits } from '../utils/assets';
import { Card } from './CommonUI';
import { HorizontalPager } from './HorizontalPager';

type ChapterExamMode = 'full' | 'mcq' | 'written' | 'quick';

const ITEMS_PER_PAGE = 10;

interface ChapterExamModalProps {
  moduleId: SkillModuleId;
  onClose: () => void;
}

export const ChapterExamModal: React.FC<ChapterExamModalProps> = ({ moduleId, onClose }) => {
  const { activeProfile, content, recordMcqAttempt, recordWrittenSubmission } = useApp();

  const moduleInfo = content.modules.find((m) => m.id === moduleId);
  const allModMcqs = useMemo(
    () =>
      getMergedMcqBank(content.mcqQuestions, content.modules).filter(
        (q) => normalizeSkillModuleId(q.moduleId, content.modules) === moduleId
      ),
    [content.mcqQuestions, content.modules, moduleId]
  );
  const allModWrittens = useMemo(
    () =>
      getMergedWrittenBank(content.writtenQuestions, content.modules).filter(
        (w) => normalizeSkillModuleId(w.moduleId, content.modules) === moduleId
      ),
    [content.writtenQuestions, content.modules, moduleId]
  );

  const quickMcqs = useMemo(() => {
    const levels: DifficultyLevel[] = ['beginner', 'intermediate', 'advanced'];
    const balanced: MCQQuestion[] = [...allModMcqs.filter((q) => isCustomMcqQuestionId(q.id))];
    for (const lv of levels) {
      const candidates = allModMcqs.filter(
        (q) => q.level === lv && !balanced.some((b) => b.id === q.id)
      );
      balanced.push(...candidates.slice(0, 3));
    }
    for (const q of allModMcqs) {
      if (!balanced.some((b) => b.id === q.id) && balanced.length < 9) {
        balanced.push(q);
      }
    }
    return balanced;
  }, [allModMcqs]);

  const [mode, setMode] = useState<ChapterExamMode>('full');
  const [pageIdx, setPageIdx] = useState(0);
  const [mcqSubPage, setMcqSubPage] = useState(0);
  const [writtenSubPage, setWrittenSubPage] = useState(0);
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, number>>({});
  const [writtenAnswers, setWrittenAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const mcqs = useMemo(() => {
    if (mode === 'written') return [];
    if (mode === 'quick') return quickMcqs;
    return allModMcqs;
  }, [mode, quickMcqs, allModMcqs]);

  const writtens = useMemo(() => {
    if (mode === 'mcq') return [];
    if (mode === 'quick') return allModWrittens.slice(0, 3);
    return allModWrittens;
  }, [mode, allModWrittens]);

  const totalQuestions = mcqs.length + writtens.length;
  const mcqTotalPages = Math.max(1, Math.ceil(mcqs.length / ITEMS_PER_PAGE));
  const writtenTotalPages = Math.max(1, Math.ceil(writtens.length / ITEMS_PER_PAGE));
  const safeMcqSubPage = Math.min(mcqSubPage, mcqTotalPages - 1);
  const safeWrittenSubPage = Math.min(writtenSubPage, writtenTotalPages - 1);

  const visibleMcqs = mcqs.slice(
    safeMcqSubPage * ITEMS_PER_PAGE,
    (safeMcqSubPage + 1) * ITEMS_PER_PAGE
  );
  const visibleWrittens = writtens.slice(
    safeWrittenSubPage * ITEMS_PER_PAGE,
    (safeWrittenSubPage + 1) * ITEMS_PER_PAGE
  );

  const switchMode = (nextMode: ChapterExamMode) => {
    if (submitted) return;
    setMode(nextMode);
    setPageIdx(0);
    setMcqSubPage(0);
    setWrittenSubPage(0);
  };

  const handleFinishChapterExam = () => {
    let correct = 0;
    const topicBreakdown: Record<string, { correct: number; total: number }> = {};
    for (const q of mcqs) {
      if (!topicBreakdown[q.topic]) topicBreakdown[q.topic] = { correct: 0, total: 0 };
      topicBreakdown[q.topic].total += 1;
      if (mcqAnswers[q.id] === q.correctIndex) {
        correct += 1;
        topicBreakdown[q.topic].correct += 1;
      }
    }
    const mcqPct = mcqs.length > 0 ? Math.round((correct / mcqs.length) * 100) : 100;

    if (mcqs.length > 0) {
      recordMcqAttempt({
        id: `chap_mcq_${Date.now()}`,
        moduleId,
        startedAt: new Date().toISOString(),
        submittedAt: new Date().toISOString(),
        durationSeconds: Math.max(300, mcqs.length * 45),
        questionIds: mcqs.map((q) => q.id),
        answers: mcqAnswers,
        scorePercent: mcqPct,
        correctCount: correct,
        totalQuestions: mcqs.length,
        topicBreakdown,
      });
    }

    if (writtens.length > 0 && activeProfile) {
      const gradedDrafts = writtens.map((w) => {
        const text = (writtenAnswers[w.id] || '').trim();
        const evalRes = evaluateWrittenSemanticConcepts(text, w.semanticConceptGroups, w.maxPoints);
        return {
          questionId: w.id,
          textAnswer: text,
          autoConceptMatchScore: evalRes.suggestedScore,
          autoMatchedConcepts: evalRes.matchedGroups,
          totalConceptGroups: evalRes.totalGroups,
          instructorScore: evalRes.suggestedScore,
        };
      });
      const maxPts = writtens.reduce((a, b) => a + b.maxPoints, 0);
      const earnedPts = gradedDrafts.reduce((a, b) => a + b.autoConceptMatchScore, 0);
      recordWrittenSubmission({
        id: `chap_wr_${Date.now()}`,
        profileId: activeProfile.id,
        profileName: activeProfile.name,
        moduleId,
        submittedAt: new Date().toISOString(),
        answers: gradedDrafts,
        status: 'graded',
        totalMaxPoints: maxPts,
        earnedPoints: earnedPts,
        overallFeedback: 'ارزیابی و تصحیح تشریحی به‌صورت خودکار و هوشمند بر اساس پوشش مفاهیم کلیدی انجام شد.',
      });
    }

    setSubmitted(true);
    setPageIdx(0);
    setMcqSubPage(0);
    setWrittenSubPage(0);
  };

  const correctMcqCount = mcqs.filter((q) => mcqAnswers[q.id] === q.correctIndex).length;
  const mcqPercent = mcqs.length > 0 ? Math.round((correctMcqCount / mcqs.length) * 100) : 0;
  const writtenSummary = useMemo(() => {
    if (writtens.length === 0) return { earned: 0, max: 0, percent: 0 };
    let earned = 0;
    let max = 0;
    for (const w of writtens) {
      max += w.maxPoints;
      const evalRes = evaluateWrittenSemanticConcepts(
        (writtenAnswers[w.id] || '').trim(),
        w.semanticConceptGroups,
        w.maxPoints
      );
      earned += evalRes.suggestedScore;
    }
    return { earned, max, percent: max > 0 ? Math.round((earned / max) * 100) : 0 };
  }, [writtens, writtenAnswers]);

  const answeredMcqCount = mcqs.filter((q) => mcqAnswers[q.id] !== undefined).length;
  const answeredWrittenCount = writtens.filter((w) => (writtenAnswers[w.id] || '').trim().length > 0).length;

  const pagerPages = useMemo(() => {
    const list: { id: string; label: string }[] = [];
    if (mcqs.length > 0) {
      list.push({
        id: 'mcq-part',
        label: submitted
          ? `پاسخ‌نامه تستی (${toPersianDigits(mcqs.length)})`
          : `۱. بخش تستی (${toPersianDigits(mcqs.length)})`,
      });
    }
    if (writtens.length > 0) {
      list.push({
        id: 'written-part',
        label: submitted
          ? `پاسخ‌نامه تشریحی (${toPersianDigits(writtens.length)})`
          : `${mcqs.length > 0 ? '۲' : '۱'}. بخش تشریحی (${toPersianDigits(writtens.length)})`,
      });
    }
    return list;
  }, [mcqs.length, writtens.length, submitted]);

  const safePageIdx = Math.min(pageIdx, Math.max(0, pagerPages.length - 1));
  const activeTabId = pagerPages[safePageIdx]?.id || 'mcq-part';

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-3 sm:p-5">
      <div className="w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl p-4 sm:p-6 space-y-4">
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />
              <span>آزمون جامع پایان فصل: {moduleInfo?.title}</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              بانک فصل شامل {toPersianDigits(allModMcqs.length)} سؤال تستی + {toPersianDigits(allModWrittens.length)} سؤال تشریحی (مجموعاً {toPersianDigits(allModMcqs.length + allModWrittens.length)} سؤال استاندارد) با تصحیح خودکار و پاسخ‌نامه کامل
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[40px] min-h-[40px] rounded-xl border border-slate-300 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="بستن"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Selector: Full 100-question or Sectioned */}
        {!submitted && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              {
                id: 'full' as ChapterExamMode,
                label: `جامع (${toPersianDigits(allModMcqs.length + allModWrittens.length)} سؤال)`,
                sub: 'تستی + تشریحی کامل',
                icon: Layers,
              },
              {
                id: 'mcq' as ChapterExamMode,
                label: `فقط تستی (${toPersianDigits(allModMcqs.length)})`,
                sub: 'چهارگزینه‌ای فصل',
                icon: ListChecks,
              },
              {
                id: 'written' as ChapterExamMode,
                label: `فقط تشریحی (${toPersianDigits(allModWrittens.length)})`,
                sub: 'پاسخ‌نامه کامل',
                icon: FileText,
              },
              {
                id: 'quick' as ChapterExamMode,
                label: `سریع منتخب (${toPersianDigits(quickMcqs.length + Math.min(3, allModWrittens.length))})`,
                sub: 'مرور سریع فصل',
                icon: Award,
              },
            ].map((item) => {
              const Icon = item.icon;
              const active = mode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchMode(item.id)}
                  className={`rounded-xl border p-2.5 text-right transition ${
                    active
                      ? 'border-sky-600 bg-sky-50 dark:bg-sky-950/40 text-sky-900 dark:text-sky-100 ring-1 ring-sky-500'
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold">
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{item.label}</span>
                  </div>
                  <div className="text-[11px] opacity-75 mt-0.5">{item.sub}</div>
                </button>
              );
            })}
          </div>
        )}

        {/* Progress Bar */}
        {!submitted && (
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/50 rounded-xl px-3.5 py-2 border border-slate-200 dark:border-slate-800">
            <span>
              حالت فعال: <strong>{toPersianDigits(totalQuestions)} سؤال</strong>
              {mcqs.length > 0 && ` · تستی پاسخ‌داده‌شده: ${toPersianDigits(answeredMcqCount)} از ${toPersianDigits(mcqs.length)}`}
              {writtens.length > 0 && ` · تشریحی پاسخ‌داده‌شده: ${toPersianDigits(answeredWrittenCount)} از ${toPersianDigits(writtens.length)}`}
            </span>
            <button
              type="button"
              onClick={handleFinishChapterExam}
              className="rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 text-xs font-bold"
            >
              ثبت و تصحیح خودکار
            </button>
          </div>
        )}

        {submitted && (
          <Card className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-bold text-emerald-900 dark:text-emerald-100">
                آزمون با تصحیح خودکار سیستم ثبت شد!
                {mcqs.length > 0 && ` نمره تستی: ${toPersianDigits(mcqPercent)}٪ (${toPersianDigits(correctMcqCount)} از ${toPersianDigits(mcqs.length)})`}
                {writtens.length > 0 && ` · نمره تشریحی هوشمند: ${toPersianDigits(writtenSummary.earned)} از ${toPersianDigits(writtenSummary.max)} (${toPersianDigits(writtenSummary.percent)}٪)`}
              </div>
              <span className="text-xs text-emerald-800 dark:text-emerald-200">
                پاسخ‌نامه کامل فعال شد.
              </span>
            </div>
          </Card>
        )}

        <HorizontalPager
          pages={pagerPages}
          currentIndex={safePageIdx}
          onChangeIndex={setPageIdx}
          prevLabel="بخش قبلی"
          nextLabel="بخش بعدی"
        >
          {activeTabId === 'mcq-part' ? (
            <div className="space-y-3">
              {mcqTotalPages > 1 && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-xs">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    صفحه {toPersianDigits(safeMcqSubPage + 1)} از {toPersianDigits(mcqTotalPages)} (سؤالات{' '}
                    {toPersianDigits(safeMcqSubPage * ITEMS_PER_PAGE + 1)} تا{' '}
                    {toPersianDigits(Math.min((safeMcqSubPage + 1) * ITEMS_PER_PAGE, mcqs.length))})
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={safeMcqSubPage === 0}
                      onClick={() => setMcqSubPage((p) => Math.max(0, p - 1))}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <ChevronRight className="w-3.5 h-3.5" /> قبلی
                    </button>
                    <button
                      type="button"
                      disabled={safeMcqSubPage >= mcqTotalPages - 1}
                      onClick={() => setMcqSubPage((p) => Math.min(mcqTotalPages - 1, p + 1))}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      بعدی <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {visibleMcqs.map((q, localIdx) => {
                const idx = safeMcqSubPage * ITEMS_PER_PAGE + localIdx;
                const picked = mcqAnswers[q.id];
                const isRight = picked === q.correctIndex;
                return (
                  <div
                    key={q.id}
                    className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                        {toPersianDigits(idx + 1)}. {q.question}
                      </div>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        سطح {LEVEL_LABELS[q.level]} · {q.topic}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt, oi) => {
                        const selected = picked === oi;
                        const isCorrectOpt = oi === q.correctIndex;
                        let cls =
                          'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200';
                        if (submitted) {
                          if (isCorrectOpt) {
                            cls =
                              'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-100 font-semibold';
                          } else if (selected && !isCorrectOpt) {
                            cls =
                              'border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-100';
                          }
                        } else if (selected) {
                          cls =
                            'border-sky-600 bg-sky-50 dark:bg-sky-950/50 text-sky-900 dark:text-sky-100 ring-1 ring-sky-600';
                        }
                        return (
                          <button
                            key={oi}
                            type="button"
                            disabled={submitted}
                            onClick={() => setMcqAnswers((prev) => ({ ...prev, [q.id]: oi }))}
                            className={`min-h-[42px] px-3 py-2 rounded-xl border text-right text-xs font-medium ${cls}`}
                          >
                            {toPersianDigits(oi + 1)}) {opt}
                          </button>
                        );
                      })}
                    </div>

                    {submitted && (
                      <div className="space-y-2 pt-1">
                        <div
                          className={`p-2.5 rounded-lg text-xs flex items-start gap-2 ${
                            isRight
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100'
                              : 'bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-100'
                          }`}
                        >
                          {isRight ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          ) : (
                            <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                          )}
                          <div>
                            <strong>پاسخ صحیح (گزینه {toPersianDigits(q.correctIndex + 1)}):</strong> {q.explanation}
                          </div>
                        </div>

                        {q.wrongOptionsReasons && q.wrongOptionsReasons.length > 0 && (
                          <div className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px] sm:text-xs space-y-1 text-slate-700 dark:text-slate-300">
                            <div className="font-bold text-slate-900 dark:text-white">
                              تحلیل دلیل نادرستی سایر گزینه‌ها:
                            </div>
                            {q.options.map((optText, oi) => {
                              if (oi === q.correctIndex) return null;
                              const reason = q.wrongOptionsReasons?.[oi];
                              if (!reason) return null;
                              const wasWrongPick = picked === oi;
                              return (
                                <div
                                  key={oi}
                                  className={
                                    wasWrongPick
                                      ? 'text-rose-700 dark:text-rose-300 font-medium'
                                      : 'text-slate-600 dark:text-slate-400'
                                  }
                                >
                                  • <strong>گزینه {toPersianDigits(oi + 1)} ({optText}):</strong> {reason}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

              {mcqTotalPages > 1 && (
                <div className="flex flex-wrap items-center justify-center gap-1.5 pt-2">
                  {Array.from({ length: mcqTotalPages }).map((_, pi) => (
                    <button
                      key={pi}
                      type="button"
                      onClick={() => setMcqSubPage(pi)}
                      className={`min-w-[34px] h-8 rounded-lg border text-xs font-bold ${
                        pi === safeMcqSubPage
                          ? 'bg-sky-700 border-sky-700 text-white'
                          : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {toPersianDigits(pi + 1)}
                    </button>
                  ))}
                </div>
              )}

              {!submitted && (
                writtens.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => setPageIdx(1)}
                    className="w-full min-h-[44px] rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-xs sm:text-sm font-bold"
                  >
                    ادامه به بخش دوم (سؤالات تشریحی فصل) ←
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleFinishChapterExam}
                    className="w-full min-h-[46px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold"
                  >
                    ثبت بخش تستی و مشاهده پاسخ‌نامه کامل
                  </button>
                )
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {writtenTotalPages > 1 && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-xs">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    صفحه {toPersianDigits(safeWrittenSubPage + 1)} از {toPersianDigits(writtenTotalPages)} (سؤالات{' '}
                    {toPersianDigits(safeWrittenSubPage * ITEMS_PER_PAGE + 1)} تا{' '}
                    {toPersianDigits(Math.min((safeWrittenSubPage + 1) * ITEMS_PER_PAGE, writtens.length))})
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={safeWrittenSubPage === 0}
                      onClick={() => setWrittenSubPage((p) => Math.max(0, p - 1))}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <ChevronRight className="w-3.5 h-3.5" /> قبلی
                    </button>
                    <button
                      type="button"
                      disabled={safeWrittenSubPage >= writtenTotalPages - 1}
                      onClick={() => setWrittenSubPage((p) => Math.min(writtenTotalPages - 1, p + 1))}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      بعدی <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {visibleWrittens.map((w, localIdx) => {
                const idx = safeWrittenSubPage * ITEMS_PER_PAGE + localIdx;
                const userTxt = writtenAnswers[w.id] || '';
                const evalRes = submitted
                  ? evaluateWrittenSemanticConcepts(userTxt.trim(), w.semanticConceptGroups, w.maxPoints)
                  : null;
                return (
                  <div
                    key={w.id}
                    className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <FileText className="w-4 h-4 text-sky-600 shrink-0" />
                        {toPersianDigits(idx + 1)}. {w.prompt}
                      </span>
                      <span className="text-[11px] text-slate-500 shrink-0">
                        {toPersianDigits(w.maxPoints)} نمره
                      </span>
                    </div>
                    <textarea
                      rows={3}
                      disabled={submitted}
                      value={userTxt}
                      onChange={(e) => setWrittenAnswers((prev) => ({ ...prev, [w.id]: e.target.value }))}
                      placeholder="پاسخ تشریحی خود را اینجا بنویسید..."
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white"
                    />
                    {submitted && (
                      <div className="space-y-2">
                        {evalRes && (
                          <div className="text-[11px] font-bold text-sky-700 dark:text-sky-400">
                            نمره خودکار سیستم: {toPersianDigits(evalRes.suggestedScore)} از {toPersianDigits(w.maxPoints)} (پوشش {toPersianDigits(evalRes.matchedGroups)} از {toPersianDigits(evalRes.totalGroups)} محور کلیدی)
                          </div>
                        )}
                        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-900 dark:text-emerald-100 leading-relaxed">
                          <strong>پاسخ‌نامه تشریحی کامل:</strong> {w.suggestedAnswer}
                        </div>
                        <div className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px] space-y-1">
                          <div className="font-bold text-slate-800 dark:text-slate-200">بارم‌بندی تصحیح:</div>
                          {w.gradingRubric.map((r) => (
                            <div key={r.id} className="flex justify-between gap-2 text-slate-600 dark:text-slate-400">
                              <span>• {r.label} ({r.guidance})</span>
                              <span className="font-bold tabular-nums text-sky-700 dark:text-sky-400 shrink-0">
                                {toPersianDigits(r.maxPoints)} نمره
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

              {writtenTotalPages > 1 && (
                <div className="flex flex-wrap items-center justify-center gap-1.5 pt-2">
                  {Array.from({ length: writtenTotalPages }).map((_, pi) => (
                    <button
                      key={pi}
                      type="button"
                      onClick={() => setWrittenSubPage(pi)}
                      className={`min-w-[34px] h-8 rounded-lg border text-xs font-bold ${
                        pi === safeWrittenSubPage
                          ? 'bg-sky-700 border-sky-700 text-white'
                          : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {toPersianDigits(pi + 1)}
                    </button>
                  ))}
                </div>
              )}

              {!submitted && (
                <button
                  type="button"
                  onClick={handleFinishChapterExam}
                  className="w-full min-h-[46px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold"
                >
                  ثبت آزمون و مشاهده پاسخ‌نامه کامل {mcqs.length > 0 ? 'تستی و تشریحی' : 'تشریحی'}
                </button>
              )}
            </div>
          )}
        </HorizontalPager>
      </div>
    </div>
  );
};
