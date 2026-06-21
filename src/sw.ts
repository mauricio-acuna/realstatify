self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open('geo-property-scout-v1').then((cache) =>
      cache.addAll(['/', '/index.html', '/manifest.json', '/icon.svg'])
    )
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.map((key) => {
        if (key !== 'geo-property-scout-v1') return caches.delete(key);
        return Promise.resolve();
      }))
    )
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request);
    })
  );
});
