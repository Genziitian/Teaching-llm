// Offline reader shell only. Authenticated API responses stay on the network.
const shell = 'lesson-studio-reader-v2';
const files = ['reader.html', 'reader.js', 'device.js', 'pages.json', 'studio.css', 'practice.js', 'render.js'];
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(shell);
  await cache.addAll(files);
  await self.skipWaiting();
})()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== location.origin || !files.some(f => url.pathname === new URL(f, self.registration.scope).pathname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(shell);
    try {
      const res = await fetch(event.request);
      if (res.ok) await cache.put(url.pathname, res.clone());
      return res;
    } catch {
      return (await cache.match(url.pathname)) || Response.error();
    }
  })());
});
