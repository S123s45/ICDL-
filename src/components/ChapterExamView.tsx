import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, FileText, X, XCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { evaluateWrittenSemanticConcepts } from '../services/storage';
import { SkillModuleId } from '../types/icdl';
import { toPersianDigits } from '../utils/assets';
import { Card } from './CommonUI';
import { HorizontalPager } from './HorizontalPager';

interface ChapterExamModalProps {
  moduleId: SkillModuleId;
  onClose: () => void;
}

export const ChapterExamModal: React.FC<ChapterExamModalProps> = ({ moduleId, onClose }) => {
  const { activeProfile, content, recordMcqAttempt, recordWrittenSubmission } = useApp();

  const moduleInfo = content.modules.find((m) => m.id === moduleId);
  const mcqs = useMemo(
    () => content.mcqQuestions.filter((q) => q.moduleId === moduleId).slice(0, 8),
    [content.mcqQuestions, moduleId]
  );
  const writtens = useMemo(
    () => content.writtenQuestions.filter((w) => w.moduleId === moduleId).slice(0, 3),
    [content.writtenQuestions, moduleId]
  );

  const [pageIdx, setPageIdx] = useState(0);
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, number>>({});
  const [writtenAnswers, setWrittenAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const handleFinishChapterExam = () => {
    // Score MCQ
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
        durationSeconds: 300,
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
        status: 'pending_review',
        totalMaxPoints: maxPts,
        earnedPoints: earnedPts,
      });
    }

    setSubmitted(true);
  };

  const correctMcqCount = mcqs.filter((q) => mcqAnswers[q.id] === q.correctIndex).length;
  const mcqPercent = mcqs.length > 0 ? Math.round((correctMcqCount / mcqs.length) * 100) : 0;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-3 sm:p-5">
      <div className="w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl p-4 sm:p-6 space-y-4">
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />
              <span>آزمون جامع فصل: {moduleInfo?.title}</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              شامل {toPersianDigits(mcqs.length)} سوال تستی + {toPersianDigits(writtens.length)} سوال تشریحی همراه با پاسخ‌نامه کامل پایان فصل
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

        {submitted && (
          <Card className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-bold text-emerald-900 dark:text-emerald-100">
                آزمون جامع فصل ثبت شد! نمره بخش تستی: {toPersianDigits(mcqPercent)}٪ (
                {toPersianDigits(correctMcqCount)} از {toPersianDigits(mcqs.length)} صحیح)
              </div>
              <span className="text-xs text-emerald-800 dark:text-emerald-200">
                پاسخ‌نامه کامل تستی و تشریحی در زیر باز شده است.
              </span>
            </div>
          </Card>
        )}

        <HorizontalPager
          pages={[
            { id: 'mcq-part', label: submitted ? 'پاسخ‌نامه تستی فصل' : `بخش اول: سوالات تستی (${toPersianDigits(mcqs.length)})` },
            { id: 'written-part', label: submitted ? 'پاسخ‌نامه تشریحی فصل' : `بخش دوم: سوالات تشریحی (${toPersianDigits(writtens.length)})` },
          ]}
          currentIndex={pageIdx}
          onChangeIndex={setPageIdx}
          prevLabel="بخش تستی"
          nextLabel="بخش تشریحی"
        >
          {pageIdx === 0 ? (
            <div className="space-y-3">
              {mcqs.map((q, idx) => {
                const picked = mcqAnswers[q.id];
                const isRight = picked === q.correctIndex;
                return (
                  <div
                    key={q.id}
                    className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-2.5"
                  >
                    <div className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                      {toPersianDigits(idx + 1)}. {q.question}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt, oi) => {
                        const selected = picked === oi;
                        const isCorrectOpt = oi === q.correctIndex;
                        let cls =
                          'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200';
                        if (submitted) {
                          if (isCorrectOpt) {
                            cls = 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-100';
                          } else if (selected && !isCorrectOpt) {
                            cls = 'border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-100';
                          }
                        } else if (selected) {
                          cls = 'border-sky-600 bg-sky-50 dark:bg-sky-950/50 text-sky-900 dark:text-sky-100 ring-1 ring-sky-600';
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
                          <strong>پاسخ تشریحی:</strong> {q.explanation}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-3">
              {writtens.map((w, idx) => {
                const userTxt = writtenAnswers[w.id] || '';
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
                      <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-900 dark:text-emerald-100 leading-relaxed">
                        <strong>پاسخ‌نامه تشریحی رسمی:</strong> {w.suggestedAnswer}
                      </div>
                    )}
                  </div>
                );
              })}

              {!submitted && (
                <button
                  type="button"
                  onClick={handleFinishChapterExam}
                  className="w-full min-h-[46px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold"
                >
                  ثبت آزمون جامع فصل و مشاهده پاسخ‌نامه کامل تستی و تشریحی
                </button>
              )}
            </div>
          )}
        </HorizontalPager>
      </div>
    </div>
  );
};
