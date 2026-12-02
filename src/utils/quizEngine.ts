import {
  ProgressState,
  Question,
  QuizConfig,
  QuizResultSummary,
  SubjectBreakdownItem,
  SubjectId,
  SubjectInfo,
} from '../types/reviewer';

export const PRC_PASSING_SCORE = 75;

export function createDefaultProgress(): ProgressState {
  return {
    subjects: {},
    seenCounts: {},
    bookmarks: [],
    bookmarkedQuestions: {},
    mistakes: [],
    mistakeQuestions: {},
    flashcardMastered: [],
    recentAiPrompts: [],
    streakDays: 0,
    lastActiveDate: null,
  };
}

export function shuffleArray<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function shuffleQuestionOptions(
  question: Question,
  rng: () => number = Math.random,
): Question {
  const indices = shuffleArray([0, 1, 2, 3], rng);
  const shuffledOptions = indices.map((i) => question.options[i]) as [string, string, string, string];
  const newCorrectIndex = indices.indexOf(question.correctIndex);

  return {
    ...question,
    options: shuffledOptions,
    correctIndex: newCorrectIndex,
  };
}

export function selectQuestionsForSession(
  config: QuizConfig,
  subjects: SubjectInfo[],
  allQuestions: Question[],
  progress: ProgressState,
  rng: () => number = Math.random,
): Question[] {
  let pool: Question[] = [];

  if (config.customQuestions && config.customQuestions.length > 0) {
    pool = config.customQuestions.slice();
  } else if (config.mode === 'bookmarks') {
    pool = progress.bookmarks
      .map((id) => allQuestions.find((q) => q.id === id) ?? progress.bookmarkedQuestions[id])
      .filter((q): q is Question => Boolean(q));
  } else if (config.mode === 'mistakes') {
    pool = progress.mistakes
      .map((id) => allQuestions.find((q) => q.id === id) ?? progress.mistakeQuestions[id])
      .filter((q): q is Question => Boolean(q));
  } else if (config.mode === 'subject' && config.subjectId) {
    const found = subjects.find((s) => s.id === config.subjectId);
    pool = found ? found.questions.slice() : [];
  } else {
    pool = allQuestions.slice();
  }

  if (pool.length === 0) return [];

  if (config.mode === 'bookmarks' || config.mode === 'mistakes' || config.mode === 'missed-review') {
    const sliced = shuffleArray(pool, rng).slice(0, config.questionCount);
    return sliced.map((q) => shuffleQuestionOptions(q, rng));
  }

  // Prioritize least-seen questions while maintaining randomness within equal seen-count tiers
  const prioritized = shuffleArray(pool, rng).sort((a, b) => {
    const seenA = progress.seenCounts[a.id] ?? 0;
    const seenB = progress.seenCounts[b.id] ?? 0;
    return seenA - seenB;
  });

  const selected = shuffleArray(prioritized.slice(0, config.questionCount), rng);
  return selected.map((q) => shuffleQuestionOptions(q, rng));
}

export function calculateQuizResults(
  questions: Question[],
  answers: Record<number, number>,
  elapsedSeconds: number,
): QuizResultSummary {
  const total = questions.length;
  let correct = 0;
  const missed: Question[] = [];
  const breakdownMap = new Map<SubjectId, { subjectName: string; correct: number; total: number }>();

  questions.forEach((question, index) => {
    const selected = answers[index];
    const isCorrect = selected === question.correctIndex;
    if (isCorrect) {
      correct++;
    } else {
      missed.push(question);
    }

    const current = breakdownMap.get(question.subjectId) ?? {
      subjectName: question.subjectName,
      correct: 0,
      total: 0,
    };
    current.total += 1;
    if (isCorrect) current.correct += 1;
    breakdownMap.set(question.subjectId, current);
  });

  const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;
  const breakdown: SubjectBreakdownItem[] = Array.from(breakdownMap.entries()).map(
    ([subjectId, stats]) => ({
      subjectId,
      subjectName: stats.subjectName,
      correct: stats.correct,
      total: stats.total,
      percentage: stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0,
    }),
  );

  return {
    total,
    correct,
    percentage,
    passed: percentage >= PRC_PASSING_SCORE,
    elapsedSeconds: Math.max(0, Math.floor(elapsedSeconds)),
    missed,
    breakdown,
  };
}

export function updateStudyStreak(
  progress: ProgressState,
  todayIsoDate: string,
): { streakDays: number; lastActiveDate: string } {
  if (!progress.lastActiveDate) {
    return { streakDays: 1, lastActiveDate: todayIsoDate };
  }
  if (progress.lastActiveDate === todayIsoDate) {
    return {
      streakDays: Math.max(1, progress.streakDays),
      lastActiveDate: todayIsoDate,
    };
  }

  const prevMs = Date.parse(`${progress.lastActiveDate}T00:00:00Z`);
  const currMs = Date.parse(`${todayIsoDate}T00:00:00Z`);
  const diffDays = Math.round((currMs - prevMs) / 86_400_000);

  if (diffDays === 1) {
    return {
      streakDays: progress.streakDays + 1,
      lastActiveDate: todayIsoDate,
    };
  }

  return { streakDays: 1, lastActiveDate: todayIsoDate };
}

export function updateProgressAfterSession(
  progress: ProgressState,
  config: QuizConfig,
  questions: Question[],
  answers: Record<number, number>,
  todayIsoDate: string,
): ProgressState {
  const results = calculateQuizResults(questions, answers, 0);
  const nextSeen = { ...progress.seenCounts };
  const nextMistakes = new Set(progress.mistakes);
  const nextMistakeQuestions = { ...progress.mistakeQuestions };

  questions.forEach((question, index) => {
    nextSeen[question.id] = (nextSeen[question.id] ?? 0) + 1;
    const isCorrect = answers[index] === question.correctIndex;
    if (isCorrect) {
      // Remove from mistake bank once answered correctly
      nextMistakes.delete(question.id);
      delete nextMistakeQuestions[question.id];
    } else {
      nextMistakes.add(question.id);
      nextMistakeQuestions[question.id] = question;
    }
  });

  const nextSubjects = { ...progress.subjects };
  const trackKey =
    config.mode === 'subject' && config.subjectId
      ? config.subjectId
      : config.mode === 'mock'
        ? 'mock'
        : null;

  if (trackKey) {
    const prev = nextSubjects[trackKey];
    nextSubjects[trackKey] = {
      best: Math.max(prev?.best ?? 0, results.percentage),
      last: results.percentage,
      sessions: (prev?.sessions ?? 0) + 1,
    };
  }

  const streak = updateStudyStreak(progress, todayIsoDate);

  return {
    ...progress,
    subjects: nextSubjects,
    seenCounts: nextSeen,
    mistakes: Array.from(nextMistakes),
    mistakeQuestions: nextMistakeQuestions,
    streakDays: streak.streakDays,
    lastActiveDate: streak.lastActiveDate,
  };
}

export function toggleBookmarkInProgress(
  progress: ProgressState,
  question: Question,
): ProgressState {
  const exists = progress.bookmarks.includes(question.id);
  if (exists) {
    const nextMap = { ...progress.bookmarkedQuestions };
    delete nextMap[question.id];
    return {
      ...progress,
      bookmarks: progress.bookmarks.filter((id) => id !== question.id),
      bookmarkedQuestions: nextMap,
    };
  }
  return {
    ...progress,
    bookmarks: [...progress.bookmarks, question.id],
    bookmarkedQuestions: {
      ...progress.bookmarkedQuestions,
      [question.id]: question,
    },
  };
}

export function toggleFlashcardMasteredInProgress(
  progress: ProgressState,
  questionId: string,
  mastered: boolean,
): ProgressState {
  const set = new Set(progress.flashcardMastered);
  if (mastered) {
    set.add(questionId);
  } else {
    set.delete(questionId);
  }
  return {
    ...progress,
    flashcardMastered: Array.from(set),
  };
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function formatLocalIsoDate(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseImportedProgress(rawJson: string): ProgressState | null {
  try {
    const parsed = JSON.parse(rawJson) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return null;
    const base = createDefaultProgress();

    return {
      subjects:
        parsed.subjects && typeof parsed.subjects === 'object'
          ? (parsed.subjects as ProgressState['subjects'])
          : base.subjects,
      seenCounts:
        parsed.seenCounts && typeof parsed.seenCounts === 'object'
          ? (parsed.seenCounts as Record<string, number>)
          : base.seenCounts,
      bookmarks: Array.isArray(parsed.bookmarks)
        ? parsed.bookmarks.filter((x): x is string => typeof x === 'string')
        : base.bookmarks,
      bookmarkedQuestions:
        parsed.bookmarkedQuestions && typeof parsed.bookmarkedQuestions === 'object'
          ? (parsed.bookmarkedQuestions as Record<string, Question>)
          : base.bookmarkedQuestions,
      mistakes: Array.isArray(parsed.mistakes)
        ? parsed.mistakes.filter((x): x is string => typeof x === 'string')
        : base.mistakes,
      mistakeQuestions:
        parsed.mistakeQuestions && typeof parsed.mistakeQuestions === 'object'
          ? (parsed.mistakeQuestions as Record<string, Question>)
          : base.mistakeQuestions,
      flashcardMastered: Array.isArray(parsed.flashcardMastered)
        ? parsed.flashcardMastered.filter((x): x is string => typeof x === 'string')
        : base.flashcardMastered,
      recentAiPrompts: Array.isArray(parsed.recentAiPrompts)
        ? parsed.recentAiPrompts.filter((x): x is string => typeof x === 'string')
        : base.recentAiPrompts,
      streakDays: typeof parsed.streakDays === 'number' ? parsed.streakDays : 0,
      lastActiveDate: typeof parsed.lastActiveDate === 'string' ? parsed.lastActiveDate : null,
    };
  } catch {
    return null;
  }
}
