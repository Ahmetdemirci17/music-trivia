import { formatNoteForInstrument } from '../data/notes.js';

const WHITE_KEYS = [60, 62, 64, 65, 67, 69, 71, 72];
const BLACK_KEYS = [
  { midi: 61, afterWhiteIndex: 0 },
  { midi: 63, afterWhiteIndex: 1 },
  { midi: 66, afterWhiteIndex: 3 },
  { midi: 68, afterWhiteIndex: 4 },
  { midi: 70, afterWhiteIndex: 5 }
];

export function buildPianoSvg(instrument, notationMode) {
  const w = 720;
  const h = 250;
  const padX = 24;
  const topY = 34;
  const keyW = (w - padX * 2) / WHITE_KEYS.length;
  const keyH = 196;
  const blackW = keyW * 0.62;
  const blackH = 118;

  const whiteEls = WHITE_KEYS.map((midi, i) => {
    const x = padX + i * keyW;
    const label = formatNoteForInstrument(midi, instrument.allNotes, notationMode);
    const fontSize = notationMode === 'both' ? 12 : 16;
    return `
      <g class="inst-note-hit piano-white" data-midi="${midi}" role="button" tabindex="0" aria-label="${label}">
        <rect class="key-body" x="${x + 1.5}" y="${topY}" width="${keyW - 3}" height="${keyH}" rx="8" fill="url(#pianoWhiteGrad)" stroke="#94a3b8" stroke-width="1.5" />
        <rect x="${x + 4}" y="${topY + keyH - 12}" width="${keyW - 8}" height="8" rx="4" fill="#cbd5e1" opacity="0.65" />
        <text class="inst-note-label" x="${x + keyW / 2}" y="${topY + keyH - 36}" fill="#1e293b" font-size="${fontSize}">${label}</text>
      </g>
    `;
  }).join('');

  const blackEls = BLACK_KEYS.map(({ midi, afterWhiteIndex }) => {
    const x = padX + (afterWhiteIndex + 1) * keyW - blackW / 2;
    const label = formatNoteForInstrument(midi, instrument.allNotes, notationMode);
    const fontSize = notationMode === 'both' ? 9.5 : 12;
    return `
      <g class="inst-note-hit piano-black" data-midi="${midi}" role="button" tabindex="0" aria-label="${label}">
        <rect class="key-body" x="${x}" y="${topY}" width="${blackW}" height="${blackH}" rx="7" fill="url(#pianoBlackGrad)" stroke="#0f172a" stroke-width="1.5" />
        <rect x="${x + 5}" y="${topY + 6}" width="${blackW - 10}" height="${blackH - 28}" rx="4" fill="#334155" opacity="0.45" />
        <text class="inst-note-label" x="${x + blackW / 2}" y="${topY + blackH - 20}" fill="#f8fafc" font-size="${fontSize}">${label}</text>
      </g>
    `;
  }).join('');

  return `
    <svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" aria-label="Piyano Klavyesi">
      <defs>
        <linearGradient id="pianoFrameGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#2a2f4a" />
          <stop offset="100%" stop-color="#14182c" />
        </linearGradient>
        <linearGradient id="pianoWhiteGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ffffff" />
          <stop offset="85%" stop-color="#f1f5f9" />
          <stop offset="100%" stop-color="#e2e8f0" />
        </linearGradient>
        <linearGradient id="pianoBlackGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#334155" />
          <stop offset="100%" stop-color="#0f172a" />
        </linearGradient>
      </defs>
      <rect x="6" y="6" width="${w - 12}" height="${h - 12}" rx="18" fill="url(#pianoFrameGrad)" stroke="rgba(255,255,255,0.14)" stroke-width="2" />
      <rect x="${padX}" y="${topY - 6}" width="${w - padX * 2}" height="7" rx="3" fill="#b91c1c" />
      ${whiteEls}
      ${blackEls}
    </svg>
  `;
}
