const CACHE_NAME = 'clinicfinder-sa-https-v4';
// Relative paths so the PWA works under the GitHub Pages sub-path (Vite base "./").
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './images/hero-emergency-welcome.jpg',
  './images/app-icon-512.png',
];

const LOCAL_DEV_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const reqUrl = new URL(event.request.url);
  const isLocalDev = LOCAL_DEV_HOSTS.has(reqUrl.hostname);

  // Enforce HTTPS for all non-local network requests
  if (!isLocalDev && reqUrl.protocol !== 'https:') {
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && res.status === 200 && (reqUrl.origin === self.location.origin)) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
