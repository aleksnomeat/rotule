/* Rotule, les écrans. Le moteur (moteur.js) décide, ici on affiche. */
"use strict";
const X = window.Moteur, D = X.D, CLE = "rotule.v1";
const $ = s => document.querySelector(s), app = $("#app");
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]).replace(/ ([:;?!»])/g, "\u00a0$1").replace(/« /g, "«\u00a0");
const auj = () => X.jourDe(new Date());

/* ---------- Mémoire du téléphone ---------- */
let E = lire();
/* Un état gardé par une ancienne version, ou venu d'un fichier : on complète ce qui manque, on jette une séance qu'on ne sait plus jouer. */
function complete(x) { const e = { ...X.etatNeuf(), corrige: 0, ...x }; for (const k of ["seance", "pause"]) if (!X.seanceValide(e[k])) e[k] = null; return X.uneVerite(e); }
function lire() { try { const x = JSON.parse(localStorage.getItem(CLE)); if (X.etatValide(x)) return complete(x); } catch (_) {} return X.etatNeuf(); }
let prevenu = false;   // une seule alerte par ouverture, pas une par réponse
function garde() { try { localStorage.setItem(CLE, JSON.stringify(E)); } catch (_) { if (!prevenu) { prevenu = true; alert("Ton téléphone n'a plus de place : tes progrès ne sont pas gardés. Va dans Réglages et sauvegarde."); } } }
const nettoie = () => { const j = auj(); for (const k of Object.keys(E.jours)) if (+k < j - 60) delete E.jours[k]; };

/* ---------- Icônes et son ---------- */
const ic = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const I = { jouer: ic('<path d="M7.500 7.500h9a5 5 0 015 5.200c0 2.800-1.100 4.600-2.700 4.600-1.300 0-2-1.100-2.800-2.600H8c-.8 1.500-1.500 2.600-2.800 2.600-1.600 0-2.700-1.800-2.700-4.600a5 5 0 015-5.200zM8 10v3.200M6.400 11.600h3.200M15.800 11.600h.2"/>'), mystere: ic('<circle cx="12" cy="12" r="9.200"/><path d="M9.300 9.600a2.800 2.800 0 115 1.700c-.9.9-2.300 1.300-2.300 2.700M12 17.200v.1"/>'), chrono: ic('<circle cx="12" cy="13.600" r="7.600"/><path d="M12 9.500v4.100l2.600 1.900M9.500 2.500h5M12 2.500V6"/>'), defi: ic('<path d="M13.200 2.500L5.500 13.500H11L10 21.500l8.200-11.500h-5.700z"/>'), cube: ic('<path d="M12 2.800l8 4.600v9.200l-8 4.600-8-4.600V7.400zM4 7.400l8 4.600 8-4.600M12 12v9.200"/>'), cartes: ic('<rect x="8.500" y="2.800" width="11" height="15" rx="2.200"/><path d="M5 6.800v12a2.400 2.400 0 002.400 2.400h8"/>'), cible: ic('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.600"/><path d="M12 1.500v4M12 18.500v4M1.500 12h4M18.500 12h4"/>'), loupe: ic('<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21"/>'), vie: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21C5.500 16.500 2.500 13 2.500 8.900A5.200 5.200 0 0112 6a5.200 5.200 0 019.500 2.900C21.500 13 18.500 16.500 12 21z"/></svg>', partage: ic('<path d="M12 3.500v11M8 7l4-4 4 4M7 10.500H5.500v9.500h13v-9.500H17"/>'), poser: ic('<rect x="6" y="2.500" width="12" height="19" rx="3"/><path d="M12 7.500v7M8.800 11.500L12 14.700l3.200-3.200"/>'), soin: ic('<path d="M9 3.500h6V9h5.500v6H15v5.500H9V15H3.500V9H9z"/>'), levier: ic('<path d="M3 13.500L21 8.500M12 11.500l-4 8.500h8z"/>'), nerf: ic('<path d="M12 2.500v19M12 8.500C12 13 6.500 11.500 6.500 16.500V20M12 8.500c0 4.500 5.500 3 5.500 8V20"/>'), retour: ic('<path d="M15 5l-7 7 7 7"/>'), x: ic('<path d="M6 6l12 12M18 6L6 18"/>'), ok: ic('<path d="M5 13l4.5 4.5L19 7"/>'), reglages: ic('<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/>'), chemin: ic('<circle cx="6" cy="19" r="2.4"/><circle cx="18" cy="5" r="2.4"/><path d="M8.4 19H15a3.5 3.5 0 000-7H9a3.5 3.5 0 010-7h6.4"/>'), flamme: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.6 1.8c.5 3.4-1 5-2.6 6.9C8.300 10.600 6.500 12.600 6.500 15.700a5.900 5.900 0 0 0 11.800.1c0-2.500-1.100-4.300-2.300-5.900-.3 1.300-.9 2.200-1.900 2.800.5-3.700.2-7.700-1.500-10.900z"/></svg>', livre: ic('<path d="M12 6.500C10 5 7 4.500 3.500 4.800v13.400c3.500-.3 6.500.2 8.500 1.700 2-1.500 5-2 8.500-1.700V4.800C17 4.500 14 5 12 6.500zM12 6.500v13.400"/>'), boucle: ic('<path d="M4 12a8 8 0 0113.700-5.600L20 8.500M20 4v4.500h-4.500M20 12a8 8 0 01-13.700 5.600L4 15.500M4 20v-4.500h4.500"/>'), silhouette: ic('<circle cx="12" cy="4.600" r="2.200"/><path d="M5 9.500h14M12 9.500v5.500M12 15l-3.500 6M12 15l3.500 6"/>'), haltere: ic('<path d="M7 7v10M17 7v10M3.800 9.500v5M20.200 9.500v5M7 12h10"/>'), coeur: ic('<path d="M12 20C6.500 16 3.500 12.800 3.500 9.200A4.300 4.300 0 0112 7.600a4.300 4.300 0 018.500 1.600C20.500 12.800 17.500 16 12 20z"/>'), alerte: ic('<circle cx="12" cy="13" r="7.500"/><path d="M12 9v4l2.500 2M9.500 2.500h5"/>'), va: ic('<path d="M9 5l7 7-7 7"/>'), cadenas: ic('<rect x="6" y="11" width="12" height="9" rx="2"/><path d="M8.5 11V8a3.5 3.5 0 017 0v3"/>') };
/* Le son sur iPhone : ta musique continue, le bouton silencieux coupe nos sons. Un appel ou l'écran verrouillé peut bloquer le son : on le relance au toucher suivant, et s'il reste bloqué on le refait à neuf. */
let audio; try { if (navigator.audioSession) navigator.audioSession.type = "ambient"; } catch (_) {}
function son(notes, fort = 1) {
  if (!E.reglages.son) return;
  try {
    if (!audio || audio.state === "closed") audio = new (window.AudioContext || window.webkitAudioContext)();
    const a = audio, t0 = a.currentTime; a.resume()?.catch?.(() => {});
    const lame = (f, t, v, dure) => { const o = a.createOscillator(), g = a.createGain(), d = a.currentTime + t; o.type = "sine"; o.frequency.value = f; g.gain.setValueAtTime(0, d); g.gain.linearRampToValueAtTime(v, d + .009); g.gain.exponentialRampToValueAtTime(.0008, d + dure); o.connect(g).connect(a.destination); o.start(d); o.stop(d + dure + .02); };
    notes.forEach(([f, t]) => { lame(f, t, .16 * fort, .26); if (f < 1100) lame(f * 4, t, .028 * fort, .07); });   // comme une lame de bois : la note, et un petit éclat tout en haut qui s'éteint vite
    setTimeout(() => { if (a === audio && (a.state !== "running" || a.currentTime === t0)) { audio = null; a.close?.()?.catch?.(() => {}); } }, 600);
  } catch (_) { audio = null; }
}
const SON_OK = [[660, 0], [990, .09]], SON_FIN = [[523, 0], [659, .1], [784, .2], [1047, .3]];
/* Un petit coup dans la main quand c'est juste. L'iPhone ne laisse pas une page vibrer, mais un interrupteur qui bascule se sent : on en bascule un, caché. */
const tac = () => { try { if (navigator.vibrate) return void navigator.vibrate(12); if (!IPHONE) return; const l = document.createElement("label"); l.style.display = "none"; l.innerHTML = '<input type="checkbox" switch>'; document.head.append(l); l.click(); l.remove(); } catch (_) {} };
/* Des kilos qui montent : ronds en route, le vrai chiffre à l'arrivée. Une décimale sur deux faisait sauter le nombre. */
const ronds = (a, b) => x => x === b ? b : Math.max(a, Math.floor(x));
/* Un nombre qui monte sous les yeux. dit : comment il s'écrit. Il ne se fait pas lire à chaque pas. */
function compte(el, a, b, dit = x => Math.round(x), ms = 620, attend = 0) {
  if (!el || a === b || calme()) return; el.setAttribute("aria-live", "off"); const t0 = performance.now() + attend;
  const pas = t => { if (!el.isConnected) return; const k = Math.min(1, Math.max(0, (t - t0) / ms)); el.textContent = dit(k < 1 ? a + (b - a) * (1 - (1 - k) ** 3) : b); if (k < 1) requestAnimationFrame(pas); }; pas(performance.now());
}

/* ---------- Dessins ---------- */
const pilule = p => p ? `<span class="plan ${{ "3 plans": "trois-plans", "En biais": "biais" }[p] || p.toLowerCase()}">${p}</span>` : "";
const traits = ids => ids.map(i => D.traits[i]).join("");
/* Le bonhomme qui fait l'exo. bouge = avec les articulations en violet (jamais pendant la question). */
function geste(id, bouge) { const x = X.EXO[id], m = x.me; return Gestes.svg(id, { bouge: bouge ? [...(m.c || []), ...(m.s || []), ...(m.e ? [m.e] : m.d ? ["tronc.rotation"] : [])] : [], fige: matchMedia("(prefers-reduced-motion: reduce)").matches, aria: `Le geste : ${esc(x.nom)}` }); }
/* Mécanique : le bonhomme cadré sur l'articulation. levier = avec le bras de levier en violet (fiche et correction, jamais avant la réponse). */
function poseDur(x, o) { const u = X.DUR[x]; return Gestes.svg(x, { j: u.j, p: u.p, fige: matchMedia("(prefers-reduced-motion: reduce)").matches, aria: `${esc(X.EXO[x].nom)}${o.levier ? ", avec le bras de levier" : ""}`, ...o }); }
function serre(v) {   // cadre serré sur ce qu'il y a à voir
  const [x, y, w, h] = v.cadre; return v.r === "genou" ? [x + 2, y + 1, 106, 262] : v.r === "hanche" ? [x, y, 118, h] : [x, y, w, h];
}
const SANS_MAIN = ["genou", "hanche"];   // là, un cadre intérieur cache la main, à droite
function dessin(d) {   // en 3D quand le téléphone sait faire et que le modèle a ce muscle, sinon le dessin
  let { vue, mode, n, points, zoom, os, figure } = d;
  if (d.phys) return schema(d);
  if (mode === "pose" || mode === "attache") return window.Trois?.html({ mode, n, cache: d.cache }, mode === "pose" ? `${esc(X.maj(X.leMuscle(n)))}, posé sur ceux qui sont dessous, en 3D` : d.cache ? `${esc(X.maj(X.leMuscle(n)))} sur ses os, en 3D` : `Là où s'attache ${esc(X.leMuscle(n))}, en 3D`) || dessin({ vue: D.vues.find(v => v.m.includes(n)).id, mode: "montre", n });
  if (d.pose) return poseDur(d.pose, d.lignes ? { pose: d.i, lignes: d.lignes } : { levier: true });
  if (d.geste) return geste(d.geste, d.bouge);
  if (d.duo) return `<div class="duo">${geste(d.duo, true)}${dessin({ mode: "exo", x: d.duo })}</div>`;
  if (mode === "exo") { const x = d.l ? { b: d.l, t: [] } : X.EXO[d.x], t3 = window.Trois?.html(d.l ? { mode, l: d.l, seuls: true } : { mode, x: d.x, seuls: d.seuls }, d.l ? "Ces muscles, de face et de dos" : "Les muscles de l'exo, de face et de dos"); return t3 || corps(k => x.b.includes(k) || !d.seuls && (x.a || []).includes(k) ? 1 : !d.seuls && x.t.includes(k) ? .35 : 0); }
  if (X.ART[os]) return window.Trois?.html({ mode, os }, `${esc(X.NOM_REGION[X.ART[os].region])} en 3D`) || "";   // sans la 3D, la question se pose avec des mots
  if (figure !== undefined) { const f = D.figures[figure]; return `<svg class="dessin" viewBox="${f.cadre.join(" ")}" role="img" aria-label="Un corps qui bouge dans un plan">${f.s}</svg>`; }
  const v = X.VUE[vue], t3 = window.Trois?.html({ vue, mode, n, os }, `${esc(X.NOM_REGION[v.r])} en 3D`); if (t3) return t3;
  const g = v.g.map(([k, s]) => k === "os" ? traits(s) : k === "tendon" ? (mode === "point" ? "" : `<g class="${mode === "montre" ? "voile" : ""}">${s}</g>`) : mode === "point" ? "" : `<g data-n="${k}" class="${mode === "montre" && k !== n ? "voile" : ""}">${s}</g>`).join("");
  zoom = zoom || (os && X.OS[os].zoom); const k = (zoom ? zoom / 175 : 1) * ((points || []).length > 2 ? .6 : 1), haut = zoom ? 200 : 0;
  const p = (points || []).map(([a, b]) => `<g class="point"><circle cx="${a}" cy="${b}" r="${8 * k}" fill="#4A2568" fill-opacity=".22" stroke="#4A2568" stroke-width="${1.6 * k}"/><circle cx="${a}" cy="${b}" r="${2.6 * k}" fill="#4A2568"/></g>`).join("");
  const cadre = points ? zoomPoint(v, points, zoom) : serre(v);
  return `<svg class="dessin" viewBox="${cadre.join(" ")}" role="img" aria-label="${esc(X.NOM_REGION[v.r])}, vue ${esc(v.nom.toLowerCase())}">${SANS_MAIN.includes(v.r) ? `<svg x="${cadre[0] - 200}" y="${cadre[1] - haut}" width="${cadre[2] + 200}" height="${cadre[3] + 2 * haut}" viewBox="${cadre[0] - 200} ${cadre[1] - haut} ${cadre[2] + 200} ${cadre[3] + 2 * haut}">${g}${p}</svg>` : g + p}</svg>`;
}
function zoomPoint(v, pts, zoom) {
  if (zoom) { const m = i => { const l = pts.map(p => p[i]); return (Math.min(...l) + Math.max(...l)) / 2; }; let x = m(0) - zoom * .4; if (SANS_MAIN.includes(v.r)) x = Math.min(x, 102 - zoom * .8); return [x, m(1) - zoom / 2, zoom * .8, zoom]; }
  const c = serre(v), y = pts.reduce((s, p) => s + p[1], 0) / pts.length, h = 175, y0 = Math.max(c[1], Math.min(c[1] + c[3] - h, y - h / 2)); return [c[0], y0, c[2], h]; }
const deVue = v => /^(Face)/.test(v.nom) && v.id !== "poignet-main-5" ? 0 : /^Dos/.test(v.nom) ? 1 : -1;
let fondCorps;
/* Les schémas de physiologie, dessinés par nous. on = ce qui est en violet, noms = avec les noms (fiche) ou sans (question). */
function schema({ phys, on, noms, seul }) {
  const T = (x, y, s, o = "") => `<text x="${x}" y="${y}" text-anchor="middle" ${o}>${s}</text>`; let s = "", dit = "";
  if (phys === "domaines") {
    const Y = x => x < 120 ? 176 - x * .04 : x < 220 ? 171 - (x - 120) * .5 : 121 - (x - 220) * .55 - (x - 220) ** 2 * .0036, zones = [["modere", 24, 120, "Modéré"], ["eleve", 120, 220, "Élevé"], ["severe", 220, 332, "Sévère"]]; dit = "Le lactate selon la vitesse, avec deux seuils";
    s = zones.map(([k, a, b, nom]) => `<rect x="${a}" y="22" width="${b - a}" height="164" class="${k === on ? "vif" : "fond"}"/>${noms ? T((a + b) / 2, 40, nom, k === on ? 'class="fort"' : "") : ""}`).join("")
      + `<path d="M24 ${Y(24)}${Array.from({ length: 77 }, (_, i) => `L${28 + i * 4} ${Y(28 + i * 4).toFixed(1)}`).join("")}" class="courbe"/>`
      + [["seuil1", 120, "Seuil 1"], ["seuil2", 220, "Seuil 2"]].map(([k, x, nom]) => `<path d="M${x} 22V186" class="${k === on ? "ligne on" : "ligne"}"/>${noms ? T(x, 14, nom, k === on ? 'class="fort"' : "") : ""}`).join("") + `<path d="M24 22V186H332" class="axe"/>` + T(178, 204, "Vitesse : de lent à très vite") + `<text x="14" y="108" transform="rotate(-90 14 108)" text-anchor="middle">Lactate</text>`;
  } else if (phys === "energie") {
    const X0 = t => 30 + t * 1.2, a = t => 1 / (1 + t / 75), c = f => Array.from({ length: 49 }, (_, i) => `${i ? "L" : "M"}${X0(i * 5).toFixed(1)} ${(180 - f(i * 5) * 150).toFixed(1)}`).join(""); dit = "Avec et sans oxygène, selon la durée d'un effort à fond";
    s = `<path d="M30 30V180H322" class="axe"/><path d="${c(a)}" class="courbe terre"/><path d="${c(t => 1 - a(t))}" class="courbe violet"/><rect x="${X0(60)}" y="30" width="${X0(120) - X0(60)}" height="150" class="vif"/>` + T(X0(90), 197, "1 à 2 min", 'class="fort"') + T(250, 48, "Avec oxygène", 'class="tviolet"') + T(250, 172, "Sans oxygène", 'class="tterre"') + T(262, 197, "Durée de l'effort");
  } else if (phys === "carburant") { const c = f => Array.from({ length: 30 }, (_, i) => `${i ? "L" : "M"}${30 + i * 10} ${(172 - f(i / 29) * 130).toFixed(1)}`).join(""); dit = "Graisses et sucres brûlés selon l'effort";
    s = `<path d="M30 24V178H326" class="axe"/><path d="${c(x => .12 + 1.5 * x * (1 - x) ** 1.1)}" class="courbe violet"/><path d="${c(x => .08 + .9 * x ** 1.9)}" class="courbe terre"/>` + T(112, 66, "Graisses", 'class="tviolet"') + T(256, 58, "Sucres", 'class="tterre"') + T(178, 198, "Effort : de facile à très dur") + `<text x="17" y="102" transform="rotate(-90 17 102)" text-anchor="middle">Énergie brûlée</text>`;
  } else if (phys === "bras") { dit = "Un avant-bras à l'horizontale, avec le bras de levier du biceps et celui de l'haltère";
    s = `<path d="M70 18V104" class="os2"/><path d="M70 104H268" class="os2"/><path d="M100 104V46" class="fleche"/><path d="M93 56L100 42L107 56" class="tete-f"/>` + T(162, 54, "Le biceps tire", 'class="fort"') + `<rect x="252" y="86" width="9" height="36" rx="3" class="plomb"/><rect x="275" y="86" width="9" height="36" rx="3" class="plomb"/><path d="M261 104H275" class="plomb-t"/><path d="M268 122V150" class="fleche terre"/><path d="M261 142L268 156L275 142" class="tete-f terre"/>` + T(208, 141, "L'haltère tire", 'class="tterre"') + `<circle cx="70" cy="104" r="9" class="pivot"/>` + T(34, 108, "Pivot", 'class="fort"')
      + `<path d="M70 158V170M100 158V170M70 164H100" class="cote"/><text x="110" y="168" class="fort">Bras de levier du biceps</text><path d="M70 179V191M268 179V191M70 185H268" class="cote terre"/>` + T(169, 204, "Bras de levier de l'haltère", 'class="tterre"');
  } else if (phys === "leviers") { dit = seul ? "Un levier : le triangle est le pivot, la flèche est la force, le carré est la charge" : "Les 3 leviers";
    const L = [["inter-appui", "Inter-appui", 1, 2, 0], ["inter-resistant", "Inter-résistant", 0, 1, 2], ["inter-moteur", "Inter-moteur", 0, 2, 1]];   // places : 0 à gauche, 1 au milieu, 2 à droite, pour le pivot, la charge et la force
    const un = ([k, nom, p, c, f], y, w, x0) => { const X3 = [x0 + 14, x0 + w / 2, x0 + w - 14], haut = f === 0 && p === 1 ? 1 : -1, vif = !on || on === k, o = vif ? "" : ' opacity=".35"'; return `<g${o}><path d="M${x0} ${y}H${x0 + w}" class="os2"/><path d="M${X3[p]} ${y + 3}l-11 19h22z" class="pivot"/><rect x="${X3[c] - 11}" y="${y - 25}" width="22" height="22" rx="3" class="plomb"/>${haut < 0 ? `<path d="M${X3[f]} ${y + 32}V${y + 14}" class="fleche"/><path d="M${X3[f] - 7} ${y + 17}L${X3[f]} ${y + 5}L${X3[f] + 7} ${y + 17}" class="tete-f"/>` : `<path d="M${X3[f]} ${y - 32}V${y - 14}" class="fleche"/><path d="M${X3[f] - 7} ${y - 17}L${X3[f]} ${y - 5}L${X3[f] + 7} ${y - 17}" class="tete-f"/>`}${noms ? T(276, y + 5, nom, vif && on ? 'class="fort"' : "") : ""}</g>`; };
    s = seul ? un(L.find(l => l[0] === seul), 92, 240, 50) + `<path d="M36 178l-9 15h18z" class="pivot"/>` + T(72, 191, "Pivot") + `<path d="M124 195V184" class="fleche"/><path d="M117 187L124 176L131 187" class="tete-f"/>` + T(158, 191, "Force") + `<rect x="212" y="177" width="16" height="16" rx="3" class="plomb"/>` + T(256, 191, "Charge") : L.map((l, i) => un(l, 40 + i * 66, 180, 22)).join("");
  } else if (phys === "articulation") { dit = "Une articulation : deux os, un ligament, un muscle et son tendon";
    const v = k => on === k ? " on" : "", bouge = on === "luxation", nom = (x, y, k, t) => `<text x="${x}" y="${y}"${on === k ? ' class="fort"' : ""}>${t}</text>`;
    s = `<g transform="translate(${bouge ? 16 : 30} 0)"><path d="M78 14h28v62c12 2 20 10 20 20 0 9-8 14-18 14H76c-10 0-18-5-18-14 0-10 8-18 20-20z" class="osf${v("os")}"/><g${bouge ? ' transform="translate(48 7)"' : ""}><path d="M66 118h52c8 0 12 5 11 12-1 8-9 14-19 17v51H76v-51c-11-3-20-9-21-17-1-7 3-12 11-12z" class="osf${bouge ? " on" : ""}"/></g>`
      + (on === "os" ? `<path d="M74 44l12 8-7 7 15 6" class="cassure"/>` : "") + (bouge ? "" : `<path d="M60 96C50 106 50 122 58 134" class="liga${v("ligament")}"/><path d="M118 24c22 4 30 20 26 40-2 9-6 14-10 18-8-3-14-12-17-24-2-12-2-24 1-34z" class="chair${v("muscle")}"/><path d="M134 80c-1 18-6 40-20 68" class="tend${v("tendon")}"/>`) + "</g>"
      + (!noms ? "" : bouge ? `<text x="206" y="60" class="fort">Luxation</text><text x="206" y="80">Les deux os ne sont</text><text x="206" y="97">plus en face</text>` : nom(198, 54, "muscle", "Muscle : claquage") + nom(198, 106, "tendon", "Tendon : tendinopathie") + nom(198, 172, "os", "Os : fracture") + nom(6, 112, "ligament", "Ligament") + nom(6, 129, "ligament", "Entorse") + `<path d="M192 49H179M192 101H168M192 167H144M68 109H79" class="fil"/>`);
  } else if (phys === "guerison") { dit = "Les 3 étapes de la guérison, qui se chevauchent";
    const E3 = [["inflammation", 24, 128, 118, "Inflammation"], ["reparation", 66, 226, 104, "Réparation"], ["remodelage", 142, 330, 74, "Remodelage"]], bosse = (a, b, h) => `M${a} 160C${a + (b - a) * .22} 160 ${a + (b - a) * .26} ${160 - h} ${(a + b) / 2} ${160 - h}S${b - (b - a) * .22} 160 ${b} 160Z`;
    s = E3.map(([k, a, b, h, nom]) => `<path d="${bosse(a, b, h)}" class="bosse${on === k ? " on" : ""}"/>${noms ? T(k === "inflammation" ? 78 : k === "reparation" ? 158 : 252, 160 - h - 8, nom, on === k ? 'class="fort"' : "") : ""}`).join("") + `<path d="M24 160H334" class="axe"/><path d="M328 155l7 5-7 5" class="axe"/>` + T(46, 180, "Jours") + T(150, 180, "Semaines") + T(286, 180, "Mois, années");
  } else if (phys === "disque") { dit = "Un disque entre deux vertèbres : son centre mou sort et appuie sur la racine du nerf";
    s = `<rect x="38" y="16" width="112" height="58" rx="10" class="osf"/><rect x="38" y="122" width="112" height="58" rx="10" class="osf"/><rect x="36" y="78" width="118" height="40" rx="14" class="anneau"/><path d="M78 98c0-10 10-13 26-12 18 1 34 1 46 4 14 3 22 4 22 9s-9 8-23 9c-12 2-28 3-45 3-16 0-26-3-26-13z" class="noyau"/>`
      + `<path d="M196 10C190 60 176 82 178 98s16 44 20 98" class="nerfd"/>` + `<text x="212" y="38">Nerf</text><text x="212" y="86" class="fort">Le centre mou sort</text><text x="212" y="104" class="fort">et irrite le nerf</text><path d="M206 90H176" class="fil"/><text x="212" y="152">Vertèbre</text><path d="M206 148H154" class="fil"/><text x="212" y="130">Anneau du disque</text><path d="M206 126C180 126 170 120 150 112" class="fil"/>`;
  } else if (phys === "vite") { dit = "Les signes d'un AVC : le visage tombe d'un côté, un bras retombe, les mots sortent mal";
    s = `<circle cx="58" cy="82" r="36" class="trait3"/><path d="M45 72v.1" class="trait3 gros3"/><path d="M65 74l12 4" class="trait3"/><path d="M38 92c5 8 14 10 22 8 7-1 12 3 17 12" class="fleche"/><circle cx="171" cy="49" r="13" class="trait3"/><path d="M171 62v52M171 74l-30-17M156 152l15-38 15 38" class="trait3"/><path d="M171 74l20 38" class="fleche"/><path d="M182 107l10 8 2-13" class="tete-f"/><path d="M252 50h64a10 10 0 0110 10v34a10 10 0 01-10 10h-38l-16 16v-16h-10a10 10 0 01-10-10V60a10 10 0 0110-10z" class="trait3"/><path d="M256 72c6-8 8 8 14 0s8 8 14 0 8 8 14 0 8 8 12 0M256 88c6-8 8 8 14 0s8 8 14 0" class="fleche"/>`
      + T(58, 176, "Visage", 'class="fort"') + T(171, 176, "Bras", 'class="fort"') + T(284, 176, "Parole", 'class="fort"') + T(170, 200, "D'un coup ? Tu appelles le 15 ou le 112");
  } else if (phys === "massage") { dit = "Le massage cardiaque : au milieu de la poitrine, 5 à 6 cm, 100 à 120 fois par minute";
    s = `<path d="M22 172H318" class="axe"/><circle cx="74" cy="150" r="13" class="trait3"/><path d="M90 154H196L282 160" class="trait3"/><circle cx="136" cy="36" r="13" class="trait3"/><path d="M137 58L204 100L184 160H236" class="trait3"/><path d="M137 60V140" class="fleche"/><path d="M129 131L137 144L145 131" class="tete-f"/>` + T(84, 104, "5 à 6 cm", 'class="fort"') + T(272, 56, "100 à 120 fois", 'class="fort"') + T(272, 74, "par minute", 'class="fort"') + T(170, 196, "Au milieu de la poitrine");
  } else if (phys === "semaine") { dit = "Un exemple de semaine : 5 fois 30 minutes et 2 fois du renfo";
    s = [..."LMMJVSD"].map((x, i) => { const c = 26 + i * 48, renfo = i === 1 || i === 4; return `<rect x="${c - 20}" y="46" width="40" height="84" rx="10" class="${renfo ? "case3 plein3" : "case3"}"/>${renfo ? `<path d="M${c - 11} 88H${c + 11}M${c - 9} 78V98M${c + 9} 78V98M${c - 14} 83V93M${c + 14} 83V93" class="halt3"/>` : `<text x="${c}" y="86" text-anchor="middle" class="fort">30</text><text x="${c}" y="102" text-anchor="middle">min</text>`}${T(c, 34, x)}`; }).join("") + T(170, 160, "5 × 30 min = 150 min, et 2 fois du renfo", 'class="fort"') + T(170, 182, "C'est un exemple. Toi, tu choisis tes jours.");
  } else { dit = "Les fibres allumées selon l'effort"; const F = [["I", "Lentes (I)"], ["IIa", "IIa"], ["IIx", "IIx"]];
    s = F.map(([k, nom], i) => `<text x="8" y="${152 - i * 48}" class="${k === on ? "fort" : ""}">${nom}</text>` + [0, 1, 2].map(j => { const allume = j >= i; return Array.from({ length: 3 }, (_, q) => `<circle cx="${116 + j * 88 + (q - 1) * 24}" cy="${147 - i * 48}" r="${8 + i * 1.5}" class="${!allume ? "eteinte" : !on || on === k ? "allumee" : "pale"}"/>`).join(""); }).join("")).join("") + ["Léger", "Moyen", "Très dur"].map((x, j) => T(116 + j * 88, 192, x)).join("") + `<path d="M76 172H330" class="axe"/>`;
  }
  return `<svg class="dessin schema" viewBox="0 0 340 210" role="img" aria-label="${dit}">${s}</svg>`;
}
function corps(force, zoom) {   // zoom : { cadre, region }, on ne garde que les muscles de la région
    // force(n) : 0 à 1
  if (!fondCorps) fondCorps = [0, 1].map(c => { const vs = D.vues.filter(v => deVue(v) === c), os = [...new Set(vs.flatMap(v => v.g.filter(g => g[0] === "os").flatMap(g => g[1])))]; return { os: traits(os), m: vs.sort((a, b) => /profondeur/.test(b.nom) - /profondeur/.test(a.nom)).flatMap(v => v.g.filter(g => typeof g[0] === "number")) }; });
  const cadre = zoom ? zoom.cadre : "-107 8 288 842", z = cadre.split(" ");
  return `<div class="corps${zoom ? " pres" : ""}">${fondCorps.map((c, i) => `<svg viewBox="${cadre}" role="img" aria-label="Ton corps vu de ${i ? "dos" : "face"}, coloré selon ce que tu sais"><svg x="${z[0]}" y="${z[1]}" width="${z[2]}" height="${z[3]}" viewBox="${cadre}"><g>${c.os}</g><g class="gris">${c.m.filter(m => !zoom || X.M[m[0]].r === zoom.region).map(m => m[1]).join("")}</g>${c.m.filter(m => !zoom || X.M[m[0]].r === zoom.region).map(m => { const f = force(m[0]); return f > .02 ? `<g class="eclat" data-m="${m[0]}" opacity="${f.toFixed(2)}">${m[1]}</g>` : ""; }).join("")}</svg></svg>`).join("")}</div>`;
}

/* Ton corps en 3D, coloré selon ce que tu sais. cote : décalé vers la gauche (-1 à 1). Sans 3D, les deux dessins.
   o.vers : ce que tu sais maintenant, les muscles qui ont changé s'allument un par un. o.zoom : seulement une région. */
let sans3d = false;
const monCorps = (force, cote, o = {}) => !sans3d && window.Trois?.htmlCorps(force, `${o.zoom ? "Cette partie du corps, colorée" : "Ton corps en entier, coloré"} selon ce que tu sais. Tourne-le avec le doigt`, cote, { vers: o.vers, fixe: o.fixe, lot: o.zoom && D.muscles.filter(m => m.r === o.zoom.region).map(m => m.n) }) || corps(o.vers || force, o.zoom);
document.addEventListener("load", e => { if (e.target.src?.endsWith("corps3d.js") && $("[data-corps]")) Trois.monte(app); }, true);
document.addEventListener("error", e => { if (e.target.src?.endsWith("corps3d.js")) { sans3d = true; const b = $("[data-corps]"); if (b) { const f = JSON.parse(b.dataset.vers || b.dataset.corps); b.outerHTML = corps(n => f[n] || 0); } } }, true);

/* ---------- Navigation ---------- */
let neLe = 0, recule = false;   // l'heure où l'écran est apparu ; et si on revient en arrière (il arrive alors de la gauche)
const montre = h => { app.innerHTML = h; app.classList.toggle("recule", recule); recule = false; neLe = performance.now(); window.Trois?.monte(app); };
/* Un double toucher sur « Continuer » ne doit pas répondre à la question suivante, qui arrive au même endroit. */
app.addEventListener("click", e => { if (e.isTrusted && performance.now() - neLe < 280) { e.stopPropagation(); e.preventDefault(); } else recule = !!e.target.closest("#ret,#quit,#stop"); }, true);
document.addEventListener("touchstart", () => {}, { passive: true });   // sans ça, l'iPhone ne montre pas les boutons enfoncés
const surClic = (s, f) => { const b = $(s); if (b) b.onclick = f; };
/* La feuille redescend. Elle ne répond déjà plus : ce qui est demandé part tout de suite. */
function adieu(d) { if (calme()) return d.remove(); d.onclick = null; d.className = "adieu"; d.inert = true; d.querySelectorAll("[id]").forEach(x => x.removeAttribute("id")); setTimeout(() => d.remove(), 230); }
function fenetre(h, boutons, ferme) { const d = document.createElement("div"); d.className = "fenetre"; d.innerHTML = `<div role="dialog" aria-modal="true">${h}${boutons.map((b, i) => `<button class="${b.lien ? "lien" : "gros"}" data-b="${i}">${esc(b.t)}</button>`).join("")}</div>`; d.onclick = e => { const b = e.target.closest("[data-b]"); if (b || e.target === d) { adieu(d); if (b) boutons[b.dataset.b].f?.(); else ferme?.(); } }; app.append(d); d.querySelector("button").focus({ preventScroll: true }); }

/* ---------- Poser Rotule sur l'écran d'accueil ----------
   Dans Safari, l'iPhone efface la mémoire d'un site après 7 jours sans visite. Posée sur l'écran d'accueil, l'appli garde tout (webkit.org/tracking-prevention), mais elle part d'une mémoire vide.
   Alors, le temps de la poser, on glisse les progrès dans l'adresse : l'icône retient l'adresse, et l'appli les lit la première fois qu'on l'ouvre. */
const POSEE = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true, IPHONE = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
const DANS_APPLI = /Instagram|FBAN|FBAV|Bytedance|musical_ly|Snapchat/i.test(navigator.userAgent);   // la page ouverte à l'intérieur d'une autre appli : rien ne s'y garde longtemps
let pose = null; addEventListener("beforeinstallprompt", e => { e.preventDefault(); pose = e; });   // Android : le vrai bouton « Installer »
const aPoser = () => !POSEE && (IPHONE || DANS_APPLI || !!pose);
async function passe(flux, x) { return new Response(new Blob([x]).stream().pipeThrough(flux)).arrayBuffer(); }
async function emballe(e) { const u = new Uint8Array(await passe(new CompressionStream("deflate-raw"), JSON.stringify(e))); let t = ""; for (const o of u) t += String.fromCharCode(o); return btoa(t).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
async function deballe(t) { return JSON.parse(new TextDecoder().decode(await passe(new DecompressionStream("deflate-raw"), Uint8Array.from(atob(t.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0))))); }
const VALISE = 12000;   // plus long, l'adresse risque d'être coupée : on garde l'adresse simple
async function ecranPoser(puis) {
  if (pose) { const p = pose; pose = null; p.prompt(); return puis?.(); }
  const manifeste = $('link[rel="manifest"]'), propre = () => { history.replaceState(null, "", location.pathname + location.search); if (manifeste && !manifeste.isConnected) document.head.append(manifeste); puis?.(); };
  fenetre(DANS_APPLI ? `<h1>Ouvre Rotule dans ton navigateur</h1><p>Ici, tu es dans une autre appli : tes progrès peuvent s'effacer.</p><ol class="pas"><li>Touche ••• en haut de l'écran.</li><li>Choisis d'ouvrir dans ton navigateur.</li></ol>`
    : `<h1>Garde tes progrès</h1><p>Safari peut tout effacer si tu ne viens pas pendant 7 jours. Sur ton écran d'accueil, ça reste.</p><ol class="pas"><li>Touche Partager ${I.partage}, en bas. Tu ne le vois pas ? Il est dans •••</li><li>Descends, puis touche « Sur l'écran d'accueil ».</li><li>Touche « Ajouter ». Ensuite, ouvre Rotule avec sa nouvelle icône.</li></ol>`, [{ t: "J'ai compris", f: propre }], propre);
  if (!DANS_APPLI && E.test && window.CompressionStream) try { const v = await emballe(E); if (v.length < VALISE && $(".fenetre")) { manifeste?.remove(); history.replaceState(null, "", "#suite=" + v); } } catch (_) {}   // sans manifeste, l'icône garde l'adresse telle qu'elle est
}
/* Première ouverture depuis l'icône : les progrès sont dans l'adresse. Jamais par-dessus des progrès déjà là. */
async function deValise() { const m = /^#suite=([\w-]+)$/.exec(location.hash); if (!m || !POSEE || E.test || E.testEnCours) return false; try { const x = await deballe(m[1]); if (!X.etatValide(x)) return false; E = complete(x); garde(); return true; } catch (_) { return false; } }
/* Après une séance, dans Safari : on le propose, 3 fois au plus et jamais deux jours de suite. */
function proposePoser(puis) { const a = E.astuce || { n: 0, jour: -9 }; if (!aPoser() || pose || a.n >= 3 || auj() - a.jour < 2) return puis(); E.astuce = { n: a.n + 1, jour: auj() }; garde(); ecranPoser(puis); }

/* ---------- Premier jour : ce qu'il vise, un petit test, puis où il en est ---------- */
const niveauxVises = () => `<div class="trois niveaux-vises">${Object.entries(X.VISES).map(([k, t]) => `<button class="option court" data-k="${k}">${esc(t)}<small>${esc(X.DURETES[k].dit)}</small></button>`).join("")}</div>`;
const choisitVise = suite => app.querySelectorAll("[data-k]").forEach(b => b.onclick = () => { const r = E.reglages; r.vise = b.dataset.k; r.metier = r.metier || X.METIER_DE[r.vise]; suite(); });
const dateISO = j => new Date(j * 864e5).toISOString().slice(0, 10);
function ecranDepart() {
  montre(`<section class="ecran"><div class="tete"><span class="marque" style="padding-left:8px">Rotule</span><span class="promesse">L'anatomie en jouant</span></div>
  <h1 style="margin-top:18px">Quel niveau vises-tu ?</h1><p class="doux" style="margin-top:8px">Ensuite, un petit test de 2 minutes, pour voir où tu en es.</p>${DANS_APPLI ? `<button class="astuce" id="poser">${I.poser}<span>Ouvre d'abord Rotule dans ton navigateur<small>Sinon, tes progrès peuvent s'effacer</small></span>${I.va}</button>` : ""}${POSEE ? `<button class="astuce" id="reprendre">${I.boucle}<span>Déjà commencé dans Safari ?<small>Reprends avec ta sauvegarde</small></span>${I.va}</button><input type="file" id="fich" accept=".json,application/json" hidden>` : ""}
  <div class="salut"><b class="plaque">${FONTE.nom}</b><canvas class="fonte" aria-hidden="true"></canvas></div>${niveauxVises()}</section>`);
  const s = $(".salut"), haut = s.clientHeight, place = haut - (haut < 140 ? 14 : 44); if (haut < 140) $(".plaque").remove(); if (place < 96) s.remove(); else { FONTE.taille($(".fonte"), Math.min(place, FONTE.H * 3)); FONTE.joue($(".fonte"), { kg: 60 }); }   // il reste de la place : Patel s'entraîne sur le premier bouton, avec son nom si ça tient
  surClic("#poser", () => ecranPoser()); if (POSEE) { $("#fich").onchange = restaure; surClic("#reprendre", () => fenetre(`<h1>Reprendre tes progrès</h1><ol class="pas"><li>Dans Safari, ouvre Rotule, puis Réglages.</li><li>Touche « Sauvegarder » et garde le fichier.</li><li>Reviens ici et choisis ce fichier.</li></ol>`, [{ t: "Choisir le fichier", f: () => $("#fich").click() }, { t: "Annuler", lien: true }])); }
  choisitVise(() => { E.cree = auj(); if (X.resteJours(E, auj()) < 45) E.reglages.examen = dateISO(auj() + 90); E.testEnCours = X.testNouveau(); garde(); ecranPret(); });   // la date d'origine est trop près ou passée : 90 jours devant soi, et ça se change au bilan
}
/* Entre le choix et le test : 2 secondes, le temps de dire que c'est noté. Toucher l'écran passe tout de suite. */
function ecranPret() {
  montre(`<section class="ecran centre pret"><canvas class="fonte" aria-hidden="true"></canvas><h1>C'est noté</h1><p>Voyons où tu en es.</p></section>`);
  const ici = $(".pret"), f = $(".fonte"), va = () => { if (ici.isConnected) suiteTest(); }; FONTE.taille(f, FONTE.H * 3.2); FONTE.joue(f, { kg: 60 }); ici.onclick = va; setTimeout(va, 2000);
}
function suiteTest() {
  const t = E.testEnCours; if (!t.enCours) t.enCours = X.testQuestion(t); garde();
  if (!t.enCours) return finTest();
  const q = t.enCours;
  ecranQuestion(q, { fait: X.testFait(t), mot: q.z === "depart" ? "Pour commencer" : X.NOM_REGION[q.z], passer: true, quitter: null, rendu: ok => { X.testRepondre(t, q, ok); t.enCours = null; garde(); setTimeout(suiteTest, ok ? 450 : 1100); }, muet: true });
}
function finTest() {
  const b = X.testAppliquer(E, E.testEnCours, auj()), g = E.jeux; E.testEnCours = null; E.barre = E.jeux = null; Jeu.cale(E); if (g) E.jeux = { ...g, cartes: E.jeux.cartes }; garde();
  ecranNiveau(b);
}
/* Où il en est : le corps s'allume partie par partie, et chaque point à travailler arrive en même temps. Toucher l'écran montre tout d'un coup. */
function ecranNiveau(b) {
  const zones = X.ZONES.map(z => ({ z, nom: X.NOM_REGION[z], n: b.regions[z] })), moy = b.moy, perso = E.reglages.vise === "perso";
  const mot = b.arret ? "Tu débutes, et c'est parfait : tout est prévu pour ça." : moy < .34 ? "Tu as quelques repères. On construit le reste." : moy < .67 ? "Tu as de bonnes bases. On bouche les trous." : "Tu connais déjà beaucoup. On vise les détails.";
  const groupe = (titre, l) => l.length ? `<h2>${titre}</h2>${l.map(x => `<p data-z="${x.z}"><i class="${x.n === 1 ? "sait" : x.n ? "mi" : ""}">${x.n === 1 ? I.ok : ""}</i>${esc(x.nom)}</p>`).join("")}` : "";
  montre(`<section class="ecran niveau-la"><h1>Tu en es là</h1><p class="doux mot-niveau">${b.score[0]} juste${b.score[0] > 1 ? "s" : ""} sur ${b.score[1]}. ${mot}</p>
  <div class="route" role="img" aria-label="Tu es à environ ${Math.round(moy * b.part * 10) * 10} % du but"><i></i><span class="toi">Toi</span><span class="but">Ton but</span></div>
  <div class="moitie">${monCorps(() => 0)}<div class="points">${groupe("À travailler", zones.filter(x => x.n < 1))}${groupe("Déjà bon", zones.filter(x => x.n === 1))}${X.durete(E).rang > 1 ? `<h2 class="aussi">Aussi au programme</h2><p class="aussi la">Nerfs, physio, santé</p>` : ""}</div></div>
  <div class="suite-niveau"><label class="mon-examen">${perso ? "Tout savoir pour le" : "Ton examen"}<input class="champ" type="date" id="exam" value="${E.reglages.examen}"></label><p>${esc(b.phrase)}</p><button class="gros" id="go">${/un quiz/.test(b.phrase) ? "Mon premier quiz" : "Ma première leçon"}</button></div></section>`);
  const ici = $(".niveau-la"), route = $(".route"), force = {}, calme = matchMedia("(prefers-reduced-motion: reduce)").matches; let fini = false;
  if (!window.Trois?.pret?.() || !$("[data-corps]")) { const c = $(".corps"); if (c) c.outerHTML = corps(n => b.regions[X.M[n].r]); app.querySelectorAll(".eclat").forEach(g => g.style.opacity = 0); }
  const peint = () => { if ($("[data-corps]")) Trois.allumeCorps(n => force[X.M[n].r] || 0); else app.querySelectorAll(".eclat").forEach(g => g.style.opacity = force[X.M[g.dataset.m].r] || 0); };
  const avance = n => { const p = Math.max(3, n * b.part * 100); route.querySelector("i").style.width = p + "%"; route.querySelector(".toi").style.left = Math.min(74, Math.max(4, p)) + "%"; };
  const allume = (x, vite) => { ici.querySelector(`[data-z="${x.z}"]`).classList.add("la"); if (vite || !x.n) { force[x.z] = x.n; return; } const t0 = performance.now(), pas = t => { if (!ici.isConnected || fini) return; const k = Math.min(1, (t - t0) / 380); force[x.z] = x.n * k; peint(); if (k < 1) requestAnimationFrame(pas); }; requestAnimationFrame(pas); };
  const fin = () => { if (fini || !ici.isConnected) return; zones.forEach(x => allume(x, true)); fini = true; peint(); avance(moy); ici.classList.add("fini"); son(SON_FIN); };
  ici.addEventListener("click", e => { if (!fini) { e.preventDefault(); e.stopPropagation(); fin(); } }, true);
  if (calme) fin(); else { avance(0); let somme = 0; zones.forEach((x, i) => setTimeout(() => { if (fini || !ici.isConnected) return; allume(x); somme += x.n; avance(somme / zones.length); son([[x.n === 1 ? 660 : x.n ? 520 : 392, 0]]); }, 700 + i * 260)); setTimeout(fin, 700 + zones.length * 260 + 350); }
  $("#exam").onchange = e => { if (/^\d{4}-\d\d-\d\d$/.test(e.target.value)) { E.reglages.examen = e.target.value; garde(); } else e.target.value = E.reglages.examen; }; surClic("#go", lance);
}

/* ---------- Patel, le bonhomme en pixels (son nom est à la fin du bloc) : un épaulé-jeté, en boucle, debout sur « Continuer » ---------- */
const FONTE = (() => {
  const L = 48, H = 47, SOL = 45, C = { e: "#2A1B33", p: "#E8AE86", o: "#C98A63", c: "#5A3524", v: "#6B3F93", f: "#4A2568", b: "#FFFFFF", r: "#D2452F", s: "#A93222", j: "#E3A93B", a: "#8E8A98", g: "#5B5866", t: "#CFC8B8", k: "#C4553F", U: "#2F62B8", W: "#234A8C", K: "#B88524", V: "#3F8F5A", X: "#2D6B43", N: "#F3F0E6", O: "#C9C3B4" };
  /* Les disques : couleur, ombre, demi-hauteur. Couleurs de compétition (règlement de l'IWF). De 5 à 25 kg, même diamètre, comme les disques de salle en caoutchouc. */
  const DISQUE = { 25: ["r", "s", 6], 20: ["U", "W", 6], 15: ["j", "K", 6], 10: ["V", "X", 6], 5: ["N", "O", 6], 2.5: ["r", "s", 3], 1.25: ["a", "g", 2] };
  /* Une pose : épaules, bassin, genou, pied, coude, main (le côté droit ; le gauche est son miroir), barre, talons levés, visage. */
  const P = {
    debout: { S: 23, B: 33, K: [4, 38], F: 4, A: [9, 29], M: [8, 34], y: 39, vis: "bien" },
    pret: { S: 28, B: 38, K: [8, 37], F: 6, A: [10, 34], y: 39 }, genou: { S: 26, B: 36, K: [7, 38], F: 6, A: [10, 31], y: 36, vis: "dur" },
    tire: { S: 20, B: 30, K: [4, 36], F: 5, A: [11, 25], y: 30, T: 2, vis: "dur", plie: 1 }, passe: { S: 23, B: 33, K: [7, 37], F: 6, A: [13, 25], y: 25, T: 1, vis: "dur", plie: 1 },
    recoit: { S: 29, B: 39, K: [10, 36], F: 8, A: [10, 33], y: 29, vis: "dur", plie: 1 }, monte: { S: 26, B: 36, K: [8, 37], F: 7, A: [10, 30], y: 26, vis: "dur" },
    epaule: { S: 23, B: 33, K: [5, 38], F: 6, A: [10, 27], y: 23 }, souffle: { S: 23, B: 33, K: [5, 38], F: 6, A: [10, 27], y: 23, vis: "souffle" }, flechit: { S: 25, B: 35, K: [7, 38], F: 6, A: [10, 29], y: 25, vis: "dur", plie: 1 },
    pousse: { S: 21, B: 31, K: [5, 37], F: 6, A: [11, 20], y: 15, T: 2, vis: "dur", plie: 1 }, fente: { S: 26, B: 35, K: [9, 38], F: 11, A: [10, 20], y: 13, vis: "dur", plie: 1 },
    haut: { S: 23, B: 33, K: [4, 38], F: 5, A: [10, 17], y: 10, vis: "bien" }, lache: { S: 23, B: 33, K: [4, 38], F: 5, A: [12, 20], M: [13, 14], y: 19, vis: "bien" }, leve: { S: 23, B: 33, K: [4, 38], F: 5, A: [12, 22], M: [13, 15], vis: "bien" },
    assis: { S: 25, B: 35, K: [8, 36], F: 8, A: [10, 31], M: [8, 35], y: 39, vis: "bien", caisse: 1, N: [8, 34] }, prend: { S: 25, B: 35, K: [8, 36], F: 8, A: [10, 31], M: [8, 35], y: 39, caisse: 1, A2: [12, 30], N: [11, 26] }, boit: { S: 25, B: 35, K: [8, 36], F: 8, A: [10, 31], M: [8, 35], y: 39, vis: "dort", caisse: 1, A2: [13, 27], N: [9, 22], boit: 1 },
    coucou: { S: 23, B: 33, K: [4, 38], F: 4, A: [9, 29], M: [8, 34], y: 39, vis: "bien", A2: [11, 22], N: [11, 14] },
    couche: { S: 23, B: 33, K: [2, 36], F: 2, A: [6, 29], M: [2, 31], T: 3, vis: "dort", couche: 1 }
  };
  const FILM = [["debout", 420], ["pret", 560], ["genou", 130], ["tire", 100], ["passe", 80], ["recoit", 300], ["monte", 130], ["epaule", 260], ["souffle", 260], ["epaule", 200], ["flechit", 150], ["pousse", 80], ["fente", 320], ["haut", 130], ["haut", 160, { d: 1 }], ["haut", 160], ["haut", 160, { d: 1 }], ["haut", 520, { eclat: 1 }], ["lache", 70], ["leve", 60, { y: 30 }], ["leve", 90, { y: 39, boum: 2 }], ["leve", 90, { y: 36, boum: 1 }], ["leve", 260, { y: 39 }], ["debout", 500]];
  /* Quiz raté : il lutte en bas, puis lâche la barre. */
  const RATE = [["debout", 420], ["pret", 560], ["genou", 130], ["tire", 100], ["passe", 80], ["recoit", 420], ["recoit", 110, { d: 1 }], ["recoit", 110], ["recoit", 110, { d: 1 }], ["recoit", 260], ["genou", 70, { y: 33 }], ["pret", 90, { boum: 2 }], ["pret", 90, { y: 36, boum: 1 }], ["pret", 300], ["debout", 1500, { vis: "souffle" }]];
  /* 5 bonnes réponses d'affilée : un seul jeté, et il tient la barre en haut. */
  const EXPLOIT = [["epaule", 160], ["flechit", 140], ["pousse", 80], ["fente", 200], ["haut", 130], ["haut", 120, { d: 1 }], ["haut", 120], ["haut", 0, { eclat: 1 }]];
  /* Ta séance du jour est faite : assis sur sa caisse, serviette au cou, il boit. Presque immobile. */
  const REPOS = [["assis", 1600], ["assis", 130, { vis: "dort" }], ["assis", 1300], ["prend", 170], ["boit", 420], ["boit", 200, { boit: 2 }], ["boit", 260], ["boit", 200, { boit: 2 }], ["boit", 260], ["prend", 170], ["assis", 800, { vis: "souffle" }], ["assis", 1400]];
  /* Tu reviens après une pause : il dort par terre, il t'entend, il te fait coucou en parlant, et il s'y remet. */
  const DORT = [...[0, 1, 2, 3, 3].map(z => ["couche", 440, { z }]), ["couche", 520, { vis: "", oh: 1 }], ["pret", 200], ["coucou", 200, { parle: 1 }], ...[1, 0, 1, 0, 1, 0].map(d => ["coucou", 200, d ? { N: [14, 15] } : {}]), ["debout", 1500], ["debout", 0]];
  let g, cote = 0; const met = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || y >= H || x > 23) return; if (cote >= 0) g[y * L + 24 + x] = c; if (cote <= 0) g[y * L + 23 - x] = c; };
  const rect = (x, y, w, h, c) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) met(x + i, y + j, c); };
  const membre = ([x0, y0], [x1, y1], c, l = 3) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) rect(Math.round(x0 + (x1 - x0) * i / n) - 1, Math.round(y0 + (y1 - y0) * i / n) - (l > 2 ? 1 : 0), l, l > 2 ? 3 : 2, c); };
  /* Il dort par terre devant sa barre : le même bonhomme, tourné d'un quart, la serviette sous la tête. */
  const LETTRE = { z: ["####", "  # ", " #  ", "####"], Z: ["#####", "   # ", "  #  ", " #   ", "#####"], "!": ["##", "##", "##", "  ", "##"] };
  function allonge(fond, corps, fer, bras, poing, pose, sortie, o) {
    pose(corps); pose(bras); pose(poing); const debout = sortie.slice(); sortie.fill(null); pose(fond); pose(fer);
    for (let x = 10; x < 20; x++) for (const [y, c] of [[43, "e"], [44, "N"], [45, "O"]]) sortie[y * L + x] = c;
    for (let y = 12; y < SOL; y++) for (let x = 14; x < 34; x++) { const c = debout[y * L + x], X = y - 3, Y = 61 - x; if (c && Y < H) sortie[Y * L + X] = c; }
    const ecrit = (l, x, y) => LETTRE[l].forEach((r, j) => [...r].forEach((c, i) => { if (c === "#") sortie[(y + j) * L + x + i] = "f"; }));
    if (o.oh) ecrit("!", 13, 22); else [["z", 15, 25], ["Z", 20, 17], ["Z", 26, 8]].slice(0, o.z).forEach(a => ecrit(...a));
    return sortie;
  }
  function image(nom, plus = {}, kg = 20) {
    const o = { ...P[nom], ...plus }, corps = new Array(L * H).fill(null), fer = new Array(L * H).fill(null), S = o.S, y = o.couche ? 39 : o.y, t = o.T || 0, M = o.M || [10, y], fond = new Array(L * H).fill(null); g = fond;
    if (o.caisse) { rect(0, 36, 11, 9, "K"); rect(0, 36, 11, 1, "j"); rect(0, 40, 11, 1, "j"); } g = corps;
    // jambes, short et chaussures
    const pied = SOL - 3 - t; membre([3, o.B], o.K, "p"); membre(o.K, [o.F, pied], "p"); membre([3, o.B], [(3 + o.K[0]) / 2, (o.B + o.K[1]) / 2], "f"); rect(o.F - 1, pied, 3, 1, "b"); rect(o.F - 1, pied + 1, 4, 2, "k");
    // maillot
    rect(0, S, 6, 2, "p"); rect(0, S + 1, 5, o.B - S, "v"); rect(3, S, 1, 3, "v"); rect(0, S, 2, 2, "p"); rect(0, o.B - 2, 5, 2, "j"); rect(4, S + 3, 1, Math.max(1, o.B - S - 5), "f"); if (o.caisse) { rect(2, S, 2, 7, "N"); rect(2, S + 6, 2, 1, "O"); }
    // tête
    const T = S - 10; rect(0, T + 1, 5, 8, "p"); rect(0, T, 4, 3, "c"); rect(4, T + 1, 1, 3, "c"); rect(0, T + 2, 5, 1, "r"); rect(5, T + 5, 1, 2, "o"); rect(0, T + 9, 2, 1, "o");
    if (o.vis === "dur") { rect(1, T + 5, 2, 1, "e"); rect(0, T + 7, 2, 1, "b"); rect(3, T + 6, 1, 1, "k"); } else if (o.vis === "bien") { met(2, T + 4, "e"); met(1, T + 5, "e"); met(3, T + 5, "e"); rect(0, T + 8, 2, 1, "e"); met(2, T + 7, "e"); } else if (o.vis === "dort") { rect(1, T + 5, 3, 1, "e"); rect(0, T + 8, 1, 1, "o"); } else { rect(2, T + 4, 1, 2, "e"); rect(0, T + 7, o.vis === "souffle" ? 1 : 2, o.vis === "souffle" ? 2 : 1, "o"); }
    // la barre passe devant le corps, les bras devant la barre
    const bras = new Array(L * H).fill(null); const A2 = o.A2 || o.A, N = o.N || M, deux = (f, h) => { cote = -1; f(); cote = 1; h(); cote = 0; }; g = bras; deux(() => { membre([6, S + 2], o.A, "p"); membre(o.A, M, "p"); }, () => { membre([6, S + 2], A2, "p"); membre(A2, N, "p"); }); rect(5, S + 1, 2, 2, "v");
    const l = Jeu.disques(kg).slice(0, 7), flex = !o.plie || kg < 60 ? 0 : kg < 140 ? 1 : 2, cale = !l.some(d => d >= 5);   // plus c'est lourd, plus la barre plie ; sans grand disque, elle part de deux cales
    if (cale) { g = o.couche ? fond : corps; rect(16, 41, 5, 5, "t"); }
    if (y !== undefined) { g = fer; for (const [a, b, f] of [[0, 8, 0], [8, 14, Math.max(0, flex - 1)], [14, 23, flex]]) { rect(a, y + f, b - a, 1, "a"); rect(a, y + 1 + f, b - a, 1, "g"); }
      let x = 16; const w = l.length > 3 ? 1 : 2; l.forEach((d, i) => { const [c1, c2, h] = DISQUE[d]; rect(x, y - h + flex, w, 2 * h + 1, w === 1 && i % 2 ? c2 : c1); if (w === 2) rect(x + 1, y - h + flex, 1, 2 * h + 1, c2); x += w; }); }
    const poing = new Array(L * H).fill(null); const gourde = new Array(L * H).fill(null), main = ([a, b]) => { rect(a - 1, b - 1, 3, 3, "p"); rect(a - 1, b + 1, 3, 1, "o"); }; g = poing; deux(() => main(M), () => main(N));
    if (o.caisse) { g = gourde; cote = 1; const [a, b] = N; if (o.boit) { const h = o.boit - 1; rect(2, b - h, 2, 2, "N"); rect(4, b - 1 - h, 7, 4, "U"); rect(4, b + 2 - h, 7, 1, "W"); } else { rect(a - 1, b - 7, 2, 2, "N"); rect(a - 2, b - 5, 4, 7, "U"); rect(a + 1, b - 5, 1, 7, "W"); } cote = 0; }
    // un trait sombre autour de chaque couche
    const sortie = new Array(L * H).fill(null), pose = c => { for (let i = 0; i < L * H; i++) if (!c[i]) { const x = i % L; if (x > 0 && c[i - 1] || x < L - 1 && c[i + 1] || c[i - L] || c[i + L]) sortie[i] = "e"; } for (let i = 0; i < L * H; i++) if (c[i]) sortie[i] = c[i]; };
    if (o.couche) return { px: allonge(fond, corps, fer, bras, poing, pose, sortie, o), d: 0 };
    pose(fond); pose(corps); pose(fer); pose(bras); pose(gourde); g = sortie; if (y !== undefined) for (let i = 0; i < L * H; i++) if (fer[i] && !bras[i] && (nom === "epaule" || nom === "souffle" || nom === "recoit" || nom === "monte" || nom === "flechit")) sortie[i] = fer[i]; pose(poing); g = sortie;
    if (o.boum) { for (const [x, h] of [[13, 1], [22, 1], [11, 2], [23, 3]]) rect(x, SOL - h - (o.boum === 1 ? 2 : 0), 1, 1, "t"); rect(12, SOL - 1, 2, 1, "t"); }
    if (o.eclat) for (const [x, y] of [[8, 3], [14, 1], [22, 5]]) { met(x, y, "j"); met(x - 1, y + 1, "j"); met(x + 1, y + 1, "j"); met(x, y + 2, "j"); }
    return { px: sortie, d: o.d || 0 };
  }
  const rvb = Object.fromEntries(Object.entries(C).map(([k, h]) => [k, [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))]));
  const images = {}; const prepare = (kg = 20, film = FILM) => images[kg + "," + [FILM, RATE, EXPLOIT, REPOS, DORT].indexOf(film)] ||= film.map(([n, , p]) => { const { px, d } = image(n, p, kg), im = new ImageData(L, H); px.forEach((c, i) => { const x = i % L + d; if (c && x < L) im.data.set([...rvb[c], 255], (i - i % L + x) * 4); }); return im; });
  /* Lance le film dans une toile. Il s'arrête tout seul quand la toile quitte l'écran. exploit : joué une fois, la dernière image reste. */
  function joue(k, { choc, kg, rate, exploit, humeur, parle } = {}) {
    k.width = L; k.height = H; const film = exploit ? EXPLOIT : rate ? RATE : humeur === "repos" ? REPOS : humeur === "dort" ? DORT : FILM, x = k.getContext("2d"), l = prepare(kg, film); let i = 0; if (matchMedia("(prefers-reduced-motion: reduce)").matches) { if (film === DORT) parle?.(); return x.putImageData(l[exploit ? film.length - 1 : rate ? 14 : film === REPOS ? 0 : film === DORT ? 7 : 17], 0, 0); }
    const pas = () => { if (!k.isConnected) return; if (document.hidden) return void setTimeout(pas, 600); x.putImageData(l[i], 0, 0); if (film[i][2]?.boum === 2) choc?.(); if (film[i][2]?.parle) parle?.(); const t = film[i][1]; if (!t) return film === DORT ? joue(k, { choc, kg }) : undefined; i = (i + 1) % film.length; setTimeout(pas, t); }; pas();
  }
  /* Une case de pixel art = un nombre entier de points de l'écran, sinon il est flou. large : la place, en cases par rapport à la hauteur donnée. */
  function taille(k, haut) { const dpr = devicePixelRatio || 1, u = Math.max(1, Math.floor(haut / H * dpr)) / dpr; k.style.width = L * u + "px"; k.style.height = H * u + "px"; return u; }
  return { nom: "Patel", joue, taille, L, H, FILM, RATE, REPOS, DORT, prepare };
})();

/* ---------- Accueil : un gros bouton ---------- */
function annonce() {
  if (E.correction) return `La correction de ton examen blanc`;
  if (X.demandePrio(E, auj())) return "D'abord, une question : ta priorité";
  if (E.seance) return E.seance.type === "flash" ? "On reprend tes flashcards" : `On reprend où tu en étais : ${E.seance.titre.toLowerCase()}`;
  const s = X.suivant(E, auj()); if (!s) return "";
  if (s.type === "revisions") return `${s.faits.length} révision${s.faits.length > 1 ? "s" : ""} : ${enSuite(X.partiesDe(s.faits))}`;
  if (s.type === "examen") return "Examen blanc : 30 questions, corrigé à la fin";
  if (s.type === "libre") return s.faibles ? "On commence par tes points faibles" : "Tu as tout fait. On revoit tes points faibles";
  if (s.type === "theme") return `${s.theme === "physio" ? "Physiologie" : X.THEMES[s.theme].nom} : ${X.min1(s.titre)}${s.sur > 1 ? `, leçon ${s.num} sur ${s.sur}` : ""}`;
  const r = X.nomEtape(s.etape), ou = s.etape.r === "unite0" ? r : `${r}, ${X.partieDe(s.etape)}`;
  if (s.type === "quiz") return `${s.etape.ens ? r : ou} : le boss, ${X.durete(E).quiz} questions`;
  if (s.type === "saut") return `${ou} : tu connais déjà ? On vérifie`;
  if (s.type === "rattrapage") return `${r} : ce que tu as raté`;
  return `${r} : ${X.ditLecon(s)}`;
}
/* « les mots, le genou, puis la hanche » : l'ordre de la séance. Trois au plus, le bouton doit se lire d'un coup d'œil. */
const enSuite = l => l.length > 3 ? `${l.slice(0, 2).join(", ")}, et ${l.length - 2} autres` : l.length > 1 ? `${l.slice(0, -1).join(", ")}, puis ${l[l.length - 1]}` : l[0];
/* Son humeur montre où en est ta journée : séance faite, il se repose ; 2 jours sans venir, il dort ; sinon il s'entraîne. */
const humeur = j => faitAuj(j) ? "repos" : E.serie.dernier != null && j - E.serie.dernier > 2 && reveille !== j ? "dort" : "";
let reveille = null;   // le jour où il s'est réveillé : il ne se rendort pas à chaque retour à l'accueil
/* Sa plaque devient une bulle, quelques secondes. Ses phrases sont écrites à la main. Jamais à côté d'une question. */
function faitParler(t) { const p = $("#barre .plaque"); if (!p) return; const avant = p.innerHTML; p.className = "plaque parle"; p.innerHTML = `<i>${FONTE.nom}</i>${esc(t)}`; setTimeout(() => { p.className = "plaque"; p.innerHTML = avant; }, 4500); }
const deQuoi = () => X.prio(E) ? "des os et muscles" : "du programme";   // de quoi parle le pourcentage
let neuve = false;   // une nouvelle version est prête : on passe dessus en revenant à l'accueil, jamais au milieu d'une question
function accueil() {
  if (neuve) return location.reload(); if (X.ranger(E)) garde(); if (X.remetEnOrdre(E)) garde();
  nettoie(); const j = auj(), reste = X.resteJours(E, j), pr = X.progres(E, j), dues = X.fichesDues(E, j).length, kg = Jeu.cale(E).barre.max, prete = !Jeu.mystereFait(E, j);
  montre(`<section class="ecran"><div class="tete"><button class="rond" id="chemin" aria-label="Voir le chemin">${I.chemin}</button><span class="marque">Rotule</span><button class="rond" id="reg" aria-label="Réglages">${I.reglages}</button></div>
  ${boutonSerie(j)}<button class="avance" id="progres" aria-label="Où tu en es : ${pr.appris} % ${deQuoi()} appris. Voir le détail"><span>${reste > 0 ? `J-${reste} · ` : reste === 0 ? "C'est aujourd'hui · " : ""}${pr.appris} % ${deQuoi()}</span>${I.va}${jauge2(pr)}</button>
  <div class="salle">${monCorps(n => X.eclat(E, n, j), -.24)}${Object.keys(X.M).filter(n => X.eclat(E, +n, j)).length < 10 ? `<p class="dit-corps">Un muscle appris devient <b>rouge</b></p>` : ""}<button class="ma-barre" id="barre" aria-label="${FONTE.nom} soulève ta barre : ${Jeu.kg(kg)}. Voir le détail"><b class="plaque"><i>${FONTE.nom}</i>${Jeu.kg(kg)}</b><canvas class="fonte" aria-hidden="true"></canvas></button></div><button class="gros" id="go">Continuer<small>${esc(annonce())}</small></button><div class="trois-choix quatre"><button class="option" id="fiches">${I.livre}<span>Lire<small>${dues ? `<b class="du">${dues} rappel${dues > 1 ? "s" : ""}</b>` : `${X.FICHES.length} fiches`}</small></span></button><button class="option" id="zones">${I.boucle}<span>Réviser<small>Au choix</small></span></button><button class="option" id="flash">${I.cartes}<span>Flashcards<small>Par cœur</small></span></button><button class="option" id="jouer">${I.jouer}<span>Jouer<small>${prete ? `<b class="du">1 mystère</b>` : "5 jeux"}</small></span></button></div></section>`);
  surClic("#progres", ecranProgres); surClic("#fiches", () => ecranFiches()); surClic("#zones", ecranReviser); surClic("#flash", ecranFlash); surClic("#go", lance); surClic("#reg", reglages); surClic("#chemin", chemin); surClic("#serie", () => ecranSerie()); surClic("#jouer", ecranJouer); surClic("#barre", () => ecranBarre());
  const f = $(".fonte"), u = FONTE.taille(f, FONTE.H * Math.min(2.5, $(".salle").clientHeight / 150)); f.parentNode.style.bottom = -u + "px"; FONTE.joue(f, { kg, humeur: humeur(j), parle: () => { reveille = j; faitParler("Content de te revoir, buddy."); }, choc: () => $("#go")?.animate?.([{ transform: "none" }, { transform: "translateY(3px)" }, { transform: "none" }], 170) });
}

/* ---------- Où tu en es ---------- */
const jauge2 = x => `<i class="barre2"><i style="width:${x.appris}%"></i><i class="r" style="width:${Math.min(x.retenu, x.appris)}%"></i></i>`;
const dateFr = (j, long) => new Date(j * 864e5).toLocaleDateString("fr-FR", { day: "numeric", month: long ? "long" : "short", timeZone: "UTC" }).replace(/^1 /, "1er ");
const lecons = n => `${n} leçon${n > 1 ? "s" : ""}`;
/* L'avis, en une phrase : dans les temps ou pas, et quoi faire. */
function avis(p) {
  if (p.etat === "fini" && X.prio(E)) return ["Os et muscles\u00a0: tout est vu", "Le reste du programme suit. Tes révisions font grimper « Retenu »."];
  if (p.etat === "fini") return ["Tu as tout vu", p.reste > 0 ? "Maintenant, tes révisions font grimper « Retenu »." : "Tes révisions gardent tout ça en place."];
  if (p.etat === "passe") return ["L'examen est passé", "Tu peux continuer à ton rythme."];
  if (p.reste > 0 && p.reste <= 3) return ["Dernière ligne droite", "Plus rien de nouveau. On révise ce que tu connais déjà."];
  if (p.trop && p.etat !== "bien") return ["L'examen est tout proche", `Tu n'auras pas le temps de tout voir. Vise ${lecons(p.objectif)} par jour, et révise ce que tu connais déjà.`];
  if (p.etat === "tot") return ["C'est le début", `Au bout de 3 jours, je te dis si tu es dans les temps. Vise ${lecons(p.objectif)} par jour.`];
  if (p.etat === "arret") return ["Tu es en pause", `Aucune leçon depuis 7 jours. Avec ${lecons(p.objectif)} par jour, tu finis à temps.`];
  const fini = `À ton rythme, tu auras vu ${X.prio(E) ? "tous les os et les muscles" : "tout le programme"} le ${dateFr(p.prevu, true)}`, avant = p.examen - p.prevu;
  if (p.etat === "bien") return ["Tu es dans les temps", `${fini}, ${avant}\u00a0jours avant l'examen.`];
  if (p.etat === "juste") return ["C'est un peu juste", `${fini}, ${jours(avant)} avant l'examen. Vise ${lecons(p.objectif)} par jour.`];
  return ["Tu es en retard", `À ton rythme, tu ne finis pas avant l'examen. Il faut ${lecons(p.objectif)} par jour.`];
}
/* La courbe : ce que tu as appris, jour après jour, face au rythme qu'il faut pour finir 14 jours avant l'examen. */
const CB = { l: 343, h: 176, g: 50, d: 10, t: 12, b: 26 };
function courbe(p) {
  const exam = p.reste > 0, x1 = exam ? p.examen : Math.max(p.debut + 1, p.debut + p.courbe.length - 1), X_ = d => CB.g + (CB.l - CB.g - CB.d) * (d - p.debut) / (x1 - p.debut), Y = v => CB.h - CB.b - (CB.h - CB.t - CB.b) * v / 100;
  const pts = p.courbe.map(([d, v]) => `${X_(d).toFixed(1)} ${Y(v).toFixed(1)}`), [dj, vj] = p.courbe[p.courbe.length - 1], bas = Y(0);
  // le chiffre se met à la première place libre autour du point : ni sur ta courbe, ni sur les pointillés, ni hors du cadre
  const x = X_(dj), y = Y(vj), larg = 10 * `${vj} %`.length, traits = [p.courbe.map(([d, v]) => [X_(d), Y(v)]), ...(exam ? [[[X_(p.debut), bas], [X_(p.fin), Y(100)], [CB.l - CB.d, Y(100)]]] : [])];
  const libre = ([lx, ly, la]) => { const g = la === "end" ? lx - larg : lx, h = ly - 14; if (g < CB.g - 6 || g + larg > CB.l || h < 4 || ly > bas - 2 && lx !== x - 4) return false;
    return traits.every(l => { for (let i = 1; i < l.length; i++) for (let k = 0; k <= 40; k++) { const px = l[i - 1][0] + (l[i][0] - l[i - 1][0]) * k / 40, py = l[i - 1][1] + (l[i][1] - l[i - 1][1]) * k / 40; if (px > g - 3 && px < g + larg + 3 && py > h - 2 && py < ly + 3) return false; } return true; }); };
  const places = [[x - 9, y - 9, "end"], [x + 9, y + 20, "start"], [x - 4, y - 28, "start"], [x + 2, y - 12, "start"], [x + 9, y + 34, "start"], [x - 9, y + 30, "end"], [x - 9, y + 48, "end"], [x - 9, y - 26, "end"], [x - 2, y + 30, "start"]], place = places.find(libre), T = (x, y, s, a = "start", c = "") => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${a}"${c ? ` class="${c}"` : ""}>${s}</text>`;
  return `<svg class="evolution" id="evolution" viewBox="0 0 ${CB.l} ${CB.h}" role="img" aria-label="Du ${dateFr(p.debut)} à aujourd'hui, tu es passé de ${p.courbe[0][1]} à ${vj} % ${deQuoi()} appris.">
  ${[0, 50, 100].map(v => `<path class="grille" d="M${CB.g} ${Y(v)}H${CB.l - CB.d}"/>${T(CB.g - 11, Y(v) + 4, `${v} %`, "end")}`).join("")}
  ${exam ? `<path class="cible" d="M${X_(p.debut)} ${bas}L${X_(p.fin)} ${Y(100)}H${CB.l - CB.d}"/>` : ""}
  <path class="aire" d="M${X_(p.debut).toFixed(1)} ${bas}L${pts.join("L")}V${bas}Z"/><path class="toi" d="M${pts.join("L")}"/>
  <circle class="ici" cx="${X_(dj)}" cy="${Y(vj)}" r="5"/>${place ? T(place[0], place[1], `${vj} %`, place[2], "fort") : ""}
  ${T(CB.g, CB.h - 6, dateFr(p.debut))}${T(CB.l - CB.d, CB.h - 6, exam ? `Examen, ${dateFr(p.examen)}` : "Aujourd'hui", "end")}
  <g class="viseur" visibility="hidden"><path class="grille"/><circle r="5" class="ici"/></g></svg>`;
}
function ecranProgres() {
  const p = X.progres(E, auj()), [titre, phrase] = avis(p), delta = n => n === null || n === 0 ? "" : `<small>${n > 0 ? "+" : "−"}${Math.abs(n)} en 7 jours</small>`, ex = p.examens, dernier = ex[ex.length - 1];
  const ligne = x => `<div class="partie"><span>${esc(x.nom)}</span><b>${x.appris} %</b>${jauge2(x)}</div>`;
  montre(`<section class="ecran"><div class="tete"><button class="rond" id="ret" aria-label="Fermer">${I.x}</button><span class="marque">Où tu en es</span><span class="rond"></span></div>
  <div class="defile bilan-suivi"><h1>${titre}</h1><p class="doux">${phrase}</p>
  <h2 class="rubrique">Ce que tu as appris</h2>${courbe(p)}<p class="cle" id="lu" aria-live="polite"><span><i class="trait-toi"></i>Toi</span>${p.reste > 0 ? `<span><i class="trait-cible"></i>Le rythme pour finir à temps</span>` : ""}</p>
  <div class="tuiles trois"><div><span>Appris</span><b>${p.appris} %</b>${delta(p.plusAppris)}</div><div><span>Retenu</span><b>${p.retenu} %</b>${delta(p.plusRetenu)}</div><div><span>Compris</span><b>${p.compris.n}</b><small>sur ${p.compris.sur} muscles</small></div></div>
  <p class="cle marches"><span><b>Appris</b> : leçon faite</span><span><b>Retenu</b> : encore su au rappel J7</span><span><b>Compris</b> : raisonné juste 2 jours différents</span></p>
  <div class="tuiles"><div><span>Fiches acquises</span><b>${p.fiches.n}</b><small>sur ${p.fiches.sur}</small></div><div><span>Examen blanc</span><b>${ex.length ? `${dernier} %` : "Pas encore"}</b>${ex.length > 1 ? `<small>le 1er : ${ex[0]} %</small>` : ex.length ? "" : "<small>à la moitié du parcours</small>"}</div></div>
  <h2 class="rubrique">${X.prio(E) ? "Ta priorité : os et muscles" : X.durete(E).rang < 2 ? "Le programme de l'examen" : "Ton programme"}</h2><p class="cle"><span><i class="carre"></i>Appris</span><span><i class="carre r"></i>Retenu</span></p>${p.parties.map(ligne).join("")}<button class="option court large" id="prio">${X.prio(E) ? "Changer" : "Choisir"} ma priorité<small>${X.prio(E) ? "En ce moment : os et muscles" : "En ce moment : tout le programme"}</small></button>
  <h2 class="rubrique">${X.enBase(E) ? "Ça attend" : "En plus"}</h2>${p.plus.map(ligne).join("")}</div>
  <button class="gros" id="go">Continuer<small>${esc(annonce())}</small></button></section>`);
  surClic("#ret", accueil); surClic("#go", lance); surClic("#prio", () => ecranPriorite(ecranProgres, ecranProgres));
  // glisser le doigt sur la courbe : la date et le chiffre
  const s = $("#evolution"), v = s.querySelector(".viseur"), lu = $("#lu"), cle = lu.innerHTML, x1 = p.reste > 0 ? p.examen : Math.max(p.debut + 1, p.debut + p.courbe.length - 1);
  const montreJour = e => { const m = s.getBoundingClientRect(), x = (e.clientX - m.left) * CB.l / m.width, k = Math.max(0, Math.min(p.courbe.length - 1, Math.round((x - CB.g) / (CB.l - CB.g - CB.d) * (x1 - p.debut)))), [d, n] = p.courbe[k], px = CB.g + (CB.l - CB.g - CB.d) * k / (x1 - p.debut), py = CB.h - CB.b - (CB.h - CB.t - CB.b) * n / 100;
    v.setAttribute("visibility", "visible"); v.querySelector("path").setAttribute("d", `M${px} ${CB.t}V${CB.h - CB.b}`); v.querySelector("circle").setAttribute("cx", px); v.querySelector("circle").setAttribute("cy", py); lu.innerHTML = `<span><b>${dateFr(d, true)}</b> : ${n} % appris</span>`; };
  s.onpointerdown = s.onpointermove = montreJour; s.onpointerleave = s.onpointerup = s.onpointercancel = () => { v.setAttribute("visibility", "hidden"); lu.innerHTML = cle; };
}

const BONUS = "Bonus, niveau STAPS";   // au-dessus du niveau visé : ouvert, mais jamais compté comme en retard
/* ---------- Choisir : 6 gros boutons, puis une liste courte ---------- */
const ICONE = { Anatomie: "silhouette", Exos: "haltere", "Mécanique": "levier", Nerfs: "nerf", Physiologie: "coeur", "Santé": "soin" };
/* l : { id, nom, dit, icone, fort } ; fort = le bouton violet, ce qui presse aujourd'hui */
function ecranChoix(titre, question, l, choisi) {
  montre(`<section class="ecran"><div class="tete"><button class="rond" id="ret" aria-label="Fermer">${I.x}</button><span class="marque">${titre}</span><span class="rond"></span></div>
  <h1 class="question">${question}</h1><div class="grands">${l.map(b => `<button class="grand${b.fort ? " fort" : ""}" data-c="${b.id}">${I[b.icone]}<span>${esc(b.nom)}<small>${esc(b.dit)}</small></span>${I.va}</button>`).join("")}</div></section>`);
  surClic("#ret", accueil); app.querySelectorAll("[data-c]").forEach(b => b.onclick = () => choisi(b.dataset.c));
}
const reviseZone = z => { X.lancerZone(E, z, auj()); garde(); suite(); }, reviseTheme = t => { X.lancerTheme(E, t, auj()); garde(); suite(); };
function ecranReviser() {
  const j = auj(), zones = X.zones(E, j), themes = X.themes(E, j), th = Object.fromEntries(themes.map(t => [t.th, t])), dit = t => t.dus ? `${t.dus} à revoir` : t.bonus ? (t.sus ? `Bonus : ${t.sus} vus sur ${t.sur}` : BONUS) : t.sus ? `${t.sus} vus sur ${t.sur}` : `${t.sur} à découvrir`;
  const presse = [...zones.filter(z => z.ouvert).map(z => ({ id: "z:" + z.r, nom: z.nom, dus: z.dus })), ...(X.enBase(E) ? [] : themes).map(t => ({ id: "t:" + t.th, nom: t.nom, dus: t.dus }))].sort((a, b) => b.dus - a.dus)[0];
  const appris = zones.filter(z => z.ouvert).length;
  ecranChoix("Réviser", "Que veux-tu réviser ?", [...(presse && presse.dus ? [{ id: presse.id, nom: "Le plus urgent", dit: `${presse.nom} : ${presse.dus} à revoir`, icone: "alerte", fort: true }] : []),
    { id: "anat", nom: "Anatomie", dit: appris ? `${appris} partie${appris > 1 ? "s" : ""} ouverte${appris > 1 ? "s" : ""}` : "S'ouvre avec tes leçons", icone: ICONE.Anatomie }, { id: "t:exos", nom: "Exos", dit: dit(th.exos), icone: ICONE.Exos }, { id: "t:meca", nom: "Mécanique", dit: dit(th.meca), icone: ICONE["Mécanique"] }, { id: "t:nerfs", nom: "Nerfs", dit: dit(th.nerfs), icone: ICONE.Nerfs }, { id: "t:physio", nom: "Physiologie", dit: dit(th.physio), icone: ICONE.Physiologie }, { id: "t:sante", nom: "Santé", dit: dit(th.sante), icone: ICONE["Santé"] }],
  c => c === "anat" ? ecranZones() : c[0] === "z" ? reviseZone(c.slice(2)) : reviseTheme(c.slice(2)));
}
function ecranZones() {
  const j = auj(), l = X.zones(E, j), rien = !l.some(z => z.ouvert), art = X.themes(E, j).find(t => t.th === "arts");
  montre(`<section class="ecran"><div class="tete"><button class="rond" id="ret" aria-label="Retour">${I.retour}</button><span class="marque">Réviser</span><span class="rond"></span></div>
  <h1 class="question">Quelle partie veux-tu réviser ?</h1>${rien ? `<p class="doux petit">Elles s'ouvrent avec tes leçons. Les articulations sont déjà ouvertes.</p>` : ""}${monCorps(n => X.eclat(E, n, j))}
  <div class="zones">${l.map(z => `<button class="option" data-z="${z.r}"${z.ouvert ? "" : " disabled"}>${esc(z.nom)}<small>${!z.ouvert ? "Pas encore appris" : z.dus ? `${z.dus} à revoir` : "À jour"}</small></button>`).join("")}<button class="option" data-t="arts">${esc(art.nom)}<small>${art.dus ? `${art.dus} à revoir` : `${art.sus} sur ${art.sur}`}</small></button></div></section>`);
  surClic("#ret", ecranReviser); app.querySelectorAll("[data-z]").forEach(b => b.onclick = () => reviseZone(b.dataset.z)); surClic("[data-t]", () => reviseTheme("arts"));
}

/* ---------- Les flashcards ----------
   Une question, ta réponse dans ta tête, puis tu retournes la carte et tu dis si tu savais. Le paquet, l'ordre et la mémoire : moteur.js.
   L'image ne bouge pas : seule la carte se retourne. Pour une attache, l'os se colore à l'endroit exact au moment où tu la retournes. */
const ditPaquet = p => [p.dues && `${p.dues} à revoir`, p.neuves && `${p.neuves} nouvelle${p.neuves > 1 ? "s" : ""}`, p.encore && `${p.encore} pour t'entraîner`].filter(Boolean).join(", ");
const ouvreFlash = c => { X.lancerFlash(E, c, auj()); garde(); suite(); };
function ecranFlash() {
  const j = auj(), c = { ...X.choixFlash(E, j) }, puce = (q, v, nom, ferme) => `<button class="puce" data-${q}="${v}"${ferme ? " disabled" : ""}>${esc(nom)}</button>`;
  montre(`<section class="ecran flash-choix"><div class="tete"><button class="rond" id="ret" aria-label="Fermer">${I.x}</button><span class="marque">Flashcards</span><span class="rond"></span></div>
  <h1 class="question">Que veux-tu savoir par cœur ?</h1><div class="image"></div>
  <div class="puces" role="group" aria-label="Partie du corps">${puce("fr", "tout", "Tout le corps")}${X.REGIONS.map(([r, nom]) => puce("fr", r, nom, !X.OUVERTES.includes(r))).join("")}</div>
  <div class="puces quoi" role="group" aria-label="Ce que tu apprends">${Object.entries(X.FLASH).map(([k, nom]) => puce("fk", k, nom)).join("")}</div>
  <div class="su-f" aria-live="polite"></div><button class="gros" id="go"></button></section>`);
  const image = () => { $(".image").innerHTML = monCorps(n => X.eclat(E, n, j), 0, { zoom: zoomDe(c.r === "tout" ? null : c.r), fixe: c.r !== "tout" }); window.Trois?.monte(app); };
  const dit = () => {
    const p = X.paquetFlash(E, c, j), s = E.seance, reste = s?.type === "flash" && s.jour === j && s.flash.r === c.r && s.flash.k === c.k ? X.resteFlash(s) : 0, pc = Math.round(100 * p.apprises / p.sur), go = $("#go");
    app.querySelectorAll("[data-fr]").forEach(b => b.setAttribute("aria-pressed", b.dataset.fr === c.r)); app.querySelectorAll("[data-fk]").forEach(b => b.setAttribute("aria-pressed", b.dataset.fk === c.k));
    $(".su-f").innerHTML = `<span>Tu en sais <b>${p.apprises}</b> sur ${p.sur}</span>${jauge2({ appris: pc, retenu: Math.round(100 * p.retenues / p.sur) })}`;
    go.disabled = !reste && !p.cartes.length; go.innerHTML = reste ? `Reprendre<small>Encore ${reste} carte${reste > 1 ? "s" : ""}</small>` : `Commencer<small>${p.cartes.length ? ditPaquet(p) : "Tes révisions du jour s'en occupent"}</small>`;
  };
  image(); dit(); surClic("#ret", accueil); surClic("#go", () => ouvreFlash(c));
  app.querySelectorAll("[data-fr]").forEach(b => b.onclick = () => { if (c.r === b.dataset.fr) return; c.r = b.dataset.fr; image(); dit(); }); app.querySelectorAll("[data-fk]").forEach(b => b.onclick = () => { c.k = b.dataset.fk; dit(); });
}
/* L'autre côté : la réponse en grand, puis ce qui aide à la garder. Tout vient des fiches. */
function dosFlash(c) {
  const ligne = (b, k) => `<p class="bout"><i class="pastille ${b}"></i>${attache(c.n, k)}</p>`, m = X.M[c.n];
  if (c.k === "os") { const s = X.OS[c.o]; return { r: esc(s.nom), plus: `${s.os ? `Sur : ${esc(X.min1(X.OS[s.os].nom))}. ` : ""}${esc(s.fait)}` }; }
  if (c.k === "nom") return { r: esc(m.nom) + (m.e ? " ★" : ""), plus: esc(m.sous || m.g) };
  if (c.k === "bouts") return { r: c.faits.length > 1 ? ligne("depart", "ins") + ligne("arrivee", "ter") : X.FAITS[c.faits[0]].k === "ins" ? ligne("depart", "ins") : ligne("arrivee", "ter"), plus: esc(X.autreSens(c.n)) };
  const sec = c.id.endsWith(".sec"), code = X.FAITS[`m${c.n}.act`].code, principal = m.act.find(a => a.c.includes(code)), autres = m.act.filter(a => !/discuté/.test(a.t) && (a !== principal || sec && a.c.length > 1)), geste = a => `<div class="geste"><span>${esc(a.t)}</span>${pilule(a.plan)}</div>`;
  return sec ? { r: `<div class="gestes">${autres.map(geste).join("")}</div>` } : { r: `${esc(principal.t)} ${pilule(principal.plan)}`, plus: autres.length ? `Et aussi : ${autres.map(a => esc(X.min1(a.t))).join(" ; ")}` : "" };
}
const quandF = (n, su) => n === null ? "Au prochain quiz" : n === 0 ? (su ? "Encore une fois" : "Elle revient vite") : n === 1 ? "Demain" : n < 28 ? `Dans ${n} jours` : `Dans ${Math.round(n / 30) || 1} mois`;
const faitFlash = s => { const n = new Set(s.items.map(i => i.c)).size; return (n - X.resteFlash(s)) / n; };
function ecranCarteFlash(it, o) {
  const s = E.seance, j = auj(), c = X.FLASHS[it.c], f = X.questionFlash(it.c), bouts = c.k === "bouts", reste = X.resteFlash(s), anime = !calme() && !!Element.prototype.animate, d = dosFlash(c), recto = `<small>${esc(f.sur)}</small><p class="q">${esc(f.q)}</p>`, verso = `<small>${esc(f.titre)}</small><div class="r">${d.r}</div>${d.plus ? `<p class="aide-f">${d.plus}</p>` : ""}`; let vue = false, fini = false;
  const mesure = (h, cl) => { const t = document.createElement("div"); t.className = `flash mesure ${cl}`; t.innerHTML = h; app.append(t); const n = Math.ceil(t.getBoundingClientRect().height); t.remove(); return n; };
  montre(`<section class="ecran">${barre({ ...o, fait: faitFlash(s) })}<p class="retour">${it.reprise ? "On la retente" : it.neuf ? "Nouvelle carte" : "Déjà vue"} · ${reste > 1 ? `encore ${reste}` : "la dernière"}</p>
  <div class="scene">${dessin(c.k === "os" ? imageDe("o-" + c.o) : bouts ? { mode: "attache", n: c.n, cache: 1 } : imageDe("m" + c.n))}</div>
  <div class="flash" id="carte" tabindex="-1" style="height:${Math.max(mesure(recto, ""), mesure(verso, "dos"))}px">${recto}</div><div class="bas-f"><button class="gros" id="voir">Retourner la carte<small>Réponds d'abord dans ta tête</small></button></div></section>`);
  const k = $("#carte"), serre = () => { for (let i = 1; i < 5 && k.scrollHeight > k.clientHeight + 1; i++) k.dataset.serre = i; };   // un texte long se serre jusqu'à tenir
  const juge = su => {
    if (fini) return; fini = true; X.repondreFlash(E, s, su, j); garde(); if (su) { son(SON_OK, .7); tac(); } pousseJauge({ fait: faitFlash(s), monte: 0 }, 0);
    if (!anime) return suite(); k.animate([{ transform: "none", opacity: 1 }, { transform: `translateX(${su ? 44 : -44}px)`, opacity: 0 }], { duration: 150, easing: "ease-in", fill: "forwards" }).onfinish = () => { if (k.isConnected) suite(); };
  };
  const dos = () => {
    k.classList.add("dos"); delete k.dataset.serre; k.innerHTML = verso; serre();
    $(".bas-f").innerHTML = `<button class="gros non" id="non">Pas encore<small>${quandF(X.quandFlash(E, s, false, j), false)}</small></button><button class="gros" id="oui">Je savais<small>${quandF(X.quandFlash(E, s, true, j), true)}</small></button>`;
    surClic("#non", () => juge(false)); surClic("#oui", () => juge(true)); neLe = performance.now(); k.focus({ preventScroll: true });   // un lecteur d'écran lit la réponse, puis arrive aux deux boutons
    if (!$(".scene .modele")) return; if (bouts) return Visite.revele(c.faits.length > 1 ? undefined : X.FAITS[c.faits[0]].k); if (c.k === "nom") Trois.ditNom(c.n); Trois.moment({ ok: false });   // c'est le muscle, ou l'os, qui répond
  };
  const retourne = () => {
    if (vue) return; vue = true; if (!anime) return dos(); const tourne = (a, b, ms, e) => k.animate([{ transform: `perspective(900px) rotateY(${a}deg)` }, { transform: `perspective(900px) rotateY(${b}deg)` }], { duration: ms, easing: e });
    tourne(0, 90, 110, "ease-in").onfinish = () => { if (!k.isConnected) return; dos(); tourne(-90, 0, 190, "cubic-bezier(.22,1,.36,1)"); };
  };
  serre(); surClic("#quit", o.quitter); surClic("#voir", retourne); k.onclick = retourne;
}

/* ---------- Le livre : des fiches à lire, puis « Teste-toi » ---------- */
let ouPlace = {};   // où en était la liste, pour y revenir
const garderPlace = k => { const l = $(".defile"); if (l) ouPlace[k] = l.scrollTop; }, remettre = k => { const l = $(".defile"); if (l) l.scrollTop = ouPlace[k] || 0; };
const dansJours = n => n <= 0 ? "aujourd'hui" : n === 1 ? "demain" : `dans ${n} jours`;
/* L'état d'une fiche en quelques mots : c'est la preuve qui compte, pas le score. */
function etatFiche(f) {
  const x = (E.lues || {})[f.id], n = X.passage(E, f.id), j = auj();
  if (X.acquise(E, f.id)) return `<b class="su">${I.ok}</b>${x.du <= j ? "Acquise · à revérifier" : "Acquise"}`;
  if (n) return x.du <= j ? `<b class="du">Rappel J${X.RAPPELS[n - 1]} · aujourd'hui</b>` : `Rappel J${X.RAPPELS[n - 1]} · ${dansJours(x.du - j)}`;
  return x && x.total ? "À relire" : `${f.cartes.length} points clés`;
}
/* Lire : d'abord la matière, puis le chapitre, puis la fiche. mat = rien, un groupe (« Anatomie ») ou une matière (« genou »). */
function ecranFiches(mat) {
  const de = m => { const l = X.FICHES.filter(f => f.s === m); return [...l.filter(f => !X.enBonus(E, f)), ...l.filter(f => X.enBonus(E, f))]; }, GROUPES = Object.keys(ICONE), avancement = l => { const a = l.filter(f => !X.enBonus(E, f)); if (a.length) l = a; else if (!l.some(f => X.passage(E, f.id))) return BONUS; const n = l.filter(f => X.acquise(E, f.id)).length, k = l.filter(f => X.passage(E, f.id)).length; return n ? `${n} sur ${l.length} acquise${n > 1 ? "s" : ""}` : k ? `${k} sur ${l.length} en cours` : `${l.length} fiche${l.length > 1 ? "s" : ""}`; };
  const fini = l => { const a = l.filter(f => !X.enBonus(E, f)); return (a.length ? a : l).every(f => X.acquise(E, f.id)); }, matieres = g => X.MATIERES.filter(m => m.g === g);
  if (!mat) {
    const dues = X.fichesDues(E, auj());
    return ecranChoix("Lire", "Que veux-tu lire ?", [...(dues.length ? [{ id: "rappel", nom: "Rappels du jour", dit: dues.length > 1 ? `${dues.length} fiches à vérifier` : dues[0].titre, icone: "alerte", fort: true }] : []), { id: "ensembles", nom: "Les ensembles", dit: "L'os, puis ses muscles", icone: "cube" }, ...GROUPES.map(g => ({ id: g, nom: g, dit: avancement(matieres(g).flatMap(m => de(m.id))), icone: ICONE[g] }))],
      c => { if (c === "rappel") return ouvreFiche(dues[0].id); if (c === "ensembles") { ouPlace[c] = 0; return Visite.liste(); } const l = matieres(c), k = l.length > 1 ? c : l[0].id; ouPlace[k] = 0; ecranFiches(k); });
  }
  const groupe = GROUPES.includes(mat), M_ = X.MATIERES.find(m => m.id === mat), avant = groupe || matieres(M_.g).length === 1 ? undefined : M_.g;
  const lignes = groupe ? matieres(mat).map(m => `<button class="option court" data-m="${m.id}">${esc(m.nom)}<small>${fini(de(m.id)) ? `<b class="su">${I.ok}</b>` : ""}${avancement(de(m.id))}</small></button>`) : de(mat).map((f, i, l) => `${X.enBonus(E, f) && (!i || !X.enBonus(E, l[i - 1])) ? `<h2 class="rubrique">${BONUS}</h2>` : ""}<button class="option court" data-f="${f.id}">${esc(f.titre)}<small>${etatFiche(f)}</small></button>`);
  montre(`<section class="ecran"><div class="tete"><button class="rond" id="ret" aria-label="Retour">${I.retour}</button><span class="marque">Lire</span><span class="rond"></span></div>
  <h1 class="question">${groupe ? mat : esc(M_.nom)}</h1><div class="liste${groupe ? " deux" : ""} defile">${lignes.join("")}</div></section>`);
  remettre(mat); surClic("#ret", () => ecranFiches(avant));
  app.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { garderPlace(mat); ouPlace[b.dataset.m] = 0; ecranFiches(b.dataset.m); });
  app.querySelectorAll("[data-f]").forEach(b => b.onclick = () => { garderPlace(mat); ouvreFiche(b.dataset.f); });
}
const testeFiche = id => { X.lancerFiche(E, id, auj()); garde(); suite(); };
/* Jour de vérification : on se teste avant de relire, sinon on ne prouve rien. */
function ouvreFiche(id) {
  const f = X.FICHE[id], x = (E.lues || {})[id]; if (!X.aProuver(E, id, auj()) || x.lu === auj()) return ecranLire(id);
  montre(`<section class="ecran centre"><div class="tete"><button class="rond" id="ret" aria-label="Retour">${I.retour}</button><span class="marque">Fiche</span><span class="rond"></span></div>
  <div class="preuve"><h1>Tu t'en souviens ?</h1><p><b>${esc(f.titre)}</b></p><p class="doux">On vérifie sans relire. Cherche d'abord la réponse dans ta tête.</p></div>
  <button class="gros" id="go">Teste-toi<small>${X.acquise(E, id) ? "Rappel de longue durée" : `Rappel J${X.RAPPELS[X.passage(E, id) - 1]}`}</small></button><button class="lien" id="relire">Relire d'abord (rappel remis à demain)</button></section>`);
  surClic("#ret", () => ecranFiches(f.s)); surClic("#go", () => testeFiche(id)); surClic("#relire", () => ecranLire(id));
}
/* Une ligne de fiche : le nom en gras, puis l'essentiel. Avec une image, toucher la ligne la montre en haut. */
const imageNerf = x => ({ mode: "exo", l: x.lots.flatMap(l => l.m), seuls: true });
/* L'image d'une fiche Santé : m32 un muscle, n-radial un nerf, o-tibia un os, l-… ou a-… un ligament ou une articulation. */
const imageDe = k => { if (/^m\d/.test(k)) return { vue: D.vues.find(v => v.m.includes(+k.slice(1))).id, mode: "montre", n: +k.slice(1) }; if (k.startsWith("n-")) return imageNerf(X.NERF[k.slice(2)]); if (k.startsWith("o-")) { const s = X.OS[k.slice(2)]; return { vue: s.vue, mode: "point", points: s.points, os: s.id }; } return { mode: "point", os: k }; };
const REPERE = "Toi, tu repères et tu orientes. Le diagnostic, c'est le médecin.";
function ligneFiche(id) {
  const c = X.CARTES[id];
  if (c.du) { const x = X.DUR[c.du]; return { nom: x.nom || X.EXO[c.du].nom, im: { pose: c.du }, h: `<span><i>Bras de levier le plus long</i> : ${esc(X.min1(x.d[x.bon]))}.</span>${x.moins === null ? "" : `<span><i>Le plus court</i> : ${esc(X.min1(x.d[x.moins]))}.</span>`}` }; }
  if (c.ca) { const x = X.CALCUL[c.ca]; return { nom: x.nom, h: `<span class="dit">${esc(x.dit)}.</span><span>${esc(x.ex)}</span>` }; }
  if (c.ph) { const x = X.PHY[c.ph]; return { nom: x.nom, im: x.im && imageDe(x.im), h: `${x.dit ? `<span class="dit">${esc(x.dit)}.</span>` : ""}<span>${esc(x.fait)}</span>` }; }
  if (c.t === "unite0") { const u = X.U0[c.id.slice(2)]; return { nom: u.titre, plan: u.plan, im: u.figure !== undefined && { figure: u.figure }, h: `${u.texte ? `<span>${esc(u.texte)}</span>` : ""}${u.mots.map(m => `<span><i>${esc(m[0])}</i> : ${esc(m[1])}.</span>`).join("")}` }; }
  if (c.t === "os") { const s = X.OS[c.id.slice(2)]; return { nom: s.nom, sous: s.os && `Sur : ${X.min1(X.OS[s.os].nom)}`, im: { vue: s.vue, mode: "point", points: s.points, os: s.id }, h: `<span>${esc(s.fait)}</span>` }; }
  if (c.t === "exo") { const x = X.EXO[c.x]; return { nom: x.nom, plan: x.plans ? null : x.plan, im: { duo: x.id }, h: `<span><i class="bouge">${x.im ? "Travaillent le plus" : "Font le mouvement"}</i> : ${esc(x.tb)}.</span>${x.tt ? `<span><i class="tient">${x.im ? "Aident" : "Tiennent"}</i> : ${esc(x.tt)}.</span>` : ""}${X.mecaDe(x).map(l => `<span><i>${esc(l[0])}</i> : ${esc(X.min1(l[1]))}</span>`).join("")}` }; }
  if (c.t === "nerf") { const x = X.NERF[c.nf]; return { nom: x.nom, sous: x.de && `Branche ${X.duNerf(x.de)}`, im: imageNerf(x), h: `${x.clair ? `<span class="dit">${esc(x.clair)}</span>` : ""}<span><i>Ses muscles</i> : ${esc(X.min1(X.listeLots(x.id)))}.</span>${x.rac ? `<span><i>Racines</i> : ${X.racines(x.id)}</span>` : ""}${x.note ? `<span>${esc(x.note)}</span>` : ""}` }; }
  if (c.t === "art" || c.t === "lig") { const a = X.ART[c.a]; return { nom: a.nom, im: { mode: "point", os: a.id }, h: `<span>${esc(a.fait)}</span>${a.entre ? `<span><i>Entre</i> : ${esc(X.min1(a.entre))}.</span>` : ""}${a.forme ? `<span><i>Type</i> : ${esc(X.min1(X.FORMES[a.forme]))}, ${esc(X.FORME_DIT[a.forme])}.</span>` : ""}${a.de && a.a ? `<span><i>Il va de</i> : ${esc(X.min1Lieu(a.de))}, <i>à</i> : ${esc(X.min1Lieu(a.a))}.</span>` : ""}` }; }
  const m = X.M[c.n], v = D.vues.find(v => v.m.includes(c.n));
  return { nom: m.nom, sous: m.sous, etoile: m.e, im: { vue: v.id, mode: "montre", n: c.n }, h: `<span class="gestes">${m.act.map(a => `<span class="geste"><span>${esc(a.t)}</span>${pilule(a.plan)}</span>`).join("")}</span><span><i>${mots(c.n)[0]}</i> : ${attache(c.n, "ins")}</span><span><i>${mots(c.n)[1]}</i> : ${attache(c.n, "ter")}</span>${noteSens(c.n)}` };
}
function ecranLire(id) {
  X.lireFiche(E, id, auj()); garde();
  const f = X.FICHE[id], l = f.cartes.map(ligneFiche), src = X.sourcesDe(f), x = E.lues[id], n = X.passage(E, id), livre = X.pagesDe(f), liens = src.filter(s => s[2]);
  for (const a of l) if (a.im && !dessin(a.im)) a.im = null;   // pas de tracé pour ce ligament, ou téléphone sans 3D
  const debut = l.findIndex(a => a.im);
  const premiere = f.fig ? dessin({ phys: f.fig.nom, noms: true }) : debut >= 0 ? dessin(l[debut].im) : "";
  montre(`<section class="ecran"><div class="tete"><button class="rond" id="ret" aria-label="Retour">${I.retour}</button><span class="marque">Fiche</span><span class="rond"></span></div>
  <h1 class="question">${esc(f.titre)}<small>${esc(X.MATIERES.find(m => m.id === f.s).nom)}</small></h1>${premiere ? `<div class="vignette">${premiere}</div>` : ""}
  <div class="lecture defile">${f.s.startsWith("s-") ? `<p class="repere">${REPERE}</p>` : ""}${l.map((a, i) => { const h = `<b>${esc(a.nom)}${a.etoile ? " ★" : ""} ${a.plan ? pilule(a.plan) : ""}${a.sous ? `<small>${esc(a.sous)}</small>` : ""}</b>${a.h}`; return a.im && !f.fig ? `<button class="point-cle" data-i="${i}" aria-pressed="${i === debut}">${h}</button>` : `<div class="point-cle">${h}</div>`; }).join("")}
  <details class="sources"><summary>D'où ça vient (${src.length})</summary>${livre.length ? `<p><b>${esc(D.livre)}</b>, p. ${livre.join(", ")}.</p>${liens.length ? "<p>Pour recouper. En cas de désaccord, l'appli suit le livre.</p>" : ""}` : ""}${liens.map(s => `<a href="${esc(s[2])}" target="_blank" rel="noopener">${esc(s[0])} (${s[1]})</a>`).join("")}</details></div>
  <button class="gros" id="go">Teste-toi<small>${n ? `Pour t'entraîner. Prochain rappel : ${dansJours(Math.max(1, x.du - auj()))}` : x.total ? `Ton meilleur : ${x.justes} sur ${x.total}` : "Une dizaine de questions, sans la fiche"}</small></button></section>`);
  surClic("#ret", () => ecranFiches(f.s)); surClic("#go", () => testeFiche(id));
  app.querySelectorAll("[data-i]").forEach(b => b.onclick = () => { if (b.getAttribute("aria-pressed") === "true") return; app.querySelectorAll("[data-i]").forEach(o => o.setAttribute("aria-pressed", o === b)); $(".vignette").innerHTML = dessin(l[b.dataset.i].im) || ""; window.Trois?.monte(app); });
}

/* ---------- La série de jours ---------- */
const jours = n => `${n} jour${n > 1 ? "s" : ""}`;
const faitAuj = j => !!(E.jours[j] || {}).fini;
const boutonSerie = j => { const s = X.rattrape(E.serie, j); return `<button class="serie ${faitAuj(j) ? "allumee" : ""}" id="serie" aria-label="Ta série : ${jours(s.n)}. Voir le détail">${I.flamme}<b>${s.n}</b></button>`; };
const NOM_JOUR = ["L", "M", "M", "J", "V", "S", "D"], ETAT = { fait: "séance faite", joker: "joker", rien: "rien", auj: "aujourd'hui, pas encore", avenir: "à venir" };
const grille = (j, n) => `<div class="semaine">${NOM_JOUR.map(x => `<span aria-hidden="true">${x}</span>`).join("")}${X.semaineDe(E, j, n).map(x => `<i class="${x.etat}${x.d === j ? " ici" : ""}" role="img" aria-label="${ETAT[x.etat]}">${x.etat === "fait" ? I.ok : x.etat === "joker" ? "J" : ""}</i>`).join("")}</div>`;
/* Le dernier bug noté par la page (voir index.html), avec la version du téléphone : il est sur la capture que les testeurs envoient. */
const bug = () => { try { const b = JSON.parse(localStorage.getItem("rotule.bugs") || "[]").filter(x => Date.now() - x.j < 30 * 864e5).pop(), u = navigator.userAgent, v = /(Version|Chrome)\/([\d.]+)/.exec(u) || /(iPhone OS|CPU OS) ([\d_]+)/.exec(u) || []; return b && `Bug du ${new Date(b.j).toLocaleDateString("fr-FR", { day: "numeric", month: "long" }).replace(/^1 /, "1er ")} (${/iPhone|iPad/.test(u) ? "iOS" : v[1] === "Version" ? "Safari" : "Chrome"} ${(v[2] || "?").split(/[._]/).slice(0, 2).join(".")}) : ${b.q}`; } catch (_) { return ""; } };
/* fete : la première séance du jour vient de finir, on la fête puis on continue */
function ecranSerie(fete) {
  const j = auj(), s = X.rattrape(E.serie, j), cap = X.CAPS.find(c => c > s.n), jok = X.jokersRestants(E.serie, j), fait = faitAuj(j), record = Math.max(s.record || 0, s.n);
  const mot = fete ? (X.CAPS.includes(s.n) ? `Cap des ${s.n} jours passé.` : s.n === 1 ? "C'est parti. Reviens demain pour le 2e." : "Et un jour de plus.") : fait ? "C'est fait pour aujourd'hui." : s.n ? "Une séance aujourd'hui et elle grandit." : "Une séance et elle démarre.";
  montre(`<section class="ecran centre${fete ? " serie-fete" : ""}">${fete ? "" : `<div class="tete"><button class="rond" id="ret" aria-label="Fermer">${I.x}</button><span class="marque">Ta série</span><span class="rond"></span></div>`}
  <div class="pousse"></div><div class="flamme ${fait ? "allumee" : ""} ${fete ? "fete" : ""}">${I.flamme}</div><p class="score${fete && !calme() ? " roule" : ""}">${fete && !calme() ? `<i aria-hidden="true">${Math.max(0, s.n - 1)}</i>` : ""}<b>${s.n}</b></p><h1>${s.n > 1 ? "jours de suite" : "jour"}</h1><p class="doux" style="padding:6px 0 18px">${mot}</p>
  ${grille(j, fete || innerHeight < 600 ? 1 : innerHeight < 700 ? 2 : 4)}<div class="pousse"></div>
  <div class="gains">${cap ? `<div><span>Prochain cap</span><b>${jours(cap)}</b></div>` : ""}<div><span>Ton record</span><b>${jours(record)}</b></div><div><span>Jokers cette semaine</span><b>${jok} sur 2</b></div></div>
  ${fete ? "" : `<p class="petit doux note-bas">${esc(bug() || "Une séance dans la journée suffit. Un jour raté : un joker part tout seul.")}</p>`}<button class="gros" id="go">Continuer${fete ? "" : `<small>${esc(annonce())}</small>`}</button></section>`);
  surClic("#ret", accueil); surClic("#go", fete || lance);
}

/* ---------- Ce que tu vises : pour ceux qui ont commencé avant qu'on le demande ---------- */
function ecranVise(suite) {
  montre(`<section class="ecran"><div class="tete"><span class="marque" style="padding-left:8px">Rotule</span></div>
  <h1 style="margin-top:18px">Quel niveau vises-tu ?</h1><p class="doux" style="margin-top:8px">Ça règle ce que tu apprends et à quel point c'est dur. Tu peux changer dans les réglages.</p>
  ${niveauxVises()}</section>`);
  choisitVise(() => { garde(); suite(); });
}
/* ---------- Ta priorité : par quoi l'appli commence ----------
   Demandée une seule fois, quand la suite n'est ni un os ni un muscle. Elle se change quand on veut, dans les réglages ou dans « Où tu en es ». */
function ecranPriorite(suite, retour = accueil) {
  const b = (v, icone, nom, dit) => `<button class="grand${E.reglages.prio === v ? " fort" : ""}" data-c="${v}">${I[icone]}<span>${nom}<small>${dit}</small></span>${I.va}</button>`;
  montre(`<section class="ecran prio"><div class="tete"><button class="rond" id="ret" aria-label="Fermer">${I.x}</button><span class="marque">Ta priorité</span><span class="rond"></span></div>
  <h1 style="margin-top:10px">Quelle est ta priorité ?</h1><p class="doux" style="margin-top:8px">L'appli commence par ça. Le reste attend, rien n'est perdu.</p>
  <div class="image">${monCorps(n => X.eclat(E, n, auj()), -.24)}</div><div class="grands">${b("base", "silhouette", "Os et muscles", "Nom, origine, terminaison, action")}${b("tout", "chemin", "Tout le programme", X.durete(E).rang < 2 ? "Avec les articulations et les exos" : "Avec les nerfs, la physio et la santé")}</div>
  <p class="petit doux" style="text-align:center;padding-bottom:6px">Tu peux changer dans les réglages.</p></section>`);
  surClic("#ret", retour); app.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { X.prioriser(E, b.dataset.c); garde(); suite(); });
}
function lance() {
  if (E.correction) return correction();
  if (!E.reglages.metier && E.reglages.vise) E.reglages.metier = X.METIER_DE[E.reglages.vise]; if (!E.seance && !E.reglages.vise) return ecranVise(lance); if (X.demandePrio(E, auj())) return ecranPriorite(lance);
  if (!E.seance) { const s = X.suivant(E, auj()); if (!s) return accueil(); E.seance = X.composer(E, s, auj()); garde(); }
  suite();
}

/* ---------- Une séance ---------- */
let depart = null;   // ce que tu savais en commençant cette leçon : à la fin, on voit s'allumer ce qui est neuf
const forces = j => Object.fromEntries(D.muscles.map(m => [m.n, X.eclat(E, m.n, j)]));
function suite() {
  const s = E.seance; if (depart?.s !== s) depart = { s, f: forces(auj()) }; while (s.i < s.items.length && (s.items[s.i].juste !== undefined || s.items[s.i].vue)) s.i++;
  if (s.i >= s.items.length) return bilan();
  const it = s.items[s.i], o = { fait: s.i / s.items.length, crans: crans(s), quitter: () => { garde(); accueil(); } };
  if (it.t === "fiche") return ecranFiche(X.CARTES[it.c], { ...o, mot: it.mot, part: it.part, suite: () => { it.vue = 1; garde(); suite(); } });
  if (it.t === "visite") return Visite.ecran(X.ENS[it.e], it.v, { ...o, k: it.k, note: k => { it.k = k; garde(); }, suite: () => { it.vue = 1; garde(); suite(); } });
  if (it.t === "sac") return ecranSac(it, o);
  if (it.t === "flash") return ecranCarteFlash(it, o);
  if (it.t === "geste") return ecranGeste(X.FAITS[it.f], { ...o, suite: () => { it.vue = 1; garde(); suite(); } });
  let force = 0, gagne = false; const su = () => (E.faits[it.q.f] || {}).e || 0, mot = s.secret ? `Examen blanc · ${s.i + 1} sur ${s.items.length}` : s.type === "quiz" ? motBoss(s, X.pense(it.q)) : it.mot || (it.devine ? "Avant d'apprendre : essaie de deviner" : it.avant ? "Avant d'apprendre : à ton avis ?" : it.reprise ? "On retente" : ""), compte = !s.secret && !it.avant && !it.devine;
  ecranQuestion(it.q, { ...o, mot, passer: !!it.q.ecrire || !!it.avant || !!it.devine, cache: !!it.cache, niv: it.niv, devine: !!it.devine, secret: s.secret, combo: s.serie || 0, rendu: (ok, rep) => { if (s.secret) it.rep = rep; force = su(); const deja = (s.compris || []).length; X.repondre(E, s, ok, auj()); gagne = (s.compris || []).length > deja; const n = compte && !it.decouvre ? Jeu.combo(E, s, ok) : 0; garde(); return n; },
    apres: () => ({ fait: (s.i + 1) / s.items.length, quand: X.revient(E, s, it, auj()), retenu: !it.blanc && force < X.RETENU && su() >= X.RETENU, compris: gagne ? it.q.f : 0, decouvre: !!it.decouvre, monte: it.niv ? X.niveauDe(E, it.q.f) : 0 }), suite });
}
/* Où la séance change de partie : un petit trou dans la barre. On voit ce qui reste avant la suite. Dans une leçon de muscles, un trou par muscle. S'il y a trop de blocs, un trou par partie du corps. */
function crans(s) {
  if (["quiz", "examen", "saut", "flash"].includes(s.type)) return [];
  const mots = s.items.map(i => i.mot || i.t), court = mots.map(m => m.split(" · ")[0]), long = l => l.filter((m, k) => k && m !== l[k - 1]).length, l = mots.some(m => /^Muscle/.test(m)) || long(mots) > 9 ? court : mots;
  return l.flatMap((m, k) => k && m !== l[k - 1] ? [k / l.length] : []);
}
/* Le quiz qui ouvre la suite : combien il en faut, et où on en est. */
const motBoss = (s, pense) => { const n = s.items.filter(i => i.t === "q" && !i.reprise && !i.devine && !i.neutre).length, faut = X.faut(E, { total: n }), k = faut - s.justes; if (pense && s.i) return `As-tu compris ? ${k <= 0 ? "Le boss est battu" : k > n - s.total ? "Finis pour voir" : `Encore ${k} juste${k > 1 ? "s" : ""}`}`; return !s.i ? `Le boss : ${faut} justes sur ${n} pour passer` : k <= 0 ? "Le boss est battu. Finis en beauté" : k > n - s.total ? "Le boss résiste. Finis pour voir quoi revoir" : `Le boss : encore ${k} juste${k > 1 ? "s" : ""}`; };
/* L'examen blanc se corrige à la fin : une erreur par écran */
function correction() {
  const c = E.correction; if (!c || c.i >= c.l.length) { E.correction = null; garde(); return accueil(); }
  const x = c.l[c.i]; ecranQuestion(x.q, { fait: (c.i + 1) / c.l.length, mot: `Correction · ${c.i + 1} sur ${c.l.length}`, quitter: accueil, revoir: { rep: x.rep }, rendu() {}, suite: () => { c.i++; garde(); correction(); } });
}
const barre = o => o.haut ?? `<div class="barre">${o.quitter ? `<button class="rond" id="quit" aria-label="Quitter, je reprendrai ici">${I.x}</button>` : '<span style="width:12px"></span>'}<div class="jauge${o.combo > 4 ? " chaude" : ""}" role="progressbar" aria-valuenow="${Math.round(o.fait * 100)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.max(3, o.fait * 100)}%"></i>${(o.crans || []).map(x => `<s style="left:${(x * 100).toFixed(2)}%"></s>`).join("")}</div>${o.combo > 2 ? `<b class="combo" aria-label="${o.combo} justes d'affilée">×${o.combo}</b>` : ""}${o.niv ? `<span class="niveau" role="img" aria-label="Difficulté ${o.niv} sur ${X.NIVEAUX}">${[...Array(X.NIVEAUX)].map((_, i) => `<i${i < o.niv ? ' class="on"' : ""}></i>`).join("")}</span>` : ""}</div>`;

/* Bonne réponse : la jauge avance tout de suite, le compteur d'affilée monte, et un point s'allume si la question sera plus dure la prochaine fois. */
function pousseJauge({ fait, monte }, n) {
  const j = $(".barre .jauge"); if (!j) return; j.classList.add("luit"); j.firstElementChild.style.width = Math.max(3, fait * 100) + "%"; j.setAttribute("aria-valuenow", Math.round(fait * 100));
  if (n > 2) { $(".barre .combo")?.remove(); j.insertAdjacentHTML("afterend", `<b class="combo" aria-label="${n} justes d'affilée">×${n}</b>`); j.classList.toggle("chaude", n > 4); }
  document.querySelectorAll(".barre .niveau i").forEach((x, i) => { if (i < monte && !x.classList.contains("on")) x.className = "on plus1"; });
}
/* Quand la question revient, en clair. Passé un mois, on compte en mois. */
const quandRevient = n => n === 0 ? "On la refait à la fin" : n ? `<span>Rappel </span>${n < 28 ? dansJours(n) : `dans ${Math.round(n / 30) || 1} mois`}` : "";
const BRAVO = ["Juste", "Exact", "C'est ça", "Nickel", "Bien vu", "Propre"]; let bravo_ = 0; const bravo = () => BRAVO[bravo_ = (bravo_ + 1 + Math.floor(Math.random() * (BRAVO.length - 1))) % BRAVO.length];   // jamais deux fois le même mot de suite
/* Petit écran : une boîte de texte trop haute se serre, cran par cran, pour ne jamais passer sur le titre ni sur les réponses. */
function tient() {
  const b = $(".scene>.bulle"), e = $(".ecran"), s = b?.parentElement, l = $(".relie"); if ($(".verdict")) return;
  if (l) { delete l.dataset.serre; for (let i = 1; i < 5 && [...l.querySelectorAll(".rep")].some(r => r.firstElementChild.offsetHeight > r.clientHeight - 4); i++) l.dataset.serre = i; }   // « Relie » : un texte ne sort jamais de sa case
  if (!b) return; e.classList.remove("serre1", "serre2", "serre3"); for (let i = 1; i < 4 && b.offsetHeight > s.clientHeight - parseFloat(getComputedStyle(s).paddingBottom) + 1; i++) e.classList.add("serre" + i); }
function ecranQuestion(q, o) {
  let fini = false, en3d = false; const touche = q.dessin?.mode === "touche";
  const image = q.dessin ? dessin(q.dessin) : "";
  const scene = q.dessin && !image ? `<div class="scene"><p class="bulle">${esc(q.carte ? q.carte.x : X.ART[q.dessin.os].entre ? "Là où se rejoignent : " + X.min1(X.ART[q.dessin.os].entre) : X.ART[q.dessin.os].fait)}</p></div>` : q.dessin ? `<div class="scene">${image}</div>${q.trace ? `<p class="trace">${esc(X.maj(q.trace[0]))} <b>→</b> ${esc(X.min1Lieu(q.trace[1]))}</p>` : ""}` : q.trajet ? `<div class="scene"><div class="bulle trajet"><div><b>${q.mots ? q.mots[0] : "Origine"}</b>${esc(q.trajet[0])}</div><i>↓</i><div><b>${q.mots ? q.mots[1] : "Terminaison"}</b>${esc(q.trajet[1])}</div></div></div>`
    : q.phrase ? `<div class="scene"><p class="bulle">${esc(q.phrase)}</p></div>` : q.carte ? `<div class="scene"><div class="bulle">${q.carte.s ? `<small>${esc(q.carte.s)}</small>` : ""}${esc(q.carte.x)}${q.carte.plan ? `<br>${pilule(q.carte.plan)}` : ""}</div></div>` : q.relie ? "" : `<div class="pousse"></div>`;
  const enImages = q.choix.length && q.choix.every(c => c.im), plansSeuls = q.choix.length && q.choix.every(c => c.plan && c.x === c.plan);
  const bas = q.relie ? `<div class="relie"><h2>Origine</h2><h2>Terminaison</h2>${q.relie.g.map((g, i) => `<button class="rep" data-g="${g.v}"><span><small>${esc(g.s)}</small>${esc(g.x)}</span></button><button class="rep" data-d="${q.relie.d[i].v}"><span>${esc(q.relie.d[i].x)}</span></button>`).join("")}</div><button class="gros" id="valide" disabled>Valider</button>`
    : q.multi ? `<p class="compte-multi">Il y en a ${q.bon.length}.</p><div class="reponses multi">${q.choix.map((c, i) => `<button class="rep" data-m="${i}" aria-pressed="false"><span>${esc(c.x)}</span></button>`).join("")}</div><button class="gros" id="valide" disabled>Valider</button>`
    : q.ecrire ? `${q.aide ? `<p class="indice" aria-label="Ça commence par ${esc(q.aide.replace(/[·…]/g, ""))}">${esc(q.aide)}</p>` : ""}<form class="saisie" id="f"><input id="nom" type="text" aria-label="Ta réponse" placeholder="${["muscle", "trajet", "os"].includes(q.sem.g) ? "Son nom" : "Ta réponse"}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" writingsuggestions="false" enterkeyhint="done"><button class="gros" style="width:auto;min-height:54px;font-size:17px">Valider</button></form>`
    : touche ? `<button class="gros" id="valide" disabled>Touche le dessin</button>`
    : enImages ? `<div class="reponses images">${q.choix.map((c, i) => `<button class="rep" data-i="${i}" aria-label="${esc(c.x)}">${poseDur(c.im.pose, { pose: c.im.i, aria: esc(c.x) })}</button>`).join("")}</div>`
    : `<div class="reponses ${q.t === "vf" ? "deux" : ""} ${o.cache ? "cachees" : ""}">${o.cache ? `<div class="cherche"><p>Cherche dans ta tête, sans les choix.</p><button class="gros" id="jai">J'ai ma réponse</button><button class="lien" id="passe">Je ne sais pas</button></div>` : ""}${q.choix.map((c, i) => `<button class="rep" data-i="${i}">${plansSeuls ? pilule(c.plan) : `<span>${esc(c.x)}</span>${c.plan ? pilule(c.plan) : ""}`}</button>`).join("")}</div>`;
  montre(`<section class="ecran">${barre(o)}${o.mot ? `<p class="retour">${esc(o.mot)}</p>` : ""}<h1 class="question">${q.titre ? `<small>${esc(q.titre)}</small>${esc(X.maj(q.q.slice(q.titre.length + 3)))}` : esc(q.q)}</h1>${scene}${bas}${o.passer ? `<button class="lien" id="passe">Je ne sais pas</button>` : ""}</section>`);
  const bonhomme = $(".scene>.geste-svg,.scene>.duo"); if (bonhomme && bonhomme.getBoundingClientRect().height < 72) $(".scene").className = "pousse", $(".pousse").innerHTML = "";   // petit écran : trop petit pour être lu, on garde la place pour les réponses
  tient();
  const ouvre = () => { $(".cherche")?.remove(); $(".cachees")?.classList.remove("cachees"); };
  surClic("#jai", ouvre); surClic("#quit", o.quitter); en3d = !!$(".modele");
  const fin = (ok, rep) => {
    if (fini) return; fini = true; ouvre();
    if (o.secret) {   // examen blanc : on ne dit rien, on passe à la suite
      const ici = $(".ecran"); app.querySelectorAll(".rep,#valide,#passe,.saisie button,.saisie input").forEach(b => b.disabled = true);
      app.querySelectorAll("[data-i]").forEach(b => b.classList.toggle("choisi", q.choix[b.dataset.i].v === rep)); o.rendu(ok, rep); return setTimeout(() => { if (ici.isConnected) o.suite(); }, 260);
    }
    app.querySelectorAll(".rep,#valide,#passe,.saisie button,.saisie input").forEach(b => b.disabled = true);
    if (!en3d && (touche || q.dessin?.mode === "montre")) { const v = X.VUE[q.dessin.vue]; app.querySelectorAll(".dessin [data-n]").forEach(g => { g.classList.remove("choisi"); if (+g.dataset.n === q.bon) g.classList.add("bonne"); else if (touche && rep !== undefined && +g.dataset.n === rep) g.classList.add("ratee"); }); }
    if (q.multi) { const c = $(".compte-multi"), v = c.previousElementSibling; if (v && !v.textContent.trim()) v.remove(); c.outerHTML = `<div class="scene">${q.sem.g === "tousFait" ? dessin({ vue: D.vues.find(v => v.m.includes(q.sem.n)).id, mode: "montre", n: q.sem.n }) : q.sem.g === "exoMvts" ? geste(q.sem.x, true) : dessin(q.sem.g === "tousQui" ? { mode: "exo", l: q.bon, seuls: true } : q.sem.g === "nerfTous" ? { mode: "exo", l: q.bon.filter(m => !X.LOT[m].part).flatMap(m => X.LOT[m].m), seuls: true } : { mode: "exo", x: q.sem.x, seuls: true })}</div>`;   // la réponse se voit aussi sur le corps
      const z = $(".multi").previousElementSibling, k = v?.isConnected && v.querySelector(".bulle"); if (z.clientHeight < 96 || k && k.offsetHeight > v.clientHeight) z.remove();   // pas la place : on garde la question lisible
      window.Trois?.monte(app); }
    if (q.multi) app.querySelectorAll(".multi [data-m]").forEach(b => { const v = q.choix[b.dataset.m].v, pris = (rep || []).includes(v), bon = q.bon.includes(v); b.classList.remove("choisi"); b.classList.add(bon ? "bonne" : pris ? "ratee" : "eteint"); if (bon && !pris && !ok) b.classList.add("oubliee"); });
    if (!q.relie && !touche) app.querySelectorAll("[data-i]").forEach(b => { const c = q.choix[b.dataset.i]; b.classList.add(c.v === q.bon ? "bonne" : c.v === rep ? "ratee" : "eteint"); });
    if (enImages) app.querySelectorAll("[data-i]").forEach(b => { const c = q.choix[b.dataset.i]; b.innerHTML = poseDur(c.im.pose, { pose: c.im.i, levier: true, aria: esc(c.x) }); });
    if (["dur", "durMoins"].includes(q.sem.g) && $(".scene")) $(".scene").innerHTML = poseDur(q.sem.du, { pose: X.DUR[q.sem.du].t[q.bon], levier: true });   // la bonne position en grand, avec son bras de levier
    const n = o.rendu(ok, rep) || 0, a = o.apres?.() || {}, or = ok && n > 0 && n % 5 === 0;
    if ($(".scene .modele")) { if (touche) Trois.corrige(q.bon, rep, { or }); else { if (q.dessin?.mode === "montre" && q.sem.g === "muscle") Trois.ditNom(q.dessin.n); Trois.moment({ ok, or }); } }   // c'est le muscle qui répond
    if (ok && o.apres) pousseJauge(a, n); else if (!ok) { $(".barre .combo")?.remove(); $(".barre .chaude")?.classList.remove("chaude"); } if (ok) { son(sonJuste(n)); tac(); } else if (rep !== undefined && !o.revoir && !o.devine && !o.muet) son(SON_FAUX, .5); if (o.vite && ok) { const ici = $(".ecran"); return void setTimeout(() => { if (ici.isConnected) o.suite(); }, 430); } if (!o.muet) { verdict(q, ok, rep, { ...o, ...a, combo: n }); plusTard = null; hisse(q, ok); montreReponse(q, ok, or); recadre(ok); }
  };
  surClic("#passe", () => fin(false));
  app.querySelectorAll("[data-i]").forEach(b => b.onclick = () => { const c = q.choix[b.dataset.i]; fin(c.v === q.bon, c.v); });
  if (q.ecrire) { const c = $("#nom"); $("#f").onsubmit = e => { e.preventDefault(); if (!c.value.trim()) return c.focus(); c.blur(); fin(X.ecritJuste(q, c.value), c.value); }; }
  if (touche) { let pris = null; const svg = $(".dessin"), v = $("#valide"), tape = (x, y) => { if (fini) return; const n = en3d ? Trois.sous(x, y) : muscleSous(svg, x, y); if (n === null) return; pris = n; if (en3d) Trois.choisit(n); else svg.querySelectorAll("[data-n]").forEach(g => g.classList.toggle("choisi", +g.dataset.n === n)); v.disabled = false; v.textContent = "Valider"; }; if (en3d) svg.addEventListener("touche3d", e => tape(e.detail.x, e.detail.y)); else svg.onclick = e => tape(e.clientX, e.clientY); v.onclick = () => fin(pris === q.bon, pris); }
  if (q.multi) { const v = $("#valide"), pris = () => [...app.querySelectorAll('.multi [data-m][aria-pressed="true"]')].map(b => q.choix[b.dataset.m].v); app.querySelectorAll(".multi [data-m]").forEach(b => b.onclick = () => { const p = b.getAttribute("aria-pressed") !== "true"; if (p && pris().length >= q.bon.length) return; b.setAttribute("aria-pressed", p); b.classList.toggle("choisi", p); v.disabled = pris().length < q.bon.length; }); v.onclick = () => { const l = pris(); fin(l.length === q.bon.length && l.every(n => q.bon.includes(n)), l); }; }
  if (q.relie) relier(q, fin, o.secret);
  if (o.revoir) fin(false, o.revoir.rep);
}
/* Le muscle sous le doigt. À côté ? On prend le plus proche dans un rond de 44 px. */
function muscleSous(svg, cx, cy) {
  const m = svg.getScreenCTM().inverse(), gs = [...svg.querySelectorAll("[data-n]")].reverse();
  const dans = (x, y) => { const p = new DOMPoint(x, y).matrixTransform(m); for (const g of gs) { const l = g.querySelectorAll("path:not([fill=none])"); for (const t of l.length ? l : g.querySelectorAll("path")) if (l.length ? t.isPointInFill(p) : t.isPointInStroke(p)) return +g.dataset.n; } return null; };   // les multifides ne sont que des traits
  for (const r of [0, 5, 10, 15, 22]) for (let a = 0; a < (r ? 16 : 1); a++) { const n = dans(cx + r * Math.cos(a * Math.PI / 8), cy + r * Math.sin(a * Math.PI / 8)); if (n !== null) return n; }
  return null;
}
function relier(q, fin, secret) {
  const lien = {}; let g = null; const v = $("#valide"), ordre = q.relie.g.map(x => x.v);
  const peint = () => { app.querySelectorAll("[data-g],[data-d]").forEach(b => { const k = b.dataset.g ? +b.dataset.g : +Object.keys(lien).find(k => lien[k] === +b.dataset.d), n = lien[k] !== undefined ? ordre.indexOf(k) + 1 : 0; b.classList.toggle("choisi", !!n || (!!b.dataset.g && +b.dataset.g === g)); b.querySelector(".num")?.remove(); if (n) b.insertAdjacentHTML("beforeend", `<span class="num">${n}</span>`); }); v.disabled = Object.keys(lien).length < 3; };
  app.querySelectorAll("[data-g]").forEach(b => b.onclick = () => { g = +b.dataset.g; delete lien[g]; peint(); });
  app.querySelectorAll("[data-d]").forEach(b => b.onclick = () => { const d = +b.dataset.d; if (g === null) g = ordre.find(x => lien[x] === undefined) ?? null; if (g === null) return; for (const k in lien) if (lien[k] === d) delete lien[k]; lien[g] = d; g = null; peint(); });
  v.onclick = () => { const ok = ordre.every(k => lien[k] === k); if (!secret) app.querySelectorAll("[data-g],[data-d]").forEach(b => { b.classList.remove("choisi"); const k = b.dataset.g ? +b.dataset.g : +Object.keys(lien).find(k => lien[k] === +b.dataset.d); b.classList.add(lien[k] === k ? "bonne" : "ratee"); }); fin(ok, ok ? q.bon : "relie"); };
}
/* Une question posée avec des mots : la réponse, elle, se voit. Le muscle, ses attaches, l'os, l'exo ou le schéma dont on parle. null : rien à montrer. */
function imageReponse(q) {
  const s = q.sem, n = { fait: q.bon, intrus: q.bon, sEtire: q.bon, freine: q.bon, vf: s.n, planMvt: X.FAITS[q.f]?.n }[s.g], lot = { nerf: s.m, nerfIntrus: q.bon }[s.g], fig = s.g === "phy" && X.PHY[s.ph].fig;
  if (n) return imageDe("m" + n); if (s.g === "attache" || s.g === "trajet") return { mode: "attache", n: s.n };
  if (lot) return X.LOT[lot].part ? null : X.LOT[lot].m.length < 2 ? imageDe("m" + lot) : { mode: "exo", l: X.LOT[lot].m, seuls: true }; if (s.g === "nerfRac") return imageNerf(X.NERF[s.nf]);
  if (/^exo(Tient|Plan|Poly)?$/.test(s.g)) return { duo: s.x }; if (s.o) return imageDe("o-" + s.o); if (typeof s.a === "string") return imageDe(s.a); if (s.g === "planCarte") return { figure: D.unite0.find(c => c.id === s.c).figure };
  return fig ? { phys: fig.nom, noms: true, ...(fig.nom === "leviers" ? { seul: fig.on } : { on: fig.on }) } : null;
}
let plusTard = null;   // le clavier est encore ouvert : on montrera l'image quand il sera rentré
/* Elle se glisse entre la question et la correction, s'il y a la place. La carte monte, l'image arrive dessous, et c'est le muscle qui répond. */
function montreReponse(q, ok, or) {
  const d = imageReponse(q), z = $(".scene,.pousse"), v = $(".verdict"), b = z?.querySelector(".bulle"); if (!d || !z || !v || z.querySelector(".dessin,.geste-svg,.duo")) return;
  const r = z.getBoundingClientRect(), la = Math.min(r.bottom, bord()) - r.top - (b ? b.offsetHeight + 10 : 0) - 10; if (la < (d.duo ? 180 : 120)) { plusTard = () => montreReponse(q, ok, or); return; }
  const im = dessin(d); if (!im) return; const y = b?.getBoundingClientRect().top; z.className = "scene avec"; z.insertAdjacentHTML("beforeend", im); z.querySelector(".aide")?.remove(); degage();
  if (b && b.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) b.animate([{ transform: `translateY(${y - b.getBoundingClientRect().top}px)` }, { transform: "none" }], { duration: 320, easing: "cubic-bezier(.22,1,.36,1)" });
  window.Trois?.monte(app); if ($(".scene .modele")) { if (d.mode === "montre") Trois.ditNom(d.n); Trois.moment({ ok, or }); }
}
/* La correction arrive par le bas et cache les derniers choix. La bonne réponse monte se poser juste au-dessus : celle que tu viens de toucher reste sous tes yeux. Ce qui serait coupé en deux s'efface. Raté : elle remplace son nom en gras dans la correction, pour ne pas le lire deux fois. */
function hisse(q, ok) {
  const v = $(".verdict"), r = $(".reponses:not(.images)"), b = r?.querySelector("[data-i].bonne"); if (!v || !b) return;
  const nom = v.querySelector(".bon"), limite = () => v.parentElement.getBoundingClientRect().bottom - v.offsetHeight - 9 - r.getBoundingClientRect().top; if (nom) nom.hidden = true;
  let haut = limite(); const bas = x => x.offsetTop + x.offsetHeight, monte = Math.max(0, bas(b) - haut), t = b.offsetTop - monte;
  // jusqu'où elle peut monter : une image lui laisse la place (recadre), un texte non
  const z = r.previousElementSibling, carte = z.querySelector(".bulle")?.offsetHeight || 0, place = !z.matches(".scene,.pousse") ? 0 : z.querySelector("svg,canvas,.modele") ? 64 : imageReponse(q) ? z.clientHeight - carte - 160 : (z.clientHeight - carte) / 2 - 8;
  const tient = t >= -Math.max(12, Math.min(64, place)); if (!tient && nom) { nom.hidden = false; haut = limite(); }
  if (!tient && haut - b.offsetTop < b.offsetHeight * .9) b.classList.add("cede");   // coupée en deux, elle ne sert à rien : la correction redit la réponse
  r.querySelectorAll("[data-i]").forEach(x => { if (x !== b && (bas(x) > haut || tient && monte && x.offsetTop < bas(b) - monte && bas(x) > t - 5)) x.classList.add("cede"); });
  r.classList.toggle("ko", !ok); if (tient && monte) { b.style.setProperty("--monte", `${-monte}px`); b.classList.add("hisse"); }
  const x = v.querySelector(".exploit"), sur = haut - (tient ? t : b.offsetTop) + 9; if (!x || !tient || sur > b.offsetHeight + 60) return;   // tous les 5 : le bonhomme soulève sa barre debout sur ta bonne réponse
  if (v.offsetTop - sur < 190) return x.remove(); $(".scene .aide")?.remove(); x.style.bottom = `calc(100% + ${Math.round(sur)}px)`; x.style.right = "46px";
}
/* Le haut de ce qui couvre l'image : la correction, ou la bonne réponse posée dessus. */
function bord() { const v = $(".verdict"), b = $(".rep.hisse"), y = v.parentElement.getBoundingClientRect().bottom - v.offsetHeight; return b ? Math.min(y, b.parentElement.getBoundingClientRect().top + b.offsetTop + parseFloat(b.style.getPropertyValue("--monte")) - 5) : y; }
/* L'image passe dessous ? En 3D, la caméra recule et remonte. Un dessin se serre. Ce qu'on montre reste entier, avec son bras de levier. */
function recadre(ok) { const m = $(".scene .modele"); if (!$(".verdict")) return; if (!m) return degage(); Trois.decale(m.getBoundingClientRect().bottom - bord() + 4, ok ? 100 : 220); }
function degage() {
  const s = $(".scene"), b = s?.querySelector(".bulle"); if (!s || !$(".verdict")) return; s.style.paddingBottom = "";
  const cache = s.getBoundingClientRect().bottom - bord(), libre = b && s.children.length === 1 ? s.clientHeight - b.offsetHeight : Infinity;   // un texte seul ne se serre pas : il monte tant qu'il ne touche pas le titre
  if (cache > 0 && libre > 12) s.style.paddingBottom = `${Math.min(Math.ceil(cache) + 8, libre)}px`;
}
function verdict(q, ok, rep, o) {
  const p = X.pourquoi(q, ok ? q.bon : rep ?? "?"), bon = ok ? "" : X.bonneReponse(q), d = document.createElement("div"); d.className = `verdict ${ok ? "ok" : "ko"}`;
  const dite = o.revoir && !q.relie ? (rep === undefined || rep === null ? "Tu as passé" : `Ta réponse : ${q.multi ? rep.map(n => X.min1(q.choix.find(c => c.v === n).x)).join(", ") : q.ecrire ? rep : q.dessin?.mode === "touche" ? X.min1(X.M[rep].nom) : (q.choix.find(c => c.v === rep) || {}).x}`) : "";
  const exploit = ok && o.combo > 0 && o.combo % 5 === 0, quand = quandRevient(o.quand);
  d.innerHTML = `<h2>${ok ? I.ok + (o.compris ? "Compris" : o.retenu ? "Retenu" : exploit ? `${o.combo} d'affilée` : bravo()) : o.revoir ? "La bonne réponse" : o.devine || o.decouvre ? "Bien essayé" : "Pas ça"}${quand ? `<small class="quand${o.quand >= 7 ? " loin" : ""}">${quand}</small>` : ""}</h2>${dite ? `<p class="autre">${esc(dite)}</p>` : ""}${!ok && bon && q.sem.g !== "vf" ? `<p class="bon"><b>${esc(bon)}</b></p>` : ""}${!ok && q.relie ? `<p>${q.relie.g.map(g => `<b>${esc(g.s)}</b> : ${esc(X.texteAttache(g.v, "ins"))} → ${esc(X.texteAttache(g.v, "ter"))}`).join("<br>")}</p>` : `<p>${esc(p.t)}</p>`}${p.autre ? `<p class="autre">${esc(p.autre)}</p>` : ""}<button class="gros" id="ok">Continuer</button>`;
  const rate = ok && !o.devine && !o.revoir ? (E.test?.rates || []).indexOf(q.f) : -1; if (rate >= 0) { E.test.rates.splice(rate, 1); garde(); d.querySelector("h2").insertAdjacentHTML("afterend", '<p class="appris">Raté au test, juste maintenant.</p>'); }   // la preuve qu'il a appris
  if (o.compris) { const n = X.FAITS[o.compris].n; d.querySelector("h2").insertAdjacentHTML("afterend", `<p class="appris">${esc(X.maj(X.leMuscle(n)))} : tu as raisonné juste 2 jours différents.</p>`); }
  if (exploit) { d.classList.add("cinq"); d.insertAdjacentHTML("afterbegin", '<canvas class="fonte exploit" aria-hidden="true"></canvas>'); }
  app.append(d); if (exploit) { const k = $(".exploit"); if (d.offsetTop < 190) k.remove(); else { FONTE.taille(k, 94); FONTE.joue(k, { kg: Jeu.barre(E), exploit }); } }   // il monte sur le panneau, s'il y a la place
  neLe = performance.now(); surClic("#ok", o.suite); $("#ok").focus({ preventScroll: true });
}

/* ---------- Les fiches ---------- */
const PIEGE = { 81: "Le chef court du biceps fémoral est le seul ischio à ne pas croiser la hanche." };
const pieges = n => D.pieges.filter(p => p.muscles.includes(n)).map(p => PIEGE[n] || p.texte);
const attache = (n, k) => esc(X.texteAttache(n, k)), mots = n => X.sensLibre(n) ? X.DEUX_ATTACHES : ["Origine", "Terminaison"], noteSens = n => X.autreSens(n) ? `<span class="petit doux">${esc(X.autreSens(n))}</span>` : "";
/* La page du livre de référence, sur chaque fiche d'anatomie. */
const pageDuLivre = id => D.pages[id] ? `<p class="petit doux">Source : Calais-Germain, p. ${D.pages[id].split(",")[0]}</p>` : "";
/* Deux sources sur la carte, toutes les autres dans « Lire ». */
const sourcesCarte = id => { const l = D.refs[id] || [], n = l.length - 2; return `Source${l.length > 1 ? "s" : ""} : ${l.slice(0, 2).map(i => `${esc(D.sources[i][0])} (${D.sources[i][1]})`).join("\u00a0; ")}${n > 0 ? `, et ${n} autre${n > 1 ? "s" : ""} dans « Lire »` : ""}`; };
const en3d = d => !!(window.Trois && Trois.peut(d) && Trois.pret());
function ecranFiche(c, o) {
  let h = "";
  if (c.t === "unite0") { const u = X.U0[c.id.slice(2)];
    h = `${u.figure !== undefined ? dessin({ figure: u.figure }) : ""}<h1>${esc(u.titre)} ${u.plan ? pilule(u.plan) : ""}</h1>${u.texte ? `<p>${esc(u.texte)}</p>` : ""}${u.exemples ? `<p class="doux">Exemples : ${esc(X.min1(u.exemples))}.</p>` : ""}<div class="mots">${u.mots.map(m => `<div><b>${esc(m[0])}</b>${esc(X.maj(m[1]))}</div>`).join("")}</div>${u.figure === undefined ? '<div class="pousse"></div>' : ""}`; }
  else if (c.t === "os") { const s = X.OS[c.id.slice(2)]; h = `${dessin({ vue: s.vue, mode: "point", points: s.points, os: s.id })}<h1>${esc(s.nom)}${s.os ? `<small>Sur : ${esc(X.min1(X.OS[s.os].nom))}</small>` : ""}</h1><p>${esc(s.fait)}</p>`; }
  else if (c.t === "exo") { const x = X.EXO[c.x]; h = `${dessin({ duo: x.id })}<h1>${esc(x.nom)} ${(x.plans || [x.plan]).map(pilule).join(" ")}</h1><div class="lignes exo"><div><b class="bouge">${x.im ? "Travaillent le plus" : "Font le mouvement"}</b><span>${esc(X.maj(x.tb))}</span></div>${x.tt ? `<div><b class="tient">${x.im ? "Aident" : "Tiennent"}</b><span>${esc(X.maj(x.tt))}</span></div>` : ""}${X.mecaDe(x).map(l => `<div><b>${esc(l[0])}</b><span>${esc(l[1])}</span></div>`).join("")}</div>${x.et ? `<p class="petit doux">Mesuré en étude : ${esc(x.et.dit)} (${esc(x.et.ref)}, ${x.et.annee})</p>` : ""}`; }
  else if (c.du) { const x = X.DUR[c.du];
    h = `${dessin({ pose: c.du })}<h1>${esc(x.nom || X.EXO[c.du].nom)}<small>En violet : bras de levier, pour ${esc(x.ou)}</small></h1><div class="lignes"><div><b>Le plus long</b><span>${esc(x.d[x.bon])}</span></div>${x.moins === null ? "" : `<div><b>Le plus court</b><span>${esc(x.d[x.moins])}</span></div>`}</div><p class="petit">Plus ${esc(X.min1(x.tire))} est loin de ${esc(x.ou)}, mesuré à l'horizontale, plus le moment est grand.</p><p class="petit doux">Geste lent, mesuré sur le dessin. Règle : ${(D.refs[c.id] || []).map(i => `${esc(D.sources[i][0])} (${D.sources[i][1]})`).join("\u00a0; ")}</p>`; }
  else if (c.ca) { const x = X.CALCUL[c.ca]; h = `<div class="pousse"></div><h1>${esc(x.nom)}<small>Mécanique</small></h1><p class="dit">${esc(x.dit)}.</p><p>${esc(x.ex)}</p><p class="petit doux">Sources : ${(D.refs[c.id] || []).map(i => `${esc(D.sources[i][0])} (${D.sources[i][1]})`).join("\u00a0; ")}</p><div class="pousse"></div>`; }
  else if (c.ph) { const x = X.PHY[c.ph];
    const im = x.fig ? dessin({ phys: x.fig.nom, on: x.fig.on, noms: true }) : x.im ? dessin(imageDe(x.im)) : "";
    h = `${im || '<div class="pousse"></div>'}<h1>${esc(x.nom)}<small>${esc(X.CHAP[x.chap])}</small></h1>${x.dit ? `<p class="dit">${esc(x.dit)}.</p>` : ""}<p>${esc(x.fait)}</p><p class="petit doux">${sourcesCarte(c.id)}</p>${im ? "" : '<div class="pousse"></div>'}`; }
  else if (c.t === "nerf") { const x = X.NERF[c.nf];
    h = `${dessin(imageNerf(x))}<h1>${esc(x.nom)}${x.de ? `<small>Branche ${esc(X.duNerf(x.de))}</small>` : ""}</h1>${x.clair ? `<p>${esc(x.clair)}</p>` : ""}<div class="lignes"><div><b>${x.lots.length > 1 ? "Ses muscles" : "Son muscle"}</b><span>${esc(X.listeLots(x.id))}</span></div>${x.rac ? `<div><b>Racines</b><span>${X.racines(x.id)}<small class="lettres">${X.LETTRES}</small></span></div>` : ""}${x.note ? `<div><b>À savoir</b><span>${esc(x.note)}</span></div>` : ""}</div>`; }
  else if (c.t === "art" || c.t === "lig") { const a = X.ART[c.a], im = dessin({ mode: "point", os: a.id }), l = [];
    if (a.entre) l.push(["Entre", a.entre]); if (a.forme) l.push(["Type", `${X.FORMES[a.forme]} : ${X.FORME_DIT[a.forme]}`]); if (a.de && a.a) l.push(["Il va de", a.de], ["à", a.a]);
    h = `${im || '<div class="pousse"></div>'}<h1>${esc(a.nom)}${c.t === "lig" ? `<small>${esc(X.maj(a.genre))}${im ? ", tracé simplifié en violet" : ""}</small>` : ""}</h1><p>${esc(a.fait)}</p>${l.length ? `<div class="lignes">${l.map(x => `<div><b>${x[0]}</b><span>${esc(x[1])}</span></div>`).join("")}</div>` : ""}${im ? "" : '<div class="pousse"></div>'}`; }
  else { /* Dans une leçon, un muscle s'apprend en trois temps (o.part) : où il est, où il s'attache, ce qu'il fait. Chaque carte ne dit qu'une chose, et jamais la réponse de la question d'après. */
    const m = X.M[c.n], v = D.vues.find(v => v.m.includes(c.n)), place = c.t === "muscle", bouts = c.t === "attaches", couleur = bouts && en3d({ mode: "attache", n: c.n }), part = o.part, actes = `<div><b>${m.pl ? "Ils font" : "Il fait"}</b><div class="gestes">${m.act.map(a => `<div class="geste"><span>${esc(a.t)}</span>${pilule(a.plan)}</div>`).join("")}</div></div>${X.ditPassage(c.n) ? `<div><b>Pourquoi</b><span>${esc(X.ditPassage(c.n))}</span></div>` : ""}`;
    h = `${dessin(part === "fait" || !place && !bouts ? { vue: v.id, mode: "montre", n: c.n } : bouts ? { mode: "attache", n: c.n } : { mode: "pose", n: c.n })}<h1>${esc(m.nom)}<small>${esc(m.sous || m.g)}</small></h1><div class="lignes${bouts ? " bouts" : ""}">${part === "fait" ? "" : place ? `<div><b>Où</b><span>${esc(X.ENS[X.PLACE[c.n].ens].etages[X.PLACE[c.n].etage].nom)}. ${esc(X.PLACE[c.n].ou)}</span></div>` : `<div><b>${couleur ? '<i class="pastille depart"></i>' : ""}${bouts ? mots(c.n)[0] : m.pl ? "Ils vont de" : "Il va de"}</b><span>${attache(c.n, "ins")}</span></div><div><b>${couleur ? '<i class="pastille arrivee"></i>' : ""}${bouts ? mots(c.n)[1] : "à"}</b><span>${attache(c.n, "ter")}${noteSens(c.n) && "<br>" + noteSens(c.n)}</span></div>`}${part === "ou" || part === "bouts" ? "" : actes}${bouts || part === "ou" ? "" : `<div><b>Tu le sens</b><span>${esc(m.exo)}</span></div>`}</div>${part === "ou" || part === "bouts" ? "" : pieges(c.n).slice(0, 1).map(p => `<p class="piege"><b>Piège.</b> ${esc(p)}</p>`).join("")}${m.e || part === "ou" || part === "bouts" ? "" : `<button class="lien" id="prog" aria-pressed="${E.programme.includes(c.n)}"></button>`}`; }
  h += pageDuLivre(c.n && !c.t.startsWith("unite") && X.M[c.n] ? "m" + c.n : c.id);
  montre(`<section class="ecran">${barre(o)}${o.mot ? `<p class="retour">${esc(o.mot)}</p>` : ""}<div class="fiche defile">${h}</div><button class="gros" id="ok" style="margin-top:10px">J'ai compris</button></section>`);
  surClic("#quit", o.quitter); surClic("#ok", o.suite);
  const p = $("#prog"); if (p) { const t = () => { const o = E.programme.includes(c.n); p.textContent = o ? "★ Au programme (touche pour enlever)" : "☆ Mettre au programme"; p.setAttribute("aria-pressed", o); }; t(); p.onclick = () => { E.programme = E.programme.includes(c.n) ? E.programme.filter(x => x !== c.n) : [...E.programme, c.n]; garde(); t(); }; }
}

/* ---------- Fais-le : le geste avec son corps ---------- */
function ecranGeste(f, o) {
  const m = X.M[f.n], v = D.vues.find(v => v.m.includes(f.n));
  montre(`<section class="ecran">${barre(o)}<p class="retour">Fais-le avec ton corps</p><h1 class="question">${esc(m.nom)}</h1><div class="scene">${dessin({ vue: v.id, mode: "montre", n: f.n })}</div>
  <div class="bulle geste-dit"><small>${m.pl ? "Ils" : "Il"} ${esc(X.faitPhrase(f.n, f.code))}</small>${esc(X.nomMvt(f.code))}<br>${pilule(X.planDe(f.code))}</div>
  <ol class="pas"><li>Fais ce geste 3 fois, doucement, sans forcer.</li><li>Pose ta main là où est le muscle.</li><li>Dis son nom à voix haute.</li></ol>
  <button class="gros" id="ok">C'est fait</button><button class="lien" id="tard">Je ne peux pas bouger là</button></section>`);
  surClic("#quit", o.quitter); surClic("#ok", o.suite); surClic("#tard", o.suite);
}

/* ---------- Vide ton sac : écrire de tête tous les muscles de la région ---------- */
const zoomDe = r => r && r !== "unite0" ? { cadre: (r === "genou" ? [14, 373, 92, 262] : serre(D.vues.find(v => v.r === r))).join(" "), region: r } : null;
function ecranSac(it, o) {
  const n = it.liste.length, dedans = () => it.mots.filter(k => it.liste.includes(k)).length, noms = () => it.mots.map(k => esc(X.M[k].nom)).join(", ");
  const dit_ = k => it.mots.includes(k) ? 1 : 0, zoom = zoomDe(it.r), image = vers => monCorps(dit_, 0, { zoom, vers, fixe: !vers });
  montre(`<section class="ecran sac">${barre(o)}<p class="retour">Vide ton sac</p><h1 class="question">${esc(it.ens ? X.ENS[it.ens].nom : X.NOM_REGION[it.r])} : écris tous les muscles dont tu te souviens</h1>
  <div class="image">${image()}</div><p class="compte" aria-live="polite"><b id="nb">${dedans()} sur ${n}</b> <span id="noms">${noms()}</span></p><p class="retour" id="dit" aria-live="polite"></p>
  <form class="saisie" id="f"><input id="nom" type="text" aria-label="Nom d'un muscle" placeholder="Un muscle" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" writingsuggestions="false" enterkeyhint="next"><button class="gros" style="width:auto;min-height:54px;font-size:17px">Ajouter</button></form><button class="lien" id="fini">J'ai tout sorti</button></section>`);
  const c = $("#nom"), dit = t => { $("#dit").textContent = t; };
  const fin = () => {
    const { oublies } = X.finirSac(E, E.seance, it, auj()); garde(); if (!oublies.length) son(SON_FIN);
    montre(`<section class="ecran sac">${barre(o)}<p class="retour">Vide ton sac</p><h1 class="question">${oublies.length ? `${n - oublies.length} sur ${n} de tête` : `${n} sur ${n}. Rien oublié !`}</h1><div class="image">${image(k => it.mots.includes(k) ? 1 : it.liste.includes(k) ? .4 : 0)}</div>
    ${oublies.length ? `<p class="oublies"><b>${oublies.length > 1 ? "Il manquait" : "Il manquait seulement"} :</b> ${oublies.map(k => esc(X.M[k].nom)).join(", ")}.</p><p class="doux petit">${oublies.length > 1 ? "Ils reviennent" : "Il revient"} vite en révision.</p>` : ""}<button class="gros" id="ok">Continuer</button></section>`);
    surClic("#quit", o.quitter); surClic("#ok", suite);
  };
  surClic("#quit", o.quitter); surClic("#fini", fin);
  $("#f").onsubmit = e => { e.preventDefault(); const t = c.value.trim(); if (!t) return c.focus(); const k = X.trouveMuscle(it.r, t, it.ens);
    if (k === null) { dit("Pas trouvé ici. Vérifie le nom."); c.select(); return; }
    if (it.mots.includes(k)) { dit("Celui-là, tu l'as déjà."); c.value = ""; return; }
    it.mots.push(k); garde(); c.value = ""; dit(it.liste.includes(k) ? "" : "Bien vu, et tu ne l'as même pas encore appris ici."); son(SON_OK);
    $("#nb").textContent = `${dedans()} sur ${n}`; $("#noms").innerHTML = noms(); if (!window.Trois?.eveilleCorps($(".image [data-corps]"), dit_)) { $(".image").innerHTML = image(); window.Trois?.monte(app); }   // le muscle trouvé s'allume
    if (dedans() === n) fin(); };
}

/* ---------- Fin de séance ---------- */
function bilan() {
  const s = E.seance, j = auj(), etape = s.etape, avant = depart?.s === s ? depart.f : forces(j);
  const premiere = !faitAuj(j), attendait = X.enBase(E), b = X.finir(E, s, j); X.fermer(E); const p = Jeu.pese(E); garde(); const libere = attendait && !X.enBase(E);   // sa priorité est finie : le reste revient
  const vus = [...new Set(s.items.map(i => i.t === "fiche" ? X.CARTES[i.c]?.n : null).filter(Boolean))], rate = b.reussi === false;
  if (!rate) son(SON_FIN);
  const region = s.zone || (s.flash && s.flash.r !== "tout" ? s.flash.r : "") || (s.fiche && X.NOM_REGION[X.FICHE[s.fiche].s] ? X.FICHE[s.fiche].s : (etape || "").split(".")[0]), fini = b.reussi && X.regionFinie(E, region, j);
  const titre = libere ? "Os et muscles\u00a0: tout est vu" : s.type === "quiz" ? (rate ? "Le boss a tenu" : fini ? `${X.NOM_REGION[region]} : c'est allumé !` : "Boss battu") : s.type === "rattrapage" ? (rate ? "Presque" : fini ? `${X.NOM_REGION[region]} : c'est allumé !` : "C'est rattrapé") : s.type === "examen" ? "Examen blanc fini" : s.type === "saut" ? (rate ? "Bon à savoir" : "Tu connaissais déjà") : s.type === "revisions" ? "Révisions faites" : s.type === "zone" ? `${X.NOM_REGION[region]} : révisé` : s.type === "theme" ? "Bien joué" : s.type === "fiche" ? ({ frais: "Bien joué", tot: "Bon entraînement", relue: "Bien joué", reste: "Tu t'en souviens", acquise: "Fiche acquise", oublie: "Ça s'est effacé", relire: "Fiche à relire" })[b.suite] : s.type === "libre" ? "Bien joué" : s.type === "flash" ? "Paquet fini" : "Leçon finie";
  const ou = etape && `${X.nomEtape(X.etapeDe(etape))}, ${X.partieDe(X.etapeDe(etape))}`;
  const mot = libere ? "Le reste du programme revient maintenant, tout seul." : s.type === "examen" ? (b.rates ? `${b.rates} erreur${b.rates > 1 ? "s" : ""}. On les regarde une par une.` : "Zéro erreur. Rien à corriger.") : s.type === "saut" ? (rate ? `${ou} : ${b.sus ? `tu en connais déjà ${b.sus} sur ${b.sur}. On apprend seulement le reste.` : "on l'apprend ensemble, tranquille."}` : `${ou} : tu connais. On passe à la suite.`) : s.type === "quiz" && rate ? `Il fallait ${b.faut} sur ${b.total}. On reprend seulement ce que tu as raté : ${b.rates} chose${b.rates > 1 ? "s" : ""}.` : rate ? `Encore ${b.rates} chose${b.rates > 1 ? "s" : ""} à revoir, et c'est bon.` : s.type === "flash" ? (b.justes ? `Retrouvée${b.justes > 1 ? "s" : ""} de tête${b.premier ? `, dont ${b.premier} du premier coup` : ""}.${b.demain ? ` ${b.demain}\u00a0revien${b.demain > 1 ? "nent" : "t"} demain.` : ""}` : "C'est normal au début. Elles reviennent au prochain paquet.") : s.type === "theme" ? (t => `${t.nom.replace(/ :.*/, "")} : tu en as vu ${t.sus} sur ${t.sur}.`)(X.themes(E, j).find(t => t.th === s.theme)) : s.type === "fiche" ? ({ frais: "C'est encore frais dans ta tête. Premier rappel demain.", tot: `Le prochain rappel, c'est ${dansJours(E.lues[s.fiche].du - j)}.`, relue: "Mais tu venais de la relire. On refait le rappel demain, sans relire.", reste: `Prochain rappel ${dansJours(E.lues[s.fiche].du - j)}, sans relire.`, acquise: `Tu l'as retrouvée sur plusieurs jours, sans relire. Prochain rappel ${dansJours(E.lues[s.fiche].du - j)}.`, oublie: "C'est normal d'oublier. Relis-la. Rappel demain.", relire: "Relis-la, puis réessaie." })[b.suite] : vus.length && s.type === "lecon" ? `Tu as vu : ${vus.map(n => X.min1(X.M[n].nom)).join(", ")}.` : "";
  const obj = X.objectif(E, j), faites = (E.jours[j] || {}).seances || 0, reste = X.resteJours(E, j), apres = X.suivant(E, j), attend = apres?.entre ? apres.faits.length : 0;   // la journée est finie quand les rappels sont faits aussi
  const paquet = s.type === "flash" && X.paquetFlash(E, s.flash, j), encore = paquet && (paquet.dues || paquet.neuves) && !E.correction && !libere, zoom = zoomDe(region);
  montre(`<section class="ecran centre"><h1 style="padding-top:6px">${esc(titre)}</h1><p class="score" style="padding:8px 0 4px"><b>${b.justes}</b><span style="font-size:26px;letter-spacing:0"> sur ${b.total}</span></p>${mot ? `<p class="doux">${esc(mot)}</p>` : ""}${s.mieux > 4 ? `<p class="petit affilee">${s.mieux} justes d'affilée${s.record ? ", ton record" : ""}</p>` : ""}
  ${s.type === "fiche" && b.passage ? `<div class="preuves" role="img" aria-label="${Math.min(b.passage - 1, 4)} rappels réussis sur 4">${X.RAPPELS.map((n, k) => `<i class="${k < b.passage - 1 ? "plein" : ""}">${k < b.passage - 1 ? I.ok : "J" + n}</i>`).join("")}</div>` : ""}${s.type === "fiche" && X.enPlus(X.FICHE[s.fiche].s) && X.FICHE[s.fiche].s !== "nerfs" ? `<div class="vide"></div>` : s.type === "quiz" ? `<div class="arene">${monCorps(n => avant[n], 0, { vers: n => X.eclat(E, n, j), zoom })}<canvas class="fonte pose" aria-hidden="true"></canvas></div>` : monCorps(n => avant[n], 0, { vers: n => X.eclat(E, n, j), zoom })}
  <div class="gains"><div><span>Ta barre</span><b>${p.plus ? `<i class="gagne">+${Jeu.kg(p.plus)}</i> ` : ""}<span id="kg">${Jeu.kg(p.kg)}</span></b></div>${p.cartes.length ? `<div><span>Cartes</span><b class="gagnees">${[4, 3, 2, 1].map(k => [k, p.cartes.filter(c => c.a === k).length]).filter(x => x[1]).map(([k, n]) => `<i class="medaille r${k}"></i>${n} ${Jeu.CARTES[k].toLowerCase()}`).join(" ")}</b></div>` : ""}${s.compris?.length ? `<div><span>Compris</span><b>+${s.compris.length} muscle${s.compris.length > 1 ? "s" : ""}</b></div>` : ""}<div><span>Série</span><b>${b.serie} jour${b.serie > 1 ? "s" : ""}</b></div>${(s.chemin || s.entre || !["revisions", "libre", "examen", "zone", "theme", "fiche", "flash"].includes(s.type)) && reste > 0 ? `<div><span>Objectif du jour</span><b>${faites < obj ? `${faites} sur ${obj}` : attend ? `encore ${attend} révisions` : "fait"}</b></div>` : ""}</div>
  <button class="gros" id="go">${E.correction ? "Voir la correction" : encore ? `Encore un paquet<small>${ditPaquet(paquet)}</small>` : `Continuer<small>${esc(annonce())}</small>`}</button><button class="lien" id="stop">${s.fiche ? "Retour aux fiches" : "J'arrête là pour l'instant"}</button></section>`);
  compte($(".score b"), 0, b.justes, undefined, 380 + 40 * Math.min(12, b.justes)); compte($("#kg"), p.kg - p.plus, p.kg, x => Jeu.kg(ronds(p.kg - p.plus, p.kg)(x)), 700, 420);
  $("[data-corps]")?.addEventListener("eveil", e => { const { i, sur } = e.detail, pas = Math.ceil(sur / 12); if (i % pas === 0) son([[392 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26][i / pas] / 12), 0]], .5); });   // une note par muscle qui s'allume
  const k = $(".arene .fonte"); if (k) { FONTE.taille(k, Math.min(150, $(".arene").clientHeight)); FONTE.joue(k, { kg: p.kg, rate }); }   // le boss : il soulève ta barre, ou il la lâche
  const puis = f => { const fin = premiere ? () => { son(SON_FIN); ecranSerie(() => proposePoser(f)); } : f; return p.monte ? () => ecranBarre(fin, p.kg - p.plus) : fin; };   // un cap passé, puis la série si c'est la 1re séance du jour
  surClic("#go", puis(encore ? () => ouvreFlash(s.flash) : lance)); surClic("#stop", puis(s.fiche ? () => ecranFiches(s.passage && X.fichesDues(E, j).length ? undefined : X.FICHE[s.fiche].s) : accueil));
}

/* ---------- Le chemin ---------- */
function chemin() {
  const p = X.prochaineEtape(E, auj()), ici = (p || {}).etape, l = X.parcours(E, auj()), dedans = x => X.maj([...new Set(x.cartes.map(c => ({ secondaires: "ce qu'ils font en plus", exo: "les exos", lig: "les ligaments" })[c.t] || "les autres muscles"))].join(", ")), finie = x => !X.aFaire(E, x).length && (!x.quiz || X.battu(E, x));
  const blocs = []; for (const x of l) { const b = blocs[blocs.length - 1]; if (x.ens && b && b.ens === x.ens) b.l.push(x); else blocs.push({ ens: x.ens, r: x.r, l: [x] }); }   // une ligne par ensemble
  const ligne = (b, i) => {
    const c = ici && b.l.some(x => x.id === ici.id), f = b.l.every(finie), titre = b.r === "unite0" ? "Les plans et les mots" : b.ens ? X.ENS[b.ens].nom : `${X.NOM_REGION[b.r]} : ${b.l[0].arts ? "les articulations" : "le reste"}`;
    return `${b.ens && blocs[i - 1]?.r !== b.r ? `<h2 class="rubrique">${esc(X.NOM_REGION[b.r])}</h2>` : ""}<div class="etape ${f ? "fini" : c ? "ici" : ""}"><i>${f ? I.ok : ""}</i><div><b>${esc(titre)}</b>${c ? `<small>Tu es ici : ${esc(p.type === "lecon" ? X.ditLecon(p) : p.type === "quiz" ? "le boss" : p.type === "rattrapage" ? "ce que tu as raté" : X.partieDe(ici))}</small>` : !b.ens && b.r !== "unite0" && !b.l[0].arts ? `<small>${dedans(b.l[0])}</small>` : ""}${c && X.sautable(E, ici) && !E.seance ? `<button class="sauter" id="sauter">Je connais déjà</button>` : ""}</div>${b.ens ? `<button class="rond voir" data-v="${b.ens}" aria-label="Voir en 3D : ${esc(titre)}">${I.cube}</button>` : ""}</div>`; };
  const ferme = X.REGIONS.filter(r => !X.OUVERTES.includes(r[0])).map(r => r[1]), th = Object.fromEntries(X.themes(E, auj()).map(t => [t.th, t]));
  const plus = X.enBase(E) ? `<p class="petit doux" style="padding:0 4px 10px">Ta priorité : les os et les muscles. Le reste attend que tu aies fini.</p>` : X.durete(E).rang < 2 ? "" : `<p class="petit doux" style="padding:0 4px 10px">${X.avecPlus(E, auj()) ? "Entre deux leçons, tu vois aussi" : "Après les muscles ★ de l'examen, tu verras aussi"} les nerfs (${th.nerfs.sus} sur ${th.nerfs.sur}), la mécanique (${th.meca.sus} sur ${th.meca.sur}), la physiologie (${th.physio.sus} sur ${th.physio.sur}) et la santé (${th.sante.sus} sur ${th.sante.sur}).</p>`;
  montre(`<section class="ecran"><div class="tete"><button class="rond" id="ret" aria-label="Fermer">${I.x}</button><span class="marque">Le chemin</span><span class="rond"></span></div>${plus}<div class="pousse defile">${blocs.map(ligne).join("")}${ferme.map(n => `<div class="etape ferme"><i style="color:var(--gris)">${I.cadenas}</i><div><b>${esc(n)}</b><small>Bientôt</small></div></div>`).join("")}</div></section>`);
  surClic("#ret", accueil); if (ouPlace.chemin) remettre("chemin"); else $(".etape.ici")?.scrollIntoView({ block: "center" }); ouPlace.chemin = 0;
  app.querySelectorAll("[data-v]").forEach(b => b.onclick = () => { garderPlace("chemin"); Visite.entiere(b.dataset.v, chemin); });
  surClic("#sauter", () => { E.seance = X.composer(E, { type: "saut", etape: ici }, auj()); garde(); suite(); });   // un quiz, et s'il est bon l'étape est sautée
}

/* Remettre une sauvegarde : on vérifie le fichier, on demande, puis on remplace. */
async function restaure(e) {
  const f = e.target.files[0]; e.target.value = ""; if (!f) return; let x = null; try { x = JSON.parse(await f.text()); } catch (_) {}
  if (!X.etatValide(x)) return fenetre(`<h1>Ce fichier ne marche pas</h1><p>Choisis un fichier qui commence par « rotule- ». Tes progrès n'ont pas bougé.</p>`, [{ t: "OK" }]);
  const n = X.musclesSus(complete(x))[0], met = () => { E = complete(x); garde(); accueil(); }; if (!E.test) return met();   // rien à perdre sur ce téléphone
  fenetre(`<h1>Remplacer tes progrès ?</h1><p>Le fichier contient ${n} muscle${n > 1 ? "s" : ""} ★. Il remplace ce qu'il y a sur ce téléphone (${X.musclesSus(E)[0]}).</p>`, [{ t: "Remplacer", f: met }, { t: "Annuler", lien: true }]);
}

/* ---------- Réglages ---------- */
const ditPrio = () => !X.prio(E) ? "Tout le programme, dans l'ordre de l'appli." : X.enBase(E) ? "Nom, origine, terminaison, action. Le reste attend que tu aies fini." : "Tu as tout vu. Le reste du programme suit.";
function reglages() {
  const r = E.reglages, j = auj(), s = X.rattrape(E.serie, j), prevus = Object.fromEntries(Object.entries(E.faits).map(([k, f]) => [k, f.du]));   // les rappels comme ils étaient en arrivant : sur iPhone, chaque jour touché dans le calendrier compte comme un choix
  const duo = (nom, a, b, v) => `<div class="duo" data-r="${nom}"><button data-v="${a[0]}" aria-pressed="${v === a[0]}">${a[1]}</button><button data-v="${b[0]}" aria-pressed="${v === b[0]}">${b[1]}</button></div>`;
  const liste = (k, l) => `<select class="champ" id="${k}" aria-label="${k === "vise" ? "Niveau d'études visé" : "Métier visé"}">${r[k] ? "" : `<option value="">${k === "vise" ? "Niveau d'études" : "Métier"}</option>`}${Object.entries(l).map(([v, t]) => `<option value="${v}"${r[k] === v ? " selected" : ""}>${esc(t)}</option>`).join("")}</select>`;
  montre(`<section class="ecran"><div class="tete"><button class="rond" id="ret" aria-label="Fermer">${I.x}</button><span class="marque">Réglages</span><span class="rond"></span></div><div class="pousse defile">
  <div class="bloc"><b>Ta priorité</b>${duo("prio", ["base", "Os et muscles"], ["tout", "Tout"], X.prio(E) ? "base" : "tout")}<p class="petit doux" id="dit-prio">${ditPrio()}</p></div>
  <div class="bloc"><b><label for="vise">Tu vises</label></b>${liste("vise", X.VISES)}<p class="petit doux" id="dit-vise">${esc(X.durete(E).dit)}</p>${liste("metier", X.METIERS)}</div>
  <div class="bloc"><b><label for="exam">Date de l'examen</label></b><input class="champ" type="date" id="exam" value="${r.examen}"></div>
  <div class="bloc"><b>Sons</b>${duo("son", ["1", "Oui"], ["0", "Non"], r.son ? "1" : "0")}</div>
  ${aPoser() ? `<div class="bloc"><b>Sur ton écran d'accueil</b><p class="petit doux">Dans Safari, tes progrès peuvent s'effacer après 7 jours sans venir.</p><button class="option court" id="poser">Comment faire</button></div>` : ""}
  <div class="bloc"><b>Tes progrès</b><p class="petit doux">Ils sont gardés sur ce téléphone. Sauvegarde-les dans un fichier de temps en temps.</p><div class="duo"><button id="sauve">Sauvegarder</button><button id="rest">Restaurer</button></div><input type="file" id="fich" accept=".json,application/json" hidden></div>
  <div class="bloc"><b>Série : ${s.n} jour${s.n > 1 ? "s" : ""}</b><p class="petit doux">Une leçon par jour suffit. Il te reste ${X.jokersRestants(E.serie, j)} joker${X.jokersRestants(E.serie, j) > 1 ? "s" : ""} cette semaine : ils partent tout seuls si tu rates un jour.</p></div>
  ${window.Trois ? `<p class="petit doux">Corps en 3D : BodyParts3D, © The Database Center for Life Science, licence CC BY 4.0, modèle allégé, et 7 muscles ajoutés par nous.</p>` : ""}</div></section>`);
  surClic("#ret", accueil); surClic("#poser", () => ecranPoser());
  app.querySelectorAll("[data-r] button").forEach(b => b.onclick = () => { const k = b.parentNode.dataset.r; if (k === "prio") { X.prioriser(E, b.dataset.v); $("#dit-prio").textContent = ditPrio(); } else E.reglages[k] = k === "son" ? b.dataset.v === "1" : b.dataset.v; garde(); b.parentNode.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); if (k === "son") son(SON_OK); });
  for (const k of ["vise", "metier"]) $("#" + k).onchange = e => { r[k] = e.target.value || null; garde(); $("#dit-vise").textContent = X.durete(E).dit; };
  $("#exam").onchange = e => { if (!/^\d{4}-\d\d-\d\d$/.test(e.target.value)) { e.target.value = r.examen; return; } r.examen = e.target.value; const max = X.plafond(X.resteJours(E, j)); for (const [k, f] of Object.entries(E.faits)) f.du = Math.min(prevus[k] ?? f.du, j + max); garde(); };
  surClic("#sauve", async () => {
    const nom = `rotule-${new Date().toISOString().slice(0, 10)}.json`, txt = JSON.stringify(E), fich = new File([txt], nom, { type: "application/json" });
    if (matchMedia("(display-mode: standalone)").matches && navigator.canShare?.({ files: [fich] })) { try { return await navigator.share({ files: [fich] }); } catch (err) { if (err.name === "AbortError") return; } }   // appli installée : le menu Partager, puis « Enregistrer dans Fichiers »
    const a = document.createElement("a"), u = URL.createObjectURL(fich); a.href = u; a.download = nom; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000);
  });
  surClic("#rest", () => $("#fich").click());
  $("#fich").onchange = restaure;
}

/* ---------- Départ ---------- */
/* Le clavier de l'iPhone passe par-dessus la page : on serre l'écran au-dessus de lui. On regarde si un champ est vraiment ouvert, car l'iPhone oublie parfois de rendre la hauteur en fermant le clavier. */
const hauteur = () => {
  const v = window.visualViewport, champ = document.activeElement, tape = champ?.tagName === "INPUT" && champ.type === "text", ouvert = !!v && tape && v.height < innerHeight - 80, r = document.documentElement;
  ouvert ? r.style.setProperty("--h", v.height + "px") : r.style.removeProperty("--h"); r.classList.toggle("clavier", ouvert); tient(); if (!ouvert && $(".verdict")) { const f = plusTard; plusTard = null; f?.(); recadre(true); } if (scrollY || ouvert && v.offsetTop) scrollTo(0, 0);
};
for (const x of ["resize", "scroll"]) window.visualViewport?.addEventListener(x, hauteur);
document.addEventListener("focusout", () => setTimeout(hauteur, 150));
document.addEventListener("visibilitychange", () => { if (!document.hidden && $("#chemin")) accueil(); });   // nouveau jour : la ligne se met à jour
const defi = () => { const d = Jeu.lisDefi(location.hash); if (d) ecranCourse("defi", d); return !!d; };
addEventListener("hashchange", () => { if (!course) defi(); });   // le lien d'un pote, Rotule déjà ouverte
window.Offre?.branche();   // seulement dans l'aperçu sur le Mac
if (defi()) ; else if (E.testEnCours) suiteTest(); else if (E.test) accueil(); else if (POSEE && location.hash.startsWith("#suite=")) deValise().then(ok => ok ? accueil() : ecranDepart()); else ecranDepart();
if ("serviceWorker" in navigator) {   // hors ligne : marche seulement en https (ou sur le Mac lui-même)
  const sw = navigator.serviceWorker, dejaLa = !!sw.controller;
  sw.addEventListener("controllerchange", () => { if (!dejaLa) return; neuve = true; if ($("#chemin")) accueil(); });
  sw.addEventListener("message", e => e.ports[0]?.postMessage("ok"));
  sw.register("sw.js", { updateViaCache: "none" }).then(r => document.addEventListener("visibilitychange", () => { if (!document.hidden) r.update().catch(() => {}); })).catch(() => {});   // à chaque retour dans l'appli : une version plus récente ?
}
navigator.storage?.persist?.().catch(() => {});   // demande au téléphone de ne pas effacer les progrès
