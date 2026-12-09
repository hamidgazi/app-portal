/**
 * Antigravity App Portal Service Worker
 * Version: app-portal-v2.6.0
 * Strategy: Network-First for HTML/Navigations/Catalogs + Stale-While-Revalidate for Static Assets
 */

const CACHE_NAME = "app-portal-v2.6.0";

const PRECACHE_ASSETS = [
  "./",
  "index.html",
  "manifest.json",
  "portal_catalog.js",
  "portal_catalog.json",
  "links_catalog.js",
  "links_catalog.json",
  "links.html",
  "doc_viewer.html",
  "icons/icon-192.png",
  "icons/icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) =>
        cache.addAll(PRECACHE_ASSETS).catch((err) => {
          console.warn("[SW] Partial precache warning:", err);
        })
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((cacheNames) =>
        Promise.all(
          cacheNames
            .filter((name) => name.startsWith("app-portal-") && name !== CACHE_NAME)
            .map((name) => caches.delete(name))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  const isNavigationOrHtml =
    event.request.mode === "navigate" ||
    url.pathname.endsWith(".html") ||
    url.pathname.endsWith("/") ||
    url.pathname.endsWith(".json") ||
    url.pathname.includes("portal_catalog") ||
    url.pathname.includes("links_catalog");

  if (isNavigationOrHtml) {
    event.respondWith(
      fetch(event.request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const responseClone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, responseClone));
          }
          return networkResponse;
        })
        .catch(() =>
          caches.match(event.request, { ignoreSearch: true }).then((cached) => {
            if (cached) return cached;
            if (url.pathname.endsWith(".md")) {
              return new Response("# Offline\nDocument not cached yet for offline viewing.", {
                status: 503,
                headers: { "Content-Type": "text/markdown; charset=utf-8" }
              });
            }
            return caches.match("index.html");
          })
        )
    );
    return;
  }

  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then((cachedResponse) => {
      const fetchPromise = fetch(event.request).then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, responseClone));
        }
        return networkResponse;
      });

      if (cachedResponse) {
        fetchPromise.catch(() => {});
        return cachedResponse;
      }
      return fetchPromise;
    })
  );
});
