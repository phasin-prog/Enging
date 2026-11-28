import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Eye,
  Flame,
  Heart,
  History,
  Play,
  ShieldAlert,
  Snowflake,
  Sparkles,
  Target,
  Volume2,
  X,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/useApp';
import { CEFR_LEVELS, LEVEL_METADATA } from '../data/curriculumMeta';
import {
  buildCategoryDrill,
  buildPlacementExam,
  evaluatePlacementResult,
  pickAdaptiveQuestion,
  PLACEMENT_CATEGORY_META,
  PLACEMENT_MODE_META,
  type PlacementAnswerEntry,
  type PlacementQuestion,
} from '../data/placementTest';
import { speechService } from '../services/tts';
import type {
  CEFRLevel,
  PlacementAttemptRecord,
  PlacementCategory,
  PlacementMode,
} from '../types';
import { SkillRadarChart } from './SkillRadarChart';

interface PlacementTestModalProps {
  onClose: () => void;
}

type ModalPhase = 'select' | 'testing' | 'result';
type SelectTab = 'modes' | 'history';

const MAX_LIFELINES = 3;
const MAX_FREEZES = 2;
const SURVIVAL_HEARTS = 3;
const TOTAL_EXAM_QUESTIONS = 48;

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function formatDateTh(iso: string): string {
  try {
    return new Date(iso).toLocaleString('th-TH', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return iso;
  }
}

export const PlacementTestModal: React.FC<PlacementTestModalProps> = ({
  onClose,
}) => {
  const { settings, savePlacementAttempt, addMistake } = useApp();
  const history = settings.placementHistory ?? [];

  const [phase, setPhase] = useState<ModalPhase>('select');
  const [selectTab, setSelectTab] = useState<SelectTab>('modes');
  const [selectedMode, setSelectedMode] = useState<PlacementMode>('standard');
  const [audioTrapEnabled, setAudioTrapEnabled] = useState(false);
  const [isDrillRun, setIsDrillRun] = useState(false);
  const [drillCategory, setDrillCategory] = useState<PlacementCategory | null>(
    null
  );

  // Active exam state
  const [examQuestions, setExamQuestions] = useState<PlacementQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState('');
  const [confidence, setConfidence] = useState<'confident' | 'guess'>('confident');
  const [answers, setAnswers] = useState<Record<string, PlacementAnswerEntry>>({});
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [speedBonuses, setSpeedBonuses] = useState(0);
  const [lifelinesLeft, setLifelinesLeft] = useState(MAX_LIFELINES);
  const [freezesLeft, setFreezesLeft] = useState(MAX_FREEZES);
  const [freezeSecLeft, setFreezeSecLeft] = useState(0);
  const [eliminatedByQ, setEliminatedByQ] = useState<Record<string, string[]>>({});
  const [timeLeftSec, setTimeLeftSec] = useState<number | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [heartsLeft, setHeartsLeft] = useState(SURVIVAL_HEARTS);
  const [promptRevealed, setPromptRevealed] = useState(false);

  // Adaptive Boss state
  const [adaptiveLevel, setAdaptiveLevel] = useState<CEFRLevel>('B1');
  const [adaptiveStreak, setAdaptiveStreak] = useState(0);

  // Result state
  const [latestRecord, setLatestRecord] = useState<PlacementAttemptRecord | null>(
    null
  );
  const [showReview, setShowReview] = useState(false);
  const [mistakesExported, setMistakesExported] = useState(false);

  const startedAtRef = useRef<number>(0);
  const questionStartRef = useRef<number>(0);
  const current = examQuestions[index];
  const modeMeta = PLACEMENT_MODE_META[selectedMode];

  const startExam = (mode: PlacementMode) => {
    setIsDrillRun(false);
    setDrillCategory(null);
    setSelectedMode(mode);

    let initialQuestions: PlacementQuestion[];
    if (mode === 'adaptive') {
      const first = pickAdaptiveQuestion('B1', new Set());
      initialQuestions = first ? [first] : buildPlacementExam('standard');
      setAdaptiveLevel('B1');
      setAdaptiveStreak(0);
    } else {
      initialQuestions = buildPlacementExam(mode);
    }

    setExamQuestions(initialQuestions);
    setIndex(0);
    setSelectedOption('');
    setConfidence('confident');
    setAnswers({});
    setStreak(0);
    setMaxStreak(0);
    setSpeedBonuses(0);
    setLifelinesLeft(MAX_LIFELINES);
    setFreezesLeft(MAX_FREEZES);
    setFreezeSecLeft(0);
    setEliminatedByQ({});
    setElapsedSec(0);
    setHeartsLeft(SURVIVAL_HEARTS);
    setPromptRevealed(!audioTrapEnabled);
    setLatestRecord(null);
    setShowReview(false);
    setMistakesExported(false);
    const now = Date.now();
    startedAtRef.current = now;
    questionStartRef.current = now;
    setTimeLeftSec(PLACEMENT_MODE_META[mode].timeLimitSec);
    setPhase('testing');
  };

  const startWeaknessDrill = (category: PlacementCategory) => {
    const drillQuestions = buildCategoryDrill(category, 10);
    setIsDrillRun(true);
    setDrillCategory(category);
    setExamQuestions(drillQuestions);
    setIndex(0);
    setSelectedOption('');
    setConfidence('confident');
    setAnswers({});
    setStreak(0);
    setMaxStreak(0);
    setSpeedBonuses(0);
    setLifelinesLeft(1);
    setFreezesLeft(0);
    setFreezeSecLeft(0);
    setEliminatedByQ({});
    setElapsedSec(0);
    setPromptRevealed(true);
    setLatestRecord(null);
    setShowReview(false);
    setMistakesExported(false);
    const now = Date.now();
    startedAtRef.current = now;
    questionStartRef.current = now;
    setTimeLeftSec(null);
    setPhase('testing');
  };

  const finishExam = useCallback(
    (
      finalQuestions: PlacementQuestion[],
      finalAnswers: Record<string, PlacementAnswerEntry>,
      finalMaxStreak: number
    ) => {
      const totalDuration = Math.max(
        1,
        Math.round((Date.now() - startedAtRef.current) / 1000)
      );
      const record = evaluatePlacementResult(
        finalQuestions,
        finalAnswers,
        selectedMode,
        totalDuration,
        finalMaxStreak,
        MAX_LIFELINES - lifelinesLeft
      );
      if (!isDrillRun) {
        savePlacementAttempt(record);
      }
      setLatestRecord(record);
      setPhase('result');
    },
    [isDrillRun, lifelinesLeft, savePlacementAttempt, selectedMode]
  );

  const commitAnswer = useCallback(
    (chosen: string, timedOut = false) => {
      if (!current) return;
      speechService.stop();
      const isCorrect = !timedOut && chosen === current.answer;
      const responseSec = (Date.now() - questionStartRef.current) / 1000;
      if (isCorrect && responseSec <= 5) {
        setSpeedBonuses((b) => b + 1);
      }

      const nextEntry: PlacementAnswerEntry = {
        questionId: current.id,
        selected: chosen,
        isCorrect,
        confidence,
        timedOut,
      };
      const nextAnswers = { ...answers, [current.id]: nextEntry };
      const nextStreak = isCorrect ? streak + 1 : 0;
      const nextMaxStreak = Math.max(maxStreak, nextStreak);

      setAnswers(nextAnswers);
      setStreak(nextStreak);
      setMaxStreak(nextMaxStreak);
      setSelectedOption('');
      setConfidence('confident');
      setFreezeSecLeft(0);

      // Sudden Death Survival check
      if (!isDrillRun && selectedMode === 'survival' && !isCorrect) {
        const nextHearts = heartsLeft - 1;
        setHeartsLeft(nextHearts);
        if (nextHearts <= 0) {
          finishExam(examQuestions.slice(0, index + 1), nextAnswers, nextMaxStreak);
          return;
        }
      }

      const targetTotal = isDrillRun
        ? examQuestions.length
        : selectedMode === 'adaptive'
          ? TOTAL_EXAM_QUESTIONS
          : examQuestions.length;

      if (index + 1 >= targetTotal) {
        finishExam(examQuestions, nextAnswers, nextMaxStreak);
        return;
      }

      // Adaptive Boss Mode next question selection
      if (!isDrillRun && selectedMode === 'adaptive') {
        const currentLvlIdx = CEFR_LEVELS.indexOf(adaptiveLevel);
        let nextLvl = adaptiveLevel;
        let nextAdStreak = adaptiveStreak;
        if (isCorrect) {
          nextAdStreak += 1;
          if (nextAdStreak >= 2 && currentLvlIdx < CEFR_LEVELS.length - 1) {
            nextLvl = CEFR_LEVELS[currentLvlIdx + 1];
            nextAdStreak = 0;
          }
        } else {
          nextAdStreak = 0;
          if (currentLvlIdx > 0) {
            nextLvl = CEFR_LEVELS[currentLvlIdx - 1];
          }
        }
        setAdaptiveLevel(nextLvl);
        setAdaptiveStreak(nextAdStreak);
        const usedIds = new Set(examQuestions.map((q) => q.id));
        const nextQ = pickAdaptiveQuestion(nextLvl, usedIds);
        if (nextQ) {
          setExamQuestions((prev) => [...prev, nextQ]);
        } else {
          finishExam(examQuestions, nextAnswers, nextMaxStreak);
          return;
        }
      }

      setIndex((i) => i + 1);
      setPromptRevealed(!audioTrapEnabled);
      questionStartRef.current = Date.now();
      setTimeLeftSec(
        isDrillRun ? null : PLACEMENT_MODE_META[selectedMode].timeLimitSec
      );
    },
    [
      adaptiveLevel,
      adaptiveStreak,
      answers,
      audioTrapEnabled,
      confidence,
      current,
      examQuestions,
      finishExam,
      heartsLeft,
      index,
      isDrillRun,
      maxStreak,
      selectedMode,
      streak,
    ]
  );

  const commitAnswerRef = useRef(commitAnswer);
  useEffect(() => {
    commitAnswerRef.current = commitAnswer;
  }, [commitAnswer]);

  // Elapsed timer + per-question countdown + freeze countdown
  useEffect(() => {
    if (phase !== 'testing') return;
    const timer = window.setInterval(() => {
      setElapsedSec(Math.round((Date.now() - startedAtRef.current) / 1000));
      setFreezeSecLeft((f) => {
        if (f > 0) return f - 1;
        setTimeLeftSec((prev) => {
          if (prev === null) return null;
          if (prev <= 1) {
            window.setTimeout(() => commitAnswerRef.current('', true), 0);
            return 0;
          }
          return prev - 1;
        });
        return 0;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  // Keyboard shortcuts: 1-4 select option, Enter submits
  useEffect(() => {
    if (phase !== 'testing' || !current) return;
    const eliminated = eliminatedByQ[current.id] ?? [];
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '1' && e.key <= '4') {
        const opt = current.options[Number(e.key) - 1];
        if (opt && !eliminated.includes(opt)) {
          setSelectedOption(opt);
        }
      } else if (e.key === 'Enter' && selectedOption) {
        e.preventDefault();
        commitAnswer(selectedOption, false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, current, eliminatedByQ, selectedOption, commitAnswer]);

  const handleUseLifeline = () => {
    if (!current || lifelinesLeft <= 0 || eliminatedByQ[current.id]) return;
    const wrongOptions = current.options.filter((o) => o !== current.answer);
    const toEliminate = wrongOptions.slice(0, 2);
    setEliminatedByQ((prev) => ({ ...prev, [current.id]: toEliminate }));
    if (toEliminate.includes(selectedOption)) {
      setSelectedOption('');
    }
    setLifelinesLeft((n) => n - 1);
  };

  const handleUseFreeze = () => {
    if (freezesLeft <= 0 || timeLeftSec === null || freezeSecLeft > 0) return;
    setFreezesLeft((n) => n - 1);
    setFreezeSecLeft(10);
  };

  const handleExportMistakes = async () => {
    if (mistakesExported) return;
    const wrongQuestions = examQuestions.filter(
      (q) => answers[q.id] && !answers[q.id].isCorrect
    );
    for (const q of wrongQuestions) {
      const ans = answers[q.id];
      await addMistake({
        lessonId: `placement-${selectedMode}`,
        lessonTitle: `Placement Test (${PLACEMENT_MODE_META[selectedMode].title})`,
        exerciseId: q.id,
        prompt: q.prompt,
        userAnswer: ans.selected || '(หมดเวลา/ไม่ตอบ)',
        correctAnswer: q.answer,
        explanationTh: `[${q.targetLevel}] ${q.explanationTh}`,
        confidence: ans.confidence,
      });
    }
    setMistakesExported(true);
  };

  const eliminatedForCurrent = useMemo(
    () => (current ? eliminatedByQ[current.id] ?? [] : []),
    [current, eliminatedByQ]
  );

  const wrongCount = useMemo(
    () =>
      examQuestions.filter((q) => answers[q.id] && !answers[q.id].isCorrect)
        .length,
    [answers, examQuestions]
  );

  const totalDisplayCount = isDrillRun
    ? examQuestions.length
    : selectedMode === 'adaptive'
      ? TOTAL_EXAM_QUESTIONS
      : examQuestions.length;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-6 space-y-4 shadow-2xl max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              {isDrillRun && drillCategory
                ? `Weakness Drill · ${PLACEMENT_CATEGORY_META[drillCategory].labelTh}`
                : 'Blind Diagnostic · 48 Questions'}
            </span>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              ประเมินระดับเริ่มต้น (Estimated Level)
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              speechService.stop();
              onClose();
            }}
            aria-label="ปิดหน้าต่าง"
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* PHASE 1: SELECT MODE & HISTORY */}
        {phase === 'select' && (
          <div className="space-y-4">
            <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
              <button
                type="button"
                onClick={() => setSelectTab('modes')}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                  selectTab === 'modes'
                    ? 'bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Target className="w-3.5 h-3.5" />
                เลือกโหมดประเมิน (48 ข้อ)
              </button>
              <button
                type="button"
                onClick={() => setSelectTab('history')}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                  selectTab === 'history'
                    ? 'bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <History className="w-3.5 h-3.5" />
                ประวัติผลประเมิน ({history.length})
              </button>
            </div>

            {selectTab === 'modes' ? (
              <div className="space-y-3">
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-xs text-amber-900 dark:text-amber-200 space-y-1">
                  <div className="font-semibold flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    กติกา Blind Random 48 ข้อ + High Scores
                  </div>
                  <p>
                    สุ่มข้อสอบจากคลัง 72 ข้อและสลับช้อยส์ใหม่ทุกครั้ง โดย
                    <strong>ไม่บอก Target Level ระหว่างสอบ</strong>
                    {(settings.bestSurvivalStreak ?? 0) > 0 && (
                      <span className="ml-1 font-bold">
                        · สถิติ Survival สูงสุด: {settings.bestSurvivalStreak} ข้อ
                      </span>
                    )}
                  </p>
                </div>

                {/* Audio Trap Modifier */}
                <label className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 cursor-pointer">
                  <div className="flex items-center gap-2.5">
                    <Volume2 className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        เปิดโหมดกับดักฟังเสียง (Audio Listening Trap)
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        ซ่อนข้อความโจทย์ภาษาอังกฤษไว้ ให้กดฟังเสียง TTS ก่อนตอบ (กดเปิดอ่านทีหลังได้)
                      </div>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={audioTrapEnabled}
                    onChange={(e) => setAudioTrapEnabled(e.target.checked)}
                    className="w-4 h-4 accent-amber-500"
                  />
                </label>

                <div className="space-y-2 max-h-[38vh] overflow-y-auto pr-1">
                  {(Object.keys(PLACEMENT_MODE_META) as PlacementMode[]).map(
                    (modeKey) => {
                      const info = PLACEMENT_MODE_META[modeKey];
                      const active = selectedMode === modeKey;
                      return (
                        <button
                          key={modeKey}
                          type="button"
                          onClick={() => setSelectedMode(modeKey)}
                          className={`w-full text-left p-3.5 rounded-xl border transition-all ${
                            active
                              ? 'border-slate-900 bg-slate-50 dark:border-amber-500 dark:bg-amber-500/10'
                              : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="font-bold text-sm text-slate-900 dark:text-white">
                              {info.title}
                            </div>
                            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                              {info.badge}
                            </span>
                          </div>
                          <div className="text-xs font-medium text-amber-700 dark:text-amber-400 mt-0.5">
                            {info.subtitle}
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                            {info.description}
                          </p>
                        </button>
                      );
                    }
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                  <span className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800">
                    ⚡ 50/50 ×3
                  </span>
                  <span className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800">
                    ❄️ Time Freeze ×2
                  </span>
                  <span className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800">
                    🎯 Confidence Bet
                  </span>
                  <span className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800">
                    ⚡ Speed Bonus ≤5s
                  </span>
                  <span className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800">
                    ⌨️ ปุ่ม 1–4 & Enter
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => startExam(selectedMode)}
                  className="w-full h-12 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 hover:opacity-95 transition-opacity"
                >
                  <Play className="w-4 h-4" />
                  เริ่มประเมิน ({modeMeta.title})
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {history.length === 0 ? (
                  <div className="p-6 text-center rounded-xl bg-slate-50 dark:bg-slate-800/50 text-sm text-slate-500 dark:text-slate-400">
                    ยังไม่มีประวัติการประเมิน ลองทำแบบทดสอบ 48 ข้อครั้งแรกเพื่อบันทึกสถิติได้เลย
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-[55vh] overflow-y-auto pr-1">
                    {history.map((item) => (
                      <div
                        key={item.id}
                        className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-lg bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-bold">
                              {item.estimatedLevel}
                            </span>
                            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                              {item.ieltsEstimate}
                            </span>
                          </div>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400">
                            {formatDateTh(item.completedAt)}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
                          <span>โหมด: {PLACEMENT_MODE_META[item.mode].title}</span>
                          <span>
                            คะแนน: {item.correctCount}/{item.totalQuestions} (
                            {item.accuracyPercent}%)
                          </span>
                          <span>Streak สูงสุด: {item.maxStreak}</span>
                          <span>เวลา: {formatDuration(item.durationSeconds)}</span>
                        </div>
                        <div className="grid grid-cols-6 gap-1 pt-1">
                          {CEFR_LEVELS.map((lvl) => {
                            const b = item.levelBreakdown[lvl];
                            const pct =
                              b && b.total > 0
                                ? Math.round((b.correct / b.total) * 100)
                                : 0;
                            return (
                              <div
                                key={lvl}
                                className="text-center p-1 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                              >
                                <div className="text-[10px] font-bold text-slate-500">
                                  {lvl}
                                </div>
                                <div className="text-[11px] font-semibold text-slate-900 dark:text-white">
                                  {b ? `${b.correct}/${b.total}` : '-'}
                                </div>
                                <div className="text-[9px] text-amber-600 dark:text-amber-400">
                                  {pct}%
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* PHASE 2: TESTING (BLIND - NO TARGET LEVEL SHOWN) */}
        {phase === 'testing' && current && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 font-semibold text-slate-700 dark:text-slate-200">
                  {PLACEMENT_CATEGORY_META[current.category].labelTh}
                </span>
                {streak >= 2 && (
                  <span className="px-2 py-1 rounded-lg bg-orange-100 dark:bg-orange-500/20 text-orange-700 dark:text-orange-300 font-bold flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5" />
                    {streak}x
                  </span>
                )}
                {!isDrillRun && selectedMode === 'survival' && (
                  <span className="px-2 py-1 rounded-lg bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300 font-bold flex items-center gap-1">
                    {Array.from({ length: SURVIVAL_HEARTS }).map((_, hIdx) => (
                      <Heart
                        key={hIdx}
                        className={`w-3.5 h-3.5 ${
                          hIdx < heartsLeft ? 'fill-rose-500 text-rose-500' : 'opacity-25'
                        }`}
                      />
                    ))}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400 font-medium">
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {formatDuration(elapsedSec)}
                </span>
                <span className="font-bold text-slate-900 dark:text-white">
                  ข้อ {index + 1} / {totalDisplayCount}
                </span>
              </div>
            </div>

            {/* Overall Progress Bar */}
            <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-amber-500 transition-all duration-300"
                style={{
                  width: `${Math.round(((index + 1) / totalDisplayCount) * 100)}%`,
                }}
              />
            </div>

            {/* Timed Mode Countdown Bar */}
            {timeLeftSec !== null && modeMeta.timeLimitSec && (
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] font-semibold">
                  <span className="text-slate-500">
                    {freezeSecLeft > 0
                      ? `❄️ หยุดเวลาชั่วคราว (${freezeSecLeft}s)`
                      : 'เวลาที่เหลือของข้อนี้'}
                  </span>
                  <span
                    className={
                      freezeSecLeft > 0
                        ? 'text-sky-600 dark:text-sky-400'
                        : timeLeftSec <= 7
                          ? 'text-rose-600 dark:text-rose-400 animate-pulse'
                          : 'text-amber-600 dark:text-amber-400'
                    }
                  >
                    {timeLeftSec}s
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 ${
                      freezeSecLeft > 0
                        ? 'bg-sky-500'
                        : timeLeftSec <= 7
                          ? 'bg-rose-500'
                          : 'bg-emerald-500'
                    }`}
                    style={{
                      width: `${Math.round(
                        (timeLeftSec / modeMeta.timeLimitSec) * 100
                      )}%`,
                    }}
                  />
                </div>
              </div>
            )}

            {/* Question Prompt (supports Audio Listening Trap) */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() =>
                    speechService.playSingle({
                      id: current.id,
                      text: current.prompt.replace('___', 'blank'),
                    })
                  }
                  className="px-2.5 py-1 rounded-lg bg-sky-100 dark:bg-sky-500/20 text-sky-800 dark:text-sky-300 text-xs font-semibold flex items-center gap-1.5"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  ฟังเสียงโจทย์ (TTS)
                </button>
                {!promptRevealed && (
                  <button
                    type="button"
                    onClick={() => setPromptRevealed(true)}
                    className="px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    เปิดอ่านข้อความ
                  </button>
                )}
              </div>

              {promptRevealed ? (
                <p className="text-base font-semibold text-slate-900 dark:text-white leading-relaxed">
                  {current.prompt}
                </p>
              ) : (
                <p className="text-sm italic text-slate-500 dark:text-slate-400">
                  🔊 โหมดกับดักฟังเสียง: กด &ldquo;ฟังเสียงโจทย์&rdquo; แล้วเลือกคำตอบ (หรือกด &ldquo;เปิดอ่านข้อความ&rdquo; หากต้องการดูประโยค)
                </p>
              )}
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {current.promptTh}
              </p>
            </div>

            {/* Options */}
            <div className="space-y-2">
              {current.options.map((opt, optIdx) => {
                const isEliminated = eliminatedForCurrent.includes(opt);
                const isChosen = selectedOption === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={isEliminated}
                    onClick={() => setSelectedOption(opt)}
                    className={`w-full text-left px-4 py-3 rounded-xl border text-sm font-medium transition-colors flex items-center gap-3 ${
                      isEliminated
                        ? 'opacity-30 line-through border-slate-200 dark:border-slate-800 cursor-not-allowed'
                        : isChosen
                          ? 'border-slate-900 bg-slate-900 text-white dark:border-amber-500 dark:bg-amber-500/20 dark:text-amber-200'
                          : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="w-6 h-6 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold flex items-center justify-center shrink-0">
                      {optIdx + 1}
                    </span>
                    <span className="flex-1">{opt}</span>
                  </button>
                );
              })}
            </div>

            {/* Mechanics Toolbar: 50/50 Lifeline + Time Freeze + Confidence Bet */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={lifelinesLeft <= 0 || Boolean(eliminatedByQ[current.id])}
                  onClick={handleUseLifeline}
                  className="px-2.5 py-1.5 rounded-lg border border-amber-300 dark:border-amber-500/40 bg-amber-50 dark:bg-amber-500/10 text-amber-800 dark:text-amber-300 text-xs font-semibold flex items-center gap-1 disabled:opacity-40"
                >
                  <Zap className="w-3.5 h-3.5" />
                  50/50 ({lifelinesLeft})
                </button>
                {timeLeftSec !== null && (
                  <button
                    type="button"
                    disabled={freezesLeft <= 0 || freezeSecLeft > 0}
                    onClick={handleUseFreeze}
                    className="px-2.5 py-1.5 rounded-lg border border-sky-300 dark:border-sky-500/40 bg-sky-50 dark:bg-sky-500/10 text-sky-800 dark:text-sky-300 text-xs font-semibold flex items-center gap-1 disabled:opacity-40"
                  >
                    <Snowflake className="w-3.5 h-3.5" />
                    Freeze ({freezesLeft})
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg text-xs">
                <button
                  type="button"
                  onClick={() => setConfidence('confident')}
                  className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${
                    confidence === 'confident'
                      ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-xs'
                      : 'text-slate-500'
                  }`}
                >
                  มั่นใจ
                </button>
                <button
                  type="button"
                  onClick={() => setConfidence('guess')}
                  className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${
                    confidence === 'guess'
                      ? 'bg-white dark:bg-slate-900 text-amber-700 dark:text-amber-400 shadow-xs'
                      : 'text-slate-500'
                  }`}
                >
                  เดา / ไม่แน่ใจ
                </button>
              </div>
            </div>

            <button
              type="button"
              disabled={!selectedOption}
              onClick={() => commitAnswer(selectedOption, false)}
              className="w-full h-11 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 font-semibold text-sm disabled:opacity-40"
            >
              {index + 1 >= totalDisplayCount
                ? 'ส่งคำตอบสุดท้าย & ดูผลระดับ'
                : 'ยืนยันคำตอบ & ข้อถัดไป'}
            </button>
          </div>
        )}

        {/* PHASE 3: RESULT REVEAL + RADAR + BREAKDOWN + REVIEW */}
        {phase === 'result' && latestRecord && (
          <div className="space-y-4">
            <div className="text-center space-y-2 py-2">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-100 dark:bg-amber-500/20 flex items-center justify-center text-amber-600 dark:text-amber-400">
                <Award className="w-7 h-7" />
              </div>
              <div className="text-xs uppercase tracking-wider text-slate-500">
                {isDrillRun
                  ? 'ผลซ่อมจุดอ่อนเฉพาะทาง (10 ข้อ)'
                  : 'ผลประเมินระดับปัจจุบันของคุณ (Saved to History)'}
              </div>
              <div className="text-3xl font-bold text-slate-900 dark:text-white">
                {isDrillRun
                  ? `${latestRecord.correctCount}/${latestRecord.totalQuestions} (${latestRecord.accuracyPercent}%)`
                  : `${latestRecord.estimatedLevel} — ${LEVEL_METADATA[latestRecord.estimatedLevel].name}`}
              </div>
              {!isDrillRun && (
                <>
                  <div className="inline-block px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-amber-700 dark:text-amber-400">
                    {latestRecord.ieltsEstimate}
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    {LEVEL_METADATA[latestRecord.estimatedLevel].thaiDesc}
                  </p>
                </>
              )}
            </div>

            {/* Summary Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-center">
                <div className="text-xs text-slate-500">คะแนนรวม</div>
                <div className="text-lg font-bold text-slate-900 dark:text-white">
                  {latestRecord.correctCount}/{latestRecord.totalQuestions}
                </div>
                <div className="text-[11px] text-amber-600 dark:text-amber-400">
                  {latestRecord.accuracyPercent}%
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-center">
                <div className="text-xs text-slate-500">Streak / Speed</div>
                <div className="text-lg font-bold text-slate-900 dark:text-white">
                  {latestRecord.maxStreak}x
                </div>
                <div className="text-[11px] text-emerald-600 dark:text-emerald-400">
                  ⚡ Fast: {speedBonuses} ข้อ
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-center">
                <div className="text-xs text-slate-500">หลงมั่นใจผิด</div>
                <div className="text-lg font-bold text-rose-600 dark:text-rose-400">
                  {latestRecord.highConfidenceErrors}
                </div>
                <div className="text-[11px] text-slate-500">High-Conf Err</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-center">
                <div className="text-xs text-slate-500">เวลาที่ใช้</div>
                <div className="text-lg font-bold text-slate-900 dark:text-white">
                  {formatDuration(latestRecord.durationSeconds)}
                </div>
                <div className="text-[11px] text-slate-500">
                  50/50: {latestRecord.lifelinesUsed}
                </div>
              </div>
            </div>

            {/* Export Mistakes CTA */}
            {wrongCount > 0 && (
              <button
                type="button"
                disabled={mistakesExported}
                onClick={handleExportMistakes}
                className="w-full py-2.5 px-4 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <ShieldAlert className="w-4 h-4" />
                {mistakesExported
                  ? `ส่งข้อที่ผิด ${wrongCount} ข้อเข้าคลัง Mistakes เรียบร้อยแล้ว`
                  : `ส่งข้อที่ผิด (${wrongCount} ข้อ) เข้าคลัง Mistakes & Warm-up ทันที`}
              </button>
            )}

            {/* Skill Radar + Weakest Link 10-Q Drill */}
            {!isDrillRun && (
              <SkillRadarChart
                categoryBreakdown={latestRecord.categoryBreakdown}
                onDrillCategory={startWeaknessDrill}
              />
            )}

            {/* CEFR A1-C2 Mastery Breakdown */}
            {!isDrillRun && (
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2.5">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  ตอนนี้คุณอยู่จุดไหน (คะแนนแยกตามระดับ A1–C2)
                </div>
                <div className="space-y-2">
                  {CEFR_LEVELS.map((lvl) => {
                    const b = latestRecord.levelBreakdown[lvl];
                    const pct =
                      b.total > 0 ? Math.round((b.correct / b.total) * 100) : 0;
                    return (
                      <div key={lvl} className="space-y-1">
                        <div className="flex justify-between text-xs font-medium">
                          <span className="font-bold text-slate-800 dark:text-slate-200">
                            {lvl} — {LEVEL_METADATA[lvl].name}
                          </span>
                          <span className="text-slate-600 dark:text-slate-400">
                            {b.correct}/{b.total} ({pct}%)
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              pct >= 63
                                ? 'bg-emerald-500'
                                : pct >= 40
                                  ? 'bg-amber-500'
                                  : 'bg-rose-500'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Toggle Full Review */}
            <button
              type="button"
              onClick={() => setShowReview((v) => !v)}
              className="w-full py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <span>
                ดูเฉลยละเอียดและ Target Level จริง ({examQuestions.length} ข้อ)
              </span>
              {showReview ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>

            {showReview && (
              <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                {examQuestions.map((q, qIdx) => {
                  const ans = answers[q.id];
                  if (!ans) return null;
                  const ok = Boolean(ans.isCorrect);
                  return (
                    <div
                      key={q.id}
                      className={`p-3 rounded-xl border text-xs space-y-1 ${
                        ok
                          ? 'border-emerald-200 bg-emerald-50/50 dark:border-emerald-500/30 dark:bg-emerald-500/5'
                          : 'border-rose-200 bg-rose-50/50 dark:border-rose-500/30 dark:bg-rose-500/5'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-slate-700 dark:text-slate-200">
                          ข้อ {qIdx + 1} · Target: {q.targetLevel} ·{' '}
                          {PLACEMENT_CATEGORY_META[q.category].labelTh}
                        </span>
                        <span
                          className={`font-bold ${
                            ok
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {ok ? 'ถูก' : ans.timedOut ? 'หมดเวลา' : 'ผิด'}
                          {!ok && ans.confidence === 'confident' && (
                            <span className="ml-1 inline-flex items-center gap-0.5">
                              <ShieldAlert className="w-3 h-3" /> มั่นใจผิด
                            </span>
                          )}
                        </span>
                      </div>
                      <div className="font-medium text-slate-900 dark:text-white">
                        {q.prompt}
                      </div>
                      {!ok && (
                        <div className="text-rose-700 dark:text-rose-300">
                          ที่เลือก: {ans.selected || '(ไม่ได้ตอบ)'}
                        </div>
                      )}
                      <div className="text-emerald-700 dark:text-emerald-300 font-semibold">
                        คำตอบที่ถูก: {q.answer}
                      </div>
                      <div className="text-slate-600 dark:text-slate-400">
                        {q.explanationTh}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {!isDrillRun && (
              <div className="flex items-center justify-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  อัปเดตระดับเริ่มต้นเป็น {latestRecord.estimatedLevel} และบันทึกผลเข้าประวัติแล้ว
                </span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setPhase('select')}
                className="h-11 rounded-xl border border-slate-200 dark:border-slate-700 font-semibold text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                ดูประวัติ / สอบใหม่
              </button>
              <button
                type="button"
                onClick={onClose}
                className="h-11 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 font-semibold text-sm"
              >
                เริ่มเรียนเลย
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
