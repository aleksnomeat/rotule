/* Rotule, les règles du jeu. Rien ici ne change le chemin : on joue en plus. Un raté au jeu ramène seulement le fait en révision dès demain.
   Les écrans sont dans ecrans-jeu.js. */
(function (racine) {
"use strict";
const X = racine.Moteur, D = X.D, M = X.M, ART_DE = c => c.split(".")[0], lire = (e, id) => (e.faits[id] || {}).e || 0;

/* ---------- Ta barre : ce que tu sais, en kilos ----------
   Un fait encore su au rappel J7 compte plein, un fait appris hier compte un cinquième. Comme en salle : ça monte vite au début, puis il faut du travail.
   La barre ne redescend jamais : c'est un record. */
const VIDE = 20, PAS = 2.5, PLEIN = X.RETENU, RAIDE = 8.5;
const solide = e => Object.values(e.faits).reduce((s, f) => s + Math.min(f.e || 0, PLEIN) / PLEIN, 0);
const kilos = e => Math.floor((VIDE + RAIDE * Math.sqrt(solide(e))) / PAS) * PAS;
const RANGS = [[20, "Barre à vide"], [40, "Échauffé"], [60, "Solide"], [80, "Costaud"], [100, "Club des 100"], [120, "Machine"], [140, "Monstre"], [160, "Titan"], [180, "Légende"], [200, "Club des 200"], [250, "Hors norme"]];
const rang = kg => RANGS.reduce((k, x, i) => x[0] <= kg ? i : k, 0);
const kg = n => `${String(n).replace(".", ",")} kg`;
/* Les disques d'un côté, du plus lourd au plus léger. Couleurs de compétition : 25 rouge, 20 bleu, 15 jaune, 10 vert, 5 blanc, 2,5 rouge. */
function disques(n) { const l = []; let r = (n - VIDE) / 2; for (const d of [25, 20, 15, 10, 5, 2.5, 1.25]) while (r >= d - 1e-9) { l.push(d); r -= d; } return l; }

/* ---------- Tes cartes : une par muscle ----------
   Bronze : apprise. Argent : tout retrouvé le lendemain. Or : encore su au rappel J7. Diamant : encore su au rappel J14. Une carte gagnée reste gagnée. */
const CARTES = ["À découvrir", "Bronze", "Argent", "Or", "Diamant"], SEUILS = [2, PLEIN, PLEIN + 1];
const faitsMuscle = n => [...X.CARTES[`m${n}.1`].faits, ...X.CARTES[`m${n}.2`].faits];
function carteVive(e, n) { const l = faitsMuscle(n).map(id => lire(e, id)), bas = Math.min(...l); return !e.cartes[`m${n}.1`] && !l.some(Boolean) ? 0 : 1 + SEUILS.filter(s => bas >= s).length; }
const carte = (e, n) => Math.max(((e.jeux || {}).cartes || {})[n] || 0, carteVive(e, n));
/* Ce qu'il manque pour la suivante : les faits du muscle pas encore assez solides. */
function pourMonter(e, n) { const c = carteVive(e, n); return c >= 4 ? [] : faitsMuscle(n).filter(id => lire(e, id) < (c ? SEUILS[c - 1] : 1)); }

/* Le jeu garde ses records dans e.jeux. Première fois : on part de ce qui est déjà su, sans fanfare. */
const NEUF = () => ({ cartes: {}, combo: 0, mystere: null, chrono: { record: 0, n: 0 }, defi: { n: 0, gagnes: 0 }, chasse: { record: 0, n: 0 } });
function cale(e) { if (!e.barre) e.barre = { max: kilos(e) }; const vieux = e.jeux; e.jeux = { ...NEUF(), ...vieux }; if (!vieux) for (const m of D.muscles) { const c = carteVive(e, m.n); if (c) e.jeux.cartes[m.n] = c; } return e; }
/* Fin de séance : la barre et les cartes montent. Rend ce qui a changé. */
function pese(e) {
  cale(e); const avant = e.barre.max, max = Math.max(avant, kilos(e)), cartes = []; e.barre.max = max;
  for (const m of D.muscles) { const c = carteVive(e, m.n), a = e.jeux.cartes[m.n] || 0; if (c > a) { e.jeux.cartes[m.n] = c; cartes.push({ n: m.n, de: a, a: c }); } }
  return { avant, kg: max, plus: max - avant, rang: rang(max), monte: rang(max) > rang(avant), cartes: cartes.sort((x, y) => y.a - x.a || x.n - y.n) };
}
const barre = e => Math.max((e.barre || {}).max || VIDE, kilos(e));

/* ---------- L'enchaînement : les bonnes réponses d'affilée dans une séance ---------- */
function combo(e, s, ok) { cale(e); s.serie = ok ? (s.serie || 0) + 1 : 0; s.mieux = Math.max(s.mieux || 0, s.serie); if (s.serie > e.jeux.combo) { e.jeux.combo = s.serie; s.record = true; } return s.serie; }

/* ---------- Muscle mystère : un par jour, le même pour tous ----------
   Chaque essai compare deux fiches : région, ce qui bouge, plans, nerf, hauteur. Rien n'est inventé : tout vient des fiches et du modèle 3D. */
const PREMIER = X.jourISO("2026-12-31"), GRAINE = 39435, ESSAIS = 8,   // la graine est choisie pour que les 6 premiers jours tombent sur des muscles connus de tous
  PLANS = ["Sagittal", "Frontal", "Transversal"];
const NERFS = (() => { const o = {}; for (const x of D.nerfs.nerfs) for (const l of x.lots) for (const m of l.m) o[m] = { l: [x.id, ...(l.aussi || [])].filter((v, i, t) => t.indexOf(v) === i), nom: x.nom }; return o; })();
const tronc = id => (X.NERF[id] || {}).de ? tronc(X.NERF[id].de) : id;   // la branche remonte à son grand nerf : tibial → sciatique
const PROFIL = Object.fromEntries(D.muscles.map(m => [m.n, { r: m.r, art: [...new Set(m.act.flatMap(a => a.c).map(ART_DE))].sort(), flou: [...new Set(m.doute.map(ART_DE))], plans: [...PLANS, "En biais"].filter(p => m.act.some(a => a.c.length && (a.plan === p || a.plan === "3 plans" && p !== "En biais"))), nerf: NERFS[m.n] || null, h: m.h }]));
const TIRAGE = D.muscles.filter(m => m.e && NERFS[m.n] && PROFIL[m.n].art.length).map(m => m.n);
const numero = jour => jour - PREMIER + 1;
function mystereDu(jour) { const k = Math.max(0, numero(jour) - 1), n = TIRAGE.length; return X.melange(TIRAGE, X.alea(GRAINE + Math.floor(k / n)))[k % n]; }
/* "ok" pareil, "part" en partie, "non" rien en commun, "flou" les fiches ne tranchent pas. hauteur : 1 = il est plus haut, -1 = plus bas, 0 = c'est lui. */
const memes = (a, b) => a.length === b.length && a.every(x => b.includes(x)), communs = (a, b) => a.some(x => b.includes(x));
function compare(essai, but) {
  const a = PROFIL[essai], b = PROFIL[but];
  const art = memes(a.art, b.art) ? "ok" : communs(a.art, b.art) ? "part" : communs(a.art, b.flou) || communs(b.art, a.flou) ? "flou" : "non";
  const nerf = !a.nerf || !b.nerf ? "flou" : memes([...a.nerf.l].sort(), [...b.nerf.l].sort()) ? "ok" : communs(a.nerf.l, b.nerf.l) || communs(a.nerf.l.map(tronc), b.nerf.l.map(tronc)) ? "part" : "non";
  return { region: a.r === b.r ? "ok" : X.MEMBRE[a.r] === X.MEMBRE[b.r] ? "part" : "non", art, plans: memes(a.plans, b.plans) ? "ok" : communs(a.plans, b.plans) ? "part" : "non", nerf, hauteur: essai === but ? 0 : b.h > a.h ? 1 : -1 };
}
function mystere(e, jour) { cale(e); const m = e.jeux.mystere || { jour: null, essais: [], fini: false, n: 0, gagnes: 0, serie: 0, mieux: 0, dernier: null, rep: {} }; if (m.jour !== jour) { m.jour = jour; m.essais = []; m.fini = false; m.gagne = false; } return e.jeux.mystere = m; }
function essaie(e, jour, n) {
  const m = mystere(e, jour), but = mystereDu(jour); if (m.fini || m.essais.includes(n)) return m; m.essais.push(n);
  if (n === but || m.essais.length >= ESSAIS) { m.fini = true; m.gagne = n === but; m.n++; if (m.gagne) { m.gagnes++; m.serie = m.dernier === jour - 1 ? m.serie + 1 : 1; m.mieux = Math.max(m.mieux, m.serie); m.dernier = jour; m.rep[m.essais.length] = (m.rep[m.essais.length] || 0) + 1; } else m.serie = 0; }
  return m;
}
const mystereFait = (e, jour) => { const m = (e.jeux || {}).mystere; return !!m && m.jour === jour && m.fini; };
/* Un coup de pouce au 4e et au 6e essai. */
function indices(essais, but) { const n = essais.length, l = []; if (n >= 3) l.push(`Tu le sens ici : ${X.min1(M[but].exo)}`); if (n >= 5) l.push(`Il commence par « ${M[but].nom[0]} »`); return l; }
const CARRE = { ok: "🟩", part: "🟨", non: "🟥", flou: "⬜" }, FLECHE = { 0: "🎯", 1: "⬆️", "-1": "⬇️" };
const grilleMystere = (essais, but) => essais.map(n => { const c = compare(n, but); return [c.region, c.art, c.plans, c.nerf].map(x => CARRE[x]).join("") + FLECHE[c.hauteur]; }).join("\n");
/* Les muscles dont le nom colle à ce qu'on tape : ceux qui commencent pareil d'abord. L'ancien nom marche aussi, et le groupe (« quadriceps », « mollet »). */
const NOMS = D.muscles.map(m => ({ n: m.n, t: X.sansAccent(m.nom), autres: X.nomsDe(m), sous: X.sansAccent(m.sous || ""), g: X.sansAccent(m.g) }));
function cherche(saisie, sauf = [], max = 5) {
  const s = X.sansAccent(saisie), c = s.replace(/ /g, ""); if (!c) return [];
  const note = x => x.t.startsWith(s) ? 0 : (" " + x.t).includes(" " + s) ? 1 : x.autres.some(a => a.startsWith(c)) ? 2 : c.length > 2 && ((" " + x.sous).includes(" " + s) || x.t.replace(/ /g, "").includes(c)) ? 3 : c.length > 3 && (" " + x.g).includes(" " + s) ? 4 : 9;
  return NOMS.filter(x => !sauf.includes(x.n)).map(x => [note(x), x]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0] || +!M[a[1].n].e - +!M[b[1].n].e || a[1].t.localeCompare(b[1].t)).slice(0, max).map(x => x[1].n);
}

/* ---------- Contre la montre et défi : 2 minutes, 3 erreurs, de plus en plus dur ----------
   Contre la montre : surtout ce que tu as déjà vu. Défi : une série fixe, la même pour deux personnes, tirée d'un numéro. */
const TEMPS = 120, VIES = 3, CADENCE = 5, BONUS = 5, MAXI = 80;
const PALIERS = [   // [jusqu'à quelle question, [sorte de fait, types de question]…]
  [5, [["nom", "quiest"], ["act", "quoi"], ["os", "osQuoi"]]],
  [11, [["nom", "quiest"], ["act", "qui", "vf"], ["os", "osQuoi", "osDit"], ["mot", "motPlan", "motDef"], ["art", "artQuoi"]]],
  [18, [["act", "intrus", "qui"], ["ins", "ou"], ["ter", "ou"], ["nerf", "nerfQui"], ["os", "osDit"], ["exo", "exoQui"], ["lig", "ligQuoi"]]],
  [MAXI, [["ins", "trajet", "ou"], ["ter", "trajet", "ou"], ["sec", "qui", "quoi"], ["nerf", "nerfQui", "nerfMuscle"], ["act", "intrus"], ["lig", "ligDit"], ["ligtrajet", "ligOu"], ["exo", "exoQui"]]],
];
const PAR_SORTE = {}; for (const f of Object.values(X.FAITS)) (PAR_SORTE[f.k] = PAR_SORTE[f.k] || []).push(f.id);
const connu = f => !f.n || !!M[f.n].e;   // un muscle ★, ou autre chose qu'un muscle
/* e = null : série fixe (défi). Rend une fonction qui donne la question suivante. */
function serie(graine, e) {
  const r = X.alea(graine), vus = new Set(), recents = []; let i = 0;
  const vu = id => e && (e.faits[id] || {}).vu !== undefined, sorte = k => PAR_SORTE[k] || [];
  return () => {
    if (i >= MAXI) return null; const l = X.melange(PALIERS.find(p => i < p[0])[1], r), tard = i >= 18;
    for (const passe of [0, 1, 2]) for (const [k, ...types] of l) {   // 0 : déjà vu en leçon ; 1 : les ★ ; 2 : n'importe lequel
      const bassin = sorte(k).filter(id => !vus.has(id) && (passe === 0 ? vu(id) : passe === 1 ? connu(X.FAITS[id]) || !e && tard : true)); if (!bassin.length) continue;
      for (const id of X.melange(bassin, r).slice(0, 6)) { const f = X.FAITS[id], de = X.sujet(f); if (recents.includes(de)) continue;
        for (const type of X.melange(types, r)) { const q = X.poser(id, { r, type }); if (!q || q.ecrire || q.relie || q.multi) continue; vus.add(id); recents.push(de); if (recents.length > 9) recents.shift(); i++; return q; } }
    }
    return null;
  };
}
/* Une partie. score, vies, bonus de temps ; le temps lui-même est tenu par l'écran. */
const partie = (graine, e) => ({ graine, suivante: serie(graine, e), score: 0, vies: VIES, affilee: 0, mieux: 0, rates: [], n: 0 });
function joue(p, q, ok, rep) { p.n++; if (ok) { p.score++; p.affilee++; p.mieux = Math.max(p.mieux, p.affilee); return p.affilee % CADENCE === 0 ? BONUS : 0; } p.vies--; p.affilee = 0; p.rates.push({ q, rep }); return 0; }
/* Ce qui est raté revient demain en révision, si tu l'as déjà appris. Une bonne réponse au jeu ne repousse aucun rappel. */
const ramene = (e, p, jour) => { let n = 0; for (const { q } of p.rates) { const f = e.faits[q.f]; if (f && f.vu !== undefined && f.du > jour + 1) { f.du = jour + 1; n++; } } return n; };
function finChrono(e, p, jour) { cale(e); const c = e.jeux.chrono, avant = c.record; c.n++; c.record = Math.max(avant, p.score); return { avant, record: c.record, battu: p.score > avant, reviennent: ramene(e, p, jour) }; }

/* Le lien d'un défi : #defi=numéro-score-empreinte. Rien sur la personne. L'empreinte dit si les deux téléphones ont la même version des questions. */
const hache = t => { let h = 5381; for (let i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0; return h.toString(36); };
let empreinte_; const empreinte = () => { if (!empreinte_) { const s = serie(1, null), l = []; for (let i = 0; i < 30; i++) { const q = s(); if (q) l.push(q.f, q.t, q.q, q.choix.map(c => c.v)); } empreinte_ = hache(JSON.stringify(l)).slice(0, 4); } return empreinte_; };
const lienDefi = (graine, score) => `#defi=${(graine >>> 0).toString(36)}-${score}-${empreinte()}`;
function lisDefi(h) { const m = /^#defi=([0-9a-z]{1,7})-(\d{1,2})-([0-9a-z]{1,4})$/.exec(h || ""); return m ? { graine: parseInt(m[1], 36) >>> 0, score: +m[2], pareil: m[3] === empreinte() } : null; }

/* ---------- La chasse : un nom, et tu le trouves sur le corps en 3D ---------- */
const CIBLES = 10;
/* D'abord ceux que tu as appris, puis les ★. Du plus facile à voir au plus caché : c'est l'écran qui mesure, avec « voit ». */
function chasse(e, graine, voit = () => 1) { const r = X.alea(graine), a = D.muscles.filter(m => voit(m.n) > 0), l = [a.filter(m => e.cartes[`m${m.n}.1`]), a.filter(m => m.e && !e.cartes[`m${m.n}.1`])].map(x => X.melange(x.map(m => m.n), r)).flat().slice(0, CIBLES); return X.melange(l, r); }

racine.Jeu = { VIDE, PAS, RANGS, rang, kg, kilos, solide, barre, disques, cale, pese, CARTES, faitsMuscle, carte, carteVive, pourMonter, combo, ESSAIS, TIRAGE, PROFIL, NERFS, numero, mystereDu, compare, mystere, essaie, mystereFait, indices, grilleMystere, cherche, TEMPS, VIES, CADENCE, BONUS, MAXI, PALIERS, serie, partie, joue, ramene, finChrono, empreinte, lienDefi, lisDefi, CIBLES, chasse };
})(typeof window !== "undefined" ? window : globalThis);
