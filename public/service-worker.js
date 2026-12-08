// Rantoul Historical Society service worker.
//
// Deliberately minimal: every request goes to the network, so visitors never see
// stale hours, prices or pages. The only thing cached is /offline/, which is shown
// when a page can't be loaded because the visitor has no connection.
//
// Bump VERSION when /offline/ changes so the new copy is cached.
const VERSION = 'v1';
const CACHE = `rhs-offline-${VERSION}`;
const OFFLINE_URL = '/offline/';

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.add(new Request(OFFLINE_URL, { cache: 'reload' }))));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('rhs-offline-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  // Only page navigations get the offline fallback; images, CSS, forms etc. are untouched.
  if (event.request.mode !== 'navigate') return;
  event.respondWith(fetch(event.request).catch(() => caches.match(OFFLINE_URL)));
});
