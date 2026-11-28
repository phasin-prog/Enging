import React, { useEffect, useRef, useState } from 'react';
import { Flame, Play, RotateCcw, Sparkles, Timer, Trophy, X } from 'lucide-react';
import { useApp } from '../context/useApp';
import { loadLexicalMatrices } from '../services/content';
import type { LexicalMatrix } from '../types';

interface LexicalDuelModalProps {
  onClose: () => void;
}

interface DuelQuestion {
  id: string;
  kind: 'nuance_pick' | 'word_family';
  prompt: string;
  hint: string;
  options: string[];
  answer: string;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildDuelDeck(matrices: LexicalMatrix[]): DuelQuestion[] {
  const deck: DuelQuestion[] = [];
  for (const m of shuffle(matrices)) {
    if (m.cline.length >= 3) {
      const sorted = [...m.cline];
      const strongest = sorted[sorted.length - 1];
      const mildest = sorted[0];
      deck.push({
        id: `duel-strong-${m.seed_word}`,
        kind: 'nuance_pick',
        prompt: `ในกลุ่มคำของ "${m.seed_word}" คำใดสื่อระดับความหมายเข้มข้น/ทางการสูงสุด (${strongest.level})?`,
        hint: strongest.nuance_th,
        options: shuffle(sorted.slice(0, 4).map((c) => c.word)),
        answer: strongest.word,
      });
      deck.push({
        id: `duel-mild-${m.seed_word}`,
        kind: 'nuance_pick',
        prompt: `ในกลุ่มคำของ "${m.seed_word}" คำใดเป็นคำพื้นฐานระดับเริ่มต้นที่สุด (${mildest.level})?`,
        hint: mildest.nuance_th,
        options: shuffle(sorted.slice(0, 4).map((c) => c.word)),
        answer: mildest.word,
      });
    }

    for (const node of m.cline) {
      const noun = node.word_family.noun[0];
      const adj = node.word_family.adj[0];
      const adv = node.word_family.adv[0];
      const verb = node.word_family.verb[0];
      const allForms = [noun, verb, adj, adv].filter(Boolean);
      if (allForms.length >= 3 && noun && noun !== node.word) {
        deck.push({
          id: `duel-wf-${node.word}`,
          kind: 'word_family',
          prompt: `คำนาม (Noun) ใน Word Family ของ "${node.word}" คือข้อใด?`,
          hint: `ระดับ ${node.level} · ${node.register}`,
          options: shuffle(Array.from(new Set(allForms)).slice(0, 4)),
          answer: noun,
        });
      }
    }
  }
  return shuffle(deck);
}

export const LexicalDuelModal: React.FC<LexicalDuelModalProps> = ({
  onClose,
}) => {
  const { settings, updateSettings, completeDailyQuestStep } = useApp();
  const [matrices, setMatrices] = useState<LexicalMatrix[]>([]);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'done'>('ready');
  const [deck, setDeck] = useState<DuelQuestion[]>([]);
  const [idx, setIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [feedback, setFeedback] = useState<'hit' | 'miss' | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    loadLexicalMatrices().then(setMatrices);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  const finishGame = (finalScore: number) => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    setPhase('done');
    completeDailyQuestStep('vocabOrLessonDone');
    if (finalScore > (settings.bestDuelScore ?? 0)) {
      updateSettings({ bestDuelScore: finalScore });
    }
  };

  const startGame = () => {
    const built = buildDuelDeck(matrices);
    setDeck(built);
    setIdx(0);
    setTimeLeft(60);
    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setFeedback(null);
    setPhase('playing');
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timerRef.current ?? undefined);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const scoreRef = useRef(score);
  useEffect(() => {
    scoreRef.current = score;
  }, [score]);

  useEffect(() => {
    if (phase === 'playing' && timeLeft === 0) {
      window.setTimeout(() => finishGame(scoreRef.current), 0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, timeLeft]);

  const current = deck[idx % Math.max(1, deck.length)];

  const handleAnswer = (opt: string) => {
    if (!current || phase !== 'playing') return;
    const isHit = opt === current.answer;
    if (isHit) {
      const nextCombo = combo + 1;
      const pts = 10 + Math.min(20, nextCombo * 2);
      const nextScore = score + pts;
      setCombo(nextCombo);
      setMaxCombo((m) => Math.max(m, nextCombo));
      setScore(nextScore);
      setFeedback('hit');
    } else {
      setCombo(0);
      setFeedback('miss');
    }
    window.setTimeout(() => {
      setFeedback(null);
      setIdx((i) => i + 1);
    }, 180);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              60-Second Nuance Sprint
            </span>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Lexical Duel ⚡
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              if (timerRef.current) window.clearInterval(timerRef.current);
              onClose();
            }}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {phase === 'ready' && (
          <div className="space-y-4 text-center py-3">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-100 dark:bg-amber-500/20 flex items-center justify-center text-amber-600 dark:text-amber-400">
              <Sparkles className="w-7 h-7" />
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              ดวลความเร็ว <strong>60 วินาที</strong> จับคู่ Word Family และแยกความเข้มข้นของคำศัพท์ระดับ A1–C2 ยิ่งตอบถูกติดกัน Combo ยิ่งคูณคะแนน!
            </p>
            <div className="text-xs font-semibold text-amber-700 dark:text-amber-400">
              🏆 High Score ปัจจุบัน: {settings.bestDuelScore ?? 0} คะแนน
            </div>
            <button
              type="button"
              disabled={matrices.length === 0}
              onClick={startGame}
              className="w-full h-11 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-40"
            >
              <Play className="w-4 h-4" />
              เริ่มดวล 60 วินาที!
            </button>
          </div>
        )}

        {phase === 'playing' && current && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs font-bold">
              <span
                className={`px-2.5 py-1 rounded-lg flex items-center gap-1 ${
                  timeLeft <= 10
                    ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300 animate-pulse'
                    : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                <Timer className="w-3.5 h-3.5" />
                {timeLeft}s
              </span>
              <span className="flex items-center gap-1 text-orange-600 dark:text-orange-400">
                <Flame className="w-3.5 h-3.5" />
                Combo {combo}x
              </span>
              <span className="text-amber-700 dark:text-amber-400">
                Score: {score}
              </span>
            </div>

            <div
              className={`p-4 rounded-xl border transition-colors ${
                feedback === 'hit'
                  ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-500/10'
                  : feedback === 'miss'
                    ? 'border-rose-400 bg-rose-50 dark:bg-rose-500/10'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50'
              }`}
            >
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                {current.prompt}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                คำใบ้: {current.hint}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {current.options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleAnswer(opt)}
                  className="px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-semibold text-slate-900 dark:text-white transition-colors"
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        )}

        {phase === 'done' && (
          <div className="space-y-4 text-center py-3">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-100 dark:bg-amber-500/20 flex items-center justify-center text-amber-600 dark:text-amber-400">
              <Trophy className="w-7 h-7" />
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-slate-500">
                Time&apos;s Up!
              </div>
              <div className="text-3xl font-bold text-slate-900 dark:text-white mt-1">
                {score} คะแนน
              </div>
              <div className="text-xs text-slate-500 mt-1">
                Max Combo: {maxCombo}x · High Score: {settings.bestDuelScore ?? score}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={startGame}
                className="h-11 rounded-xl border border-slate-200 dark:border-slate-700 font-semibold text-sm flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" />
                เล่นอีกครั้ง
              </button>
              <button
                type="button"
                onClick={onClose}
                className="h-11 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 font-semibold text-sm"
              >
                เสร็จสิ้น
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
