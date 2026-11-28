import React, { useMemo, useState } from 'react';
import {
  Award,
  Check,
  Flame,
  Plus,
  RotateCw,
  Star,
  Trash2,
  Volume2,
} from 'lucide-react';
import { LessonReviewModal } from '../components/LessonReviewModal';
import { SkillRadarChart } from '../components/SkillRadarChart';
import { useApp } from '../context/useApp';
import { CEFR_LEVELS } from '../data/curriculumMeta';
import { PLACEMENT_MODE_META } from '../data/placementTest';
import { isVocabDue } from '../services/srs';
import { speechService } from '../services/tts';
import type { CEFRLevel, Lesson } from '../types';

export type ProgressSubTab = 'overview' | 'vocab' | 'mistakes' | 'notebook';

interface ProgressPageProps {
  initialSubTab?: ProgressSubTab;
  onOpenLesson: (lesson: Lesson) => void;
}

export const ProgressPage: React.FC<ProgressPageProps> = ({
  initialSubTab = 'overview',
  onOpenLesson,
}) => {
  const {
    settings,
    lessons,
    progressMap,
    savedVocab,
    toggleFavoriteVocab,
    reviewVocab,
    removeSavedVocab,
    mistakes,
    toggleResolveMistake,
    removeMistake,
    notebook,
    upsertNotebook,
    removeNotebook,
    stats,
  } = useApp();

  const [subTab, setSubTab] = useState<ProgressSubTab>(initialSubTab);
  const [vocabFilter, setVocabFilter] = useState<'all' | 'fav' | 'due'>('all');
  const [srsSessionActive, setSrsSessionActive] = useState(false);
  const [srsShowBack, setSrsShowBack] = useState(false);
  const [reviewLesson, setReviewLesson] = useState<Lesson | null>(null);
  const [nowMs] = useState(() => Date.now());

  // Notebook form state
  const [noteTitle, setNoteTitle] = useState('');
  const [noteEn, setNoteEn] = useState('');
  const [noteTh, setNoteTh] = useState('');
  const [noteMemo, setNoteMemo] = useState('');
  const [noteLevel, setNoteLevel] = useState<CEFRLevel>(settings.currentLevel);

  const completedCount = useMemo(
    () =>
      lessons.filter((l) => {
        const st = progressMap[l.id]?.status;
        return st === 'completed' || st === 'mastered';
      }).length,
    [lessons, progressMap]
  );

  const masteredCount = useMemo(
    () =>
      lessons.filter((l) => progressMap[l.id]?.status === 'mastered').length,
    [lessons, progressMap]
  );

  const reviewQueue = useMemo(
    () =>
      lessons.filter((l) => {
        const prog = progressMap[l.id];
        if (!prog) return false;
        if (prog.status === 'completed' || prog.status === 'in_progress') {
          return true;
        }
        if (prog.status === 'mastered' && prog.nextReviewAt) {
          return new Date(prog.nextReviewAt).getTime() <= nowMs;
        }
        return false;
      }),
    [lessons, progressMap, nowMs]
  );

  const dueVocab = useMemo(
    () => savedVocab.filter((v) => isVocabDue(v)),
    [savedVocab]
  );

  const filteredVocab = useMemo(() => {
    if (vocabFilter === 'fav') return savedVocab.filter((v) => v.favorite);
    if (vocabFilter === 'due') return dueVocab;
    return savedVocab;
  }, [savedVocab, dueVocab, vocabFilter]);

  const quizAccuracy =
    stats.totalQuizzesTaken > 0
      ? Math.round((stats.totalQuizCorrect / stats.totalQuizzesTaken) * 100)
      : 0;

  const readingMin = Math.round(stats.readingSeconds / 60);
  const listeningMin = Math.round(stats.listeningSeconds / 60);

  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteEn.trim()) return;
    await upsertNotebook({
      title: noteTitle.trim() || 'Personal Note',
      sentenceEn: noteEn.trim(),
      translationTh: noteTh.trim(),
      note: noteMemo.trim(),
      level: noteLevel,
    });
    setNoteTitle('');
    setNoteEn('');
    setNoteTh('');
    setNoteMemo('');
  };

  const currentSrsCard = dueVocab[0];

  return (
    <div className="space-y-5 pb-8">
      <div>
        <h1 className="type-display text-stone-900 dark:text-stone-100">
          Progress & Notebooks
        </h1>
        <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-400 mt-1">
          ติดตามพัฒนาการ ทบทวนคำศัพท์แบบ Spaced Repetition และบันทึกส่วนตัว
        </p>
      </div>

      {/* Sub-navigation */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {(
          [
            { id: 'overview', label: 'Dashboard' },
            { id: 'vocab', label: `Vocab (${savedVocab.length})` },
            {
              id: 'mistakes',
              label: `Mistakes (${mistakes.filter((m) => !m.resolved).length})`,
            },
            { id: 'notebook', label: `Notebook (${notebook.length})` },
          ] as { id: ProgressSubTab; label: string }[]
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap ${
              subTab === t.id
                ? 'bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: OVERVIEW DASHBOARD */}
      {subTab === 'overview' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
              <div className="text-xs text-slate-500">Current Level</div>
              <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
                {settings.currentLevel}
              </div>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
              <div className="text-xs text-slate-500">Daily Streak</div>
              <div className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-1 flex items-center gap-1.5">
                <span>{stats.streakDays} days</span>
                <Flame className="w-5 h-5" />
              </div>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
              <div className="text-xs text-slate-500">Completed / Mastered</div>
              <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
                {completedCount}{' '}
                <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
                  ({masteredCount} mastered)
                </span>
              </div>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
              <div className="text-xs text-slate-500">Quiz Accuracy</div>
              <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
                {quizAccuracy}%
              </div>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
              <div className="text-xs text-slate-500">Reading Time</div>
              <div className="text-xl font-bold text-slate-900 dark:text-white mt-1">
                {readingMin} min
              </div>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
              <div className="text-xs text-slate-500">Listening Time</div>
              <div className="text-xl font-bold text-slate-900 dark:text-white mt-1">
                {listeningMin} min
              </div>
            </div>
          </div>

          {/* Placement Test History */}
          {(settings.placementHistory?.length ?? 0) > 0 && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                  <span>
                    บันทึกผลการประเมินระดับ ({settings.placementHistory?.length ?? 0})
                  </span>
                </h2>
                {settings.estimatedLevel && (
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 text-xs font-bold">
                    ล่าสุด: {settings.estimatedLevel}
                  </span>
                )}
              </div>
              <div className="space-y-2">
                {(settings.placementHistory ?? []).slice(0, 5).map((rec) => (
                  <div
                    key={rec.id}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 space-y-1.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-md bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 font-bold">
                          {rec.estimatedLevel}
                        </span>
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {rec.ieltsEstimate}
                        </span>
                        <span className="text-slate-500">
                          · {PLACEMENT_MODE_META[rec.mode].title}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-500">
                        {new Date(rec.completedAt).toLocaleDateString('th-TH')}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-x-3 gap-y-1 text-slate-600 dark:text-slate-300">
                      <span>
                        คะแนน: {rec.correctCount}/{rec.totalQuestions} (
                        {rec.accuracyPercent}%)
                      </span>
                      <span>Streak: {rec.maxStreak}</span>
                      <span>หลงมั่นใจผิด: {rec.highConfidenceErrors}</span>
                    </div>
                  </div>
                ))}
              </div>
              {settings.placementHistory?.[0]?.categoryBreakdown && (
                <SkillRadarChart
                  categoryBreakdown={
                    settings.placementHistory[0].categoryBreakdown
                  }
                />
              )}
            </div>
          )}

          {/* Review Queue */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Award className="w-4 h-4 text-amber-500" />
                <span>Review Queue ({reviewQueue.length})</span>
              </h2>
              {dueVocab.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setSubTab('vocab');
                    setSrsSessionActive(true);
                  }}
                  className="text-xs font-semibold text-amber-600 dark:text-amber-400 underline"
                >
                  ทบทวนคำศัพท์ {dueVocab.length} คำ
                </button>
              )}
            </div>
            {reviewQueue.length === 0 ? (
              <p className="text-xs text-slate-500">
                ยังไม่มีบทเรียนที่ถึงกำหนดทบทวนในขณะนี้ (เมื่อเรียนจบบทเรียน ระบบจะจัดตารางทบทวนให้อัตโนมัติ)
              </p>
            ) : (
              <div className="space-y-2">
                {reviewQueue.map((lesson) => {
                  const prog = progressMap[lesson.id];
                  const isDue =
                    prog?.nextReviewAt &&
                    new Date(prog.nextReviewAt).getTime() <= nowMs;
                  return (
                    <div
                      key={lesson.id}
                      className="p-3 rounded-xl bg-[#FAF8F4] dark:bg-[#222630] flex items-center justify-between gap-2"
                    >
                      <button
                        type="button"
                        onClick={() => onOpenLesson(lesson)}
                        className="text-left flex-1 min-w-0"
                      >
                        <div className="flex items-center gap-2 text-xs font-semibold text-amber-700 dark:text-amber-400">
                          <span>
                            {lesson.level} · Lesson {lesson.number}
                          </span>
                          {isDue && (
                            <span className="px-1.5 py-0.5 rounded bg-amber-700/12 dark:bg-amber-500/20 text-[10px]">
                              Due Review
                            </span>
                          )}
                        </div>
                        <div className="text-sm font-medium text-stone-900 dark:text-stone-100 truncate">
                          {lesson.title}
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => setReviewLesson(lesson)}
                        className="px-3 py-1.5 rounded-lg bg-stone-900 dark:bg-amber-500 text-white dark:text-amber-950 text-xs font-semibold shrink-0"
                      >
                        ทบทวน
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: VOCABULARY & SPACED REPETITION */}
      {subTab === 'vocab' && (
        <div className="space-y-4">
          {dueVocab.length > 0 && !srsSessionActive && (
            <button
              type="button"
              onClick={() => {
                setSrsSessionActive(true);
                setSrsShowBack(false);
              }}
              className="w-full p-4 rounded-2xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 font-semibold text-sm flex items-center justify-between"
            >
              <span>Spaced Repetition Review ({dueVocab.length} words due)</span>
              <RotateCw className="w-4 h-4" />
            </button>
          )}

          {srsSessionActive && currentSrsCard && (
            <div className="bg-white dark:bg-slate-900 border-2 border-amber-400 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>SRS Flashcard ({dueVocab.length} remaining)</span>
                <button
                  type="button"
                  onClick={() => setSrsSessionActive(false)}
                  className="underline"
                >
                  ปิด
                </button>
              </div>

              <div className="text-center py-4 space-y-2">
                <div className="text-xs uppercase font-semibold text-amber-600 dark:text-amber-400">
                  {currentSrsCard.level}
                </div>
                <div className="text-3xl font-bold text-slate-900 dark:text-white">
                  {currentSrsCard.word}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    speechService.playSingle({
                      id: currentSrsCard.id,
                      text: currentSrsCard.word,
                    })
                  }
                  className="inline-flex items-center gap-1 text-xs text-slate-500 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Listen</span>
                </button>
              </div>

              {!srsShowBack ? (
                <button
                  type="button"
                  onClick={() => setSrsShowBack(true)}
                  className="w-full h-11 rounded-xl bg-slate-900 dark:bg-slate-800 text-white text-sm font-medium"
                >
                  แสดงความหมายและบริบท
                </button>
              ) : (
                <div className="space-y-4">
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 space-y-1.5 text-center">
                    <div className="text-base font-semibold text-slate-900 dark:text-white">
                      {currentSrsCard.meaningTh}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300 reading-serif">
                      "{currentSrsCard.exampleEn}"
                    </div>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {(
                      [
                        { q: 1, label: 'Again', cls: 'bg-rose-100 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300' },
                        { q: 2, label: 'Hard', cls: 'bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300' },
                        { q: 3, label: 'Good', cls: 'bg-sky-100 text-sky-800 dark:bg-sky-950/50 dark:text-sky-300' },
                        { q: 4, label: 'Easy', cls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300' },
                      ] as const
                    ).map((btn) => (
                      <button
                        key={btn.q}
                        type="button"
                        onClick={async () => {
                          await reviewVocab(currentSrsCard.id, btn.q);
                          setSrsShowBack(false);
                        }}
                        className={`h-10 rounded-xl text-xs font-semibold ${btn.cls}`}
                      >
                        {btn.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Filter */}
          <div className="flex gap-1.5">
            {(['all', 'fav', 'due'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setVocabFilter(f)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium capitalize ${
                  vocabFilter === f
                    ? 'bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {f === 'all' ? 'All' : f === 'fav' ? 'Favorites' : 'Due Review'}
              </button>
            ))}
          </div>

          {filteredVocab.length === 0 ? (
            <div className="p-8 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-500">
              ยังไม่มีคำศัพท์ที่บันทึกไว้ แตะคำศัพท์ในบทความเพื่อบันทึกได้เลย
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredVocab.map((v) => (
                <div
                  key={v.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                        {v.level}
                      </span>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                        {v.word}
                      </h3>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          speechService.playSingle({ id: v.id, text: v.word })
                        }
                        className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleFavoriteVocab(v.id)}
                        className="p-2 rounded-lg text-slate-400 hover:text-amber-500"
                      >
                        <Star
                          className={`w-4 h-4 ${
                            v.favorite ? 'fill-amber-500 text-amber-500' : ''
                          }`}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeSavedVocab(v.id)}
                        className="p-2 rounded-lg text-slate-400 hover:text-rose-500"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-200">
                    {v.meaningTh}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 reading-serif">
                    "{v.exampleEn}"
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: MISTAKE NOTEBOOK */}
      {subTab === 'mistakes' && (
        <div className="space-y-3">
          {mistakes.length === 0 ? (
            <div className="p-8 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-500">
              ยังไม่มีประวัติข้อผิดพลาด — เมื่อตอบแบบฝึกหัดผิด ระบบจะบันทึกมาให้ทบทวนที่นี่อัตโนมัติ
            </div>
          ) : (
            [...mistakes]
              .sort((a, b) => {
                if (a.resolved !== b.resolved) return a.resolved ? 1 : -1;
                const aConf = a.confidence === 'confident' ? 0 : 1;
                const bConf = b.confidence === 'confident' ? 0 : 1;
                return aConf - bConf;
              })
              .map((m) => (
              <div
                key={m.id}
                className={`bg-white dark:bg-slate-900 border rounded-2xl p-4 space-y-2 ${
                  m.resolved
                    ? 'border-slate-200 dark:border-slate-800 opacity-60'
                    : m.confidence === 'confident'
                      ? 'border-amber-400 dark:border-amber-600'
                      : 'border-rose-200 dark:border-rose-900/50'
                }`}
              >
                <div className="flex items-center justify-between text-xs text-slate-500 gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <span>{m.lessonTitle}</span>
                    {m.confidence === 'confident' && !m.resolved && (
                      <span className="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 text-[10px] font-bold">
                        High-Confidence Error
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => toggleResolveMistake(m.id)}
                      className={`px-2 py-1 rounded-lg text-[11px] font-medium flex items-center gap-1 ${
                        m.resolved
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                          : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      <Check className="w-3 h-3" />
                      <span>{m.resolved ? 'ทบทวนแล้ว' : 'Mark Resolved'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => removeMistake(m.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-500"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="text-sm font-semibold text-slate-900 dark:text-white">
                  {m.prompt}
                </div>
                <div className="text-xs space-y-0.5">
                  <div className="text-rose-600 dark:text-rose-400">
                    คำตอบของคุณ: {m.userAnswer}
                  </div>
                  <div className="text-emerald-600 dark:text-emerald-400 font-medium">
                    เฉลย: {m.correctAnswer}
                  </div>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {m.explanationTh}
                </p>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 4: PERSONAL NOTEBOOK */}
      {subTab === 'notebook' && (
        <div className="space-y-4">
          <form
            onSubmit={handleSaveNote}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-slate-900 dark:text-white">
                เพิ่มบันทึกภาษาอังกฤษส่วนตัว
              </span>
              <select
                value={noteLevel}
                onChange={(e) => setNoteLevel(e.target.value as CEFRLevel)}
                className="px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
              >
                {CEFR_LEVELS.map((l) => (
                  <option key={l} value={l} className="dark:bg-slate-900">
                    {l}
                  </option>
                ))}
              </select>
            </div>
            <input
              type="text"
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              placeholder="หัวข้อสั้นๆ (เช่น สำนวนที่ชอบ)"
              className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-sm"
            />
            <textarea
              rows={2}
              required
              value={noteEn}
              onChange={(e) => setNoteEn(e.target.value)}
              placeholder="ประโยคภาษาอังกฤษที่ต้องการบันทึกหรือแต่งเอง..."
              className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-sm"
            />
            <input
              type="text"
              value={noteTh}
              onChange={(e) => setNoteTh(e.target.value)}
              placeholder="คำแปลภาษาไทย (ไม่บังคับ)"
              className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-sm"
            />
            <input
              type="text"
              value={noteMemo}
              onChange={(e) => setNoteMemo(e.target.value)}
              placeholder="โน้ตช่วยจำ / บริบทการใช้งาน"
              className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-sm"
            />
            <button
              type="submit"
              className="w-full h-10 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 font-medium text-sm flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>บันทึกลงสมุดโน้ต</span>
            </button>
          </form>

          {notebook.map((n) => (
            <div
              key={n.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-1.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                  {n.level} · {n.title}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      speechService.playSingle({ id: n.id, text: n.sentenceEn })
                    }
                    className="p-1.5 text-slate-400 hover:text-slate-700"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeNotebook(n.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <p className="text-base font-medium text-slate-900 dark:text-white reading-serif">
                {n.sentenceEn}
              </p>
              {n.translationTh && (
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  {n.translationTh}
                </p>
              )}
              {n.note && (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Note: {n.note}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
      {reviewLesson && (
        <LessonReviewModal
          lesson={reviewLesson}
          onClose={() => setReviewLesson(null)}
        />
      )}
    </div>
  );
};
