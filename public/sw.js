const CACHE_NAME = 'nodus-desktop-v1';
const APP_ROOT = new URL('./', self.location.href).toString();

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      const shell = await fetch(APP_ROOT);
      if (!shell.ok) throw new Error('Could not cache the Nodus web shell');
      await cache.put(APP_ROOT, shell.clone());
      const html = await shell.text();
      const linkedAssets = [...html.matchAll(/(?:src|href)="([^"]+)"/g)]
        .map((match) => new URL(match[1], APP_ROOT).toString())
        .filter((url) => new URL(url).origin === self.location.origin && url !== APP_ROOT);
      await cache.addAll([
        ...linkedAssets,
        new URL('manifest.json', APP_ROOT).toString(),
        new URL('icons/nodus-192.png', APP_ROOT).toString(),
        new URL('icons/nodus-512.png', APP_ROOT).toString(),
      ]);
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith('nodus-desktop-') && key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || !url.href.startsWith(APP_ROOT)) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(async () => (await caches.match(request)) || (await caches.match(APP_ROOT))),
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      });
    }),
  );
});
