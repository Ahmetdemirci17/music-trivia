const STORAGE_KEY = 'music_trivia_save_v1';

const DEFAULT_DATA = {
  starsByChapter: {},
  virtuosoBestByInstrument: {},
  settings: {
    notation: 'solfege', // 'solfege' | 'letter' | 'both'
    tempo: 'normal',     // 'slow' | 'normal' | 'fast'
    volume: 0.8,
    showLabels: true,
    unlockAllChapters: false
  }
};

function loadRaw() {
  try {
    const text = window.localStorage.getItem(STORAGE_KEY);
    if (!text) return structuredClone(DEFAULT_DATA);
    const parsed = JSON.parse(text);
    return {
      starsByChapter: { ...(parsed.starsByChapter || {}) },
      virtuosoBestByInstrument: { ...(parsed.virtuosoBestByInstrument || {}) },
      settings: { ...DEFAULT_DATA.settings, ...(parsed.settings || {}) }
    };
  } catch {
    return structuredClone(DEFAULT_DATA);
  }
}

function saveRaw(data) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore quota/private-mode storage errors gracefully
  }
}

class StorageService {
  constructor() {
    this.data = loadRaw();
  }

  getSettings() {
    return { ...this.data.settings };
  }

  updateSettings(partial) {
    this.data.settings = { ...this.data.settings, ...partial };
    saveRaw(this.data);
    return this.getSettings();
  }

  getChapterStars(instrumentId, chapterNumber) {
    return this.data.starsByChapter[`${instrumentId}-ch-${chapterNumber}`] || 0;
  }

  setChapterStars(instrumentId, chapterNumber, stars) {
    const key = `${instrumentId}-ch-${chapterNumber}`;
    const prev = this.data.starsByChapter[key] || 0;
    if (stars > prev) {
      this.data.starsByChapter[key] = stars;
      saveRaw(this.data);
    }
    return this.data.starsByChapter[key] || 0;
  }

  isChapterUnlocked(instrumentId, chapterNumber) {
    if (this.data.settings.unlockAllChapters) return true;
    if (chapterNumber <= 1) return true;
    return this.getChapterStars(instrumentId, chapterNumber - 1) >= 1;
  }

  getInstrumentProgress(instrumentId, totalChapters = 6) {
    let earnedStars = 0;
    let completedChapters = 0;
    for (let ch = 1; ch <= totalChapters; ch++) {
      const s = this.getChapterStars(instrumentId, ch);
      earnedStars += s;
      if (s >= 1) completedChapters++;
    }
    return {
      earnedStars,
      maxStars: totalChapters * 3,
      completedChapters,
      totalChapters
    };
  }

  getTotalStars() {
    return Object.values(this.data.starsByChapter).reduce((sum, s) => sum + s, 0);
  }

  getVirtuosoBest(instrumentId) {
    return this.data.virtuosoBestByInstrument[instrumentId] || { bestScore: 0, bestCorrect: 0 };
  }

  updateVirtuosoBest(instrumentId, score, correctCount) {
    const prev = this.getVirtuosoBest(instrumentId);
    const next = {
      bestScore: Math.max(prev.bestScore, score),
      bestCorrect: Math.max(prev.bestCorrect, correctCount)
    };
    if (next.bestScore !== prev.bestScore || next.bestCorrect !== prev.bestCorrect) {
      this.data.virtuosoBestByInstrument[instrumentId] = next;
      saveRaw(this.data);
    }
    return next;
  }

  resetProgress() {
    this.data.starsByChapter = {};
    this.data.virtuosoBestByInstrument = {};
    saveRaw(this.data);
  }
}

export const storage = new StorageService();
