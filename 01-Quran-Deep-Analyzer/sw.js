/**
 * Quran Deep Analyzer - Unified Offline PWA Service Worker v5.2.0
 * Uses Network-First for mutable App Shell (HTML, CSS, JS) so deploys appear
 * immediately, and Cache-First for heavy static fonts, icons, and Quran data.
 */

const CACHE_NAME = 'quran-deep-analyzer-v5.2.0';

const PRECACHE_ASSETS = [
  './',
  './index.html',
  './commands.html',
  './manners.html',
  './duas.html',
  './manifest.json',
  './css/app.css',
  './css/commands-manners.css',
  './css/duas.css',
  './css/unified-design-system.css',
  './fonts/Al_Mushaf.ttf',
  './fonts/Al_Qalam_Quran_Majeed_Web2_D_new.otf',
  './fonts/Mehr_Nastaliq_Web_3.ttf',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon.svg',
  './data/quran_boot_meta.js',
  './data/surahs_js/001.js',
  './data/surahs_js/018.js',
  './data/surahs_js/036.js',
  './data/surahs_js/055.js',
  './data/surahs_js/067.js',
  './data/surahs_js/112.js',
  './data/surahs_js/113.js',
  './data/surahs_js/114.js',
  './js/bundle-loader.js',
  './js/audio-sfx.js',
  './js/waqf-engine.js',
  './js/quick-scrubber.js',
  './js/audio-player.js',
  './js/tajweed-engine.js',
  './js/corpus-engine.js',
  './js/notebook-engine.js',
  './js/app.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('[SW v4.0.1] Precaching Slim Core PWA shell & active fonts...');
        return cache.addAll(PRECACHE_ASSETS);
      })
      .then(() => self.skipWaiting())
      .catch((err) => {
        console.error('[SW v4.0.1] Precache notice:', err);
      })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((name) => {
          if (name !== CACHE_NAME) {
            console.log('[SW v4.0.1] Purging stale cache:', name);
            return caches.delete(name);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

function fetchAndCache(req) {
  return fetch(req).then((networkResponse) => {
    if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
      const cloneToCache = networkResponse.clone();
      caches.open(CACHE_NAME).then((cache) => {
        cache.put(req, cloneToCache).catch(() => {});
      });
    }
    return networkResponse;
  });
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (!req || req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) {
    // External APIs & EveryAyah audio streams bypass precache
    return;
  }

  const pathname = url.pathname.toLowerCase();
  const isHeavyStatic = pathname.includes('/fonts/') || pathname.includes('/icons/') || pathname.includes('/data/');
  const isAppShell = !isHeavyStatic && (
    req.mode === 'navigate' ||
    pathname.endsWith('/') ||
    pathname.endsWith('.html') ||
    pathname.endsWith('.css') ||
    pathname.endsWith('.js') ||
    pathname.endsWith('.json')
  );

  if (isAppShell) {
    // Network-First: ensures UI/UX updates propagate immediately without stale-cache lock
    event.respondWith(
      fetchAndCache(req).catch(() => {
        return caches.match(req, { ignoreSearch: true }).then((cached) => {
          if (cached) return cached;
          if (req.mode === 'navigate') {
            return caches.match('./index.html', { ignoreSearch: true });
          }
          return new Response('', { status: 503, statusText: 'Offline Resource Unavailable' });
        });
      })
    );
    return;
  }

  // Cache-First for heavy immutable fonts, icons, and Quran data bundles
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }

      return fetchAndCache(req).catch(() => {
        return new Response('', { status: 503, statusText: 'Offline Resource Unavailable' });
      });
    })
  );
});
