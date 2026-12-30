/* Rotule, le genou en 3D. Un seul dessin WebGL, réutilisé d'un écran à l'autre. Sans WebGL, on garde les dessins. */
(() => {
"use strict";
const G = window.GENOU3D; if (!G) return;
const TEINTES = { 77: "#b9563d", 78: "#3f7396", 79: "#5e8a5a", 80: "#c08a2b", 81: "#b9563d", 82: "#3f7396", 83: "#654e73", 84: "#b85c86" };
const OS = ["os-coxal", "femur", "rotule", "tibia", "fibula"], C_OS = [.93, .885, .78], C_VIOLET = [.29, .145, .41], VERT = [.16, .5, .3], ROUGE = [.72, .2, .17];
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const c = document.createElement("canvas"); c.className = "toile";
let gl, prog, u = {}, pieces, boule, vue = null, demande = 0;

const VS = `attribute vec3 p; attribute vec3 n; uniform mat4 m; uniform vec3 oc, od; uniform float ech, tour; varying vec3 vn, vp; varying float vh;
void main(){ vec3 q = oc + p * ech; float co = cos(tour), si = sin(tour); vn = vec3(co*n.x - si*n.y, si*n.x + co*n.y, n.z); vp = q; vh = q.z; gl_Position = m * vec4(q, 1.); }`;
const FS = `precision mediump float; varying vec3 vn, vp; varying float vh; uniform vec4 teinte; uniform vec3 axe, pied; uniform float fibre, plat;
void main(){ if (plat > .5) { gl_FragColor = teinte; return; }
 vec3 n = normalize(vn); if (!gl_FrontFacing) n = -n;
 float cle = max(dot(n, normalize(vec3(-.45, -.75, .5))), 0.), douce = max(dot(n, normalize(vec3(.8, -.35, .1))), 0.), ciel = .5 + .5 * n.z, bord = pow(1. - max(-n.y, 0.), 3.);
 vec3 k = teinte.rgb;
 if (fibre > .5) { vec3 d = vp - pied; d -= axe * dot(d, axe); float a = atan(d.y, d.x + .001); float s = sin(a * 34. + sin(vh * .035) * .8) * .5 + sin(a * 71. + vh * .02) * .3; k *= 1. + .09 * s; }
 vec3 l = k * (.34 + .16 * ciel + .62 * cle + .2 * douce); l += vec3(.10) * pow(cle, 14.); l = mix(l, l * .62, bord * .55);
 gl_FragColor = vec4(l * teinte.a, teinte.a); }`;

function ombreur(t, s) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; }
const tampon = (t, d) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW); return b; };
function normales(p, ix) {
  const n = new Float32Array(p.length);
  for (let i = 0; i < ix.length; i += 3) { const [a, b, d] = [ix[i] * 3, ix[i + 1] * 3, ix[i + 2] * 3]; const x1 = p[b] - p[a], y1 = p[b + 1] - p[a + 1], z1 = p[b + 2] - p[a + 2], x2 = p[d] - p[a], y2 = p[d + 1] - p[a + 1], z2 = p[d + 2] - p[a + 2]; const x = y1 * z2 - z1 * y2, y = z1 * x2 - x1 * z2, z = x1 * y2 - y1 * x2; for (const k of [a, b, d]) { n[k] += x; n[k + 1] += y; n[k + 2] += z; } }
  for (let i = 0; i < n.length; i += 3) { const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1; n[i] /= l; n[i + 1] /= l; n[i + 2] /= l; }
  return n;
}
let donnees;   // les points, en millimètres, gardés aussi pour les tests
function lis() {
  if (donnees) return donnees; const s = atob(G.b64), o = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) o[i] = s.charCodeAt(i);
  let k = 0; donnees = {};
  for (const [id, np, ni] of G.pieces) {
    const q = new Uint16Array(o.buffer.slice(k, k += np * 6)), ix = new Uint16Array(o.buffer.slice(k, k += ni * 2)), p = new Float32Array(np * 3); for (let i = 0; i < p.length; i++) p[i] = G.min[i % 3] + q[i] * G.ech;
    const b = [0, 1, 2].map(a => { let x = 1e9, y = -1e9; for (let i = a; i < p.length; i += 3) { if (p[i] < x) x = p[i]; if (p[i] > y) y = p[i]; } return [x, y]; });
    // l'axe : du milieu du haut au milieu du bas de la pièce
    const h = b[2][1] - b[2][0], bout = f => { const m = [0, 0, 0]; let n = 0; for (let i = 0; i < p.length; i += 3) if (f((p[i + 2] - b[2][0]) / h)) { m[0] += p[i]; m[1] += p[i + 1]; m[2] += p[i + 2]; n++; } return m.map(x => x / n); };
    const lo = bout(t => t < .3), hi = bout(t => t > .7), d = hi.map((x, i) => x - lo[i]), l = Math.hypot(...d);
    donnees[id] = { p, ix, b, axe: d.map(x => x / l), pied: lo };
  }
  return donnees;
}
function pret() {
  if (gl) return true;
  try {
    gl = c.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: true }); if (!gl) return false;
    prog = gl.createProgram(); gl.attachShader(prog, ombreur(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, ombreur(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(prog, 0, "p"); gl.bindAttribLocation(prog, 1, "n"); gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw Error("lien");
    gl.useProgram(prog); for (const k of ["m", "oc", "ech", "tour", "teinte", "axe", "pied", "fibre", "plat"]) u[k] = gl.getUniformLocation(prog, k);
    gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); pieces = {};
    const D = lis(); for (const id in D) { const x = D[id]; pieces[id] = { ...x, v: tampon(gl.ARRAY_BUFFER, x.p), n: tampon(gl.ARRAY_BUFFER, normales(x.p, x.ix)), i: tampon(gl.ELEMENT_ARRAY_BUFFER, x.ix), nb: x.ix.length }; }
    const s = [], ix = [], N = 14; for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) { const a = Math.PI * i / N, b = 2 * Math.PI * j / N; s.push(Math.sin(a) * Math.cos(b), Math.sin(a) * Math.sin(b), Math.cos(a)); if (i < N && j < N) { const k = i * (N + 1) + j; ix.push(k, k + N + 1, k + 1, k + 1, k + N + 1, k + N + 2); } }
    const f = new Float32Array(s); boule = { v: tampon(gl.ARRAY_BUFFER, f), n: tampon(gl.ARRAY_BUFFER, f), i: tampon(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix)), nb: ix.length, axe: [0, 0, 1], pied: [0, 0, 0] };
    return true;
  } catch (_) { gl = null; return false; }
}
c.addEventListener("webglcontextlost", e => { e.preventDefault(); gl = null; }); c.addEventListener("webglcontextrestored", () => { if (pret() && vue) redessine(); });

/* Caméra : vue à plat (comme une planche), elle tourne autour de l'axe vertical de la jambe. */
function matrice() {
  const [x, y, z] = vue.centre, w = c.width, h = c.height, H = Math.max(vue.haut, vue.large * h / w), sy = 2 / H, sx = sy * h / w, co = Math.cos(vue.tour), si = Math.sin(vue.tour), p = .0011;
  return new Float32Array([sx * co, 0, si * p, 0, -sx * si, 0, co * p, 0, 0, sy, 0, 0, -sx * (co * x - si * y), -sy * z, -p * (si * x + co * y), 1]);
}
function trace(o, teinte, fibre, plat, oc = [0, 0, 0], ech = 1) {
  gl.uniform4fv(u.teinte, teinte); gl.uniform1f(u.fibre, fibre ? 1 : 0); gl.uniform1f(u.plat, plat ? 1 : 0); gl.uniform3fv(u.axe, o.axe); gl.uniform3fv(u.pied, o.pied); gl.uniform3fv(u.oc, oc); gl.uniform1f(u.ech, ech);
  gl.bindBuffer(gl.ARRAY_BUFFER, o.v); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, o.n); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, o.i); gl.drawElements(gl.TRIANGLES, o.nb, gl.UNSIGNED_SHORT, 0);
}
function redessine() { if (!demande) demande = requestAnimationFrame(() => { demande = 0; peins(); }); }
function peins() {
  if (!gl || !vue || !c.isConnected) return;
  const r = c.getBoundingClientRect(), d = Math.min(3, devicePixelRatio || 1), w = Math.round(r.width * d), h = Math.round(r.height * d); if (!w || !h) return; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(true); gl.colorMask(true, true, true, true);
  gl.uniformMatrix4fv(u.m, false, matrice()); gl.uniform1f(u.tour, vue.tour);
  for (const k of OS) trace(pieces[k], [...(k === vue.os ? [.55, .36, .72] : C_OS), 1]);
  for (const n of vue.pleins) trace(pieces[n], [...(vue.marques[n] || rgb(TEINTES[n])), 1], true);
  for (const p of vue.points) trace(boule, [...C_VIOLET, 1], false, false, p, vue.haut / 52);
  if (vue.voiles.length) { gl.colorMask(false, false, false, false); for (const n of vue.voiles) trace(pieces[n], [0, 0, 0, 1]); gl.colorMask(true, true, true, true); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthFunc(gl.LEQUAL); gl.depthMask(false); for (const n of vue.voiles) trace(pieces[n], [...rgb(TEINTES[n]), .17]); gl.depthFunc(gl.LESS); gl.depthMask(true); gl.disable(gl.BLEND); }
}
/* Quel muscle est à cet endroit de l'écran ? Le plus proche dans un rond de 44 px. */
function sous(x, y) {
  if (!gl || !vue) return null; peins(); const r = c.getBoundingClientRect(), d = c.width / r.width, R = Math.round(22 * d), cx = Math.round((x - r.left) * d), cy = Math.round((r.bottom - y) * d), t = 2 * R + 1, px = new Uint8Array(t * t * 4);
  gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); for (const k of OS) trace(pieces[k], [0, 0, 0, 1], false, true); vue.pleins.forEach((n, i) => trace(pieces[n], [+(i === 0), +(i === 1), +(i === 2), 1], false, true));
  gl.readPixels(cx - R, cy - R, t, t, gl.RGBA, gl.UNSIGNED_BYTE, px); peins();
  let best = null, bd = 1e9; for (let j = 0; j < t; j++) for (let i = 0; i < t; i++) { const k = (j * t + i) * 4, v = [0, 1, 2].findIndex(a => px[k + a] === 255); if (v < 0) continue; const q = (i - R) ** 2 + (j - R) ** 2; if (q < bd && q <= R * R) { bd = q; best = vue.pleins[v]; } }
  return best;
}
/* cadre : ce qu'on veut voir. Hauteur en mm, avec un peu d'air. */
function cadre(ids, air = 1.12, mini = 0) {
  const b = ids.map(k => pieces[k].b), z0 = Math.min(...b.map(x => x[2][0])), z1 = Math.max(...b.map(x => x[2][1])), x0 = Math.min(...b.map(x => x[0][0])), x1 = Math.max(...b.map(x => x[0][1])), y0 = Math.min(...b.map(x => x[1][0])), y1 = Math.max(...b.map(x => x[1][1]));
  return { centre: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], haut: Math.max(mini || 0, (z1 - z0) * air), large: Math.hypot(x1 - x0, y1 - y0) * 1.05 };
}
/* Où regarder pour chaque os et repère du genou. tour : degrés, 0 = de face, 180 = de dos, + = vers le côté latéral. Points en mm, pris sur le modèle et relus à l'œil. */
const POINTS = {
  "os-coxal": { os: "os-coxal", tour: 0, air: 1.5 }, femur: { os: "femur", tour: 0 }, rotule: { os: "rotule", tour: 0, haut: 230 }, tibia: { os: "tibia", tour: 0 }, fibula: { os: "fibula", tour: 25 },
  eiai: { tour: 50, haut: 260, points: [[-104.5, -113.3, 850]] }, "tuberosite-ischiatique": { tour: 180, haut: 300, points: [[-56.5, -34, 762.9]] }, "grand-trochanter": { tour: 30, haut: 300, points: [[-150.1, -74.9, 783.4]] },
  "ligne-intertrochanterique": { tour: 0, haut: 240, points: [[-125, -91, 781], [-116, -89, 765], [-106.4, -89.8, 748]] }, "ligne-apre": { tour: 180, haut: 480, points: [[-105.1, -78.6, 645.9], [-98, -79.4, 595.4], [-85.5, -86.3, 550]] },
  "condyles-femur": { tour: 180, haut: 240, points: [[-49.4, -49.8, 392.3], [-98, -53.4, 392.3]] }, "condyles-tibia": { tour: 0, haut: 240, points: [[-46, -98.1, 354], [-98, -104.8, 352]] }, "tuberosite-tibia": { tour: 0, haut: 240, points: [[-86, -114.3, 330]] }, "tete-fibula": { tour: 35, haut: 240, points: [[-116, -63, 352]] },
};
const FACE = [77, 78, 79, 80], TOUS = [77, 78, 79, 80, 81, 82, 83, 84];
const VUES = { "genou-1": [77, 78, 79], "genou-2": [80], "genou-3": [81, 82], "genou-4": [83, 84] };
const peut = d => d.mode === "point" ? !!POINTS[d.os] : /^genou-/.test(d.vue || "") && (d.mode === "touche" || TOUS.includes(d.n));
const html = (d, aria) => peut(d) && pret() ? `<div class="dessin modele" role="img" aria-label="${aria}" data-trois='${JSON.stringify(d)}'><span class="aide">Tourne avec le doigt</span></div>` : null;

let aTourne = false;
function monte(racine) {
  const boite = racine.querySelector("[data-trois]"); if (!boite) { vue = null; return; }
  const d = JSON.parse(boite.dataset.trois); boite.prepend(c); if (aTourne) boite.querySelector(".aide").remove();
  const v = { marques: {}, points: [], pleins: [], voiles: [], os: null };
  if (d.mode === "point") { const p = POINTS[d.os]; v.tour = p.tour * Math.PI / 180; if (p.os) v.os = p.os; v.points = p.points || []; Object.assign(v, p.os ? cadre([p.os], p.air || 1.12, p.haut) : { centre: p.centre || [0, 1, 2].map(i => v.points.reduce((s, q) => s + q[i], 0) / v.points.length), haut: p.haut || 260, large: 0 }); }
  else if (d.mode === "touche") { v.pleins = VUES[d.vue]; v.tour = FACE.includes(v.pleins[0]) ? 0 : Math.PI; Object.assign(v, cadre(v.pleins.length === 2 && v.pleins[1] === 84 ? [83, 84] : v.pleins)); }
  else { v.pleins = [d.n]; v.voiles = TOUS.filter(n => n !== d.n && FACE.includes(n) === FACE.includes(d.n)); v.tour = FACE.includes(d.n) ? 0 : Math.PI; Object.assign(v, cadre(d.n === 84 ? [84] : FACE.includes(d.n) ? FACE : [81, 82, 83], 1.12, 330)); }
  vue = v; const base = v.tour; peins(); requestAnimationFrame(peins);
  // un petit balancement au début : on comprend que ça tourne
  const t0 = performance.now(), calme = matchMedia("(prefers-reduced-motion: reduce)").matches; let pris = false;
  const danse = t => { if (pris || vue !== v || calme) return; const k = (t - t0) / 1600; if (k >= 1) { v.tour = base; peins(); return; } v.tour = base + Math.sin(k * Math.PI * 2) * .3 * (1 - k); peins(); requestAnimationFrame(danse); }; if (!aTourne) requestAnimationFrame(danse);
  let x0, dx, vit = 0, dernier; c.onpointerdown = e => { pris = true; x0 = e.clientX; dx = 0; vit = 0; dernier = e.clientX; try { c.setPointerCapture(e.pointerId); } catch (_) {} };
  c.onpointermove = e => { if (x0 === undefined) return; const p = e.clientX - dernier; dernier = e.clientX; dx = Math.max(dx, Math.abs(e.clientX - x0)); if (dx > 8) { vit = p * .012; v.tour += vit; if (!aTourne) { aTourne = true; boite.querySelector(".aide")?.remove(); } redessine(); } };
  c.onpointerup = c.onpointercancel = e => { const tap = e.type === "pointerup" && dx <= 8 && x0 !== undefined; x0 = undefined; if (tap) boite.dispatchEvent(new CustomEvent("touche3d", { detail: { x: e.clientX, y: e.clientY } })); else if (!calme) { vit = Math.max(-.06, Math.min(.06, vit)); const glisse = () => { if (x0 !== undefined || vue !== v || Math.abs(vit) < .002) return; vit *= .93; v.tour += vit; peins(); requestAnimationFrame(glisse); }; glisse(); } };
}
addEventListener("resize", redessine);
/* Les couleurs des muscles ressemblent au vert et au rouge des réponses : on grise donc tout ce qui n'est pas la réponse. */
const GRIS = [.80, .77, .72];
const colore = f => { if (vue) { vue.marques = Object.fromEntries(vue.pleins.map(n => [n, f(n)])); redessine(); } };
const choisit = n => colore(k => k === n ? undefined : rgb(TEINTES[k]).map((x, i) => x * .35 + GRIS[i] * .65));
const corrige = (bon, rate) => colore(k => k === bon ? VERT : k === rate ? ROUGE : GRIS);
window.Trois = { html, monte, sous, choisit, corrige, lis, peut, pret, tourne: a => { if (vue) { vue.tour = a * Math.PI / 180; peins(); } }, vue: () => vue };
})();
