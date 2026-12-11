const CACHE_NAME = 'camlok-v1.8';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './camlok-logo-180.png',
  './camlok-logo-512.png'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE).catch(err => {
        console.log('Gagal caching beberapa aset:', err);
      });
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            return caches.delete(cache);
          }
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  // Jangan cache request ke API reverse geocoding atau font Google
  if (event.request.url.includes('bigdatacloud') || 
      event.request.url.includes('fonts.googleapis') || 
      event.request.url.includes('fonts.gstatic')) {
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) return cachedResponse;
      return fetch(event.request).then((networkResponse) => {
        return caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, networkResponse.clone());
          return networkResponse;
        });
      });
    }).catch(() => {
      // Fallback jika offline dan cache kosong
      return caches.match('./index.html');
    })
  );
});
