// sw.js
const CACHE = 'camlok-v1.7';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.add('./')));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
  ));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  if(e.request.method !== 'GET') return;
  if(e.request.url.includes('bigdatacloud') || e.request.url.includes('fonts.g')) return;
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
