export type CEFRLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export type LessonStatus = 'not_started' | 'in_progress' | 'completed' | 'mastered';

export type TopicCategory =
  | 'Everyday Life'
  | 'Philosophy'
  | 'Psychology'
  | 'History'
  | 'Science'
  | 'Literature'
  | 'Society & Culture'
  | 'Critical Thinking';

export interface DifficultyMetrics {
  sentenceLength: 'Short' | 'Medium' | 'Long' | 'Complex';
  structureComplexity: number; // 1-5
  vocabDiversity: number; // 1-5
  inferenceLevel: number; // 1-5
}

export type ExerciseType =
  | 'multiple_choice'
  | 'fill_blank'
  | 'sentence_order'
  | 'translation'
  | 'comprehension'
  | 'writing';

export interface Exercise {
  id: string;
  type: ExerciseType;
  prompt: string;
  promptTh?: string;
  options?: string[];
  answer: string;
  acceptedAnswers?: string[];
  hint?: string;
  explanationTh: string;
}

export interface VocabItem {
  id: string;
  word: string;
  level: CEFRLevel;
  meaningTh: string;
  exampleEn: string;
  exampleTh: string;
  articleId?: string;
}

export interface ArticleSentence {
  id: string;
  text: string;
  textTh: string;
  audioUrl?: string; // Optional pre-generated MP3 path for future upgrade
}

export interface ArticleParagraph {
  id: string;
  sentences: ArticleSentence[];
}

export interface Article {
  id: string;
  level: CEFRLevel;
  title: string;
  titleTh: string;
  topic: TopicCategory;
  readingTimeMin: number;
  isDailyFeatured?: boolean;
  audioUrl?: string; // Optional full-article pre-generated MP3
  difficulty: DifficultyMetrics;
  paragraphs: ArticleParagraph[];
  vocabulary: VocabItem[];
}

export interface LessonLearnSection {
  titleTh: string;
  explanationTh: string;
  keyPoints: string[];
  patterns: { pattern: string; meaningTh: string }[];
}

export interface LessonExample {
  en: string;
  th: string;
  context: string;
}

export interface Lesson {
  id: string;
  level: CEFRLevel;
  number: number;
  title: string;
  titleTh: string;
  subtitle: string;
  durationMin: number;
  category: string;
  difficulty: DifficultyMetrics;
  learn: LessonLearnSection;
  examples: LessonExample[];
  articleId: string;
  comprehension: Exercise[];
  practice: Exercise[];
  reviewSummaryTh: string;
}

export interface LevelInfo {
  level: CEFRLevel;
  name: string;
  thaiDesc: string;
  pillars: string[];
}

export interface LessonProgress {
  lessonId: string;
  status: LessonStatus;
  currentStep: number; // 0 to 5
  quizScore: number;
  quizTotal: number;
  attempts: number;
  lastStudiedAt: string;
  masteredAt?: string;
  nextReviewAt?: string;
  reviewInterval?: number;
  reviewCount?: number;
}

export interface SavedVocab extends VocabItem {
  savedAt: string;
  favorite: boolean;
  srsInterval: number; // days
  srsEase: number;
  srsReps: number;
  nextReviewAt: string;
  lastReviewedAt?: string;
}

export interface MistakeEntry {
  id: string;
  lessonId: string;
  lessonTitle: string;
  exerciseId: string;
  prompt: string;
  userAnswer: string;
  correctAnswer: string;
  explanationTh: string;
  confidence?: 'guess' | 'familiar' | 'confident';
  createdAt: string;
  resolved: boolean;
}

export interface NotebookEntry {
  id: string;
  title: string;
  sentenceEn: string;
  translationTh: string;
  note: string;
  level: CEFRLevel;
  createdAt: string;
  updatedAt: string;
}

export interface ReadingBookmark {
  articleId: string;
  paragraphIndex: number;
  sentenceIndex: number;
  updatedAt: string;
}

export interface ActivityStats {
  readingSeconds: number;
  listeningSeconds: number;
  lessonsCompleted: number;
  streakDays: number;
  lastActiveDate: string; // YYYY-MM-DD
  totalQuizzesTaken: number;
  totalQuizCorrect: number;
  dailyHistory: Record<string, { seconds: number; lessons: number }>;
}

export type PlacementMode =
  | 'standard'
  | 'timed'
  | 'hardcore'
  | 'adaptive'
  | 'survival';

export type PlacementCategory =
  | 'grammar_trap'
  | 'vocab_nuance'
  | 'error_spot'
  | 'collocation'
  | 'context_cloze';

export interface PlacementAttemptRecord {
  id: string;
  completedAt: string;
  mode: PlacementMode;
  estimatedLevel: CEFRLevel;
  ieltsEstimate: string;
  totalQuestions: number;
  correctCount: number;
  accuracyPercent: number;
  durationSeconds: number;
  maxStreak: number;
  highConfidenceErrors: number;
  lifelinesUsed: number;
  levelBreakdown: Record<CEFRLevel, { correct: number; total: number }>;
  categoryBreakdown: Record<PlacementCategory, { correct: number; total: number }>;
}

export interface DailyQuestState {
  date: string; // YYYY-MM-DD
  warmupDone: boolean;
  readingDone: boolean;
  vocabOrLessonDone: boolean;
  rewardClaimed: boolean;
}

export interface AppSettings {
  theme: 'light' | 'dark';
  ttsRate: number;
  ttsVoiceURI: string;
  fontSize: 'sm' | 'md' | 'lg' | 'xl';
  currentLevel: CEFRLevel;
  showThaiTranslationDefault: boolean;
  estimatedLevel?: CEFRLevel;
  passedLevels?: CEFRLevel[];
  placementHistory?: PlacementAttemptRecord[];
  bestSurvivalStreak?: number;
  bestDuelScore?: number;
  streakShields?: number;
  dailyQuest?: DailyQuestState;
}

export interface BackupPayload {
  version: number;
  exportedAt: string;
  settings: AppSettings;
  lessonProgress: LessonProgress[];
  savedVocab: SavedVocab[];
  mistakes: MistakeEntry[];
  notebook: NotebookEntry[];
  bookmarks: ReadingBookmark[];
  stats: ActivityStats;
}

export interface VerbForms {
  base: string;
  thirdPerson: string;
  past: string;
  pastParticiple: string;
  presentParticiple: string;
}

export interface WordFamily {
  noun: string[];
  verb: string[];
  adj: string[];
  adv: string[];
  verb_conjugations?: Record<string, VerbForms>;
}

export interface EtymologyRoot {
  morpheme: string;
  meaning: string;
  cognates: string[];
}

export interface LexicalClineNode {
  level: CEFRLevel;
  word: string;
  ipa?: string;
  register: string;
  nuance_th: string;
  usage_pattern?: string;
  context_example: string;
  context_example_th?: string;
  word_family: WordFamily;
  etymology: {
    origin: string;
    roots: EtymologyRoot[];
  };
}

export interface LexicalMatrix {
  seed_word: string;
  category: string;
  core_concept_th: string;
  cline: LexicalClineNode[];
}

export interface CorpusVocabEntry {
  word: string;
  level: CEFRLevel;
  sourceBook: string;
  contextSentence: string;
  contextSentenceTh?: string;
  meaningTh?: string;
  pos?: string;
  usagePattern?: string;
  wordFamily?: WordFamily;
  etymologyHint?: string;
  seedRef?: string;
}

