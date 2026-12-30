/* Rotule, les écrans. Le moteur (moteur.js) décide, ici on affiche. */
"use strict";
const X = window.Moteur, D = X.D, CLE = "rotule.v1";
const $ = s => document.querySelector(s), app = $("#app");
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]).replace(/ ([:;?!»])/g, "\u00a0$1").replace(/« /g, "«\u00a0");
const auj = () => X.jourDe(new Date());

/* ---------- Mémoire du téléphone ---------- */
let E = lire();
function lire() { try { const x = JSON.parse(localStorage.getItem(CLE)); if (X.etatValide(x)) return { ...X.etatNeuf(), ...x }; } catch (_) {} return X.etatNeuf(); }
function garde() { try { localStorage.setItem(CLE, JSON.stringify(E)); } catch (_) { alert("Ton téléphone n'a plus de place : tes progrès ne sont pas gardés. Va dans Réglages et sauvegarde."); } }
const nettoie = () => { const j = auj(); for (const k of Object.keys(E.jours)) if (+k < j - 60) delete E.jours[k]; };

/* ---------- Icônes et son ---------- */
const ic = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const I = { x: ic('<path d="M6 6l12 12M18 6L6 18"/>'), ok: ic('<path d="M5 13l4.5 4.5L19 7"/>'), reglages: ic('<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/>'), chemin: ic('<circle cx="6" cy="19" r="2.4"/><circle cx="18" cy="5" r="2.4"/><path d="M8.4 19H15a3.5 3.5 0 000-7H9a3.5 3.5 0 010-7h6.4"/>'), flamme: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.6 1.8c.5 3.4-1 5-2.6 6.9C8.300 10.600 6.500 12.600 6.500 15.700a5.900 5.900 0 0 0 11.800.1c0-2.500-1.100-4.300-2.300-5.900-.3 1.300-.9 2.200-1.900 2.800.5-3.700.2-7.700-1.500-10.900z"/></svg>', cadenas: ic('<rect x="6" y="11" width="12" height="9" rx="2"/><path d="M8.5 11V8a3.5 3.5 0 017 0v3"/>') };
let audio;
function son(notes) { if (!E.reglages.son) return; try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); notes.forEach(([f, t]) => { const o = audio.createOscillator(), g = audio.createGain(), a = audio.currentTime + t; o.type = "sine"; o.frequency.value = f; g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(.16, a + .012); g.gain.exponentialRampToValueAtTime(.001, a + .2); o.connect(g).connect(audio.destination); o.start(a); o.stop(a + .22); }); } catch (_) {} }
const SON_OK = [[660, 0], [990, .09]], SON_FIN = [[523, 0], [659, .1], [784, .2], [1047, .3]];

/* ---------- Dessins ---------- */
const pilule = p => p ? `<span class="plan ${p === "3 plans" ? "trois-plans" : p.toLowerCase()}">${p === "Soutien" || p === "3 plans" ? p : p}</span>` : "";
const traits = ids => ids.map(i => D.traits[i]).join("");
function serre(v) {   // cadre serré sur ce qu'il y a à voir
  const [x, y, w, h] = v.cadre; return v.r === "genou" ? [x + 2, y + 1, 106, 262] : v.r === "hanche" ? [x, y, 118, h] : [x, y, w, h];
}
const SANS_MAIN = ["genou", "hanche"];   // là, un cadre intérieur cache la main, à droite
function dessin(d) {   // en 3D quand le téléphone sait faire et que le modèle a ce muscle, sinon le dessin
  let { vue, mode, n, points, zoom, os, figure } = d;
  if (mode === "exo") { const x = X.EXO[d.x], t3 = window.Trois?.html({ mode, x: d.x, seuls: d.seuls }, "Les muscles de l'exo, de face et de dos"); return t3 || corps(k => x.b.includes(k) ? 1 : !d.seuls && x.t.includes(k) ? .35 : 0); }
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
function corps(force, zoom) {   // zoom : { cadre, region }, on ne garde que les muscles de la région
    // force(n) : 0 à 1
  if (!fondCorps) fondCorps = [0, 1].map(c => { const vs = D.vues.filter(v => deVue(v) === c), os = [...new Set(vs.flatMap(v => v.g.filter(g => g[0] === "os").flatMap(g => g[1])))]; return { os: traits(os), m: vs.sort((a, b) => /profondeur/.test(b.nom) - /profondeur/.test(a.nom)).flatMap(v => v.g.filter(g => typeof g[0] === "number")) }; });
  const z = zoom && zoom.cadre.split(" ");
  return `<div class="corps${zoom ? " pres" : ""}">${fondCorps.map((c, i) => `<svg viewBox="${zoom ? zoom.cadre : "-107 8 288 842"}" role="img" aria-label="Ton corps vu de ${i ? "dos" : "face"}, coloré selon ce que tu sais">${zoom ? `<svg x="${z[0]}" y="${z[1]}" width="${z[2]}" height="${z[3]}" viewBox="${zoom.cadre}">` : ""}<g>${c.os}</g><g class="gris">${c.m.filter(m => !zoom || X.M[m[0]].r === zoom.region).map(m => m[1]).join("")}</g>${c.m.filter(m => !zoom || X.M[m[0]].r === zoom.region).map(m => { const f = force(m[0]); return f > .02 ? `<g class="eclat" data-m="${m[0]}" opacity="${f.toFixed(2)}">${m[1]}</g>` : ""; }).join("")}${zoom ? "</svg>" : ""}</svg>`).join("")}</div>`;
}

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
  ${corps(n => b.regions[X.M[n].r])}<p style="font-weight:600;padding:0 0 14px">${esc(b.phrase)}</p><button class="gros" id="go">Continuer</button></section>`);
  surClic("#go", lance);
}

/* ---------- Accueil : un gros bouton ---------- */
function annonce() {
  if (E.correction) return `La correction de ton examen blanc`;
  if (E.seance) return `On reprend où tu en étais : ${E.seance.titre.toLowerCase()}`;
  const s = X.suivant(E, auj()); if (!s) return "";
  if (s.type === "revisions") return `${s.faits.length} révision${s.faits.length > 1 ? "s" : ""} du jour`;
  if (s.type === "examen") return "Examen blanc : 30 questions, corrigé à la fin";
  if (s.type === "libre") return s.faibles ? "On commence par tes points faibles" : "Tu as tout fait. On revoit tes points faibles";
  const r = X.NOM_REGION[s.etape.r];
  if (s.type === "quiz") return `${r}, palier ${s.etape.p} : le quiz, 15 questions`;
  if (s.type === "saut") return `${r}${s.etape.p ? `, palier ${s.etape.p}` : ", les os et les articulations"} : tu connais déjà ? On vérifie`;
  if (s.type === "rattrapage") return `${r} : ce que tu as raté`;
  return `${r}${s.etape.r === "unite0" ? "" : s.etape.p ? `, palier ${s.etape.p}` : ", os et articulations"} : leçon ${s.num} sur ${s.sur}`;
}
function accueil() {
  nettoie(); const j = auj(), reste = X.resteJours(E, j), [su, tot] = X.musclesSus(E);
  montre(`<section class="ecran"><div class="tete"><button class="rond" id="chemin" aria-label="Voir le chemin">${I.chemin}</button><span class="marque">Rotule</span><button class="rond" id="reg" aria-label="Réglages">${I.reglages}</button></div>
  ${boutonSerie(j)}<p class="ligne">${reste > 0 ? `J-${reste} · ` : reste === 0 ? "C'est aujourd'hui · " : ""}${su} muscle${su > 1 ? "s" : ""} ★ sur ${tot}</p>
  ${corps(n => X.eclat(E, n, j))}<button class="gros" id="go">Continuer<small>${esc(annonce())}</small></button><button class="lien" id="zones">Réviser une partie du corps</button></section>`);
  surClic("#zones", ecranZones); surClic("#go", lance); surClic("#reg", reglages); surClic("#chemin", chemin); surClic("#serie", () => ecranSerie());
}

/* ---------- Réviser une partie du corps, au choix ---------- */
function ecranZones() {
  const j = auj(), l = X.zones(E, j), rien = !l.some(z => z.ouvert);
  montre(`<section class="ecran"><div class="tete"><button class="rond" id="ret" aria-label="Fermer">${I.x}</button><span class="marque">Révision</span><span class="rond"></span></div>
  <h1 class="question">Tu veux réviser quoi ?</h1><p class="doux petit">${rien ? "Les parties du corps s'ouvrent avec tes leçons. Les 2 derniers sont déjà ouverts." : "15 questions au plus, sur ce que tu as déjà appris."}</p>${corps(n => X.eclat(E, n, j))}
  <div class="zones">${l.map(z => `<button class="option" data-z="${z.r}"${z.ouvert ? "" : " disabled"}>${esc(z.nom)}<small>${!z.ouvert ? "Pas encore appris" : z.dus ? `${z.dus} à revoir` : "À jour"}</small></button>`).join("")}${X.themes(E, j).map(t => `<button class="option theme" data-t="${t.th}">${esc(t.nom)}<small>${t.dus ? `${t.dus} à revoir` : `${t.sus} sur ${t.sur}`}</small></button>`).join("")}</div></section>`);
  surClic("#ret", accueil); app.querySelectorAll("[data-z]").forEach(b => b.onclick = () => { X.lancerZone(E, b.dataset.z, auj()); garde(); suite(); });
  app.querySelectorAll("[data-t]").forEach(b => b.onclick = () => { X.lancerTheme(E, b.dataset.t, auj()); garde(); suite(); });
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
  <h1 style="margin-top:18px">${etudes ? "Tu vises quel niveau d'études ?" : "Et quel métier ?"}</h1><p class="doux" style="margin-top:8px">${etudes ? "Ça règle jusqu'où on va dans chaque région." : "Ça règle ce qu'on travaille en premier après les bases."}</p>
  <div class="trois">${Object.entries(l).map(([k, t]) => `<button class="option court" data-k="${k}">${esc(t)}</button>`).join("")}</div></section>`);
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
  const mot = s.secret ? `Examen blanc · ${s.i + 1} sur ${s.items.length}` : it.devine ? "Avant d'apprendre : essaie de deviner" : it.avant ? "Avant d'apprendre : au hasard, tu dirais quoi ?" : it.chauffe ? "Échauffement" : it.reprise ? "On retente" : "";
  ecranQuestion(it.q, { ...o, mot, passer: !!it.q.ecrire || !!it.avant || !!it.devine, cache: !!it.cache, devine: !!it.devine, secret: s.secret, rendu: (ok, rep) => { if (s.secret) it.rep = rep; X.repondre(E, s, ok, auj()); garde(); }, suite });
}
/* L'examen blanc se corrige à la fin : une erreur par écran */
function correction() {
  const c = E.correction; if (!c || c.i >= c.l.length) { E.correction = null; garde(); return accueil(); }
  const x = c.l[c.i]; ecranQuestion(x.q, { fait: (c.i + 1) / c.l.length, mot: `Correction · ${c.i + 1} sur ${c.l.length}`, quitter: accueil, revoir: { rep: x.rep }, rendu() {}, suite: () => { c.i++; garde(); correction(); } });
}
const barre = o => `<div class="barre">${o.quitter ? `<button class="rond" id="quit" aria-label="Quitter, je reprendrai ici">${I.x}</button>` : '<span style="width:12px"></span>'}<div class="jauge" role="progressbar" aria-valuenow="${Math.round(o.fait * 100)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.max(3, o.fait * 100)}%"></i></div></div>`;

function ecranQuestion(q, o) {
  let fini = false, en3d = false; const touche = q.dessin?.mode === "touche";
  const image = q.dessin ? dessin(q.dessin) : "";
  const scene = q.dessin && !image ? `<div class="scene"><p class="bulle">${esc(X.ART[q.dessin.os].entre ? "Là où se rejoignent : " + X.min1(X.ART[q.dessin.os].entre) : X.ART[q.dessin.os].fait)}</p></div>` : q.dessin ? `<div class="scene">${image}</div>${q.trace ? `<p class="trace"><b>De</b> ${esc(X.min1Lieu(q.trace[0]))} <b>à</b> ${esc(X.min1Lieu(q.trace[1]))}</p>` : ""}` : q.trajet ? `<div class="scene"><div class="bulle trajet"><div><b>${q.mots ? q.mots[0] : "Insertion (origine)"}</b>${esc(q.trajet[0])}</div><i>↓</i><div><b>${q.mots ? q.mots[1] : "Terminaison"}</b>${esc(q.trajet[1])}</div></div></div>`
    : q.phrase ? `<div class="scene"><p class="bulle">${esc(q.phrase)}</p></div>` : q.carte ? `<div class="scene"><div class="bulle">${q.carte.s ? `<small>${esc(q.carte.s)}</small>` : ""}${esc(q.carte.x)}${q.carte.plan ? `<br>${pilule(q.carte.plan)}` : ""}</div></div>` : q.relie ? "" : `<div class="pousse"></div>`;
  const plansSeuls = q.choix.length && q.choix.every(c => c.plan && c.x === c.plan);
  const bas = q.relie ? `<div class="relie"><h2>Insertion (origine)</h2><h2>Terminaison</h2>${q.relie.g.map((g, i) => `<button class="rep" data-g="${g.v}"><span><small>${esc(g.s)}</small>${esc(g.x)}</span></button><button class="rep" data-d="${q.relie.d[i].v}"><span>${esc(q.relie.d[i].x)}</span></button>`).join("")}</div><button class="gros" id="valide" disabled>Valider</button>`
    : q.multi ? `<p class="compte-multi">Il y en a ${q.bon.length}.</p><div class="reponses multi">${q.choix.map((c, i) => `<button class="rep" data-m="${i}" aria-pressed="false"><span>${esc(c.x)}</span></button>`).join("")}</div><button class="gros" id="valide" disabled>Valider</button>`
    : q.ecrire ? `<form class="saisie" id="f"><input id="nom" type="text" aria-label="Nom du muscle" placeholder="Son nom" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><button class="gros" style="width:auto;min-height:54px;font-size:17px">Valider</button></form>`
    : touche ? `<button class="gros" id="valide" disabled>Touche le dessin</button>`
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
    if (q.multi) { const c = $(".compte-multi"), v = c.previousElementSibling; if (v && !v.textContent.trim()) v.remove(); c.outerHTML = `<div class="scene">${dessin({ mode: "exo", x: q.sem.x, seuls: true })}</div>`; window.Trois?.monte(app); }   // la réponse se voit aussi sur le corps
    if (q.multi) app.querySelectorAll(".multi [data-m]").forEach(b => { const v = q.choix[b.dataset.m].v, pris = (rep || []).includes(v), bon = q.bon.includes(v); b.classList.remove("choisi"); b.classList.add(bon ? "bonne" : pris ? "ratee" : "eteint"); if (bon && !pris && !ok) b.classList.add("oubliee"); });
    if (!q.relie && !touche) app.querySelectorAll("[data-i]").forEach(b => { const c = q.choix[b.dataset.i]; b.classList.add(c.v === q.bon ? "bonne" : c.v === rep ? "ratee" : "eteint"); });
    if (ok) son(SON_OK); o.rendu(ok); if (!o.muet) verdict(q, ok, rep, o);
  };
  surClic("#passe", () => fin(false));
  app.querySelectorAll("[data-i]").forEach(b => b.onclick = () => { const c = q.choix[b.dataset.i]; fin(c.v === q.bon, c.v); });
  if (q.ecrire) { const c = $("#nom"); $("#f").onsubmit = e => { e.preventDefault(); if (!c.value.trim()) return c.focus(); c.blur(); fin(X.nomJuste(q.bon, c.value), c.value); }; }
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
function verdict(q, ok, rep, o) {
  const p = X.pourquoi(q, ok ? q.bon : rep ?? "?"), bon = ok ? "" : X.bonneReponse(q), d = document.createElement("div"); d.className = `verdict ${ok ? "ok" : "ko"}`;
  const dite = o.revoir && !q.relie ? (rep === undefined || rep === null ? "Tu as passé" : `Ta réponse : ${q.multi ? rep.map(n => X.min1(X.M[n].nom)).join(", ") : q.ecrire ? rep : q.dessin?.mode === "touche" ? X.min1(X.M[rep].nom) : (q.choix.find(c => c.v === rep) || {}).x}`) : "";
  d.innerHTML = `<h2>${ok ? I.ok + "Juste" : o.revoir ? "La bonne réponse" : o.devine ? "Bien essayé" : "Pas ça"}</h2>${dite ? `<p class="autre">${esc(dite)}</p>` : ""}${!ok && bon && q.sem.g !== "vf" ? `<p><b>${esc(bon)}</b></p>` : ""}${!ok && q.relie ? `<p>${q.relie.g.map(g => `<b>${esc(g.s)}</b> : ${esc(X.texteAttache(g.v, "ins", q.version))} → ${esc(X.texteAttache(g.v, "ter", q.version))}`).join("<br>")}</p>` : `<p>${esc(p.t)}</p>`}${p.autre ? `<p class="autre">${esc(p.autre)}</p>` : ""}<button class="gros" id="ok">Continuer</button>`;
  app.append(d); surClic("#ok", o.suite); $("#ok").focus({ preventScroll: true });
}

/* ---------- Les fiches ---------- */
const PIEGE = { 81: "Le chef court du biceps fémoral est le seul ischio à ne pas croiser la hanche." };
const pieges = n => D.pieges.filter(p => p.muscles.includes(n)).map(p => PIEGE[n] || p.texte);
function attache(n, k) { const m = X.M[n][k], v = E.reglages.version; return `${esc(X.texteAttache(n, k, v))}${m.cours ? `<br><span class="petit doux">${v === "cours" ? "Les livres" : "Ton cours"} : ${esc(v === "cours" ? m.livres : m.cours)}</span>` : ""}`; }
function ecranFiche(c, o) {
  let h = "";
  if (c.t === "unite0") { const u = X.U0[c.id.slice(2)];
    h = `${u.figure !== undefined ? dessin({ figure: u.figure }) : ""}<h1>${esc(u.titre)} ${u.plan ? pilule(u.plan) : ""}</h1>${u.texte ? `<p>${esc(u.texte)}</p>` : ""}${u.exemples ? `<p class="doux">Exemples : ${esc(X.min1(u.exemples))}.</p>` : ""}<div class="mots">${u.mots.map(m => `<div><b>${esc(m[0])}</b>${esc(X.maj(m[1]))}</div>`).join("")}</div>${u.figure === undefined ? '<div class="pousse"></div>' : ""}`; }
  else if (c.t === "os") { const s = X.OS[c.id.slice(2)]; h = `${dessin({ vue: s.vue, mode: "point", points: s.points, os: s.id })}<h1>${esc(s.nom)}${s.os ? `<small>Sur : ${esc(X.min1(X.OS[s.os].nom))}</small>` : ""}</h1><p>${esc(s.fait)}</p>`; }
  else if (c.t === "exo") { const x = X.EXO[c.x]; h = `${dessin({ mode: "exo", x: x.id })}<h1>${esc(x.nom)} ${pilule(x.plan)}</h1><div class="lignes exo"><div><b class="bouge">Bougent la charge</b><span>${esc(X.maj(x.tb))}</span></div><div><b class="tient">Tiennent</b><span>${esc(X.maj(x.tt))}</span></div></div>${x.et ? `<p class="petit doux">Mesuré en étude : ${esc(x.et.dit)} (${esc(x.et.ref)}, ${x.et.annee})</p>` : ""}`; }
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
  const region = s.zone || (etape || "").split(".")[0], fini = b.reussi && X.regionFinie(E, region);
  const titre = s.type === "quiz" ? (rate ? "Pas encore" : fini ? `${X.NOM_REGION[region]} : c'est allumé !` : "Quiz réussi") : s.type === "rattrapage" ? (rate ? "Presque" : fini ? `${X.NOM_REGION[region]} : c'est allumé !` : "C'est rattrapé") : s.type === "examen" ? "Examen blanc fini" : s.type === "saut" ? (rate ? "Bon à savoir" : "Tu connaissais déjà") : s.type === "revisions" ? "Révisions faites" : s.type === "zone" ? `${X.NOM_REGION[region]} : révisé` : s.type === "theme" ? "Bien joué" : s.type === "libre" ? "Bien joué" : "Leçon finie";
  const ou = etape && `${X.NOM_REGION[region]}${etape.endsWith(".0") ? ", les os et les articulations" : `, palier ${etape.split(".")[1]}`}`;
  const mot = s.type === "examen" ? (b.rates ? `${b.rates} erreur${b.rates > 1 ? "s" : ""}. On les regarde une par une.` : "Zéro erreur. Rien à corriger.") : s.type === "saut" ? (rate ? `${ou} : ${b.sus ? `tu en connais déjà ${b.sus} sur ${b.sur}. On apprend seulement le reste.` : "on l'apprend ensemble, tranquille."}` : `${ou} : tu connais. On passe à la suite.`) : s.type === "quiz" && rate ? `Il fallait 12 sur 15. On reprend seulement ce que tu as raté : ${b.rates} chose${b.rates > 1 ? "s" : ""}.` : rate ? `Encore ${b.rates} chose${b.rates > 1 ? "s" : ""} à revoir, et c'est bon.` : s.type === "theme" ? `Tu en as vu ${X.themes(E, j).find(t => t.th === s.theme).sus} sur ${X.themes(E, j).find(t => t.th === s.theme).sur}.` : vus.length && s.type === "lecon" ? `Tu as vu : ${vus.map(n => X.min1(X.M[n].nom)).join(", ")}.` : "";
  const obj = X.objectif(E, j), faites = (E.jours[j] || {}).seances || 0, reste = X.resteJours(E, j);
  const zoom = zoomDe(region);
  montre(`<section class="ecran centre"><h1 style="padding-top:6px">${esc(titre)}</h1><p class="score" style="padding:8px 0 4px">${b.justes}<span style="font-size:26px;letter-spacing:0"> sur ${b.total}</span></p>${mot ? `<p class="doux">${esc(mot)}</p>` : ""}
  ${corps(n => X.eclat(E, n, j), zoom)}
  <div class="gains"><div><span>Points</span><b>+${b.points}</b></div><div><span>Série</span><b>${b.serie} jour${b.serie > 1 ? "s" : ""}</b></div>${!["revisions", "libre", "examen", "zone", "theme"].includes(s.type) && reste > 0 ? `<div><span>Objectif du jour</span><b>${faites >= obj ? "fait" : `${faites} sur ${obj}`}</b></div>` : ""}</div>
  <button class="gros" id="go">${E.correction ? "Voir la correction" : `Continuer<small>${esc(annonce())}</small>`}</button><button class="lien" id="stop">J'arrête là pour l'instant</button></section>`);
  const puis = f => premiere ? () => { son(SON_FIN); ecranSerie(f); } : f;   // 1re séance du jour : on montre la série
  surClic("#go", puis(lance)); surClic("#stop", puis(accueil));
}

/* ---------- Le chemin ---------- */
function chemin() {
  const p = X.suivant(E, auj()), ici = (X.prochaineEtape(E, auj()) || {}).etape, l = X.etapes(E, { examen: X.resteJours(E, auj()) > 0 && !X.aFond(E, auj()) }), noms = ["Les os et les articulations", "Muscles ★ : nom, place, action", "Insertion et terminaison", "Le reste, les exos et les ligaments"];
  const ligne = x => { const f = !X.aFaire(E, x).length && (!x.quiz || (E.quiz[x.id] || {}).ok), c = ici && ici.id === x.id; return `<div class="etape ${f ? "fini" : c ? "ici" : ""}"><i>${f ? I.ok : ""}</i><div><b>${x.r === "unite0" ? "Les plans et les mots" : `${X.NOM_REGION[x.r]} · ${noms[x.p]}`}</b>${c ? "<small>Tu es ici</small>" : ""}</div>${c && X.sautable(E, x) && !E.seance ? `<button class="sauter" id="sauter">Je connais déjà</button>` : ""}</div>`; };
  const ferme = [...X.REGIONS.filter(r => !X.OUVERTES.includes(r[0])).map(r => r[1]), "Système nerveux"];
  montre(`<section class="ecran"><div class="tete"><button class="rond" id="ret" aria-label="Fermer">${I.x}</button><span class="marque">Le chemin</span><span class="rond"></span></div><div class="pousse defile">${l.map(ligne).join("")}${ferme.map(n => `<div class="etape ferme"><i style="color:var(--gris)">${I.cadenas}</i><div><b>${esc(n)}</b><small>Bientôt</small></div></div>`).join("")}</div></section>`);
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
  <div class="bloc"><b><label for="vise">Tu vises</label></b>${liste("vise", X.VISES)}${liste("metier", X.METIERS)}</div>
  <div class="bloc"><b><label for="exam">Date de l'examen</label></b><input class="champ" type="date" id="exam" value="${r.examen}"></div>
  <div class="bloc"><b>Petit son</b>${duo("son", ["1", "Oui"], ["0", "Non"], r.son ? "1" : "0")}</div>
  <div class="bloc"><b>Tes progrès</b><p class="petit doux">Ils sont gardés sur ce téléphone. Sauvegarde-les dans un fichier de temps en temps.</p><div class="duo"><button id="sauve">Sauvegarder</button><button id="rest">Restaurer</button></div><input type="file" id="fich" accept=".json,application/json" hidden></div>
  <div class="bloc"><b>Série : ${s.n} jour${s.n > 1 ? "s" : ""} · ${E.points} points</b><p class="petit doux">Une leçon suffit. Il te reste ${X.jokersRestants(E.serie, j)} joker${X.jokersRestants(E.serie, j) > 1 ? "s" : ""} cette semaine : ils partent tout seuls si tu rates un jour.</p></div>
  ${window.Trois ? `<p class="petit doux">Corps en 3D : BodyParts3D, © The Database Center for Life Science, licence CC BY 4.0, modèle allégé, et 7 muscles ajoutés par nous.</p>` : ""}</div></section>`);
  surClic("#ret", accueil);
  app.querySelectorAll("[data-r] button").forEach(b => b.onclick = () => { const k = b.parentNode.dataset.r; E.reglages[k] = k === "son" ? b.dataset.v === "1" : b.dataset.v; garde(); b.parentNode.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); if (k === "son") son(SON_OK); });
  for (const k of ["vise", "metier"]) $("#" + k).onchange = e => { r[k] = e.target.value || null; garde(); };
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
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});   // hors ligne : marche seulement en https (ou sur le Mac lui-même)
navigator.storage?.persist?.().catch(() => {});   // demande au téléphone de ne pas effacer les progrès
