const CACHE_NAME = 'ap-hub-shell-v1';
const SHELL_FILES = [
  './',
  './index.html',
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

// Cache-first for the shell's own files only.
// Iframed apps (hub/food/tracker/health/budget) manage their own
// data sync with Supabase independently and are not cached here.
self.addEventListener('fetch', function(event) {
  var url = new URL(event.request.url);
  var isShellFile = SHELL_FILES.some(function(f) {
    return url.pathname.endsWith(f.replace('./', '/'));
  });
  if (!isShellFile) return;

  event.respondWith(
    caches.match(event.request).then(function(cached) {
      return cached || fetch(event.request);
    })
  );
});
