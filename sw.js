// stock-v53：導航不攔截，避免安裝後卡在啟動畫面
const CACHE = 'stock-v53';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './icon-180.png',
  './yakult_logo.png'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ASSETS).catch(() => {}))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  // 開頁交給瀏覽器。攔截導航會令部分平板安裝後一直停在公仔啟動畫面。
  if (req.mode === 'navigate') return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200 && (req.url.indexOf(self.location.origin) === 0)) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy).catch(() => {}));
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
