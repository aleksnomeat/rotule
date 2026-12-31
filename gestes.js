/* Rotule, les gestes : un bonhomme en traits qui fait chaque exo, dessiné par nous. Deux positions par exo (A : départ de l'effort, B : fin de l'effort, puis M et C pour les gestes en plusieurs temps), l'appli calcule le reste.
   Angles en degrés : 0 à droite, 90 en bas, -90 en haut. t bassin vers épaules, u haut du dos, n cou, c cuisse, j jambe, p pied, b bras, a avant-bras ; 2 = l'autre côté.
   v : c de côté, f de face, t vu depuis la tête (couché) ou penché, d de dessus, a avant-bras seul, m manche vu de face. k : le point qui reste en place. */
(racine => {
"use strict";
const SOL = ["l", 4, 94, 96, 94], RACK = { b: 125, a: -70 }, CH = ["cheville", 42, 91];
const G = {
  "squat": { k: CH, A: { t: -62, c: 8, j: 112, b: 150, a: -45 }, B: RACK, o: [SOL, ["d", "epaule", 7]] },
  "squat-avant": { k: CH, A: { t: -75, c: 8, j: 115, b: 5, a: -160 }, B: { b: 5, a: -160 }, o: [SOL, ["d", "main", 7]] },
  "souleve-de-terre": { k: ["cheville", 40, 91], A: { t: -22, c: 18, j: 108 }, B: {}, o: [SOL, ["d", "main", 9]] },
  "souleve-de-terre-sumo": { k: ["cheville", 40, 91], A: { t: -42, c: 6, j: 104 }, B: {}, o: [SOL, ["d", "main", 9]] },
  "souleve-de-terre-roumain": { k: ["cheville", 40, 91], A: { t: -12, c: 72, j: 92, b: 106, a: 106 }, B: { t: -90, c: 80, j: 100 }, o: [SOL, ["d", "main", 8]] },
  "fente-montee-de-marche": { k: ["cheville", 62, 91], A: { c: 5, j: 92 }, B: { c: 50, j: 95 }, pied2: [24, 87], o: [SOL, ["h", "main"]] },
  "fente-bulgare": { k: ["cheville", 62, 91], A: { c: 5, j: 92 }, B: { c: 50, j: 95 }, pied2: [17, 69], o: [SOL, ["l", 6, 72, 26, 72], ["l", 10, 72, 10, 94], ["l", 22, 72, 22, 94], ["h", "main"]] },
  "hip-thrust": { k: ["epaule", 24, 64], A: { t: -145, n: -150, b: 35, a: 35, p: 0 }, B: { t: -180, n: -165, b: 0, a: 0, p: 0 }, pied: [70, 91], o: [SOL, ["l", 12, 68, 30, 68], ["l", 15, 68, 15, 94], ["l", 27, 68, 27, 94], ["d", "hanche", 7]] },
  "leg-curl": { k: ["hanche", 42, 62], A: { t: 180, c: 0, j: 4, p: -86, b: 100, a: 110 }, B: { t: 180, c: 0, j: -108, p: -198, b: 100, a: 110 }, o: [SOL, ["l", 14, 66, 60, 66], ["l", 22, 66, 22, 94], ["l", 52, 66, 52, 94], ["d", "cheville", 4]] },
  "leg-extension": { k: ["hanche", 36, 60], A: { t: -97, c: 0, j: 95, p: 0, b: 80, a: 60 }, B: { t: -97, c: 0, j: 6, p: -84, b: 80, a: 60 }, o: [SOL, ["l", 26, 64, 54, 64], ["l", 29, 64, 26, 32], ["l", 40, 64, 40, 94], ["d", "cheville", 4]] },
  "mollets-debout": { k: ["orteil", 56, 87], A: { p: -22, ...RACK }, B: { p: 42, ...RACK }, o: [SOL, ["l", 51, 89, 64, 89], ["l", 51, 89, 51, 94], ["l", 64, 89, 64, 94], ["d", "epaule", 6]] },
  "mollets-assis": { k: ["hanche", 34, 62], A: { t: -92, c: 5, j: 90, p: -20, b: 50, a: 20 }, B: { t: -92, c: -5, j: 90, p: 24, b: 48, a: 12 }, o: [SOL, ["l", 24, 66, 46, 66], ["l", 34, 66, 34, 94], ["l", 57, 87, 68, 87], ["l", 57, 87, 57, 94], ["l", 68, 87, 68, 94], ["d", "genou", 5]] },
  "planche-copenhague": { k: ["epaule", 24, 72], A: { t: -176, n: -170, c: -7, j: -7, c2: 14, j2: 12, p: -80, p2: -60, b: 90, a: 175, b2: -84, a2: -84 }, o: [["l", 4, 87, 96, 87], ["l", 78, 70, 96, 70], ["l", 81, 70, 81, 87], ["l", 93, 70, 93, 87]] },
  "gainage-lateral": { k: ["epaule", 24, 72], A: { t: -170, n: -165, c: 10, j: 10, p: -70, b: 90, a: 175, b2: -84, a2: -84 }, o: [["l", 4, 87, 96, 87]] },
  "developpe-couche": { v: "t", A: { b: 8, a: -92 }, B: { b: -82, a: -90 }, o: [SOL, ["barre", 44, 9]] },
  "ecarte-couche": { v: "t", A: { b: 2, a: -28 }, B: { b: -80, a: -96 }, o: [SOL, ["h", "main"]] },
  "oiseau-face-pull": { v: "t", penche: 1, A: { b: 86, a: 88 }, B: { b: 0, a: 6 }, o: [SOL, ["h", "main"]] },
  "developpe-militaire": { v: "f", k: ["cheville", 57, 90], A: { b: 48, a: -84 }, B: { b: -74, a: -94 }, o: [SOL, ["barre", 40, 6]] },
  "elevations-laterales": { v: "f", k: ["cheville", 57, 90], A: { b: 82, a: 86 }, B: { b: 0, a: 2 }, o: [SOL, ["h", "main"]] },
  "shrugs": { v: "f", k: ["cheville", 57, 90], A: { b: 86, a: 88, e: 0 }, B: { b: 86, a: 88, e: 6 }, o: [SOL, ["h", "main"]] },
  "tractions": { v: "f", k: ["main", 71, 10], A: { b: -72, a: -88 }, B: { b: 48, a: -84 }, o: [["l", 8, 10, 92, 10]] },
  "tirage-vertical": { v: "f", k: ["hanche", 55, 66], A: { b: -66, a: -86, c: 60, j: 90 }, B: { b: 50, a: -84, c: 60, j: 90 }, o: [SOL, ["barre", 36, 0], ["corde", 50, 0], ["l", 36, 70, 64, 70], ["l", 50, 70, 50, 94]] },
  "serrer-les-cuisses-a-l-elastique": { v: "f", k: ["cheville2", 40, 90], A: { c: 58, j: 58, c2: 90, j2: 90 }, B: { c: 96, j: 96, c2: 90, j2: 90 }, o: [SOL, ["l", 97, 70, 97, 94], ["corde", 97, 86, "cheville"]] },
  "dips": { k: ["main", 50, 54], A: { t: -72, c: 98, j: 165, b: 172, a: 88, p: 70 }, B: { t: -86, c: 98, j: 165, p: 70 }, o: [["l", 40, 55, 62, 55], ["l", 44, 55, 44, 94], ["l", 58, 55, 58, 94]] },
  "tractions-en-supination": { k: ["main", 54, 12], A: { b: -87, a: -93, c: 95, j: 125, p: 40 }, B: { t: -96, b: 72, a: -74, c: 90, j: 120, p: 40 }, o: [["d", "main", 2.5]] },
  "rowing": { k: ["cheville", 36, 91], A: { t: -24, c: 58, j: 104 }, B: { t: -24, c: 58, j: 104, b: 172, a: 92 }, o: [SOL, ["d", "main", 7]] },
  "curl": { k: ["cheville", 46, 91], A: { a: 82 }, B: { a: -58 }, o: [SOL, ["h", "main"]] },
  "curl-marteau": { k: ["cheville", 46, 91], A: { a: 82 }, B: { a: -58 }, o: [SOL, ["marteau", "main"]] },
  "releve-de-jambes-suspendu": { k: ["main", 46, 5], A: { b: -88, a: -92 }, B: { t: -68, u: -92, n: -90, c: -14, j: 40, p: -30, b: -88, a: -92 }, o: [["d", "main", 2.5]] },
  "presse-a-cuisses": { k: ["hanche", 32, 74], A: { t: -140, p: -118, b: 60, a: 40 }, B: { t: -140, p: -118, b: 60, a: 40 }, piedA: [53, 60], piedB: [66, 52], o: [SOL, ["l", 26, 80, 6, 56], ["l", 24, 80, 40, 80], ["plaque"], ["l", 32, 80, 32, 94]] },
  "leg-curl-nordique": { k: ["genou", 38, 88], A: { t: -38, c: 142, j: 180, p: 180, b: 60, a: 0 }, B: { t: -90, c: 90, j: 180, p: 180, b: 60, a: 0 }, o: [["l", 4, 92, 96, 92], ["l", 18, 82, 18, 92], ["l", 14, 82, 22, 82]] },
  "releve-de-pointes": { k: ["cheville", 40, 90], A: { p: 6 }, B: { p: -34 }, o: [SOL, ["l", 34, 8, 34, 94]] },
  "kettlebell-swing": { k: ["cheville", 36, 91], A: { t: -20, c: 66, j: 96, b: 128, a: 128 }, B: { b: 4, a: 4 }, o: [SOL, ["d", "main", 5]] },
  "extension-du-dos-au-banc": { k: ["hanche", 46, 52], A: { t: 62, c: 135, j: 135, p: 45, b: 215, a: 90 }, B: { t: -45, c: 135, j: 135, p: 45, b: 108, a: -17 }, o: [SOL, ["l", 40, 60, 54, 50], ["l", 47, 56, 47, 94], ["l", 10, 88, 24, 94]] },
  "lever-de-jambe-sur-le-cote": { k: ["hanche", 48, 82], A: { t: 180, n: -165, c: -2, j: -2, p: -70, c2: 0, j2: 0, b: 130, a: 190 }, B: { t: 180, n: -165, c: -42, j: -42, p: -112, c2: 0, j2: 0, b: 130, a: 190 }, o: [["l", 4, 92, 96, 92]] },
  "pompes": { k: ["cheville", 84, 86], A: { t: -176, c: 4, j: 4, p: 72 }, B: { t: -164, c: 16, j: 16, p: 72 }, main: [22, 92], o: [["l", 4, 94, 96, 94]] },
  "pompes-des-omoplates": { k: ["cheville", 84, 86], A: { t: -168, c: 12, j: 12, p: 72 }, B: { t: -162, c: 18, j: 18, p: 72 }, ep: [22, 67], main: [22, 92], o: [["l", 4, 94, 96, 94]] },
  "developpe-incline": { k: ["hanche", 56, 70], A: { t: -145, n: -138, b: 62, a: -92, p: 0 }, B: { t: -145, n: -138, b: -84, a: -90, p: 0 }, pied: [82, 91], o: [SOL, ["l", 60, 75, 26, 52], ["l", 44, 64, 44, 94], ["d", "main", 7]] },
  "elevations-frontales": { k: ["cheville", 40, 91], A: { b: 86, a: 86 }, B: { b: 0, a: 0 }, o: [SOL, ["h", "main"]] },
  "extension-triceps-au-dessus-de-la-tete": { k: ["cheville", 46, 91], A: { b: -80, a: 128 }, B: { b: -80, a: 276 }, o: [SOL, ["h", "main"]] },
  "extension-triceps-a-la-poulie": { k: ["cheville", 40, 91], A: { b: 86, a: -30 }, B: { b: 86, a: 84 }, o: [SOL, ["l", 66, 4, 66, 94], ["corde", 66, 6, "main"]] },
  "rotation-externe-de-l-epaule": { v: "d", A: { a: -172 }, B: { a: -40 }, o: [["corde", 4, 40, "main"]] },
  "rotation-interne-de-l-epaule": { v: "d", A: { a: -36 }, B: { a: -172 }, o: [["corde", 97, 40, "main"]] },
  "rotation-du-buste-a-la-poulie": { v: "d", tourne: 1, A: { r: 42 }, B: { r: -42 }, o: [["corde", 97, 22, "main"]] },
  "lever-de-tete-sur-le-dos": { k: ["hanche", 58, 80], A: { t: 180, n: 180, b: 12, a: 4, p: 0 }, B: { t: 180, n: -138, b: 12, a: 4, p: 0 }, pied: [84, 89], o: [["l", 4, 91, 96, 91]] },
  "lever-de-tete-sur-le-ventre": { k: ["hanche", 52, 60], A: { t: 180, n: 132, c: 2, j: 2, p: 60, b: 40, a: 10 }, B: { t: 180, n: 190, c: 2, j: 2, p: 60, b: 40, a: 10 }, o: [SOL, ["l", 24, 65, 94, 65], ["l", 32, 65, 32, 94], ["l", 86, 65, 86, 94]] },
  "curl-poignet": { v: "a", A: { h: 34 }, B: { h: -46 }, dit: "paume en haut" },
  "extension-de-poignet": { v: "a", A: { h: 34 }, B: { h: -46 }, dit: "paume en bas" },
  "marteau-paume-vers-le-bas": { v: "m", A: { h: 0 }, B: { h: -90 } },
  "marteau-paume-vers-le-haut": { v: "m", A: { h: -180 }, B: { h: -90 } },
  "suspension-sur-reglette": { k: ["main", 52, 8], A: { b: -86, a: -92, c: 80, j: 125, p: 50 }, o: [["l", 64, 2, 64, 96], ["l", 51, 9, 64, 9], ["l", 51, 9, 51, 12], ["l", 51, 12, 64, 12]] },
  "planche": { k: ["cheville", 88, 85], A: { t: -173, c: 7, j: 7, p: 70, b: 90, a: 178 }, o: [["l", 4, 92, 96, 92]] },
  "crunch": { k: ["hanche", 58, 82], A: { t: 180, u: 180, n: 184, b: -60, a: 150, p: 0 }, B: { t: 180, u: -138, n: -128, b: -18, a: 192, p: 0 }, pied: [82, 89], o: [["l", 4, 91, 96, 91]] },
  "roue-abdominale": { k: ["genou", 27, 88], A: { t: -5, c: 150, j: 180, p: 180, b: 22, a: 22 }, B: { t: -14, c: 97, j: 180, p: 180, b: 62, a: 62 }, o: [["l", 4, 92, 98, 92], ["d", "main", 6]] },
  "bird-dog": { k: ["genou", 40, 88], A: { t: -6, c: 90, j: 180, p: 180, c2: 176, j2: 178, p2: 100, b: 90, a: 90, b2: -8, a2: -8 }, o: [["l", 4, 91, 96, 91]] },
  "epaule": { k: ["orteil", 52, 92], A: { t: -40, c: 48, j: 106, b: 100, a: 100 }, B: { t: -92, c: 92, j: 88, p: 46, b: 92, a: 88 }, M: { t: -90, p: 30, b: 150, a: 10 }, C: { t: -90, b: 8, a: -160, c: 80, j: 98 }, o: [SOL, ["d", "main", 8]] },
  "arrache": { k: ["orteil", 52, 92], A: { t: -22, c: 16, j: 110, b: 92, a: 92 }, B: { t: -92, c: 92, j: 88, p: 46, b: 92, a: 88 }, M: { t: -90, p: 30, b: 150, a: 10 }, C: { t: -88, b: 274, a: -92, c: 80, j: 98 }, o: [SOL, ["d", "main", 8]] },
  "push-press": { k: ["orteil", 52, 92], A: { t: -86, c: 58, j: 116, b: 34, a: -118 }, B: { p: 40, b: -20, a: -106 }, C: { b: -86, a: -92 }, o: [SOL, ["d", "main", 7]] },
  "box-jump": { k: ["orteil", 40, 92], A: { t: -50, c: 22, j: 116, b: 135, a: 125 }, B: { t: -86, c: 92, j: 88, p: 50, b: -30, a: -40 }, C: { k: ["orteil", 84, 72], t: -62, c: 24, j: 108, b: 30, a: 10 }, o: [SOL, ["l", 66, 74, 94, 74], ["l", 66, 74, 66, 94], ["l", 94, 74, 94, 94]] },
  "rameur": { kA: ["hanche", 54, 74], kB: ["hanche", 40, 74], A: { t: -66, b: 12, a: 8, p: -70 }, B: { t: -108, b: 128, a: -8, p: -70 }, pied: [80, 74], o: [SOL, ["l", 22, 80, 94, 80], ["l", 26, 80, 26, 94], ["l", 90, 58, 90, 94], ["corde", 90, 62, "main"]] },
};
const L = { t: 26, c: 21, j: 21, p: 8, b: 13, a: 12, n: 8.5 }, R = Math.PI / 180;
const va = (p, ang, l) => [p[0] + l * Math.cos(ang * R), p[1] + l * Math.sin(ang * R)], vers = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]) / R;
/* Deux os entre deux points fixes : on trouve l'articulation du milieu. s : de quel côté elle plie. */
function plie(p, q, l1, l2, s) { const d = Math.min(l1 + l2 - .01, Math.max(Math.abs(l1 - l2) + .01, Math.hypot(q[0] - p[0], q[1] - p[1]))), a = Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)) / R; const m = va(p, vers(p, q) + s * a, l1); return [m, va(m, vers(m, q), l2)]; }
const BASE = { t: -90, c: 90, j: 90, p: 0, b: 90, a: 90, e: 0, r: 0 };
const plein = (g, P) => { const x = { ...BASE, ...P }; if (P.u === undefined) x.u = x.t; if (P.n === undefined) x.n = x.u; for (const i of ["c", "j", "p"]) if (P[i + "2"] === undefined) x[i + "2"] = x[i]; return x; };
/* Tous les points du corps pour une pose. */
function corps(g, P, k) {
  const v = g.v || "c", o = {};
  if (v === "c") {
    const h = [0, 0], m = va(h, P.t, L.t / 2), e = va(m, P.u, L.t / 2); Object.assign(o, { hanche: h, milieu: m, epaule: e });
    o.genou = va(h, P.c, L.c); o.cheville = va(o.genou, P.j, L.j); o.orteil = va(o.cheville, P.p, L.p);
    o.coude = va(e, P.b, L.b); o.main = va(o.coude, P.a, L.a); o.tete = va(e, P.n, L.n + 1.5);
    if (P.b2 !== undefined) { o.coude2 = va(e, P.b2, L.b); o.main2 = va(o.coude2, P.a2, L.a); }
    if (P.c2 !== P.c || P.j2 !== P.j) { o.genou2 = va(h, P.c2, L.c); o.cheville2 = va(o.genou2, P.j2, L.j); o.orteil2 = va(o.cheville2, P.p2, L.p); }
    const dx = k[1] - o[k[0]][0], dy = k[2] - o[k[0]][1]; for (const i in o) o[i] = [o[i][0] + dx, o[i][1] + dy];
    if (P.pied) { [o.genou, o.cheville] = plie(o.hanche, P.pied, L.c, L.j, -1); o.orteil = va(o.cheville, P.p, L.p); }
    if (g.pied2) { [o.genou2, o.cheville2] = plie(o.hanche, g.pied2, L.c, L.j, -1); o.orteil2 = va(o.cheville2, g.pied2[1] > 80 ? 62 : 165, L.p); }
    if (g.ep) o.bras0 = g.ep;
    if (g.main) [o.coude, o.main] = plie(g.ep || o.epaule, g.main, L.b, L.a, -1);
  } else if (v === "f") {
    const b = [0, 0], e = [0, -L.t]; for (const s of [1, -1]) { const z = s > 0 ? "" : "2", w = (i, d) => s > 0 ? P[i] : P[i + "2"] !== undefined && !d ? P[i + "2"] : 180 - P[i];
      o["hanche" + z] = [5 * s, 0]; o["epaule" + z] = [9 * s, -L.t + 1 - P.e]; o["genou" + z] = va(o["hanche" + z], w("c", P.sym), L.c); o["cheville" + z] = va(o["genou" + z], w("j", P.sym), L.j); o["orteil" + z] = va(o["cheville" + z], s > 0 ? 25 : 155, 5);
      o["coude" + z] = va(o["epaule" + z], w("b", 1), L.b); o["main" + z] = va(o["coude" + z], w("a", 1), L.a); }
    o.bassin = b; o.cou = e; o.tete = [0, -L.t - 9.5];
    const dx = k[1] - o[k[0]][0], dy = k[2] - o[k[0]][1]; for (const i in o) o[i] = [o[i][0] + dx, o[i][1] + dy];
  } else if (v === "t") {
    const y = g.penche ? 40 : 62; for (const s of [1, -1]) { const z = s > 0 ? "" : "2"; o["epaule" + z] = [50 + 11 * s, y]; o["coude" + z] = va(o["epaule" + z], s > 0 ? P.b : 180 - P.b, 16); o["main" + z] = va(o["coude" + z], s > 0 ? P.a : 180 - P.a, 15); }
    o.tete = [50, y - (g.penche ? -1 : 3)];
  } else if (v === "d") {
    const c = [50, 66]; if (g.tourne) { const t = P.r; o.epaule = va(c, t, 18); o.epaule2 = va(c, t + 180, 18); o.main = o.main2 = va(c, t - 90, 34); o.coude = [(o.epaule[0] + o.main[0]) / 2 + 2 * Math.cos(t * R), (o.epaule[1] + o.main[1]) / 2 + 2 * Math.sin(t * R)]; o.coude2 = [(o.epaule2[0] + o.main[0]) / 2 - 2 * Math.cos(t * R), (o.epaule2[1] + o.main[1]) / 2 - 2 * Math.sin(t * R)]; o.tete = va(c, t - 90, 3); }
    else { o.epaule = [70, 66]; o.epaule2 = [30, 66]; o.coude = [72, 57]; o.main = va(o.coude, P.a, 25); o.tete = [50, 66]; }
  } else if (v === "a") { o.coude = [8, 60]; o.poignet = [56, 60]; o.main = va(o.poignet, P.h, 20); }
  else if (v === "m") { o.poignet = [50, 62]; o.main = va(o.poignet, P.h, 38); }
  return o;
}
/* Les poses du mouvement, en douceur : A, B (puis C), et retour. */
function images(g, n = 8) {
  const cles = [g.A, g.B, g.M, g.C].filter(Boolean).map((P, i) => ({ P: plein(g, P), k: P.k || (i ? g.kB : g.kA) || g.k || [], pied: g.pied || (i ? g.piedB : g.piedA) })), l = [];
  const mix = (x, y, z) => Array.isArray(x) ? x.map((q, i) => typeof q === "number" ? q + (y[i] - q) * z : q) : x + (y - x) * z;
  const une = (a, b, z) => { const P = {}; for (const i in a.P) P[i] = b.P[i] === undefined ? a.P[i] : mix(a.P[i], b.P[i], z); if (a.pied) P.pied = mix(a.pied, b.pied, z); return corps(g, P, mix(a.k, b.k, z)); };
  if (cles.length < 2) return [une(cles[0], cles[0], 0)];
  for (let c = 0; c + 1 < cles.length; c++) for (let i = 0; i < n; i++) l.push(une(cles[c], cles[c + 1], (1 - Math.cos(Math.PI * i / n)) / 2));
  l.push(une(cles[cles.length - 1], cles[cles.length - 1], 0)); return l;
}
const f1 = x => +x.toFixed(1), pts = l => l.map(p => p.map(f1).join(",")).join(" ");
const OU = { genou: ["genou"], hanche: ["hanche"], cheville: ["cheville"], bras: ["epaule"], omoplate: ["epaule"], coude: ["coude"], poignet: ["poignet"], doigts: ["main"], tronc: ["milieu", "cou"], bassin: ["hanche"], cou: ["epaule", "cou"] };
/* Un cadre carré autour de l'articulation et de la charge, le même pour tout le mouvement : les 3 positions se comparent d'un coup d'œil. */
function cadre(id, j, p, seule) { const l = (seule === undefined ? images(G[id], 16) : [images(G[id], 16)[seule]]).flatMap(o => [o[j], o[p]]), m = i => { const q = l.map(x => x[i]); return [Math.min(...q), Math.max(...q)]; }, [a, b] = m(0), [c, d] = m(1), t = Math.min(100, seule === undefined ? Math.max(b - a, d - c) + 30 : Math.max(b - a, d - c) * 1.9 + 6), dans = x => Math.max(0, Math.min(100 - t, x)); return [dans((a + b - t) / 2), dans((c + d - t) / 2), t, t].map(f1).join(" "); }
/* id : l'exo. bouge : les articulations à montrer en violet, vide pendant une question. fige : téléphone réglé sans animation, on montre les deux positions.
   pose : une seule image du mouvement (0 à 16). j, p : l'articulation et la charge. levier : on trace le bras de levier. lignes : 3 lignes à départager, h à l'horizontale, s le long du segment, v à la verticale. */
function svg(id, { bouge = [], fige = false, aria = "", pose = null, j, p, levier = false, lignes = null } = {}) {
  const g = G[id]; if (!g) return ""; const im = pose === null ? images(g) : [images(g, 16)[pose]], v = g.v || "c", seul = im.length < 2, tour = seul ? im : [...im, ...im.slice(0, -1).reverse()], temps = g.M ? 5 : g.C ? 4.2 : 3.2;
  const anim = (attr, val) => seul || fige ? "" : `<animate attributeName="${attr}" values="${tour.map(val).join(";")}" dur="${temps}s" repeatCount="indefinite"/>`;
  const trait = (noms, cl, quel) => { if (!im[0][noms[0]] || noms.some(n => !im[0][n])) return ""; const val = o => pts(noms.map(n => o[n])); return `<polyline class="${cl}" points="${val(quel)}">${anim("points", val)}</polyline>`; };
  const rond = (nom, r, cl, quel, dy = 0) => im[0][nom] ? `<circle class="${cl}" r="${r}" cx="${f1(quel[nom][0])}" cy="${f1(quel[nom][1] + dy)}">${anim("cx", o => f1(o[nom][0]))}${anim("cy", o => f1(o[nom][1] + dy))}</circle>` : "";
  const libre = (val, cl, quel) => `<polyline class="${cl}" points="${val(quel)}">${anim("points", val)}</polyline>`;
  const objets = (quel, fixes) => (g.o || []).map(o => {
    if (o[0] === "l") return fixes ? `<line class="objet" x1="${o[1]}" y1="${o[2]}" x2="${o[3]}" y2="${o[4]}"/>` : "";
    if (fixes) return "";
    if (o[0] === "d") return rond(o[1], o[2], "poids", quel);
    if (o[0] === "h") return ["", "2"].map(z => im[0][o[1] + z] ? libre(q => pts([[q[o[1] + z][0] - 4.5, q[o[1] + z][1]], [q[o[1] + z][0] + 4.5, q[o[1] + z][1]]]), "haltere", quel) : "").join("");
    if (o[0] === "marteau") return libre(q => { const w = vers(q.coude, q.main); return pts([va(q.main, w - 90, 5), va(q.main, w + 90, 5)]); }, "haltere", quel);
    if (o[0] === "barre") { const y = q => (q.main[1] + q.main2[1]) / 2; return libre(q => pts([[50 - o[1], y(q)], [50 + o[1], y(q)]]), "barre-o", quel) + (o[2] ? [-1, 1].map(s => libre(q => pts([[50 + s * (o[1] - 4), y(q) - o[2]], [50 + s * (o[1] - 4), y(q) + o[2]]]), "disque-o", quel)).join("") : ""); }
    if (o[0] === "corde") return libre(q => pts([[o[1], o[2]], o[3] ? q[o[3]] : [50, (q.main[1] + q.main2[1]) / 2]]), "corde", quel);
    if (o[0] === "plaque") return libre(q => pts([va(q.cheville, -118, 12), va(q.cheville, 62, 7)]), "disque-o", quel);
    return ""; }).join("");
  const homme = quel => {
    if (v === "c") return objets(quel) .replace(/<circle class="poids"/g, '<circle class="poids"') + trait(["hanche", "genou2", "cheville2", "orteil2"], "loin", quel) + trait(["epaule", "coude2", "main2"], "loin", quel) + trait(["hanche", "milieu", "epaule"], "tronc", quel) + rond("tete", 5.2, "tete", quel) + trait(["hanche", "genou", "cheville", "orteil"], "os", quel) + (g.ep ? trait(["epaule", "bras0"], "loin", quel) + trait(["bras0", "coude", "main"], "os", quel) : trait(["epaule", "coude", "main"], "os", quel));
    if (v === "f") return trait(["epaule2", "epaule"], "os", quel) + trait(["cou", "bassin"], "tronc", quel) + trait(["hanche2", "hanche"], "os", quel) + rond("tete", 5.2, "tete", quel) + ["", "2"].map(z => trait(["hanche" + z, "genou" + z, "cheville" + z, "orteil" + z], "os", quel) + trait(["epaule" + z, "coude" + z, "main" + z], "os", quel)).join("") + objets(quel);
    if (v === "t") return (g.penche ? '<polyline class="os" points="46,46 40,70 40,92"/><polyline class="os" points="54,46 60,70 60,92"/>' : '<line class="objet" x1="36" y1="72" x2="64" y2="72"/><line class="objet" x1="50" y1="72" x2="50" y2="94"/>') + `<ellipse class="buste" cx="50" cy="${g.penche ? 41 : 63}" rx="13" ry="7.5"/>` + rond("tete", 5.6, "tete", quel) + ["", "2"].map(z => trait(["epaule" + z, "coude" + z, "main" + z], "os", quel)).join("") + objets(quel);
    if (v === "d") return objets(quel) + trait(["epaule2", "epaule"], "large", quel) + ["", "2"].map(z => trait(["epaule" + z, "coude" + z, "main" + z], z && !g.tourne ? "loin" : "os", quel)).join("") + rond("tete", 7.5, "tete", quel) + '<text x="50" y="96">vu de dessus</text>';
    if (v === "a") return '<line class="objet" x1="4" y1="66" x2="50" y2="66"/><line class="objet" x1="12" y1="66" x2="12" y2="94"/><line class="objet" x1="42" y1="66" x2="42" y2="94"/>' + trait(["coude", "poignet"], "large", quel) + trait(["poignet", "main"], "os gros", quel) + rond("main", 7, "poids", quel) + `<text x="50" y="20">${g.dit}</text>`;
    return trait(["poignet", "main"], "haltere manche", quel) + rond("main", 5.5, "poids", quel) + '<circle class="tete" cx="50" cy="62" r="11"/><text x="50" y="92">ta main droite, vue par toi</text>'; };
  const noms = v === "d" && g.tourne ? (bouge.length ? ["tete"] : []) : [...new Set(bouge.flatMap(c => OU[c.split(".")[0]] || []))].filter(n => im[0][n]), marque = quel => (v === "m" && bouge.length ? ["poignet"] : noms).flatMap(n => [n, n + "2"]).filter(n => im[0][n] && (v !== "c" || !n.endsWith("2") || g.pied2) && !(v === "d" && !g.tourne && n.endsWith("2")) && !(n === "epaule" && g.ep)).map(n => rond(n, 3.6, "joint", quel)).join("") + (g.ep && noms.includes("epaule") ? '<circle class="joint" r="3.6" cx="22" cy="67"/>' : "");
  const coin = o => [o[p][0], o[j][1]], bras = quel => !levier ? "" : libre(o => pts([coin(o), o[p]]), "fil", quel) + libre(o => pts([o[j], coin(o)]), "levier", quel) + rond(p, 1.6, "bout", quel);
  const trois = o => { const L3 = { h: [o[j], coin(o)], s: [o[j], o[p]], v: [coin(o), o[p]] }, m = [0, 1].map(i => (o[j][i] + o[p][i] + coin(o)[i]) / 3), e = +cadre(id, j, p, pose).split(" ")[2] / 100; return lignes.map(k => `<polyline class="ligne3" stroke-width="${f1(2.6 * e)}" points="${pts(L3[k])}"/>`).join("") + lignes.map((k, i) => { const [a, b] = L3[k], c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d = Math.hypot(c[0] - m[0], c[1] - m[1]) || 1, q = [0, 1].map(z => c[z] + (c[z] - m[z]) / d * 8 * e); return `<circle class="pastille" cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(6 * e)}" stroke-width="${f1(1.2 * e)}"/><text class="lettre" x="${f1(q[0])}" y="${f1(q[1] + 2.9 * e)}" style="font-size:${f1(8 * e)}px">${"ABC"[i]}</text>`; }).join(""); };
  const fin = g.C && !fige ? im[0] : im[seul ? 0 : fige ? 8 : 0];
  return `<svg class="geste-svg" viewBox="${j ? cadre(id, j, p, lignes ? pose : undefined) : "0 0 100 100"}" role="img" aria-label="${aria}">${objets(im[0], true)}${fige && !seul ? `<g class="fantome">${homme(im[0])}</g>` : ""}${lignes ? `<g class="pale">${homme(fin)}</g>${trois(fin)}` : homme(fin) + bras(fin)}${marque(fin)}${j ? rond(j, lignes ? 1.6 : 2.4, "joint", fin) : ""}</svg>`;
}
racine.Gestes = { svg, images, G, vers };
})(typeof window !== "undefined" ? window : globalThis);
