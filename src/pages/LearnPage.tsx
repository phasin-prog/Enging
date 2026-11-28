import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Circle, ClipboardCheck, Clock } from 'lucide-react';
import { LevelAssessmentModal } from '../components/LevelAssessmentModal';
import { useApp } from '../context/useApp';
import { CEFR_LEVELS, LEVEL_METADATA } from '../data/curriculumMeta';
import type { CEFRLevel, Lesson, LessonStatus } from '../types';

interface LearnPageProps {
  onOpenLesson: (lesson: Lesson) => void;
}

const STATUS_BADGE: Record<
  LessonStatus,
  { label: string; cls: string }
> = {
  not_started: {
    label: 'Not Started',
    cls: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400',
  },
  in_progress: {
    label: 'In Progress',
    cls: 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300',
  },
  completed: {
    label: 'Completed',
    cls: 'bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300',
  },
  mastered: {
    label: 'Mastered',
    cls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300',
  },
};

export const LearnPage: React.FC<LearnPageProps> = ({ onOpenLesson }) => {
  const { settings, updateSettings, lessons, progressMap } = useApp();
  const [selectedLevel, setSelectedLevel] = useState<CEFRLevel>(
    settings.currentLevel
  );
  const [showAssessment, setShowAssessment] = useState(false);

  const isLevelPassed = (settings.passedLevels ?? []).includes(selectedLevel);

  const info = LEVEL_METADATA[selectedLevel];
  const levelLessons = useMemo(
    () =>
      lessons
        .filter((l) => l.level === selectedLevel)
        .sort((a, b) => a.number - b.number),
    [lessons, selectedLevel]
  );

  const handleSelectLevel = (lvl: CEFRLevel) => {
    setSelectedLevel(lvl);
    updateSettings({ currentLevel: lvl });
  };

  return (
    <div className="space-y-5 pb-8">
      <div>
        <h1 className="type-display text-stone-900 dark:text-stone-100">
          Curriculum A1–C2
        </h1>
        <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-400 mt-1">
          เลือกพัฒนาตามระดับความสามารถ พร้อมระบบ Difficulty Progression
        </p>
      </div>

      {/* Level Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {CEFR_LEVELS.map((lvl) => {
          const active = lvl === selectedLevel;
          return (
            <button
              key={lvl}
              type="button"
              onClick={() => handleSelectLevel(lvl)}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors whitespace-nowrap ${
                active
                  ? 'bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {lvl}
            </button>
          );
        })}
      </div>

      {/* Level Overview Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
            {info.level} · {info.name}
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
            {info.thaiDesc}
          </h2>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {info.pillars.map((p) => (
            <span
              key={p}
              className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
            >
              {p}
            </span>
          ))}
        </div>
      </div>

      {/* Level Final Assessment Card */}
      <button
        type="button"
        onClick={() => setShowAssessment(true)}
        className={`w-full text-left rounded-2xl p-4 border flex items-center justify-between gap-3 transition-colors ${
          isLevelPassed
            ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800'
            : 'bg-amber-50/70 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800/60 hover:border-amber-400'
        }`}
      >
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              isLevelPassed
                ? 'bg-emerald-500 text-white'
                : 'bg-amber-500 text-slate-950'
            }`}
          >
            <ClipboardCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">
              {selectedLevel} Final Assessment
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-300">
              {isLevelPassed
                ? 'ผ่านเกณฑ์แล้ว (Certified ✓) — กดเพื่อทำซ้ำได้'
                : 'แบบทดสอบวัดความเข้าใจประจำระดับ (เกณฑ์ผ่าน ≥ 80%)'}
            </div>
          </div>
        </div>
        <span className="text-xs font-semibold text-amber-700 dark:text-amber-300 shrink-0">
          {isLevelPassed ? 'Retake' : 'Start →'}
        </span>
      </button>

      {/* Lessons List */}
      <div className="space-y-3">
        {levelLessons.map((lesson) => {
          const prog = progressMap[lesson.id];
          const status: LessonStatus = prog?.status ?? 'not_started';
          const badge = STATUS_BADGE[status];

          return (
            <button
              key={lesson.id}
              type="button"
              onClick={() => onOpenLesson(lesson)}
              className="w-full text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-2.5 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {status === 'mastered' ? (
                    <Award className="w-4 h-4 text-emerald-500" />
                  ) : status === 'completed' ? (
                    <CheckCircle2 className="w-4 h-4 text-sky-500" />
                  ) : (
                    <Circle className="w-4 h-4 text-slate-300 dark:text-slate-600" />
                  )}
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    LESSON {String(lesson.number).padStart(2, '0')} ·{' '}
                    {lesson.category.toUpperCase()}
                  </span>
                </div>
                <span
                  className={`text-[11px] px-2.5 py-0.5 rounded-full font-medium ${badge.cls}`}
                >
                  {badge.label}
                </span>
              </div>

              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {lesson.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {lesson.titleTh}
                </p>
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {lesson.durationMin} min · 6 steps
                </span>
                <span>
                  Complexity {lesson.difficulty.structureComplexity}/5
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {showAssessment && (
        <LevelAssessmentModal
          level={selectedLevel}
          onClose={() => setShowAssessment(false)}
        />
      )}
    </div>
  );
};
