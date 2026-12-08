const SOLFEGE_NAMES = [
  'Do', 'Do#', 'Re', 'Re#', 'Mi', 'Fa', 'Fa#', 'Sol', 'Sol#', 'La', 'La#', 'Si'
];

const LETTER_NAMES = [
  'C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'
];

/**
 * Converts a MIDI note number (e.g. 60 = C4) to frequency in Hz.
 */
export function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/**
 * Returns the octave number for a MIDI note (60 -> 4).
 */
export function midiToOctave(midi) {
  return Math.floor(midi / 12) - 1;
}

/**
 * Returns true if the MIDI note is a sharp/black key.
 */
export function isAccidental(midi) {
  const pc = ((midi % 12) + 12) % 12;
  return pc === 1 || pc === 3 || pc === 6 || pc === 8 || pc === 10;
}

/**
 * Formats a MIDI note according to notation mode ('solfege' | 'letter' | 'both').
 * When `showOctave` is true, appends octave (e.g., Do5 or C5) to disambiguate octaves.
 */
export function formatNote(midi, mode = 'solfege', showOctave = false) {
  const pc = ((midi % 12) + 12) % 12;
  const oct = midiToOctave(midi);
  const sol = SOLFEGE_NAMES[pc];
  const letName = LETTER_NAMES[pc];

  if (mode === 'letter') {
    return showOctave ? `${letName}${oct}` : letName;
  }
  if (mode === 'both') {
    return showOctave ? `${sol}${oct}/${letName}${oct}` : `${sol}/${letName}`;
  }
  return showOctave ? `${sol}${oct}` : sol;
}

/**
 * Computes whether a note in a given instrument's note list shares its pitch class
 * with another note in the same instrument (e.g. C4 and C5 on Piano), so we can
 * label the higher octave clearly (e.g. "Do'" or "C5").
 */
export function formatNoteForInstrument(midi, instrumentNotes, mode = 'solfege', instrument = null) {
  // Percussion / drum kit uses custom piece labels instead of pitch names
  if (instrument && instrument.customLabels && instrument.customLabels[midi]) {
    const entry = instrument.customLabels[midi];
    if (mode === 'letter') return entry.en;
    return entry.tr;
  }

  const pc = ((midi % 12) + 12) % 12;
  const samePitchClass = instrumentNotes.filter((n) => ((n % 12) + 12) % 12 === pc);
  const needsOctave = samePitchClass.length > 1;
  if (!needsOctave) {
    return formatNote(midi, mode, false);
  }
  const minMidi = Math.min(...samePitchClass);
  const isUpper = midi > minMidi;
  if (mode === 'solfege') {
    return isUpper ? `${SOLFEGE_NAMES[pc]}'` : SOLFEGE_NAMES[pc];
  }
  return formatNote(midi, mode, true);
}
