/* Rotule, les ensembles : une zone du corps montée sous les yeux. L'os d'abord. Puis les muscles posés dessus un par un, devant, puis derrière.
   Puis où chacun s'attache et ce qu'il fait. Demandé par Aleks le 31 déc. 2026. Les données : outils/ensembles.py. La 3D : trois.js (visite). */
"use strict";
const Visite = (() => {
  const place = n => X.PLACE[n], etageDe = n => X.ENS[place(n).ens].etages[place(n).etage], avant = n => { const m = X.ENS[place(n).ens].m; return m.slice(0, m.indexOf(n)); };
  const angle = t => ({ tour: t.tour, pente: t.pente || 0, ...(t.voiles ? { voiles: t.voiles } : {}) });
  /* Ce que la 3D montre : le décor (les os de l'ensemble), puis une étape. Un muscle se pose sur ceux qu'il recouvre, ses chefs en couleur. */
  const decor = x => ({ sq: [...Trois.SQ[x.sq], ...(x.plus || [])], m: x.m, cadre: x.cadre });
  const enPose = n => ({ ...angle(etageDe(n)), pose: n, la: avant(n), chefs: X.chefsDe(n) });
  const enAttache = n => ({ ...angle(etageDe(n)), tache: n, cadre: [n], haut: 170, bouts: mots(n), ...(X.VUS[n] || {}) });
  const enOs = x => ({ tour: x.face ?? x.etages[0].tour, pente: x.pente || 0, os: x.noms.map(k => k[0]), noms: x.noms });
  const etoile = n => X.M[n].e ? " ★" : "", ilFait = n => X.M[n].act.map(a => X.maj(a.t)).join(" · ");
  const PARTS = [["os", "Les os"], ["muscles", "Les muscles"], ["attaches", "Les attaches"], ["touche", "À toi"]];
  /* Les pas d'une visite. s = ce que montre la 3D, sur, titre et mot = les trois lignes dessous. */
  function pas(x, v) {
    const l = [], nb = x.m.length, nbE = x.m.filter(n => X.M[n].e).length;
    if (v.includes("os")) l.push({ part: "os", s: enOs(x), sur: "Les os d'abord", titre: x.nom, mot: "Tout part de là. Les muscles viennent se poser dessus, un par un." });
    if (v === "os") l.push({ part: "os", s: { ...angle(x.etages[x.etages.length - 1]), voiles: undefined, la: x.m }, sur: "Et par-dessus", titre: `${nb} muscles`, mot: `${nbE && nbE < nb ? `Les ${nbE} avec une étoile ★ sont ceux de l'examen. ` : ""}On apprend les os, puis on pose les muscles un par un.` });
    if (v.includes("muscles")) for (const t of x.etages) t.m.forEach(([n, ou], i) => l.push({ part: "muscles", n, s: enPose(n), sur: `${t.nom} · ${i + 1} sur ${t.m.length}`, titre: X.M[n].nom + etoile(n), mot: ou }));
    if (v.includes("attaches")) for (const n of x.m) l.push({ part: "attaches", n, s: enAttache(n), sur: X.M[n].pl ? "Ils s'attachent là" : "Il s'attache là", titre: X.M[n].nom + etoile(n), lignes: [["depart", mots(n)[0], attache(n, "ins")], ["arrivee", mots(n)[1], attache(n, "ter")], ["", X.M[n].pl ? "Ils font" : "Il fait", esc(ilFait(n))]] });
    if (v.includes("touche") && en3d()) l.push({ part: "touche", s: { ...angle(x.etages[0]), voiles: undefined, la: x.m }, sur: "À toi", titre: "Touche un muscle", mot: "Son nom s'affiche. Fais tourner avec le doigt pour voir derrière." });
    return l;
  }
  const en3d = () => !!(window.Trois && Trois.pret3() && window.CORPS3D);
  /* L'image d'une fiche : la même 3D, arrêtée sur un muscle. Appelée par trois.js quand l'écran se monte. */
  function monte(boite, d) { const x = X.ENS[place(d.n).ens]; carte = null; Trois.visite(boite, { ...decor(x), m: d.mode === "pose" ? [...avant(d.n), d.n] : [d.n] }, { pret: (j, refait) => { carte = { j, n: d.n, boite }; if (!refait) j.va(d.mode === "pose" ? enPose(d.n) : { ...enAttache(d.n), cache: d.cache }, true); } }); }
  /* Une flashcard se retourne : même image, même angle, et l'os se colore là où le muscle s'attache. bout : « ins », « ter », ou rien pour les deux. */
  let carte = null; const revele = bout => { if (!carte?.boite.isConnected) return false; carte.j.va({ ...enAttache(carte.n), bout }); return true; };
  let refais = null;   // la 3D arrive après l'écran, ou revient après une panne : on refait l'image en cours
  /* o.libre : la visite entière, depuis « Lire » ou le chemin. Sinon, un morceau au début d'une leçon (v = « os » ou « muscles »). */
  function ecran(x, v, o) {
    const l = pas(x, v), parts = PARTS.filter(p => l.some(k => k.part === p[0])); let i = Math.min(o.k || 0, l.length - 1), jeu = null, touche = null;
    montre(`<section class="ecran visite">${o.libre ? `<div class="tete"><button class="rond" id="quit" aria-label="Retour">${I.retour}</button><span class="marque${x.nom.length > 24 ? " long" : ""}">${esc(x.nom)}</span><span class="rond"></span></div>${parts.length > 1 ? `<div class="parts">${parts.map(([id, nom]) => `<button data-p="${id}">${nom}</button>`).join("")}</div>` : ""}` : barre(o)}
    <div class="v3"></div><div class="dit-v" aria-live="polite"></div>
    <div class="rang-v"><button class="rond" id="avant" aria-label="Revenir en arrière">${I.retour}</button><button class="gros" id="ok"></button></div></section>`);
    const boite = $(".v3");
    const texte = (p = l[i]) => { const m = touche && X.M[touche]; $(".dit-v").innerHTML = m ? `<p class="retour">${esc(etageDe(touche).nom)}</p><h1>${esc(m.nom)}${etoile(touche)}</h1><p>${esc(place(touche).ou)}</p>` : `<p class="retour">${esc(p.sur)}</p><h1>${esc(p.titre)}</h1>${p.lignes ? `<div class="liens-v">${p.lignes.map(([c, a, b]) => `<p>${c ? `<i class="pastille ${c}"></i>` : ""}<b>${a}</b> ${b}</p>`).join("")}</div>` : `<p>${esc(p.mot)}</p>`}`; };
    /* La place du texte ne change pas d'un muscle à l'autre : l'image ne saute pas. */
    const hauteurs = {}, cale = part => { const z = $(".dit-v"); if (!hauteurs[part]) { z.style.height = ""; hauteurs[part] = Math.max(...l.filter(k => k.part === part).map(k => { texte(k); return z.offsetHeight; })); } z.style.height = hauteurs[part] + "px"; };
    const montrePas = direct => {
      const p = l[i]; touche = null; cale(p.part); texte(); $("#ok").textContent = i < l.length - 1 ? "Suivant" : o.libre ? "J'ai fini" : "C'est parti"; $("#avant").disabled = !i; $("#avant").style.visibility = i ? "" : "hidden";
      app.querySelectorAll("[data-p]").forEach(b => b.setAttribute("aria-pressed", b.dataset.p === p.part)); boite.classList.toggle("touchable", p.part === "touche");
      if (jeu) jeu.va(p.s, direct); else if (!en3d()) boite.innerHTML = p.n ? dessin({ vue: D.vues.find(k => k.m.includes(p.n)).id, mode: "montre", n: p.n }) : `<ul class="os-v">${x.noms.map(k => `<li>${esc(k[1])}</li>`).join("")}</ul>`;
      o.note?.(i); window.scrollTo(0, 0);
    };
    const va = k => { i = k; montrePas(false); };
    const arrive = () => { if (!boite.isConnected || !en3d()) return; boite.innerHTML = ""; if (!l.some(k => k.part === "touche") && v.includes("touche")) l.push(...pas(x, "touche")); Trois.visite(boite, decor(x), { pret(j) { jeu = j; j.va(l[i].s, true); if (touche) j.montre(touche); } }); };
    refais = arrive; montrePas(true); arrive();
    boite.addEventListener("touche3d", e => { if (l[i].part !== "touche" || !jeu) return; touche = jeu.quoi(e.detail.x, e.detail.y); jeu.montre(touche); texte(); });
    surClic("#ok", () => i < l.length - 1 ? va(i + 1) : (refais = null, o.suite())); surClic("#avant", () => i && va(i - 1)); surClic("#quit", () => { refais = null; o.quitter(); });
    app.querySelectorAll("[data-p]").forEach(b => b.onclick = () => va(l.findIndex(k => k.part === b.dataset.p)));
  }
  document.addEventListener("load", e => { if (/(corps3d|taches3d)\.js$/.test(e.target.src || "")) refais?.(); }, true);
  /* La liste des ensembles, par partie du corps. */
  const ouEn = x => { const l = X.parcours(E, auj()).filter(k => k.ens === x.id); return l.length ? l.every(k => !X.aFaire(E, k).length && (!k.quiz || X.battu(E, k))) : x.m.every(n => E.cartes[`m${n}.1`] && E.cartes[`m${n}.2`]); };   // un ensemble sans muscle ★ n'a pas d'étape à lui
  function liste() {
    montre(`<section class="ecran"><div class="tete"><button class="rond" id="ret" aria-label="Retour">${I.retour}</button><span class="marque">Lire</span><span class="rond"></span></div>
    <h1 class="question">Les ensembles<small>L'os d'abord, puis ses muscles, un par un</small></h1><div class="liste deux defile">${X.REGIONS.map(([r, nom]) => `<h2 class="rubrique">${esc(nom)}</h2>${X.ENSEMBLES.filter(x => x.r === r).map(x => `<button class="option court" data-e="${x.id}">${esc(x.nom)}<small>${ouEn(x) ? `<b class="su">${I.ok}</b>` : ""}${x.m.length} muscles</small></button>`).join("")}`).join("")}</div></section>`);
    remettre("ensembles"); surClic("#ret", () => ecranFiches()); app.querySelectorAll("[data-e]").forEach(b => b.onclick = () => { garderPlace("ensembles"); entiere(b.dataset.e, liste); });
  }
  const entiere = (id, retour) => ecran(X.ENS[id], "os muscles attaches touche", { libre: true, quitter: retour, suite: retour });
  return { ecran, entiere, liste, monte, revele, pas, enPose, enAttache, decor };
})();
window.Visite = Visite;   // trois.js l'appelle pour l'image d'une fiche
