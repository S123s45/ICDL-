import React, { useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Download,
  Edit3,
  FileText,
  FolderUp,
  Image as ImageIcon,
  MessageSquare,
  Mic,
  PackageCheck,
  Plus,
  Trash2,
  Upload,
  Video as VideoIcon,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { downloadTextFile, downloadVaultFile, saveFileToVault } from '../services/fileVault';
import { parseEmbedVideoUrl } from '../services/storage';
import {
  DifficultyLevel,
  Lesson,
  LessonVisualKey,
  LibraryMediaType,
  MCQQuestion,
  PracticalSubmission,
  SkillModuleId,
  UserRole,
  WrittenExamSubmission,
} from '../types/icdl';
import {
  AVATAR_PRESETS,
  formatBytes,
  formatPersianDate,
  LEVEL_LABELS,
  toPersianDigits,
} from '../utils/assets';
import { ProfileAvatar } from './CommonUI';

type AdminTab =
  | 'grading'
  | 'learners'
  | 'library_media'
  | 'feedback'
  | 'curriculum'
  | 'lessons'
  | 'videos'
  | 'questions';

const VISUAL_KEY_OPTIONS: { value: LessonVisualKey; label: string }[] = [
  { value: 'cpu', label: 'تصویر سخت‌افزاری: پردازنده (CPU)' },
  { value: 'ram', label: 'تصویر سخت‌افزاری: حافظه رم (RAM)' },
  { value: 'storage', label: 'تصویر سخت‌افزاری: هارد و SSD' },
  { value: 'keyboard-mouse', label: 'تصویر سخت‌افزاری: کیبورد و ماوس' },
  { value: 'monitor-printer', label: 'تصویر سخت‌افزاری: نمایشگر و چاپگر' },
  { value: 'windows-desktop', label: 'محیط دسکتاپ ویندوز' },
  { value: 'windows-files', label: 'مدیریت فایل و پوشه در ویندوز' },
  { value: 'network', label: 'مرورگر وب و ارتباطات شبکه' },
  { value: 'cloud-security', label: 'ایمیل، فضای ابری و امنیت سایبری' },
  { value: 'word-doc', label: 'نرم‌افزار Word' },
  { value: 'excel-sheet', label: 'نرم‌افزار Excel' },
  { value: 'powerpoint-slide', label: 'نرم‌افزار PowerPoint' },
  { value: 'access-db', label: 'نرم‌افزار Access' },
  { value: 'cloud-security', label: 'فضای ابری و امنیت سایبری' },
  { value: 'office', label: 'نمای کلی آفیس' },
];

export const AdminPanelView: React.FC = () => {
  const {
    activeProfile,
    profiles,
    content,
    feedbackItems,
    getAllFamilyRecords,
    adminEditProfile,
    deleteProfileById,
    approveLearnerCertificate,
    gradeWrittenSubmission,
    gradePracticalSubmission,
    updateCurriculumConfig,
    updateModule,
    upsertLesson,
    deleteLesson,
    upsertVideo,
    deleteVideo,
    upsertLibraryMedia,
    deleteLibraryMedia,
    upsertMcqQuestion,
    deleteMcqQuestion,
    upsertWrittenQuestion,
    deleteWrittenQuestion,
    markFeedbackReviewed,
    deleteFeedbackItem,
    exportFullFamilyBackup,
    exportContentUpdatePackage,
    importBackupJson,
  } = useApp();

  const [tab, setTab] = useState<AdminTab>('grading');
  const [refreshTick, setRefreshTick] = useState(0);

  // User editor state
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editUserName, setEditUserName] = useState('');
  const [editUserRole, setEditUserRole] = useState<UserRole>('learner');
  const [editUserAvatar, setEditUserAvatar] = useState(AVATAR_PRESETS[0].id);
  const [editUserPin, setEditUserPin] = useState('');
  const [clearUserPin, setClearUserPin] = useState(false);

  // Admin Offline Library Upload state
  const [mediaMod, setMediaMod] = useState<SkillModuleId>('computer-essentials');
  const [mediaType, setMediaType] = useState<LibraryMediaType>('pdf');
  const [mediaTitle, setMediaTitle] = useState('');
  const [mediaDesc, setMediaDesc] = useState('');
  const [mediaSourceMode, setMediaSourceMode] = useState<'uploaded_file' | 'remote_url'>('uploaded_file');
  const [mediaRemoteUrl, setMediaRemoteUrl] = useState('');
  const [mediaSelectedFile, setMediaSelectedFile] = useState<File | null>(null);
  const [uploadingMedia, setUploadingMedia] = useState(false);

  // Module 7 customization state
  const mod7 = content.modules.find((m) => m.id === 'digital-collaboration')!;
  const [m7Title, setM7Title] = useState(mod7.title);
  const [m7Summary, setM7Summary] = useState(mod7.summary);
  const [m7Software, setM7Software] = useState(mod7.softwareName);

  // New Video state
  const [vMod, setVMod] = useState<SkillModuleId>('word-processing');
  const [vTitle, setVTitle] = useState('');
  const [vChannel, setVChannel] = useState('');
  const [vUrl, setVUrl] = useState('');
  const [vDuration, setVDuration] = useState('۱۵ دقیقه');
  const [vLevel, setVLevel] = useState<DifficultyLevel>('beginner');
  const [vTopic, setVTopic] = useState('');

  // New Lesson state
  const [lMod, setLMod] = useState<SkillModuleId>('digital-collaboration');
  const [lLevel, setLLevel] = useState<DifficultyLevel>('beginner');
  const [lTitle, setLTitle] = useState('');
  const [lIntro, setLIntro] = useState('');
  const [lStepText, setLStepText] = useState('');
  const [lSummary, setLSummary] = useState('');
  const [lVisualKey, setLVisualKey] = useState<LessonVisualKey>('office');

  // New MCQ state
  const [qMod, setQMod] = useState<SkillModuleId>('computer-essentials');
  const [qTopic, setQTopic] = useState('');
  const [qLevel, setQLevel] = useState<DifficultyLevel>('beginner');
  const [qText, setQText] = useState('');
  const [qOpt0, setQOpt0] = useState('');
  const [qOpt1, setQOpt1] = useState('');
  const [qOpt2, setQOpt2] = useState('');
  const [qOpt3, setQOpt3] = useState('');
  const [qCorrect, setQCorrect] = useState(0);
  const [qExp, setQExp] = useState('');

  // New Written question state
  const [wMod, setWMod] = useState<SkillModuleId>('word-processing');
  const [wTopic, setWTopic] = useState('');
  const [wPrompt, setWPrompt] = useState('');
  const [wSuggested, setWSuggested] = useState('');

  // Grading modal-inline state
  const [gradingWrittenKey, setGradingWrittenKey] = useState<string | null>(null);
  const [wScoreMap, setWScoreMap] = useState<Record<string, number>>({});
  const [wFbMap, setWFbMap] = useState<Record<string, string>>({});
  const [wOverallFb, setWOverallFb] = useState('');

  const [gradingPracticalKey, setGradingPracticalKey] = useState<string | null>(null);
  const [pScoreMap, setPScoreMap] = useState<Record<string, number>>({});
  const [pMistakes, setPMistakes] = useState('');
  const [pFeedback, setPFeedback] = useState('');

  const [backupNotice, setBackupNotice] = useState('');

  const allRecords = useMemo(() => getAllFamilyRecords(), [getAllFamilyRecords, refreshTick]);

  if (!activeProfile || activeProfile.role !== 'admin') {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-900 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200">
        این بخش صرفاً ویژه پروفایل مالک و مدیر برنامه است.
      </div>
    );
  }

  const allWrittenSubs: { profileId: string; sub: WrittenExamSubmission }[] = [];
  const allPracticalSubs: { profileId: string; sub: PracticalSubmission }[] = [];
  Object.entries(allRecords).forEach(([pId, rec]) => {
    rec.writtenSubmissions.forEach((sub) => allWrittenSubs.push({ profileId: pId, sub }));
    rec.practicalSubmissions.forEach((sub) => allPracticalSubs.push({ profileId: pId, sub }));
  });
  allWrittenSubs.sort((a, b) => b.sub.submittedAt.localeCompare(a.sub.submittedAt));
  allPracticalSubs.sort((a, b) => b.sub.submittedAt.localeCompare(a.sub.submittedAt));

  const openWrittenGrader = (sub: WrittenExamSubmission) => {
    setGradingWrittenKey(sub.id);
    const scores: Record<string, number> = {};
    const fbs: Record<string, string> = {};
    sub.answers.forEach((a) => {
      scores[a.questionId] = a.instructorScore ?? a.autoConceptMatchScore;
      fbs[a.questionId] = a.instructorFeedback || '';
    });
    setWScoreMap(scores);
    setWFbMap(fbs);
    setWOverallFb(sub.overallFeedback || '');
  };

  const openPracticalGrader = (sub: PracticalSubmission) => {
    setGradingPracticalKey(sub.id);
    const task = content.practicalTasks.find((t) => t.id === sub.taskId);
    const scores: Record<string, number> = {};
    task?.rubric.forEach((r) => {
      scores[r.id] = sub.criterionScores[r.id] ?? Math.round(r.maxPoints * 0.8);
    });
    setPScoreMap(scores);
    setPMistakes(sub.mistakesIdentified || '');
    setPFeedback(sub.instructorFeedback || '');
  };

  const startEditUser = (profileId: string) => {
    const p = profiles.find((x) => x.id === profileId);
    if (!p) return;
    setEditingUserId(p.id);
    setEditUserName(p.name);
    setEditUserRole(p.role);
    setEditUserAvatar(p.avatarId);
    setEditUserPin('');
    setClearUserPin(false);
  };

  const handleSaveUserEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUserId) return;
    await adminEditProfile(editingUserId, {
      name: editUserName.trim(),
      role: editUserRole,
      avatarId: editUserAvatar,
      newPin: clearUserPin ? null : editUserPin.trim() ? editUserPin.trim() : undefined,
    });
    setEditingUserId(null);
    setEditUserPin('');
    setClearUserPin(false);
    setRefreshTick((t) => t + 1);
  };

  const handleAddLibraryMedia = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mediaTitle.trim()) return;
    if (mediaSourceMode === 'uploaded_file' && !mediaSelectedFile) return;
    if (mediaSourceMode === 'remote_url' && !mediaRemoteUrl.trim()) return;

    setUploadingMedia(true);
    try {
      let fileBlobId: string | undefined;
      let fileName = '';
      let mimeType = '';
      let fileSizeBytes: number | undefined;

      if (mediaSourceMode === 'uploaded_file' && mediaSelectedFile) {
        const stored = await saveFileToVault(mediaSelectedFile);
        fileBlobId = stored.id;
        fileName = stored.name;
        mimeType = stored.type;
        fileSizeBytes = stored.size;
      }

      upsertLibraryMedia({
        id: `lib_media_${Date.now()}`,
        moduleId: mediaMod,
        level: 'beginner',
        mediaType,
        title: mediaTitle.trim(),
        description: mediaDesc.trim() || 'محتوای آموزشی بارگذاری‌شده توسط مالک برنامه.',
        sourceMode: mediaSourceMode,
        fileBlobId,
        fileName: fileName || mediaRemoteUrl.trim().split('/').pop() || 'media-file',
        mimeType: mimeType || 'application/octet-stream',
        fileSize: fileSizeBytes ?? 0,
        remoteUrl: mediaSourceMode === 'remote_url' ? mediaRemoteUrl.trim() : undefined,
        createdAt: new Date().toISOString(),
        addedBy: activeProfile.name,
      });

      setMediaTitle('');
      setMediaDesc('');
      setMediaRemoteUrl('');
      setMediaSelectedFile(null);
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleAddVideo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vTitle.trim() || !vUrl.trim()) return;
    const parsed = parseEmbedVideoUrl(vUrl);
    upsertVideo({
      id: `vid_custom_${Date.now()}`,
      moduleId: vMod,
      title: vTitle.trim(),
      channelName: vChannel.trim() || 'منبع افزوده‌شده توسط مالک برنامه',
      provider: parsed.provider,
      description: `ویدیوی آموزشی افزوده‌شده برای موضوع ${vTopic || 'ICDL'}.`,
      duration: vDuration.trim() || 'نامشخص',
      level: vLevel,
      topic: vTopic.trim() || 'عمومی',
      url: vUrl.trim(),
      isEmbeddableVideo: Boolean(parsed.embedUrl),
      thumbnailKey: 'office',
      isUserAdded: true,
    });
    setVTitle('');
    setVChannel('');
    setVUrl('');
    setVTopic('');
  };

  const handleAddLesson = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lTitle.trim() || !lIntro.trim()) return;
    const existingCount = content.lessons.filter((l) => l.moduleId === lMod).length;
    const newLesson: Lesson = {
      id: `lesson_custom_${Date.now()}`,
      moduleId: lMod,
      level: lLevel,
      order: existingCount + 1,
      title: lTitle.trim(),
      durationMinutes: 20,
      introduction: lIntro.trim(),
      objectives: ['یادگیری عملی و تسلط بر موضوع این درس'],
      prerequisites: ['مطالعه درس‌های قبلی همین مهارت'],
      steps: [
        {
          title: 'گام ۱: شرح آموزشی درس',
          instruction: lStepText.trim() || lIntro.trim(),
        },
      ],
      visualCaption: lTitle.trim(),
      visualImageKey: lVisualKey,
      realWorldExample: {
        title: 'کاربرد عملی',
        scenario: 'به‌کارگیری مهارت آموخته‌شده در کارهای روزمره و واقعی.',
        outcome: 'انجام دقیق و سریع کار بدون خطا.',
      },
      examTips: ['تمرین عملی مراحل درس پیش از شرکت در آزمون ضروری است.'],
      commonMistakes: ['عجله در اجرای مراحل بدون ذخیره فایل.'],
      endExercise: {
        title: 'تمرین تکمیلی مالک برنامه',
        steps: ['مراحل توضیح‌داده‌شده در این درس را یک بار به‌صورت عملی اجرا کنید.'],
      },
      reviewQuestions: ['نکته کلیدی این درس چه بود؟'],
      summary: lSummary.trim() || lIntro.trim(),
      assessment: [],
    };
    upsertLesson(newLesson);
    setLTitle('');
    setLIntro('');
    setLStepText('');
    setLSummary('');
  };

  const handleAddMcq = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qText.trim() || !qOpt0.trim() || !qOpt1.trim() || !qOpt2.trim() || !qOpt3.trim()) return;
    const item: MCQQuestion = {
      id: `mcq_custom_${Date.now()}`,
      moduleId: qMod,
      topic: qTopic.trim() || 'مباحث عمومی',
      level: qLevel,
      question: qText.trim(),
      options: [qOpt0.trim(), qOpt1.trim(), qOpt2.trim(), qOpt3.trim()],
      correctIndex: qCorrect,
      explanation: qExp.trim() || 'پاسخ صحیح مطابق سرفصل استاندارد ICDL است.',
    };
    upsertMcqQuestion(item);
    setQText('');
    setQOpt0('');
    setQOpt1('');
    setQOpt2('');
    setQOpt3('');
    setQExp('');
  };

  const handleAddWritten = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wPrompt.trim() || !wSuggested.trim()) return;
    upsertWrittenQuestion({
      id: `wr_custom_${Date.now()}`,
      moduleId: wMod,
      topic: wTopic.trim() || 'سوال تشریحی مالک',
      level: 'intermediate',
      maxPoints: 10,
      prompt: wPrompt.trim(),
      semanticConceptGroups: [],
      suggestedAnswer: wSuggested.trim(),
      gradingRubric: [
        { id: 'r1', label: 'دقت علمی و پوشش نکات اصلی', maxPoints: 6, guidance: 'ارزیابی مالک / مدیر' },
        { id: 'r2', label: 'شفافیت بیان و مثال کاربردی', maxPoints: 4, guidance: 'ارزیابی مالک / مدیر' },
      ],
    });
    setWTopic('');
    setWPrompt('');
    setWSuggested('');
  };

  const handleFullFamilyBackupExport = () => {
    const payload = exportFullFamilyBackup();
    downloadTextFile(
      `ICDL_Full_Academy_Backup_${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(payload, null, 2),
      'application/json;charset=utf-8'
    );
    setBackupNotice('فایل پشتیبان کامل سامانه (همه پروفایل‌ها و محتوای سفارشی) دانلود شد.');
  };

  const handleContentUpdateExport = () => {
    const payload = exportContentUpdatePackage();
    downloadTextFile(
      `ICDL_Content_Update_${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(payload, null, 2),
      'application/json;charset=utf-8'
    );
    setBackupNotice(
      'بسته به‌روزرسانی محتوا (فقط درس‌ها، فایل‌های کتابخانه، ویدیوها و سوالات بدون اطلاعات شخصی کاربران) دانلود شد. دانشجویان می‌توانند آن را از بخش تنظیمات وارد کنند.'
    );
  };

  const handleFullBackupImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = importBackupJson(text);
    setBackupNotice(res.message);
    setRefreshTick((t) => t + 1);
    e.target.value = '';
  };

  const mediaList = content.libraryMedia || [];
  const unreadFeedbackCount = feedbackItems.filter((f) => !f.reviewedByOwner).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">پنل مدیریت مالک و مدیر برنامه</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            مدیریت دانشجویان، بارگذاری فایل‌های کتابخانه آفلاین (ویدیو، صوت، PDF و تصویر)، بررسی نظرات خصوصی، تصحیح تکالیف و پشتیبان‌گیری
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleContentUpdateExport}
            className="inline-flex items-center gap-1.5 rounded-lg border border-sky-300 bg-sky-50 px-3.5 py-2 text-xs font-medium text-sky-900 hover:bg-sky-100 whitespace-nowrap shrink-0 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-200 dark:hover:bg-sky-900/60"
          >
            <PackageCheck className="h-3.5 w-3.5" />
            <span>بسته به‌روزرسانی محتوا (برای دانشجویان)</span>
          </button>
          <button
            type="button"
            onClick={handleFullFamilyBackupExport}
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-sky-800 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            <span>پشتیبان کامل سامانه</span>
          </button>
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 hover:bg-slate-100 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
            <Upload className="h-3.5 w-3.5" />
            <span>بازیابی پشتیبان</span>
            <input type="file" accept=".json,application/json" onChange={handleFullBackupImport} className="hidden" />
          </label>
        </div>
      </div>

      {backupNotice && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200">
          {backupNotice}
        </div>
      )}

      {/* Admin Tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {(
          [
            { id: 'grading', label: `صف تصحیح (${toPersianDigits(allWrittenSubs.length + allPracticalSubs.length)})` },
            { id: 'learners', label: `مدیریت کاربران و دانشجویان (${toPersianDigits(profiles.length)})` },
            { id: 'library_media', label: `آپلود کتابخانه آفلاین (${toPersianDigits(mediaList.length)})` },
            {
              id: 'feedback',
              label: `نظرات دانشجویان (${toPersianDigits(feedbackItems.length)}${
                unreadFeedbackCount > 0 ? ` · ${toPersianDigits(unreadFeedbackCount)} جدید` : ''
              })`,
            },
            { id: 'curriculum', label: 'سرفصل و مهارت هفتم' },
            { id: 'lessons', label: `درس‌ها (${toPersianDigits(content.lessons.length)})` },
            { id: 'videos', label: `ویدیوها (${toPersianDigits(content.videos.length)})` },
            { id: 'questions', label: `بانک سوالات (${toPersianDigits(content.mcqQuestions.length + content.writtenQuestions.length)})` },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition whitespace-nowrap shrink-0 ${
              tab === t.id
                ? 'border-sky-700 bg-sky-700 text-white dark:border-sky-500 dark:bg-sky-600'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: GRADING QUEUE (PRACTICAL & WRITTEN) */}
      {tab === 'grading' && (
        <div className="space-y-6">
          <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              بررسی و نمره‌دهی فایل‌های آزمون عملی ({toPersianDigits(allPracticalSubs.length)})
            </h2>
            {allPracticalSubs.length === 0 ? (
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                هنوز فایل آزمون عملی توسط دانشجویان ارسال نشده است.
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {allPracticalSubs.map(({ profileId, sub }) => {
                  const task = content.practicalTasks.find((t) => t.id === sub.taskId);
                  const isOpen = gradingPracticalKey === sub.id;
                  return (
                    <div key={sub.id} className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="text-sm font-bold text-slate-900 dark:text-white">
                            {sub.profileName} · {task?.title || sub.taskId}
                          </div>
                          <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            {formatPersianDate(sub.submittedAt)} ·{' '}
                            {sub.mode === 'desktop_upload' ? 'فایل دسکتاپ' : 'شبیه‌ساز'} ·{' '}
                            {sub.status === 'graded'
                              ? `نمره‌داده‌شده: ${toPersianDigits(sub.earnedPoints)} از ${toPersianDigits(sub.totalMaxPoints)}`
                              : 'در انتظار نمره‌دهی مالک / مدیر'}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {sub.fileId && (
                            <button
                              type="button"
                              onClick={() => downloadVaultFile(sub.fileId!, sub.fileName)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200"
                            >
                              <Download className="h-3.5 w-3.5" />
                              <span>دانلود فایل ({sub.fileName})</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => (isOpen ? setGradingPracticalKey(null) : openPracticalGrader(sub))}
                            className="rounded-lg bg-sky-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-sky-800"
                          >
                            {isOpen ? 'بستن فرم نمره‌دهی' : 'نمره‌دهی و بازخورد'}
                          </button>
                        </div>
                      </div>

                      {isOpen && task && (
                        <div className="mt-4 space-y-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                          {sub.learnerNotes && (
                            <p className="text-xs text-slate-600 dark:text-slate-300">
                              <strong>یادداشت دانشجو:</strong> {sub.learnerNotes}
                            </p>
                          )}
                          <div className="space-y-2">
                            {task.rubric.map((r) => (
                              <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                <span className="text-slate-800 dark:text-slate-200">
                                  {r.label} (حداکثر {toPersianDigits(r.maxPoints)})
                                </span>
                                <input
                                  type="number"
                                  min={0}
                                  max={r.maxPoints}
                                  value={pScoreMap[r.id] ?? 0}
                                  onChange={(e) =>
                                    setPScoreMap((prev) => ({
                                      ...prev,
                                      [r.id]: Math.min(r.maxPoints, Math.max(0, Number(e.target.value))),
                                    }))
                                  }
                                  className="w-20 rounded border border-slate-300 bg-white px-2 py-1 text-center tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                                />
                              </div>
                            ))}
                          </div>
                          <input
                            type="text"
                            value={pMistakes}
                            onChange={(e) => setPMistakes(e.target.value)}
                            placeholder="خطاهای شناسایی‌شده (اختیاری)..."
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                          />
                          <textarea
                            rows={2}
                            value={pFeedback}
                            onChange={(e) => setPFeedback(e.target.value)}
                            placeholder="بازخورد سازنده مالک / مدیر برای دانشجو..."
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              gradePracticalSubmission(profileId, sub.id, pScoreMap, pMistakes, pFeedback);
                              setGradingPracticalKey(null);
                              setRefreshTick((t) => t + 1);
                            }}
                            className="rounded-lg bg-emerald-700 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-800"
                          >
                            ثبت نمره نهایی آزمون عملی
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              تصحیح پاسخ‌نامه‌های تشریحی ({toPersianDigits(allWrittenSubs.length)})
            </h2>
            {allWrittenSubs.length === 0 ? (
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                هنوز آزمون تشریحی برای بررسی ثبت نشده است.
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {allWrittenSubs.map(({ profileId, sub }) => {
                  const isOpen = gradingWrittenKey === sub.id;
                  return (
                    <div key={sub.id} className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="text-sm font-bold text-slate-900 dark:text-white">
                            {sub.profileName} · آزمون تشریحی ({toPersianDigits(sub.answers.length)} سوال)
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            {formatPersianDate(sub.submittedAt)} · وضعیت:{' '}
                            {sub.status === 'graded'
                              ? `تصحیح‌شده (${toPersianDigits(sub.earnedPoints)} از ${toPersianDigits(sub.totalMaxPoints)})`
                              : 'در انتظار تصحیح'}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => (isOpen ? setGradingWrittenKey(null) : openWrittenGrader(sub))}
                          className="rounded-lg bg-sky-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-sky-800"
                        >
                          {isOpen ? 'بستن' : 'تصحیح و نمره‌دهی'}
                        </button>
                      </div>

                      {isOpen && (
                        <div className="mt-4 space-y-4 border-t border-slate-100 pt-4 dark:border-slate-800">
                          {sub.answers.map((ans) => {
                            const q = content.writtenQuestions.find((x) => x.id === ans.questionId);
                            if (!q) return null;
                            return (
                              <div key={ans.questionId} className="space-y-2 rounded-lg bg-slate-50 p-3 text-xs dark:bg-slate-950">
                                <div className="font-bold text-slate-900 dark:text-white">{q.prompt}</div>
                                <div className="text-slate-700 dark:text-slate-300">
                                  <strong>پاسخ دانشجو:</strong> {ans.textAnswer || '(خالی)'}
                                </div>
                                {ans.attachmentId && (
                                  <button
                                    type="button"
                                    onClick={() => downloadVaultFile(ans.attachmentId!, ans.attachmentName)}
                                    className="inline-flex items-center gap-1 font-medium text-sky-700 hover:underline dark:text-sky-400"
                                  >
                                    <Download className="h-3.5 w-3.5" />
                                    <span>دانلود پیوست: {ans.attachmentName}</span>
                                  </button>
                                )}
                                <div className="flex flex-wrap items-center gap-3 pt-1">
                                  <label className="flex items-center gap-2">
                                    <span>نمره (از {toPersianDigits(q.maxPoints)}):</span>
                                    <input
                                      type="number"
                                      step="0.5"
                                      min={0}
                                      max={q.maxPoints}
                                      value={wScoreMap[ans.questionId] ?? 0}
                                      onChange={(e) =>
                                        setWScoreMap((prev) => ({
                                          ...prev,
                                          [ans.questionId]: Math.min(q.maxPoints, Math.max(0, Number(e.target.value))),
                                        }))
                                      }
                                      className="w-20 rounded border border-slate-300 bg-white px-2 py-1 text-center tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                                    />
                                  </label>
                                  <input
                                    type="text"
                                    value={wFbMap[ans.questionId] || ''}
                                    onChange={(e) =>
                                      setWFbMap((prev) => ({ ...prev, [ans.questionId]: e.target.value }))
                                    }
                                    placeholder="بازخورد این سوال..."
                                    className="flex-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                                  />
                                </div>
                              </div>
                            );
                          })}
                          <input
                            type="text"
                            value={wOverallFb}
                            onChange={(e) => setWOverallFb(e.target.value)}
                            placeholder="جمع‌بندی و بازخورد کلی مالک / مدیر..."
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              gradeWrittenSubmission(
                                profileId,
                                sub.id,
                                sub.answers.map((a) => ({
                                  questionId: a.questionId,
                                  score: wScoreMap[a.questionId] ?? 0,
                                  feedback: wFbMap[a.questionId] || '',
                                })),
                                wOverallFb
                              );
                              setGradingWrittenKey(null);
                              setRefreshTick((t) => t + 1);
                            }}
                            className="rounded-lg bg-emerald-700 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-800"
                          >
                            ثبت نمره نهایی آزمون تشریحی
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 2: LEARNERS & USER MANAGEMENT */}
      {tab === 'learners' && (
        <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            مدیریت کاربری دانشجویان، ویرایش سطح دسترسی و صدور گواهی پایان دوره
          </h2>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {profiles.map((p) => {
              const rec = allRecords[p.id];
              const doneCount = rec ? rec.completedLessonIds.length : 0;
              const pct = content.lessons.length > 0 ? Math.round((doneCount / content.lessons.length) * 100) : 0;
              const isEditing = editingUserId === p.id;
              return (
                <div key={p.id} className="space-y-3 py-4">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <ProfileAvatar
                        name={p.name}
                        avatarId={p.avatarId}
                        avatarDataUrl={p.avatarDataUrl}
                        size="md"
                      />
                      <div>
                        <div className="text-sm font-bold text-slate-900 dark:text-white">
                          {p.name} {p.isDemoSample ? '(نمونه آموزشی)' : ''}
                        </div>
                        <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          نقش: {p.role === 'admin' ? 'مالک و مدیر برنامه' : 'دانشجو'} · پیشرفت دروس: {toPersianDigits(pct)}٪ · آزمون تستی:{' '}
                          {toPersianDigits(rec?.mcqAttempts.length || 0)} · عملی:{' '}
                          {toPersianDigits(rec?.practicalSubmissions.length || 0)}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => (isEditing ? setEditingUserId(null) : startEditUser(p.id))}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>{isEditing ? 'انصراف' : 'تنظیمات کاربر'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          approveLearnerCertificate(p.id, !rec?.certificateApproved);
                          setRefreshTick((t) => t + 1);
                        }}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium ${
                          rec?.certificateApproved
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200'
                            : 'border-slate-300 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {rec?.certificateApproved ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Award className="h-3.5 w-3.5" />}
                        <span>{rec?.certificateApproved ? 'گواهی تأییدشده (لغو)' : 'تأیید و صدور گواهی'}</span>
                      </button>

                      {p.id !== activeProfile.id && (
                        <button
                          type="button"
                          onClick={() => deleteProfileById(p.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50 dark:border-rose-900 dark:text-rose-400 dark:hover:bg-rose-950/40"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>حذف</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {isEditing && (
                    <form
                      onSubmit={handleSaveUserEdit}
                      className="grid grid-cols-1 gap-3 rounded-xl border border-sky-200 bg-sky-50/40 p-4 text-xs sm:grid-cols-2 lg:grid-cols-4 dark:border-sky-900/60 dark:bg-sky-950/20"
                    >
                      <div>
                        <label className="mb-1 block font-medium text-slate-700 dark:text-slate-300">نام کاربر</label>
                        <input
                          type="text"
                          value={editUserName}
                          onChange={(e) => setEditUserName(e.target.value)}
                          required
                          className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block font-medium text-slate-700 dark:text-slate-300">نقش کاربری</label>
                        <select
                          value={editUserRole}
                          onChange={(e) => setEditUserRole(e.target.value as UserRole)}
                          className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                        >
                          <option value="learner">دانشجو</option>
                          <option value="admin">مالک و مدیر برنامه</option>
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block font-medium text-slate-700 dark:text-slate-300">تغییر کاراکتر آواتار</label>
                        <select
                          value={editUserAvatar}
                          onChange={(e) => setEditUserAvatar(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                        >
                          {AVATAR_PRESETS.map((ap) => (
                            <option key={ap.id} value={ap.id}>
                              {ap.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block font-medium text-slate-700 dark:text-slate-300">
                          رمز پین جدید (۴ تا ۶ رقم)
                        </label>
                        <input
                          type="password"
                          inputMode="numeric"
                          disabled={clearUserPin}
                          value={editUserPin}
                          onChange={(e) => setEditUserPin(e.target.value)}
                          placeholder="اختیاری"
                          className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-slate-900 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                        />
                        <label className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-400">
                          <input
                            type="checkbox"
                            checked={clearUserPin}
                            onChange={(e) => setClearUserPin(e.target.checked)}
                            className="h-3.5 w-3.5 accent-sky-700"
                          />
                          <span>حذف رمز پین فعلی این کاربر</span>
                        </label>
                      </div>
                      <div className="sm:col-span-2 lg:col-span-4 flex justify-end">
                        <button
                          type="submit"
                          className="rounded-lg bg-sky-700 px-4 py-1.5 text-xs font-medium text-white hover:bg-sky-800"
                        >
                          ذخیره تنظیمات این کاربر
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 3: OWNER-ONLY OFFLINE MEDIA LIBRARY UPLOAD (VIDEO, AUDIO, PDF, IMAGE) */}
      {tab === 'library_media' && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddLibraryMedia}
            className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
          >
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                <FolderUp className="h-4 w-4 text-sky-700 dark:text-sky-400" />
                <span>آپلود و بارگذاری فایل در کتابخانه آفلاین (فقط ویژه مالک / مدیر)</span>
              </h2>
              <p className="mt-1 text-xs leading-6 text-slate-600 dark:text-slate-400">
                فایل‌های ویدیو، ویس (صوت)، PDF یا عکس را مستقیماً از دستگاه خود بارگذاری کنید یا لینک دانلود قرار دهید تا دانشجویان بتوانند در بخش «کتابخانه ویدیو و فایل‌ها» با یک بار دریافت، برای همیشه به‌صورت آفلاین به آن دسترسی داشته باشند.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">مهارت مرتبط</label>
                <select
                  value={mediaMod}
                  onChange={(e) => setMediaMod(e.target.value as SkillModuleId)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                >
                  {content.modules.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">نوع محتوا</label>
                <select
                  value={mediaType}
                  onChange={(e) => setMediaType(e.target.value as LibraryMediaType)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                >
                  <option value="pdf">فایل جزوه PDF</option>
                  <option value="video">فایل ویدیوی آموزشی</option>
                  <option value="audio">ویس و فایل صوتی</option>
                  <option value="image">تصویر و نمودار آموزشی</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">روش افزودن</label>
                <select
                  value={mediaSourceMode}
                  onChange={(e) => setMediaSourceMode(e.target.value as 'uploaded_file' | 'remote_url')}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                >
                  <option value="uploaded_file">آپلود فایل از گوشی/رایانه (ذخیره آفلاین)</option>
                  <option value="remote_url">نشانی اینترنتی قابل دانلود و ذخیره یک‌باره</option>
                </select>
              </div>
            </div>

            <input
              type="text"
              value={mediaTitle}
              onChange={(e) => setMediaTitle(e.target.value)}
              placeholder="عنوان فایل یا بسته آموزشی (مثلاً جزوه کامل ویندوز یا ویس توضیح اکسس)"
              required
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            <textarea
              rows={2}
              value={mediaDesc}
              onChange={(e) => setMediaDesc(e.target.value)}
              placeholder="توضیح کوتاه برای دانشجو درباره محتوای این فایل..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />

            {mediaSourceMode === 'uploaded_file' ? (
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-sky-300 bg-sky-50 px-4 py-2 text-xs font-medium text-sky-900 hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-200">
                  <Upload className="h-4 w-4" />
                  <span>
                    {mediaSelectedFile
                      ? `${mediaSelectedFile.name} (${formatBytes(mediaSelectedFile.size)})`
                      : 'انتخاب فایل (ویدیو / صوت / PDF / عکس)'}
                  </span>
                  <input
                    type="file"
                    accept="video/*,audio/*,application/pdf,image/*"
                    onChange={(e) => setMediaSelectedFile(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                </label>
              </div>
            ) : (
              <input
                type="url"
                value={mediaRemoteUrl}
                onChange={(e) => setMediaRemoteUrl(e.target.value)}
                placeholder="https://example.com/file.pdf"
                required
                className="font-mono-code w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            )}

            <button
              type="submit"
              disabled={uploadingMedia}
              className="rounded-lg bg-sky-700 px-5 py-2 text-xs font-medium text-white hover:bg-sky-800 disabled:opacity-50"
            >
              {uploadingMedia ? 'در حال ذخیره در کتابخانه...' : 'ثبت و انتشار در کتابخانه برای دانشجویان'}
            </button>
          </form>

          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              فایل‌های ثبت‌شده در کتابخانه ({toPersianDigits(mediaList.length)})
            </h3>
            {mediaList.length === 0 ? (
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                هنوز فایل ویدیو، ویس، PDF یا تصویری بارگذاری نشده است.
              </p>
            ) : (
              <div className="mt-3 divide-y divide-slate-100 text-xs dark:divide-slate-800">
                {mediaList.map((m) => (
                  <div key={m.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <div className="flex items-center gap-2.5">
                      {m.mediaType === 'video' && <VideoIcon className="h-4 w-4 text-sky-700 dark:text-sky-400" />}
                      {m.mediaType === 'audio' && <Mic className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />}
                      {m.mediaType === 'pdf' && <FileText className="h-4 w-4 text-rose-700 dark:text-rose-400" />}
                      {m.mediaType === 'image' && <ImageIcon className="h-4 w-4 text-amber-700 dark:text-amber-400" />}
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white">{m.title}</div>
                        <div className="text-slate-500 dark:text-slate-400">
                          {m.fileName || m.remoteUrl} {m.fileSize > 0 ? `· ${formatBytes(m.fileSize)}` : ''}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteLibraryMedia(m.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1 text-rose-700 hover:bg-rose-50 dark:border-rose-900 dark:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>حذف</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: OWNER-ONLY STUDENT FEEDBACK INBOX */}
      {tab === 'feedback' && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                <MessageSquare className="h-4 w-4 text-sky-700 dark:text-sky-400" />
                <span>صندوق محرمانه نظرات و پیشنهادات دانشجویان</span>
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                این پیام‌ها فقط برای پروفایل مالک و مدیر برنامه قابل مشاهده هستند و سایر دانشجویان به آن دسترسی ندارند.
              </p>
            </div>
          </div>

          {feedbackItems.length === 0 ? (
            <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
              هنوز نظر یا پیشنهادی از سوی دانشجویان ثبت نشده است.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {feedbackItems.map((fb) => (
                <div
                  key={fb.id}
                  className={`rounded-xl border p-4 text-xs ${
                    fb.reviewedByOwner
                      ? 'border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-950/60'
                      : 'border-sky-300 bg-sky-50/50 dark:border-sky-800 dark:bg-sky-950/30'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-bold text-slate-900 dark:text-white">
                      {fb.studentName} · دسته‌بندی: {fb.category}
                    </div>
                    <span className="text-slate-500 dark:text-slate-400">{formatPersianDate(fb.createdAt)}</span>
                  </div>
                  <p className="mt-2 leading-6 text-slate-700 dark:text-slate-300">{fb.message}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => markFeedbackReviewed(fb.id, !fb.reviewedByOwner)}
                      className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1 font-medium ${
                        fb.reviewedByOwner
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                          : 'border-sky-300 bg-white text-sky-800 dark:border-sky-700 dark:bg-slate-900 dark:text-sky-300'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{fb.reviewedByOwner ? 'بررسی‌شده (بازگشت به جدید)' : 'علامت‌گذاری به‌عنوان بررسی‌شده'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteFeedbackItem(fb.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1 text-rose-700 hover:bg-rose-50 dark:border-rose-900 dark:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>حذف پیام</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 5: CURRICULUM & CUSTOMIZABLE MODULE 7 */}
      {tab === 'curriculum' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              سفارشی‌سازی مهارت هفتم (مطابق نسخه ICDL)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              بسته به نسخه ICDL انتخابی (v6 / v7 / Workforce)، می‌توانید عنوان و شرح مهارت هفتم را به امنیت سایبری، همکاری آنلاین یا مباحث دلخواه تغییر دهید.
            </p>
            <input
              type="text"
              value={m7Title}
              onChange={(e) => setM7Title(e.target.value)}
              placeholder="عنوان مهارت هفتم"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            <input
              type="text"
              value={m7Software}
              onChange={(e) => setM7Software(e.target.value)}
              placeholder="نام ابزار / نرم‌افزار مهارت هفتم"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            <textarea
              rows={3}
              value={m7Summary}
              onChange={(e) => setM7Summary(e.target.value)}
              placeholder="توضیح مهارت هفتم"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs leading-6 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            <button
              type="button"
              onClick={() => updateModule({ ...mod7, title: m7Title, softwareName: m7Software, summary: m7Summary })}
              className="rounded-lg bg-sky-700 px-4 py-2 text-xs font-medium text-white hover:bg-sky-800"
            >
              ذخیره تغییرات مهارت هفتم
            </button>
          </div>

          <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              تنظیمات استاندارد سرفصل و آزمون جامع نهایی
            </h2>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                چارچوب رسمی سرفصل
              </label>
              <select
                value={content.config.frameworkVersion}
                onChange={(e) => {
                  const v = e.target.value as 'ICDL-v6' | 'ICDL-v7' | 'ICDL-Workforce';
                  const labels = {
                    'ICDL-v6': 'سرفصل استاندارد ICDL نسخه ۶ (مبانی IT، اینترنت و آفیس)',
                    'ICDL-v7': 'سرفصل استاندارد بین‌المللی ICDL نسخه ۷ (مهارت‌های هفت‌گانه)',
                    'ICDL-Workforce': 'چارچوب ICDL Workforce (مهارت‌های دیجیتال و همکاری آنلاین)',
                  };
                  updateCurriculumConfig({ frameworkVersion: v, frameworkLabel: labels[v] });
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                <option value="ICDL-v7">ICDL نسخه ۷</option>
                <option value="ICDL-v6">ICDL نسخه ۶</option>
                <option value="ICDL-Workforce">ICDL Workforce</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs text-slate-700 dark:text-slate-300">مدت آزمون جامع (دقیقه)</label>
                <input
                  type="number"
                  min={15}
                  max={120}
                  value={content.config.finalExamDurationMinutes}
                  onChange={(e) => updateCurriculumConfig({ finalExamDurationMinutes: Number(e.target.value) || 45 })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-700 dark:text-slate-300">حد نصاب قبولی (٪)</label>
                <input
                  type="number"
                  min={50}
                  max={100}
                  value={content.config.finalExamPassingScore}
                  onChange={(e) => updateCurriculumConfig({ finalExamPassingScore: Number(e.target.value) || 70 })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>
            </div>
            <label className="flex items-center justify-between gap-2 text-xs text-slate-700 dark:text-slate-300">
              <span>الزام تکمیل تمام درس‌ها پیش از باز شدن آزمون جامع</span>
              <input
                type="checkbox"
                checked={content.config.requireAllLessonsForFinal}
                onChange={(e) => updateCurriculumConfig({ requireAllLessonsForFinal: e.target.checked })}
                className="h-4 w-4 accent-sky-700"
              />
            </label>
          </div>
        </div>
      )}

      {/* TAB 6: LESSONS CRUD */}
      {tab === 'lessons' && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddLesson}
            className="space-y-3 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
          >
            <h2 className="flex items-center gap-1.5 text-base font-bold text-slate-900 dark:text-white">
              <Plus className="h-4 w-4" />
              <span>افزودن درس جدید به سرفصل</span>
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <select
                value={lMod}
                onChange={(e) => setLMod(e.target.value as SkillModuleId)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                {content.modules.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.title}
                  </option>
                ))}
              </select>
              <select
                value={lLevel}
                onChange={(e) => setLLevel(e.target.value as DifficultyLevel)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                <option value="beginner">مبتدی</option>
                <option value="intermediate">متوسط</option>
                <option value="advanced">حرفه‌ای</option>
              </select>
              <select
                value={lVisualKey}
                onChange={(e) => setLVisualKey(e.target.value as LessonVisualKey)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                {VISUAL_KEY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <input
              type="text"
              value={lTitle}
              onChange={(e) => setLTitle(e.target.value)}
              placeholder="عنوان درس جدید"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              required
            />
            <textarea
              rows={2}
              value={lIntro}
              onChange={(e) => setLIntro(e.target.value)}
              placeholder="مقدمه و هدف درس..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              required
            />
            <textarea
              rows={3}
              value={lStepText}
              onChange={(e) => setLStepText(e.target.value)}
              placeholder="متن آموزش گام‌به‌گام درس..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            <input
              type="text"
              value={lSummary}
              onChange={(e) => setLSummary(e.target.value)}
              placeholder="جمع‌بندی کوتاه درس"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            <button type="submit" className="rounded-lg bg-sky-700 px-4 py-2 text-xs font-medium text-white hover:bg-sky-800">
              افزودن درس
            </button>
          </form>

          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">فهرست درس‌های موجود</h3>
            <div className="mt-3 divide-y divide-slate-100 text-xs dark:divide-slate-800">
              {content.lessons.map((l) => (
                <div key={l.id} className="flex items-center justify-between gap-2 py-2.5">
                  <div>
                    <span className="font-semibold text-slate-900 dark:text-white">{l.title}</span>
                    <span className="mr-2 text-slate-500">({LEVEL_LABELS[l.level]})</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteLesson(l.id)}
                    className="text-rose-600 hover:underline dark:text-rose-400"
                  >
                    حذف
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 7: VIDEOS CRUD */}
      {tab === 'videos' && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddVideo}
            className="space-y-3 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
          >
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              افزودن ویدیوی آموزشی (پشتیبانی از پخش مستقیم آپارات، یوتیوب و مایکروسافت)
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <select
                value={vMod}
                onChange={(e) => setVMod(e.target.value as SkillModuleId)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                {content.modules.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.softwareName}
                  </option>
                ))}
              </select>
              <select
                value={vLevel}
                onChange={(e) => setVLevel(e.target.value as DifficultyLevel)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                <option value="beginner">مبتدی</option>
                <option value="intermediate">متوسط</option>
                <option value="advanced">حرفه‌ای</option>
              </select>
              <input
                type="text"
                value={vDuration}
                onChange={(e) => setVDuration(e.target.value)}
                placeholder="مدت زمان (مثلاً ۱۸ دقیقه)"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
            <input
              type="text"
              value={vTitle}
              onChange={(e) => setVTitle(e.target.value)}
              placeholder="عنوان ویدیو"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              required
            />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={vChannel}
                onChange={(e) => setVChannel(e.target.value)}
                placeholder="نام منبع یا کانال"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
              <input
                type="text"
                value={vTopic}
                onChange={(e) => setVTopic(e.target.value)}
                placeholder="موضوع (مثلاً تابع VLOOKUP یا Mail Merge)"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
            <input
              type="url"
              value={vUrl}
              onChange={(e) => setVUrl(e.target.value)}
              placeholder="نشانی کامل ویدیو (مثلاً https://www.aparat.com/v/... یا https://www.youtube.com/watch?v=...)"
              className="font-mono-code w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              required
            />
            <button type="submit" className="rounded-lg bg-sky-700 px-4 py-2 text-xs font-medium text-white hover:bg-sky-800">
              افزودن به کتابخانه ویدیو
            </button>
          </form>

          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">ویدیوهای ثبت‌شده</h3>
            <div className="mt-3 divide-y divide-slate-100 text-xs dark:divide-slate-800">
              {content.videos.map((v) => (
                <div key={v.id} className="flex items-center justify-between gap-2 py-2.5">
                  <div>
                    <div className="font-semibold text-slate-900 dark:text-white">{v.title}</div>
                    <div className="text-slate-500">{v.provider} · {v.channelName}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteVideo(v.id)}
                    className="text-rose-600 hover:underline dark:text-rose-400"
                  >
                    حذف
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 8: QUESTION BANK */}
      {tab === 'questions' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <form
            onSubmit={handleAddMcq}
            className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
          >
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">افزودن سوال چهارگزینه‌ای جدید</h2>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={qMod}
                onChange={(e) => setQMod(e.target.value as SkillModuleId)}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                {content.modules.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.softwareName}
                  </option>
                ))}
              </select>
              <select
                value={qLevel}
                onChange={(e) => setQLevel(e.target.value as DifficultyLevel)}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                <option value="beginner">مبتدی</option>
                <option value="intermediate">متوسط</option>
                <option value="advanced">حرفه‌ای</option>
              </select>
            </div>
            <input
              type="text"
              value={qTopic}
              onChange={(e) => setQTopic(e.target.value)}
              placeholder="مبحث سوال"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            <textarea
              rows={2}
              value={qText}
              onChange={(e) => setQText(e.target.value)}
              placeholder="صورت سوال چهارگزینه‌ای..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              required
            />
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <input value={qOpt0} onChange={(e) => setQOpt0(e.target.value)} placeholder="گزینه ۱" required className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white" />
              <input value={qOpt1} onChange={(e) => setQOpt1(e.target.value)} placeholder="گزینه ۲" required className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white" />
              <input value={qOpt2} onChange={(e) => setQOpt2(e.target.value)} placeholder="گزینه ۳" required className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white" />
              <input value={qOpt3} onChange={(e) => setQOpt3(e.target.value)} placeholder="گزینه ۴" required className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white" />
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span>گزینه صحیح:</span>
              <select
                value={qCorrect}
                onChange={(e) => setQCorrect(Number(e.target.value))}
                className="rounded border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                <option value={0}>گزینه ۱</option>
                <option value={1}>گزینه ۲</option>
                <option value={2}>گزینه ۳</option>
                <option value={3}>گزینه ۴</option>
              </select>
            </div>
            <input
              type="text"
              value={qExp}
              onChange={(e) => setQExp(e.target.value)}
              placeholder="توضیح آموزشی پاسخ صحیح"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            <button type="submit" className="rounded-lg bg-sky-700 px-4 py-2 text-xs font-medium text-white hover:bg-sky-800">
              افزودن به بانک چهارگزینه‌ای
            </button>
          </form>

          <form
            onSubmit={handleAddWritten}
            className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
          >
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">افزودن سوال تشریحی جدید</h2>
            <select
              value={wMod}
              onChange={(e) => setWMod(e.target.value as SkillModuleId)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              {content.modules.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.title}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={wTopic}
              onChange={(e) => setWTopic(e.target.value)}
              placeholder="مبحث سوال تشریحی"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            <textarea
              rows={3}
              value={wPrompt}
              onChange={(e) => setWPrompt(e.target.value)}
              placeholder="متن کامل سوال تشریحی..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              required
            />
            <textarea
              rows={3}
              value={wSuggested}
              onChange={(e) => setWSuggested(e.target.value)}
              placeholder="پاسخ پیشنهادی استاندارد برای کلید تصحیح..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              required
            />
            <button type="submit" className="rounded-lg bg-sky-700 px-4 py-2 text-xs font-medium text-white hover:bg-sky-800">
              افزودن به بانک تشریحی
            </button>

            <div className="border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
              تعداد کل سوالات تستی: {toPersianDigits(content.mcqQuestions.length)} · سوالات تشریحی:{' '}
              {toPersianDigits(content.writtenQuestions.length)}
              <div className="mt-2 max-h-36 space-y-1.5 overflow-y-auto">
                {content.mcqQuestions.slice(0, 6).map((q) => (
                  <div key={q.id} className="flex items-center justify-between gap-2">
                    <span className="truncate">{q.question}</span>
                    <button
                      type="button"
                      onClick={() => deleteMcqQuestion(q.id)}
                      className="shrink-0 text-rose-600 hover:underline dark:text-rose-400"
                    >
                      حذف
                    </button>
                  </div>
                ))}
                {content.writtenQuestions.slice(0, 4).map((q) => (
                  <div key={q.id} className="flex items-center justify-between gap-2">
                    <span className="truncate">[تشریحی] {q.prompt}</span>
                    <button
                      type="button"
                      onClick={() => deleteWrittenQuestion(q.id)}
                      className="shrink-0 text-rose-600 hover:underline dark:text-rose-400"
                    >
                      حذف
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
