import React, { useCallback, useEffect, useState } from 'react';
import { AppContext } from './useApp';
import { loadAllArticles, loadAllLessons } from '../services/content';
import { createSavedVocab, reviewVocabSRS } from '../services/srs';
import { speechService } from '../services/tts';
import {
  DEFAULT_STATS,
  deleteMistake,
  deleteNotebookEntry,
  deleteVocabItem,
  getAllBookmarks,
  getAllLessonProgress,
  getAllMistakes,
  getAllNotebookEntries,
  getAllSavedVocab,
  getStats,
  recordActivity,
  saveBookmark,
  saveLessonProgress,
  saveMistake,
  saveNotebookEntry,
  saveVocabItem,
} from '../storage/db';
import { applyTheme, getSettings, saveSettings } from '../storage/settings';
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

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<AppSettings>(() => {
    const s = getSettings();
    applyTheme(s.theme);
    speechService.setConfig(s.ttsRate, s.ttsVoiceURI);
    return s;
  });

  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [progressMap, setProgressMap] = useState<Record<string, LessonProgress>>({});
  const [savedVocab, setSavedVocab] = useState<SavedVocab[]>([]);
  const [mistakes, setMistakes] = useState<MistakeEntry[]>([]);
  const [notebook, setNotebook] = useState<NotebookEntry[]>([]);
  const [bookmarks, setBookmarks] = useState<Record<string, ReadingBookmark>>({});
  const [stats, setStats] = useState<ActivityStats>(DEFAULT_STATS);

  const refreshAllData = useCallback(async () => {
    const [progList, vocabList, mistakeList, noteList, bmList, loadedStats] =
      await Promise.all([
        getAllLessonProgress(),
        getAllSavedVocab(),
        getAllMistakes(),
        getAllNotebookEntries(),
        getAllBookmarks(),
        getStats(),
      ]);

    const pMap: Record<string, LessonProgress> = {};
    for (const p of progList) pMap[p.lessonId] = p;
    setProgressMap(pMap);

    setSavedVocab(vocabList.sort((a, b) => b.savedAt.localeCompare(a.savedAt)));
    setMistakes(mistakeList.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
    setNotebook(noteList.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)));

    const bMap: Record<string, ReadingBookmark> = {};
    for (const b of bmList) bMap[b.articleId] = b;
    setBookmarks(bMap);

    setStats(loadedStats);
    const freshSettings = getSettings();
    setSettings(freshSettings);
    applyTheme(freshSettings.theme);
    speechService.setConfig(freshSettings.ttsRate, freshSettings.ttsVoiceURI);
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [allLessons, allArticles] = await Promise.all([
          loadAllLessons(),
          loadAllArticles(),
        ]);
        if (!mounted) return;
        setLessons(allLessons);
        setArticles(allArticles);
        await refreshAllData();
      } catch (err) {
        console.error('Initialization error:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [refreshAllData]);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      if (patch.theme) applyTheme(patch.theme);
      if (patch.ttsRate !== undefined || patch.ttsVoiceURI !== undefined) {
        speechService.setConfig(next.ttsRate, next.ttsVoiceURI);
      }
      return next;
    });
  }, []);

  const setEstimatedLevel = useCallback(
    (level: CEFRLevel) => {
      updateSettings({ estimatedLevel: level, currentLevel: level });
    },
    [updateSettings]
  );

  const savePlacementAttempt = useCallback(
    (record: PlacementAttemptRecord) => {
      setSettings((prev) => {
        const prevHistory = prev.placementHistory ?? [];
        const nextHistory = [record, ...prevHistory].slice(0, 20);
        const nextBestSurvival =
          record.mode === 'survival'
            ? Math.max(prev.bestSurvivalStreak ?? 0, record.correctCount)
            : prev.bestSurvivalStreak;
        const next: AppSettings = {
          ...prev,
          estimatedLevel: record.estimatedLevel,
          currentLevel: record.estimatedLevel,
          placementHistory: nextHistory,
          bestSurvivalStreak: nextBestSurvival,
        };
        saveSettings(next);
        return next;
      });
    },
    []
  );

  const completeDailyQuestStep = useCallback(
    (step: 'warmupDone' | 'readingDone' | 'vocabOrLessonDone') => {
      const today = new Date().toISOString().slice(0, 10);
      setSettings((prev) => {
        const current =
          prev.dailyQuest && prev.dailyQuest.date === today
            ? prev.dailyQuest
            : {
                date: today,
                warmupDone: false,
                readingDone: false,
                vocabOrLessonDone: false,
                rewardClaimed: false,
              };
        if (current[step]) return prev;
        const updated = { ...current, [step]: true };
        const allDone =
          updated.warmupDone &&
          updated.readingDone &&
          updated.vocabOrLessonDone;
        let shields = prev.streakShields ?? 0;
        if (allDone && !updated.rewardClaimed) {
          shields += 1;
          updated.rewardClaimed = true;
        }
        const next: AppSettings = {
          ...prev,
          dailyQuest: updated,
          streakShields: shields,
        };
        saveSettings(next);
        return next;
      });
    },
    []
  );

  const markLevelPassed = useCallback(
    (level: CEFRLevel) => {
      const existing = settings.passedLevels ?? [];
      if (!existing.includes(level)) {
        updateSettings({ passedLevels: [...existing, level] });
      }
    },
    [settings.passedLevels, updateSettings]
  );

  const updateLessonProgress = useCallback(
    async (
      progress: LessonProgress,
      completedDelta = 0,
      quizTaken = 0,
      quizCorrect = 0
    ) => {
      await saveLessonProgress(progress);
      setProgressMap((prev) => ({ ...prev, [progress.lessonId]: progress }));
      if (completedDelta > 0 || quizTaken > 0) {
        const updated = await recordActivity({
          lessonsCompletedDelta: completedDelta,
          quizTakenDelta: quizTaken,
          quizCorrectDelta: quizCorrect,
        });
        setStats(updated);
      }
    },
    []
  );

  const toggleSaveVocab = useCallback(
    async (item: VocabItem): Promise<boolean> => {
      const exists = savedVocab.find((v) => v.id === item.id || v.word.toLowerCase() === item.word.toLowerCase());
      if (exists) {
        await deleteVocabItem(exists.id);
        setSavedVocab((prev) => prev.filter((v) => v.id !== exists.id));
        return false;
      } else {
        const created = createSavedVocab(item);
        await saveVocabItem(created);
        setSavedVocab((prev) => [created, ...prev]);
        return true;
      }
    },
    [savedVocab]
  );

  const toggleFavoriteVocab = useCallback(
    async (id: string) => {
      const target = savedVocab.find((v) => v.id === id);
      if (!target) return;
      const updated = { ...target, favorite: !target.favorite };
      await saveVocabItem(updated);
      setSavedVocab((prev) => prev.map((v) => (v.id === id ? updated : v)));
    },
    [savedVocab]
  );

  const reviewVocab = useCallback(
    async (id: string, quality: 1 | 2 | 3 | 4) => {
      const target = savedVocab.find((v) => v.id === id);
      if (!target) return;
      const updated = reviewVocabSRS(target, quality);
      await saveVocabItem(updated);
      setSavedVocab((prev) => prev.map((v) => (v.id === id ? updated : v)));
    },
    [savedVocab]
  );

  const removeSavedVocab = useCallback(async (id: string) => {
    await deleteVocabItem(id);
    setSavedVocab((prev) => prev.filter((v) => v.id !== id));
  }, []);

  const addMistake = useCallback(
    async (entry: Omit<MistakeEntry, 'id' | 'createdAt' | 'resolved'>) => {
      const item: MistakeEntry = {
        ...entry,
        id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        createdAt: new Date().toISOString(),
        resolved: false,
      };
      await saveMistake(item);
      setMistakes((prev) => [item, ...prev]);
    },
    []
  );

  const toggleResolveMistake = useCallback(
    async (id: string) => {
      const target = mistakes.find((m) => m.id === id);
      if (!target) return;
      const updated = { ...target, resolved: !target.resolved };
      await saveMistake(updated);
      setMistakes((prev) => prev.map((m) => (m.id === id ? updated : m)));
    },
    [mistakes]
  );

  const removeMistake = useCallback(async (id: string) => {
    await deleteMistake(id);
    setMistakes((prev) => prev.filter((m) => m.id !== id));
  }, []);

  const upsertNotebook = useCallback(
    async (
      entry: Omit<NotebookEntry, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }
    ) => {
      const now = new Date().toISOString();
      const existing = entry.id ? notebook.find((n) => n.id === entry.id) : undefined;
      const item: NotebookEntry = {
        id: existing ? existing.id : `note-${Date.now()}`,
        title: entry.title,
        sentenceEn: entry.sentenceEn,
        translationTh: entry.translationTh,
        note: entry.note,
        level: entry.level,
        createdAt: existing ? existing.createdAt : now,
        updatedAt: now,
      };
      await saveNotebookEntry(item);
      setNotebook((prev) => {
        const filtered = prev.filter((n) => n.id !== item.id);
        return [item, ...filtered];
      });
    },
    [notebook]
  );

  const removeNotebook = useCallback(async (id: string) => {
    await deleteNotebookEntry(id);
    setNotebook((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const saveReadingBookmark = useCallback(
    async (articleId: string, paragraphIndex: number, sentenceIndex: number) => {
      const bm: ReadingBookmark = {
        articleId,
        paragraphIndex,
        sentenceIndex,
        updatedAt: new Date().toISOString(),
      };
      await saveBookmark(bm);
      setBookmarks((prev) => ({ ...prev, [articleId]: bm }));
    },
    []
  );

  const logStudyTime = useCallback(async (readingSec: number, listeningSec: number) => {
    if (readingSec <= 0 && listeningSec <= 0) return;
    const updated = await recordActivity({
      readingSeconds: readingSec,
      listeningSeconds: listeningSec,
    });
    setStats(updated);
  }, []);

  return (
    <AppContext.Provider
      value={{
        loading,
        settings,
        updateSettings,
        lessons,
        articles,
        progressMap,
        savedVocab,
        mistakes,
        notebook,
        bookmarks,
        stats,
        updateLessonProgress,
        toggleSaveVocab,
        toggleFavoriteVocab,
        reviewVocab,
        removeSavedVocab,
        addMistake,
        toggleResolveMistake,
        removeMistake,
        upsertNotebook,
        removeNotebook,
        saveReadingBookmark,
        logStudyTime,
        refreshAllData,
        setEstimatedLevel,
        savePlacementAttempt,
        completeDailyQuestStep,
        markLevelPassed,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
