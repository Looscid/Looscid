// Looscid main-app shell cache. Bump this version with app releases.
const CACHE_NAME = 'looscid-main-shell-7.54-pwa2';
const APP_SCOPE = new URL(self.registration.scope);
const SHELL_URLS = [
    new URL('./', APP_SCOPE).href,
    new URL('./index.html', APP_SCOPE).href,
  ];

self.addEventListener('install', (event) => {
    event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_URLS)));
  });

self.addEventListener('activate', (event) => {
    event.waitUntil((async () => {
          const keys = await caches.keys();
          await Promise.all(keys
                                  .filter((key) => key.startsWith('looscid-main-shell-') && key !== CACHE_NAME)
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
