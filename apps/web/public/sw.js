/**
 * Halftone service worker.
 *
 * Strategy:
 *   - App shell (HTML, JS, CSS): network-first, fallback to cached shell
 *   - Album art / images:         cache-first, background revalidate
 *   - Same-origin assets:         cache-first, network fallback
 *   - Audio/stream media:         always network (never cache)
 *   - API calls:                  always network (never cache)
 *
 * Cached routes (offline shell): /, /search, /library, /now-playing,
 *   /adventures, /dj, /concerts, /settings/sources
 */

const CACHE_VERSION = 'halftone-v1';
const STATIC_CACHE = `${CACHE_VERSION}-static`;
const RUNTIME_CACHE = `${CACHE_VERSION}-runtime`;
const ART_CACHE = `${CACHE_VERSION}-art`;

const STATIC_ASSETS = ['/', '/index.html', '/manifest.json', '/favicon.svg'];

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
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => !k.startsWith(CACHE_VERSION)).map((k) => caches.delete(k))),
      ),
  );
  self.clients.claim();
});

function isAlbumArt(url) {
  return (
    /\/assets\/.+\.(png|jpg|jpeg|webp|avif|svg)$/.test(url.pathname) ||
    url.hostname.includes('discogs.com') ||
    url.hostname.includes('musicbrainz.org') ||
    url.hostname.includes('coverartarchive.org') ||
    url.hostname.includes('lastfm') ||
    url.hostname.includes('spotifycdn.com') ||
    url.hostname.includes('mzstatic.com')
  );
}

function isStreamMedia(request) {
  return (
    request.destination === 'audio' ||
    request.destination === 'video' ||
    request.url.includes('/stream') ||
    request.url.match(/\.(mp3|aac|ogg|flac|m3u8)(\?.*)?$/i) !== null
  );
}

function isApiCall(url) {
  return (
    url.pathname.startsWith('/api/') ||
    url.hostname.includes('openrouter.ai') ||
    url.hostname.includes('claude.ai') ||
    url.hostname.includes('api.anthropic.com')
  );
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Never intercept audio streams or API calls.
  if (isStreamMedia(req)) return;
  if (isApiCall(url)) return;
  if (url.origin !== self.location.origin && !isAlbumArt(url)) return;

  // Navigation: network-first, fallback to cached shell.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches
            .open(STATIC_CACHE)
            .then((c) => c.put(req, copy))
            .catch(() => undefined);
          return res;
        })
        .catch(() =>
          caches
            .match(req)
            .then(
              (cached) =>
                cached ||
                caches
                  .match('/index.html')
                  .then(
                    (shell) =>
                      shell ||
                      new Response(
                        '<!doctype html>' +
                          '<html lang="en">' +
                          '<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
                          '<title>Halftone — Offline</title>' +
                          '<style>' +
                          'body{margin:0;background:#F4EFE6;color:#0B0A07;font-family:"Söhne",system-ui,sans-serif;' +
                          'display:grid;place-items:center;min-height:100vh;text-align:center;padding:2rem}' +
                          'h1{font-size:2rem;letter-spacing:-.03em;margin-bottom:.5rem}' +
                          'p{color:#555;font-size:.875rem;max-width:28rem}' +
                          '</style></head>' +
                          '<body>' +
                          '<div>' +
                          "<h1>You're offline</h1>" +
                          "<p>Halftone needs a connection to load. Come back when you're online and the app will pick up where you left off.</p>" +
                          '</div>' +
                          '</body></html>',
                        { headers: { 'Content-Type': 'text/html; charset=utf-8' } },
                      ),
                  ),
            ),
        ),
    );
    return;
  }

  // Album art: cache-first with background revalidate (stale-while-revalidate).
  if (isAlbumArt(url)) {
    event.respondWith(
      caches.match(req).then((cached) => {
        const networkFetch = fetch(req)
          .then((res) => {
            if (res && res.status === 200) {
              const copy = res.clone();
              caches
                .open(ART_CACHE)
                .then((c) => c.put(req, copy))
                .catch(() => undefined);
            }
            return res;
          })
          .catch(() => cached);
        return cached || networkFetch;
      }),
    );
    return;
  }

  // Same-origin assets (JS/CSS/fonts): cache-first, network fallback.
  event.respondWith(
    caches.match(req).then((cached) => {
      const networkFetch = fetch(req)
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone();
            caches
              .open(RUNTIME_CACHE)
              .then((c) => c.put(req, copy))
              .catch(() => undefined);
          }
          return res;
        })
        .catch(() => cached ?? new Response('', { status: 503 }));
      return cached || networkFetch;
    }),
  );
});
