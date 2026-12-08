// Service worker: aby sa dala stránka nainštalovať ako aplikácia a rýchlo sa otvárala.
// Ukladá len vlastné súbory obalu. Samotná aplikácia (Google Apps Script) sa vždy načíta z internetu.
var CACHE = 'zalohy-obal-v1';
var FILES = ['./', './index.html', './manifest.webmanifest', './ikona-192.png', './ikona-512.png', './apple-touch-icon.png', './favicon-32.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }));
  self.skipWaiting();
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }));
  self.clients.claim();
});

// Najprv internet (aby sa zmeny prejavili hneď), bez internetu uložená kópia.
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request).then(function (r) {
      var copy = r.clone();
      caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
      return r;
    }).catch(function () {
      return caches.match(e.request, { ignoreSearch: true }).then(function (r) { return r || caches.match('./index.html'); });
    })
  );
});
