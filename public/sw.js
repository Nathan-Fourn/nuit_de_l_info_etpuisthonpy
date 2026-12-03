const CACHE = 'etpuisthonpy-v1';
const PRECACHE = [
  '/',
  '/offline.html',
  '/assets/css/crossing.css',
  '/assets/css/product.css',
  '/assets/i18n/fr.json',
  '/assets/i18n/en.json',
  '/assets/mock/quiz.mock.json',
  '/assets/mock/products.mock.json',
  '/assets/js/config.js',
  '/assets/js/i18n.js',
  '/assets/js/network.js',
  '/assets/js/ui/toast.js',
  '/assets/js/crossing/timeline.js',
  '/assets/js/crossing/events.js',
  '/assets/js/crossing/crossing.js',
  '/assets/js/quiz/quiz.js',
  '/assets/js/products/renderer.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  // API : réseau d'abord, cache en secours
  if (url.pathname.startsWith('/api/')) {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  // Pages : réseau d'abord, puis cache, puis page hors ligne
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).catch(() => caches.match(req).then((r) => r || caches.match('/offline.html')))
    );
    return;
  }

  // Assets : cache d'abord
  e.respondWith(
    caches.match(req).then(
      (r) =>
        r ||
        fetch(req).then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
          return res;
        })
    )
  );
});
