export type SubjectId =
  | 'chem'
  | 'hema'
  | 'cm'
  | 'micro'
  | 'ibb'
  | 'histo'
  | 'para'
  | 'law';

export type QuizStudyMode = 'tutor' | 'exam';
export type QuizDifficulty = 'standard' | 'challenging';

export interface Question {
  id: string;
  subjectId: SubjectId;
  subjectName: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
  rationale: string;
  isAiGenerated?: boolean;
}

export interface SubjectInfo {
  id: SubjectId;
  name: string;
  shortName: string;
  description: string;
  boardWeight: string;
  questions: Question[];
}

export interface SubjectProgress {
  best: number;
  last: number;
  sessions: number;
}

export interface ProgressState {
  subjects: Partial<Record<SubjectId | 'mock', SubjectProgress>>;
  seenCounts: Record<string, number>;
  bookmarks: string[];
  bookmarkedQuestions: Record<string, Question>;
  mistakes: string[];
  mistakeQuestions: Record<string, Question>;
  flashcardMastered: string[];
  recentAiPrompts: string[];
  streakDays: number;
  lastActiveDate: string | null;
}

export interface QuizConfig {
  mode: 'subject' | 'mock' | 'bookmarks' | 'mistakes' | 'missed-review';
  subjectId?: SubjectId;
  questionCount: number;
  studyMode: QuizStudyMode;
  useAi: boolean;
  difficulty: QuizDifficulty;
  timedMinutes?: number;
  customQuestions?: Question[];
}

export interface SubjectBreakdownItem {
  subjectId: SubjectId;
  subjectName: string;
  correct: number;
  total: number;
  percentage: number;
}

export interface QuizResultSummary {
  total: number;
  correct: number;
  percentage: number;
  passed: boolean;
  elapsedSeconds: number;
  missed: Question[];
  breakdown: SubjectBreakdownItem[];
}

export type LabReferenceCategory = 'ranges' | 'tubes' | 'westgard' | 'laws';

export interface LabReferenceEntry {
  id: string;
  category: LabReferenceCategory;
  title: string;
  subtitle: string;
  value: string;
  notes: string;
}
