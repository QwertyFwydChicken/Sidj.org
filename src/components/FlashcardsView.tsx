import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  RotateCw,
  Shuffle,
} from 'lucide-react';
import { Question, SubjectInfo } from '../types/reviewer';
import { shuffleArray } from '../utils/quizEngine';

interface FlashcardsViewProps {
  subject: SubjectInfo;
  masteredIds: string[];
  bookmarkedIds: string[];
  onSetMastered: (questionId: string, mastered: boolean) => void;
  onToggleBookmark: (question: Question) => void;
  onExit: () => void;
}

type CardFilter = 'all' | 'learning' | 'bookmarked';

export function FlashcardsView({
  subject,
  masteredIds,
  bookmarkedIds,
  onSetMastered,
  onToggleBookmark,
  onExit,
}: FlashcardsViewProps) {
  const [filter, setFilter] = useState<CardFilter>('all');
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const deck = useMemo(() => {
    let base = subject.questions;
    if (filter === 'learning') {
      base = base.filter((q) => !masteredIds.includes(q.id));
    } else if (filter === 'bookmarked') {
      base = base.filter((q) => bookmarkedIds.includes(q.id));
    }
    return shuffleSeed > 0 ? shuffleArray(base) : base;
  }, [subject.questions, filter, masteredIds, bookmarkedIds, shuffleSeed]);

  useEffect(() => {
    setIndex(0);
    setFlipped(false);
  }, [filter, shuffleSeed, subject.id]);

  const current = deck[index];

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (!current) return;
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === 'ArrowRight' && index < deck.length - 1) {
        setIndex((i) => i + 1);
        setFlipped(false);
      } else if (e.key === 'ArrowLeft' && index > 0) {
        setIndex((i) => i - 1);
        setFlipped(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [current, index, deck.length]);

  const masteredInSubject = subject.questions.filter((q) => masteredIds.includes(q.id)).length;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        {/* Header Row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              {subject.name} Flashcards
            </h1>
            <p className="mt-0.5 text-xs text-slate-500 tabular-nums dark:text-slate-400">
              {masteredInSubject} of {subject.questions.length} mastered
            </p>
          </div>
          <button
            type="button"
            onClick={onExit}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            Back to Subjects
          </button>
        </div>

        {/* Filter Bar + Shuffle */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            {(
              [
                ['all', 'All'],
                ['learning', 'Needs Review'],
                ['bookmarked', 'Saved'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  filter === key
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShuffleSeed((s) => s + 1)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Shuffle className="h-3.5 w-3.5" />
            <span>Shuffle</span>
          </button>
        </div>

        {deck.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-200 p-10 text-center dark:border-slate-800">
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              No cards match this filter.
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Switch back to All cards to review the full {subject.name} deck.
            </p>
            <button
              type="button"
              onClick={() => setFilter('all')}
              className="mt-4 rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white dark:bg-teal-500 dark:text-slate-950"
            >
              Show All Cards
            </button>
          </div>
        ) : (
          <>
            {/* Deck Progress */}
            <div className="mt-5 flex items-center justify-between text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
              <span>
                Card {index + 1} of {deck.length}
              </span>
              <span>
                {masteredIds.includes(current.id) ? 'Status: Mastered' : 'Status: Reviewing'}
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-teal-700 transition-[width] duration-200 dark:bg-teal-400"
                style={{ width: `${Math.round(((index + 1) / deck.length) * 100)}%` }}
              />
            </div>

            {/* Interactive Flip Card */}
            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              aria-pressed={flipped}
              className="mt-5 flex min-h-60 w-full flex-col items-center justify-center rounded-2xl border border-teal-200 bg-teal-50/60 p-6 text-center transition-colors hover:border-teal-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 sm:p-10 dark:border-teal-800/80 dark:bg-teal-950/40 dark:hover:border-teal-600"
            >
              {flipped ? (
                <div className="max-w-xl space-y-3">
                  <div className="text-xs font-semibold text-teal-700 dark:text-teal-400">
                    Answer & Rationale
                  </div>
                  <div className="font-display text-lg font-bold text-slate-900 sm:text-xl dark:text-white">
                    {current.options[current.correctIndex]}
                  </div>
                  <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    {current.rationale}
                  </p>
                </div>
              ) : (
                <div className="max-w-xl space-y-3">
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Prompt · Tap or press Space to reveal
                  </div>
                  <div className="font-display text-lg font-bold leading-snug text-slate-900 sm:text-xl dark:text-white">
                    {current.prompt}
                  </div>
                </div>
              )}
            </button>

            {/* Mastery + Navigation Controls */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleBookmark(current)}
                  aria-pressed={bookmarkedIds.includes(current.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    bookmarkedIds.includes(current.id)
                      ? 'border-teal-700 bg-teal-50 text-teal-900 dark:border-teal-400 dark:bg-teal-950/60 dark:text-teal-200'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  <Bookmark className="h-3.5 w-3.5" />
                  <span>{bookmarkedIds.includes(current.id) ? 'Saved' : 'Save'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onSetMastered(current.id, false);
                    if (index < deck.length - 1) {
                      setIndex((i) => i + 1);
                      setFlipped(false);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900 transition-colors hover:bg-amber-100 whitespace-nowrap shrink-0 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                  <span>Still Learning</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onSetMastered(current.id, true);
                    if (index < deck.length - 1) {
                      setIndex((i) => i + 1);
                      setFlipped(false);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-900 transition-colors hover:bg-emerald-100 whitespace-nowrap shrink-0 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Got It</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => {
                    setIndex((i) => i - 1);
                    setFlipped(false);
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  disabled={index >= deck.length - 1}
                  onClick={() => {
                    setIndex((i) => i + 1);
                    setFlipped(false);
                  }}
                  className="inline-flex items-center gap-1 rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-teal-800 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0 dark:bg-teal-500 dark:text-slate-950"
                >
                  <span>Next</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
