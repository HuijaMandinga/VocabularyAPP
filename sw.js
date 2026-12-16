const C = 'vocabulario-v6';
// La app y todo el contenido de práctica se guardan al instalar, para poder usarla sin conexión.
// Al añadir un paquete nuevo de ejercicios, sumalo también a esta lista.
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './oup-logo.png', './i18n.js'];
const CONTENT = ['ejercicios-b2.md', 'ejercicios-b2-extra.md', 'frases-traduccion.md', 'ejercicios-b2-3.md', 'condicionales-b2.md', 'ejercicios-b2-4.md',
  'unidades-b2-2.md', 'unidades-b2-1.md', 'ejercicios-c1.md', 'ejercicios-b2-5.md', 'ejercicios-c1-2.md', 'ejercicios-c1-3.md', 'unidades-b2-2-b.md',
  'vocabulario-b2-2.md', 'verbos-b2-2.md', 'examen-1A-4A-1.md', 'repaso-b1.md', 'so-such-3A.md', 'lecciones-b2-2.md', 'tarjetas-1A.md'].map(f => './' + f);

// Cada archivo por separado: si uno falla, los demás se guardan igual.
const store = (c, list) => Promise.allSettled(list.map(u => fetch(u, { cache: 'no-cache' }).then(r => r.ok ? c.put(u, r) : null)));

self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(ASSETS).then(() => store(c, CONTENT))));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))));
  self.clients.claim();
});

// La página pide refrescar la copia guardada (al abrir la app con conexión).
self.addEventListener('message', e => {
  if (e.data === 'refresh') e.waitUntil(caches.open(C).then(c => store(c, ASSETS.concat(CONTENT))));
});

// Red primero y sin caché HTTP (así una versión nueva subida a GitHub se ve al momento);
// la copia guardada solo se usa si no hay conexión.
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(
    fetch(new Request(e.request.url, { cache: 'no-cache', credentials: 'same-origin' })).then(r => {
      if (r.ok && !u.search) { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('./index.html') : Response.error())))
  );
});
