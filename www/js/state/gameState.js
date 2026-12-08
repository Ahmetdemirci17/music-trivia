import { generateChapterQuestions, getChapterConfig } from '../data/levels.js';
import { getInstrumentById } from '../data/instruments.js';

export function calculateStars(correctCount, totalCount) {
  const ratio = totalCount > 0 ? correctCount / totalCount : 0;
  if (ratio >= 1) return 3;
  if (ratio >= 0.75) return 2;
  if (ratio >= 0.4) return 1;
  return 0;
}

export function getTempoStepMs(tempoSetting, chapterMultiplier = 1) {
  const base = tempoSetting === 'slow' ? 760 : tempoSetting === 'fast' ? 440 : 580;
  return Math.round(base / chapterMultiplier);
}

/**
 * Pure session state machine for a Music Trivia chapter run.
 */
export function createChapterSession(instrumentId, chapterNumber) {
  const instrument = getInstrumentById(instrumentId);
  const chapter = getChapterConfig(instrumentId, chapterNumber);
  const questions = generateChapterQuestions(instrumentId, chapterNumber);

  return {
    instrument,
    chapter,
    questions,
    questionIndex: 0,
    phase: 'LISTENING', // 'LISTENING' | 'ANSWERING' | 'FEEDBACK' | 'SUMMARY'
    userNotes: [],
    correctCount: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    replaysUsed: 0,
    lastResult: null // { isCorrect, expected, actual }
  };
}

export function getCurrentQuestion(session) {
  return session.questions[session.questionIndex] || null;
}

export function evaluateCurrentAnswer(session) {
  const q = getCurrentQuestion(session);
  if (!q) return null;

  const isCorrect =
    session.userNotes.length === q.notes.length &&
    q.notes.every((midi, idx) => session.userNotes[idx] === midi);

  if (isCorrect) {
    session.correctCount += 1;
    session.streak += 1;
    session.bestStreak = Math.max(session.bestStreak, session.streak);
    session.score += 100 + session.chapter.noteCount * 25 + (session.streak - 1) * 20;
  } else {
    session.streak = 0;
  }

  session.lastResult = {
    isCorrect,
    expected: [...q.notes],
    actual: [...session.userNotes]
  };
  session.phase = 'FEEDBACK';
  return session.lastResult;
}

export function advanceQuestion(session) {
  if (session.questionIndex + 1 >= session.questions.length) {
    session.phase = 'SUMMARY';
    return false;
  }
  session.questionIndex += 1;
  session.userNotes = [];
  session.lastResult = null;
  session.phase = 'LISTENING';
  return true;
}
