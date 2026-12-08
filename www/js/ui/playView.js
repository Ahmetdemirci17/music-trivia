import { audioEngine } from '../audio/audioEngine.js';
import { formatNoteForInstrument } from '../data/notes.js';
import { getInstrumentById } from '../data/instruments.js';
import { renderInstrument } from '../instruments/instrumentRenderer.js';
import { storage } from '../state/storage.js';
import { getInstrumentIcon, ICONS } from './icons.js';
import {
  advanceQuestion,
  calculateStars,
  calculateVirtuosoStars,
  createChapterSession,
  evaluateCurrentAnswer,
  getCurrentQuestion,
  getCurrentTempoMultiplier,
  getTempoStepMs
} from '../state/gameState.js';

/**
 * Renders the interactive Play Screen for either a Chapter or Free Play mode.
 * Returns a cleanup function that stops audio and detaches listeners.
 */
export function renderPlayView(rootEl, params, callbacks) {
  const { instrumentId, chapterNumber = null, freePlay = false } = params;
  const { onBackToChapters, onStartChapter, onStarsUpdated } = callbacks;

  const settings = storage.getSettings();
  const instrument = getInstrumentById(instrumentId);
  audioEngine.preloadInstrument(instrument.id, instrument.allNotes);
  let instController = null;

  if (freePlay) {
    return mountFreePlay(rootEl, instrument, settings, () => instController, (ctrl) => {
      instController = ctrl;
    });
  }

  const session = createChapterSession(instrumentId, chapterNumber);

  const cleanup = () => {
    audioEngine.stopSequence();
    if (instController) {
      instController.destroy();
      instController = null;
    }
  };

  function renderLayout() {
    if (session.phase === 'SUMMARY') {
      renderSummary();
      return;
    }

    const q = getCurrentQuestion(session);
    const totalQ = session.questions.length;
    const noteCount = q.notes.length;
    const tempoMult = getCurrentTempoMultiplier(session);
    const livesHtml = session.isEndless
      ? `<span class="status-metric" aria-label="${session.lives} can">Can <strong style="color:var(--danger);letter-spacing:2px;">${'♥'.repeat(session.lives)}${'♡'.repeat(session.maxLives - session.lives)}</strong></span>`
      : '';
    const speedHtml = session.isEndless
      ? `<span class="status-metric">Hız <strong style="color:var(--accent);">${tempoMult.toFixed(2)}×</strong></span>`
      : '';
    const questionMetric = session.isEndless
      ? `Soru <strong>#${session.questionIndex + 1}</strong>`
      : `Soru <strong>${session.questionIndex + 1}/${totalQ}</strong>`;

    rootEl.innerHTML = `
      <section class="play-status-bar">
        <div class="status-pill-group">
          <span class="status-metric">Bölüm <strong>${session.chapter.chapter}</strong> · ${session.chapter.title}</span>
          <span class="status-metric">${questionMetric}</span>
          ${speedHtml}
        </div>
        <div class="status-pill-group">
          ${livesHtml}
          <span class="status-metric">Puan <strong>${session.score}</strong></span>
          <span class="status-metric">Seri <strong>${session.streak}</strong></span>
        </div>
      </section>

      <section class="prompt-panel">
        <div id="phase-banner" class="phase-banner listening">
          <span id="wave-bars" class="wave-bars active" aria-hidden="true">
            <span></span><span></span><span></span><span></span><span></span>
          </span>
          <span id="phase-text">Dinle... (${noteCount === 1 ? '1 nota' : `${noteCount} notalı melodi`})</span>
        </div>

        <div id="melody-slots" class="melody-slots" aria-label="Seçilen Notalar"></div>

        <div class="play-actions">
          <button id="btn-replay" class="btn btn-secondary">${ICONS.speaker} <span>Tekrar Dinle</span></button>
          <button id="btn-undo" class="btn btn-ghost">${ICONS.undo} <span>Geri Al</span></button>
          <button id="btn-clear" class="btn btn-ghost">${ICONS.clear} <span>Temizle</span></button>
          ${session.isEndless ? `<button id="btn-finish-endless" class="btn btn-ghost">Bitir</button>` : ''}
          <button id="btn-next" class="btn btn-primary hidden"><span>Sonraki Soru</span> ${ICONS.arrowRight}</button>
        </div>
      </section>

      <section class="instrument-stage">
        <div class="stage-hint">
          <span class="stage-instrument-tag">${getInstrumentIcon(instrument.id)} ${instrument.name}</span>
          <span>${instrument.hintText}</span>
        </div>
        <div id="svg-host" class="svg-host"></div>
      </section>
    `;

    const svgHost = rootEl.querySelector('#svg-host');
    const currentSettings = storage.getSettings();
    instController = renderInstrument(svgHost, instrument, {
      notationMode: currentSettings.notation,
      showLabels: currentSettings.showLabels,
      locked: true,
      onNotePress: handleNoteTap
    });

    rootEl.querySelector('#btn-replay').addEventListener('click', () => {
      if (session.phase === 'FEEDBACK') {
        replayCorrectSolution();
      } else {
        session.replaysUsed += 1;
        playCurrentQuestion();
      }
    });

    rootEl.querySelector('#btn-undo').addEventListener('click', () => {
      if (session.phase !== 'ANSWERING' || session.userNotes.length === 0) return;
      session.userNotes.pop();
      updateSlotsUI();
      updateControlsUI();
    });

    rootEl.querySelector('#btn-clear').addEventListener('click', () => {
      if (session.phase !== 'ANSWERING' || session.userNotes.length === 0) return;
      session.userNotes = [];
      updateSlotsUI();
      updateControlsUI();
    });

    const finishEndlessBtn = rootEl.querySelector('#btn-finish-endless');
    if (finishEndlessBtn) {
      finishEndlessBtn.addEventListener('click', () => {
        audioEngine.stopSequence();
        session.phase = 'SUMMARY';
        renderSummary();
      });
    }

    rootEl.querySelector('#btn-next').addEventListener('click', () => {
      audioEngine.stopSequence();
      const hasMore = advanceQuestion(session);
      if (hasMore) {
        instController.clearHighlights();
        renderLayout();
      } else {
        renderSummary();
      }
    });

    updateSlotsUI();
    updateControlsUI();
    playCurrentQuestion();
  }

  function updateSlotsUI(playingIndex = -1) {
    const slotsEl = rootEl.querySelector('#melody-slots');
    if (!slotsEl) return;

    const q = getCurrentQuestion(session);
    const notation = storage.getSettings().notation;

    slotsEl.innerHTML = q.notes.map((expectedMidi, idx) => {
      const userMidi = session.userNotes[idx];
      let cls = 'note-slot';
      let mainText = `${idx + 1}`;
      let extraHtml = '';

      if (session.phase === 'LISTENING' && idx === playingIndex) {
        cls += ' playing';
        mainText = '♪';
      } else if (session.phase === 'FEEDBACK' && session.lastResult) {
        const expectedLabel = formatNoteForInstrument(expectedMidi, instrument.allNotes, notation, instrument);
        const actualLabel = userMidi !== undefined
          ? formatNoteForInstrument(userMidi, instrument.allNotes, notation, instrument)
          : '—';
        if (userMidi === expectedMidi) {
          cls += ' correct';
          mainText = actualLabel;
        } else {
          cls += ' wrong';
          mainText = actualLabel;
          extraHtml = `<span class="slot-expected">→ ${expectedLabel}</span>`;
        }
      } else if (userMidi !== undefined) {
        cls += ' filled';
        mainText = formatNoteForInstrument(userMidi, instrument.allNotes, notation, instrument);
      }

      return `<div class="${cls}"><span>${mainText}</span>${extraHtml}</div>`;
    }).join('');
  }

  function updateControlsUI() {
    const btnReplay = rootEl.querySelector('#btn-replay');
    const btnUndo = rootEl.querySelector('#btn-undo');
    const btnClear = rootEl.querySelector('#btn-clear');
    const btnNext = rootEl.querySelector('#btn-next');
    const banner = rootEl.querySelector('#phase-banner');
    const wave = rootEl.querySelector('#wave-bars');
    const phaseText = rootEl.querySelector('#phase-text');
    if (!btnReplay) return;

    const q = getCurrentQuestion(session);
    const isListening = session.phase === 'LISTENING';
    const isAnswering = session.phase === 'ANSWERING';
    const isFeedback = session.phase === 'FEEDBACK';

    btnReplay.disabled = isListening;
    btnReplay.innerHTML = isFeedback
      ? `${ICONS.speaker} <span>Doğru Melodiyi Dinle</span>`
      : `${ICONS.speaker} <span>Tekrar Dinle</span>`;
    btnUndo.disabled = !isAnswering || session.userNotes.length === 0;
    btnClear.disabled = !isAnswering || session.userNotes.length === 0;
    btnNext.classList.toggle('hidden', !isFeedback);
    const isFinalStep = session.isEndless
      ? session.lives <= 0
      : session.questionIndex + 1 >= session.questions.length;
    btnNext.innerHTML = isFinalStep
      ? `<span>Sonuçları Gör</span> ${ICONS.arrowRight}`
      : `<span>Sonraki Soru</span> ${ICONS.arrowRight}`;

    banner.className = 'phase-banner';
    wave.classList.toggle('active', isListening);

    if (isListening) {
      banner.classList.add('listening');
      phaseText.textContent = `Dinle... (${q.notes.length === 1 ? '1 nota' : `${q.notes.length} notalı melodi`})`;
    } else if (isAnswering) {
      const remaining = q.notes.length - session.userNotes.length;
      phaseText.textContent =
        remaining === q.notes.length
          ? `Şimdi enstrüman üzerinde ${q.notes.length === 1 ? 'notayı' : `${q.notes.length} notayı sırayla`} göster.`
          : `${remaining} nota daha seç...`;
    } else if (isFeedback && session.lastResult) {
      if (session.lastResult.isCorrect) {
        banner.classList.add('correct');
        phaseText.textContent = 'Mükemmel! Doğru bildin.';
      } else {
        banner.classList.add('wrong');
        phaseText.textContent = 'Doğru notalar enstrüman üzerinde vurgulanıyor.';
      }
    }
  }

  function playCurrentQuestion() {
    const q = getCurrentQuestion(session);
    const currentSettings = storage.getSettings();
    const stepMs = getTempoStepMs(currentSettings.tempo, getCurrentTempoMultiplier(session));

    session.phase = 'LISTENING';
    if (instController) {
      instController.setLocked(true);
      instController.clearHighlights();
    }
    updateSlotsUI(-1);
    updateControlsUI();

    audioEngine.playSequence(instrument.id, q.notes, {
      stepMs,
      noteDuration: instrument.noteDuration,
      onNoteStart: (idx) => {
        updateSlotsUI(idx);
      },
      onComplete: () => {
        session.phase = 'ANSWERING';
        if (instController) instController.setLocked(false);
        updateSlotsUI(-1);
        updateControlsUI();
      }
    });
  }

  function replayCorrectSolution() {
    const q = getCurrentQuestion(session);
    const stepMs = getTempoStepMs(storage.getSettings().tempo, getCurrentTempoMultiplier(session));
    if (instController) instController.clearHighlights();

    audioEngine.playSequence(instrument.id, q.notes, {
      stepMs,
      noteDuration: instrument.noteDuration,
      onNoteStart: (_idx, midi) => {
        if (instController) {
          instController.highlightNote(midi, 'is-reveal', Math.max(380, stepMs - 60));
        }
      }
    });
  }

  function handleNoteTap(midi) {
    if (session.phase !== 'ANSWERING') return;
    const q = getCurrentQuestion(session);
    if (session.userNotes.length >= q.notes.length) return;

    audioEngine.playNote(instrument.id, midi, instrument.noteDuration);
    if (instController) instController.highlightNote(midi, 'is-active', 320);

    session.userNotes.push(midi);
    updateSlotsUI();
    updateControlsUI();

    if (session.userNotes.length === q.notes.length) {
      const result = evaluateCurrentAnswer(session);
      if (instController) instController.setLocked(true);
      updateSlotsUI();
      updateControlsUI();

      if (result.isCorrect) {
        setTimeout(() => {
          audioEngine.playSuccessChime();
          result.expected.forEach((m) => {
            if (instController) instController.highlightNote(m, 'is-correct', 950);
          });
        }, 260);
      } else {
        setTimeout(() => {
          audioEngine.playErrorTone();
          setTimeout(() => {
            if (session.phase === 'FEEDBACK') {
              replayCorrectSolution();
            }
          }, 420);
        }, 220);
      }
    }
  }

  function renderSummary() {
    cleanup();
    const total = session.isEndless ? session.answeredCount : session.questions.length;
    const stars = session.isEndless
      ? calculateVirtuosoStars(session.correctCount)
      : calculateStars(session.correctCount, total);
    storage.setChapterStars(instrument.id, session.chapter.chapter, stars);
    const virtuosoBest = session.isEndless
      ? storage.updateVirtuosoBest(instrument.id, session.score, session.correctCount)
      : null;
    if (onStarsUpdated) onStarsUpdated();

    const hasNextChapter = session.chapter.chapter < 6;
    const nextUnlocked = hasNextChapter && storage.isChapterUnlocked(instrument.id, session.chapter.chapter + 1);
    const starsHtml = [1, 2, 3]
      .map((i) => `<span class="${i <= stars ? '' : 'dim'}">★</span>`)
      .join('');

    const headline =
      stars === 3 ? 'Kusursuz Kulak.' :
      stars === 2 ? 'Harika Performans.' :
      stars === 1 ? 'Bölüm Tamamlandı.' :
      'Bir Kez Daha Dene.';

    const bestStatHtml = virtuosoBest
      ? `<div class="stat-box"><div class="val">${virtuosoBest.bestScore}</div><div class="lbl">Rekor Puan</div></div>`
      : '';

    rootEl.innerHTML = `
      <section class="summary-card">
        <div class="summary-stars" aria-label="${stars} yıldız">${starsHtml}</div>
        <h2>${headline}</h2>
        <p>${instrument.name} · Bölüm ${session.chapter.chapter}: ${session.chapter.title}</p>

        <div class="summary-stats">
          <div class="stat-box">
            <div class="val">${session.isEndless ? session.correctCount : `${session.correctCount} / ${total}`}</div>
            <div class="lbl">Doğru</div>
          </div>
          <div class="stat-box">
            <div class="val">${session.score}</div>
            <div class="lbl">Puan</div>
          </div>
          <div class="stat-box">
            <div class="val">${session.bestStreak}</div>
            <div class="lbl">En İyi Seri</div>
          </div>
          ${bestStatHtml}
        </div>

        <div class="play-actions">
          <button id="btn-retry-chapter" class="btn btn-secondary">${ICONS.refresh} <span>Tekrar Oyna</span></button>
          ${nextUnlocked ? `<button id="btn-next-chapter" class="btn btn-primary"><span>Sonraki Bölüm</span> ${ICONS.arrowRight}</button>` : ''}
          <button id="btn-back-chapters" class="btn btn-ghost">Bölümlere Dön</button>
        </div>
      </section>
    `;

    rootEl.querySelector('#btn-retry-chapter').addEventListener('click', () => {
      onStartChapter(instrument.id, session.chapter.chapter);
    });

    const nextBtn = rootEl.querySelector('#btn-next-chapter');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        onStartChapter(instrument.id, session.chapter.chapter + 1);
      });
    }

    rootEl.querySelector('#btn-back-chapters').addEventListener('click', () => {
      onBackToChapters(instrument.id);
    });
  }

  renderLayout();
  return cleanup;
}

function mountFreePlay(rootEl, instrument, settings, getCtrl, setCtrl) {
  const recentNotes = [];

  rootEl.innerHTML = `
    <section class="prompt-panel">
      <div class="phase-banner">
        ${ICONS.music}
        <span>${instrument.name} — Serbest Çalma</span>
      </div>
      <p style="margin:0;color:var(--text-secondary);font-size:0.86rem;">
        Enstrüman çizimi üzerindeki notalara dokunarak tınıları özgürce tanı.
      </p>
      <div id="freeplay-history" class="melody-slots" aria-label="Çalınan Notalar">
        <div class="note-slot"><span>♪</span></div>
      </div>
    </section>

    <section class="instrument-stage">
      <div class="stage-hint">
        <span class="stage-instrument-tag">${getInstrumentIcon(instrument.id)} ${instrument.name}</span>
        <span>İstediğin notaya dokun</span>
      </div>
      <div id="svg-host" class="svg-host"></div>
    </section>
  `;

  const svgHost = rootEl.querySelector('#svg-host');
  const historyEl = rootEl.querySelector('#freeplay-history');

  const ctrl = renderInstrument(svgHost, instrument, {
    notationMode: settings.notation,
    showLabels: true,
    locked: false,
    onNotePress: (midi) => {
      audioEngine.playNote(instrument.id, midi, instrument.noteDuration);
      ctrl.highlightNote(midi, 'is-active', 340);

      const label = formatNoteForInstrument(midi, instrument.allNotes, storage.getSettings().notation, instrument);
      recentNotes.push(label);
      if (recentNotes.length > 8) recentNotes.shift();

      historyEl.innerHTML = recentNotes
        .map((lbl) => `<div class="note-slot filled"><span>${lbl}</span></div>`)
        .join('');
    }
  });
  setCtrl(ctrl);

  return () => {
    audioEngine.stopSequence();
    const c = getCtrl();
    if (c) c.destroy();
  };
}
