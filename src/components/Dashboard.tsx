import { useRef } from 'react';
import {
  Bookmark,
  BookOpen,
  Download,
  Moon,
  RotateCcw,
  Sun,
  Target,
  Upload,
} from 'lucide-react';
import { ALL_QUESTIONS, SUBJECTS } from '../data/questions';
import { ProgressState, SubjectId, SubjectInfo } from '../types/reviewer';
import { SUBJECT_ICONS } from '../utils/subjectIcons';

interface DashboardProps {
  progress: ProgressState;
  theme: 'light' | 'dark';
  importNotice: string | null;
  isDownloadingHtml?: boolean;
  onToggleTheme: () => void;
  onOpenSubjectSetup: (subject: SubjectInfo) => void;
  onOpenMockSetup: () => void;
  onStartFlashcards: (subjectId: SubjectId) => void;
  onStartMistakeDrill: () => void;
  onStartBookmarkDrill: () => void;
  onDownloadOfflineHtml?: () => void;
  onExportProgress: () => void;
  onImportProgress: (file: File) => void;
  onRequestReset: () => void;
}

export function Dashboard({
  progress,
  theme,
  importNotice,
  isDownloadingHtml = false,
  onToggleTheme,
  onOpenSubjectSetup,
  onOpenMockSetup,
  onStartFlashcards,
  onStartMistakeDrill,
  onStartBookmarkDrill,
  onDownloadOfflineHtml,
  onExportProgress,
  onImportProgress,
  onRequestReset,
}: DashboardProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const subjectEntries = SUBJECTS.map((s) => progress.subjects[s.id]).filter(
    (entry): entry is NonNullable<typeof entry> => Boolean(entry),
  );
  const triedSubjects = subjectEntries.length;
  const allEntries = Object.values(progress.subjects).filter(
    (entry): entry is NonNullable<typeof entry> => Boolean(entry),
  );
  const avgBest =
    allEntries.length > 0
      ? Math.round(allEntries.reduce((sum, e) => sum + e.best, 0) / allEntries.length)
      : 0;
  const totalSessions = allEntries.reduce((sum, e) => sum + e.sessions, 0);
  const uniqueSeen = Object.keys(progress.seenCounts).length;
  const mockBest = progress.subjects.mock?.best;
  const mistakeCount = progress.mistakes.length;
  const bookmarkCount = progress.bookmarks.length;

  return (
    <div className="space-y-6">
      {/* Workspace Toolbar */}
      <div className="flex items-center justify-between gap-3">
        <div className="text-xs font-medium text-slate-600 dark:text-slate-400">
          <span>PRC MedTech Board Practice</span>
          <span aria-hidden="true" className="mx-1.5">·</span>
          <span className="tabular-nums">{ALL_QUESTIONS.length} offline items</span>
        </div>
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
        </button>
      </div>

      {importNotice && (
        <div
          role="status"
          className="rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-900 dark:border-teal-800 dark:bg-teal-950/50 dark:text-teal-200"
        >
          {importNotice}
        </div>
      )}

      {/* Hero Section */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl [text-wrap:balance] dark:text-white">
              Sharpen your readiness for the RMT Board Exam
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
              Practice across all eight PRC MedTech disciplines with adaptive least-seen question selection,
              exam simulation mode, spaced flashcards, and on-demand fresh AI board items.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onOpenMockSetup}
                className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 whitespace-nowrap shrink-0 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
              >
                <Target className="h-4 w-4" />
                <span>
                  Start Mock Exam{mockBest != null ? ` · Best ${mockBest}%` : ''}
                </span>
              </button>

              <button
                type="button"
                disabled={mistakeCount === 0}
                onClick={onStartMistakeDrill}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <BookOpen className="h-4 w-4" />
                <span className="tabular-nums">Drill Mistakes ({mistakeCount})</span>
              </button>

              <button
                type="button"
                disabled={bookmarkCount === 0}
                onClick={onStartBookmarkDrill}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <Bookmark className="h-4 w-4" />
                <span className="tabular-nums">Saved ({bookmarkCount})</span>
              </button>
            </div>
          </div>
        </div>

        {/* Clean Hairline KPI Row */}
        <div className="mt-5 grid grid-cols-2 gap-4 border-t border-slate-200 pt-5 sm:grid-cols-4 dark:border-slate-800">
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Subjects Tried
            </div>
            <div className="mt-1 font-display text-2xl font-bold text-slate-900 tabular-nums dark:text-white">
              {triedSubjects}/{SUBJECTS.length}
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Average Best Score
            </div>
            <div className="mt-1 font-display text-2xl font-bold text-slate-900 tabular-nums dark:text-white">
              {avgBest}%
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Questions Practiced
            </div>
            <div className="mt-1 font-display text-2xl font-bold text-slate-900 tabular-nums dark:text-white">
              {uniqueSeen}/{ALL_QUESTIONS.length}
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Study Streak · Sessions
            </div>
            <div className="mt-1 font-display text-2xl font-bold text-slate-900 tabular-nums dark:text-white">
              {progress.streakDays}d · {totalSessions}
            </div>
          </div>
        </div>
      </section>

      {/* Subjects Grid */}
      <section aria-labelledby="subjects-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2
            id="subjects-heading"
            className="font-display text-xl font-bold text-slate-900 dark:text-white"
          >
            Board Exam Subjects
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            PRC passing threshold: 75% general average
          </p>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SUBJECTS.map((subject) => {
            const Icon = SUBJECT_ICONS[subject.id];
            const stats = progress.subjects[subject.id];
            const best = stats?.best;
            const statusText =
              best == null
                ? 'Not started'
                : best >= 85
                  ? 'Mastered'
                  : best >= 75
                    ? 'On track'
                    : 'Needs focus';

            const masteredCardsCount = subject.questions.filter((q) =>
              progress.flashcardMastered.includes(q.id),
            ).length;

            return (
              <article
                key={subject.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-teal-600/50 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-teal-500/50"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-950/70 dark:text-teal-300">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
                      {subject.boardWeight}
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-base font-bold text-slate-900 dark:text-white">
                    {subject.name}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {subject.description}
                  </p>

                  <div className="mt-3 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                    <span>{subject.questions.length} items</span>
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    <span>
                      {best != null ? `Best ${best}% (${statusText})` : statusText}
                    </span>
                  </div>

                  <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-teal-700 transition-[width] duration-300 dark:bg-teal-400"
                      style={{ width: `${best ?? 0}%` }}
                    />
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenSubjectSetup(subject)}
                    className="flex-1 rounded-xl bg-teal-700 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 whitespace-nowrap shrink-0 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
                  >
                    Practice
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartFlashcards(subject.id)}
                    className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 whitespace-nowrap shrink-0 tabular-nums dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    Cards ({masteredCardsCount}/{subject.questions.length})
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Progress Management Footer Actions */}
      <section className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6 dark:border-slate-800">
        <div className="text-xs text-slate-500 dark:text-slate-400">
          Progress, bookmarks, and mistake bank are saved locally on this device.
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {typeof window !== 'undefined' &&
            window.location.protocol !== 'file:' &&
            onDownloadOfflineHtml && (
              <button
                type="button"
                disabled={isDownloadingHtml}
                onClick={onDownloadOfflineHtml}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{isDownloadingHtml ? 'Preparing HTML…' : 'Download Offline HTML'}</span>
              </button>
            )}

          <button
            type="button"
            onClick={onExportProgress}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Backup JSON</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                onImportProgress(file);
                e.target.value = '';
              }
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Restore JSON</span>
          </button>

          <button
            type="button"
            onClick={onRequestReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-50 whitespace-nowrap shrink-0 dark:border-rose-900/60 dark:bg-slate-900 dark:text-rose-400 dark:hover:bg-rose-950/40"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Progress</span>
          </button>
        </div>
      </section>
    </div>
  );
}
