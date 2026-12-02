import { CheckCircle2, RotateCcw, Target, XCircle } from 'lucide-react';
import { Question, QuizResultSummary } from '../types/reviewer';
import { formatDuration, PRC_PASSING_SCORE } from '../utils/quizEngine';

interface ResultsViewProps {
  title: string;
  summary: QuizResultSummary;
  onDrillMissed: (missed: Question[]) => void;
  onTryAgain: () => void;
  onBackHome: () => void;
}

export function ResultsView({
  title,
  summary,
  onDrillMissed,
  onTryAgain,
  onBackHome,
}: ResultsViewProps) {
  const feedback =
    summary.percentage >= 85
      ? 'Strong mastery — comfortably above the 75% PRC passing mark.'
      : summary.percentage >= PRC_PASSING_SCORE
        ? 'On track to pass. Keep reinforcing weaker topics.'
        : 'Below the 75% target. Review the rationales below and drill missed items.';

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Score Summary Card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 text-center sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {title} · Completed in {formatDuration(summary.elapsedSeconds)}
        </div>

        <div className="mt-3 font-display text-5xl font-extrabold tracking-tight text-teal-700 tabular-nums dark:text-teal-400">
          {summary.percentage}%
        </div>

        <div className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold">
          {summary.passed ? (
            <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              <span>Passing Benchmark Met ({summary.correct} of {summary.total} correct)</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-amber-700 dark:text-amber-400">
              <XCircle className="h-4 w-4" />
              <span>Needs Reinforcement ({summary.correct} of {summary.total} correct)</span>
            </span>
          )}
        </div>

        <p className="mx-auto mt-2 max-w-lg text-sm text-slate-600 dark:text-slate-300">
          {feedback}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {summary.missed.length > 0 && (
            <button
              type="button"
              onClick={() => onDrillMissed(summary.missed)}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800 whitespace-nowrap shrink-0 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
            >
              <Target className="h-4 w-4" />
              <span>Review {summary.missed.length} Missed</span>
            </button>
          )}
          <button
            type="button"
            onClick={onTryAgain}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <RotateCcw className="h-4 w-4" />
            <span>New Set</span>
          </button>
          <button
            type="button"
            onClick={onBackHome}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Back to Subjects
          </button>
        </div>
      </section>

      {/* Subject Breakdown */}
      {summary.breakdown.length > 1 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Subject Breakdown
          </h2>
          <div className="mt-4 space-y-3">
            {summary.breakdown.map((row) => (
              <div key={row.subjectId}>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {row.subjectName}
                  </span>
                  <span className="text-xs font-semibold text-slate-600 tabular-nums dark:text-slate-400">
                    {row.correct}/{row.total} · {row.percentage}%
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className={`h-full rounded-full transition-[width] duration-300 ${
                      row.percentage >= 75
                        ? 'bg-emerald-600 dark:bg-emerald-400'
                        : 'bg-amber-600 dark:bg-amber-400'
                    }`}
                    style={{ width: `${row.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Missed Questions Review */}
      {summary.missed.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Missed Questions ({summary.missed.length})
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Automatically added to your Mistake Bank until you answer them correctly.
          </p>

          <div className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
            {summary.missed.map((q) => (
              <div key={q.id} className="py-4 first:pt-2 last:pb-0">
                <div className="text-xs font-medium text-teal-700 dark:text-teal-400">
                  {q.subjectName}
                </div>
                <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {q.prompt}
                </p>
                <p className="mt-1.5 text-sm font-medium text-emerald-700 dark:text-emerald-400">
                  Correct Answer: {q.options[q.correctIndex]}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {q.rationale}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
