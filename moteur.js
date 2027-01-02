/* Rotule, le moteur : faits, questions, révisions, parcours. Aucun affichage ici.
   Marche dans la page (window.Moteur) et dans les tests (Node). */
(racine => {
"use strict";
const D = racine.DONNEES;
const M = Object.fromEntries(D.muscles.map(m => [m.n, m]));
const OS = Object.fromEntries(D.os.map(o => [o.id, o]));
const ART = Object.fromEntries(D.arts.map(a => [a.id, a]));   // articulations, ligaments, tendons, ménisques
const NOTIONS = [...D.physio.notions, ...D.meca.notions, ...D.sante.notions], PHY = Object.fromEntries(NOTIONS.map(x => [x.id, x])), CHAP = { ...Object.fromEntries([...D.physio.chapitres, ...D.sante.chapitres].map(x => [x.id, x.nom])), meca: "Mécanique" };   // la mécanique et la santé s'écrivent comme la physiologie, chacune dans son module
const deSante = s => s.startsWith("s-"), moduleDe = x => x.chap === "meca" ? "meca" : deSante(x.chap) ? "sante" : "physio";
const DUR = Object.fromEntries(D.meca.durs.map(x => [x.x, x])), CALCUL = Object.fromEntries(D.meca.calculs.map(x => [x.id, x]));   // où le bras de levier est le plus long, et les calculs
const A_PART = ["physio", "exosplus", "nerfs", "meca", "sante"], duCorps = id => FAITS[id] && !A_PART.includes(FAITS[id].r);   // la physiologie, les nerfs, les exos en plus, la mécanique et la santé vivent dans leurs modules : jamais dans le chemin, ni dans les révisions du jour
const EXO = Object.fromEntries(D.exos.map(x => [x.id, x]));
/* Les nerfs. Un lot = un muscle, ou plusieurs qui vont toujours ensemble (les 4 chefs du quadriceps). On le retrouve par son premier muscle. */
const NERF = Object.fromEntries(D.nerfs.nerfs.map(x => [x.id, x])), LOT = Object.fromEntries(D.nerfs.nerfs.flatMap(x => x.lots.map(l => [l.m[0], { ...l, nf: x.id }])));
const VUE = Object.fromEntries(D.vues.map(v => [v.id, v]));
const U0 = Object.fromEntries(D.unite0.map(c => [c.id, c]));
/* L'ordre du chemin : les jambes, le tronc, les bras, la tête. Une zone entière à la fois, sources dans METHODES.md. */
const REGIONS = [["genou", "Genou"], ["hanche", "Hanche"], ["cheville-pied", "Cheville et pied"], ["tronc", "Tronc"], ["epaule", "Épaule"], ["coude", "Coude"], ["poignet-main", "Poignet et main"], ["tete-cou", "Tête et cou"]];
const NOM_REGION = Object.fromEntries([["unite0", "Plans et mots"], ...REGIONS]);
const OUVERTES = REGIONS.map(x => x[0]), toutOuvert = () => OUVERTES.length === REGIONS.length;
const PALIER3 = REGIONS.map(x => x[0]);     // régions où le palier 3 est ouvert
const MEMBRE = { genou: "bas", hanche: "bas", "cheville-pied": "bas", epaule: "haut", coude: "haut", "poignet-main": "haut", tronc: "axe", "tete-cou": "axe" };
/* Os et repères proches : même genre, jamais deux qui se recoupent (liste dans data/os.json) */
const OS_SEULS = ["os-coxal", "femur", "tibia", "fibula", "rotule", "calcaneus", "scapula", "humerus", "clavicule", "radius", "ulna", "sternum", "sacrum", "occipital", "temporal"];
const autresOs = id => D.os.filter(o => o.id !== id && o.type === OS[id].type && !o.a_verifier && !(OS[id].jamais || []).includes(o.id)).map(o => o.id);
const presOs = (a, b) => (OS[a].os && OS[a].os === OS[b].os ? 3 : 0) + (OS[a].region === OS[b].region ? 4 : 0) + (MEMBRE[OS[a].region] === MEMBRE[OS[b].region] ? 3 : 0);
/* Les 6 formes d'articulation. Le mot simple, puis le mot du cours. */
const FORMES = { boule: "En boule (sphéroïde)", charniere: "Charnière (ginglyme)", pivot: "Pivot (trochoïde)", selle: "En selle", ellipse: "Ovale (ellipsoïde)", plane: "Plate (plane)" };
const FORME_DIT = { boule: "une tête ronde dans un creux, ça bouge dans tous les sens", charniere: "comme une porte, ça plie et ça tend", pivot: "un os tourne autour d'un axe", selle: "deux selles de cheval emboîtées, ça bouge dans deux directions", ellipse: "un ovale dans un creux, ça bouge dans deux directions", plane: "deux surfaces plates qui glissent un peu" };
const articule = a => a.genre === "articulation";
const autresArts = id => D.arts.filter(a => a.id !== id && articule(a) === articule(ART[id]) && !(ART[id].jamais || []).includes(a.id)).map(a => a.id);
const presArts = (a, b) => (ART[a].region === ART[b].region ? 5 : 0) + (MEMBRE[ART[a].region] === MEMBRE[ART[b].region] ? 3 : 0) + (ART[a].genre === ART[b].genre ? 1 : 0);
const PLANS = ["Sagittal", "Frontal", "Transversal"];

/* ---------- Outils ---------- */
const JOUR = 864e5;
const jourDe = d => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / JOUR);
const jourISO = s => Date.parse(s + "T00:00:00Z") / JOUR;
const semaine = j => Math.floor((j + 3) / 7);   // lundi -> dimanche
function alea(graine) { let a = graine >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const melange = (l, r) => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const un = (l, r) => l[Math.floor(r() * l.length)];
const uniq = l => [...new Set(l)];
const sansAccent = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const maj = s => s[0].toUpperCase() + s.slice(1);
const min1 = s => s[0].toLowerCase() + s.slice(1);

/* ---------- Ce qui est vrai ---------- */
// "oui" : les livres le disent. "doute" : à vérifier, ou une seule source le dit (le cours compris) : jamais en quiz. "non" : ni l'un ni l'autre.
function fait(n, code) {
  const m = M[n];
  if (m.act.some(a => a.c.includes(code))) return "oui";
  return m.doute.includes(code) || m.cours.includes(code) ? "doute" : "non";
}
/* Une seule vérité : celle du livre de Calais-Germain. Les autres versions (« cours » : son PDF, « autres » : d'autres livres d'anatomie) ne servent qu'à deux choses : ne jamais les proposer comme un mauvais choix, et prévenir quand un cours écrit l'inverse. */
const texteAttache = (n, champ) => M[n][champ].livres;
const DEUX_ATTACHES = ["Une attache", "L'autre attache"], TITRE_RELIE = "Relie chaque origine à sa terminaison", coursInverse = n => !!M[n].ins.cours && M[n].ins.cours === M[n].ter.livres && M[n].ter.cours === M[n].ins.livres;
const principale = n => M[n].act.find(a => a.c.length);

/* Où s'accroche ce texte ? Deux textes qui partagent un endroit ne sont jamais proposés l'un contre l'autre. */
const LIEUX = [
  [/EIAI|antéro-inférieure/, "coxal.eiai"], [/EIAS|antéro-supérieure/, "coxal.eias"], [/crêtes? iliaques?/i, "coxal.crete"], [/fosse iliaque/i, "coxal.fosse"], [/ilium|arrière du bassin/i, "coxal.ilium coxal.crete coxal.fosse"],
  [/ischiatique|ischio-pubienne|sacro-tubéral|ischium/i, "coxal.ischion"], [/pubis|ischio-pubienne/i, "coxal.pubis"], [/obturatrice|foramen obturé/i, "coxal.obture coxal.pubis coxal.ischion"], [/petit bassin/i, "coxal.pubis coxal.ischion coxal.obture"], [/acétabulum/i, "coxal.acetabulum coxal.ilium"], [/inguinal/i, "inguinal"],
  [/sacrum|S5|sacro-/i, "sacrum"], [/coccyx/i, "coccyx sacrum"], [/vertèbre|processus transverses?|(^|[^-])épineux|articulaires|cervicales|disques|ilio-lombaire|\b[CTL]\d/i, "rachis"], [/côtes?(?![a-zéè])/i, "cotes"], [/sternum|xiphoïde/i, "sternum"],
  [/occipital|(^|[^é])crâne|mastoïde|nucal/i, "crane"], [/ligne blanche/i, "blanche"], [/thoraco-lombaire/i, "fascia-tl"], [/phrénique/i, "phrenique"], [/périnée/i, "perinee"], [/gaine du droit/i, "blanche coxal.pubis"],
  [/clavicule/i, "clavicule"], [/acromion/i, "scapula.acromion"], [/(^|[^-])épine de la scapula/i, "scapula.epine"], [/supra-épineuse/i, "scapula.supra"], [/infra-épineuse/i, "scapula.infra"], [/subscapulaire/i, "scapula.sub"],
  [/bord latéral(?! de l'(humérus|acromion))|angle inférieur/i, "scapula.lat"], [/bord médial|angle supéro-médial|angle supérieur/i, "scapula.med"], [/coracoïde/i, "scapula.coraco"], [/glène/i, "scapula.glene"],
  [/gouttière/i, "humerus.gouttiere"], [/lèvre latérale de la gouttière/i, "humerus.majeur"], [/(fond|lèvre médiale) de la gouttière/i, "humerus.mineur"], [/tubercule majeur/i, "humerus.majeur"], [/tubercule mineur/i, "humerus.mineur"], [/deltoïdienne/i, "humerus.delt"], [/épicondyle latéral|bord latéral de l'humérus/i, "humerus.lat"], [/épicondyle médial/i, "humerus.med"],
  [/face médiale(?!.*tibia)(?=.*humérus)|face médiale de l'humérus/i, "humerus.face"], [/avant de l'humérus/i, "humerus.avant"], [/arrière de l'humérus/i, "humerus.arriere"], [/ulna|olécrâne|coronoïde/i, "ulna"], [/radius/i, "radius"], [/membrane interosseuse/i, "membrane"],
  [/pisiforme|hamatum|carpe/i, "carpe"], [/rétinaculum/i, "carpe retinaculum"], [/métacarpien/i, "metacarpe"], [/aponévrose palmaire/i, "aponevrose"], [/doigt|index/i, "doigts"], [/phalange(?!.*orteil)/i, "doigts"], [/tendons du fléchisseur/i, "tendons-main"],
  [/petit trochanter/i, "femur.petit"], [/grand trochanter|trochantérique du/i, "femur.grand"], [/crête intertrochantérique/i, "femur.crete"], [/ligne intertrochantérique/i, "femur.inter"], [/ligne âpre|glutéale|pectinée/i, "femur.apre"], [/tubercule de l'adducteur/i, "femur.condyle"],
  [/condyles? (du|latéral du|médial du)? ?fémur|condyles du fémur|fémur, au-dessus du condyle/i, "femur.condyle"], [/faces avant et latérale du fémur/i, "femur.corps"],
  [/rotule|tubérosité du tibia/i, "tibia.tuberosite"], [/patte d'oie/i, "tibia.oie"], [/condyle médial du tibia/i, "tibia.medial tibia.arriere"], [/condyle latéral (et (haut de la )?face latérale )?du tibia|ilio-tibial/i, "tibia.lateral"], [/tibia.*à l'arrière|arrière du tibia/i, "tibia.arriere"],
  [/fibula/i, "fibula"], [/tête et haut de la fibula/i, "tibia.lateral"], [/calcanéus/i, "calcaneus"], [/naviculaire|cunéiforme|cuboïde/i, "tarse"], [/cuboïde|os du tarse/i, "calcaneus"], [/métatars/i, "metatarse"], [/orteil/i, "orteils"], [/tendons du long fléchisseur/i, "orteils"],
];
const lieux = t => uniq(LIEUX.filter(([re]) => re.test(t)).flatMap(([, x]) => x.split(" ")));
/* Pour quelques muscles, les livres ne donnent pas la même attache comme origine (sens). On ne demande alors que « où il s'attache », et ses deux attaches comptent partout comme vraies. */
const sensLibre = n => !!M[n].sens;
const lieuxDe = (n, champ) => uniq((sensLibre(n) ? ["ins", "ter"] : [champ]).flatMap(c => ["livres", "cours", "autres"].flatMap(v => M[n][c][v] ? lieux(M[n][c][v]) : [])));
const separe = (la, lb) => la.length > 0 && lb.length > 0 && !la.some(x => lb.includes(x));
const attacheFausse = (n, k, champ) => n !== k && separe(lieuxDe(n, champ), lieuxDe(k, champ));

/* ---------- Les faits à retenir, et les cartes qui les apprennent ---------- */
const FAITS = {}, CARTES = {}, sujet = f => f.n || f.o || f.c || f.x || f.a || f.ph || f.nf || f.du || f.ca;
const ajoute = (id, f) => (FAITS[id] = { id, ...f });
for (const c of D.unite0) {
  const l = [];
  if (c.plan) l.push(ajoute("u." + c.id, { k: "plan", c: c.id, r: "unite0" }).id);
  c.mots.forEach((_, i) => l.push(ajoute(`u.${c.id}.${i}`, { k: "mot", c: c.id, i, r: "unite0" }).id));
  CARTES["u." + c.id] = { id: "u." + c.id, t: "unite0", r: "unite0", p: 0, lot: c.lot, faits: l };
}
for (const o of D.os) if (!o.a_verifier) CARTES["o." + o.id] = { id: "o." + o.id, t: "os", r: o.region, p: 0, lot: o.lot, faits: [ajoute("o." + o.id, { k: "os", o: o.id, r: o.region }).id] };
for (const a of D.arts) if (!a.a_verifier) { const j = articule(a), f = [ajoute(a.id, { k: j ? "art" : "lig", a: a.id, r: a.region }).id]; if (a.forme) f.push(ajoute(a.id + ".forme", { k: "artforme", a: a.id, r: a.region }).id); if (a.de && a.a) f.push(ajoute(a.id + ".trajet", { k: "ligtrajet", a: a.id, r: a.region }).id);
  CARTES[a.id] = { id: a.id, t: j ? "art" : "lig", a: a.id, r: a.region, p: j ? 0 : 3, ...(j ? { lot: a.lot } : {}), faits: f }; }
for (const x of D.physio.notions) if (!x.a_verifier) CARTES["p." + x.id] = { id: "p." + x.id, t: "phy", ph: x.id, r: "physio", p: 9, faits: [...(x.dit ? [ajoute("p." + x.id, { k: "phy", ph: x.id, r: "physio" }).id] : []), ...(x.q || []).map((_, i) => ajoute(`p.${x.id}.${i}`, { k: "phyq", ph: x.id, i, r: "physio" }).id)] };
for (const x of D.sante.notions) if (!x.a_verifier) CARTES["s." + x.id] = { id: "s." + x.id, t: "sante", ph: x.id, r: "sante", p: 9, faits: [...(x.dit ? [ajoute("s." + x.id, { k: "phy", ph: x.id, r: "sante" }).id] : []), ...(x.q || []).map((_, i) => ajoute(`s.${x.id}.${i}`, { k: "phyq", ph: x.id, i, r: "sante" }).id)] };
/* La mécanique, dans l'ordre des fiches : des notions, des exos mesurés (du) et des calculs (ca). */
for (const id of D.meca.fiches.flatMap(f => f.cartes)) { const k = "k." + id, [g, z] = [id.split(".")[0], id.slice(id.indexOf(".") + 1)], base = { id: k, t: "meca", r: "meca", p: 9 };
  if (g === "dur" && z !== g) CARTES[k] = { ...base, du: z, faits: [ajoute(k, { k: "dur", du: z, r: "meca" }).id] };
  else if (g === "calc") CARTES[k] = { ...base, ca: z, faits: [ajoute(k, { k: "calc", ca: z, r: "meca" }).id] };
  else if (!PHY[id].a_verifier) CARTES[k] = { ...base, ph: id, faits: [...(PHY[id].dit ? [ajoute(k, { k: "phy", ph: id, r: "meca" }).id] : []), ...(PHY[id].q || []).map((_, i) => ajoute(`${k}.${i}`, { k: "phyq", ph: id, i, r: "meca" }).id)] }; }
for (const x of D.nerfs.nerfs) CARTES["n." + x.id] = { id: "n." + x.id, t: "nerf", nf: x.id, r: "nerfs", p: 9, faits: [...x.lots.map(l => ajoute(`n.${x.id}.${l.m[0]}`, { k: "nerf", nf: x.id, m: l.m[0], r: "nerfs" }).id), ...(x.rac ? [ajoute(`n.${x.id}.racines`, { k: "nerfrac", nf: x.id, r: "nerfs" }).id] : [])] };
for (const m of D.muscles) {
  const n = m.n, a = principale(n), id = k => `m${n}.${k}`;
  const nom = ajoute(id("nom"), { k: "nom", n, r: m.r }).id;
  const act = a ? [ajoute(id("act"), { k: "act", n, code: a.c[0], r: m.r }).id] : [];
  const ins = ajoute(id("ins"), { k: "ins", n, r: m.r }).id, ter = ajoute(id("ter"), { k: "ter", n, r: m.r }).id;
  const sec = uniq(m.act.flatMap(x => x.c)).filter(c => !a || c !== a.c[0]).map(c => ajoute(id("sec." + c), { k: "sec", n, code: c, r: m.r }).id);
  CARTES[id(1)] = { id: id(1), t: "muscle", n, r: m.r, faits: [nom, ...act] };
  CARTES[id(2)] = { id: id(2), t: "attaches", n, r: m.r, faits: [ins, ter] };
  if (sec.length) CARTES[id(3)] = { id: id(3), t: "secondaires", n, r: m.r, faits: sec };
}
/* La mécanique d'un exo : le mouvement, ce que fait un muscle, polyarticulaire ou isolation. Pour les 20 exos du cours, elle s'apprend dans les fiches et les thèmes, jamais dans le chemin. */
const MECA = {};
for (const x of D.exos) { const r = x.plus ? "exosplus" : x.r, f = [ajoute(`x.${x.id}.muscle`, { k: "exo", x: x.id, r }).id, ...(x.plans || x.pd ? [] : [ajoute(`x.${x.id}.plan`, { k: "exoplan", x: x.id, r }).id])];
  MECA[x.id] = [x.me.d ? "" : "mvt", x.me.w ? "force" : "", x.me.p === undefined ? "" : "poly"].filter(Boolean).map(k => ajoute(`x.${x.id}.${k}`, { k: "exo" + k, x: x.id, r: "exosplus" }).id);
  CARTES["x." + x.id] = { id: "x." + x.id, t: "exo", x: x.id, r, p: x.plus ? 9 : 3, faits: x.plus ? [...f, ...MECA[x.id]] : f }; }
/* ---------- Les ensembles ----------
   Une zone du corps apprise d'un bloc : ses os, puis les muscles posés dessus, du plus profond au plus en surface, devant puis derrière, puis leurs attaches.
   Écrits dans outils/ensembles.py. PLACE[n] = où est posé un muscle : son ensemble, son côté, les muscles qu'il recouvre (sous), la phrase (ou), son rang dans tout le parcours. */
const ENSEMBLES = D.ensembles.map(x => ({ ...x, m: x.etages.flatMap(t => t.m.map(y => y[0])) })), ENS = Object.fromEntries(ENSEMBLES.map(x => [x.id, x])), PLACE = {}, chefsDe = n => D.chefs[n] || null;
ENSEMBLES.forEach((x, i) => { x.etages.forEach((t, k) => t.m.forEach(([n, ou], j) => PLACE[n] = { ens: x.id, etage: k, sous: t.m.slice(0, j).map(y => y[0]), ou, rang: i * 1000 + k * 100 + j }));
  x.lecons.forEach((l, k) => l.forEach(id => { const c = CARTES["o." + id] || CARTES[id]; if (c) c.groupe = `${x.id}.${k}`; })); });
const parPlace = l => l.sort((a, b) => PLACE[a.n].rang - PLACE[b.n].rang);
const faitsCarte = c => c.t === "exo" ? uniq([...c.faits, ...MECA[c.x]]) : c.faits;
/* Ce qui se demande à son niveau : les racines des nerfs seulement en santé. Les autres les lisent sur la carte, sans question. */
const demande = (e, id) => FAITS[id].k !== "nerfrac" || durete(e).rang >= 3, faitsPour = (e, c) => faitsCarte(c).filter(id => demande(e, id));

/* ---------- Les questions ---------- */
const motsCommuns = (a, b) => { const x = new Set(sansAccent(a).split(" ").filter(w => w.length > 3)); return sansAccent(b).split(" ").filter(w => x.has(w)).length; };
/* Les muscles qu'il a déjà rencontrés, le temps de composer sa séance : on lui fait trier ceux-là, jamais des inconnus. null : aucun tri (le test de départ, les jeux, les tests). */
let connus = null; const connaitNom = k => !connus || connus.nom.has(k), connaitBouts = k => !connus || connus.bouts.has(k);
function pres(n, k) { const a = M[n], b = M[k]; return (a.g === b.g ? 3 : 0) + (a.r === b.r ? 3 : 0) + (MEMBRE[a.r] === MEMBRE[b.r] ? 2 : 0) + 2.5 * motsCommuns(a.nom, b.nom) - Math.abs(a.nom.length - b.nom.length) / 12 + (connus && connus.nom.has(k) ? 2 : 0); }
// prend les k plus crédibles, avec un peu de hasard
const prendre = (l, k, note, r) => l.map(x => [x, note(x) + r() * 3]).sort((a, b) => b[1] - a[1]).slice(0, k).map(x => x[0]);
const voisins = n => D.muscles.map(m => m.n).filter(k => k !== n && MEMBRE[M[k].r] === MEMBRE[M[n].r]);
const codesProches = code => { const z = code.split(".")[0]; const fam = { genou: ["genou", "hanche"], hanche: ["hanche", "genou"], bassin: ["bassin", "tronc", "hanche"], tronc: ["tronc", "bassin"], cou: ["cou"], omoplate: ["omoplate"], bras: ["bras", "coude"], coude: ["coude", "bras"], poignet: ["poignet", "doigts"], doigts: ["doigts", "poignet"], pouce: ["pouce"], cheville: ["cheville", "pied"], pied: ["pied", "cheville"], orteils: ["orteils", "cheville"] }[z]; return Object.keys(D.mvt).filter(c => fam.includes(c.split(".")[0])); };
const contraire = c => { const p = D.contraires.find(x => x.includes(c)); return p && p.find(x => x !== c); };
const vuesDe = n => D.vues.filter(v => v.m.includes(n));
const nomMvt = c => D.mvt[c].nom;
/* « du même côté que lui » : « qu'eux » au pluriel, et rien pour un muscle posé au milieu du corps (diaphragme, plancher pelvien). */
const MILIEU = [14, 16], cote = (t, pl, milieu) => milieu ? t.replace(/ du (même côté que lui|côté opposé)$/, "") : pl ? t.replace("que lui", "qu'eux") : t;
const faitPhrase = (n, c) => cote(`${M[n].pl ? D.mvt[c].p : D.mvt[c].s} ${D.mvt[c].c}`, M[n].pl, MILIEU.includes(n));
const quiFont = c => cote(` ${D.mvt[c].p} ${D.mvt[c].c}`, true);
const LES_DEUX = { 3: "les muscles long du cou et long de la tête", 69: "l'obturateur interne et les jumeaux", 99: "le court fléchisseur et l'adducteur de l'hallux", 101: "le carré plantaire et les lombricaux du pied" };   // deux muscles sur une même fiche
const leMuscle = n => LES_DEUX[n] || M[n].art + min1(M[n].nom).replace(/\b(c1|c2)\b/g, x => x.toUpperCase());
/* Bien poser une question (METHODES.md) : une phrase entière avec un verbe, un sujet nommé, une seule idée. Jamais « ça », « il » ou « lequel » sans dire de quoi on parle. */
const quiFait = c => `${D.mvt[c].s} ${D.mvt[c].c}`, neFait = c => `${/^[aeiouéèê]/.test(D.mvt[c].s) ? "n'" : "ne "}${D.mvt[c].s} pas ${D.mvt[c].c}`, ceMuscle = n => M[n].pl ? "ces muscles" : "ce muscle", queFait = n => `que ${M[n].pl ? "font" : "fait"} ${leMuscle(n)}`, actionDe = n => "l'action " + contracte(leMuscle(n));
const NOM_PARLANT = /fléchisseur|extenseur|adducteur|abducteur|pronateur|supinateur|élévateur/i;   // ces noms donnent la réponse : on montre le muscle sans le nommer
const nomExo = x => EXO[x].nom.replace(" : ", ", "), pluriel = s => /^(Vertèbres|Côtes|Os cunéiformes|Os du carpe|Métatarsiens|Métacarpiens|Phalanges)/.test(s), ceLien = a => /^Tendon/.test(ART[a].nom) ? "ce tendon" : "ce ligament";
const planDe = c => D.mvt[c].plan;
const enPlan = p => p === "Soutien" ? "en soutien" : p === "3 plans" ? "dans les 3 plans" : p === "En biais" ? "en biais, entre deux plans" : "dans le plan " + p.toLowerCase(), auPlan = c => planDe(c) === "Soutien" ? "" : ", " + enPlan(planDe(c));   // gainer, inspirer : pas de plan à dire

/* ---------- Comprendre, pas seulement réciter ----------
   2 janv. 2027 : la mémoire, c'est répéter, et vérifier qu'on a compris. Réciter « le brachial fléchit le coude » ne prouve pas qu'on saurait s'en servir.
   Trois idées du Calais-Germain, et aucun fait nouveau : la réponse se déduit toujours de l'action.
   p. 20 : pour étirer un muscle, on fait l'inverse de son action. p. 22 : s'il traverse deux articulations, l'inverse aux deux à la fois. p. 26 : retenir un mouvement, c'est le travail des muscles qui font l'inverse. */
const INVERSE = { "doigts.plier-p2": "doigts.tendre", "doigts.plier-p3": "doigts.tendre" }, inverse = c => contraire(c) || INVERSE[c];
/* Les os d'un membre, du tronc vers le bout : un muscle ne change de longueur que si on bouge une articulation qu'il traverse. */
const RANG_OS = { haut: { scapula: 1, clavicule: 1, humerus: 2, ulna: 3, radius: 3, carpe: 4, retinaculum: 4, metacarpe: 4, aponevrose: 4, "tendons-main": 4, doigts: 5 }, bas: { coxal: 1, sacrum: 1, coccyx: 1, perinee: 1, femur: 2, tibia: 3, fibula: 3, calcaneus: 4, tarse: 4, metatarse: 4, orteils: 5 } };
const JOINT = { omoplate: ["haut", 0], avantbras: ["haut", 2, "l'avant-bras"], bras: ["haut", 1, "l'épaule"], coude: ["haut", 2, "le coude"], poignet: ["haut", 3, "le poignet"], doigts: ["haut", 4, "les doigts"], pouce: ["haut", 4, "le pouce"], hanche: ["bas", 1, "la hanche"], genou: ["bas", 2, "le genou"], cheville: ["bas", 3, "la cheville"], pied: ["bas", 3, "la cheville"], orteils: ["bas", 4, "les orteils"] };
const etendue = (n, membre) => { const l = [...lieuxDe(n, "ins"), ...lieuxDe(n, "ter")].map(x => x.split(".")[0]).filter(x => !["membrane", "inguinal"].includes(x)).map(x => RANG_OS[membre][x] || 0); return [Math.min(...l), Math.max(...l)]; };
/* Dans le doute (le cou, le tronc), on dit qu'il la traverse : le mouvement ne sera jamais un mauvais choix. */
const traverse = (n, zone) => { const j = JOINT[zone]; if (!j || zone === "pouce" && n === 55) return true;   // le long abducteur du pouce s'arrête sur le 1er métacarpien : c'est déjà le pouce
  const [a, b] = etendue(n, j[0]); return zone === "avantbras" ? a <= 3 && b >= 3 : a <= j[1] && b > j[1]; };
const zoneDe = c => /^coude.(pro|supi)nation$/.test(c) ? "avantbras" : c.split(".")[0];   // tourner la main, ça se passe entre les deux os de l'avant-bras
/* Leur rôle change avec la position de la hanche (piriforme, adducteurs, petits rotateurs…) : on ne demande pas ce qui les étire de ce côté-là. */
const PAS_NET = { 25: /bras.(flexion|adduction)/, 66: /rot/, 67: /rot|flexion/, 68: /./, 69: /flexion|extension|abduction/, 70: /flexion|extension|adduction|abduction/, 71: /flexion|extension/, 72: /rot|flexion|extension/, 73: /rot|flexion|extension/, 74: /rot|flexion|extension/, 75: /rot|flexion|extension/, 76: /hanche.(rot|flexion|extension)/ };
const net = (n, c) => !(PAS_NET[n] && PAS_NET[n].test(c)), SANS_ETIRER = /^(bassin|cou.rot|tronc.(rot|inspirer|souffler|gainage))/;
/* Ses vraies actions, sauf celles qu'il fait dans les deux sens. Un doute sur l'inverse (les ischio-jambiers qui aident à tendre le genou, pied au sol) ne gêne pas quand la 3D montre de quel côté il passe. */
const actionsDe = n => uniq(M[n].act.flatMap(a => a.c)).filter(c => net(n, c) && !SANS_ETIRER.test(c) && (!inverse(c) || fait(n, inverse(c)) === "non" || fait(n, inverse(c)) === "doute" && !!parOu(n, c)));
/* Le mouvement qui l'étire : l'inverse de cette action. null quand ce n'est pas net. */
const etirePar = (n, c) => { const i = inverse(c); return i && actionsDe(n).includes(c) ? i : null; };
/* Bouger une articulation qu'il ne traverse pas : ça ne lui fait rien. Seulement plier ou tendre, et jamais le bras pour un muscle qui tient l'omoplate (elle suit le bras). */
const PLIER_TENDRE = ["bras.flexion", "bras.extension", "coude.flexion", "coude.extension", "poignet.flexion", "poignet.extension", "hanche.flexion", "hanche.extension", "genou.flexion", "genou.extension", "cheville.plantaire", "cheville.dorsale", "orteils.plier", "orteils.relever"];
const sansEffet = n => { const m = MEMBRE[M[n].r], membre = m === "axe" ? "bas" : m, [a, b] = etendue(n, membre); if (m === "axe" ? M[n].r !== "tronc" : membre === "haut" && b < 2) return [];
  return PLIER_TENDRE.filter(c => { const j = JOINT[c.split(".")[0]]; return j[0] === membre && !traverse(n, c.split(".")[0]) && (j[1] === b || j[1] === a - 1) && fait(n, c) === "non" && fait(n, inverse(c)) === "non"; }); };   // l'articulation juste à côté : c'est là qu'on se trompe
/* Ce muscle ne s'étire sûrement pas, et ne freine sûrement pas : il fait lui-même ce mouvement, ou il ne traverse pas cette articulation.
   L'omoplate suit le bras : pour l'un comme pour l'autre, on ne met pas en face un muscle qui s'attache entre le tronc et l'épaule. */
const SUR_TENDON = [45, 59, 101];   // accrochés à un tendon ou à l'aponévrose de la main : un mouvement plus loin peut tirer dessus
const horsDe = (n, zone) => { if (traverse(n, zone) || SUR_TENDON.includes(n)) return false; const j = JOINT[zone], [a] = etendue(n, j[0]); return !(j[0] === "haut" && j[1] < 2) || a >= 2; };
const nonEtires = (n, c, inv, large) => voisins(n).filter(k => (fait(k, c) === "non" || large && fait(k, c) === "doute" && !!parOu(k, inv)) && (actionsDe(k).includes(inv) || fait(k, inv) === "non" && horsDe(k, zoneDe(c))));
/* Les mouvements qu'une vraie charge peut imposer, dans une séance. */
const CHARGE = /^(genou|coude|poignet|tronc)\.(flexion|extension)$|^hanche\.(flexion|extension|abduction|adduction)$|^bras\.|^omoplate\.(elevation|abaissement|adduction|abduction)$|^cheville|^pied|^doigts\.plier/;
/* Les muscles qui traversent deux articulations : leur action sur chacune, la plus proche du tronc d'abord. */
const DEUX_JOINTS = { 36: ["bras.flexion", "coude.flexion"], 39: ["bras.extension", "coude.extension"], 47: ["poignet.flexion", "doigts.plier-p2"], 48: ["poignet.flexion", "doigts.plier-p3"], 53: ["poignet.extension", "doigts.tendre"], 63: ["hanche.flexion", "genou.flexion"], 76: ["hanche.adduction", "genou.flexion"], 77: ["hanche.flexion", "genou.extension"], 81: ["hanche.extension", "genou.flexion"], 82: ["hanche.extension", "genou.flexion"], 83: ["hanche.extension", "genou.flexion"], 85: ["genou.flexion", "cheville.plantaire"], 89: ["cheville.plantaire", "orteils.plier"], 90: ["cheville.plantaire", "orteils.plier"], 92: ["cheville.dorsale", "orteils.relever"], 93: ["cheville.dorsale", "orteils.relever"] };
const EN_POSITION = { "bras.flexion": "bras levé devant toi", "bras.extension": "bras en arrière", "coude.flexion": "coude plié", "coude.extension": "coude tendu", "poignet.flexion": "poignet fléchi", "poignet.extension": "poignet étendu", "doigts.plier-p2": "doigts pliés", "doigts.plier-p3": "doigts pliés", "doigts.tendre": "doigts tendus", "hanche.flexion": "hanche pliée", "hanche.extension": "hanche tendue", "hanche.adduction": "cuisse vers l'intérieur", "hanche.abduction": "cuisse écartée", "genou.flexion": "genou plié", "genou.extension": "genou tendu", "cheville.plantaire": "pointe du pied abaissée", "cheville.dorsale": "pointe du pied relevée", "orteils.plier": "orteils pliés", "orteils.relever": "orteils relevés" };
const opposee = c => c === "doigts.tendre" ? "doigts.plier-p3" : inverse(c), deuxNets = n => DEUX_JOINTS[n] && DEUX_JOINTS[n].every(c => actionsDe(n).includes(c));
/* De quel côté de l'articulation il passe : c'est ça, le pourquoi de son action. Mesuré sur la 3D par outils/cotes.cjs, au millimètre. Un doute, ou un muscle qui s'enroule : on ne dit rien. */
const PASSE = { "coude.flexion": ["devant le coude", 36, 37, 38, 42], "coude.extension": ["derrière le coude", 39, 40], "poignet.flexion": ["devant le poignet", 44, 45, 46, 47, 48], "poignet.extension": ["derrière le poignet", 50, 51, 52, 53], "poignet.radiale": ["du côté du pouce", 50, 51, 55], "poignet.ulnaire": ["du côté du petit doigt", 46, 52],
  "bras.flexion": ["devant l'épaule", 25, 28, 31, 36], "bras.extension": ["derrière l'épaule", 30, 39], "bras.abduction": ["au-dessus de l'épaule", 29, 32], "bras.adduction": ["en dessous de l'épaule", 25, 26, 27, 31, 39], "bras.rot-med": ["devant l'épaule", 25, 28, 35], "bras.rot-lat": ["derrière l'épaule", 30, 33, 34],
  "hanche.flexion": ["devant la hanche", 61, 62, 63, 64, 72, 73, 74, 76, 77], "hanche.extension": ["derrière la hanche", 65, 81, 82, 83], "hanche.abduction": ["du côté extérieur de la hanche", 63, 64, 66, 67], "hanche.adduction": ["du côté intérieur de la hanche", 72, 73, 74, 75, 76], "genou.extension": ["devant le genou", 77, 78, 79, 80], "genou.flexion": ["derrière le genou", 81, 82, 83, 84, 85],
  "cheville.dorsale": ["devant la cheville", 91, 92, 93, 94], "cheville.plantaire": ["derrière la cheville", 85, 86, 87, 89, 90, 95, 96], "pied.inversion": ["du côté intérieur de la cheville", 88, 89, 90], "pied.eversion": ["du côté extérieur de la cheville", 93, 94, 95, 96] };
const parOu = (n, c) => { const l = PASSE[c]; return l && l.includes(n) && fait(n, c) === "oui" ? `${M[n].pl ? "passent" : "passe"} ${l[0]}` : ""; };
/* « il le fléchit » plutôt que « il fléchit le coude », quand on vient de nommer l'articulation. */
const ilFait = (n, c) => { const { s, p, c: quoi } = D.mvt[c], v = M[n].pl ? p : s, j = /^(le coude|le genou|le poignet|la hanche)$/.test(quoi) && quoi.slice(0, 2), ils = M[n].pl ? "ils" : "il"; return j ? `${ils} ${/^[aeéè]/.test(v) ? "l'" : j + " "}${v}` : `${ils} ${faitPhrase(n, c)}`; };
/* Ce qu'il fait, et pourquoi quand la 3D le prouve : « Le brachial passe devant le coude : il le fléchit ». */
const ditAction = (n, c) => { const ou = parOu(n, c); return ou ? `${maj(leMuscle(n))} ${ou} : ${ilFait(n, c)}` : `${maj(leMuscle(n))} ${faitPhrase(n, c)}`; };
/* Par où il passe, pour sa carte : « devant la hanche et le genou ». Deux endroits au plus, dans l'ordre de ses actions. */
const ditPassage = n => {
  const [a, b] = uniq(M[n].act.flatMap(a => a.c).filter(c => parOu(n, c)).map(c => PASSE[c][0])).slice(0, 2).sort((x, y) => /^de/.test(y) - /^de/.test(x)), tete = x => x.split(" ")[0]; if (!a) return "";
  const ou = !b ? a : /^du côté/.test(b) ? `${a}, ${b.replace(/ de la (hanche|cheville)$/, "")}` : /^en dessous/.test(b) ? `${tete(a)} et ${b}` : `${a} et ${b.slice(tete(b).length + 1)}`;
  return `${M[n].pl ? "Ils passent" : "Il passe"} ${ou}.`; };
const montreOuNomme = n => NOM_PARLANT.test(M[n].nom) ? M[n].pl ? "les muscles montrés ici" : "le muscle montré ici" : leMuscle(n);

// Chaque type : bassin(f) -> { bon, faux[], ... } ou null si on n'a pas de quoi faire une vraie question.
const TYPES = {
  touche: { pour: ["nom"], bassin: f => { const v = vuesDe(f.n).filter(v => v.m.length >= 2); return v.length ? { vues: v, faux: [] } : null; },
    pose: (f, b, r) => { const v = un(b.vues, r); return { q: `Touche ${leMuscle(f.n)}`, dessin: { vue: v.id, mode: "touche", n: f.n }, choix: v.m.map(n => ({ v: n })), bon: f.n, sem: { g: "muscle", n: f.n } }; } },
  quiest: { pour: ["nom"], bassin: f => ({ faux: voisins(f.n), min: 3 }),
    pose: (f, b, r) => { const v = un(vuesDe(f.n), r); return { q: "Quel muscle est montré ici ?", dessin: { vue: v.id, mode: "montre", n: f.n }, ...choixNoms(f.n, prendre(b.faux, 3, k => pres(f.n, k), r), r), sem: { g: "muscle", n: f.n } }; } },
  ecris: { pour: ["nom"], palier: 2, bassin: () => ({ faux: [] }),
    pose: (f, b, r) => { const v = un(vuesDe(f.n), r); return { q: "Écris le nom de ce muscle", dessin: { vue: v.id, mode: "montre", n: f.n }, ecrire: true, choix: [], bon: f.n, sem: { g: "muscle", n: f.n } }; } },
  quoi: { pour: ["act", "sec"], bassin: f => ({ faux: codesProches(f.code).filter(c => fait(f.n, c) === "non"), min: 3 }),
    pose: (f, b, r) => { const inv = contraire(f.code), z = f.code.split(".")[0]; const fx = prendre(b.faux, 3, c => (c === inv ? 6 : 0) + (c.split(".")[0] === z ? 3 : 0), r);
      return { q: `Quelle est ${NOM_PARLANT.test(M[f.n].nom) ? `l'action ${M[f.n].pl ? "des muscles montrés" : "du muscle montré"} ici` : actionDe(f.n)} ?`, dessin: { vue: vuesDe(f.n)[0].id, mode: "montre", n: f.n }, ...choixDe([f.code, ...fx].map(c => ({ v: c, x: nomMvt(c), plan: planDe(c) })), f.code, r), sem: { g: "mvt", n: f.n } }; } },
  // Déduis : avant la fiche, trouver le mouvement à partir du trajet. Posée seulement par une leçon, jamais au hasard.
  deduis: { pour: ["act"], seul: true, bassin: f => PLANS.includes(planDe(f.code)) ? TYPES.quoi.bassin(f) : null,
    pose: (f, b, r) => { const q = TYPES.quoi.pose(f, b, r); return { ...q, q: `D'après ${M[f.n].pl ? "leur" : "son"} trajet, quelle est l'action de ${ceMuscle(f.n)} ?`, trace: [texteAttache(f.n, "ins"), texteAttache(f.n, "ter")] }; } },
  qui: { pour: ["act", "sec"], bassin: f => ({ faux: voisins(f.n).filter(k => fait(k, f.code) === "non"), min: 3 }),
    pose: (f, b, r) => ({ q: `Quel muscle ${quiFait(f.code)} ?`, carte: { x: nomMvt(f.code), plan: planDe(f.code) }, ...choixNoms(f.n, prendre(b.faux, 3, k => pres(f.n, k), r), r), sem: { g: "fait", code: f.code } }) },
  vf: { pour: ["act", "sec"], bassin: f => { const inv = contraire(f.code); const faux = inv && fait(f.n, inv) === "non" ? [inv] : codesProches(f.code).filter(c => fait(f.n, c) === "non" && c.split(".")[0] === f.code.split(".")[0]); return faux.length ? { faux, min: 1 } : null; },
    pose: (f, b, r) => { const vrai = r() < .5, c = vrai ? f.code : un(b.faux, r); return { q: "Vrai ou faux ?", phrase: `${maj(leMuscle(f.n))} ${faitPhrase(f.n, c)}.`, choix: [{ v: true, x: "Vrai" }, { v: false, x: "Faux" }], bon: vrai, sem: { g: "vf", n: f.n, code: c } }; } },
  intrus: { pour: ["act", "sec"], bassin: f => { const l = voisins(f.n).filter(connaitNom), oui = l.filter(k => fait(k, f.code) === "oui"), non = l.filter(k => fait(k, f.code) === "non"); return oui.length >= 2 && non.length ? { oui, faux: non, min: 1 } : null; },
    pose: (f, b, r) => { const o = prendre(b.oui, 2, k => pres(f.n, k), r), x = prendre(b.faux, 1, k => pres(f.n, k), r)[0];
      return { q: `Trouve l'intrus : quel muscle ${neFait(f.code)} ?`, carte: { x: nomMvt(f.code), plan: planDe(f.code) }, ...choixDe([f.n, ...o, x].map(k => ({ v: k, x: M[k].nom })), x, r), sem: { g: "intrus", code: f.code } }; } },
  plan: { pour: ["act", "sec"], bassin: f => PLANS.includes(planDe(f.code)) ? { faux: PLANS.filter(p => p !== planDe(f.code)), min: 2 } : null,
    pose: (f, b) => ({ q: "Dans quel plan se fait ce mouvement ?", carte: { x: nomMvt(f.code), s: M[f.n].nom }, choix: PLANS.map(p => ({ v: p, x: p, plan: p })), bon: planDe(f.code), sem: { g: "planMvt", code: f.code } }) },
  ou: { pour: ["ins", "ter"], bassin: f => ({ faux: voisins(f.n).filter(k => attacheFausse(f.n, k, f.k)), min: 3 }),
    pose: (f, b, r) => { const bonT = texteAttache(f.n, f.k), autre = f.k === "ins" ? "ter" : "ins", vus = new Set([bonT]); let l = [];
      const soi = texteAttache(f.n, autre); if (separe(lieuxDe(f.n, f.k), lieuxDe(f.n, autre)) && r() < .6) { l.push({ v: `${f.n}.${autre}`, x: soi }); vus.add(soi); }
      for (const k of prendre(b.faux, 40, k => pres(f.n, k) - Math.abs(texteAttache(k, f.k).length - bonT.length) / 10, r)) { const t = texteAttache(k, f.k); if (l.length < 3 && !vus.has(t)) { vus.add(t); l.push({ v: `${k}.${f.k}`, x: t }); } }
      if (l.length < 3) return null;
      return { q: sensLibre(f.n) ? `Où ${M[f.n].pl ? "s'attachent" : "s'attache"} ${ceMuscle(f.n)} ?` : `Où est ${f.k === "ins" ? "l'origine" : "la terminaison"} de ${ceMuscle(f.n)} ?`, carte: { x: M[f.n].nom }, ...choixDe([{ v: `${f.n}.${f.k}`, x: bonT }, ...l], `${f.n}.${f.k}`, r), sem: { g: "attache", n: f.n, champ: f.k } }; } },
  trajet: { pour: ["ins", "ter"], bassin: f => ({ faux: voisins(f.n).filter(k => attacheFausse(f.n, k, "ins") || attacheFausse(f.n, k, "ter")), min: 3 }),
    pose: (f, b, r) => ({ q: "Quel muscle s'attache à ces deux endroits ?", trajet: [texteAttache(f.n, "ins"), texteAttache(f.n, "ter")], ...(sensLibre(f.n) ? { mots: DEUX_ATTACHES } : {}), ...choixNoms(f.n, prendre(b.faux, 3, k => pres(f.n, k), r), r), sem: { g: "trajet", n: f.n } }) },
  relie: { pour: ["ins", "ter"], bassin: f => { const l = sensLibre(f.n) ? [] : voisins(f.n).filter(k => connaitBouts(k) && !sensLibre(k) && attacheFausse(f.n, k, "ins") && attacheFausse(f.n, k, "ter") && separe(lieuxDe(k, "ins"), lieuxDe(f.n, "ins"))); return l.length >= 2 ? { faux: l, min: 2 } : null; },
    pose: (f, b, r) => { const l = [f.n]; for (const k of prendre(b.faux, 40, k => pres(f.n, k), r)) if (l.length < 3 && l.every(x => separe(lieuxDe(x, "ins"), lieuxDe(k, "ins")) && separe(lieuxDe(x, "ter"), lieuxDe(k, "ter")))) l.push(k);
      if (l.length < 3) return null;
      return { q: TITRE_RELIE, relie: { g: melange(l, r).map(n => ({ v: n, x: texteAttache(n, "ins"), s: M[n].nom })), d: melange(l, r).map(n => ({ v: n, x: texteAttache(n, "ter") })) }, choix: [], bon: f.n, sem: { g: "relie" } }; } },
  /* os */
  osQuoi: { pour: ["os"], bassin: f => ({ faux: autresOs(f.o), min: 3 }),
    pose: (f, b, r) => ({ q: OS[f.o].type !== "os" ? "Comment s'appelle cet endroit ?" : pluriel(OS[f.o].nom) ? "Quels os sont montrés ici ?" : "Quel os est montré ici ?", dessin: { vue: OS[f.o].vue, mode: "point", points: OS[f.o].points, os: f.o }, ...choixDe([f.o, ...prendre(b.faux, 3, k => presOs(f.o, k), r)].map(k => ({ v: k, x: OS[k].nom })), f.o, r), sem: { g: "os", o: f.o } }) },
  osDit: { pour: ["os"], bassin: f => ({ faux: autresOs(f.o), min: 3 }),
    pose: (f, b, r) => ({ q: OS[f.o].type !== "os" ? "De quel endroit s'agit-il ?" : pluriel(OS[f.o].nom) ? "De quels os s'agit-il ?" : "De quel os s'agit-il ?", phrase: OS[f.o].fait, ...choixDe([f.o, ...prendre(b.faux, 3, k => presOs(f.o, k), r)].map(k => ({ v: k, x: OS[k].nom })), f.o, r), sem: { g: "os", o: f.o } }) },
  osSur: { pour: ["os"], bassin: f => OS[f.o].os && !/tibia|fémur|fibula|scapula|humérus|ulna|radius|sternum/i.test(OS[f.o].nom) ? { faux: OS_SEULS.filter(x => x !== OS[f.o].os && !(f.o === "ligne-nucale" && x === "temporal")), min: 3 } : null,   // la ligne nucale file jusqu'au bord de l'os temporal
    pose: (f, b, r) => ({ q: "Sur quel os se trouve ce repère ?", carte: { x: OS[f.o].nom }, ...choixDe([OS[f.o].os, ...prendre(b.faux, 3, k => presOs(OS[f.o].os, k), r)].map(k => ({ v: k, x: OS[k].nom })), OS[f.o].os, r), sem: { g: "osSur", o: f.o } }) },
  /* articulations */
  artQuoi: { pour: ["art"], bassin: f => ART[f.a].trois ? { faux: autresArts(f.a), min: 3 } : null, pose: (f, b, r) => poseArt(f, b, r, { q: "Quelle articulation est montrée ici ?", dessin: imageArt(f.a) }) },
  artDit: { pour: ["art"], bassin: f => ({ faux: autresArts(f.a), min: 3 }), pose: (f, b, r) => poseArt(f, b, r, { q: "De quelle articulation s'agit-il ?", phrase: ART[f.a].fait }) },
  artOs: { pour: ["art"], bassin: f => ({ faux: autresArts(f.a).filter(k => ART[k].entre !== ART[f.a].entre), min: 3 }),
    pose: (f, b, r) => ({ ...(ART[f.a].trois ? { q: "Quels os forment l'articulation montrée ici ?", dessin: imageArt(f.a) } : { q: "Quels os forment cette articulation ?" }), carte: { x: ART[f.a].nom }, ...choixDe([f.a, ...prendre(b.faux, 3, k => presArts(f.a, k), r)].map(k => ({ v: k, x: ART[k].entre })), f.a, r), sem: { g: "art", a: f.a } }) },
  artForme: { pour: ["artforme"], bassin: f => ({ faux: Object.keys(FORMES).filter(k => k !== ART[f.a].forme), min: 3 }),
    pose: (f, b, r) => ({ q: "De quel type est cette articulation ?", carte: { x: ART[f.a].nom }, ...choixDe([ART[f.a].forme, ...melange(b.faux, r).slice(0, 3)].map(k => ({ v: k, x: FORMES[k] })), ART[f.a].forme, r), sem: { g: "artForme", a: f.a } }) },
  /* ligaments, tendons, ménisques */
  ligQuoi: { pour: ["lig"], bassin: f => ART[f.a].trois ? { faux: autresArts(f.a), min: 3 } : null, pose: (f, b, r) => poseArt(f, b, r, { q: "Comment s'appelle la partie en violet ?", dessin: imageArt(f.a) }) },
  ligDit: { pour: ["lig"], bassin: f => ({ faux: autresArts(f.a), min: 3 }), pose: (f, b, r) => poseArt(f, b, r, { q: "Quelle partie est décrite ici ?", phrase: ART[f.a].fait }) },
  ligOu: { pour: ["ligtrajet"], bassin: f => ({ faux: autresTrajets(f.a), min: 3 }),
    pose: (f, b, r) => ({ q: `Quels endroits ${ceLien(f.a)} relie-t-il ?`, carte: { x: ART[f.a].nom }, ...choixDe([f.a, ...prendre(b.faux, 3, k => presArts(f.a, k), r)].map(k => ({ v: k, x: `${ART[k].de} → ${min1Lieu(ART[k].a)}` })), f.a, r), sem: { g: "art", a: f.a } }) },
  ligTrajet: { pour: ["ligtrajet"], bassin: f => ({ faux: autresTrajets(f.a), min: 3 }), pose: (f, b, r) => poseArt(f, b, r, { q: "Qu'est-ce qui relie ces deux endroits ?", trajet: [ART[f.a].de, ART[f.a].a], mots: ["De", "À"] }) },
  /* physiologie */
  phyMot: { pour: ["phy"], bassin: f => ({ faux: autresPhy(f.ph), min: 3 }), pose: (f, b, r) => ({ q: "Quelle est la bonne définition ?", carte: { x: PHY[f.ph].nom }, ...choixPhy(f, b, r, "dit") }) },
  phyDit: { pour: ["phy"], bassin: f => ({ faux: autresPhy(f.ph), min: 3 }), pose: (f, b, r) => ({ q: "Quel mot correspond à cette définition ?", phrase: PHY[f.ph].dit + ".", ...choixPhy(f, b, r, "nom") }) },
  phyFig: { pour: ["phy"], bassin: f => FIG_SANTE[PHY[f.ph].fig?.nom] ? { faux: autresPhy(f.ph).filter(k => PHY[k].fig?.nom === PHY[f.ph].fig.nom), min: 2 } : PHY[f.ph].fig?.nom === "domaines" ? { faux: autresPhy(f.ph).filter(k => PHY[k].fig?.nom === "domaines"), min: 3 } : PHY[f.ph].fig?.nom === "leviers" ? { faux: autresPhy(f.ph).filter(k => PHY[k].fig?.nom === "leviers"), min: 2 } : null,
    pose: (f, b, r) => FIG_SANTE[PHY[f.ph].fig.nom] ? { q: FIG_SANTE[PHY[f.ph].fig.nom], dessin: { phys: PHY[f.ph].fig.nom, on: PHY[f.ph].fig.on }, ...choixPhy(f, b, r, "nom") } : PHY[f.ph].fig.nom === "leviers" ? { q: "Quel type de levier est-ce ?", dessin: { phys: "leviers", seul: PHY[f.ph].fig.on }, ...choixPhy(f, b, r, "nom") } : { q: "Qu'est-ce qui est en violet ?", dessin: { phys: "domaines", on: PHY[f.ph].fig.on }, ...choixPhy(f, b, r, "nom") } },
  phyQ: { pour: ["phyq"], bassin: f => ({ faux: PHY[f.ph].q[f.i].faux, min: 2 }), pose: (f, b, r) => { const x = PHY[f.ph].q[f.i]; return { q: x.q, ...choixDe([x.bon, ...melange(x.faux, r).slice(0, 3)].map(k => ({ v: k, x: k })), x.bon, r), sem: { g: "phyq", ph: f.ph, i: f.i } }; } },
  /* mécanique : où le bras de levier du poids est le plus long. Les 3 positions sont mesurées sur le bonhomme (outils/mesure.cjs). */
  durPose: { pour: ["dur"], bassin: f => ({ faux: [0, 1, 2].filter(i => i !== DUR[f.du].bon) }), pose: (f, b, r) => ({ titre: nomDur(f.du), q: demandeDur(f.du, "long"), dessin: { geste: f.du }, ...choixDur(f.du, r, true), bon: DUR[f.du].bon, sem: { g: "dur", du: f.du } }) },
  durDit: { pour: ["dur"], bassin: f => ({ faux: [0, 1, 2].filter(i => i !== DUR[f.du].bon) }), pose: (f, b, r) => ({ titre: nomDur(f.du), q: demandeDur(f.du, "long"), dessin: { geste: f.du }, ...choixDur(f.du, r), bon: DUR[f.du].bon, sem: { g: "dur", du: f.du } }) },
  durMoins: { pour: ["dur"], palier: 2, bassin: f => DUR[f.du].moins === null ? null : { faux: [0, 1, 2].filter(i => i !== DUR[f.du].moins) }, pose: (f, b, r) => ({ titre: nomDur(f.du), q: demandeDur(f.du, "court"), dessin: { geste: f.du }, ...choixDur(f.du, r, r() < .5), bon: DUR[f.du].moins, sem: { g: "durMoins", du: f.du } }) },
  durLigne: { pour: ["dur"], palier: 2, bassin: () => ({ faux: ["s", "v"] }), pose: (f, b, r) => { const l = melange(["h", "s", "v"], r); return { titre: nomDur(f.du), q: `${nomDur(f.du)} : quelle ligne montre le bras de levier pour ${DUR[f.du].ou} ?`, dessin: { pose: f.du, i: DUR[f.du].l, lignes: l }, choix: l.map((v, i) => ({ v, x: "Ligne " + "ABC"[i] })), bon: "h", sem: { g: "durLigne", du: f.du } }; } },
  calc: { pour: ["calc"], bassin: () => ({ faux: [] }), pose: (f, b, r) => calcul(f.ca, r, false) },
  calcInv: { pour: ["calc"], palier: 2, bassin: () => ({ faux: [] }), pose: (f, b, r) => calcul(f.ca, r, true) },
  /* nerfs */
  nerfQui: { pour: ["nerf"], bassin: f => ({ faux: autresNerfs(f.m), min: 3 }),
    pose: (f, b, r) => ({ q: `Quel nerf commande ${LOT[f.m].double ? "une partie " + duLot(f.m) : leLot(f.m)} ?`, ...(LOT[f.m].part ? {} : { dessin: imageLots([f.m]) }), ...choixNerfs(f.nf, prendre(b.faux, 3, k => presNerf(f.m, k), r), r), sem: { g: "nerf", nf: f.nf, m: f.m } }) },
  nerfMuscle: { pour: ["nerf"], bassin: f => NERF[f.nf].vague ? null : { faux: autresLots(f.nf), min: 3 },
    pose: (f, b, r) => ({ q: `Quel muscle est commandé par ${NERF[f.nf].le} ?`, ...choixLots(f.m, prendre(b.faux, 3, k => pres(f.m, k), r), r), sem: { g: "nerf", nf: f.nf, m: f.m } }) },
  nerfVu: { pour: ["nerf"], bassin: f => { const l = seulsDe(f.nf); return NERF[f.nf].vague || l.length < 2 || !l.includes(f.m) ? null : { l, faux: Object.keys(NERF).filter(k => l.every(m => autresNerfs(m).includes(k))), min: 3 }; },
    pose: (f, b, r) => ({ q: "Quel nerf commande tous ces muscles ?", dessin: imageLots(b.l), ...choixNerfs(f.nf, prendre(b.faux, 3, k => presNerf(f.m, k), r), r), sem: { g: "nerfVu", nf: f.nf } }) },
  nerfIntrus: { pour: ["nerf"], bassin: f => { const oui = NERF[f.nf].lots.map(l => l.m[0]).filter(m => m !== f.m && !LOT[m].double); return LOT[f.m].double || NERF[f.nf].vague || oui.length < 2 ? null : { oui, faux: autresLots(f.nf), min: 1 }; },
    pose: (f, b, r) => { const o = prendre(b.oui, 2, k => pres(f.m, k), r), x = prendre(b.faux, 1, k => pres(f.m, k), r)[0]; return { q: `Trouve l'intrus : quel muscle n'est pas commandé par ${NERF[f.nf].le} ?`, ...choixDe([f.m, ...o, x].map(k => ({ v: k, x: nomLot(k) })), x, r), sem: { g: "nerfIntrus", nf: f.nf } }; } },
  nerfTous: { pour: ["nerf"], seul: true, bassin: f => { const oui = NERF[f.nf].lots.map(l => l.m[0]).filter(m => m !== f.m && !LOT[m].double); return NERF[f.nf].vague || !oui.length ? null : { oui, faux: autresLots(f.nf), min: 4 }; },
    pose: (f, b, r) => { const o = [f.m, ...prendre(b.oui, 2, k => pres(f.m, k), r)], x = prendre(b.faux, 6 - o.length, k => Math.max(...o.map(n => pres(n, k))), r); if (o.length + x.length < 6) return null;
      return { q: `Touche tous les muscles commandés par ${NERF[f.nf].le}`, multi: true, choix: melange([...o, ...x], r).map(k => ({ v: k, x: nomLot(k) })), bon: o, sem: { g: "nerfTous", nf: f.nf } }; } },
  nerfRac: { pour: ["nerfrac"], bassin: f => ({ faux: autresRacines(f.nf), min: 3 }),
    pose: (f, b, r) => ({ q: `De quelles racines ${/^les /.test(NERF[f.nf].le) ? "partent ces nerfs" : "part ce nerf"} ?`, carte: { x: NERF[f.nf].nom }, ...choixDe([racines(f.nf), ...prendre(b.faux, 3, k => ecartRac(racN(f.nf), k.split(" à ").map(numRac)) > 10 ? 0 : 5, r)].map(k => ({ v: k, x: k })), racines(f.nf), r), sem: { g: "nerfRac", nf: f.nf } }) },
  nerfRacQui: { pour: ["nerfrac"], bassin: f => ({ faux: Object.keys(NERF).filter(k => NERF[k].rac && autresRacines(f.nf).includes(racines(k))), min: 3 }),
    pose: (f, b, r) => ({ q: "Quel nerf part de ces racines ?", carte: { x: racines(f.nf) }, ...choixNerfs(f.nf, prendre(b.faux, 3, k => ecartRac(racN(f.nf), racN(k)) > 10 ? 0 : 5, r), r), sem: { g: "nerfRac", nf: f.nf } }) },
  /* Les questions dures, posées seulement quand le fait est déjà bien su (voir ECHELLE). */
  tousQui: { pour: ["act", "sec"], seul: true, bassin: f => { const l = voisins(f.n).filter(connaitNom), oui = l.filter(k => fait(k, f.code) === "oui"), non = l.filter(k => fait(k, f.code) === "non"); return oui.length && non.length >= 4 ? { oui, faux: non, min: 4 } : null; },
    pose: (f, b, r) => { const o = [f.n, ...prendre(b.oui, 2, k => pres(f.n, k), r)], x = prendre(b.faux, 6 - o.length, k => pres(f.n, k), r); if (o.length + x.length < 6) return null;
      return { q: `Touche tous les muscles qui${quiFont(f.code)}`, carte: { x: nomMvt(f.code), plan: planDe(f.code) }, multi: true, choix: melange([...o, ...x], r).map(n => ({ v: n, x: M[n].nom })), bon: o, sem: { g: "tousQui", code: f.code } }; } },
  tousFait: { pour: ["act", "sec"], seul: true, bassin: f => { const oui = Object.keys(D.mvt).filter(c => c !== f.code && fait(f.n, c) === "oui"), non = codesProches(f.code).filter(c => fait(f.n, c) === "non"); return oui.length && non.length >= 4 ? { oui, faux: non, min: 4 } : null; },
    pose: (f, b, r) => { const o = [f.code, ...melange(b.oui, r).slice(0, 2)], inv = o.map(contraire), x = prendre(b.faux, 6 - o.length, c => inv.includes(c) ? 5 : 0, r); if (o.length + x.length < 6) return null;
      return { q: `Touche toutes les actions ${contracte(leMuscle(f.n))}`, multi: true, choix: melange([...o, ...x], r).map(c => ({ v: c, x: nomMvt(c) })), bon: o, sem: { g: "tousFait", n: f.n } }; } },
  /* As-tu compris ? La réponse n'est écrite sur aucune carte : il faut la déduire de ce que fait le muscle. */
  etire: { pour: ["act", "sec"], seul: true, pense: true, bassin: f => { const inv = etirePar(f.n, f.code); return inv ? { inv, faux: uniq([...actionsDe(f.n), ...sansEffet(f.n)]), min: 3 } : null; },
    pose: (f, b, r) => ({ q: `Quel mouvement étire ${montreOuNomme(f.n)} ?`, dessin: { vue: vuesDe(f.n)[0].id, mode: "montre", n: f.n }, ...choixDe([b.inv, ...prendre(b.faux, 3, c => c === f.code ? 9 : 0, r)].map(c => ({ v: c, x: nomMvt(c) })), b.inv, r), sem: { g: "etire", n: f.n, code: f.code } }) },
  sEtire: { pour: ["act", "sec"], seul: true, pense: true, bassin: f => { const inv = etirePar(f.n, f.code), faux = inv ? nonEtires(f.n, f.code, inv, true) : []; return faux.some(k => actionsDe(k).includes(inv)) ? { inv, faux, min: 3 } : null; },   // au moins un piège : un muscle qui fait ce mouvement
    pose: (f, b, r) => ({ q: "Quel muscle s'étire pendant ce mouvement ?", carte: { x: nomMvt(b.inv), plan: planDe(b.inv) }, ...choixNoms(f.n, prendre(b.faux, 3, k => pres(f.n, k) + (actionsDe(k).includes(b.inv) ? 5 : 0), r), r), sem: { g: "sEtire", n: f.n, code: f.code } }) },
  freine: { pour: ["act", "sec"], seul: true, pense: true, bassin: f => { const inv = CHARGE.test(f.code) && !M[f.n].act.some(a => a.aide.includes(f.code)) && etirePar(f.n, f.code); return inv ? { inv, faux: nonEtires(f.n, f.code, inv), min: 3 } : null; },
    pose: (f, b, r) => ({ q: "Quel muscle freine cette charge ?", phrase: `Une charge ${quiFait(b.inv)}. Tu la retiens.`, ...choixNoms(f.n, prendre(b.faux, 3, k => pres(f.n, k) + (actionsDe(k).includes(b.inv) ? 5 : 0), r), r), sem: { g: "freine", n: f.n, code: f.code } }) },
  position: { pour: ["act", "sec"], seul: true, pense: true, bassin: f => deuxNets(f.n) && DEUX_JOINTS[f.n].includes(f.code) ? { faux: [1, 2, 3], min: 3 } : null,
    pose: (f, b, r) => { const [x, y] = DEUX_JOINTS[f.n], long = r() < .7, pl = M[f.n].pl, l = [[x, y], [opposee(x), y], [x, opposee(y)], [opposee(x), opposee(y)]].map((p, i) => ({ v: i, x: `${maj(EN_POSITION[p[0]])}, ${EN_POSITION[p[1]]}` }));
      return { q: `Dans quelle position ${montreOuNomme(f.n)} ${pl ? "sont-ils" : "est-il"} le plus ${long ? "étiré" : "raccourci"}${pl ? "s" : ""} ?`, dessin: { vue: vuesDe(f.n)[0].id, mode: "montre", n: f.n }, ...choixDe(l, long ? 3 : 0, r), sem: { g: "position", n: f.n, long } }; } },
  // écrire le muscle d'après ses deux attaches : seulement si aucun autre muscle ne peut avoir le même trajet
  ecrisTrajet: { pour: ["ins", "ter"], seul: true, bassin: f => D.muscles.every(k => k.n === f.n || attacheFausse(f.n, k.n, "ins") || attacheFausse(f.n, k.n, "ter")) ? { faux: [] } : null,
    pose: (f, b, r) => ({ q: "Écris le nom du muscle qui s'attache à ces deux endroits", trajet: [texteAttache(f.n, "ins"), texteAttache(f.n, "ter")], ...(sensLibre(f.n) ? { mots: DEUX_ATTACHES } : {}), ecrire: true, choix: [], bon: f.n, sem: { g: "trajet", n: f.n } }) },
  ecrisMot: { pour: ["os", "lig", "phy", "mot"], seul: true, bassin: f => ecrivable(f) ? { faux: [] } : null,
    pose: f => { const o = { ecrire: true, choix: [], bon: cleMot(f) };
      if (f.k === "os") return { q: OS[f.o].type === "os" ? "Écris le nom de cet os" : "Écris le nom de cet endroit", dessin: { vue: OS[f.o].vue, mode: "point", points: OS[f.o].points, os: f.o }, ...o, sem: { g: "os", o: f.o } };
      if (f.k === "lig") return { q: "Écris le nom de la partie décrite ici", phrase: ART[f.a].fait, ...o, sem: { g: "art", a: f.a } };
      return { q: "Écris le mot qui correspond à cette définition", phrase: maj(ditMot(f)) + ".", ...o, sem: f.k === "phy" ? { g: "phy", ph: f.ph } : { g: "mot", c: f.c, i: f.i } }; } },
  /* unité 0 */
  planFig: { pour: ["plan"], bassin: () => ({ faux: PLANS, min: 2 }), pose: f => ({ q: "Quel plan est montré ici ?", dessin: { figure: U0[f.c].figure }, choix: PLANS.map(p => ({ v: p, x: p, plan: p })), bon: U0[f.c].plan, sem: { g: "planCarte", c: f.c } }) },
  planDit: { pour: ["plan"], bassin: () => ({ faux: PLANS, min: 2 }), pose: (f, b, r) => ({ ...(r() < .5 ? { q: "De quel plan s'agit-il ?", phrase: U0[f.c].texte } : { q: "Dans quel plan se font ces exos ?", phrase: U0[f.c].exemples + "." }), choix: PLANS.map(p => ({ v: p, x: p, plan: p })), bon: U0[f.c].plan, sem: { g: "planCarte", c: f.c } }) },
  motPlan: { pour: ["mot"], bassin: f => U0[f.c].plan ? { faux: PLANS, min: 2 } : null, pose: f => ({ q: "Dans quel plan se fait ce mouvement ?", carte: { x: U0[f.c].mots[f.i][0] }, choix: PLANS.map(p => ({ v: p, x: p, plan: p })), bon: U0[f.c].plan, sem: { g: "planCarte", c: f.c } }) },
  motDef: { pour: ["mot"], bassin: f => ({ faux: motsFaux(f), min: 3 }), pose: (f, b, r) => ({ q: U0[f.c].mots[f.i][0].includes(",") ? "Que veulent dire ces mots ?" : "Que veut dire ce mot ?", carte: { x: U0[f.c].mots[f.i][0] }, ...choixMots(f, b, r, 1), sem: { g: "mot", c: f.c, i: f.i } }) },
  defMot: { pour: ["mot"], bassin: f => ({ faux: motsFaux(f), min: 3 }), pose: (f, b, r) => ({ q: "Quel mot correspond à cette définition ?", phrase: maj(U0[f.c].mots[f.i][1]) + ".", ...choixMots(f, b, r, 0), sem: { g: "mot", c: f.c, i: f.i } }) },
  /* exos à l'envers */
  exoQui: { pour: ["exo"], bassin: f => ({ bons: EXO[f.x].b, faux: pasMoteurs(EXO[f.x]), min: 3 }),
    pose: (f, b, r) => { const n = un(b.bons.filter(k => M[k].r === f.r).length ? b.bons.filter(k => M[k].r === f.r) : b.bons, r); return { q: EXO[f.x].im ? "Quel muscle travaille le plus dans cet exo ?" : "Quel muscle fait le mouvement dans cet exo ?", carte: { x: EXO[f.x].nom }, ...choixNoms(n, prendre(b.faux, 3, k => pres(n, k), r), r), sem: { g: "exo", x: f.x } }; } },
  // tous ceux qui font le mouvement, parmi 6 : une seule combinaison est juste
  exoTous: { pour: ["exo"], bassin: f => EXO[f.x].b.length >= 2 ? { bons: EXO[f.x].b, faux: pasMoteurs(EXO[f.x]), min: 3 } : null,
    pose: (f, b, r) => { const o = melange(b.bons, r).slice(0, 3), x = prendre(b.faux, 6 - o.length, k => Math.max(...o.map(n => pres(n, k))), r); return { titre: nomExo(f.x), q: `${nomExo(f.x)} : touche tous les muscles qui ${EXO[f.x].im ? "travaillent le plus" : "font le mouvement"}`, multi: true, choix: melange([...o, ...x], r).map(n => ({ v: n, x: M[n].nom })), bon: o, sem: { g: "exoTous", x: f.x } }; } },
  exoTient: { pour: ["exo"], bassin: f => !EXO[f.x].im && EXO[f.x].b.length >= 3 && quiTiennent(EXO[f.x]).length ? { bons: quiTiennent(EXO[f.x]), faux: EXO[f.x].b, min: 3 } : null,
    pose: (f, b, r) => { const n = un(b.bons, r); return { q: "Quel muscle tient la position, sans faire le mouvement ?", carte: { x: EXO[f.x].nom }, ...choixNoms(n, melange(b.faux, r).slice(0, 3), r), sem: { g: "exoTient", x: f.x } }; } },
  exoLequel: { pour: ["exo"], bassin: f => ({ faux: autresExos(f.x), min: 3 }),
    pose: (f, b, r) => ({ q: EXO[f.x].im ? "Dans quel exo ces muscles travaillent-ils le plus ?" : "Dans quel exo ces muscles font-ils le mouvement ?", dessin: { mode: "exo", x: f.x, seuls: true }, ...choixDe([f.x, ...prendre(b.faux, 3, k => (EXO[k].r === EXO[f.x].r ? 3 : 0) + (MEMBRE[EXO[k].r] === MEMBRE[EXO[f.x].r] ? 2 : 0), r)].map(k => ({ v: k, x: EXO[k].nom })), f.x, r), sem: { g: "exoLequel", x: f.x } }) },
  exoPlan: { pour: ["exoplan"], bassin: () => ({ faux: PLANS, min: 2 }), pose: f => ({ q: "Dans quel plan se fait surtout cet exo ?", carte: { x: EXO[f.x].nom }, choix: PLANS.map(p => ({ v: p, x: p, plan: p })), bon: EXO[f.x].plan, sem: { g: "exoPlan", x: f.x } }) },
  /* la mécanique : le geste est à l'écran, à lui de lire les articulations */
  exoMvt: { pour: ["exomvt"], bassin: f => EXO[f.x].me.c ? { bons: EXO[f.x].me.c, faux: EXO[f.x].me.f, min: 3 } : null,
    pose: (f, b, r) => { const x = EXO[f.x], c = un(b.bons, r); return { titre: nomExo(f.x), q: `${nomExo(f.x)} : quel mouvement fais-tu quand ${x.me.h} ?`, dessin: { geste: f.x }, ...choixMvt(c, prendre(b.faux, 3, k => (contraire(k) === c ? 5 : 0) + (b.bons.includes(contraire(k)) ? 2 : 0), r), r), sem: { g: "exoMvt", x: f.x } }; } },
  exoMvts: { pour: ["exomvt"], bassin: f => (EXO[f.x].me.c || []).length >= 2 ? { bons: EXO[f.x].me.c, faux: EXO[f.x].me.f, min: 3 } : null,
    pose: (f, b, r) => { const x = EXO[f.x], o = melange(b.bons, r).slice(0, 3), l = prendre(b.faux, 6 - o.length, k => b.bons.includes(contraire(k)) ? 2 : 0, r); if (o.length + l.length < 6) return null; return { titre: nomExo(f.x), q: `${nomExo(f.x)} : touche tous les mouvements que tu fais quand ${x.me.h}`, dessin: { geste: f.x }, multi: true, choix: melange([...o, ...l], r).map(k => ({ v: k, x: nomMvt(k) })), bon: o, sem: { g: "exoMvts", x: f.x } }; } },
  exoEmpeche: { pour: ["exomvt"], bassin: f => EXO[f.x].me.e ? { faux: EXO[f.x].me.f, min: 3 } : null,
    pose: (f, b, r) => { const x = EXO[f.x]; return { titre: nomExo(f.x), q: `${nomExo(f.x)} : quel mouvement ${leMuscle(x.me.w)} ${M[x.me.w].pl ? "empêchent-ils" : "empêche-t-il"} ?`, dessin: { geste: f.x }, ...choixMvt(x.me.e, prendre(b.faux, 3, k => contraire(k) === x.me.e ? 5 : 0, r), r), sem: { g: "exoEmpeche", x: f.x } }; } },
  exoForce: { pour: ["exoforce"], bassin: () => ({ faux: Object.keys(FORCES), min: 3 }),
    pose: (f, b, r) => { const x = EXO[f.x], bas = r() < .6, bon = x.im ? "fixe" : bas ? "long" : "court"; return { titre: nomExo(f.x), q: `${nomExo(f.x)} : ${queFait(x.me.w)}${x.im ? "" : ` quand ${bas ? x.me.b : x.me.h}`} ?`, dessin: { geste: f.x }, choix: melange(Object.keys(FORCES), r).map(k => ({ v: k, x: FORCES[k][0] })), bon, sem: { g: "exoForce", x: f.x } }; } },
  exoPoly: { pour: ["exopoly"], bassin: f => ({ faux: D.exos.filter(y => y.me.p === !EXO[f.x].me.p).map(y => y.id), min: 3 }),
    pose: (f, b, r) => ({ q: EXO[f.x].me.p ? "Lequel de ces exos est polyarticulaire ?" : "Lequel de ces exos est un exo d'isolation ?", ...choixDe([f.x, ...prendre(b.faux, 3, k => (EXO[k].r === EXO[f.x].r ? 3 : 0) + (MEMBRE[EXO[k].r] === MEMBRE[EXO[f.x].r] ? 2 : 0), r)].map(k => ({ v: k, x: EXO[k].nom })), f.x, r), sem: { g: "exoPoly", x: f.x } }) },
};
/* ---------- Les nerfs ---------- */
const nomLot = m => LOT[m].nom || M[m].nom, leLot = m => LOT[m].le || leMuscle(m), contracte = s => s.split(" et ").map(x => x.replace(/^les |^des /, "des ").replace(/^le /, "du ").replace(/^l'/, "de l'")).join(" et "), duLot = m => contracte(leLot(m)), duNerf = id => contracte(NERF[id].le);
const lignee = id => NERF[id].de ? [id, ...lignee(NERF[id].de)] : [id], parents = (a, b) => lignee(a).includes(b) || lignee(b).includes(a);   // le tibial est une branche du sciatique : jamais l'un contre l'autre
/* Un nerf n'est un mauvais choix que s'il ne commande sûrement pas ce muscle : ni lui, ni sa branche, ni celui d'où il vient, ni un nerf que certains livres citent. Les noms vagues (« rameaux », « petites branches ») ne servent jamais de piège. */
const pasSonNerf = (m, id) => id !== LOT[m].nf && !NERF[id].vague && ![LOT[m].nf, ...(LOT[m].aussi || [])].some(k => parents(k, id));
const autresNerfs = m => Object.keys(NERF).filter(k => pasSonNerf(m, k)), autresLots = id => Object.keys(LOT).map(Number).filter(m => !NERF[LOT[m].nf].vague && pasSonNerf(m, id)), seulsDe = id => NERF[id].lots.filter(l => !l.double && !l.part).map(l => l.m[0]);
const presNerf = (m, id) => Math.max(...NERF[id].lots.map(l => pres(m, l.m[0]))) + (NERF[id].fiche === NERF[LOT[m].nf].fiche ? 3 : 0), imageLots = l => ({ mode: "exo", l: l.flatMap(m => LOT[m].m), seuls: true });
const choixNerfs = (bon, l, r) => choixDe([bon, ...l].map(k => ({ v: k, x: NERF[k].nom })), bon, r), choixLots = (bon, l, r) => choixDe([bon, ...l].map(k => ({ v: k, x: nomLot(k) })), bon, r);
/* Les racines : C = cou, T = thorax, L = lombaires, S = sacrum. Deux groupes trop proches ne se font jamais face : les livres varient souvent d'un étage. */
const numRac = s => ({ C: 0, T: 8, L: 20, S: 25 })[s[0]] + +s.slice(1), racN = id => NERF[id].rac.map(numRac), racines = id => uniq(NERF[id].rac).join(" à "), ecartRac = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[a.length - 1] - b[b.length - 1]);
const autresRacines = id => uniq(Object.keys(NERF).filter(k => NERF[k].rac && ecartRac(racN(id), racN(k)) >= 2).map(racines));
const FORCES = { court: ["Il se raccourcit en forçant", "contraction concentrique"], long: ["Il s'allonge en freinant", "contraction excentrique"], fixe: ["Il force sans changer de longueur", "contraction isométrique"], rien: ["Il se relâche"] };
const LETTRES = "C = cou, T = thorax, L = bas du dos, S = sacrum.", plusieurs = m => LOT[m].le ? /^les | et /.test(LOT[m].le) : M[m].pl, listeLots = id => NERF[id].lots.map((l, i) => i ? min1(nomLot(l.m[0])) : nomLot(l.m[0])).join(", ");
const choixMvt = (bon, l, r) => choixDe([bon, ...l].map(k => ({ v: k, x: nomMvt(k) })), bon, r);
const gestesDe = x => x.me.d || x.me.c.map(c => min1(nomMvt(c))).join(", ");
/* La mécanique en quelques lignes, pour la carte et la fiche : [étiquette, texte] */
function mecaDe(x) {
  const m = x.me; if (x.im) return [["Rien ne bouge", `${maj(leMuscle(m.w))} empêche : ${min1(nomMvt(m.e))}.`]];
  const l = [[maj(m.h), `${maj(gestesDe(x))}.${m.d2 ? ` ${m.d2}.` : ""}${m.sd ? ` ${m.sd}.` : m.s ? ` Selon ta technique, aussi : ${m.s.map(c => min1(nomMvt(c))).join(", ")}.` : ""}`]];
  if (m.b) l.push([maj(m.b), "L'inverse. Les mêmes muscles freinent."]);
  if (m.p !== undefined) l.push(m.p ? ["Polyarticulaire", "Plusieurs articulations bougent."] : ["Isolation", "L'effort se fait sur une seule articulation."]);
  return l;
}
// Un muscle qui a la même action principale qu'un moteur de l'exo peut aider sans être cité : jamais en mauvais choix.
const memeRole = (k, x) => { const a = principale(k); return !!a && x.b.some(n => principale(n) && principale(n).c[0] === a.c[0]); };
/* Sûrement pas moteurs de l'exo : ni dans la liste du PDF, ni cités dans la fiche du muscle, ni même rôle qu'un moteur. */
/* Ceux qui guident l'omoplate bougent ou tiennent selon les livres : on ne demande pas. */
const quiTiennent = x => x.t.filter(k => !(x.g || []).includes(k));
const faitLeGeste = (k, x) => (x.me.mu || []).includes(k) || [...(x.me.c || []), ...(x.me.s || []), ...(x.me.n || []), ...(x.me.e ? [contraire(x.me.e)] : [])].filter(Boolean).some(c => fait(k, c) !== "non");   // il a l'action du geste, même en second : il peut aider
function pasMoteurs(x) { const cle = sansAccent(x.nom).split(" ").filter(w => w.length > 3); return D.muscles.map(m => m.n).filter(k => !x.b.includes(k) && !x.t.includes(k) && !(x.a || []).includes(k) && MEMBRE[M[k].r] === MEMBRE[M[x.b[0]].r] && !cle.some(w => sansAccent(M[k].exo).includes(w)) && !memeRole(k, x) && !faitLeGeste(k, x)); }
/* Un autre exo n'est un mauvais choix que si la moitié au moins des muscles montrés n'y travaille pas. */
const autresExos = id => { const x = EXO[id]; return D.exos.filter(y => y.id !== id && x.b.filter(n => !y.b.includes(n) && !y.t.includes(n) && !(y.a || []).includes(n) && !memeRole(n, y)).length * 2 >= x.b.length && !y.nom.includes(x.nom) && !x.nom.includes(y.nom)).map(y => y.id); };
/* Mécanique : les questions sur un exo, et les calculs. Des nombres ronds, à faire de tête. Aucun mauvais choix n'est égal au bon. */
const nomDur = x => (DUR[x].nom || EXO[x].nom).replace(" : ", ", "), demandeDur = (x, k) => `${nomDur(x)} : quand le bras de levier du poids est\u2011il le plus ${k} pour ${DUR[x].ou} ?`;   // tiret qui ne se coupe pas
const choixDur = (x, r, images) => ({ choix: melange([0, 1, 2], r).map(i => ({ v: i, x: DUR[x].d[i], ...(images ? { im: { pose: x, i: DUR[x].t[i] } } : {}) })) });
/* Un nombre et son unité restent sur la même ligne. */
const colle = s => s.replace(/(\d) (?=(N·m|N|kg|cm|m|newtons?|fois)(?![\wÀ-ÿ]))/g, "$1\u00a0").replace(/ ([×÷]) /g, "\u00a0$1\u00a0"); for (const x of D.meca.notions) x.fait = colle(x.fait); for (const x of D.meca.calculs) x.ex = colle(x.ex); for (const x of D.sante.notions) x.fait = x.fait.replace(/le (15|112|3114)(?!\d)/g, "le\u00a0$1");
const nb = x => String(+x.toFixed(2)).replace(".", ",");
const choixNb = (bon, faux, unite, r) => ({ choix: melange([bon, ...uniq(faux.map(x => +x.toFixed(2))).filter(x => x > 0 && x !== bon).slice(0, 3)], r).map(v => ({ v, x: `${nb(v)} ${unite}` })), bon });
const DIX = [40, 50, 60, 80, 100, 120, 150, 200], BALANCES = DIX.flatMap(F => [2, 3, 4, 6, 8].flatMap(a => [2, 3, 4, 6, 8].filter(b => b !== a && F * a % (b * 10) === 0).map(b => [F, a, b]))), BICEPS = [20, 40, 50, 60, 80, 100].flatMap(F => [20, 24, 30].flatMap(D => [3, 4, 5].filter(m => D % m === 0).map(m => [F, D, m])));
const CALC = {
  moment: (r, inv) => { const F = un(DIX, r), d = un([2, 3, 4, 5, 6], r) / 10, M = +(F * d).toFixed(0), dit = `${F} × ${nb(d)} = ${M} N·m.`, sem = { g: "calc", ca: "moment", F, d, M, inv, dit: inv ? `${M} ÷ ${nb(d)} = ${F} N.` : dit };
    return inv ? { q: "Quel est le poids de la charge ?", phrase: `Moment : ${M} N·m\nBras de levier : ${nb(d)} m`, ...choixNb(F, [M, F * 2, F / 2, F * 10], "N", r), sem } : { q: "Quel est le moment de force ?", phrase: `Charge : ${F} N\nBras de levier : ${nb(d)} m`, ...choixNb(M, [M * 10, M * 2, M / 2, F], "N·m", r), sem }; },
  equilibre: (r, inv) => { const [F, a, b] = un(BALANCES, r), P = F * a / b, sem = { g: "calc", ca: "equilibre", F, a: a / 10, b: b / 10, P, inv, dit: `${F} × ${nb(a / 10)} = ${nb(P)} × ${nb(b / 10)}. Les deux côtés sont égaux.` };
    return inv ? { q: "Quel bras de levier faut-il à droite pour l'équilibre ?", phrase: `À gauche : ${F} N, bras de levier ${nb(a / 10)} m\nÀ droite : ${nb(P)} N\nSans compter le poids de la planche`, ...choixNb(b / 10, [a / 10, b / 20, b / 5, (a + b) / 10], "m", r), sem } : { q: "Quelle force faut-il à droite pour l'équilibre ?", phrase: `À gauche : ${F} N, bras de levier ${nb(a / 10)} m\nÀ droite : bras de levier ${nb(b / 10)} m\nSans compter le poids de la planche`, ...choixNb(P, [F, P * 2, P / 2, F + P], "N", r), sem }; },
  muscle: (r, inv) => { const [F, D, m] = un(BICEPS, r), T = F * D / m, sem = { g: "calc", ca: "muscle", F, D, m, T, inv, dit: inv ? `${T} × ${m} ÷ ${D} = ${F} N.` : `${F} × ${D} ÷ ${m} = ${T} N.` };
    return inv ? { q: "Quel est le poids de la charge ?", phrase: `Muscle : ${T} N, bras de levier ${m} cm\nCharge : bras de levier ${D} cm\nSans compter le poids du bras`, ...choixNb(F, [T, F * 2, F / 2, T / 2], "N", r), sem } : { q: "Avec quelle force le muscle doit-il tirer pour tenir la charge ?", phrase: `Charge : ${F} N, bras de levier ${D} cm\nMuscle : bras de levier ${m} cm\nSans compter le poids du bras`, ...choixNb(T, [F, T * 2, T / 2, T + F], "N", r), sem }; },
};
const calcul = (ca, r, inv) => { const q = CALC[ca](r, inv); q.phrase = colle(q.phrase); q.sem.dit = colle(q.sem.dit); for (const c of q.choix) c.x = colle(c.x); return q; };
const FIG_SANTE = { articulation: "Quelle blessure est montrée en violet ?", guerison: "Quelle étape de la guérison est en violet ?" };
const autresPhy = id => NOTIONS.filter(x => moduleDe(x) === moduleDe(PHY[id]) && x.id !== id && x.dit && !x.a_verifier && !(x.jamais || []).includes(id) && !(PHY[id].jamais || []).includes(x.id)).map(x => x.id);
const choixPhy = (f, b, r, champ) => ({ ...choixDe([f.ph, ...prendre(b.faux, 3, k => PHY[k].chap === PHY[f.ph].chap ? 6 : 0, r)].map(k => ({ v: k, x: PHY[k][champ] })), f.ph, r), sem: { g: "phy", ph: f.ph } });
const imageArt = id => ({ mode: "point", os: id });
const autresTrajets = id => autresArts(id).filter(k => ART[k].de && ART[k].a && (ART[k].de !== ART[id].de || ART[k].a !== ART[id].a) && (ART[k].de !== ART[id].a || ART[k].a !== ART[id].de));
const poseArt = (f, b, r, o) => ({ ...o, ...choixDe([f.a, ...prendre(b.faux, 3, k => presArts(f.a, k), r)].map(k => ({ v: k, x: ART[k].nom })), f.a, r), sem: { g: "art", a: f.a } });
const TOUS_MOTS = D.unite0.flatMap(c => c.mots.map((_, i) => ({ c: c.id, i })));
const NON_ENSEMBLE = [["reste.0", "pointes.1"], ["attaches.0", "reste.1"], ["attaches.1", "reste.1"], ["attaches.0", "distance.0"], ["attaches.1", "distance.1"]];   // « une bosse d'os » et « la bosse du coude » se recoupent
function motsFaux(f) { const moi = `${f.c}.${f.i}`, fam = c => U0[c].lot; return TOUS_MOTS.filter(x => !(x.c === f.c && x.i === f.i) && fam(x.c) === fam(f.c) && !NON_ENSEMBLE.some(p => p.includes(moi) && p.includes(`${x.c}.${x.i}`))); }
function choixMots(f, b, r, champ) { return choixDe([{ c: f.c, i: f.i }, ...prendre(b.faux, 3, x => (x.c === f.c ? 6 : 0), r)].map(x => ({ v: `${x.c}.${x.i}`, x: maj(U0[x.c].mots[x.i][champ]) })), `${f.c}.${f.i}`, r); }
const choixDe = (l, bon, r) => ({ choix: melange(l, r), bon });
const choixNoms = (n, l, r) => choixDe([n, ...l].map(k => ({ v: k, x: M[k].nom })), n, r);

/* Les mots à écrire hors muscles : os, ligaments, physiologie, vocabulaire. L'appli donne toujours les premières lettres : un seul mot peut aller. */
const nomMot = f => f.k === "os" ? OS[f.o].nom : f.k === "lig" ? ART[f.a].nom : f.k === "phy" ? PHY[f.ph].nom : U0[f.c].mots[f.i][0];
const ditMot = f => f.k === "os" ? OS[f.o].fait : f.k === "lig" ? ART[f.a].fait : f.k === "phy" ? PHY[f.ph].dit : U0[f.c].mots[f.i][1];
const cleMot = f => f.k === "mot" ? `${f.c}.${f.i}` : f.o || f.a || f.ph;
const sansPar = s => s.replace(/\s*\(.*?\)/g, "").split(",")[0].trim(), PETITS = /^(de|du|des|la|le|les|l|d|ou|et|en|à|au|aux)$/i;
/* 2 : la première lettre de chaque mot et le nombre de lettres. 1 : les premières lettres seulement. */
const indice = (nom, aide) => aide ? sansPar(nom).split(/([\s'-]+)/).map(w => !/[a-zà-ÿœ0-9]/i.test(w) || PETITS.test(w) ? w : w[0] + (aide > 1 ? "·".repeat(w.length - 1) : w.length > 1 ? "…" : "")).join("") : "";
/* Les voisins qui pourraient aussi coller à la question : ceux que les données interdisent de mettre face à face, et les repères presque au même endroit sur le dessin. */
const NOM_DE = { os: id => OS[id], lig: id => ART[id], phy: id => PHY[id] };
const jumeaux = f => { if (f.k === "mot") return NON_ENSEMBLE.filter(p => p.includes(cleMot(f))).flat().filter(x => x !== cleMot(f)).map(x => { const [c, i] = x.split("."); return U0[c].mots[i][0]; });
  const moi = NOM_DE[f.k](cleMot(f)), l = f.k === "os" ? D.os : f.k === "lig" ? D.arts : NOTIONS;
  return l.filter(x => x.id !== moi.id && ((moi.jamais || []).includes(x.id) || (x.jamais || []).includes(moi.id) || f.k === "os" && x.vue === moi.vue && x.points.some(p => moi.points.some(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < 8 * (moi.zoom || 175) / 175)))).map(x => x.nom); };
/* On l'écrit seulement si la question ne donne pas déjà le nom, et si un mot jumeau ne colle pas aux mêmes premières lettres. */
function ecrivable(f) {
  const nom = nomMot(f), tous = sansAccent(sansPar(nom)).split(" ").filter(w => w.length > 2), forts = tous.filter(w => !/^(ligament|ligaments|tendon|tendons|processus)$/.test(w)), dit = f.k === "os" ? "" : " " + sansAccent(ditMot(f));
  return !/\?/.test(nom) && (forts.length ? forts : tous).some(w => !dit.includes(" " + w.slice(0, 7))) && !jumeaux(f).some(x => indice(x, 1).toLowerCase() === indice(nom, 1).toLowerCase());
}
const typesPour = (f, palier = 1) => Object.keys(TYPES).filter(t => !TYPES[t].seul && TYPES[t].pour.includes(f.k) && (TYPES[t].palier || 1) <= palier);
/* Deux questions sont la même quand il lit les mêmes mots devant la même image, même si la réponse change. cles : celles déjà posées dans la séance. On ne la repose que s'il n'y a rien d'autre, et jamais avec neuve. */
const clesQ = q => q.relie ? q.relie.g.map(x => "relie " + q.relie.g.filter(y => y !== x).map(y => y.v).sort().join()) : [[q.q, q.carte && q.carte.x, q.phrase, q.trajet && q.trajet.join(" > "), q.dessin && (q.dessin.n ?? q.dessin.os ?? JSON.stringify(q.dessin))].join("|")];   // « Relie » : deux fois les deux mêmes muscles, c'est déjà la même
const deja = (cles, q) => !!cles && clesQ(q).some(k => cles.has(k)), retiens = (cles, q) => { for (const k of clesQ(q)) cles.add(k); return q; };
function poser(id, { r = Math.random, palier = 1, sauf = [], type, cles, neuve } = {}) {
  const f = FAITS[id]; let l = type ? [type] : melange(typesPour(f, palier), r), double = null;
  l = [...l.filter(t => !sauf.includes(t)), ...l.filter(t => sauf.includes(t))];
  for (const t of l) {
    const b = TYPES[t].bassin(f);
    if (!b || (b.min && b.faux.length < b.min)) continue;
    for (let i = 0; i < (t === "relie" && cles ? 4 : 1); i++) {   // « Relie » : avec d'autres muscles, c'est une autre question
      const q = TYPES[t].pose(f, b, r); if (!q) break;
      const x = { f: id, t, ...q }; if (!deja(cles, x)) return x;
      double = double || x;
    }
  }
  return neuve ? null : double;
}

/* ---------- La correction ---------- */
const autreSens = n => sensLibre(n) ? `${M[n].pl ? "Leur" : "Son"} origine change selon les livres.` : coursInverse(n) ? "Certains cours écrivent l'inverse. Les livres d'anatomie disent comme ici." : "";
const autreAttache = (n, k) => sensLibre(n) ? `${M[n].pl ? "Leur" : "Son"} autre attache` : k === "ins" ? `Et ${M[n].pl ? "leur" : "sa"} terminaison` : `Et ${M[n].pl ? "leur" : "son"} origine`;
function pourquoi(q, rep) {
  const f = FAITS[q.f], faux = rep !== undefined && rep !== q.bon; let t = "", autre = "";
  const dit = n => { const a = principale(n); return a ? `${maj(leMuscle(n))}, ${M[n].pl ? "eux" : "lui"}, ${faitPhrase(n, a.c[0])}.` : ""; };
  switch (q.sem.g) {
    case "muscle": { const a = principale(f.n); t = a ? `${maj(leMuscle(f.n))} ${faitPhrase(f.n, a.c[0])}.` : `${M[f.n].nom} : ${min1(M[f.n].act[0].t)}.`; if (faux && a && M[rep]) t = `C'était ${leMuscle(f.n)}. Toi, tu as pris ${leMuscle(rep)}.`; break; }
    case "mvt": case "fait": { const ou = parOu(f.n, f.code); if (q.t === "deduis") { t = ou ? `${maj(leMuscle(f.n))} ${ou}. Ses deux attaches se rapprochent : ${ilFait(f.n, f.code)}${auPlan(f.code)}.` : `Ses deux attaches se rapprochent. Du coup, ${leMuscle(f.n)} ${faitPhrase(f.n, f.code)}${auPlan(f.code)}.`; break; } t = `${ditAction(f.n, f.code)}${auPlan(f.code)}.`; if (faux && q.sem.g === "fait" && M[rep]) t += " " + dit(rep); break; }
    /* As-tu compris ? D'abord ce qu'il fait, puis l'inverse. Et pour un mauvais choix : pourquoi il est faux. */
    case "etire": case "sEtire": case "freine": { const c = q.sem.code, inv = inverse(c), j = JOINT[zoneDe(c)], pl = M[f.n].pl, lui = n => `${maj(leMuscle(n))}, ${M[n].pl ? "eux" : "lui"},`;
      t = `${ditAction(f.n, c)}. ${q.sem.g === "freine" ? `C'est l'inverse de la charge : ${pl ? "ils freinent" : "il freine"}.` : `Le mouvement inverse ${pl ? "les " : "l'"}étire.`}`;
      if (faux && q.sem.g === "etire") autre = fait(f.n, rep) === "oui" ? `${nomMvt(rep)} : c'est ce qu${pl ? "'ils font, ça les" : "'il fait, ça le"} raccourcit.` : D.mvt[rep] ? `${nomMvt(rep)} : ${pl ? "ils ne passent" : "il ne passe"} pas par ${JOINT[rep.split(".")[0]][2]}.` : "";
      else if (faux && M[rep]) autre = fait(rep, inv) === "oui" ? `${lui(rep)} ${faitPhrase(rep, inv)} : ${q.sem.g === "freine" ? M[rep].pl ? "ils aideraient la charge" : "il aiderait la charge" : M[rep].pl ? "ils se raccourcissent" : "il se raccourcit"}.` : j && j[2] ? `${maj(leMuscle(rep))} ne ${M[rep].pl ? "passent" : "passe"} pas par ${j[2]}.` : zoneDe(c) === "omoplate" ? `${maj(leMuscle(rep))} ne ${M[rep].pl ? "s'attachent" : "s'attache"} pas à l'omoplate.` : "";
      break; }
    case "position": { const [x, y] = DEUX_JOINTS[f.n], [a, b] = [D.mvt[x], D.mvt[y]], pl = M[f.n].pl, v = m => pl ? m.p : m.s, memes = a.s === b.s ? `${v(a)} ${a.c} et ${b.c}` : `${v(a)} ${a.c} et ${v(b)} ${b.c}`, etire = pl ? "ça les étire" : "ça l'étire", court = pl ? "ça les raccourcit" : "ça le raccourcit";
      t = `${maj(leMuscle(f.n))} ${memes}. ${q.sem.long ? `Pour ${pl ? "les" : "l'"}${pl ? " " : ""}étirer à fond, on fait l'inverse des deux.` : `${pl ? "Ils sont les plus courts quand ils font" : "Il est le plus court quand il fait"} les deux à la fois.`}`;
      if (faux) { const l = [x, y].map((c, k) => { const inv = k ? rep > 1 : rep % 2 === 1; return { inv, mot: EN_POSITION[inv ? opposee(c) : c] }; });   // rep : 0 les deux actions, 1 l'inverse de la 1re, 2 l'inverse de la 2e, 3 l'inverse des deux
        autre = l[0].inv === l[1].inv ? `Là, c'est l'inverse : ${pl ? "ils sont les plus" : "il est le plus"} ${l[0].inv ? "étiré" : "court"}${pl ? "s" : ""}.` : l.map(z => `${maj(z.mot)}, ${z.inv ? etire : court}.`).join(" "); }
      break; }
    case "vf": { const inv = contraire(q.sem.code);   // il fait le contraire ? c'est ça qu'on dit
      t = fait(f.n, q.sem.code) === "oui" ? `${parOu(f.n, q.sem.code) ? `Oui. ${ditAction(f.n, q.sem.code)}` : `Oui : ${leMuscle(f.n)} ${faitPhrase(f.n, q.sem.code)}`}${auPlan(q.sem.code)}.` : `Non : ${leMuscle(f.n)} ${faitPhrase(f.n, inv && fait(f.n, inv) === "oui" ? inv : f.code)}.`; break; }
    case "intrus": t = `${dit(q.bon)} Les trois autres${quiFont(f.code)}.`.trim(); break;
    case "planMvt": t = `${nomMvt(f.code)} : ${enPlan(planDe(f.code))}.`; break;
    case "attache": t = `${autreAttache(f.n, f.k)} : ${min1Lieu(texteAttache(f.n, f.k === "ins" ? "ter" : "ins"))}.`; autre = autreSens(f.n); break;
    case "tousQui": t = `Ici, ${q.bon.length} muscles${quiFont(q.sem.code)}${auPlan(q.sem.code)}.`; break;
    case "tousFait": t = `${maj(leMuscle(f.n))} ${M[f.n].pl ? "font" : "fait"} ${q.bon.length} de ces 6 mouvements.`; break;
    case "trajet": t = `Ce sont les deux attaches ${contracte(leMuscle(f.n))}.`; break;
    case "relie": t = `${M[f.n].nom} : ${min1Lieu(texteAttache(f.n, "ins"))} → ${min1Lieu(texteAttache(f.n, "ter"))}.`; autre = autreSens(f.n); break;
    case "os": case "osSur": t = `${OS[f.o].nom} : ${min1(OS[f.o].fait)}`; break;
    case "planCarte": { const c = U0[f.c]; t = f.k === "mot" ? `${c.mots[f.i][0]} : plan ${c.plan.toLowerCase()}, ${min1(c.texte.split(".")[0])}.` : `Plan ${c.plan.toLowerCase()} : ${min1(c.texte)}`; break; }
    case "mot": t = `${U0[f.c].mots[f.i][0]} : ${U0[f.c].mots[f.i][1]}.`; break;
    case "exo": t = `${nomExo(f.x)}. ${EXO[f.x].im ? "Rien ne bouge. Les muscles qui travaillent le plus" : "Les muscles qui font le mouvement"} : ${EXO[f.x].tb}.`; break;
    case "exoTous": case "exoLequel": t = `${nomExo(f.x)}. Les muscles qui ${EXO[f.x].im ? "travaillent le plus" : "font le mouvement"} : ${EXO[f.x].tb}.`; break;
    case "exoTient": t = `Les muscles qui tiennent : ${EXO[f.x].tt}. Les autres font le mouvement.`; break;
    case "art": { const a = ART[f.a]; t = q.t === "artOs" ? `${a.nom} : ${min1(a.entre)}.` : f.k === "ligtrajet" ? `${a.nom} : ${min1Lieu(a.de)} → ${min1Lieu(a.a)}.` : `${a.nom} : ${min1(a.fait)}`; break; }
    case "artForme": { const k = ART[f.a].forme; t = `${FORMES[k]} : ${FORME_DIT[k]}.`; break; }
    case "phy": t = `${PHY[f.ph].nom} : ${min1(PHY[f.ph].dit)}.`; break;
    case "phyq": t = PHY[f.ph].fait; break;
    case "dur": { const x = DUR[f.du]; t = `${x.tire} est alors au plus loin de ${x.ou}, mesuré à l'horizontale. Le moment est au maximum.`; break; }
    case "durMoins": { const x = DUR[f.du]; t = `${x.tire} est alors au plus près de ${x.ou}, mesuré à l'horizontale. Le moment est au minimum.`; break; }
    case "durLigne": t = `La ligne ${"ABC"[q.dessin.lignes.indexOf("h")]} : la distance à l'horizontale entre ${DUR[f.du].ou} et ${min1(DUR[f.du].tire)}.`; break;
    case "calc": t = q.sem.dit; break;
    case "nerf": case "nerfIntrus": case "nerfVu": case "nerfTous": { const x = NERF[f.nf], c = (m, id = LOT[m].nf) => `${maj(leLot(m))} ${plusieurs(m) ? "sont commandés" : "est commandé"} ${LOT[m].double ? "en partie " : ""}par ${NERF[id].le}.`;
      if (q.sem.g === "nerfVu") { const l = x.lots.map(l => min1(nomLot(l.m[0]))); t = `${x.nom} : ${(l.length > 5 ? [...l.slice(0, 4), `et ${l.length - 4} autres`] : l).join(", ").replace(", et ", " et ")}.`; } else if (q.sem.g === "nerfTous") t = `Ici, ${q.bon.length} muscles sont commandés par ${x.le}.${x.clair ? ` ${x.clair}` : ""}`; else if (q.sem.g === "nerfIntrus") t = `${c(q.bon)} Les trois autres sont commandés par ${x.le}.`; else t = c(f.m) + (faux && LOT[rep] ? ` ${c(rep)}` : x.clair ? ` ${x.clair}` : ""); break; }
    case "nerfRac": t = `${NERF[f.nf].nom} : ${racines(f.nf)}. ${LETTRES}`; break;
    case "exoPlan": t = `${EXO[f.x].nom} : surtout ${enPlan(EXO[f.x].plan)}.`; break;
    case "exoMvt": case "exoMvts": { const x = EXO[f.x]; t = `Quand ${x.me.h} : ${gestesDe(x)}.${x.me.b ? ` Quand ${x.me.b}, c'est l'inverse.` : ""}`; break; }
    case "exoEmpeche": { const x = EXO[f.x]; t = `Rien ne bouge. Sans ${leMuscle(x.me.w)}, le poids ferait : ${min1(nomMvt(x.me.e))}.`; break; }
    case "exoForce": { const x = EXO[f.x], m = maj(leMuscle(x.me.w)); t = q.bon === "fixe" ? `Rien ne bouge, mais il force : ${FORCES.fixe[1]}.` : q.bon === "long" ? `${m} s'allonge mais il force encore, pour freiner : ${FORCES.long[1]}.` : `${m} se raccourcit et fait le mouvement : ${FORCES.court[1]}.`; break; }
    case "exoPoly": t = EXO[f.x].me.p ? `${EXO[f.x].nom} : plusieurs articulations bougent en même temps.` : `${EXO[f.x].nom} : l'effort se fait sur une seule articulation.`; break;
  }
  return { t, autre };
}
const min1Lieu = s => /^(EIA|C\d|T\d|L\d|S\d)/.test(s) ? s : min1(s);
function bonneReponse(q) { if (q.sem.g === "muscle") return M[q.bon].nom; if (q.relie) return ""; if (q.ecrire) return q.sem.g === "trajet" ? M[q.bon].nom : nomMot(FAITS[q.f]); if (q.multi) return q.bon.map(n => q.choix.find(c => c.v === n).x).join(", "); const c = q.choix.find(c => c.v === q.bon); return c ? c.x : ""; }

/* Nom écrit : accents, majuscules et petites fautes acceptés, mais jamais le nom d'un autre muscle. */
function distance(a, b) { const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]); for (let j = 0; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) { d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1); }
  return d[a.length][b.length]; }
const propre = s => sansAccent(s.replace(/œ/g, "oe")).replace(/^(le|la|les|l|muscle|muscles) /, "").replace(/ /g, "");
const nomsDe = m => { const l = [m.nom, m.nom.replace(/\s*\(.*\)/, "")]; const a = /^anciens? (.+?)(,| :|$)/.exec(m.sous || ""); if (a) l.push(a[1]); if (/^(TFL|SCM ou SCOM)$/.test(m.sous || "")) l.push(...m.sous.split(" ou ")); return uniq(l.map(propre)); };
const NOMS = D.muscles.map(m => [m.n, nomsDe(m)]);
function nomJuste(n, saisie) {
  const s = propre(saisie); if (s.length < 3) return false;
  const best = l => Math.min(...l.map(x => distance(s, x)));
  const moi = NOMS.find(x => x[0] === n)[1], d = best(moi), long = Math.max(...moi.filter(x => distance(s, x) === d).map(x => x.length));
  if (d === 0) return true;
  return d <= Math.max(1, Math.floor(long / 5)) && NOMS.every(([k, l]) => k === n || best(l) > d);
}

/* La même chose pour les os, les ligaments, la physiologie et le vocabulaire. Le nom court et l'ancien nom passent aussi, s'ils ne désignent qu'une seule chose. */
const ANCIENS = { origine: ["insertion"], ulna: ["cubitus"], talus: ["astragale"], calcaneus: ["calcaneum"], "tubercule majeur": ["trochiter"], "tubercule mineur": ["trochin"], "fosse supra epineuse": ["fosse sus epineuse"], "fosse infra epineuse": ["fosse sous epineuse"], "tendon calcaneen": ["tendon d'achille", "achille"], "moelle epiniere": ["moelle spinale"] };
const ECRITS = (() => {
  const l = Object.values(FAITS).filter(f => ["os", "lig", "art", "phy", "mot"].includes(f.k)).map(f => { const nom = nomMot(f.k === "art" ? { ...f, k: "lig" } : f), court = sansPar(nom), par = (/\((.*?)\)/.exec(nom) || [])[1], s = [court, nom];
    if (f.k === "mot") s.push(...nom.split(/[,(]/).map(x => x.replace(")", ""))); else if (par) s.push(par);
    s.push(...(ANCIENS[sansAccent(court)] || []), ...(f.k === "phy" && PHY[f.ph].aussi || [])); const bref = [court.replace(/ (du |de la |de l'|des )\S+$/, ""), court.replace(/^(os|ligaments?|tendons?|processus|articulation) (?!du|de )/i, "")].filter(x => x !== court && propre(x).length > 4);
    return { id: f.id, s: uniq(s.map(propre)), bref: uniq(bref.map(propre)) }; });
  const pris = x => l.filter(y => y.s.includes(x) || y.bref.includes(x)).length; return l.map(x => [x.id, [...x.s, ...x.bref.filter(b => pris(b) === 1)]]);
})();
function motJuste(id, saisie) {
  const s = propre(saisie), moi = ECRITS.find(x => x[0] === id)[1]; if (moi.includes(s)) return true; if (s.length < 3) return false;
  const best = l => Math.min(...l.map(x => distance(s, x))), d = best(moi), long = Math.max(...moi.filter(x => distance(s, x) === d).map(x => x.length));
  return long > 4 && d <= Math.max(1, Math.floor(long / 6)) && ECRITS.every(([k, l]) => k === id || best(l) > d);
}
const ecritJuste = (q, saisie) => ["muscle", "trajet"].includes(q.sem.g) ? nomJuste(q.bon, saisie) : motJuste(q.f, saisie);

/* ---------- De plus en plus dur ----------
   À chaque rappel réussi, la question du même fait monte d'un cran. Raté : on redescend de 2 niveaux. Tout en bas, les choix restent sous les yeux.
   1 (J1) reconnaître, 2 (J3) dans l'autre sens, 3 (J5) relier ou écrire avec les lettres en points, 4 (J7) écrire avec les premières lettres, 5 (J14 et après) écrire sans aide. */
const ECHELLE = {
  nom: [["quiest"], ["touche"], ["ecris"], ["ecris"], ["ecris"]], act: [["quoi"], ["qui"], ["intrus", "deduis", "etire"], ["tousQui", "sEtire", "freine", "etire"], ["tousFait", "tousQui", "position", "freine", "sEtire"]], sec: [["vf", "quoi"], ["quoi"], ["qui", "intrus", "etire"], ["tousQui", "sEtire", "freine", "etire"], ["tousFait", "tousQui", "position", "freine", "sEtire"]],
  ins: [["ou"], ["trajet"], ["relie"], ["ecrisTrajet", "relie"], ["ecrisTrajet"]], ter: [["ou"], ["trajet"], ["relie"], ["ecrisTrajet", "relie"], ["ecrisTrajet"]],
  os: [["osQuoi"], ["osDit"], ["osSur", "ecrisMot"], ["ecrisMot"], ["ecrisMot"]], art: [["artQuoi", "artDit"], ["artDit"], ["artOs"], ["artOs"], ["artOs"]], artforme: [["artForme"]],
  lig: [["ligQuoi", "ligDit"], ["ligDit"], ["ecrisMot"], ["ecrisMot"], ["ecrisMot"]], ligtrajet: [["ligOu"], ["ligTrajet"], ["ligOu"], ["ligTrajet"], ["ligOu"]],
  phy: [["phyMot"], ["phyDit", "phyFig"], ["ecrisMot"], ["ecrisMot"], ["ecrisMot"]], phyq: [["phyQ"]], mot: [["motDef", "motPlan"], ["defMot"], ["ecrisMot"], ["ecrisMot"], ["ecrisMot"]], plan: [["planFig"], ["planDit"]],
  exo: [["exoQui"], ["exoTient", "exoLequel"], ["exoLequel", "exoTient"], ["exoTous"], ["exoTous"]], exoplan: [["exoPlan"]],
  dur: [["durPose"], ["durDit"], ["durLigne"], ["durMoins"], ["durMoins", "durLigne", "durDit"]], calc: [["calc"], ["calc"], ["calcInv"], ["calcInv"], ["calcInv", "calc"]],
  nerf: [["nerfQui"], ["nerfMuscle", "nerfVu"], ["nerfIntrus", "nerfVu"], ["nerfTous"], ["nerfTous", "nerfIntrus"]], nerfrac: [["nerfRac"], ["nerfRacQui"], ["nerfRac"], ["nerfRacQui"], ["nerfRac", "nerfRacQui"]],
  exomvt: [["exoMvt", "exoEmpeche"], ["exoMvt", "exoEmpeche"], ["exoMvts", "exoEmpeche"]], exoforce: [["exoForce"]], exopoly: [["exoPoly"]],
};
const NIVEAUX = 5, CHUTE = 2;
/* Le niveau visé règle combien on révise et à quel point c'est dur. Les jours des rappels (J1, J3, J5, J7) ne changent pas.
   rang : 1 l'essentiel, 2 les nerfs, la physio et la santé en détail, 3 aussi les racines des nerfs ; au-dessus de son rang, c'est en bonus.
   cran : niveaux en plus par rapport au rappel ; haut : niveau maximum ; ecrits : part de mots à taper, tape : au plus ; seuil : pour réussir un quiz ; rev : rappels par jour ; quiz : questions par quiz. */
const DURETES = {
  perso: { rang: 1, cran: 0, haut: 3, ecrits: .15, tape: 5, seuil: .7, rev: 25, quiz: 10, dit: "L'essentiel. Quiz courts et plus faciles." },
  bp: { rang: 1, cran: 0, haut: NIVEAUX, ecrits: .3, tape: 10, seuil: .8, rev: 40, quiz: 15, dit: "L'essentiel. Quiz de plus en plus durs." },
  staps: { rang: 2, cran: 1, haut: NIVEAUX, ecrits: .4, tape: 12, seuil: .85, rev: 50, quiz: 15, dit: "Nerfs, physio et santé en plus. Quiz durs." },
  sante: { rang: 3, cran: 2, haut: NIVEAUX, ecrits: .5, tape: 15, seuil: .9, rev: 60, quiz: 20, dit: "Tout, même les racines des nerfs. Très dur." },
};
const durete = e => DURETES[e.reglages.vise] || DURETES.bp;
/* Le niveau de la question. Raté la dernière fois : pas de cran en plus, on se remet d'aplomb d'abord. */
const niveauDe = (e, id) => { const x = e.faits[id] || {}, d = durete(e); return x.e ? Math.min(d.haut, x.e + (x.rate !== undefined && x.rate === x.vu ? 0 : d.cran)) : 0; };
/* La question la plus dure permise à ce niveau. ecrire = false : on tape déjà assez dans cette séance, on prend une question à toucher. */
function poserNiveau(id, niv, { r = Math.random, sauf = [], ecrire = true, cles, pense = false } = {}) {
  const l = ECHELLE[FAITS[id].k], haut = Math.min(l.length, Math.max(1, niv)), ordre = [...Array(haut).keys()].reverse().concat([...Array(l.length - haut).keys()].map(i => i + haut)), tous = ordre.flatMap(i => melange(l[i], r).map(t => [t, i + 1])), dur = ([t, n]) => TYPES[t].pense && n <= haut, essais = [...(pense ? tous.filter(dur) : []), ...tous.filter(x => !TYPES[x[0]].pense)];
  const aide = (q, n) => { if (q.ecrire) { const muscle = ["muscle", "trajet"].includes(q.sem.g), a = indice(muscle ? M[q.bon].nom : nomMot(FAITS[id]), Math.max(muscle ? 0 : 1, NIVEAUX - Math.max(3, Math.min(niv, NIVEAUX), n))); if (a) q.aide = a; } return q; };
  let double = null;
  for (const passe of [x => !sauf.includes(x), x => sauf.includes(x)]) for (const [t, n] of essais) { if (!passe(t) || !ecrire && t.startsWith("ecris")) continue;
    const q = poser(id, { r, type: t, cles }); if (!q) continue;
    if (!deja(cles, q)) return aide(q, n); double = double || [q, n]; }
  return double && aide(...double);
}
/* Une séance de rappels : chaque fait à son niveau, et une part de mots à taper selon le niveau visé (un tiers et 10 au plus en BPJEPS). Les mieux sus passent devant. */
function poserTous(e, ids, niv, { r, sauf = {}, part = durete(e).ecrits, cles = new Set() }) {
  const n = ids.map((id, i) => ({ id, i, niv: niv(id) })), penses = new Set(); let place = Math.min(durete(e).tape, Math.max(2, Math.round(ids.length * part)));
  for (const x of melange(n, r).sort((a, b) => b.niv - a.niv)) { const f = FAITS[x.id], peut = place > 0 && x.niv >= 3 && (f.k !== "nom" || !!e.cartes[`m${f.n}.2`] || part > .3), pense = x.niv >= 3 && (e.faits[x.id] || {}).e >= 2 && !!f.code && !penses.has(f.n) && (!compris(e, f.n) || r() < ENCORE);
    x.q = poserNiveau(x.id, x.niv, { r, ecrire: peut, sauf: sauf[x.id] || [], cles, pense }); if (x.q) { retiens(cles, x.q); (sauf[x.id] = sauf[x.id] || []).push(x.q.t); if (x.q.ecrire) place--; if (TYPES[x.q.t].pense) penses.add(f.n); } }
  return n.filter(x => x.q).map(x => ({ q: x.q, niv: x.niv }));
}

/* ---------- L'a-t-il compris ? ----------
   Retenu : il sait le redire au rappel J7. Compris : il sait s'en servir. Un muscle est compris quand il a réussi 2 questions où la réponse se déduit, 2 jours différents (au hasard : 1 chance sur 16). Une erreur, et on repart de zéro.
   Une seule de ces questions par muscle et par séance, à partir du niveau 3 et après le rappel du lendemain : on ne raisonne pas sur un fait qu'on ne sait pas encore. Une fois compris, elles reviennent moins souvent, pour vérifier.
   Ratée, elle ne fait pas oublier le fait et ne fait pas perdre le boss : on explique, on redemande le fait simplement, et on y revient dans 3 jours au plus tard.
   e.compris[n] = [combien de jours de suite, le dernier jour]. L'appli ne sait pas s'il saurait l'expliquer à quelqu'un : ça, seul un humain peut le vérifier. */
const COMPRIS = 2, ENCORE = .3, PENSE_BOSS = 2, BUTE = 3, plusTot = (e, id, jour) => { const r = e.faits[id]; if (r && r.du > jour + BUTE) r.du = jour + BUTE; }, compris = (e, n) => (((e.compris || {})[n] || [])[0] || 0) >= COMPRIS;
function noteCompris(e, n, juste, jour) { const c = e.compris = e.compris || {}, [k, vu] = c[n] || [0, -1], avant = compris(e, n); c[n] = juste ? [vu === jour ? k : k + 1, jour] : [0, jour]; return !avant && compris(e, n); }
/* Les muscles pour lesquels une telle question existe. Les autres (respirer, gainer, pencher) ne comptent pas. */
const PENSABLES = D.muscles.map(m => m.n).filter(n => Object.values(FAITS).some(f => f.n === n && f.code && Object.values(TYPES).some(T => { const b = T.pense && T.bassin(f); return b && b.faux.length >= b.min; })));

/* ---------- Les révisions ---------- */
/* Les rappels : J1, J3, J5, J7 après l'apprentissage, puis J14 et J28, puis 1, 2, 4 et 8 mois une fois l'examen passé. Ici, l'écart en jours entre deux rappels. */
const ECARTS = [1, 2, 2, 2, 7, 14], PREMIERS = 4, ECARTS_LONGS = [30, 60, 120, 240], MAX_REVISIONS = 40, FENETRE = 10;
const plafond = reste => reste > 0 ? Math.max(1, Math.floor(reste / 4)) : Infinity;
function ecart(etape, reste) { const l = reste > 0 ? ECARTS : [...ECARTS, ...ECARTS_LONGS]; return Math.min(l[Math.min(etape, l.length) - 1], plafond(reste)); }
/* r = { e: niveau (une réussite prévue = +1, un raté = -2), du: jour prévu, vu: dernier jour, ok, ko, rate: dernier jour raté } */
function noter(r, juste, jour, reste) {
  r = r ? { ...r } : { e: 0, ok: 0, ko: 0 };
  const neuf = r.vu === undefined, deja = r.vu === jour;
  if (!juste) { if (r.rate !== jour) r.e = Math.max(0, Math.min(r.e, NIVEAUX) - CHUTE); r.du = jour + 1; r.ko++; r.rate = jour; }   // raté : 2 niveaux de moins, et on revoit demain
  else {
    r.ok++;
    if (r.rate === jour) r.du = jour + 1;                         // raté aujourd'hui : on revoit demain, quoi qu'il arrive
    else if (neuf || (r.e === 0 && !deja)) { r.e = 1; r.du = jour + 1; }
    else if (!deja) { if (r.du <= jour) r.e = Math.max(r.e, Math.min(r.e + 1, ECARTS.length + (reste > 0 ? 0 : ECARTS_LONGS.length))); r.du = jour + ecart(r.e, reste); }
  }
  r.vu = jour; return r;
}
// Les faits ★ : paliers 1 et 2 des muscles ★ (ou mis au programme), les os, les plans. Pas les actions secondaires ni les exos.
const HORS_ETOILE = ["phy", "phyq", "dur", "calc", "sec", "exo", "exoplan", "exomvt", "exoforce", "exopoly", "lig", "ligtrajet", "nerf", "nerfrac"];
const estEtoile = (e, f) => !HORS_ETOILE.includes(f.k) && (!f.n || !!M[f.n].e || (e.programme || []).includes(f.n));
const resteJours = (e, jour) => jourISO(e.reglages.examen) - jour;
/* Ce qui revient dans les révisions du jour : le corps pour tous, les nerfs, la mécanique, la physio et la santé en plus quand ils sont au programme. */
const EN_PLUS = ["nerfs", "meca", "physio", "sante"], enPlus = s => s === "nerfs" || s === "meca" || s.startsWith("p-") || deSante(s);   // thèmes ; matières des fiches
const suivi = (e, id, attend = enBase(e)) => (duCorps(id) || durete(e).rang >= 2 && !!FAITS[id] && EN_PLUS.includes(FAITS[id].r) && demande(e, id)) && (deBase(id) || !attend);
/* ---------- Ta priorité ----------
   « Os et muscles » : le chemin, les rappels du jour, l'examen blanc et « Où tu en es » ne parlent plus que des os, et du nom, de l'action, de l'origine et de la terminaison des muscles (plus les mots qu'il faut pour les lire).
   Finie quand il a vu les os et les muscles ★ de l'examen (BPJEPS, ou pour soi), ou tous les muscles (licence, master, santé).
   Les articulations, les ligaments, les exos, les nerfs, la mécanique, la physio et la santé attendent, et restent ouverts dans « Réviser » et « Lire ». Rien n'est perdu : ils reviennent tout seuls quand elle est finie, les articulations en premier (elles sont à l'examen), ou dès qu'il change d'avis.
   e.reglages.prio : "base", "tout", ou rien tant qu'on ne lui a pas demandé (pareil que "tout"). */
const BASE = ["os", "nom", "act", "ins", "ter", "sec", "mot", "plan"], deBase = id => BASE.includes((FAITS[id] || {}).k), carteBase = c => deBase(c.faits[0]), CARTES_BASE = Object.values(CARTES).filter(carteBase);
const auBase = (e, c) => !c.n || durete(e).rang >= 2 || c.t !== "secondaires" && (!!M[c.n].e || (e.programme || []).includes(c.n));
const prio = e => e.reglages.prio === "base", enBase = e => prio(e) && CARTES_BASE.some(c => !e.cartes[c.id] && auBase(e, c));   // enBase : elle n'est pas encore finie, le reste attend
const duJour = (e, id, attend = enBase(e)) => duCorps(id) && (deBase(id) || !attend);
/* Combien de rappels aujourd'hui. Les 10 derniers jours : 40 au moins, pour que tout repasse. Une séance n'en a jamais plus de 40. */
const revMax = (e, jour) => { const reste = resteJours(e, jour), n = durete(e).rev; return reste > 0 && reste <= FENETRE ? Math.max(MAX_REVISIONS, n) : n; };
/* ---------- L'ordre d'une séance de rappels ----------
   2 janv. 2027 : « Continuer » doit suivre un ordre. Avant, on sautait d'un os à un mot, puis à un muscle, à chaque question.
   Maintenant : les mots, puis une partie du corps après l'autre, dans l'ordre du chemin. Dans chaque partie, toujours pareil : les os, les noms, où ils s'attachent, ce qu'ils font.
   Dans un bloc, c'est mélangé exprès : reconnaître un muscle au milieu de ceux qui lui ressemblent, c'est ce qui le fait retenir (METHODES.md). */
const SUITE = ["unite0", ...REGIONS.map(x => x[0]), "exosplus", "nerfs", "meca", "physio", "sante"], rangPartie = id => SUITE.indexOf(FAITS[id].r);
const GENRE = { mot: 0, plan: 0, os: 1, art: 2, artforme: 2, nom: 3, ins: 4, ter: 4, act: 5, sec: 5, lig: 6, ligtrajet: 6 }, DIT_GENRE = ["", "les os", "les articulations", "les noms", "où ils s'attachent", "ce qu'ils font", "les ligaments", "les exos"];
const A_PART_DIT = { exosplus: "Exos", nerfs: "Nerfs", meca: "Mécanique", physio: "Physiologie", sante: "Santé" }, rangBloc = id => rangPartie(id) * 10 + (rangPartie(id) > REGIONS.length || !rangPartie(id) ? 0 : GENRE[FAITS[id].k] ?? 7);
/* Le mot écrit au-dessus de la question : où on en est. Ce qui est avant le point ne change qu'avec la partie. */
const motBloc = id => { const f = FAITS[id], g = GENRE[f.k] ?? 7; return f.r === "unite0" ? NOM_REGION.unite0 : A_PART_DIT[f.r] || `${NOM_REGION[f.r]} · ${DIT_GENRE[g]}`; };
/* Les parties du corps d'une séance de rappels, dans l'ordre où elles passent : « les mots », « le genou »… En court : ça se lit sur le bouton. */
const DIT_PARTIE = { unite0: "les mots", genou: "le genou", hanche: "la hanche", "cheville-pied": "la cheville", tronc: "le tronc", epaule: "l'épaule", coude: "le coude", "poignet-main": "la main", "tete-cou": "le cou", exosplus: "les exos", nerfs: "les nerfs", meca: "la mécanique", physio: "la physio", sante: "la santé" };
const partiesDe = ids => uniq(ids.map(rangPartie)).sort((a, b) => a - b).map(k => DIT_PARTIE[SUITE[k]]);
/* Des rappels commencés avant le 2 janv. 2027 étaient dans le désordre : on range ce qui reste à faire, une seule fois. */
function remetEnOrdre(e, r = Math.random) {
  const s = e.seance; if (!s || !["revisions", "zone", "libre"].includes(s.type) || !s.items.some(i => i.t === "q" && !i.mot)) return false;
  const faits = s.items.filter(i => i.juste !== undefined || i.vue), reste = s.items.filter(i => !faits.includes(i)), q = reste.filter(i => i.t === "q");
  s.items = [...faits.map(i => ({ ...i, mot: "Déjà fait" })), ...enOrdre(q.filter(i => !i.reprise), r), ...q.filter(i => i.reprise).map(i => ({ ...i, mot: "On retente" })), ...reste.filter(i => i.t !== "q")]; s.i = faits.length; return true;
}
/* Plus de 40 rappels : deux séances, coupées entre deux parties du corps, au plus près du milieu. La plus en retard passe d'abord, sinon celle d'avant sur le chemin. */
function moitieDuJour(e, l, jour) {
  if (l.length <= MAX_REVISIONS) return l; const t = [...l].sort((a, b) => rangBloc(a) - rangBloc(b)), n = t.length, bas = n - MAX_REVISIONS, cout = i => Math.abs(i - n / 2) + (rangPartie(t[i]) !== rangPartie(t[i - 1]) ? 0 : rangBloc(t[i]) !== rangBloc(t[i - 1]) ? n / 8 : n / 4);
  let k = Math.ceil(n / 2); for (let i = Math.max(1, bas); i <= Math.min(n - 1, MAX_REVISIONS); i++) if (cout(i) < cout(k)) k = i;
  const retard = l => l.reduce((s, id) => s + Math.max(0, jour - e.faits[id].du), 0) / l.length, a = t.slice(0, k), b = t.slice(k); return retard(b) > retard(a) ? b : a;
}
function revisionsDues(e, jour, max = revMax(e, jour)) {
  const attend = enBase(e), reste = resteJours(e, jour), fait_ = (e.jours[jour] || {}).revisions || 0, place = Math.min(2 * MAX_REVISIONS, max - fait_);
  if (place <= 0) return [];
  const debut = jourISO(e.reglages.examen) - FENETRE, fin = reste > 0 && reste <= FENETRE;
  const l = Object.entries(e.faits).filter(([id, r]) => suivi(e, id, attend) && r.vu !== undefined && r.vu < jour).map(([id, r]) => {
    const oublie = fin && r.vu < debut && estEtoile(e, FAITS[id]);     // pas encore repassé dans les 10 derniers jours
    return { id, r, oublie, star: estEtoile(e, FAITS[id]) ? 1 : 0, ok: r.du <= jour || oublie };
  }).filter(x => x.ok);
  l.sort((a, b) => (b.oublie - a.oublie) || (fin && b.star - a.star) || (a.r.du - b.r.du) || (b.r.ko - a.r.ko) || (a.id < b.id ? -1 : 1));
  if (fin) return moitieDuJour(e, l.slice(0, place).map(x => x.id), jour);
  // Jour chargé : les rappels de la première semaine passent d'abord. Un quart des places reste aux plus anciens, pour qu'aucun n'attende trop.
  const choisit = (l, place) => { const semaine1 = l.filter(x => x.r.e < PREMIERS), anciens = l.filter(x => x.r.e >= PREMIERS), n = Math.min(anciens.length, Math.max(Math.ceil(place / 4), place - semaine1.length)); return [...semaine1.slice(0, place - n), ...anciens.slice(0, n)]; };
  // Les nerfs et la physio : un quart des places de la journée au plus (jamais plus de la moitié d'un coup), sauf s'il en reste. Le corps, c'est l'examen. revPlus : ceux déjà revus aujourd'hui, la journée se fait en plusieurs séances.
  const corps = l.filter(x => duCorps(x.id)), plus = l.filter(x => !duCorps(x.id)), part = Math.max(0, Math.ceil((fait_ + place) / 4) - ((e.jours[jour] || {}).revPlus || 0)), k = Math.min(plus.length, Math.max(Math.min(Math.ceil(place / 2), part), place - corps.length));
  return moitieDuJour(e, [...choisit(corps, place - k), ...choisit(plus, k)].map(x => x.id), jour);
}

/* ---------- Ce qu'il vise ----------
   Études : jusqu'où aller tout de suite. Licence, master ou santé : chaque région à fond (palier 3 compris) avant la suivante, tant que le temps le permet.
   Métier : par quoi commence le palier 3. Coach ou prépa : les exos. Sinon : les muscles qui restent. */
const VISES = { bp: "BPJEPS, CQP ou DEUST", staps: "Licence ou master STAPS", sante: "Kiné, ostéo, PASS ou LAS", perso: "Juste pour moi" };
const METIERS = { coach: "Coach sportif", prepa: "Préparateur physique", soin: "Kiné ou autre soignant", eps: "Prof d'EPS", autre: "Autre chose" };
const METIER_DE = { bp: "coach", staps: "prepa", sante: "soin", perso: "autre" };   // le métier par défaut : une question de moins à l'arrivée, et ça se change dans les réglages
const MAX_PAR_JOUR = 3, MARGE = 14;   // au-delà de 3, on repasse aux ★ d'abord ; 14 jours de marge avant l'examen, pour réviser
const aFond = (e, jour) => { const r = resteJours(e, jour); return ["staps", "sante"].includes(e.reglages.vise) && (r <= 0 || (r > MARGE && (resteCorps(e) + resteArts(e)) / (r - MARGE) <= MAX_PAR_JOUR)); };

/* ---------- Le parcours ---------- */
const cartesMuscles = (r, k, garde) => parPlace(D.muscles.filter(m => m.r === r && garde(m))).map(m => CARTES[`m${m.n}.${k}`]).filter(Boolean);
/* Toutes les étapes dans l'ordre. Un ensemble = ses os (p 0), puis ses muscles (p 2), un par un et en entier : où il est, où il s'attache, ce qu'il fait. Puis un boss sur tout l'ensemble. À la fin de la région, le reste (p 3).
   Avant le 2 janv. 2027, on voyait d'abord le nom et l'action de tous les muscles (p 1), puis les attaches de tous (p 2). On revenait trois fois sur le même muscle. Les vieilles séances portent encore ce p 1.
   examen : les muscles ★ d'abord, les autres à la fin. Sinon, un ensemble contient tous ses muscles, et le reste n'a plus que ce qu'ils font en plus.
   Priorité finie : les articulations de chaque région (arts), puis le reste.
   Une étape = { id, r, p, ens, cartes[] }. */
function etapes(e, { ouvertes = OUVERTES, palier3 = PALIER3, examen = true } = {}) {
  const star = m => m.e || (e.programme || []).includes(m.n), l = [], base = prio(e), apres = base && !enBase(e);   // priorité aux os et aux muscles : les articulations quittent les leçons d'os, et tout ce qui attendait passe à la fin
  const parEnsemble = r => ENSEMBLES.filter(x => x.r === r).flatMap(x => [
    { r, ens: x.id, p: 0, cartes: x.lecons.flat().map(id => CARTES["o." + id] || CARTES[id]).filter(c => c && (!base || carteBase(c))) },
    { r, ens: x.id, p: 2, quiz: true, cartes: x.m.filter(n => !examen || star(M[n])).flatMap(n => [1, 2].map(k => CARTES[`m${n}.${k}`])) }]);
  const p3 = r => { const reste = [...(examen ? parPlace(D.muscles.filter(m => m.r === r && !star(m))).flatMap(m => [1, 2].map(k => CARTES[`m${m.n}.${k}`])) : []), ...cartesMuscles(r, 3, () => true)], exos = D.exos.filter(x => x.r === r && !x.plus).map(x => CARTES["x." + x.id]), ligs = Object.values(CARTES).filter(c => c.t === "lig" && c.r === r);
    if (base) return { r, p: 3, quiz: true, cartes: [...reste, ...(!apres ? [] : e.reglages.metier === "soin" ? [...ligs, ...exos] : [...exos, ...ligs])] };
    return { r, p: 3, quiz: true, cartes: ["coach", "prepa"].includes(e.reglages.metier) ? [...exos, ...ligs, ...reste] : e.reglages.metier === "soin" ? [...ligs, ...reste, ...exos] : [...reste, ...exos, ...ligs] }; };
  const arts = r => ({ r, p: 0, arts: true, cartes: Object.values(CARTES).filter(c => c.t === "art" && c.r === r).map(c => ({ ...c, lot: undefined, groupe: undefined })) });
  l.push({ r: "unite0", p: 0, cartes: D.unite0.map(c => CARTES["u." + c.id]) });
  // une région commencée se finit d'abord : si l'ordre change dans une mise à jour, personne ne laisse une région au milieu
  const finie = x => !aFaire(e, x).length && (!x.quiz || battu(e, x)), garde = x => x.cartes.length && (x.p < 3 || palier3.includes(x.r));
  const R = REGIONS.map(x => x[0]).filter(r => ouvertes.includes(r)).map(r => { const debut = parEnsemble(r).map(nomme).filter(garde), fin = [p3(r)].map(nomme).filter(garde), tout = examen ? debut : [...debut, ...fin]; return { debut, fin, rang: tout.every(finie) ? 0 : tout.some(x => aFaire(e, x).length < x.cartes.length) ? 1 : 2 }; }).sort((a, b) => a.rang - b.rang);
  if (examen || apres) l.push(...R.flatMap(x => x.debut), ...(apres ? REGIONS.filter(x => ouvertes.includes(x[0])).map(x => arts(x[0])) : []), ...R.flatMap(x => x.fin)); else l.push(...R.flatMap(x => [...x.debut, ...x.fin]));
  return l.map(nomme);
}
const nomme = x => ({ ...x, id: `${x.r}.${x.p}${x.ens ? "." + x.ens : ""}` });
/* Le quiz d'une étape est réussi. Avant le 1er janv. 2027, il y avait un boss par région : celui qui l'a battu garde sa victoire sur tous les ensembles de la région. */
const battu = (e, x) => !!((e.quiz[x.id] || {}).ok || x.ens && x.p === 2 && (e.quiz[`${x.r}.2`] || {}).ok);
/* Le chemin qu'il suit vraiment aujourd'hui : à fond quand il en a le temps, sinon les muscles ★ d'abord. */
const parcours = (e, jour, opt) => etapes(e, { examen: resteJours(e, jour) > 0 && !aFond(e, jour), ...opt });
const PARTIES = ["les os", "les muscles", "les muscles", "le reste"], partieDe = x => !x.p && !x.ens && x.r !== "unite0" ? "les articulations" : PARTIES[x.p];
const nomEtape = x => x.ens ? ENS[x.ens].nom : NOM_REGION[x.r];
/* Ce que la prochaine leçon apprend, en clair : « les os, 1 sur 2 », « muscles 1 et 2 sur 4 ». */
function ditLecon(s) {
  const x = s.etape, c = s.cartes, g = genre(c[0]), suite = s.sur > 1 ? `, leçon ${s.num} sur ${s.sur}` : "";
  if (x.p === 2) { const n = uniq(x.cartes.map(c => c.n)), l = uniq(c.map(c => n.indexOf(c.n) + 1)); return c.every(c => c.t === "attaches") ? "où ils s'attachent" : `${l.length > 1 ? `muscles ${l.slice(0, -1).join(", ")} et ${l[l.length - 1]}` : n.length > 1 ? `muscle ${l[0]}` : "le muscle"}${n.length > 1 ? ` sur ${n.length}` : ""}`; }
  return x.r === "unite0" ? suite.slice(2) || "la leçon" : (x.ens ? "les os" : g === "muscle" ? "les autres muscles" : min1(DIT_CARTES[c[0].t])) + suite;
}
/* Une étape à partir de son identifiant : le bilan en a besoin après coup. */
const etapeDe = id => { const [r, p, ens] = String(id).split("."); return { id, r, p: +p, ens }; };
const nbNouveaux = c => c.length;
/* Coupe les cartes qui restent : 4 au plus, en parts égales. Os et unité 0 suivent leurs lots.
   Au palier 3 : d'abord les nouveaux muscles (2 par leçon, avec leurs attaches), puis les actions secondaires, puis les exos. */
const genre = c => c.t === "attaches" ? "muscle" : c.t;
function lot(cartes) {
  if (!cartes.length) return []; const g = c => c.groupe || c.lot; if (g(cartes[0])) return cartes.filter(c => g(c) === g(cartes[0]));
  const l = cartes.filter(c => genre(c) === genre(cartes[0])), blocs = Object.values(l.reduce((o, c) => { (o["_" + (c.n || c.id)] = o["_" + (c.n || c.id)] || []).push(c); return o; }, {}));
  return blocs.slice(0, Math.ceil(blocs.length / Math.ceil(l.length / 4))).flat();
}
function nbLecons(cartes) { let n = 0; while (cartes.length) { const l = lot(cartes); cartes = cartes.filter(c => !l.includes(c)); n++; } return n; }
const aFaire = (e, x) => x.cartes.filter(c => !e.cartes[c.id]);
/* Sauter ce qu'il maîtrise déjà : un quiz sur l'étape, sans leçon avant. Proposé tout seul si le test de départ
   de la région était sans faute, ou si l'étape d'avant a été sautée. Jamais pour le palier 3 : trop de choses pour un seul quiz. */
const sautable = (e, x) => !!x.ens && aFaire(e, x).length > 0 && !(e.sauts || {})[x.id] && !battu(e, x);
const sautAuto = (e, x) => sautable(e, x) && aFaire(e, x).length === x.cartes.length && e.test?.regions?.[x.r] === 1;
function prochaineEtape(e, jour, opt) {
  const reste = resteJours(e, jour), l = parcours(e, jour, opt);
  for (const x of l) {
    const c = aFaire(e, x);
    if (c.length) {
      const nouveaux = reste <= 3 && reste > 0;   // les 3 derniers jours : aucun nouveau muscle
      if (nouveaux) continue;
      if (sautAuto(e, x)) return { type: "saut", etape: x };
      return { type: "lecon", etape: x, cartes: lot(c), num: nbLecons(x.cartes) - nbLecons(c) + 1, sur: nbLecons(x.cartes) };
    }
    if (x.quiz && !battu(e, x)) { const f = ((e.quiz[x.id] || {}).rates || []).filter(id => deBase(id) || !enBase(e)); return f.length ? { type: "rattrapage", etape: x, faits: f } : { type: "quiz", etape: x }; }
  }
  return null;
}
/* Séances ★ restantes sur tout le parcours, régions pas encore ouvertes comprises */
function seancesRestantes(e) {
  let n = 0; const R = REGIONS.map(x => x[0]);
  for (const x of etapes(e, { ouvertes: R })) if (x.p < 3) n += nbLecons(aFaire(e, x)) + (x.quiz && !battu(e, x) ? 1 : 0);
  for (const r of R) if (!D.os.some(o => o.region === r)) n++;     // os pas encore saisis : on compte une leçon
  return n;
}
const restePalier3 = e => etapes(e).filter(x => x.p === 3).reduce((n, x) => n + nbLecons(aFaire(e, x)) + ((e.quiz[x.id] || {}).ok ? 0 : 1), 0);
/* Tout le corps, un ensemble après l'autre avec tous ses muscles, boss compris : ce qui lui reste quand il va à fond. */
const resteCorps = e => etapes(e, { examen: false }).reduce((n, x) => n + nbLecons(aFaire(e, x)) + (x.quiz && !battu(e, x) ? 1 : 0), 0);
/* Priorité pas encore finie : les articulations viennent juste après. On les compte dès le premier jour, sinon 8 leçons tombent d'un coup. */
const ARTS = REGIONS.map(([r]) => Object.values(CARTES).filter(c => c.t === "art" && c.r === r).map(c => c.id));
const resteArts = e => enBase(e) ? ARTS.reduce((n, l) => n + Math.ceil(l.filter(id => !e.cartes[id]).length / 4), 0) : 0;
/* Combien de leçons par jour, sans plafond : finir 14 jours avant l'examen, à 3 leçons par jour au plus. Si ça ne suffit pas : finir 3 jours avant, avec 15 % de place pour les quiz ratés.
   Avant le 1er janv. 2027, un examen dans 15 jours demandait 78 leçons le premier jour. */
const aTemps = (n, reste) => { const o = jours => Math.max(1, Math.ceil(n / Math.max(1, jours))), serre = o((reste - 3) * .85); return reste > MARGE ? Math.min(o(reste - MARGE), Math.max(MAX_PAR_JOUR, serre)) : serre; };
const MAX_OBJECTIF = 8, tropCourt = (e, jour) => { const r = resteJours(e, jour); return r > 3 && aTemps(seancesRestantes(e), r) > MAX_OBJECTIF; };   // au-delà de 8 par jour, personne ne suit : l'appli dit que c'est trop court
function objectif(e, jour) {
  const reste = resteJours(e, jour), fait_ = (e.jours[jour] || {}).seances || 0, etoiles = seancesRestantes(e), apres = resteArts(e);
  if (reste <= 3) return 1;   // examen passé, ou les 3 derniers jours : rien de nouveau
  const plus = restePlus(e, plusActifs(e, jour));
  if (aFond(e, jour)) { const corps = resteCorps(e), o = n => Math.max(1, Math.ceil((corps + apres + n + fait_) / (reste - MARGE))); return Math.max(o(0), Math.min(MAX_PAR_JOUR, o(plus))); }
  if (!etoiles) return Math.min(apres ? MAX_PAR_JOUR : 2, Math.max(1, Math.ceil((restePalier3(e) + apres + plus + fait_) / Math.max(1, reste - 3))));   // les ★ sont vus : place au palier 3, 2 par jour au plus (3 tant que sa priorité n'est pas finie)
  return Math.min(MAX_OBJECTIF, aTemps(etoiles + apres + fait_, reste));
}
// La ligne de l'accueil compte les muscles ★ déjà appris en leçon. La couleur du corps, elle, dit s'ils sont solides.
const musclesSus = e => { const l = D.muscles.filter(m => m.e || (e.programme || []).includes(m.n)); return [l.filter(m => e.cartes[`m${m.n}.1`]).length, l.length]; };

/* Couleur d'un muscle sur le corps : 0 = gris, 1 = pleine couleur. Pâlit quand la révision est en retard. */
function eclatFait(r, jour) { if (!r || !r.e) return 0; const base = [0, .4, .6, .8][r.e] ?? 1, retard = jour - r.du; return retard <= 1 ? base : base * Math.max(.3, 1 - (retard - 1) / 14); }
const eclat = (e, n, jour) => { const l = [...CARTES[`m${n}.1`].faits, ...CARTES[`m${n}.2`].faits]; const x = l.reduce((s, f) => s + eclatFait(e.faits[f], jour), 0) / l.length; return x ? .3 + .7 * x : 0; };
const regionFinie = (e, r, jour) => (jour === undefined ? etapes(e, { ouvertes: [r] }) : parcours(e, jour, { ouvertes: [r] })).filter(x => x.r === r && x.p < 3 && !x.arts).every(x => !aFaire(e, x).length && (!x.quiz || battu(e, x)));

/* ---------- L'examen blanc : un par semaine, à partir de la moitié du parcours ★, jamais la veille ---------- */
const TAILLE_EXAMEN = 30, faitsVus = e => { const attend = enBase(e); return Object.keys(e.faits).filter(id => duJour(e, id, attend) && e.faits[id].vu !== undefined); };
const moitie = e => seancesRestantes(e) * 2 <= seancesRestantes({ ...e, cartes: {}, quiz: {} });
function examenDu(e, jour) { if (!toutOuvert()) return false; const l = e.examens || [], d = l.length ? l[l.length - 1].jour : -Infinity; return resteJours(e, jour) >= 2 && jour - d >= 7 && faitsVus(e).length >= TAILLE_EXAMEN && moitie(e); }
// une région après l'autre pour qu'elles y soient toutes ; un même muscle ne revient que s'il n'y a plus rien d'autre
function faitsExamen(e, r) {
  const cle = id => { const f = FAITS[id]; return sujet(f); }, tas = {}, pris = new Set(), l = [];
  for (const id of melange(faitsVus(e), r)) (tas[FAITS[id].r] = tas[FAITS[id].r] || []).push(id);
  while (l.length < TAILLE_EXAMEN && Object.values(tas).some(t => t.length)) for (const z of melange(Object.keys(tas), r)) { const t = tas[z]; if (!t.length || l.length >= TAILLE_EXAMEN) continue; const i = Math.max(0, t.findIndex(id => !pris.has(cle(id)))), id = t.splice(i, 1)[0]; pris.add(cle(id)); l.push(id); }
  return l;
}

/* ---------- Composer une séance ---------- */
const TAILLE_QUIZ = 15, SEUIL = .8, seuil = e => durete(e).seuil;
const palierDe = f => ({ nom: 1, act: 1, ins: 2, ter: 2, sec: 3, exo: 3, exoplan: 3, exomvt: 3, exoforce: 3, exopoly: 3, lig: 3, ligtrajet: 3 }[f.k] || 1);
// évite deux questions de suite sur le même muscle quand c'est possible
function etale(l) { const s = [], reste = [...l]; const cle = q => { const f = FAITS[q.f]; return sujet(f); }; while (reste.length) { const p = s.length && cle(s[s.length - 1]); let i = reste.findIndex(q => cle(q) !== p); if (i < 0) i = 0; s.push(reste.splice(i, 1)[0]); } return s; }
/* Mélange un bloc : jamais le même muscle deux fois de suite, ni la même réponse, tant que c'est possible. La réponse la plus fréquente passe dès qu'elle peut, sinon elle se répète à la fin. avant : la question posée juste avant ce bloc. */
const reponse = q => q.sem.g === "vf" ? q.sem.code : q.multi || q.relie ? "" : String(q.bon);
function alterne(l, r, avant) {
  const reste = melange(l, r), s = [], fois = {}; for (const i of reste) { const k = reponse(i.q); fois[k] = (fois[k] || 0) + 1; }
  while (reste.length) { const p = s[s.length - 1] || avant; let m = 0, bas = Infinity;
    reste.forEach((i, k) => { const c = (p && sujet(FAITS[p.q.f]) === sujet(FAITS[i.q.f]) ? 200 : 0) + (p && reponse(i.q) && reponse(p.q) === reponse(i.q) ? 100 : 0) - fois[reponse(i.q)]; if (c < bas) { bas = c; m = k; } });
    const x = reste.splice(m, 1)[0]; fois[reponse(x.q)]--; s.push(x); }
  return s;
}
/* Ce qui nomme le muscle d'abord, ce qui le fait trouver ensuite : dans l'autre sens, une question donnerait la réponse de la suivante. */
const FAIT_TROUVER = ["trajet", "relie", "ecrisTrajet", "qui", "intrus", "tousQui"];
/* Chaque partie du corps finit par « as-tu compris ? » : d'abord redire, puis s'en servir. */
const pense = q => !!(TYPES[q.t] || {}).pense, rangQ = q => pense(q) ? rangPartie(q.f) * 10 + 8 : rangBloc(q.f), motQ = q => pense(q) ? `${NOM_REGION[FAITS[q.f].r]} · as-tu compris ?` : motBloc(q.f);
/* Range des questions dans l'ordre des rappels, et écrit au-dessus de chacune où on en est. */
function enOrdre(l, r) {
  const blocs = {}; for (const i of l) { const k = rangQ(i.q) * 2 + (FAIT_TROUVER.includes(i.q.t) ? 1 : 0); (blocs[k] = blocs[k] || []).push(i); }
  let avant; const suit = s => { avant = s[s.length - 1]; return s; };
  return Object.keys(blocs).map(Number).sort((a, b) => a - b).flatMap(k => {
    const b = blocs[k]; if (b[0].q.t !== "ou" || b[0].q.sem.g !== "attache") return suit(alterne(b, r, avant));
    return suit(melange(uniq(b.map(i => FAITS[i.q.f].n)), r).flatMap(n => b.filter(i => FAITS[i.q.f].n === n).sort((x, y) => FAITS[x.q.f].k < FAITS[y.q.f].k ? -1 : 1)));   // l'origine d'un muscle, puis sa terminaison
  }).map(i => ({ ...i, mot: motQ(i.q) }));
}
/* Origine et terminaison du même muscle à revoir le même jour : une seule question quand elle montre les deux bouts, et elle compte pour les deux. Au niveau du moins bien su. */
const DEUX_BOUTS = ["trajet", "relie", "ecrisTrajet"];
function paires(e, ids) { const s = new Set(ids), avec = {}; for (const id of ids) { const f = FAITS[id], t = `m${f.n}.ter`; if (f.k === "ins" && s.has(t) && Math.min(niveauDe(e, id), niveauDe(e, t)) >= 2) { avec[id] = t; s.delete(t); } } return { seuls: ids.filter(id => s.has(id)), avec }; }
/* Ce qu'il a déjà vu sur un sujet, le plus fragile d'abord. */
function anciens(e, jour, sauf, r, garde) {
  const attend = enBase(e), l = Object.entries(e.faits).filter(([id, x]) => x.vu !== undefined && !sauf.includes(id) && duJour(e, id, attend) && garde(id));
  return l.map(([id, x]) => [id, (x.du <= jour ? 4 : 0) + (x.e ? 0 : 3) - x.e + r() * 2]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
}
/* Le sujet d'une étape : tout l'ensemble, ses os et ses muscles. Sinon les mots du début, ou la partie du corps. */
const faitsEns = id => { const x = ENS[id]; return uniq([...x.lecons.flat().map(k => CARTES["o." + k] || CARTES[k]), ...x.m.flatMap(n => [CARTES[`m${n}.1`], CARTES[`m${n}.2`]])].flatMap(c => c ? c.faits : [])); };
const memeSujet = x => { if (!x.ens) return id => FAITS[id].r === x.r; const s = new Set(faitsEns(x.ens)); return id => s.has(id); };
// Écrire le nom : seulement quand le palier 2 du muscle a été vu
const palierVu = (e, id, p = 3) => FAITS[id].k === "nom" && !e.cartes[`m${FAITS[id].n}.2`] ? 1 : p;
/* Cherche d'abord : à partir de la 2e fois qu'on voit un fait, les choix restent cachés le temps de chercher de tête.
   Pas pour l'examen blanc ni quand les choix font partie de la question (vrai ou faux, intrus, plans). */
const A_CACHER = ["etire", "sEtire", "freine", "position", "quiest", "quoi", "qui", "ou", "trajet", "osQuoi", "osDit", "osSur", "motDef", "defMot", "exoQui", "exoLequel", "exoTient", "exoMvt", "exoEmpeche", "exoForce", "artQuoi", "artDit", "artOs", "ligQuoi", "ligDit", "ligOu", "ligTrajet", "phyMot", "phyDit", "phyFig", "nerfQui", "nerfMuscle", "nerfVu", "nerfRac", "nerfRacQui"];
function cacher(e, s) {
  if (["examen", "saut"].includes(s.type)) return s; const vus = new Set();
  for (const it of s.items) { if (it.t !== "q") continue; const f = it.q.f; if (it.niv === 0) { vus.add(f); continue; }   // oublié la dernière fois : on repart avec les choix sous les yeux
    if (!it.avant && !it.devine && (A_CACHER.includes(it.q.t) || s.passage && ["phyQ", "deduis"].includes(it.q.t) && OUVERTE(it.q)) && (s.passage || vus.has(f) || e.faits[f]?.vu !== undefined)) it.cache = true; if (!it.devine && !it.avant) vus.add(f); }
  return s;
}
/* Vide ton sac : écrire de tête tous les muscles déjà appris. Au boss : ceux de l'ensemble. Puis une fois par semaine avec les révisions : ceux de la région. */
const MIN_SAC = 3, appris = (e, reg) => D.muscles.filter(m => m.r === reg && e.cartes[`m${m.n}.1`]).map(m => m.n);
function sacDu(e, jour, regs) { return regs.filter(g => g !== "unite0" && appris(e, g).length >= MIN_SAC && jour - ((e.sacs || {})[g] ?? -Infinity) >= 7).sort((a, b) => ((e.sacs || {})[a] ?? -1) - ((e.sacs || {})[b] ?? -1))[0]; }
const sac = (e, reg, ens) => ({ t: "sac", r: reg, ...(ens ? { ens } : {}), liste: ens ? apprisEns(e, ens) : appris(e, reg), mots: [] }), apprisEns = (e, ens) => ENS[ens].m.filter(n => e.cartes[`m${n}.1`]);
// ce nom, c'est quel muscle de la région (ou de l'ensemble) ? null si aucun
function trouveMuscle(reg, saisie, ens) { return uniq([...(ens ? ENS[ens].m : []), ...D.muscles.filter(m => m.r === reg).map(m => m.n)]).find(n => nomJuste(n, saisie)) ?? null; }
/* Fin du sac : 5 points par nom. Un muscle oublié revient en révision dès demain. */
function finirSac(e, s, it, jour) {
  it.vue = 1; (e.sacs = e.sacs || {})[it.r] = jour; const gain = 5 * it.mots.filter(n => it.liste.includes(n)).length; s.points += gain; e.points += gain;
  const oublies = it.liste.filter(n => !it.mots.includes(n)); for (const n of oublies) { const x = e.faits[`m${n}.nom`]; if (x && x.vu !== undefined) x.du = Math.min(x.du, jour + 1); }
  return { gain, oublies };
}
/* Fais-le : le geste avec son corps, puis toucher le muscle. Pas le cou (on ne force pas dessus) ni le plancher pelvien. */
const gestePossible = f => f.k === "act" && f.n !== 16 && !f.code.startsWith("cou.") && planDe(f.code) !== "Soutien" && vuesDe(f.n).some(v => v.m.length >= 2);
/* Réviser une partie du corps, au choix : seulement ce qu'il a déjà appris dans cette région.
   D'abord ce qui est à revoir, puis ce qui est fragile, sans rester bloqué sur le même muscle. */
const MIN_ZONE = 5, TAILLE_ZONE = 15, vusDe = (e, reg) => faitsVus(e).filter(id => FAITS[id].r === reg), aRevoir = (e, id, jour) => e.faits[id].du <= jour && e.faits[id].vu < jour;
function zones(e, jour) { return ZONES.map(r => { const l = vusDe(e, r); return { r, nom: NOM_REGION[r], vus: l.length, ouvert: l.length >= MIN_ZONE, dus: l.filter(id => aRevoir(e, id, jour)).length }; }); }
function faitsZone(e, jour, reg, r = Math.random) {
  const cle = id => { const f = FAITS[id]; return sujet(f); }, fois = {}, l = [];
  const reste = vusDe(e, reg).map(id => { const x = e.faits[id]; return [id, (aRevoir(e, id, jour) ? 6 : 0) + (x.e ? 0 : 3) - Math.min(x.e, 5) - (x.vu === jour ? 5 : 0) + r() * 3]; });
  while (l.length < TAILLE_ZONE && reste.length) { let m = 0; const note = i => reste[i][1] - 2.5 * (fois[cle(reste[i][0])] || 0); for (let i = 1; i < reste.length; i++) if (note(i) > note(m)) m = i; const id = reste.splice(m, 1)[0][0]; fois[cle(id)] = (fois[cle(id)] || 0) + 1; l.push(id); }
  return l;
}
/* Six thèmes, ouverts dès le premier jour : les exos, les articulations, la physiologie, les nerfs, la mécanique, la santé. On apprend 3 nouvelles cartes au plus, on revoit celles d'avant. */
const THEMES = { exos: { nom: "Exos : quels muscles ?", t: ["exo"] }, arts: { nom: "Articulations et ligaments", t: ["art", "lig"] }, physio: { nom: "Physiologie", t: ["phy"] }, nerfs: { nom: "Nerfs", t: ["nerf"] }, meca: { nom: "Mécanique", t: ["meca"] }, sante: { nom: "Santé", t: ["sante"] } }, NEUVES = 3;
/* Les cartes de son niveau. S'il n'y en a aucune (les nerfs en BPJEPS), tout le lot est en bonus. */
const niveauCartes = (e, l) => { const a = l.filter(c => rangCarte(c) <= durete(e).rang); return a.length ? { l: a, bonus: false } : { l, bonus: true }; };
const cartesTheme = th => Object.values(CARTES).filter(c => THEMES[th].t.includes(c.t));
function themes(e, jour) { return Object.keys(THEMES).map(th => { const l = cartesTheme(th), f = l.flatMap(c => faitsPour(e, c)).filter(id => e.faits[id]?.vu !== undefined), n = niveauCartes(e, l); return { th, nom: THEMES[th].nom, bonus: n.bonus, sus: n.l.filter(c => e.cartes[c.id]).length, sur: n.l.length, dus: f.filter(id => aRevoir(e, id, jour)).length }; }); }
/* Les prochaines : d'abord les régions qu'il connaît le mieux, une seule région à la fois, articulations avant ligaments. */
function neuvesTheme(e, th) {
  const l = niveauCartes(e, cartesTheme(th).filter(c => !e.cartes[c.id])).l; if (!l.length) return [];   // son niveau d'abord, le bonus après
  if (th === "physio") return l.filter(c => PHY[c.ph].chap === PHY[l[0].ph].chap).slice(0, NEUVES);   // dans l'ordre des chapitres
  if (th === "meca" || th === "sante") { const f = FICHES.find(f => f.cartes.includes(l[0].id)); return l.filter(c => f.cartes.includes(c.id)).slice(0, NEUVES); }   // une fiche à la fois, dans l'ordre
  if (th === "nerfs") { const g = l.filter(c => NERF[c.nf].fiche === NERF[l[0].nf].fiche); let n = 0; return g.slice(0, NEUVES).filter((c, i) => (n += faitsPour(e, c).length) <= 10 || !i); }   // une fiche à la fois, et pas plus de 10 choses neuves
  if (l.every(c => c.r === "exosplus")) return l.filter(c => EXO[c.x].fam === EXO[l[0].x].fam).slice(0, NEUVES);   // les exos en plus viennent après ceux du cours, famille par famille
  const connu = r => { const m = D.muscles.filter(x => x.r === r && x.e); return m.filter(x => e.cartes[`m${x.n}.1`]).length / m.length; }, rang = r => REGIONS.findIndex(x => x[0] === r), type = l.some(c => c.t === "art") ? "art" : l[0].t;
  const r = uniq(l.filter(c => c.t === type && c.r !== "exosplus").map(c => c.r)).sort((a, b) => connu(b) - connu(a) || rang(a) - rang(b))[0]; return l.filter(c => c.t === type && c.r === r).slice(0, NEUVES);
}
/* Le livre : des fiches courtes à lire, par matière, puis « Teste-toi » sur la fiche. Tout est ouvert dès le premier jour.
   Une fiche = { id, s: matière, titre, cartes[] }. Rien n'est écrit ici : tout vient des données déjà vérifiées. */
const GENRES = [["Les os et les repères", c => c.t === "os"], ["Les articulations", c => c.t === "art"], ["Ligaments, tendons et autres", c => c.t === "lig"]];
const EXOS_PAR = [["Exos : cuisses et genoux", ["genou"]], ["Exos : fessiers et hanches", ["hanche"]], ["Exos : mollets et ventre", ["cheville-pied", "tronc"]], ["Exos : épaules, dos et bras", ["epaule", "coude"]]];
const FICHES = [], MATIERES = [];
{ const C = Object.values(CARTES), pose = (s, titre, cartes, o = {}) => { if (cartes.length) FICHES.push({ id: `${s}.${FICHES.filter(f => f.s === s).length + 1}`, s, titre, cartes: cartes.map(c => c.id), ...o }); };
  MATIERES.push({ id: "unite0", nom: NOM_REGION.unite0, g: "Anatomie" }, ...REGIONS.map(([id, nom]) => ({ id, nom, g: "Anatomie" })), { id: "exos", nom: "Exos", g: "Exos" }, { id: "nerfs", nom: "Nerfs", g: "Nerfs" }, { id: "meca", nom: "Mécanique", g: "Mécanique" }, ...D.physio.chapitres.map(c => ({ id: "p-" + c.id, nom: c.nom, g: "Physiologie" })), ...D.sante.chapitres.map(c => ({ id: c.id, nom: c.nom, g: "Santé" })));
  [["Les 3 plans du corps", 1], ["Dire où c'est", 2], ["Les bosses et les creux des os", 3]].forEach(([nom, lot]) => pose("unite0", nom, C.filter(c => c.t === "unite0" && c.lot === lot)));
  for (const [reg] of REGIONS) { for (const [nom, garde] of GENRES) pose(reg, nom, C.filter(c => c.r === reg && garde(c))); for (const g of uniq(D.muscles.filter(m => m.r === reg).map(m => m.g))) pose(reg, g, D.muscles.filter(m => m.r === reg && m.g === g).map(m => CARTES[`m${m.n}.1`]), { muscles: true }); }
  for (const [nom, l] of EXOS_PAR) pose("exos", nom, C.filter(c => c.t === "exo" && l.includes(c.r)));
  D.familles.forEach((nom, i) => pose("exos", nom, C.filter(c => c.t === "exo" && EXO[c.x].plus && EXO[c.x].fam === i)));
  D.nerfs.fiches.forEach((nom, i) => pose("nerfs", nom, C.filter(c => c.t === "nerf" && NERF[c.nf].fiche === i)));
  for (const f of D.meca.fiches) pose("meca", f.titre, f.cartes.map(x => CARTES["k." + x]).filter(Boolean), { fig: f.fig, rang: f.rang });
  for (const f of D.physio.fiches) pose("p-" + f.chap, f.titre, f.notions.map(x => CARTES["p." + x]).filter(Boolean), { fig: f.fig, rang: f.rang });
  for (const f of D.sante.fiches) pose(f.chap, f.titre, f.notions.map(x => CARTES["s." + x]).filter(Boolean), { fig: f.fig, rang: f.rang }); }
for (const f of FICHES) f.rang = f.s === "nerfs" ? 2 : f.rang || 1;
const FICHE = Object.fromEntries(FICHES.map(f => [f.id, f])), RANG = {}; for (const f of FICHES) for (const c of f.cartes) RANG[c] = f.rang;
const rangCarte = c => RANG[c.id] || 1, enBonus = (e, f) => f.rang > durete(e).rang;
/* Les faits d'une fiche. Pour un muscle : le nom, l'action, l'origine et la terminaison. */
const faitsFiche = f => uniq(f.cartes.flatMap(c => f.muscles ? [1, 2].flatMap(p => CARTES[`m${CARTES[c].n}.${p}`]?.faits || []) : faitsCarte(CARTES[c])));
const cleSource = (f, c) => f.muscles ? "m" + CARTES[c].n : c;
const sourcesDe = f => uniq(f.cartes.flatMap(c => D.refs[cleSource(f, c)] || [])).map(i => D.sources[i]);
/* Les pages du livre de référence, dans l'ordre. */
const pagesDe = f => uniq(f.cartes.map(c => D.pages[cleSource(f, c)]).filter(Boolean).flatMap(p => p.split(", ").map(Number))).sort((a, b) => a - b);
const TAILLE_FICHE = 10;
/* 10 questions. D'abord un fait par sujet, les plus fragiles devant. En physiologie et pour les nerfs, chaque fait passe au moins une fois : la fiche compte alors comme apprise. */
function choixFiche(e, f, jour, r) {
  const tous = faitsFiche(f).filter(id => demande(e, id)), phy = enPlus(f.s), n = phy ? Math.max(Math.min(TAILLE_FICHE, 2 * tous.length), tous.length) : Math.min(TAILLE_FICHE, 2 * tous.length), l = [], fois = {};
  while (l.length < n) { const reste = tous.filter(id => l.filter(x => x === id).length === Math.floor(l.length / tous.length)).map(id => { const x = e.faits[id]; return [id, (x?.vu !== undefined ? (aRevoir(e, id, jour) ? 3 : 0) - Math.min(x.e, 3) * .5 : duCorps(id) ? 1 : 3) - 4 * (fois[sujet(FAITS[id])] || 0) + (FAITS[id].k === "phyq" && passage(e, f.id) ? 5 : 0) + r() * 2]; }).sort((a, b) => b[1] - a[1]); const id = reste[0][0]; fois[sujet(FAITS[id])] = (fois[sujet(FAITS[id])] || 0) + 1; l.push(id); }
  return l;
}
/* La preuve qu'une fiche est acquise. Réussir juste après la lecture ne prouve rien : c'est encore frais.
   La fiche est apprise le jour où on la réussit (80 %). Puis 4 rappels, à J1, J3, J5 et J7, sans relire avant et avec les choix cachés. Les 4 réussis : elle est acquise.
   e.lues[fiche] = { n: réussites comptées, du: prochain passage, lu: dernier jour où la fiche a été ouverte, jour, justes, total: meilleur score }. Ensuite on espace : J14, puis 1 mois, puis 2 mois. */
const RAPPELS = [1, 3, 5, 7], PREUVES = 1 + RAPPELS.length, ATTENTE = [0, 1, 2, 2, 2, 7, 30, 60];
const passage = (e, id) => ((e.lues || {})[id] || {}).n || 0;
const acquise = (e, id) => passage(e, id) >= PREUVES;
const aProuver = (e, id, jour) => passage(e, id) > 0 && e.lues[id].du <= jour;
const fichesDues = (e, jour) => FICHES.filter(f => aProuver(e, f.id, jour) && (!enBase(e) || carteBase(CARTES[f.cartes[0]]))).sort((a, b) => e.lues[a.id].du - e.lues[b.id].du);
const lireFiche = (e, id, jour) => { const l = e.lues = e.lues || {}; l[id] = { ...(l[id] || { n: 0 }), lu: jour }; };
function noterFiche(e, s, jour) {
  const l = e.lues = e.lues || {}, a = l[s.fiche] || { n: 0 }, x = { ...a }, bon = s.justes / s.total >= seuil(e); let suite;
  if (x.total === undefined || s.justes / s.total >= x.justes / x.total) Object.assign(x, { jour, justes: s.justes, total: s.total });
  if (!a.n) { if (bon) { x.n = 1; x.du = jour + 1; suite = "frais"; } else suite = "relire"; }
  else if (a.du > jour) suite = "tot";                                                             // un entraînement en plus : rien à prouver, rien à perdre
  else if (!bon) { x.n = Math.max(1, Math.min(a.n, PREUVES) - 1); x.du = jour + 1; suite = "oublie"; }
  else if (a.lu === jour) { x.du = jour + 1; suite = "relue"; }
  else { x.n = Math.min(a.n + 1, ATTENTE.length - 1); x.du = jour + ATTENTE[x.n]; suite = x.n >= PREUVES ? "acquise" : "reste"; }
  l[s.fiche] = x; return suite;
}
const OUVERTE = q => q.t !== "phyQ" || !/^(Lequel|Laquelle|Quel est l'un|Comparé aux|Quel exemple|Que voit-on|Que se passe-t-il dans la plupart|Qu'est-ce qui n'a pas)/.test(q.q);   // ces questions-là n'ont pas de sens sans leurs choix
const aCote = s => !s.chemin && ["zone", "theme", "fiche", "flash"].includes(s.type);   // ces séances-là mettent la leçon en pause, elles ne la remplacent pas
function lancerFiche(e, id, jour, r = Math.random) {
  if (e.seance && e.seance.type === "fiche" && e.seance.fiche === id && e.seance.i < e.seance.items.length) return e.seance;
  if (e.seance && !aCote(e.seance)) e.pause = e.seance;
  return e.seance = composer(e, { type: "fiche", fiche: id }, jour, r);
}
/* Une séance gardée par une ancienne version peut parler d'un fait retiré depuis : on la jette, le reste ne bouge pas. */
/* Avant le 31 déc. 2026, un réglage laissait suivre la version du cours, parfois fausse. Maintenant il n'y en a qu'une : celle du livre.
   Ce qu'il avait appris dans l'autre, ou avant une correction, revient dès le lendemain, tout en bas de l'échelle. Une question déjà prête reprend les textes d'aujourd'hui (ou est refaite, si elle parle d'une action), et la séance continue. */
function uneVerite(e) {
  const refaire = id => { const x = e.faits[id]; if (x && x.vu !== undefined) { x.e = Math.min(x.e, 1); x.du = Math.min(x.du, x.vu + 1); } };
  if (e.reglages.version !== "livres") { e.reglages = { ...e.reglages, version: "livres" }; for (const m of D.muscles) for (const k of ["ins", "ter"]) if (m[k].cours) refaire(`m${m.n}.${k}`); }
  if ((e.corrige || 0) < D.corrige.v) { D.corrige.f.slice(e.corrige || 0).flat().forEach(refaire); e.corrige = D.corrige.v;   // les faits corrigés dans les données, vague par vague : une seule fois
    const parle = q => q && q.sem && FAITS[q.f] && /^(act|sec|mot)$/.test(FAITS[q.f].k), refait = q => parle(q) ? poser(q.f, { type: q.t }) || poser(q.f) || q : q;
    for (const s of [e.seance, e.pause]) for (const i of (s && Array.isArray(s.items) ? s.items : []).slice(s && s.i || 0)) if (i.q) i.q = refait(i.q);
    if (e.correction && Array.isArray(e.correction.l)) e.correction.l = e.correction.l.filter((x, k) => k < e.correction.i || !parle(x.q));
    if ((e.testEnCours || {}).enCours) e.testEnCours.enCours = { ...e.testEnCours.enCours, ...refait(e.testEnCours.enCours) }; }
  const items = s => (s && Array.isArray(s.items) ? s.items : []).map(i => i.q), corr = e.correction && Array.isArray(e.correction.l) ? e.correction.l.map(x => x.q) : [];
  for (const q of [...items(e.seance), ...items(e.pause), ...corr, (e.testEnCours || {}).enCours]) if (q && q.sem && FAITS[q.f] && FAITS[q.f].n) {
    const n = FAITS[q.f].n, deux = [texteAttache(n, "ins"), texteAttache(n, "ter")];
    if (q.sem.g === "attache") { for (const c of q.choix) { const [m, k] = c.v.split("."); c.x = texteAttache(m, k); } q.q = q.q.replace("l'insertion (origine)", "l'origine"); if (sensLibre(n)) q.q = `Où ${M[n].pl ? "s'attachent" : "s'attache"} ${ceMuscle(n)} ?`; }
    if (q.sem.g === "trajet") { q.trajet = deux; if (sensLibre(n)) q.mots = DEUX_ATTACHES; }
    if (q.trace) q.trace = deux;
    if (q.relie) { for (const x of q.relie.g) x.x = texteAttache(x.v, "ins"); for (const x of q.relie.d) x.x = texteAttache(x.v, "ter"); q.q = TITRE_RELIE; }
  }
  return e;
}
const seanceValide = s => !s || (Array.isArray(s.items) && (!["quiz", "saut", "rattrapage"].includes(s.type) || /^unite0|\.3$/.test(s.etape) || !!ENS[etapeDe(s.etape).ens]) && s.items.every(i => i.t === "q" ? !!i.q && !!FAITS[i.q.f] && !!TYPES[i.q.t] && i.q.sem : i.t === "fiche" ? !!CARTES[i.c] : i.t === "geste" ? !!FAITS[i.f] : i.t === "visite" ? !!ENS[i.e] : i.t === "sac" ? !i.ens || !!ENS[i.ens] : i.t === "flash" ? !!FLASHS[i.c] && !!s.f : true) && (s.type !== "fiche" || !!FICHE[s.fiche]));
function lancerTheme(e, th, jour, r = Math.random) {
  if (e.seance && e.seance.type === "theme" && e.seance.theme === th) return e.seance;
  if (e.seance && !aCote(e.seance)) e.pause = e.seance;
  return e.seance = composer(e, { type: "theme", theme: th }, jour, r);
}
/* La séance en cours (leçon, quiz…) est mise de côté, puis reprise après la révision. */
function lancerZone(e, reg, jour, r = Math.random) {
  if (e.seance && e.seance.type === "zone" && e.seance.zone === reg) return e.seance;
  if (e.seance && !aCote(e.seance)) e.pause = e.seance;
  return e.seance = composer(e, { type: "zone", zone: reg }, jour, r);
}
function fermer(e) { e.seance = e.pause || null; e.pause = null; }
/* Il choisit sa priorité. La séance en cours suit tout de suite : une leçon en plus est rendue, et dans les autres on retire ce qui attend. Ce qu'il a ouvert lui-même (une fiche, un thème) ne bouge pas. */
function prioriser(e, v) {
  e.reglages.prio = v; if (!enBase(e)) return e; ranger(e);
  const garde = i => i.t === "q" ? deBase(i.q.f) : i.t === "fiche" ? carteBase(CARTES[i.c]) : true;
  const trie = s => { if (!s || aCote(s)) return s; if (s.type === "theme") return null; const suite = s.items.slice(s.i).filter(garde); if (s.cartes) s.cartes = s.cartes.filter(c => carteBase(CARTES[c])); s.items = [...s.items.slice(0, s.i), ...suite];
    return s.type === "lecon" && !s.cartes.length || !s.total && !suite.some(i => i.t === "q" && i.juste === undefined) ? null : s; };
  if (e.seance && !aCote(e.seance)) { e.seance = trie(e.seance); if (!e.seance) fermer(e); } else e.pause = trie(e.pause); return e;
}
/* Une séance qui ne parle ni d'un os ni d'un muscle. */
const horsBase = s => s.type === "theme" || s.type === "fiche" && !carteBase(CARTES[FICHE[s.fiche].cartes[0]]);
/* Sa priorité passe devant : une fiche d'un autre sujet, ouverte à la main puis laissée en plan, ne garde pas le gros bouton. Ses réponses sont déjà comptées. */
function ranger(e) { if (!e.seance || !enBase(e) || !aCote(e.seance) || !horsBase(e.seance)) return false; fermer(e); return true; }
/* On la demande une seule fois, au moment où ça compte : quand la suite n'est ni un os ni un muscle. */
const demandePrio = (e, jour) => e.reglages.prio == null && !e.correction && (e.seance ? horsBase(e.seance) : (suivant(e, jour) || {}).type === "theme");
/* ---------- Les flashcards ----------
   Une carte = un fait déjà dans les données : l'image et la question d'un côté, la réponse de l'autre. Il cherche de tête, il la retourne, il dit s'il savait.
   Se juger soi-même trompe souvent (METHODES.md). Une flashcard fait donc passer les rappels J1, J3 et J5, jamais J7 : « Retenu » se gagne toujours avec une vraie question.
   Un paquet : d'abord ce qui est à revoir, puis 8 nouvelles au plus. L'os avant ses muscles, et un muscle à la fois : son nom, son action, son origine, sa terminaison. */
const FLASH = { tout: "Tout", os: "Os", nom: "Noms", act: "Action", bouts: "Origine et terminaison" }, PAQUET = 15, PAQUET_NEUVES = 8, PAQUET_MIN = 10, VUES_MAX = 5;
const FLASHS = {}, flashsDe = {}, RANG_FLASH = c => c.id.endsWith(".sec") ? 3 : ["nom", "act", "bouts"].indexOf(c.k);
for (const s of D.os) FLASHS["o." + s.id] = { id: "o." + s.id, k: "os", o: s.id, r: s.region, faits: ["o." + s.id] };
for (const m of D.muscles) { const n = m.n, pose = (bout, k, faits) => { if (faits.length) { const id = `m${n}.${bout}`; FLASHS[id] = { id, k, n, r: m.r, faits }; (flashsDe[n] = flashsDe[n] || []).push(id); } };
  pose("nom", "nom", [`m${n}.nom`]); pose("act", "act", [`m${n}.act`].filter(f => FAITS[f]));
  if (sensLibre(n)) pose("bouts", "bouts", [`m${n}.ins`, `m${n}.ter`]); else for (const k of ["ins", "ter"]) pose(k, "bouts", [`m${n}.${k}`]);   // son sens change selon les livres : ses deux attaches sur la même carte
  pose("sec", "act", (CARTES[`m${n}.3`] || { faits: [] }).faits); }
/* La question d'une carte, avec les mots des quiz. sur = ce qu'on cherche, en un mot. */
function questionFlash(id) { const q = question_(id), n = FLASHS[id].n; return { ...q, titre: n && q.sur !== "Nom" ? `${q.sur} ${contracte(leMuscle(n))}` : q.sur }; }   // titre : en haut du dos de la carte
function question_(id) {
  const c = FLASHS[id], n = c.n, f = FAITS[c.faits[0]], le = n && leMuscle(n);
  if (c.k === "os") return { sur: OS[c.o].type === "os" ? "Os" : "Repère", q: OS[c.o].type !== "os" ? "Comment s'appelle cet endroit ?" : pluriel(OS[c.o].nom) ? "Quels os sont montrés ici ?" : "Quel os est montré ici ?" };
  if (c.k === "nom") return { sur: "Nom", q: "Quel muscle est montré ici ?" };
  if (id.endsWith(".bouts")) return { sur: "Attaches", q: `Où ${M[n].pl ? "s'attachent" : "s'attache"} ${le}, des deux côtés ?` };
  if (c.k === "bouts") return { sur: f.k === "ins" ? "Origine" : "Terminaison", q: `Où est ${f.k === "ins" ? "l'origine" : "la terminaison"} ${contracte(le)} ?` };
  if (id.endsWith(".sec")) return { sur: "Autres actions", q: `${maj(le)} ${faitPhrase(n, FAITS[`m${n}.act`].code)}. Que ${M[n].pl ? "font-ils" : "fait-il"} d'autre ?` };
  return { sur: "Action", q: `Quelle est ${NOM_PARLANT.test(M[n].nom) ? `l'action ${M[n].pl ? "des muscles montrés" : "du muscle montré"} ici` : actionDe(n)} ?` };   // « fléchisseur » donne la réponse : on le montre sans le nommer
}
/* L'ordre où on les découvre : les os et les muscles ★, ensemble par ensemble, puis les autres muscles, puis ce que chacun fait en plus. */
function flashsPour(e, { r = "tout", k = "tout" } = {}) {
  const a = [], b = [], c = []; for (const x of ENSEMBLES) { for (const id of x.lecons.flat()) if (FLASHS["o." + id]) a.push("o." + id); for (const n of x.m) for (const id of flashsDe[n]) (id.endsWith(".sec") ? c : durete(e).rang >= 2 || estEtoile(e, { k: "nom", n }) ? a : b).push(id); }
  return [...a, ...b, ...c].map(id => FLASHS[id]).filter(c => (r === "tout" || c.r === r) && (k === "tout" || c.k === k) && OUVERTES.includes(c.r));
}
const neuveFlash = (e, c) => c.faits.some(f => (e.faits[f] || {}).vu === undefined), pireFlash = (e, c) => Math.min(...c.faits.map(f => (e.faits[f] || {}).e || 0));
/* Le paquet du moment. Une carte qui doit être prouvée aujourd'hui (J7 et plus) n'y est pas : la voir juste avant fausserait le quiz. */
function paquetFlash(e, choix, jour, r = Math.random) {
  const l = flashsPour(e, choix), neuves = [], dues = [], autres = [], du = c => Math.min(...c.faits.map(f => e.faits[f].du)), vu = c => Math.max(...c.faits.map(f => e.faits[f].vu));
  for (const c of l) { if (neuveFlash(e, c)) { neuves.push(c); continue; } const d = c.faits.filter(f => aRevoir(e, f, jour)); if (!d.length) autres.push(c); else if (d.some(f => e.faits[f].e < PREMIERS)) dues.push(c); }
  const a = melange(dues, r).sort((x, y) => du(x) - du(y)).slice(0, PAQUET), b = neuves.slice(0, Math.min(PAQUET_NEUVES, PAQUET - a.length)), c = melange(autres, r).sort((x, y) => +(vu(x) === jour) - +(vu(y) === jour) || pireFlash(e, x) - pireFlash(e, y) || vu(x) - vu(y)).slice(0, Math.max(0, PAQUET_MIN - a.length - b.length));
  // les nouvelles arrivent dans l'ordre, réparties entre les autres. On commence par une carte déjà vue quand il y en a
  const vieilles = melange([...a, ...c], r), pile = []; for (let i = 0, j = 0; i < vieilles.length || j < b.length;) pile.push(j < b.length && (i >= vieilles.length || j / b.length < i / vieilles.length) ? b[j++] : vieilles[i++]);
  for (const n of uniq(pile.map(c => c.n).filter(Boolean))) { const ou = pile.map((c, i) => c.n === n ? i : -1).filter(i => i >= 0), lui = ou.map(i => pile[i]).sort((x, y) => RANG_FLASH(x) - RANG_FLASH(y)); ou.forEach((i, k) => { pile[i] = lui[k]; }); }   // son nom d'abord : les autres questions le donnent
  return { cartes: pile.map(c => ({ c: c.id, ...(b.includes(c) ? { neuf: true } : {}) })), dues: a.length, neuves: b.length, encore: c.length, sur: l.length, apprises: l.filter(c => pireFlash(e, c) > 0).length, retenues: l.filter(c => pireFlash(e, c) >= RETENU).length };
}
/* Par défaut : là où il en est sur le chemin. */
const choixFlash = (e, jour) => { const f = e.flash || {}, p = prochaineEtape(e, jour); return { r: f.r === "tout" && OUVERTES.length > 1 || OUVERTES.includes(f.r) ? f.r : p && OUVERTES.includes(p.etape.r) ? p.etape.r : "genou", k: FLASH[f.k] ? f.k : "tout" }; };
function lancerFlash(e, choix, jour, r = Math.random) {
  const s = e.seance; e.flash = { r: choix.r, k: choix.k }; if (s && s.type === "flash" && s.jour === jour && s.flash.r === choix.r && s.flash.k === choix.k && s.items.some(i => i.juste === undefined)) return s;
  if (s && !aCote(s)) e.pause = s; return e.seance = composer(e, { type: "flash", flash: e.flash }, jour, r);
}
/* Une carte de leçon est apprise aussi quand tous ses faits ont été retrouvés un autre jour, peu importe comment : le chemin ne la refait pas. Le boss, lui, vérifie toujours. */
const CARTE_DE = {}; for (const c of CARTES_BASE) for (const f of c.faits) CARTE_DE[f] = c;
function retrouve(e, id, jour) { const c = CARTE_DE[id]; if (!c || e.cartes[c.id] || !c.faits.filter(f => demande(e, f)).every(f => (e.faits[f] || {}).e >= 2)) return; e.cartes[c.id] = jour; (e.seules = e.seules || {})[c.id] = 1; }   // seules : apprises sans leçon
/* Il a retourné la carte et dit s'il savait.
   Jamais vue : ne pas la savoir est normal, elle compte à partir du moment où il la retrouve, et il doit la retrouver 2 fois. Déjà vue : la première réponse compte, le reste est de l'entraînement. */
function repondreFlash(e, s, su, jour) {
  const it = s.items[s.i], c = FLASHS[it.c], reste = resteJours(e, jour), x = s.f[it.c] = s.f[it.c] || { n: 0, faut: 0 }, premiere = !x.n; let rappel = false; x.n++; it.juste = su;
  if (premiere) { s.total++; if (su) s.justes++; x.faut = su ? 0 : it.neuf ? 2 : 1; } else if (su) x.faut--;
  for (const f of c.faits) {
    const a = e.faits[f]; if (!a || a.vu === undefined) { if (su) e.faits[f] = noter(a, true, jour, reste); continue; }
    if (!premiere || it.neuf && !su) continue; const du = aRevoir(e, f, jour);
    if (!su || du && a.e < PREMIERS) { e.faits[f] = noter(a, su, jour, reste); rappel = rappel || du; retrouve(e, f, jour); }
  }
  if (rappel) { const j = e.jours[jour] = e.jours[jour] || {}; j.revisions = (j.revisions || 0) + 1; }
  x.su = x.su || su; const seule = s.i === s.items.length - 1;   // plus aucune autre carte entre deux : la redemander tout de suite n'apprend rien, si elle a déjà été retrouvée
  if (x.faut > 0 && x.n < VUES_MAX && !(seule && x.su)) s.items.splice(Math.min(s.items.length, s.i + (su ? 7 : 4)), 0, { t: "flash", c: it.c, ...(it.neuf ? { neuf: true } : {}), reprise: true });
}
/* Ce que chaque bouton va faire, avant qu'il choisisse : 0 = elle revient dans ce paquet, sinon le nombre de jours. null : c'est le quiz qui décidera. */
function quandFlash(e, s, su, jour) {
  const f = { ...e, faits: { ...e.faits }, cartes: { ...e.cartes }, seules: { ...e.seules }, jours: { ...e.jours, [jour]: { ...e.jours[jour] } } }, t = { ...s, items: s.items.map(i => ({ ...i })), f: JSON.parse(JSON.stringify(s.f)) }, id = s.items[s.i].c; repondreFlash(f, t, su, jour);
  if (t.items.slice(s.i + 1).some(i => i.c === id)) return 0; const l = FLASHS[id].faits.map(k => f.faits[k]).filter(Boolean); return l.length ? Math.min(...l.map(x => x.du)) > jour ? Math.min(...l.map(x => x.du)) - jour : null : 1;
}
/* Combien de cartes différentes il reste à sortir du paquet. */
const resteFlash = s => uniq(s.items.slice(s.i).filter(i => i.juste === undefined).map(i => i.c)).length;
/* Le temps de poser les questions : les muscles qu'il connaît, et ceux de sa leçon. */
function avecConnus(e, cartes, f) {
  const ids = new Set((cartes || []).map(c => c.id || c)), vu = id => (e.faits[id] || {}).vu !== undefined, su = (n, k, l) => !!e.cartes[`m${n}.${k}`] || ids.has(`m${n}.${k}`) || l.every(x => vu(`m${n}.${x}`)), l = D.muscles.map(m => m.n), avant = connus;
  connus = { nom: new Set(l.filter(n => su(n, 1, ["nom"]))), bouts: new Set(l.filter(n => su(n, 2, ["ins", "ter"]))) }; try { return f(); } finally { connus = avant; }
}
function composer(e, quoi, jour, r = Math.random) { return avecConnus(e, quoi.cartes, () => cacher(e, composer_(e, quoi, jour, r))); }
function composer_(e, quoi, jour, r) {
  const base = { type: quoi.type, jour, i: 0, justes: 0, total: 0, points: 0, reprises: {}, notes: {}, avant: null }, cles = new Set();
  const P = (id, o = {}) => { const q = poser(id, { r, cles, ...o, palier: palierVu(e, id, o.palier || 2) }); return q && retiens(cles, q); };
  const Q = (q, o = {}) => ({ t: "q", q, ...o });
  const durs = (ids, o) => poserTous(e, ids, id => niveauDe(e, id), { r, cles }).map(x => Q(x.q, { niv: x.niv, ...(typeof o === "function" ? o(x.q) : o) }));
  /* Des rappels, rangés. o(faits) : ce qu'on note sur chaque question, selon ce qu'elle fait réviser. */
  const rappels = (ids, o = () => ({})) => {
    const { seuls, avec } = paires(e, ids), l = [], restes = [];
    for (const x of poserTous(e, seuls, id => avec[id] ? Math.min(niveauDe(e, id), niveauDe(e, avec[id])) : niveauDe(e, id), { r, cles })) { const t = avec[x.q.f], deux = t && DEUX_BOUTS.includes(x.q.t) ? [t] : []; if (t && !deux.length) restes.push(t); l.push(Q(x.q, { niv: x.niv, ...(deux.length ? { avec: deux } : {}), ...o([x.q.f, ...deux]) })); }
    return enOrdre([...l, ...durs(restes, q => o([q.f]))], r);
  };
  if (quoi.type === "flash") return { ...base, flash: quoi.flash, f: {}, titre: "Flashcards", items: paquetFlash(e, quoi.flash, jour, r).cartes.map(c => ({ t: "flash", ...c })) };
  if (quoi.type === "revisions") { const g = sacDu(e, jour, uniq(quoi.faits.map(id => FAITS[id].r))); return { ...base, ...(quoi.entre ? { entre: true } : {}), titre: "Révisions", items: [...rappels(quoi.faits, () => ({ rev: true })), ...(g ? [sac(e, g)] : [])] }; }
  if (quoi.type === "saut") {   // 15 questions au plus, 8 au moins. Carte par carte, tous ses faits : même raté, ce qu'il savait en entier est gardé
    const l = aFaire(e, quoi.etape), tous = melange(l, r).flatMap(c => melange(c.faits, r)), n = Math.min(TAILLE_QUIZ, Math.max(8, tous.length)), vus = {}, qs = [];
    for (let i = 0; i < n; i++) { const id = tous[i % tous.length], q = P(id, { sauf: vus[id] || [], palier: Math.max(1, quoi.etape.p) }); if (q) { (vus[id] = vus[id] || []).push(q.t); qs.push(q); } }
    return { ...base, etape: quoi.etape.id, saute: l.map(c => c.id), titre: `Tu connais déjà ? ${nomEtape(quoi.etape)}`, sansReprise: true, items: alterne(qs.map(q => Q(q, { mot: `Tu connais déjà ? ${nomEtape(quoi.etape)}` })), r) };
  }
  if (quoi.type === "examen") return { ...base, titre: "Examen blanc", sansReprise: true, secret: true, items: etale(melange(durete(e).cran ? poserTous(e, faitsExamen(e, r), id => Math.max(1, niveauDe(e, id)), { r, cles }).map(x => x.q) : faitsExamen(e, r).map(id => P(id, { palier: 3 })).filter(Boolean), r)).map(q => Q(q)) };
  if (quoi.type === "zone") {
    let place = revMax(e, jour) - ((e.jours[jour] || {}).revisions || 0); const g = sacDu(e, jour, [quoi.zone]);
    const qs = rappels(faitsZone(e, jour, quoi.zone, r), l => { const k = l.filter(id => aRevoir(e, id, jour)).length; if (!k || place <= 0) return {}; place -= k; return { rev: true }; });   // ce qui était prévu aujourd'hui compte dans les rappels du jour
    return { ...base, zone: quoi.zone, titre: `Révision ${NOM_REGION[quoi.zone].toLowerCase()}`, items: [...qs, ...(g ? [sac(e, g)] : [])] };
  }
  if (quoi.type === "fiche") {   // un fait d'anatomie pas encore vu en leçon ne compte pas : le chemin et les révisions ne bougent pas
    const f = FICHE[quoi.fiche], vus = {}; let place = enPlus(f.s) ? 0 : revMax(e, jour) - ((e.jours[jour] || {}).revisions || 0);
    const n = passage(e, f.id), d = durete(e), ids = choixFiche(e, f, jour, r), vu = new Set(), monte = n > 0 || d !== DURETES.bp;
    const l = monte ? poserTous(e, ids, () => Math.min(d.haut, Math.max(1, n) + d.cran), { r, cles, part: d.ecrits + .1 }) : ids.map(id => { const q = P(id, { palier: 3, sauf: vus[id] || [] }); if (q) (vus[id] = vus[id] || []).push(q.t); return q && { q }; }).filter(Boolean);
    const qs = l.map(x => { const id = x.q.f, premier = !vu.has(id); vu.add(id); return Q(x.q, { ...(monte ? { niv: x.niv } : {}), ...(duCorps(id) && e.faits[id]?.vu === undefined ? { blanc: true } : premier && duCorps(id) && e.faits[id]?.vu !== undefined && aRevoir(e, id, jour) && place-- > 0 ? { rev: true } : {}) }); });
    return { ...base, fiche: f.id, passage: n, titre: f.titre, items: alterne(qs, r) };
  }
  if (quoi.type === "theme") {
    const neufs = quoi.cartes || neuvesTheme(e, quoi.theme), nf = neufs.flatMap(c => faitsPour(e, c)), tous = cartesTheme(quoi.theme).flatMap(c => faitsPour(e, c)).filter(id => !nf.includes(id) && e.faits[id]?.vu !== undefined), vus = {}; let place = EN_PLUS.includes(quoi.theme) ? 0 : revMax(e, jour) - ((e.jours[jour] || {}).revisions || 0);
    const pose = id => { const q = P(id, { palier: 3, sauf: vus[id] || [] }); if (q) (vus[id] = vus[id] || []).push(q.t); return q; }, items = [];
    neufs.forEach((c, i) => { const o = { mot: `${nomTheme(quoi.theme)} · ${i + 1} sur ${neufs.length}` }; items.push({ t: "fiche", c: c.id, ...o }); const q = pose(c.faits[0]); if (q) items.push(Q(q, o)); });
    const mix = nf.filter(id => !vus[id]).map(pose).filter(Boolean), note = id => { const x = e.faits[id]; return (aRevoir(e, id, jour) ? 6 : 0) + (x.e ? 0 : 3) - Math.min(x.e, 5) - (x.vu === jour ? 5 : 0) + r() * 3; };
    for (const id of nf.filter(id => ["exo", "art", "lig", "phy", "dur", "calc"].includes(FAITS[id].k))) for (let i = 0; i < (tous.length ? 1 : 2) && mix.length < 9; i++) mix.push(pose(id));
    const revues = tous.map(id => [id, note(id)]).sort((a, b) => b[1] - a[1]).slice(0, TAILLE_ZONE - neufs.length - mix.length).map(x => x[0]), revuesQ = durs(revues, q => duCorps(q.f) && aRevoir(e, q.f, jour) && place-- > 0 ? { rev: true } : {});
    return { ...base, theme: quoi.theme, cartes: neufs.map(c => c.id), titre: quoi.titre || THEMES[quoi.theme].nom, ...(quoi.chemin ? { chemin: true } : {}), items: [...items, ...alterne([...mix.filter(Boolean).map(q => Q(q)), ...revuesQ], r).map(i => ({ ...i, mot: MELE }))] };
  }
  if (quoi.type === "libre") return { ...base, titre: "Points faibles", items: rappels(quoi.faits) };
  if (quoi.type === "quiz") {
    const tous = quoi.etape.cartes.flatMap(c => c.faits), f = []; const d = durete(e); while (f.length < d.quiz) f.push(...melange(tous, r)); const vus = {}, l = f.slice(0, d.quiz);
    const qs = d.cran ? poserTous(e, l, () => 1 + d.cran, { r, cles }).map(x => x.q) : l.map(id => { const q = P(id, { sauf: vus[id] || [], palier: quoi.etape.p }); (vus[id] = vus[id] || []).push(q.t); return q; });
    const vues = new Set(), seules = qs.filter(q => !deja(vues, q) && retiens(vues, q));   // jamais deux fois la même question : on en cherche une autre à la place
    for (const id of melange(tous, r)) { if (seules.length >= d.quiz) break; const q = d.cran ? poserNiveau(id, 1, { r, cles, ecrire: false }) : P(id, { neuve: true, palier: quoi.etape.p }); if (q && !deja(vues, q)) seules.push(retiens(vues, retiens(cles, q))); }
    const fin = []; for (const id of melange(tous.filter(id => FAITS[id].code), r)) { if (fin.length >= PENSE_BOSS - seules.filter(pense).length) break; if (fin.some(q => FAITS[q.f].n === FAITS[id].n)) continue; const q = poserNiveau(id, 3, { r, cles, ecrire: false, pense: true }); if (q && pense(q)) fin.push(retiens(cles, q)); }   // il finit toujours par « as-tu compris ? »
    if (fin.length) seules.splice(-fin.length);
    return { ...base, etape: quoi.etape.id, titre: `Boss : ${min1(nomEtape(quoi.etape))}`, sansReprise: true, items: [...((quoi.etape.ens ? apprisEns(e, quoi.etape.ens) : appris(e, quoi.etape.r)).length >= MIN_SAC ? [sac(e, quoi.etape.r, quoi.etape.ens)] : []), ...alterne(seules.filter(q => !pense(q)).map(q => Q(q)), r), ...[...seules.filter(pense), ...fin].map(q => Q(q, { mot: motQ(q) }))] };
  }
  if (quoi.type === "rattrapage") {
    const rang = quoi.etape.cartes ? Object.fromEntries(quoi.etape.cartes.map((c, i) => [c.id, i])) : {}, items = [], second = [];   // un muscle après l'autre, comme dans les leçons
    const cartes = uniq(quoi.faits.map(f => Object.values(CARTES).find(c => c.faits.includes(f)))).sort((a, b) => (rang[a.id] ?? 1e3) - (rang[b.id] ?? 1e3));
    cartes.forEach((c, i) => { const o = { mot: `Ce que tu as raté · ${i + 1} sur ${cartes.length}` }; items.push({ t: "fiche", c: c.id, ...o }); for (const f of c.faits.filter(f => quoi.faits.includes(f))) { const q = P(f, { sauf: ["plan"], palier: quoi.etape.p }); items.push(Q(q, o)); second.push(Q(P(f, { sauf: [q.t, "plan"], palier: quoi.etape.p }), { compte: true, mot: "On vérifie" })); } });
    return { ...base, etape: quoi.etape.id, titre: "Ce que tu as raté", items: [...items, ...alterne(second, r)] };
  }
  /* Une leçon, toujours dans le même ordre : la dernière fois, puis un muscle à la fois (où il est, où il s'attache, ce qu'il fait), puis on mélange. Tout parle du même ensemble.
     Son action se devine après ses deux attaches, jamais avant : elle se déduit d'elles. Chaque chose nouvelle est demandée au moins une fois pour de vrai. */
  const cartes = quoi.cartes, x = quoi.etape, neufs = cartes.flatMap(c => c.faits), items = [], suite = [], types = {}, pal = Math.max(1, x.p), vus = anciens(e, jour, neufs, r, memeSujet(x)), hier = vus.filter((id, i, l) => e.faits[id].vu < jour && l.findIndex(k => e.faits[k].vu < jour && sujet(FAITS[k]) === sujet(FAITS[id])) === i).slice(0, 2), visite = visiteDe(e, x);   // hier : deux choses différentes
  const pose1 = (f, type, neuve) => { const q = type && P(f, { palier: pal, type }) || P(f, { palier: pal, neuve, sauf: ["plan", ...(types[f] || [])] }); if (q) (types[f] = types[f] || []).push(q.t); return q; }, demande1 = (f, o, type) => { const q = pose1(f, type); if (q) items.push(Q(q, o)); };
  for (const id of hier) { const q = P(id, { sauf: ["plan"] }); if (q) items.push(Q(q, { mot: "La dernière fois" })); }
  if (visite) items.push(visite); else if (!vus.length && x.r === "unite0") items.push(Q(P(cartes[0].faits[0], { palier: pal }), { blanc: true, avant: true, mot: "Avant d'apprendre : à ton avis ?" }));   // la toute première leçon s'ouvre sur une question
  const mus = l => uniq(l.filter(c => genre(c) === "muscle").map(c => c.n)), tous = mus(x.cartes), geste = un(uniq(cartes.filter(c => c.n).map(c => c.n)).map(n => CARTES[`m${n}.1`].faits.map(f => FAITS[f]).find(gestePossible)).filter(Boolean), r), faisLe = (n, o) => { if (!geste || geste.n !== n) return; const q = P(`m${n}.nom`, { type: "touche" }); if (q) items.push({ t: "geste", f: geste.id, ...o }, Q(q, { ...o, mot: o.mot.replace(/ · (ce qu'ils? f.*)$/, ` · montre-l${M[n].pl ? "es" : "e"}`) })); };
  for (const n of mus(cartes)) {
    const a = cartes.find(c => c.id === `m${n}.1`), b = cartes.find(c => c.id === `m${n}.2`), entier = !!a && !!b, act = a && a.faits[1], dit = (un_, pl) => ({ mot: `Muscle ${tous.indexOf(n) + 1} sur ${tous.length} · ${M[n].pl ? pl : un_}` }), OU = dit("où il est", "où ils sont"), BOUTS = dit("où il s'attache", "où ils s'attachent"), FAIT = dit("ce qu'il fait", "ce qu'ils font");
    if (a) { items.push({ t: "fiche", c: a.id, ...(entier ? { part: "ou" } : {}), ...OU }); demande1(a.faits[0], OU, geste?.n === n ? "quiest" : undefined); }
    if (b) { items.push({ t: "fiche", c: b.id, ...(entier ? { part: "bouts" } : {}), ...BOUTS }); demande1(b.faits[0], BOUTS, "ou"); suite.push(b.faits[1]); }
    if (entier) { const q = act && poser(act, { r, type: "deduis" }); if (q) items.push(Q(q, { blanc: true, devine: true, ...FAIT })); items.push({ t: "fiche", c: a.id, part: "fait", ...FAIT }); if (act && !q) demande1(act, FAIT, "quoi"); else if (act) suite.push(act); } else if (act) suite.push(act);
    faisLe(n, FAIT);
  }
  for (const c of cartes) if (genre(c) !== "muscle") {
    const l = x.ens ? x.cartes : x.cartes.filter(k => genre(k) === genre(c)), o = { mot: `${x.ens ? "Les os" : DIT_CARTES[c.t]} · ${l.findIndex(k => k.id === c.id) + 1} sur ${l.length}` };
    items.push({ t: "fiche", c: c.id, ...o }); demande1(c.faits[0], o); suite.push(...c.faits.slice(1)); if (c.n) faisLe(c.n, o);
  }
  const mix = suite.map(f => pose1(f)).filter(Boolean), cible = Math.min(12, Math.max(8, mix.length));
  for (const id of vus.filter(id => !hier.includes(id)).slice(0, Math.max(0, Math.min(3, 12 - mix.length)))) { const q = P(id, { neuve: true, sauf: ["plan"] }); if (q) mix.push(q); }
  const encore = melange(neufs, r); let k = 0; while (mix.length < cible && k < 30) { const q = pose1(encore[k++ % encore.length], undefined, true); if (q) mix.push(q); }   // pour s'entraîner encore un peu, mais jamais deux fois la même question
  return { ...base, etape: x.id, cartes: cartes.map(c => c.id), titre: nomEtape(x), items: [...items, ...alterne(mix.slice(0, 12).map(q => Q(q, { mot: MELE })), r, items.filter(i => i.q).pop())] };
}
const MELE = "On mélange", DIT_CARTES = { unite0: "Plans et mots", os: "Les os", art: "Les articulations", lig: "Les ligaments", exo: "Les exos", secondaires: "Ce qu'ils font en plus" }, nomTheme = th => th === "physio" ? "Physiologie" : THEMES[th].nom;
/* Un nouvel ensemble s'ouvre toujours pareil : ses os d'abord. Puis, juste avant ses muscles, on les pose un par un dessus, devant puis derrière. */
function visiteDe(e, x) { return !x.ens || aFaire(e, x).length + x.cartes.filter(c => (e.seules || {})[c.id]).length < x.cartes.length ? null : { t: "visite", e: x.ens, v: x.p ? "muscles" : "os" }; }
/* ---------- Les nerfs, la mécanique, la physio et la santé dans « Continuer », en STAPS et en santé ----------
   Ils se glissent entre deux leçons d'anatomie, jamais deux de suite, pour finir en même temps que le reste. L'examen passe d'abord :
   si le temps manque, ils attendent que les muscles ★ soient tous vus. Un nerf arrive seulement quand tous ses muscles ont été vus en leçon. */
const PLUS = (() => { const m = r => FICHES.filter(f => f.s === "meca" && f.rang === r), s = garde => FICHES.filter(f => deSante(f.s) && garde(f)), l = FICHES.filter(f => enPlus(f.s) && f.s !== "meca" && !deSante(f.s)), i = l.findIndex(f => f.s === "p-energie"), vite = f => f.s === "s-urgence";
  return [...s(vite), ...l.slice(0, i), ...m(1), ...s(f => !vite(f) && f.rang === 1), ...l.slice(i), ...s(f => !vite(f) && f.rang > 1), ...m(2)]; })();   // les urgences d'abord, la mécanique utile en séance juste après les fibres, le détail des blessures puis les calculs à la fin
const resteFiche = (e, f) => f.cartes.map(c => CARTES[c]).filter(c => !e.cartes[c.id]);
const lotPlus = (e, l) => { let n = 0; return l[0].t === "nerf" ? l.slice(0, NEUVES).filter((c, i) => (n += faitsPour(e, c).length) <= 10 || !i) : l[0].t === "meca" ? l : lot(l); };   // mécanique : une leçon = une fiche, 5 cartes courtes au plus
function nbPlus(e, l) { let n = 0; while (l.length) { const a = lotPlus(e, l); l = l.filter(c => !a.includes(c)); n++; } return n; }
const restePlus = (e, l = PLUS) => durete(e).rang < 2 ? 0 : l.reduce((n, f) => n + nbPlus(e, resteFiche(e, f)), 0);
/* Les fiches qui tiennent dans le temps qui reste, une fois comptées toutes les leçons du corps. Trop juste : on laisse les dernières pour après les ★, une par une. */
function plusActifs(e, jour) {
  if (durete(e).rang < 2 || !toutOuvert() || enBase(e)) return []; const r = resteJours(e, jour), n = seancesRestantes(e); if (r <= 0 || !n) return PLUS; if (r <= 14) return [];
  const place = MAX_PAR_JOUR * (r - 14) - resteCorps(e), l = [...PLUS]; if (place < 0) return []; let t = restePlus(e);
  for (const f of [...PLUS].reverse()) { if (t <= place) break; const k = nbPlus(e, resteFiche(e, f)); if (k) { l.splice(l.indexOf(f), 1); t -= k; } }
  return l;
}
const avecPlus = (e, jour) => plusActifs(e, jour).length > 0;
function prochainPlus(e, actifs = PLUS) {
  const l = actifs.filter(f => resteFiche(e, f).length), pret = f => f.cartes.every(c => NERF[CARTES[c].nf].lots.every(x => x.m.every(n => e.cartes[`m${n}.1`])));
  const f = l.find(f => f.s === "nerfs" && pret(f)) || l.find(f => f.s !== "nerfs"); if (!f) return null;
  const c = resteFiche(e, f), sur = nbPlus(e, f.cartes.map(c => CARTES[c]));
  return { type: "theme", theme: f.s.startsWith("p-") ? "physio" : deSante(f.s) ? "sante" : f.s, chemin: true, titre: f.titre, cartes: lotPlus(e, c), num: Math.max(1, sur - nbPlus(e, c) + 1), sur };
}
/* p = la prochaine étape d'anatomie. On glisse une leçon en plus quand les nerfs et la physio ont pris du retard sur le corps. Jamais entre deux leçons des mêmes muscles : on finit d'abord ce qui est commencé. */
function plusMaintenant(e, jour, p) {
  const reste = resteJours(e, jour), actifs = plusActifs(e, jour); if (reste > 0 && reste <= 3 || !actifs.length) return null;
  if (p && (p.type !== "lecon" || p.num > 1 && p.etape.ens || p.etape.r === "unite0" || e.plusTour || !Object.values(e.jours).some(x => x.seances))) return null;   // la toute 1re leçon est sur le corps, comme le bilan du test l'annonce
  const x = prochainPlus(e, actifs); if (!x || !p) return x;
  const zero = { ...e, cartes: {}, quiz: {} }; return restePlus(e, actifs) / restePlus(zero, actifs) > resteCorps(e) / resteCorps(zero) ? x : null;
}
/* Entre deux leçons du même jour, les rappels qui attendent encore passent d'abord : 25 au plus, et pas de séance pour moins de 5.
   Sans ça, à 3 leçons par jour, J1 tombait 3 à 5 jours trop tard. La première leçon du jour, elle, n'attend jamais. */
const ENTRE_DEUX = 25, ENTRE_MIN = 5;
function rappelsEntreDeux(e, jour) { const j = e.jours[jour] || {}; if ((j.seances || 0) <= (j.entre || 0)) return []; const l = revisionsDues(e, jour, (j.revisions || 0) + ENTRE_DEUX); return l.length >= ENTRE_MIN ? l : []; }
/* Quand cette question revient, juste après la réponse : 0 = dans cette séance, sinon le nombre de jours. null : rien de prévu, ou ça ne compte pas. */
function revient(e, s, it, jour) {
  if (s.secret || it.devine || it.avant) return null; const ids = [it.q.f, ...(it.avec || [])], x = ids.map(id => e.faits[id]).filter(Boolean).sort((a, b) => a.du - b.du)[0];   // deux attaches d'un coup : celle qui revient le plus tôt
  if (it.juste === false && s.items.some((i, k) => k > s.i && i.reprise && i.juste === undefined && ids.includes(i.q.f))) return 0;
  return it.blanc || s.type === "fiche" || !x || !(x.du > jour) || !ids.every(id => suivi(e, id)) ? null : x.du - jour;
}
/* Ce que « Continuer » lance : les révisions, l'examen blanc de la semaine, puis le chemin, sinon les points faibles.
   Les 14 derniers jours, une fois les ★ vus, la journée commence par les points faibles. */
function suivant(e, jour, opt) {
  const rev = revisionsDues(e, jour); if (rev.length) return { type: "revisions", faits: rev };
  if (examenDu(e, jour)) return { type: "examen" };
  const attend = rappelsEntreDeux(e, jour); if (attend.length) return { type: "revisions", faits: attend, entre: true };
  const reste = resteJours(e, jour), base = enBase(e);
  if (reste > 0 && reste <= 14 && !(e.jours[jour] || {}).faibles && !seancesRestantes(e)) {
    const l = Object.entries(e.faits).filter(([id, x]) => duJour(e, id, base) && x.ko && x.e < 3 && x.vu < jour).sort((a, b) => +estEtoile(e, FAITS[b[0]]) - +estEtoile(e, FAITS[a[0]]) || b[1].ko - a[1].ko || a[1].e - b[1].e).slice(0, 15).map(x => x[0]);
    if (l.length >= 5) return { type: "libre", faibles: true, faits: l };
  }
  const p = prochaineEtape(e, jour, opt), x = plusMaintenant(e, jour, p); if (x || p) return x || p;
  const f = Object.entries(e.faits).filter(([id, x]) => duJour(e, id, base) && x.vu !== undefined).sort((a, b) => a[1].e - b[1].e || b[1].ko - a[1].ko || a[1].vu - b[1].vu).slice(0, 15).map(x => x[0]);
  return f.length ? { type: "libre", faits: f } : null;
}
/* Enregistre une réponse. Change l'état et la séance. */
function repondre(e, s, juste, jour, r = Math.random) {
  const it = s.items[s.i], id = it.q.f, reste = resteJours(e, jour);
  const faits = [id, ...(it.avec || [])], comprend = pense(it.q) && !it.blanc, bute = comprend && !juste;   // avec : l'autre bout du muscle, demandé par la même question
  if (!it.blanc) {
    if (bute) { if (!(e.genres || {})[it.q.t]) it.decouvre = true; it.neutre = it.decouvre || s.type === "quiz"; plusTot(e, id, jour); }   // il bute sur le raisonnement : rien ne dit qu'il a oublié le fait. On le redemande tout simplement juste après, et c'est cette réponse-là qui compte pour la mémoire
    else for (const f of faits) { e.faits[f] = noter(e.faits[f], juste, jour, reste); if (it.bute) plusTot(e, f, jour); retrouve(e, f, jour); }
    if (comprend) { (e.genres = e.genres || {})[it.q.t] = 1; if (!it.decouvre && noteCompris(e, FAITS[id].n, juste, jour)) (s.compris = s.compris || []).push(FAITS[id].n); }   // la toute première de ce genre, ratée, apprend la règle : elle ne compte pas
    if (it.rev && !it.reprise) { const j = e.jours[jour] = e.jours[jour] || {}; j.revisions = (j.revisions || 0) + faits.length; if (!duCorps(id)) j.revPlus = (j.revPlus || 0) + faits.length; }
  }
  const gain = juste ? (it.reprise ? 5 : 10) : 0; s.points += gain; e.points += gain;
  if (!it.reprise && !it.devine && !it.neutre) { s.total++; if (juste) s.justes++; }
  it.juste = juste;
  /* Ratée : on la retente à la fin, autrement posée, pour ne pas couper ce qu'on est en train de faire. Avant « Vide ton sac », qui reste le dernier. */
  if (!juste && !s.sansReprise && (!it.blanc || s.type === "fiche")) avecConnus(e, s.cartes, () => { const cles = new Set(s.items.filter(i => i.t === "q").flatMap(i => clesQ(i.q)));
    for (const f of faits) { const n = s.reprises[f] = (s.reprises[f] || 0) + 1; if (n > 3) continue;
      const q = it.niv !== undefined ? poserNiveau(f, 1, { r, cles, sauf: [it.q.t], ecrire: false }) : poser(f, { r, cles, palier: palierVu(e, f), sauf: [it.q.t, "plan"] }), fin = s.items.findIndex((x, k) => k > s.i && x.t === "sac"); retiens(cles, q);
      s.items.splice(fin < 0 ? s.items.length : fin, 0, { t: "q", q, reprise: true, rev: it.rev, ...(it.blanc ? { blanc: true } : {}), ...(bute || it.bute ? { bute: true } : {}), cache: A_CACHER.includes(q.t), mot: "On retente" }); } });
  return gain;
}
/* Fin de séance : cartes apprises, quiz validé ou non, série de jours */
/* Combien de réponses justes pour passer le quiz. */
const faut = (e, s) => Math.ceil(s.total * seuil(e) - 1e-9);
function finir(e, s, jour) {
  const b = { type: s.type, points: s.points, justes: s.justes, total: s.total };
  const j = e.jours[jour] = e.jours[jour] || {};
  if (s.type === "lecon") { for (const c of s.cartes) e.cartes[c] = jour; j.seances = (j.seances || 0) + 1; }
  if (s.type === "saut") {
    const l = parcours(e, jour), vieux = etapeDe(s.etape).p === 1, x = l.find(x => x.id === s.etape) || l.find(x => x.ens && x.ens === etapeDe(s.etape).ens && x.p === 2) || { cartes: [] };   // vieux : commencé avant le 2 janv. 2027, il ne parlait que des noms et des actions
    const pose = s.items.filter(i => i.t === "q"), faux = new Set(pose.filter(i => !i.juste).map(i => i.q.f)), vus = new Set(pose.map(i => i.q.f));
    b.reussi = s.justes / s.total >= seuil(e); const su = (s.saute ? s.saute.map(id => CARTES[id]).filter(c => c && !e.cartes[c.id]) : aFaire(e, x).filter(c => !vieux || c.t === "muscle")).filter(c => b.reussi || c.faits.every(f => vus.has(f) && !faux.has(f)));
    const large = Math.min(7, plafond(resteJours(e, jour))); let k = 0;
    for (const c of su) { e.cartes[c.id] = jour; for (const f of c.faits) if (!e.faits[f]) e.faits[f] = { e: 1, ok: 0, ko: 0, vu: jour, du: jour + 1 + (k++ % large) }; }   // pas encore posés : on les vérifie dans la semaine
    (e.sauts = e.sauts || {})[s.etape] = b.reussi ? "ok" : "non"; if (b.reussi && x.quiz && !vieux) e.quiz[x.id] = { ok: jour };
    b.rates = faux.size; b.sus = su.length; b.sur = s.saute ? s.saute.length : x.cartes.length; j.seances = (j.seances || 0) + 1;
  }
  if (s.type === "theme") { for (const c of s.cartes) e.cartes[c] = jour; if (s.chemin) j.seances = (j.seances || 0) + 1; }
  if (s.chemin || ["lecon", "quiz", "rattrapage", "saut"].includes(s.type)) e.plusTour = s.chemin ? 1 : 0;
  if (s.type === "fiche") { b.suite = noterFiche(e, s, jour); b.passage = passage(e, s.fiche); for (const c of FICHE[s.fiche].cartes) if (A_PART.includes(CARTES[c].r) && !e.cartes[c]) e.cartes[c] = jour; }
  if (s.type === "flash") { const l = Object.entries(s.f); b.premier = s.justes; b.justes = l.filter(x => x[1].su).length; b.total = l.length; b.demain = l.filter(x => FLASHS[x[0]].faits.some(f => (e.faits[f] || {}).du === jour + 1)).length; }   // retrouvées de tête, au premier coup ou après
  if (s.type === "libre") j.faibles = 1;
  if (s.type === "examen") {
    (e.examens = e.examens || []).push({ jour, justes: s.justes, total: s.total });
    const l = s.items.filter(x => x.juste === false).map(x => ({ q: x.q, rep: x.rep })); b.rates = l.length; e.correction = l.length ? { i: 0, l } : null;
  }
  if (s.type === "quiz") {
    b.reussi = s.justes / s.total >= seuil(e); b.faut = faut(e, s); const rates = uniq(s.items.filter(x => x.t === "q" && x.juste === false && !x.neutre).map(x => x.q.f));
    e.quiz[s.etape] = b.reussi ? { ok: jour } : { rates }; b.rates = rates.length; j.seances = (j.seances || 0) + 1;
  }
  if (s.type === "rattrapage") {
    const c = s.items.filter(x => x.compte), ok = c.filter(x => x.juste).length; b.reussi = ok / c.length >= Math.min(SEUIL, seuil(e));
    e.quiz[s.etape] = b.reussi ? { ok: jour } : { rates: uniq(c.filter(x => !x.juste).map(x => x.q.f)) }; b.rates = c.length - ok; j.seances = (j.seances || 0) + 1;
  }
  if (s.entre) j.entre = j.seances || 0;
  j.fini = (j.fini || 0) + 1; photo(e, jour); e.serie = serieApres(e.serie, jour); b.serie = e.serie.n; return b;
}

/* ---------- La série de jours : 2 jokers par semaine, du lundi au dimanche, utilisés tout seuls ---------- */
function rattrape(s, jour) {   // jours manqués entre la dernière séance et hier
  s = { n: 0, dernier: null, jokers: {}, record: s?.n || 0, ...s }; s.jokers = { ...s.jokers };
  if (s.dernier === null) return s;
  let d = s.couvert ?? s.dernier;
  for (let j = Math.max(d, s.dernier) + 1; j < jour; j++) { const k = semaine(j); if ((s.jokers[k] || 0) < 2) { s.jokers[k] = (s.jokers[k] || 0) + 1; s.couvert = j; } else return { n: 0, dernier: null, jokers: s.jokers, record: s.record }; }
  return s;
}
function serieApres(s, jour) { s = rattrape(s, jour); if (s.dernier === jour) return s; return { ...s, n: s.n + 1, dernier: jour, couvert: jour, record: Math.max(s.record || 0, s.n + 1) }; }
const CAPS = [3, 7, 14, 30, 50, 75, 100, 150, 200, 365];
/* Les jours à montrer : fait, joker (raté mais rattrapé), rien, aujourd'hui, à venir. n semaines, du lundi au dimanche. */
function semaineDe(e, jour, n = 1) {
  const s = rattrape(e.serie, jour), fait_ = d => !!(e.jours[d] || {}).fini, lundi = semaine(jour) * 7 - 3, debut = (() => { let d = s.dernier, k = s.n; if (d === null) return Infinity; for (; k > 0 && d > s.dernier - 400; d--) if (fait_(d) && --k === 0) return d; return Infinity; })();
  return Array.from({ length: 7 * n }, (_, i) => { const d = lundi - 7 * (n - 1) + i; return { d, etat: fait_(d) ? "fait" : d > jour ? "avenir" : d === jour ? "auj" : d > debut && d < jour ? "joker" : "rien" }; });
}
const jokersRestants = (s, jour) => 2 - ((rattrape(s, jour).jokers || {})[semaine(jour)] || 0);

/* ---------- Le test de départ : court quand on débute, plus long quand on sait ----------
   Pour commencer, un muscle que tout le monde connaît. Puis chaque partie du corps : le nom ou l'action d'un muscle ; si c'est juste, une 2e question, plus dure, sur ses attaches.
   Raté : pas la peine d'insister, on l'apprendra. Rien ou presque de juste après 5 parties : on s'arrête, il débute. De 6 à 20 questions.
   Personne ne se note soi-même : c'est le test qui dit où on en est. */
const ZONES = ["unite0", ...REGIONS.map(x => x[0])], TEST = ["depart", "genou", "unite0", ...REGIONS.slice(1).map(x => x[0])];
const CONNUS = [36, 39, 65, 25, 7];   // biceps, triceps, grand fessier, grand pectoral, droit de l'abdomen
const TYPES_TEST = { nom: ["quiest"], act: ["qui", "quoi"], ins: ["ou"], ter: ["ou"] };   // jamais de vrai ou faux : une chance sur deux au hasard
function faitsTest(z, niv) {
  if (z === "depart") return CONNUS.map(n => `m${n}.nom`);
  if (z === "unite0") return Object.values(FAITS).filter(f => f.r === "unite0" && U0[f.c].lot === niv).map(f => f.id);   // les plans, puis dire où c'est, puis les bosses et les creux
  return Object.values(FAITS).filter(f => f.n && f.r === z && M[f.n].e && (niv === 1 ? ["nom", "act"] : ["ins", "ter"]).includes(f.k)).map(f => f.id);
}
const testNouveau = () => ({ niv: 1, rep: [], enCours: null });
const assez = z => z === "depart" ? 1 : z === "unite0" ? 3 : 2, reponsesTest = (t, z) => t.rep.filter(x => x.z === z), zoneVue = (t, z) => { const l = reponsesTest(t, z); return l.length >= assez(z) || l.some(x => !x.ok); };
const testArret = t => { const l = t.rep.filter(x => x.z !== "depart"); return l.length >= 5 && l.slice(-4).every(x => !x.ok) && l.filter(x => x.ok).length <= 1; };
const testFait = t => testArret(t) ? 1 : TEST.reduce((n, z) => n + (zoneVue(t, z) ? 1 : reponsesTest(t, z).length / assez(z)), 0) / TEST.length;
function testQuestion(t, r = Math.random) {
  if (testArret(t)) return null;
  const pris = t.rep.map(x => FAITS[x.f]).filter(Boolean);
  for (const z of TEST) {
    if (zoneVue(t, z)) continue;
    const niv = Math.min(assez(z), reponsesTest(t, z).length + 1);
    for (const id of melange(faitsTest(z, niv), r)) {
      const f = FAITS[id]; if (pris.some(p => p.id === id || p.n && p.n === f.n)) continue;
      for (const type of melange(TYPES_TEST[f.k] || typesPour(f), r)) { const q = poser(id, { r, type }); if (q) return { ...q, ...(z === "depart" ? choixNoms(f.n, melange(CONNUS.filter(n => n !== f.n), r).slice(0, 3), r) : {}), z, niv: z === "unite0" ? 1 : niv }; }   // la toute première : des choix très différents, pour partir sur une réussite
    }
  }
  return null;
}
function testRepondre(t, q, ok) { t.rep.push({ z: q.z, f: q.f, niv: q.niv, ok }); }
/* La note d'une partie : 0 rien, 1 tout juste (les deux questions), entre les deux il en sait un bout. */
function testBilan(t) {
  const note = z => { const l = reponsesTest(t, z), max = l.reduce((s, x) => s + x.niv, 0), n = max ? l.filter(x => x.ok).reduce((s, x) => s + x.niv, 0) / max : 0; return l.length < assez(z) ? Math.min(n, .5) : n; };
  const regions = Object.fromEntries(ZONES.map(z => [z, note(z)]));
  return { regions, moy: ZONES.reduce((s, z) => s + regions[z], 0) / ZONES.length, saute: regions.unite0 === 1, justes: t.rep.filter(x => x.ok).map(x => x.f), rates: t.rep.filter(x => !x.ok).map(x => x.f), score: [t.rep.filter(x => x.ok).length, t.rep.length], arret: testArret(t) };
}
/* Ce que le test regarde (les plans et les muscles ★), sur tout son programme : même avec tout juste, il reste du chemin. */
const partTest = (e, jour) => { const P = programme(e, jour); return P.filter(c => c.r === "unite0" || c.n && M[c.n].e).length / P.length; };
function testAppliquer(e, t, jour) {
  const b = testBilan(t); e.test = { fait: jour, regions: b.regions, justes: b.justes, rates: b.rates, score: b.score };
  if (b.saute) Object.values(CARTES).filter(c => c.r === "unite0").forEach((c, i) => { e.cartes[c.id] = jour; c.faits.forEach(f => { e.faits[f] = { e: 1, ok: 1, ko: 0, vu: jour, du: jour + 1 + (i % 3) }; }); });
  return { ...b, part: partTest(e, jour), phrase: debute(e, jour) };
}
/* Par quoi il commence, et pourquoi : la vraie prochaine séance, jamais une phrase toute faite. */
function debute(e, jour) {
  const s = suivant(e, jour), z = s?.etape?.r, x = ENS[s?.etape?.ens] || ENSEMBLES[0], nom = min1(x.nom);
  return z === "unite0" ? `Tu commences par les plans et les mots, parce que tout le reste s'appuie dessus. Ensuite, ${nom} : ses os, puis ses muscles.`
    : s?.type === "saut" ? `Tu commences par un quiz sur ${nom}, parce que tu as l'air de connaître. Réussi ? On passe à la suite.`
    : `Tu commences par ${nom}, parce que les plans et les mots, tu les as déjà. Ses os d'abord, puis ses ${x.m.length} muscles.`;
}

/* ---------- Où il en est ----------
   Appris = la leçon est faite. Retenu = encore su au rappel J7, la seule vraie preuve. Le programme = ce qu'il faut avoir vu pour l'examen. */
const RETENU = PREMIERS + 1, MIN_JOURS = 3, SERRE = 40;   // moins de 40 jours au départ : 3 leçons par jour ne suffisent plus pour finir 14 jours avant
const part = (e, cartes) => { let a = 0, k = 0; for (const c of cartes) if (e.cartes[c.id]) { const l = c.faits.filter(f => demande(e, f)); a++; k += l.filter(f => (e.faits[f] || {}).e >= RETENU).length / l.length; } return { appris: a, retenu: k, sur: cartes.length }; };
/* Le corps fini avant l'examen : les leçons en plus continuent, mais en bonus. « Où tu en es » ne redescend jamais de 100 %. */
const enBoni = (e, jour) => durete(e).rang >= 2 && resteJours(e, jour) > 0 && !seancesRestantes(e);
const programme = (e, jour) => { const fond = aFond(e, jour), boni = enBoni(e, jour), corps = etapes(e, { ouvertes: REGIONS.map(x => x[0]) }).filter(x => fond || x.p < 3).flatMap(x => x.cartes); return prio(e) ? corps.filter(carteBase) : uniq([...corps, ...(boni ? PLUS : plusActifs(e, jour)).flatMap(f => f.cartes.filter(c => !boni || e.cartes[c]).map(c => CARTES[c]))]); };
const pct = (a, b) => b ? a < b ? Math.min(99, Math.round(100 * a / b)) : 100 : 0;   // 100 % seulement quand tout y est
function progres(e, jour) {
  const P = programme(e, jour), t = part(e, P), examen = jourISO(e.reglages.examen), reste = examen - jour, dates = P.map(c => e.cartes[c.id]).filter(Boolean).sort((a, b) => a - b);
  const actifs = Object.keys(e.jours).map(Number).filter(d => d <= jour && ((e.jours[d] || {}).fini || 0) > 0), debut = Math.min(jour, e.cree || jour, dates[0] ?? jour, ...(actifs.length ? actifs : [jour])), fin = Math.max(debut + 1, examen - (examen - debut > SERRE ? MARGE : 3));   // examen proche : 3 jours de marge, pas 14
  const courbe = []; for (let d = debut, i = 0; d <= jour; d++) { while (i < dates.length && dates[i] <= d) i++; courbe.push([d, pct(i, P.length)]); }
  // le rythme : les leçons des 7 derniers jours, ou depuis le début s'il est plus récent
  const vecus = jour - debut + 1, n = Math.min(7, vecus); let faites = 0; for (let d = jour - n + 1; d <= jour; d++) faites += (e.jours[d] || {}).seances || 0;
  const manque = (aFond(e, jour) ? resteCorps(e) : seancesRestantes(e)) + (enBoni(e, jour) ? 0 : restePlus(e, plusActifs(e, jour))), parJour = faites / n, prevu = parJour ? jour + Math.ceil(manque / parJour) : null;
  const etat = t.appris === t.sur ? "fini" : reste <= 0 ? "passe" : vecus < MIN_JOURS ? "tot" : !faites ? "arret" : prevu <= fin ? "bien" : prevu < examen ? "juste" : "retard";
  const h = e[histo(e)] || {}, avant = Object.keys(h).map(Number).filter(d => d <= jour - 7).sort((a, b) => b - a)[0], il7 = courbe.length > 7 ? courbe[courbe.length - 8][1] : null, appris = pct(t.appris, t.sur), retenu = pct(t.retenu, t.sur);
  const ligne = (nom, cartes) => { const x = part(e, cartes); return { nom, appris: pct(x.appris, x.sur), retenu: pct(x.retenu, x.sur), n: x.appris, sur: x.sur }; };
  const aPart = [["Nerfs", "nerf"], ["Mécanique", "meca"], ["Physiologie", "phy"], ["Santé", "sante"]], mele = ([, t]) => P.some(c => c.t === t);   // au programme, ou à côté
  const parties = [...ZONES.map(z => ligne(NOM_REGION[z], P.filter(c => c.r === z))), ...aPart.filter(mele).map(([nom, t]) => ligne(nom, P.filter(c => c.t === t)))], C = Object.values(CARTES), plus = [...(prio(e) ? [["Articulations", "art"]] : []), ["Exos", "exo"], ["Ligaments et tendons", "lig"], ...aPart.filter(x => !mele(x))].map(([nom, t]) => [nom, niveauCartes(e, C.filter(c => c.t === t))]).filter(([, n]) => !n.bonus || n.l.some(c => e.cartes[c.id])).map(([nom, n]) => ligne(n.bonus ? nom + " (bonus)" : nom, n.l));
  const aPenser = uniq(P.map(c => c.n).filter(n => PENSABLES.includes(n)));
  return { appris, retenu, compris: { n: aPenser.filter(n => compris(e, n)).length, sur: aPenser.length }, n: t.appris, sur: t.sur, debut, fin, examen, reste, courbe, etat, prevu, parJour, manque, vecus, objectif: reste > 0 ? objectif(e, jour) : 0, trop: tropCourt(e, jour), plusAppris: il7 === null ? null : appris - il7, plusRetenu: avant === undefined ? null : retenu - h[avant][1], parties, plus, fiches: { n: FICHES.filter(f => acquise(e, f.id)).length, sur: FICHES.filter(f => !enBonus(e, f) || acquise(e, f.id)).length }, examens: (e.examens || []).map(x => pct(x.justes, x.total)) };
}
/* Une photo par jour : le « retenu » bouge avec les oublis, on ne pourrait pas le recalculer plus tard. Un album par priorité : les deux pourcentages ne comptent pas la même chose. */
const histo = e => prio(e) ? "histoBase" : "histo";
function photo(e, jour) { const t = part(e, programme(e, jour)), k = histo(e); (e[k] = e[k] || {})[jour] = [pct(t.appris, t.sur), pct(t.retenu, t.sur)]; }

const etatNeuf = () => ({ v: 1, corrige: D.corrige.v, cree: null, reglages: { version: "livres", examen: "2027-03-30", son: true, vise: null, metier: null, prio: null }, faits: {}, cartes: {}, quiz: {}, jours: {}, serie: { n: 0, dernier: null, jokers: {} }, points: 0, programme: [], test: null, testEnCours: null, seance: null, examens: [], correction: null, sauts: {}, sacs: {}, lues: {}, compris: {}, genres: {}, histo: {}, pause: null, plusTour: 0, barre: null, jeux: null });
function etatValide(x) { return !!x && x.v === 1 && ["reglages", "faits", "cartes", "quiz", "jours", "serie"].every(k => x[k] && typeof x[k] === "object") && /^\d{4}-\d\d-\d\d$/.test(x.reglages.examen) && ["cours", "livres"].includes(x.reglages.version); }

racine.Moteur = { quiFait, compris, noteCompris, COMPRIS, PENSABLES, pense, motQ, rangQ, inverse, opposee, traverse, actionsDe, sansEffet, nonEtires, etirePar, net, PASSE, parOu, ditAction, ditPassage, DEUX_JOINTS, EN_POSITION, CHARGE, DEUX_BOUTS, parcours, partiesDe, ditLecon, remetEnOrdre, resteCorps, rangPartie, rangBloc, motBloc, clesQ, prio, enBase, deBase, carteBase, prioriser, demandePrio, ranger, FLASH, FLASHS, questionFlash, flashsPour, paquetFlash, choixFlash, lancerFlash, repondreFlash, quandFlash, resteFlash, VUES_MAX, ENSEMBLES, ENS, PLACE, VUS: D.vus, chefsDe, battu, nomEtape, partieDe, etapeDe, visiteDe, uneVerite, sensLibre, autreSens, DEUX_ATTACHES, revient, ENTRE_DEUX, DUR, CALCUL, enPlus, plusActifs, avecPlus, restePlus, prochainPlus, suivi, DURETES, durete, enBonus, demande, faitsPour, revMax, seuil, NERF, LOT, nomLot, leLot, duNerf, racines, listeLots, LETTRES, autresNerfs, autresLots, mecaDe, MECA, FORCES, gestesDe, faitsCarte, ECHELLE, NIVEAUX, niveauDe, poserNiveau, poserTous, ecritJuste, motJuste, indice, nomMot, ecrivable, jumeaux, progres, programme, RAPPELS, PREUVES, passage, acquise, aProuver, fichesDues, lireFiche, noterFiche, min1Lieu, FICHES, FICHE, MATIERES, faitsFiche, sourcesDe, pagesDe, lancerFiche, seanceValide, D, PHY, CHAP, M, OS, ART, FORMES, FORME_DIT, THEMES, themes, lancerTheme, neuvesTheme, autresExos, sujet, EXO, VUE, U0, FAITS, CARTES, REGIONS, NOM_REGION, OUVERTES, PALIER3, TYPES, PLANS, ZONES, MAX_REVISIONS, FENETRE, jourDe, jourISO, semaine, alea, fait, lieux, lieuxDe, separe, attacheFausse, texteAttache, principale, leMuscle, faitPhrase, nomMvt, planDe, enPlan, typesPour, poser, pourquoi, bonneReponse, nomJuste, noter, plafond, ecart, revisionsDues, etapes, lot, nbLecons, aFaire, prochaineEtape, seancesRestantes, restePalier3, aFond, VISES, METIERS, METIER_DE, sautable, sautAuto, objectif, semaineDe, CAPS, examenDu, faitsExamen, TAILLE_EXAMEN, musclesSus, eclat, regionFinie, composer, zones, faitsZone, lancerZone, fermer, trouveMuscle, finirSac, sacDu, gestePossible, A_CACHER, ECARTS, ECARTS_LONGS, suivant, repondre, finir, serieApres, rattrape, jokersRestants, testNouveau, testQuestion, testRepondre, testBilan, testArret, testFait, debute, TEST, testAppliquer, etatNeuf, etatValide, resteJours, estEtoile, maj, min1, min1Lieu, sansAccent, nomsDe, melange, faut, MEMBRE, RETENU, faitsVus };
})(typeof window !== "undefined" ? window : globalThis);
