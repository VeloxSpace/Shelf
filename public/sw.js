const CACHE_NAME = 'shelf-static-v1';
const STATIC_FILES = ['/','/style.css','/app.js','/manifest.webmanifest','/assets/logo.svg','/assets/icon.svg','/assets/icon-192.png','/assets/icon-512.png'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(STATIC_FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin || request.url.includes('/api/')) return;
  event.respondWith(fetch(request).then(response => {
    if (response.ok && (STATIC_FILES.includes(new URL(request.url).pathname) || request.destination === 'document')) {
      const copy = response.clone(); caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
    }
    return response;
  }).catch(() => caches.match(request).then(cached => cached || caches.match('/'))));
});
