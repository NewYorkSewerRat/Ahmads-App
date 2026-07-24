const CACHE_NAME = 'ap-hub-shell-v2';
const SHELL_FILES = [
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', function(event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function(cache) {
      return cache.addAll(SHELL_FILES);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', function(event) {
  event.waitUntil(
    caches.keys().then(function(names) {
      return Promise.all(
        names.filter(function(n) { return n !== CACHE_NAME; })
             .map(function(n) { return caches.delete(n); })
      );
    })
  );
  self.clients.claim();
});

// index.html (and the root) always go to the network first, so shell
// updates take effect immediately — never gets stuck on a stale cached copy.
// Icons/manifest rarely change, so those stay cache-first for offline speed.
self.addEventListener('fetch', function(event) {
  var url = new URL(event.request.url);
  var isNavigation = event.request.mode === 'navigate' ||
    url.pathname.endsWith('/') || url.pathname.endsWith('index.html');

  if (isNavigation) {
    event.respondWith(
      fetch(event.request).catch(function(){ return caches.match(event.request); })
    );
    return;
  }

  var isShellAsset = SHELL_FILES.some(function(f) {
    return url.pathname.endsWith(f.replace('./', '/'));
  });
  if (!isShellAsset) return;

  event.respondWith(
    caches.match(event.request).then(function(cached) {
      return cached || fetch(event.request);
    })
  );
});
