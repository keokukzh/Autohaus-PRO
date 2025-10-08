const CACHE_NAME = 'autohandel-pro-cache-v2';
const URLS_TO_CACHE = [
  '/',
  '/index.html',
  '/index.tsx',
  '/App.tsx',
  '/Dashboard.tsx',
  '/PriceCheck.tsx',
  '/VehiclePurchase.tsx',
  // Add other critical components and assets here.
  // The fetch event will cache other assets dynamically.
];

// Install event: cache the app shell
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        return cache.addAll(URLS_TO_CACHE).catch(err => {
          console.error('Failed to cache initial assets:', err);
        });
      })
  );
});

// Activate event: clean up old caches
self.addEventListener('activate', (event) => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// Fetch event: serve from cache or network (Cache-First strategy)
self.addEventListener('fetch', (event) => {
  // We only want to cache GET requests.
  if (event.request.method !== 'GET') {
    return;
  }

  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Cache hit - return response
        if (response) {
          return response;
        }

        // Not in cache - fetch from network, then cache and return
        return fetch(event.request).then(
          (response) => {
            // Check if we received a valid response, especially for external resources
            if (!response || response.status !== 200) {
              return response;
            }
            
            // We don't cache non-basic types (like opaque responses from CDNs without CORS)
            // as we can't inspect them.
            if (response.type !== 'basic') {
                 return response;
            }

            // IMPORTANT: Clone the response. A response is a stream
            // and because we want the browser to consume the response
            // as well as the cache consuming the response, we need
            // to clone it so we have two streams.
            const responseToCache = response.clone();

            caches.open(CACHE_NAME)
              .then((cache) => {
                cache.put(event.request, responseToCache);
              });

            return response;
          }
        ).catch(err => {
            // Network request failed, let the browser handle the error.
            // You could return a specific offline page here if you had one cached.
            // e.g., return caches.match('/offline.html');
        });
      })
  );
});