// Service Worker : met tout le musée en cache pour qu'il reste utilisable hors connexion.
// Chemins relatifs à sw.js : fonctionne aussi dans un sous-dossier.
const CACHE = 'etpuisthonpy-v5';
const PRECACHE = [
  './',
  'index.html',
  'offline.html',
  'assets/css/musee.css',
  'assets/css/crossing.css',
  'assets/css/product.css',
  'assets/data/museum.json',
  'assets/data/products.json',
  'assets/data/quiz.json',
  'assets/i18n/fr.json',
  'assets/i18n/en.json',
  'assets/rooms/hall.svg',
  'assets/rooms/embarquement.svg',
  'assets/rooms/sport.svg',
  'assets/rooms/automobile.svg',
  'assets/js/config.js',
  'assets/js/i18n.js',
  'assets/js/network.js',
  'assets/js/ui/toast.js',
  'assets/js/musee/app.js',
  'assets/js/musee/api.js',
  'assets/js/musee/cartel.js',
  'assets/js/musee/camera.js',
  'assets/js/musee/modal.js',
  'assets/js/musee/preferences.js',
  'assets/js/musee/room.js',
  'assets/js/musee/navigation.js',
  'assets/js/crossing/timeline.js',
  'assets/js/crossing/events.js',
  'assets/js/crossing/crossing.js',
  'assets/js/quiz/quiz.js',
  'assets/js/products/renderer.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting())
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

// Réseau d'abord (contenu à jour), cache en secours (tunnel sous la Manche).
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;

  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() =>
        caches
          .match(req, { ignoreSearch: req.mode === 'navigate' })
          .then((r) => r || (req.mode === 'navigate' ? caches.match('offline.html') : undefined))
      )
  );
});
