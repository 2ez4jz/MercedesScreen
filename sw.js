// Cache a complete, versioned set so that an old document never loads new artwork by accident.
const root = self.registration.scope;
const prefix = 'silver-christmas@' + root;
const version = prefix + 'cle2';
const files = [
  './', 'night.css?cle=2', 'scene.js?cle=2', 'art.js?cle=2',
  'assets/fir.webp', 'assets/figure.webp', 'assets/star.svg',
  'assets/numerals.woff', 'assets/calendar.woff'
].map(file => new URL(file, root).href);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(version).then(cache =>
    cache.addAll(files.map(url=>new Request(url,{cache:'reload'})))
  ).then(()=>self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(key=>key.startsWith(prefix) && key!==version).map(key=>caches.delete(key)))
  ).then(()=>self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.method!=='GET') return;
  const url = new URL(event.request.url);
  if (url.origin!==self.location.origin) return;
  const page = url.origin + url.pathname;
  if (page===root || page===root+'index.html') {
    event.respondWith((async()=>{
      const cache = await caches.open(version);
      const copy = await cache.match(root);
      // On a weak connection, a parked car can still reopen the complete scene.
      const update = fetch(event.request,{cache:'no-cache'}).then(response=>{
        if (response.ok) return response;
        return copy || response;
      }).catch(()=>copy||Response.error());
      if (!copy) return update;
      return Promise.race([update,new Promise(resolve=>setTimeout(()=>resolve(copy),1350))]);
    })());
  } else if (files.includes(url.href)) {
    event.respondWith(caches.open(version).then(async cache=>
      (await cache.match(url.href)) || fetch(event.request)
    ));
  }
});
