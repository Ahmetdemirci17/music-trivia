import { formatNoteForInstrument } from '../data/notes.js';

export function buildDrumsSvg(instrument, notationMode) {
  const w = 740;
  const h = 260;

  const lbl = (midi) => formatNoteForInstrument(midi, instrument.allNotes, notationMode, instrument);

  return `
    <svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" aria-label="Bateri (Drum Kit)">
      <defs>
        <radialGradient id="cymbalGrad" cx="45%" cy="40%" r="60%">
          <stop offset="0%" stop-color="#fef08a" />
          <stop offset="55%" stop-color="#eab308" />
          <stop offset="100%" stop-color="#a16207" />
        </radialGradient>
        <radialGradient id="drumHeadGrad" cx="45%" cy="38%" r="65%">
          <stop offset="0%" stop-color="#f8fafc" />
          <stop offset="78%" stop-color="#e2e8f0" />
          <stop offset="100%" stop-color="#cbd5e1" />
        </radialGradient>
        <radialGradient id="kickGrad" cx="50%" cy="42%" r="60%">
          <stop offset="0%" stop-color="#2c2c34" />
          <stop offset="75%" stop-color="#18181d" />
          <stop offset="100%" stop-color="#09090b" />
        </radialGradient>
      </defs>

      <!-- Subtle chrome stand lines -->
      <line x1="128" y1="92" x2="128" y2="236" stroke="#52525b" stroke-width="5" stroke-linecap="round" />
      <line x1="128" y1="224" x2="100" y2="246" stroke="#52525b" stroke-width="4" stroke-linecap="round" />
      <line x1="128" y1="224" x2="156" y2="246" stroke="#52525b" stroke-width="4" stroke-linecap="round" />
      <line x1="228" y1="168" x2="228" y2="242" stroke="#52525b" stroke-width="4.5" stroke-linecap="round" />
      <line x1="598" y1="168" x2="598" y2="242" stroke="#52525b" stroke-width="4.5" stroke-linecap="round" />

      <!-- 1. Kick / Bass Drum (MIDI 36) - Center bottom -->
      <g class="inst-note-hit" data-midi="36" role="button" tabindex="0" aria-label="${lbl(36)}">
        <circle class="note-marker-bg" cx="370" cy="172" r="70" fill="url(#kickGrad)" stroke="#bf5af2" stroke-width="4" />
        <circle cx="370" cy="172" r="59" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="2" />
        <circle cx="402" cy="194" r="11" fill="#000000" stroke="rgba(255,255,255,0.22)" stroke-width="1.5" />
        <text class="inst-note-label" x="370" y="168" fill="#ffffff" font-size="17">${lbl(36)}</text>
      </g>

      <!-- 2. Hi-Hat Cymbal (MIDI 42) - Far left -->
      <g class="inst-note-hit" data-midi="42" role="button" tabindex="0" aria-label="${lbl(42)}">
        <ellipse class="note-marker-bg" cx="128" cy="84" rx="64" ry="28" fill="url(#cymbalGrad)" stroke="#fef9c3" stroke-width="2.5" />
        <ellipse cx="128" cy="82" rx="18" ry="8" fill="#ca8a04" stroke="#fef08a" stroke-width="1.5" />
        <text class="inst-note-label" x="128" y="84" fill="#18181b" font-size="14">${lbl(42)}</text>
      </g>

      <!-- 3. Snare Drum (MIDI 38) - Mid left -->
      <g class="inst-note-hit" data-midi="38" role="button" tabindex="0" aria-label="${lbl(38)}">
        <circle class="note-marker-bg" cx="228" cy="162" r="46" fill="url(#drumHeadGrad)" stroke="#bf5af2" stroke-width="3.5" />
        <circle cx="228" cy="162" r="39" fill="none" stroke="#94a3b8" stroke-width="1.4" />
        <text class="inst-note-label" x="228" y="162" fill="#0f172a" font-size="14">${lbl(38)}</text>
      </g>

      <!-- 4. High Tom / Tom 1 (MIDI 48) - Upper left-center -->
      <g class="inst-note-hit" data-midi="48" role="button" tabindex="0" aria-label="${lbl(48)}">
        <circle class="note-marker-bg" cx="304" cy="76" r="42" fill="url(#drumHeadGrad)" stroke="#c084fc" stroke-width="3.2" />
        <circle cx="304" cy="76" r="35" fill="none" stroke="#94a3b8" stroke-width="1.2" />
        <text class="inst-note-label" x="304" y="76" fill="#0f172a" font-size="14">${lbl(48)}</text>
      </g>

      <!-- 5. Mid Tom / Tom 2 (MIDI 45) - Upper right-center -->
      <g class="inst-note-hit" data-midi="45" role="button" tabindex="0" aria-label="${lbl(45)}">
        <circle class="note-marker-bg" cx="440" cy="76" r="45" fill="url(#drumHeadGrad)" stroke="#c084fc" stroke-width="3.2" />
        <circle cx="440" cy="76" r="38" fill="none" stroke="#94a3b8" stroke-width="1.2" />
        <text class="inst-note-label" x="440" y="76" fill="#0f172a" font-size="14">${lbl(45)}</text>
      </g>

      <!-- 6. Floor Tom (MIDI 43) - Far right -->
      <g class="inst-note-hit" data-midi="43" role="button" tabindex="0" aria-label="${lbl(43)}">
        <circle class="note-marker-bg" cx="598" cy="154" r="54" fill="url(#drumHeadGrad)" stroke="#bf5af2" stroke-width="3.5" />
        <circle cx="598" cy="154" r="46" fill="none" stroke="#94a3b8" stroke-width="1.4" />
        <text class="inst-note-label" x="598" y="154" fill="#0f172a" font-size="14.5">${lbl(43)}</text>
      </g>
    </svg>
  `;
}
