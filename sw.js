const CACHE_NAME = 'portfolio-cache-v2';

// Core assets to cache on service worker installation
const ASSETS_TO_CACHE = [
  './',
  'index.html',
  'style.css',
  'script.js',
  'images/icon-192x192.png',
  'images/icon-512x512.png',
  'images/avatar.png',
  'images/mypic.jpg'
];

// Install event: open cache and store core assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('[Service Worker] Caching app shell and core assets...');
        return cache.addAll(ASSETS_TO_CACHE);
      })
      .then(() => self.skipWaiting()) // Force the waiting service worker to become active
  );
});

// Activate event: clean up outdated caches from previous versions
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            console.log('[Service Worker] Removing outdated cache:', cache);
            return caches.delete(cache);
          }
        })
      );
    }).then(() => self.clients.claim()) // Enable immediate control over all open clients
  );
});

// Fetch event: implement Cache First strategy
self.addEventListener('fetch', (event) => {
  // Only process GET requests (ignore POST, PUT, DELETE, etc.)
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request)
      .then((cachedResponse) => {
        // Cache hit: serve response from cache immediately
        if (cachedResponse) {
          return cachedResponse;
        }

        // Cache miss: fetch from network
        return fetch(event.request)
          .then((networkResponse) => {
            // Return network response directly if not a normal ok response
            if (!networkResponse || networkResponse.status !== 200) {
              return networkResponse;
            }

            // Dynamically cache new resource requests for subsequent visits
            const responseToCache = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, responseToCache);
            });

            return networkResponse;
          })
          .catch((error) => {
            console.error('[Service Worker] Fetch failed; offline and not cached:', error);
          });
      })
  );
});
