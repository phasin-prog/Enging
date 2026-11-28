const CACHE_NAME = 'personal-english-v3';

const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icons/icon.svg',
  '/content/a1/lessons.json',
  '/content/a1/articles.json',
  '/content/a2/lessons.json',
  '/content/a2/articles.json',
  '/content/b1/lessons.json',
  '/content/b1/articles.json',
  '/content/b2/lessons.json',
  '/content/b2/articles.json',
  '/content/c1/lessons.json',
  '/content/c1/articles.json',
  '/content/c2/lessons.json',
  '/content/c2/articles.json',
  '/content/lexicon/matrices.json',
  '/content/lexicon/corpus_vocab.json',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  const isContentJson = url.pathname.includes('/content/') && url.pathname.endsWith('.json');

  // Network-first for content JSONs so translations & corpus updates always appear immediately
  if (isContentJson) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const fetchPromise = fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, clone);
            });
          }
          return response;
        })
        .catch(() => cached);

      return cached || fetchPromise;
    })
  );
});
