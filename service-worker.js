const CACHE_NAME = 'gamebox-shell-v10';
const CORE_FILES = [
  './', './index.html', './home.css?v=20261221-review2', './home.js?v=20261221-fix5', './mini-games.js?v=20261221restore2', './partner-catalog.js?v=20261221restore1',
  './install-app.js',
  './site.webmanifest', './assets/gamebox-icon.svg', './assets/gamebox-icon-192.png', './assets/gamebox-icon-512.png'
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(CORE_FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('gamebox-shell-') && key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(async () => {
      const home = await caches.match('./index.html');
      if (!home) return Response.error();
      const homePath = new URL('./', self.registration.scope).pathname;
      return url.pathname === homePath ? home : Response.redirect(self.registration.scope, 302);
    }));
    return;
  }
  event.respondWith(caches.match(request).then(cached => cached || fetch(request)));
});
