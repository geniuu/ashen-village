/* 灰燼村 Service Worker：讓重複開啟更快，也能「加到主畫面」當 App 使用
   - 圖片、assets.js（帶內容雜湊版本號）、封面：先用快取，沒有才下載（cache-first）
   - index.html、version.json、net.js 等程式：一律先抓最新版，離線時才用快取（network-first），
     所以改版後重新整理就會拿到新版本 */
const STATIC = 'av-static-v1', PAGES = 'av-pages-v1';
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== STATIC && k !== PAGES) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  const p = url.pathname;
  const isStatic = /\/img\//.test(p) || /assets\.js$/.test(p) || /cover\.jpg$/.test(p) || /\.webmanifest$/.test(p);
  if (isStatic) {
    e.respondWith(caches.open(STATIC).then(async c => {
      const hit = await c.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) c.put(req, res.clone());
      return res;
    }));
  } else {
    e.respondWith(fetch(req).then(res => {
      if (res.ok) { const cp = res.clone(); caches.open(PAGES).then(c => c.put(req, cp)); }
      return res;
    }).catch(() => caches.match(req)));
  }
});
