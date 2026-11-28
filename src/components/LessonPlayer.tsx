import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Volume2,
} from 'lucide-react';
import { useApp } from '../context/useApp';
import { speechService } from '../services/tts';
import type { Lesson } from '../types';
import { ArticleReader } from './ArticleReader';
import { ExerciseRunner } from './ExerciseRunner';

const STEPS = [
  { id: 0, code: '01', label: 'Learn' },
  { id: 1, code: '02', label: 'Examples' },
  { id: 2, code: '03', label: 'Reading' },
  { id: 3, code: '04', label: 'Comprehension' },
  { id: 4, code: '05', label: 'Practice' },
  { id: 5, code: '06', label: 'Review' },
];

interface LessonPlayerProps {
  lesson: Lesson;
  onExit: () => void;
}

export const LessonPlayer: React.FC<LessonPlayerProps> = ({ lesson, onExit }) => {
  const { articles, progressMap, updateLessonProgress, mistakes } = useApp();
  const existing = progressMap[lesson.id];

  const [step, setStep] = useState<number>(existing?.currentStep ?? 0);
  const [compScore, setCompScore] = useState<{ correct: number; total: number } | null>(null);
  const [pracScore, setPracScore] = useState<{ correct: number; total: number } | null>(null);

  const article = useMemo(
    () => articles.find((a) => a.id === lesson.articleId),
    [articles, lesson.articleId]
  );

  const lessonMistakes = useMemo(
    () => mistakes.filter((m) => m.lessonId === lesson.id && !m.resolved),
    [mistakes, lesson.id]
  );

  const goToStep = async (nextStep: number) => {
    setStep(nextStep);
    const prevStatus = existing?.status ?? 'not_started';
    const status =
      prevStatus === 'completed' || prevStatus === 'mastered'
        ? prevStatus
        : 'in_progress';

    await updateLessonProgress({
      lessonId: lesson.id,
      status,
      currentStep: nextStep,
      quizScore: existing?.quizScore ?? 0,
      quizTotal: existing?.quizTotal ?? 0,
      attempts: existing?.attempts ?? 0,
      lastStudiedAt: new Date().toISOString(),
      masteredAt: existing?.masteredAt,
    });
  };

  const finishLesson = async () => {
    const totalCorrect = (compScore?.correct ?? 0) + (pracScore?.correct ?? 0);
    const totalQuestions = (compScore?.total ?? 0) + (pracScore?.total ?? 0);
    const accuracy = totalQuestions > 0 ? totalCorrect / totalQuestions : 1;

    const wasCompleted =
      existing?.status === 'completed' || existing?.status === 'mastered';
    const nextStatus = accuracy >= 0.8 ? 'mastered' : 'completed';

    const intervalDays = nextStatus === 'mastered' ? 6 : 1;
    const nextReview = new Date();
    nextReview.setDate(nextReview.getDate() + intervalDays);

    await updateLessonProgress(
      {
        lessonId: lesson.id,
        status: nextStatus,
        currentStep: 5,
        quizScore: totalCorrect,
        quizTotal: totalQuestions,
        attempts: (existing?.attempts ?? 0) + 1,
        lastStudiedAt: new Date().toISOString(),
        masteredAt:
          nextStatus === 'mastered'
            ? new Date().toISOString()
            : existing?.masteredAt,
        nextReviewAt: nextReview.toISOString(),
        reviewInterval: intervalDays,
        reviewCount: existing?.reviewCount ?? 0,
      },
      wasCompleted ? 0 : 1,
      totalQuestions,
      totalCorrect
    );

    onExit();
  };

  return (
    <div className="space-y-5 pb-12">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onExit}
          className="flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>กลับ</span>
        </button>
        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {lesson.level} · {lesson.category} · {lesson.durationMin} MIN
        </div>
      </div>

      {/* Lesson Title & Difficulty Progression */}
      <div className="pt-1">
        <h1 className="type-display text-stone-900 dark:text-stone-100">
          Lesson {String(lesson.number).padStart(2, '0')} — {lesson.title}
        </h1>
        <p className="type-body-th text-stone-600 dark:text-stone-400 mt-1.5">
          {lesson.titleTh} · {lesson.subtitle}
        </p>
        <div className="flex flex-wrap gap-2 mt-3 text-xs text-stone-600 dark:text-stone-300 tabular-nums">
          <span className="px-2.5 py-1 rounded-lg bg-[#EFEAE0] dark:bg-[#222630]">
            Sentences: {lesson.difficulty.sentenceLength}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-[#EFEAE0] dark:bg-[#222630]">
            Structure: {lesson.difficulty.structureComplexity}/5
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-[#EFEAE0] dark:bg-[#222630]">
            Vocab: {lesson.difficulty.vocabDiversity}/5
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-[#EFEAE0] dark:bg-[#222630]">
            Inference: {lesson.difficulty.inferenceLevel}/5
          </span>
        </div>
      </div>

      {/* 6-Step Stepper */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {STEPS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => goToStep(s.id)}
            className={`px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
              step === s.id
                ? 'bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950'
                : step > s.id
                  ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                  : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
            }`}
          >
            {s.code}. {s.label}
          </button>
        ))}
      </div>

      {/* Step Content */}
      {step === 0 && (
        <div className="bg-white dark:bg-[#181B22] border border-[#E4DDD0] dark:border-[#2B303C] rounded-2xl p-5 sm:p-6 space-y-5">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-400">
              01. Learn — เรียนรู้หลักการ
            </span>
            <h2 className="type-heading text-stone-900 dark:text-stone-100 mt-1.5">
              {lesson.learn.titleTh}
            </h2>
          </div>

          <p className="type-body-th text-stone-700 dark:text-stone-300">
            {lesson.learn.explanationTh}
          </p>

          <div className="space-y-2.5 pt-1">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
              ประเด็นสำคัญ
            </h3>
            <ul className="space-y-2.5">
              {lesson.learn.keyPoints.map((kp, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2.5 type-body-th text-stone-700 dark:text-stone-200"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-1" />
                  <span>{kp}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              รูปแบบประโยค (Patterns)
            </h3>
            <div className="space-y-2">
              {lesson.learn.patterns.map((pat, i) => (
                <div
                  key={i}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-100 dark:border-slate-800"
                >
                  <div className="font-mono text-sm font-semibold text-slate-900 dark:text-amber-300">
                    {pat.pattern}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {pat.meaningTh}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => goToStep(1)}
            className="w-full h-11 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 font-medium text-sm flex items-center justify-center gap-2"
          >
            <span>ถัดไป: 02. Examples</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                02. Examples — เรียนรู้ผ่านตัวอย่าง
              </span>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                กดปุ่มลำโพงเพื่อฟังเสียงอ่านตัวอย่างแต่ละประโยค
              </p>
            </div>

            <div className="space-y-3">
              {lesson.examples.map((ex, i) => (
                <div
                  key={i}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-base font-medium text-slate-900 dark:text-white reading-serif">
                      {ex.en}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        speechService.playSingle({ id: `ex-${i}`, text: ex.en })
                      }
                      className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 shrink-0"
                      aria-label="Play example"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    {ex.th}
                  </p>
                  <p className="text-xs text-amber-700 dark:text-amber-400">
                    {ex.context}
                  </p>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => goToStep(2)}
              className="w-full h-11 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 font-medium text-sm flex items-center justify-center gap-2"
            >
              <span>ถัดไป: 03. Reading</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          {article ? (
            <ArticleReader article={article} />
          ) : (
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-500">
              ไม่พบบทความสำหรับบทเรียนนี้
            </div>
          )}
          <button
            type="button"
            onClick={() => goToStep(3)}
            className="w-full h-11 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 font-medium text-sm flex items-center justify-center gap-2"
          >
            <span>ถัดไป: 04. Comprehension</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <ExerciseRunner
            lessonId={lesson.id}
            lessonTitle={lesson.title}
            exercises={lesson.comprehension}
            onComplete={(correct, total) => setCompScore({ correct, total })}
          />
          {compScore && (
            <button
              type="button"
              onClick={() => goToStep(4)}
              className="w-full h-11 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 font-medium text-sm flex items-center justify-center gap-2"
            >
              <span>ถัดไป: 05. Practice</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {step === 4 && (
        <div className="space-y-4">
          <ExerciseRunner
            lessonId={lesson.id}
            lessonTitle={lesson.title}
            exercises={lesson.practice}
            onComplete={(correct, total) => setPracScore({ correct, total })}
          />
          {pracScore && (
            <button
              type="button"
              onClick={() => goToStep(5)}
              className="w-full h-11 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 font-medium text-sm flex items-center justify-center gap-2"
            >
              <span>ถัดไป: 06. Review</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {step === 5 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-500/20 flex items-center justify-center text-amber-600 dark:text-amber-400">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                06. Review — ทบทวนบทเรียน
              </span>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                สรุปสิ่งที่เรียนรู้
              </h2>
            </div>
          </div>

          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {lesson.reviewSummaryTh}
          </p>

          {(compScore || pracScore) && (
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 space-y-1 text-sm">
              <div className="font-semibold text-slate-900 dark:text-white">
                ผลคะแนนแบบฝึกหัดรอบนี้:
              </div>
              <div className="text-slate-600 dark:text-slate-300">
                {(compScore?.correct ?? 0) + (pracScore?.correct ?? 0)} /{' '}
                {(compScore?.total ?? 0) + (pracScore?.total ?? 0)} ข้อ (เกณฑ์ Mastered ≥ 80%)
              </div>
            </div>
          )}

          {lessonMistakes.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-rose-500">
                ข้อผิดพลาดที่ควรทบทวน ({lessonMistakes.length})
              </h3>
              {lessonMistakes.slice(0, 3).map((m) => (
                <div
                  key={m.id}
                  className="p-3 rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 text-xs space-y-1"
                >
                  <div className="font-medium text-slate-900 dark:text-white">
                    {m.prompt}
                  </div>
                  <div className="text-rose-700 dark:text-rose-300">
                    คำตอบของคุณ: {m.userAnswer} → เฉลย: {m.correctAnswer}
                  </div>
                </div>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={finishLesson}
            className="w-full h-12 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 font-semibold text-sm"
          >
            บันทึกผลและจบบทเรียน
          </button>
        </div>
      )}
    </div>
  );
};
