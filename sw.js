// Guarda só os arquivos do app. Dados do Supabase (outro domínio) nunca entram no cache.
const CACHE = 'escala-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const c of await caches.keys()) if (c.startsWith('escala-') && c !== CACHE) await caches.delete(c);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith((async () => {
    try {
      const resp = await fetch(r);
      if (resp.ok) { const copia = resp.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(r, copia))); }
      return resp;
    } catch { return (await caches.match(r)) || Response.error(); }
  })());
});
