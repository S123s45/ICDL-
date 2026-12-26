import { SkillModuleId } from '../../types/icdl';

export interface SimCheckResult {
  label: string;
  passed: boolean;
  detail: string;
}

export interface SimSnapshot {
  moduleId: SkillModuleId;
  /** Recorded distinct user interaction tags inside the active simulator */
  actions: string[];
  /** Module-specific summary metrics for smart task-aware checking */
  metrics: {
    // Windows
    foldersCreated?: number;
    itemsRenamed?: number;
    itemsCopied?: number;
    itemsMoved?: number;
    itemsDeleted?: number;
    itemsRestored?: number;
    searchUsed?: boolean;
    extensionChanged?: boolean;
    startMenuOpened?: boolean;
    settingsChanged?: boolean;
    // Internet & Email
    navigatedUrl?: boolean;
    bookmarkAdded?: boolean;
    historyViewed?: boolean;
    webSearched?: boolean;
    emailSent?: boolean;
    emailCcOrBccUsed?: boolean;
    emailAttachmentAdded?: boolean;
    emailReplied?: boolean;
    // Word
    fontChanged?: boolean;
    fontSizeChanged?: boolean;
    boldItalicUnderlineUsed?: boolean;
    alignmentChanged?: boolean;
    rtlToggled?: boolean;
    tableInserted?: boolean;
    imageInserted?: boolean;
    pageNumberAdded?: boolean;
    marginChanged?: boolean;
    reviewUsed?: boolean;
    textEdited?: boolean;
    // Excel
    cellEditedCount?: number;
    formulasCount?: number;
    usedFunctions?: string[];
    formattedCell?: boolean;
    sortedSheet?: boolean;
    chartShown?: boolean;
    rtlSheet?: boolean;
    // PowerPoint
    slidesCount?: number;
    layoutChanged?: boolean;
    themeChanged?: boolean;
    textEditedPpt?: boolean;
    slideShowStarted?: boolean;
    transitionChanged?: boolean;
    // Access
    tablesCount?: number;
    fieldsAdded?: number;
    dataTypesUsed?: string[];
    primaryKeySet?: boolean;
    recordsCount?: number;
    queryRun?: boolean;
    // Cloud
    cloudUploads?: number;
    sharedFoldersCreated?: number;
    permissionChanged?: boolean;
    linkCopied?: boolean;
    collaboratorAdded?: boolean;
  };
}

export interface SimEvalOutput {
  scorePercent: number;
  passed: boolean;
  checks: SimCheckResult[];
  summaryNote: string;
}

export const SIMULATOR_MODULE_META: {
  id: SkillModuleId;
  shortLabel: string;
  softwareLabel: string;
  emoji: string;
}[] = [
  { id: 'computer-essentials', shortLabel: 'ویندوز و مبانی', softwareLabel: 'Windows / File Explorer', emoji: '🪟' },
  { id: 'online-essentials', shortLabel: 'اینترنت و ایمیل', softwareLabel: 'مرورگر وب و ایمیل', emoji: '🌐' },
  { id: 'word-processing', shortLabel: 'Word', softwareLabel: 'Microsoft Word', emoji: '📝' },
  { id: 'spreadsheets', shortLabel: 'Excel', softwareLabel: 'Microsoft Excel', emoji: '📊' },
  { id: 'presentation', shortLabel: 'PowerPoint', softwareLabel: 'Microsoft PowerPoint', emoji: '📽️' },
  { id: 'database', shortLabel: 'Access', softwareLabel: 'Microsoft Access', emoji: '🗄️' },
  { id: 'digital-collaboration', shortLabel: 'فضای ابری', softwareLabel: 'درایو و همکاری آنلاین', emoji: '☁️' },
];

export function createEmptySnapshot(moduleId: SkillModuleId): SimSnapshot {
  return { moduleId, actions: [], metrics: {} };
}
