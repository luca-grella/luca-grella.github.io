// Tie tutorial service worker (/cravatta/): network first, cache as offline fallback (same pattern as /onepiece/sw.js).
// Bump CACHE on every release.
const CACHE = 'cravatta-v2';
const LIBS = ['https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap'];
const SHELL = ['./', './manifest.webmanifest', './icons/icon.svg', './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png',
  './lib/three.module.min.js', './lib/three.core.js'];
const SCOPE = new URL('./', location).href;
const CROSS = ['https://fonts.googleapis.com/', 'https://fonts.gstatic.com/'];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // one by one: a file that fails now is kept on its first view instead of failing the whole install
    await Promise.all([...SHELL, ...LIBS].map(u => fetch(new Request(u, { cache: 'reload', mode: 'cors' }))
      .then(res => res.ok && cache.put(u, res)).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('cravatta-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (!req.url.startsWith(SCOPE) && !CROSS.some(p => req.url.startsWith(p))) return;
  const page = req.mode === 'navigate';
  const cross = !req.url.startsWith(SCOPE);
  e.respondWith(fetch(cross ? new Request(req.url, { mode: 'cors' }) : req)
    .then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    })
    .catch(err => caches.match(req, { ignoreSearch: page })
      .then(hit => hit || (page ? caches.match('./') : undefined))
      .then(hit => hit || Promise.reject(err))));
});
