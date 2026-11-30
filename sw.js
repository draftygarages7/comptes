/* Comptes du foyer : fonctionnement hors ligne et réception des fichiers partagés.
   Les comptes ne passent jamais par ce fichier : ils restent dans le stockage du téléphone. */
const VERSION = "1.3";
const CACHE = "cf-app-" + VERSION;
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", e => {
  // cache: "reload" : toujours prendre les fichiers neufs sur le serveur, jamais une copie gardée par le navigateur.
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: "reload" })))));
});
self.addEventListener("message", e => { if (e.data === "skipWaiting") self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith("cf-app-") && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  // Fichier partagé vers l'application (WhatsApp, Gmail…) : on le dépose pour la page, qui le fusionne.
  if (e.request.method === "POST" && url.pathname.endsWith("/recevoir")) {
    e.respondWith((async () => {
      try {
        const form = await e.request.formData();
        const f = form.getAll("fichier").find(x => x && typeof x.text === "function");
        if (f) { const box = await caches.open("cf-inbox"); await box.put("inbox", new Response(await f.text())); }
      } catch (err) {}
      return Response.redirect(new URL("./?recu=1", self.registration.scope).href, 303);
    })());
    return;
  }
  if (e.request.method !== "GET") return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(e.request, { ignoreSearch: e.request.mode === "navigate" });
    if (hit) return hit;
    try { return await fetch(e.request); }
    catch (err) { return (await cache.match("./index.html")) || Response.error(); }
  })());
});
