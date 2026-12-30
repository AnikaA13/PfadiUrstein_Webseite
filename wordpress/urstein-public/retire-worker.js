self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  await self.clients.claim();
  await Promise.all(['static-cache', 'runtime-cache'].map(name => caches.delete(name)));
  await self.registration.unregister();
})()));
