const CACHE = 'hardees-audit-v14-history-email-photo';
const APP_FILES = ['./', './index.html', './questions.json', './manifest.webmanifest'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(APP_FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('hardees-audit-') && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  const isAppFile = url.pathname.endsWith('/index.html') || url.pathname.endsWith('/questions.json') || url.pathname.endsWith('/manifest.webmanifest') || url.pathname.endsWith('/');
  if (isAppFile) {
    event.respondWith(fetch(request).then(response => { if (response && response.ok) caches.open(CACHE).then(cache => cache.put(request, response.clone())); return response; }).catch(() => caches.match(request).then(hit => hit || caches.match('./index.html'))));
    return;
  }
  event.respondWith(caches.match(request).then(hit => hit || fetch(request).then(response => { if (response && response.ok) caches.open(CACHE).then(cache => cache.put(request, response.clone())); return response; })));
});
