/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { ConfirmDialog } from './components/ConfirmDialog';
import { Dashboard } from './components/Dashboard';
import { FlashcardsView } from './components/FlashcardsView';
import { AppTab, Header } from './components/Header';
import { LabReferenceView } from './components/LabReferenceView';
import { MistakeBankView } from './components/MistakeBankView';
import { QuizSetupModal } from './components/QuizSetupModal';
import { QuizView } from './components/QuizView';
import { ResultsView } from './components/ResultsView';
import { ALL_QUESTIONS, SUBJECT_MAP, SUBJECTS } from './data/questions';
import {
  ProgressState,
  Question,
  QuizConfig,
  QuizResultSummary,
  SubjectId,
  SubjectInfo,
} from './types/reviewer';
import {
  calculateQuizResults,
  createDefaultProgress,
  formatLocalIsoDate,
  parseImportedProgress,
  selectQuestionsForSession,
  shuffleQuestionOptions,
  toggleBookmarkInProgress,
  toggleFlashcardMasteredInProgress,
  updateProgressAfterSession,
} from './utils/quizEngine';

const STORAGE_KEY = 'sidj_mtr_v2';
const THEME_KEY = 'sidj_mtr_theme';

function loadInitialProgress(): ProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = parseImportedProgress(raw);
      if (parsed) return parsed;
    }

    // Migrate legacy v1 progress if present
    const legacyRaw = localStorage.getItem('mtr');
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw) as Record<string, unknown>;
      const migrated = createDefaultProgress();
      for (const subject of SUBJECTS) {
        const entry = legacy[subject.id] as { best?: number; last?: number; n?: number } | undefined;
        if (entry && typeof entry.best === 'number') {
          migrated.subjects[subject.id] = {
            best: entry.best,
            last: typeof entry.last === 'number' ? entry.last : entry.best,
            sessions: typeof entry.n === 'number' ? entry.n : 1,
          };
        }
      }
      const mockEntry = legacy.mock as { best?: number; last?: number; n?: number } | undefined;
      if (mockEntry && typeof mockEntry.best === 'number') {
        migrated.subjects.mock = {
          best: mockEntry.best,
          last: typeof mockEntry.last === 'number' ? mockEntry.last : mockEntry.best,
          sessions: typeof mockEntry.n === 'number' ? mockEntry.n : 1,
        };
      }
      return migrated;
    }
  } catch {
    // Ignore storage read errors
  }
  return createDefaultProgress();
}

function loadInitialTheme(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
  } catch {
    // Ignore
  }
  return 'light';
}

export default function App() {
  const [progress, setProgress] = useState<ProgressState>(loadInitialProgress);
  const [theme, setTheme] = useState<'light' | 'dark'>(loadInitialTheme);
  const [activeTab, setActiveTab] = useState<AppTab>('dashboard');
  const [importNotice, setImportNotice] = useState<string | null>(null);
  const [isDownloadingHtml, setIsDownloadingHtml] = useState(false);

  // Setup modal state
  const [setupState, setSetupState] = useState<{
    open: boolean;
    mode: 'subject' | 'mock';
    subject?: SubjectInfo;
  }>({ open: false, mode: 'mock' });

  // Active quiz state
  const [quizSession, setQuizSession] = useState<{
    config: QuizConfig;
    title: string;
    questions: Question[];
    fallbackNotice: string | null;
  } | null>(null);
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const aiAbortRef = useRef<AbortController | null>(null);

  // Results state
  const [resultState, setResultState] = useState<{
    config: QuizConfig;
    title: string;
    summary: QuizResultSummary;
  } | null>(null);

  // Flashcards state
  const [flashcardSubjectId, setFlashcardSubjectId] = useState<SubjectId>('chem');

  // Confirmation dialog state
  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    title: string;
    message: string;
    confirmLabel: string;
    destructive: boolean;
    onConfirm: () => void;
  }>({
    open: false,
    title: '',
    message: '',
    confirmLabel: 'Confirm',
    destructive: false,
    onConfirm: () => {},
  });

  // Persist progress
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  // Apply Tailwind v4 .dark class on root element
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore
    }
  }, [theme]);

  const getSessionTitle = (config: QuizConfig): string => {
    if (config.mode === 'mock') return 'Mixed PRC Mock Exam';
    if (config.mode === 'bookmarks') return 'Saved Questions';
    if (config.mode === 'mistakes') return 'Mistake Bank Drill';
    if (config.mode === 'missed-review') return 'Missed Questions Review';
    if (config.subjectId && SUBJECT_MAP[config.subjectId]) {
      return SUBJECT_MAP[config.subjectId].name;
    }
    return 'Practice Session';
  };

  const launchLocalQuiz = useCallback(
    (config: QuizConfig, fallbackNotice: string | null = null) => {
      const questions = selectQuestionsForSession(
        config,
        SUBJECTS,
        ALL_QUESTIONS,
        progress,
      );
      if (questions.length === 0) return;

      setQuizSession({
        config,
        title: getSessionTitle(config),
        questions,
        fallbackNotice,
      });
      setResultState(null);
      setActiveTab('quiz');
      window.scrollTo(0, 0);
    },
    [progress],
  );

  const handleStartQuiz = useCallback(
    async (config: QuizConfig) => {
      setSetupState((prev) => ({ ...prev, open: false }));
      setImportNotice(null);

      if (!config.useAi || config.customQuestions) {
        launchLocalQuiz(config, null);
        return;
      }

      const controller = new AbortController();
      aiAbortRef.current = controller;
      setIsGeneratingAi(true);

      try {
        const response = await fetch('/api/generate-questions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            subjectId: config.mode === 'subject' ? config.subjectId : 'mock',
            count: config.questionCount,
            difficulty: config.difficulty,
            excludePrompts: progress.recentAiPrompts.slice(-30),
          }),
        });

        const payload = (await response.json()) as {
          questions?: Array<{
            prompt: string;
            options: [string, string, string, string];
            correctIndex: number;
            rationale: string;
            subjectName: string;
          }>;
          error?: string;
        };

        if (!response.ok || !Array.isArray(payload.questions) || payload.questions.length === 0) {
          throw new Error(payload.error || 'Fresh question generator unavailable.');
        }

        const now = Date.now();
        const generated: Question[] = payload.questions.map((item, idx) =>
          shuffleQuestionOptions({
            id: `ai-${now}-${idx}`,
            subjectId: config.subjectId ?? 'chem',
            subjectName: item.subjectName,
            prompt: item.prompt,
            options: item.options,
            correctIndex: item.correctIndex,
            rationale: item.rationale,
            isAiGenerated: true,
          }),
        );

        setProgress((prev) => ({
          ...prev,
          recentAiPrompts: [...prev.recentAiPrompts, ...generated.map((q) => q.prompt)].slice(-60),
        }));

        setQuizSession({
          config,
          title: getSessionTitle(config),
          questions: generated,
          fallbackNotice: null,
        });
        setResultState(null);
        setActiveTab('quiz');
        window.scrollTo(0, 0);
      } catch (err) {
        if (controller.signal.aborted) return;
        const reason =
          err instanceof Error && err.message
            ? `${err.message} Loaded curated offline board bank instead.`
            : 'Fresh AI generator unavailable. Loaded curated offline board bank instead.';
        launchLocalQuiz({ ...config, useAi: false }, reason);
      } finally {
        setIsGeneratingAi(false);
        aiAbortRef.current = null;
      }
    },
    [launchLocalQuiz, progress.recentAiPrompts],
  );

  const handleCompleteQuiz = useCallback(
    (answers: Record<number, number>, elapsedSeconds: number) => {
      if (!quizSession) return;
      const summary = calculateQuizResults(
        quizSession.questions,
        answers,
        elapsedSeconds,
      );
      const today = formatLocalIsoDate();
      setProgress((prev) =>
        updateProgressAfterSession(
          prev,
          quizSession.config,
          quizSession.questions,
          answers,
          today,
        ),
      );
      setResultState({
        config: quizSession.config,
        title: quizSession.title,
        summary,
      });
      setQuizSession(null);
      setActiveTab('results');
      window.scrollTo(0, 0);
    },
    [quizSession],
  );

  const handleNavigate = (target: 'dashboard' | 'mistakes' | 'reference') => {
    const go = () => {
      setQuizSession(null);
      setResultState(null);
      setActiveTab(target);
      window.scrollTo(0, 0);
    };

    if (activeTab === 'quiz' && quizSession) {
      setConfirmState({
        open: true,
        title: 'Leave current quiz?',
        message: 'Your answers from this ongoing session will not be scored or saved.',
        confirmLabel: 'Leave Session',
        destructive: true,
        onConfirm: () => {
          setConfirmState((prev) => ({ ...prev, open: false }));
          go();
        },
      });
      return;
    }

    go();
  };

  const handleRequestQuitQuiz = () => {
    setConfirmState({
      open: true,
      title: 'Quit this session?',
      message: 'Progress in this unfinished session will not be saved.',
      confirmLabel: 'Quit Session',
      destructive: true,
      onConfirm: () => {
        setConfirmState((prev) => ({ ...prev, open: false }));
        setQuizSession(null);
        setActiveTab('dashboard');
        window.scrollTo(0, 0);
      },
    });
  };

  const handleToggleBookmark = (question: Question) => {
    setProgress((prev) => toggleBookmarkInProgress(prev, question));
  };

  const handleDownloadOfflineHtml = async () => {
    setIsDownloadingHtml(true);
    try {
      const res = await fetch('/api/offline-html', { credentials: 'same-origin' });
      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || !contentType.includes('application/json')) {
        throw new Error('Could not fetch the offline HTML bundle from the server.');
      }
      const data = (await res.json()) as { html?: string; error?: string };
      if (
        typeof data.html !== 'string' ||
        !data.html.includes('Sidj.org') ||
        !data.html.includes('<div id="root"></div>')
      ) {
        throw new Error(data.error || 'Received an invalid offline HTML bundle.');
      }

      const blob = new Blob([data.html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'Sidj-MedTech-Reviewer.html';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setImportNotice('Downloaded Sidj-MedTech-Reviewer.html — open it directly in any browser.');
    } catch (err) {
      setImportNotice(
        err instanceof Error
          ? err.message
          : 'Failed to download offline HTML. Please try again.',
      );
    } finally {
      setIsDownloadingHtml(false);
    }
  };

  const handleExportProgress = () => {
    const blob = new Blob([JSON.stringify(progress, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sidj-medtech-progress-${formatLocalIsoDate()}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setImportNotice('Study progress exported as JSON backup.');
  };

  const handleImportProgress = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = parseImportedProgress(text);
      if (!parsed) {
        setImportNotice('Could not restore backup: invalid JSON progress file.');
        return;
      }
      setProgress(parsed);
      setImportNotice('Study progress restored from backup.');
    } catch {
      setImportNotice('Failed to read the selected backup file.');
    }
  };

  const handleRequestReset = () => {
    setConfirmState({
      open: true,
      title: 'Reset all study progress?',
      message:
        'This will clear your subject scores, mistake bank, saved bookmarks, flashcard mastery, and study streak.',
      confirmLabel: 'Reset Everything',
      destructive: true,
      onConfirm: () => {
        setConfirmState((prev) => ({ ...prev, open: false }));
        setProgress(createDefaultProgress());
        setImportNotice('All local progress has been reset.');
      },
    });
  };

  const inSession = activeTab === 'quiz' || activeTab === 'flashcards';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Header
        activeTab={activeTab}
        mistakeCount={progress.mistakes.length}
        bookmarkCount={progress.bookmarks.length}
        inSession={inSession}
        onNavigate={handleNavigate}
        onStartMockExam={() => setSetupState({ open: true, mode: 'mock' })}
        onExitSession={() => {
          if (activeTab === 'quiz') {
            handleRequestQuitQuiz();
          } else {
            setActiveTab('dashboard');
          }
        }}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {isGeneratingAi ? (
          <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
            <Loader2 className="mx-auto h-8 w-8 animate-spin text-teal-700 dark:text-teal-400" />
            <h2 className="mt-4 font-display text-xl font-bold text-slate-900 dark:text-white">
              Generating Fresh Board Questions
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Writing new Philippine MedTech PRC-level items and rationales. This usually takes a few seconds.
            </p>
            <button
              type="button"
              onClick={() => {
                aiAbortRef.current?.abort();
                setIsGeneratingAi(false);
                launchLocalQuiz(
                  { ...setupState, mode: setupState.mode, questionCount: 10, studyMode: 'tutor', useAi: false, difficulty: 'standard' },
                  'Cancelled AI generation and switched to offline bank.',
                );
              }}
              className="mt-6 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              Use Offline Question Bank Instead
            </button>
          </div>
        ) : (
          <>
            {activeTab === 'dashboard' && (
              <Dashboard
                progress={progress}
                theme={theme}
                importNotice={importNotice}
                isDownloadingHtml={isDownloadingHtml}
                onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
                onOpenSubjectSetup={(subject) =>
                  setSetupState({ open: true, mode: 'subject', subject })
                }
                onOpenMockSetup={() => setSetupState({ open: true, mode: 'mock' })}
                onStartFlashcards={(subjectId) => {
                  setFlashcardSubjectId(subjectId);
                  setActiveTab('flashcards');
                  window.scrollTo(0, 0);
                }}
                onStartMistakeDrill={() =>
                  launchLocalQuiz({
                    mode: 'mistakes',
                    questionCount: Math.max(progress.mistakes.length, 1),
                    studyMode: 'tutor',
                    useAi: false,
                    difficulty: 'standard',
                  })
                }
                onStartBookmarkDrill={() =>
                  launchLocalQuiz({
                    mode: 'bookmarks',
                    questionCount: Math.max(progress.bookmarks.length, 1),
                    studyMode: 'tutor',
                    useAi: false,
                    difficulty: 'standard',
                  })
                }
                onDownloadOfflineHtml={handleDownloadOfflineHtml}
                onExportProgress={handleExportProgress}
                onImportProgress={handleImportProgress}
                onRequestReset={handleRequestReset}
              />
            )}

            {activeTab === 'quiz' && quizSession && (
              <QuizView
                title={quizSession.title}
                studyMode={quizSession.config.studyMode}
                questions={quizSession.questions}
                bookmarks={progress.bookmarks}
                timedMinutes={quizSession.config.timedMinutes}
                fallbackNotice={quizSession.fallbackNotice}
                onToggleBookmark={handleToggleBookmark}
                onComplete={handleCompleteQuiz}
                onRequestQuit={handleRequestQuitQuiz}
              />
            )}

            {activeTab === 'results' && resultState && (
              <ResultsView
                title={resultState.title}
                summary={resultState.summary}
                onDrillMissed={(missed) =>
                  launchLocalQuiz({
                    mode: 'missed-review',
                    questionCount: missed.length,
                    studyMode: 'tutor',
                    useAi: false,
                    difficulty: 'standard',
                    customQuestions: missed,
                  })
                }
                onTryAgain={() => handleStartQuiz(resultState.config)}
                onBackHome={() => setActiveTab('dashboard')}
              />
            )}

            {activeTab === 'flashcards' && (
              <FlashcardsView
                subject={SUBJECT_MAP[flashcardSubjectId]}
                masteredIds={progress.flashcardMastered}
                bookmarkedIds={progress.bookmarks}
                onSetMastered={(id, mastered) =>
                  setProgress((prev) => toggleFlashcardMasteredInProgress(prev, id, mastered))
                }
                onToggleBookmark={handleToggleBookmark}
                onExit={() => setActiveTab('dashboard')}
              />
            )}

            {activeTab === 'mistakes' && (
              <MistakeBankView
                progress={progress}
                onStartDrill={(mode, questions) =>
                  launchLocalQuiz({
                    mode,
                    questionCount: questions.length,
                    studyMode: 'tutor',
                    useAi: false,
                    difficulty: 'standard',
                    customQuestions: questions,
                  })
                }
                onRemoveMistake={(questionId) =>
                  setProgress((prev) => {
                    const nextMap = { ...prev.mistakeQuestions };
                    delete nextMap[questionId];
                    return {
                      ...prev,
                      mistakes: prev.mistakes.filter((id) => id !== questionId),
                      mistakeQuestions: nextMap,
                    };
                  })
                }
                onRemoveBookmark={handleToggleBookmark}
              />
            )}

            {activeTab === 'reference' && <LabReferenceView />}
          </>
        )}
      </main>

      <footer className="border-t border-slate-200/80 bg-white/60 py-5 text-center text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          Sidj.org · MedTech Reviewer · Study aid only — always verify with standard textbooks and PRC review materials.
        </div>
      </footer>

      <QuizSetupModal
        open={setupState.open}
        mode={setupState.mode}
        subject={setupState.subject}
        onClose={() => setSetupState((prev) => ({ ...prev, open: false }))}
        onStart={handleStartQuiz}
      />

      <ConfirmDialog
        open={confirmState.open}
        title={confirmState.title}
        message={confirmState.message}
        confirmLabel={confirmState.confirmLabel}
        destructive={confirmState.destructive}
        onConfirm={confirmState.onConfirm}
        onCancel={() => setConfirmState((prev) => ({ ...prev, open: false }))}
      />
    </div>
  );
}
