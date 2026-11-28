import React, { useState } from 'react';
import {
  BookOpen,
  Check,
  GitBranch,
  Layers,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { useApp } from '../context/useApp';
import { speechService } from '../services/tts';
import type { LexicalMatrix } from '../types';

interface LexicalMatrixCardProps {
  matrix: LexicalMatrix;
  initialWord?: string;
}

export const LexicalMatrixCard: React.FC<LexicalMatrixCardProps> = ({
  matrix,
  initialWord,
}) => {
  const { savedVocab, toggleSaveVocab } = useApp();

  const initialIdx = initialWord
    ? Math.max(
        0,
        matrix.cline.findIndex(
          (c) => c.word.toLowerCase() === initialWord.toLowerCase()
        )
      )
    : 0;

  const [selectedIdx, setSelectedIdx] = useState(initialIdx);
  const active = matrix.cline[selectedIdx] ?? matrix.cline[0];

  const isSaved = savedVocab.some(
    (v) => v.word.toLowerCase() === active.word.toLowerCase()
  );

  const handleSave = () => {
    toggleSaveVocab({
      id: `lex-${matrix.seed_word}-${active.word}`,
      word: active.word,
      level: active.level,
      meaningTh: active.nuance_th,
      exampleEn: active.context_example,
      exampleTh: active.context_example_th ?? '',
    });
  };

  const verbs = active.word_family.verb ?? [];
  const conjugations = active.word_family.verb_conjugations ?? {};

  return (
    <div className="space-y-4">
      {/* Seed Header */}
      <div className="bg-slate-900 dark:bg-slate-800 text-white rounded-2xl p-4 space-y-1">
        <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-amber-400 font-semibold">
          <span>SEED WORD · {matrix.category}</span>
          <span>5-STAGE CLINE</span>
        </div>
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="text-2xl font-bold capitalize">{matrix.seed_word}</h3>
          <span className="text-xs text-slate-300">{matrix.core_concept_th}</span>
        </div>
      </div>

      {/* Axis 1: Register & Nuance Cline (A1 -> C2) */}
      <div className="space-y-2">
        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-amber-500" />
          <span>1. Register & Nuance Cline (A1 → C2)</span>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {matrix.cline.map((c, idx) => {
            const isActive = idx === selectedIdx;
            return (
              <button
                key={c.word}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={`px-3 py-2 rounded-xl text-left border transition-colors shrink-0 ${
                  isActive
                    ? 'bg-slate-900 text-white border-slate-900 dark:bg-amber-500 dark:text-slate-950 dark:border-amber-500'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="text-[10px] font-bold opacity-75">{c.level}</div>
                <div className="text-sm font-semibold">{c.word}</div>
              </button>
            );
          })}
        </div>

        {/* Active Node Detail */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 text-[11px] font-bold">
                  {active.level}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {active.register}
                </span>
              </div>
              <div className="flex items-baseline gap-2.5 mt-1 flex-wrap">
                <h4 className="text-2xl font-bold text-slate-900 dark:text-white">
                  {active.word}
                </h4>
                {active.ipa && (
                  <span className="text-sm font-mono text-slate-500 dark:text-slate-400">
                    {active.ipa}
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  speechService.playSingle({ id: active.word, text: active.word })
                }
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                title="Pronounce word"
              >
                <Volume2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleSave}
                className={`px-3 h-9 rounded-xl text-xs font-medium flex items-center gap-1 ${
                  isSaved
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950'
                }`}
              >
                {isSaved ? <Check className="w-3.5 h-3.5" /> : null}
                <span>{isSaved ? 'Saved' : 'Save'}</span>
              </button>
            </div>
          </div>

          <p className="text-sm text-slate-800 dark:text-slate-200 font-medium">
            {active.nuance_th}
          </p>

          {active.usage_pattern && (
            <div className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 text-xs font-mono text-slate-700 dark:text-amber-300">
              Pattern: {active.usage_pattern}
            </div>
          )}

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 space-y-1">
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm text-slate-900 dark:text-slate-100 reading-serif">
                "{active.context_example}"
              </p>
              <button
                type="button"
                onClick={() =>
                  speechService.playSingle({
                    id: `${active.word}-ex`,
                    text: active.context_example,
                  })
                }
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white shrink-0"
                title="Listen to example"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>
            {active.context_example_th && (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {active.context_example_th}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Axis 2: Word Family & Verb Conjugation */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
          <BookOpen className="w-3.5 h-3.5 text-emerald-500" />
          <span>2. Word Family & Verb Conjugation (รูปคำและการผันกริยา)</span>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs">
          {(
            [
              { label: 'Noun', items: active.word_family.noun },
              { label: 'Verb', items: active.word_family.verb },
              { label: 'Adjective', items: active.word_family.adj },
              { label: 'Adverb', items: active.word_family.adv },
            ] as const
          ).map((pos) => (
            <div
              key={pos.label}
              className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60"
            >
              <div className="text-[10px] uppercase font-bold text-slate-400">
                {pos.label}
              </div>
              <div className="text-sm font-medium text-slate-800 dark:text-slate-200 mt-0.5">
                {pos.items.length > 0 ? pos.items.join(', ') : '—'}
              </div>
            </div>
          ))}
        </div>

        {/* Verb Conjugation Table */}
        {verbs.length > 0 && (
          <div className="space-y-2 pt-1">
            {verbs.map((v) => {
              const conj = conjugations[v];
              if (!conj) return null;
              return (
                <div
                  key={v}
                  className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                      Verb Forms: <span className="text-amber-600 dark:text-amber-400">{conj.base}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        speechService.playSingle({
                          id: `conj-${v}`,
                          text: `${conj.base}, ${conj.past}, ${conj.pastParticiple}`,
                        })
                      }
                      className="text-[11px] text-slate-500 flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>V1-V2-V3</span>
                    </button>
                  </div>
                  <div className="grid grid-cols-5 gap-1.5 text-center text-[11px]">
                    <div className="p-1.5 rounded-lg bg-slate-50 dark:bg-slate-800">
                      <div className="text-[9px] text-slate-400">V1 Base</div>
                      <div className="font-semibold">{conj.base}</div>
                    </div>
                    <div className="p-1.5 rounded-lg bg-slate-50 dark:bg-slate-800">
                      <div className="text-[9px] text-slate-400">V1-s</div>
                      <div className="font-semibold">{conj.thirdPerson}</div>
                    </div>
                    <div className="p-1.5 rounded-lg bg-slate-50 dark:bg-slate-800">
                      <div className="text-[9px] text-slate-400">V2 Past</div>
                      <div className="font-semibold">{conj.past}</div>
                    </div>
                    <div className="p-1.5 rounded-lg bg-slate-50 dark:bg-slate-800">
                      <div className="text-[9px] text-slate-400">V3 P.P.</div>
                      <div className="font-semibold">{conj.pastParticiple}</div>
                    </div>
                    <div className="p-1.5 rounded-lg bg-slate-50 dark:bg-slate-800">
                      <div className="text-[9px] text-slate-400">V-ing</div>
                      <div className="font-semibold">{conj.presentParticiple}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Axis 3: Etymological Root & Cognates */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
          <GitBranch className="w-3.5 h-3.5 text-sky-500" />
          <span>3. Etymological Root & Cognates (รากศัพท์และคำร่วมเชื้อสาย)</span>
        </div>

        <div className="text-xs text-slate-600 dark:text-slate-300">
          <span className="font-semibold">Origin:</span> {active.etymology.origin}
        </div>

        <div className="space-y-2">
          {active.etymology.roots.map((r, i) => (
            <div
              key={i}
              className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 space-y-1.5"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono font-bold text-sky-700 dark:text-sky-400">
                  {r.morpheme}
                </span>
                <span className="text-slate-600 dark:text-slate-300">
                  "{r.meaning}"
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5 items-center">
                <span className="text-[10px] text-slate-400 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> Cognates:
                </span>
                {r.cognates.map((cog) => (
                  <button
                    key={cog}
                    type="button"
                    onClick={() => speechService.playSingle({ id: cog, text: cog })}
                    className="px-2 py-0.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-amber-400"
                  >
                    {cog}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
