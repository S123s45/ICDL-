import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  FileUp,
  Lock,
  Play,
  RotateCcw,
  Send,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { saveFileToVault } from '../services/fileVault';
import { evaluateWrittenSemanticConcepts, runPracticalFileAutoChecks } from '../services/storage';
import {
  FinalExamAttempt,
  PracticalSubmission,
  SkillModuleId,
  WrittenExamSubmission,
} from '../types/icdl';
import { formatDurationSeconds, formatPersianDate, toPersianDigits } from '../utils/assets';

// ==================== SECTION 9: ANSWER KEYS & GRADING GUIDES ====================
export const AnswerKeysView: React.FC = () => {
  const { activeProfile, content, learningRecord } = useApp();
  const [tab, setTab] = useState<'mcq' | 'written' | 'practical'>('mcq');
  const [moduleFilter, setModuleFilter] = useState<SkillModuleId | 'all'>('all');

  const isAdmin = activeProfile?.role === 'admin';
  const hasSubmittedAnyMcq = Boolean(
    learningRecord && (learningRecord.mcqAttempts.length > 0 || learningRecord.finalExamAttempts.length > 0)
  );
  const hasSubmittedAnyWritten = Boolean(learningRecord && learningRecord.writtenSubmissions.length > 0);
  const hasSubmittedAnyPractical = Boolean(learningRecord && learningRecord.practicalSubmissions.length > 0);
  const hasActiveDraft = Boolean(learningRecord?.activeMcqDraft);

  const unlockedMcqQuestionIds = useMemo(() => {
    const set = new Set<string>();
    learningRecord?.mcqAttempts.forEach((a) => a.questionIds.forEach((id) => set.add(id)));
    learningRecord?.finalExamAttempts.forEach((a) => a.mcqQuestionIds.forEach((id) => set.add(id)));
    return set;
  }, [learningRecord]);

  const unlockedWrittenIds = useMemo(() => {
    const set = new Set<string>();
    learningRecord?.writtenSubmissions.forEach((s) => s.answers.forEach((a) => set.add(a.questionId)));
    return set;
  }, [learningRecord]);

  const unlockedPracticalIds = useMemo(() => {
    const set = new Set<string>();
    learningRecord?.practicalSubmissions.forEach((s) => set.add(s.taskId));
    return set;
  }, [learningRecord]);

  if (!activeProfile || !learningRecord) return null;

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4 dark:border-slate-800">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">کلید سوالات و راهنمای تصحیح</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          پاسخ‌های تشریحی، روبریک‌های نمره‌دهی و مراحل حل گام‌به‌گام آزمون‌های عملی — برای حفظ اعتبار ارزشیابی، کلید هر آزمون فقط پس از ارسال آزمون توسط دانشجو باز می‌شود (مالک / مدیر همیشه دسترسی دارد).
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setTab('mcq')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition ${
              tab === 'mcq'
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            کلید چهارگزینه‌ای
          </button>
          <button
            type="button"
            onClick={() => setTab('written')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition ${
              tab === 'written'
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            راهنمای تصحیح تشریحی
          </button>
          <button
            type="button"
            onClick={() => setTab('practical')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition ${
              tab === 'practical'
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            راهنمای حل و بارم عملی
          </button>
        </div>

        <select
          value={moduleFilter}
          onChange={(e) => setModuleFilter(e.target.value as SkillModuleId | 'all')}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
        >
          <option value="all">همه مهارت‌ها</option>
          {content.modules.map((m) => (
            <option key={m.id} value={m.id}>
              {m.code} · {m.softwareName}
            </option>
          ))}
        </select>
      </div>

      {/* MCQ Keys */}
      {tab === 'mcq' && (
        <div className="space-y-3">
          {hasActiveDraft && !isAdmin ? (
            <div className="flex items-center gap-3 rounded-xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
              <Lock className="h-5 w-5 shrink-0" />
              <span>
                شما هم‌اکنون یک آزمون چهارگزینه‌ای ناتمام دارید. تا پیش از ثبت نهایی آن آزمون، کلید سوالات قفل است.
              </span>
            </div>
          ) : !isAdmin && !hasSubmittedAnyMcq ? (
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
              <Lock className="h-5 w-5 shrink-0 text-slate-400" />
              <span>
                برای مشاهده کلید سوالات چهارگزینه‌ای، ابتدا در یک آزمون چهارگزینه‌ای شرکت کرده و پاسخ خود را ثبت نمایید.
              </span>
            </div>
          ) : (
            content.mcqQuestions
              .filter((q) => (moduleFilter === 'all' ? true : q.moduleId === moduleFilter))
              .filter((q) => isAdmin || unlockedMcqQuestionIds.has(q.id))
              .map((q, idx) => (
                <div
                  key={q.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    {toPersianDigits(idx + 1)}. {q.question}
                  </div>
                  <div className="mt-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    پاسخ صحیح: {q.options[q.correctIndex]}
                  </div>
                  <p className="mt-1.5 text-xs leading-6 text-slate-600 dark:text-slate-300">{q.explanation}</p>
                </div>
              ))
          )}
        </div>
      )}

      {/* Written Keys */}
      {tab === 'written' && (
        <div className="space-y-4">
          {!isAdmin && !hasSubmittedAnyWritten ? (
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
              <Lock className="h-5 w-5 shrink-0 text-slate-400" />
              <span>
                پاسخ‌های پیشنهادی و راهنمای تصحیح هر سوال تشریحی پس از ارسال آن آزمون تشریحی نمایش داده می‌شود.
              </span>
            </div>
          ) : (
            content.writtenQuestions
              .filter((q) => (moduleFilter === 'all' ? true : q.moduleId === moduleFilter))
              .filter((q) => isAdmin || unlockedWrittenIds.has(q.id))
              .map((q, idx) => (
                <div
                  key={q.id}
                  className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    {toPersianDigits(idx + 1)}. {q.prompt}
                  </div>
                  <div className="rounded-lg bg-slate-50 p-3 text-xs leading-7 text-slate-700 dark:bg-slate-950 dark:text-slate-300">
                    <strong>پاسخ پیشنهادی:</strong> {q.suggestedAnswer}
                  </div>
                  <div className="space-y-1 text-xs">
                    <div className="font-semibold text-slate-900 dark:text-white">روبریک نمره‌دهی:</div>
                    {q.gradingRubric.map((r) => (
                      <div key={r.id} className="flex justify-between gap-2 text-slate-600 dark:text-slate-400">
                        <span>
                          • {r.label} ({r.guidance})
                        </span>
                        <span className="shrink-0 font-bold tabular-nums text-sky-700 dark:text-sky-400">
                          {toPersianDigits(r.maxPoints)} نمره
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))
          )}
        </div>
      )}

      {/* Practical Keys */}
      {tab === 'practical' && (
        <div className="space-y-4">
          {!isAdmin && !hasSubmittedAnyPractical ? (
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
              <Lock className="h-5 w-5 shrink-0 text-slate-400" />
              <span>
                روش اجرای گام‌به‌گام و کلید عملی هر مهارت پس از ارسال آزمون عملی همان مهارت برای شما باز می‌شود.
              </span>
            </div>
          ) : (
            content.practicalTasks
              .filter((t) => (moduleFilter === 'all' ? true : t.moduleId === moduleFilter))
              .filter((t) => isAdmin || unlockedPracticalIds.has(t.id))
              .map((t) => (
                <div
                  key={t.id}
                  className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
                >
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">{t.title}</h2>
                  <div>
                    <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      مراحل حل استاندارد گام‌به‌گام:
                    </div>
                    <ol className="mt-2 list-decimal space-y-1.5 pr-5 text-xs leading-6 text-slate-600 dark:text-slate-300">
                      {t.stepByStepProcedure.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ol>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-3 text-xs leading-6 text-slate-700 dark:bg-slate-950 dark:text-slate-300">
                    <strong>نمونه نتیجه قابل قبول:</strong> {t.expectedOutcomeDescription}
                  </div>
                </div>
              ))
          )}
        </div>
      )}
    </div>
  );
};

// ==================== SECTION 10: FINAL COMPREHENSIVE EXAMINATION ====================
export const FinalExamView: React.FC = () => {
  const {
    activeProfile,
    content,
    learningRecord,
    recordWrittenSubmission,
    recordPracticalSubmission,
    recordFinalExamAttempt,
    openLesson,
  } = useApp();

  const [phase, setPhase] = useState<'overview' | 'running' | 'result'>('overview');
  const [activeTab, setActiveTab] = useState<'mcq' | 'written' | 'practical'>('mcq');
  const [remainingSeconds, setRemainingSeconds] = useState(content.config.finalExamDurationMinutes * 60);
  const [mcqIds, setMcqIds] = useState<string[]>([]);
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, number>>({});
  const [writtenIds, setWrittenIds] = useState<string[]>([]);
  const [writtenAnswers, setWrittenAnswers] = useState<Record<string, string>>({});
  const [practicalTaskId, setPracticalTaskId] = useState<string>('');
  const [practicalFile, setPracticalFile] = useState<File | null>(null);
  const [latestResult, setLatestResult] = useState<FinalExamAttempt | null>(null);

  useEffect(() => {
    if (phase !== 'running') return;
    if (remainingSeconds <= 0) {
      handleSubmitFinalExam();
      return;
    }
    const timer = setInterval(() => setRemainingSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, remainingSeconds]);

  if (!activeProfile || !learningRecord) return null;

  const totalLessons = content.lessons.length;
  const completedLessons = learningRecord.completedLessonIds.filter((id) =>
    content.lessons.some((l) => l.id === id)
  ).length;
  const isLockedBySetting = content.config.requireAllLessonsForFinal && completedLessons < totalLessons;

  const startFinalExam = () => {
    // Draw balanced random MCQs from all 7 modules
    const selectedMcq: string[] = [];
    const perMod = Math.max(1, Math.floor(content.config.finalExamMcqCount / 7));
    content.modules.forEach((m) => {
      const modQs = content.mcqQuestions.filter((q) => q.moduleId === m.id).sort(() => Math.random() - 0.5);
      selectedMcq.push(...modQs.slice(0, perMod).map((q) => q.id));
    });
    // Draw 3 random written questions
    const selectedWritten = [...content.writtenQuestions]
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map((q) => q.id);
    // Pick 1 core office practical task randomly (Word / Excel / PowerPoint / Access)
    const officeTasks = content.practicalTasks.filter((t) =>
      ['word-processing', 'spreadsheets', 'presentation', 'database'].includes(t.moduleId)
    );
    const chosenPractical = (officeTasks[Math.floor(Math.random() * officeTasks.length)] || content.practicalTasks[0]).id;

    setMcqIds(selectedMcq);
    setMcqAnswers({});
    setWrittenIds(selectedWritten);
    setWrittenAnswers({});
    setPracticalTaskId(chosenPractical);
    setPracticalFile(null);
    setRemainingSeconds(content.config.finalExamDurationMinutes * 60);
    setActiveTab('mcq');
    setPhase('running');
  };

  const handleSubmitFinalExam = async () => {
    // 1. Grade MCQ automatically + module breakdown
    const moduleBreakdown = {} as Record<SkillModuleId, { correct: number; total: number }>;
    content.modules.forEach((m) => {
      moduleBreakdown[m.id] = { correct: 0, total: 0 };
    });

    let mcqCorrect = 0;
    mcqIds.forEach((id) => {
      const q = content.mcqQuestions.find((x) => x.id === id);
      if (!q) return;
      moduleBreakdown[q.moduleId].total += 1;
      if (mcqAnswers[id] === q.correctIndex) {
        mcqCorrect += 1;
        moduleBreakdown[q.moduleId].correct += 1;
      }
    });
    const mcqPct = mcqIds.length > 0 ? Math.round((mcqCorrect / mcqIds.length) * 100) : 0;

    // 2. Save Written portion for instructor grading
    const wQuestions = writtenIds
      .map((id) => content.writtenQuestions.find((q) => q.id === id))
      .filter((q): q is NonNullable<typeof q> => Boolean(q));
    const wSubId = `final_wr_${Date.now()}`;
    const wAnswers = wQuestions.map((q) => {
      const txt = (writtenAnswers[q.id] || '').trim();
      const sem = evaluateWrittenSemanticConcepts(txt, q.semanticConceptGroups, q.maxPoints);
      return {
        questionId: q.id,
        textAnswer: txt,
        autoConceptMatchScore: sem.suggestedScore,
        autoMatchedConcepts: sem.matchedGroups,
        totalConceptGroups: sem.totalGroups,
      };
    });
    const wMax = wQuestions.reduce((s, q) => s + q.maxPoints, 0);
    const wAuto = wAnswers.reduce((s, a) => s + a.autoConceptMatchScore, 0);
    const writtenSub: WrittenExamSubmission = {
      id: wSubId,
      profileId: activeProfile.id,
      profileName: activeProfile.name,
      moduleId: 'all',
      submittedAt: new Date().toISOString(),
      answers: wAnswers,
      status: 'pending_review',
      totalMaxPoints: wMax,
      earnedPoints: wAuto,
    };
    recordWrittenSubmission(writtenSub);

    // 3. Save Practical file if attached
    let pSubId: string | undefined;
    const pTask = content.practicalTasks.find((t) => t.id === practicalTaskId);
    if (practicalFile && pTask) {
      const stored = await saveFileToVault(practicalFile);
      const checks = await runPracticalFileAutoChecks(practicalFile, pTask);
      const autoPct = checks.length > 0 ? Math.round((checks.filter((c) => c.passed).length / checks.length) * 100) : 0;
      pSubId = `final_pr_${Date.now()}`;
      const pSub: PracticalSubmission = {
        id: pSubId,
        profileId: activeProfile.id,
        profileName: activeProfile.name,
        taskId: pTask.id,
        moduleId: pTask.moduleId,
        mode: 'desktop_upload',
        submittedAt: new Date().toISOString(),
        fileId: stored.id,
        fileName: stored.name,
        fileSize: stored.size,
        learnerNotes: 'ارسال‌شده به عنوان بخش عملی آزمون جامع نهایی ICDL',
        autoChecks: checks,
        autoScorePercent: autoPct,
        status: 'pending_review',
        criterionScores: {},
        totalMaxPoints: pTask.rubric.reduce((s, r) => s + r.maxPoints, 0),
        earnedPoints: 0,
      };
      recordPracticalSubmission(pSub);
    }

    // 4. Identify recommended lessons from weak modules
    const weakModuleIds = (Object.entries(moduleBreakdown) as [SkillModuleId, { correct: number; total: number }][])
      .filter(([, s]) => s.total > 0 && s.correct / s.total < 0.7)
      .map(([mId]) => mId);
    const recommendedLessonIds = content.lessons
      .filter((l) => weakModuleIds.includes(l.moduleId))
      .slice(0, 4)
      .map((l) => l.id);

    const attempt: FinalExamAttempt = {
      id: `final_${Date.now()}`,
      profileId: activeProfile.id,
      profileName: activeProfile.name,
      startedAt: new Date(Date.now() - (content.config.finalExamDurationMinutes * 60 - remainingSeconds) * 1000).toISOString(),
      submittedAt: new Date().toISOString(),
      passingScore: content.config.finalExamPassingScore,
      mcqQuestionIds: mcqIds,
      mcqAnswers,
      mcqScorePercent: mcqPct,
      writtenSubmissionId: wSubId,
      practicalTaskId,
      practicalSubmissionId: pSubId,
      combinedScorePercent: mcqPct,
      status: 'pending_manual_grading',
      moduleBreakdown,
      recommendedLessonIds,
    };

    recordFinalExamAttempt(attempt);
    setLatestResult(attempt);
    setPhase('result');
  };

  if (phase === 'running') {
    const pTask = content.practicalTasks.find((t) => t.id === practicalTaskId);
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <h1 className="text-lg font-bold text-slate-900 dark:text-white">آزمون جامع نهایی هفت مهارت ICDL</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              شامل {toPersianDigits(mcqIds.length)} سوال تستی، {toPersianDigits(writtenIds.length)} سوال تشریحی و ۱ تکلیف عملی
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-bold tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white">
              <Clock className="h-4 w-4" />
              <span>{formatDurationSeconds(remainingSeconds)}</span>
            </div>
            <button
              type="button"
              onClick={handleSubmitFinalExam}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-800"
            >
              <Send className="h-3.5 w-3.5" />
              <span>ثبت نهایی آزمون جامع</span>
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setActiveTab('mcq')}
            className={`flex-1 rounded-md py-2 text-xs font-medium ${
              activeTab === 'mcq' ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            بخش ۱: چهارگزینه‌ای ({toPersianDigits(Object.keys(mcqAnswers).length)}/{toPersianDigits(mcqIds.length)})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('written')}
            className={`flex-1 rounded-md py-2 text-xs font-medium ${
              activeTab === 'written' ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            بخش ۲: تشریحی ({toPersianDigits(writtenIds.length)} سوال)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('practical')}
            className={`flex-1 rounded-md py-2 text-xs font-medium ${
              activeTab === 'practical' ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            بخش ۳: تکلیف عملی ({practicalFile ? 'فایل انتخاب شد' : 'بارگذاری فایل'})
          </button>
        </div>

        {activeTab === 'mcq' && (
          <div className="space-y-4">
            {mcqIds.map((id, idx) => {
              const q = content.mcqQuestions.find((x) => x.id === id);
              if (!q) return null;
              return (
                <div key={id} className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    {toPersianDigits(idx + 1)}. {q.question}
                  </div>
                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {q.options.map((opt, oIdx) => (
                      <button
                        key={oIdx}
                        type="button"
                        onClick={() => setMcqAnswers((prev) => ({ ...prev, [id]: oIdx }))}
                        className={`rounded-lg border px-3 py-2.5 text-right text-xs transition ${
                          mcqAnswers[id] === oIdx
                            ? 'border-sky-700 bg-sky-50 font-semibold text-sky-950 dark:border-sky-500 dark:bg-sky-950/60 dark:text-sky-100'
                            : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'written' && (
          <div className="space-y-4">
            {writtenIds.map((id, idx) => {
              const q = content.writtenQuestions.find((x) => x.id === id);
              if (!q) return null;
              return (
                <div key={id} className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    {toPersianDigits(idx + 1)}. {q.prompt}
                  </div>
                  <textarea
                    rows={4}
                    value={writtenAnswers[id] || ''}
                    onChange={(e) => setWrittenAnswers((prev) => ({ ...prev, [id]: e.target.value }))}
                    placeholder="پاسخ تشریحی خود را بنویسید..."
                    className="mt-3 w-full rounded-lg border border-slate-300 bg-white p-3 text-xs leading-6 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'practical' && pTask && (
          <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">{pTask.title}</h2>
            <p className="text-xs leading-6 text-slate-600 dark:text-slate-300">{pTask.scenario}</p>
            <ol className="list-decimal space-y-1.5 pr-5 text-xs leading-6 text-slate-700 dark:text-slate-300">
              {pTask.instructions.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ol>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-sky-700 px-4 py-2 text-xs font-medium text-white hover:bg-sky-800">
              <FileUp className="h-4 w-4" />
              <span>{practicalFile ? `فایل انتخاب‌شده: ${practicalFile.name}` : 'بارگذاری فایل عملی تکمیل‌شده'}</span>
              <input
                type="file"
                accept={pTask.acceptedExtensions.join(',')}
                onChange={(e) => setPracticalFile(e.target.files?.[0] || null)}
                className="hidden"
              />
            </label>
          </div>
        )}
      </div>
    );
  }

  if (phase === 'result' && latestResult) {
    return (
      <div className="space-y-6">
        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-white">کارنامه آزمون جامع نهایی ICDL</h1>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                نمره بخش چهارگزینه‌ای (تصحیح خودکار):{' '}
                <strong className="tabular-nums text-sky-700 dark:text-sky-400">
                  {toPersianDigits(latestResult.mcqScorePercent)}٪
                </strong>{' '}
                · حد نصاب قبولی: {toPersianDigits(latestResult.passingScore)}٪
              </p>
              <p className="mt-1 text-xs text-amber-700 dark:text-amber-400">
                بخش تشریحی و عملی برای نمره‌دهی دقیق به صف بررسی مالک / مدیر ارسال شدند؛ نمره ترکیبی نهایی پس از ثبت نمره مالک / مدیر به‌روزرسانی می‌شود.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPhase('overview')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-700 px-4 py-2 text-xs font-medium text-white hover:bg-sky-800"
            >
              <RotateCcw className="h-4 w-4" />
              <span>بازگشت به صفحه آزمون جامع</span>
            </button>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {content.modules.map((m) => {
              const stat = latestResult.moduleBreakdown[m.id] || { correct: 0, total: 0 };
              const pct = stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0;
              return (
                <div key={m.id} className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                  <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">{m.softwareName}</div>
                  <div className="mt-1 text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                    {toPersianDigits(pct)}٪ ({toPersianDigits(stat.correct)}/{toPersianDigits(stat.total)})
                  </div>
                </div>
              );
            })}
          </div>

          {latestResult.recommendedLessonIds.length > 0 && (
            <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">درس‌های پیشنهادی برای مرور و تقویت:</h2>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {latestResult.recommendedLessonIds.map((lId) => {
                  const l = content.lessons.find((x) => x.id === lId);
                  if (!l) return null;
                  return (
                    <button
                      key={lId}
                      type="button"
                      onClick={() => openLesson(lId)}
                      className="rounded-lg border border-sky-300 bg-sky-50 px-3 py-1.5 text-xs font-medium text-sky-900 hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-200"
                    >
                      مرور درس: {l.title}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4 dark:border-slate-800">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">آزمون جامع نهایی ICDL (ارزیابی ۷ مهارت)</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          انتخاب تصادفی سوالات از بانک هر هفت مهارت شامل بخش چهارگزینه‌ای، تشریحی و عملی همراه با تحلیل نقاط ضعف و امکان آزمون مجدد
        </p>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-lg border border-slate-200 p-3.5 dark:border-slate-800">
            <div className="text-xs text-slate-500 dark:text-slate-400">مدت زمان آزمون</div>
            <div className="mt-1 text-lg font-bold tabular-nums text-slate-900 dark:text-white">
              {toPersianDigits(content.config.finalExamDurationMinutes)} دقیقه
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 p-3.5 dark:border-slate-800">
            <div className="text-xs text-slate-500 dark:text-slate-400">حد نصاب قبولی</div>
            <div className="mt-1 text-lg font-bold tabular-nums text-slate-900 dark:text-white">
              {toPersianDigits(content.config.finalExamPassingScore)}٪
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 p-3.5 dark:border-slate-800">
            <div className="text-xs text-slate-500 dark:text-slate-400">تعداد سوالات تستی</div>
            <div className="mt-1 text-lg font-bold tabular-nums text-slate-900 dark:text-white">
              {toPersianDigits(content.config.finalExamMcqCount)} سوال تصادفی
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 p-3.5 dark:border-slate-800">
            <div className="text-xs text-slate-500 dark:text-slate-400">آمادگی دروس شما</div>
            <div className="mt-1 text-lg font-bold tabular-nums text-slate-900 dark:text-white">
              {toPersianDigits(completedLessons)} از {toPersianDigits(totalLessons)} درس
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5 dark:border-slate-800">
          <p className="text-xs leading-6 text-slate-600 dark:text-slate-400">
            {isLockedBySetting
              ? 'مالک / مدیر شرط تکمیل همه درس‌ها را پیش از شرکت در آزمون جامع فعال کرده است.'
              : 'توصیه می‌شود پس از مطالعه درس‌های هر ۷ مهارت در آزمون جامع شرکت کنید؛ امکان تکرار آزمون در هر زمان وجود دارد.'}
          </p>
          <button
            type="button"
            disabled={isLockedBySetting}
            onClick={startFinalExam}
            className="inline-flex items-center gap-2 rounded-lg bg-sky-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0"
          >
            <Play className="h-4 w-4" />
            <span>شروع آزمون جامع نهایی</span>
          </button>
        </div>
      </section>

      {/* Final Exam History */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">سوابق آزمون‌های جامع نهایی شما</h2>
        {learningRecord.finalExamAttempts.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
            هنوز در آزمون جامع نهایی شرکت نکرده‌اید.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
            {learningRecord.finalExamAttempts.map((fa) => (
              <div key={fa.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">
                    آزمون جامع · {formatPersianDate(fa.submittedAt)}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    تستی: {toPersianDigits(fa.mcqScorePercent)}٪ · تشریحی:{' '}
                    {fa.writtenScorePercent !== undefined ? `${toPersianDigits(fa.writtenScorePercent)}٪` : 'در انتظار مالک / مدیر'} · عملی:{' '}
                    {fa.practicalScorePercent !== undefined ? `${toPersianDigits(fa.practicalScorePercent)}٪` : 'در انتظار مالک / مدیر'}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1 text-xs font-bold tabular-nums text-sky-700 dark:text-sky-400">
                    {fa.status === 'passed' ? (
                      <>
                        <Award className="h-4 w-4 text-emerald-600" />
                        <span className="text-emerald-700 dark:text-emerald-400">
                          قبول ({toPersianDigits(fa.combinedScorePercent)}٪)
                        </span>
                      </>
                    ) : fa.status === 'failed' ? (
                      <span className="text-rose-700 dark:text-rose-400">
                        نیاز به آزمون مجدد ({toPersianDigits(fa.combinedScorePercent)}٪)
                      </span>
                    ) : (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-amber-600" />
                        <span className="text-amber-700 dark:text-amber-400">
                          تستی ثبت شد ({toPersianDigits(fa.mcqScorePercent)}٪)
                        </span>
                      </>
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setLatestResult(fa);
                      setPhase('result');
                    }}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200"
                  >
                    تحلیل کارنامه
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
