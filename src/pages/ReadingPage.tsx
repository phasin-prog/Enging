import React, { useMemo, useState } from 'react';
import { Bookmark, BookOpen, Languages, Sparkles } from 'lucide-react';
import { useApp } from '../context/useApp';
import { CEFR_LEVELS } from '../data/curriculumMeta';
import type { Article, CEFRLevel, TopicCategory } from '../types';

const TOPICS: ('All' | TopicCategory)[] = [
  'All',
  'Everyday Life',
  'Psychology',
  'Philosophy',
  'History',
  'Science',
  'Literature',
  'Society & Culture',
  'Critical Thinking',
];

interface ReadingPageProps {
  onOpenArticle: (article: Article) => void;
  onOpenIpaLab: () => void;
}

export const ReadingPage: React.FC<ReadingPageProps> = ({
  onOpenArticle,
  onOpenIpaLab,
}) => {
  const { articles, bookmarks } = useApp();
  const [levelFilter, setLevelFilter] = useState<'All' | CEFRLevel>('All');
  const [topicFilter, setTopicFilter] = useState<'All' | TopicCategory>('All');

  const filtered = useMemo(() => {
    return articles.filter((a) => {
      if (levelFilter !== 'All' && a.level !== levelFilter) return false;
      if (topicFilter !== 'All' && a.topic !== topicFilter) return false;
      return true;
    });
  }, [articles, levelFilter, topicFilter]);

  return (
    <div className="space-y-5 pb-8">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Reading Library
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            คลังบทความพร้อมระบบอ่านออกเสียง Karaoke Highlight และฝึก Shadowing
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenIpaLab}
          className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-amber-600 dark:text-amber-400 flex items-center gap-1.5 shrink-0 hover:border-amber-400"
        >
          <Languages className="w-3.5 h-3.5" />
          <span>IPA 44</span>
        </button>
      </div>

      {/* Level Filter */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {(['All', ...CEFR_LEVELS] as const).map((lvl) => (
          <button
            key={lvl}
            type="button"
            onClick={() => setLevelFilter(lvl)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap ${
              levelFilter === lvl
                ? 'bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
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
            onClick={() => setTopicFilter(topic)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap ${
              topicFilter === topic
                ? 'bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-300'
                : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
            }`}
          >
            {topic}
          </button>
        ))}
      </div>

      {/* Articles */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="p-8 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-500">
            ไม่พบบทความในหมวดหมู่นี้
          </div>
        ) : (
          filtered.map((article) => {
            const hasBookmark = Boolean(bookmarks[article.id]);
            return (
              <button
                key={article.id}
                type="button"
                onClick={() => onOpenArticle(article)}
                className="w-full text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-2 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[11px] font-semibold">
                    <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                      {article.level}
                    </span>
                    <span className="text-amber-600 dark:text-amber-400">
                      {article.topic}
                    </span>
                    {article.isDailyFeatured && (
                      <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                        <Sparkles className="w-3 h-3" />
                        Daily
                      </span>
                    )}
                  </div>
                  {hasBookmark && (
                    <Bookmark className="w-4 h-4 fill-amber-500 text-amber-500" />
                  )}
                </div>

                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white reading-serif">
                    {article.title}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {article.titleTh}
                  </p>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                  <span className="flex items-center gap-1">
                    <BookOpen className="w-3.5 h-3.5" />
                    {article.readingTimeMin} min · {article.vocabulary.length} vocab
                  </span>
                  <span>Sentences: {article.difficulty.sentenceLength}</span>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};
