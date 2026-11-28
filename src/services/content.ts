import { CEFR_LEVELS } from '../data/curriculumMeta';
import type { Article, CEFRLevel, CorpusVocabEntry, Lesson, LexicalMatrix } from '../types';

const lessonsCache = new Map<CEFRLevel, Lesson[]>();
const articlesCache = new Map<CEFRLevel, Article[]>();
let matricesCache: LexicalMatrix[] | null = null;
let corpusCache: CorpusVocabEntry[] | null = null;

const BASE = import.meta.env.BASE_URL || '/';

export async function loadLexicalMatrices(): Promise<LexicalMatrix[]> {
  if (matricesCache) return matricesCache;
  const res = await fetch(`${BASE}content/lexicon/matrices.json`);
  if (!res.ok) return [];
  matricesCache = (await res.json()) as LexicalMatrix[];
  return matricesCache;
}

export async function loadCorpusVocab(): Promise<CorpusVocabEntry[]> {
  if (corpusCache) return corpusCache;
  const res = await fetch(`${BASE}content/lexicon/corpus_vocab.json`);
  if (!res.ok) return [];
  corpusCache = (await res.json()) as CorpusVocabEntry[];
  return corpusCache;
}

export async function loadLessonsByLevel(level: CEFRLevel): Promise<Lesson[]> {
  if (lessonsCache.has(level)) {
    return lessonsCache.get(level)!;
  }
  const slug = level.toLowerCase();
  const res = await fetch(`${BASE}content/${slug}/lessons.json`);
  if (!res.ok) {
    throw new Error(`Failed to load lessons for ${level}`);
  }
  const data = (await res.json()) as Lesson[];
  lessonsCache.set(level, data);
  return data;
}

export async function loadArticlesByLevel(level: CEFRLevel): Promise<Article[]> {
  if (articlesCache.has(level)) {
    return articlesCache.get(level)!;
  }
  const slug = level.toLowerCase();
  const res = await fetch(`${BASE}content/${slug}/articles.json`);
  if (!res.ok) {
    throw new Error(`Failed to load articles for ${level}`);
  }
  const data = (await res.json()) as Article[];
  articlesCache.set(level, data);
  return data;
}

export async function loadAllLessons(): Promise<Lesson[]> {
  const results = await Promise.all(CEFR_LEVELS.map(loadLessonsByLevel));
  return results.flat();
}

export async function loadAllArticles(): Promise<Article[]> {
  const results = await Promise.all(CEFR_LEVELS.map(loadArticlesByLevel));
  return results.flat();
}

export async function findArticleById(articleId: string): Promise<Article | undefined> {
  const all = await loadAllArticles();
  return all.find((a) => a.id === articleId);
}
