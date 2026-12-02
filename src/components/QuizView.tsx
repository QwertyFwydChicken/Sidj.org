import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { Question, QuizStudyMode } from '../types/reviewer';
import { formatDuration } from '../utils/quizEngine';

interface QuizViewProps {
  title: string;
  studyMode: QuizStudyMode;
  questions: Question[];
  bookmarks: string[];
  timedMinutes?: number;
  fallbackNotice?: string | null;
  onToggleBookmark: (question: Question) => void;
  onComplete: (answers: Record<number, number>, elapsedSeconds: number) => void;
  onRequestQuit: () => void;
}

export function QuizView({
  title,
  studyMode,
  questions,
  bookmarks,
  timedMinutes,
  fallbackNotice,
  onToggleBookmark,
  onComplete,
  onRequestQuit,
}: QuizViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const total = questions.length;
  const currentQuestion = questions[currentIndex];
  const selectedAnswer = answers[currentIndex];
  const isTutor = studyMode === 'tutor';
  const showTutorFeedback = isTutor && selectedAnswer !== undefined;
  const isBookmarked = currentQuestion ? bookmarks.includes(currentQuestion.id) : false;
  const answeredCount = Object.keys(answers).length;
  const isLast = currentIndex === total - 1;

  // Timer tick
  useEffect(() => {
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Auto-submit if countdown reaches zero
  useEffect(() => {
    if (!timedMinutes) return;
    const limitSeconds = timedMinutes * 60;
    if (elapsedSeconds >= limitSeconds) {
      onComplete(answers, elapsedSeconds);
    }
  }, [timedMinutes, elapsedSeconds, answers, onComplete]);

  // Keyboard shortcuts: A-D / 1-4 to select, Enter / Right Arrow for next, B to bookmark
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!currentQuestion) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      const key = e.key.toLowerCase();
      const optionMap: Record<string, number> = {
        '1': 0,
        '2': 1,
        '3': 2,
        '4': 3,
        a: 0,
        b: 1,
        c: 2,
        d: 3,
      };

      if (key in optionMap) {
        if (isTutor && selectedAnswer !== undefined) return;
        const choice = optionMap[key];
        setAnswers((prev) => ({ ...prev, [currentIndex]: choice }));
      } else if (key === 'enter' || key === 'arrowright') {
        if (isTutor && selectedAnswer === undefined) return;
        if (isLast) {
          if (isTutor || answeredCount === total) {
            onComplete(answers, elapsedSeconds);
          }
        } else {
          setCurrentIndex((i) => Math.min(total - 1, i + 1));
        }
      } else if (key === 'arrowleft' && !isTutor && currentIndex > 0) {
        setCurrentIndex((i) => Math.max(0, i - 1));
      } else if (key === 'm') {
        onToggleBookmark(currentQuestion);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    currentQuestion,
    currentIndex,
    selectedAnswer,
    isTutor,
    isLast,
    total,
    answeredCount,
    answers,
    elapsedSeconds,
    onComplete,
    onToggleBookmark,
  ]);

  if (!currentQuestion) return null;

  const remainingSeconds = timedMinutes ? Math.max(0, timedMinutes * 60 - elapsedSeconds) : null;
  const progressPct = Math.round(((currentIndex + (selectedAnswer !== undefined ? 1 : 0)) / total) * 100);

  const handleSelectOption = (optionIdx: number) => {
    if (isTutor && selectedAnswer !== undefined) return;
    setAnswers((prev) => ({ ...prev, [currentIndex]: optionIdx }));
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      {fallbackNotice && (
        <div
          role="status"
          className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200"
        >
          {fallbackNotice}
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        {/* Session Meta Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-medium text-slate-600 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-slate-900 dark:text-slate-100">{title}</span>
            <span aria-hidden="true">·</span>
            <span>{isTutor ? 'Tutor Mode' : 'Exam Simulation'}</span>
            {currentQuestion.isAiGenerated && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-teal-700 dark:text-teal-400">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>AI Generated</span>
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-4 tabular-nums">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              <span>
                {remainingSeconds !== null
                  ? `Left ${formatDuration(remainingSeconds)}`
                  : formatDuration(elapsedSeconds)}
              </span>
            </span>
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              Q{currentIndex + 1}/{total}
            </span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-teal-700 transition-[width] duration-200 dark:bg-teal-400"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Exam Simulation Question Navigator */}
        {!isTutor && (
          <div className="mt-4 flex flex-wrap gap-1.5" aria-label="Question navigator">
            {questions.map((q, idx) => {
              const isAnswered = answers[idx] !== undefined;
              const isCurrent = idx === currentIndex;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Jump to question ${idx + 1}${isAnswered ? ', answered' : ''}`}
                  className={`h-8 min-w-8 rounded-lg px-2 text-xs font-semibold transition-colors tabular-nums ${
                    isCurrent
                      ? 'bg-teal-700 text-white dark:bg-teal-500 dark:text-slate-950'
                      : isAnswered
                        ? 'border border-teal-300 bg-teal-50 text-teal-900 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-200'
                        : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        )}

        {/* Subject Subtitle & Question Stem */}
        <div className="mt-6">
          <div className="text-xs font-medium text-teal-700 dark:text-teal-400">
            {currentQuestion.subjectName}
          </div>
          <h2 className="mt-2 font-display text-lg font-bold leading-snug text-slate-900 sm:text-xl dark:text-white">
            {currentQuestion.prompt}
          </h2>
        </div>

        {/* Options */}
        <div className="mt-6 space-y-3" role="radiogroup" aria-label="Answer choices">
          {currentQuestion.options.map((optionText, idx) => {
            const letter = 'ABCD'[idx];
            const isSelected = selectedAnswer === idx;
            const isCorrectOption = idx === currentQuestion.correctIndex;

            let stateStyle =
              'border-slate-200 bg-slate-50/70 text-slate-900 hover:border-teal-600 hover:bg-white dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100 dark:hover:border-teal-400 dark:hover:bg-slate-800';

            if (showTutorFeedback) {
              if (isCorrectOption) {
                stateStyle =
                  'border-emerald-600 bg-emerald-50 text-emerald-950 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-100';
              } else if (isSelected) {
                stateStyle =
                  'border-rose-600 bg-rose-50 text-rose-950 dark:border-rose-500 dark:bg-rose-950/50 dark:text-rose-100';
              } else {
                stateStyle =
                  'border-slate-200 bg-slate-50/40 text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-500';
              }
            } else if (isSelected) {
              stateStyle =
                'border-teal-700 bg-teal-50 text-teal-950 dark:border-teal-400 dark:bg-teal-950/60 dark:text-teal-100';
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={showTutorFeedback}
                onClick={() => handleSelectOption(idx)}
                className={`flex w-full items-center justify-between gap-3 rounded-xl border-2 px-4 py-3.5 text-left text-sm sm:text-base transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:cursor-default ${stateStyle}`}
              >
                <span className="flex items-start gap-3">
                  <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-current/20 font-mono text-xs font-semibold">
                    {letter}
                  </span>
                  <span className="leading-snug">{optionText}</span>
                </span>

                {showTutorFeedback && isCorrectOption && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 shrink-0 dark:text-emerald-300">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Correct</span>
                  </span>
                )}
                {showTutorFeedback && isSelected && !isCorrectOption && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 shrink-0 dark:text-rose-300">
                    <XCircle className="h-4 w-4" />
                    <span>Incorrect</span>
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Rationale Callout (Tutor Mode) */}
        {showTutorFeedback && (
          <div
            role="status"
            className="mt-6 rounded-xl border border-teal-200 bg-teal-50/70 p-4 dark:border-teal-800/80 dark:bg-teal-950/40"
          >
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
              {selectedAnswer === currentQuestion.correctIndex ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Correct</span>
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                  <span>
                    Incorrect · Answer: {'ABCD'[currentQuestion.correctIndex]}
                  </span>
                </>
              )}
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {currentQuestion.rationale}
            </p>
          </div>
        )}

        {/* Session Controls */}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleBookmark(currentQuestion)}
              aria-pressed={isBookmarked}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                isBookmarked
                  ? 'border-teal-700 bg-teal-50 text-teal-900 dark:border-teal-400 dark:bg-teal-950/60 dark:text-teal-200'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" />
              <span>{isBookmarked ? 'Saved' : 'Save'}</span>
            </button>

            <button
              type="button"
              onClick={onRequestQuit}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            >
              Quit
            </button>
          </div>

          <div className="flex items-center gap-2">
            {!isTutor && currentIndex > 0 && (
              <button
                type="button"
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Prev</span>
              </button>
            )}

            {isTutor ? (
              showTutorFeedback && (
                <button
                  type="button"
                  onClick={() =>
                    isLast
                      ? onComplete(answers, elapsedSeconds)
                      : setCurrentIndex((i) => i + 1)
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800 whitespace-nowrap shrink-0 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
                >
                  <span>{isLast ? 'See Results' : 'Next Question'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              )
            ) : isLast ? (
              <button
                type="button"
                onClick={() => onComplete(answers, elapsedSeconds)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800 whitespace-nowrap shrink-0 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
              >
                <span>Submit Exam ({answeredCount}/{total})</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setCurrentIndex((i) => i + 1)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800 whitespace-nowrap shrink-0 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
              >
                <span>Next</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
          Keyboard shortcuts: A–D or 1–4 to choose · Enter for next · M to save question
        </p>
      </div>
    </div>
  );
}
