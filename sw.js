// Service Worker: speichert alle Dateien für den Offline-Betrieb.
// Bei jeder neuen Version VERSION erhöhen, dann holt sich das iPad die neuen Dateien.
const VERSION = 'zahlenreise-1.5.0';
const FILES = [
  './', './index.html', './manifest.webmanifest', './css/app.css', './css/uhr.css',
  './js/main.js', './js/curriculum.js', './js/engine.js', './js/store.js', './js/tasks.js',
  './js/ui.js', './js/parents.js', './js/avatars.js', './js/art.js', './js/visuals.js', './js/speed.js', './js/speedland.js',
  './js/basics.js', './js/zeit.js', './js/uhr.js', './js/uhr-art.js', './js/uhr-skills.js', './js/uhr-tasks.js', './js/uhrenland.js', './fonts/fredoka-latin.woff2',
  './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png', './audio/stille.mp3',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Zuerst aus dem Speicher, im Hintergrund aktualisieren
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async (cache) => {
    const hit = await cache.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then((res) => {
      if (res && res.ok) cache.put(e.request, res.clone());
      return res;
    }).catch(() => hit);
    return hit || net;
  }));
});
