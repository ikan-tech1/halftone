const CACHE_VERSION = 'eashan-radio-v3';
const STATIC_CACHE = `${CACHE_VERSION}-static`;
const RUNTIME_CACHE = `${CACHE_VERSION}-runtime`;
const ART_CACHE = `${CACHE_VERSION}-art`;

const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/offline.html',
  '/manifest.json',
  '/favicon.svg',
  '/icons.svg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.addAll(STATIC_ASSETS))
      .catch(() => undefined),
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => !k.startsWith(CACHE_VERSION))
          .map((k) => caches.delete(k)),
      ),
    ),
  );
  self.clients.claim();
});

function isStationArt(url) {
  // Heuristic: the app generates station art via canvas/blob URLs or images
  // served from same-origin /assets/.
  return /\/assets\/.+\.(png|jpg|jpeg|webp|svg)$/.test(url.pathname);
}

function isStreamMedia(request) {
  return (
    request.destination === 'audio' ||
    request.destination === 'video' ||
    request.url.includes('/stream') ||
    request.url.match(/\.(mp3|aac|ogg|m3u8)(\?.*)?$/i)
  );
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Never intercept stream/audio media — always go to network.
  if (isStreamMedia(req)) return;
  if (url.origin !== self.location.origin && !isStationArt(url)) return;

  // Navigation: network-first, fallback to cached shell, then offline page.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(STATIC_CACHE).then((c) => c.put(req, copy)).catch(() => undefined);
          return res;
        })
        .catch(() =>
          caches.match(req).then((cached) =>
            cached ||
            caches.match('/index.html').then((shell) =>
              shell ||
              caches.match('/offline.html').then((offline) =>
                offline ||
                new Response(
                  '<!doctype html><title>Offline</title><body style="background:#030305;color:#fff;font-family:sans-serif;display:grid;place-items:center;height:100vh"><h1>You\'re offline</h1></body>',
                  { headers: { 'Content-Type': 'text/html; charset=utf-8' } },
                ),
              ),
            ),
          ),
        ),
    );
    return;
  }

  // Station art: cache-first with background refresh.
  if (isStationArt(url)) {
    event.respondWith(
      caches.match(req).then((cached) => {
        const network = fetch(req)
          .then((res) => {
            if (res && res.status === 200) {
              const copy = res.clone();
              caches.open(ART_CACHE).then((c) => c.put(req, copy)).catch(() => undefined);
            }
            return res;
          })
          .catch(() => cached);
        return cached || network;
      }),
    );
    return;
  }

  // Same-origin assets: cache-first with network fallback that backfills cache.
  event.respondWith(
    caches.match(req).then((cached) => {
      const network = fetch(req)
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone();
            caches.open(RUNTIME_CACHE).then((c) => c.put(req, copy)).catch(() => undefined);
          }
          return res;
        })
        .catch(() => cached || caches.match('/offline.html'));
      return cached || network;
    }),
  );
});
