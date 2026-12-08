import { formatNoteForInstrument } from '../data/notes.js';

// 8 natural notes mapped to authentic guitar strings (0 = top/thin E4, 5 = bottom/thick E2) & frets
const GUITAR_POSITIONS = [
  { midi: 52, stringIdx: 4, fret: 0 }, // E3 (open/low pos on D/A visual)
  { midi: 53, stringIdx: 4, fret: 1 }, // F3
  { midi: 55, stringIdx: 3, fret: 0 }, // G3
  { midi: 57, stringIdx: 3, fret: 2 }, // A3
  { midi: 59, stringIdx: 2, fret: 0 }, // B3
  { midi: 60, stringIdx: 2, fret: 1 }, // C4
  { midi: 62, stringIdx: 1, fret: 3 }, // D4
  { midi: 64, stringIdx: 0, fret: 0 }  // E4
];

export function buildGuitarSvg(instrument, notationMode) {
  const w = 740;
  const h = 250;
  const nutX = 94;
  const fretCount = 4;
  const neckEndX = 560;
  const fretW = (neckEndX - nutX) / fretCount;
  const stringTopY = 48;
  const stringGap = 31;

  // Strings (6 strings, thickest at bottom)
  const strings = Array.from({ length: 6 }, (_, i) => {
    const y = stringTopY + i * stringGap;
    const strokeW = 1.4 + i * 0.5;
    return `<line x1="40" y1="${y}" x2="700" y2="${y}" stroke="#e2c9a6" stroke-width="${strokeW}" opacity="0.88" />`;
  }).join('');

  // Fret wires
  const frets = Array.from({ length: fretCount + 1 }, (_, i) => {
    const x = nutX + i * fretW;
    const strokeW = i === 0 ? 7 : 3;
    const color = i === 0 ? '#f8fafc' : '#cbd5e1';
    return `<line x1="${x}" y1="36" x2="${x}" y2="214" stroke="${color}" stroke-width="${strokeW}" />`;
  }).join('');

  // Fret inlay dot on fret 3
  const inlayX = nutX + fretW * 2.5;

  // Interactive note badges on strings & frets
  const markers = GUITAR_POSITIONS.map((pos) => {
    const cx = pos.fret === 0 ? nutX - 30 : nutX + (pos.fret - 0.5) * fretW;
    const cy = stringTopY + pos.stringIdx * stringGap;
    const label = formatNoteForInstrument(pos.midi, instrument.allNotes, notationMode);
    const fontSize = notationMode === 'both' ? 10.5 : 14;
    const radius = notationMode === 'both' ? 23 : 20;

    return `
      <g class="inst-note-hit" data-midi="${pos.midi}" role="button" tabindex="0" aria-label="${label}">
        <circle class="note-marker-bg" cx="${cx}" cy="${cy}" r="${radius}" fill="#2a1d15" stroke="#f5b971" stroke-width="2.6" />
        <text class="inst-note-label" x="${cx}" y="${cy + 0.5}" fill="#fff7ed" font-size="${fontSize}">${label}</text>
      </g>
    `;
  }).join('');

  return `
    <svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" aria-label="Akustik Gitar Klavyesi">
      <defs>
        <linearGradient id="guitarBodyGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#c97d3c" />
          <stop offset="100%" stop-color="#87481c" />
        </linearGradient>
        <linearGradient id="guitarNeckGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#4e301e" />
          <stop offset="100%" stop-color="#2e1a10" />
        </linearGradient>
      </defs>
      <!-- Acoustic guitar soundboard edge & soundhole on right -->
      <path d="M555,14 Q640,4 726,26 L726,224 Q640,246 555,236 Z" fill="url(#guitarBodyGrad)" stroke="#5c2d0e" stroke-width="2.5" />
      <circle cx="645" cy="125" r="64" fill="#1c0f08" stroke="#f2c58d" stroke-width="5" />
      <circle cx="645" cy="125" r="56" fill="none" stroke="#a6632a" stroke-width="2" stroke-dasharray="6 4" />

      <!-- Headstock hint on left -->
      <rect x="14" y="34" width="80" height="182" rx="12" fill="#3a2215" stroke="#6b4226" stroke-width="2" />

      <!-- Fretboard -->
      <rect x="${nutX}" y="36" width="${neckEndX - nutX}" height="178" fill="url(#guitarNeckGrad)" stroke="#6b4226" stroke-width="2" />
      <circle cx="${inlayX}" cy="125" r="7" fill="#f8fafc" opacity="0.28" />
      ${frets}
      ${strings}

      <!-- Fret numbers -->
      <text x="${nutX - 30}" y="22" fill="#a5b0d6" font-size="11" text-anchor="middle" font-weight="600">Boş</text>
      <text x="${nutX + fretW * 0.5}" y="22" fill="#a5b0d6" font-size="11" text-anchor="middle">1. Perde</text>
      <text x="${nutX + fretW * 1.5}" y="22" fill="#a5b0d6" font-size="11" text-anchor="middle">2. Perde</text>
      <text x="${nutX + fretW * 2.5}" y="22" fill="#a5b0d6" font-size="11" text-anchor="middle">3. Perde</text>

      ${markers}
    </svg>
  `;
}
