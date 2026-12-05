// sw.js — Network-First HTML + Cache-First Assets for Offline AMOLED PWA
const CACHE_NAME = "nutrition-encyclopedia-v1.2.0";
const SHELL_ASSETS = [
  "./",
  "index.html",
  "manifest.json",
  "data/nutrition_db.js",
  "HUMAN_NUTRITION_MASTER_MANUAL.md",
  "icons/icon-192.png?v=1.0.0",
  "icons/icon-512.png?v=1.0.0",
  "icons/icon.svg?v=1.0.0"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(SHELL_ASSETS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const reqUrl = new URL(event.request.url);
  if (event.request.mode === "navigate" || reqUrl.pathname.endsWith(".html")) {
    event.respondWith(
      fetch(event.request)
        .then((resp) => {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          return resp;
        })
        .catch(() => caches.match("index.html"))
    );
    return;
  }
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then((cached) => {
      const net = fetch(event.request).then((resp) => {
        if (resp && resp.status === 200) {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return resp;
      }).catch(() => cached);
      return cached || net;
    })
  );
});
