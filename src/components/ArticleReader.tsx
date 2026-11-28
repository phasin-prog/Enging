import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Focus,
  Home,
  Languages,
  Layers,
  NotebookPen,
  Pause,
  Play,
  Repeat,
  Shuffle,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { useApp } from '../context/useApp';
import { loadCorpusVocab, loadLexicalMatrices } from '../services/content';
import { speechService } from '../services/tts';
import type { Article, CorpusVocabEntry, LexicalMatrix, VocabItem } from '../types';
import { LexicalMatrixCard } from './LexicalMatrixCard';

type PronunciationMode = 'listen' | 'read' | 'repeat' | 'shadowing' | 'independent';

const PRONUNCIATION_MODES: { id: PronunciationMode; label: string; descTh: string }[] = [
  { id: 'listen', label: 'Listen', descTh: 'ฟังเสียงต้นแบบทั้งบทความเพื่อจับสำเนียงและจังหวะ' },
  { id: 'read', label: 'Read', descTh: 'อ่านตามข้อความไปพร้อมกับไฮไลต์เสียง (Karaoke)' },
  { id: 'repeat', label: 'Repeat', descTh: 'กดฟังทีละประโยคหรือเปิดวนซ้ำแล้วพูดตาม' },
  { id: 'shadowing', label: 'Shadowing', descTh: 'พูดตามเสียงทันทีโดยพยายามรักษาจังหวะและน้ำเสียง' },
  { id: 'independent', label: 'Independent', descTh: 'อ่านออกเสียงด้วยตัวเองโดยไม่เปิดเสียงช่วย' },
];

interface ArticleReaderProps {
  article: Article;
  compact?: boolean;
  onClose?: () => void;
  onGoHome?: () => void;
  onPrevArticle?: () => void;
  onNextArticle?: () => void;
  onRandomArticle?: () => void;
}

export const ArticleReader: React.FC<ArticleReaderProps> = ({
  article,
  compact = false,
  onClose,
  onGoHome,
  onPrevArticle,
  onNextArticle,
  onRandomArticle,
}) => {
  const {
    settings,
    updateSettings,
    savedVocab,
    toggleSaveVocab,
    bookmarks,
    saveReadingBookmark,
    upsertNotebook,
    logStudyTime,
    completeDailyQuestStep,
  } = useApp();

  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [activeSentenceId, setActiveSentenceId] = useState<string | null>(null);
  const [showTranslation, setShowTranslation] = useState(settings.showThaiTranslationDefault);
  const [repeatMode, setRepeatMode] = useState<'none' | 'one' | 'all'>('none');
  const [mode, setMode] = useState<PronunciationMode>('listen');
  const [blindMode, setBlindMode] = useState(false);
  const [clozeMode, setClozeMode] = useState(false);
  const [revealedCloze, setRevealedCloze] = useState<Record<string, boolean>>({});
  const [focusMode, setFocusMode] = useState(false);
  const [focusedParagraphIdx, setFocusedParagraphIdx] = useState(0);
  const [feynmanText, setFeynmanText] = useState('');
  const [feynmanSaved, setFeynmanSaved] = useState(false);
  const [selectedVocab, setSelectedVocab] = useState<VocabItem | null>(null);
  const [matrices, setMatrices] = useState<LexicalMatrix[]>([]);
  const [corpusMap, setCorpusMap] = useState<Map<string, CorpusVocabEntry>>(
    () => new Map()
  );
  const [drilldownMatrix, setDrilldownMatrix] = useState<LexicalMatrix | null>(null);
  const [ttsError, setTtsError] = useState<string | null>(null);
  const [bookmarkSavedToast, setBookmarkSavedToast] = useState(false);
  const [shadowingActive, setShadowingActive] = useState(false);
  const [shadowPauseLeft, setShadowPauseLeft] = useState<number | null>(null);
  const [shadowRate, setShadowRate] = useState<number>(settings.ttsRate || 1.0);

  const studyStartRef = useRef<number>(0);
  const listeningSecondsRef = useRef<number>(0);
  const shadowTimerRef = useRef<number | null>(null);

  useEffect(() => {
    completeDailyQuestStep('readingDone');
  }, [article.id, completeDailyQuestStep]);

  useEffect(() => {
    return () => {
      if (shadowTimerRef.current) window.clearInterval(shadowTimerRef.current);
    };
  }, []);

  useEffect(() => {
    loadLexicalMatrices().then(setMatrices);
    loadCorpusVocab().then((list) => {
      const map = new Map<string, CorpusVocabEntry>();
      for (const item of list) {
        map.set(item.word.toLowerCase(), item);
      }
      setCorpusMap(map);
    });
  }, []);

  const findMatrixForWord = (word: string): LexicalMatrix | undefined => {
    const w = word.toLowerCase();
    return matrices.find(
      (m) =>
        m.seed_word.toLowerCase() === w ||
        m.cline.some(
          (c) =>
            c.word.toLowerCase() === w ||
            c.word_family.noun.some((x) => x.toLowerCase() === w) ||
            c.word_family.verb.some((x) => x.toLowerCase() === w) ||
            c.word_family.adj.some((x) => x.toLowerCase() === w) ||
            c.word_family.adv.some((x) => x.toLowerCase() === w) ||
            Object.values(c.word_family.verb_conjugations ?? {}).some(
              (conj) =>
                conj.past.toLowerCase() === w ||
                conj.pastParticiple.toLowerCase() === w ||
                conj.presentParticiple.toLowerCase() === w ||
                conj.thirdPerson.toLowerCase() === w
            )
        )
    );
  };

  const lookupAnyWord = (rawWord: string, sentenceText: string) => {
    const clean = rawWord.toLowerCase();
    const articleMatch = vocabMap.get(clean);
    if (articleMatch) {
      setSelectedVocab(articleMatch);
      return;
    }

    const matrix = findMatrixForWord(clean);
    if (matrix) {
      const node =
        matrix.cline.find(
          (c) =>
            c.word.toLowerCase() === clean ||
            c.word_family.noun.some((x) => x.toLowerCase() === clean) ||
            c.word_family.verb.some((x) => x.toLowerCase() === clean) ||
            c.word_family.adj.some((x) => x.toLowerCase() === clean) ||
            c.word_family.adv.some((x) => x.toLowerCase() === clean)
        ) ?? matrix.cline[0];

      setSelectedVocab({
        id: `lex-${matrix.seed_word}-${clean}`,
        word: rawWord,
        level: node.level,
        meaningTh: `${node.nuance_th} (กลุ่มคำ: ${matrix.seed_word})`,
        exampleEn: node.context_example,
        exampleTh: node.context_example_th ?? '',
      });
      return;
    }

    const corpusMatch = corpusMap.get(clean);
    if (corpusMatch) {
      setSelectedVocab({
        id: `corpus-${clean}`,
        word: rawWord,
        level: corpusMatch.level,
        meaningTh:
          corpusMatch.meaningTh || `คำศัพท์จากหนังสือ: ${corpusMatch.sourceBook}`,
        exampleEn: corpusMatch.contextSentence,
        exampleTh: corpusMatch.contextSentenceTh || '',
      });
      return;
    }

    setSelectedVocab({
      id: `tap-${clean}`,
      word: rawWord,
      level: article.level,
      meaningTh: 'คำศัพท์จากบริบทในบทความ (กดฟังเสียงหรือบันทึกลงสมุดคำศัพท์ได้)',
      exampleEn: sentenceText,
      exampleTh: '',
    });
  };

  // Flatten sentences for queue playback
  const flatSentences = useMemo(() => {
    const list: {
      id: string;
      pIndex: number;
      sIndex: number;
      text: string;
      textTh: string;
      audioUrl?: string;
    }[] = [];
    article.paragraphs.forEach((p, pIndex) => {
      p.sentences.forEach((s, sIndex) => {
        list.push({
          id: `${p.id}-${s.id}`,
          pIndex,
          sIndex,
          text: s.text,
          textTh: s.textTh,
          audioUrl: s.audioUrl,
        });
      });
    });
    return list;
  }, [article]);

  // Track study time on unmount
  useEffect(() => {
    studyStartRef.current = Date.now();
    return () => {
      speechService.stop();
      const elapsedSec = Math.round((Date.now() - studyStartRef.current) / 1000);
      if (elapsedSec >= 3) {
        logStudyTime(elapsedSec, listeningSecondsRef.current);
      }
    };
  }, [article.id, logStudyTime]);

  useEffect(() => {
    speechService.setRepeatMode(repeatMode);
  }, [repeatMode]);

  const handleModeChange = (nextMode: PronunciationMode) => {
    setMode(nextMode);
    speechService.setRepeatPause(nextMode === 'repeat');
    if (nextMode === 'repeat') {
      setRepeatMode('one');
    } else if (nextMode === 'independent') {
      speechService.stop();
      setIsPlaying(false);
      setIsPaused(false);
      setActiveSentenceId(null);
      setRepeatMode('none');
    } else {
      setRepeatMode('none');
    }
  };

  const startPlaybackFrom = (index: number) => {
    setTtsError(null);
    setIsPlaying(true);
    setIsPaused(false);
    const items = flatSentences.map((s) => ({
      id: s.id,
      text: s.text,
      audioUrl: s.audioUrl,
    }));

    const startTime = Date.now();
    speechService.playQueue(items, index, {
      onStart: (id) => setActiveSentenceId(id),
      onEnd: () => {
        listeningSecondsRef.current += Math.round((Date.now() - startTime) / 1000);
      },
      onFinish: () => {
        setIsPlaying(false);
        setIsPaused(false);
        setActiveSentenceId(null);
      },
      onError: (err) => {
        setTtsError(err);
        setIsPlaying(false);
        setIsPaused(false);
      },
    });
  };

  const playParagraph = (pIndex: number) => {
    const paragraph = article.paragraphs[pIndex];
    if (!paragraph) return;
    setTtsError(null);
    setIsPlaying(true);
    setIsPaused(false);
    const items = paragraph.sentences.map((s) => ({
      id: `${paragraph.id}-${s.id}`,
      text: s.text,
      audioUrl: s.audioUrl,
    }));
    speechService.playQueue(items, 0, {
      onStart: (id) => setActiveSentenceId(id),
      onFinish: () => {
        setIsPlaying(false);
        setIsPaused(false);
        setActiveSentenceId(null);
      },
      onError: (err) => {
        setTtsError(err);
        setIsPlaying(false);
        setIsPaused(false);
      },
    });
  };

  const handlePlayPause = () => {
    if (isPlaying && !isPaused) {
      speechService.pause();
      setIsPaused(true);
    } else if (isPlaying && isPaused) {
      speechService.resume();
      setIsPaused(false);
    } else {
      const startIndex = activeSentenceId
        ? Math.max(
            0,
            flatSentences.findIndex((s) => s.id === activeSentenceId)
          )
        : 0;
      startPlaybackFrom(startIndex);
    }
  };

  const handleStop = () => {
    speechService.stop();
    setIsPlaying(false);
    setIsPaused(false);
    setActiveSentenceId(null);
  };

  const handleSaveBookmark = async () => {
    const active = flatSentences.find((s) => s.id === activeSentenceId);
    const pIdx = active ? active.pIndex : 0;
    const sIdx = active ? active.sIndex : 0;
    await saveReadingBookmark(article.id, pIdx, sIdx);
    setBookmarkSavedToast(true);
    setTimeout(() => setBookmarkSavedToast(false), 2000);
  };

  const fontSizeClass =
    settings.fontSize === 'sm'
      ? 'text-[16px] leading-[1.75] dark:leading-[1.82]'
      : settings.fontSize === 'lg'
        ? 'text-[20px] leading-[1.8] dark:leading-[1.86]'
        : settings.fontSize === 'xl'
          ? 'text-[22px] leading-[1.82] dark:leading-[1.88]'
          : 'text-[18px] leading-[1.78] dark:leading-[1.85]';

  const existingBookmark = bookmarks[article.id];

  // Match vocabulary words inside a sentence for clickable contextual vocab
  const vocabMap = new Map<string, VocabItem>();
  for (const v of article.vocabulary) {
    vocabMap.set(v.word.toLowerCase(), v);
  }

  const renderSentenceText = (text: string, sentenceKey: string) => {
    const tokens = text.split(/(\b[a-zA-Z]+\b)/g);
    let clozePickDone = false;
    return tokens.map((tok, i) => {
      if (!/^[a-zA-Z]{3,}$/.test(tok)) {
        return <React.Fragment key={i}>{tok}</React.Fragment>;
      }
      const isTagged = vocabMap.has(tok.toLowerCase());
      const shouldCloze =
        clozeMode && (isTagged || (!clozePickDone && tok.length >= 6));
      if (shouldCloze) {
        clozePickDone = true;
        const cKey = `${sentenceKey}-${i}`;
        const revealed = Boolean(revealedCloze[cKey]);
        if (!revealed) {
          return (
            <button
              key={i}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setRevealedCloze((prev) => ({ ...prev, [cKey]: true }));
              }}
              className="inline-block min-w-[4.5ch] border border-dashed border-amber-600/70 dark:border-amber-400/70 bg-amber-100/70 dark:bg-amber-500/20 text-transparent rounded-md px-1 mx-0.5 select-none"
              title="Tap to reveal word"
            >
              {tok}
            </button>
          );
        }
      }
      return (
        <button
          key={i}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            lookupAnyWord(tok, text);
          }}
          className={
            isTagged
              ? 'underline decoration-amber-500/70 decoration-2 underline-offset-4 hover:bg-amber-100 dark:hover:bg-amber-500/20 rounded px-0.5 transition-colors font-medium'
              : 'hover:bg-slate-200/70 dark:hover:bg-slate-700/60 rounded px-0.5 transition-colors'
          }
        >
          {tok}
        </button>
      );
    });
  };

  const isVocabSaved = (v: VocabItem) =>
    savedVocab.some(
      (sv) => sv.id === v.id || sv.word.toLowerCase() === v.word.toLowerCase()
    );

  return (
    <div className="space-y-4">
      {/* Header */}
      {!compact && (
        <div className="space-y-3">
          {(onGoHome || onPrevArticle || onRandomArticle || onNextArticle) && (
            <div className="flex items-center justify-between gap-2 pb-1">
              <div className="flex items-center gap-1.5">
                {onGoHome && (
                  <button
                    type="button"
                    onClick={onGoHome}
                    className="h-9 px-3 rounded-xl bg-white dark:bg-[#181B22] border border-[#E4DDD0] dark:border-[#2B303C] text-xs font-semibold text-stone-700 dark:text-stone-200 flex items-center gap-1.5 hover:border-amber-500"
                  >
                    <Home className="w-3.5 h-3.5" />
                    <span>Home</span>
                  </button>
                )}
                {onPrevArticle && (
                  <button
                    type="button"
                    onClick={onPrevArticle}
                    className="h-9 px-2.5 rounded-xl bg-white dark:bg-[#181B22] border border-[#E4DDD0] dark:border-[#2B303C] text-xs font-semibold text-stone-700 dark:text-stone-200 flex items-center gap-1 hover:border-amber-500"
                    title="บทความก่อนหน้า"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>ก่อนหน้า</span>
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                {onRandomArticle && (
                  <button
                    type="button"
                    onClick={onRandomArticle}
                    className="h-9 px-3 rounded-xl bg-stone-900 dark:bg-amber-500 text-white dark:text-amber-950 text-xs font-semibold flex items-center gap-1.5"
                    title="สุ่มบทความใหม่"
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                    <span>สุ่มใหม่</span>
                  </button>
                )}
                {onNextArticle && (
                  <button
                    type="button"
                    onClick={onNextArticle}
                    className="h-9 px-2.5 rounded-xl bg-white dark:bg-[#181B22] border border-[#E4DDD0] dark:border-[#2B303C] text-xs font-semibold text-stone-700 dark:text-stone-200 flex items-center gap-1 hover:border-amber-500"
                    title="บทความถัดไป"
                  >
                    <span>ถัดไป</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                <span className="px-2 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold">
                  {article.level}
                </span>
                <span>{article.topic}</span>
                <span>·</span>
                <span>{article.readingTimeMin} min read</span>
              </div>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 dark:text-white reading-serif">
                {article.title}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                {article.titleTh}
              </p>
            </div>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-full hover:bg-slate-200/70 dark:hover:bg-slate-800 text-slate-500"
                aria-label="Close reader"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Pronunciation Modes */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {PRONUNCIATION_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => handleModeChange(m.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                mode === m.id
                  ? 'bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 px-1">
          {PRONUNCIATION_MODES.find((m) => m.id === mode)?.descTh}
        </p>

        {mode === 'shadowing' && (
          <div className="mt-2.5 p-2.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs">
              <span className="font-semibold text-amber-900 dark:text-amber-200">
                Shadowing Speed:
              </span>
              {[0.8, 1.0, 1.25].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    setShadowRate(r);
                    speechService.setConfig(r, settings.ttsVoiceURI);
                  }}
                  className={`px-2 py-0.5 rounded-md font-bold ${
                    Math.abs(shadowRate - r) < 0.05
                      ? 'bg-amber-600 text-white'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {r}x
                </button>
              ))}
            </div>
            {shadowPauseLeft !== null ? (
              <span className="text-xs font-bold text-rose-600 dark:text-rose-400 animate-pulse">
                🎙️ พูดตามเลย! ประโยคถัดไปใน {shadowPauseLeft}s...
              </span>
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (shadowingActive) {
                    setShadowingActive(false);
                    setShadowPauseLeft(null);
                    if (shadowTimerRef.current)
                      window.clearInterval(shadowTimerRef.current);
                    speechService.stop();
                    setIsPlaying(false);
                    return;
                  }
                  setShadowingActive(true);
                  speechService.setConfig(shadowRate, settings.ttsVoiceURI);
                  const runIdx = (idx: number) => {
                    const s = flatSentences[idx];
                    if (!s) {
                      setShadowingActive(false);
                      setShadowPauseLeft(null);
                      setActiveSentenceId(null);
                      setIsPlaying(false);
                      return;
                    }
                    setIsPlaying(true);
                    setActiveSentenceId(s.id);
                    speechService.playQueue(
                      [{ id: s.id, text: s.text, audioUrl: s.audioUrl }],
                      0,
                      {
                        onFinish: () => {
                          let left = 4;
                          setShadowPauseLeft(left);
                          if (shadowTimerRef.current)
                            window.clearInterval(shadowTimerRef.current);
                          shadowTimerRef.current = window.setInterval(() => {
                            left -= 1;
                            if (left <= 0) {
                              if (shadowTimerRef.current)
                                window.clearInterval(shadowTimerRef.current);
                              setShadowPauseLeft(null);
                              runIdx(idx + 1);
                            } else {
                              setShadowPauseLeft(left);
                            }
                          }, 1000);
                        },
                      }
                    );
                  };
                  runIdx(0);
                }}
                className="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold"
              >
                {shadowingActive
                  ? 'หยุด Shadowing'
                  : 'เริ่มฝึก Shadowing (เว้น 4 วิ/ประโยค)'}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Audio & Reading Controls */}
      <div className="sticky top-2 z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur border border-slate-200 dark:border-slate-800 rounded-2xl p-3 shadow-sm flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={mode === 'independent'}
            onClick={handlePlayPause}
            className="h-11 px-4 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 font-medium text-sm flex items-center gap-2 disabled:opacity-40 active:scale-95 transition-transform"
          >
            {isPlaying && !isPaused ? (
              <>
                <Pause className="w-4 h-4" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                <span>{isPaused ? 'Resume' : 'Read Aloud'}</span>
              </>
            )}
          </button>

          {isPlaying && (
            <button
              type="button"
              onClick={handleStop}
              className="h-11 w-11 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Stop playback"
            >
              <Square className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={() =>
              setRepeatMode((prev) =>
                prev === 'none' ? 'one' : prev === 'one' ? 'all' : 'none'
              )
            }
            className={`h-11 px-3 rounded-xl border text-xs font-medium flex items-center gap-1.5 ${
              repeatMode !== 'none'
                ? 'border-amber-500 bg-amber-50 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
            title="Repeat mode"
          >
            <Repeat className="w-4 h-4" />
            <span>{repeatMode === 'one' ? '1x' : repeatMode === 'all' ? 'All' : 'Off'}</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Speed */}
          <select
            value={settings.ttsRate}
            onChange={(e) =>
              updateSettings({ ttsRate: parseFloat(e.target.value) })
            }
            aria-label="Playback speed"
            className="h-10 px-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs font-semibold text-slate-700 dark:text-slate-200"
          >
            <option value={0.65} className="dark:bg-slate-900">0.65x</option>
            <option value={0.8} className="dark:bg-slate-900">0.8x</option>
            <option value={0.95} className="dark:bg-slate-900">0.95x</option>
            <option value={1.1} className="dark:bg-slate-900">1.1x</option>
            <option value={1.25} className="dark:bg-slate-900">1.25x</option>
          </select>

          {/* Blind Listening Toggle */}
          <button
            type="button"
            onClick={() => setBlindMode((prev) => !prev)}
            className={`h-10 px-2.5 rounded-xl border text-xs font-medium flex items-center gap-1 ${
              blindMode
                ? 'border-amber-600 bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-300'
                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
            title="Blind Listening (ซ่อนข้อความเพื่อฝึกฟัง)"
          >
            {blindMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>Blind</span>
          </button>

          {/* Active Cloze Toggle */}
          <button
            type="button"
            onClick={() => {
              setClozeMode((prev) => !prev);
              setRevealedCloze({});
            }}
            className={`h-10 px-2.5 rounded-xl border text-xs font-medium ${
              clozeMode
                ? 'border-amber-600 bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-300'
                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
            title="Active Cloze Mode (ซ่อนคำสำคัญเพื่อฝึกนึก)"
          >
            Cloze
          </button>

          {/* Paragraph Focus Toggle */}
          <button
            type="button"
            onClick={() => setFocusMode((prev) => !prev)}
            className={`h-10 w-10 rounded-xl border flex items-center justify-center ${
              focusMode
                ? 'border-amber-600 bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-300'
                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
            title="Paragraph Focus Mode (โฟกัสทีละย่อหน้า)"
          >
            <Focus className="w-4 h-4" />
          </button>

          {/* Translation Toggle */}
          <button
            type="button"
            onClick={() => setShowTranslation((prev) => !prev)}
            className={`h-10 px-3 rounded-xl border text-xs font-medium flex items-center gap-1.5 ${
              showTranslation
                ? 'border-slate-900 bg-slate-900 text-white dark:border-slate-200 dark:bg-slate-200 dark:text-slate-900'
                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            <Languages className="w-4 h-4" />
            <span>TH</span>
          </button>

          {/* Bookmark */}
          <button
            type="button"
            onClick={handleSaveBookmark}
            className="h-10 w-10 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            title="Bookmark reading position"
          >
            {bookmarkSavedToast ? (
              <Check className="w-4 h-4 text-emerald-500" />
            ) : (
              <Bookmark
                className={`w-4 h-4 ${
                  existingBookmark ? 'fill-amber-500 text-amber-500' : ''
                }`}
              />
            )}
          </button>
        </div>
      </div>

      {ttsError && (
        <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs">
          {ttsError}
        </div>
      )}

      {existingBookmark && (
        <button
          type="button"
          onClick={() => {
            const idx = flatSentences.findIndex(
              (s) =>
                s.pIndex === existingBookmark.paragraphIndex &&
                s.sIndex === existingBookmark.sentenceIndex
            );
            if (idx >= 0) startPlaybackFrom(idx);
          }}
          className="w-full text-left px-3.5 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-xs text-amber-900 dark:text-amber-200 flex items-center justify-between"
        >
          <span>
            ตำแหน่งที่คั่นไว้ล่าสุด: ย่อหน้าที่ {existingBookmark.paragraphIndex + 1}, ประโยคที่{' '}
            {existingBookmark.sentenceIndex + 1}
          </span>
          <span className="font-semibold underline">เล่นต่อ</span>
        </button>
      )}

      {/* Article Body — Typography First (65-75ch editorial measure) */}
      <div className="bg-white dark:bg-[#181B22] border border-[#E4DDD0] dark:border-[#2B303C] rounded-2xl p-5 sm:p-8 space-y-6">
        {article.paragraphs.map((p, pIndex) => {
          const dimmed = focusMode && focusedParagraphIdx !== pIndex;
          return (
          <div
            key={p.id}
            onClick={() => {
              if (focusMode) setFocusedParagraphIdx(pIndex);
            }}
            className={`space-y-3 group max-w-[68ch] mx-auto transition-opacity ${
              dimmed ? 'opacity-25' : 'opacity-100'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                Paragraph {pIndex + 1}
              </span>
              {mode !== 'independent' && (
                <button
                  type="button"
                  onClick={() => playParagraph(pIndex)}
                  className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>ฟังย่อหน้านี้</span>
                </button>
              )}
            </div>

            <div
              className={`type-reading-en space-y-3 ${fontSizeClass} ${
                blindMode ? 'blur-sm select-none hover:blur-none transition-all' : ''
              }`}
            >
              {p.sentences.map((s, sIndex) => {
                const sid = `${p.id}-${s.id}`;
                const isActive = activeSentenceId === sid;
                const flatIdx = flatSentences.findIndex((fs) => fs.id === sid);
                return (
                  <div
                    key={s.id}
                    onClick={() => {
                      if (mode !== 'independent') {
                        startPlaybackFrom(flatIdx);
                      }
                    }}
                    className={`rounded-xl px-3 py-2 -mx-3 cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-amber-100/90 dark:bg-amber-500/20 text-stone-950 dark:text-amber-50 ring-1 ring-amber-500/50'
                        : 'hover:bg-[#FAF8F4] dark:hover:bg-[#222630]'
                    }`}
                  >
                    <p className="text-stone-900 dark:text-stone-100">
                      {renderSentenceText(s.text, sid)}
                    </p>
                    {showTranslation && (
                      <p className="mt-1.5 font-sans type-body-th text-stone-600 dark:text-stone-400">
                        {s.textTh}
                      </p>
                    )}
                    {existingBookmark?.paragraphIndex === pIndex &&
                      existingBookmark?.sentenceIndex === sIndex && (
                        <span className="inline-block mt-1.5 text-[11px] font-sans uppercase tracking-wider text-amber-700 dark:text-amber-400 font-semibold">
                          ● Bookmarked
                        </span>
                      )}
                  </div>
                );
              })}
            </div>
          </div>
          );
        })}
      </div>

      {/* 1-Sentence Feynman Summary (Generative Learning) */}
      <div className="bg-white dark:bg-[#181B22] border border-[#E4DDD0] dark:border-[#2B303C] rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-stone-900 dark:text-stone-100">
          <NotebookPen className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>Feynman 1-Sentence Summary</span>
        </div>
        <p className="text-xs text-stone-500 dark:text-stone-400">
          สรุปแก่นของบทความนี้ด้วยคำของคุณเอง 1 ประโยค (ไทยหรืออังกฤษ) เพื่อย้ายความจำเข้าสู่ Long-term Memory
        </p>
        <div className="flex gap-2">
          <input
            type="text"
            value={feynmanText}
            onChange={(e) => {
              setFeynmanText(e.target.value);
              setFeynmanSaved(false);
            }}
            placeholder="บทความนี้กำลังบอกว่า..."
            className="flex-1 h-10 px-3 rounded-xl border border-[#E4DDD0] dark:border-[#2B303C] bg-[#FAF8F4] dark:bg-[#222630] text-sm"
          />
          <button
            type="button"
            disabled={!feynmanText.trim()}
            onClick={async () => {
              await upsertNotebook({
                title: `Summary: ${article.title}`,
                sentenceEn: feynmanText.trim(),
                translationTh: article.titleTh,
                note: `Feynman summary (${article.level} · ${article.topic})`,
                level: article.level,
              });
              setFeynmanSaved(true);
            }}
            className="h-10 px-4 rounded-xl bg-stone-900 dark:bg-amber-500 text-white dark:text-amber-950 text-xs font-semibold disabled:opacity-40 shrink-0"
          >
            {feynmanSaved ? 'Saved ✓' : 'Save Note'}
          </button>
        </div>
      </div>

      {/* Contextual Vocabulary Chips */}
      {article.vocabulary.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
            <BookOpen className="w-4 h-4 text-amber-500" />
            <span>Contextual Vocabulary ({article.vocabulary.length})</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            แตะคำศัพท์เพื่อดูความหมาย ตัวอย่างจากบริบท และบันทึกลงสมุดคำศัพท์
          </p>
          <div className="flex flex-wrap gap-2">
            {article.vocabulary.map((v) => {
              const saved = isVocabSaved(v);
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedVocab(v)}
                  className={`px-3 py-1.5 rounded-xl text-sm font-medium border transition-colors flex items-center gap-1.5 ${
                    saved
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  <span>{v.word}</span>
                  {saved && <Check className="w-3.5 h-3.5" />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Contextual Vocabulary Modal / Card */}
      {selectedVocab && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-4"
          onClick={() => setSelectedVocab(null)}
        >
          <div
            className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                  VOCABULARY · {selectedVocab.level}
                </span>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
                  {selectedVocab.word}
                </h3>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    speechService.playSingle({
                      id: selectedVocab.id,
                      text: selectedVocab.word,
                    })
                  }
                  className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                  aria-label="Pronounce word"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedVocab(null)}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-700"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <p className="text-base font-medium text-slate-800 dark:text-slate-200">
              {selectedVocab.meaningTh}
            </p>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 space-y-1">
              <p className="text-sm text-slate-800 dark:text-slate-100 reading-serif">
                "{selectedVocab.exampleEn}"
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {selectedVocab.exampleTh}
              </p>
            </div>

            <button
              type="button"
              onClick={() => toggleSaveVocab(selectedVocab)}
              className={`w-full h-11 rounded-xl font-medium text-sm flex items-center justify-center gap-2 transition-colors ${
                isVocabSaved(selectedVocab)
                  ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                  : 'bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950'
              }`}
            >
              {isVocabSaved(selectedVocab) ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Saved in Vocabulary Notebook</span>
                </>
              ) : (
                <>
                  <Bookmark className="w-4 h-4" />
                  <span>Save Vocabulary</span>
                </>
              )}
            </button>

            {findMatrixForWord(selectedVocab.word) && (
              <button
                type="button"
                onClick={() => {
                  const m = findMatrixForWord(selectedVocab.word);
                  if (m) setDrilldownMatrix(m);
                }}
                className="w-full h-11 rounded-xl border border-amber-400 bg-amber-50 dark:bg-amber-500/15 text-amber-900 dark:text-amber-300 font-semibold text-xs flex items-center justify-center gap-2"
              >
                <Layers className="w-4 h-4" />
                <span>เปิด 3D Lexical Matrix (A1→C2 & การผันกริยา)</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* 3D Lexical Matrix Drill-down Modal */}
      {drilldownMatrix && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs overflow-y-auto p-4"
          onClick={() => setDrilldownMatrix(null)}
        >
          <div
            className="max-w-lg mx-auto bg-[#fafaf9] dark:bg-[#0b0f17] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4 my-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                3D Lexical Matrix Drill-Down
              </span>
              <button
                type="button"
                onClick={() => setDrilldownMatrix(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <LexicalMatrixCard
              matrix={drilldownMatrix}
              initialWord={selectedVocab?.word}
            />
          </div>
        </div>
      )}
    </div>
  );
};
