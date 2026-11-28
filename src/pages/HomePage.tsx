import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Brain,
  Compass,
  Flame,
  Languages,
  Layers,
  NotebookPen,
  Sparkles,
  Target,
  Zap,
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
  onOpenWarmup: () => void;
  onOpenDuel: () => void;
  onNavigateTab: (tab: 'home' | 'learn' | 'reading' | 'progress', subTab?: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  onOpenLesson,
  onOpenArticle,
  onOpenPlacement,
  onOpenLexicon,
  onOpenIpaLab,
  onOpenWarmup,
  onOpenDuel,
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
    new Date().toLocaleDateString('en-US', { weekday: 'long' })
  );
  const [today] = useState(() => new Date().toISOString().slice(0, 10));

  return (
    <div className="space-y-6 pb-8">
      {/* Editorial Header */}
      <div className="pt-1 space-y-1">
        <h1 className="type-display text-stone-900 dark:text-stone-100">
          Keep learning.
        </h1>
        <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-400">
          {dayName} · A little progress every day.
        </p>
      </div>

      {/* Current Level Card */}
      <div className="bg-white dark:bg-[#181B22] border border-[#E4DDD0] dark:border-[#2B303C] rounded-2xl p-5 space-y-3 shadow-[0_1px_2px_rgba(24,24,27,0.04)]">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-stone-500 dark:text-stone-400">
            Current Level
          </span>
          {settings.estimatedLevel && (
            <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-amber-700/10 dark:bg-amber-500/20 text-amber-900 dark:text-amber-300 font-semibold">
              Est. {settings.estimatedLevel}
            </span>
          )}
        </div>

        <div className="flex items-baseline justify-between">
          <div className="text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-100">
            {currentLevelInfo.level} · {currentLevelInfo.name}
          </div>
          <div className="text-lg font-bold text-amber-700 dark:text-amber-400 tabular-nums">
            {levelPct}%
          </div>
        </div>

        <div className="w-full h-2 rounded-full bg-[#EFEAE0] dark:bg-[#222630] overflow-hidden">
          <div
            className="h-full bg-stone-900 dark:bg-amber-500 rounded-full transition-all"
            style={{ width: `${levelPct}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400 tabular-nums">
          <span>
            {completedInLevel} of {levelLessons.length} lessons completed
          </span>
          <button
            type="button"
            onClick={() => onNavigateTab('learn')}
            className="font-semibold text-stone-900 dark:text-stone-200 hover:underline"
          >
            View A1–C2 →
          </button>
        </div>
      </div>

      {/* Continue Learning Hero Card */}
      {continueLesson && (
        <section className="space-y-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
            Continue Learning
          </h2>
          <button
            type="button"
            onClick={() => onOpenLesson(continueLesson)}
            className="w-full text-left bg-[#1C1E26] dark:bg-[#222632] border border-stone-800 dark:border-[#343A4A] text-stone-50 rounded-2xl p-5 space-y-3 hover:border-amber-500/70 transition-colors shadow-[0_6px_20px_rgba(24,24,27,0.12)]"
          >
            <div className="flex items-center justify-between text-xs text-stone-300 tabular-nums">
              <span className="font-semibold text-amber-400">
                {continueLesson.level} · LESSON{' '}
                {String(continueLesson.number).padStart(2, '0')}
              </span>
              <span>{continueLesson.durationMin} MIN</span>
            </div>
            <div>
              <div className="text-xl font-bold leading-snug reading-serif">
                {continueLesson.title}
              </div>
              <p className="text-xs text-stone-300 mt-1 line-clamp-2">
                {continueLesson.subtitle}
              </p>
            </div>
            <div className="flex items-center justify-between pt-1">
              <span className="text-[11px] px-2.5 py-1 rounded-full bg-white/10 text-stone-200 capitalize">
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
        </section>
      )}

      {/* Daily Reading */}
      {dailyArticle && (
        <section className="space-y-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>Daily Reading ({articles.length.toLocaleString()} in Library)</span>
          </h2>
          <button
            type="button"
            onClick={() => onOpenArticle(dailyArticle)}
            className="w-full text-left bg-white dark:bg-[#181B22] border border-[#E4DDD0] dark:border-[#2B303C] rounded-2xl p-4 flex items-center justify-between gap-3 hover:border-amber-600/60 transition-colors"
          >
            <div className="space-y-1">
              <div className="text-[11px] font-semibold text-amber-800 dark:text-amber-400">
                {dailyArticle.level} · {dailyArticle.topic} ·{' '}
                {dailyArticle.readingTimeMin} min
              </div>
              <div className="text-base font-bold text-stone-900 dark:text-stone-100 reading-serif">
                {dailyArticle.title}
              </div>
              <div className="text-xs text-stone-500 dark:text-stone-400">
                {dailyArticle.titleTh}
              </div>
            </div>
            <div className="w-11 h-11 rounded-xl bg-[#EFEAE0] dark:bg-[#222630] flex items-center justify-center shrink-0 text-stone-700 dark:text-stone-200">
              <BookOpen className="w-5 h-5" />
            </div>
          </button>
        </section>
      )}

      {/* Activity Strip */}
      <section className="space-y-2">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
          Your Activity
        </h2>
        <div className="grid grid-cols-3 bg-white dark:bg-[#181B22] border border-[#E4DDD0] dark:border-[#2B303C] rounded-2xl divide-x divide-[#E4DDD0] dark:divide-[#2B303C] tabular-nums">
          <div className="p-3.5">
            <div className="text-xl font-bold text-stone-900 dark:text-stone-100">
              {totalCompletedAll}
            </div>
            <div className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">
              Lessons done
            </div>
          </div>
          <div className="p-3.5">
            <div className="text-xl font-bold text-stone-900 dark:text-stone-100">
              {totalHours}h
            </div>
            <div className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">
              Learning time
            </div>
          </div>
          <div className="p-3.5">
            <div className="text-xl font-bold text-amber-700 dark:text-amber-400 flex items-center gap-1">
              <span>{stats.streakDays}</span>
              <Flame className="w-4 h-4" />
            </div>
            <div className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">
              Day streak
            </div>
          </div>
        </div>
      </section>

      {/* Band 9 Readiness Meter & Daily Quest */}
      {(() => {
        const quest =
          settings.dailyQuest && settings.dailyQuest.date === today
            ? settings.dailyQuest
            : {
                date: today,
                warmupDone: false,
                readingDone: false,
                vocabOrLessonDone: false,
                rewardClaimed: false,
              };
        const questDoneCount = [
          quest.warmupDone,
          quest.readingDone,
          quest.vocabOrLessonDone,
        ].filter(Boolean).length;
        const lessonRatio =
          lessons.length > 0 ? totalCompletedAll / lessons.length : 0;
        const estMap: Record<string, number> = {
          A1: 20,
          A2: 35,
          B1: 50,
          B2: 68,
          C1: 84,
          C2: 96,
        };
        const estBase = settings.estimatedLevel
          ? estMap[settings.estimatedLevel] ?? 30
          : 25;
        const band9Pct = Math.min(
          100,
          Math.round(estBase * 0.55 + lessonRatio * 45)
        );
        const estimatedBand = (3.5 + (band9Pct / 100) * 5.5).toFixed(1);

        return (
          <section className="bg-white dark:bg-[#181B22] border border-[#E4DDD0] dark:border-[#2B303C] rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                  Band 9 Readiness Meter
                </div>
                <div className="text-lg font-bold text-stone-900 dark:text-stone-100">
                  ~Band {estimatedBand} / 9.0 ({band9Pct}%)
                </div>
              </div>
              <div className="px-2.5 py-1 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-xs font-bold text-amber-800 dark:text-amber-300">
                🛡️ Streak Shields: {settings.streakShields ?? 0}
              </div>
            </div>
            <div className="w-full h-2 rounded-full bg-stone-100 dark:bg-[#222630] overflow-hidden">
              <div
                className="h-full bg-amber-600 dark:bg-amber-400 rounded-full transition-all"
                style={{ width: `${band9Pct}%` }}
              />
            </div>

            <div className="pt-1 border-t border-[#E4DDD0] dark:border-[#2B303C] space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-stone-700 dark:text-stone-300">
                <span>Daily Quest ({questDoneCount}/3)</span>
                <span className="text-[11px] text-stone-500">
                  ครบ 3 รับ 🛡️ Streak Shield +1
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 text-[11px]">
                <div
                  className={`px-2.5 py-1.5 rounded-lg border ${
                    quest.warmupDone
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300'
                      : 'border-stone-200 dark:border-[#2B303C] text-stone-500'
                  }`}
                >
                  {quest.warmupDone ? '✅' : '⬜'} Brain Warm-up 1 รอบ
                </div>
                <div
                  className={`px-2.5 py-1.5 rounded-lg border ${
                    quest.readingDone
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300'
                      : 'border-stone-200 dark:border-[#2B303C] text-stone-500'
                  }`}
                >
                  {quest.readingDone ? '✅' : '⬜'} อ่าน Reading 1 เรื่อง
                </div>
                <div
                  className={`px-2.5 py-1.5 rounded-lg border ${
                    quest.vocabOrLessonDone
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300'
                      : 'border-stone-200 dark:border-[#2B303C] text-stone-500'
                  }`}
                >
                  {quest.vocabOrLessonDone ? '✅' : '⬜'} Lexical Duel / ศัพท์
                </div>
              </div>
            </div>
          </section>
        );
      })()}

      {/* Study Labs & Notebooks */}
      <section className="space-y-2">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
          Study Labs & Tools
        </h2>
        <div className="bg-white dark:bg-[#181B22] border border-[#E4DDD0] dark:border-[#2B303C] rounded-2xl divide-y divide-[#E4DDD0] dark:divide-[#2B303C] overflow-hidden">
          <button
            type="button"
            onClick={onOpenWarmup}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#FAF8F4] dark:hover:bg-[#1F232C] transition-colors"
          >
            <div className="flex items-center gap-3">
              <Brain className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
              <div>
                <div className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                  Daily Brain Warm-up (5 ข้อ)
                </div>
                <div className="text-xs text-stone-500 dark:text-stone-400">
                  Interleaved Retrieval · สุ่ม 5 ข้อ + Active Typing
                </div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-stone-400 shrink-0" />
          </button>

          <button
            type="button"
            onClick={onOpenDuel}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#FAF8F4] dark:hover:bg-[#1F232C] transition-colors"
          >
            <div className="flex items-center gap-3">
              <Zap className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <div>
                <div className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                  Lexical Duel (60s Nuance Sprint)
                </div>
                <div className="text-xs text-stone-500 dark:text-stone-400">
                  มินิเกมจับเวลา 60 วิ · High Score: {settings.bestDuelScore ?? 0}
                </div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-stone-400 shrink-0" />
          </button>

          <button
            type="button"
            onClick={onOpenLexicon}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#FAF8F4] dark:hover:bg-[#1F232C] transition-colors"
          >
            <div className="flex items-center gap-3">
              <Layers className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
              <div>
                <div className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                  3D Lexical Matrix & PDF Corpus
                </div>
                <div className="text-xs text-stone-500 dark:text-stone-400">
                  4,377 คำศัพท์ · A1→C2 Cline · การผันกริยา V1–V3 · รากศัพท์
                </div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-stone-400 shrink-0" />
          </button>

          <button
            type="button"
            onClick={onOpenIpaLab}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#FAF8F4] dark:hover:bg-[#1F232C] transition-colors"
          >
            <div className="flex items-center gap-3">
              <Languages className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
              <div>
                <div className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                  IPA & Pronunciation Lab (44 เสียง)
                </div>
                <div className="text-xs text-stone-500 dark:text-stone-400">
                  สระ 20 เสียง · พยัญชนะ 24 เสียง · Minimal Pairs & Ear Quiz
                </div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-stone-400 shrink-0" />
          </button>

          <button
            type="button"
            onClick={onOpenPlacement}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#FAF8F4] dark:hover:bg-[#1F232C] transition-colors"
          >
            <div className="flex items-center gap-3">
              <Compass className="w-4 h-4 text-sky-700 dark:text-sky-400 shrink-0" />
              <div>
                <div className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                  Placement Test
                </div>
                <div className="text-xs text-stone-500 dark:text-stone-400">
                  ประเมินระดับ 48 ข้อสุดโหด (สุ่มไม่บอก Target + บันทึกผล)
                </div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-stone-400 shrink-0" />
          </button>

          <div className="grid grid-cols-2 divide-x divide-[#E4DDD0] dark:divide-[#2B303C]">
            <button
              type="button"
              onClick={() => onNavigateTab('progress', 'mistakes')}
              className="px-4 py-3.5 flex items-center gap-2.5 text-left hover:bg-[#FAF8F4] dark:hover:bg-[#1F232C] transition-colors"
            >
              <Target className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
              <div>
                <div className="text-xs font-semibold text-stone-900 dark:text-stone-100">
                  Mistakes ({unresolvedMistakes})
                </div>
                <div className="text-[11px] text-stone-500 dark:text-stone-400">
                  ทบทวนข้อผิดพลาด
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigateTab('progress', 'notebook')}
              className="px-4 py-3.5 flex items-center gap-2.5 text-left hover:bg-[#FAF8F4] dark:hover:bg-[#1F232C] transition-colors"
            >
              <NotebookPen className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
              <div>
                <div className="text-xs font-semibold text-stone-900 dark:text-stone-100">
                  Notebook
                </div>
                <div className="text-[11px] text-stone-500 dark:text-stone-400">
                  สมุดบันทึกส่วนตัว
                </div>
              </div>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
