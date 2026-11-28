import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Dumbbell,
  Search,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/useApp';
import { CEFR_LEVELS } from '../data/curriculumMeta';
import { loadCorpusVocab, loadLexicalMatrices } from '../services/content';
import { speechService } from '../services/tts';
import type {
  CEFRLevel,
  CorpusVocabEntry,
  LexicalMatrix,
  VerbForms,
} from '../types';
import { LexicalMatrixCard } from './LexicalMatrixCard';

interface LexiconExplorerModalProps {
  onClose: () => void;
  initialSearch?: string;
}

interface ClineQuizItem {
  seedWord: string;
  level: CEFRLevel;
  register: string;
  nuanceTh: string;
  blankedSentence: string;
  answer: string;
  options: string[];
}

export const LexiconExplorerModal: React.FC<LexiconExplorerModalProps> = ({
  onClose,
  initialSearch = '',
}) => {
  const { savedVocab, toggleSaveVocab } = useApp();
  const [matrices, setMatrices] = useState<LexicalMatrix[]>([]);
  const [corpus, setCorpus] = useState<CorpusVocabEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<'matrix' | 'corpus' | 'drill'>('matrix');
  const [query, setQuery] = useState(initialSearch);
  const [category, setCategory] = useState('All');
  const [levelFilter, setLevelFilter] = useState<'All' | CEFRLevel>('All');
  const [selectedMatrix, setSelectedMatrix] = useState<LexicalMatrix | null>(
    null
  );

  // Drill state
  const [drillType, setDrillType] = useState<'cline' | 'verb'>('cline');
  const [clineIdx, setClineIdx] = useState(0);
  const [clineSelected, setClineSelected] = useState('');
  const [clineChecked, setClineChecked] = useState(false);
  const [drillScore, setDrillScore] = useState({ correct: 0, total: 0 });

  const [verbIdx, setVerbIdx] = useState(0);
  const [v2Input, setV2Input] = useState('');
  const [v3Input, setV3Input] = useState('');
  const [verbChecked, setVerbChecked] = useState(false);

  useEffect(() => {
    Promise.all([loadLexicalMatrices(), loadCorpusVocab()]).then(([m, c]) => {
      setMatrices(m);
      setCorpus(c);
      setLoading(false);
    });
  }, []);

  const categories = useMemo(() => {
    const set = new Set(matrices.map((m) => m.category));
    return ['All', ...Array.from(set)];
  }, [matrices]);

  const filteredMatrices = useMemo(() => {
    const q = query.trim().toLowerCase();
    return matrices.filter((m) => {
      if (category !== 'All' && m.category !== category) return false;
      if (!q) return true;
      if (m.seed_word.toLowerCase().includes(q)) return true;
      if (m.core_concept_th.includes(q)) return true;
      return m.cline.some(
        (c) =>
          c.word.toLowerCase().includes(q) ||
          c.word_family.noun.some((w) => w.toLowerCase().includes(q)) ||
          c.word_family.verb.some((w) => w.toLowerCase().includes(q)) ||
          c.word_family.adj.some((w) => w.toLowerCase().includes(q)) ||
          c.etymology.roots.some((r) =>
            r.cognates.some((cog) => cog.toLowerCase().includes(q))
          )
      );
    });
  }, [matrices, category, query]);

  const filteredCorpus = useMemo(() => {
    const q = query.trim().toLowerCase();
    return corpus
      .filter((item) => {
        if (levelFilter !== 'All' && item.level !== levelFilter) return false;
        if (!q) return true;
        return (
          item.word.toLowerCase().includes(q) ||
          item.sourceBook.toLowerCase().includes(q)
        );
      })
      .slice(0, 80);
  }, [corpus, levelFilter, query]);

  const totalUniqueWords = useMemo(() => {
    const s = new Set<string>();
    for (const m of matrices) {
      s.add(m.seed_word.toLowerCase());
      for (const c of m.cline) {
        s.add(c.word.toLowerCase());
        c.word_family.noun.forEach((w) => s.add(w.toLowerCase()));
        c.word_family.verb.forEach((w) => s.add(w.toLowerCase()));
        c.word_family.adj.forEach((w) => s.add(w.toLowerCase()));
        c.word_family.adv.forEach((w) => s.add(w.toLowerCase()));
        c.etymology.roots.forEach((r) =>
          r.cognates.forEach((cog) => s.add(cog.toLowerCase()))
        );
      }
    }
    for (const item of corpus) s.add(item.word.toLowerCase());
    return s.size;
  }, [matrices, corpus]);

  // Build Nuance Cline Quiz Deck
  const clineDeck = useMemo<ClineQuizItem[]>(() => {
    const items: ClineQuizItem[] = [];
    for (const m of matrices) {
      for (const c of m.cline) {
        const regex = new RegExp(`\\b${c.word}\\b`, 'i');
        if (regex.test(c.context_example)) {
          const opts = m.cline.map((x) => x.word).slice(0, 4);
          if (!opts.includes(c.word)) {
            opts[0] = c.word;
          }
          items.push({
            seedWord: m.seed_word,
            level: c.level,
            register: c.register,
            nuanceTh: c.nuance_th,
            blankedSentence: c.context_example.replace(regex, '_____'),
            answer: c.word,
            options: opts,
          });
        }
      }
    }
    return items;
  }, [matrices]);

  // Build Verb Conjugation Deck
  const verbDeck = useMemo<VerbForms[]>(() => {
    const map = new Map<string, VerbForms>();
    for (const m of matrices) {
      for (const c of m.cline) {
        for (const conj of Object.values(c.word_family.verb_conjugations ?? {})) {
          if (!map.has(conj.base)) {
            map.set(conj.base, conj);
          }
        }
      }
    }
    return Array.from(map.values());
  }, [matrices]);

  const currentClineQ = clineDeck[clineIdx % Math.max(1, clineDeck.length)];
  const currentVerbQ = verbDeck[verbIdx % Math.max(1, verbDeck.length)];

  const handleCheckCline = () => {
    if (!currentClineQ || !clineSelected) return;
    setClineChecked(true);
    const ok = clineSelected === currentClineQ.answer;
    setDrillScore((s) => ({
      correct: s.correct + (ok ? 1 : 0),
      total: s.total + 1,
    }));
  };

  const handleNextCline = () => {
    setClineIdx((i) => (i + 7) % Math.max(1, clineDeck.length));
    setClineSelected('');
    setClineChecked(false);
  };

  const handleCheckVerb = () => {
    if (!currentVerbQ) return;
    setVerbChecked(true);
    const ok =
      v2Input.trim().toLowerCase() === currentVerbQ.past.toLowerCase() &&
      v3Input.trim().toLowerCase() === currentVerbQ.pastParticiple.toLowerCase();
    setDrillScore((s) => ({
      correct: s.correct + (ok ? 1 : 0),
      total: s.total + 1,
    }));
  };

  const handleNextVerb = () => {
    setVerbIdx((i) => (i + 5) % Math.max(1, verbDeck.length));
    setV2Input('');
    setV3Input('');
    setVerbChecked(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#fafaf9] dark:bg-[#0b0f17] overflow-y-auto">
      <div className="max-w-2xl mx-auto px-4 py-4 space-y-4 pb-16">
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-2">
          {selectedMatrix ? (
            <button
              type="button"
              onClick={() => setSelectedMatrix(null)}
              className="flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>กลับไปรายการคำศัพท์</span>
            </button>
          ) : (
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                3D Lexical Matrix & Corpus
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {totalUniqueWords.toLocaleString()} คำศัพท์เชื่อมโยง A1→C2, Word Family, การผันกริยา และรากศัพท์
              </p>
            </div>
          )}
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
            aria-label="Close lexicon"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {loading ? (
          <div className="py-12 text-center text-sm text-slate-500">
            กำลังโหลดฐานข้อมูลคำศัพท์...
          </div>
        ) : selectedMatrix ? (
          <LexicalMatrixCard matrix={selectedMatrix} initialWord={query} />
        ) : (
          <>
            {/* Mode Switch */}
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setMode('matrix')}
                className={`h-10 rounded-xl text-xs font-semibold ${
                  mode === 'matrix'
                    ? 'bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                Matrix ({matrices.length})
              </button>
              <button
                type="button"
                onClick={() => setMode('corpus')}
                className={`h-10 rounded-xl text-xs font-semibold ${
                  mode === 'corpus'
                    ? 'bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                Corpus ({corpus.length.toLocaleString()})
              </button>
              <button
                type="button"
                onClick={() => setMode('drill')}
                className={`h-10 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 ${
                  mode === 'drill'
                    ? 'bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                <Dumbbell className="w-3.5 h-3.5" />
                <span>Drill Quiz</span>
              </button>
            </div>

            {mode !== 'drill' && (
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="ค้นหาคำศัพท์, รากศัพท์, คำพ้อง หรือชื่อหนังสือ..."
                  className="w-full h-10 pl-10 pr-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            )}

            {mode === 'matrix' && (
              <>
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap ${
                        category === cat
                          ? 'bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-300'
                          : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="space-y-2.5">
                  {filteredMatrices.map((m) => (
                    <button
                      key={m.seed_word}
                      type="button"
                      onClick={() => setSelectedMatrix(m)}
                      className="w-full text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-2 hover:border-amber-400 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-baseline gap-2">
                          <span className="text-lg font-bold capitalize text-slate-900 dark:text-white">
                            {m.seed_word}
                          </span>
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            {m.core_concept_th}
                          </span>
                        </div>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          {m.category}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {m.cline.map((c) => (
                          <span
                            key={c.word}
                            className="text-xs px-2 py-0.5 rounded-lg bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300"
                          >
                            <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 mr-1">
                              {c.level}
                            </span>
                            {c.word}
                          </span>
                        ))}
                      </div>
                    </button>
                  ))}
                </div>
              </>
            )}

            {mode === 'corpus' && (
              <>
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {(['All', ...CEFR_LEVELS] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setLevelFilter(lvl)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
                        levelFilter === lvl
                          ? 'bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950'
                          : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>

                <div className="space-y-2.5">
                  {filteredCorpus.map((item) => {
                    const isSaved = savedVocab.some(
                      (v) => v.word.toLowerCase() === item.word.toLowerCase()
                    );
                    return (
                      <div
                        key={item.word}
                        className="bg-white dark:bg-[#181B22] border border-[#E4DDD0] dark:border-[#2B303C] rounded-2xl p-4 space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="px-2 py-0.5 rounded bg-amber-700/12 dark:bg-amber-500/20 text-amber-900 dark:text-amber-300 text-[11px] font-bold">
                                {item.level}
                              </span>
                              {item.pos && (
                                <span className="px-2 py-0.5 rounded bg-[#EFEAE0] dark:bg-[#222630] text-stone-700 dark:text-stone-300 text-[11px] font-medium">
                                  {item.pos}
                                </span>
                              )}
                              <span className="text-lg font-bold text-stone-900 dark:text-stone-100">
                                {item.word}
                              </span>
                            </div>
                            {item.meaningTh && (
                              <div className="text-sm font-medium text-stone-800 dark:text-stone-200 mt-1">
                                {item.meaningTh}
                              </div>
                            )}
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                speechService.playSingle({
                                  id: item.word,
                                  text: item.word,
                                })
                              }
                              className="p-2 rounded-lg text-stone-500 hover:bg-[#EFEAE0] dark:hover:bg-[#222630]"
                              aria-label="Pronounce word"
                            >
                              <Volume2 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                toggleSaveVocab({
                                  id: `corpus-${item.word}`,
                                  word: item.word,
                                  level: item.level,
                                  meaningTh: item.meaningTh || `จากหนังสือ ${item.sourceBook}`,
                                  exampleEn: item.contextSentence,
                                  exampleTh: item.contextSentenceTh || '',
                                })
                              }
                              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1 ${
                                isSaved
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-[#EFEAE0] dark:bg-[#222630] text-stone-800 dark:text-stone-200'
                              }`}
                            >
                              {isSaved && <Check className="w-3 h-3" />}
                              <span>{isSaved ? 'Saved' : 'Save'}</span>
                            </button>
                          </div>
                        </div>

                        {item.usagePattern && (
                          <div className="px-2.5 py-1.5 rounded-lg bg-[#FAF8F4] dark:bg-[#222630] text-xs font-mono text-amber-800 dark:text-amber-300">
                            Pattern: {item.usagePattern}
                          </div>
                        )}

                        <div className="p-3 rounded-xl bg-[#FAF8F4] dark:bg-[#222630]/70 space-y-1">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm text-stone-800 dark:text-stone-200 reading-serif leading-relaxed">
                              "{item.contextSentence}"
                            </p>
                            <button
                              type="button"
                              onClick={() =>
                                speechService.playSingle({
                                  id: `corp-s-${item.word}`,
                                  text: item.contextSentence,
                                })
                              }
                              className="p-1 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 shrink-0"
                              aria-label="Listen to context sentence"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          {item.contextSentenceTh && (
                            <p className="type-body-th text-xs text-stone-600 dark:text-stone-400">
                              {item.contextSentenceTh}
                            </p>
                          )}
                        </div>

                        {item.wordFamily && (
                          <div className="flex flex-wrap gap-1.5 text-[11px]">
                            {item.wordFamily.noun?.length > 0 && (
                              <span className="px-2 py-0.5 rounded bg-[#EFEAE0] dark:bg-[#222630] text-stone-700 dark:text-stone-300">
                                <strong>N:</strong> {item.wordFamily.noun.join(', ')}
                              </span>
                            )}
                            {item.wordFamily.verb?.length > 0 && (
                              <span className="px-2 py-0.5 rounded bg-[#EFEAE0] dark:bg-[#222630] text-stone-700 dark:text-stone-300">
                                <strong>V:</strong> {item.wordFamily.verb.join(', ')}
                              </span>
                            )}
                            {item.wordFamily.adj?.length > 0 && (
                              <span className="px-2 py-0.5 rounded bg-[#EFEAE0] dark:bg-[#222630] text-stone-700 dark:text-stone-300">
                                <strong>Adj:</strong> {item.wordFamily.adj.join(', ')}
                              </span>
                            )}
                            {item.wordFamily.adv?.length > 0 && (
                              <span className="px-2 py-0.5 rounded bg-[#EFEAE0] dark:bg-[#222630] text-stone-700 dark:text-stone-300">
                                <strong>Adv:</strong> {item.wordFamily.adv.join(', ')}
                              </span>
                            )}
                          </div>
                        )}

                        {item.wordFamily?.verb_conjugations &&
                          Object.values(item.wordFamily.verb_conjugations).map((conj) => (
                            <div
                              key={conj.base}
                              className="text-[11px] px-2.5 py-1.5 rounded-lg border border-[#E4DDD0] dark:border-[#2B303C] text-stone-600 dark:text-stone-300 font-mono"
                            >
                              V1: {conj.base} · V1-s: {conj.thirdPerson} · V2: {conj.past} · V3: {conj.pastParticiple} · V-ing: {conj.presentParticiple}
                            </div>
                          ))}

                        <div className="flex items-center justify-between gap-2 text-[11px] text-stone-500 dark:text-stone-400">
                          {item.etymologyHint && (
                            <span className="truncate">Root: {item.etymologyHint}</span>
                          )}
                          <span className="shrink-0">Book: {item.sourceBook}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {mode === 'drill' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setDrillType('cline')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
                        drillType === 'cline'
                          ? 'bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-300'
                          : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      Nuance Cline Quiz
                    </button>
                    <button
                      type="button"
                      onClick={() => setDrillType('verb')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
                        drillType === 'verb'
                          ? 'bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-300'
                          : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      Verb Conjugation (V1→V2/V3)
                    </button>
                  </div>
                  <div className="text-xs font-semibold text-slate-500">
                    Score: {drillScore.correct}/{drillScore.total}
                  </div>
                </div>

                {drillType === 'cline' && currentClineQ && (
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 font-bold">
                        {currentClineQ.level} · {currentClineQ.register}
                      </span>
                      <span>Seed: {currentClineQ.seedWord}</span>
                    </div>

                    <div className="space-y-2">
                      <p className="text-base font-semibold text-slate-900 dark:text-white reading-serif leading-relaxed">
                        {currentClineQ.blankedSentence}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Hint: {currentClineQ.nuanceTh}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      {currentClineQ.options.map((opt) => {
                        const isSel = clineSelected === opt;
                        let cls =
                          'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800';
                        if (clineChecked) {
                          if (opt === currentClineQ.answer) {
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
                            disabled={clineChecked}
                            onClick={() => setClineSelected(opt)}
                            className={`p-3 rounded-xl border text-sm font-medium transition-colors ${cls}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>

                    {!clineChecked ? (
                      <button
                        type="button"
                        disabled={!clineSelected}
                        onClick={handleCheckCline}
                        className="w-full h-11 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-sm font-semibold disabled:opacity-40"
                      >
                        ตรวจคำตอบ
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleNextCline}
                        className="w-full h-11 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-sm font-semibold"
                      >
                        ข้อถัดไป
                      </button>
                    )}
                  </div>
                )}

                {drillType === 'verb' && currentVerbQ && (
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-[11px] uppercase tracking-wider text-amber-600 dark:text-amber-400 font-semibold">
                          Verb Base (V1)
                        </span>
                        <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                          {currentVerbQ.base}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          speechService.playSingle({
                            id: currentVerbQ.base,
                            text: currentVerbQ.base,
                          })
                        }
                        className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs text-slate-500 mb-1">
                          V2 (Past Simple)
                        </label>
                        <input
                          type="text"
                          disabled={verbChecked}
                          value={v2Input}
                          onChange={(e) => setV2Input(e.target.value)}
                          placeholder="e.g. felt"
                          className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-500 mb-1">
                          V3 (Past Participle)
                        </label>
                        <input
                          type="text"
                          disabled={verbChecked}
                          value={v3Input}
                          onChange={(e) => setV3Input(e.target.value)}
                          placeholder="e.g. felt"
                          className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-sm"
                        />
                      </div>
                    </div>

                    {verbChecked && (
                      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 space-y-1 text-xs">
                        <div className="flex items-center gap-1.5 font-semibold">
                          {v2Input.trim().toLowerCase() ===
                            currentVerbQ.past.toLowerCase() &&
                          v3Input.trim().toLowerCase() ===
                            currentVerbQ.pastParticiple.toLowerCase() ? (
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
                                เฉลย: V2 = {currentVerbQ.past}, V3 ={' '}
                                {currentVerbQ.pastParticiple}
                              </span>
                            </>
                          )}
                        </div>
                        <div className="text-slate-500">
                          V1-s: {currentVerbQ.thirdPerson} · V-ing:{' '}
                          {currentVerbQ.presentParticiple}
                        </div>
                      </div>
                    )}

                    {!verbChecked ? (
                      <button
                        type="button"
                        disabled={!v2Input.trim() || !v3Input.trim()}
                        onClick={handleCheckVerb}
                        className="w-full h-11 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-sm font-semibold disabled:opacity-40"
                      >
                        ตรวจการผันกริยา
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleNextVerb}
                        className="w-full h-11 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-sm font-semibold"
                      >
                        คำถัดไป
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
