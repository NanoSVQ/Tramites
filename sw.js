/* Trámites — Service worker
 * Permite abrir la app sin cobertura e instalarla como aplicación (PWA).
 * Estrategia "red primero": si hay conexión siempre carga la última versión publicada.
 * Solo toca sus propias cachés y su propia carpeta: comparte dominio (nanosvq.github.io)
 * con Control vehicular, Check-list y Libro de incidencias.
 */
const PREFIJO = 'tramites-';
const CACHE = PREFIJO + 'v2';
const ARCHIVOS = ['./', './index.html', './styles.css', './config.js', './pdf.js', './app.js', './manifest.webmanifest', './logo.png',
  './pdf.min.mjs', './pdf.worker.min.mjs',
  './apple-touch-icon.png', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith(PREFIJO) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  const base = new URL('./', self.registration.scope).pathname;
  if (!url.pathname.startsWith(base)) return;

  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (url.pathname.endsWith('.mjs')) { // visor de PDF: grande y sin cambios, primero la copia guardada
      const fijo = await cache.match(req, { ignoreSearch: true });
      if (fijo) return fijo;
    }
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 5000);
      const res = await fetch(url.href, { signal: ctrl.signal, cache: 'no-store', credentials: 'same-origin' });
      clearTimeout(t);
      if (res && res.ok) cache.put(req, res.clone());
      return res;
    } catch (err) {
      const hit = (await cache.match(req, { ignoreSearch: true })) ||
        (req.mode === 'navigate' ? await cache.match('./index.html') : null);
      if (hit) return hit;
      throw err;
    }
  })());
});
