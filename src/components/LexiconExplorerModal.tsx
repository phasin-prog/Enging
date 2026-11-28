import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, Search, Volume2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CEFR_LEVELS } from '../data/curriculumMeta';
import { loadCorpusVocab, loadLexicalMatrices } from '../services/content';
import { speechService } from '../services/tts';
import type { CEFRLevel, CorpusVocabEntry, LexicalMatrix } from '../types';
import { LexicalMatrixCard } from './LexicalMatrixCard';

interface LexiconExplorerModalProps {
  onClose: () => void;
  initialSearch?: string;
}

export const LexiconExplorerModal: React.FC<LexiconExplorerModalProps> = ({
  onClose,
  initialSearch = '',
}) => {
  const { savedVocab, toggleSaveVocab } = useApp();
  const [matrices, setMatrices] = useState<LexicalMatrix[]>([]);
  const [corpus, setCorpus] = useState<CorpusVocabEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<'matrix' | 'corpus'>('matrix');
  const [query, setQuery] = useState(initialSearch);
  const [category, setCategory] = useState('All');
  const [levelFilter, setLevelFilter] = useState<'All' | CEFRLevel>('All');
  const [selectedMatrix, setSelectedMatrix] = useState<LexicalMatrix | null>(
    null
  );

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
      .slice(0, 80); // Render top 80 matches smoothly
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
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMode('matrix')}
                className={`h-10 rounded-xl text-xs font-semibold ${
                  mode === 'matrix'
                    ? 'bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                Lexical Matrix ({matrices.length} Seeds)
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
                PDF Book Corpus ({corpus.length.toLocaleString()} Words)
              </button>
            </div>

            {/* Search */}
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

            {mode === 'matrix' ? (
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
            ) : (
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
                        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 text-[10px] font-bold">
                              {item.level}
                            </span>
                            <span className="text-base font-bold text-slate-900 dark:text-white">
                              {item.word}
                            </span>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                speechService.playSingle({
                                  id: item.word,
                                  text: item.word,
                                })
                              }
                              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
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
                                  meaningTh: `จากหนังสือ ${item.sourceBook}`,
                                  exampleEn: item.contextSentence,
                                  exampleTh: '',
                                })
                              }
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium flex items-center gap-1 ${
                                isSaved
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                              }`}
                            >
                              {isSaved && <Check className="w-3 h-3" />}
                              <span>{isSaved ? 'Saved' : 'Save'}</span>
                            </button>
                          </div>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 reading-serif">
                          "{item.contextSentence}"
                        </p>
                        <div className="text-[10px] text-slate-400">
                          Source: {item.sourceBook}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
};
