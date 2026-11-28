// Looscid's main-app worker deliberately avoids stale asset caching.
self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('message', (event) => {
  if (event.data === 'LOOSCID_SKIP_WAITING') self.skipWaiting();
});
