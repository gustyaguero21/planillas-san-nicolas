// Sistema escolar · Colegio San Nicolás — © Gustavo Aguero Ferrari MCC. Todos los derechos reservados.
// Service worker: permite instalar la página como app. Siempre busca la versión nueva en internet;
// solo usa la copia guardada si no hay conexión. Los datos (Supabase) nunca se guardan acá.
const CACHE = "sn-app-v51";
const BASE = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "icon-maskable-512-v2.png", "apple-touch-icon.png", "logo-navidad.png", "logo-anio.png", "logo-patria.png", "badge-96.png", "jakarta.woff2", "fraunces.woff2", "crumb-logo.png"];

self.addEventListener("install", e => {
  // De a un archivo: si falta alguno (por ejemplo badge-96.png), los demás igual se guardan y la app abre sin internet
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(BASE.map(u => c.add(new Request(u, { cache: "no-cache" }))))));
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
      .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || (req.mode === "navigate" ? caches.match("index.html") : Response.error())))
  );
});

// Avisos al celular (Web Push): llegan aunque la app esté cerrada
self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { title: "Colegio San Nicolás", body: e.data?.text() || "" }; }
  e.waitUntil(self.registration.showNotification(d.title || "Colegio San Nicolás", {
    body: d.body || "", icon: "icon-192.png", badge: "badge-96.png", tag: "aviso-" + (d.id || Date.now()),
    data: { url: "./?avisos=1" }
  }));
});

// Al tocar el aviso: abre la app (o la trae al frente) con la campanita abierta
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const destino = new URL(e.notification.data?.url || "./", self.location.href).href;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(cs => {
    for (const c of cs) if (c.url.startsWith(self.registration.scope)) return c.navigate(destino).then(w => (w || c).focus()).catch(() => c.focus());
    return self.clients.openWindow(destino);
  }));
});
