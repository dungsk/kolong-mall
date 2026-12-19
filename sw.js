// Network first for our own files, the cached copy when offline.
// Google sign-in and Drive calls go to other origins and are not touched.
const CACHE = 'kolong-mall-v8';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'css/base.css', 'css/app.css',
  'js/app.js', 'js/config.js', 'js/core.js', 'js/ui.js', 'js/store.js', 'js/drive.js', 'js/shell.js', 'js/goods.js', 'js/wear.js', 'js/picture.js', 'js/stage.js', 'js/purse.js', 'js/shop.js', 'js/closet.js', 'js/bank.js',
  'real.html', 'css/real.css', 'js/real.js', 'js/bags.js', 'js/bag-draw.js',
  ...['main', 'main-hearts', 'front'].map(n => `sprites/${n}.webp`),
  'icon-180.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith(CACHE.replace(/\d+$/, '')) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith(fetch(e.request)
    .then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
