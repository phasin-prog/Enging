import React, { useState } from 'react';
import {
  CheckCircle2,
  Ear,
  Sparkles,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import {
  IPA_SOUNDS,
  MINIMAL_PAIRS,
  type IPACategory,
  type IPASound,
} from '../data/ipaChart';
import { speechService } from '../services/tts';

interface IpaLabModalProps {
  onClose: () => void;
}

export const IpaLabModal: React.FC<IpaLabModalProps> = ({ onClose }) => {
  const [tab, setTab] = useState<'vowels' | 'consonants' | 'pairs'>('vowels');
  const [selectedSound, setSelectedSound] = useState<IPASound>(IPA_SOUNDS[0]);
  const [onlyChallenges, setOnlyChallenges] = useState(false);

  // Minimal Pairs Ear Quiz
  const [quizIdx, setQuizIdx] = useState(0);
  const [targetSide, setTargetSide] = useState<'A' | 'B'>('A');
  const [quizGuess, setQuizGuess] = useState<'A' | 'B' | null>(null);
  const [quizScore, setQuizScore] = useState({ correct: 0, total: 0 });

  const currentPair = MINIMAL_PAIRS[quizIdx % MINIMAL_PAIRS.length];

  const playMystery = () => {
    const word =
      targetSide === 'A' ? currentPair.wordA.word : currentPair.wordB.word;
    speechService.playSingle({ id: `ear-${currentPair.id}`, text: word });
  };

  const handleGuess = (side: 'A' | 'B') => {
    if (quizGuess) return;
    setQuizGuess(side);
    setQuizScore((s) => ({
      correct: s.correct + (side === targetSide ? 1 : 0),
      total: s.total + 1,
    }));
  };

  const handleNextPairQuiz = () => {
    const nextIdx = (quizIdx + 1) % MINIMAL_PAIRS.length;
    setQuizIdx(nextIdx);
    setTargetSide(nextIdx % 2 === 0 ? 'B' : 'A');
    setQuizGuess(null);
  };

  const vowelGroups: { label: string; cat: IPACategory }[] = [
    { label: 'Short Vowels (สระเสียงสั้น — 7 เสียง)', cat: 'Short Vowel' },
    { label: 'Long Vowels (สระเสียงยาว — 5 เสียง)', cat: 'Long Vowel' },
    { label: 'Diphthongs (สระประสม — 8 เสียง)', cat: 'Diphthong' },
  ];

  const consonants = IPA_SOUNDS.filter(
    (s) =>
      s.category === 'Consonant' && (!onlyChallenges || Boolean(s.thaiChallenge))
  );

  const renderSoundDetail = (sound: IPASound) => (
    <div className="bg-white dark:bg-slate-900 border-2 border-amber-400/70 rounded-2xl p-4 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold font-mono text-amber-600 dark:text-amber-400">
              {sound.symbol}
            </span>
            <span className="text-xs px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium">
              {sound.category}
            </span>
            {sound.thaiChallenge && (
              <span className="text-[10px] px-2 py-0.5 rounded bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 font-semibold">
                จุดที่คนไทยมักพลาด
              </span>
            )}
          </div>
          <div className="text-sm font-semibold text-slate-900 dark:text-white mt-1">
            เทียบเสียงไทย: {sound.thaiApprox}
          </div>
        </div>
      </div>

      <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/70 p-3 rounded-xl leading-relaxed">
        <span className="font-semibold text-slate-800 dark:text-slate-100">
          วิธีวางลิ้น/รูปปาก:
        </span>{' '}
        {sound.mouthTipTh}
      </p>

      <div className="grid grid-cols-3 gap-2">
        {sound.examples.map((ex) => (
          <button
            key={ex.word}
            type="button"
            onClick={() =>
              speechService.playSingle({ id: `ipa-${ex.word}`, text: ex.word })
            }
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 text-left hover:border-amber-400 transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-slate-900 dark:text-white">
                {ex.word}
              </span>
              <Volume2 className="w-3.5 h-3.5 text-amber-500" />
            </div>
            <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
              {ex.ipa}
            </div>
            <div className="text-[11px] text-slate-600 dark:text-slate-300 truncate">
              {ex.meaningTh}
            </div>
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 bg-[#fafaf9] dark:bg-[#0b0f17] overflow-y-auto">
      <div className="max-w-2xl mx-auto px-4 py-4 space-y-4 pb-16">
        {/* Top Bar */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              IPA & Pronunciation Lab (44 เสียง)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              ระบบสระ 20 เสียง · พยัญชนะ 24 เสียง · Minimal Pairs แยกเสียงสั้น-ยาว
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
            aria-label="Close IPA Lab"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Main Tabs */}
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => {
              setTab('vowels');
              setSelectedSound(IPA_SOUNDS[0]);
            }}
            className={`h-10 rounded-xl text-xs font-semibold ${
              tab === 'vowels'
                ? 'bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            Vowels (20)
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('consonants');
              const firstC = IPA_SOUNDS.find((s) => s.category === 'Consonant');
              if (firstC) setSelectedSound(firstC);
            }}
            className={`h-10 rounded-xl text-xs font-semibold ${
              tab === 'consonants'
                ? 'bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            Consonants (24)
          </button>
          <button
            type="button"
            onClick={() => setTab('pairs')}
            className={`h-10 rounded-xl text-xs font-semibold ${
              tab === 'pairs'
                ? 'bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            Minimal Pairs
          </button>
        </div>

        {/* VOWELS & DIPHTHONGS */}
        {tab === 'vowels' && (
          <div className="space-y-4">
            {renderSoundDetail(selectedSound)}

            {vowelGroups.map((g) => {
              const items = IPA_SOUNDS.filter((s) => s.category === g.cat);
              return (
                <div key={g.cat} className="space-y-2">
                  <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    {g.label}
                  </div>
                  <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                    {items.map((s) => {
                      const active = selectedSound.symbol === s.symbol;
                      return (
                        <button
                          key={s.symbol}
                          type="button"
                          onClick={() => {
                            setSelectedSound(s);
                            speechService.playSingle({
                              id: `ipa-btn-${s.symbol}`,
                              text: s.examples[0].word,
                            });
                          }}
                          className={`p-2.5 rounded-xl border text-center transition-colors ${
                            active
                              ? 'bg-slate-900 text-white border-slate-900 dark:bg-amber-500 dark:text-slate-950 dark:border-amber-500'
                              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-amber-400'
                          }`}
                        >
                          <div className="text-base font-bold font-mono">
                            {s.symbol}
                          </div>
                          <div className="text-[10px] opacity-75 truncate mt-0.5">
                            {s.examples[0].word}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* CONSONANTS */}
        {tab === 'consonants' && (
          <div className="space-y-4">
            {renderSoundDetail(selectedSound)}

            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Consonants ({consonants.length})
              </span>
              <button
                type="button"
                onClick={() => setOnlyChallenges((prev) => !prev)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1.5 ${
                  onlyChallenges
                    ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>เฉพาะเสียงที่คนไทยมักสับสน</span>
              </button>
            </div>

            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
              {consonants.map((s) => {
                const active = selectedSound.symbol === s.symbol;
                return (
                  <button
                    key={s.symbol}
                    type="button"
                    onClick={() => {
                      setSelectedSound(s);
                      speechService.playSingle({
                        id: `ipa-c-${s.symbol}`,
                        text: s.examples[0].word,
                      });
                    }}
                    className={`p-2.5 rounded-xl border text-center transition-colors relative ${
                      active
                        ? 'bg-slate-900 text-white border-slate-900 dark:bg-amber-500 dark:text-slate-950 dark:border-amber-500'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-amber-400'
                    }`}
                  >
                    {s.thaiChallenge && !active && (
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500 absolute top-1.5 right-1.5" />
                    )}
                    <div className="text-base font-bold font-mono">
                      {s.symbol}
                    </div>
                    <div className="text-[10px] opacity-75 truncate mt-0.5">
                      {s.examples[0].word}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* MINIMAL PAIRS & EAR TRAINING QUIZ */}
        {tab === 'pairs' && (
          <div className="space-y-4">
            {/* Ear Quiz Card */}
            <div className="bg-slate-900 dark:bg-slate-800 text-white rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-amber-400 flex items-center gap-1.5">
                  <Ear className="w-4 h-4" />
                  <span>Ear Training Quiz ({currentPair.contrastLabel})</span>
                </span>
                <span className="text-slate-300">
                  Score: {quizScore.correct}/{quizScore.total}
                </span>
              </div>

              <button
                type="button"
                onClick={playMystery}
                className="w-full h-11 rounded-xl bg-amber-500 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2"
              >
                <Volume2 className="w-4 h-4" />
                <span>กดฟังเสียงคำปริศนา</span>
              </button>

              <div className="grid grid-cols-2 gap-2.5">
                {(['A', 'B'] as const).map((side) => {
                  const item =
                    side === 'A' ? currentPair.wordA : currentPair.wordB;
                  const isTarget = targetSide === side;
                  const isGuessed = quizGuess === side;

                  let cls = 'bg-white/10 border-white/15 text-white';
                  if (quizGuess) {
                    if (isTarget) {
                      cls = 'bg-emerald-600 border-emerald-400 text-white';
                    } else if (isGuessed) {
                      cls = 'bg-rose-600 border-rose-400 text-white';
                    }
                  }

                  return (
                    <button
                      key={side}
                      type="button"
                      disabled={Boolean(quizGuess)}
                      onClick={() => handleGuess(side)}
                      className={`p-3 rounded-xl border text-center space-y-0.5 transition-colors ${cls}`}
                    >
                      <div className="text-base font-bold">{item.word}</div>
                      <div className="text-xs font-mono opacity-80">
                        {item.ipa}
                      </div>
                      <div className="text-[11px] opacity-75">
                        {item.meaningTh}
                      </div>
                    </button>
                  );
                })}
              </div>

              {quizGuess && (
                <div className="space-y-2.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold">
                    {quizGuess === targetSide ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        <span className="text-emerald-300">
                          ถูกต้อง! {currentPair.tipTh}
                        </span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4 text-rose-400" />
                        <span className="text-rose-300">
                          คำตอบคือ{' '}
                          {targetSide === 'A'
                            ? currentPair.wordA.word
                            : currentPair.wordB.word}{' '}
                          — {currentPair.tipTh}
                        </span>
                      </>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleNextPairQuiz}
                    className="w-full h-10 rounded-xl bg-white text-slate-900 font-semibold text-xs"
                  >
                    คู่ถัดไป
                  </button>
                </div>
              )}
            </div>

            {/* Minimal Pairs Reference List */}
            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                คู่เสียงเปรียบเทียบ (Minimal Pairs — {MINIMAL_PAIRS.length} คู่)
              </div>
              {MINIMAL_PAIRS.map((mp) => (
                <div
                  key={mp.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-amber-600 dark:text-amber-400">
                      {mp.focus}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {[mp.wordA, mp.wordB].map((w) => (
                      <button
                        key={w.word}
                        type="button"
                        onClick={() =>
                          speechService.playSingle({
                            id: `mp-${w.word}`,
                            text: w.word,
                          })
                        }
                        className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 flex items-center justify-between gap-2 text-left hover:ring-1 hover:ring-amber-400"
                      >
                        <div>
                          <div className="text-sm font-bold text-slate-900 dark:text-white">
                            {w.word}
                          </div>
                          <div className="text-[11px] font-mono text-slate-500">
                            {w.ipa} · {w.meaningTh}
                          </div>
                        </div>
                        <Volume2 className="w-4 h-4 text-amber-500 shrink-0" />
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {mp.tipTh}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
