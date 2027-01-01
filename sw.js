/* Rotule hors ligne : tous les fichiers sont gardés sur le téléphone, puis lus de là, réseau ou pas.
   VERSION est écrite par outils/hors_ligne.py. Une nouvelle version se télécharge en entier, puis prend la place tout de suite. */
const VERSION = "32fde06ac9";
const FICHIERS = ["./", "styles.css", "donnees.js", "moteur.js", "corps3d.js", "taches3d.js", "trois.js", "gestes.js", "jeu.js", "ecrans-jeu.js", "visite.js", "app.js", "manifest.webmanifest", "icones/icone-180.png", "icones/icone-192.png", "icones/icone-512.png"];
const CACHE = "rotule-" + VERSION;
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => { e.waitUntil(self.clients.claim().then(() => caches.keys()).then(l => Promise.all(l.filter(k => k.startsWith("rotule-") && k !== CACHE).map(k => caches.delete(k)))).then(() => { reveille(); })); });
/* Les pages ouvertes se rechargent elles-mêmes, au bon moment (voir la fin de app.js). Une page trop vieille pour savoir le faire ne répond pas : on la recharge. */
async function reveille() {
  for (const c of await self.clients.matchAll({ type: "window" })) { const m = new MessageChannel(), t = setTimeout(() => c.navigate(c.url).catch(() => {}), 1500); m.port1.onmessage = () => clearTimeout(t); c.postMessage("nouvelle version", [m.port2]); }
}
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => (await c.match(e.request.mode === "navigate" ? "./" : e.request, { ignoreSearch: true })) || fetch(e.request)));
});
