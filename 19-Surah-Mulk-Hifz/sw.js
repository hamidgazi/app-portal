const CACHE_NAME = 'surah-mulk-hifz-v1';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/style.css?v=1.0.0',
  './js/app.js?v=1.0.0',
  './data/mulk_data.js?v=1.0.0',
  './fonts/Al_Qalam_Quran_Majeed_Web2_D_new.otf',
  './fonts/Al_Mushaf.ttf',
  './fonts/Mehr_Nastaliq_Web_3.ttf'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = event.request.url;
  // Let EveryAyah MP3 streams bypass cache
  if (url.includes('everyayah.com')) return;

  if (event.request.mode === 'navigate') {
    event.respondWith(
      caches.match('./index.html').then((cached) => cached || fetch(event.request))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
