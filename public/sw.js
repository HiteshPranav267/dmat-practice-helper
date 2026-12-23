// Lets the app open without a connection. Online, files always come from the network first.
// tests/endless.test.js checks that this list matches the files in public/.
const FILES = [
  './', 'index.html', 'style.css', 'app.js', 'endless.js', 'ladder.js', 'render.js', 'score.js', 'store.js', 'ui.js',
  'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
  'gen/index.js', 'gen/rng.js', 'gen/figures.js', 'gen/figure-rules.js', 'gen/solve-figures.js',
  'gen/equations.js', 'gen/equations-extreme.js', 'gen/solve-equations.js',
  'gen/latin.js', 'gen/solve-latin.js', 'gen/explain-latin.js',
  'gen/general/index.js', 'gen/general/markup.js', 'gen/general/maths.js', 'gen/general/functions.js',
  'gen/general/probability.js', 'gen/general/computers.js', 'gen/general/science.js', 'gen/general/physics.js',
  'gen/general/nature.js', 'gen/general/technology.js', 'gen/general/society.js', 'gen/general/business.js',
  'gen/general/economics.js', 'gen/general/people.js',
];
const CACHE = 'dmat-files-1';

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))));
});

self.addEventListener('activate', (e) => {
  // Other projects on the same address have their own caches, so only touch ours.
  e.waitUntil(caches.keys()
    .then((names) => Promise.all(names.filter((n) => n.startsWith('dmat-files-') && n !== CACHE).map((n) => caches.delete(n))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.includes('/api/')) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(e.request);
      if (response.ok) e.waitUntil(cache.put(url.origin + url.pathname, response.clone()));
      return response;
    } catch (error) {
      const saved = await cache.match(e.request, { ignoreSearch: true });
      if (saved) return saved;
      throw error;
    }
  })());
});
