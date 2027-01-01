// Offline play. Written by build.py from src/sw.js.
// The page itself comes from the internet when that works, so updates arrive at once. Pictures and music never change
// under the same address, so they come from the phone.
const CACHE = 'first-freeze-c5f22ad7', ART = ["body.webp", "face-glad.webp", "face-happy.webp", "face-sad.webp", "face-shut.webp", "face-wow.webp", "flake.webp", "freeze.wasm", "given.webp", "grove.webp", "hat-1.webp", "hat-10.webp", "hat-11.webp", "hat-2.webp", "hat-3.webp", "hat-4.webp", "hat-5.webp", "hat-6.webp", "hat-7.webp", "hat-8.webp", "hat-9.webp", "hat3d-1.wasm", "hat3d-10.wasm", "hat3d-11.wasm", "hat3d-2.wasm", "hat3d-3.wasm", "hat3d-4.wasm", "hat3d-5.wasm", "hat3d-6.wasm", "hat3d-7.wasm", "hat3d-8.wasm", "hat3d-9.wasm", "light.webp", "lullaby.mp3", "night.mp3", "nostar.webp", "penguin.wasm", "piece.webp", "pond-depth.webp", "pond-ice.webp", "pond-water.webp", "props.wasm", "rock0.webp", "rock1.webp", "rock2.webp", "sfx.mp3", "star.webp", "title-0.webp", "title-1.webp", "title-10.webp", "title-2.webp", "title-3.webp", "title-4.webp", "title-5.webp", "title-6.webp", "title-7.webp", "title-8.webp", "title-9.webp", "waltz.mp3", "world-0.webp", "world-1.webp", "world-2.webp", "world-3.webp", "world-4.webp", "world-5.webp"].map(f => 'art/' + f + '?v=c5f22ad7');
const CORE = ['./', 'fredoka.woff2', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-mask.png'];
const BIG = f => /\.(mp3|wasm)/.test(f);
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await c.addAll([...CORE.map(f => new Request(f, {cache: 'reload'})), ...ART.filter(f => !BIG(f))]);
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  await self.clients.claim();
  for (const k of await caches.keys()) if (k.startsWith('first-freeze') && k !== CACHE) await caches.delete(k);
  const c = await caches.open(CACHE); // the film and the music, one after the other, without holding anything up
  for (const f of ART.filter(BIG)) if (!await c.match(f)) await c.add(f).catch(() => {});
})()));
self.addEventListener('fetch', e => {
  const q = e.request, home = q.mode === 'navigate';
  if (q.method !== 'GET' || !q.url.startsWith(self.registration.scope)) return;
  const key = home ? './' : q;
  const fresh = () => fetch(q, home ? {cache: 'no-cache'} : {}).then(async r => {
    if (r.status === 200) await (await caches.open(CACHE)).put(key, r.clone());
    return r;
  });
  e.respondWith((async () => {
    const saved = await (await caches.open(CACHE)).match(key);
    if (!saved) return fresh();
    if (!home) return saved;
    const slow = new Promise(r => setTimeout(r, 2500, saved)); // a very slow connection counts as offline
    const net = fresh().then(r => r.ok ? r : saved, () => saved); e.waitUntil(net);
    return Promise.race([net, slow]);
  })());
});
