import { formatNoteForInstrument } from '../data/notes.js';

const BAR_COLORS = [
  '#ef4444', // Do
  '#f97316', // Re
  '#f59e0b', // Mi
  '#22c55e', // Fa
  '#06b6d4', // Sol
  '#3b82f6', // La
  '#8b5cf6', // Si
  '#ec4899'  // Do'
];

export function buildXylophoneSvg(instrument, notationMode) {
  const w = 720;
  const h = 250;
  const notes = instrument.allNotes;
  const count = notes.length;
  const padX = 34;
  const gap = 12;
  const barW = (w - padX * 2 - gap * (count - 1)) / count;

  const bars = notes.map((midi, i) => {
    const x = padX + i * (barW + gap);
    const barH = 198 - i * 11;
    const y = (h - barH) / 2;
    const color = BAR_COLORS[i % BAR_COLORS.length];
    const label = formatNoteForInstrument(midi, notes, notationMode);
    const fontSize = notationMode === 'both' ? 12.5 : 17;

    return `
      <g class="inst-note-hit" data-midi="${midi}" role="button" tabindex="0" aria-label="${label}">
        <rect class="note-marker-bg" x="${x}" y="${y}" width="${barW}" height="${barH}" rx="12" fill="${color}" stroke="rgba(255,255,255,0.35)" stroke-width="2" />
        <rect x="${x + 6}" y="${y + 6}" width="${barW - 12}" height="${barH * 0.25}" rx="6" fill="#ffffff" opacity="0.2" />
        <circle cx="${x + barW / 2}" cy="${y + 20}" r="5" fill="#1e293b" stroke="#e2e8f0" stroke-width="1.5" />
        <circle cx="${x + barW / 2}" cy="${y + barH - 20}" r="5" fill="#1e293b" stroke="#e2e8f0" stroke-width="1.5" />
        <text class="inst-note-label" x="${x + barW / 2}" y="${y + barH / 2 + 2}" fill="#ffffff" font-size="${fontSize}" style="text-shadow: 0 1px 3px rgba(0,0,0,0.45)">${label}</text>
      </g>
    `;
  }).join('');

  return `
    <svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" aria-label="Ksilofon">
      <defs>
        <linearGradient id="xyloWood" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#8b5a2b" />
          <stop offset="100%" stop-color="#5c3a1a" />
        </linearGradient>
      </defs>
      <!-- Resonator wooden rails -->
      <polygon points="22,42 698,74 698,92 22,64" fill="url(#xyloWood)" stroke="#3e2712" stroke-width="2" />
      <polygon points="22,186 698,158 698,176 22,208" fill="url(#xyloWood)" stroke="#3e2712" stroke-width="2" />
      ${bars}
    </svg>
  `;
}
