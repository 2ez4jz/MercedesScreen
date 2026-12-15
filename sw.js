// All routes and cache keys are local to the MercedesScreen project subpath.
const root = self.registration.scope;
const prefix = 'silver-christmas@' + root;
const version = prefix + 'v1';
const files = [
  './', 'night.css', 'scene.js', 'art.js', 'assets/fir.webp', 'assets/figure.webp',
  'assets/numerals.woff', 'assets/calendar.woff', 'assets/frost.svg'
].map(file => new URL(file, root).href);

self.addEventListener('install', event => {
  event.waitUntil(caches.open(version).then(cache =>
    cache.addAll(files.map(url => new Request(url, {cache:'reload'})))
  ).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(key => key.startsWith(prefix) && key !== version).map(key => caches.delete(key)))
  ).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  url.hash = url.search = '';
  const key = url.href===root+'index.html'?root:url.href;
  if (!files.includes(key)) return;
  event.respondWith(caches.open(version).then(async cache => {
    const copy = await cache.match(key);
    if (copy) return copy;
    return fetch(request);
  }));
});
