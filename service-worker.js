
const CACHE_NAME = 'localizafarma-v1';
const URLS_TO_CACHE = [
  '.',
  './index.html',
  './style.css',
  './app.js',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(URLS_TO_CACHE))
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(clients.claim());
});

self.addEventListener('fetch', event => {
  // strategy: try network first for API calls (Overpass/Nominatim), otherwise cache-first for app shell
  const url = new URL(event.request.url);
  if(url.hostname.includes('overpass-api.de') || url.hostname.includes('nominatim.openstreetmap.org')){
    event.respondWith(fetch(event.request).catch(()=> caches.match(event.request)));
    return;
  }
  event.respondWith(caches.match(event.request).then(resp => resp || fetch(event.request).then(r=>{
    return caches.open(CACHE_NAME).then(cache=>{ cache.put(event.request, r.clone()); return r; });
  })));
});
