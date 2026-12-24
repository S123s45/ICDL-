import { MCQQuestion, PracticalExamTask, WrittenQuestion } from '../types/icdl';
import { M1_MCQ_BANK, M1_WRITTEN_BANK } from './chapterBanks/m1ComputerEssentials';
import { M2_MCQ_BANK, M2_WRITTEN_BANK } from './chapterBanks/m2OnlineEssentials';
import { M3_MCQ_BANK, M3_WRITTEN_BANK } from './chapterBanks/m3WordProcessing';
import { M4_MCQ_BANK, M4_WRITTEN_BANK } from './chapterBanks/m4Spreadsheets';
import { M5_MCQ_BANK, M5_WRITTEN_BANK } from './chapterBanks/m5Presentation';
import { M6_MCQ_BANK, M6_WRITTEN_BANK } from './chapterBanks/m6Database';
import { M7_MCQ_BANK, M7_WRITTEN_BANK } from './chapterBanks/m7DigitalCollaboration';
import { M1_PRACTICAL_BANK } from './practicalBanks/m1ComputerPractical';
import { M2_PRACTICAL_BANK } from './practicalBanks/m2OnlinePractical';
import { M3_PRACTICAL_BANK } from './practicalBanks/m3WordPractical';
import { M4_PRACTICAL_BANK } from './practicalBanks/m4ExcelPractical';
import { M5_PRACTICAL_BANK } from './practicalBanks/m5PowerPointPractical';
import { M6_PRACTICAL_BANK } from './practicalBanks/m6AccessPractical';
import { M7_PRACTICAL_BANK } from './practicalBanks/m7CollaborationPractical';

export const DEFAULT_MCQ_QUESTIONS: MCQQuestion[] = [
  // ==================== M1: COMPUTER ESSENTIALS (70 questions) ====================
  ...M1_MCQ_BANK,

  // ==================== M2: ONLINE ESSENTIALS (70 questions) ====================
  ...M2_MCQ_BANK,

  // ==================== M3: WORD PROCESSING (70 questions) ====================
  ...M3_MCQ_BANK,

  // ==================== M4: SPREADSHEETS (70 questions) ====================
  ...M4_MCQ_BANK,

  // ==================== M5: PRESENTATION (70 questions) ====================
  ...M5_MCQ_BANK,

  // ==================== M6: DATABASE (ACCESS) (70 questions) ====================
  ...M6_MCQ_BANK,

  // ==================== M7: DIGITAL SKILLS & COLLABORATION (70 questions) ====================
  ...M7_MCQ_BANK,
];

export const DEFAULT_WRITTEN_QUESTIONS: WrittenQuestion[] = [
  // ==================== M1: COMPUTER ESSENTIALS (30 questions) ====================
  ...M1_WRITTEN_BANK,

  // ==================== M2: ONLINE ESSENTIALS (30 questions) ====================
  ...M2_WRITTEN_BANK,

  // ==================== M3: WORD PROCESSING (30 questions) ====================
  ...M3_WRITTEN_BANK,
  // ==================== M4: SPREADSHEETS (30 questions) ====================
  ...M4_WRITTEN_BANK,
  // ==================== M5: PRESENTATION (30 questions) ====================
  ...M5_WRITTEN_BANK,
  // ==================== M6: DATABASE (ACCESS) (30 questions) ====================
  ...M6_WRITTEN_BANK,
  // ==================== M7: DIGITAL SKILLS & COLLABORATION (30 questions) ====================
  ...M7_WRITTEN_BANK,
];

export const DEFAULT_PRACTICAL_TASKS: PracticalExamTask[] = [
  // ==================== M3: WORD PROCESSING (50 practical exams) ====================
  ...M3_PRACTICAL_BANK,
  // ==================== M4: SPREADSHEETS (50 practical exams) ====================
  ...M4_PRACTICAL_BANK,
  // ==================== M5: PRESENTATION (50 practical exams) ====================
  ...M5_PRACTICAL_BANK,
  // ==================== M6: DATABASE (ACCESS) (50 practical exams) ====================
  ...M6_PRACTICAL_BANK,
  // ==================== M1: COMPUTER ESSENTIALS (50 practical exams) ====================
  ...M1_PRACTICAL_BANK,
  // ==================== M2: ONLINE ESSENTIALS (50 practical exams) ====================
  ...M2_PRACTICAL_BANK,
  // ==================== M7: DIGITAL SKILLS & COLLABORATION (50 practical exams) ====================
  ...M7_PRACTICAL_BANK,
];
