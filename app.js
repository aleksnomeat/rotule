/* Rotule, les écrans. Le moteur (moteur.js) décide, ici on affiche. */
"use strict";
const X = window.Moteur, D = X.D, CLE = "rotule.v1";
const $ = s => document.querySelector(s), app = $("#app");
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]).replace(/ ([:;?!»])/g, "\u00a0$1").replace(/« /g, "«\u00a0");
const auj = () => X.jourDe(new Date());

/* ---------- Mémoire du téléphone ---------- */
let E = lire();
function lire() { try { const x = JSON.parse(localStorage.getItem(CLE)); if (X.etatValide(x)) { const e = { ...X.etatNeuf(), ...x }; for (const k of ["seance", "pause"]) if (!X.seanceValide(e[k])) e[k] = null; return e; } } catch (_) {} return X.etatNeuf(); }
function garde() { try { localStorage.setItem(CLE, JSON.stringify(E)); } catch (_) { alert("Ton téléphone n'a plus de place : tes progrès ne sont pas gardés. Va dans Réglages et sauvegarde."); } }
const nettoie = () => { const j = auj(); for (const k of Object.keys(E.jours)) if (+k < j - 60) delete E.jours[k]; };

/* ---------- Icônes et son ---------- */
const ic = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const I = { levier: ic('<path d="M3 13.500L21 8.500M12 11.500l-4 8.500h8z"/>'), nerf: ic('<path d="M12 2.500v19M12 8.500C12 13 6.500 11.500 6.500 16.500V20M12 8.500c0 4.500 5.500 3 5.500 8V20"/>'), retour: ic('<path d="M15 5l-7 7 7 7"/>'), x: ic('<path d="M6 6l12 12M18 6L6 18"/>'), ok: ic('<path d="M5 13l4.5 4.5L19 7"/>'), reglages: ic('<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/>'), chemin: ic('<circle cx="6" cy="19" r="2.4"/><circle cx="18" cy="5" r="2.4"/><path d="M8.4 19H15a3.5 3.5 0 000-7H9a3.5 3.5 0 010-7h6.4"/>'), flamme: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.6 1.8c.5 3.4-1 5-2.6 6.9C8.300 10.600 6.500 12.600 6.500 15.700a5.900 5.900 0 0 0 11.800.1c0-2.500-1.100-4.300-2.300-5.900-.3 1.300-.9 2.200-1.900 2.800.5-3.700.2-7.700-1.500-10.900z"/></svg>', livre: ic('<path d="M12 6.500C10 5 7 4.500 3.500 4.800v13.400c3.500-.3 6.500.2 8.500 1.700 2-1.500 5-2 8.500-1.700V4.800C17 4.500 14 5 12 6.500zM12 6.500v13.400"/>'), boucle: ic('<path d="M4 12a8 8 0 0113.700-5.600L20 8.500M20 4v4.500h-4.500M20 12a8 8 0 01-13.700 5.600L4 15.500M4 20v-4.500h4.500"/>'), silhouette: ic('<circle cx="12" cy="4.600" r="2.200"/><path d="M5 9.500h14M12 9.500v5.500M12 15l-3.500 6M12 15l3.500 6"/>'), haltere: ic('<path d="M7 7v10M17 7v10M3.800 9.500v5M20.200 9.500v5M7 12h10"/>'), coeur: ic('<path d="M12 20C6.500 16 3.500 12.800 3.500 9.200A4.300 4.300 0 0112 7.600a4.300 4.300 0 018.500 1.600C20.500 12.800 17.500 16 12 20z"/>'), alerte: ic('<circle cx="12" cy="13" r="7.500"/><path d="M12 9v4l2.500 2M9.500 2.500h5"/>'), va: ic('<path d="M9 5l7 7-7 7"/>'), cadenas: ic('<rect x="6" y="11" width="12" height="9" rx="2"/><path d="M8.5 11V8a3.5 3.5 0 017 0v3"/>') };
let audio;
function son(notes) { if (!E.reglages.son) return; try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); notes.forEach(([f, t]) => { const o = audio.createOscillator(), g = audio.createGain(), a = audio.currentTime + t; o.type = "sine"; o.frequency.value = f; g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(.16, a + .012); g.gain.exponentialRampToValueAtTime(.001, a + .2); o.connect(g).connect(audio.destination); o.start(a); o.stop(a + .22); }); } catch (_) {} }
const SON_OK = [[660, 0], [990, .09]], SON_FIN = [[523, 0], [659, .1], [784, .2], [1047, .3]];

/* ---------- Dessins ---------- */
const pilule = p => p ? `<span class="plan ${p === "3 plans" ? "trois-plans" : p.toLowerCase()}">${p === "Soutien" || p === "3 plans" ? p : p}</span>` : "";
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

/* Ton corps en 3D, coloré selon ce que tu sais. cote : décalé vers la gauche (-1 à 1). Sans 3D, les deux dessins. */
let sans3d = false;
const monCorps = (force, cote) => !sans3d && window.Trois?.htmlCorps(force, "Ton corps en entier, coloré selon ce que tu sais. Tourne-le avec le doigt", cote) || corps(force);
document.addEventListener("load", e => { if (e.target.src?.endsWith("corps3d.js") && $("[data-corps]")) Trois.monte(app); }, true);
document.addEventListener("error", e => { if (e.target.src?.endsWith("corps3d.js")) { sans3d = true; const b = $("[data-corps]"); if (b) { const f = JSON.parse(b.dataset.corps); b.outerHTML = corps(n => f[n] || 0); } } }, true);

/* ---------- Navigation ---------- */
const montre = h => { app.innerHTML = h; window.Trois?.monte(app); };
const surClic = (s, f) => { const b = $(s); if (b) b.onclick = f; };
function fenetre(h, boutons) { const d = document.createElement("div"); d.className = "fenetre"; d.innerHTML = `<div role="dialog" aria-modal="true">${h}${boutons.map((b, i) => `<button class="${b.lien ? "lien" : "gros"}" data-b="${i}">${esc(b.t)}</button>`).join("")}</div>`; d.onclick = e => { const b = e.target.closest("[data-b]"); if (b || e.target === d) { d.remove(); if (b) boutons[b.dataset.b].f?.(); } }; app.append(d); d.querySelector("button").focus(); }

/* ---------- Premier jour ---------- */
function ecranDepart() {
  montre(`<section class="ecran"><div class="tete"><span class="marque" style="padding-left:8px">Rotule</span></div>
  <h1 style="margin-top:18px">Tu te situes où en anatomie ?</h1><p class="doux" style="margin-top:8px">24 questions maximum. Ça sert à savoir par où commencer.</p>
  <div class="trois">${[["debut", "Je débute", "Les noms, c'est flou"], ["bases", "J'ai des bases", "Je connais les gros muscles"], ["aise", "Je suis à l'aise", "Insertions et terminaisons comprises"]].map(o => `<button class="option" data-p="${o[0]}">${o[1]}<small>${o[2]}</small></button>`).join("")}</div></section>`);
  app.querySelectorAll("[data-p]").forEach(b => b.onclick = () => { E.cree = auj(); E.testEnCours = X.testNouveau(b.dataset.p); suiteTest(); });
}
function suiteTest() {
  const t = E.testEnCours; if (!t.enCours) t.enCours = X.testQuestion(t, E.reglages.version); garde();
  if (!t.enCours) return finTest();
  const q = t.enCours;
  ecranQuestion(q, { fait: t.rep.length / 24, passer: true, quitter: null, rendu: ok => { X.testRepondre(t, q, ok); t.enCours = null; garde(); setTimeout(suiteTest, ok ? 450 : 900); }, muet: true });
}
function finTest() {
  const b = X.testAppliquer(E, E.testEnCours, auj()); E.testEnCours = null; garde(); son(SON_FIN);
  montre(`<section class="ecran"><h1 style="padding-top:8px">Voilà d'où tu pars</h1><p class="doux">${b.score[0]} sur ${b.score[1]}. Plus c'est coloré, plus tu connais.</p>
  ${monCorps(n => b.regions[X.M[n].r])}<p style="font-weight:600;padding:0 0 14px">${esc(b.phrase)}</p><button class="gros" id="go">Continuer</button></section>`);
  surClic("#go", lance);
}

/* ---------- Le bonhomme en pixels : un épaulé-jeté, en boucle, debout sur « Continuer » ---------- */
const FONTE = (() => {
  const L = 48, H = 47, SOL = 45, C = { e: "#2A1B33", p: "#E8AE86", o: "#C98A63", c: "#5A3524", v: "#6B3F93", f: "#4A2568", b: "#FFFFFF", r: "#D2452F", s: "#A93222", j: "#E3A93B", a: "#8E8A98", g: "#5B5866", t: "#CFC8B8", k: "#C4553F" };
  /* Une pose : épaules, bassin, genou, pied, coude, main (le côté droit ; le gauche est son miroir), barre, talons levés, visage. */
  const P = {
    debout: { S: 23, B: 33, K: [4, 38], F: 4, A: [9, 29], M: [8, 34], y: 39, vis: "bien" },
    pret: { S: 28, B: 38, K: [8, 37], F: 6, A: [10, 34], y: 39 }, genou: { S: 26, B: 36, K: [7, 38], F: 6, A: [10, 31], y: 36, vis: "dur" },
    tire: { S: 20, B: 30, K: [4, 36], F: 5, A: [11, 25], y: 30, T: 2, vis: "dur", plie: 1 }, passe: { S: 23, B: 33, K: [7, 37], F: 6, A: [13, 25], y: 25, T: 1, vis: "dur", plie: 1 },
    recoit: { S: 29, B: 39, K: [10, 36], F: 8, A: [10, 33], y: 29, vis: "dur", plie: 1 }, monte: { S: 26, B: 36, K: [8, 37], F: 7, A: [10, 30], y: 26, vis: "dur" },
    epaule: { S: 23, B: 33, K: [5, 38], F: 6, A: [10, 27], y: 23 }, souffle: { S: 23, B: 33, K: [5, 38], F: 6, A: [10, 27], y: 23, vis: "souffle" }, flechit: { S: 25, B: 35, K: [7, 38], F: 6, A: [10, 29], y: 25, vis: "dur", plie: 1 },
    pousse: { S: 21, B: 31, K: [5, 37], F: 6, A: [11, 20], y: 15, T: 2, vis: "dur", plie: 1 }, fente: { S: 26, B: 35, K: [9, 38], F: 11, A: [10, 20], y: 13, vis: "dur", plie: 1 },
    haut: { S: 23, B: 33, K: [4, 38], F: 5, A: [10, 17], y: 10, vis: "bien" }, lache: { S: 23, B: 33, K: [4, 38], F: 5, A: [12, 20], M: [13, 14], y: 19, vis: "bien" }, leve: { S: 23, B: 33, K: [4, 38], F: 5, A: [12, 22], M: [13, 15], vis: "bien" }
  };
  const FILM = [["debout", 420], ["pret", 560], ["genou", 130], ["tire", 100], ["passe", 80], ["recoit", 300], ["monte", 130], ["epaule", 260], ["souffle", 260], ["epaule", 200], ["flechit", 150], ["pousse", 80], ["fente", 320], ["haut", 130], ["haut", 160, { d: 1 }], ["haut", 160], ["haut", 160, { d: 1 }], ["haut", 520, { eclat: 1 }], ["lache", 70], ["leve", 60, { y: 30 }], ["leve", 90, { y: 39, boum: 2 }], ["leve", 90, { y: 36, boum: 1 }], ["leve", 260, { y: 39 }], ["debout", 500]];
  let g; const met = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || y >= H || x > 23) return; g[y * L + 24 + x] = c; g[y * L + 23 - x] = c; };
  const rect = (x, y, w, h, c) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) met(x + i, y + j, c); };
  const membre = ([x0, y0], [x1, y1], c, l = 3) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) rect(Math.round(x0 + (x1 - x0) * i / n) - 1, Math.round(y0 + (y1 - y0) * i / n) - (l > 2 ? 1 : 0), l, l > 2 ? 3 : 2, c); };
  function image(nom, plus = {}) {
    const o = { ...P[nom], ...plus }, corps = new Array(L * H).fill(null), fer = new Array(L * H).fill(null), S = o.S, y = o.y, t = o.T || 0, M = o.M || [10, y]; g = corps;
    // jambes, short et chaussures
    const pied = SOL - 3 - t; membre([3, o.B], o.K, "p"); membre(o.K, [o.F, pied], "p"); membre([3, o.B], [(3 + o.K[0]) / 2, (o.B + o.K[1]) / 2], "f"); rect(o.F - 1, pied, 3, 1, "b"); rect(o.F - 1, pied + 1, 4, 2, "k");
    // maillot
    rect(0, S, 6, 2, "p"); rect(0, S + 1, 5, o.B - S, "v"); rect(3, S, 1, 3, "v"); rect(0, S, 2, 2, "p"); rect(0, o.B - 2, 5, 2, "j"); rect(4, S + 3, 1, Math.max(1, o.B - S - 5), "f");
    // tête
    const T = S - 10; rect(0, T + 1, 5, 8, "p"); rect(0, T, 4, 3, "c"); rect(4, T + 1, 1, 3, "c"); rect(0, T + 2, 5, 1, "r"); rect(5, T + 5, 1, 2, "o"); rect(0, T + 9, 2, 1, "o");
    if (o.vis === "dur") { rect(1, T + 5, 2, 1, "e"); rect(0, T + 7, 2, 1, "b"); rect(3, T + 6, 1, 1, "k"); } else if (o.vis === "bien") { met(2, T + 4, "e"); met(1, T + 5, "e"); met(3, T + 5, "e"); rect(0, T + 8, 2, 1, "e"); met(2, T + 7, "e"); } else { rect(2, T + 4, 1, 2, "e"); rect(0, T + 7, o.vis === "souffle" ? 1 : 2, o.vis === "souffle" ? 2 : 1, "o"); }
    // la barre passe devant le corps, les bras devant la barre
    const bras = new Array(L * H).fill(null); g = bras; membre([6, S + 2], o.A, "p"); membre(o.A, M, "p"); rect(5, S + 1, 2, 2, "v");
    const flex = o.plie ? 1 : 0; if (y !== undefined) { g = fer; rect(0, y, 14, 1, "a"); rect(14, y + flex, 9, 1, "a"); rect(0, y + 1, 14, 1, "g"); rect(14, y + 1 + flex, 9, 1, "g"); rect(16, y - 6 + flex, 3, 13, "r"); rect(18, y - 6 + flex, 1, 13, "s"); rect(19, y - 4 + flex, 2, 9, "j"); rect(16, y - 6 + flex, 1, 2, "b"); }
    const poing = new Array(L * H).fill(null); g = poing; rect(M[0] - 1, M[1] - 1, 3, 3, "p"); rect(M[0] - 1, M[1] + 1, 3, 1, "o");
    // un trait sombre autour de chaque couche
    const sortie = new Array(L * H).fill(null), pose = c => { for (let i = 0; i < L * H; i++) if (!c[i]) { const x = i % L; if (x > 0 && c[i - 1] || x < L - 1 && c[i + 1] || c[i - L] || c[i + L]) sortie[i] = "e"; } for (let i = 0; i < L * H; i++) if (c[i]) sortie[i] = c[i]; };
    pose(corps); pose(fer); pose(bras); g = sortie; if (y !== undefined) for (let i = 0; i < L * H; i++) if (fer[i] && !bras[i] && (nom === "epaule" || nom === "souffle" || nom === "recoit" || nom === "monte" || nom === "flechit")) sortie[i] = fer[i]; pose(poing); g = sortie;
    if (o.boum) { for (const [x, h] of [[13, 1], [22, 1], [11, 2], [23, 3]]) rect(x, SOL - h - (o.boum === 1 ? 2 : 0), 1, 1, "t"); rect(12, SOL - 1, 2, 1, "t"); }
    if (o.eclat) for (const [x, y] of [[8, 3], [14, 1], [22, 5]]) { met(x, y, "j"); met(x - 1, y + 1, "j"); met(x + 1, y + 1, "j"); met(x, y + 2, "j"); }
    return { px: sortie, d: o.d || 0 };
  }
  const rvb = Object.fromEntries(Object.entries(C).map(([k, h]) => [k, [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))]));
  let images; const prepare = () => images ||= FILM.map(([n, , p]) => { const { px, d } = image(n, p), im = new ImageData(L, H); px.forEach((c, i) => { const x = i % L + d; if (c && x < L) im.data.set([...rvb[c], 255], (i - i % L + x) * 4); }); return im; });
  /* Lance le film dans une toile. Il s'arrête tout seul quand la toile quitte l'écran. */
  function joue(k, choc) {
    k.width = L; k.height = H; const x = k.getContext("2d"), l = prepare(); let i = 0; if (matchMedia("(prefers-reduced-motion: reduce)").matches) return x.putImageData(l[17], 0, 0);
    const pas = () => { if (!k.isConnected) return; if (document.hidden) return void setTimeout(pas, 600); x.putImageData(l[i], 0, 0); if (FILM[i][2]?.boum === 2) choc?.(); const t = FILM[i][1]; i = (i + 1) % FILM.length; setTimeout(pas, t); }; pas();
  }
  return { joue, L, H, FILM, prepare };
})();

/* ---------- Accueil : un gros bouton ---------- */
function annonce() {
  if (E.correction) return `La correction de ton examen blanc`;
  if (E.seance) return `On reprend où tu en étais : ${E.seance.titre.toLowerCase()}`;
  const s = X.suivant(E, auj()); if (!s) return "";
  if (s.type === "revisions") return `${s.faits.length} révision${s.faits.length > 1 ? "s" : ""} du jour`;
  if (s.type === "examen") return "Examen blanc : 30 questions, corrigé à la fin";
  if (s.type === "libre") return s.faibles ? "On commence par tes points faibles" : "Tu as tout fait. On revoit tes points faibles";
  if (s.type === "theme") return `${s.theme === "physio" ? "Physiologie" : X.THEMES[s.theme].nom} : ${X.min1(s.titre)}${s.sur > 1 ? `, leçon ${s.num} sur ${s.sur}` : ""}`;
  const r = X.NOM_REGION[s.etape.r];
  if (s.type === "quiz") return `${r}, palier ${s.etape.p} : le quiz, ${X.durete(E).quiz} questions`;
  if (s.type === "saut") return `${r}${s.etape.p ? `, palier ${s.etape.p}` : ", les os et les articulations"} : tu connais déjà ? On vérifie`;
  if (s.type === "rattrapage") return `${r} : ce que tu as raté`;
  return `${r}${s.etape.r === "unite0" ? "" : s.etape.p ? `, palier ${s.etape.p}` : ", os et articulations"} : leçon ${s.num} sur ${s.sur}`;
}
let neuve = false;   // une nouvelle version est prête : on passe dessus en revenant à l'accueil, jamais au milieu d'une question
function accueil() {
  if (neuve) return location.reload();
  nettoie(); const j = auj(), reste = X.resteJours(E, j), pr = X.progres(E, j), dues = X.fichesDues(E, j).length;
  montre(`<section class="ecran"><div class="tete"><button class="rond" id="chemin" aria-label="Voir le chemin">${I.chemin}</button><span class="marque">Rotule</span><button class="rond" id="reg" aria-label="Réglages">${I.reglages}</button></div>
  ${boutonSerie(j)}<button class="avance" id="progres" aria-label="Où tu en es : ${pr.appris} % du programme appris. Voir le détail"><span>${reste > 0 ? `J-${reste} · ` : reste === 0 ? "C'est aujourd'hui · " : ""}${pr.appris} % du programme</span>${I.va}${jauge2(pr)}</button>
  <div class="salle">${monCorps(n => X.eclat(E, n, j), -.24)}${Object.keys(X.M).filter(n => X.eclat(E, +n, j)).length < 10 ? `<p class="dit-corps">Un muscle appris devient <b>rouge</b></p>` : ""}<canvas class="fonte" aria-hidden="true"></canvas></div><button class="gros" id="go">Continuer<small>${esc(annonce())}</small></button><div class="deux-choix"><button class="option" id="fiches">${I.livre}<span>Lire<small>${dues ? `<b class="du">${dues} rappel${dues > 1 ? "s" : ""}</b>` : `${X.FICHES.length} fiches`}</small></span></button><button class="option" id="zones">${I.boucle}<span>Réviser<small>Au choix</small></span></button></div></section>`);
  surClic("#progres", ecranProgres); surClic("#fiches", () => ecranFiches()); surClic("#zones", ecranReviser); surClic("#go", lance); surClic("#reg", reglages); surClic("#chemin", chemin); surClic("#serie", () => ecranSerie());
  // le bonhomme : une case de pixel art = un nombre entier de points de l'écran, sinon il est flou
  const f = $(".fonte"), dpr = devicePixelRatio || 1, u = Math.max(1, Math.floor(Math.min(2.5, f.parentNode.clientHeight / 150) * dpr)) / dpr; f.style.width = FONTE.L * u + "px"; f.style.height = FONTE.H * u + "px"; f.style.bottom = -u + "px"; FONTE.joue(f, () => $("#go")?.animate?.([{ transform: "none" }, { transform: "translateY(3px)" }, { transform: "none" }], 170));
}

/* ---------- Où tu en es ---------- */
const jauge2 = x => `<i class="barre2"><i style="width:${x.appris}%"></i><i class="r" style="width:${Math.min(x.retenu, x.appris)}%"></i></i>`;
const dateFr = (j, long) => new Date(j * 864e5).toLocaleDateString("fr-FR", { day: "numeric", month: long ? "long" : "short", timeZone: "UTC" }).replace(/^1 /, "1er ");
const lecons = n => `${n} leçon${n > 1 ? "s" : ""}`;
/* L'avis, en une phrase : dans les temps ou pas, et quoi faire. */
function avis(p) {
  if (p.etat === "fini") return ["Tu as tout vu", p.reste > 0 ? "Maintenant, tes révisions font grimper « Retenu »." : "Tes révisions gardent tout ça en place."];
  if (p.etat === "passe") return ["L'examen est passé", "Tu peux continuer à ton rythme."];
  if (p.etat === "tot") return ["C'est le début", `Au bout de 3 jours, je te dis si tu es dans les temps. Vise ${lecons(p.objectif)} par jour.`];
  if (p.etat === "arret") return ["Tu es en pause", `Aucune leçon depuis 7 jours. Avec ${lecons(p.objectif)} par jour, tu finis à temps.`];
  const fini = `À ton rythme, tu auras tout vu le ${dateFr(p.prevu, true)}`, avant = p.examen - p.prevu;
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
  return `<svg class="evolution" id="evolution" viewBox="0 0 ${CB.l} ${CB.h}" role="img" aria-label="Du ${dateFr(p.debut)} à aujourd'hui, tu es passé de ${p.courbe[0][1]} à ${vj} % du programme appris.">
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
  <div class="tuiles"><div><span>Appris</span><b>${p.appris} %</b>${delta(p.plusAppris)}</div><div><span>Retenu</span><b>${p.retenu} %</b>${delta(p.plusRetenu)}</div><div><span>Fiches acquises</span><b>${p.fiches.n}</b><small>sur ${p.fiches.sur}</small></div><div><span>Examen blanc</span><b>${ex.length ? `${dernier} %` : "Pas encore"}</b>${ex.length > 1 ? `<small>le 1er : ${ex[0]} %</small>` : ex.length ? "" : "<small>à la moitié du parcours</small>"}</div></div>
  <h2 class="rubrique">${X.durete(E).rang < 2 ? "Le programme de l'examen" : "Ton programme"}</h2><p class="cle"><span><i class="carre"></i>Appris : leçon faite</span><span><i class="carre r"></i>Retenu : su au rappel J7</span></p>${p.parties.map(ligne).join("")}
  <h2 class="rubrique">En plus</h2>${p.plus.map(ligne).join("")}</div>
  <button class="gros" id="go">Continuer<small>${esc(annonce())}</small></button></section>`);
  surClic("#ret", accueil); surClic("#go", lance);
  // glisser le doigt sur la courbe : la date et le chiffre
  const s = $("#evolution"), v = s.querySelector(".viseur"), lu = $("#lu"), cle = lu.innerHTML, x1 = p.reste > 0 ? p.examen : Math.max(p.debut + 1, p.debut + p.courbe.length - 1);
  const montreJour = e => { const m = s.getBoundingClientRect(), x = (e.clientX - m.left) * CB.l / m.width, k = Math.max(0, Math.min(p.courbe.length - 1, Math.round((x - CB.g) / (CB.l - CB.g - CB.d) * (x1 - p.debut)))), [d, n] = p.courbe[k], px = CB.g + (CB.l - CB.g - CB.d) * k / (x1 - p.debut), py = CB.h - CB.b - (CB.h - CB.t - CB.b) * n / 100;
    v.setAttribute("visibility", "visible"); v.querySelector("path").setAttribute("d", `M${px} ${CB.t}V${CB.h - CB.b}`); v.querySelector("circle").setAttribute("cx", px); v.querySelector("circle").setAttribute("cy", py); lu.innerHTML = `<span><b>${dateFr(d, true)}</b> : ${n} % appris</span>`; };
  s.onpointerdown = s.onpointermove = montreJour; s.onpointerleave = s.onpointerup = s.onpointercancel = () => { v.setAttribute("visibility", "hidden"); lu.innerHTML = cle; };
}

const BONUS = "Bonus, niveau STAPS";   // au-dessus du niveau visé : ouvert, mais jamais compté comme en retard
/* ---------- Choisir : 5 gros boutons, puis une liste courte ---------- */
const ICONE = { Anatomie: "silhouette", Exos: "haltere", "Mécanique": "levier", Nerfs: "nerf", Physiologie: "coeur" };
/* l : { id, nom, dit, icone, fort } ; fort = le bouton violet, ce qui presse aujourd'hui */
function ecranChoix(titre, question, l, choisi) {
  montre(`<section class="ecran"><div class="tete"><button class="rond" id="ret" aria-label="Fermer">${I.x}</button><span class="marque">${titre}</span><span class="rond"></span></div>
  <h1 class="question">${question}</h1><div class="grands">${l.map(b => `<button class="grand${b.fort ? " fort" : ""}" data-c="${b.id}">${I[b.icone]}<span>${esc(b.nom)}<small>${esc(b.dit)}</small></span>${I.va}</button>`).join("")}</div></section>`);
  surClic("#ret", accueil); app.querySelectorAll("[data-c]").forEach(b => b.onclick = () => choisi(b.dataset.c));
}
const reviseZone = z => { X.lancerZone(E, z, auj()); garde(); suite(); }, reviseTheme = t => { X.lancerTheme(E, t, auj()); garde(); suite(); };
function ecranReviser() {
  const j = auj(), zones = X.zones(E, j), themes = X.themes(E, j), th = Object.fromEntries(themes.map(t => [t.th, t])), dit = t => t.dus ? `${t.dus} à revoir` : t.bonus ? (t.sus ? `Bonus : ${t.sus} vus sur ${t.sur}` : BONUS) : t.sus ? `${t.sus} vus sur ${t.sur}` : `${t.sur} à découvrir`;
  const presse = [...zones.filter(z => z.ouvert).map(z => ({ id: "z:" + z.r, nom: z.nom, dus: z.dus })), ...themes.map(t => ({ id: "t:" + t.th, nom: t.nom, dus: t.dus }))].sort((a, b) => b.dus - a.dus)[0];
  const appris = zones.filter(z => z.ouvert).length;
  ecranChoix("Réviser", "Tu veux réviser quoi ?", [...(presse && presse.dus ? [{ id: presse.id, nom: "Le plus urgent", dit: `${presse.nom} : ${presse.dus} à revoir`, icone: "alerte", fort: true }] : []),
    { id: "anat", nom: "Anatomie", dit: appris ? `${appris} partie${appris > 1 ? "s" : ""} du corps ouverte${appris > 1 ? "s" : ""}` : "S'ouvre avec tes leçons", icone: ICONE.Anatomie }, { id: "t:exos", nom: "Exos", dit: dit(th.exos), icone: ICONE.Exos }, { id: "t:meca", nom: "Mécanique", dit: dit(th.meca), icone: ICONE["Mécanique"] }, { id: "t:nerfs", nom: "Nerfs", dit: dit(th.nerfs), icone: ICONE.Nerfs }, { id: "t:physio", nom: "Physiologie", dit: dit(th.physio), icone: ICONE.Physiologie }],
  c => c === "anat" ? ecranZones() : c[0] === "z" ? reviseZone(c.slice(2)) : reviseTheme(c.slice(2)));
}
function ecranZones() {
  const j = auj(), l = X.zones(E, j), rien = !l.some(z => z.ouvert), art = X.themes(E, j).find(t => t.th === "arts");
  montre(`<section class="ecran"><div class="tete"><button class="rond" id="ret" aria-label="Retour">${I.retour}</button><span class="marque">Réviser</span><span class="rond"></span></div>
  <h1 class="question">Quelle partie du corps ?</h1>${rien ? `<p class="doux petit">Elles s'ouvrent avec tes leçons. Les articulations sont déjà ouvertes.</p>` : ""}${monCorps(n => X.eclat(E, n, j))}
  <div class="zones">${l.map(z => `<button class="option" data-z="${z.r}"${z.ouvert ? "" : " disabled"}>${esc(z.nom)}<small>${!z.ouvert ? "Pas encore appris" : z.dus ? `${z.dus} à revoir` : "À jour"}</small></button>`).join("")}<button class="option" data-t="arts">${esc(art.nom)}<small>${art.dus ? `${art.dus} à revoir` : `${art.sus} sur ${art.sur}`}</small></button></div></section>`);
  surClic("#ret", ecranReviser); app.querySelectorAll("[data-z]").forEach(b => b.onclick = () => reviseZone(b.dataset.z)); surClic("[data-t]", () => reviseTheme("arts"));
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
    return ecranChoix("Lire", "Tu veux lire quoi ?", [...(dues.length ? [{ id: "rappel", nom: "Rappels du jour", dit: dues.length > 1 ? `${dues.length} fiches à vérifier` : dues[0].titre, icone: "alerte", fort: true }] : []), ...GROUPES.map(g => ({ id: g, nom: g, dit: avancement(matieres(g).flatMap(m => de(m.id))), icone: ICONE[g] }))],
      c => { if (c === "rappel") return ouvreFiche(dues[0].id); const l = matieres(c), k = l.length > 1 ? c : l[0].id; ouPlace[k] = 0; ecranFiches(k); });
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
  <div class="preuve"><h1>C'est resté ?</h1><p><b>${esc(f.titre)}</b></p><p class="doux">On vérifie sans relire. Cherche d'abord la réponse dans ta tête.</p></div>
  <button class="gros" id="go">Teste-toi<small>${X.acquise(E, id) ? "Rappel de longue durée" : `Rappel J${X.RAPPELS[X.passage(E, id) - 1]}`}</small></button><button class="lien" id="relire">Relire d'abord (rappel remis à demain)</button></section>`);
  surClic("#ret", () => ecranFiches(f.s)); surClic("#go", () => testeFiche(id)); surClic("#relire", () => ecranLire(id));
}
/* Une ligne de fiche : le nom en gras, puis l'essentiel. Avec une image, toucher la ligne la montre en haut. */
const imageNerf = x => ({ mode: "exo", l: x.lots.flatMap(l => l.m), seuls: true });
function ligneFiche(id) {
  const c = X.CARTES[id];
  if (c.du) { const x = X.DUR[c.du]; return { nom: x.nom || X.EXO[c.du].nom, im: { pose: c.du }, h: `<span><i>Bras de levier le plus long</i> : ${esc(X.min1(x.d[x.bon]))}.</span>${x.moins === null ? "" : `<span><i>Le plus court</i> : ${esc(X.min1(x.d[x.moins]))}.</span>`}` }; }
  if (c.ca) { const x = X.CALCUL[c.ca]; return { nom: x.nom, h: `<span class="dit">${esc(x.dit)}.</span><span>${esc(x.ex)}</span>` }; }
  if (c.ph) { const x = X.PHY[c.ph]; return { nom: x.nom, h: `${x.dit ? `<span class="dit">${esc(x.dit)}.</span>` : ""}<span>${esc(x.fait)}</span>` }; }
  if (c.t === "unite0") { const u = X.U0[c.id.slice(2)]; return { nom: u.titre, plan: u.plan, im: u.figure !== undefined && { figure: u.figure }, h: `${u.texte ? `<span>${esc(u.texte)}</span>` : ""}${u.mots.map(m => `<span><i>${esc(m[0])}</i> : ${esc(m[1])}.</span>`).join("")}` }; }
  if (c.t === "os") { const s = X.OS[c.id.slice(2)]; return { nom: s.nom, sous: s.os && `Sur : ${X.min1(X.OS[s.os].nom)}`, im: { vue: s.vue, mode: "point", points: s.points, os: s.id }, h: `<span>${esc(s.fait)}</span>` }; }
  if (c.t === "exo") { const x = X.EXO[c.x]; return { nom: x.nom, plan: x.plans ? null : x.plan, im: { duo: x.id }, h: `<span><i class="bouge">${x.im ? "Travaillent le plus" : "Bougent la charge"}</i> : ${esc(x.tb)}.</span>${x.tt ? `<span><i class="tient">${x.im ? "Aident" : "Tiennent"}</i> : ${esc(x.tt)}.</span>` : ""}${X.mecaDe(x).map(l => `<span><i>${esc(l[0])}</i> : ${esc(X.min1(l[1]))}</span>`).join("")}` }; }
  if (c.t === "nerf") { const x = X.NERF[c.nf]; return { nom: x.nom, sous: x.de && `Branche ${X.duNerf(x.de)}`, im: imageNerf(x), h: `${x.clair ? `<span class="dit">${esc(x.clair)}</span>` : ""}<span><i>Ses muscles</i> : ${esc(X.min1(X.listeLots(x.id)))}.</span>${x.rac ? `<span><i>Racines</i> : ${X.racines(x.id)}</span>` : ""}${x.note ? `<span>${esc(x.note)}</span>` : ""}` }; }
  if (c.t === "art" || c.t === "lig") { const a = X.ART[c.a]; return { nom: a.nom, im: { mode: "point", os: a.id }, h: `<span>${esc(a.fait)}</span>${a.entre ? `<span><i>Entre</i> : ${esc(X.min1(a.entre))}.</span>` : ""}${a.forme ? `<span><i>Type</i> : ${esc(X.min1(X.FORMES[a.forme]))}, ${esc(X.FORME_DIT[a.forme])}.</span>` : ""}${a.de && a.a ? `<span><i>Il va de</i> : ${esc(X.min1Lieu(a.de))}, <i>à</i> : ${esc(X.min1Lieu(a.a))}.</span>` : ""}` }; }
  const m = X.M[c.n], v = D.vues.find(v => v.m.includes(c.n));
  return { nom: m.nom, sous: m.sous, etoile: m.e, im: { vue: v.id, mode: "montre", n: c.n }, h: `<span class="gestes">${m.act.map(a => `<span class="geste"><span>${esc(a.t)}</span>${pilule(a.plan)}</span>`).join("")}</span><span><i>Insertion (origine)</i> : ${attache(c.n, "ins")}</span><span><i>Terminaison</i> : ${attache(c.n, "ter")}</span>` };
}
function ecranLire(id) {
  X.lireFiche(E, id, auj()); garde();
  const f = X.FICHE[id], l = f.cartes.map(ligneFiche), src = X.sourcesDe(f), x = E.lues[id], n = X.passage(E, id), cours = !X.enPlus(f.s);
  for (const a of l) if (a.im && !dessin(a.im)) a.im = null;   // pas de tracé pour ce ligament, ou téléphone sans 3D
  const debut = l.findIndex(a => a.im);
  const premiere = f.fig ? dessin({ phys: f.fig.nom, noms: true }) : debut >= 0 ? dessin(l[debut].im) : "";
  montre(`<section class="ecran"><div class="tete"><button class="rond" id="ret" aria-label="Retour">${I.retour}</button><span class="marque">Fiche</span><span class="rond"></span></div>
  <h1 class="question">${esc(f.titre)}<small>${esc(X.MATIERES.find(m => m.id === f.s).nom)}</small></h1>${premiere ? `<div class="vignette">${premiere}</div>` : ""}
  <div class="lecture defile">${l.map((a, i) => { const h = `<b>${esc(a.nom)}${a.etoile ? " ★" : ""} ${a.plan ? pilule(a.plan) : ""}${a.sous ? `<small>${esc(a.sous)}</small>` : ""}</b>${a.h}`; return a.im && !f.fig ? `<button class="point-cle" data-i="${i}" aria-pressed="${i === debut}">${h}</button>` : `<div class="point-cle">${h}</div>`; }).join("")}
  <details class="sources"><summary>D'où ça vient (${src.length + (cours ? 1 : 0)})</summary>${cours ? `<p>${f.cartes.some(c => ["muscle", "exo", "unite0"].includes(X.CARTES[c].t)) && E.reglages.version === "cours" ? "Ton cours, comparé avec les livres." : "Comparé avec les livres."}</p>` : ""}${src.map(s => `<a href="${esc(s[2])}" target="_blank" rel="noopener">${esc(s[0])} (${s[1]})</a>`).join("")}</details></div>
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
/* fete : la première séance du jour vient de finir, on la fête puis on continue */
function ecranSerie(fete) {
  const j = auj(), s = X.rattrape(E.serie, j), cap = X.CAPS.find(c => c > s.n), jok = X.jokersRestants(E.serie, j), fait = faitAuj(j), record = Math.max(s.record || 0, s.n);
  const mot = fete ? (X.CAPS.includes(s.n) ? `Cap des ${s.n} jours passé.` : s.n === 1 ? "C'est parti. Reviens demain pour le 2e." : "Et un jour de plus.") : fait ? "C'est fait pour aujourd'hui." : s.n ? "Une séance aujourd'hui et elle grandit." : "Une séance et elle démarre.";
  montre(`<section class="ecran centre">${fete ? "" : `<div class="tete"><button class="rond" id="ret" aria-label="Fermer">${I.x}</button><span class="marque">Ta série</span><span class="rond"></span></div>`}
  <div class="pousse"></div><div class="flamme ${fait ? "allumee" : ""} ${fete ? "fete" : ""}">${I.flamme}</div><p class="score">${s.n}</p><h1>${s.n > 1 ? "jours de suite" : "jour"}</h1><p class="doux" style="padding:6px 0 18px">${mot}</p>
  ${grille(j, fete ? 1 : innerHeight < 700 ? 2 : 4)}<div class="pousse"></div>
  <div class="gains">${cap ? `<div><span>Prochain cap</span><b>${jours(cap)}</b></div>` : ""}<div><span>Ton record</span><b>${jours(record)}</b></div><div><span>Jokers cette semaine</span><b>${jok} sur 2</b></div></div>
  ${fete ? "" : `<p class="petit doux" style="padding-bottom:12px">Une séance dans la journée suffit. Un jour raté : un joker part tout seul.</p>`}<button class="gros" id="go">Continuer${fete ? "" : `<small>${esc(annonce())}</small>`}</button></section>`);
  surClic("#ret", accueil); surClic("#go", fete || lance);
}

/* ---------- Ce que tu vises : 2 questions, une seule fois ---------- */
function ecranVise(suite) {
  const r = E.reglages, etudes = !r.vise, l = etudes ? X.VISES : X.METIERS;
  montre(`<section class="ecran"><div class="tete"><span class="marque" style="padding-left:8px">Rotule</span></div>
  <h1 style="margin-top:18px">${etudes ? "Tu vises quel niveau d'études ?" : "Et quel métier ?"}</h1><p class="doux" style="margin-top:8px">${etudes ? "Ça règle ce que tu apprends et à quel point c'est dur. Tu peux changer dans les réglages." : "Ça règle ce qu'on travaille en premier après les bases."}</p>
  <div class="trois niveaux-vises">${Object.entries(l).map(([k, t]) => `<button class="option court" data-k="${k}">${esc(t)}${etudes ? `<small>${esc(X.DURETES[k].dit)}</small>` : ""}</button>`).join("")}</div></section>`);
  app.querySelectorAll("[data-k]").forEach(b => b.onclick = () => { r[etudes ? "vise" : "metier"] = b.dataset.k; garde(); r.vise && r.metier ? suite() : ecranVise(suite); });
}
function lance() {
  if (E.correction) return correction();
  if (!E.seance && (!E.reglages.vise || !E.reglages.metier)) return ecranVise(lance);
  if (!E.seance) { const s = X.suivant(E, auj()); if (!s) return accueil(); E.seance = X.composer(E, s, auj()); garde(); }
  suite();
}

/* ---------- Une séance ---------- */
function suite() {
  const s = E.seance; while (s.i < s.items.length && (s.items[s.i].juste !== undefined || s.items[s.i].vue)) s.i++;
  if (s.i >= s.items.length) return bilan();
  const it = s.items[s.i], o = { fait: s.i / s.items.length, quitter: () => { garde(); accueil(); } };
  if (it.t === "fiche") return ecranFiche(X.CARTES[it.c], { ...o, suite: () => { it.vue = 1; garde(); suite(); } });
  if (it.t === "sac") return ecranSac(it, o);
  if (it.t === "geste") return ecranGeste(X.FAITS[it.f], { ...o, suite: () => { it.vue = 1; garde(); suite(); } });
  const mot = s.secret ? `Examen blanc · ${s.i + 1} sur ${s.items.length}` : it.devine ? "Avant d'apprendre : essaie de deviner" : it.avant ? "Avant d'apprendre : au hasard, tu dirais quoi ?" : it.chauffe ? "Échauffement" : it.reprise ? "On retente" : it.niv && !s.i ? "Plus tu retiens, plus c'est dur" : "";
  ecranQuestion(it.q, { ...o, mot, passer: !!it.q.ecrire || !!it.avant || !!it.devine, cache: !!it.cache, niv: it.niv, devine: !!it.devine, secret: s.secret, rendu: (ok, rep) => { if (s.secret) it.rep = rep; X.repondre(E, s, ok, auj()); garde(); }, suite });
}
/* L'examen blanc se corrige à la fin : une erreur par écran */
function correction() {
  const c = E.correction; if (!c || c.i >= c.l.length) { E.correction = null; garde(); return accueil(); }
  const x = c.l[c.i]; ecranQuestion(x.q, { fait: (c.i + 1) / c.l.length, mot: `Correction · ${c.i + 1} sur ${c.l.length}`, quitter: accueil, revoir: { rep: x.rep }, rendu() {}, suite: () => { c.i++; garde(); correction(); } });
}
const barre = o => `<div class="barre">${o.quitter ? `<button class="rond" id="quit" aria-label="Quitter, je reprendrai ici">${I.x}</button>` : '<span style="width:12px"></span>'}<div class="jauge" role="progressbar" aria-valuenow="${Math.round(o.fait * 100)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.max(3, o.fait * 100)}%"></i></div>${o.niv ? `<span class="niveau" role="img" aria-label="Difficulté ${o.niv} sur ${X.NIVEAUX}">${[...Array(X.NIVEAUX)].map((_, i) => `<i${i < o.niv ? ' class="on"' : ""}></i>`).join("")}</span>` : ""}</div>`;

function ecranQuestion(q, o) {
  let fini = false, en3d = false; const touche = q.dessin?.mode === "touche";
  const image = q.dessin ? dessin(q.dessin) : "";
  const scene = q.dessin && !image ? `<div class="scene"><p class="bulle">${esc(X.ART[q.dessin.os].entre ? "Là où se rejoignent : " + X.min1(X.ART[q.dessin.os].entre) : X.ART[q.dessin.os].fait)}</p></div>` : q.dessin ? `<div class="scene">${image}</div>${q.trace ? `<p class="trace"><b>De</b> ${esc(X.min1Lieu(q.trace[0]))} <b>à</b> ${esc(X.min1Lieu(q.trace[1]))}</p>` : ""}` : q.trajet ? `<div class="scene"><div class="bulle trajet"><div><b>${q.mots ? q.mots[0] : "Insertion (origine)"}</b>${esc(q.trajet[0])}</div><i>↓</i><div><b>${q.mots ? q.mots[1] : "Terminaison"}</b>${esc(q.trajet[1])}</div></div></div>`
    : q.phrase ? `<div class="scene"><p class="bulle">${esc(q.phrase)}</p></div>` : q.carte ? `<div class="scene"><div class="bulle">${q.carte.s ? `<small>${esc(q.carte.s)}</small>` : ""}${esc(q.carte.x)}${q.carte.plan ? `<br>${pilule(q.carte.plan)}` : ""}</div></div>` : q.relie ? "" : `<div class="pousse"></div>`;
  const enImages = q.choix.length && q.choix.every(c => c.im), plansSeuls = q.choix.length && q.choix.every(c => c.plan && c.x === c.plan);
  const bas = q.relie ? `<div class="relie"><h2>Insertion (origine)</h2><h2>Terminaison</h2>${q.relie.g.map((g, i) => `<button class="rep" data-g="${g.v}"><span><small>${esc(g.s)}</small>${esc(g.x)}</span></button><button class="rep" data-d="${q.relie.d[i].v}"><span>${esc(q.relie.d[i].x)}</span></button>`).join("")}</div><button class="gros" id="valide" disabled>Valider</button>`
    : q.multi ? `<p class="compte-multi">Il y en a ${q.bon.length}.</p><div class="reponses multi">${q.choix.map((c, i) => `<button class="rep" data-m="${i}" aria-pressed="false"><span>${esc(c.x)}</span></button>`).join("")}</div><button class="gros" id="valide" disabled>Valider</button>`
    : q.ecrire ? `${q.aide ? `<p class="indice" aria-label="Ça commence par ${esc(q.aide.replace(/[·…]/g, ""))}">${esc(q.aide)}</p>` : ""}<form class="saisie" id="f"><input id="nom" type="text" aria-label="Ta réponse" placeholder="${["muscle", "trajet", "os"].includes(q.sem.g) ? "Son nom" : "Ta réponse"}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><button class="gros" style="width:auto;min-height:54px;font-size:17px">Valider</button></form>`
    : touche ? `<button class="gros" id="valide" disabled>Touche le dessin</button>`
    : enImages ? `<div class="reponses images">${q.choix.map((c, i) => `<button class="rep" data-i="${i}" aria-label="${esc(c.x)}">${poseDur(c.im.pose, { pose: c.im.i, aria: esc(c.x) })}</button>`).join("")}</div>`
    : `<div class="reponses ${q.t === "vf" ? "deux" : ""} ${o.cache ? "cachees" : ""}">${o.cache ? `<div class="cherche"><p>Cherche dans ta tête, sans les choix.</p><button class="gros" id="jai">J'ai ma réponse</button><button class="lien" id="passe">Je ne sais pas</button></div>` : ""}${q.choix.map((c, i) => `<button class="rep" data-i="${i}">${plansSeuls ? pilule(c.plan) : `<span>${esc(c.x)}</span>${c.plan ? pilule(c.plan) : ""}`}</button>`).join("")}</div>`;
  montre(`<section class="ecran">${barre(o)}${o.mot ? `<p class="retour">${esc(o.mot)}</p>` : ""}<h1 class="question">${esc(q.q)}</h1>${scene}${bas}${o.passer ? `<button class="lien" id="passe">Je ne sais pas</button>` : ""}</section>`);
  const ouvre = () => { $(".cherche")?.remove(); $(".cachees")?.classList.remove("cachees"); };
  surClic("#jai", ouvre); surClic("#quit", o.quitter); en3d = !!$(".modele");
  const fin = (ok, rep) => {
    if (fini) return; fini = true; ouvre();
    if (o.secret) {   // examen blanc : on ne dit rien, on passe à la suite
      const ici = $(".ecran"); app.querySelectorAll(".rep,#valide,#passe,.saisie button,.saisie input").forEach(b => b.disabled = true);
      app.querySelectorAll("[data-i]").forEach(b => b.classList.toggle("choisi", q.choix[b.dataset.i].v === rep)); o.rendu(ok, rep); return setTimeout(() => { if (ici.isConnected) o.suite(); }, 260);
    }
    app.querySelectorAll(".rep,#valide,#passe,.saisie button,.saisie input").forEach(b => b.disabled = true);
    if (en3d) { if (touche) Trois.corrige(q.bon, rep); }
    else if (touche || q.dessin?.mode === "montre") { const v = X.VUE[q.dessin.vue]; app.querySelectorAll(".dessin [data-n]").forEach(g => { g.classList.remove("choisi"); if (+g.dataset.n === q.bon) g.classList.add("bonne"); else if (touche && rep !== undefined && +g.dataset.n === rep) g.classList.add("ratee"); }); }
    if (q.multi) { const c = $(".compte-multi"), v = c.previousElementSibling; if (v && !v.textContent.trim()) v.remove(); c.outerHTML = `<div class="scene">${q.sem.g === "tousFait" ? dessin({ vue: D.vues.find(v => v.m.includes(q.sem.n)).id, mode: "montre", n: q.sem.n }) : q.sem.g === "exoMvts" ? geste(q.sem.x, true) : dessin(q.sem.g === "tousQui" ? { mode: "exo", l: q.bon, seuls: true } : q.sem.g === "nerfTous" ? { mode: "exo", l: q.bon.flatMap(m => X.LOT[m].m), seuls: true } : { mode: "exo", x: q.sem.x, seuls: true })}</div>`; window.Trois?.monte(app); }   // la réponse se voit aussi sur le corps
    if (q.multi) app.querySelectorAll(".multi [data-m]").forEach(b => { const v = q.choix[b.dataset.m].v, pris = (rep || []).includes(v), bon = q.bon.includes(v); b.classList.remove("choisi"); b.classList.add(bon ? "bonne" : pris ? "ratee" : "eteint"); if (bon && !pris && !ok) b.classList.add("oubliee"); });
    if (!q.relie && !touche) app.querySelectorAll("[data-i]").forEach(b => { const c = q.choix[b.dataset.i]; b.classList.add(c.v === q.bon ? "bonne" : c.v === rep ? "ratee" : "eteint"); });
    if (enImages) app.querySelectorAll("[data-i]").forEach(b => { const c = q.choix[b.dataset.i]; b.innerHTML = poseDur(c.im.pose, { pose: c.im.i, levier: true, aria: esc(c.x) }); });
    if (["dur", "durMoins"].includes(q.sem.g) && $(".scene")) $(".scene").innerHTML = poseDur(q.sem.du, { pose: X.DUR[q.sem.du].t[q.bon], levier: true });   // la bonne position en grand, avec son bras de levier
    if (ok) son(SON_OK); o.rendu(ok); if (!o.muet) verdict(q, ok, rep, o); if (["dur", "durMoins", "durLigne"].includes(q.sem.g)) degage();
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
/* Petit écran : le dessin se serre au-dessus de la correction, pour qu'on voie toujours le bras de levier. */
function degage() { const s = $(".scene"), v = $(".verdict"); if (!s || !v) return; const cache = s.getBoundingClientRect().bottom - v.parentElement.getBoundingClientRect().bottom + v.offsetHeight; if (cache > 0) s.style.paddingBottom = `${Math.ceil(cache) + 8}px`; }
function verdict(q, ok, rep, o) {
  const p = X.pourquoi(q, ok ? q.bon : rep ?? "?"), bon = ok ? "" : X.bonneReponse(q), d = document.createElement("div"); d.className = `verdict ${ok ? "ok" : "ko"}`;
  const dite = o.revoir && !q.relie ? (rep === undefined || rep === null ? "Tu as passé" : `Ta réponse : ${q.multi ? rep.map(n => X.min1(q.choix.find(c => c.v === n).x)).join(", ") : q.ecrire ? rep : q.dessin?.mode === "touche" ? X.min1(X.M[rep].nom) : (q.choix.find(c => c.v === rep) || {}).x}`) : "";
  d.innerHTML = `<h2>${ok ? I.ok + "Juste" : o.revoir ? "La bonne réponse" : o.devine ? "Bien essayé" : "Pas ça"}</h2>${dite ? `<p class="autre">${esc(dite)}</p>` : ""}${!ok && bon && q.sem.g !== "vf" ? `<p><b>${esc(bon)}</b></p>` : ""}${!ok && q.relie ? `<p>${q.relie.g.map(g => `<b>${esc(g.s)}</b> : ${esc(X.texteAttache(g.v, "ins", q.version))} → ${esc(X.texteAttache(g.v, "ter", q.version))}`).join("<br>")}</p>` : `<p>${esc(p.t)}</p>`}${p.autre ? `<p class="autre">${esc(p.autre)}</p>` : ""}<button class="gros" id="ok">Continuer</button>`;
  app.append(d); surClic("#ok", o.suite); $("#ok").focus({ preventScroll: true });
}

/* ---------- Les fiches ---------- */
const PIEGE = { 81: "Le chef court du biceps fémoral est le seul ischio à ne pas croiser la hanche." };
const pieges = n => D.pieges.filter(p => p.muscles.includes(n)).map(p => PIEGE[n] || p.texte);
function attache(n, k) { const m = X.M[n][k], v = E.reglages.version; return `${esc(X.texteAttache(n, k, v))}${m.cours && v === "cours" ? `<br><span class="petit doux">Les livres : ${esc(m.livres)}</span>` : ""}`; }
function ecranFiche(c, o) {
  let h = "";
  if (c.t === "unite0") { const u = X.U0[c.id.slice(2)];
    h = `${u.figure !== undefined ? dessin({ figure: u.figure }) : ""}<h1>${esc(u.titre)} ${u.plan ? pilule(u.plan) : ""}</h1>${u.texte ? `<p>${esc(u.texte)}</p>` : ""}${u.exemples ? `<p class="doux">Exemples : ${esc(X.min1(u.exemples))}.</p>` : ""}<div class="mots">${u.mots.map(m => `<div><b>${esc(m[0])}</b>${esc(X.maj(m[1]))}</div>`).join("")}</div>${u.figure === undefined ? '<div class="pousse"></div>' : ""}`; }
  else if (c.t === "os") { const s = X.OS[c.id.slice(2)]; h = `${dessin({ vue: s.vue, mode: "point", points: s.points, os: s.id })}<h1>${esc(s.nom)}${s.os ? `<small>Sur : ${esc(X.min1(X.OS[s.os].nom))}</small>` : ""}</h1><p>${esc(s.fait)}</p>`; }
  else if (c.t === "exo") { const x = X.EXO[c.x]; h = `${dessin({ duo: x.id })}<h1>${esc(x.nom)} ${(x.plans || [x.plan]).map(pilule).join(" ")}</h1><div class="lignes exo"><div><b class="bouge">${x.im ? "Travaillent le plus" : "Bougent la charge"}</b><span>${esc(X.maj(x.tb))}</span></div>${x.tt ? `<div><b class="tient">${x.im ? "Aident" : "Tiennent"}</b><span>${esc(X.maj(x.tt))}</span></div>` : ""}${X.mecaDe(x).map(l => `<div><b>${esc(l[0])}</b><span>${esc(l[1])}</span></div>`).join("")}</div>${x.et ? `<p class="petit doux">Mesuré en étude : ${esc(x.et.dit)} (${esc(x.et.ref)}, ${x.et.annee})</p>` : ""}`; }
  else if (c.du) { const x = X.DUR[c.du];
    h = `${dessin({ pose: c.du })}<h1>${esc(x.nom || X.EXO[c.du].nom)}<small>En violet : bras de levier, pour ${esc(x.ou)}</small></h1><div class="lignes"><div><b>Le plus long</b><span>${esc(x.d[x.bon])}</span></div>${x.moins === null ? "" : `<div><b>Le plus court</b><span>${esc(x.d[x.moins])}</span></div>`}</div><p class="petit">Plus ${esc(X.min1(x.tire))} est loin de ${esc(x.ou)}, mesuré à l'horizontale, plus le moment est grand.</p><p class="petit doux">Geste lent, mesuré sur le dessin. Règle : ${(D.refs[c.id] || []).map(i => `${esc(D.sources[i][0])} (${D.sources[i][1]})`).join(" ; ")}</p>`; }
  else if (c.ca) { const x = X.CALCUL[c.ca]; h = `<div class="pousse"></div><h1>${esc(x.nom)}<small>Mécanique</small></h1><p class="dit">${esc(x.dit)}.</p><p>${esc(x.ex)}</p><p class="petit doux">Sources : ${(D.refs[c.id] || []).map(i => `${esc(D.sources[i][0])} (${D.sources[i][1]})`).join(" ; ")}</p><div class="pousse"></div>`; }
  else if (c.ph) { const x = X.PHY[c.ph];
    h = `${x.fig ? dessin({ phys: x.fig.nom, on: x.fig.on, noms: true }) : '<div class="pousse"></div>'}<h1>${esc(x.nom)}<small>${esc(X.CHAP[x.chap])}</small></h1>${x.dit ? `<p class="dit">${esc(x.dit)}.</p>` : ""}<p>${esc(x.fait)}</p><p class="petit doux">Sources : ${(D.refs[c.id] || []).map(i => `${esc(D.sources[i][0])} (${D.sources[i][1]})`).join(" ; ")}</p>${x.fig ? "" : '<div class="pousse"></div>'}`; }
  else if (c.t === "nerf") { const x = X.NERF[c.nf];
    h = `${dessin(imageNerf(x))}<h1>${esc(x.nom)}${x.de ? `<small>Branche ${esc(X.duNerf(x.de))}</small>` : ""}</h1>${x.clair ? `<p>${esc(x.clair)}</p>` : ""}<div class="lignes"><div><b>${x.lots.length > 1 ? "Ses muscles" : "Son muscle"}</b><span>${esc(X.listeLots(x.id))}</span></div>${x.rac ? `<div><b>Racines</b><span>${X.racines(x.id)}<small class="lettres">${X.LETTRES}</small></span></div>` : ""}${x.note ? `<div><b>À savoir</b><span>${esc(x.note)}</span></div>` : ""}</div>`; }
  else if (c.t === "art" || c.t === "lig") { const a = X.ART[c.a], im = dessin({ mode: "point", os: a.id }), l = [];
    if (a.entre) l.push(["Entre", a.entre]); if (a.forme) l.push(["Type", `${X.FORMES[a.forme]} : ${X.FORME_DIT[a.forme]}`]); if (a.de && a.a) l.push(["Il va de", a.de], ["à", a.a]);
    h = `${im || '<div class="pousse"></div>'}<h1>${esc(a.nom)}${c.t === "lig" ? `<small>${esc(X.maj(a.genre))}${im ? ", tracé simplifié en violet" : ""}</small>` : ""}</h1><p>${esc(a.fait)}</p>${l.length ? `<div class="lignes">${l.map(x => `<div><b>${x[0]}</b><span>${esc(x[1])}</span></div>`).join("")}</div>` : ""}${im ? "" : '<div class="pousse"></div>'}`; }
  else { const m = X.M[c.n], v = D.vues.find(v => v.m.includes(c.n)), actes = `<div><b>${m.pl ? "Ils font" : "Il fait"}</b><div class="gestes">${m.act.map(a => `<div class="geste"><span>${esc(a.t)}</span>${pilule(a.plan)}</div>`).join("")}</div></div>`;
    h = `${dessin({ vue: v.id, mode: "montre", n: c.n })}<h1>${esc(m.nom)}<small>${esc(m.sous || m.g)}</small></h1><div class="lignes"><div><b>${m.pl ? "Ils vont" : "Il va"} de</b><span>${attache(c.n, "ins")}</span></div><div><b>à</b><span>${attache(c.n, "ter")}</span></div>${actes}<div><b>Tu le sens</b><span>${esc(m.exo)}</span></div></div>${pieges(c.n).slice(0, 1).map(p => `<p class="piege"><b>Piège.</b> ${esc(p)}</p>`).join("")}${m.e ? "" : `<button class="lien" id="prog" aria-pressed="${E.programme.includes(c.n)}"></button>`}`; }
  montre(`<section class="ecran">${barre(o)}<div class="fiche defile">${h}</div><button class="gros" id="ok" style="margin-top:10px">J'ai compris</button></section>`);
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
  const image = () => corps(k => it.mots.includes(k) ? 1 : 0, zoomDe(it.r));
  montre(`<section class="ecran sac">${barre(o)}<p class="retour">Vide ton sac</p><h1 class="question">${esc(X.NOM_REGION[it.r])} : écris tous les muscles dont tu te souviens</h1>
  <div class="image">${image()}</div><p class="compte" aria-live="polite"><b id="nb">${dedans()} sur ${n}</b> <span id="noms">${noms()}</span></p><p class="retour" id="dit" aria-live="polite"></p>
  <form class="saisie" id="f"><input id="nom" type="text" aria-label="Nom d'un muscle" placeholder="Un muscle" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="next"><button class="gros" style="width:auto;min-height:54px;font-size:17px">Ajouter</button></form><button class="lien" id="fini">J'ai tout sorti</button></section>`);
  const c = $("#nom"), dit = t => { $("#dit").textContent = t; };
  const fin = () => {
    const { oublies } = X.finirSac(E, E.seance, it, auj()); garde(); if (!oublies.length) son(SON_FIN);
    montre(`<section class="ecran sac">${barre(o)}<p class="retour">Vide ton sac</p><h1 class="question">${oublies.length ? `${n - oublies.length} sur ${n} de tête` : `${n} sur ${n}. Rien oublié !`}</h1><div class="image">${image()}</div>
    ${oublies.length ? `<p class="oublies"><b>${oublies.length > 1 ? "Il manquait" : "Il manquait seulement"} :</b> ${oublies.map(k => esc(X.M[k].nom)).join(", ")}.</p><p class="doux petit">${oublies.length > 1 ? "Ils reviennent" : "Il revient"} vite en révision.</p>` : ""}<button class="gros" id="ok">Continuer</button></section>`);
    surClic("#quit", o.quitter); surClic("#ok", suite);
  };
  surClic("#quit", o.quitter); surClic("#fini", fin);
  $("#f").onsubmit = e => { e.preventDefault(); const t = c.value.trim(); if (!t) return c.focus(); const k = X.trouveMuscle(it.r, t);
    if (k === null) { dit("Pas trouvé dans cette région. Vérifie le nom."); c.select(); return; }
    if (it.mots.includes(k)) { dit("Celui-là, tu l'as déjà."); c.value = ""; return; }
    it.mots.push(k); garde(); c.value = ""; dit(it.liste.includes(k) ? "" : "Bien vu, et tu ne l'as même pas encore appris ici."); son(SON_OK);
    $("#nb").textContent = `${dedans()} sur ${n}`; $("#noms").innerHTML = noms(); $(".image").innerHTML = image();
    if (dedans() === n) fin(); };
}

/* ---------- Fin de séance ---------- */
function bilan() {
  const s = E.seance, j = auj(), etape = s.etape, avant = Object.fromEntries(D.muscles.map(m => [m.n, X.eclat(E, m.n, j)]));
  const premiere = !faitAuj(j), b = X.finir(E, s, j); X.fermer(E); garde();
  const vus = [...new Set(s.items.map(i => i.t === "fiche" ? X.CARTES[i.c]?.n : null).filter(Boolean))], rate = b.reussi === false;
  if (!rate) son(SON_FIN);
  const region = s.zone || (s.fiche && X.NOM_REGION[X.FICHE[s.fiche].s] ? X.FICHE[s.fiche].s : (etape || "").split(".")[0]), fini = b.reussi && X.regionFinie(E, region);
  const titre = s.type === "quiz" ? (rate ? "Pas encore" : fini ? `${X.NOM_REGION[region]} : c'est allumé !` : "Quiz réussi") : s.type === "rattrapage" ? (rate ? "Presque" : fini ? `${X.NOM_REGION[region]} : c'est allumé !` : "C'est rattrapé") : s.type === "examen" ? "Examen blanc fini" : s.type === "saut" ? (rate ? "Bon à savoir" : "Tu connaissais déjà") : s.type === "revisions" ? "Révisions faites" : s.type === "zone" ? `${X.NOM_REGION[region]} : révisé` : s.type === "theme" ? "Bien joué" : s.type === "fiche" ? ({ frais: "Bien joué", tot: "Bon entraînement", relue: "Bien joué", reste: "C'est resté", acquise: "Fiche acquise", oublie: "Ça s'est effacé", relire: "Fiche à relire" })[b.suite] : s.type === "libre" ? "Bien joué" : "Leçon finie";
  const ou = etape && `${X.NOM_REGION[region]}${etape.endsWith(".0") ? ", les os et les articulations" : `, palier ${etape.split(".")[1]}`}`;
  const mot = s.type === "examen" ? (b.rates ? `${b.rates} erreur${b.rates > 1 ? "s" : ""}. On les regarde une par une.` : "Zéro erreur. Rien à corriger.") : s.type === "saut" ? (rate ? `${ou} : ${b.sus ? `tu en connais déjà ${b.sus} sur ${b.sur}. On apprend seulement le reste.` : "on l'apprend ensemble, tranquille."}` : `${ou} : tu connais. On passe à la suite.`) : s.type === "quiz" && rate ? `Il fallait ${b.faut} sur ${b.total}. On reprend seulement ce que tu as raté : ${b.rates} chose${b.rates > 1 ? "s" : ""}.` : rate ? `Encore ${b.rates} chose${b.rates > 1 ? "s" : ""} à revoir, et c'est bon.` : s.type === "theme" ? `Tu en as vu ${X.themes(E, j).find(t => t.th === s.theme).sus} sur ${X.themes(E, j).find(t => t.th === s.theme).sur}.` : s.type === "fiche" ? ({ frais: "C'est encore frais dans ta tête. Premier rappel demain.", tot: `Le prochain rappel, c'est ${dansJours(E.lues[s.fiche].du - j)}.`, relue: "Mais tu venais de la relire. On refait le rappel demain, sans relire.", reste: `Prochain rappel ${dansJours(E.lues[s.fiche].du - j)}, sans relire.`, acquise: `Tu l'as retrouvée sur plusieurs jours, sans relire. Prochain rappel ${dansJours(E.lues[s.fiche].du - j)}.`, oublie: "C'est normal d'oublier. Relis-la. Rappel demain.", relire: "Relis-la, puis réessaie." })[b.suite] : vus.length && s.type === "lecon" ? `Tu as vu : ${vus.map(n => X.min1(X.M[n].nom)).join(", ")}.` : "";
  const obj = X.objectif(E, j), faites = (E.jours[j] || {}).seances || 0, reste = X.resteJours(E, j);
  const zoom = zoomDe(region);
  montre(`<section class="ecran centre"><h1 style="padding-top:6px">${esc(titre)}</h1><p class="score" style="padding:8px 0 4px">${b.justes}<span style="font-size:26px;letter-spacing:0"> sur ${b.total}</span></p>${mot ? `<p class="doux">${esc(mot)}</p>` : ""}
  ${s.type === "fiche" && b.passage ? `<div class="preuves" role="img" aria-label="${Math.min(b.passage - 1, 4)} rappels réussis sur 4">${X.RAPPELS.map((n, k) => `<i class="${k < b.passage - 1 ? "plein" : ""}">${k < b.passage - 1 ? I.ok : "J" + n}</i>`).join("")}</div>` : ""}${s.type === "fiche" && (X.FICHE[s.fiche].s === "meca" || X.FICHE[s.fiche].s.startsWith("p-")) ? `<div class="vide"></div>` : corps(n => X.eclat(E, n, j), zoom)}
  <div class="gains"><div><span>Points</span><b>+${b.points}</b></div><div><span>Série</span><b>${b.serie} jour${b.serie > 1 ? "s" : ""}</b></div>${(s.chemin || !["revisions", "libre", "examen", "zone", "theme", "fiche"].includes(s.type)) && reste > 0 ? `<div><span>Objectif du jour</span><b>${faites >= obj ? "fait" : `${faites} sur ${obj}`}</b></div>` : ""}</div>
  <button class="gros" id="go">${E.correction ? "Voir la correction" : `Continuer<small>${esc(annonce())}</small>`}</button><button class="lien" id="stop">${s.fiche ? "Retour aux fiches" : "J'arrête là pour l'instant"}</button></section>`);
  const puis = f => premiere ? () => { son(SON_FIN); ecranSerie(f); } : f;   // 1re séance du jour : on montre la série
  surClic("#go", puis(lance)); surClic("#stop", puis(s.fiche ? () => ecranFiches(s.passage && X.fichesDues(E, j).length ? undefined : X.FICHE[s.fiche].s) : accueil));
}

/* ---------- Le chemin ---------- */
function chemin() {
  const p = X.suivant(E, auj()), ici = (X.prochaineEtape(E, auj()) || {}).etape, l = X.etapes(E, { examen: X.resteJours(E, auj()) > 0 && !X.aFond(E, auj()) }), noms = ["Les os et les articulations", "Muscles ★ : nom, place, action", "Insertion et terminaison", "Le reste, les exos et les ligaments"];
  const ligne = x => { const f = !X.aFaire(E, x).length && (!x.quiz || (E.quiz[x.id] || {}).ok), c = ici && ici.id === x.id; return `<div class="etape ${f ? "fini" : c ? "ici" : ""}"><i>${f ? I.ok : ""}</i><div><b>${x.r === "unite0" ? "Les plans et les mots" : `${X.NOM_REGION[x.r]} · ${noms[x.p]}`}</b>${c ? "<small>Tu es ici</small>" : ""}</div>${c && X.sautable(E, x) && !E.seance ? `<button class="sauter" id="sauter">Je connais déjà</button>` : ""}</div>`; };
  const ferme = X.REGIONS.filter(r => !X.OUVERTES.includes(r[0])).map(r => r[1]), th = Object.fromEntries(X.themes(E, auj()).map(t => [t.th, t]));
  const plus = X.durete(E).rang < 2 ? "" : `<p class="petit doux" style="padding:0 4px 10px">${X.avecPlus(E, auj()) ? "Entre deux leçons, tu vois aussi" : "Après les muscles ★ de l'examen, tu verras aussi"} les nerfs (${th.nerfs.sus} sur ${th.nerfs.sur}), la mécanique (${th.meca.sus} sur ${th.meca.sur}) et la physiologie (${th.physio.sus} sur ${th.physio.sur}).</p>`;
  montre(`<section class="ecran"><div class="tete"><button class="rond" id="ret" aria-label="Fermer">${I.x}</button><span class="marque">Le chemin</span><span class="rond"></span></div>${plus}<div class="pousse defile">${l.map(ligne).join("")}${ferme.map(n => `<div class="etape ferme"><i style="color:var(--gris)">${I.cadenas}</i><div><b>${esc(n)}</b><small>Bientôt</small></div></div>`).join("")}</div></section>`);
  surClic("#ret", accueil); $(".etape.ici")?.scrollIntoView({ block: "center" });
  surClic("#sauter", () => { E.seance = X.composer(E, { type: "saut", etape: ici }, auj()); garde(); suite(); });   // un quiz, et s'il est bon le palier est sauté
}

/* ---------- Réglages ---------- */
function reglages() {
  const r = E.reglages, j = auj(), s = X.rattrape(E.serie, j);
  const duo = (nom, a, b, v) => `<div class="duo" data-r="${nom}"><button data-v="${a[0]}" aria-pressed="${v === a[0]}">${a[1]}</button><button data-v="${b[0]}" aria-pressed="${v === b[0]}">${b[1]}</button></div>`;
  const liste = (k, l) => `<select class="champ" id="${k}" aria-label="${k === "vise" ? "Niveau d'études visé" : "Métier visé"}">${r[k] ? "" : `<option value="">${k === "vise" ? "Niveau d'études" : "Métier"}</option>`}${Object.entries(l).map(([v, t]) => `<option value="${v}"${r[k] === v ? " selected" : ""}>${esc(t)}</option>`).join("")}</select>`;
  montre(`<section class="ecran"><div class="tete"><button class="rond" id="ret" aria-label="Fermer">${I.x}</button><span class="marque">Réglages</span><span class="rond"></span></div><div class="pousse defile">
  <div class="bloc"><b>Quand ça diffère, la bonne réponse suit</b>${duo("version", ["cours", "Mon cours"], ["livres", "Les livres"], r.version)}</div>
  <div class="bloc"><b><label for="vise">Tu vises</label></b>${liste("vise", X.VISES)}<p class="petit doux" id="dit-vise">${esc(X.durete(E).dit)}</p>${liste("metier", X.METIERS)}</div>
  <div class="bloc"><b><label for="exam">Date de l'examen</label></b><input class="champ" type="date" id="exam" value="${r.examen}"></div>
  <div class="bloc"><b>Petit son</b>${duo("son", ["1", "Oui"], ["0", "Non"], r.son ? "1" : "0")}</div>
  <div class="bloc"><b>Tes progrès</b><p class="petit doux">Ils sont gardés sur ce téléphone. Sauvegarde-les dans un fichier de temps en temps.</p><div class="duo"><button id="sauve">Sauvegarder</button><button id="rest">Restaurer</button></div><input type="file" id="fich" accept=".json,application/json" hidden></div>
  <div class="bloc"><b>Série : ${s.n} jour${s.n > 1 ? "s" : ""} · ${E.points} points</b><p class="petit doux">Une leçon suffit. Il te reste ${X.jokersRestants(E.serie, j)} joker${X.jokersRestants(E.serie, j) > 1 ? "s" : ""} cette semaine : ils partent tout seuls si tu rates un jour.</p></div>
  ${window.Trois ? `<p class="petit doux">Corps en 3D : BodyParts3D, © The Database Center for Life Science, licence CC BY 4.0, modèle allégé, et 7 muscles ajoutés par nous.</p>` : ""}</div></section>`);
  surClic("#ret", accueil);
  app.querySelectorAll("[data-r] button").forEach(b => b.onclick = () => { const k = b.parentNode.dataset.r; E.reglages[k] = k === "son" ? b.dataset.v === "1" : b.dataset.v; garde(); b.parentNode.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); if (k === "son") son(SON_OK); });
  for (const k of ["vise", "metier"]) $("#" + k).onchange = e => { r[k] = e.target.value || null; garde(); $("#dit-vise").textContent = X.durete(E).dit; };
  $("#exam").onchange = e => { if (!/^\d{4}-\d\d-\d\d$/.test(e.target.value)) { e.target.value = r.examen; return; } r.examen = e.target.value; const max = X.plafond(X.resteJours(E, j)); for (const f of Object.values(E.faits)) if (f.du > j + max) f.du = j + max; garde(); };
  surClic("#sauve", async () => {
    const nom = `rotule-${new Date().toISOString().slice(0, 10)}.json`, txt = JSON.stringify(E), fich = new File([txt], nom, { type: "application/json" });
    if (matchMedia("(display-mode: standalone)").matches && navigator.canShare?.({ files: [fich] })) { try { return await navigator.share({ files: [fich] }); } catch (err) { if (err.name === "AbortError") return; } }   // appli installée : le menu Partager, puis « Enregistrer dans Fichiers »
    const a = document.createElement("a"), u = URL.createObjectURL(fich); a.href = u; a.download = nom; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000);
  });
  surClic("#rest", () => $("#fich").click());
  $("#fich").onchange = async e => { const f = e.target.files[0]; e.target.value = ""; if (!f) return; let x = null; try { x = JSON.parse(await f.text()); } catch (_) {}
    if (!X.etatValide(x)) return fenetre(`<h1>Ce fichier ne marche pas</h1><p>Choisis un fichier qui commence par « rotule- ». Tes progrès n'ont pas bougé.</p>`, [{ t: "OK" }]);
    const n = X.musclesSus({ ...X.etatNeuf(), ...x })[0];
    fenetre(`<h1>Remplacer tes progrès ?</h1><p>Le fichier contient ${n} muscle${n > 1 ? "s" : ""} ★. Il remplace ce qu'il y a sur ce téléphone (${X.musclesSus(E)[0]}).</p>`, [{ t: "Remplacer", f: () => { E = { ...X.etatNeuf(), ...x }; garde(); accueil(); } }, { t: "Annuler", lien: true }]); };
}

/* ---------- Départ ---------- */
const hauteur = () => { const v = window.visualViewport; document.documentElement.style.setProperty("--h", v && v.height < window.innerHeight - 80 ? v.height + "px" : "100dvh"); if (v && v.height < window.innerHeight - 80) window.scrollTo(0, 0); };
window.visualViewport?.addEventListener("resize", hauteur);
document.addEventListener("visibilitychange", () => { if (!document.hidden && $("#chemin")) accueil(); });   // nouveau jour : la ligne se met à jour
if (E.testEnCours) suiteTest(); else if (!E.test) ecranDepart(); else accueil();
if ("serviceWorker" in navigator) {   // hors ligne : marche seulement en https (ou sur le Mac lui-même)
  const sw = navigator.serviceWorker, dejaLa = !!sw.controller;
  sw.addEventListener("controllerchange", () => { if (!dejaLa) return; neuve = true; if ($("#chemin")) accueil(); });
  sw.addEventListener("message", e => e.ports[0]?.postMessage("ok"));
  sw.register("sw.js", { updateViaCache: "none" }).then(r => document.addEventListener("visibilitychange", () => { if (!document.hidden) r.update().catch(() => {}); })).catch(() => {});   // à chaque retour dans l'appli : une version plus récente ?
}
navigator.storage?.persist?.().catch(() => {});   // demande au téléphone de ne pas effacer les progrès
