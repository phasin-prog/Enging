import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Coffee,
  GraduationCap,
  Home,
  Settings,
} from 'lucide-react';
import { ArticleReader } from './components/ArticleReader';
import { DailyWarmupModal } from './components/DailyWarmupModal';
import { IpaLabModal } from './components/IpaLabModal';
import { LessonPlayer } from './components/LessonPlayer';
import { LexicalDuelModal } from './components/LexicalDuelModal';
import { LexiconExplorerModal } from './components/LexiconExplorerModal';
import { PlacementTestModal } from './components/PlacementTestModal';
import { SettingsModal } from './components/SettingsModal';
import { AppProvider } from './context/AppContext';
import { useApp } from './context/useApp';
import { HomePage } from './pages/HomePage';
import { LearnPage } from './pages/LearnPage';
import { ProgressPage, type ProgressSubTab } from './pages/ProgressPage';
import { ReadingPage } from './pages/ReadingPage';
import type { Article, Lesson } from './types';

type TabId = 'home' | 'learn' | 'reading' | 'progress';

const AppShell: React.FC = () => {
  const { loading, articles } = useApp();
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [progressSubTab, setProgressSubTab] =
    useState<ProgressSubTab>('overview');
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [activeArticle, setActiveArticle] = useState<Article | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showPlacement, setShowPlacement] = useState(false);
  const [showLexicon, setShowLexicon] = useState(false);
  const [lexiconQuery, setLexiconQuery] = useState('');
  const [showIpaLab, setShowIpaLab] = useState(false);
  const [showWarmup, setShowWarmup] = useState(false);
  const [showDuel, setShowDuel] = useState(false);

  // 20-Min Deep Focus + 2-Min Wakeful Rest Consolidation Timer
  const [focusSeconds, setFocusSeconds] = useState(0);
  const [restMode, setRestMode] = useState(false);
  const [restSecondsLeft, setRestSecondsLeft] = useState(120);

  useEffect(() => {
    const id = setInterval(() => {
      if (restMode) {
        setRestSecondsLeft((s) => {
          if (s <= 1) {
            setRestMode(false);
            setFocusSeconds(0);
            return 120;
          }
          return s - 1;
        });
      } else if (activeLesson || activeArticle) {
        setFocusSeconds((s) => {
          if (s + 1 >= 1200) {
            setRestMode(true);
            setRestSecondsLeft(120);
            return 0;
          }
          return s + 1;
        });
      }
    }, 1000);
    return () => clearInterval(id);
  }, [restMode, activeLesson, activeArticle]);

  const formatMMSS = (sec: number) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const openLexicon = (q = '') => {
    setLexiconQuery(q);
    setShowLexicon(true);
  };

  const handleNavigateTab = (tab: TabId, subTab?: string) => {
    setActiveLesson(null);
    setActiveArticle(null);
    setActiveTab(tab);
    if (tab === 'progress' && subTab) {
      setProgressSubTab(subTab as ProgressSubTab);
    } else if (tab === 'progress') {
      setProgressSubTab('overview');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300">
        <div className="text-center space-y-2">
          <div className="text-xs font-bold tracking-widest uppercase text-amber-600">
            Personal English
          </div>
          <div className="text-sm">กำลังโหลดหลักสูตร A1–C2...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F4EE] dark:bg-[#111318] text-stone-900 dark:text-stone-100">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-[#F7F4EE]/92 dark:bg-[#111318]/92 backdrop-blur border-b border-[#E4DDD0] dark:border-[#2B303C]">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <button
            type="button"
            onClick={() => handleNavigateTab('home')}
            className="text-xs font-bold tracking-[0.16em] uppercase text-stone-900 dark:text-stone-100 flex items-center gap-2"
          >
            <span className="w-2 h-2 rounded-full bg-amber-700 dark:bg-amber-400" />
            <span>PERSONAL ENGLISH</span>
          </button>
          <div className="flex items-center gap-1.5">
            {(activeLesson || activeArticle || focusSeconds > 0) && (
              <button
                type="button"
                onClick={() => {
                  setRestMode(true);
                  setRestSecondsLeft(120);
                }}
                className="h-9 px-2.5 rounded-xl bg-[#EFEAE0] dark:bg-[#222630] text-[11px] font-mono font-semibold text-stone-700 dark:text-stone-300 flex items-center gap-1.5"
                title="20-Min Focus Timer (กดเพื่อพักสมอง 2 นาที)"
              >
                <Coffee className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
                <span>{formatMMSS(focusSeconds)}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowSettings(true)}
              className="w-11 h-11 rounded-xl flex items-center justify-center text-stone-600 dark:text-stone-300 hover:bg-[#EFEAE0] dark:hover:bg-[#222630] transition-colors"
              aria-label="Settings"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-4 pt-4 pb-24">
        {activeLesson ? (
          <LessonPlayer
            lesson={activeLesson}
            onExit={() => setActiveLesson(null)}
          />
        ) : activeArticle ? (
          <ArticleReader
            article={activeArticle}
            onClose={() => setActiveArticle(null)}
            onGoHome={() => handleNavigateTab('home')}
            onPrevArticle={() => {
              const idx = articles.findIndex((a) => a.id === activeArticle.id);
              if (idx >= 0 && articles.length > 0) {
                const prevIdx = (idx - 1 + articles.length) % articles.length;
                setActiveArticle(articles[prevIdx]);
              }
            }}
            onNextArticle={() => {
              const idx = articles.findIndex((a) => a.id === activeArticle.id);
              if (idx >= 0 && articles.length > 0) {
                const nextIdx = (idx + 1) % articles.length;
                setActiveArticle(articles[nextIdx]);
              }
            }}
            onRandomArticle={() => {
              if (articles.length > 1) {
                const others = articles.filter((a) => a.id !== activeArticle.id);
                const pick = others[Math.floor(Math.random() * others.length)];
                setActiveArticle(pick);
              }
            }}
          />
        ) : (
          <>
            {activeTab === 'home' && (
              <HomePage
                onOpenLesson={setActiveLesson}
                onOpenArticle={setActiveArticle}
                onOpenPlacement={() => setShowPlacement(true)}
                onOpenLexicon={() => openLexicon('')}
                onOpenIpaLab={() => setShowIpaLab(true)}
                onOpenWarmup={() => setShowWarmup(true)}
                onOpenDuel={() => setShowDuel(true)}
                onNavigateTab={handleNavigateTab}
              />
            )}
            {activeTab === 'learn' && (
              <LearnPage onOpenLesson={setActiveLesson} />
            )}
            {activeTab === 'reading' && (
              <ReadingPage
                onOpenArticle={setActiveArticle}
                onOpenIpaLab={() => setShowIpaLab(true)}
              />
            )}
            {activeTab === 'progress' && (
              <ProgressPage
                key={progressSubTab}
                initialSubTab={progressSubTab}
                onOpenLesson={setActiveLesson}
              />
            )}
          </>
        )}
      </main>

      {/* Bottom Navigation (4 Items as specified in PRD) */}
      {!activeLesson && !activeArticle && (
        <nav
          aria-label="Primary navigation"
          className="fixed bottom-0 inset-x-0 z-30 bg-[#FFFFFF]/95 dark:bg-[#181B22]/95 backdrop-blur border-t border-[#E4DDD0] dark:border-[#2B303C] pb-safe"
        >
          <div className="max-w-2xl mx-auto grid grid-cols-4 h-16 px-2">
            {(
              [
                { id: 'home', label: 'Home', Icon: Home },
                { id: 'learn', label: 'Learn', Icon: GraduationCap },
                { id: 'reading', label: 'Reading', Icon: BookOpen },
                { id: 'progress', label: 'Progress', Icon: BarChart3 },
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => handleNavigateTab(id)}
                  className={`flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors rounded-xl my-1 ${
                    active
                      ? 'text-amber-800 dark:text-amber-400 bg-amber-700/8 dark:bg-amber-500/12'
                      : 'text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {showSettings && (
        <SettingsModal onClose={() => setShowSettings(false)} />
      )}
      {showPlacement && (
        <PlacementTestModal onClose={() => setShowPlacement(false)} />
      )}
      {showLexicon && (
        <LexiconExplorerModal
          initialSearch={lexiconQuery}
          onClose={() => setShowLexicon(false)}
        />
      )}
      {showIpaLab && <IpaLabModal onClose={() => setShowIpaLab(false)} />}
      {showWarmup && <DailyWarmupModal onClose={() => setShowWarmup(false)} />}
      {showDuel && <LexicalDuelModal onClose={() => setShowDuel(false)} />}
      {restMode && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white dark:bg-[#181B22] border border-[#E4DDD0] dark:border-[#2B303C] rounded-2xl p-6 text-center space-y-4 shadow-xl">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-700/10 dark:bg-amber-500/20 flex items-center justify-center text-amber-700 dark:text-amber-400">
              <Coffee className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-stone-900 dark:text-stone-100">
                2-Minute Wakeful Rest
              </h2>
              <p className="type-body-th text-xs text-stone-600 dark:text-stone-400 mt-1">
                ละสายตาจากหน้าจอสักครู่เพื่อให้ Hippocampus รีเพลย์และบันทึกความจำระยะยาว
              </p>
            </div>
            <div className="text-4xl font-mono font-bold text-amber-700 dark:text-amber-400 tabular-nums">
              {formatMMSS(restSecondsLeft)}
            </div>
            <button
              type="button"
              onClick={() => {
                setRestMode(false);
                setFocusSeconds(0);
              }}
              className="w-full h-11 rounded-xl bg-stone-900 dark:bg-amber-500 text-white dark:text-amber-950 font-semibold text-sm"
            >
              ข้ามการพัก / เรียนต่อ
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}

export default App;
