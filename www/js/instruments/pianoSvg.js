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
  const h = 244;
  const padX = 20;
  const topY = 24;
  const keyW = (w - padX * 2) / WHITE_KEYS.length;
  const keyH = 198;
  const blackW = keyW * 0.6;
  const blackH = 118;

  const whiteEls = WHITE_KEYS.map((midi, i) => {
    const x = padX + i * keyW;
    const label = formatNoteForInstrument(midi, instrument.allNotes, notationMode);
    const fontSize = notationMode === 'both' ? 12 : 16;
    return `
      <g class="inst-note-hit piano-white" data-midi="${midi}" role="button" tabindex="0" aria-label="${label}">
        <rect class="key-body" x="${x + 1.5}" y="${topY}" width="${keyW - 3}" height="${keyH}" rx="7" fill="url(#pianoWhiteGrad)" stroke="#d4d4d8" stroke-width="1.2" />
        <text class="inst-note-label" x="${x + keyW / 2}" y="${topY + keyH - 30}" fill="#18181b" font-size="${fontSize}">${label}</text>
      </g>
    `;
  }).join('');

  const blackEls = BLACK_KEYS.map(({ midi, afterWhiteIndex }) => {
    const x = padX + (afterWhiteIndex + 1) * keyW - blackW / 2;
    const label = formatNoteForInstrument(midi, instrument.allNotes, notationMode);
    const fontSize = notationMode === 'both' ? 9.5 : 12;
    return `
      <g class="inst-note-hit piano-black" data-midi="${midi}" role="button" tabindex="0" aria-label="${label}">
        <rect class="key-body" x="${x}" y="${topY}" width="${blackW}" height="${blackH}" rx="6" fill="url(#pianoBlackGrad)" stroke="#000000" stroke-width="1.4" />
        <rect x="${x + 4}" y="${topY + 5}" width="${blackW - 8}" height="${blackH - 26}" rx="3" fill="#ffffff" opacity="0.06" />
        <text class="inst-note-label" x="${x + blackW / 2}" y="${topY + blackH - 18}" fill="#fafafa" font-size="${fontSize}">${label}</text>
      </g>
    `;
  }).join('');

  return `
    <svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" aria-label="Piyano Klavyesi">
      <defs>
        <linearGradient id="pianoFrameGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#18181b" />
          <stop offset="100%" stop-color="#09090b" />
        </linearGradient>
        <linearGradient id="pianoWhiteGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ffffff" />
          <stop offset="88%" stop-color="#f4f4f5" />
          <stop offset="100%" stop-color="#e4e4e7" />
        </linearGradient>
        <linearGradient id="pianoBlackGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#27272a" />
          <stop offset="100%" stop-color="#09090b" />
        </linearGradient>
      </defs>
      <rect x="6" y="6" width="${w - 12}" height="${h - 12}" rx="16" fill="url(#pianoFrameGrad)" stroke="rgba(255,255,255,0.14)" stroke-width="1.5" />
      ${whiteEls}
      ${blackEls}
    </svg>
  `;
}
