const V = 'tablero-v91';
const FILES = ['./', 'index.html', 'app.js', 'notas-parse.js', 'salud-datos.js', 'salud-figura.js', 'salud-vista.js', 'proyectos.js', 'inicio.js', 'citas-otros.js', 'esperando.js', 'aprobar.js', 'rediseno.css', 'diseno.css', 'nuevo.js', 'config.js', 'supabase.js', 'manifest.json', 'icon.svg', 'icon-192.png'];
// Los archivos comunes (../shared) se guardan aparte y sin romper la instalación si faltan: la app trae valores de respaldo.
const COMUNES = ['../shared/tokens.css', '../shared/componentes.css'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES).then(() => Promise.all(COMUNES.map(f => c.add(f).catch(() => { })))))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x))))); self.clients.claim(); });
// Siempre intenta la red primero (para que una versión nueva se vea sola); sin internet usa lo guardado.
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request)));
});
