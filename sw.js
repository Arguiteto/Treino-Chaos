/* FOCO — service worker: funciona offline na academia.
   Ao publicar uma versão nova, mude o número de VERSAO. */
const VERSAO = 'foco-v1';
const ARQUIVOS = [
  './', './index.html', './manifest.webmanifest', './css/estilo.css',
  './js/boneco.js', './js/exercicios.js', './js/referencias.js', './js/programa.js', './js/app.js',
  './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSAO).then((c) => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSAO).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

// Responde do cache na hora e atualiza em segundo plano
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    caches.open(VERSAO).then(async (cache) => {
      const salvo = await cache.match(req, { ignoreSearch: true });
      const rede = fetch(req).then((r) => {
        if (r && r.ok) cache.put(req, r.clone());
        return r;
      }).catch(() => null);
      if (salvo) { e.waitUntil(rede); return salvo; }
      const r = await rede;
      if (r) return r;
      if (req.mode === 'navigate') return cache.match('./index.html');
      return new Response('', { status: 504 });
    })
  );
});
