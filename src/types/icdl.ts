export type SkillModuleId =
  | 'computer-essentials'
  | 'online-essentials'
  | 'word-processing'
  | 'spreadsheets'
  | 'presentation'
  | 'database'
  | 'digital-collaboration';

export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced';

export type UserRole = 'learner' | 'admin';

export type NavSection =
  | 'dashboard'
  | 'hundred-day-plan'
  | 'modules'
  | 'lessons'
  | 'bookmarks-notes'
  | 'videos'
  | 'exercises'
  | 'simulator'
  | 'shortcuts'
  | 'mcq-exams'
  | 'written-exams'
  | 'practical-exams'
  | 'answer-keys'
  | 'final-exam'
  | 'profile'
  | 'feedback'
  | 'settings'
  | 'admin';

export interface SimulatorLaunchContext {
  source: 'exercise' | 'practical-exam' | 'free';
  moduleId: SkillModuleId;
  itemId?: string;
  title?: string;
  description?: string;
  steps?: string[];
  expectedResult?: string;
  maxPoints?: number;
  expectedFileName?: string;
}

export interface LessonStep {
  title: string;
  instruction: string;
  shortcut?: string;
  beginnerNote?: string;
  englishTerm?: string;
  persianTranslation?: string;
}

export interface LessonMiniQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  wrongOptionsReasons?: string[];
}

export type LessonVisualKey =
  | 'hardware'
  | 'office'
  | 'network'
  | 'workspace'
  | 'cpu'
  | 'ram'
  | 'storage'
  | 'ssd-nvme'
  | 'motherboard'
  | 'power-supply'
  | 'ports'
  | 'keyboard-mouse'
  | 'monitor-printer'
  | 'windows-desktop'
  | 'windows-files'
  | 'word-doc'
  | 'excel-sheet'
  | 'powerpoint-slide'
  | 'access-db'
  | 'cloud-security';

export const MAX_VIDEOS_PER_LESSON = 20;

export interface Lesson {
  id: string;
  moduleId: SkillModuleId;
  level: DifficultyLevel;
  order: number;
  title: string;
  durationMinutes: number;
  introduction: string;
  englishSummary?: string;
  persianTranslationNote?: string;
  objectives: string[];
  prerequisites: string[];
  steps: LessonStep[];
  visualCaption: string;
  visualImageKey: LessonVisualKey;
  customImageDataUrl?: string;
  videoId?: string;
  videos?: VideoResource[];
  exerciseId?: string;
  realWorldExample: {
    title: string;
    scenario: string;
    outcome: string;
  };
  examTips: string[];
  commonMistakes: string[];
  endExercise: {
    title: string;
    steps: string[];
  };
  reviewQuestions: string[];
  summary: string;
  assessment: LessonMiniQuestion[];
}

export interface SkillModule {
  id: SkillModuleId;
  code: string;
  order: number;
  title: string;
  englishTitle: string;
  summary: string;
  softwareName: string;
  imageKey: 'hardware' | 'office' | 'network' | 'workspace';
  customizable?: boolean;
}

export interface VideoResource {
  id: string;
  moduleId: SkillModuleId;
  lessonId?: string;
  orderIndex?: number;
  title: string;
  channelName: string;
  provider: 'YouTube' | 'Aparat' | 'Microsoft Learn' | 'Other';
  description: string;
  englishOverview?: string;
  offlinePersianTranslation?: string;
  transcriptParagraphs?: string[];
  duration: string;
  level: DifficultyLevel;
  topic: string;
  url: string;
  aparatUrl?: string;
  youtubeUrl?: string;
  directDownloadUrl?: string;
  fileBlobId?: string;
  aparatOffline?: {
    blobId: string;
    fileName?: string;
    updatedAt?: string;
  };
  youtubeOffline?: {
    blobId: string;
    fileName?: string;
    updatedAt?: string;
  };
  subtitleBlobId?: string;
  subtitleFileName?: string;
  subtitleText?: string;
  isEmbeddableVideo: boolean;
  thumbnailKey: LessonVisualKey;
  isUserAdded?: boolean;
}

export interface SampleFileTemplate {
  fileName: string;
  mimeType: string;
  content: string;
  description: string;
}

export interface RubricCriterion {
  id: string;
  label: string;
  maxPoints: number;
  guidance: string;
}

export interface PracticalExercise {
  id: string;
  moduleId: SkillModuleId;
  level: DifficultyLevel;
  title: string;
  softwareTarget: string;
  description: string;
  requiredSteps: string[];
  sampleFile?: SampleFileTemplate;
  expectedResult: string;
  rubric: RubricCriterion[];
}

export interface MCQQuestion {
  id: string;
  moduleId: SkillModuleId;
  topic: string;
  level: DifficultyLevel;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  wrongOptionsReasons?: string[];
}

export interface WrittenQuestion {
  id: string;
  moduleId: SkillModuleId;
  topic: string;
  level: DifficultyLevel;
  maxPoints: number;
  prompt: string;
  requiresAttachmentOptional?: boolean;
  semanticConceptGroups: string[][];
  suggestedAnswer: string;
  gradingRubric: RubricCriterion[];
}

export interface PracticalExamTask {
  id: string;
  moduleId: SkillModuleId;
  title: string;
  level: DifficultyLevel;
  durationMinutes: number;
  targetSoftware: string;
  expectedFileName: string;
  acceptedExtensions: string[];
  scenario: string;
  instructions: string[];
  sampleFile?: SampleFileTemplate;
  expectedOutcomeDescription: string;
  stepByStepProcedure: string[];
  rubric: RubricCriterion[];
  simulatorType?: 'spreadsheet' | 'word' | 'file-manager';
}

export interface UserProfile {
  id: string;
  name: string;
  avatarId: string;
  avatarDataUrl?: string;
  role: UserRole;
  pinHash: string | null;
  createdAt: string;
  isDemoSample?: boolean;
}

export interface StudentFeedbackItem {
  id: string;
  profileId: string;
  studentName: string;
  category: 'پیشنهاد آموزشی' | 'گزارش خطا' | 'درخواست درس یا ویدیو' | 'سایر';
  message: string;
  createdAt: string;
  reviewedByOwner: boolean;
}

export interface KeyboardShortcutItem {
  id: string;
  category: 'windows' | 'files' | 'editing' | 'word' | 'excel' | 'powerpoint' | 'browser';
  keys: string[];
  keyCodes: string[];
  title: string;
  simpleExplanation: string;
  exampleUsage: string;
  keyboardLocationHint: string;
  level: DifficultyLevel;
}

export type LibraryMediaType = 'video' | 'image' | 'pdf' | 'audio';

export interface LibraryMediaItem {
  id: string;
  moduleId: SkillModuleId;
  level: DifficultyLevel;
  title: string;
  description: string;
  mediaType: LibraryMediaType;
  fileName: string;
  mimeType: string;
  fileSize: number;
  sourceMode: 'uploaded_file' | 'remote_url';
  fileBlobId?: string;
  remoteUrl?: string;
  createdAt: string;
  addedBy: string;
}

export interface UserSettings {
  theme: 'light' | 'dark';
  fontSize: 'sm' | 'md' | 'lg';
  soundEnabled: boolean;
  studyReminderTime: string;
  studyReminderEnabled: boolean;
  examConfirmBeforeSubmit: boolean;
  examShowTimer: boolean;
  highContrast: boolean;
  reducedMotion: boolean;
  interfaceLanguage: 'fa';
}

export interface MCQExamAttempt {
  id: string;
  moduleId: SkillModuleId | 'all';
  startedAt: string;
  submittedAt: string;
  durationSeconds: number;
  questionIds: string[];
  answers: Record<string, number>;
  scorePercent: number;
  correctCount: number;
  totalQuestions: number;
  topicBreakdown: Record<string, { correct: number; total: number }>;
}

export interface WrittenSubmissionAnswer {
  questionId: string;
  textAnswer: string;
  attachmentId?: string;
  attachmentName?: string;
  attachmentSize?: number;
  autoConceptMatchScore: number;
  autoMatchedConcepts: number;
  totalConceptGroups: number;
  instructorScore?: number;
  instructorFeedback?: string;
}

export interface WrittenExamSubmission {
  id: string;
  profileId: string;
  profileName: string;
  moduleId: SkillModuleId | 'all';
  submittedAt: string;
  answers: WrittenSubmissionAnswer[];
  status: 'pending_review' | 'graded';
  totalMaxPoints: number;
  earnedPoints: number;
  overallFeedback?: string;
}

export interface PracticalSubmission {
  id: string;
  profileId: string;
  profileName: string;
  taskId: string;
  moduleId: SkillModuleId;
  mode: 'desktop_upload' | 'interactive_simulator';
  submittedAt: string;
  fileId?: string;
  fileName?: string;
  fileSize?: number;
  learnerNotes: string;
  autoChecks: {
    label: string;
    passed: boolean;
    detail: string;
  }[];
  autoScorePercent?: number;
  status: 'pending_review' | 'graded';
  criterionScores: Record<string, number>;
  totalMaxPoints: number;
  earnedPoints: number;
  mistakesIdentified?: string;
  instructorFeedback?: string;
}

export interface FinalExamAttempt {
  id: string;
  profileId: string;
  profileName: string;
  startedAt: string;
  submittedAt: string;
  passingScore: number;
  mcqQuestionIds: string[];
  mcqAnswers: Record<string, number>;
  mcqScorePercent: number;
  writtenSubmissionId?: string;
  practicalTaskId?: string;
  practicalSubmissionId?: string;
  writtenScorePercent?: number;
  practicalScorePercent?: number;
  combinedScorePercent: number;
  status: 'pending_manual_grading' | 'passed' | 'failed';
  moduleBreakdown: Record<SkillModuleId, { correct: number; total: number }>;
  recommendedLessonIds: string[];
}

export interface UserLearningRecord {
  profileId: string;
  completedLessonIds: string[];
  lessonQuizScores: Record<string, number>;
  lastVisitedLessonId?: string;
  completedExerciseSteps: Record<string, number[]>;
  completedExerciseIds: string[];
  watchedVideoIds: string[];
  offlineCachedMediaIds?: string[];
  bookmarkedLessonIds?: string[];
  lessonNotes?: Record<string, { text: string; updatedAt: string }>;
  mcqAttempts: MCQExamAttempt[];
  activeMcqDraft?: {
    moduleId: SkillModuleId | 'all';
    questionIds: string[];
    answers: Record<string, number>;
    bookmarkedIds: string[];
    currentIndex: number;
    remainingSeconds: number;
    startedAt: string;
  };
  writtenSubmissions: WrittenExamSubmission[];
  practicalSubmissions: PracticalSubmission[];
  finalExamAttempts: FinalExamAttempt[];
  certificateApproved: boolean;
  certificateApprovedAt?: string;
  certificateApprovedBy?: string;
  settings: UserSettings;
}

export interface CurriculumConfig {
  frameworkVersion: 'ICDL-v6' | 'ICDL-v7' | 'ICDL-Workforce';
  frameworkLabel: string;
  finalExamDurationMinutes: number;
  finalExamPassingScore: number;
  finalExamMcqCount: number;
  requireAllLessonsForFinal: boolean;
  adminPasscodeHash?: string;
  contentUpdateUrl?: string;
  remoteHtmlUrl?: string;
  remoteHtmlVersion?: string;
}
