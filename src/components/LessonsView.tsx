import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BookOpen,
  CheckCircle2,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Clock,
  Download,
  ExternalLink,
  FileText,
  Globe,
  Lightbulb,
  ListChecks,
  NotebookPen,
  Save,
  Square,
  Star,
  Target,
  Wrench,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getMicrosoftGuideForLesson } from '../data/microsoftGuides';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import {
  downloadTextFile,
  getCachedLessonIdsFromVault,
  listVaultFileIds,
  saveLessonSnapshotToVault,
} from '../services/fileVault';
import { getVideosForLesson } from '../services/storage';
import { DifficultyLevel, MAX_VIDEOS_PER_LESSON, SkillModuleId } from '../types/icdl';
import { LEVEL_LABELS, toPersianDigits, translateEnglishTextOffline } from '../utils/assets';
import { ChapterExamModal } from './ChapterExamView';
import { HighlightText, OfflineCachedBadge, OfflineTranslateButton, ResilientImage } from './CommonUI';
import { GeminiSpeakButton, GeminiTranslatorBox } from './GeminiTranslatorCard';
import { HorizontalPager } from './HorizontalPager';
import { InlineOfflineVideoPlayer } from './InlineOfflineVideoPlayer';

const LESSON_CHECKLIST_STORAGE_PREFIX = 'icdl_lesson_exercise_steps_v1_';

export const LessonsView: React.FC = () => {
  const {
    content,
    learningRecord,
    selectedModuleId,
    selectedLessonId,
    searchHighlightQuery,
    setSearchHighlightQuery,
    openModule,
    openLesson,
    markLessonComplete,
    toggleLessonBookmark,
    saveLessonNote,
    markVideoWatched,
    setActiveSection,
    notify,
  } = useApp();

  const isOnline = useOnlineStatus();
  const [activeModule, setActiveModule] = useState<SkillModuleId | 'all'>(
    selectedModuleId || 'computer-essentials'
  );
  const [levelFilter, setLevelFilter] = useState<DifficultyLevel | 'all'>('all');
  const [lessonSlide, setLessonSlide] = useState(0);
  const [showPersianTranslation, setShowPersianTranslation] = useState(false);
  const [translatedBlocks, setTranslatedBlocks] = useState<Record<string, boolean>>({});
  const [showVideoTranscript, setShowVideoTranscript] = useState(false);
  const [showChapterExam, setShowChapterExam] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [doneExerciseSteps, setDoneExerciseSteps] = useState<Record<string, number[]>>({});
  const [noteDrawerOpen, setNoteDrawerOpen] = useState(false);
  const [noteDraft, setNoteDraft] = useState('');
  const [cachedLessonIds, setCachedLessonIds] = useState<Set<string>>(() => new Set());
  const [vaultFileIds, setVaultFileIds] = useState<Set<string>>(() => new Set());
  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null);

  useEffect(() => {
    if (selectedModuleId) setActiveModule(selectedModuleId);
  }, [selectedModuleId]);

  useEffect(() => {
    if (!learningRecord?.profileId) return;
    try {
      const raw = localStorage.getItem(`${LESSON_CHECKLIST_STORAGE_PREFIX}${learningRecord.profileId}`);
      if (raw) setDoneExerciseSteps(JSON.parse(raw) as Record<string, number[]>);
      else setDoneExerciseSteps({});
    } catch {
      setDoneExerciseSteps({});
    }
  }, [learningRecord?.profileId]);

  const moduleOrderMap = useMemo(() => {
    const map: Record<string, number> = {};
    content.modules.forEach((m) => {
      map[m.id] = m.order;
    });
    return map;
  }, [content.modules]);

  const filteredLessons = useMemo(() => {
    return content.lessons
      .filter((l) => (activeModule === 'all' ? true : l.moduleId === activeModule))
      .filter((l) => (levelFilter === 'all' ? true : l.level === levelFilter))
      .sort((a, b) => {
        const modDiff = (moduleOrderMap[a.moduleId] ?? 99) - (moduleOrderMap[b.moduleId] ?? 99);
        return modDiff !== 0 ? modDiff : a.order - b.order;
      });
  }, [content.lessons, activeModule, levelFilter, moduleOrderMap]);

  const currentLesson = useMemo(() => {
    if (selectedLessonId) {
      const exact = filteredLessons.find((l) => l.id === selectedLessonId) ||
        content.lessons.find((l) => l.id === selectedLessonId);
      if (exact && (activeModule === 'all' || exact.moduleId === activeModule) && (levelFilter === 'all' || exact.level === levelFilter)) {
        return exact;
      }
    }
    return filteredLessons[0] || content.lessons[0];
  }, [selectedLessonId, filteredLessons, content.lessons, activeModule, levelFilter]);

  const lessonVideos = useMemo(() => {
    if (!currentLesson) return [];
    const exactList = getVideosForLesson(currentLesson, content.videos);
    if (exactList.length > 0) return exactList;
    const fallback =
      content.videos.find((v) => v.moduleId === currentLesson.moduleId && v.level === currentLesson.level) ||
      content.videos.find((v) => v.moduleId === currentLesson.moduleId);
    return fallback ? [fallback] : [];
  }, [currentLesson, content.videos]);

  const activeVideoObj = useMemo(() => {
    if (lessonVideos.length === 0) return undefined;
    if (selectedVideoId) {
      const found = lessonVideos.find((v) => v.id === selectedVideoId);
      if (found) return found;
    }
    return lessonVideos[0];
  }, [lessonVideos, selectedVideoId]);

  const microsoftGuide = useMemo(() => {
    if (!currentLesson) return null;
    return getMicrosoftGuideForLesson(currentLesson);
  }, [currentLesson]);

  useEffect(() => {
    const syncCacheState = () => {
      void getCachedLessonIdsFromVault().then((ids) => setCachedLessonIds(new Set(ids)));
      void listVaultFileIds().then((ids) => setVaultFileIds(new Set(ids)));
    };
    syncCacheState();
    window.addEventListener('icdl-offline-cache-updated', syncCacheState);
    window.addEventListener('icdl-vault-updated', syncCacheState);
    return () => {
      window.removeEventListener('icdl-offline-cache-updated', syncCacheState);
      window.removeEventListener('icdl-vault-updated', syncCacheState);
    };
  }, []);

  useEffect(() => {
    if (!currentLesson) return;
    void saveLessonSnapshotToVault(currentLesson);
  }, [currentLesson]);

  useEffect(() => {
    setQuizAnswers({});
    setQuizSubmitted(false);
    setLessonSlide(0);
    setShowVideoTranscript(false);
    setTranslatedBlocks({});
    setSelectedVideoId(null);
    const savedNote = currentLesson ? learningRecord?.lessonNotes?.[currentLesson.id]?.text || '' : '';
    setNoteDraft(savedNote);
    setNoteDrawerOpen(Boolean(savedNote));
  }, [currentLesson?.id]);

  if (!learningRecord || !currentLesson) return null;

  const currentMod = content.modules.find((m) => m.id === currentLesson.moduleId);
  const isLessonCompleted = learningRecord.completedLessonIds.includes(currentLesson.id);
  const isLessonBookmarked = (learningRecord.bookmarkedLessonIds || []).includes(currentLesson.id);
  const currentLessonNote = learningRecord.lessonNotes?.[currentLesson.id];
  const currentLessonIndex = filteredLessons.findIndex((l) => l.id === currentLesson.id);

  const linkedExercise =
    content.exercises.find((e) => e.id === currentLesson.exerciseId) ||
    content.exercises.find((e) => e.moduleId === currentLesson.moduleId);

  const isCurrentLessonCached = cachedLessonIds.has(currentLesson.id);
  const isActiveVideoCached = Boolean(
    activeVideoObj &&
      ((activeVideoObj.fileBlobId && vaultFileIds.has(activeVideoObj.fileBlobId)) ||
        (activeVideoObj.aparatOffline?.blobId && vaultFileIds.has(activeVideoObj.aparatOffline.blobId)) ||
        (activeVideoObj.youtubeOffline?.blobId && vaultFileIds.has(activeVideoObj.youtubeOffline.blobId)) ||
        vaultFileIds.has(`vid_cache_${activeVideoObj.id}`) ||
        vaultFileIds.has(`vid_cache_${activeVideoObj.id}_aparat`) ||
        vaultFileIds.has(`vid_cache_${activeVideoObj.id}_youtube`))
  );

  const handleToggleChecklistStep = (stepIndex: number) => {
    const existing = doneExerciseSteps[currentLesson.id] || [];
    const nextSteps = existing.includes(stepIndex)
      ? existing.filter((i) => i !== stepIndex)
      : [...existing, stepIndex].sort((a, b) => a - b);
    const updated = { ...doneExerciseSteps, [currentLesson.id]: nextSteps };
    setDoneExerciseSteps(updated);
    try {
      localStorage.setItem(`${LESSON_CHECKLIST_STORAGE_PREFIX}${learningRecord.profileId}`, JSON.stringify(updated));
    } catch {
      // ignore quota error
    }
  };

  const handleDownloadOfflineTranscript = () => {
    if (!activeVideoObj) return;
    const body = [
      `عنوان آموزش: ${activeVideoObj.title}`,
      `مهارت: ${currentMod?.title || ''} | سطح: ${LEVEL_LABELS[activeVideoObj.level]}`,
      `نشانی منبع: ${activeVideoObj.url}`,
      '==========================================',
      'متن کامل ترجمه و راهنمای فارسی آفلاین:',
      '',
      ...(activeVideoObj.transcriptParagraphs || [activeVideoObj.offlinePersianTranslation || activeVideoObj.description]),
    ].join('\n\n');
    downloadTextFile(`${activeVideoObj.id}-persian-guide.txt`, body);
    notify('متن کامل راهنمای فارسی ویدیو برای مطالعه آفلاین دانلود شد.', 'success');
  };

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

  // Strict 5-Part Structure for Every Micro-Lesson (Videos & Official Microsoft Guides Completely Separated)
  const slides = [
    { id: 'lesson-guide', label: '۱. درسنامه مصور' },
    { id: 'video-transcript', label: '۲. 🎬 ویدیوی آموزشی' },
    { id: 'microsoft-guide', label: '۳. 📘 راهنمای رسمی مایکروسافت' },
    { id: 'practical-workshop', label: '۴. تمرین عملی درس' },
    { id: 'mini-exam', label: '۵. آزمون و پاسخنامه' },
  ];

  const checkedStepsForLesson = doneExerciseSteps[currentLesson.id] || [];
  const checklistPct = Math.round(
    (checkedStepsForLesson.length / Math.max(1, currentLesson.endExercise.steps.length)) * 100
  );

  return (
    <div className="space-y-4">
      {/* Compact Mobile-First Navigation & Module Selector Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-4 dark:border-slate-800 dark:bg-slate-900 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              درس‌های گام‌به‌گام و ریزدرس‌های ICDL
            </h1>
            <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
              ۷ فصل · ۴۲ ریزدرس موضوعی در ۳ سطح · هر درس با ۵ بخش مجزا (درسنامه، ویدیو، راهنمای مایکروسافت، تمرین و آزمون)
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowChapterExam(true)}
            className="min-h-[38px] rounded-xl bg-amber-600 hover:bg-amber-700 px-3 py-1.5 text-xs font-semibold text-white inline-flex items-center gap-1.5 shrink-0"
          >
            <Award className="h-4 w-4" />
            <span>آزمون جامع پایان فصل</span>
          </button>
        </div>

        {/* Clean 3-control compact selectors for 360px phone screens */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
          <select
            aria-label="انتخاب فصل یا مهارت"
            value={activeModule}
            onChange={(e) => {
              const val = e.target.value as SkillModuleId | 'all';
              setActiveModule(val);
              if (val !== 'all') openModule(val);
            }}
            className="min-h-[40px] sm:col-span-4 rounded-xl border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:border-sky-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          >
            <option value="all">همه ۷ فصل ({toPersianDigits(content.lessons.length)} درس)</option>
            {content.modules.map((m) => (
              <option key={m.id} value={m.id}>
                فصل {toPersianDigits(m.order)}: {m.softwareName}
              </option>
            ))}
          </select>

          <select
            aria-label="فیلتر سطح دشواری"
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value as DifficultyLevel | 'all')}
            className="min-h-[40px] sm:col-span-3 rounded-xl border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:border-sky-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          >
            <option value="all">همه سطوح (مقدماتی تا حرفه‌ای)</option>
            <option value="beginner">۱. سطح مقدماتی</option>
            <option value="intermediate">۲. سطح متوسط</option>
            <option value="advanced">۳. سطح پیشرفته (حرفه‌ای)</option>
          </select>

          <div className="sm:col-span-5 flex items-center gap-1.5">
            <select
              aria-label="انتخاب ریزدرس موضوعی"
              value={currentLesson.id}
              onChange={(e) => openLesson(e.target.value)}
              className="min-h-[40px] flex-1 min-w-0 rounded-xl border border-sky-300 bg-sky-50/70 px-2.5 py-1.5 text-xs font-bold text-sky-950 focus:border-sky-600 focus:outline-none dark:border-sky-800 dark:bg-sky-950/40 dark:text-sky-100"
            >
              {filteredLessons.map((lesson, idx) => {
                const done = learningRecord.completedLessonIds.includes(lesson.id);
                return (
                  <option key={lesson.id} value={lesson.id}>
                    {toPersianDigits(idx + 1)}. [{LEVEL_LABELS[lesson.level]}] {lesson.title} {done ? '✓' : ''}
                  </option>
                );
              })}
            </select>
            <button
              type="button"
              disabled={currentLessonIndex <= 0}
              onClick={() => currentLessonIndex > 0 && openLesson(filteredLessons[currentLessonIndex - 1].id)}
              title="ریزدرس قبلی"
              className="min-h-[40px] min-w-[38px] inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={currentLessonIndex < 0 || currentLessonIndex >= filteredLessons.length - 1}
              onClick={() =>
                currentLessonIndex >= 0 &&
                currentLessonIndex < filteredLessons.length - 1 &&
                openLesson(filteredLessons[currentLessonIndex + 1].id)
              }
              title="ریزدرس بعدی"
              className="min-h-[40px] min-w-[38px] inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Collapsible Smart Gemini Translator & Natural Persian TTS Box */}
      <GeminiTranslatorBox
        defaultText={currentLesson.englishSummary || currentLesson.title}
        defaultPersian={currentLesson.persianTranslationNote || currentLesson.summary}
        contextTitle={currentLesson.title}
      />

      {/* Horizontal 4-Part Lesson Reader */}
      <article className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-slate-900 space-y-5">
        <header className="border-b border-slate-200 pb-3.5 dark:border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-sky-700 dark:text-sky-400">{currentMod?.title}</span>
              <span aria-hidden="true">·</span>
              <span>سطح {LEVEL_LABELS[currentLesson.level]}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {toPersianDigits(currentLesson.durationMinutes)} دقیقه
              </span>
              {isLessonCompleted && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    تکمیل‌شده ({toPersianDigits(learningRecord.lessonQuizScores[currentLesson.id] ?? 100)}٪)
                  </span>
                </>
              )}
              {isCurrentLessonCached && (
                <>
                  <span aria-hidden="true">·</span>
                  <OfflineCachedBadge />
                </>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => toggleLessonBookmark(currentLesson.id)}
                aria-pressed={isLessonBookmarked}
                className={`min-h-[34px] inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                  isLessonBookmarked
                    ? 'border-amber-400 bg-amber-50 text-amber-900 shadow-xs dark:border-amber-600 dark:bg-amber-950/50 dark:text-amber-200'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                <Star
                  className={`h-3.5 w-3.5 ${
                    isLessonBookmarked ? 'fill-amber-400 text-amber-500' : 'text-slate-400 dark:text-slate-500'
                  }`}
                />
                <span>{isLessonBookmarked ? 'نشانه‌گذاری درس ★' : 'نشانه‌گذاری درس'}</span>
              </button>

              <OfflineTranslateButton
                isTranslated={showPersianTranslation}
                onToggle={() => {
                  const next = !showPersianTranslation;
                  setShowPersianTranslation(next);
                  setTranslatedBlocks({});
                }}
                compact
              />
            </div>
          </div>
          <h2 className="mt-2 text-base sm:text-xl font-bold leading-snug text-slate-900 dark:text-white">
            <HighlightText text={currentLesson.title} query={searchHighlightQuery} />
          </h2>
          {searchHighlightQuery && (
            <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100">
              <span>
                عبارت <strong>«{searchHighlightQuery}»</strong> در متن این درس برجسته (هایلایت) شده است.
              </span>
              <button
                type="button"
                onClick={() => setSearchHighlightQuery('')}
                className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold hover:bg-amber-200/70 dark:hover:bg-amber-900"
              >
                <X className="h-3.5 w-3.5" />
                <span>پاک کردن</span>
              </button>
            </div>
          )}
        </header>

        <HorizontalPager
          pages={slides}
          currentIndex={lessonSlide}
          onChangeIndex={setLessonSlide}
          prevLabel="بخش قبلی درس"
          nextLabel="بخش بعدی درس"
        >
          {/* PART 1: ILLUSTRATED LESSON GUIDE (درسنامه اختصاصی و مصور) */}
          {lessonSlide === 0 && (
            <div className="space-y-5">
              <p className="text-sm leading-8 text-slate-700 dark:text-slate-200">
                <HighlightText text={currentLesson.introduction} query={searchHighlightQuery} />
              </p>

              {/* Dedicated Visual / Real Hardware Photo + Interactive Labeled SVG */}
              <figure className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                <ResilientImage
                  imageKey={currentLesson.visualImageKey}
                  customImageUrl={currentLesson.customImageDataUrl}
                  alt={currentLesson.visualCaption}
                  className="max-h-80 w-full object-contain"
                />
                <figcaption className="border-t border-slate-200 bg-slate-50 px-4 py-2.5 text-xs leading-6 text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
                  <strong>تصویر اختصاصی این ریزدرس:</strong> {currentLesson.visualCaption}
                </figcaption>
              </figure>

              {(currentLesson.englishSummary || currentLesson.persianTranslationNote) && (() => {
                const summaryBlockKey = `summary-${currentLesson.id}`;
                const isSummaryTranslated =
                  summaryBlockKey in translatedBlocks
                    ? translatedBlocks[summaryBlockKey]
                    : showPersianTranslation;
                const toggleSummaryTranslation = () =>
                  setTranslatedBlocks((prev) => ({ ...prev, [summaryBlockKey]: !isSummaryTranslated }));
                const fluentPersianSummary = currentLesson.englishSummary
                  ? translateEnglishTextOffline(currentLesson.englishSummary)
                  : currentLesson.persianTranslationNote || '';

                return (
                  <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-4 dark:border-sky-900 dark:bg-sky-950/30 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-sky-900 dark:text-sky-200">
                        {isSummaryTranslated ? 'ترجمه فارسی روان (۱۰۰٪ آفلاین):' : 'راهنمای انگلیسی خلاصه درس:'}
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        <OfflineTranslateButton
                          isTranslated={isSummaryTranslated}
                          onToggle={toggleSummaryTranslation}
                          compact
                        />
                        <GeminiSpeakButton
                          buttonKey={`summary-tts-${currentLesson.id}`}
                          text={currentLesson.englishSummary || currentLesson.persianTranslationNote || ''}
                          fallbackPersian={fluentPersianSummary}
                          compact
                        />
                      </div>
                    </div>
                    {isSummaryTranslated ? (
                      <div className="space-y-1.5 text-xs sm:text-sm leading-7 text-sky-950 dark:text-sky-100">
                        <p className="font-medium">{fluentPersianSummary}</p>
                        {currentLesson.persianTranslationNote &&
                          currentLesson.persianTranslationNote !== fluentPersianSummary && (
                            <p className="text-xs text-slate-700 dark:text-slate-300">
                              {currentLesson.persianTranslationNote}
                            </p>
                          )}
                      </div>
                    ) : (
                      currentLesson.englishSummary && (
                        <div dir="ltr" className="text-xs font-mono-code text-slate-700 dark:text-slate-300">
                          EN: {currentLesson.englishSummary}
                        </div>
                      )
                    )}
                  </div>
                );
              })()}

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                    <Target className="h-4 w-4 text-sky-700 dark:text-sky-400" />
                    <span>اهداف یادگیری این درس</span>
                  </h3>
                  <ul className="mt-2.5 space-y-1.5 text-xs leading-6 text-slate-700 dark:text-slate-300">
                    {currentLesson.objectives.map((obj, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <ChevronRight className="mt-1 h-3.5 w-3.5 shrink-0 rotate-180 text-sky-600" />
                        <span>
                          <HighlightText text={obj} query={searchHighlightQuery} />
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                    <BookOpen className="h-4 w-4 text-sky-700 dark:text-sky-400" />
                    <span>پیش‌نیازها</span>
                  </h3>
                  <ul className="mt-2.5 space-y-1.5 text-xs leading-6 text-slate-700 dark:text-slate-300">
                    {currentLesson.prerequisites.map((pre, idx) => (
                      <li key={idx}>
                        • <HighlightText text={pre} query={searchHighlightQuery} />
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Step-by-step teaching cards */}
              <div className="space-y-3">
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                  آموزش گام‌به‌گام و مسیر کلیک‌ها
                </h3>
                {currentLesson.steps.map((step, idx) => (
                  <div key={idx} className="rounded-xl border border-slate-200 p-4 dark:border-slate-800 space-y-2.5">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      <HighlightText text={step.title} query={searchHighlightQuery} />
                    </h4>
                    <p className="text-xs sm:text-sm leading-7 text-slate-700 dark:text-slate-300">
                      <HighlightText text={step.instruction} query={searchHighlightQuery} />
                    </p>
                    {step.englishTerm && (() => {
                      const stepBlockKey = `step-${currentLesson.id}-${idx}`;
                      const isStepTranslated =
                        stepBlockKey in translatedBlocks
                          ? translatedBlocks[stepBlockKey]
                          : showPersianTranslation;
                      const toggleStepTranslation = () =>
                        setTranslatedBlocks((prev) => ({ ...prev, [stepBlockKey]: !isStepTranslated }));
                      const translatedTerm =
                        step.persianTranslation || translateEnglishTextOffline(step.englishTerm);

                      return (
                        <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 px-3 py-2 text-xs space-y-1.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            {isStepTranslated ? (
                              <div className="text-sky-800 dark:text-sky-300 font-medium leading-6">
                                ترجمه فارسی: <HighlightText text={translatedTerm} query={searchHighlightQuery} />
                              </div>
                            ) : (
                              <div dir="ltr" className="font-mono-code text-slate-700 dark:text-slate-200">
                                <HighlightText text={step.englishTerm} query={searchHighlightQuery} />
                              </div>
                            )}
                            <div className="flex flex-wrap items-center gap-1.5">
                              <OfflineTranslateButton
                                isTranslated={isStepTranslated}
                                onToggle={toggleStepTranslation}
                                compact
                              />
                              <GeminiSpeakButton
                                buttonKey={`step-tts-${currentLesson.id}-${idx}`}
                                text={step.englishTerm}
                                fallbackPersian={translatedTerm}
                                label="ترجمه و پخش صوتی"
                                compact
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                    {step.shortcut && (
                      <div className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                        <span className="font-semibold">میانبر کلیدی: </span>
                        <span className="font-mono-code font-medium">
                          <HighlightText text={step.shortcut} query={searchHighlightQuery} />
                        </span>
                      </div>
                    )}
                    {step.beginnerNote && (
                      <div className="rounded-lg border border-sky-200 bg-sky-50/70 px-3 py-2 text-xs leading-6 text-sky-900 dark:border-sky-900 dark:bg-sky-950/30 dark:text-sky-200">
                        <strong>نکته طلایی مبتدی‌ها:</strong>{' '}
                        <HighlightText text={step.beginnerNote} query={searchHighlightQuery} />
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Real World Example & Tips */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  مثال کاربردی واقعی:{' '}
                  <HighlightText text={currentLesson.realWorldExample.title} query={searchHighlightQuery} />
                </h3>
                <p className="mt-2 text-xs leading-7 text-slate-700 dark:text-slate-300">
                  <strong>موقعیت:</strong>{' '}
                  <HighlightText text={currentLesson.realWorldExample.scenario} query={searchHighlightQuery} />
                </p>
                <p className="mt-1 text-xs leading-7 text-slate-700 dark:text-slate-300">
                  <strong>راه‌حل عملی:</strong>{' '}
                  <HighlightText text={currentLesson.realWorldExample.outcome} query={searchHighlightQuery} />
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/20">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-emerald-900 dark:text-emerald-300">
                    <Lightbulb className="h-4 w-4" />
                    <span>نکات طلایی آزمون ICDL</span>
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-xs leading-6 text-emerald-950 dark:text-emerald-200">
                    {currentLesson.examTips.map((tip, i) => (
                      <li key={i}>
                        • <HighlightText text={tip} query={searchHighlightQuery} />
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4 dark:border-amber-900/60 dark:bg-amber-950/20">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-amber-900 dark:text-amber-300">
                    <AlertTriangle className="h-4 w-4" />
                    <span>اشتباهات رایج که باید پرهیز کنید</span>
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-xs leading-6 text-amber-950 dark:text-amber-200">
                    {currentLesson.commonMistakes.map((m, i) => (
                      <li key={i}>
                        • <HighlightText text={m} query={searchHighlightQuery} />
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">جمع‌بندی این ریزدرس</h3>
                <p className="mt-1.5 text-xs leading-7 text-slate-700 dark:text-slate-300">
                  <HighlightText text={currentLesson.summary} query={searchHighlightQuery} />
                </p>
              </div>
            </div>
          )}

          {/* PART 2: DEDICATED LESSON VIDEO (ONLY EDUCATIONAL VIDEOS: APARAT, YOUTUBE SUBTITLED, MP4) */}
          {lessonSlide === 1 && (
            <div className="space-y-4">
              {activeVideoObj ? (() => {
                const videoBlockKey = `video-${activeVideoObj.id}`;
                const isVideoTranslated =
                  videoBlockKey in translatedBlocks
                    ? translatedBlocks[videoBlockKey]
                    : showPersianTranslation;
                const toggleVideoTranslation = () =>
                  setTranslatedBlocks((prev) => ({ ...prev, [videoBlockKey]: !isVideoTranslated }));

                const activeVideoIndex = Math.max(0, lessonVideos.findIndex((v) => v.id === activeVideoObj.id));

                return (
                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-sky-800 dark:text-sky-300">
                      <span>
                        🎬 گالری ویدیوهای آموزشی این ریزدرس ({toPersianDigits(lessonVideos.length)} ویدیو · ظرفیت تا {toPersianDigits(MAX_VIDEOS_PER_LESSON)} ویدیو)
                      </span>
                    </div>
                    <OfflineTranslateButton
                      isTranslated={isVideoTranslated}
                      onToggle={toggleVideoTranslation}
                      compact
                    />
                  </div>

                  {/* Multi-Video Gallery Playlist Strip */}
                  <div className="space-y-2 rounded-xl border border-sky-200/80 bg-white/90 p-3 dark:border-sky-900/60 dark:bg-slate-900/80">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-slate-700 dark:text-slate-200">
                      <span>
                        فهرست پخش ویدیوهای این درس (در حال نمایش: بخش {toPersianDigits(activeVideoIndex + 1)} از{' '}
                        {toPersianDigits(lessonVideos.length)})
                      </span>
                      <span className="text-sky-700 dark:text-sky-400">
                        روی هر ویدیو بزنید تا پخش و دانلود شود
                      </span>
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {lessonVideos.map((vid, idx) => {
                        const isSelected = vid.id === activeVideoObj.id;
                        const isWatched = learningRecord.watchedVideoIds.includes(vid.id);
                        return (
                          <button
                            key={vid.id}
                            type="button"
                            onClick={() => setSelectedVideoId(vid.id)}
                            className={`flex items-start justify-between gap-2 rounded-xl border p-2.5 text-right transition ${
                              isSelected
                                ? 'border-sky-600 bg-sky-50 text-sky-950 shadow-xs dark:border-sky-500 dark:bg-sky-950/60 dark:text-white'
                                : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:border-sky-300 hover:bg-white dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-300'
                            }`}
                          >
                            <div className="min-w-0 flex-1 space-y-0.5">
                              <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                                <span
                                  className={`rounded-md px-1.5 py-0.5 ${
                                    isSelected
                                      ? 'bg-sky-700 text-white'
                                      : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                  }`}
                                >
                                  بخش {toPersianDigits(idx + 1)}
                                </span>
                                <span className="text-slate-500 dark:text-slate-400 font-medium">
                                  {vid.provider} · {vid.duration}
                                </span>
                              </div>
                              <div className="truncate text-xs font-bold">{vid.title}</div>
                            </div>
                            {isWatched && (
                              <span className="shrink-0 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                                ✓
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="w-full">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-sky-700 dark:text-sky-400">
                        <span>
                          {isVideoTranslated
                            ? `${translateEnglishTextOffline(activeVideoObj.provider)} · ${translateEnglishTextOffline(activeVideoObj.channelName)}`
                            : `${activeVideoObj.provider} · ${activeVideoObj.channelName}`}{' '}
                          · {activeVideoObj.duration}
                        </span>
                        {isActiveVideoCached && <OfflineCachedBadge />}
                      </div>
                      <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white mt-0.5">
                        {activeVideoObj.title}
                      </h3>
                      <p className="mt-1 text-xs leading-6 text-slate-600 dark:text-slate-300">
                        {activeVideoObj.description}
                      </p>
                      {(activeVideoObj.englishOverview || activeVideoObj.offlinePersianTranslation) && (
                        <div className="mt-2.5 rounded-xl border border-sky-200/80 bg-white p-3 dark:border-sky-900/70 dark:bg-slate-900/80">
                          {isVideoTranslated ? (
                            <div className="space-y-1.5 text-xs sm:text-sm leading-7 text-sky-950 dark:text-sky-100">
                              <div className="font-bold text-sky-800 dark:text-sky-300">
                                ترجمه فارسی روان (۱۰۰٪ آفلاین):
                              </div>
                              <p>
                                {activeVideoObj.englishOverview
                                  ? translateEnglishTextOffline(activeVideoObj.englishOverview)
                                  : activeVideoObj.offlinePersianTranslation}
                              </p>
                              {activeVideoObj.offlinePersianTranslation && (
                                <p className="text-xs text-slate-700 dark:text-slate-300">
                                  {activeVideoObj.offlinePersianTranslation}
                                </p>
                              )}
                            </div>
                          ) : (
                            activeVideoObj.englishOverview && (
                              <div dir="ltr" className="text-[11px] sm:text-xs font-mono-code leading-6 text-slate-700 dark:text-slate-200">
                                {activeVideoObj.englishOverview}
                              </div>
                            )
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Unified In-App Video Player + Synchronized Persian Subtitle + Offline IndexedDB Download + Bilingual Reader */}
                  <InlineOfflineVideoPlayer
                    video={activeVideoObj}
                    relatedLesson={currentLesson}
                    onWatched={markVideoWatched}
                    onNotify={notify}
                  />

                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => setShowVideoTranscript((v) => !v)}
                      className="min-h-[42px] inline-flex items-center gap-2 rounded-xl border border-sky-300 bg-white dark:bg-slate-900 dark:border-sky-800 px-4 py-2 text-xs font-semibold text-sky-800 dark:text-sky-200 hover:bg-sky-50"
                    >
                      <FileText className="h-4 w-4" />
                      <span>
                        {showVideoTranscript
                          ? 'بستن متن کامل ترجمه فارسی ویدیو'
                          : 'نمایش متن کامل ترجمه فارسی ویدیو (قابل استفاده در حالت آفلاین)'}
                      </span>
                    </button>
                  </div>

                  {/* Full Offline Persian Transcript Panel */}
                  {showVideoTranscript && (
                    <div className="rounded-xl border border-sky-200 bg-white p-4 dark:border-sky-900 dark:bg-slate-900 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2 dark:border-slate-800">
                        <h4 className="text-xs sm:text-sm font-bold text-sky-950 dark:text-sky-200">
                          متن کامل ترجمه و سناریوی فارسی ویدیو (۱۰۰٪ قابل مطالعه در حالت آفلاین)
                        </h4>
                        <button
                          type="button"
                          onClick={handleDownloadOfflineTranscript}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline dark:text-sky-400"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>ذخیره فایل متنی</span>
                        </button>
                      </div>
                      <div className="space-y-2 text-xs sm:text-sm leading-7 text-slate-700 dark:text-slate-200">
                        {(activeVideoObj.transcriptParagraphs && activeVideoObj.transcriptParagraphs.length > 0
                          ? activeVideoObj.transcriptParagraphs
                          : [
                              activeVideoObj.offlinePersianTranslation ||
                                translateEnglishTextOffline(activeVideoObj.englishOverview || activeVideoObj.description),
                            ]
                        ).map((para, idx) => (
                          <p key={idx} className="rounded-lg bg-slate-50 dark:bg-slate-950/60 p-3">
                            {para}
                          </p>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                );
              })() : (
                <div className="rounded-xl border border-slate-200 p-6 text-center text-xs text-slate-500">
                  برای این درس هنوز ویدیویی ثبت نشده است.
                </div>
              )}
            </div>
          )}

          {/* PART 3: DEDICATED OFFICIAL MICROSOFT GUIDE (COMPLETELY SEPARATED FROM VIDEOS) */}
          {lessonSlide === 2 && microsoftGuide && (() => {
            const msBlockKey = `ms-guide-${currentLesson.id}`;
            const isMsTranslated =
              msBlockKey in translatedBlocks
                ? translatedBlocks[msBlockKey]
                : showPersianTranslation;
            const toggleMsTranslation = () =>
              setTranslatedBlocks((prev) => ({ ...prev, [msBlockKey]: !isMsTranslated }));

            const handleDownloadMicrosoftGuideTxt = () => {
              const lines = [
                microsoftGuide.title,
                `درس: ${currentLesson.title}`,
                `لینک رسمی مایکروسافت: ${microsoftGuide.officialUrl}`,
                '==========================================',
                '',
                `[EN Overview] ${microsoftGuide.englishOverview}`,
                `[FA خلاصه فارسی] ${microsoftGuide.persianOverview}`,
                '',
                'نکات کلیدی راهنمای رسمی:',
                ...microsoftGuide.officialTopics.flatMap((topic, idx) => [
                  `${toPersianDigits(idx + 1)}. [EN] ${topic.en}`,
                  `   [FA] ${topic.fa}`,
                  '',
                ]),
              ].join('\n');
              downloadTextFile(`${currentLesson.id}-microsoft-guide.txt`, lines);
              notify('فایل متنی راهنمای رسمی مایکروسافت (دوزبانه و آفلاین) دانلود شد.', 'success');
            };

            return (
              <div className="space-y-4">
                <div className="rounded-2xl border border-sky-200 bg-sky-50/50 p-4 sm:p-5 dark:border-sky-900/70 dark:bg-sky-950/25 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sky-200/80 pb-3 dark:border-sky-900/60">
                    <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-sky-900 dark:text-sky-200">
                      <Globe className="h-4 w-4 shrink-0 text-sky-700 dark:text-sky-400" />
                      <span>📘 {microsoftGuide.title}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <OfflineTranslateButton
                        isTranslated={isMsTranslated}
                        onToggle={toggleMsTranslation}
                        compact
                      />
                      <GeminiSpeakButton
                        buttonKey={`ms-tts-${currentLesson.id}`}
                        text={microsoftGuide.englishOverview}
                        fallbackPersian={microsoftGuide.persianOverview}
                        compact
                      />
                    </div>
                  </div>

                  {/* Overview Card (English + Offline Persian Toggle) */}
                  <div className="rounded-xl border border-sky-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 space-y-3">
                    {isMsTranslated ? (
                      <div className="space-y-2 text-xs sm:text-sm leading-7 text-slate-800 dark:text-slate-100">
                        <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                          ترجمه فارسی روان متن رسمی مایکروسافت (۱۰۰٪ آفلاین):
                        </div>
                        <p className="font-medium">{microsoftGuide.persianOverview}</p>
                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          {translateEnglishTextOffline(microsoftGuide.englishOverview)}
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <div className="text-[11px] font-bold text-sky-800 dark:text-sky-300">
                          متن اصلی راهنمای رسمی مایکروسافت (برای ترجمه آفلاین روی دکمه بالا بزنید):
                        </div>
                        <p
                          dir="ltr"
                          className="text-left font-mono-code text-xs leading-6 text-slate-800 dark:text-slate-200"
                        >
                          {microsoftGuide.englishOverview}
                        </p>
                        <p className="border-t border-slate-100 pt-2 text-xs leading-6 text-slate-700 dark:border-slate-800 dark:text-slate-300">
                          {microsoftGuide.persianOverview}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Official Microsoft Key Topics */}
                  <div className="space-y-2.5">
                    <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                      سرفصل‌ها و نکات کاربردی راهنمای رسمی این فصل:
                    </h4>
                    {microsoftGuide.officialTopics.map((topic, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900 space-y-1.5"
                      >
                        <div className="flex items-start gap-2">
                          <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-700 text-[10px] font-bold text-white">
                            {toPersianDigits(idx + 1)}
                          </span>
                          {isMsTranslated ? (
                            <p className="text-xs sm:text-sm font-medium leading-7 text-slate-800 dark:text-slate-100">
                              {topic.fa}
                            </p>
                          ) : (
                            <div className="flex-1 space-y-1">
                              <p
                                dir="ltr"
                                className="text-left font-mono-code text-xs leading-6 text-slate-800 dark:text-slate-200"
                              >
                                {topic.en}
                              </p>
                              <p className="text-xs leading-6 text-slate-600 dark:text-slate-300">
                                {topic.fa}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Official Microsoft Support Website Link + Offline Save */}
                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <a
                      href={microsoftGuide.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => {
                        if (!isOnline) {
                          e.preventDefault();
                          notify('برای باز کردن سایت رسمی مایکروسافت، لطفاً اینترنت دستگاه را وصل کنید.', 'warn');
                        }
                      }}
                      className="min-h-[42px] inline-flex items-center gap-2 rounded-xl bg-sky-700 hover:bg-sky-800 px-4 py-2 text-xs font-semibold text-white transition"
                    >
                      <ExternalLink className="h-4 w-4 shrink-0" />
                      <span>🔗 {microsoftGuide.officialUrlLabel}</span>
                    </a>

                    <button
                      type="button"
                      onClick={handleDownloadMicrosoftGuideTxt}
                      className="min-h-[42px] inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <Download className="h-4 w-4 shrink-0" />
                      <span>ذخیره راهنمای متنی (.txt آفلاین)</span>
                    </button>
                  </div>

                  <div
                    dir="ltr"
                    className="rounded-lg border border-sky-200/70 bg-white px-3 py-1.5 font-mono-code text-[11px] text-slate-600 break-all dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300"
                  >
                    {microsoftGuide.officialUrl}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* PART 4: HANDS-ON PRACTICAL LESSON WORKSHOP (تمرین عملی گام‌به‌گام درس) */}
          {lessonSlide === 3 && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-950/50 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                    <ListChecks className="h-4 w-4 text-sky-700 dark:text-sky-400" />
                    <span>کارگاه تمرین عملی: {currentLesson.endExercise.title}</span>
                  </h3>
                  <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                    {toPersianDigits(checkedStepsForLesson.length)} از{' '}
                    {toPersianDigits(currentLesson.endExercise.steps.length)} مرحله ({toPersianDigits(checklistPct)}٪)
                  </span>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400">
                  مراحل زیر را روی رایانه یا موبایل خود اجرا کنید و پس از انجام هر گام، تیک آن را بزنید تا پیشرفت شما ذخیره شود:
                </p>

                <div className="space-y-2">
                  {currentLesson.endExercise.steps.map((stepText, idx) => {
                    const checked = checkedStepsForLesson.includes(idx);
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleToggleChecklistStep(idx)}
                        className={`flex w-full items-start gap-2.5 rounded-xl border p-3 text-right text-xs sm:text-sm leading-6 transition ${
                          checked
                            ? 'border-emerald-300 bg-emerald-50/70 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800/70'
                        }`}
                      >
                        {checked ? (
                          <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Square className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                        )}
                        <span className={checked ? 'line-through opacity-85' : ''}>
                          {toPersianDigits(idx + 1)}. {stepText}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {linkedExercise && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                    <div className="text-xs text-slate-600 dark:text-slate-300">
                      فایل نمونه و پروژه جامع نرم‌افزاری این فصل: <strong>{linkedExercise.title}</strong>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveSection('exercises')}
                      className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl bg-sky-700 hover:bg-sky-800 px-3.5 py-2 text-xs font-semibold text-white"
                    >
                      <Wrench className="h-3.5 w-3.5" />
                      <span>باز کردن تمرین جامع و دانلود فایل نمونه</span>
                    </button>
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800 space-y-2">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">پرسش‌های خودآزمایی مفهومی</h4>
                <ul className="space-y-1.5 text-xs leading-6 text-slate-700 dark:text-slate-300">
                  {currentLesson.reviewQuestions.map((q, i) => (
                    <li key={i}>
                      {toPersianDigits(i + 1)}. {q}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* PART 5: LESSON QUIZ & COMPLETE GRADED EXPLANATION (آزمون درس و پاسخنامه تشریحی) */}
          {lessonSlide === 4 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  آزمون اختصاصی همین ریزدرس + پاسخنامه تشریحی گزینه‌ها
                </h3>
                <button
                  type="button"
                  onClick={() => setShowChapterExam(true)}
                  className="min-h-[36px] inline-flex items-center gap-1.5 rounded-lg border border-amber-500 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900 hover:bg-amber-100 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-200"
                >
                  <Award className="h-3.5 w-3.5" />
                  <span>شرکت در آزمون جامع پایان این فصل</span>
                </button>
              </div>

              {currentLesson.assessment.map((q, idx) => {
                const userAnswer = quizAnswers[q.id];
                return (
                  <div key={q.id} className="rounded-xl border border-slate-200 p-4 dark:border-slate-800 space-y-3">
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      {toPersianDigits(idx + 1)}. {q.question}
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {q.options.map((opt, optIdx) => {
                        const picked = userAnswer === optIdx;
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
                            {toPersianDigits(optIdx + 1)}) {opt}
                          </button>
                        );
                      })}
                    </div>

                    {quizSubmitted && (
                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/60 space-y-2 text-xs leading-6">
                        <div className="font-semibold text-emerald-800 dark:text-emerald-300">
                          <strong>پاسخ تشریحی صحیح ({toPersianDigits(q.correctIndex + 1)}):</strong> {q.explanation}
                        </div>
                        {q.wrongOptionsReasons && q.wrongOptionsReasons.length > 0 && (
                          <div className="space-y-1 border-t border-slate-200 pt-2 dark:border-slate-800">
                            <div className="font-semibold text-slate-700 dark:text-slate-300">
                              چرا بقیه گزینه‌ها درست یا نادرست هستند؟
                            </div>
                            {q.options.map((opt, optIdx) => {
                              const isCorrect = optIdx === q.correctIndex;
                              const reason = q.wrongOptionsReasons?.[optIdx];
                              if (!reason) return null;
                              return (
                                <div
                                  key={optIdx}
                                  className={
                                    isCorrect
                                      ? 'text-emerald-700 dark:text-emerald-300'
                                      : 'text-rose-700 dark:text-rose-300'
                                  }
                                >
                                  • گزینه {toPersianDigits(optIdx + 1)} ({opt}): {reason}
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
                    ثبت پاسخ‌ها و دریافت پاسخنامه تشریحی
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
                    آزمون مجدد این ریزدرس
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
          )}
        </HorizontalPager>

        {/* دفترچه یادداشت شخصی مهارت‌جو برای این درس (آفلاین در LocalStorage) */}
        <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
          <div className="overflow-hidden rounded-xl border border-amber-200 bg-amber-50/40 dark:border-amber-900/60 dark:bg-amber-950/15">
            <button
              type="button"
              onClick={() => setNoteDrawerOpen((v) => !v)}
              aria-expanded={noteDrawerOpen}
              className="flex w-full items-center justify-between gap-3 px-4 py-3 text-right transition hover:bg-amber-50/80 dark:hover:bg-amber-950/30"
            >
              <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                <NotebookPen className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                <span>یادداشت شخصی من برای این درس</span>
                {currentLessonNote?.text && (
                  <span className="rounded-md bg-amber-200/80 px-2 py-0.5 text-[10px] font-semibold text-amber-950 dark:bg-amber-800/70 dark:text-amber-100">
                    دارای یادداشت
                  </span>
                )}
              </div>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${
                  noteDrawerOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {noteDrawerOpen && (
              <div className="space-y-3 border-t border-amber-200/70 bg-white/80 p-4 dark:border-amber-900/50 dark:bg-slate-900/60">
                <textarea
                  rows={3}
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="نکات مهم، مسیر منوها یا خلاصه برداشت خودتان از این درس را اینجا بنویسید تا در حافظه آفلاین مرورگر و فایل پشتیبان ذخیره شود..."
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs sm:text-sm leading-6 text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => saveLessonNote(currentLesson.id, noteDraft)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-amber-600 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-amber-700"
                    >
                      <Save className="h-3.5 w-3.5" />
                      <span>ذخیره یادداشت</span>
                    </button>
                    {currentLessonNote?.text && (
                      <button
                        type="button"
                        onClick={() => {
                          setNoteDraft('');
                          saveLessonNote(currentLesson.id, '');
                        }}
                        className="rounded-xl border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50 dark:border-rose-900 dark:text-rose-300 dark:hover:bg-rose-950/40"
                      >
                        پاک کردن یادداشت
                      </button>
                    )}
                  </div>
                  {currentLessonNote?.updatedAt && (
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      آخرین ذخیره: {new Date(currentLessonNote.updatedAt).toLocaleDateString('fa-IR')}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </article>

      {showChapterExam && currentMod && (
        <ChapterExamModal moduleId={currentMod.id} onClose={() => setShowChapterExam(false)} />
      )}
    </div>
  );
};
