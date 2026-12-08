import { buildPianoSvg } from './pianoSvg.js';
import { buildXylophoneSvg } from './xylophoneSvg.js';
import { buildGuitarSvg } from './guitarSvg.js';
import { buildFluteSvg } from './fluteSvg.js';
import { buildViolinSvg } from './violinSvg.js';
import { buildDrumsSvg } from './drumsSvg.js';

const BUILDERS = {
  piano: buildPianoSvg,
  xylophone: buildXylophoneSvg,
  guitar: buildGuitarSvg,
  flute: buildFluteSvg,
  violin: buildViolinSvg,
  drums: buildDrumsSvg
};

/**
 * Renders an interactive instrument SVG inside `containerEl` and returns a controller.
 */
export function renderInstrument(containerEl, instrument, options = {}) {
  const notationMode = options.notationMode || 'solfege';
  const showLabels = options.showLabels !== false;
  const onNotePress = options.onNotePress || (() => {});

  const builder = BUILDERS[instrument.id] || buildPianoSvg;
  containerEl.innerHTML = builder(instrument, notationMode);

  const svg = containerEl.querySelector('svg');
  if (!showLabels && svg) {
    svg.classList.add('labels-hidden');
  }

  let locked = Boolean(options.locked);
  const highlightTimers = new Map();

  const getHitElements = () => Array.from(containerEl.querySelectorAll('.inst-note-hit'));

  const handleTrigger = (el) => {
    if (locked) return;
    const midi = Number(el.dataset.midi);
    if (Number.isNaN(midi)) return;
    onNotePress(midi, el);
  };

  const onPointerDown = (e) => {
    const hit = e.target.closest('.inst-note-hit');
    if (!hit) return;
    e.preventDefault();
    handleTrigger(hit);
  };

  const onKeyDown = (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const hit = e.target.closest('.inst-note-hit');
    if (!hit) return;
    e.preventDefault();
    handleTrigger(hit);
  };

  containerEl.addEventListener('pointerdown', onPointerDown);
  containerEl.addEventListener('keydown', onKeyDown);

  const applyLock = (nextLocked) => {
    locked = nextLocked;
    for (const el of getHitElements()) {
      el.classList.toggle('is-locked', locked);
    }
  };
  applyLock(locked);

  return {
    highlightNote(midi, stateClass = 'is-active', durationMs = 360) {
      const el = containerEl.querySelector(`.inst-note-hit[data-midi="${midi}"]`);
      if (!el) return;

      el.classList.remove('is-active', 'is-correct', 'is-wrong', 'is-reveal');
      // Force reflow so rapid repeated notes re-trigger animation
      void el.getBoundingClientRect();
      el.classList.add(stateClass);

      if (highlightTimers.has(el)) {
        clearTimeout(highlightTimers.get(el));
      }
      if (durationMs > 0) {
        const timer = setTimeout(() => {
          el.classList.remove(stateClass);
          highlightTimers.delete(el);
        }, durationMs);
        highlightTimers.set(el, timer);
      }
    },

    clearHighlights() {
      for (const timer of highlightTimers.values()) {
        clearTimeout(timer);
      }
      highlightTimers.clear();
      for (const el of getHitElements()) {
        el.classList.remove('is-active', 'is-correct', 'is-wrong', 'is-reveal');
      }
    },

    setLocked(nextLocked) {
      applyLock(nextLocked);
    },

    setLabelsVisible(visible) {
      if (svg) {
        svg.classList.toggle('labels-hidden', !visible);
      }
    },

    destroy() {
      this.clearHighlights();
      containerEl.removeEventListener('pointerdown', onPointerDown);
      containerEl.removeEventListener('keydown', onKeyDown);
      containerEl.innerHTML = '';
    }
  };
}
