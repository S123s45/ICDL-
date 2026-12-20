import React, { useState } from 'react';
import { CheckCircle2, Clock, Download, FileUp, Send } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { downloadVaultFile, saveFileToVault } from '../services/fileVault';
import { evaluateWrittenSemanticConcepts } from '../services/storage';
import { SkillModuleId, WrittenExamSubmission, WrittenSubmissionAnswer } from '../types/icdl';
import { formatPersianDate, LEVEL_LABELS, toPersianDigits } from '../utils/assets';

export const WrittenExamView: React.FC = () => {
  const { activeProfile, content, learningRecord, recordWrittenSubmission } = useApp();
  const [selectedModule, setSelectedModule] = useState<SkillModuleId | 'all'>('computer-essentials');
  const [inProgress, setInProgress] = useState(false);
  const [answersText, setAnswersText] = useState<Record<string, string>>({});
  const [attachments, setAttachments] = useState<Record<string, { id: string; name: string; size: number }>>({});
  const [activeSubmissionView, setActiveSubmissionView] = useState<WrittenExamSubmission | null>(null);

  if (!activeProfile || !learningRecord) return null;

  const moduleQuestions =
    selectedModule === 'all'
      ? content.writtenQuestions.slice(0, 7)
      : content.writtenQuestions.filter((q) => q.moduleId === selectedModule);

  const handleFileAttach = async (questionId: string, file?: File) => {
    if (!file) return;
    const saved = await saveFileToVault(file);
    setAttachments((prev) => ({ ...prev, [questionId]: { id: saved.id, name: saved.name, size: saved.size } }));
  };

  const handleSubmitWritten = () => {
    const answers: WrittenSubmissionAnswer[] = moduleQuestions.map((q) => {
      const text = (answersText[q.id] || '').trim();
      const semantic = evaluateWrittenSemanticConcepts(text, q.semanticConceptGroups, q.maxPoints);
      const att = attachments[q.id];
      return {
        questionId: q.id,
        textAnswer: text,
        attachmentId: att?.id,
        attachmentName: att?.name,
        attachmentSize: att?.size,
        autoConceptMatchScore: semantic.suggestedScore,
        autoMatchedConcepts: semantic.matchedGroups,
        totalConceptGroups: semantic.totalGroups,
      };
    });

    const totalMax = moduleQuestions.reduce((acc, q) => acc + q.maxPoints, 0);
    const autoEarned = answers.reduce((acc, a) => acc + a.autoConceptMatchScore, 0);

    const submission: WrittenExamSubmission = {
      id: `wr_sub_${Date.now()}`,
      profileId: activeProfile.id,
      profileName: activeProfile.name,
      moduleId: selectedModule,
      submittedAt: new Date().toISOString(),
      answers,
      status: 'pending_review',
      totalMaxPoints: totalMax,
      earnedPoints: autoEarned,
    };

    recordWrittenSubmission(submission);
    setInProgress(false);
    setAnswersText({});
    setAttachments({});
    setActiveSubmissionView(submission);
  };

  if (inProgress) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <h1 className="text-lg font-bold text-slate-900 dark:text-white">آزمون تشریحی در حال انجام</h1>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              پاسخ‌ها بر اساس مفاهیم کلیدی و نه صرفاً تطابق دقیق واژگان پیش‌ارزیابی می‌شوند و نمره قطعی توسط مالک / مدیر ثبت می‌گردد.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setInProgress(false)}
            className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            انصراف
          </button>
        </div>

        <div className="space-y-5">
          {moduleQuestions.map((q, idx) => (
            <div
              key={q.id}
              className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>
                  سوال {toPersianDigits(idx + 1)} · {q.topic} · سطح {LEVEL_LABELS[q.level]}
                </span>
                <span className="font-semibold tabular-nums text-sky-700 dark:text-sky-400">
                  بارم: {toPersianDigits(q.maxPoints)} نمره
                </span>
              </div>
              <p className="mt-2 text-sm font-bold leading-7 text-slate-900 dark:text-white">{q.prompt}</p>

              <textarea
                rows={5}
                value={answersText[q.id] || ''}
                onChange={(e) => setAnswersText((prev) => ({ ...prev, [q.id]: e.target.value }))}
                placeholder="پاسخ تشریحی خود را به زبان ساده و با ذکر نکات کلیدی اینجا بنویسید..."
                className="mt-3 w-full rounded-lg border border-slate-300 bg-white p-3 text-sm leading-7 text-slate-900 focus:border-sky-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">
                  <FileUp className="h-4 w-4" />
                  <span>
                    {attachments[q.id]
                      ? `فایل پیوست: ${attachments[q.id].name}`
                      : 'پیوست فایل تکمیلی (تصویر، PDF یا سند — اختیاری)'}
                  </span>
                  <input
                    type="file"
                    onChange={(e) => handleFileAttach(q.id, e.target.files?.[0])}
                    className="hidden"
                  />
                </label>
                <span className="text-xs text-slate-400">
                  پاسخ پیشنهادی و راهنمای تصحیح پس از ثبت نهایی نمایش داده می‌شود.
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleSubmitWritten}
            className="inline-flex items-center gap-2 rounded-lg bg-sky-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-sky-800"
          >
            <Send className="h-4 w-4" />
            <span>ثبت نهایی آزمون تشریحی و مشاهده پاسخ پیشنهادی</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4 dark:border-slate-800">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">سامانه آزمون‌های تشریحی و مفهومی</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          ارزیابی درک عمیق مفاهیم همراه با امکان پیوست فایل، پیش‌ارزیابی مفهومی با نمره جزئی، تصحیح مالک / مدیر و پاسخ‌نامه پیشنهادی پس از ارسال
        </p>
      </div>

      {/* Launcher */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">انتخاب مهارت برای آزمون تشریحی</h2>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <select
            value={selectedModule}
            onChange={(e) => setSelectedModule(e.target.value as SkillModuleId | 'all')}
            className="min-w-[260px] rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-sky-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          >
            {content.modules.map((m) => (
              <option key={m.id} value={m.id}>
                مهارت {toPersianDigits(m.order)}: {m.title}
              </option>
            ))}
            <option value="all">آزمون تشریحی ترکیبی (۷ سوال از کل مهارت‌ها)</option>
          </select>

          <button
            type="button"
            onClick={() => {
              setActiveSubmissionView(null);
              setInProgress(true);
            }}
            className="rounded-lg bg-sky-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-sky-800 whitespace-nowrap shrink-0"
          >
            شروع آزمون تشریحی ({toPersianDigits(moduleQuestions.length)} سوال)
          </button>
        </div>
      </section>

      {/* Active Submission Review (Revealed only after submission) */}
      {activeSubmissionView && (
        <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                نتیجه و پاسخ‌نامه تشریحی ({formatPersianDate(activeSubmissionView.submittedAt)})
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {activeSubmissionView.status === 'graded'
                  ? `تصحیح‌شده توسط مالک / مدیر — نمره نهایی: ${toPersianDigits(activeSubmissionView.earnedPoints)} از ${toPersianDigits(activeSubmissionView.totalMaxPoints)}`
                  : `در انتظار تصحیح نهایی مالک / مدیر — برآورد اولیه پوشش مفاهیم: ${toPersianDigits(activeSubmissionView.earnedPoints)} از ${toPersianDigits(activeSubmissionView.totalMaxPoints)}`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveSubmissionView(null)}
              className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            >
              بستن جزئیات
            </button>
          </div>

          {activeSubmissionView.overallFeedback && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs leading-6 text-emerald-950 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200">
              <strong>بازخورد کلی مالک / مدیر:</strong> {activeSubmissionView.overallFeedback}
            </div>
          )}

          {activeSubmissionView.answers.map((ans, idx) => {
            const q = content.writtenQuestions.find((x) => x.id === ans.questionId);
            if (!q) return null;
            return (
              <div key={ans.questionId} className="space-y-3 rounded-lg border border-slate-200 p-4 dark:border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-slate-900 dark:text-white">
                    {toPersianDigits(idx + 1)}. {q.prompt}
                  </span>
                  <span className="shrink-0 font-semibold tabular-nums text-sky-700 dark:text-sky-400">
                    {ans.instructorScore !== undefined
                      ? `نمره مالک / مدیر: ${toPersianDigits(ans.instructorScore)} از ${toPersianDigits(q.maxPoints)}`
                      : `پوشش مفهومی: ${toPersianDigits(ans.autoMatchedConcepts)} از ${toPersianDigits(ans.totalConceptGroups)} محور`}
                  </span>
                </div>

                <div className="rounded-md bg-slate-50 p-3 text-xs leading-6 text-slate-800 dark:bg-slate-950 dark:text-slate-200">
                  <strong>پاسخ ثبت‌شده شما:</strong> {ans.textAnswer || '(متنی ثبت نشده)'}
                  {ans.attachmentId && (
                    <div className="mt-2">
                      <button
                        type="button"
                        onClick={() => downloadVaultFile(ans.attachmentId!, ans.attachmentName)}
                        className="inline-flex items-center gap-1 font-medium text-sky-700 hover:underline dark:text-sky-400"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>دانلود پیوست: {ans.attachmentName}</span>
                      </button>
                    </div>
                  )}
                </div>

                {ans.instructorFeedback && (
                  <div className="text-xs leading-6 text-emerald-800 dark:text-emerald-300">
                    <strong>توضیح مالک / مدیر:</strong> {ans.instructorFeedback}
                  </div>
                )}

                <div className="rounded-md border border-slate-200 p-3 text-xs leading-6 text-slate-700 dark:border-slate-800 dark:text-slate-300">
                  <strong className="text-slate-900 dark:text-white">پاسخ پیشنهادی استاندارد:</strong> {q.suggestedAnswer}
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* Submission History */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">سوابق آزمون‌های تشریحی شما</h2>
        {learningRecord.writtenSubmissions.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
            هنوز آزمون تشریحی ارسال نکرده‌اید.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
            {learningRecord.writtenSubmissions.map((sub) => {
              const modName =
                sub.moduleId === 'all'
                  ? 'آزمون ترکیبی ۷ مهارت'
                  : content.modules.find((m) => m.id === sub.moduleId)?.title || sub.moduleId;
              return (
                <div key={sub.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">{modName}</div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>{formatPersianDate(sub.submittedAt)}</span>
                      <span aria-hidden="true">·</span>
                      {sub.status === 'graded' ? (
                        <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          تصحیح‌شده ({toPersianDigits(sub.earnedPoints)} از {toPersianDigits(sub.totalMaxPoints)})
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-medium text-amber-700 dark:text-amber-400">
                          <Clock className="h-3.5 w-3.5" />
                          در انتظار نمره مالک / مدیر (پیش‌ارزیابی: {toPersianDigits(sub.earnedPoints)})
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveSubmissionView(sub)}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    مشاهده جزئیات و پاسخ پیشنهادی
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
