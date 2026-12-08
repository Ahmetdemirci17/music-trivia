import { audioEngine } from './audio/audioEngine.js';
import { getInstrumentById } from './data/instruments.js';
import { storage } from './state/storage.js';
import { renderHomeView } from './ui/homeView.js';
import { renderChapterView } from './ui/chapterView.js';
import { renderPlayView } from './ui/playView.js';
import { openSettingsModal } from './ui/settingsModal.js';
import { getInstrumentIcon } from './ui/icons.js';

const appEl = document.getElementById('app');
const clefBackdrop = document.getElementById('clef-backdrop');
const screenRoot = document.getElementById('screen-root');
const modalRoot = document.getElementById('modal-root');
const btnBack = document.getElementById('btn-back');
const btnSettings = document.getElementById('btn-settings');
const headerTitle = document.getElementById('header-title');
const headerSubtitle = document.getElementById('header-subtitle');
const totalStarsValue = document.getElementById('total-stars-value');

let currentRoute = { name: 'home' };
let activeCleanup = null;
let currentBackdropKey = null;

function updateHeaderStars() {
  totalStarsValue.textContent = String(storage.getTotalStars());
}

function setRoute(nextRoute) {
  if (activeCleanup) {
    activeCleanup();
    activeCleanup = null;
  }
  currentRoute = nextRoute;
  renderCurrentRoute();
}

function updateSnowBackdrop(symbolKey) {
  if (!clefBackdrop || currentBackdropKey === symbolKey) return;
  currentBackdropKey = symbolKey;
  clefBackdrop.innerHTML = '';

  // Crisp bright-white eighth note (♪) on Home, or the selected instrument's white vector icon
  const noteSvg = `
    <svg viewBox="0 0 24 28" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M12.5 3.5V19.6C11.4 18.8 9.9 18.4 8.3 18.8C5.8 19.4 4.1 21.5 4.6 23.5C5.1 25.5 7.5 26.6 10 26C12.3 25.4 13.9 23.6 14 21.7V9.4C16.7 10.1 18.6 11.7 18.8 14.3C18.9 15.1 19.9 15.3 20.3 14.5C21.2 12.6 20.9 10.1 19.3 8.3C17.9 6.7 15.6 5.6 14 3.4C13.7 2.9 12.5 3 12.5 3.5Z" fill="currentColor"/>
    </svg>
  `;
  const isHome = symbolKey === 'home';
  const symbolSvg = isHome ? noteSvg : getInstrumentIcon(symbolKey);

  // Snowfall-style continuous drifting icons (60 small bright white items)
  const count = isHome ? 60 : 48;
  const frag = document.createDocumentFragment();

  for (let i = 0; i < count; i++) {
    const x = ((i + Math.random()) / count) * 100;
    const size = isHome
      ? Math.round(11 + Math.random() * 11) // 11px–22px for ♪
      : Math.round(15 + Math.random() * 12); // 15px–27px for instrument icons
    const speedFactor = isHome ? (size - 11) / 11 : (size - 15) / 12;
    const dur = (22 - speedFactor * 10 + Math.random() * 4).toFixed(1);
    const delay = (-Math.random() * Number(dur)).toFixed(2);
    const rot = Math.round(Math.random() * 360 - 180);
    const rotDelta = Math.round((Math.random() < 0.5 ? -1 : 1) * (90 + Math.random() * 160));
    const driftX = Math.round((Math.random() - 0.5) * 90);
    const swayX = Math.round(8 + Math.random() * 14);
    const swayDur = (3.2 + Math.random() * 3.4).toFixed(1);
    const swayDelay = (-Math.random() * 4).toFixed(2);
    const opacity = (0.42 + speedFactor * 0.45 + Math.random() * 0.08).toFixed(2);

    const el = document.createElement('span');
    el.className = 'clef-item';
    el.style.left = `${x.toFixed(1)}%`;
    el.style.width = `${isHome ? Math.round(size * 0.86) : size}px`;
    el.style.height = `${size}px`;
    el.style.opacity = Math.min(0.92, Number(opacity)).toFixed(2);
    el.style.setProperty('--clef-rot', `${rot}deg`);
    el.style.setProperty('--rot-delta', `${rotDelta}deg`);
    el.style.setProperty('--clef-dur', `${dur}s`);
    el.style.setProperty('--clef-delay', `${delay}s`);
    el.style.setProperty('--drift-x', `${driftX}px`);
    el.style.setProperty('--sway-x', `${swayX}px`);
    el.style.setProperty('--sway-dur', `${swayDur}s`);
    el.style.setProperty('--sway-delay', `${swayDelay}s`);
    el.style.setProperty('--static-top', `${(Math.random() * 100).toFixed(1)}%`);
    el.innerHTML = symbolSvg;
    frag.appendChild(el);
  }

  clefBackdrop.appendChild(frag);
}

function renderCurrentRoute() {
  updateHeaderStars();
  document.body.classList.toggle('is-home', currentRoute.name === 'home');
  document.body.classList.toggle('is-chapters', currentRoute.name === 'chapters');
  document.body.classList.toggle('is-play', currentRoute.name === 'play');
  updateSnowBackdrop(currentRoute.name === 'home' ? 'home' : currentRoute.instrumentId);

  if (currentRoute.name === 'home') {
    appEl.removeAttribute('data-instrument');
    btnBack.classList.add('hidden');
    headerTitle.textContent = 'Music Trivia';
    headerSubtitle.textContent = 'Dinle ve Enstrümanda Göster';
    renderHomeView(screenRoot, {
      onSelectInstrument: (instrumentId) => setRoute({ name: 'chapters', instrumentId })
    });
    return;
  }

  if (currentRoute.name === 'chapters') {
    const inst = getInstrumentById(currentRoute.instrumentId);
    appEl.dataset.instrument = inst.id;
    btnBack.classList.remove('hidden');
    headerTitle.textContent = inst.name;
    headerSubtitle.textContent = 'Bölüm Seçimi';
    renderChapterView(screenRoot, inst.id, {
      onStartChapter: (instrumentId, chapterNumber) =>
        setRoute({ name: 'play', instrumentId, chapterNumber, freePlay: false }),
      onStartFreePlay: (instrumentId) =>
        setRoute({ name: 'play', instrumentId, freePlay: true })
    });
    return;
  }

  if (currentRoute.name === 'play') {
    const inst = getInstrumentById(currentRoute.instrumentId);
    appEl.dataset.instrument = inst.id;
    btnBack.classList.remove('hidden');
    headerTitle.textContent = inst.name;
    headerSubtitle.textContent = currentRoute.freePlay
      ? 'Serbest Çalma'
      : `Bölüm ${currentRoute.chapterNumber}`;

    activeCleanup = renderPlayView(screenRoot, currentRoute, {
      onBackToChapters: (instrumentId) => setRoute({ name: 'chapters', instrumentId }),
      onStartChapter: (instrumentId, chapterNumber) =>
        setRoute({ name: 'play', instrumentId, chapterNumber, freePlay: false }),
      onStarsUpdated: updateHeaderStars
    });
  }
}

btnBack.addEventListener('click', () => {
  if (currentRoute.name === 'play') {
    setRoute({ name: 'chapters', instrumentId: currentRoute.instrumentId });
  } else if (currentRoute.name === 'chapters') {
    setRoute({ name: 'home' });
  }
});

btnSettings.addEventListener('click', () => {
  openSettingsModal(modalRoot, {
    onSettingsChanged: () => {
      renderCurrentRoute();
    }
  });
});

// Unlock Web Audio on first user interaction (required on mobile browsers & Android WebView)
window.addEventListener('pointerdown', () => audioEngine.unlock(), { once: true });

// Apply initial volume from saved settings
audioEngine.setVolume(storage.getSettings().volume);

// Register PWA service worker when supported
if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

renderCurrentRoute();
