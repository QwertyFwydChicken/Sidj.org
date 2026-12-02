import { useMemo, useState } from 'react';
import { Bookmark, Play, Trash2 } from 'lucide-react';
import { ALL_QUESTIONS, SUBJECTS } from '../data/questions';
import { ProgressState, Question, SubjectId } from '../types/reviewer';

interface MistakeBankViewProps {
  progress: ProgressState;
  onStartDrill: (mode: 'mistakes' | 'bookmarks', questions: Question[]) => void;
  onRemoveMistake: (questionId: string) => void;
  onRemoveBookmark: (question: Question) => void;
}

export function MistakeBankView({
  progress,
  onStartDrill,
  onRemoveMistake,
  onRemoveBookmark,
}: MistakeBankViewProps) {
  const [activeList, setActiveList] = useState<'mistakes' | 'bookmarks'>('mistakes');
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | 'all'>('all');

  const mistakeQuestions = useMemo(
    () =>
      progress.mistakes
        .map((id) => ALL_QUESTIONS.find((q) => q.id === id) ?? progress.mistakeQuestions[id])
        .filter((q): q is Question => Boolean(q)),
    [progress.mistakes, progress.mistakeQuestions],
  );

  const bookmarkQuestions = useMemo(
    () =>
      progress.bookmarks
        .map((id) => ALL_QUESTIONS.find((q) => q.id === id) ?? progress.bookmarkedQuestions[id])
        .filter((q): q is Question => Boolean(q)),
    [progress.bookmarks, progress.bookmarkedQuestions],
  );

  const items = activeList === 'mistakes' ? mistakeQuestions : bookmarkQuestions;
  const filteredItems =
    subjectFilter === 'all' ? items : items.filter((q) => q.subjectId === subjectFilter);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              Mistake Bank & Saved Questions
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Questions you missed are queued here automatically until you answer them correctly.
            </p>
          </div>

          <button
            type="button"
            disabled={filteredItems.length === 0}
            onClick={() => onStartDrill(activeList, filteredItems)}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
          >
            <Play className="h-4 w-4" />
            <span className="tabular-nums">
              {activeList === 'mistakes'
                ? `Drill ${filteredItems.length} Mistakes`
                : `Practice ${filteredItems.length} Saved`}
            </span>
          </button>
        </div>

        {/* Controls */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5 dark:border-slate-800">
          <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setActiveList('mistakes')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors tabular-nums whitespace-nowrap shrink-0 ${
                activeList === 'mistakes'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
              }`}
            >
              Mistake Bank ({mistakeQuestions.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveList('bookmarks')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors tabular-nums whitespace-nowrap shrink-0 ${
                activeList === 'bookmarks'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
              }`}
            >
              Saved Bookmarks ({bookmarkQuestions.length})
            </button>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="bank-subject-filter" className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Subject:
            </label>
            <select
              id="bank-subject-filter"
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value as SubjectId | 'all')}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="all">All Subjects</option>
              {SUBJECTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* List */}
        {filteredItems.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-slate-200 p-10 text-center dark:border-slate-800">
            <Bookmark className="mx-auto h-6 w-6 text-slate-400" />
            <p className="mt-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
              {activeList === 'mistakes'
                ? 'No missed questions in this queue.'
                : 'No saved bookmarks yet.'}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {activeList === 'mistakes'
                ? 'Missed items from quizzes and mock exams appear here automatically.'
                : 'Use the Save button during any practice session or flashcard deck.'}
            </p>
          </div>
        ) : (
          <div className="mt-6 divide-y divide-slate-200 dark:divide-slate-800">
            {filteredItems.map((q) => (
              <div key={q.id} className="flex items-start justify-between gap-4 py-4 first:pt-2 last:pb-0">
                <div className="min-w-0">
                  <div className="text-xs font-medium text-teal-700 dark:text-teal-400">
                    {q.subjectName}
                  </div>
                  <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {q.prompt}
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-emerald-700 dark:text-emerald-400">
                    Answer: {q.options[q.correctIndex]}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {q.rationale}
                  </p>
                </div>

                <button
                  type="button"
                  aria-label={`Remove "${q.prompt.slice(0, 32)}"`}
                  onClick={() =>
                    activeList === 'mistakes' ? onRemoveMistake(q.id) : onRemoveBookmark(q)
                  }
                  className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-rose-600 shrink-0 dark:hover:bg-slate-800 dark:hover:text-rose-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
