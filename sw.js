/* Apre sempre la copia salvata sul telefono (subito, anche senza internet).
   Se c'è internet scarica in silenzio la versione nuova: si vede alla prossima apertura. */
const CACHE = "ricette-e-spesa";
const FILE = ["./", "stile.css", "ricette.js", "app.js", "manifest.webmanifest",
  "icone/icona-180.png", "icone/icona-192.png", "icone/icona-512.png", "icone/icona-piena-512.png"];

async function scarica() {
  const risposte = await Promise.all(FILE.map((f) => fetch(f, { cache: "no-cache" })));
  if (risposte.some((r) => !r.ok || r.redirected)) throw new Error("download incompleto");
  const cache = await caches.open(CACHE);
  await Promise.all(risposte.map((r, i) => cache.put(FILE[i], r)));
}

self.addEventListener("install", (e) => e.waitUntil(scarica().then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  const pagina = e.request.mode === "navigate";
  if (pagina) e.waitUntil(scarica().catch(() => {}));
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    return (await cache.match(pagina ? "./" : e.request, { ignoreSearch: true })) || fetch(e.request);
  })());
});
