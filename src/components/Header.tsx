export type AppTab = 'dashboard' | 'mistakes' | 'reference' | 'quiz' | 'results' | 'flashcards';

interface HeaderProps {
  activeTab: AppTab;
  mistakeCount: number;
  bookmarkCount: number;
  inSession: boolean;
  onNavigate: (tab: 'dashboard' | 'mistakes' | 'reference') => void;
  onStartMockExam: () => void;
  onExitSession: () => void;
}

export function Header({
  activeTab,
  mistakeCount,
  bookmarkCount,
  inSession,
  onNavigate,
  onStartMockExam,
  onExitSession,
}: HeaderProps) {
  const bankTotal = mistakeCount + bookmarkCount;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-950/95">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="font-display text-lg font-bold tracking-tight text-teal-800 transition-colors hover:text-teal-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 whitespace-nowrap shrink-0 dark:text-teal-400 dark:hover:text-teal-300"
        >
          Sidj.org
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 pb-0.5 border-b-2 ${
              activeTab === 'dashboard'
                ? 'border-teal-700 text-slate-900 dark:border-teal-400 dark:text-white'
                : 'border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            Subjects
          </button>
          <button
            type="button"
            onClick={() => onNavigate('mistakes')}
            className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 pb-0.5 border-b-2 tabular-nums ${
              activeTab === 'mistakes'
                ? 'border-teal-700 text-slate-900 dark:border-teal-400 dark:text-white'
                : 'border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            {bankTotal > 0 ? `Review Bank (${bankTotal})` : 'Review Bank'}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('reference')}
            className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 pb-0.5 border-b-2 ${
              activeTab === 'reference'
                ? 'border-teal-700 text-slate-900 dark:border-teal-400 dark:text-white'
                : 'border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            Lab Reference
          </button>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center shrink-0">
          {inSession ? (
            <button
              type="button"
              onClick={onExitSession}
              className="rounded-xl border border-slate-200 bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              Exit Session
            </button>
          ) : (
            <button
              type="button"
              onClick={onStartMockExam}
              className="rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 whitespace-nowrap shrink-0 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
            >
              Mock Exam
            </button>
          )}
        </div>
      </div>

      {/* Compact single-row mobile navigation */}
      <nav
        aria-label="Mobile navigation"
        className="flex md:hidden items-center justify-around border-t border-slate-200/80 px-2 py-2 dark:border-slate-800"
      >
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className={`px-2 py-1 text-xs font-semibold whitespace-nowrap shrink-0 ${
            activeTab === 'dashboard'
              ? 'text-teal-700 dark:text-teal-400'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          Subjects
        </button>
        <button
          type="button"
          onClick={() => onNavigate('mistakes')}
          className={`px-2 py-1 text-xs font-semibold whitespace-nowrap shrink-0 tabular-nums ${
            activeTab === 'mistakes'
              ? 'text-teal-700 dark:text-teal-400'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          {bankTotal > 0 ? `Review (${bankTotal})` : 'Review Bank'}
        </button>
        <button
          type="button"
          onClick={() => onNavigate('reference')}
          className={`px-2 py-1 text-xs font-semibold whitespace-nowrap shrink-0 ${
            activeTab === 'reference'
              ? 'text-teal-700 dark:text-teal-400'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          Lab Reference
        </button>
      </nav>
    </header>
  );
}
