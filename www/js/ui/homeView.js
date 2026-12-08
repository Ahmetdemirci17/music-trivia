import { INSTRUMENTS } from '../data/instruments.js';
import { CHAPTER_TEMPLATES } from '../data/levels.js';
import { storage } from '../state/storage.js';
import { getInstrumentIcon, ICONS } from './icons.js';

export function renderHomeView(rootEl, { onSelectInstrument }) {
  const totalChapters = CHAPTER_TEMPLATES.length;

  const cardsHtml = INSTRUMENTS.map((inst) => {
    const prog = storage.getInstrumentProgress(inst.id, totalChapters);
    const pct = Math.round((prog.earnedStars / prog.maxStars) * 100);
    return `
      <button
        class="instrument-card"
        style="--card-accent: ${inst.accent}"
        data-instrument-id="${inst.id}"
      >
        <div class="instrument-card-top">
          <div class="instrument-emblem" aria-hidden="true">${getInstrumentIcon(inst.id)}</div>
          <span class="card-chevron" aria-hidden="true">${ICONS.chevronRight}</span>
        </div>
        <div class="instrument-card-body">
          <h3>${inst.name}</h3>
          <p class="tagline">${inst.tagline}</p>
        </div>
        <div class="instrument-card-footer">
          <div class="progress-row">
            <span>${prog.completedChapters} / ${prog.totalChapters} Bölüm</span>
            <span class="stars-inline"><span class="star-glyph">★</span>${prog.earnedStars}/${prog.maxStars}</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width: ${pct}%"></div>
          </div>
        </div>
      </button>
    `;
  }).join('');

  rootEl.innerHTML = `
    <section class="hero-editorial">
      <div class="hero-eyebrow">
        <span class="hero-eyebrow-dot" aria-hidden="true"></span>
        <span>Kulak Eğitimi Stüdyosu</span>
      </div>
      <h2>Dinle. Hisset. Çal.</h2>
      <p>
        Tek notadan altı notalık melodilere uzanan aşamalı bölümlerde sesleri dinle,
        doğrudan enstrümanın çizimi üzerinde göster.
      </p>
      <div class="hero-metrics" aria-label="Oyun Özeti">
        <div class="hero-metric">
          <strong>${INSTRUMENTS.length}</strong>
          <span>Enstrüman</span>
        </div>
        <div class="hero-metric">
          <strong>${INSTRUMENTS.length * totalChapters}</strong>
          <span>Aşamalı Bölüm</span>
        </div>
        <div class="hero-metric">
          <strong>1 → 6</strong>
          <span>Nota Zorluğu</span>
        </div>
      </div>
    </section>

    <div class="section-kicker">
      <h3>Enstrümanını Seç</h3>
      <span>Her enstrümanda 6 kademeli bölüm</span>
    </div>

    <section class="instrument-grid" aria-label="Enstrüman Seçimi">
      ${cardsHtml}
    </section>
  `;

  rootEl.querySelectorAll('.instrument-card').forEach((card) => {
    card.addEventListener('click', () => {
      onSelectInstrument(card.dataset.instrumentId);
    });
  });
}
