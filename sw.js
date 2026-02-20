const CACHE_NAME = 'clik02-v1.54.1';
const urlsToCache = [
    '/',
    '/style.css',
    '/main.js',
    // ... другие важные ресурсы
];

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(urlsToCache))
    );
});