// Sistema escolar · Colegio San Nicolás — © Gustavo Aguero Ferrari MCC. Todos los derechos reservados.
// Service worker: permite instalar la página como app. Siempre busca la versión nueva en internet;
// solo usa la copia guardada si no hay conexión. Los datos (Supabase) nunca se guardan acá.
const CACHE = "sn-app-v16";
const BASE = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png", "logo-navidad.png", "logo-anio.png", "logo-patria.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;   // Supabase y librerías: directo a internet
  e.respondWith(
    fetch(req, { cache: "no-store" })   // siempre la versión nueva (ignora la copia de 10 min de GitHub)
      .then(res => { if (res.ok) { const copia = res.clone(); caches.open(CACHE).then(c => c.put(req, copia)); } return res; })
      .catch(() => caches.match(req).then(r => r || caches.match("index.html")))
  );
});
