const CACHE_NAME = 'predicacion-offline-v1';
const ARCHIVOS_BASE = [
  './',
  './index.html',
  './asignacion.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './icono-app.png',
  './icono-asignacion.png',
  './mercados-favicon-64.png',
  './mercados-icon-192.png',
  './mercados-icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      for (const archivo of ARCHIVOS_BASE) {
        try {
          const resp = await fetch(archivo, { cache: 'reload' });
          if (resp.ok) await cache.put(archivo, resp);
        } catch (err) {}
      }
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((nombres) =>
      Promise.all(
        nombres
          .filter((n) => n !== CACHE_NAME)
          .map((n) => caches.delete(n))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then((enCache) => {
      if (enCache) return enCache;
      return fetch(event.request)
        .then((respuesta) => {
          if (respuesta && respuesta.ok) {
            const copia = respuesta.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copia));
          }
          return respuesta;
        })
        .catch(() => {
          if (event.request.mode === 'navigate') {
            return caches.match('./index.html', { ignoreSearch: true });
          }
        });
    })
  );
});
