import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateQuizResults,
  createDefaultProgress,
  formatDuration,
  parseImportedProgress,
  selectQuestionsForSession,
  shuffleQuestionOptions,
  toggleBookmarkInProgress,
  toggleFlashcardMasteredInProgress,
  updateProgressAfterSession,
  updateStudyStreak,
} from './quizEngine';
import { ALL_QUESTIONS, SUBJECTS } from '../data/questions';
import { Question } from '../types/reviewer';

test('question bank has 120 questions across 8 subjects (15 each)', () => {
  assert.equal(SUBJECTS.length, 8);
  assert.equal(ALL_QUESTIONS.length, 120);
  for (const subject of SUBJECTS) {
    assert.equal(subject.questions.length, 15, `${subject.id} should have 15 questions`);
  }
});

test('shuffleQuestionOptions preserves exact correct answer text and index', () => {
  const sample = ALL_QUESTIONS[0];
  const expectedAnswer = sample.options[sample.correctIndex];
  const shuffled = shuffleQuestionOptions(sample, () => 0.37);
  assert.equal(shuffled.options.length, 4);
  assert.equal(shuffled.options[shuffled.correctIndex], expectedAnswer);
  assert.deepEqual([...shuffled.options].sort(), [...sample.options].sort());
});

test('selectQuestionsForSession prioritizes least-seen questions', () => {
  const progress = createDefaultProgress();
  const chemQuestions = SUBJECTS[0].questions;
  // Mark first 10 questions as seen 5 times; last 5 unseen
  for (let i = 0; i < 10; i++) {
    progress.seenCounts[chemQuestions[i].id] = 5;
  }

  const selected = selectQuestionsForSession(
    {
      mode: 'subject',
      subjectId: 'chem',
      questionCount: 5,
      studyMode: 'tutor',
      useAi: false,
      difficulty: 'standard',
    },
    SUBJECTS,
    ALL_QUESTIONS,
    progress,
    () => 0.5,
  );

  assert.equal(selected.length, 5);
  for (const q of selected) {
    assert.equal(progress.seenCounts[q.id] ?? 0, 0);
  }
});

test('calculateQuizResults computes accuracy, PRC passing flag, and subject breakdown', () => {
  const q1: Question = {
    id: 'chem-1',
    subjectId: 'chem',
    subjectName: 'Clinical Chemistry',
    prompt: 'Q1',
    options: ['A', 'B', 'C', 'D'],
    correctIndex: 1,
    rationale: 'R1',
  };
  const q2: Question = {
    id: 'hema-1',
    subjectId: 'hema',
    subjectName: 'Hematology',
    prompt: 'Q2',
    options: ['A', 'B', 'C', 'D'],
    correctIndex: 0,
    rationale: 'R2',
  };
  const q3: Question = {
    id: 'hema-2',
    subjectId: 'hema',
    subjectName: 'Hematology',
    prompt: 'Q3',
    options: ['A', 'B', 'C', 'D'],
    correctIndex: 2,
    rationale: 'R3',
  };
  const q4: Question = {
    id: 'micro-1',
    subjectId: 'micro',
    subjectName: 'Microbiology',
    prompt: 'Q4',
    options: ['A', 'B', 'C', 'D'],
    correctIndex: 3,
    rationale: 'R4',
  };

  const results = calculateQuizResults([q1, q2, q3, q4], { 0: 1, 1: 0, 2: 1, 3: 3 }, 95);
  assert.equal(results.total, 4);
  assert.equal(results.correct, 3);
  assert.equal(results.percentage, 75);
  assert.equal(results.passed, true);
  assert.equal(results.missed.length, 1);
  assert.equal(results.missed[0].id, 'hema-2');
  assert.equal(results.breakdown.find((b) => b.subjectId === 'hema')?.percentage, 50);
});

test('updateProgressAfterSession updates best score, seenCounts, and mistake bank lifecycle', () => {
  let progress = createDefaultProgress();
  const q1 = ALL_QUESTIONS[0];
  const q2 = ALL_QUESTIONS[1];

  // Miss q2 on first attempt
  progress = updateProgressAfterSession(
    progress,
    {
      mode: 'subject',
      subjectId: 'chem',
      questionCount: 2,
      studyMode: 'tutor',
      useAi: false,
      difficulty: 'standard',
    },
    [q1, q2],
    { 0: q1.correctIndex, 1: (q2.correctIndex + 1) % 4 },
    '2026-12-01',
  );

  assert.equal(progress.subjects.chem?.best, 50);
  assert.equal(progress.subjects.chem?.sessions, 1);
  assert.deepEqual(progress.mistakes, [q2.id]);
  assert.equal(progress.streakDays, 1);

  // Answer q2 correctly on next attempt -> clears from mistake bank
  progress = updateProgressAfterSession(
    progress,
    {
      mode: 'mistakes',
      questionCount: 1,
      studyMode: 'tutor',
      useAi: false,
      difficulty: 'standard',
    },
    [q2],
    { 0: q2.correctIndex },
    '2026-12-02',
  );

  assert.deepEqual(progress.mistakes, []);
  assert.equal(progress.streakDays, 2);
});

test('updateStudyStreak increments on consecutive days and resets after gap', () => {
  const base = createDefaultProgress();
  const day1 = updateStudyStreak(base, '2026-12-01');
  assert.equal(day1.streakDays, 1);

  const sameDay = updateStudyStreak({ ...base, ...day1 }, '2026-12-01');
  assert.equal(sameDay.streakDays, 1);

  const day2 = updateStudyStreak({ ...base, ...sameDay }, '2026-12-02');
  assert.equal(day2.streakDays, 2);

  const afterGap = updateStudyStreak({ ...base, ...day2 }, '2026-12-05');
  assert.equal(afterGap.streakDays, 1);
});

test('bookmarks, flashcard mastery, duration formatting, and import parsing work cleanly', () => {
  let progress = createDefaultProgress();
  const q = ALL_QUESTIONS[0];

  progress = toggleBookmarkInProgress(progress, q);
  assert.equal(progress.bookmarks.includes(q.id), true);
  progress = toggleBookmarkInProgress(progress, q);
  assert.equal(progress.bookmarks.includes(q.id), false);

  progress = toggleFlashcardMasteredInProgress(progress, q.id, true);
  assert.equal(progress.flashcardMastered.includes(q.id), true);
  progress = toggleFlashcardMasteredInProgress(progress, q.id, false);
  assert.equal(progress.flashcardMastered.includes(q.id), false);

  assert.equal(formatDuration(125), '2:05');
  assert.equal(parseImportedProgress('invalid json'), null);
  const roundTrip = parseImportedProgress(JSON.stringify(progress));
  assert.ok(roundTrip);
  assert.deepEqual(roundTrip.bookmarks, []);
});
