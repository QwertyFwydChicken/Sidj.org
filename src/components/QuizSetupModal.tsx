import { useEffect, useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { QuizConfig, QuizDifficulty, QuizStudyMode, SubjectInfo } from '../types/reviewer';

interface QuizSetupModalProps {
  open: boolean;
  mode: 'subject' | 'mock';
  subject?: SubjectInfo;
  onClose: () => void;
  onStart: (config: QuizConfig) => void;
}

export function QuizSetupModal({
  open,
  mode,
  subject,
  onClose,
  onStart,
}: QuizSetupModalProps) {
  const countOptions = mode === 'mock' ? [15, 30, 50] : [6, 10, 15];
  const [questionCount, setQuestionCount] = useState<number>(mode === 'mock' ? 30 : 10);
  const [studyMode, setStudyMode] = useState<QuizStudyMode>('tutor');
  const [useAi, setUseAi] = useState<boolean>(false);
  const [difficulty, setDifficulty] = useState<QuizDifficulty>('standard');
  const [timedEnabled, setTimedEnabled] = useState<boolean>(mode === 'mock');

  useEffect(() => {
    if (!open) return;
    setQuestionCount(mode === 'mock' ? 30 : 10);
    setTimedEnabled(mode === 'mock');
    setUseAi(false);
  }, [open, mode, subject?.id]);

  useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  if (!open) return null;

  const effectiveCount = useAi ? Math.min(questionCount, 15) : questionCount;
  const estimatedMinutes = Math.max(5, Math.round(effectiveCount * 1.2));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onStart({
      mode,
      subjectId: subject?.id,
      questionCount: effectiveCount,
      studyMode,
      useAi,
      difficulty,
      timedMinutes: timedEnabled ? estimatedMinutes : undefined,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quiz-setup-title"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="quiz-setup-title"
              className="font-display text-xl font-bold text-slate-900 dark:text-slate-100"
            >
              {mode === 'mock' ? 'Configure Mock Board Exam' : `Practice: ${subject?.name}`}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {mode === 'mock'
                ? 'Mixed assessment across all eight PRC MedTech subjects.'
                : subject?.description}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close session setup"
            className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-6 space-y-5">
          {/* Question Count */}
          <div>
            <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
              Number of questions
            </label>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {countOptions.map((n) => {
                const disabledForAi = useAi && n > 15;
                return (
                  <button
                    key={n}
                    type="button"
                    disabled={disabledForAi}
                    onClick={() => setQuestionCount(n)}
                    className={`rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors tabular-nums ${
                      effectiveCount === n
                        ? 'border-teal-700 bg-teal-50 text-teal-900 dark:border-teal-400 dark:bg-teal-950/60 dark:text-teal-200'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-slate-600'
                    } ${disabledForAi ? 'opacity-40 cursor-not-allowed' : ''}`}
                  >
                    {n} items
                  </button>
                );
              })}
            </div>
          </div>

          {/* Study Mode */}
          <div>
            <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
              Feedback mode
            </label>
            <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setStudyMode('tutor')}
                className={`rounded-xl border p-3 text-left transition-colors ${
                  studyMode === 'tutor'
                    ? 'border-teal-700 bg-teal-50 text-teal-950 dark:border-teal-400 dark:bg-teal-950/60 dark:text-teal-100'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                <div className="text-sm font-semibold">Tutor Mode</div>
                <div className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                  Check each answer and read its rationale immediately.
                </div>
              </button>
              <button
                type="button"
                onClick={() => setStudyMode('exam')}
                className={`rounded-xl border p-3 text-left transition-colors ${
                  studyMode === 'exam'
                    ? 'border-teal-700 bg-teal-50 text-teal-950 dark:border-teal-400 dark:bg-teal-950/60 dark:text-teal-100'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                <div className="text-sm font-semibold">Exam Simulation</div>
                <div className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                  Navigate freely and reveal scores and rationales at submission.
                </div>
              </button>
            </div>
          </div>

          {/* Question Source */}
          <div>
            <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
              Question source
            </label>
            <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setUseAi(false)}
                className={`rounded-xl border p-3 text-left transition-colors ${
                  !useAi
                    ? 'border-teal-700 bg-teal-50 text-teal-950 dark:border-teal-400 dark:bg-teal-950/60 dark:text-teal-100'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                <div className="text-sm font-semibold">Built-in Offline Bank</div>
                <div className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                  Prioritizes least-seen curated board questions.
                </div>
              </button>
              <button
                type="button"
                onClick={() => {
                  setUseAi(true);
                  if (questionCount > 15) setQuestionCount(15);
                }}
                className={`rounded-xl border p-3 text-left transition-colors ${
                  useAi
                    ? 'border-teal-700 bg-teal-50 text-teal-950 dark:border-teal-400 dark:bg-teal-950/60 dark:text-teal-100'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                <div className="flex items-center gap-1.5 text-sm font-semibold">
                  <Sparkles className="h-4 w-4 text-teal-700 dark:text-teal-400" />
                  <span>Fresh AI Board Items</span>
                </div>
                <div className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                  Generates brand-new PRC-style questions (up to 15).
                </div>
              </button>
            </div>

            {useAi && (
              <div className="mt-3 flex items-center gap-2">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  Difficulty:
                </span>
                <div className="inline-flex rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                  <button
                    type="button"
                    onClick={() => setDifficulty('standard')}
                    className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                      difficulty === 'standard'
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                    }`}
                  >
                    Standard Board
                  </button>
                  <button
                    type="button"
                    onClick={() => setDifficulty('challenging')}
                    className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                      difficulty === 'challenging'
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                    }`}
                  >
                    Challenging Case
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Countdown option */}
          <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 cursor-pointer dark:border-slate-800 dark:bg-slate-800/50">
            <div>
              <div className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                Countdown timer ({estimatedMinutes} min)
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-400">
                Simulates board exam pacing (~72 sec per item).
              </div>
            </div>
            <input
              type="checkbox"
              checked={timedEnabled}
              onChange={(e) => setTimedEnabled(e.target.checked)}
              className="h-4 w-4 accent-teal-700"
            />
          </label>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
          >
            Start Session
          </button>
        </div>
      </form>
    </div>
  );
}
