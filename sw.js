// Service worker de los formularios publicados (solo se usa desde la dirección web, no desde el archivo).
// Primero pide la versión nueva a internet; si no hay señal, usa la última guardada.
// Lo escrito (localStorage) y las fotos (IndexedDB) NO están acá: el service worker no los toca.
// VERSION la cambia herramientas/publicar-formularios.py en cada publicación.
const VERSION = "3b17f59593";
const CACHE = "cargas-" + VERSION;
const ARCHIVOS = ["./", "cargar-trabajo.html", "gastos-dia.html", "manifest.webmanifest", "icono-192.png", "icono-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith("cargas-") && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req, { cache: "no-cache" })
      .then(r => {
        if (r.ok) { const copia = r.clone(); caches.open(CACHE).then(c => c.put(req, copia)); }
        return r;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match("cargar-trabajo.html")))
  );
});
