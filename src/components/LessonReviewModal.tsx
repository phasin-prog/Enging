import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Eye,
  EyeOff,
  RotateCw,
  Volume2,
  X,
} from 'lucide-react';
import { useApp } from '../context/useApp';
import { speechService } from '../services/tts';
import type { Lesson } from '../types';
import { ExerciseRunner } from './ExerciseRunner';

interface LessonReviewModalProps {
  lesson: Lesson;
  onClose: () => void;
}

export const LessonReviewModal: React.FC<LessonReviewModalProps> = ({
  lesson,
  onClose,
}) => {
  const { progressMap, updateLessonProgress } = useApp();
  const existing = progressMap[lesson.id];

  const [showKeyPoints, setShowKeyPoints] = useState(false);
  const [quizDone, setQuizDone] = useState(false);
  const [quizResult, setQuizResult] = useState<{
    correct: number;
    total: number;
  } | null>(null);

  const reviewExercises = [...lesson.comprehension, ...lesson.practice].slice(
    0,
    4
  );

  const handleScheduleReview = async (quality: 'again' | 'good' | 'easy') => {
    const prevInterval = existing?.reviewInterval ?? 1;
    const nextInterval =
      quality === 'again'
        ? 1
        : quality === 'good'
          ? Math.max(3, Math.round(prevInterval * 2))
          : Math.max(7, Math.round(prevInterval * 3));

    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + nextInterval);

    const nextStatus =
      quality === 'again'
        ? 'completed'
        : (quizResult && quizResult.total > 0 && quizResult.correct / quizResult.total >= 0.75) ||
            quality === 'easy'
          ? 'mastered'
          : existing?.status ?? 'completed';

    await updateLessonProgress(
      {
        lessonId: lesson.id,
        status: nextStatus,
        currentStep: 5,
        quizScore: quizResult?.correct ?? existing?.quizScore ?? 0,
        quizTotal: quizResult?.total ?? existing?.quizTotal ?? 0,
        attempts: (existing?.attempts ?? 0) + 1,
        lastStudiedAt: new Date().toISOString(),
        masteredAt:
          nextStatus === 'mastered'
            ? existing?.masteredAt ?? new Date().toISOString()
            : existing?.masteredAt,
        nextReviewAt: nextDate.toISOString(),
        reviewInterval: nextInterval,
        reviewCount: (existing?.reviewCount ?? 0) + 1,
      },
      0,
      quizResult?.total ?? 0,
      quizResult?.correct ?? 0
    );

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs overflow-y-auto p-4">
      <div className="max-w-lg mx-auto bg-white dark:bg-[#181B22] border border-[#E4DDD0] dark:border-[#2B303C] rounded-2xl p-5 sm:p-6 space-y-5 shadow-xl my-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
              <RotateCw className="w-3.5 h-3.5" />
              <span>
                Lesson Review · {lesson.level} Lesson {lesson.number}
              </span>
            </div>
            <h2 className="text-xl font-bold text-stone-900 dark:text-stone-100 mt-1">
              {lesson.title}
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              {lesson.titleTh} · ทบทวนแล้ว {existing?.reviewCount ?? 0} ครั้ง
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-stone-400 hover:text-stone-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step 1: Active Recall of Key Principles */}
        <div className="p-4 rounded-2xl bg-[#FAF8F4] dark:bg-[#222630] space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-600 dark:text-stone-300">
              1. Recall Key Principles (นึกทบทวนหลักการ)
            </span>
            <button
              type="button"
              onClick={() => setShowKeyPoints((v) => !v)}
              className="text-xs font-semibold text-amber-800 dark:text-amber-400 flex items-center gap-1"
            >
              {showKeyPoints ? (
                <>
                  <EyeOff className="w-3.5 h-3.5" />
                  <span>ซ่อน</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" />
                  <span>เฉลยหลักการ</span>
                </>
              )}
            </button>
          </div>

          {!showKeyPoints ? (
            <p className="text-xs text-stone-500 dark:text-stone-400">
              ลองนึกในใจก่อนว่าบท "{lesson.learn.titleTh}" มีโครงสร้างประโยคอะไรบ้าง แล้วค่อยกด "เฉลยหลักการ"
            </p>
          ) : (
            <div className="space-y-2.5">
              <p className="type-body-th text-xs text-stone-700 dark:text-stone-200">
                {lesson.learn.explanationTh}
              </p>
              <ul className="space-y-1.5">
                {lesson.learn.keyPoints.map((kp, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 text-xs text-stone-700 dark:text-stone-200"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{kp}</span>
                  </li>
                ))}
              </ul>
              {lesson.examples.slice(0, 2).map((ex, i) => (
                <div
                  key={i}
                  className="p-2.5 rounded-xl bg-white dark:bg-[#181B22] border border-[#E4DDD0] dark:border-[#2B303C] flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="text-xs font-semibold text-stone-900 dark:text-stone-100 reading-serif">
                      {ex.en}
                    </div>
                    <div className="text-[11px] text-stone-500">{ex.th}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      speechService.playSingle({ id: `rev-ex-${i}`, text: ex.en })
                    }
                    className="p-1.5 rounded-lg text-stone-500 hover:bg-[#EFEAE0] dark:hover:bg-[#222630]"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Step 2: Quick Recall Quiz */}
        {!quizDone ? (
          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-stone-500">
              2. Quick Recall Check ({reviewExercises.length} ข้อ)
            </div>
            <ExerciseRunner
              lessonId={lesson.id}
              lessonTitle={lesson.title}
              exercises={reviewExercises}
              onComplete={(correct, total) => {
                setQuizResult({ correct, total });
                setQuizDone(true);
              }}
            />
          </div>
        ) : (
          <div className="p-4 rounded-2xl bg-[#FAF8F4] dark:bg-[#222630] space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-stone-900 dark:text-stone-100">
              <Award className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              <span>
                3. กำหนดรอบทบทวนถัดไป (คะแนนรอบนี้: {quizResult?.correct ?? 0}/
                {quizResult?.total ?? 0})
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleScheduleReview('again')}
                className="h-11 rounded-xl bg-rose-100 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300 text-xs font-semibold"
              >
                Again (+1 วัน)
              </button>
              <button
                type="button"
                onClick={() => handleScheduleReview('good')}
                className="h-11 rounded-xl bg-sky-100 text-sky-800 dark:bg-sky-950/50 dark:text-sky-300 text-xs font-semibold"
              >
                Good (+{Math.max(3, Math.round((existing?.reviewInterval ?? 1) * 2))} วัน)
              </button>
              <button
                type="button"
                onClick={() => handleScheduleReview('easy')}
                className="h-11 rounded-xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300 text-xs font-semibold"
              >
                Easy (+{Math.max(7, Math.round((existing?.reviewInterval ?? 1) * 3))} วัน)
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
