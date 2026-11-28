import React, { useState } from 'react';
import { Award, CheckCircle2, X, XCircle } from 'lucide-react';
import { useApp } from '../context/useApp';
import { LEVEL_METADATA } from '../data/curriculumMeta';
import { LEVEL_ASSESSMENTS } from '../data/levelAssessments';
import type { CEFRLevel } from '../types';

interface LevelAssessmentModalProps {
  level: CEFRLevel;
  onClose: () => void;
}

export const LevelAssessmentModal: React.FC<LevelAssessmentModalProps> = ({
  level,
  onClose,
}) => {
  const { markLevelPassed } = useApp();
  const questions = LEVEL_ASSESSMENTS[level];
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState('');
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const current = questions[index];

  const handleCheck = () => {
    if (!selected) return;
    setChecked(true);
    if (selected === current.answer) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (index + 1 >= questions.length) {
      const pct = score / questions.length;
      if (pct >= 0.8) {
        markLevelPassed(level);
      }
      setDone(true);
    } else {
      setIndex((i) => i + 1);
      setSelected('');
      setChecked(false);
    }
  };

  const pct = Math.round((score / questions.length) * 100);
  const passed = pct >= 80;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5 shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              {level} Final Assessment
            </span>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              แบบทดสอบวัดความเข้าใจระดับ {level} ({LEVEL_METADATA[level].name})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!done ? (
          <div className="space-y-4">
            <div className="text-xs text-slate-500 flex justify-between">
              <span>เกณฑ์ผ่าน: ≥ 80%</span>
              <span>
                ข้อที่ {index + 1} / {questions.length}
              </span>
            </div>

            <div className="space-y-1">
              <p className="text-base font-semibold text-slate-900 dark:text-white">
                {current.prompt}
              </p>
              {current.promptTh && (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {current.promptTh}
                </p>
              )}
            </div>

            <div className="space-y-2">
              {current.options?.map((opt) => {
                const isSel = selected === opt;
                let cls =
                  'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800';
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
                    'border-slate-900 bg-slate-900 text-white dark:border-amber-500 dark:bg-amber-500/20 dark:text-amber-200';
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

            {checked && (
              <div
                className={`p-3.5 rounded-xl text-xs space-y-1 ${
                  selected === current.answer
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
                    : 'bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200'
                }`}
              >
                <div className="flex items-center gap-1.5 font-semibold">
                  {selected === current.answer ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      <span>ถูกต้อง!</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 text-rose-500" />
                      <span>คำตอบที่ถูกต้องคือ: {current.answer}</span>
                    </>
                  )}
                </div>
                <p>{current.explanationTh}</p>
              </div>
            )}

            {!checked ? (
              <button
                type="button"
                disabled={!selected}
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
                {index + 1 >= questions.length ? 'สรุปผลคะแนน' : 'ข้อถัดไป'}
              </button>
            )}
          </div>
        ) : (
          <div className="text-center space-y-4 py-2">
            <div
              className={`w-14 h-14 mx-auto rounded-2xl flex items-center justify-center ${
                passed
                  ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400'
                  : 'bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400'
              }`}
            >
              <Award className="w-7 h-7" />
            </div>
            <div>
              <div className="text-3xl font-bold text-slate-900 dark:text-white">
                {score} / {questions.length} ({pct}%)
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                {passed
                  ? `ยินดีด้วย! คุณผ่านการประเมินระดับ ${level} แล้ว`
                  : `ยังไม่ผ่านเกณฑ์ 80% — ลองทบทวนบทเรียนระดับ ${level} แล้วมาสอบใหม่ได้เลย`}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-full h-11 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 font-medium text-sm"
            >
              กลับไปหน้าหลักสูตร
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
