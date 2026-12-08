import { getInstrumentById } from './instruments.js';

/**
 * 6 progressive chapters per instrument (1 note -> 6 note melodies).
 */
export const CHAPTER_TEMPLATES = [
  {
    chapter: 1,
    title: 'İlk Sesler',
    description: 'Tek bir notayı dinle ve enstrüman çizimi üzerinde bul.',
    noteCount: 1,
    questionCount: 5,
    poolType: 'basic',
    tempoMultiplier: 1.0,
    maxJump: 3
  },
  {
    chapter: 2,
    title: 'İkili Aralıklar',
    description: 'Peş peşe çalınan 2 notalık kısa aralıkları tanı.',
    noteCount: 2,
    questionCount: 5,
    poolType: 'basic',
    tempoMultiplier: 1.0,
    maxJump: 4
  },
  {
    chapter: 3,
    title: 'Üçlü Motifler',
    description: '3 notalık akor kırılımları ve kısa müzikal motifler.',
    noteCount: 3,
    questionCount: 5,
    poolType: 'diatonic',
    tempoMultiplier: 1.0,
    maxJump: 4
  },
  {
    chapter: 4,
    title: 'Dörtlü Cümleler',
    description: '4 notalık melodik cümleleri kulaktan takip et.',
    noteCount: 4,
    questionCount: 5,
    poolType: 'diatonic',
    tempoMultiplier: 1.05,
    maxJump: 5
  },
  {
    chapter: 5,
    title: 'Melodi Ustası',
    description: '5 notalık zengin melodileri doğru sırayla çal.',
    noteCount: 5,
    questionCount: 5,
    poolType: 'diatonic',
    tempoMultiplier: 1.1,
    maxJump: 6
  },
  {
    chapter: 6,
    title: 'Virtüöz',
    description: '6 notalık karmaşık melodilerle kulağını zirveye taşı.',
    noteCount: 6,
    questionCount: 5,
    poolType: 'all',
    tempoMultiplier: 1.15,
    maxJump: 7
  }
];

/**
 * Curated scale-degree motifs (0-based indices into the active note pool)
 * so 3-to-6 note melodies feel genuinely musical rather than random noise.
 */
const MELODY_PATTERNS = {
  2: [
    [0, 2], [2, 0], [0, 4], [1, 3], [4, 2], [2, 4], [0, 1], [3, 1]
  ],
  3: [
    [0, 2, 4], [4, 2, 0], [0, 1, 2], [2, 4, 5], [5, 4, 2],
    [0, 4, 2], [1, 3, 5], [4, 5, 7], [7, 4, 2], [2, 3, 4]
  ],
  4: [
    [0, 2, 4, 5], [0, 2, 4, 7], [7, 5, 4, 2], [0, 1, 2, 4],
    [4, 2, 1, 0], [2, 4, 5, 4], [0, 4, 2, 5], [5, 4, 2, 0]
  ],
  5: [
    [0, 2, 4, 5, 4], [0, 1, 2, 4, 5], [7, 5, 4, 2, 0],
    [0, 2, 4, 7, 5], [2, 4, 5, 7, 4], [4, 5, 4, 2, 0],
    [0, 4, 2, 5, 4], [1, 2, 4, 5, 7]
  ],
  6: [
    [0, 2, 4, 5, 4, 2], [0, 1, 2, 4, 5, 7], [7, 5, 4, 2, 1, 0],
    [0, 2, 4, 7, 5, 4], [4, 2, 0, 2, 4, 5], [0, 4, 5, 4, 2, 0],
    [2, 4, 5, 7, 5, 4], [0, 2, 1, 3, 4, 2]
  ]
};

export function getChaptersForInstrument(instrumentId) {
  const inst = getInstrumentById(instrumentId);
  return CHAPTER_TEMPLATES.map((tpl) => ({
    ...tpl,
    instrumentId: inst.id,
    id: `${inst.id}-ch-${tpl.chapter}`
  }));
}

export function getChapterConfig(instrumentId, chapterNumber) {
  const chapters = getChaptersForInstrument(instrumentId);
  return chapters.find((c) => c.chapter === Number(chapterNumber)) || chapters[0];
}

function getNotePool(instrument, poolType) {
  if (poolType === 'basic') return instrument.basicNotes;
  if (poolType === 'all') return instrument.allNotes;
  return instrument.diatonicNotes;
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Generates a musical sequence of `noteCount` MIDI notes from `pool`.
 */
function buildProceduralMelody(pool, noteCount, maxJump) {
  const seq = [];
  let idx = Math.floor(Math.random() * pool.length);
  seq.push(pool[idx]);

  for (let i = 1; i < noteCount; i++) {
    const candidates = [];
    for (let j = 0; j < pool.length; j++) {
      const dist = Math.abs(j - idx);
      if (dist >= 1 && dist <= maxJump) {
        candidates.push(j);
      }
    }
    const nextIdx = candidates.length > 0
      ? candidates[Math.floor(Math.random() * candidates.length)]
      : Math.floor(Math.random() * pool.length);
    idx = nextIdx;
    seq.push(pool[idx]);
  }
  return seq;
}

/**
 * Generates `questionCount` unique questions for a chapter.
 */
export function generateChapterQuestions(instrumentId, chapterNumber) {
  const inst = getInstrumentById(instrumentId);
  const config = getChapterConfig(instrumentId, chapterNumber);
  const pool = getNotePool(inst, config.poolType);
  const questions = [];
  const usedKeys = new Set();

  if (config.noteCount === 1) {
    // Cover distinct single notes first
    const shuffledPool = shuffle(pool);
    for (let i = 0; i < config.questionCount; i++) {
      const midi = shuffledPool[i % shuffledPool.length];
      questions.push({ index: i, notes: [midi] });
    }
    return questions;
  }

  // Mix curated musical patterns (mapped into pool) with procedural melodies
  const patterns = shuffle(MELODY_PATTERNS[config.noteCount] || []);
  for (const pat of patterns) {
    if (questions.length >= config.questionCount) break;
    // Transpose pattern slightly when pool has room
    const maxPat = Math.max(...pat);
    const maxShift = Math.max(0, pool.length - 1 - maxPat);
    const shift = maxShift > 0 ? Math.floor(Math.random() * (maxShift + 1)) : 0;
    const notes = pat.map((deg) => pool[Math.min(pool.length - 1, deg + shift)]);
    const key = notes.join(',');
    if (!usedKeys.has(key)) {
      usedKeys.add(key);
      questions.push({ index: questions.length, notes });
    }
  }

  // Fill any remaining questions procedurally
  let safety = 0;
  while (questions.length < config.questionCount && safety < 40) {
    safety++;
    const notes = buildProceduralMelody(pool, config.noteCount, config.maxJump);
    const key = notes.join(',');
    if (!usedKeys.has(key)) {
      usedKeys.add(key);
      questions.push({ index: questions.length, notes });
    }
  }

  return questions;
}
