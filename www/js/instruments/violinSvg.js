import { formatNoteForInstrument } from '../data/notes.js';

// 4 violin strings: 0 = E (Mi), 1 = A (La), 2 = D (Re), 3 = G (Sol)
const VIOLIN_POSITIONS = [
  { midi: 55, stringIdx: 3, x: 112 }, // Sol3 (open G)
  { midi: 57, stringIdx: 3, x: 256 }, // La3 (G string 1st finger)
  { midi: 59, stringIdx: 3, x: 400 }, // Si3 (G string 2nd finger)
  { midi: 62, stringIdx: 2, x: 112 }, // Re4 (open D)
  { midi: 64, stringIdx: 2, x: 256 }, // Mi4 (D string 1st finger)
  { midi: 67, stringIdx: 2, x: 400 }, // Sol4 (D string 3rd finger)
  { midi: 69, stringIdx: 1, x: 184 }, // La4 (A string)
  { midi: 76, stringIdx: 0, x: 328 }  // Mi5 (E string)
];

const STRING_LABELS = ['Mi Teli', 'La Teli', 'Re Teli', 'Sol Teli'];

export function buildViolinSvg(instrument, notationMode) {
  const w = 740;
  const h = 250;
  const startY = 62;
  const gapY = 42;

  const strings = Array.from({ length: 4 }, (_, i) => {
    const y = startY + i * gapY;
    const strokeW = 1.6 + i * 0.65;
    return `
      <line x1="72" y1="${y}" x2="670" y2="${y}" stroke="#f1d5a5" stroke-width="${strokeW}" />
      <text x="42" y="${y + 4}" fill="#f9a8d4" font-size="11.5" font-weight="600" text-anchor="middle">${STRING_LABELS[i]}</text>
    `;
  }).join('');

  const markers = VIOLIN_POSITIONS.map((pos) => {
    const cy = startY + pos.stringIdx * gapY;
    const label = formatNoteForInstrument(pos.midi, instrument.allNotes, notationMode);
    const fontSize = notationMode === 'both' ? 10.5 : 14;
    const radius = notationMode === 'both' ? 23 : 20;

    return `
      <g class="inst-note-hit" data-midi="${pos.midi}" role="button" tabindex="0" aria-label="${label}">
        <circle class="note-marker-bg" cx="${pos.x}" cy="${cy}" r="${radius}" fill="#3b1224" stroke="#f472b6" stroke-width="2.6" />
        <text class="inst-note-label" x="${pos.x}" y="${cy + 0.5}" fill="#fdf2f8" font-size="${fontSize}">${label}</text>
      </g>
    `;
  }).join('');

  return `
    <svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" aria-label="Keman Klavyesi">
      <defs>
        <linearGradient id="violinWood" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#a8324a" />
          <stop offset="100%" stop-color="#5c1425" />
        </linearGradient>
        <linearGradient id="ebonyBoard" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#27272a" />
          <stop offset="100%" stop-color="#09090b" />
        </linearGradient>
      </defs>

      <!-- Violin upper body & f-holes hint on the right -->
      <path d="M490,20 C560,6 640,8 718,36 L718,214 C640,242 560,244 490,230 Z" fill="url(#violinWood)" stroke="#3f0b17" stroke-width="2.5" />
      <!-- Bridge -->
      <rect x="615" y="48" width="12" height="154" rx="4" fill="#f3d6a4" stroke="#7c4a1d" stroke-width="1.5" />
      <!-- Decorative f-hole hints -->
      <path d="M555,58 C570,48 582,64 574,78" fill="none" stroke="#1f070d" stroke-width="4" stroke-linecap="round" />
      <path d="M555,192 C570,202 582,186 574,172" fill="none" stroke="#1f070d" stroke-width="4" stroke-linecap="round" />

      <!-- Ebony fingerboard (tapers gently wider toward bridge) -->
      <polygon points="82,42 548,28 548,222 82,208" fill="url(#ebonyBoard)" stroke="#52525b" stroke-width="2" />
      <!-- Nut -->
      <rect x="80" y="42" width="7" height="166" rx="2" fill="#e4e4e7" />

      <!-- Position guide lines -->
      <line x1="256" y1="38" x2="256" y2="212" stroke="rgba(255,255,255,0.1)" stroke-width="1.5" stroke-dasharray="4 4" />
      <line x1="400" y1="34" x2="400" y2="216" stroke="rgba(255,255,255,0.1)" stroke-width="1.5" stroke-dasharray="4 4" />

      ${strings}
      ${markers}
    </svg>
  `;
}
