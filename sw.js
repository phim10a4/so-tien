/* Service worker: cache giao diện để mở app khi không có mạng.
 * Có mạng  → luôn lấy bản mới nhất từ server (chờ tối đa NETWORK_TIMEOUT_MS), đồng thời cập nhật cache.
 * Mất mạng → dùng bản trong cache.
 * Khi sửa code: tăng VERSION (cùng giá trị với CONFIG.VERSION trong app.js). */
const VERSION = '1.0.2';
const CACHE = 'sotien-' + VERSION;
const NETWORK_TIMEOUT_MS = 4000;
const ASSETS = [
  './', './index.html', './app.js', './styles.css', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png',
];

self.addEventListener('install', (e) => {
  // cache: 'reload' → bỏ qua bộ nhớ đệm HTTP của trình duyệt, lấy file mới thật sự
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => Promise.all(ASSETS.map((u) => fetch(u, { cache: 'reload' }).then((res) => { if (res.ok) return c.put(u, res); }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('sotien-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return; // API Google: để trình duyệt tự xử lý

  const key = req.mode === 'navigate' ? './index.html' : req;
  e.respondWith(networkFirst(req, key));
});

async function networkFirst(req, key) {
  const cache = await caches.open(CACHE);
  const network = fetch(req, { cache: 'no-cache' }).then((res) => {
    if (res.ok) cache.put(key, res.clone());
    return res;
  });
  const timeout = new Promise((resolve) => setTimeout(resolve, NETWORK_TIMEOUT_MS));
  try {
    const res = await Promise.race([network, timeout]);
    if (res) return res;
  } catch { /* mất mạng */ }
  const cached = await cache.match(key);
  if (cached) return cached;
  return network; // chưa có cache: chờ mạng
}
