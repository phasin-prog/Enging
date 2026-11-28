import React, { useEffect, useState } from 'react';
import { Brain, CheckCircle2, Shuffle, X, XCircle } from 'lucide-react';
import { useApp } from '../context/useApp';
import { loadLexicalMatrices } from '../services/content';
import { isVocabDue } from '../services/srs';
import type { LexicalMatrix } from '../types';

interface WarmupQuestion {
  id: string;
  sourceLabel: string;
  inputType?: 'choice' | 'typing';
  prompt: string;
  promptTh?: string;
  options: string[];
  answer: string;
  explanationTh: string;
}

interface DailyWarmupModalProps {
  onClose: () => void;
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const DailyWarmupModal: React.FC<DailyWarmupModalProps> = ({
  onClose,
}) => {
  const { lessons, mistakes, savedVocab, completeDailyQuestStep } = useApp();
  const [matrices, setMatrices] = useState<LexicalMatrix[]>([]);
  const [deck, setDeck] = useState<WarmupQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState('');
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const buildRandomDeck = (matrixList: LexicalMatrix[]): WarmupQuestion[] => {
    const candidates: WarmupQuestion[] = [];

    // 1. Unresolved mistakes (shuffled, prioritizing High-Confidence Errors)
    const unresolved = shuffleArray(mistakes.filter((m) => !m.resolved)).sort(
      (a, b) =>
        a.confidence === 'confident' ? -1 : b.confidence === 'confident' ? 1 : 0
    );

    for (const m of unresolved.slice(0, 2)) {
      const distractors = lessons
        .flatMap((l) => [...l.comprehension, ...l.practice])
        .find((ex) => ex.id === m.exerciseId)?.options;

      if (distractors && distractors.length >= 2) {
        candidates.push({
          id: `wm-m-${m.id}`,
          sourceLabel:
            m.confidence === 'confident'
              ? 'High-Confidence Error'
              : 'Mistake Review',
          prompt: m.prompt,
          options: shuffleArray(distractors),
          answer: m.correctAnswer,
          explanationTh: m.explanationTh,
        });
      }
    }

    // 2. Due / saved SRS vocab (shuffled)
    const duePool = shuffleArray(savedVocab.filter((v) => isVocabDue(v)));
    const vocabPool = duePool.length > 0 ? duePool : shuffleArray(savedVocab);
    for (const v of vocabPool.slice(0, 2)) {
      const otherMeanings = shuffleArray(
        savedVocab.filter((x) => x.id !== v.id).map((x) => x.meaningTh)
      ).slice(0, 3);
      const fallback = ['ความกลัว', 'ความสับสน', 'ความเร่งรีบ'];
      const opts = shuffleArray([v.meaningTh, ...otherMeanings, ...fallback].slice(0, 4));
      candidates.push({
        id: `wm-v-${v.id}`,
        sourceLabel: `SRS Vocab (${v.level})`,
        prompt: `What is the meaning of "${v.word}"?`,
        promptTh: v.exampleEn,
        options: opts,
        answer: v.meaningTh,
        explanationTh: `${v.word} = ${v.meaningTh}`,
      });
    }

    // 3. Random Lexical Matrix Nuance Cline questions
    const matrixQuestions: WarmupQuestion[] = [];
    for (const m of matrixList) {
      for (const c of m.cline) {
        const regex = new RegExp(`\\b${c.word}\\b`, 'i');
        if (regex.test(c.context_example)) {
          const opts = m.cline.map((x) => x.word).slice(0, 4);
          if (!opts.includes(c.word)) opts[0] = c.word;
          matrixQuestions.push({
            id: `wm-lex-${m.seed_word}-${c.word}`,
            sourceLabel: `Lexical Cline (${c.level})`,
            prompt: c.context_example.replace(regex, '_____'),
            promptTh: `Hint: ${c.nuance_th}`,
            options: shuffleArray(opts),
            answer: c.word,
            explanationTh: `${c.word} (${c.register}): ${c.nuance_th}`,
          });
        }
      }
    }

    // 4. All lesson MCQs across A1–C2 (shuffled)
    const lessonPool = shuffleArray(
      lessons.flatMap((l) =>
        [...l.comprehension, ...l.practice]
          .filter((ex) => ex.options && ex.options.length >= 2 && ex.type !== 'sentence_order')
          .map((ex) => ({
            id: `wm-l-${ex.id}`,
            sourceLabel: `${l.level} · Lesson ${l.number}`,
            prompt: ex.prompt,
            promptTh: ex.promptTh,
            options: shuffleArray(ex.options!),
            answer: ex.answer,
            explanationTh: ex.explanationTh,
          }))
      )
    );

    const mixedExtras = shuffleArray([
      ...shuffleArray(matrixQuestions)
        .slice(0, 3)
        .map((q) => ({ ...q, inputType: 'typing' as const, sourceLabel: `${q.sourceLabel} · Active Typing` })),
      ...shuffleArray(matrixQuestions).slice(3, 6),
      ...lessonPool.slice(0, 12),
    ]);

    for (const q of mixedExtras) {
      if (candidates.length >= 5) break;
      if (!candidates.some((x) => x.prompt === q.prompt)) {
        candidates.push(q);
      }
    }

    return shuffleArray(candidates.slice(0, 5));
  };

  useEffect(() => {
    let active = true;
    loadLexicalMatrices().then((m) => {
      if (!active) return;
      setMatrices(m);
      setDeck(buildRandomDeck(m));
    });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleReshuffle = () => {
    setDeck(buildRandomDeck(matrices));
    setIndex(0);
    setSelected('');
    setChecked(false);
    setScore(0);
    setDone(false);
  };

  const current = deck[index];

  const handleCheck = () => {
    if (!selected.trim() || !current) return;
    setChecked(true);
    if (selected.trim().toLowerCase() === current.answer.trim().toLowerCase()) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (index + 1 >= deck.length) {
      completeDailyQuestStep('warmupDone');
      setDone(true);
    } else {
      setIndex((i) => i + 1);
      setSelected('');
      setChecked(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-white dark:bg-[#181B22] border border-[#E4DDD0] dark:border-[#2B303C] rounded-2xl p-5 sm:p-6 space-y-5 shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-amber-700 dark:text-amber-400" />
            <div>
              <h2 className="text-base font-bold text-stone-900 dark:text-stone-100">
                Interleaved Daily Brain Warm-up
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                สุ่มสลับหัวข้อ 5 ข้อจากคลังทั้งหมด (A1–C2, Matrix, SRS, Mistakes)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-stone-400 hover:text-stone-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {deck.length === 0 ? (
          <div className="py-8 text-center text-sm text-stone-500">
            กำลังสุ่มโจทย์ Warm-up...
          </div>
        ) : !done && current ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-stone-500">
              <span className="px-2.5 py-0.5 rounded bg-[#EFEAE0] dark:bg-[#222630] font-semibold text-stone-700 dark:text-stone-200">
                {current.sourceLabel}
              </span>
              <span>
                {index + 1} / {deck.length}
              </span>
            </div>

            <div className="space-y-1">
              <p className="text-base font-semibold text-stone-900 dark:text-stone-100">
                {current.prompt}
              </p>
              {current.promptTh && (
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  {current.promptTh}
                </p>
              )}
            </div>

            {current.inputType === 'typing' ? (
              <div className="space-y-2">
                <input
                  type="text"
                  disabled={checked}
                  value={selected}
                  onChange={(e) => setSelected(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && selected.trim() && !checked) {
                      handleCheck();
                    }
                  }}
                  placeholder={`พิมพ์คำศัพท์ที่หายไป (ขึ้นต้นด้วย "${current.answer.slice(0, 2)}...")`}
                  className="w-full px-4 py-3 rounded-xl border border-[#E4DDD0] dark:border-[#2B303C] bg-white dark:bg-[#101217] text-sm font-medium text-stone-900 dark:text-stone-100 focus:outline-none focus:border-amber-500"
                />
                {!checked && (
                  <p className="text-[11px] text-stone-500 dark:text-stone-400">
                    Active Recall Typing: พิมพ์คำศัพท์ที่ถูกต้องลงในช่อง (ขึ้นต้นด้วย {current.answer.slice(0, 2)}..., {current.answer.length} ตัวอักษร)
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-2">
                {current.options.map((opt) => {
                  const isSel = selected === opt;
                  let cls =
                    'border-[#E4DDD0] dark:border-[#2B303C] hover:bg-[#FAF8F4] dark:hover:bg-[#222630]';
                  if (checked) {
                    if (opt === current.answer) {
                      cls =
                        'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200';
                    } else if (isSel) {
                      cls =
                        'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200';
                    }
                  } else if (isSel) {
                    cls =
                      'border-stone-900 bg-stone-900 text-white dark:border-amber-500 dark:bg-amber-500/20 dark:text-amber-200';
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={checked}
                      onClick={() => setSelected(opt)}
                      className={`w-full text-left px-4 py-3 rounded-xl border text-sm font-medium transition-colors ${cls}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            )}

            {checked && (
              <div className="p-3.5 rounded-xl bg-[#FAF8F4] dark:bg-[#222630] text-xs space-y-1">
                <div className="flex items-center gap-1.5 font-semibold">
                  {selected.trim().toLowerCase() ===
                  current.answer.trim().toLowerCase() ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      <span className="text-emerald-700 dark:text-emerald-300">
                        ถูกต้อง!
                      </span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 text-rose-500" />
                      <span className="text-rose-700 dark:text-rose-300">
                        เฉลย: {current.answer}
                      </span>
                    </>
                  )}
                </div>
                <p className="text-stone-600 dark:text-stone-300">
                  {current.explanationTh}
                </p>
              </div>
            )}

            {!checked ? (
              <button
                type="button"
                disabled={!selected}
                onClick={handleCheck}
                className="w-full h-11 rounded-xl bg-stone-900 dark:bg-amber-500 text-white dark:text-amber-950 font-semibold text-sm disabled:opacity-40"
              >
                ตรวจคำตอบ
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNext}
                className="w-full h-11 rounded-xl bg-stone-900 dark:bg-amber-500 text-white dark:text-amber-950 font-semibold text-sm"
              >
                {index + 1 >= deck.length ? 'ดูสรุป Warm-up' : 'ข้อถัดไป'}
              </button>
            )}
          </div>
        ) : (
          <div className="text-center space-y-4 py-3">
            <div className="text-3xl font-bold text-stone-900 dark:text-stone-100">
              {score} / {deck.length}
            </div>
            <p className="text-sm text-stone-600 dark:text-stone-300">
              สมองของคุณพร้อมรับเนื้อหาใหม่แล้ว — Retrieval Practice ช่วยเสริมความจำระยะยาว!
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleReshuffle}
                className="h-11 rounded-xl border border-[#E4DDD0] dark:border-[#2B303C] font-semibold text-sm flex items-center justify-center gap-1.5 text-stone-800 dark:text-stone-200"
              >
                <Shuffle className="w-4 h-4" />
                <span>สุ่มชุดใหม่</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="h-11 rounded-xl bg-stone-900 dark:bg-amber-500 text-white dark:text-amber-950 font-semibold text-sm"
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
