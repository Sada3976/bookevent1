// BookEvent PWA Service Worker Stub for Offline
const CACHE_NAME = 'bookevent-v1';
const urlsToCache = [
  './',
  './index.html',
  './style.css',
  './script.js',
  './CT1.png',
  './CT2.png',
  './CT3.png',
  './Logo.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(urlsToCache))
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => response || fetch(event.request))
  );
});
