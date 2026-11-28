import React, { useState } from 'react';
import {
  BarChart3,
  BookOpen,
  GraduationCap,
  Home,
  Settings,
} from 'lucide-react';
import { ArticleReader } from './components/ArticleReader';
import { IpaLabModal } from './components/IpaLabModal';
import { LessonPlayer } from './components/LessonPlayer';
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
  const { loading } = useApp();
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
    <div className="min-h-screen bg-[#fafaf9] dark:bg-[#0b0f17] text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-[#fafaf9]/90 dark:bg-[#0b0f17]/90 backdrop-blur border-b border-slate-200/70 dark:border-slate-800/70">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <button
            type="button"
            onClick={() => handleNavigateTab('home')}
            className="text-xs font-bold tracking-widest uppercase text-slate-900 dark:text-white"
          >
            PERSONAL ENGLISH
          </button>
          <button
            type="button"
            onClick={() => setShowSettings(true)}
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800"
            aria-label="Settings"
          >
            <Settings className="w-5 h-5" />
          </button>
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
        <nav className="fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-t border-slate-200 dark:border-slate-800 pb-safe">
          <div className="max-w-2xl mx-auto grid grid-cols-4 h-16">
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
                  onClick={() => handleNavigateTab(id)}
                  className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
                    active
                      ? 'text-slate-900 dark:text-amber-400'
                      : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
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
