// sw.js — Events Countdown Service Worker (v2.1.0)
// High-performance offline caching & instant startup with Stale-While-Revalidate navigation

const CACHE_NAME = 'events-countdown-v2.1.0';
const SHELL_ASSETS = [
  './',
  'index.html',
  'events.html',
  'manifest.json',
  'icons/icon-app-192.png',
  'icons/icon-app-512.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png',
  'icons/icon-maskable-192.png',
  'icons/icon-maskable-512.png',
  'icons/icon.svg'
];

// Install: Pre-cache core app shell assets for instant cold start
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(SHELL_ASSETS);
    }).then(() => self.skipWaiting())
  );
});

// Activate: Clean up older cache versions immediately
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

// Fetch:
// 1. version.json -> Network-First (so update notifications fire immediately)
// 2. Navigation requests -> Stale-While-Revalidate (0ms startup + silent background HTML refresh)
// 3. Static assets -> Cache-First with Stale-While-Revalidate
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // 1. Always check remote version.json with fresh network request
  if (url.pathname.endsWith('version.json')) {
    event.respondWith(
      fetch(event.request).catch(() => caches.match(event.request))
    );
    return;
  }

  // 2. Navigation requests: Instant Cache-First + Background Revalidation
  if (event.request.mode === 'navigate') {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const cached =
          (await cache.match('index.html')) ||
          (await cache.match('./')) ||
          (await cache.match('events.html'));

        const networkFetch = fetch(event.request).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            cache.put('index.html', networkResponse.clone());
          }
          return networkResponse;
        }).catch(() => cached);

        if (cached) {
          event.waitUntil(networkFetch);
          return cached;
        }
        return networkFetch;
      })
    );
    return;
  }

  // 3. Static assets & shell: Cache-First with Stale-While-Revalidate
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then((cachedResponse) => {
      const fetchPromise = fetch(event.request).then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });
        }
        return networkResponse;
      }).catch(() => cachedResponse);

      return cachedResponse || fetchPromise;
    })
  );
});
