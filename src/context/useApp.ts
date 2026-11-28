import { createContext, useContext } from 'react';
import type {
  ActivityStats,
  AppSettings,
  Article,
  CEFRLevel,
  Lesson,
  LessonProgress,
  MistakeEntry,
  NotebookEntry,
  PlacementAttemptRecord,
  ReadingBookmark,
  SavedVocab,
  VocabItem,
} from '../types';

export interface AppContextValue {
  loading: boolean;
  settings: AppSettings;
  updateSettings: (patch: Partial<AppSettings>) => void;
  lessons: Lesson[];
  articles: Article[];
  progressMap: Record<string, LessonProgress>;
  savedVocab: SavedVocab[];
  mistakes: MistakeEntry[];
  notebook: NotebookEntry[];
  bookmarks: Record<string, ReadingBookmark>;
  stats: ActivityStats;
  updateLessonProgress: (
    progress: LessonProgress,
    completedDelta?: number,
    quizTaken?: number,
    quizCorrect?: number
  ) => Promise<void>;
  toggleSaveVocab: (item: VocabItem) => Promise<boolean>;
  toggleFavoriteVocab: (id: string) => Promise<void>;
  reviewVocab: (id: string, quality: 1 | 2 | 3 | 4) => Promise<void>;
  removeSavedVocab: (id: string) => Promise<void>;
  addMistake: (
    entry: Omit<MistakeEntry, 'id' | 'createdAt' | 'resolved'>
  ) => Promise<void>;
  toggleResolveMistake: (id: string) => Promise<void>;
  removeMistake: (id: string) => Promise<void>;
  upsertNotebook: (
    entry: Omit<NotebookEntry, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }
  ) => Promise<void>;
  removeNotebook: (id: string) => Promise<void>;
  saveReadingBookmark: (
    articleId: string,
    paragraphIndex: number,
    sentenceIndex: number
  ) => Promise<void>;
  logStudyTime: (readingSec: number, listeningSec: number) => Promise<void>;
  refreshAllData: () => Promise<void>;
  setEstimatedLevel: (level: CEFRLevel) => void;
  savePlacementAttempt: (record: PlacementAttemptRecord) => void;
  completeDailyQuestStep: (
    step: 'warmupDone' | 'readingDone' | 'vocabOrLessonDone'
  ) => void;
  markLevelPassed: (level: CEFRLevel) => void;
}

export const AppContext = createContext<AppContextValue | null>(null);

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
