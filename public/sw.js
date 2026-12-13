// Cache only the public shell and Next's hashed assets. Never cache user data.
const prefix = 'seatmap-general:';
const name = prefix + 'next-v1';
const assets = [
  '/manifest.webmanifest',
  '/excel-v1.js',
  '/pretendard-v1.woff2',
  '/icon-180.png',
  '/icon-192.png',
  '/icon-512.png',
];
async function saveShell(response) {
  if (!response.ok || !response.headers.get('content-type')?.includes('text/html')) return;
  const html = await response.clone().text();
  const paths = new Set(
    Array.from(html.matchAll(/(?:href|src)="(\/_next\/static\/[^"]+)"/g), (m) =>
      m[1].replaceAll('&amp;', '&'),
    ),
  );
  const cache = await caches.open(name);
  await Promise.all(
    [...paths].map(async (path) => {
      if (!(await cache.match(path))) await cache.add(path);
    }),
  );
  await cache.put('/', response);
}
self.addEventListener('install', (e) =>
  e.waitUntil(
    (async () => {
      const cache = await caches.open(name);
      await cache.addAll(assets);
      await saveShell(await fetch('/', { cache: 'reload' }));
      await self.skipWaiting();
    })(),
  ),
);
self.addEventListener('activate', (e) =>
  e.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith(prefix) && key !== name) await caches.delete(key);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener('fetch', (e) => {
  const req = e.request,
    url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (req.mode === 'navigate' && url.pathname === '/') {
    const network = fetch(req);
    e.waitUntil(network.then((r) => saveShell(r.clone())).catch(() => {}));
    e.respondWith(network.catch(async () => (await caches.match('/')) || Response.error()));
  } else if (assets.includes(url.pathname) || url.pathname.startsWith('/_next/static/')) {
    e.respondWith(caches.match(req).then((r) => r || fetch(req)));
  }
});
