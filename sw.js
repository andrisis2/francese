// Service worker: l'app funziona anche senza rete.
// I file dell'app: prima la rete (così gli aggiornamenti arrivano subito); se non
// risponde in fretta, la copia in cache. Immagini e caratteri: prima la cache.
// Il dominio andrisis2.github.io è condiviso con altre app: si toccano SOLO le
// cache che iniziano con «francese-».
const CACHE = "francese-v16";
const FILE = ["./", "./index.html", "./app.css", "./disegni.js", "./giro.js", "./base.js", "./sessioni.js", "./spiega.js", "./pratica.js", "./teoria.js",
  "./tutor.js", "./app.js", "./corso.json", "./dati.json", "./manifest.json", "./icons/eiffel-192.png", "./icons/eiffel-512.png", "./icons/eiffel-maskable-512.png", "./icons/eiffel-apple-180.png", "./splash.jpg", "./chloe.jpg",
  "./fonts/inter.woff2", "./fonts/playfair-700.woff2", "./fonts/playfair-800.woff2", "./fonts/playfair-500i.woff2"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(FILE.map(u => new Request(u, { cache: "reload" }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(k => Promise.all(k.filter(x => x.startsWith("francese-") && x !== CACHE).map(x => caches.delete(x))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  const dallaCache = () => caches.open(CACHE).then(c =>
    c.match(req, { ignoreSearch: true }).then(r => r || (req.mode === "navigate" ? c.match("./index.html") : undefined)));

  if (/\.(png|jpg|woff2)$/.test(url.pathname)) {
    e.respondWith(dallaCache().then(r => r || fetch(req)));
    return;
  }
  const rete = fetch(req, { cache: "no-cache" }).then(r => {
    if (r.ok && !r.redirected) {
      const copia = r.clone();
      url.search = "";
      e.waitUntil(caches.open(CACHE).then(c => c.put(url.toString(), copia)));
    }
    return r;
  });
  e.waitUntil(rete.catch(() => {}));
  e.respondWith(new Promise(risolvi => {
    const ripiega = () => dallaCache().then(r => { if (r) risolvi(r); });
    const t = setTimeout(ripiega, 3000);
    rete.then(r => { clearTimeout(t); risolvi(r); },
      () => { clearTimeout(t); dallaCache().then(r => risolvi(r || Response.error())); });
  }));
});
