// Shelf PWA service worker: 只缓存 PWA 静态文件，短链跳转与 /api/* 一律走网络
const CACHE = 'shelf-pwa-v1';
const CORE = ['/logo.svg', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png', '/apple-touch-icon.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(CORE)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET') return;
  if (url.origin !== self.location.origin) return;
  if (!CORE.includes(url.pathname)) return; // 短链与接口不拦截
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
