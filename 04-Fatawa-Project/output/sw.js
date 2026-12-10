// Fatawa Razviya Unified PWA Studio Service Worker
// Cache-first strategy for shell assets, network-first for data bundles

const CACHE_NAME = 'fatawa-studio-v2.6.0';
const SHELL_ASSETS = [
  './index.html',
  './studio.html',
  './wisdom.html',
  './malfuzaat.html',
  './fonts/Mehr_Nastaliq_Web_3.ttf',
  './fonts/NafeesWeb.ttf',
  './ai_search.css',
  './ai_search.js',
  './data/fatawa_meta.js',
  './data/fatawa_wisdom.js',
  './data/malfuzaat_data.js',
  './manifest.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(SHELL_ASSETS);
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  // Only handle HTTP/HTTPS (skip file:// and chrome-extension://)
  if (!event.request.url.startsWith('http')) return;

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(event.request).then((networkResponse) => {
        if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
          return networkResponse;
        }
        const responseToCache = networkResponse.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, responseToCache);
        });
        return networkResponse;
      }).catch(() => {
        // Return offline fallback if needed
      });
    })
  );
});
