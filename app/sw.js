// Looscid main-app shell cache. Bump this version with app releases.
// Only CacheStorage is touched here. localStorage, IndexedDB and cookies (profile, keys, Rem, settings) are never read or changed by this worker.
const CACHE_NAME = 'looscid-main-shell-b200';
const APP_SCOPE = new URL(self.registration.scope);
const SHELL_URLS = [
    new URL('./', APP_SCOPE).href,
    new URL('./index.html', APP_SCOPE).href,
  ];

self.addEventListener('install', (event) => {
    // Take over right away instead of waiting for a tab to close or a button press.
    self.skipWaiting();
    event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_URLS)));
  });

self.addEventListener('activate', (event) => {
    event.waitUntil((async () => {
          const keys = await caches.keys();
          // Delete every cache that is not this version (any old shell cache, whatever its name).
          await Promise.all(keys
                                  .filter((key) => key !== CACHE_NAME)
                                  .map((key) => caches.delete(key)));
          await self.clients.claim();
        })());
  });

self.addEventListener('message', (event) => {
    if (event.data === 'LOOSCID_SKIP_WAITING') self.skipWaiting();
  });

self.addEventListener('fetch', (event) => {
    const request = event.request;
    if (request.method !== 'GET') return;
    const url = new URL(request.url);
    if (url.origin !== APP_SCOPE.origin || !url.pathname.startsWith(APP_SCOPE.pathname)) return;

                        event.respondWith((async () => {
                              const cache = await caches.open(CACHE_NAME);
                              try {
                                      const response = await fetch(request);
                                      if (response.ok) await cache.put(request, response.clone());
                                      return response;
                                    } catch (error) {
                                      const cached = await cache.match(request)
                                        || await cache.match(new URL('./index.html', APP_SCOPE).href);
                                      if (cached) return cached;
                                      throw error;
                              }
                            })());
  });
