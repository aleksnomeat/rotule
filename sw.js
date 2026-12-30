/* Rotule hors ligne : tous les fichiers sont gardés sur le téléphone, puis lus de là, réseau ou pas.
   VERSION est écrite par outils/hors_ligne.py. Une nouvelle version se télécharge en entier, et prend la place à la prochaine ouverture. */
const VERSION = "b989c72e6d";
const FICHIERS = ["./", "styles.css", "donnees.js", "moteur.js", "corps3d.js", "trois.js", "app.js", "manifest.webmanifest", "icones/icone-180.png", "icones/icone-192.png", "icones/icone-512.png"];
const CACHE = "rotule-" + VERSION;
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: "reload" }))))));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith("rotule-") && k !== CACHE).map(k => caches.delete(k))))));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => (await c.match(e.request.mode === "navigate" ? "./" : e.request, { ignoreSearch: true })) || fetch(e.request)));
});
