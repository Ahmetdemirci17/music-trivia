import { getInstrumentById } from '../data/instruments.js';
import { midiToFreq } from '../data/notes.js';

// Per-instrument gain & release tuning for studio-balanced real acoustic samples
const INSTRUMENT_MIX = {
  piano:     { gain: 1.05, tail: 0.42 },
  xylophone: { gain: 0.92, tail: 0.25 },
  guitar:    { gain: 1.15, tail: 0.48 },
  flute:     { gain: 0.95, tail: 0.18 },
  violin:    { gain: 0.95, tail: 0.22 },
  drums:     { gain: 1.15, tail: 0.35 }
};

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.volume = 0.8;
    this.activeTimers = [];
    this.activeSources = new Set();
    this.sequenceToken = 0;

    // Decoded AudioBuffer cache: key = `${instrumentId}:${midi}`
    this.buffers = new Map();
    // In-flight load promises so identical files are never fetched twice
    this.loadingPromises = new Map();
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;

      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -12;
      compressor.knee.value = 16;
      compressor.ratio.value = 3.5;
      compressor.attack.value = 0.004;
      compressor.release.value = 0.14;

      this.masterGain.connect(compressor);
      compressor.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  unlock() {
    this.ensureContext();
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, Number(val)));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.02);
    }
  }

  /**
   * Loads and decodes a single real MP3 sample for (instrumentId, midi).
   */
  loadSample(instrumentId, midi) {
    const key = `${instrumentId}:${midi}`;
    if (this.buffers.has(key)) {
      return Promise.resolve(this.buffers.get(key));
    }
    if (this.loadingPromises.has(key)) {
      return this.loadingPromises.get(key);
    }

    const ctx = this.ensureContext();
    const url = `./assets/sounds/${instrumentId}/${midi}.mp3`;

    const promise = fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
        return res.arrayBuffer();
      })
      .then((arr) => ctx.decodeAudioData(arr))
      .then((audioBuffer) => {
        this.buffers.set(key, audioBuffer);
        this.loadingPromises.delete(key);
        return audioBuffer;
      })
      .catch((err) => {
        console.warn(`[AudioEngine] Sample load failed (${url}):`, err);
        this.loadingPromises.delete(key);
        return null;
      });

    this.loadingPromises.set(key, promise);
    return promise;
  }

  /**
   * Preloads all real samples for an instrument in parallel.
   */
  preloadInstrument(instrumentId, midiNotes = null) {
    const inst = getInstrumentById(instrumentId);
    const notes = midiNotes || inst.allNotes;
    return Promise.all(notes.map((midi) => this.loadSample(instrumentId, midi)));
  }

  /**
   * Plays a real recorded acoustic instrument sample (loads on demand if not yet cached).
   */
  playNote(instrumentId, midi, duration = 0.72, startTimeOffset = 0) {
    const ctx = this.ensureContext();
    const key = `${instrumentId}:${midi}`;
    const cached = this.buffers.get(key);

    if (cached) {
      this._triggerBuffer(ctx, cached, instrumentId, duration, startTimeOffset);
      return;
    }

    // If not yet decoded, load immediately and trigger as soon as ready
    this.loadSample(instrumentId, midi).then((buf) => {
      if (buf) {
        this._triggerBuffer(this.ensureContext(), buf, instrumentId, duration, 0);
      } else {
        this._playFallbackTone(this.ensureContext(), midi, duration);
      }
    });
  }

  _triggerBuffer(ctx, buffer, instrumentId, duration, startTimeOffset) {
    const now = ctx.currentTime + startTimeOffset;
    const mix = INSTRUMENT_MIX[instrumentId] || { gain: 1.0, tail: 0.3 };

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(mix.gain, now + 0.008);

    const holdEnd = now + Math.max(0.18, duration);
    const fadeEnd = holdEnd + mix.tail;
    env.gain.setValueAtTime(mix.gain, holdEnd);
    env.gain.exponentialRampToValueAtTime(0.0008, fadeEnd);

    source.connect(env).connect(this.masterGain);
    this.activeSources.add(source);
    source.onended = () => {
      this.activeSources.delete(source);
    };

    source.start(now);
    source.stop(Math.min(now + buffer.duration, fadeEnd + 0.04));
  }

  /**
   * Emergency fallback only used if an audio file is unavailable.
   */
  _playFallbackTone(ctx, midi, duration) {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(midiToFreq(midi), now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.28, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain).connect(this.masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  /**
   * Stops any scheduled melody sequence and fades out active notes.
   */
  stopSequence() {
    this.sequenceToken++;
    for (const id of this.activeTimers) {
      clearTimeout(id);
    }
    this.activeTimers = [];
  }

  /**
   * Ensures all required real samples are loaded, then plays the melody sequentially.
   */
  async playSequence(instrumentId, midiNotes, options = {}) {
    this.stopSequence();
    const token = this.sequenceToken;
    const stepMs = options.stepMs || 580;
    const noteDuration = options.noteDuration || 0.62;
    const onNoteStart = options.onNoteStart || (() => {});
    const onComplete = options.onComplete || (() => {});

    this.ensureContext();

    // Ensure every note in this melody is decoded before playback starts
    const uniqueNotes = [...new Set(midiNotes)];
    await Promise.all(uniqueNotes.map((m) => this.loadSample(instrumentId, m)));
    if (this.sequenceToken !== token) return;

    midiNotes.forEach((midi, idx) => {
      const timerId = setTimeout(() => {
        if (this.sequenceToken !== token) return;
        this.playNote(instrumentId, midi, noteDuration);
        onNoteStart(idx, midi);
      }, idx * stepMs);
      this.activeTimers.push(timerId);
    });

    const endTimerId = setTimeout(() => {
      if (this.sequenceToken !== token) return;
      onComplete();
    }, midiNotes.length * stepMs + 160);
    this.activeTimers.push(endTimerId);
  }

  /**
   * Gentle real-piano/xylophone triad chime for correct answers.
   */
  playSuccessChime() {
    const ctx = this.ensureContext();
    [72, 76, 79].forEach((midi, i) => {
      const buf = this.buffers.get(`xylophone:${midi}`);
      if (buf) {
        this._triggerBuffer(ctx, buf, 'xylophone', 0.34, i * 0.085);
      } else {
        this.loadSample('xylophone', midi).then((loaded) => {
          if (loaded) {
            this._triggerBuffer(this.ensureContext(), loaded, 'xylophone', 0.34, i * 0.085);
          }
        });
      }
    });
  }

  playErrorTone() {
    const ctx = this.ensureContext();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.linearRampToValueAtTime(165, now + 0.2);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(gain).connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  getLoadedSampleCount() {
    return this.buffers.size;
  }
}

export const audioEngine = new AudioEngine();
