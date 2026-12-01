/* Kelantan Chinese Chamber of Commerce — service worker
 * A small, dependency-free service worker providing installability and basic
 * offline support. Strategy:
 *   - Navigations (HTML): network-first, fall back to cache, then offline page.
 *   - Static assets (_next/static, images, icons): stale-while-revalidate.
 * You can later swap this for Serwist/Workbox if you want richer caching.
 */

const VERSION = 'v2';
const STATIC_CACHE = `kccc-static-${VERSION}`;
const PAGE_CACHE = `kccc-pages-${VERSION}`;

// The SW is served at <base>/sw.js, so its scope gives us the base path
// (e.g. "/MemberApp" on GitHub Pages, or "" at the root).
const BASE = self.location.pathname.replace(/\/sw\.js$/, '');
const OFFLINE_URL = `${BASE}/offline.html`;

const PRECACHE_URLS = [OFFLINE_URL, `${BASE}/manifest.json`];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => cache.addAll(PRECACHE_URLS)),
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => ![STATIC_CACHE, PAGE_CACHE].includes(key))
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Only handle GET requests over http(s).
  if (request.method !== 'GET' || !request.url.startsWith('http')) return;

  const url = new URL(request.url);

  // Never cache cross-origin API calls (e.g. Supabase); let them go to network.
  if (url.origin !== self.location.origin) return;

  // HTML navigations: network-first with offline fallback.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(PAGE_CACHE).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(() =>
          caches
            .match(request)
            .then((cached) => cached || caches.match(OFFLINE_URL)),
        ),
    );
    return;
  }

  // Static assets: stale-while-revalidate.
  if (
    url.pathname.startsWith(`${BASE}/_next/static`) ||
    url.pathname.startsWith(`${BASE}/icons`) ||
    /\.(?:css|js|woff2?|png|jpg|jpeg|svg|webp|ico)$/.test(url.pathname)
  ) {
    event.respondWith(
      caches.open(STATIC_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        const network = fetch(request)
          .then((response) => {
            cache.put(request, response.clone());
            return response;
          })
          .catch(() => cached);
        return cached || network;
      }),
    );
  }
});
