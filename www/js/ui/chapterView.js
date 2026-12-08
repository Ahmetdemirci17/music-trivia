import { audioEngine } from '../audio/audioEngine.js';
import { getInstrumentById } from '../data/instruments.js';
import { getChaptersForInstrument } from '../data/levels.js';
import { storage } from '../state/storage.js';
import { getInstrumentIcon, ICONS } from './icons.js';

function renderStarsMarkup(count) {
  return [1, 2, 3]
    .map((i) => `<span class="${i <= count ? '' : 'dim'}">★</span>`)
    .join('');
}

export function renderChapterView(rootEl, instrumentId, { onStartChapter, onStartFreePlay }) {
  const inst = getInstrumentById(instrumentId);
  // Preload real acoustic samples for this instrument in the background
  audioEngine.preloadInstrument(inst.id, inst.allNotes);
  const chapters = getChaptersForInstrument(instrumentId);
  const prog = storage.getInstrumentProgress(instrumentId, chapters.length);

  const virtuosoBest = storage.getVirtuosoBest(instrumentId);

  const chapterCardsHtml = chapters.map((ch) => {
    const unlocked = storage.isChapterUnlocked(instrumentId, ch.chapter);
    const stars = storage.getChapterStars(instrumentId, ch.chapter);
    const noteLabel = ch.isEndless
      ? '6+ Nota · Hızlanan'
      : ch.noteCount === 1
        ? '1 Nota'
        : `${ch.noteCount} Notalı Melodi`;
    const metaRight = ch.isEndless
      ? (virtuosoBest.bestCorrect > 0 ? `Rekor: ${virtuosoBest.bestCorrect}` : 'Sonsuz')
      : `${ch.questionCount} Soru`;

    return `
      <button
        class="chapter-card ${unlocked ? '' : 'locked'}"
        data-chapter="${ch.chapter}"
        ${unlocked ? '' : 'disabled'}
      >
        <div class="chapter-top">
          <span class="chapter-num">Bölüm ${ch.chapter}</span>
          <span class="chapter-stars" aria-label="${unlocked ? `${stars} yıldız` : 'Kilitli'}">
            ${unlocked ? renderStarsMarkup(stars) : `<span class="lock-icon">${ICONS.lock}</span>`}
          </span>
        </div>
        <h3>${ch.title}</h3>
        <p>${ch.description}</p>
        <div class="chapter-meta">
          <span>${noteLabel}</span>
          <span>${metaRight}</span>
        </div>
      </button>
    `;
  }).join('');

  rootEl.innerHTML = `
    <section class="chapter-header-card">
      <div class="chapter-header-info">
        <div class="instrument-emblem" style="--card-accent: ${inst.accent}" aria-hidden="true">
          ${getInstrumentIcon(inst.id)}
        </div>
        <div>
          <h2>${inst.name}</h2>
          <p>${prog.completedChapters} / ${prog.totalChapters} bölüm tamamlandı · ★ ${prog.earnedStars} / ${prog.maxStars}</p>
        </div>
      </div>
      <button id="btn-free-play" class="btn btn-secondary">
        ${ICONS.music}
        <span>Serbest Çal</span>
      </button>
    </section>

    <div class="section-kicker">
      <h3>Bölümler</h3>
      <span>1 notadan 6 notalık melodilere</span>
    </div>

    <section class="chapter-list" aria-label="${inst.name} Bölüm Listesi">
      ${chapterCardsHtml}
    </section>
  `;

  rootEl.querySelector('#btn-free-play').addEventListener('click', () => {
    onStartFreePlay(instrumentId);
  });

  rootEl.querySelectorAll('.chapter-card:not(:disabled)').forEach((btn) => {
    btn.addEventListener('click', () => {
      onStartChapter(instrumentId, Number(btn.dataset.chapter));
    });
  });
}
