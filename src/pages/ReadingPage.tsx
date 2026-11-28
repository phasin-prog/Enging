import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Bookmark,
  Check,
  Languages,
  NotebookPen,
  Quote,
  Search,
  Shuffle,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { CEFR_LEVELS } from '../data/curriculumMeta';
import { THINKER_QUOTES } from '../data/thinkerQuotes';
import { useApp } from '../context/useApp';
import { speechService } from '../services/tts';
import type { Article, CEFRLevel, TopicCategory } from '../types';

const TOPICS: ('All' | TopicCategory)[] = [
  'All',
  'Philosophy',
  'Psychology',
  'Literature',
  'Everyday Life',
  'Society & Culture',
  'Critical Thinking',
  'History',
  'Science',
];

const PAGE_SIZE = 24;

interface ReadingPageProps {
  onOpenArticle: (article: Article) => void;
  onOpenIpaLab: () => void;
}

export const ReadingPage: React.FC<ReadingPageProps> = ({
  onOpenArticle,
  onOpenIpaLab,
}) => {
  const { articles, bookmarks, upsertNotebook } = useApp();
  const [levelFilter, setLevelFilter] = useState<'All' | CEFRLevel>('All');
  const [topicFilter, setTopicFilter] = useState<'All' | TopicCategory>('All');
  const [query, setQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [quoteIdx, setQuoteIdx] = useState(() =>
    Math.floor(Math.random() * THINKER_QUOTES.length)
  );
  const [quoteSaved, setQuoteSaved] = useState(false);

  const currentQuote = THINKER_QUOTES[quoteIdx % THINKER_QUOTES.length];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((a) => {
      if (levelFilter !== 'All' && a.level !== levelFilter) return false;
      if (topicFilter !== 'All' && a.topic !== topicFilter) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.titleTh.toLowerCase().includes(q) ||
        a.topic.toLowerCase().includes(q)
      );
    });
  }, [articles, levelFilter, topicFilter, query]);

  const visibleArticles = filtered.slice(0, visibleCount);

  return (
    <div className="space-y-4 pb-8">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="type-display text-stone-900 dark:text-stone-100">
            Reading Library
          </h1>
          <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-400 mt-1 tabular-nums">
            คลังบทความ {articles.length.toLocaleString()} เรื่อง · แตะคำศัพท์ได้ทุกคำ · Karaoke Audio
          </p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              const pool = filtered.length > 0 ? filtered : articles;
              if (pool.length > 0) {
                const pick = pool[Math.floor(Math.random() * pool.length)];
                onOpenArticle(pick);
              }
            }}
            className="h-10 px-3 rounded-xl bg-stone-900 dark:bg-amber-500 text-white dark:text-amber-950 text-xs font-semibold flex items-center gap-1.5"
            title="สุ่มบทความ"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>สุ่มบทความ</span>
          </button>
          <button
            type="button"
            onClick={onOpenIpaLab}
            className="h-10 px-3 rounded-xl bg-white dark:bg-[#181B22] border border-[#E4DDD0] dark:border-[#2B303C] text-xs font-semibold text-amber-800 dark:text-amber-400 flex items-center gap-1.5 hover:border-amber-500 transition-colors"
          >
            <Languages className="w-4 h-4" />
            <span>IPA 44</span>
          </button>
        </div>
      </div>

      {/* Thinker's Core Quote Card */}
      <div className="bg-white dark:bg-[#181B22] border border-[#E4DDD0] dark:border-[#2B303C] rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-800 dark:text-amber-400">
            <Quote className="w-4 h-4" />
            <span>
              {currentQuote.author} · {currentQuote.work} ({currentQuote.level})
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() =>
                speechService.playSingle({
                  id: currentQuote.id,
                  text: currentQuote.quoteEn,
                })
              }
              className="p-1.5 rounded-lg text-stone-500 hover:bg-[#EFEAE0] dark:hover:bg-[#222630]"
              aria-label="Listen to quote"
            >
              <Volume2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={async () => {
                await upsertNotebook({
                  title: `Quote: ${currentQuote.author}`,
                  sentenceEn: currentQuote.quoteEn,
                  translationTh: currentQuote.quoteTh,
                  note: `${currentQuote.work} (${currentQuote.level})`,
                  level: currentQuote.level,
                });
                setQuoteSaved(true);
              }}
              className="p-1.5 rounded-lg text-stone-500 hover:bg-[#EFEAE0] dark:hover:bg-[#222630]"
              aria-label="Save quote to notebook"
            >
              {quoteSaved ? (
                <Check className="w-4 h-4 text-emerald-600" />
              ) : (
                <NotebookPen className="w-4 h-4" />
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setQuoteIdx((i) => (i + 1) % THINKER_QUOTES.length);
                setQuoteSaved(false);
              }}
              className="px-2.5 py-1 rounded-lg bg-[#EFEAE0] dark:bg-[#222630] text-[11px] font-semibold text-stone-700 dark:text-stone-200 flex items-center gap-1"
            >
              <Shuffle className="w-3 h-3" />
              <span>ถัดไป</span>
            </button>
          </div>
        </div>
        <p className="text-base font-semibold text-stone-900 dark:text-stone-100 reading-serif leading-relaxed">
          "{currentQuote.quoteEn}"
        </p>
        <p className="type-body-th text-xs text-stone-600 dark:text-stone-400">
          {currentQuote.quoteTh}
        </p>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-3.5" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setVisibleCount(PAGE_SIZE);
          }}
          placeholder="ค้นหาชื่อหนังสือ, บทความ หรือหัวข้อ..."
          className="w-full h-11 pl-10 pr-4 rounded-xl bg-white dark:bg-[#181B22] border border-[#E4DDD0] dark:border-[#2B303C] text-sm text-stone-900 dark:text-stone-100 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-600"
        />
      </div>

      {/* Level Filter */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {(['All', ...CEFR_LEVELS] as const).map((lvl) => (
          <button
            key={lvl}
            type="button"
            onClick={() => {
              setLevelFilter(lvl);
              setVisibleCount(PAGE_SIZE);
            }}
            className={`h-9 px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
              levelFilter === lvl
                ? 'bg-stone-900 text-stone-50 dark:bg-amber-500 dark:text-amber-950'
                : 'bg-white dark:bg-[#181B22] border border-[#E4DDD0] dark:border-[#2B303C] text-stone-600 dark:text-stone-300 hover:border-stone-400'
            }`}
          >
            {lvl}
          </button>
        ))}
      </div>

      {/* Topic Filter */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {TOPICS.map((topic) => (
          <button
            key={topic}
            type="button"
            onClick={() => {
              setTopicFilter(topic);
              setVisibleCount(PAGE_SIZE);
            }}
            className={`h-8 px-3 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
              topicFilter === topic
                ? 'bg-amber-700/12 text-amber-900 dark:bg-amber-500/20 dark:text-amber-300 font-semibold'
                : 'bg-[#EFEAE0] dark:bg-[#222630] text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
            }`}
          >
            {topic}
          </button>
        ))}
      </div>

      <div className="text-xs text-stone-500 dark:text-stone-400 tabular-nums">
        แสดง {visibleArticles.length} จาก {filtered.length.toLocaleString()} บทความ
      </div>

      {/* Articles */}
      <div className="space-y-2.5">
        {visibleArticles.length === 0 ? (
          <div className="p-8 text-center rounded-2xl bg-white dark:bg-[#181B22] border border-[#E4DDD0] dark:border-[#2B303C] text-sm text-stone-500">
            ไม่พบบทความที่ตรงกับเงื่อนไข
          </div>
        ) : (
          visibleArticles.map((article) => {
            const hasBookmark = Boolean(bookmarks[article.id]);
            return (
              <button
                key={article.id}
                type="button"
                onClick={() => onOpenArticle(article)}
                className="w-full text-left bg-white dark:bg-[#181B22] border border-[#E4DDD0] dark:border-[#2B303C] rounded-2xl p-4 space-y-2 hover:border-amber-600/60 dark:hover:border-amber-500/60 transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[11px] font-semibold">
                    <span className="px-2 py-0.5 rounded-md bg-[#EFEAE0] dark:bg-[#222630] text-stone-800 dark:text-stone-200">
                      {article.level}
                    </span>
                    <span className="text-amber-800 dark:text-amber-400">
                      {article.topic}
                    </span>
                    {article.isDailyFeatured && (
                      <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                        <Sparkles className="w-3 h-3" />
                        Featured
                      </span>
                    )}
                  </div>
                  {hasBookmark && (
                    <Bookmark className="w-4 h-4 fill-amber-600 text-amber-600 dark:fill-amber-400 dark:text-amber-400" />
                  )}
                </div>

                <div>
                  <h2 className="text-base sm:text-lg font-bold text-stone-900 dark:text-stone-100 reading-serif leading-snug">
                    {article.title}
                  </h2>
                  <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5 line-clamp-1">
                    {article.titleTh}
                  </p>
                </div>

                <div className="flex items-center justify-between text-[11px] text-stone-500 dark:text-stone-400 pt-0.5 tabular-nums">
                  <span className="flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5" />
                    {article.readingTimeMin} min · {article.vocabulary.length} tagged vocab
                  </span>
                  <span className="flex items-center gap-1">
                    <Volume2 className="w-3.5 h-3.5" />
                    {article.difficulty.sentenceLength}
                  </span>
                </div>
              </button>
            );
          })
        )}
      </div>

      {visibleCount < filtered.length && (
        <button
          type="button"
          onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
          className="w-full h-11 rounded-xl bg-white dark:bg-[#181B22] border border-[#E4DDD0] dark:border-[#2B303C] text-xs font-semibold text-stone-800 dark:text-stone-200 hover:border-amber-600 transition-colors"
        >
          โหลดบทความเพิ่มอีก ({filtered.length - visibleCount} เรื่องที่เหลือ)
        </button>
      )}
    </div>
  );
};
