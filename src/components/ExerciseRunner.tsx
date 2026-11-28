import React, { useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { useApp } from '../context/useApp';
import type { Exercise } from '../types';

interface ExerciseRunnerProps {
  lessonId: string;
  lessonTitle: string;
  exercises: Exercise[];
  onComplete: (correctCount: number, totalCount: number) => void;
}

const TYPE_LABEL: Record<Exercise['type'], string> = {
  multiple_choice: 'Multiple Choice',
  fill_blank: 'Fill in the Blank',
  sentence_order: 'Sentence Ordering',
  translation: 'Translation',
  comprehension: 'Reading Comprehension',
  writing: 'Writing Practice',
};

export const ExerciseRunner: React.FC<ExerciseRunnerProps> = ({
  lessonId,
  lessonTitle,
  exercises,
  onComplete,
}) => {
  const { addMistake } = useApp();

  const [index, setIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string>('');
  const [orderedTokens, setOrderedTokens] = useState<string[]>([]);
  const [dragPayload, setDragPayload] = useState<{
    from: 'bank' | 'slot';
    token: string;
    index?: number;
  } | null>(null);
  const [dragOverSlot, setDragOverSlot] = useState(false);
  const [textInput, setTextInput] = useState('');
  const [checked, setChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [confidence, setConfidence] = useState<'guess' | 'familiar' | 'confident'>('familiar');
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);

  if (exercises.length === 0) {
    return (
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-3">
        <p className="text-sm text-slate-500">ไม่มีแบบฝึกหัดในส่วนนี้</p>
        <button
          type="button"
          onClick={() => onComplete(0, 0)}
          className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-sm font-medium"
        >
          ดำเนินการต่อ
        </button>
      </div>
    );
  }

  const current = exercises[index];

  const getUserAnswer = (): string => {
    if (current.type === 'sentence_order') {
      return orderedTokens.join(' ').trim();
    }
    if (current.type === 'translation' || current.type === 'writing') {
      return textInput.trim();
    }
    return selectedOption;
  };

  const handleCheck = async () => {
    const userAns = getUserAnswer();
    if (!userAns) return;

    const normalize = (s: string) =>
      s.trim().replace(/\s+/g, ' ').toLowerCase();

    const accepted = [
      current.answer,
      ...(current.acceptedAnswers ?? []),
    ].map(normalize);

    const ok = accepted.includes(normalize(userAns));
    setIsCorrect(ok);
    setChecked(true);

    if (ok) {
      setCorrectCount((prev) => prev + 1);
    } else {
      await addMistake({
        lessonId,
        lessonTitle,
        exerciseId: current.id,
        prompt: current.prompt,
        userAnswer: userAns,
        correctAnswer: current.answer,
        explanationTh: current.explanationTh,
        confidence,
      });
    }
  };

  const handleNext = () => {
    if (index + 1 >= exercises.length) {
      setFinished(true);
      onComplete(correctCount, exercises.length);
    } else {
      setIndex((i) => i + 1);
      setSelectedOption('');
      setOrderedTokens([]);
      setTextInput('');
      setChecked(false);
      setIsCorrect(false);
      setConfidence('familiar');
    }
  };

  if (finished) {
    const pct = Math.round((correctCount / exercises.length) * 100);
    return (
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-3">
        <div className="text-3xl font-bold text-slate-900 dark:text-white">
          {correctCount} / {exercises.length}
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          ความแม่นยำ {pct}% {pct >= 80 ? '— ยอดเยี่ยมมาก!' : '— ลองทบทวนข้อที่ผิดใน Mistake Notebook ได้'}
        </p>
      </div>
    );
  }

  const remainingOrderTokens =
    current.type === 'sentence_order' && current.options
      ? current.options.filter((tok) => {
          const totalCount = current.options!.filter((x) => x === tok).length;
          const usedCount = orderedTokens.filter((x) => x === tok).length;
          return usedCount < totalCount;
        })
      : [];

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-5">
      {/* Progress */}
      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 font-medium text-slate-700 dark:text-slate-300">
          {TYPE_LABEL[current.type]}
        </span>
        <span>
          ข้อที่ {index + 1} / {exercises.length}
        </span>
      </div>

      {/* Prompt */}
      <div className="space-y-1.5">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white leading-snug">
          {current.prompt}
        </h3>
        {current.promptTh && (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {current.promptTh}
          </p>
        )}
        {current.hint && !checked && (
          <p className="text-xs text-amber-600 dark:text-amber-400">
            Hint: {current.hint}
          </p>
        )}
      </div>

      {/* Input Area by Type */}
      {(current.type === 'multiple_choice' ||
        current.type === 'fill_blank' ||
        current.type === 'comprehension') &&
        current.options && (
          <div className="space-y-2.5">
            {current.options.map((opt) => {
              const isSelected = selectedOption === opt;
              let btnStyle =
                'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800';
              if (checked) {
                if (opt === current.answer) {
                  btnStyle =
                    'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200';
                } else if (isSelected && !isCorrect) {
                  btnStyle =
                    'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200';
                }
              } else if (isSelected) {
                btnStyle =
                  'border-slate-900 bg-slate-900 text-white dark:border-amber-500 dark:bg-amber-500/20 dark:text-amber-200';
              }

              return (
                <button
                  key={opt}
                  type="button"
                  disabled={checked}
                  onClick={() => setSelectedOption(opt)}
                  className={`w-full text-left px-4 py-3 rounded-xl border text-sm font-medium transition-colors ${btnStyle}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        )}

      {current.type === 'sentence_order' && (
        <div className="space-y-3">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOverSlot(true);
            }}
            onDragLeave={() => setDragOverSlot(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOverSlot(false);
              if (checked || !dragPayload) return;
              if (dragPayload.from === 'bank') {
                setOrderedTokens((prev) => [...prev, dragPayload.token]);
              }
              setDragPayload(null);
            }}
            className={`min-h-16 p-3 rounded-xl border-2 border-dashed flex flex-wrap gap-2 items-center transition-colors ${
              dragOverSlot
                ? 'border-amber-500 bg-amber-50/70 dark:bg-amber-500/10'
                : 'border-[#E4DDD0] dark:border-[#2B303C]'
            }`}
          >
            {orderedTokens.length === 0 ? (
              <span className="text-xs text-stone-400">
                ลากคำด้านล่างมาวางในช่องนี้ (หรือแตะเพื่อเรียงประโยค)
              </span>
            ) : (
              orderedTokens.map((tok, i) => (
                <button
                  key={`${tok}-${i}`}
                  type="button"
                  draggable={!checked}
                  disabled={checked}
                  onDragStart={() =>
                    setDragPayload({ from: 'slot', token: tok, index: i })
                  }
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    if (checked || !dragPayload) return;
                    if (dragPayload.from === 'slot' && dragPayload.index !== undefined) {
                      setOrderedTokens((prev) => {
                        const copy = [...prev];
                        const [moved] = copy.splice(dragPayload.index!, 1);
                        copy.splice(i, 0, moved);
                        return copy;
                      });
                    } else if (dragPayload.from === 'bank') {
                      setOrderedTokens((prev) => {
                        const copy = [...prev];
                        copy.splice(i, 0, dragPayload.token);
                        return copy;
                      });
                    }
                    setDragPayload(null);
                  }}
                  onClick={() =>
                    setOrderedTokens((prev) => prev.filter((_, idx) => idx !== i))
                  }
                  className="px-3 py-1.5 rounded-lg bg-stone-900 text-white dark:bg-amber-500 dark:text-amber-950 text-sm font-medium cursor-grab active:cursor-grabbing"
                >
                  {tok}
                </button>
              ))
            )}
          </div>

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (checked || !dragPayload) return;
              if (dragPayload.from === 'slot' && dragPayload.index !== undefined) {
                setOrderedTokens((prev) =>
                  prev.filter((_, idx) => idx !== dragPayload.index)
                );
              }
              setDragPayload(null);
            }}
            className="flex flex-wrap gap-2 items-center min-h-10"
          >
            {remainingOrderTokens.map((tok, i) => (
              <button
                key={`${tok}-rem-${i}`}
                type="button"
                draggable={!checked}
                disabled={checked}
                onDragStart={() =>
                  setDragPayload({ from: 'bank', token: tok })
                }
                onClick={() => setOrderedTokens((prev) => [...prev, tok])}
                className="px-3 py-1.5 rounded-lg border border-[#E4DDD0] dark:border-[#2B303C] bg-[#FAF8F4] dark:bg-[#222630] text-sm font-medium text-stone-800 dark:text-stone-200 cursor-grab active:cursor-grabbing hover:border-amber-500"
              >
                {tok}
              </button>
            ))}
            {orderedTokens.length > 0 && !checked && (
              <button
                type="button"
                onClick={() => setOrderedTokens([])}
                className="p-2 text-stone-400 hover:text-stone-700"
                title="Reset"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {(current.type === 'translation' || current.type === 'writing') && (
        <textarea
          rows={3}
          disabled={checked}
          value={textInput}
          onChange={(e) => setTextInput(e.target.value)}
          placeholder="พิมพ์คำตอบภาษาอังกฤษที่นี่..."
          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
        />
      )}

      {/* Feedback */}
      {checked && (
        <div
          className={`p-4 rounded-xl border text-sm space-y-1.5 ${
            isCorrect
              ? 'border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
              : 'border-rose-200 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200'
          }`}
        >
          <div className="flex items-center gap-2 font-semibold">
            {isCorrect ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>ถูกต้อง!</span>
              </>
            ) : (
              <>
                <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                <span>ยังไม่ถูกต้อง — คำตอบคือ: "{current.answer}"</span>
              </>
            )}
          </div>
          <p className="text-xs leading-relaxed opacity-90">
            {current.explanationTh}
          </p>
          {!isCorrect && confidence === 'confident' && (
            <p className="text-[11px] font-medium text-amber-800 dark:text-amber-300 pt-1">
              Hypercorrection Effect: สมองจะจดจำจุดที่เคยมั่นใจผิดได้ดีเป็นพิเศษ — บันทึกไว้บนสุดของ Mistake Notebook แล้ว
            </p>
          )}
        </div>
      )}

      {/* Confidence Rating + Action */}
      <div className="space-y-3">
        {!checked && (
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="text-stone-500 dark:text-stone-400">
              ความมั่นใจก่อนตรวจ:
            </span>
            <div className="flex gap-1.5">
              {(
                [
                  { id: 'guess', label: 'เดา' },
                  { id: 'familiar', label: 'พอคุ้น' },
                  { id: 'confident', label: 'มั่นใจ' },
                ] as const
              ).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setConfidence(c.id)}
                  className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
                    confidence === c.id
                      ? 'bg-stone-900 text-white dark:bg-amber-500 dark:text-amber-950'
                      : 'bg-[#EFEAE0] dark:bg-[#222630] text-stone-600 dark:text-stone-300'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        )}
        {!checked ? (
          <button
            type="button"
            disabled={!getUserAnswer()}
            onClick={handleCheck}
            className="w-full h-11 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 font-medium text-sm disabled:opacity-40"
          >
            ตรวจคำตอบ
          </button>
        ) : (
          <button
            type="button"
            onClick={handleNext}
            className="w-full h-11 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 font-medium text-sm"
          >
            {index + 1 >= exercises.length ? 'ดูสรุปผล' : 'ข้อถัดไป'}
          </button>
        )}
      </div>
    </div>
  );
};
