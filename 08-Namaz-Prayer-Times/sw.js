// sw.js — Namaz Times Service Worker (v3.0.0)
// High-performance offline caching & instant startup for Android 9+ and modern devices

const CACHE_NAME = 'namaz-times-v3.0.0';
const SHELL_ASSETS = [
  './',
  'index.html',
  'widget.html',
  'manifest.json',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon.svg',
  'icons/favicon.ico',
  'icons/app.ico',
  'PRAYER_TIMING_GUIDE.md'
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
// 2. Shell assets -> Cache-First with background revalidation (sub-50ms instant boot)
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || !url.protocol.startsWith('http')) return;
  // Same-origin only: never cache third-party responses
  if (url.origin !== self.location.origin) return;

  // Always check remote version.json with fresh network request
  if (url.pathname.endsWith('version.json')) {
    event.respondWith(
      fetch(event.request).catch(() => caches.match(event.request))
    );
    return;
  }

  // Core shell assets: Stale-While-Revalidate. Cache-busting params (_upd/_t) are stripped from the cache key
  // so repeated update checks never bloat Cache Storage.
  const cleanUrl = new URL(url.toString());
  cleanUrl.searchParams.delete('_upd');
  cleanUrl.searchParams.delete('_t');
  const cacheKey = new Request(cleanUrl.toString());
  event.respondWith(
    caches.match(cacheKey).then((cachedResponse) => {
      const fetchPromise = fetch(event.request).then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(cacheKey, responseToCache);
          });
        }
        return networkResponse;
      }).catch(() => {
        // Offline fallback
        return cachedResponse;
      });

      return cachedResponse || fetchPromise;
    })
  );
});
