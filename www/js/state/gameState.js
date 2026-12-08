import {
  generateChapterQuestions,
  generateVirtuosoQuestion,
  getChapterConfig
} from '../data/levels.js';
import { getInstrumentById } from '../data/instruments.js';

export function calculateStars(correctCount, totalCount) {
  const ratio = totalCount > 0 ? correctCount / totalCount : 0;
  if (ratio >= 1) return 3;
  if (ratio >= 0.75) return 2;
  if (ratio >= 0.4) return 1;
  return 0;
}

export function calculateVirtuosoStars(correctCount) {
  if (correctCount >= 8) return 3;
  if (correctCount >= 5) return 2;
  if (correctCount >= 2) return 1;
  return 0;
}

export function getTempoStepMs(tempoSetting, chapterMultiplier = 1) {
  const base = tempoSetting === 'slow' ? 760 : tempoSetting === 'fast' ? 440 : 580;
  return Math.max(220, Math.round(base / chapterMultiplier));
}

/**
 * Pure session state machine for a Music Trivia chapter run (standard or endless Virtüöz).
 */
export function createChapterSession(instrumentId, chapterNumber) {
  const instrument = getInstrumentById(instrumentId);
  const chapter = getChapterConfig(instrumentId, chapterNumber);
  const questions = generateChapterQuestions(instrumentId, chapterNumber);
  const isEndless = Boolean(chapter.isEndless);

  return {
    instrument,
    chapter,
    isEndless,
    questions,
    questionIndex: 0,
    phase: 'LISTENING', // 'LISTENING' | 'ANSWERING' | 'FEEDBACK' | 'SUMMARY'
    userNotes: [],
    correctCount: 0,
    answeredCount: 0,
    lives: isEndless ? 3 : null,
    maxLives: isEndless ? 3 : null,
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

export function getCurrentTempoMultiplier(session) {
  const q = getCurrentQuestion(session);
  if (q && typeof q.tempoMultiplier === 'number') {
    return q.tempoMultiplier;
  }
  return session.chapter.tempoMultiplier || 1;
}

export function evaluateCurrentAnswer(session) {
  const q = getCurrentQuestion(session);
  if (!q) return null;

  const isCorrect =
    session.userNotes.length === q.notes.length &&
    q.notes.every((midi, idx) => session.userNotes[idx] === midi);

  session.answeredCount += 1;

  if (isCorrect) {
    session.correctCount += 1;
    session.streak += 1;
    session.bestStreak = Math.max(session.bestStreak, session.streak);
    const speedBonus = session.isEndless ? Math.round(getCurrentTempoMultiplier(session) * 40) : 0;
    session.score += 100 + q.notes.length * 25 + (session.streak - 1) * 20 + speedBonus;
  } else {
    session.streak = 0;
    if (session.isEndless && session.lives > 0) {
      session.lives -= 1;
    }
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
  if (session.isEndless) {
    if (session.lives <= 0) {
      session.phase = 'SUMMARY';
      return false;
    }
    const prevQ = getCurrentQuestion(session);
    const nextIndex = session.questionIndex + 1;
    const nextQ = generateVirtuosoQuestion(
      session.instrument.id,
      nextIndex,
      prevQ ? prevQ.notes.join(',') : ''
    );
    session.questions.push(nextQ);
    session.questionIndex = nextIndex;
    session.userNotes = [];
    session.lastResult = null;
    session.phase = 'LISTENING';
    return true;
  }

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
