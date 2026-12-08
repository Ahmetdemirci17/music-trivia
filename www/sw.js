const CACHE_NAME = 'music-trivia-v11';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/tokens.css',
  './css/layout.css',
  './css/instruments.css',
  './js/main.js',
  './js/data/notes.js',
  './js/data/instruments.js',
  './js/data/levels.js',
  './js/audio/audioEngine.js',
  './js/state/storage.js',
  './js/state/gameState.js',
  './js/instruments/instrumentRenderer.js',
  './js/instruments/pianoSvg.js',
  './js/instruments/xylophoneSvg.js',
  './js/instruments/guitarSvg.js',
  './js/instruments/fluteSvg.js',
  './js/instruments/violinSvg.js',
  './js/instruments/drumsSvg.js',
  './js/ui/icons.js',
  './js/ui/homeView.js',
  './js/ui/chapterView.js',
  './js/ui/playView.js',
  './js/ui/settingsModal.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const clone = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
