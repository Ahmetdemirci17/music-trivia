import { formatNoteForInstrument } from '../data/notes.js';

export function buildFluteSvg(instrument, notationMode) {
  const w = 740;
  const h = 230;
  const notes = instrument.allNotes;
  const startX = 192;
  const spacing = 64;
  const cy = 115;

  const keys = notes.map((midi, i) => {
    const cx = startX + i * spacing;
    const label = formatNoteForInstrument(midi, notes, notationMode);
    const fontSize = notationMode === 'both' ? 10.5 : 14.5;
    const radius = notationMode === 'both' ? 24 : 22;

    return `
      <g class="inst-note-hit" data-midi="${midi}" role="button" tabindex="0" aria-label="${label}">
        <!-- Key mechanism rod -->
        <line x1="${cx}" y1="${cy - 34}" x2="${cx}" y2="${cy - radius}" stroke="#94a3b8" stroke-width="3" />
        <circle class="note-marker-bg" cx="${cx}" cy="${cy}" r="${radius}" fill="#133337" stroke="#5eead4" stroke-width="2.8" />
        <circle cx="${cx}" cy="${cy}" r="${radius - 5}" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="1.2" />
        <text class="inst-note-label" x="${cx}" y="${cy + 0.5}" fill="#ecfeff" font-size="${fontSize}">${label}</text>
      </g>
    `;
  }).join('');

  return `
    <svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" aria-label="Yan Flüt">
      <defs>
        <linearGradient id="fluteSilver" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#f1f5f9" />
          <stop offset="35%" stop-color="#cbd5e1" />
          <stop offset="70%" stop-color="#64748b" />
          <stop offset="100%" stop-color="#cbd5e1" />
        </linearGradient>
      </defs>

      <!-- Main silver flute tube -->
      <rect x="26" y="${cy - 24}" width="688" height="48" rx="22" fill="url(#fluteSilver)" stroke="#475569" stroke-width="2" />
      <!-- Crown cap on left -->
      <rect x="18" y="${cy - 20}" width="16" height="40" rx="6" fill="#94a3b8" stroke="#475569" stroke-width="1.5" />
      <!-- Embouchure lip plate -->
      <rect x="64" y="${cy - 18}" width="54" height="36" rx="14" fill="#e2e8f0" stroke="#64748b" stroke-width="1.5" />
      <ellipse cx="91" cy="${cy}" rx="12" ry="7.5" fill="#0f172a" />

      <!-- Joint rings -->
      <rect x="144" y="${cy - 27}" width="10" height="54" rx="3" fill="#94a3b8" />
      <rect x="668" y="${cy - 27}" width="10" height="54" rx="3" fill="#94a3b8" />

      <!-- Top key rod -->
      <line x1="176" y1="${cy - 34}" x2="652" y2="${cy - 34}" stroke="#cbd5e1" stroke-width="3.5" stroke-linecap="round" />

      ${keys}

      <text x="91" y="${cy + 50}" fill="#94a3b8" font-size="11" text-anchor="middle">Ağızlık</text>
      <text x="416" y="${cy + 62}" fill="#a5b0d6" font-size="12" text-anchor="middle">Notaları çalmak için flüt tuşlarına dokun</text>
    </svg>
  `;
}
