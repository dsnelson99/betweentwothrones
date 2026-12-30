/* Between Two Thrones service worker: cache the app shell, keep chapters fresh. */
const SHELL_CACHE = "btt-shell-v4";
const CHAPTER_CACHE = "btt-chapters-v1";
const MEDIA_CACHE = "btt-media-v1";

const SHELL = [
  "./",
  "./index.html",
  "./read.html",
  "./journey.html",
  "./codex.html",
  "./library.html",
  "./library.css",
  "./library.js",
  "./library-links.js",
  "./live-chapters.js",
  "./live-chapters.json",
  "./library-entries.json",
  "./sources.html",
  "./site.css",
  "./home.css",
  "./site.js",
  "./codex-polish.css",
  "./manifest.json",
  "./img/zeruel-sm.webp",
  "./img/samyaza-sm.webp",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-512-maskable.png",
  "./icons/apple-touch-icon.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  const keep = new Set([SHELL_CACHE, CHAPTER_CACHE, MEDIA_CACHE]);
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => !keep.has(key)).map((key) => caches.delete(key)))
    ).then(() => self.clients.claim())
  );
});

function isChapterJson(url) {
  return url.pathname.includes("/ch/") && url.pathname.endsWith(".json");
}

function isMedia(url) {
  return url.pathname.includes("/audio/");
}

function isShellAsset(url) {
  const path = url.pathname.replace(/\/+$/, "") || "/";
  return (
    path.endsWith("/index.html") ||
    path.endsWith("/read.html") ||
    path.endsWith("/journey.html") ||
    path.endsWith("/codex.html") ||
    path.endsWith("/library.html") ||
    path.endsWith("/library.css") ||
    path.endsWith("/library.js") ||
    path.endsWith("/library-links.js") ||
    path.endsWith("/live-chapters.js") ||
    path.endsWith("/live-chapters.json") ||
    path.endsWith("/library-entries.json") ||
    path.endsWith("/sources.html") ||
    path.endsWith("/site.css") ||
    path.endsWith("/home.css") ||
    path.endsWith("/site.js") ||
    path.endsWith("/codex-polish.css") ||
    path.endsWith("/manifest.json") ||
    path.includes("/icons/") ||
    path.includes("/img/") ||
    path === "/" ||
    path.endsWith("/betweentwothrones")
  );
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (isChapterJson(url)) {
    event.respondWith(networkFirst(request, CHAPTER_CACHE));
    return;
  }

  if (isMedia(url)) {
    // Let the browser handle Range requests so scrubbing and tap-to-seek keep working.
    if (request.headers.has("range")) return;
    event.respondWith(cacheFirst(request, MEDIA_CACHE));
    return;
  }

  if (request.mode === "navigate" || isShellAsset(url)) {
    event.respondWith(networkFirst(request, SHELL_CACHE));
    return;
  }
});

function networkFirst(request, cacheName) {
  return fetch(request)
    .then((response) => {
      if (response && response.ok) {
        const copy = response.clone();
        caches.open(cacheName).then((cache) => cache.put(request, copy));
      }
      return response;
    })
    .catch(() => caches.match(request).then((cached) => {
      if (cached) return cached;
      if (request.mode === "navigate") return caches.match("./read.html");
      return Response.error();
    }));
}

function cacheFirst(request, cacheName) {
  return caches.match(request).then((cached) => {
    if (cached) return cached;
    return fetch(request).then((response) => {
      if (response && response.ok) {
        const copy = response.clone();
        caches.open(cacheName).then((cache) => cache.put(request, copy));
      }
      return response;
    });
  });
}
