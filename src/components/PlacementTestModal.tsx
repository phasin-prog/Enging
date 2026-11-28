import React, { useState } from 'react';
import { Award, CheckCircle2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LEVEL_METADATA } from '../data/curriculumMeta';
import {
  calculateEstimatedLevel,
  PLACEMENT_QUESTIONS,
} from '../data/placementTest';

interface PlacementTestModalProps {
  onClose: () => void;
}

export const PlacementTestModal: React.FC<PlacementTestModalProps> = ({
  onClose,
}) => {
  const { setEstimatedLevel } = useApp();
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState('');
  const [correctIds, setCorrectIds] = useState<string[]>([]);
  const [done, setDone] = useState(false);

  const current = PLACEMENT_QUESTIONS[index];

  const handleNext = () => {
    const nextCorrect =
      selected === current.answer ? [...correctIds, current.id] : correctIds;
    setCorrectIds(nextCorrect);
    setSelected('');

    if (index + 1 >= PLACEMENT_QUESTIONS.length) {
      const est = calculateEstimatedLevel(nextCorrect);
      setEstimatedLevel(est);
      setDone(true);
    } else {
      setIndex((i) => i + 1);
    }
  };

  const estimated = calculateEstimatedLevel(correctIds);

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5 shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              Placement Test
            </span>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              ประเมินระดับเริ่มต้น (Estimated Level)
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
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Target: {current.targetLevel}</span>
              <span>
                {index + 1} / {PLACEMENT_QUESTIONS.length}
              </span>
            </div>

            <div className="space-y-1">
              <p className="text-base font-semibold text-slate-900 dark:text-white">
                {current.prompt}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {current.promptTh}
              </p>
            </div>

            <div className="space-y-2">
              {current.options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setSelected(opt)}
                  className={`w-full text-left px-4 py-3 rounded-xl border text-sm font-medium transition-colors ${
                    selected === opt
                      ? 'border-slate-900 bg-slate-900 text-white dark:border-amber-500 dark:bg-amber-500/20 dark:text-amber-200'
                      : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={!selected}
              onClick={handleNext}
              className="w-full h-11 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 font-medium text-sm disabled:opacity-40"
            >
              {index + 1 >= PLACEMENT_QUESTIONS.length
                ? 'ดูผลประเมินระดับ'
                : 'ข้อถัดไป'}
            </button>
          </div>
        ) : (
          <div className="space-y-4 text-center py-2">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-100 dark:bg-amber-500/20 flex items-center justify-center text-amber-600 dark:text-amber-400">
              <Award className="w-7 h-7" />
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-slate-500">
                Your Estimated Level
              </div>
              <div className="text-3xl font-bold text-slate-900 dark:text-white mt-1">
                {estimated} — {LEVEL_METADATA[estimated].name}
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                {LEVEL_METADATA[estimated].thaiDesc}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 text-xs text-slate-500 dark:text-slate-400 text-left">
              หมายเหตุ: ผลลัพธ์นี้เป็น <strong>Estimated Level</strong> เพื่อช่วยแนะนำจุดเริ่มต้นที่เหมาะสมภายในแอป ไม่ใช่ใบรับรองมาตรฐาน CEFR อย่างเป็นทางการ
            </div>

            <div className="flex items-center justify-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
              <CheckCircle2 className="w-4 h-4" />
              <span>ตั้งค่าระดับเริ่มต้นของคุณเป็น {estimated} เรียบร้อยแล้ว</span>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full h-11 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 font-medium text-sm"
            >
              เริ่มเรียนเลย
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
