/* Rotule, les écrans du jeu. Les règles sont dans jeu.js.
   Chargé avant app.js : ce qui vient d'app.js (E, $, montre, dessin, son…) ne sert qu'au moment de jouer. */
"use strict";
const SON_FAUX = [[208, 0], [156, .13]], SON_TIC = [[440, 0]], SON_TOP = [[880, 0]], GAMME = [0, 0, 0, 2, 4, 5, 7, 9, 11, 12];
/* Le son d'une bonne réponse monte d'une note à chaque bonne réponse d'affilée. Toutes les 5, une note de plus. */
const sonJuste = n => (n && n % 5 === 0 ? [...SON_OK, [1320, .18]] : SON_OK).map(([f, t]) => [f * 2 ** (GAMME[Math.min(n || 0, GAMME.length - 1)] / 12), t]);
const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? "s" : ""}`, calme = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const enTete = (titre, droite = '<span class="rond"></span>') => `<div class="tete"><button class="rond" id="ret" aria-label="Fermer">${I.x}</button><span class="marque">${titre}</span>${droite}</div>`;
const vueDe = n => D.vues.find(v => v.m.includes(n)).id;

/* ---------- Partager : le menu du téléphone, sinon on copie. Jamais rien sur la personne. ---------- */
const adresse = () => location.origin + location.pathname.replace(/index\.html$/, "");
async function partage(texte, b) {
  try { if (navigator.share) return await navigator.share({ text: texte }); } catch (e) { if (e.name === "AbortError") return; }
  try { await navigator.clipboard.writeText(texte); const avant = b.innerHTML; b.textContent = "Copié. Colle-le où tu veux."; setTimeout(() => { if (b.isConnected) b.innerHTML = avant; }, 2200); }
  catch (_) { fenetre(`<h1>Copie ce texte</h1><p class="lecture">${esc(texte).replace(/\n/g, "<br>")}</p>`, [{ t: "C'est fait" }]); }
}

/* ---------- Choisir un jeu ---------- */
function ecranJouer() {
  const m = Jeu.mystere(E, auj()), g = E.jeux, n = D.muscles.filter(x => Jeu.carte(E, x.n)).length;
  ecranChoix("Jouer", "À quoi veux-tu jouer ?", [
    { id: "mystere", nom: "Muscle mystère", dit: m.fini ? `${m.gagne ? `Trouvé en ${pluriel(m.essais.length, "essai")}` : "Raté"}. Un autre demain` : m.essais.length ? `Il te reste ${pluriel(Jeu.ESSAIS - m.essais.length, "essai")}` : "Un nouveau chaque jour", icone: "mystere", fort: !m.fini },
    { id: "chrono", nom: "Contre la montre", dit: g.chrono.record ? `Ton record : ${g.chrono.record}` : "2 minutes, 3 erreurs", icone: "chrono" },
    { id: "defi", nom: "Défier un pote", dit: "Les mêmes questions", icone: "defi" },
    { id: "corps", nom: "Le corps en 3D", dit: "Touche un muscle", icone: "cube" },
    { id: "cartes", nom: "Tes cartes", dit: `${n} sur ${D.muscles.length}`, icone: "cartes" }],
  c => ({ mystere: ecranMystere, chrono: () => ecranCourse("chrono"), defi: () => ecranCourse("defi"), corps: () => ecranCorps(), cartes: () => ecranCartes() })[c]());
}

/* ---------- Nommer un muscle : on tape, on touche le bon dans la liste ---------- */
const champNom = aide => `<div class="propose" id="propose"></div><form class="saisie" id="f"><input id="nom" type="text" aria-label="Nom d'un muscle" placeholder="${aide}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" writingsuggestions="false" enterkeyhint="go"><button class="gros" style="width:auto;min-height:54px;font-size:17px">OK</button></form>`;
function branche(sauf, choisi) {
  const c = $("#nom"), p = $("#propose"); let l = [];
  const prend = n => { c.value = ""; p.innerHTML = ""; c.blur(); choisi(n); };
  c.oninput = () => { l = Jeu.cherche(c.value, sauf(), Math.max(1, Math.min(4, Math.floor((app.clientHeight - 124) / 52))));   // clavier ouvert sur un petit écran : 1 à 3 propositions, la case reste visible
    p.innerHTML = l.map(n => `<button type="button" class="rep" data-n="${n}">${esc(X.M[n].nom)}</button>`).join("") || (X.sansAccent(c.value).length > 2 ? `<p class="doux">Aucun muscle avec ce nom.</p>` : ""); p.querySelectorAll("[data-n]").forEach(b => { b.onpointerdown = e => e.preventDefault(); b.onclick = () => prend(+b.dataset.n); }); };
  $("#f").onsubmit = e => { e.preventDefault(); l.length ? prend(l[0]) : c.focus(); };   // « OK » prend le premier de la liste
}

/* ---------- Muscle mystère ---------- */
const CASE = { ok: ["ok", "✓", "pareil"], part: ["part", "≈", "en partie"], non: ["non", "✕", "rien en commun"], flou: ["flou", "?", "on ne sait pas"] };
const COLONNES = [["region", "Région"], ["art", "Bouge"], ["plans", "Plan"], ["nerf", "Nerf"], ["hauteur", "Hauteur"]];
const caseDe = (k, v) => k !== "hauteur" ? CASE[v] : v === 0 ? ["ok", "✓", "c'est lui"] : v > 0 ? ["sens", "↑", "le bon est plus haut"] : ["sens", "↓", "le bon est plus bas"];
const icase = c => `<i class="case ${c[0]}" aria-hidden="true">${c[1]}</i>`;
/* Ce que la fiche dit du muscle, en 4 lignes. */
function profilDit(n) { const p = Jeu.PROFIL[n], nf = p.nerf && p.nerf.l.map(id => X.NERF[id]).filter(Boolean).map(x => X.min1(x.nom).replace(/^nerfs? /, "")); return { region: X.min1(X.NOM_REGION[p.r]), art: p.art.length ? p.art.join(", ") : "il tient, il ne bouge rien", plans: p.plans.length ? p.plans.map(X.min1).join(", ") : "aucun", nerf: nf && nf.length ? nf.join(", ") : "pas dans nos fiches" }; }
function ecranMystere() {
  const j = auj(), m = Jeu.mystere(E, j), but = Jeu.mystereDu(j); if (m.fini) return finMystere();
  montre(`<section class="ecran mystere">${enTete(`Muscle mystère ${Math.max(1, Jeu.numero(j))}`, `<button class="rond" id="regles" aria-label="Comment on joue">${I.mystere}</button>`)}
  <div class="essais defile" id="essais" aria-live="polite"></div><div class="detail" id="detail"></div>${champNom("Ton idée de muscle")}</section>`);
  const regles = `<h1 class="question">Un muscle se cache. Trouve-le.</h1><p>Propose un muscle. On le compare au bon sur 5 points :</p><ul class="regles"><li>${icase(CASE.ok)}Pareil</li><li>${icase(CASE.part)}En partie pareil</li><li>${icase(CASE.non)}Rien en commun</li><li>${icase(CASE.flou)}Les livres ne sont pas d'accord, ou on ne sait pas</li><li>${icase(["sens", "↑"])}Le bon est plus haut dans le corps</li></ul><p class="doux">Tu as ${Jeu.ESSAIS} essais. Un nouveau muscle chaque jour, le même pour tous.</p>`;
  const peint = (k = m.essais.length - 1, neuf) => {
    const l = m.essais.map(n => Jeu.compare(n, but));
    if (!l.length) { $("#essais").innerHTML = regles; return; }
    $("#essais").innerHTML = `<div class="colonnes" aria-hidden="true">${COLONNES.map(c => `<span>${c[1]}</span>`).join("")}</div>` + l.map((c, i) => `<button class="essai${neuf && i === k ? " neuf" : ""}" data-k="${i}" aria-pressed="${i === k}" aria-label="${esc(X.M[m.essais[i]].nom)}. ${COLONNES.map(([a, nom]) => `${nom} : ${caseDe(a, c[a])[2]}`).join(". ")}"><b>${esc(X.M[m.essais[i]].nom)}</b><span class="cases">${COLONNES.map(([a]) => icase(caseDe(a, c[a]))).join("")}</span></button>`).join("");
    const d = profilDit(m.essais[k]), c = l[k], ind = Jeu.indices(m.essais, but);
    $("#detail").innerHTML = `${COLONNES.map(([a, nom]) => `<p>${icase(caseDe(a, c[a]))}<b>${nom}</b><span>${a === "hauteur" ? caseDe(a, c[a])[2] : esc(d[a])}</span></p>`).join("")}${ind.map(t => `<p class="pouce"><b>Indice</b><span>${esc(t)}</span></p>`).join("")}`;
    app.querySelectorAll("[data-k]").forEach(b => b.onclick = () => peint(+b.dataset.k)); if (neuf) $("#essais").scrollTop = 1e5;
  };
  peint(); $("#essais").scrollTop = 1e5; surClic("#ret", accueil); surClic("#regles", () => fenetre(`<div class="mystere">${regles}</div>`, [{ t: "Compris" }]));
  branche(() => m.essais, n => { Jeu.essaie(E, j, n); garde(); peint(undefined, true); const ici = $(".ecran"); if (!m.fini) return son(SON_TIC); son(m.gagne ? SON_FIN : SON_FAUX); $("#nom").disabled = true; setTimeout(() => { if (ici.isConnected) finMystere(); }, calme() ? 300 : 1200); });
}
function finMystere() {
  const j = auj(), m = Jeu.mystere(E, j), but = Jeu.mystereDu(j), x = X.M[but], g = Jeu.grilleMystere(m.essais, but);
  montre(`<section class="ecran centre">${enTete(`Muscle mystère ${Math.max(1, Jeu.numero(j))}`)}<h1>${m.gagne ? `Trouvé en ${pluriel(m.essais.length, "essai")}` : "Raté pour aujourd'hui"}</h1><p class="doux" style="padding:2px 0 8px">${m.gagne ? "" : "C'était : "}<b>${esc(x.nom)}</b>. Un autre demain.</p>
  <div class="scene">${dessin({ vue: vueDe(but), mode: "montre", n: but })}</div><p class="grille-m" role="img" aria-label="Tes essais, en couleurs">${g.replace(/\n/g, "<br>")}</p>
  <p class="stats"><span>Trouvés <b>${m.gagnes} sur ${m.n}</b></span><span>D'affilée <b>${m.serie}</b></span><span>Record <b>${m.mieux}</b></span></p>
  <button class="gros" id="part">Montrer à un pote<small>Sans donner la réponse</small></button><button class="lien" id="fiche">Lire sa fiche</button></section>`);
  surClic("#ret", ecranJouer); surClic("#fiche", () => voirMuscle(but, finMystere));
  surClic("#part", () => partage(`Rotule, muscle mystère ${Math.max(1, Jeu.numero(j))} : ${m.gagne ? m.essais.length : "X"}/${Jeu.ESSAIS}\n${g}\n${adresse()}`, $("#part")));
}
/* La fiche d'un seul muscle, puis on revient d'où on vient. */
const voirMuscle = (n, retour) => ecranFiche({ ...X.CARTES[`m${n}.1`], t: "tout" }, { haut: `<div class="tete"><button class="rond" id="quit" aria-label="Retour">${I.retour}</button><span class="marque">Fiche</span><span class="rond"></span></div>`, quitter: retour, suite: retour });

/* ---------- Contre la montre, et défi ---------- */
let course = null;   // la partie en cours : rien n'est gardé si on quitte l'appli au milieu
const tempsDit = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
const reglesCourse = () => `<ul class="regles grandes"><li>${I.vie}3 erreurs et c'est fini</li><li>${I.chrono}5 justes d'affilée : 5 secondes en plus</li><li>${I.haltere}C'est de plus en plus dur</li></ul>`;
/* contre : le score d'un pote, avec le numéro de sa série */
function ecranCourse(mode, contre) {
  Jeu.cale(E); const r = E.jeux.chrono.record, [grand, titre, phrase] = contre ? [contre.score, "Un pote te défie", "C'est son score. Tu joues les mêmes questions."] : mode === "defi" ? ["VS", "Défie un pote", "Tu joues une série. Tu lui envoies le lien, il joue les mêmes questions."] : r ? [r, "Ton record", "Les questions viennent surtout de ce que tu as déjà vu."] : ["2:00", "Contre la montre", "Les questions viennent surtout de ce que tu as déjà vu."];
  montre(`<section class="ecran centre">${enTete(contre ? "Rotule" : mode === "defi" ? "Défi" : "Contre la montre")}<div class="pousse"></div><p class="score">${grand}</p><h1 style="padding:6px 0">${titre}</h1><p class="doux">${phrase}</p>${reglesCourse()}${contre && !contre.pareil ? `<p class="petit doux">Vous n'avez pas la même version de Rotule : quelques questions peuvent changer.</p>` : ""}<div class="pousse"></div><button class="gros" id="go">C'est parti</button></section>`);
  surClic("#ret", () => contre ? retourDefi() : ecranJouer()); surClic("#go", () => pars(mode, contre));
}
const retourDefi = () => { propreAdresse(); E.test ? accueil() : E.testEnCours ? suiteTest() : ecranDepart(); };
const propreAdresse = () => { if (location.hash.startsWith("#defi=")) history.replaceState(null, "", location.pathname + location.search); };
function pars(mode, contre) {
  propreAdresse(); const graine = contre ? contre.graine : (Math.random() * 4294967296) >>> 0, c = { mode, contre, graine, p: Jeu.partie(graine, mode === "chrono" ? E : null), reste: Jeu.TEMPS * 1000, arret: true, t: 0, tic: 10 }; course = c;
  let n = 3; const compte = () => { if (course !== c) return; if (!n) { c.h = setInterval(() => tourne(c), 100); return questionCourse(); } montre(`<section class="ecran centre"><div class="pousse"></div><p class="score depart">${n}</p><div class="pousse"></div></section>`); son(n === 1 ? SON_TOP : SON_TIC); n--; setTimeout(compte, calme() ? 350 : 650); }; compte();
}
/* L'heure tourne seulement pendant qu'on cherche. Pas pendant une correction, ni quand l'appli est cachée. */
function tourne(c) {
  if (course !== c) return clearInterval(c.h); const t = performance.now(), d = t - c.t; c.t = t; if (c.arret || document.hidden || d > 1500) return; c.reste -= d; peintCourse(c);
  if (c.reste <= 0) finCourse(); else if (c.reste < c.tic * 1000) { if (c.tic <= 5) son(SON_TIC); c.tic--; }
}
function peintCourse(c) { const j = $(".temps i"), t = $("#temps"); if (!j) return; j.style.width = Math.max(0, Math.min(100, c.reste / Jeu.TEMPS / 10)) + "%"; const s = tempsDit(c.reste); if (t.textContent !== s) t.textContent = s; $(".course").classList.toggle("vite", c.reste < 15000); }
const hautCourse = c => `<div class="barre course"><button class="rond" id="quit" aria-label="Arrêter la partie">${I.x}</button><div class="jauge temps" aria-hidden="true"><i style="width:${Math.min(100, c.reste / Jeu.TEMPS / 10)}%"></i></div><b id="temps" role="timer" aria-live="off">${tempsDit(c.reste)}</b><span class="vies" role="img" aria-label="${pluriel(c.p.vies, "vie")}">${[0, 1, 2].map(i => `<i class="${i < c.p.vies ? "" : "perdue"}">${I.vie}</i>`).join("")}</span><b class="pts" aria-label="Score">${c.p.score}</b></div>`;
function questionCourse() {
  const c = course; if (!c) return; const q = c.p.vies > 0 && c.reste > 0 && c.p.suivante(); if (!q) return finCourse();
  ecranQuestion(q, { haut: hautCourse(c), fait: 0, vite: true, quitter: finCourse, suite: () => { if (course === c) questionCourse(); }, rendu: ok => {
    c.arret = true; const plus = Jeu.joue(c.p, q, ok); if (plus) { c.reste = Math.min(c.reste + plus * 1000, Jeu.TEMPS * 1000); peintCourse(c); $(".course")?.insertAdjacentHTML("beforeend", `<span class="plus">+${plus} s</span>`); }
    $(".pts").textContent = c.p.score; if (ok) $(".pts").classList.add("bat"); else { $(".vies").children[c.p.vies].classList.add("perdue", "part"); son(SON_FAUX); navigator.vibrate?.([30, 50, 30]); } return c.p.affilee; } });
  c.arret = false; c.t = performance.now();
}
function finCourse() {
  const c = course; if (!c) return; course = null; clearInterval(c.h); const p = c.p, j = auj(), contre = c.contre; let haut, titre, phrase, boutons, rate = false;
  const retour = p.rates.length ? `<div class="rates defile"><h2 class="rubrique">Ce que tu as raté</h2>${p.rates.map(({ q }) => `<p><b>${esc(X.bonneReponse(q))}</b>${esc(X.pourquoi(q, q.bon).t)}</p>`).join("")}</div>` : "";
  if (c.mode === "chrono") { const r = Jeu.finChrono(E, p, j); haut = "Contre la montre"; titre = r.battu && r.avant ? "Nouveau record" : r.battu ? "Ton premier record" : p.score === r.record ? "Record égalé" : `Ton record : ${r.record}`; phrase = r.reviennent ? `${r.reviennent > 1 ? "Tes erreurs reviennent" : "Ton erreur revient"} demain en révision.` : p.mieux > 4 ? `${p.mieux} justes d'affilée.` : ""; son(r.battu ? SON_FIN : SON_OK);
    boutons = [["go", "gros", "Rejouer"], ["second", "lien", "Défier un pote"]]; }
  else { Jeu.cale(E); const d = E.jeux.defi; d.n++; Jeu.ramene(E, p, j); haut = "Défi"; const ecart = contre && p.score - contre.score; if (ecart > 0) d.gagnes++; rate = ecart < 0; titre = !contre ? "Ta série est prête" : ecart > 0 ? `Gagné, ${p.score} à ${contre.score}` : ecart < 0 ? `Perdu, ${p.score} à ${contre.score}` : `Égalité, ${p.score} partout`; phrase = !contre ? "Envoie-la : ton pote aura les mêmes questions." : ""; son(!contre || ecart >= 0 ? SON_FIN : SON_OK);
    boutons = !contre ? [["envoie", "gros", "Envoyer le défi"], ["go", "lien", "Rejouer une autre série"]] : E.test ? [["go", "gros", "Revanche"], ["score", "lien", "Lui envoyer mon score"]] : [["debut", "gros", "Apprendre avec Rotule"], ["go", "lien", "Revanche"]]; }
  garde();
  montre(`<section class="ecran centre">${enTete(haut)}<p class="score" style="padding-top:4px">${p.score}</p><h1 style="padding:4px 0 2px">${titre}</h1>${phrase ? `<p class="doux">${phrase}</p>` : ""}${innerHeight > 640 || !retour ? `<div class="${retour ? "" : "pousse "}scene-f"><canvas class="fonte" aria-hidden="true"></canvas></div>` : ""}${retour}${boutons.map(([id, cl, t]) => `<button class="${cl}" id="${id}">${t}</button>`).join("")}</section>`);
  const k = $(".scene-f .fonte"); if (k) { FONTE.taille(k, innerHeight > 760 ? 165 : 118); FONTE.joue(k, { kg: Jeu.cale(E).barre.max, rate }); }
  surClic("#ret", () => contre ? retourDefi() : ecranJouer()); surClic("#go", () => pars(c.mode === "chrono" ? "chrono" : "defi")); surClic("#second", () => ecranCourse("defi")); surClic("#debut", retourDefi);
  surClic("#envoie", () => partage(`Je te défie sur Rotule, l'appli pour apprendre le corps humain. J'ai fait ${p.score} en 2 minutes. Fais mieux : ${adresse()}${Jeu.lienDefi(c.graine, p.score)}`, $("#envoie")));
  surClic("#score", () => partage(`Ton défi Rotule : j'ai fait ${p.score}, tu avais fait ${contre.score}. ${adresse()}`, $("#score")));
}

/* ---------- Le corps en 3D : explorer, et la chasse ---------- */
/* Les noms des os, comme dans les fiches. Les 5 derniers viennent du modèle 3D (BodyParts3D) : un nom, jamais un fait. */
const NOM_OS = { cervicales: "vertebres-cervicales", thoraciques: "vertebres-thoraciques", lombaires: "vertebres-lombaires", manubrium: "sternum", xiphoide: "sternum", "main-p1": "phalanges-main", "main-p2": "phalanges-main", "main-p3": "phalanges-main", crane: "Crâne", mandibule: "Mandibule", cuboide: "Os cuboïde", disques: "Disques intervertébraux", cartilages: "Cartilages des côtes" };
function nomOs(k) { k = k.replace("~", ""); const o = X.OS[k] || X.OS[NOM_OS[k]]; return o ? { nom: o.nom, dit: o.fait } : { nom: NOM_OS[k] || X.maj(k), dit: "" }; }
let laisse = null;   // la vue où on en était, pour y revenir après une fiche
/* pret(jeu) quand le corps est affiché ; touche(quoi) à chaque toucher */
function corpsLibre(o) {
  const b = $("#libre"), lance = () => { if (!b.isConnected) return; const g = window.CORPS3D && window.Trois?.explore(b, o); if (!g) b.innerHTML = `<p class="doux">${sans3d || window.CORPS3D ? "Ton téléphone n'affiche pas la 3D ici. Les fiches ont les dessins." : "Le corps arrive…"}</p>`; return !!g; };
  if (!lance() && !window.CORPS3D && !sans3d) { const s = document.querySelector('script[src="corps3d.js"]'); for (const e of ["load", "error"]) s?.addEventListener(e, () => setTimeout(() => { if (b.isConnected) { b.innerHTML = ""; lance(); } }), { once: true }); }
}
function ecranCorps(n) {
  montre(`<section class="ecran libre-e">${enTete("Le corps en 3D", `<button class="rond" id="loupe" aria-label="Chercher un muscle">${I.loupe}</button>`)}<div class="dessin modele libre" id="libre" role="img" aria-label="Le corps en 3D. Pour trouver un muscle par son nom, utilise la loupe."></div><div class="lu" id="lu" aria-live="polite"></div></section>`);
  let g = null; const lu = $("#lu");
  const repos = () => { const k = g?.manque() || 0; lu.innerHTML = `<p><b>Touche un muscle ou un os</b><small>1 doigt : tourner. 2 doigts : zoomer.</small></p><div class="deux-b"><button class="option" id="chasse">${I.cible}La chasse</button><button class="option" id="remet">${k ? `Remettre ${k > 1 ? `les ${k}` : "le muscle"}` : "Vue entière"}</button></div>`; surClic("#chasse", ecranChasse); surClic("#remet", () => { k ? g?.remet() : g?.recule(); repos(); }); };
  const dit = p => {
    if (!p) { g.choisit(null); return repos(); } g.choisit(p);
    if (p.os || p.tendon) { const a = p.tendon && X.ART["l-calcaneen"], o = a ? { nom: a.nom, dit: a.fait } : nomOs(p.os); lu.innerHTML = `<p><b>${esc(o.nom)}</b><small>${esc(o.dit)}</small></p>`; return; }
    const m = X.M[p.n]; lu.innerHTML = `<p><b>${esc(m.nom)}${m.e ? " ★" : ""}</b><small>${esc(m.act.slice(0, 2).map(a => a.t).join(". "))}</small></p><div class="deux-b"><button class="option" id="sa">${I.livre}Sa fiche</button><button class="option" id="ote">L'enlever</button></div>`;
    const t = $("#lu p"); if (t.scrollHeight > t.clientHeight + 1) t.classList.add("court");   // nom sur 2 lignes : une seule ligne d'action, jamais coupée par les boutons
    surClic("#sa", () => { laisse = g.garde(); voirMuscle(p.n, () => ecranCorps(p.n)); }); surClic("#ote", () => { g.enleve(p.n); repos(); });
  };
  const va = k => { g.montre(k); dit({ n: k }); };
  repos(); surClic("#ret", () => { laisse = null; ecranJouer(); });
  surClic("#loupe", () => { fenetre(`<h1>Trouve un muscle</h1><div class="mystere">${champNom("Son nom")}</div>`, [{ t: "Annuler", lien: true }]); branche(() => [], k => { $(".fenetre")?.remove(); if (g) va(k); }); $("#nom").focus({ preventScroll: true }); });
  corpsLibre({ touche: p => dit(p), pret: (x, rendue) => { g = x; if (rendue) return; if (n) { laisse ? g.reprend(laisse) : g.montre(n); dit({ n }); } laisse = null; } });
}
/* La chasse : un nom, 10 fois. On touche le muscle sur le corps. */
function ecranChasse() {
  let g = null, liste = null, i = 0, justes = 0, fini = false; const rates = [];
  montre(`<section class="ecran libre-e"><div class="barre"><button class="rond" id="ret" aria-label="Arrêter la chasse">${I.x}</button><div class="jauge" role="progressbar" aria-valuemin="0" aria-valuemax="${Jeu.CIBLES}"><i style="width:3%"></i></div><b class="pts" aria-label="Justes">0</b></div><h1 class="question" id="cible">La chasse</h1><div class="dessin modele libre" id="libre" role="img" aria-label="Le corps en 3D"></div><div class="lu" id="lu" aria-live="polite"></div></section>`);
  const lu = $("#lu"), pose = () => { fini = false; if (i >= liste.length) return bilanChasse(justes, liste.length, rates); $(".jauge i").style.width = Math.max(3, 100 * i / liste.length) + "%"; $("#cible").textContent = X.M[liste[i]].nom; lu.innerHTML = `<p><b>Touche ce muscle</b><small>1 doigt : tourner. 2 doigts : zoomer.</small></p><div class="deux-b"><button class="option" id="passe">Je ne sais pas</button><button class="option" id="remet">Vue entière</button></div>`; surClic("#passe", () => juge(null)); surClic("#remet", () => g.recule()); g.choisit(null); };
  const juge = n => {
    if (fini || !g) return; fini = true; const bon = liste[i], ok = n === bon, ici = $(".ecran"); i++;
    if (ok) { justes++; g.juge(bon); son(sonJuste(justes)); $(".pts").textContent = justes; lu.innerHTML = `<p class="bien"><b>${I.ok}Juste</b><small>${esc(X.M[bon].act[0].t)}</small></p>`; return void setTimeout(() => { if (ici.isConnected) pose(); }, 900); }
    rates.push(bon); son(SON_FAUX); g.juge(bon, n); g.montre(bon); lu.innerHTML = `<p><b>${n === null ? "Il est là, en vert" : `Ça, c'est : ${esc(X.min1(X.M[n].nom))}`}</b><small>${n === null ? esc(X.M[bon].act[0].t) : `${esc(X.M[bon].nom)} est en vert`}</small></p><button class="gros" id="go">Continuer</button>`; surClic("#go", pose);
  };
  lu.innerHTML = `<p><b>Le corps arrive…</b></p>`; surClic("#ret", () => ecranCorps());
  corpsLibre({ touche: p => { if (p && p.n) juge(p.n); }, pret: (x, rendue) => { g = x; if (rendue) return; liste = Jeu.chasse(E, (Math.random() * 4294967296) >>> 0, g.voit()); pose(); } });
}
function bilanChasse(justes, sur, rates) {
  Jeu.cale(E); const c = E.jeux.chasse, avant = c.record; c.n++; c.record = Math.max(avant, justes); const k = Jeu.ramene(E, { rates: rates.map(n => ({ q: { f: `m${n}.nom` } })) }, auj()); garde(); son(SON_FIN);
  montre(`<section class="ecran centre">${enTete("La chasse")}<div class="pousse"></div><p class="score">${justes}<span style="font-size:26px;letter-spacing:0"> sur ${sur}</span></p><h1 style="padding:6px 0">${justes === sur ? "Rien ne t'échappe" : justes > avant && avant ? "Nouveau record" : `Ton record : ${c.record}`}</h1>${k ? `<p class="doux">${k > 1 ? "Tes erreurs reviennent" : "Ton erreur revient"} demain en révision.</p>` : ""}${rates.length ? `<div class="rates"><h2 class="rubrique">À revoir</h2><p>${rates.map(n => esc(X.M[n].nom)).join(", ")}</p></div>` : ""}<div class="pousse"></div><button class="gros" id="go">Rejouer</button><button class="lien" id="fin">Explorer le corps</button></section>`);
  surClic("#ret", ecranJouer); surClic("#go", ecranChasse); surClic("#fin", () => ecranCorps());
}

/* ---------- Tes cartes ---------- */
const FAIT_DIT = { nom: "son nom", act: "ce qu'il fait", ins: "son origine", ter: "sa terminaison" }, faitDit = (n, k) => X.sensLibre(n) && (k === "ins" || k === "ter") ? "ses deux attaches" : FAIT_DIT[k];
let cartesPlace = 0;
function ecranCartes() {
  Jeu.cale(E); const niv = Object.fromEntries(D.muscles.map(m => [m.n, Jeu.carte(E, m.n)])), nb = k => D.muscles.filter(m => niv[m.n] >= k).length, regions = X.REGIONS.map(r => [r[1], D.muscles.filter(m => m.r === r[0])]).filter(r => r[1].length);
  montre(`<section class="ecran">${enTete("Tes cartes")}<p class="rangs">${[1, 2, 3, 4].map(k => `<span><i class="medaille r${k}"></i>${Jeu.CARTES[k]}<b>${nb(k)}</b></span>`).join("")}</p>
  <div class="defile paquet">${regions.map(([nom, l]) => `<h2 class="rubrique">${esc(nom)} · ${l.filter(m => niv[m.n]).length} sur ${l.length}</h2><div class="cartes-m">${l.sort((a, b) => +!a.e - +!b.e || a.n - b.n).map(m => `<button class="carte-m r${niv[m.n]}" data-n="${m.n}" aria-label="${niv[m.n] ? `${esc(m.nom)}, ${Jeu.CARTES[niv[m.n]].toLowerCase()}` : "Carte à découvrir"}"><canvas width="176" height="176"></canvas><span>${niv[m.n] ? esc(m.nom) : "?"}</span></button>`).join("")}</div>`).join("")}</div></section>`);
  const p = $(".paquet"); p.scrollTop = cartesPlace; surClic("#ret", () => { cartesPlace = 0; ecranJouer(); }); app.querySelectorAll("[data-n]").forEach(b => b.onclick = () => { cartesPlace = p.scrollTop; ficheCarte(+b.dataset.n); });
  // les images se peignent quand elles arrivent à l'écran, une par une
  const file = []; let peint = false; const suite = () => { peint = false; if (!p.isConnected) return; const c = file.shift(); if (!c) return; if (window.CORPS3D) { const n = +c.parentNode.dataset.n; if (window.Trois?.vignette(n, c, !niv[n])) c.classList.add("la"); vas(); } else setTimeout(() => { file.unshift(c); vas(); }, 400); }, vas = () => { if (!peint && file.length && !sans3d) { peint = true; requestAnimationFrame(suite); } };
  const o = new IntersectionObserver(l => { for (const e of l) if (e.isIntersecting) { o.unobserve(e.target); file.push(e.target); } vas(); }, { root: p, rootMargin: "200px" }); app.querySelectorAll(".carte-m canvas").forEach(c => o.observe(c));
}
function ficheCarte(n) {
  const m = X.M[n], c = Jeu.carte(E, n), l = [...new Set(Jeu.pourMonter(E, n).map(id => faitDit(n, X.FAITS[id].k)))].filter(Boolean), reste = l.length ? ` Il manque : ${l.join(", ")}.` : "";
  const mot = !c ? `Tu la gagnes en apprenant ce muscle. Tu le vois ici : ${X.min1(X.ENS[X.PLACE[n].ens].nom)}.` : c === 1 ? `Pour l'argent : retrouve tout au rappel du lendemain.${reste}` : c === 2 ? `Pour l'or : sache-le encore au rappel J7.${reste}` : c === 3 ? `Pour le diamant : sache-le encore au rappel J14.${reste}` : "Tu ne l'oublieras pas de sitôt.";
  fenetre(`<div class="grande-carte r${c}">${dessin({ vue: vueDe(n), mode: "montre", n })}</div><h1>${c ? esc(m.nom) : "Carte à découvrir"}<small class="rang-c">${Jeu.CARTES[c]}</small></h1><p>${esc(mot)}</p>`, [...(c ? [{ t: "Lire sa fiche", f: () => voirMuscle(n, ecranCartes) }] : []), { t: "Fermer", lien: !!c }]); window.Trois?.monte(app);
}

/* ---------- Ta barre ---------- */
/* fete : elle vient de passer un cap, on le fête puis on continue. avant : ce qu'elle pesait avant la leçon */
function ecranBarre(fete, avant) {
  const kg = Jeu.cale(E).barre.max, r = Jeu.rang(kg), suiv = Jeu.RANGS[r + 1], de = Jeu.RANGS[r][0]; if (fete) son([[392, 0], [523, .1], [659, .2], [784, .3], [1047, .44]]);
  montre(`<section class="ecran centre barre-e">${fete ? '<div class="pousse"></div>' : enTete("Ta barre")}<canvas class="fonte pose" aria-hidden="true"></canvas><p class="score${fete ? " bat" : ""}"><b>${String(kg).replace(".", ",")}</b><span style="font-size:26px;letter-spacing:0"> kg</span></p><h1>${Jeu.RANGS[r][1]}</h1>
  <p class="doux" style="padding:4px 0 12px">${fete ? `${FONTE.nom} passe un cap. Il soulève ce que tu sais.` : `${FONTE.nom} soulève ce que tu sais. Un fait encore su au rappel J7 compte à fond. La barre ne redescend jamais.`}</p>
  ${suiv ? `<div class="vers"><span>Prochain cap : <b>${suiv[1]}, ${suiv[0]} kg</b></span><i class="barre2"><i class="r" style="width:${Math.max(3, 100 * (kg - de) / (suiv[0] - de))}%"></i></i></div>` : ""}
  ${fete ? '<div class="pousse"></div>' : `<ol class="echelle defile">${Jeu.RANGS.map(([k, nom], i) => `<li class="${i < r ? "fait" : i === r ? "ici" : ""}"><span>${nom}</span><b>${k} kg</b></li>`).join("")}</ol>`}
  <button class="gros" id="go">${fete ? "Continuer" : "Montrer à un pote"}</button>${fete ? `<button class="lien" id="part">Montrer à un pote</button>` : ""}</section>`);
  if (fete && avant < kg) compte($(".score b"), avant, kg, x => String(ronds(avant, kg)(x)).replace(".", ","), 900, 260);
  const f = $(".fonte"); FONTE.taille(f, innerHeight < 620 ? 94 : innerHeight < 740 ? 118 : 165); FONTE.joue(f, { kg, choc: () => $(".score")?.animate?.([{ transform: "none" }, { transform: "translateY(3px)" }, { transform: "none" }], 170) });
  const montrer = s => () => partage(`Ma barre Rotule : ${Jeu.kg(kg)}. Rang : ${Jeu.RANGS[r][1]}. Chaque kilo, c'est un bout du corps humain que je connais. Et toi, tu soulèves combien ? ${adresse()}`, $(s));
  surClic("#ret", accueil); if (fete) { surClic("#go", fete); surClic("#part", montrer("#part")); } else surClic("#go", montrer("#go")); $(".echelle .ici")?.scrollIntoView({ block: "center" });
}
