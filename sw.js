const CACHE_NAME = "vetrion-pwa-v63-offline";
const RUNTIME_CACHE = "vetrion-runtime-v63";

const STATIC_ASSETS = [
  "./",
  "./index.html",
  "./styles.css?v=vetrion1",
  "./app.js",
  "./mascots.js",
  "./exam-engine.js",
  "./study-game.js",
  "./manifest.json?v=vetrion1",
  "./icon-192.png?v=vetrion1",
  "./icon-512.png?v=vetrion1"
];

// External static SDK & font origins required to boot the app offline.
// Never cache live Firestore/Auth/AI API calls here.
const CACHEABLE_EXTERNAL_PREFIXES = [
  "https://www.gstatic.com/firebasejs/",
  "https://fonts.googleapis.com/",
  "https://fonts.gstatic.com/"
];

function isCacheableExternal(urlStr) {
  return CACHEABLE_EXTERNAL_PREFIXES.some((prefix) => urlStr.startsWith(prefix));
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)).catch(() => null)
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== CACHE_NAME && k !== RUNTIME_CACHE)
          .map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

async function staleWhileRevalidate(req, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(req);

  const networkPromise = fetch(req)
    .then((res) => {
      if (res && (res.status === 200 || res.type === "opaque")) {
        cache.put(req, res.clone()).catch(() => null);
      }
      return res;
    })
    .catch(() => null);

  if (cached) {
    // Return cached immediately; update cache in the background when online.
    return cached;
  }

  const netRes = await networkPromise;
  if (netRes) return netRes;

  if (req.mode === "navigate") {
    const fallback = await cache.match("./index.html");
    if (fallback) return fallback;
  }
  return Response.error();
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin === self.location.origin) {
    event.respondWith(staleWhileRevalidate(req, CACHE_NAME));
    return;
  }

  if (isCacheableExternal(req.url)) {
    event.respondWith(staleWhileRevalidate(req, RUNTIME_CACHE));
  }
});
