const CACHE_NAME = 'jpc-mini-app-v3';
const APP_SHELL = [
  "./1.png",
  "./10.png",
  "./11.png",
  "./12.png",
  "./13.png",
  "./14.png",
  "./15.png",
  "./16.png",
  "./17.png",
  "./18.png",
  "./19.png",
  "./2.png",
  "./20.png",
  "./3.png",
  "./4.png",
  "./5.png",
  "./6.png",
  "./7.png",
  "./8.png",
  "./9.png",
  "./JPC-White-Favicon.png",
  "./Joe_Pereira_Construction_Capability_Statement-Vert.png",
  "./Joe_Pereira_Construction_Capability_Statement.pdf",
  "./Joe_Pereira_Construction_Capability_Statement.png",
  "./app-icon-128x128.png",
  "./app-icon-144x144.png",
  "./app-icon-150x150.png",
  "./app-icon-152x152.png",
  "./app-icon-167x167.png",
  "./app-icon-16x16.png",
  "./app-icon-180x180.png",
  "./app-icon-192x192.png",
  "./app-icon-256x256.png",
  "./app-icon-32x32.png",
  "./app-icon-384x384.png",
  "./app-icon-48x48.png",
  "./app-icon-512x512.png",
  "./app-icon-72x72.png",
  "./app-icon-96x96.png",
  "./app-icon-maskable-192x192.png",
  "./app-icon-maskable-512x512.png",
  "./challenge.png",
  "./favicon.ico",
  "./index.html",
  "./jpc-logo-favicon.png",
  "./jpc-logo.png",
  "./manifest.json",
  "./manifest.webmanifest",
  "./mulit-routing.png",
  "./offline.png",
  "./solution.png"
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);

  // Only handle same-origin requests. Let CDNs/maps/fonts use the network.
  if (url.origin !== self.location.origin) return;

  // App navigation fallback keeps the PWA opening even when refreshed offline.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then(response => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put('./index.html', copy));
          return response;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Cache-first for local assets, with network refresh when available.
  event.respondWith(
    caches.match(request).then(cached => {
      const fetchPromise = fetch(request).then(response => {
        if (response && response.status === 200) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
        }
        return response;
      }).catch(() => cached);
      return cached || fetchPromise;
    })
  );
});
