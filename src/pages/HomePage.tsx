import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Compass,
  Flame,
  Languages,
  Layers,
  NotebookPen,
  Sparkles,
  Target,
} from 'lucide-react';
import { useApp } from '../context/useApp';
import { LEVEL_METADATA } from '../data/curriculumMeta';
import type { Article, Lesson } from '../types';

interface HomePageProps {
  onOpenLesson: (lesson: Lesson) => void;
  onOpenArticle: (article: Article) => void;
  onOpenPlacement: () => void;
  onOpenLexicon: () => void;
  onOpenIpaLab: () => void;
  onNavigateTab: (tab: 'home' | 'learn' | 'reading' | 'progress', subTab?: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  onOpenLesson,
  onOpenArticle,
  onOpenPlacement,
  onOpenLexicon,
  onOpenIpaLab,
  onNavigateTab,
}) => {
  const { settings, lessons, articles, progressMap, stats, mistakes } = useApp();

  const currentLevelInfo = LEVEL_METADATA[settings.currentLevel];

  const levelLessons = useMemo(
    () => lessons.filter((l) => l.level === settings.currentLevel),
    [lessons, settings.currentLevel]
  );

  const completedInLevel = useMemo(
    () =>
      levelLessons.filter((l) => {
        const st = progressMap[l.id]?.status;
        return st === 'completed' || st === 'mastered';
      }).length,
    [levelLessons, progressMap]
  );

  const totalCompletedAll = useMemo(
    () =>
      lessons.filter((l) => {
        const st = progressMap[l.id]?.status;
        return st === 'completed' || st === 'mastered';
      }).length,
    [lessons, progressMap]
  );

  const levelPct =
    levelLessons.length > 0
      ? Math.round((completedInLevel / levelLessons.length) * 100)
      : 0;

  const continueLesson = useMemo(() => {
    const inProg = levelLessons.find(
      (l) => progressMap[l.id]?.status === 'in_progress'
    );
    if (inProg) return inProg;
    const notStarted = levelLessons.find(
      (l) => !progressMap[l.id] || progressMap[l.id].status === 'not_started'
    );
    return notStarted ?? levelLessons[0] ?? lessons[0];
  }, [levelLessons, lessons, progressMap]);

  const dailyArticle = useMemo(() => {
    return (
      articles.find(
        (a) => a.level === settings.currentLevel && a.isDailyFeatured
      ) ??
      articles.find((a) => a.level === settings.currentLevel) ??
      articles[0]
    );
  }, [articles, settings.currentLevel]);

  const totalHours = (
    (stats.readingSeconds + stats.listeningSeconds) /
    3600
  ).toFixed(1);

  const unresolvedMistakes = mistakes.filter((m) => !m.resolved).length;

  const [dayName] = useState(() =>
    new Date().toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase()
  );

  return (
    <div className="space-y-6 pb-8">
      {/* Editorial Header */}
      <div className="space-y-1 pt-1">
        <div className="text-[11px] font-semibold tracking-widest text-slate-400 uppercase">
          {dayName}, YOUR LEARNING JOURNEY
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
          Keep learning.
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          A little progress every day.
        </p>
      </div>

      {/* Current Level Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Your current level
          </span>
          {settings.estimatedLevel && (
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 font-medium">
              Est. {settings.estimatedLevel}
            </span>
          )}
        </div>

        <div className="flex items-baseline justify-between">
          <div className="text-2xl font-bold text-slate-900 dark:text-white">
            {currentLevelInfo.level} {currentLevelInfo.name}
          </div>
          <div className="text-lg font-bold text-amber-600 dark:text-amber-400">
            {levelPct}%
          </div>
        </div>

        <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-slate-900 dark:bg-amber-500 rounded-full transition-all"
            style={{ width: `${levelPct}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>
            {completedInLevel} of {levelLessons.length} lessons completed
          </span>
          <button
            type="button"
            onClick={() => onNavigateTab('learn')}
            className="font-semibold text-slate-800 dark:text-slate-200 hover:underline"
          >
            View A1–C2 →
          </button>
        </div>
      </div>

      {/* Continue Learning Card */}
      {continueLesson && (
        <div className="space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Continue Learning
          </div>
          <button
            type="button"
            onClick={() => onOpenLesson(continueLesson)}
            className="w-full text-left bg-slate-900 dark:bg-slate-800 text-white rounded-2xl p-5 space-y-3 hover:opacity-95 transition-opacity"
          >
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span className="font-semibold">
                {continueLesson.level} · LESSON{' '}
                {String(continueLesson.number).padStart(2, '0')}
              </span>
              <span>{continueLesson.durationMin} MIN</span>
            </div>
            <div>
              <h2 className="text-lg font-bold leading-snug">
                {continueLesson.title}
              </h2>
              <p className="text-xs text-slate-300 mt-1 line-clamp-2">
                {continueLesson.subtitle}
              </p>
            </div>
            <div className="flex items-center justify-between pt-1">
              <span className="text-[11px] px-2.5 py-1 rounded-full bg-white/10 text-slate-200 capitalize">
                {(progressMap[continueLesson.id]?.status ?? 'not_started').replace(
                  '_',
                  ' '
                )}
              </span>
              <span className="text-xs font-semibold text-amber-400 flex items-center gap-1">
                <span>Start Lesson</span>
                <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </button>
        </div>
      )}

      {/* Daily Reading */}
      {dailyArticle && (
        <div className="space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>Daily Reading</span>
          </div>
          <button
            type="button"
            onClick={() => onOpenArticle(dailyArticle)}
            className="w-full text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex items-center justify-between gap-3 hover:border-slate-300 dark:hover:border-slate-700"
          >
            <div className="space-y-1">
              <div className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                {dailyArticle.level} · {dailyArticle.topic} ·{' '}
                {dailyArticle.readingTimeMin} min
              </div>
              <div className="text-base font-bold text-slate-900 dark:text-white reading-serif">
                {dailyArticle.title}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {dailyArticle.titleTh}
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0 text-slate-700 dark:text-slate-200">
              <BookOpen className="w-5 h-5" />
            </div>
          </button>
        </div>
      )}

      {/* Your Activity */}
      <div className="space-y-2">
        <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Your Activity
        </div>
        <div className="grid grid-cols-3 gap-2.5">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5">
            <div className="text-xl font-bold text-slate-900 dark:text-white">
              {totalCompletedAll}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Lessons done
            </div>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5">
            <div className="text-xl font-bold text-slate-900 dark:text-white">
              {totalHours}h
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Learning time
            </div>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5">
            <div className="text-xl font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
              <span>{stats.streakDays}</span>
              <Flame className="w-4 h-4" />
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Day streak
            </div>
          </div>
        </div>
      </div>

      {/* Quick Tools */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={onOpenLexicon}
          className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-left space-y-1 hover:border-amber-400"
        >
          <Layers className="w-4 h-4 text-amber-500" />
          <div className="text-xs font-bold text-slate-900 dark:text-white">
            3D Lexical Matrix
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            4,300+ words · A1→C2 Cline
          </div>
        </button>

        <button
          type="button"
          onClick={onOpenIpaLab}
          className="col-span-2 p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-left flex items-center justify-between hover:border-amber-400"
        >
          <div className="space-y-0.5">
            <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Languages className="w-4 h-4 text-amber-500" />
              <span>IPA & Pronunciation Lab (44 เสียง)</span>
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              สระ 20 เสียง · พยัญชนะ 24 เสียง · Minimal Pairs & Ear Quiz
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400" />
        </button>

        <button
          type="button"
          onClick={onOpenPlacement}
          className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-left space-y-1 hover:border-slate-300"
        >
          <Compass className="w-4 h-4 text-sky-500" />
          <div className="text-xs font-bold text-slate-900 dark:text-white">
            Placement Test
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            Estimated CEFR Level
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('progress', 'mistakes')}
          className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-left space-y-1 hover:border-slate-300"
        >
          <Target className="w-4 h-4 text-rose-500" />
          <div className="text-xs font-bold text-slate-900 dark:text-white">
            Mistakes ({unresolvedMistakes})
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            Review past errors
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('progress', 'notebook')}
          className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-left space-y-1 hover:border-slate-300"
        >
          <NotebookPen className="w-4 h-4 text-emerald-500" />
          <div className="text-xs font-bold text-slate-900 dark:text-white">
            Notebook
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            Personal sentences
          </div>
        </button>
      </div>
    </div>
  );
};
