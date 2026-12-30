import React, { useMemo, useRef, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Download,
  Edit3,
  ExternalLink,
  FileText,
  FolderUp,
  Image as ImageIcon,
  ImagePlus,
  KeyRound,
  Link2,
  Lock,
  MessageSquare,
  Mic,
  PackageCheck,
  Plus,
  RefreshCw,
  Rocket,
  RotateCcw,
  Save,
  Trash2,
  Upload,
  Video as VideoIcon,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEFAULT_VIDEOS } from '../data/videosAndExercises';
import {
  hasUnlockedCloudMasterKey,
  JSONBIN_BIN_URL,
  publishCloudUpdateToJsonBin,
  publishRemoteHtmlUrlToJsonBin,
} from '../services/cloudUpdate';
import {
  CloudLearnerEntry,
  fetchRegisteredLearners,
  getLastLearnerSyncStatus,
  LearnerSyncStatus,
  subscribeLearnerSyncStatus,
} from '../services/learnerRegistry';
import {
  deleteVaultFile,
  downloadTextFile,
  downloadVaultFile,
  listAllVaultFiles,
  saveFileToVault,
  saveFileToVaultWithId,
} from '../services/fileVault';
import { buildAndDownloadQuickJsonUpdate, buildAndDownloadUpdatedAppHtml } from '../services/htmlExporter';
import {
  getMergedMcqBank,
  getMergedWrittenBank,
  hashPin,
  hasCustomOwnerPasscode,
  getVideosForLesson,
  isCustomMcqQuestionId,
  isCustomWrittenQuestionId,
  normalizeSkillModuleId,
  parseEmbedVideoUrl,
  saveOwnerCustomPasscode,
} from '../services/storage';
import {
  DifficultyLevel,
  Lesson,
  LessonVisualKey,
  LibraryMediaType,
  MAX_VIDEOS_PER_LESSON,
  MCQQuestion,
  SkillModuleId,
  UserRole,
  VideoResource,
} from '../types/icdl';
import {
  AVATAR_PRESETS,
  FEMALE_AVATAR_PRESETS,
  formatBytes,
  formatPersianDate,
  formatPersianDateTime,
  LEVEL_LABELS,
  MALE_AVATAR_PRESETS,
  resizeAvatarImageFile,
  resizeLessonImageFile,
  toPersianDigits,
} from '../utils/assets';
import { bumpVersionString, getEffectiveAppVersion } from '../utils/version';
import { ProfileAvatar } from './CommonUI';
import { HorizontalPager } from './HorizontalPager';

type AdminTab =
  | 'learners'
  | 'library_media'
  | 'feedback'
  | 'curriculum'
  | 'lessons'
  | 'videos'
  | 'questions';

const ADMIN_TABS: { id: AdminTab; labelPrefix: string }[] = [
  { id: 'learners', labelPrefix: 'کاربران و پروفایل‌ها' },
  { id: 'library_media', labelPrefix: 'کتابخانه آفلاین' },
  { id: 'feedback', labelPrefix: 'نظرات مهارت‌جویان' },
  { id: 'curriculum', labelPrefix: 'تنظیمات و به‌روزرسانی‌ها' },
  { id: 'lessons', labelPrefix: 'درس‌ها' },
  { id: 'videos', labelPrefix: 'ویدیوها' },
  { id: 'questions', labelPrefix: 'بانک سوالات' },
];

const VISUAL_KEY_OPTIONS: { value: LessonVisualKey; label: string }[] = [
  { value: 'cpu', label: 'تصویر سخت‌افزاری: پردازنده (CPU)' },
  { value: 'ram', label: 'تصویر سخت‌افزاری: حافظه رم (RAM)' },
  { value: 'storage', label: 'تصویر سخت‌افزاری: هارد و SSD' },
  { value: 'ssd-nvme', label: 'تصویر سخت‌افزاری: SSD و NVMe M.2' },
  { value: 'motherboard', label: 'تصویر سخت‌افزاری: مادربرد (Motherboard)' },
  { value: 'power-supply', label: 'تصویر سخت‌افزاری: منبع تغذیه (Power Supply)' },
  { value: 'ports', label: 'تصویر سخت‌افزاری: درگاه‌ها و پورت‌ها (USB / HDMI)' },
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
  { value: 'office', label: 'نمای کلی آفیس' },
];

const CloudLearnerAvatar: React.FC<{ name: string; avatar: string }> = ({ name, avatar }) => {
  const [imgFailed, setImgFailed] = useState(false);
  React.useEffect(() => {
    setImgFailed(false);
  }, [avatar]);
  if (avatar && !imgFailed) {
    return (
      <img
        src={avatar}
        alt={name}
        onError={() => setImgFailed(true)}
        className="w-12 h-12 shrink-0 rounded-full object-cover object-center border border-slate-300 dark:border-slate-700"
      />
    );
  }
  const initial = (name || 'م').trim().charAt(0) || 'م';
  return (
    <div
      className="w-12 h-12 shrink-0 rounded-full flex items-center justify-center bg-sky-100 text-sky-800 dark:bg-sky-900/60 dark:text-sky-200 border border-sky-200 dark:border-sky-800 text-base font-bold"
      title={name}
    >
      {initial}
    </div>
  );
};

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
    adminSessionUnlocked,
    unlockAdminSession,
    lockAdminSession,
    exportFullFamilyBackup,
    importBackupJson,
    notify,
  } = useApp();

  // Passcode Lock Screen State
  const [passInput, setPassInput] = useState('');
  const [passError, setPassError] = useState('');
  const [newAdminPass, setNewAdminPass] = useState('');
  const [confirmAdminPass, setConfirmAdminPass] = useState('');
  const [adminPassSavedMsg, setAdminPassSavedMsg] = useState('');

  const [tabIdx, setTabIdx] = useState(0);
  const [refreshTick, setRefreshTick] = useState(0);

  // User editor state
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editUserName, setEditUserName] = useState('');
  const [editUserRole, setEditUserRole] = useState<UserRole>('learner');
  const [editUserAvatar, setEditUserAvatar] = useState(AVATAR_PRESETS[0].id);
  const [editUserAvatarDataUrl, setEditUserAvatarDataUrl] = useState<string | null | undefined>(undefined);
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

  // Lesson create / edit state
  const [editingLessonId, setEditingLessonId] = useState<string | null>(null);
  const [lMod, setLMod] = useState<SkillModuleId>('computer-essentials');
  const [lLevel, setLLevel] = useState<DifficultyLevel>('beginner');
  const [lTitle, setLTitle] = useState('');
  const [lIntro, setLIntro] = useState('');
  const [lStepText, setLStepText] = useState('');
  const [lSummary, setLSummary] = useState('');
  const [lVisualKey, setLVisualKey] = useState<LessonVisualKey>('office');
  const [lCustomImage, setLCustomImage] = useState<string | undefined>(undefined);
  const [lessonFilterMod, setLessonFilterMod] = useState<SkillModuleId | 'all'>('all');

  // Video create / edit state
  const [editingVideoId, setEditingVideoId] = useState<string | null>(null);
  const [vMod, setVMod] = useState<SkillModuleId>('word-processing');
  const [vLessonId, setVLessonId] = useState<string>('');
  const [vTitle, setVTitle] = useState('');
  const [vChannel, setVChannel] = useState('');
  const [vUrl, setVUrl] = useState('');
  const [vDirectUrl, setVDirectUrl] = useState('');
  const [vDuration, setVDuration] = useState('۱۵ دقیقه');
  const [vLevel, setVLevel] = useState<DifficultyLevel>('beginner');
  const [vTopic, setVTopic] = useState('');
  const [vTranslation, setVTranslation] = useState('');
  const [vMp4File, setVMp4File] = useState<File | null>(null);
  const [vExistingBlobId, setVExistingBlobId] = useState<string | undefined>(undefined);
  const [vSubtitleFileName, setVSubtitleFileName] = useState<string | undefined>(undefined);
  const [vSubtitleText, setVSubtitleText] = useState<string | undefined>(undefined);
  const [vSubtitleBlobId, setVSubtitleBlobId] = useState<string | undefined>(undefined);
  const videoFormRef = useRef<HTMLFormElement | null>(null);
  const [modalVideoTarget, setModalVideoTarget] = useState<VideoResource | null>(null);
  const [modalVideoTitle, setModalVideoTitle] = useState('');
  const [modalVideoUrl, setModalVideoUrl] = useState('');
  const [modalVideoAparatUrl, setModalVideoAparatUrl] = useState('');
  const [modalVideoYoutubeUrl, setModalVideoYoutubeUrl] = useState('');
  const [modalVideoSavedMessage, setModalVideoSavedMessage] = useState('');
  const [addVideoLessonTarget, setAddVideoLessonTarget] = useState<Lesson | null>(null);
  const [addVideoTitle, setAddVideoTitle] = useState('');
  const [addVideoAparatUrl, setAddVideoAparatUrl] = useState('');
  const [addVideoYoutubeUrl, setAddVideoYoutubeUrl] = useState('');
  const [addVideoDuration, setAddVideoDuration] = useState('۱۵ دقیقه');
  const [addVideoTopic, setAddVideoTopic] = useState('');
  const [addVideoMp4File, setAddVideoMp4File] = useState<File | null>(null);
  const [addingVideoToLesson, setAddingVideoToLesson] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [videoBankFilterMod, setVideoBankFilterMod] = useState<SkillModuleId | 'all'>('all');
  const [quickUploadingSlot, setQuickUploadingSlot] = useState<{
    videoId: string;
    slot: 'aparat' | 'youtube';
  } | null>(null);
  const [confirmDeleteVideoId, setConfirmDeleteVideoId] = useState<string | null>(null);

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

  const [backupNotice, setBackupNotice] = useState('');
  const [buildingUpdatedHtml, setBuildingUpdatedHtml] = useState(false);
  const [buildingQuickJson, setBuildingQuickJson] = useState(false);
  const [publishingToCloud, setPublishingToCloud] = useState(false);
  const [cloudPublishResult, setCloudPublishResult] = useState<{
    ok: boolean;
    message: string;
    newVersion?: string;
    previousVersion?: string;
    payloadBytes?: number;
    savedGithubPagesUrl?: string;
  } | null>(null);
  const [targetVersionInput, setTargetVersionInput] = useState(() => bumpVersionString(getEffectiveAppVersion()));
  const [updateUrlInput, setUpdateUrlInput] = useState(content.config.contentUpdateUrl || '');
  const [remoteHtmlUrlInput, setRemoteHtmlUrlInput] = useState(content.config.remoteHtmlUrl || '');
  const [publishingRemoteHtml, setPublishingRemoteHtml] = useState(false);
  const [remoteHtmlPublishResult, setRemoteHtmlPublishResult] = useState<{
    ok: boolean;
    message: string;
    remoteHtmlUrl?: string;
    remoteHtmlVersion?: string;
  } | null>(null);
  const [releaseNotesInput, setReleaseNotesInput] = useState('');
  const [publishedBuildInfo, setPublishedBuildInfo] = useState<{
    kind: 'json' | 'html';
    fileName: string;
    byteSize: number;
    previousVersion: string;
    newVersion: string;
    embeddedVaultFilesCount: number;
  } | null>(null);
  const [vaultFilesCount, setVaultFilesCount] = useState<number | null>(null);
  const [cloudLearners, setCloudLearners] = useState<CloudLearnerEntry[]>([]);
  const [cloudTotalVisits, setCloudTotalVisits] = useState(0);
  const [cloudLearnersLoading, setCloudLearnersLoading] = useState(false);
  const [cloudLearnersError, setCloudLearnersError] = useState('');
  const [cloudLearnersStatusText, setCloudLearnersStatusText] = useState('');
  const [cloudLearnersStatusTone, setCloudLearnersStatusTone] = useState<'idle' | 'ok' | 'error'>('idle');
  const [lastAutoSyncStatus, setLastAutoSyncStatus] = useState<LearnerSyncStatus | null>(() =>
    getLastLearnerSyncStatus()
  );
  const [cloudLearnersLoaded, setCloudLearnersLoaded] = useState(false);
  const [cloudLearnerSearch, setCloudLearnerSearch] = useState('');
  const [showAllCloudLearners, setShowAllCloudLearners] = useState(false);

  React.useEffect(() => {
    return subscribeLearnerSyncStatus((status) => {
      setLastAutoSyncStatus(status);
    });
  }, []);

  const loadCloudLearnersList = React.useCallback(async () => {
    setCloudLearnersLoading(true);
    setCloudLearnersError('');
    setCloudLearnersStatusText('در حال دریافت لیست از مخزن دوم...');
    setCloudLearnersStatusTone('idle');
    const res = await fetchRegisteredLearners();
    if (res.ok) {
      setCloudLearners(res.users);
      setCloudTotalVisits(res.totalVisits);
      setCloudLearnersStatusTone('ok');
      setCloudLearnersStatusText(
        `وضعیت GET: HTTP ${res.httpStatus || 200} · ${toPersianDigits(res.users.length)} کاربر یکتا · ${toPersianDigits(res.totalVisits)} بازدید کل.`
      );
    } else {
      const errText = res.error || 'دریافت لیست مهارت‌جویان ناموفق بود.';
      setCloudLearnersError(errText);
      setCloudLearnersStatusTone('error');
      setCloudLearnersStatusText(`وضعیت GET ناموفق: ${errText}`);
    }
    setLastAutoSyncStatus(getLastLearnerSyncStatus());
    setCloudLearnersLoaded(true);
    setCloudLearnersLoading(false);
  }, []);

  React.useEffect(() => {
    void listAllVaultFiles().then((files) => setVaultFilesCount(files.length));
  }, [refreshTick, content.videos.length, content.libraryMedia]);

  React.useEffect(() => {
    if (adminSessionUnlocked && tabIdx === 0 && !cloudLearnersLoaded && !cloudLearnersLoading) {
      void loadCloudLearnersList();
    }
  }, [adminSessionUnlocked, tabIdx, cloudLearnersLoaded, cloudLearnersLoading, loadCloudLearnersList]);

  const allRecords = useMemo(() => getAllFamilyRecords(), [getAllFamilyRecords, refreshTick]);

  const missingDefaultVideos = useMemo(
    () =>
      DEFAULT_VIDEOS.filter(
        (def) =>
          !content.videos.some(
            (v) => v.id === def.id || (def.lessonId && v.lessonId === def.lessonId)
          )
      ),
    [content.videos]
  );

  // Passcode Lock Screen (Exclusive Owner Access — No Signup / No Recovery / No Default Hint)
  if (!adminSessionUnlocked) {
    const handleUnlock = async (e: React.FormEvent) => {
      e.preventDefault();
      setPassError('');
      const ok = await unlockAdminSession(passInput);
      if (ok) {
        setPassInput('');
      } else {
        setPassError('رمز عبور نادرست است.');
      }
    };

    return (
      <div className="mx-auto max-w-md py-8">
        <form
          onSubmit={(e) => void handleUnlock(e)}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4"
        >
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-xl bg-sky-100 dark:bg-sky-950/60 flex items-center justify-center text-sky-700 dark:text-sky-400">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-900 dark:text-white">ورود به تنظیمات پیشرفته (با رمز عبور)</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                دسترسی اختصاصی برای مشاهده صندوق نظرات و انتشار به‌روزرسانی‌های محتوا.
              </p>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              رمز عبور دسترسی
            </label>
            <input
              type="password"
              dir="ltr"
              value={passInput}
              onChange={(e) => setPassInput(e.target.value)}
              placeholder="رمز عبور را وارد کنید..."
              autoFocus
              required
              className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            {!hasCustomOwnerPasscode() && !content.config.adminPasscodeHash && (
              <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                رمز پیش‌فرض اولیه: <strong className="font-mono-code">13701370</strong>
              </p>
            )}
            {passError && <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">{passError}</p>}
          </div>

          <button
            type="submit"
            className="w-full min-h-[44px] rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold"
          >
            ورود به تنظیمات و انتشار محتوا
          </button>
        </form>
      </div>
    );
  }

  const tab = ADMIN_TABS[tabIdx]?.id || 'learners';

  const startEditUser = (profileId: string) => {
    const p = profiles.find((x) => x.id === profileId);
    if (!p) return;
    setEditingUserId(p.id);
    setEditUserName(p.name);
    setEditUserRole(p.role);
    setEditUserAvatar(p.avatarId);
    setEditUserAvatarDataUrl(p.avatarDataUrl);
    setEditUserPin('');
    setClearUserPin(false);
  };

  const handleUserGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeAvatarImageFile(file);
      setEditUserAvatarDataUrl(dataUrl);
    } catch {
      notify('بارگذاری عکس آواتار ناموفق بود.', 'warn');
    }
    e.target.value = '';
  };

  const handleSaveUserEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUserId) return;
    await adminEditProfile(editingUserId, {
      name: editUserName.trim(),
      role: editUserRole,
      avatarId: editUserAvatar,
      avatarDataUrl: editUserAvatarDataUrl,
      newPin: clearUserPin ? null : editUserPin.trim() ? editUserPin.trim() : undefined,
    });
    setEditingUserId(null);
    setEditUserPin('');
    setClearUserPin(false);
    setRefreshTick((t) => t + 1);
  };

  const handleChangeAdminPasscode = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminPassSavedMsg('');
    const cleanNew = newAdminPass.trim();
    const cleanConfirm = confirmAdminPass.trim();
    if (cleanNew.length < 4) {
      notify('رمز پنل تنظیمات پیشرفته باید حداقل ۴ کاراکتر باشد.', 'warn');
      return;
    }
    if (cleanNew !== cleanConfirm) {
      notify('تکرار رمز جدید با رمز واردشده مطابقت ندارد.', 'warn');
      return;
    }
    saveOwnerCustomPasscode(cleanNew);
    const nextHash = await hashPin(cleanNew);
    updateCurriculumConfig({ adminPasscodeHash: nextHash }, { silent: true });
    setNewAdminPass('');
    setConfirmAdminPass('');
    setAdminPassSavedMsg('رمز عبور جدید با موفقیت ثبت شد');
    notify('رمز عبور جدید با موفقیت ثبت شد', 'success');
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
        description: mediaDesc.trim() || 'محتوای آموزشی تکمیلی آکادمی.',
        sourceMode: mediaSourceMode,
        fileBlobId,
        fileName: fileName || mediaRemoteUrl.trim().split('/').pop() || 'media-file',
        mimeType: mimeType || 'application/octet-stream',
        fileSize: fileSizeBytes ?? 0,
        remoteUrl: mediaSourceMode === 'remote_url' ? mediaRemoteUrl.trim() : undefined,
        createdAt: new Date().toISOString(),
        addedBy: activeProfile?.name || 'آکادمی هوشمند ICDL',
      });

      setMediaTitle('');
      setMediaDesc('');
      setMediaRemoteUrl('');
      setMediaSelectedFile(null);
    } finally {
      setUploadingMedia(false);
    }
  };

  // Lesson create/edit handlers
  const resetLessonForm = () => {
    setEditingLessonId(null);
    setLMod('computer-essentials');
    setLLevel('beginner');
    setLTitle('');
    setLIntro('');
    setLStepText('');
    setLSummary('');
    setLVisualKey('office');
    setLCustomImage(undefined);
  };

  const startEditLesson = (lesson: Lesson) => {
    setEditingLessonId(lesson.id);
    setLMod(lesson.moduleId);
    setLLevel(lesson.level);
    setLTitle(lesson.title);
    setLIntro(lesson.introduction);
    setLStepText(lesson.steps.map((s) => `${s.title}::${s.instruction}`).join('\n'));
    setLSummary(lesson.summary);
    setLVisualKey(lesson.visualImageKey);
    setLCustomImage(lesson.customImageDataUrl);
  };

  const handleLessonImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeLessonImageFile(file);
      setLCustomImage(dataUrl);
      notify('تصویر اختصاصی درس آماده ذخیره شد.', 'info');
    } catch {
      notify('بارگذاری تصویر درس ناموفق بود.', 'warn');
    }
    e.target.value = '';
  };

  const handleSaveLesson = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lTitle.trim() || !lIntro.trim()) return;

    const existing = editingLessonId ? content.lessons.find((x) => x.id === editingLessonId) : undefined;
    const parsedSteps = lStepText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line, i) => {
        const parts = line.split('::');
        if (parts.length >= 2) {
          return { title: parts[0].trim(), instruction: parts.slice(1).join('::').trim() };
        }
        return { title: `گام ${toPersianDigits(i + 1)}`, instruction: line };
      });

    const existingCount = content.lessons.filter((l) => l.moduleId === lMod).length;
    const lessonPayload: Lesson = existing
      ? {
          ...existing,
          moduleId: lMod,
          level: lLevel,
          title: lTitle.trim(),
          introduction: lIntro.trim(),
          steps: parsedSteps.length > 0 ? parsedSteps : existing.steps,
          visualImageKey: lVisualKey,
          customImageDataUrl: lCustomImage,
          summary: lSummary.trim() || existing.summary,
        }
      : {
          id: `lesson_custom_${Date.now()}`,
          moduleId: lMod,
          level: lLevel,
          order: existingCount + 1,
          title: lTitle.trim(),
          durationMinutes: 20,
          introduction: lIntro.trim(),
          objectives: ['یادگیری عملی و تسلط بر موضوع این درس'],
          prerequisites: ['مطالعه درس‌های قبلی همین مهارت'],
          steps:
            parsedSteps.length > 0
              ? parsedSteps
              : [{ title: 'گام ۱: شرح آموزشی درس', instruction: lIntro.trim() }],
          visualCaption: lTitle.trim(),
          visualImageKey: lVisualKey,
          customImageDataUrl: lCustomImage,
          realWorldExample: {
            title: 'کاربرد عملی',
            scenario: 'به‌کارگیری مهارت آموخته‌شده در کارهای روزمره و واقعی.',
            outcome: 'انجام دقیق و سریع کار بدون خطا.',
          },
          examTips: ['تمرین عملی مراحل درس پیش از شرکت در آزمون ضروری است.'],
          commonMistakes: ['عجله در اجرای مراحل بدون ذخیره فایل.'],
          endExercise: {
            title: 'تمرین تکمیلی درس',
            steps: ['مراحل توضیح‌داده‌شده در این درس را یک بار به‌صورت عملی اجرا کنید.'],
          },
          reviewQuestions: ['نکته کلیدی این درس چه بود؟'],
          summary: lSummary.trim() || lIntro.trim(),
          assessment: [],
        };

    upsertLesson(lessonPayload);
    resetLessonForm();
  };

  // Video create/edit handlers
  const resetVideoForm = () => {
    setEditingVideoId(null);
    setVMod('word-processing');
    setVLessonId('');
    setVTitle('');
    setVChannel('');
    setVUrl('');
    setVDirectUrl('');
    setVDuration('۱۵ دقیقه');
    setVLevel('beginner');
    setVTopic('');
    setVTranslation('');
    setVMp4File(null);
    setVExistingBlobId(undefined);
    setVSubtitleFileName(undefined);
    setVSubtitleText(undefined);
    setVSubtitleBlobId(undefined);
  };

  const startEditVideo = (vid: VideoResource) => {
    setEditingVideoId(vid.id);
    setVMod(vid.moduleId);
    setVLessonId(vid.lessonId || '');
    setVTitle(vid.title);
    setVChannel(vid.channelName);
    setVUrl(vid.url);
    setVDirectUrl(vid.directDownloadUrl || '');
    setVDuration(vid.duration);
    setVLevel(vid.level);
    setVTopic(vid.topic);
    setVTranslation(vid.offlinePersianTranslation || '');
    setVMp4File(null);
    setVExistingBlobId(vid.fileBlobId);
    setVSubtitleFileName(vid.subtitleFileName);
    setVSubtitleText(vid.subtitleText);
    setVSubtitleBlobId(vid.subtitleBlobId);
    window.requestAnimationFrame(() => {
      videoFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const openVideoQuickEditModal = (vid: VideoResource) => {
    setModalVideoTarget(vid);
    setModalVideoTitle(vid.title);
    setModalVideoUrl(vid.directDownloadUrl || vid.url);
    setModalVideoAparatUrl(
      vid.aparatUrl || (vid.url.toLowerCase().includes('aparat.com/v/') ? vid.url : '')
    );
    setModalVideoYoutubeUrl(
      vid.youtubeUrl ||
        (vid.url.toLowerCase().includes('youtube.com/watch') || vid.url.toLowerCase().includes('youtu.be/')
          ? vid.url
          : '')
    );
    setModalVideoSavedMessage('');
  };

  const handleSaveVideoQuickEditModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalVideoTarget) return;
    const cleanTitle = modalVideoTitle.trim();
    const cleanAparat = modalVideoAparatUrl.trim();
    const cleanYoutube = modalVideoYoutubeUrl.trim();
    const cleanPrimary = cleanAparat || modalVideoUrl.trim() || cleanYoutube;
    if (!cleanTitle) {
      notify('لطفاً عنوان ویدیو را وارد کنید.', 'warn');
      return;
    }
    if (!cleanPrimary) {
      notify('لطفاً حداقل یک لینک مستقیم (آپارات، یوتیوب یا MP4) وارد کنید.', 'warn');
      return;
    }
    const parsed = parseEmbedVideoUrl(cleanPrimary);
    const parsedDirect = modalVideoUrl.trim() ? parseEmbedVideoUrl(modalVideoUrl.trim()) : null;
    upsertVideo({
      ...modalVideoTarget,
      title: cleanTitle,
      url: cleanPrimary,
      aparatUrl: cleanAparat || modalVideoTarget.aparatUrl,
      youtubeUrl: cleanYoutube || modalVideoTarget.youtubeUrl,
      directDownloadUrl: parsedDirect?.directStreamUrl
        ? modalVideoUrl.trim()
        : parsed.directStreamUrl
        ? cleanPrimary
        : modalVideoTarget.directDownloadUrl,
      provider: parsed.provider,
      isEmbeddableVideo: Boolean(parsed.embedUrl || parsed.directStreamUrl || modalVideoTarget.fileBlobId),
      isUserAdded: true,
    });
    setModalVideoTarget(null);
    setModalVideoTitle('');
    setModalVideoUrl('');
    setModalVideoAparatUrl('');
    setModalVideoYoutubeUrl('');
    setModalVideoSavedMessage('تغییرات ویدیو با موفقیت ذخیره شد');
    setRefreshTick((t) => t + 1);
    notify('تغییرات با موفقیت ذخیره شد', 'success');
  };

  const openAddVideoToLessonModal = (lesson: Lesson) => {
    const currentCount = getVideosForLesson(lesson, content.videos).length;
    if (currentCount >= MAX_VIDEOS_PER_LESSON) {
      notify(`ظرفیت ${MAX_VIDEOS_PER_LESSON} ویدیو برای درس «${lesson.title}» تکمیل است.`, 'warn');
      return;
    }
    setAddVideoLessonTarget(lesson);
    setAddVideoTitle('');
    setAddVideoAparatUrl('');
    setAddVideoYoutubeUrl('');
    setAddVideoDuration('۱۵ دقیقه');
    setAddVideoTopic(lesson.title);
    setAddVideoMp4File(null);
  };

  const handleSaveNewLessonVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addVideoLessonTarget) return;
    const cleanTitle = addVideoTitle.trim();
    const cleanAparat = addVideoAparatUrl.trim();
    const cleanYoutube = addVideoYoutubeUrl.trim();

    if (!cleanTitle) {
      notify('لطفاً عنوان ویدیو را وارد کنید.', 'warn');
      return;
    }
    if (!cleanAparat && !cleanYoutube && !addVideoMp4File) {
      notify('لطفاً حداقل یکی از موارد لینک آپارات، لینک یوتیوب یا فایل MP4 آفلاین را وارد کنید.', 'warn');
      return;
    }

    setAddingVideoToLesson(true);
    try {
      let blobId: string | undefined;
      if (addVideoMp4File) {
        const saved = await saveFileToVault(addVideoMp4File);
        blobId = saved.id;
      }

      const existingLessonVideos = getVideosForLesson(addVideoLessonTarget, content.videos);
      const aparatParsed = cleanAparat ? parseEmbedVideoUrl(cleanAparat) : null;
      const youtubeParsed = cleanYoutube ? parseEmbedVideoUrl(cleanYoutube) : null;
      const primaryUrl = cleanAparat || cleanYoutube || (blobId ? `offline-vault://${blobId}` : '');
      const primaryParsed = parseEmbedVideoUrl(primaryUrl);
      const directStreamUrl = aparatParsed?.directStreamUrl
        ? cleanAparat
        : youtubeParsed?.directStreamUrl
        ? cleanYoutube
        : undefined;

      const newVideo: VideoResource = {
        id: `vid_${addVideoLessonTarget.id}_${Date.now()}`,
        moduleId: addVideoLessonTarget.moduleId,
        lessonId: addVideoLessonTarget.id,
        orderIndex: existingLessonVideos.length,
        title: cleanTitle,
        channelName: 'منبع آموزشی تکمیلی درس',
        provider: blobId && !cleanAparat && !cleanYoutube ? 'Other' : primaryParsed.provider,
        description: `ویدیوی شماره ${toPersianDigits(existingLessonVideos.length + 1)} برای درس «${addVideoLessonTarget.title}».`,
        duration: addVideoDuration.trim() || '۱۵ دقیقه',
        level: addVideoLessonTarget.level,
        topic: addVideoTopic.trim() || addVideoLessonTarget.title,
        url: primaryUrl,
        aparatUrl: cleanAparat || undefined,
        youtubeUrl: cleanYoutube || undefined,
        directDownloadUrl: directStreamUrl,
        fileBlobId: blobId,
        isEmbeddableVideo: Boolean(
          aparatParsed?.embedUrl ||
            aparatParsed?.directStreamUrl ||
            youtubeParsed?.embedUrl ||
            youtubeParsed?.directStreamUrl ||
            blobId
        ),
        thumbnailKey: addVideoLessonTarget.visualImageKey || 'office',
        isUserAdded: true,
      };

      upsertVideo(newVideo);
      const targetLessonTitle = addVideoLessonTarget.title;
      const nextCount = existingLessonVideos.length + 1;
      setAddVideoLessonTarget(null);
      setAddVideoTitle('');
      setAddVideoAparatUrl('');
      setAddVideoYoutubeUrl('');
      setAddVideoMp4File(null);
      setModalVideoSavedMessage(
        `ویدیوی جدید «${cleanTitle}» به درس «${targetLessonTitle}» اضافه شد (مجموع: ${toPersianDigits(
          nextCount
        )} ویدیو).`
      );
      notify(`ویدیوی «${cleanTitle}» با موفقیت به لیست درس «${targetLessonTitle}» اضافه شد.`, 'success');
      setRefreshTick((t) => t + 1);
    } finally {
      setAddingVideoToLesson(false);
    }
  };

  const handleSubtitleFileSelect = async (file: File | null) => {
    if (!file) return;
    const text = await file.text();
    const saved = await saveFileToVault(file);
    setVSubtitleFileName(file.name);
    setVSubtitleText(text);
    setVSubtitleBlobId(saved.id);
    notify(`فایل زیرنویس «${file.name}» برای ذخیره آفلاین آماده شد.`, 'success');
  };

  const handleQuickUploadMp4ForVideoSlot = async (
    vid: VideoResource,
    slot: 'aparat' | 'youtube',
    file: File | null
  ) => {
    if (!file) return;
    const slotKey = slot === 'aparat' ? `vid_cache_${vid.id}_aparat` : `vid_cache_${vid.id}_youtube`;
    const slotLabel = slot === 'aparat' ? 'آپارات' : 'یوتیوب';
    setQuickUploadingSlot({ videoId: vid.id, slot });
    try {
      const saved = await saveFileToVaultWithId(slotKey, file);
      const offlineMeta = {
        blobId: saved.id,
        fileName: file.name,
        updatedAt: new Date().toISOString(),
      };
      upsertVideo({
        ...vid,
        ...(slot === 'aparat' ? { aparatOffline: offlineMeta } : { youtubeOffline: offlineMeta }),
        isEmbeddableVideo: true,
        isUserAdded: true,
      });
      setModalVideoSavedMessage(`نسخه آفلاین ${slotLabel} با موفقیت ذخیره شد`);
      setRefreshTick((t) => t + 1);
      notify(
        `فایل MP4 نسخه ${slotLabel} («${file.name}») به‌صورت مستقل در حافظه آفلاین ذخیره شد (بدون تغییر نسخه دیگر).`,
        'success'
      );
    } finally {
      setQuickUploadingSlot(null);
    }
  };

  const handleDeleteOfflineMp4Slot = async (
    vid: VideoResource,
    slot: 'aparat' | 'youtube'
  ) => {
    const slotKey =
      slot === 'aparat'
        ? vid.aparatOffline?.blobId || `vid_cache_${vid.id}_aparat`
        : vid.youtubeOffline?.blobId || `vid_cache_${vid.id}_youtube`;
    const slotLabel = slot === 'aparat' ? 'آپارات' : 'یوتیوب';
    try {
      await deleteVaultFile(slotKey);
    } catch {
      // ignore missing blob
    }
    const nextVideo: VideoResource = { ...vid };
    if (slot === 'aparat') {
      delete nextVideo.aparatOffline;
    } else {
      delete nextVideo.youtubeOffline;
    }
    upsertVideo(nextVideo);
    setRefreshTick((t) => t + 1);
    notify(`فایل آفلاین نسخه ${slotLabel} حذف شد (نسخه دیگر دست‌نخورده باقی ماند).`, 'info');
  };

  const handleExportAllVideoLinksTxt = () => {
    const lines: string[] = [
      '📋 لیست کامل لینک‌های ویدیویی آکادمی هوشمند ICDL (تفکیک ۷ فصل و ۴۲ درس)',
      `تاریخ خروجی: ${formatPersianDate(new Date().toISOString())}`,
      `مجموع کل ویدیوهای ثبت‌شده: ${toPersianDigits(content.videos.length)} ویدیو`,
      '========================================================================',
      '',
    ];
    content.modules.forEach((mod) => {
      const modLessons = content.lessons
        .filter((l) => l.moduleId === mod.id)
        .sort((a, b) => a.order - b.order);
      lines.push(`فصل ${toPersianDigits(mod.order)}: ${mod.title} (${modLessons.length} درس)`);
      lines.push('------------------------------------------------------------------------');
      modLessons.forEach((les, lIdx) => {
        const lessonVideos = getVideosForLesson(les, content.videos);
        lines.push(`${toPersianDigits(lIdx + 1)}. درس: ${les.title} (${toPersianDigits(lessonVideos.length)} ویدیو)`);
        lessonVideos.forEach((v, vIdx) => {
          lines.push(`   ویدیوی ${toPersianDigits(vIdx + 1)}: ${v.title}`);
          lines.push(`   لینک آپارات: ${v.aparatUrl || v.url}`);
          if (v.youtubeUrl) {
            lines.push(`   لینک یوتیوب: ${v.youtubeUrl}`);
          }
          if (v.directDownloadUrl) {
            lines.push(`   لینک مستقیم MP4: ${v.directDownloadUrl}`);
          }
          if (v.fileBlobId) {
            lines.push('   وضعیت آفلاین: فایل MP4 در حافظه IndexedDB بارگذاری شده است');
          }
        });
        lines.push('');
      });
      lines.push('');
    });
    downloadTextFile('ICDL-All-42-Lesson-Video-Links.txt', lines.join('\n'));
    notify('فایل متنی لیست کامل تمام لینک‌های ویدیویی ۴۲ درس دانلود شد.', 'success');
  };

  const handleSaveVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vTitle.trim()) return;
    if (!vUrl.trim() && !vMp4File && !vExistingBlobId) {
      notify('لطفاً نشانی ویدیو را وارد کنید یا یک فایل ویدیویی MP4 آپلود نمایید.', 'warn');
      return;
    }

    setUploadingVideo(true);
    try {
      let blobId = vExistingBlobId;
      if (vMp4File) {
        const saved = await saveFileToVault(vMp4File);
        blobId = saved.id;
      }

      const effectiveUrl = vUrl.trim() || (blobId ? `offline-vault://${blobId}` : '');
      const parsed = parseEmbedVideoUrl(effectiveUrl);
      const existing = editingVideoId ? content.videos.find((x) => x.id === editingVideoId) : undefined;

      const payload: VideoResource = existing
        ? {
            ...existing,
            moduleId: vMod,
            lessonId: vLessonId || undefined,
            title: vTitle.trim(),
            channelName: vChannel.trim() || existing.channelName,
            provider: blobId && !vUrl.trim() ? 'Other' : parsed.provider,
            duration: vDuration.trim() || existing.duration,
            level: vLevel,
            topic: vTopic.trim() || existing.topic,
            url: effectiveUrl,
            directDownloadUrl: vDirectUrl.trim() || undefined,
            fileBlobId: blobId,
            subtitleBlobId: vSubtitleBlobId,
            subtitleFileName: vSubtitleFileName,
            subtitleText: vSubtitleText,
            isEmbeddableVideo: Boolean(parsed.embedUrl || parsed.directStreamUrl || blobId),
            offlinePersianTranslation: vTranslation.trim() || existing.offlinePersianTranslation,
            isUserAdded: true,
          }
        : {
            id: `vid_custom_${Date.now()}`,
            moduleId: vMod,
            lessonId: vLessonId || undefined,
            title: vTitle.trim(),
            channelName: vChannel.trim() || 'منبع آموزشی آکادمی',
            provider: blobId && !vUrl.trim() ? 'Other' : parsed.provider,
            description: `ویدیوی آموزشی اختصاصی برای موضوع ${vTopic || 'ICDL'}.`,
            duration: vDuration.trim() || 'نامشخص',
            level: vLevel,
            topic: vTopic.trim() || 'عمومی',
            url: effectiveUrl,
            directDownloadUrl: vDirectUrl.trim() || undefined,
            fileBlobId: blobId,
            subtitleBlobId: vSubtitleBlobId,
            subtitleFileName: vSubtitleFileName,
            subtitleText: vSubtitleText,
            isEmbeddableVideo: Boolean(parsed.embedUrl || parsed.directStreamUrl || blobId),
            thumbnailKey: 'office',
            offlinePersianTranslation: vTranslation.trim() || undefined,
            isUserAdded: true,
          };

      upsertVideo(payload);
      resetVideoForm();
    } finally {
      setUploadingVideo(false);
    }
  };

  const handleAddMcq = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qText.trim() || !qOpt0.trim() || !qOpt1.trim() || !qOpt2.trim() || !qOpt3.trim()) return;
    const normalizedModuleId = normalizeSkillModuleId(qMod, content.modules);
    const item: MCQQuestion = {
      id: `mcq_custom_${Date.now()}`,
      moduleId: normalizedModuleId,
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
    const normalizedModuleId = normalizeSkillModuleId(wMod, content.modules);
    upsertWrittenQuestion({
      id: `wr_custom_${Date.now()}`,
      moduleId: normalizedModuleId,
      topic: wTopic.trim() || 'سوال تشریحی تکمیلی',
      level: 'intermediate',
      maxPoints: 10,
      prompt: wPrompt.trim(),
      semanticConceptGroups: [],
      suggestedAnswer: wSuggested.trim(),
      gradingRubric: [
        { id: 'r1', label: 'دقت علمی و پوشش نکات اصلی', maxPoints: 6, guidance: 'ارزیابی هوشمند و خودکار' },
        { id: 'r2', label: 'شفافیت بیان و مثال کاربردی', maxPoints: 4, guidance: 'ارزیابی هوشمند و خودکار' },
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

  const handleContentUpdateExport = async () => {
    setBuildingQuickJson(true);
    try {
      const res = await buildAndDownloadQuickJsonUpdate({
        targetVersion: targetVersionInput,
        releaseNotes: releaseNotesInput,
        content,
      });
      setPublishedBuildInfo({ kind: 'json', ...res });
      setTargetVersionInput(bumpVersionString(res.newVersion));
      setReleaseNotesInput('');
      setRefreshTick((t) => t + 1);
      setBackupNotice(
        `بسته به‌روزرسانی سریع «${res.fileName}» (نسخه ${toPersianDigits(res.newVersion)}) با موفقیت تولید و دانلود شد.`
      );
    } catch {
      notify('تولید بسته به‌روزرسانی سریع با خطا مواجه شد.', 'warn');
    } finally {
      setBuildingQuickJson(false);
    }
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

  const currentAppVersion = getEffectiveAppVersion();
  const nextAutoVersion = bumpVersionString(currentAppVersion);

  const handleSaveOwnerUpdateUrl = (e: React.FormEvent) => {
    e.preventDefault();
    updateCurriculumConfig({ contentUpdateUrl: updateUrlInput.trim() || undefined });
  };

  const handleBuildUpdatedHtml = async () => {
    setBuildingUpdatedHtml(true);
    try {
      const res = await buildAndDownloadUpdatedAppHtml({
        targetVersion: targetVersionInput,
        releaseNotes: releaseNotesInput,
        fileName: 'ICDL-Smart-Academy-Updated.html',
        content,
      });
      setPublishedBuildInfo({ kind: 'html', ...res });
      setTargetVersionInput(bumpVersionString(res.newVersion));
      setReleaseNotesInput('');
      setRefreshTick((t) => t + 1);
      notify(
        `فایل جدید «${res.fileName}» (نسخه ${toPersianDigits(res.newVersion)}) با تمام تغییرات شما ساخته و دانلود شد.`,
        'success'
      );
    } catch {
      notify('ساخت فایل به‌روزشده با خطا مواجه شد؛ لطفاً دوباره تلاش کنید.', 'warn');
    } finally {
      setBuildingUpdatedHtml(false);
    }
  };

  const handleDirectCloudPublish = async () => {
    setPublishingToCloud(true);
    setCloudPublishResult(null);
    try {
      const freshContent = {
        ...content,
        mcqQuestions: getMergedMcqBank(content.mcqQuestions, content.modules),
        writtenQuestions: getMergedWrittenBank(content.writtenQuestions, content.modules),
      };
      const res = await publishCloudUpdateToJsonBin(freshContent, {
        targetVersion: targetVersionInput,
        releaseNotes: releaseNotesInput,
        githubPagesUrl: remoteHtmlUrlInput,
      });
      setCloudPublishResult(res);
      if (res.ok && res.newVersion) {
        updateCurriculumConfig({
          remoteHtmlUrl: res.savedGithubPagesUrl || undefined,
          remoteHtmlVersion: res.savedGithubPagesUrl ? res.newVersion : undefined,
        });
        setTargetVersionInput(bumpVersionString(res.newVersion));
        setReleaseNotesInput('');
        setRefreshTick((t) => t + 1);
        notify(res.message, 'success');
      } else {
        notify(res.message, 'warn');
      }
    } finally {
      setPublishingToCloud(false);
    }
  };

  const handlePublishRemoteHtmlUpdate = async (overrideUrl?: string) => {
    const targetUrl = overrideUrl !== undefined ? overrideUrl : remoteHtmlUrlInput;
    setPublishingRemoteHtml(true);
    setRemoteHtmlPublishResult(null);
    try {
      const res = await publishRemoteHtmlUrlToJsonBin(targetUrl, {
        targetVersion: targetVersionInput,
        releaseNotes: releaseNotesInput,
        content,
      });
      setRemoteHtmlPublishResult(res);
      if (res.ok) {
        setRemoteHtmlUrlInput(res.remoteHtmlUrl || '');
        updateCurriculumConfig({
          remoteHtmlUrl: res.remoteHtmlUrl || undefined,
          remoteHtmlVersion: res.remoteHtmlVersion || undefined,
        });
        setRefreshTick((t) => t + 1);
        notify(res.message, 'success');
      } else {
        notify(res.message, 'warn');
      }
    } finally {
      setPublishingRemoteHtml(false);
    }
  };

  const mediaList = content.libraryMedia || [];
  const unreadFeedbackCount = feedbackItems.filter((f) => !f.reviewedByOwner).length;
  const filteredLessonsForAdmin = content.lessons.filter((l) =>
    lessonFilterMod === 'all' ? true : l.moduleId === lessonFilterMod
  );

  const pagerLabels = ADMIN_TABS.map((t) => {
    if (t.id === 'learners') return { id: t.id, label: `${t.labelPrefix} (${toPersianDigits(profiles.length)})` };
    if (t.id === 'library_media') return { id: t.id, label: `${t.labelPrefix} (${toPersianDigits(mediaList.length)})` };
    if (t.id === 'feedback')
      return {
        id: t.id,
        label: `${t.labelPrefix} (${toPersianDigits(feedbackItems.length)}${unreadFeedbackCount > 0 ? ` · ${toPersianDigits(unreadFeedbackCount)} جدید` : ''})`,
      };
    if (t.id === 'lessons') return { id: t.id, label: `${t.labelPrefix} (${toPersianDigits(content.lessons.length)})` };
    if (t.id === 'videos') return { id: t.id, label: `${t.labelPrefix} (${toPersianDigits(content.videos.length)})` };
    if (t.id === 'questions')
      return {
        id: t.id,
        label: `${t.labelPrefix} (${toPersianDigits(
          getMergedMcqBank(content.mcqQuestions, content.modules).length +
            getMergedWrittenBank(content.writtenQuestions, content.modules).length
        )})`,
      };
    return { id: t.id, label: t.labelPrefix };
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">پنل تنظیمات و انتشار محتوای آموزشی</h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            ویرایش دروس و تصاویر، مدیریت گالری چندویدیویی (تا ۲۰ ویدیو برای هر درس)، بارگذاری فایل‌ها، مشاهده صندوق نظرات و انتشار ابری
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={lockAdminSession}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200"
          >
            <Lock className="h-3.5 w-3.5" />
            <span>خروج و قفل کردن پنل</span>
          </button>
          <button
            type="button"
            onClick={() => void handleContentUpdateExport()}
            disabled={buildingQuickJson}
            className="inline-flex items-center gap-1.5 rounded-lg border border-sky-300 bg-sky-50 px-3 py-2 text-xs font-medium text-sky-900 hover:bg-sky-100 whitespace-nowrap shrink-0 disabled:opacity-60 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-200"
          >
            <PackageCheck className="h-3.5 w-3.5" />
            <span>بسته آپدیت</span>
          </button>
          <button
            type="button"
            onClick={handleFullFamilyBackupExport}
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-700 px-3 py-2 text-xs font-medium text-white hover:bg-sky-800 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            <span>پشتیبان کامل</span>
          </button>
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 hover:bg-slate-100 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
            <Upload className="h-3.5 w-3.5" />
            <span>بازیابی</span>
            <input type="file" accept=".json,application/json" onChange={handleFullBackupImport} className="hidden" />
          </label>
        </div>
      </div>

      {backupNotice && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200">
          {backupNotice}
        </div>
      )}

      <HorizontalPager
        pages={pagerLabels}
        currentIndex={tabIdx}
        onChangeIndex={setTabIdx}
        prevLabel="بخش قبلی"
        nextLabel="بخش بعدی"
      >
        {/* TAB 1: LEARNERS & USER MANAGEMENT */}
        {tab === 'learners' && (
          <div className="space-y-6">
          <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              فهرست کاربران، ویرایش آواتار (از گالری یا پیش‌فرض) و صدور گواهی پایان دوره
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
                            نقش: مهارت‌جو · پیشرفت دروس: {toPersianDigits(pct)}٪ · آزمون تستی:{' '}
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

                        {p.id !== activeProfile?.id && (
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
                            <option value="learner">مهارت‌جو</option>
                          </select>
                        </div>
                        <div>
                          <label className="mb-1 block font-medium text-slate-700 dark:text-slate-300">کاراکتر آواتار یا عکس گالری</label>
                          <select
                            value={editUserAvatar}
                            onChange={(e) => {
                              setEditUserAvatar(e.target.value);
                              setEditUserAvatarDataUrl(null);
                            }}
                            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                          >
                            {FEMALE_AVATAR_PRESETS.length > 0 && (
                              <optgroup label="آواتارهای خانم (۶ عدد)">
                                {FEMALE_AVATAR_PRESETS.map((ap) => (
                                  <option key={ap.id} value={ap.id}>
                                    {ap.label}
                                  </option>
                                ))}
                              </optgroup>
                            )}
                            {MALE_AVATAR_PRESETS.length > 0 && (
                              <optgroup label="آواتارهای آقا (۶ عدد)">
                                {MALE_AVATAR_PRESETS.map((ap) => (
                                  <option key={ap.id} value={ap.id}>
                                    {ap.label}
                                  </option>
                                ))}
                              </optgroup>
                            )}
                          </select>
                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-sky-300 bg-white px-2.5 py-1 text-[11px] font-medium text-sky-900 dark:border-sky-800 dark:bg-slate-900 dark:text-sky-200">
                              <ImagePlus className="h-3.5 w-3.5" />
                              <span>آپلود از گالری</span>
                              <input type="file" accept="image/*" onChange={handleUserGalleryUpload} className="hidden" />
                            </label>
                            {editUserAvatarDataUrl && (
                              <button
                                type="button"
                                onClick={() => setEditUserAvatarDataUrl(null)}
                                className="text-[11px] text-rose-600 hover:underline"
                              >
                                حذف عکس
                              </button>
                            )}
                          </div>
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

          <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  👥 لیست مهارت‌جویان واردشده
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  نمایش نام، تصویر آواتار فشرده‌شده و آخرین زمان ورود از مخزن ابری مجزا (بدون هیچ‌گونه اطلاعات نمره، پیشرفت یا داشبورد).
                </p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <button
                  type="button"
                  onClick={() => void loadCloudLearnersList()}
                  disabled={cloudLearnersLoading}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-sky-300 bg-sky-50 px-3.5 py-2 text-xs font-semibold text-sky-900 transition hover:bg-sky-100 disabled:opacity-60 dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-200 dark:hover:bg-sky-900/50"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${cloudLearnersLoading ? 'animate-spin' : ''}`} />
                  <span>{cloudLearnersLoading ? 'در حال دریافت...' : '🔄 بروزرسانی لیست'}</span>
                </button>
                {cloudLearnersStatusText && (
                  <p
                    dir="auto"
                    className={`max-w-md text-left text-[11px] font-medium leading-4 ${
                      cloudLearnersStatusTone === 'error'
                        ? 'text-rose-700 dark:text-rose-400'
                        : cloudLearnersStatusTone === 'ok'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {cloudLearnersStatusText}
                  </p>
                )}
                {lastAutoSyncStatus && !lastAutoSyncStatus.ok && (
                  <p
                    dir="auto"
                    className="max-w-md text-left text-[11px] font-medium leading-4 text-rose-700 dark:text-rose-400"
                  >
                    وضعیت ثبت خودکار ({lastAutoSyncStatus.step}
                    {lastAutoSyncStatus.httpStatus ? ` / HTTP ${lastAutoSyncStatus.httpStatus}` : ''}):{' '}
                    {lastAutoSyncStatus.message}
                  </p>
                )}
                {lastAutoSyncStatus && lastAutoSyncStatus.ok && (
                  <p className="max-w-md text-left text-[11px] leading-4 text-slate-500 dark:text-slate-400">
                    آخرین ثبت خودکار: {lastAutoSyncStatus.message} ({formatPersianDateTime(lastAutoSyncStatus.at)})
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-sky-200 bg-sky-50/70 px-4 py-3 dark:border-sky-900/60 dark:bg-sky-950/30">
                <div className="text-xs font-medium text-sky-800 dark:text-sky-300">
                  تعداد کل افراد (کاربران یکتا)
                </div>
                <div className="mt-1 text-2xl font-extrabold text-sky-950 dark:text-white">
                  {toPersianDigits(cloudLearners.length)}
                </div>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 dark:border-emerald-900/60 dark:bg-emerald-950/30">
                <div className="text-xs font-medium text-emerald-800 dark:text-emerald-300">
                  تعداد کل بازدیدها
                </div>
                <div className="mt-1 text-2xl font-extrabold text-emerald-950 dark:text-white">
                  {toPersianDigits(cloudTotalVisits)}
                </div>
              </div>
            </div>

            {cloudLearnersError && (
              <div
                dir="auto"
                className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-900 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200"
              >
                {cloudLearnersError}
              </div>
            )}

            {!cloudLearnersLoading && !cloudLearnersError && cloudLearners.length === 0 && (
              <div className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
                هنوز هیچ مهارت‌جویی در مخزن ابری ثبت نشده است.
              </div>
            )}

            {cloudLearners.length > 0 && (() => {
              const sortedLearners = [...cloudLearners].sort((a, b) => {
                const tA = new Date(a.lastSeen || 0).getTime() || 0;
                const tB = new Date(b.lastSeen || 0).getTime() || 0;
                return tB - tA;
              });
              const q = cloudLearnerSearch.trim().toLowerCase();
              const filteredLearners = q
                ? sortedLearners.filter((l) => (l.name || '').toLowerCase().includes(q))
                : sortedLearners;
              const displayedLearners =
                q || showAllCloudLearners ? filteredLearners : filteredLearners.slice(0, 5);
              const hasMoreToggle = !q && sortedLearners.length > 5;

              return (
                <div className="space-y-3">
                  <div className="relative">
                    <input
                      type="text"
                      value={cloudLearnerSearch}
                      onChange={(e) => setCloudLearnerSearch(e.target.value)}
                      placeholder="🔍 جستجوی نام مهارت‌جو..."
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    />
                    {cloudLearnerSearch && (
                      <button
                        type="button"
                        onClick={() => setCloudLearnerSearch('')}
                        aria-label="پاک کردن جستجو"
                        className="absolute top-1/2 left-2.5 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  {filteredLearners.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-slate-300 p-5 text-center text-xs font-medium text-slate-500 dark:border-slate-700 dark:text-slate-400">
                      مهارت‌جویی با این نام یافت نشد
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {displayedLearners.map((learner) => (
                          <div
                            key={learner.deviceId}
                            className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/50"
                          >
                            <CloudLearnerAvatar name={learner.name} avatar={learner.avatar} />
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-sm font-bold text-slate-900 dark:text-white">
                                {learner.name}
                              </div>
                              <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                                آخرین حضور: {formatPersianDateTime(learner.lastSeen)}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      {hasMoreToggle && (
                        <div className="flex justify-center pt-1">
                          <button
                            type="button"
                            onClick={() => setShowAllCloudLearners((v) => !v)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-sky-300 bg-sky-50 px-4 py-2 text-xs font-bold text-sky-900 transition hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-200 dark:hover:bg-sky-900/60"
                          >
                            {showAllCloudLearners
                              ? '🔼 مشاهده کمتر'
                              : `🔽 مشاهده بیشتر (نمایش همه ${toPersianDigits(sortedLearners.length)} مهارت‌جو)`}
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            })()}
          </section>
          </div>
        )}

        {/* TAB 3: OFFLINE LIBRARY MEDIA */}
        {tab === 'library_media' && (
          <div className="space-y-6">
            <form
              onSubmit={handleAddLibraryMedia}
              className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                  <FolderUp className="h-4 w-4 text-sky-700 dark:text-sky-400" />
                  <span>آپلود و بارگذاری فایل در کتابخانه آفلاین</span>
                </h2>
                <p className="mt-1 text-xs leading-6 text-slate-600 dark:text-slate-400">
                  فایل‌های ویدیو، ویس (صوت)، PDF یا عکس را مستقیماً از دستگاه خود بارگذاری کنید یا لینک دانلود قرار دهید تا مهارت‌جویان یک بار دریافت کرده و برای همیشه آفلاین دسترسی داشته باشند.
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
                placeholder="عنوان فایل یا بسته آموزشی..."
                required
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
              <textarea
                rows={2}
                value={mediaDesc}
                onChange={(e) => setMediaDesc(e.target.value)}
                placeholder="توضیح کوتاه برای مهارت‌جو درباره محتوای این فایل..."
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
                {uploadingMedia ? 'در حال ذخیره در کتابخانه...' : 'ثبت و انتشار در کتابخانه برای مهارت‌جویان'}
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

        {/* TAB 4: FEEDBACK INBOX */}
        {tab === 'feedback' && (
          <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
              <div>
                <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                  <MessageSquare className="h-4 w-4 text-sky-700 dark:text-sky-400" />
                  <span>صندوق محرمانه نظرات و پیشنهادات مهارت‌جویان</span>
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  این پیام‌ها به‌صورت محرمانه در بخش تنظیمات پیشرفته نگهداری می‌شوند و سایر مهارت‌جویان به آن دسترسی ندارند.
                </p>
              </div>
            </div>

            {feedbackItems.length === 0 ? (
              <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
                هنوز نظر یا پیشنهادی از سوی مهارت‌جویان ثبت نشده است.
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
                      <span className="text-slate-500 dark:text-slate-400">{formatPersianDateTime(fb.createdAt)}</span>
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

        {/* TAB 5: SETTINGS, UPDATES, CURRICULUM & ADMIN PASSCODE SECURITY */}
        {tab === 'curriculum' && (
          <div className="space-y-6">
            {/* بخش ویژه انتشار، مدیریت شماره نسخه و دانلود بسته/فایل به‌روزرسانی */}
            <section className="space-y-4 rounded-2xl border-2 border-emerald-300 bg-emerald-50/60 p-5 sm:p-6 dark:border-emerald-800 dark:bg-emerald-950/25">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                    <PackageCheck className="h-5 w-5 text-emerald-700 dark:text-emerald-400" />
                    <span>انتشار به‌روزرسانی درون‌برنامه‌ای و مدیریت نسخه</span>
                  </h2>
                  <p className="text-xs leading-6 text-slate-700 dark:text-slate-300">
                    این بخش فقط داخل پنل تنظیمات و انتشار محتوا نمایش داده می‌شود. تمام درس‌های جدید، تصاویر سفارشی، گالری ویدیوها، فایل‌های کتابخانه و بانک سوالات را می‌توانید مستقیم روی سرور ابری منتشر کنید یا در قالب «بسته سریع .json» و «نسخه کامل HTML» دانلود نمایید. هنگام نصب در دستگاه مهارت‌جویان، تمامی پیشرفت‌ها، نمرات و یادداشت‌های شخصی آن‌ها حفظ می‌شود.
                  </p>
                </div>
                <div className="rounded-xl border border-emerald-200 bg-white px-3.5 py-2 text-center dark:border-emerald-900 dark:bg-slate-900">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">ارتقای نسخه</div>
                  <div className="mt-0.5 text-sm font-bold text-emerald-800 dark:text-emerald-300 tabular-nums" dir="ltr">
                    {toPersianDigits(currentAppVersion)} &rarr; {toPersianDigits(targetVersionInput.trim() || nextAutoVersion)}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 text-xs">
                <div className="rounded-xl border border-emerald-200/80 bg-white p-3 dark:border-emerald-900/60 dark:bg-slate-900">
                  <div className="text-slate-500 dark:text-slate-400">درس‌ها</div>
                  <div className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
                    {toPersianDigits(content.lessons.length)} درس
                  </div>
                </div>
                <div className="rounded-xl border border-emerald-200/80 bg-white p-3 dark:border-emerald-900/60 dark:bg-slate-900">
                  <div className="text-slate-500 dark:text-slate-400">تصاویر سفارشی دروس</div>
                  <div className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
                    {toPersianDigits(content.lessons.filter((l) => Boolean(l.customImageDataUrl)).length)} تصویر
                  </div>
                </div>
                <div className="rounded-xl border border-emerald-200/80 bg-white p-3 dark:border-emerald-900/60 dark:bg-slate-900">
                  <div className="text-slate-500 dark:text-slate-400">ویدیوها و لینک‌ها</div>
                  <div className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
                    {toPersianDigits(content.videos.length)} ویدیو
                  </div>
                </div>
                <div className="rounded-xl border border-emerald-200/80 bg-white p-3 dark:border-emerald-900/60 dark:bg-slate-900">
                  <div className="text-slate-500 dark:text-slate-400">فایل‌های آفلاین IndexedDB</div>
                  <div className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
                    {vaultFilesCount === null ? '...' : `${toPersianDigits(vaultFilesCount)} فایل`}
                  </div>
                </div>
              </div>

              {/* تنظیم آدرس ثابت لینک به‌روزرسانی آنلاین و شماره نسخه جدید */}
              <div className="grid grid-cols-1 gap-3 rounded-xl border border-emerald-200 bg-white p-4 sm:grid-cols-12 dark:border-emerald-900 dark:bg-slate-900">
                <div className="sm:col-span-4">
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    شماره نسخه انتشار جدید
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={targetVersionInput}
                    onChange={(e) => setTargetVersionInput(e.target.value)}
                    placeholder={nextAutoVersion}
                    className="font-mono-code w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>
                <form onSubmit={handleSaveOwnerUpdateUrl} className="sm:col-span-8">
                  <label className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                    <Link2 className="h-3.5 w-3.5 text-sky-700 dark:text-sky-400" />
                    <span>آدرس ثابت لینک به‌روزرسانی آنلاین (فایل JSON یا مانیفست)</span>
                  </label>
                  <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                    <input
                      type="url"
                      dir="ltr"
                      value={updateUrlInput}
                      onChange={(e) => setUpdateUrlInput(e.target.value)}
                      placeholder="https://example.com/ICDL-Update.json"
                      className="font-mono-code w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-sky-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    />
                    <button
                      type="submit"
                      className="shrink-0 rounded-lg bg-sky-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-sky-800 whitespace-nowrap"
                    >
                      ذخیره آدرس
                    </button>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    دکمه «بررسی و نصب خودکار به‌روزرسانی جدید» در گوشی مهارت‌جویان مستقیماً به این آدرس ثابت متصل می‌شود.
                  </p>
                </form>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  توضیح یا یادداشت این به‌روزرسانی (نمایش برای مهارت‌جویان پس از نصب)
                </label>
                <textarea
                  rows={2}
                  value={releaseNotesInput}
                  onChange={(e) => setReleaseNotesInput(e.target.value)}
                  placeholder="مثلاً: اضافه شدن ویدیوی جدید ورد، تصحیح تصاویر فصل سخت‌افزار و سوالات جدید اکسل..."
                  className="w-full rounded-lg border border-emerald-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-emerald-900 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div className="space-y-3 rounded-xl border border-emerald-300 bg-white p-4 dark:border-emerald-800 dark:bg-slate-900">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="font-bold text-emerald-900 dark:text-emerald-200">
                    انتشار مستقیم ابری روی مخزن اختصاصی JSONBin (بدون نیاز به ارسال فایل)
                  </div>
                  <span
                    className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
                      hasUnlockedCloudMasterKey()
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                    }`}
                  >
                    {hasUnlockedCloudMasterKey()
                      ? 'کلید امنیتی انتشار در حافظه پنل فعال است'
                      : 'برای فعال‌سازی کلید انتشار با رمز تنظیمات وارد شوید'}
                  </span>
                </div>
                <p className="text-[11px] leading-5 text-slate-600 dark:text-slate-400">
                  مخزن ابری متصل: <span className="font-mono-code text-slate-800 dark:text-slate-200" dir="ltr">{JSONBIN_BIN_URL}</span>
                </p>

                <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-3.5 dark:border-indigo-900/70 dark:bg-indigo-950/20">
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-indigo-950 dark:text-indigo-200">
                    <Link2 className="h-3.5 w-3.5 text-indigo-700 dark:text-indigo-400" />
                    <span>لینک مستقیم نسخه کامل در GitHub Pages (برای تغییرات کلی و ظاهری)</span>
                  </label>
                  <input
                    type="url"
                    dir="ltr"
                    value={remoteHtmlUrlInput}
                    onChange={(e) => setRemoteHtmlUrlInput(e.target.value)}
                    placeholder="https://username.github.io/icdl-app/index.html"
                    className="font-mono-code w-full rounded-lg border border-indigo-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-600 focus:outline-none dark:border-indigo-800 dark:bg-slate-950 dark:text-white"
                  />
                  <p className="mt-1 text-[11px] leading-5 text-slate-600 dark:text-slate-400">
                    با زدن دکمه سبز زیر، هم تغییرات سریع دروس و ویدیوها و هم این لینک GitHub Pages به همراه شماره نسخه جدید در مخزن JSONBin.io ذخیره می‌شوند.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => void handleDirectCloudPublish()}
                  disabled={publishingToCloud || buildingQuickJson || buildingUpdatedHtml}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-extrabold text-white shadow-md transition hover:bg-emerald-700 disabled:opacity-60"
                >
                  {publishingToCloud ? (
                    <RefreshCw className="h-5 w-5 shrink-0 animate-spin" />
                  ) : (
                    <Rocket className="h-5 w-5 shrink-0" />
                  )}
                  <span>
                    {publishingToCloud
                      ? 'در حال آپلود و انتشار مستقیم روی سرور ابری...'
                      : '🚀 انتشار مستقیم آپدیت روی سرور (برای همه مهارت‌جویان)'}
                  </span>
                </button>

                {cloudPublishResult && (
                  <div
                    className={`rounded-xl border p-3.5 text-xs ${
                      cloudPublishResult.ok
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
                        : 'border-rose-300 bg-rose-50 text-rose-950 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200'
                    }`}
                  >
                    <div className="font-bold">{cloudPublishResult.message}</div>
                    {cloudPublishResult.ok && cloudPublishResult.newVersion && (
                      <div className="mt-1 text-[11px] text-emerald-800 dark:text-emerald-300">
                        نسخه منتشرشده: {toPersianDigits(cloudPublishResult.newVersion)} (قبلی:{' '}
                        {toPersianDigits(cloudPublishResult.previousVersion || currentAppVersion)})
                        {cloudPublishResult.payloadBytes
                          ? ` · حجم بسته ابری: ${formatBytes(cloudPublishResult.payloadBytes)}`
                          : ''}
                      </div>
                    )}
                    {cloudPublishResult.ok && cloudPublishResult.savedGithubPagesUrl && (
                      <div className="mt-1 break-all font-mono-code text-[11px] text-indigo-800 dark:text-indigo-300" dir="ltr">
                        GitHub Pages: {cloudPublishResult.savedGithubPagesUrl}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => void handleContentUpdateExport()}
                  disabled={buildingQuickJson || buildingUpdatedHtml || publishingToCloud}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-sky-700 px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm transition hover:bg-sky-800 disabled:opacity-60"
                >
                  <PackageCheck className="h-4 w-4 shrink-0" />
                  <span>
                    {buildingQuickJson
                      ? 'در حال تولید بسته آپدیت JSON...'
                      : 'تولید بسته به‌روزرسانی سریع (فایل آپدیت .json)'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => void handleBuildUpdatedHtml()}
                  disabled={buildingUpdatedHtml || buildingQuickJson || publishingToCloud}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800 disabled:opacity-60"
                >
                  <Download className="h-4 w-4 shrink-0" />
                  <span>
                    {buildingUpdatedHtml
                      ? 'در حال ساخت فایل HTML...'
                      : 'دانلود نسخه کامل HTML به‌روزشده'}
                  </span>
                </button>
              </div>

              {publishedBuildInfo && (
                <div className="rounded-xl border border-emerald-300 bg-white p-3.5 text-xs text-emerald-950 dark:border-emerald-800 dark:bg-slate-900 dark:text-emerald-200">
                  <div className="font-bold">
                    {publishedBuildInfo.kind === 'json'
                      ? `بسته به‌روزرسانی سریع «${publishedBuildInfo.fileName}» (نسخه ${toPersianDigits(publishedBuildInfo.newVersion)}) تولید و دانلود شد ✓`
                      : `نسخه کامل HTML «${publishedBuildInfo.fileName}» (نسخه ${toPersianDigits(publishedBuildInfo.newVersion)}) ساخته و دانلود شد ✓`}
                  </div>
                  <div className="mt-1 text-slate-600 dark:text-slate-400">
                    ارتقای نسخه از {toPersianDigits(publishedBuildInfo.previousVersion)} به{' '}
                    {toPersianDigits(publishedBuildInfo.newVersion)} · حجم فایل:{' '}
                    {formatBytes(publishedBuildInfo.byteSize)} · تعداد فایل‌های رسانه‌ای IndexedDB همراه بسته:{' '}
                    {toPersianDigits(publishedBuildInfo.embeddedVaultFilesCount)} فایل.
                  </div>
                </div>
              )}
            </section>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                سفارشی‌سازی مهارت هفتم (مطابق نسخه ICDL)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                بسته به نسخه ICDL انتخابی (v6 / v7 / Workforce)، می‌توانید عنوان و شرح مهارت هفتم را تغییر دهید.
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

            <div className="space-y-5">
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

              <form
                onSubmit={(e) => void handleChangeAdminPasscode(e)}
                className="space-y-3 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
              >
                <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                  <KeyRound className="h-4 w-4 text-sky-700 dark:text-sky-400" />
                  <span>تغییر رمز عبور تنظیمات پیشرفته</span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="password"
                    dir="ltr"
                    value={newAdminPass}
                    onChange={(e) => {
                      setNewAdminPass(e.target.value);
                      if (adminPassSavedMsg) setAdminPassSavedMsg('');
                    }}
                    placeholder="رمز جدید (حداقل ۴ کاراکتر)"
                    required
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                  <input
                    type="password"
                    dir="ltr"
                    value={confirmAdminPass}
                    onChange={(e) => {
                      setConfirmAdminPass(e.target.value);
                      if (adminPassSavedMsg) setAdminPassSavedMsg('');
                    }}
                    placeholder="تکرار رمز جدید"
                    required
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>
                {adminPassSavedMsg && (
                  <div className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
                    {adminPassSavedMsg}
                  </div>
                )}
                <button
                  type="submit"
                  className="rounded-lg bg-slate-900 dark:bg-sky-700 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 dark:hover:bg-sky-800"
                >
                  ذخیره رمز جدید
                </button>
              </form>
            </div>
            </div>
          </div>
        )}

        {/* TAB 6: LESSONS CRUD + FULL EDIT + IMAGE UPLOAD */}
        {tab === 'lessons' && (
          <div className="space-y-6">
            <form
              onSubmit={handleSaveLesson}
              className="space-y-3 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-1.5 text-base font-bold text-slate-900 dark:text-white">
                  {editingLessonId ? <Edit3 className="h-4 w-4 text-sky-600" /> : <Plus className="h-4 w-4" />}
                  <span>{editingLessonId ? 'ویرایش درس و تصویر اختصاصی' : 'افزودن درس جدید به سرفصل'}</span>
                </h2>
                {editingLessonId && (
                  <button
                    type="button"
                    onClick={resetLessonForm}
                    className="text-xs text-slate-500 hover:underline dark:text-slate-400"
                  >
                    انصراف از ویرایش (افزودن درس جدید)
                  </button>
                )}
              </div>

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

              {/* Upload or replace lesson custom image */}
              <div className="flex flex-wrap items-center gap-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-sky-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-sky-800">
                  <ImagePlus className="h-4 w-4" />
                  <span>{lCustomImage ? 'تغییر عکس اختصاصی درس (گالری)' : 'آپلود عکس اختصاصی درس از گالری'}</span>
                  <input type="file" accept="image/*" onChange={handleLessonImageUpload} className="hidden" />
                </label>
                {lCustomImage && (
                  <>
                    <img
                      src={lCustomImage}
                      alt="پیش‌نمایش تصویر درس"
                      className="h-12 w-20 rounded-lg object-cover border border-slate-300 dark:border-slate-700"
                    />
                    <button
                      type="button"
                      onClick={() => setLCustomImage(undefined)}
                      className="text-xs text-rose-600 hover:underline dark:text-rose-400"
                    >
                      بازگشت به عکس پیش‌فرض واقعی
                    </button>
                  </>
                )}
              </div>

              <input
                type="text"
                value={lTitle}
                onChange={(e) => setLTitle(e.target.value)}
                placeholder="عنوان درس"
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
                rows={4}
                value={lStepText}
                onChange={(e) => setLStepText(e.target.value)}
                placeholder="گام‌های آموزشی درس (هر سطر یک گام؛ فرمت پیشنهادی: عنوان گام::متن کامل دستورالعمل)"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
              <input
                type="text"
                value={lSummary}
                onChange={(e) => setLSummary(e.target.value)}
                placeholder="جمع‌بندی کوتاه درس"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
              <button type="submit" className="rounded-lg bg-sky-700 px-5 py-2 text-xs font-medium text-white hover:bg-sky-800">
                {editingLessonId ? 'ذخیره ویرایش‌های درس' : 'افزودن درس جدید'}
              </button>
            </form>

            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  فهرست درس‌های موجود ({toPersianDigits(filteredLessonsForAdmin.length)})
                </h3>
                <select
                  value={lessonFilterMod}
                  onChange={(e) => setLessonFilterMod(e.target.value as SkillModuleId | 'all')}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                >
                  <option value="all">همه ۷ فصل</option>
                  {content.modules.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.softwareName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="mt-2 max-h-96 overflow-y-auto divide-y divide-slate-100 text-xs dark:divide-slate-800">
                {filteredLessonsForAdmin.map((l) => (
                  <div key={l.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                    <div>
                      <span className="font-semibold text-slate-900 dark:text-white">{l.title}</span>
                      <span className="mr-2 text-slate-500">({LEVEL_LABELS[l.level]})</span>
                      {l.customImageDataUrl && (
                        <span className="mr-2 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                          [عکس اختصاصی]
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEditLesson(l)}
                        className="inline-flex items-center gap-1 text-sky-700 hover:underline dark:text-sky-400"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>ویرایش / تغییر عکس</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteLesson(l.id)}
                        className="text-rose-600 hover:underline dark:text-rose-400"
                      >
                        حذف
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 7: VIDEOS CRUD + EDIT + MP4 UPLOAD */}
        {tab === 'videos' && (
          <div className="space-y-6">
            <form
              ref={videoFormRef}
              onSubmit={(e) => void handleSaveVideo(e)}
              className="space-y-3 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  {editingVideoId
                    ? 'ویرایش ویدیو یا بارگذاری فایل MP4 آفلاین'
                    : 'افزودن ویدیوی آموزشی (پشتیبانی از آپلود MP4، آپارات و یوتیوب)'}
                </h2>
                {editingVideoId && (
                  <button
                    type="button"
                    onClick={resetVideoForm}
                    className="text-xs text-slate-500 hover:underline dark:text-slate-400"
                  >
                    انصراف از ویرایش
                  </button>
                )}
              </div>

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

              <select
                value={vLessonId}
                onChange={(e) => setVLessonId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                <option value="">اتصال به ریزدرس خاص (اختیاری)</option>
                {content.lessons
                  .filter((l) => l.moduleId === vMod)
                  .map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.title} ({LEVEL_LABELS[l.level]})
                    </option>
                  ))}
              </select>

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
                placeholder="نشانی کامل ویدیو (آپارات، یوتیوب یا لینک مستقیم MP4)"
                className="font-mono-code w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
              <input
                type="url"
                value={vDirectUrl}
                onChange={(e) => setVDirectUrl(e.target.value)}
                placeholder="لینک دانلود مستقیم MP4 (اختیاری — برای دکمه دانلود مستقیم ویدیو)"
                className="font-mono-code w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />

              {/* Direct MP4 & Optional .srt/.vtt Subtitle Upload into IndexedDB */}
              <div className="space-y-2.5 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3">
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-emerald-800">
                    <Upload className="h-4 w-4" />
                    <span>
                      {vMp4File
                        ? `${vMp4File.name} (${formatBytes(vMp4File.size)})`
                        : 'آپلود مستقیم فایل ویدیو (MP4) در حافظه آفلاین'}
                    </span>
                    <input
                      type="file"
                      accept="video/mp4,video/*"
                      onChange={(e) => setVMp4File(e.target.files?.[0] || null)}
                      className="hidden"
                    />
                  </label>
                  {vExistingBlobId && !vMp4File && (
                    <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400">
                      <span>فایل ویدیوی آفلاین قبلاً ذخیره شده است ✓</span>
                      <button
                        type="button"
                        onClick={() => setVExistingBlobId(undefined)}
                        className="text-rose-600 hover:underline"
                      >
                        حذف فایل آپلودشده
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3 border-t border-slate-200 pt-2.5 dark:border-slate-800">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-sky-300 bg-white px-3 py-1.5 text-xs font-medium text-sky-900 hover:bg-sky-50 dark:border-sky-800 dark:bg-slate-900 dark:text-sky-200">
                    <FileText className="h-4 w-4" />
                    <span>
                      {vSubtitleFileName
                        ? `زیرنویس: ${vSubtitleFileName}`
                        : 'آپلود اختیاری فایل زیرنویس فارسی (.srt / .vtt)'}
                    </span>
                    <input
                      type="file"
                      accept=".srt,.vtt,text/plain"
                      onChange={(e) => {
                        void handleSubtitleFileSelect(e.target.files?.[0] || null);
                        e.target.value = '';
                      }}
                      className="hidden"
                    />
                  </label>
                  {vSubtitleFileName && (
                    <button
                      type="button"
                      onClick={() => {
                        setVSubtitleFileName(undefined);
                        setVSubtitleText(undefined);
                        setVSubtitleBlobId(undefined);
                      }}
                      className="text-xs text-rose-600 hover:underline dark:text-rose-400"
                    >
                      حذف فایل زیرنویس
                    </button>
                  )}
                </div>
              </div>

              <textarea
                rows={2}
                value={vTranslation}
                onChange={(e) => setVTranslation(e.target.value)}
                placeholder="متن ترجمه یا توضیح فارسی ویدیو (برای نمایش آفلاین زیر ویدیو)..."
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />

              <button
                type="submit"
                disabled={uploadingVideo}
                className="rounded-lg bg-sky-700 px-4 py-2 text-xs font-medium text-white hover:bg-sky-800 disabled:opacity-50"
              >
                {uploadingVideo
                  ? 'در حال ذخیره فایل ویدیو...'
                  : editingVideoId
                    ? 'ذخیره تغییرات ویدیو'
                    : 'افزودن به کتابخانه ویدیو'}
              </button>
            </form>

            {/* COMPLETE 42-LESSON VIDEO LINKS BANK BY 7 CHAPTERS */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 space-y-4">
              {modalVideoSavedMessage && (
                <div
                  role="status"
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200"
                >
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <span>{modalVideoSavedMessage}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setModalVideoSavedMessage('')}
                    aria-label="بستن پیام"
                    className="rounded p-1 text-emerald-700 hover:bg-emerald-100 dark:text-emerald-300 dark:hover:bg-emerald-900/50"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              {missingDefaultVideos.length > 0 && (
                <div
                  role="alert"
                  className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-bold">
                      ⚠️ {toPersianDigits(missingDefaultVideos.length)} ویدیو از ۴۲ درس پیش‌فرض در حافظه این دستگاه حذف شده است:
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        missingDefaultVideos.forEach((mv) => upsertVideo(mv));
                        setModalVideoSavedMessage(
                          `${toPersianDigits(missingDefaultVideos.length)} ویدیوی حذف‌شده با موفقیت بازیابی شد (مجموع: ۴۲ ویدیو).`
                        );
                        setRefreshTick((t) => t + 1);
                      }}
                      className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-amber-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-800"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>♻️ بازیابی خودکار ویدیو(های) حذف‌شده</span>
                    </button>
                  </div>
                  <ul className="space-y-1 pr-4 list-disc text-[11px] leading-6">
                    {missingDefaultVideos.map((mv) => {
                      const mod = content.modules.find((m) => m.id === mv.moduleId);
                      const les = mv.lessonId ? content.lessons.find((l) => l.id === mv.lessonId) : undefined;
                      return (
                        <li key={mv.id}>
                          <strong>
                            فصل {mod ? toPersianDigits(mod.order) : ''} ({mod?.softwareName})
                          </strong>
                          {les ? ` · درس «${les.title}»` : ''} — عنوان ویدیو: {mv.title}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3 dark:border-slate-800">
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                    📋 گالری چندویدیویی تمام ۴۲ درس ({toPersianDigits(content.videos.length)} ویدیو در {toPersianDigits(content.lessons.length)} درس)
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    تفکیک‌شده بر اساس ۷ فصل و تمامی ۴۲ درس — برای هر درس می‌توانید تا {toPersianDigits(MAX_VIDEOS_PER_LESSON)} ویدیوی مجزا اضافه، ویرایش یا حذف کنید بدون اینکه ویدیوهای قبلی پاک شوند.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={videoBankFilterMod}
                    onChange={(e) => setVideoBankFilterMod(e.target.value as SkillModuleId | 'all')}
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  >
                    <option value="all">همه ۷ فصل</option>
                    {content.modules.map((m) => (
                      <option key={m.id} value={m.id}>
                        فصل {toPersianDigits(m.order)}: {m.softwareName}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleExportAllVideoLinksTxt}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-sky-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-800"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>📥 دانلود لیست تمام لینک‌ها (فایل متنی)</span>
                  </button>
                </div>
              </div>

              <div className="space-y-5">
                {content.modules
                  .filter((m) => videoBankFilterMod === 'all' || m.id === videoBankFilterMod)
                  .map((mod) => {
                    const modLessons = content.lessons
                      .filter((l) => l.moduleId === mod.id)
                      .sort((a, b) => a.order - b.order);
                    const modVideoTotal = modLessons.reduce(
                      (sum, les) => sum + getVideosForLesson(les, content.videos).length,
                      0
                    );
                    const modLessonIdSet = new Set(modLessons.map((l) => l.id));
                    const unassignedModVideos = content.videos.filter(
                      (v) => v.moduleId === mod.id && (!v.lessonId || !modLessonIdSet.has(v.lessonId))
                    );

                    return (
                      <div
                        key={mod.id}
                        className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-100 px-4 py-2.5 text-xs font-bold text-slate-900 dark:bg-slate-800/80 dark:text-white">
                          <span>
                            فصل {toPersianDigits(mod.order)}: {mod.title} ({mod.softwareName})
                          </span>
                          <span className="text-sky-700 dark:text-sky-300">
                            {toPersianDigits(modLessons.length)} درس · {toPersianDigits(modVideoTotal + unassignedModVideos.length)} ویدیو
                          </span>
                        </div>

                        <div className="divide-y divide-slate-200 dark:divide-slate-800">
                          {modLessons.map((lesson, lIdx) => {
                            const lessonVideos = getVideosForLesson(lesson, content.videos);
                            const canAddMore = lessonVideos.length < MAX_VIDEOS_PER_LESSON;

                            return (
                              <div key={lesson.id} className="p-4 space-y-3 bg-white dark:bg-slate-900">
                                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5 dark:border-slate-800">
                                  <div className="min-w-0 space-y-0.5">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                                        درس {toPersianDigits(lIdx + 1)}: {lesson.title}
                                      </span>
                                      <span className="rounded-md bg-sky-50 px-2 py-0.5 text-[11px] font-bold text-sky-800 border border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800">
                                        {toPersianDigits(lessonVideos.length)} از {toPersianDigits(MAX_VIDEOS_PER_LESSON)} ویدیو
                                      </span>
                                    </div>
                                  </div>

                                  <button
                                    type="button"
                                    disabled={!canAddMore}
                                    onClick={() => openAddVideoToLessonModal(lesson)}
                                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-sky-700 hover:bg-sky-800 px-3 py-1.5 text-[11px] font-bold text-white disabled:opacity-45 transition"
                                  >
                                    <Plus className="h-3.5 w-3.5" />
                                    <span>
                                      {canAddMore
                                        ? '➕ افزودن ویدیوی جدید به این درس (ظرفیت تا ۲۰ ویدیو)'
                                        : 'ظرفیت ۲۰ ویدیو تکمیل است'}
                                    </span>
                                  </button>
                                </div>

                                {lessonVideos.length === 0 ? (
                                  <div className="rounded-lg border border-dashed border-slate-200 p-3 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                                    برای این درس هنوز ویدیویی ثبت نشده است. برای افزودن، روی دکمه «➕ افزودن ویدیوی جدید» بزنید.
                                  </div>
                                ) : (
                                  <div className="space-y-2.5">
                                    {lessonVideos.map((v, vIdx) => {
                                      const isUploadingAparat =
                                        quickUploadingSlot?.videoId === v.id &&
                                        quickUploadingSlot.slot === 'aparat';
                                      const isUploadingYoutube =
                                        quickUploadingSlot?.videoId === v.id &&
                                        quickUploadingSlot.slot === 'youtube';
                                      const hasAparatOffline = Boolean(v.aparatOffline?.blobId);
                                      const hasYoutubeOffline = Boolean(v.youtubeOffline?.blobId);
                                      return (
                                        <div
                                          key={v.id}
                                          className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 text-xs space-y-2 dark:border-slate-800 dark:bg-slate-950/50"
                                        >
                                          <div className="flex flex-wrap items-start justify-between gap-2">
                                            <div className="min-w-0 space-y-1">
                                              <div className="flex flex-wrap items-center gap-1.5">
                                                <span className="rounded-md bg-slate-900 px-1.5 py-0.5 text-[10px] font-bold text-white dark:bg-sky-700">
                                                  ویدیوی {toPersianDigits(vIdx + 1)}
                                                </span>
                                                <span className="font-bold text-slate-900 dark:text-white">
                                                  {v.title}
                                                </span>
                                                <span className="rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                                  {v.provider}
                                                </span>
                                                {hasAparatOffline && (
                                                  <span className="inline-flex items-center gap-1 rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                                                    <span>آپارات آفلاین ✓</span>
                                                    <button
                                                      type="button"
                                                      title="حذف فقط فایل آفلاین آپارات"
                                                      onClick={() => void handleDeleteOfflineMp4Slot(v, 'aparat')}
                                                      className="rounded px-0.5 text-rose-600 hover:bg-rose-100 dark:text-rose-400"
                                                    >
                                                      ×
                                                    </button>
                                                  </span>
                                                )}
                                                {hasYoutubeOffline && (
                                                  <span className="inline-flex items-center gap-1 rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                                                    <span>یوتیوب آفلاین ✓</span>
                                                    <button
                                                      type="button"
                                                      title="حذف فقط فایل آفلاین یوتیوب"
                                                      onClick={() => void handleDeleteOfflineMp4Slot(v, 'youtube')}
                                                      className="rounded px-0.5 text-rose-600 hover:bg-rose-100 dark:text-rose-400"
                                                    >
                                                      ×
                                                    </button>
                                                  </span>
                                                )}
                                                {!hasAparatOffline && !hasYoutubeOffline && v.fileBlobId && (
                                                  <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                                                    MP4 آفلاین ذخیره شده ✓
                                                  </span>
                                                )}
                                                {v.subtitleFileName && (
                                                  <span className="rounded bg-sky-100 px-1.5 py-0.5 text-[10px] font-semibold text-sky-800 dark:bg-sky-950/60 dark:text-sky-300">
                                                    زیرنویس: {v.subtitleFileName}
                                                  </span>
                                                )}
                                              </div>
                                              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                                {v.channelName} · {v.duration}
                                              </div>
                                            </div>

                                            <div className="flex flex-wrap items-center gap-2 max-w-full w-full">
                                              {(() => {
                                                const aparatHref =
                                                  (v.aparatUrl && v.aparatUrl.trim()) ||
                                                  (v.url && v.url.toLowerCase().includes('aparat.com') ? v.url.trim() : '');
                                                const youtubeHref =
                                                  (v.youtubeUrl && v.youtubeUrl.trim()) ||
                                                  (v.url &&
                                                  (v.url.toLowerCase().includes('youtube.com') ||
                                                    v.url.toLowerCase().includes('youtu.be'))
                                                    ? v.url.trim()
                                                    : '');
                                                return (
                                                  <>
                                                    {aparatHref ? (
                                                      <a
                                                        href={aparatHref}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-lg border border-pink-300 bg-pink-50 px-2.5 py-1 text-[11px] font-semibold text-pink-800 hover:bg-pink-100 dark:border-pink-800 dark:bg-pink-950/50 dark:text-pink-200"
                                                      >
                                                        <ExternalLink className="h-3.5 w-3.5" />
                                                        <span>🎬 مشاهده لینک آپارات</span>
                                                      </a>
                                                    ) : (
                                                      <button
                                                        type="button"
                                                        disabled
                                                        title="لینک آپارات برای این ویدیو ثبت نشده است"
                                                        className="inline-flex min-h-[32px] shrink-0 cursor-not-allowed items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-600"
                                                      >
                                                        <ExternalLink className="h-3.5 w-3.5" />
                                                        <span>🎬 مشاهده لینک آپارات</span>
                                                      </button>
                                                    )}

                                                    {youtubeHref ? (
                                                      <a
                                                        href={youtubeHref}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-lg border border-red-300 bg-red-50 px-2.5 py-1 text-[11px] font-semibold text-red-800 hover:bg-red-100 dark:border-red-800 dark:bg-red-950/50 dark:text-red-200"
                                                      >
                                                        <ExternalLink className="h-3.5 w-3.5" />
                                                        <span>📺 مشاهده لینک یوتیوب</span>
                                                      </a>
                                                    ) : (
                                                      <button
                                                        type="button"
                                                        disabled
                                                        title="لینک یوتیوب برای این ویدیو ثبت نشده است"
                                                        className="inline-flex min-h-[32px] shrink-0 cursor-not-allowed items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-600"
                                                      >
                                                        <ExternalLink className="h-3.5 w-3.5" />
                                                        <span>📺 مشاهده لینک یوتیوب</span>
                                                      </button>
                                                    )}
                                                  </>
                                                );
                                              })()}

                                              <label className={`inline-flex min-h-[32px] shrink-0 cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold text-white ${
                                                hasAparatOffline ? 'bg-emerald-700 hover:bg-emerald-800' : 'bg-pink-700 hover:bg-pink-800'
                                              }`}>
                                                <Upload className="h-3.5 w-3.5" />
                                                <span>
                                                  {isUploadingAparat
                                                    ? 'در حال ذخیره آپارات...'
                                                    : hasAparatOffline
                                                      ? '✓ جایگزینی MP4 آپارات'
                                                      : '⬆️ آپلود MP4 آپارات'}
                                                </span>
                                                <input
                                                  type="file"
                                                  accept="video/mp4,video/*"
                                                  disabled={isUploadingAparat}
                                                  onChange={(e) => {
                                                    void handleQuickUploadMp4ForVideoSlot(v, 'aparat', e.target.files?.[0] || null);
                                                    e.target.value = '';
                                                  }}
                                                  className="hidden"
                                                />
                                              </label>

                                              <label className={`inline-flex min-h-[32px] shrink-0 cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold text-white ${
                                                hasYoutubeOffline ? 'bg-emerald-700 hover:bg-emerald-800' : 'bg-red-700 hover:bg-red-800'
                                              }`}>
                                                <Upload className="h-3.5 w-3.5" />
                                                <span>
                                                  {isUploadingYoutube
                                                    ? 'در حال ذخیره یوتیوب...'
                                                    : hasYoutubeOffline
                                                      ? '✓ جایگزینی MP4 یوتیوب'
                                                      : '⬆️ آپلود MP4 یوتیوب'}
                                                </span>
                                                <input
                                                  type="file"
                                                  accept="video/mp4,video/*"
                                                  disabled={isUploadingYoutube}
                                                  onChange={(e) => {
                                                    void handleQuickUploadMp4ForVideoSlot(v, 'youtube', e.target.files?.[0] || null);
                                                    e.target.value = '';
                                                  }}
                                                  className="hidden"
                                                />
                                              </label>

                                              <button
                                                type="button"
                                                onClick={() => openVideoQuickEditModal(v)}
                                                className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-sky-400 bg-white px-2.5 py-1 text-[11px] font-semibold text-sky-800 hover:bg-sky-50 dark:border-sky-700 dark:bg-slate-900 dark:text-sky-300 dark:hover:bg-slate-800"
                                              >
                                                <Link2 className="h-3.5 w-3.5" />
                                                <span>ویرایش</span>
                                              </button>

                                              <button
                                                type="button"
                                                onClick={() => startEditVideo(v)}
                                                className="inline-flex min-h-[32px] items-center gap-1 text-slate-600 hover:text-sky-700 hover:underline dark:text-slate-300 dark:hover:text-sky-400"
                                              >
                                                <Edit3 className="h-3.5 w-3.5" />
                                                <span>ویرایش کامل / زیرنویس</span>
                                              </button>

                                              {confirmDeleteVideoId === v.id ? (
                                                <span className="inline-flex items-center gap-1.5">
                                                  <button
                                                    type="button"
                                                    onClick={() => {
                                                      deleteVideo(v.id);
                                                      setConfirmDeleteVideoId(null);
                                                    }}
                                                    className="rounded-md bg-rose-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-rose-700"
                                                  >
                                                    تایید حذف؟
                                                  </button>
                                                  <button
                                                    type="button"
                                                    onClick={() => setConfirmDeleteVideoId(null)}
                                                    className="rounded-md border border-slate-300 px-2 py-1 text-[11px] text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
                                                  >
                                                    لغو
                                                  </button>
                                                </span>
                                              ) : (
                                                <button
                                                  type="button"
                                                  onClick={() => setConfirmDeleteVideoId(v.id)}
                                                  className="text-rose-600 hover:underline dark:text-rose-400"
                                                >
                                                  حذف
                                                </button>
                                              )}
                                            </div>
                                          </div>

                                          <div
                                            dir="ltr"
                                            className="rounded-lg bg-white px-2.5 py-1.5 font-mono-code text-[11px] text-slate-700 break-all space-y-0.5 border border-slate-200/70 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-800"
                                          >
                                            {v.aparatUrl && <div>Aparat: {v.aparatUrl}</div>}
                                            {v.youtubeUrl && <div className="text-indigo-700 dark:text-indigo-300">YouTube: {v.youtubeUrl}</div>}
                                            {!v.aparatUrl && !v.youtubeUrl && <div>{v.url}</div>}
                                            {v.directDownloadUrl && v.directDownloadUrl !== v.url && (
                                              <div className="text-emerald-700 dark:text-emerald-400">
                                                Direct MP4: {v.directDownloadUrl}
                                              </div>
                                            )}
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>
                            );
                          })}

                          {unassignedModVideos.length > 0 && (
                            <div className="p-4 space-y-2.5 bg-amber-50/40 dark:bg-amber-950/10">
                              <div className="text-xs font-bold text-amber-900 dark:text-amber-300">
                                ویدیوهای عمومی این فصل (بدون اتصال به درس خاص)
                              </div>
                              {unassignedModVideos.map((v, idx) => (
                                <div key={v.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200 bg-white p-2.5 text-xs dark:border-amber-900 dark:bg-slate-900">
                                  <div>
                                    <span className="font-bold">{toPersianDigits(idx + 1)}. {v.title}</span>
                                    <div className="text-[11px] font-mono-code text-slate-500 break-all" dir="ltr">{v.url}</div>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => openVideoQuickEditModal(v)}
                                      className="rounded-lg border border-sky-300 px-2.5 py-1 text-[11px] font-semibold text-sky-800 dark:border-sky-800 dark:text-sky-300"
                                    >
                                      ویرایش
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => deleteVideo(v.id)}
                                      className="text-rose-600 hover:underline dark:text-rose-400"
                                    >
                                      حذف
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>

            {/* MODAL 1: ADD NEW VIDEO TO SPECIFIC LESSON (UP TO 20 VIDEOS) */}
            {addVideoLessonTarget && (
              <div
                role="dialog"
                aria-modal="true"
                aria-label="افزودن ویدیوی جدید به درس"
                className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs"
              >
                <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
                  <div className="mb-4 flex items-start justify-between gap-3 border-b border-slate-100 pb-3 dark:border-slate-800">
                    <div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        ➕ افزودن ویدیوی جدید به درس «{addVideoLessonTarget.title}»
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        این ویدیو به عنوان ویدیوی شماره{' '}
                        {toPersianDigits(getVideosForLesson(addVideoLessonTarget, content.videos).length + 1)} بدون حذف ویدیوهای قبلی اضافه می‌شود.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setAddVideoLessonTarget(null)}
                      aria-label="بستن پنجره افزودن ویدیو"
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <form onSubmit={(e) => void handleSaveNewLessonVideo(e)} className="space-y-3.5">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                        عنوان ویدیوی جدید
                      </label>
                      <input
                        type="text"
                        value={addVideoTitle}
                        onChange={(e) => setAddVideoTitle(e.target.value)}
                        placeholder="مثلاً: آموزش تکمیلی تنظیمات پیشرفته همین درس"
                        required
                        className="w-full min-h-[40px] rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm text-slate-900 focus:border-sky-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                        لینک مستقیم آپارات (https://www.aparat.com/v/...)
                      </label>
                      <input
                        type="url"
                        dir="ltr"
                        value={addVideoAparatUrl}
                        onChange={(e) => setAddVideoAparatUrl(e.target.value)}
                        placeholder="https://www.aparat.com/v/..."
                        className="font-mono-code w-full min-h-[40px] rounded-xl border border-pink-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-pink-600 focus:outline-none dark:border-pink-800/80 dark:bg-slate-950 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                        لینک مستقیم یوتیوب (https://www.youtube.com/watch?v=...)
                      </label>
                      <input
                        type="url"
                        dir="ltr"
                        value={addVideoYoutubeUrl}
                        onChange={(e) => setAddVideoYoutubeUrl(e.target.value)}
                        placeholder="https://www.youtube.com/watch?v=..."
                        className="font-mono-code w-full min-h-[40px] rounded-xl border border-red-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-red-600 focus:outline-none dark:border-red-800/80 dark:bg-slate-950 dark:text-white"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                          مدت زمان ویدیو
                        </label>
                        <input
                          type="text"
                          value={addVideoDuration}
                          onChange={(e) => setAddVideoDuration(e.target.value)}
                          placeholder="مثلاً ۱۵ دقیقه"
                          className="w-full min-h-[38px] rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                          موضوع (اختیاری)
                        </label>
                        <input
                          type="text"
                          value={addVideoTopic}
                          onChange={(e) => setAddVideoTopic(e.target.value)}
                          placeholder="موضوع ویدیو"
                          className="w-full min-h-[38px] rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                        />
                      </div>
                    </div>

                    <div className="rounded-xl border border-dashed border-emerald-300 bg-emerald-50/50 p-3 dark:border-emerald-800/70 dark:bg-emerald-950/20">
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-emerald-400 bg-white px-3.5 py-2 text-xs font-semibold text-emerald-900 hover:bg-emerald-50 dark:border-emerald-700 dark:bg-slate-900 dark:text-emerald-200 dark:hover:bg-slate-800">
                        <Upload className="h-4 w-4" />
                        <span>
                          {addVideoMp4File
                            ? `${addVideoMp4File.name} (${formatBytes(addVideoMp4File.size)})`
                            : '⬆️ آپلود فایل MP4 آفلاین (اختیاری)'}
                        </span>
                        <input
                          type="file"
                          accept="video/mp4,video/*"
                          onChange={(e) => setAddVideoMp4File(e.target.files?.[0] || null)}
                          className="hidden"
                        />
                      </label>
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => setAddVideoLessonTarget(null)}
                        className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        انصراف
                      </button>
                      <button
                        type="submit"
                        disabled={addingVideoToLesson}
                        className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-5 py-2 text-xs sm:text-sm font-bold text-white shadow-sm transition disabled:opacity-60"
                      >
                        <Save className="h-4 w-4" />
                        <span>
                          {addingVideoToLesson ? 'در حال ذخیره...' : '💾 ثبت و افزودن ویدیو به لیست درس'}
                        </span>
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* MODAL 2: QUICK EDIT TITLE & REPLACE APARAT / YOUTUBE / MP4 VIDEO LINKS */}
            {modalVideoTarget && (
              <div
                role="dialog"
                aria-modal="true"
                aria-label="ویرایش و جایگزینی لینک ویدیو"
                className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs"
              >
                <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
                  <div className="mb-4 flex items-start justify-between gap-3 border-b border-slate-100 pb-3 dark:border-slate-800">
                    <div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        ✏️ ویرایش عنوان و لینک‌های ویدیو
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        تغییرات بلافاصله در حافظه برنامه ذخیره و در صفحه درس اعمال می‌شود.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setModalVideoTarget(null)}
                      aria-label="بستن پنجره ویرایش ویدیو"
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <form onSubmit={handleSaveVideoQuickEditModal} className="space-y-3.5">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                        ویرایش عنوان ویدیو
                      </label>
                      <input
                        type="text"
                        value={modalVideoTitle}
                        onChange={(e) => setModalVideoTitle(e.target.value)}
                        placeholder="عنوان ویدیو را بنویسید..."
                        required
                        className="w-full min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm text-slate-900 focus:border-sky-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                        لینک مستقیم آپارات (aparat.com/v/...)
                      </label>
                      <input
                        type="url"
                        dir="ltr"
                        value={modalVideoAparatUrl}
                        onChange={(e) => setModalVideoAparatUrl(e.target.value)}
                        placeholder="https://www.aparat.com/v/..."
                        className="font-mono-code w-full min-h-[40px] rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-sky-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                        لینک مستقیم یوتیوب (youtube.com/watch?v=...)
                      </label>
                      <input
                        type="url"
                        dir="ltr"
                        value={modalVideoYoutubeUrl}
                        onChange={(e) => setModalVideoYoutubeUrl(e.target.value)}
                        placeholder="https://www.youtube.com/watch?v=..."
                        className="font-mono-code w-full min-h-[40px] rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-sky-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                        لینک اصلی / لینک مستقیم MP4
                      </label>
                      <input
                        type="url"
                        dir="ltr"
                        value={modalVideoUrl}
                        onChange={(e) => setModalVideoUrl(e.target.value)}
                        placeholder="https://www.aparat.com/v/... یا https://example.com/video.mp4"
                        required
                        className="font-mono-code w-full min-h-[40px] rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-sky-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setModalVideoTarget(null)}
                        className="min-h-[40px] rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        انصراف
                      </button>
                      <button
                        type="submit"
                        className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-5 py-2 text-xs font-semibold text-white shadow-xs transition"
                      >
                        <Save className="h-4 w-4" />
                        <span>💾 ذخیره تغییرات</span>
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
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

              {(() => {
                const liveMcqs = getMergedMcqBank(content.mcqQuestions, content.modules);
                const liveWrittens = getMergedWrittenBank(content.writtenQuestions, content.modules);
                const customMcqs = liveMcqs.filter((q) => isCustomMcqQuestionId(q.id));
                const customWrittens = liveWrittens.filter((q) => isCustomWrittenQuestionId(q.id));
                const previewMcqs = [
                  ...customMcqs,
                  ...liveMcqs.filter((q) => !isCustomMcqQuestionId(q.id)).slice(0, 6),
                ];
                const previewWrittens = [
                  ...customWrittens,
                  ...liveWrittens.filter((q) => !isCustomWrittenQuestionId(q.id)).slice(0, 4),
                ];
                const getModLabel = (modId: SkillModuleId) => {
                  const found = content.modules.find(
                    (m) => m.id === normalizeSkillModuleId(modId, content.modules)
                  );
                  return found ? `${found.code}` : modId;
                };
                return (
                  <div className="border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    تعداد کل سوالات تستی: {toPersianDigits(liveMcqs.length)} · سوالات تشریحی:{' '}
                    {toPersianDigits(liveWrittens.length)}
                    {(customMcqs.length > 0 || customWrittens.length > 0) && (
                      <div className="mt-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                        سؤالات جدید اضافه‌شده: {toPersianDigits(customMcqs.length)} تستی و{' '}
                        {toPersianDigits(customWrittens.length)} تشریحی (در آزمون‌های مهارت‌جویان فعال هستند)
                      </div>
                    )}
                    <div className="mt-2 max-h-48 space-y-1.5 overflow-y-auto">
                      {previewMcqs.map((q) => (
                        <div key={q.id} className="flex items-center justify-between gap-2">
                          <span className="truncate">
                            <span className="font-bold text-sky-700 dark:text-sky-400">
                              [{getModLabel(q.moduleId)}{isCustomMcqQuestionId(q.id) ? ' · جدید' : ''}]
                            </span>{' '}
                            {q.question}
                          </span>
                          <button
                            type="button"
                            onClick={() => deleteMcqQuestion(q.id)}
                            className="shrink-0 text-rose-600 hover:underline dark:text-rose-400"
                          >
                            حذف
                          </button>
                        </div>
                      ))}
                      {previewWrittens.map((q) => (
                        <div key={q.id} className="flex items-center justify-between gap-2">
                          <span className="truncate">
                            <span className="font-bold text-emerald-700 dark:text-emerald-400">
                              [تشریحی {getModLabel(q.moduleId)}{isCustomWrittenQuestionId(q.id) ? ' · جدید' : ''}]
                            </span>{' '}
                            {q.prompt}
                          </span>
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
                );
              })()}
            </form>
          </div>
        )}
      </HorizontalPager>
    </div>
  );
};
