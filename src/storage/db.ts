import type {
  ActivityStats,
  BackupPayload,
  LessonProgress,
  MistakeEntry,
  NotebookEntry,
  ReadingBookmark,
  SavedVocab,
} from '../types';
import { getSettings, saveSettings } from './settings';

const DB_NAME = 'personal_english_db';
const DB_VERSION = 1;

const STORES = {
  LESSON_PROGRESS: 'lessonProgress',
  SAVED_VOCAB: 'savedVocab',
  MISTAKES: 'mistakes',
  NOTEBOOK: 'notebook',
  BOOKMARKS: 'bookmarks',
  META: 'meta',
} as const;

export const DEFAULT_STATS: ActivityStats = {
  readingSeconds: 0,
  listeningSeconds: 0,
  lessonsCompleted: 0,
  streakDays: 0,
  lastActiveDate: '',
  totalQuizzesTaken: 0,
  totalQuizCorrect: 0,
  dailyHistory: {},
};

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORES.LESSON_PROGRESS)) {
        db.createObjectStore(STORES.LESSON_PROGRESS, { keyPath: 'lessonId' });
      }
      if (!db.objectStoreNames.contains(STORES.SAVED_VOCAB)) {
        db.createObjectStore(STORES.SAVED_VOCAB, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.MISTAKES)) {
        db.createObjectStore(STORES.MISTAKES, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.NOTEBOOK)) {
        db.createObjectStore(STORES.NOTEBOOK, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.BOOKMARKS)) {
        db.createObjectStore(STORES.BOOKMARKS, { keyPath: 'articleId' });
      }
      if (!db.objectStoreNames.contains(STORES.META)) {
        db.createObjectStore(STORES.META, { keyPath: 'key' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function getAll<T>(storeName: string): Promise<T[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.getAll();
    req.onsuccess = () => resolve(req.result as T[]);
    req.onerror = () => reject(req.error);
  });
}

async function putItem<T>(storeName: string, item: T): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const req = store.put(item);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

async function deleteItem(storeName: string, key: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const req = store.delete(key);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

async function clearStore(storeName: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const req = store.clear();
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

// Lesson Progress
export const getAllLessonProgress = () =>
  getAll<LessonProgress>(STORES.LESSON_PROGRESS);

export const saveLessonProgress = (progress: LessonProgress) =>
  putItem(STORES.LESSON_PROGRESS, progress);

// Saved Vocabulary
export const getAllSavedVocab = () => getAll<SavedVocab>(STORES.SAVED_VOCAB);

export const saveVocabItem = (vocab: SavedVocab) =>
  putItem(STORES.SAVED_VOCAB, vocab);

export const deleteVocabItem = (id: string) =>
  deleteItem(STORES.SAVED_VOCAB, id);

// Mistakes Notebook
export const getAllMistakes = () => getAll<MistakeEntry>(STORES.MISTAKES);

export const saveMistake = (mistake: MistakeEntry) =>
  putItem(STORES.MISTAKES, mistake);

export const deleteMistake = (id: string) =>
  deleteItem(STORES.MISTAKES, id);

// Personal Notebook
export const getAllNotebookEntries = () =>
  getAll<NotebookEntry>(STORES.NOTEBOOK);

export const saveNotebookEntry = (entry: NotebookEntry) =>
  putItem(STORES.NOTEBOOK, entry);

export const deleteNotebookEntry = (id: string) =>
  deleteItem(STORES.NOTEBOOK, id);

// Reading Bookmarks
export const getAllBookmarks = () =>
  getAll<ReadingBookmark>(STORES.BOOKMARKS);

export const saveBookmark = (bookmark: ReadingBookmark) =>
  putItem(STORES.BOOKMARKS, bookmark);

// Stats & Streak
export async function getStats(): Promise<ActivityStats> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.META, 'readonly');
    const store = tx.objectStore(STORES.META);
    const req = store.get('stats');
    req.onsuccess = () => {
      if (req.result && req.result.value) {
        resolve({ ...DEFAULT_STATS, ...req.result.value });
      } else {
        resolve({ ...DEFAULT_STATS });
      }
    };
    req.onerror = () => reject(req.error);
  });
}

export async function saveStats(stats: ActivityStats): Promise<void> {
  await putItem(STORES.META, { key: 'stats', value: stats });
}

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayKey(): string {
  const now = new Date();
  now.setDate(now.getDate() - 1);
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export async function recordActivity(update: {
  readingSeconds?: number;
  listeningSeconds?: number;
  lessonsCompletedDelta?: number;
  quizTakenDelta?: number;
  quizCorrectDelta?: number;
}): Promise<ActivityStats> {
  const stats = await getStats();
  const today = getTodayKey();
  const yesterday = getYesterdayKey();

  if (stats.lastActiveDate !== today) {
    if (stats.lastActiveDate === yesterday) {
      stats.streakDays += 1;
    } else {
      stats.streakDays = 1;
    }
    stats.lastActiveDate = today;
  }

  const rSec = update.readingSeconds ?? 0;
  const lSec = update.listeningSeconds ?? 0;
  stats.readingSeconds += rSec;
  stats.listeningSeconds += lSec;
  stats.lessonsCompleted += update.lessonsCompletedDelta ?? 0;
  stats.totalQuizzesTaken += update.quizTakenDelta ?? 0;
  stats.totalQuizCorrect += update.quizCorrectDelta ?? 0;

  if (!stats.dailyHistory[today]) {
    stats.dailyHistory[today] = { seconds: 0, lessons: 0 };
  }
  stats.dailyHistory[today].seconds += rSec + lSec;
  stats.dailyHistory[today].lessons += update.lessonsCompletedDelta ?? 0;

  await saveStats(stats);
  return stats;
}

// Backup & Restore
export async function exportBackup(): Promise<BackupPayload> {
  const [lessonProgress, savedVocab, mistakes, notebook, bookmarks, stats] =
    await Promise.all([
      getAllLessonProgress(),
      getAllSavedVocab(),
      getAllMistakes(),
      getAllNotebookEntries(),
      getAllBookmarks(),
      getStats(),
    ]);

  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    settings: getSettings(),
    lessonProgress,
    savedVocab,
    mistakes,
    notebook,
    bookmarks,
    stats,
  };
}

export async function importBackup(payload: BackupPayload): Promise<void> {
  if (!payload || typeof payload.version !== 'number') {
    throw new Error('Invalid backup file format.');
  }

  await Promise.all([
    clearStore(STORES.LESSON_PROGRESS),
    clearStore(STORES.SAVED_VOCAB),
    clearStore(STORES.MISTAKES),
    clearStore(STORES.NOTEBOOK),
    clearStore(STORES.BOOKMARKS),
  ]);

  if (payload.settings) {
    saveSettings(payload.settings);
  }

  for (const item of payload.lessonProgress ?? []) {
    await saveLessonProgress(item);
  }
  for (const item of payload.savedVocab ?? []) {
    await saveVocabItem(item);
  }
  for (const item of payload.mistakes ?? []) {
    await saveMistake(item);
  }
  for (const item of payload.notebook ?? []) {
    await saveNotebookEntry(item);
  }
  for (const item of payload.bookmarks ?? []) {
    await saveBookmark(item);
  }
  if (payload.stats) {
    await saveStats(payload.stats);
  }
}

export async function resetAllLearningData(): Promise<void> {
  await Promise.all([
    clearStore(STORES.LESSON_PROGRESS),
    clearStore(STORES.SAVED_VOCAB),
    clearStore(STORES.MISTAKES),
    clearStore(STORES.NOTEBOOK),
    clearStore(STORES.BOOKMARKS),
    clearStore(STORES.META),
  ]);
}
