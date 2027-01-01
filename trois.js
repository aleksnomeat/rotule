/* Rotule, le corps en 3D. Un seul dessin WebGL, réutilisé d'un écran à l'autre. Sans WebGL, ou tant que corps3d.js n'est pas arrivé, on garde les dessins. */
(() => {
"use strict";
/* Tous les muscles sont rouges, comme en vrai. Dans une vue à plusieurs, 7 nuances, avec un trait sombre entre deux voisins. */
const COULEURS = ["#b8362c", "#e79a74", "#8c2f4e", "#dd6a35", "#d9778f", "#8a63b0", "#e3b06a"], MUSCLE = [.76, .22, .17], VOISIN = [.66, .40, .37];
const C_OS = [.88, .80, .64], C_TENDON = [.93, .90, .83], C_RUBAN = [.66, .42, .95], C_VIOLET = [.56, .22, .86], C_OSVU = [.68, .47, .93], VERT = [.24, .68, .40], ROUGE = [.86, .22, .20];
const G = () => window.CORPS3D, a3d = n => !!G()?.pieces[n];
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
/* L'iPhone reprend la 3D quand l'appli passe en arrière-plan, et ne la rend pas toujours. Dans ce cas : une toile neuve, et tout est remonté comme c'était. */
let c, perdue = false;
function toile() {
  const k = document.createElement("canvas"); k.className = "toile"; if (c?.isConnected) c.replaceWith(k); c = k; perdue = false;
  k.addEventListener("webglcontextlost", e => { e.preventDefault(); if (k !== c) return; gl = null; perdue = true; setTimeout(repare, 60); }); k.addEventListener("webglcontextrestored", () => { if (k === c && perdue) { perdue = false; remonte(); } });
}
function repare() { if (!perdue || document.hidden || !c.isConnected) return; remonte(); }
function remonte() {
  const v = vue, b = c.parentNode; if (!b?.isConnected || !pret()) return; if (libre && b === libre.boite) return libre.refait(); b.querySelector(".carte")?.remove(); vue = null; monte(document);
  if (v && vue) { vue.tour = v.tour; vue.marques = v.marques; vue.noms = v.noms; vue.fige = true; redessine(); }
}
document.addEventListener("visibilitychange", () => setTimeout(repare, 200));
let gl, prog, prog2, prog3, u = {}, u2 = {}, u3 = {}, tampons, boule, ecran, cache, vue = null, demande = 0;

/* elan : de combien le muscle gonfle (mm), où commence son ventre, 1 / sa longueur. Les deux bouts ne bougent pas. axv et pdv : le même axe que dans l'autre ombreur, à part, car un iPhone ancien n'y compte pas avec la même précision. */
const VS = `attribute vec3 p; attribute vec3 n; uniform mat4 m; uniform mat3 rot; uniform vec3 oc, ech, axv, pdv, elan; varying vec3 vn, vp, vw; varying float vh;
void main(){ vec3 a = p; if (elan.x != 0.) a += n * elan.x * sin(3.1416 * clamp((dot(p - pdv, axv) - elan.y) * elan.z, 0., 1.));
 vec3 q = oc + a * ech; vn = rot * (n * sign(ech)); vp = p; vw = q; vh = q.z; gl_Position = m * vec4(q, 1.); }`;
const FS = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec3 vn, vp, vw; varying float vh; uniform vec4 teinte, bouts, onde, lueur, feu; uniform vec3 axe, pied, tendon, coule; uniform float fibre, plat, sens, nuit;
void main(){ if (plat > .5) { gl_FragColor = teinte; return; }
 vec3 n = normalize(vn); if (gl_FrontFacing != (sens > 0.)) n = -n;
 float cle = max(dot(n, normalize(vec3(-.45, -.75, .5))), 0.), douce = max(dot(n, normalize(vec3(.8, -.35, .1))), 0.), ciel = .5 + .5 * n.z, bord = pow(1. - max(-n.y, 0.), 3.);
 vec3 k = teinte.rgb;
 if (fibre > .5) { vec3 d = vp - pied; float h = dot(d, axe); d -= axe * h; float a = atan(d.y, d.x + .001); float s = sin(a * 34. + sin(vh * .035) * .8) * .5 + sin(a * 71. + vh * .02) * .3;
  k = mix(k * (1. + .1 * s), tendon * (1. + .05 * s), max(1. - smoothstep(bouts.x, bouts.y, h + s * 3.), smoothstep(bouts.z, bouts.w, h + s * 3.))); }
 vec3 l = k * (.34 + .16 * ciel + .62 * cle + .2 * douce); l += vec3(.10) * pow(cle, 14.); l = mix(l, l * .62, bord * .55);
 l *= nuit;
 if (lueur.a > 0.) { float e = (distance(vw, onde.xyz) - onde.w) / (26. + onde.w * .12); l += lueur.rgb * lueur.a * (.45 + .75 * max(-n.y, 0.)) * exp(-e * e); }
 if (feu.a > 0.) l += feu.rgb * feu.a * (.16 + .95 * pow(1. - max(-n.y, 0.), 2.));
 if (coule.z > 0.) { float e = (dot(vp - pied, axe) - coule.x) / coule.y; l += vec3(1., .96, .88) * coule.z * exp(-e * e); }
 gl_FragColor = vec4(l * teinte.a, teinte.a); }`;

/* Le trait autour des muscles : chaque muscle est peint avec son numéro dans une image cachée, puis on noircit là où le numéro change. */
const VS2 = `attribute vec3 p; varying vec2 q; void main(){ q = p.xy * .5 + .5; gl_Position = vec4(p.xy, 0., 1.); }`;
const FS2 = `precision mediump float; varying vec2 q; uniform sampler2D im; uniform vec2 pas; uniform float fort;
void main(){ float c = texture2D(im, q).r, n = 0.; for (int i = 0; i < 8; i++) { float a = float(i) * .7854; n += step(.004, abs(texture2D(im, q + pas * vec2(cos(a), sin(a))).r - c)); } float k = smoothstep(.1, .62, n / 8.) * fort; gl_FragColor = vec4(vec3(.09, .04, .07) * k, k); }`;
/* Là où le muscle touche l'os : chaque point de l'os porte sa distance au muscle, et on peint tout ce qui est assez près. Le bord est donc lisse. */
const VS3 = `attribute vec3 p, n; attribute float a; uniform mat4 m; uniform mat3 rot; uniform vec3 oc, ech; varying vec3 vn; varying float vt;
void main(){ vn = rot * (n * sign(ech)); vt = a; gl_Position = m * vec4(oc + p * ech, 1.); }`;
const FS3 = `precision mediump float; varying vec3 vn; varying float vt; uniform vec3 teinte; uniform float sens;
void main(){ float f = 1. - smoothstep(3.1, 4.3, vt); if (f <= .02) discard; vec3 n = normalize(vn); if (gl_FrontFacing != (sens > 0.)) n = -n; vec3 l = teinte * (.66 + .42 * max(dot(n, normalize(vec3(-.45, -.75, .5))), 0.)); gl_FragColor = vec4(l * f, f); }`;
function ombreur(t, s) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; }
const tampon = (t, d) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW); return b; };
function normales(p, ix) {
  const n = new Float32Array(p.length);
  for (let i = 0; i < ix.length; i += 3) { const [a, b, d] = [ix[i] * 3, ix[i + 1] * 3, ix[i + 2] * 3]; const x1 = p[b] - p[a], y1 = p[b + 1] - p[a + 1], z1 = p[b + 2] - p[a + 2], x2 = p[d] - p[a], y2 = p[d + 1] - p[a + 1], z2 = p[d + 2] - p[a + 2]; const x = y1 * z2 - z1 * y2, y = z1 * x2 - x1 * z2, z = x1 * y2 - y1 * x2; for (const k of [a, b, d]) { n[k] += x; n[k + 1] += y; n[k + 2] += z; } }
  for (let i = 0; i < n.length; i += 3) { const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1; n[i] /= l; n[i + 1] /= l; n[i + 2] /= l; }
  return n;
}
const lues = {};   // les points d'une pièce, en millimètres, lus la première fois qu'on en a besoin
function lis(id) {
  if (lues[id]) return lues[id]; const g = G(), [np, ni, b64] = g.pieces[id], s = atob(b64), o = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) o[i] = s.charCodeAt(i);
  const q = new Uint16Array(o.buffer, 0, np * 3), ix = new Uint16Array(o.buffer, np * 6, ni), p = new Float32Array(np * 3); for (let i = 0; i < p.length; i++) p[i] = g.min[i % 3] + q[i] * g.ech;
  const b = [0, 1, 2].map(a => { let x = 1e9, y = -1e9; for (let i = a; i < p.length; i += 3) { if (p[i] < x) x = p[i]; if (p[i] > y) y = p[i]; } return [x, y]; });
  // l'axe des fibres : d'un bout à l'autre de la pièce, dans son sens le plus long
  const k = b.map(x => x[1] - x[0]).reduce((m, x, i, l) => x > l[m] ? i : m, 0), h = b[k][1] - b[k][0], bout = f => { const m = [0, 0, 0]; let n = 0; for (let i = 0; i < p.length; i += 3) if (f((p[i + k] - b[k][0]) / h)) { m[0] += p[i]; m[1] += p[i + 1]; m[2] += p[i + 2]; n++; } return m.map(x => x / n); };
  const lo = bout(t => t < .3), hi = bout(t => t > .7), d = hi.map((x, i) => x - lo[i]), l = Math.hypot(...d);
  const axe = d.map(x => x / l), bouts = !LONGS.includes(+id) ? LOIN : tendons(p, ix, axe, lo); let h0 = 1e9, h1 = -1e9; for (let i = 0; i < p.length; i += 3) { const v = (p[i] - lo[0]) * axe[0] + (p[i + 1] - lo[1]) * axe[1] + (p[i + 2] - lo[2]) * axe[2]; if (v < h0) h0 = v; if (v > h1) h1 = v; }
  return lues[id] = { p, ix, b, axe, pied: lo, bouts, ventre: [Math.max(h0, bouts[1]), h1] };
}
/* L'épaisseur moyenne d'un muscle, en mm : son volume partagé sur la moitié de sa peau. Un gros muscle gonfle plus qu'un petit. */
function epaisseur(n) {
  const x = lis(n); if (x.ep) return x.ep; const { p, ix } = x; let v = 0, a = 0;
  for (let i = 0; i < ix.length; i += 3) { const [A, B, C] = [ix[i] * 3, ix[i + 1] * 3, ix[i + 2] * 3], u = [0, 1, 2].map(k => p[B + k] - p[A + k]), w = [0, 1, 2].map(k => p[C + k] - p[A + k]), q = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; v += (q[0] * (p[A] - x.pied[0]) + q[1] * (p[A + 1] - x.pied[1]) + q[2] * (p[A + 2] - x.pied[2])) / 6; a += Math.hypot(...q) / 2; }
  return x.ep = Math.max(1, Math.min(18, 2 * Math.abs(v) / a));
}
/* Les muscles qui finissent par un long tendon vers le bas : là où le modèle devient fin, il est peint clair. Mesuré tranche par tranche. C'est un repère pour l'œil, jamais une question. */
const LONGS = [36, 38, 44, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 76, 77, 81, 82, 83, 87, 91, 95];
const LOIN = [-1e5, -9e4, 9e4, 1e5];
/* Ce qui prolonge un muscle jusqu'à son os : le tendon d'Achille, et la bande du côté de la cuisse. De vraies pièces du modèle, peintes clair. Jamais une réponse : on ne peut pas les toucher. La bande cacherait d'autres muscles, on la montre seulement avec un muscle seul. */
const SUITE = { 64: "bande", 85: "achille", 86: "achille" }, suites = (l, un) => [...new Set(l.map(n => SUITE[n]))].filter(k => k && a3d(k) && (un || k === "achille"));
function tendons(p, ix, a, o) {
  const N = 40, np = p.length / 3, h = new Float32Array(np); let h0 = 1e9, h1 = -1e9; for (let i = 0; i < np; i++) { const v = (p[i * 3] - o[0]) * a[0] + (p[i * 3 + 1] - o[1]) * a[1] + (p[i * 3 + 2] - o[2]) * a[2]; h[i] = v; if (v < h0) h0 = v; if (v > h1) h1 = v; }
  const e = (h1 - h0) / N, s = new Float32Array(N), pt = (i, j, z) => { const k = (z - h[i]) / (h[j] - h[i]); return [0, 1, 2].map(m => p[i * 3 + m] + k * (p[j * 3 + m] - p[i * 3 + m]) - o[m]); };
  for (let i = 0; i < ix.length; i += 3) { const T = [ix[i], ix[i + 1], ix[i + 2]], v = T.map(k => h[k]), k0 = Math.max(0, Math.ceil((Math.min(...v) - h0) / e - .5)), k1 = Math.min(N - 1, Math.floor((Math.max(...v) - h0) / e - .5));
    for (let k = k0; k <= k1; k++) { const z = h0 + (k + .5) * e, q = []; let sens = 0; for (let j = 0; j < 3; j++) { const A = T[j], B = T[(j + 1) % 3]; if (h[A] < z !== h[B] < z) { if (h[A] < z) sens = q.length ? 1 : -1; q.push(pt(A, B, z)); } } if (q.length === 2) { const [x, y] = q; s[k] += sens * .5 * (a[0] * (x[1] * y[2] - x[2] * y[1]) + a[1] * (x[2] * y[0] - x[0] * y[2]) + a[2] * (x[0] * y[1] - x[1] * y[0])); } } }
  const f = [...s].map(Math.abs), gros = [...f].sort((x, y) => y - x)[3];
  const long = l => { let k = 0; while (k < N * .45 && l[k] < gros * .2) k++; return k; }, bas = long(f), r = LOIN.slice();
  if (bas >= 3) { r[0] = h0 + (bas - 1.5) * e; r[1] = h0 + (bas + 1.5) * e; } return r;
}
const piece = id => tampons[id] ||= (x => ({ axe: x.axe, pied: x.pied, bouts: x.bouts, ventre: x.ventre, v: tampon(gl.ARRAY_BUFFER, x.p), n: tampon(gl.ARRAY_BUFFER, normales(x.p, x.ix)), i: tampon(gl.ELEMENT_ARRAY_BUFFER, x.ix), nb: x.ix.length }))(lis(id));
function pret() {
  if (gl) return true; if (perdue) toile();
  try {
    gl = c.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: true }); if (!gl) return false;
    prog = gl.createProgram(); gl.attachShader(prog, ombreur(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, ombreur(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(prog, 0, "p"); gl.bindAttribLocation(prog, 1, "n"); gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw Error("lien");
    gl.useProgram(prog); for (const k of ["m", "oc", "ech", "rot", "teinte", "axe", "pied", "fibre", "plat", "sens", "bouts", "tendon", "axv", "pdv", "elan", "onde", "lueur", "feu", "coule", "nuit"]) u[k] = gl.getUniformLocation(prog, k); gl.uniform3fv(u.tendon, C_TENDON); sale = true; habille();
    prog2 = gl.createProgram(); gl.attachShader(prog2, ombreur(gl.VERTEX_SHADER, VS2)); gl.attachShader(prog2, ombreur(gl.FRAGMENT_SHADER, FS2)); gl.bindAttribLocation(prog2, 0, "p"); gl.linkProgram(prog2); if (!gl.getProgramParameter(prog2, gl.LINK_STATUS)) throw Error("lien 2"); for (const k of ["im", "pas", "fort"]) u2[k] = gl.getUniformLocation(prog2, k); cache = null; prog3 = null;
    gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); tampons = {};
    const s = [], ix = [], N = 14; for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) { const a = Math.PI * i / N, b = 2 * Math.PI * j / N; s.push(Math.sin(a) * Math.cos(b), Math.sin(a) * Math.sin(b), Math.cos(a)); if (i < N && j < N) { const k = i * (N + 1) + j; ix.push(k, k + N + 1, k + 1, k + 1, k + N + 1, k + N + 2); } }
    const f = new Float32Array(s); boule = { v: tampon(gl.ARRAY_BUFFER, f), n: tampon(gl.ARRAY_BUFFER, f), i: tampon(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix)), nb: ix.length, axe: [0, 0, 1], pied: [0, 0, 0] }; ecran = tampon(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]));
    return true;
  } catch (_) { gl = null; return false; }
}

/* Caméra : vue à plat (comme une planche). Le doigt la fait tourner autour de l'axe vertical de l'écran. pente : -90 = vu de dessous. */
function rotation(vue) {
  const c1 = Math.cos(vue.tour0), s1 = Math.sin(vue.tour0), c2 = Math.cos(vue.pente), s2 = Math.sin(vue.pente), c3 = Math.cos(vue.tour - vue.tour0), s3 = Math.sin(vue.tour - vue.tour0);
  const X = [c1, -s1, 0], Y = [s1 * c2, c1 * c2, -s2], Z = [s1 * s2, c1 * s2, c2];   // l'écran : droite, profondeur, haut
  return [X.map((x, i) => c3 * x - s3 * Y[i]), X.map((x, i) => s3 * x + c3 * Y[i]), Z];
}
function matrice([X, Y, Z], w, h, vue) {
  const bas = vue.bas || 0, H = Math.max(vue.haut, vue.large * h * (1 - bas) / w), sy = 2 * (1 - bas) / H, sx = sy * h / w, p = .0011,   // bas : la part cachée en bas de l'image
     q = vue.centre, d = L => L[0] * q[0] + L[1] * q[1] + L[2] * q[2];
  return new Float32Array([sx * X[0], sy * Z[0], p * Y[0], 0, sx * X[1], sy * Z[1], p * Y[1], 0, sx * X[2], sy * Z[2], p * Y[2], 0, -sx * d(X) + (vue.cote || 0), bas - sy * d(Z), -p * d(Y), 1]);
}
/* Ce que le moment en cours fait à une pièce. vue.fx = { sur: pièce → { gonfle, feu, coule, pas }, nuit, onde, lueur }. Sans moment, tout est remis à plat une fois, puis on n'y touche plus. */
let sale = true;
function habille(o) {
  const f = vue && vue.fx; if (!f && !sale) return; const e = f && f.sur.get(o); sale = !!f;
  gl.uniform1f(u.nuit, !f || e ? 1 : f.nuit); gl.uniform4fv(u.onde, f ? f.onde : RIEN); gl.uniform4fv(u.lueur, f ? f.lueur : RIEN); gl.uniform4fv(u.feu, e && e.feu || RIEN); gl.uniform3fv(u.coule, e && e.coule || RIEN3);
  if (e && e.gonfle && o.ventre) { gl.uniform3f(u.elan, e.gonfle, o.ventre[0], 1 / (o.ventre[1] - o.ventre[0])); gl.uniform3fv(u.axv, o.axe); gl.uniform3fv(u.pdv, o.pied); } else gl.uniform3fv(u.elan, RIEN3);
  return e;
}
const RIEN = [0, 0, 0, 0], RIEN3 = [0, 0, 0];
function trace(o, teinte, fibre, plat, oc = [0, 0, 0], ech = [1, 1, 1], de = 0, nb = o.nb) {   // de, nb : une partie seulement de la pièce (un chef du muscle)
  const e = habille(o); if (e && e.pas) oc = oc.map((x, i) => x + e.pas[i]);
  gl.uniform4fv(u.teinte, teinte); gl.uniform1f(u.fibre, fibre ? 1 : 0); gl.uniform1f(u.plat, plat ? 1 : 0); gl.uniform1f(u.sens, ech[0]); gl.uniform3fv(u.axe, o.axe); gl.uniform3fv(u.pied, o.pied); if (fibre) gl.uniform4fv(u.bouts, o.bouts); gl.uniform3fv(u.oc, oc); gl.uniform3fv(u.ech, ech);
  gl.bindBuffer(gl.ARRAY_BUFFER, o.v); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, o.n); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, o.i); gl.drawElements(gl.TRIANGLES, nb, gl.UNSIGNED_SHORT, de * 2);
}
/* Un os. « ~ » devant : on dessine aussi celui de gauche, en miroir. */
const gauche = (k, teinte, plat, fibre) => trace(piece(k), teinte, fibre, plat, [2 * G().midi, 0, 0], [-1, 1, 1]);
function os(k, teinte, plat) { const m = k[0] === "~"; if (m) k = k.slice(1); trace(piece(k), teinte, false, plat); if (m) gauche(k, teinte, plat); }
function redessine() { if (!demande) demande = requestAnimationFrame(() => { demande = 0; peins(); }); }
function peins() {
  if (!gl || !vue || !c.isConnected) return;
  const r = c.getBoundingClientRect(), d = Math.min(vue.deux ? 2 : 3, devicePixelRatio || 1), w = Math.round(r.width * d), h = Math.round(r.height * d); if (!w || !h) return; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(true); gl.colorMask(true, true, true, true); gl.clearColor(0, 0, 0, 0); miniature(d);
  const passe = f => { gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); if (!vue.double) { gl.viewport(0, 0, w, h); return f(w); } const m = w >> 1, tour = vue.tour; gl.viewport(0, 0, m, h); f(m); gl.viewport(m, 0, m, h); vue.tour = tour + Math.PI; f(m); vue.tour = tour; gl.viewport(0, 0, w, h); };
  passe(vue.scene || scene); if (vue.pleins.length && !vue.vite && !vue.lent) contours(passe, w, h, d); etiquettes(r);
}
function camera(large, haut = vue.basse || c.height, v = vue) { const rot = rotation(v); gl.uniformMatrix4fv(u.m, false, matrice(rot, large, haut, v)); gl.uniformMatrix3fv(u.rot, false, [0, 1, 2].flatMap(i => rot.map(l => l[i]))); }
/* Une image cachée, de la taille de la toile, où chaque pièce est peinte avec son numéro. */
function cachette(w, h) {
  if (!cache || cache.w !== w || cache.h !== h) {
    if (cache) { gl.deleteFramebuffer(cache.f); gl.deleteTexture(cache.t); gl.deleteRenderbuffer(cache.z); }
    const f = gl.createFramebuffer(), t = gl.createTexture(), z = gl.createRenderbuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindRenderbuffer(gl.RENDERBUFFER, z); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, z); cache = { f, t, z, w, h, ok: gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE };
  }
  return cache.ok;
}
function contours(passe, w, h, d) {
  if (!cachette(w, h)) { gl.bindFramebuffer(gl.FRAMEBUFFER, null); return; }
  gl.bindFramebuffer(gl.FRAMEBUFFER, cache.f); passe(vue.numeros || (l => { camera(l); for (const k of vue.squelette) os(k, [0, 0, 0, 1], true); for (const k of vue.os) os(k, [0, 0, 0, 1], true); for (const k of vue.suites || []) { trace(piece(k), [.99, 0, 0, 1], false, true); if (vue.deux) gauche(k, [.99, 0, 0, 1], true); } vue.pleins.forEach((n, i) => { trace(piece(n), [vue.deux ? (i * 7 % 50 + 1) / 51 : (i + 1) / 40, 0, 0, 1], false, true); if (vue.deux) gauche(n, [((i * 7 + 25) % 50 + 1) / 51, 0, 0, 1], true); }); })); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.useProgram(prog2); gl.bindTexture(gl.TEXTURE_2D, cache.t); gl.uniform1i(u2.im, 0); gl.uniform1f(u2.fort, vue.trait || (vue.deux ? .4 : .85)); gl.uniform2f(u2.pas, 1.1 * d / w, 1.1 * d / h); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindBuffer(gl.ARRAY_BUFFER, ecran); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.useProgram(prog);
}
/* Le petit corps dans un coin : il montre où on est. Peint à part, puis recopié dans sa case. */
function miniature(d) {
  const m = vue.carte; if (!m || !m.pret || Math.abs(m.tour - vue.tour) < .05) return; m.tour = vue.tour;
  const w = Math.round(m.l1 * d), h = Math.round(m.h1 * d); if (w > c.width || h > c.height) return; const fx = vue.fx; vue.fx = null; m.k.width = w; m.k.height = h;
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.viewport(0, 0, w, h); camera(w, h, { tour: vue.tour, tour0: vue.tour, pente: 0, centre: [G().midi, -75, G().min[2] + 860], haut: 1800, large: 700 });
  for (const k of CORPS) os(k, [.62, .58, .54, 1]); gl.clear(gl.DEPTH_BUFFER_BIT); for (const n of m.l) trace(piece(n), [...MUSCLE.map(x => Math.min(1, x * 1.35)), 1], false); for (const k of m.os) os(k, [...C_OSVU, 1]);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clear(gl.DEPTH_BUFFER_BIT); trace(boule, [.98 * .3, .72 * .3, .35 * .3, .3], false, true, m.centre, Array(3).fill(m.r)); gl.disable(gl.BLEND);
  m.k.getContext("2d").drawImage(c, 0, c.height - h, w, h, 0, 0, w, h); vue.fx = fx;
}
function prepare(v, boite) {   // les os qui manquent se chargent petit à petit, sans bloquer l'écran
  const r = boite.getBoundingClientRect(); if (v.double || r.height < 165) return; const h1 = r.height < 240 ? 97 : 128, l1 = h1 === 97 ? 44 : 58; const k = document.createElement("canvas"); k.className = "carte"; k.setAttribute("aria-hidden", "true");
  // le coin où il y a le moins de muscle
  const pts = v.pleins.flatMap(n => { const p = lis(n).p, o = []; for (let i = 0; i < p.length; i += 24) o.push(ou([p[i], p[i + 1], p[i + 2]], r)); return o; }).concat(v.points.map(p => ou(p, r))), coin = (g, b) => pts.filter(([x, y]) => (g ? x < l1 + 16 : x > r.width - l1 - 16) && (b ? y > r.height - h1 - 16 : y < h1 + 16)).length;
  const [g, b] = [[0, 0], [1, 0], [0, 1], [1, 1]].map(q => [q, coin(...q)]).reduce((a, x) => x[1] < a[1] ? x : a)[0]; k.style.cssText = `${g ? "left" : "right"}:8px;${b ? "bottom" : "top"}:8px;width:${l1}px;height:${h1}px`; boite.append(k);
  v.carte = { k, l1, h1, g, b, tour: 99, l: v.un ? v.pleins : [], os: v.os, centre: v.centre, r: Math.max(60, Math.min(v.un ? v.haut * .42 : v.haut * .5, 330)), pret: false };
  const l = CORPS.map(k => k.replace("~", "")).filter(k => !tampons[k]), pas = () => { if (vue !== v || !gl) return; const t = performance.now(); while (l.length && performance.now() - t < 8) piece(l.pop()); if (l.length) return void requestAnimationFrame(pas); v.carte.pret = true; peins(); }; requestAnimationFrame(pas);
}
/* Où tombe un point du corps à l'écran, en pixels de la case. */
function ou(p, r) { const m = matrice(rotation(vue), r.width, r.height, vue), f = i => m[i] * p[0] + m[4 + i] * p[1] + m[8 + i] * p[2] + m[12 + i]; return [(f(0) + 1) / 2 * r.width, (1 - f(1)) / 2 * r.height]; }
const vu = r => r.height * (1 - (vue.bas || 0));   // la hauteur qu'on voit vraiment
function etiquettes(r) {
  if (vue.visite) return pancartes(r); const hv = vu(r);
  // le nom se pose au-dessus du muscle (ou dessous), avec une petite pointe : il ne cache jamais ce qu'il montre
  let avant = null; for (const e of vue.noms || []) {
    const q = e.pts.map(p => ou(p, r)).filter(([x, y]) => x > 0 && y > 0 && x < r.width && y < hv), l = e.el.offsetWidth / 2 + 6; if (!q.length) { const [x, y] = ou(e.p, r); q.push([x, y]); }
    const haut = Math.min(...q.map(a => a[1])), bas = Math.max(...q.map(a => a[1])), dessus = haut > 44 || hv - bas < 44, y0 = dessus ? haut : bas, bout = q.filter(a => Math.abs(a[1] - y0) < 9), vise = bout.reduce((s, a) => s + a[0], 0) / bout.length;
    const x = Math.max(l, Math.min(r.width - l, vise)); let y = Math.max(18, Math.min(hv - 18, dessus ? haut - 23 : bas + 23)); if (avant && Math.abs(avant[1] - y) < 32 && Math.abs(avant[0] - x) < avant[2] + l) y = avant[1] + (y >= avant[1] && avant[1] < hv - 50 ? 32 : -32);
    e.el.classList.toggle("bas", !dessus); e.el.style.setProperty("--vise", Math.max(14 - l, Math.min(l - 14, vise - x)) + "px"); e.el.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; avant = [x, y, l]; }
}
/* l = [[muscle, classe, autre]] ; autre : le même muscle, de l'autre côté du corps. */
function nomme(l) {
  for (const e of vue.noms || []) e.el.remove(); vue.noms = l.map(([n, cl, autre]) => { const p = lis(n).p, m = [0, 0, 0], pts = [], saut = Math.max(1, Math.ceil(p.length / 3 / 160)) * 3; for (let i = 0; i < p.length; i++) m[i % 3] += p[i] * 3 / p.length; for (let i = 0; i < p.length; i += saut) pts.push([p[i], p[i + 1], p[i + 2]]); if (autre) for (const q of [m, ...pts]) q[0] = 2 * G().midi - q[0]; const el = document.createElement("span"); el.className = "nom3d vise " + cl; el.textContent = window.Moteur.M[n].nom; c.parentNode.append(el); return { el, p: m, pts }; });
}
function scene(large) {
  camera(large);
  for (const k of vue.squelette) if (vue.os.includes(k.slice(1)) && k[0] === "~") gauche(k.slice(1), [...C_OS, 1]); else if (!vue.os.includes(k)) os(k, [...(vue.deux ? C_IVOIRE : C_OS), 1]); for (const k of vue.os) os(k, [...C_OSVU, 1]);
  for (const n of vue.pleins) { const t = [...(vue.marques[n] || vue.teintes[n]), 1]; trace(piece(n), t, true); if (vue.deux) gauche(n, t, false, true); }
  for (const k of vue.suites || []) { const t = [...(vue.deux ? C_IVOIRE : vue.gris ? [.52, .48, .52] : C_TENDON), 1]; trace(piece(k), t); if (vue.deux) gauche(k, t); }
  for (const o of vue.rubans) trace(o, [...(vue.deux ? C_IVOIRE : C_RUBAN), 1]);
  const bat = 1 + .7 * (vue.fx?.bat || 0); if (!vue.dessus) for (const p of vue.points) trace(boule, [...C_VIOLET, 1], false, false, p, Array(3).fill(vue.haut / 52 * bat));
  // en transparence : les os qui cacheraient le muscle, et les muscles voisins
  if (vue.voiles.length || vue.osVoiles.length) { const tout = f => { for (const k of vue.osVoiles) os(k, f(C_OS, .3)); for (const n of vue.voiles) trace(piece(n), f(vue.un ? VOISIN : vue.teintes[n], .26)); }; gl.colorMask(false, false, false, false); tout(() => [0, 0, 0, 1]); gl.colorMask(true, true, true, true); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthFunc(gl.LEQUAL); gl.depthMask(false); tout((k, a) => [...k, a]); gl.depthFunc(gl.LESS); gl.depthMask(true); gl.disable(gl.BLEND); }
  if (vue.dessus) { gl.clear(gl.DEPTH_BUFFER_BIT); for (const p of vue.points) trace(boule, [...C_VIOLET, 1], false, false, p, Array(3).fill(vue.haut / 46 * bat)); }   // le point d'une articulation est entre les os : on le montre à travers
  // le muscle choisi se voit aussi à travers ceux qui le cachent
  if (vue.rayon && vue.pleins.includes(vue.rayon)) { const n = vue.rayon, t = vue.marques[n] || vue.teintes[n], fait = k => { trace(piece(n), k, true); gauche(n, k, false, true); }; gl.clear(gl.DEPTH_BUFFER_BIT); gl.colorMask(false, false, false, false); fait([0, 0, 0, 1]); gl.colorMask(true, true, true, true); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthFunc(gl.LEQUAL); gl.depthMask(false); fait([...t, .6]); gl.depthFunc(gl.LESS); gl.depthMask(true); gl.disable(gl.BLEND); }
}
/* Quel muscle est à cet endroit de l'écran ? Le plus proche dans un rond de 44 px. Chaque muscle a son code en rouge, vert, bleu : 7 au plus. */
const code = i => [i + 1 & 1, i + 1 >> 1 & 1, i + 1 >> 2 & 1];
function plan(cx, cy, w, h) {
  peins(); const px = new Uint8Array(w * h * 4); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); for (const k of vue.squelette) os(k, [0, 0, 0, 1], true); for (const k of vue.suites || []) trace(piece(k), [.5, .5, .5, 1], false, true); vue.pleins.forEach((n, i) => trace(piece(n), [...code(i), 1], false, true));
  gl.readPixels(cx, cy, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px); peins();
  return k => { const v = [px[k * 4], px[k * 4 + 1], px[k * 4 + 2]]; if (v.some(x => x && x !== 255)) return v.every(x => x > 120 && x < 136) ? 0 : null; const i = (v[0] ? 1 : 0) + (v[1] ? 2 : 0) + (v[2] ? 4 : 0) - 1; return i < 0 ? null : vue.pleins[i]; };
}
function sous(x, y) {
  if (!gl || !vue) return null; const r = c.getBoundingClientRect(), d = c.width / r.width, R = Math.round(22 * d), t = 2 * R + 1, lit = plan(Math.round((x - r.left) * d) - R, Math.round((r.bottom - y) * d) - R, t, t); if (lit(R * t + R) === 0) return null;   // le doigt est sur un tendon partagé par deux muscles
  let best = null, bd = 1e9; for (let j = 0; j < t; j++) for (let i = 0; i < t; i++) { const q = (i - R) ** 2 + (j - R) ** 2; if (q < bd && q <= R * R) { const n = lit(j * t + i); if (n) { bd = q; best = n; } } }
  return best;
}
/* cadre : ce qu'on veut voir. Hauteur en mm, avec un peu d'air. */
function cadre(ids, air = 1.12, mini = 0, dessous = false, pts = []) {   // pts : des points à garder dans l'image
  const b = [...ids.map(k => lis(k).b), ...pts.map(p => p.map(x => [x, x]))], z0 = Math.min(...b.map(x => x[2][0])), z1 = Math.max(...b.map(x => x[2][1])), x0 = Math.min(...b.map(x => x[0][0])), x1 = Math.max(...b.map(x => x[0][1])), y0 = Math.min(...b.map(x => x[1][0])), y1 = Math.max(...b.map(x => x[1][1]));
  if (dessous) return { centre: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], haut: (y1 - y0) * air, large: (x1 - x0) * 1.25 };
  return { centre: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], haut: Math.max(mini || 0, (z1 - z0) * air), large: Math.hypot(x1 - x0, y1 - y0) * 1.05 };
}
/* Chaque vue : les os pleins, les os en transparence (~ = des deux côtés), et l'angle de départ. */
const JAMBE = ["os-coxal", "femur", "rotule", "tibia", "fibula"], PIED = ["calcaneus", "talus", "naviculaire", "cuboide", "cuneiformes", "metatarsiens", "phalanges-pied"], BASSIN = ["~os-coxal", "sacrum", "coccyx"], COLONNE = ["atlas", "axis", "cervicales", "thoraciques", "lombaires", "disques"];
const THORAX = ["~cotes", "~cartilages", "sternum", "manubrium", "xiphoide"], TETE = ["occipital", "~temporal", "~crane", "mandibule"], EPAULES = ["~clavicule", "~scapula", "~humerus"], BRAS = ["clavicule", "scapula", "humerus", "radius", "ulna"], MAIN = ["carpe", "pisiforme", "hamatum", "metacarpiens", "main-p1", "main-p2", "main-p3"];
const VUES = {
  "tete-cou-1": { t: 20, os: [...TETE, ...COLONNE, ...THORAX, "~clavicule", "~scapula"] }, "tete-cou-2": { t: 180, os: [...TETE, ...COLONNE, ...THORAX, "~scapula"] },
  "tronc-1": { t: 0, os: [...COLONNE, ...THORAX, ...BASSIN] }, "tronc-2": { t: 0, os: [...COLONNE, ...THORAX, ...BASSIN] }, "tronc-3": { t: 180, os: [...COLONNE, ...THORAX, ...BASSIN, "~scapula"] },
  "epaule-1": { t: 30, os: [...COLONNE, ...THORAX, ...EPAULES] }, "epaule-2": { t: 40, os: [...EPAULES, ...COLONNE, "sternum", "manubrium", "xiphoide"], v: ["~cotes", "~cartilages"] },
  "epaule-3": { t: 180, os: ["occipital", "~temporal", "~crane", ...COLONNE, ...THORAX, ...BASSIN, ...EPAULES] }, "epaule-4": { t: 180, os: ["occipital", ...COLONNE, ...THORAX, ...EPAULES] },
  "coude-1": { t: 30, os: [...BRAS, ...MAIN] }, "coude-2": { t: 50, os: [...BRAS, ...MAIN] }, "coude-3": { t: 180, os: [...BRAS, ...MAIN] },
  "poignet-main-1": { t: -20, os: [...BRAS, ...MAIN] }, "poignet-main-2": { t: 40, os: [...BRAS, ...MAIN] }, "poignet-main-3": { t: 150, os: [...BRAS, ...MAIN] }, "poignet-main-4": { t: 180, os: [...BRAS, ...MAIN] }, "poignet-main-5": { t: 0, os: [...BRAS, ...MAIN] },
  "hanche-1": { t: 20, os: [...BASSIN, "lombaires", "thoraciques", "disques", ...JAMBE.slice(1)] }, "hanche-2": { t: 15, os: [...BASSIN, ...JAMBE.slice(1)] }, "hanche-3": { t: 155, os: [...BASSIN, "lombaires", "disques", ...JAMBE.slice(1)] }, "hanche-4": { t: 180, os: [...BASSIN, "lombaires", "disques", ...JAMBE.slice(1)] },
  "genou-1": { t: 10, os: JAMBE }, "genou-2": { t: 0, os: JAMBE }, "genou-3": { t: 180, os: JAMBE }, "genou-4": { t: 180, os: JAMBE },
  "cheville-pied-1": { t: 200, os: [...JAMBE, ...PIED] }, "cheville-pied-2": { t: 220, os: [...JAMBE, ...PIED] }, "cheville-pied-3": { t: 60, os: [...JAMBE, ...PIED] }, "cheville-pied-4": { t: 28, pente: -90, os: [...JAMBE.slice(3), ...PIED] },
};
const S_HANCHE = [...BASSIN, "lombaires", "disques", ...JAMBE.slice(1)], S_TRONC = [...COLONNE, ...THORAX, ...BASSIN], S_EPAULE = [...COLONNE, ...THORAX, ...EPAULES], S_BRAS = [...EPAULES, "sternum", "manubrium"], S_COUDE = [...BRAS, ...MAIN], S_MAIN = ["radius", "ulna", ...MAIN], S_PIED = [...JAMBE.slice(3), ...PIED], S_TETE = [...TETE, ...COLONNE, ...THORAX, "~clavicule", "~scapula"];
const S_JAMBE = [...JAMBE.slice(1), ...PIED], S_BUSTE = [...COLONNE, ...THORAX, ...BASSIN, ...EPAULES];
const SQ = { JAMBE, S_JAMBE, S_BUSTE, GENOU_NU: ["femur", "tibia", "fibula"], S_HANCHE, S_TRONC, S_EPAULE, S_BRAS, S_COUDE, S_MAIN, S_PIED, S_TETE, TOUT: [...TETE, ...COLONNE, ...THORAX, ...BASSIN, ...BRAS.map(k => ["radius", "ulna", "humerus"].includes(k) ? k : "~" + k), ...MAIN, ...JAMBE.slice(1), ...PIED] };
/* Où regarder pour chaque os et repère. tour : degrés, 0 = de face, 180 = de dos, + = vers le côté latéral. Points en mm, pris sur le modèle et relus à l'œil. */
const POINTS = {
  "os-coxal": { squelette: JAMBE, os: ["os-coxal"], tour: 0, air: 1.5 }, femur: { squelette: JAMBE, os: ["femur"], tour: 0 }, rotule: { squelette: JAMBE, os: ["rotule"], tour: 0, haut: 230 }, tibia: { squelette: JAMBE, os: ["tibia"], tour: 0 }, fibula: { squelette: JAMBE, os: ["fibula"], tour: 25 },
  eiai: { squelette: JAMBE, tour: 50, haut: 260, points: [[-104.5, -113.3, 850]] }, "tuberosite-ischiatique": { squelette: JAMBE, tour: 180, haut: 300, points: [[-56.5, -34, 762.9]] }, "grand-trochanter": { squelette: JAMBE, tour: 30, haut: 300, points: [[-150.1, -74.9, 783.4]] },
  "ligne-intertrochanterique": { squelette: JAMBE, tour: 0, haut: 240, points: [[-125, -91, 781], [-116, -89, 765], [-106.4, -89.8, 748]] }, "ligne-apre": { squelette: JAMBE, tour: 180, haut: 480, points: [[-105.1, -78.6, 645.9], [-98, -79.4, 595.4], [-85.5, -86.3, 550]] },
  "condyles-femur": { squelette: JAMBE, tour: 180, haut: 240, points: [[-49.4, -49.8, 392.3], [-98, -53.4, 392.3]] }, "condyles-tibia": { squelette: JAMBE, tour: 0, haut: 240, points: [[-46, -98.1, 354], [-98, -104.8, 352]] }, "tuberosite-tibia": { squelette: JAMBE, tour: 0, haut: 240, points: [[-86, -114.3, 330]] }, "tete-fibula": { squelette: JAMBE, tour: 35, haut: 240, points: [[-116, -63, 352]] },
  "coccyx": { squelette: S_HANCHE, os: ["coccyx"], tour: 180, haut: 220 },
  "sacrum": { squelette: S_HANCHE, os: ["sacrum"], tour: 180, haut: 260 },
  "vertebres-cervicales": { squelette: S_TETE, os: ["atlas", "axis", "cervicales"], tour: 150, haut: 230 },
  "vertebres-thoraciques": { squelette: S_TRONC, os: ["thoraciques"], tour: 150 },
  "vertebres-lombaires": { squelette: S_TRONC, os: ["lombaires"], tour: 150, haut: 300 },
  "cotes": { squelette: S_TRONC, os: ["~cotes"], tour: 20 },
  "sternum": { squelette: S_TRONC, os: ["sternum", "manubrium", "xiphoide"], tour: 15, haut: 300 },
  "xiphoide": { squelette: S_TRONC, os: ["xiphoide"], tour: 15, haut: 260 },
  "clavicule": { squelette: S_EPAULE, os: ["clavicule"], tour: 0, haut: 240 },
  "scapula": { squelette: S_EPAULE, os: ["scapula"], tour: 180, haut: 260 },
  "humerus": { squelette: S_BRAS, os: ["humerus"], tour: 0 },
  "radius": { squelette: S_COUDE, os: ["radius"], tour: 0 },
  "ulna": { squelette: S_COUDE, os: ["ulna"], tour: 0 },
  "calcaneus": { squelette: S_PIED, os: ["calcaneus"], tour: 110, haut: 210 },
  "talus": { squelette: S_PIED, os: ["talus"], tour: 60, haut: 210 },
  "naviculaire": { squelette: S_PIED, os: ["naviculaire"], tour: -40, haut: 210, pente: 35 },
  "cuneiformes": { squelette: S_PIED, os: ["cuneiformes"], tour: 0, haut: 210, pente: 35 },
  "metatarsiens": { squelette: S_PIED, os: ["metatarsiens"], tour: 20, haut: 210, pente: 35 },
  "phalanges-pied": { squelette: S_PIED, os: ["phalanges-pied"], tour: 20, haut: 210, pente: 35 },
  "carpe": { squelette: S_MAIN, os: ["carpe", "pisiforme", "hamatum"], tour: 0, haut: 190 },
  "metacarpiens": { squelette: S_MAIN, os: ["metacarpiens"], tour: 0, haut: 200 },
  "phalanges-main": { squelette: S_MAIN, os: ["main-p1", "main-p2", "main-p3"], tour: 0, haut: 220 },
  "pisiforme": { squelette: S_MAIN, os: ["pisiforme"], tour: 0, haut: 150 },
  "hamatum": { squelette: S_MAIN, os: ["hamatum"], tour: 0, haut: 150 },
  "phalange-2": { squelette: S_MAIN, os: ["main-p2"], tour: 0, haut: 200 },
  "phalange-3": { squelette: S_MAIN, os: ["main-p3"], tour: 0, haut: 200 },
  "occipital": { squelette: S_TETE, os: ["occipital"], tour: 160, haut: 260 },
  "temporal": { squelette: S_TETE, os: ["temporal"], tour: 95, haut: 260 },
  "atlas": { squelette: S_TETE, os: ["atlas"], tour: 160, haut: 200 },
  "axis": { squelette: S_TETE, os: ["axis"], tour: 160, haut: 200 },
  "manubrium": { squelette: S_TETE, os: ["manubrium"], tour: 10, haut: 200 },
  "crete-iliaque": { squelette: S_HANCHE, tour: 0, haut: 300, points: [[-101.3, -58.7, 957.9]] },
  "eias": { squelette: S_HANCHE, tour: 35, haut: 280, points: [[-129.8, -139, 895.8]] },
  "fosse-iliaque": { squelette: S_HANCHE, tour: -25, haut: 300, points: [[-100.8, -69.5, 914.5]] },
  "pubis": { squelette: S_HANCHE, tour: 0, haut: 280, points: [[-19.3, -138.1, 799.4]] },
  "petit-trochanter": { squelette: S_HANCHE, tour: 190, haut: 260, points: [[-93.2, -60.7, 746.2]] },
  "tuberosite-gluteale": { squelette: S_HANCHE, tour: 195, haut: 300, points: [[-109.5, -75.4, 682.2]] },
  "processus-epineux": { squelette: S_TRONC, tour: 150, haut: 220, points: [[-1.7, -29.6, 972.3]] },
  "processus-transverse": { squelette: S_TRONC, tour: 180, haut: 220, points: [[-42.7, -61, 970.4], [41.3, -61.1, 969.6]] },
  "acromion": { squelette: S_EPAULE, tour: 150, haut: 240, points: [[-166.4, -56.3, 1345]] },
  "epine-scapula": { squelette: S_EPAULE, tour: 170, haut: 260, points: [[-86, -7.2, 1303.9], [-109, -14.3, 1316.4], [-130, -25, 1329.6]] },
  "coracoide": { squelette: S_BRAS, tour: 10, haut: 240, points: [[-131.8, -102.8, 1323.3]] },
  "bord-medial": { squelette: S_EPAULE, tour: 180, haut: 260, points: [[-58.9, -7, 1264.6]] },
  "bord-lateral": { squelette: S_EPAULE, tour: 180, haut: 260, points: [[-125.1, -27.8, 1246.9]] },
  "fosse-supra": { squelette: S_EPAULE, tour: 180, haut: 240, points: [[-85.7, -29.8, 1315.6]] },
  "fosse-infra": { squelette: S_EPAULE, tour: 180, haut: 260, points: [[-93.9, -16.6, 1269.7]] },
  "fosse-sub": { squelette: S_BRAS, tour: 0, haut: 260, points: [[-87, -13.5, 1260]] },
  "glene": { squelette: ["scapula", "clavicule"], tour: 75, haut: 220, points: [[-140.8, -67.2, 1305.2]] },
  "tubercule-majeur": { squelette: S_BRAS, tour: 50, haut: 240, points: [[-187.5, -71.8, 1324.5]] },
  "tubercule-mineur": { squelette: S_BRAS, tour: 10, haut: 240, points: [[-164.9, -100.2, 1314.5]] },
  "gouttiere": { squelette: S_BRAS, tour: 30, haut: 240, points: [[-180.5, -88.4, 1303.1]] },
  "deltoidienne": { squelette: S_BRAS, tour: 60, haut: 400, points: [[-204.2, -77.4, 1203.7]] },
  "olecrane": { squelette: S_COUDE, tour: 180, haut: 220, points: [[-206.5, -57, 1052.5]] },
  "coronoide": { squelette: S_COUDE, tour: 20, haut: 200, points: [[-211.2, -80.9, 1033.3]] },
  "tuberosite-radius": { squelette: S_COUDE, tour: 0, haut: 200, points: [[-231.6, -89.3, 999.3]] },
  "styloide-radius": { squelette: S_COUDE, tour: -10, haut: 200, points: [[-279.5, -116.7, 811.2]] },
  "epicondyle-lateral": { squelette: S_COUDE, tour: 0, haut: 220, points: [[-240.9, -61.2, 1054]] },
  "epicondyle-medial": { squelette: S_COUDE, tour: 0, haut: 220, points: [[-177.8, -68.3, 1047.9]] },
  "malleole-mediale": { squelette: S_PIED, tour: 0, haut: 260, points: [[-55.4, -87.1, -6]] },
  "malleole-laterale": { squelette: S_PIED, tour: 40, haut: 260, points: [[-97.8, -54.1, -25.2]] },
  "mastoide": { squelette: S_TETE, tour: 110, haut: 260, points: [[-58.5, -43.4, 1500]] },
  "ligne-nucale": { squelette: S_TETE, tour: 155, haut: 260, points: [[-11.7, 9.1, 1513.4], [-25.9, 1, 1509.7], [-45.3, -14, 1511.8]] },
};
/* Articulations et ligaments : mêmes réglages, rangés dans les données. Le squelette « sans » enlève les os qui cachent. */
const regard = id => { const a = window.Moteur.ART[id]; if (!a) return POINTS[id]; if (!a.trois) return null; const t = a.trois, moins = t.sans ? { THORAX }[t.sans] : [], v = t.voiles || []; return { ...t, squelette: SQ[t.sq].filter(k => !moins.includes(k) && !v.includes(k)), dessus: !!t.points }; };
/* Un ligament ou un tendon : un ruban simplifié entre ses attaches, lissé par une courbe. */
function lisse(l) { if (l.length < 3) return l; const o = []; for (let i = 0; i < l.length - 1; i++) { const a = l[i - 1] || l[i], b = l[i], c = l[i + 1], d = l[i + 2] || c; for (let k = 0; k < 6; k++) { const t = k / 6; o.push(b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t))); } } return [...o, l[l.length - 1]]; }
function tube(l, r) {
  l = lisse(l); const p = [], ix = [], N = 10, nor = v => { const k = Math.hypot(...v) || 1; return v.map(x => x / k); }, croix = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; let u;
  l.forEach((q, i) => { const a = l[Math.max(0, i - 1)], b = l[Math.min(l.length - 1, i + 1)], t = nor(b.map((x, j) => x - a[j])); u = nor(croix(u ? croix(t, u) : croix(t, Math.abs(t[2]) > .8 ? [1, 0, 0] : [0, 0, 1]), t)); const w = croix(t, u); for (let k = 0; k < N; k++) { const g = 2 * Math.PI * k / N; for (let j = 0; j < 3; j++) p.push(q[j] + r * (Math.cos(g) * u[j] + Math.sin(g) * w[j])); if (i < l.length - 1) { const s = i * N + k, n = i * N + (k + 1) % N; ix.push(s, n, s + N, n, n + N, s + N); } } });
  const s = p.length / 3; p.push(...l[0], ...l[l.length - 1]); for (let k = 0; k < N; k++) ix.push(s, (k + 1) % N, k, s + 1, s - N + k, s - N + (k + 1) % N);
  const f = new Float32Array(p), x = new Uint16Array(ix); return { v: tampon(gl.ARRAY_BUFFER, f), n: tampon(gl.ARRAY_BUFFER, normales(f, x)), i: tampon(gl.ELEMENT_ARRAY_BUFFER, x), nb: x.length, axe: [0, 0, 1], pied: [0, 0, 0] };
}
const anneau = ([c, r]) => Array.from({ length: 25 }, (_, i) => { const a = 2 * Math.PI * i / 24; return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a), c[2]]; });
const rubans = (id, p) => tampons["=" + id] ||= (p.anneau ? [anneau(p.anneau)] : p.bandes || []).map(l => tube(l, p.r || 3));
const CORPS = [...TETE, ...COLONNE, ...THORAX, ...BASSIN, ...EPAULES, ...["radius", "ulna", ...MAIN, ...JAMBE.slice(1), ...PIED].map(k => "~" + k)];
const VUE_SEULE = { 16: 155, 35: 12, 96: 125, 3: -10, 15: -45, 70: 10 };   // l'angle d'un muscle montré seul, quand celui de sa vue le cache
const deLaVue = id => window.Moteur.VUE[id].m, teintesDe = id => Object.fromEntries(deLaVue(id).map((n, i) => [n, rgb(COULEURS[i])]));
/* Une vue peut avoir un muscle absent du modèle : lui reste en dessin, les autres se touchent en 3D. */
const DE_VISITE = d => d.mode === "pose" || d.mode === "attache";   // montrés par visite.js
const peut = d => { if (!G()) return false; if (DE_VISITE(d)) return a3d(d.n) && (d.mode === "pose" || !!window.TACHES3D); if (d.mode === "point") return !!regard(d.os); if (d.mode === "exo") return moteurs(d).every(a3d); if (!VUES[d.vue] || !a3d(d.n)) return false; return d.mode !== "touche" || deLaVue(d.vue).filter(a3d).length >= 2; };
const lot = d => d.l ? { b: d.l, t: [] } : window.Moteur.EXO[d.x];   // un exo, ou une simple liste de muscles
const moteurs = d => { const x = lot(d); return d.seuls ? x.b : [...x.b, ...(x.a || []), ...x.t]; }, C_BOUGE = rgb("#cf3f30"), C_TIENT = rgb("#7fb0d2");
const html = (d, aria) => peut(d) && pret() ? `<div class="dessin modele" role="img" aria-label="${aria}" data-trois='${JSON.stringify(d)}'>${d.mode === "exo" ? '<span class="cote">Face</span><span class="cote dos">Dos</span>' : ""}<span class="aide">Tourne avec le doigt</span></div>` : null;

let aTourne = false;
/* Un muscle dans sa région : le muscle plein, ses voisins en transparence, et l'angle qui le montre le mieux. Angles en radians. */
function regleMuscle(d) {
  const v = { marques: {}, points: [], rubans: [], pleins: [], voiles: [], os: [], osVoiles: [], squelette: [], teintes: {}, pente: 0 }, V = VUES[d.vue], l = deLaVue(d.vue).filter(a3d), ici = VUE_SEULE[d.n]; v.tour = V.t; v.pente = V.pente || 0; v.squelette = V.os; v.osVoiles = V.v || []; v.teintes = teintesDe(d.vue); v.suites = suites(d.mode === "touche" ? l : [d.n], d.mode !== "touche");
  if (d.mode === "touche") { v.pleins = l; if (V.tt !== undefined) v.tour = V.tt; Object.assign(v, cadre(l, 1.08, 0, !!V.pente)); }
  else { v.un = true; v.teintes = { ...v.teintes, [d.n]: MUSCLE }; v.pleins = [d.n]; v.voiles = l.filter(n => n !== d.n); if (ici !== undefined) v.tour = ici; const tout = cadre(l, 1.08, 0, !!V.pente), seul = cadre([d.n, ...v.suites], 1, 0, !!V.pente); Object.assign(v, seul, { haut: v.suites.length ? seul.haut * 1.18 : Math.max(Math.min(seul.haut * 1.7, tout.haut * 1.1), seul.haut * 1.3, tout.haut * .5, 200), large: seul.large * 1.1 }); }
  return v;
}
/* Une petite image d'un muscle, peinte une fois dans la toile k : pour les cartes. gris : pas encore gagnée. */
function vignette(n, k, gris) {
  if (!G() || !a3d(n) || !pret()) return false; const avant = vue, v = regleMuscle({ vue: window.Moteur.D.vues.find(v => v.m.includes(n)).id, mode: "montre", n }), w = k.width, h = k.height; v.tour *= Math.PI / 180; v.pente *= Math.PI / 180; v.tour0 = v.tour; v.voiles = []; v.osVoiles = []; if (gris) { v.teintes = { [n]: [.42, .38, .44] }; v.gris = true; }
  if (c.width < w || c.height < h) { c.width = Math.max(c.width, w); c.height = Math.max(c.height, h); }
  vue = v; gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(true); gl.colorMask(true, true, true, true); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.viewport(0, 0, w, h); const large = w, tot = c.height; v.basse = h; scene(large); k.getContext("2d").drawImage(c, 0, tot - h, w, h, 0, 0, w, h); vue = avant; if (avant) redessine(); return true;
}
function monte(racine) {
  const boite = racine.querySelector("[data-trois]"); if (!boite) { vue = null; const b = racine.querySelector("[data-corps]"); if (b) entier(b); return; }
  const d = JSON.parse(boite.dataset.trois); if (DE_VISITE(d)) { vue = null; if (aTourne || boite.clientHeight < 190) boite.querySelector(".aide")?.remove(); return window.Visite.monte(boite, d); } boite.prepend(c); if (aTourne || boite.clientHeight < 130) boite.querySelector(".aide")?.remove();   // petite image : l'étiquette cacherait le muscle
  const v = { marques: {}, points: [], rubans: [], pleins: [], voiles: [], os: [], osVoiles: [], squelette: [], teintes: {}, pente: 0 };
  if (d.mode === "exo") {   // les muscles d'un exo, de face et de dos en même temps
    const x = lot(d), l = moteurs(d); v.double = true; v.tour = 0; v.squelette = SQ.TOUT; v.pleins = l; v.suites = suites(l); v.teintes = Object.fromEntries(l.map(n => [n, x.b.includes(n) || (x.a || []).includes(n) ? C_BOUGE : C_TIENT])); const bras = l.every(n => lis(n).b[0][1] < -150), k = cadre(l, 1.15, bras ? 300 : 420); Object.assign(v, k, { large: k.large * .9 }); if (!bras) { v.centre[0] = Math.max(v.centre[0], -160); v.centre[1] = -70; } }   // tout est dans le bras ou la main : on cadre dessus, sinon on garde le tronc en vue
  else if (d.mode === "point") { const p = regard(d.os); v.osVoiles = p.voiles || []; v.dessus = p.dessus; v.rubans = p.bandes || p.anneau ? rubans(d.os, p) : []; if (p.pleins) { v.voiles = p.pleins; v.teintes = Object.fromEntries(p.pleins.map(n => [n, VOISIN])); } const milieu = l => [0, 1, 2].map(i => (Math.min(...l.map(q => q[i])) + Math.max(...l.map(q => q[i]))) / 2);
    if (v.rubans.length) p.centre = p.centre || (p.anneau ? p.anneau[0] : milieu(p.bandes.flat())); v.tour = p.tour; v.pente = p.pente || 0; v.os = p.os || []; v.squelette = p.squelette; v.points = p.points || []; Object.assign(v, p.haut && (v.points.length || v.rubans.length || p.centre) ? { centre: p.centre || [0, 1, 2].map(i => v.points.reduce((s, q) => s + q[i], 0) / v.points.length), haut: p.haut, large: 0 } : cadre((p.cadre || v.os).map(k => k.replace("~", "")), p.air || 1.12, p.haut)); if (p.centre) v.centre = p.centre; }
  else Object.assign(v, regleMuscle(d));
  v.tour *= Math.PI / 180; v.pente *= Math.PI / 180; v.tour0 = v.tour;
  vue = v; const base = v.tour; peins(); requestAnimationFrame(peins); if (window.Moteur && !d.nu) prepare(v, boite);
  // un petit balancement au début : on comprend que ça tourne
  const t0 = performance.now(), calme = matchMedia("(prefers-reduced-motion: reduce)").matches; let pris = false;
  const danse = t => { if (pris || vue !== v || calme || v.fige) return; const k = (t - t0) / 1600; if (k >= 1) { v.tour = base; if (!v.fx) peins(); return; } v.tour = base + Math.sin(k * Math.PI * 2) * .3 * (1 - k); if (!v.fx) peins(); requestAnimationFrame(danse); }; if (!aTourne) requestAnimationFrame(danse);
  if (v.un && !d.nu && !calme) brille(v);
  doigt(v, boite, calme, () => { pris = true; });
}
/* Le doigt fait tourner le corps, qui glisse encore un peu quand on lâche. Un simple toucher désigne un muscle. */
function doigt(v, boite, calme, prend) {
  c.onwheel = null; let x0, dx, vit = 0, dernier; c.onpointerdown = e => { prend(); x0 = e.clientX; dx = 0; vit = 0; dernier = e.clientX; try { c.setPointerCapture(e.pointerId); } catch (_) {} };
  c.onpointermove = e => { if (x0 === undefined) return; const p = e.clientX - dernier; dernier = e.clientX; dx = Math.max(dx, Math.abs(e.clientX - x0)); if (dx > 8) { vit = p * .012; v.tour += vit; if (!aTourne) { aTourne = true; boite.querySelector(".aide")?.remove(); } redessine(); } };
  c.onpointerup = c.onpointercancel = e => { const tap = e.type === "pointerup" && dx <= 8 && x0 !== undefined; x0 = undefined; if (tap) boite.dispatchEvent(new CustomEvent("touche3d", { detail: { x: e.clientX, y: e.clientY } })); else if (!calme) { vit = Math.max(-.06, Math.min(.06, vit)); const glisse = () => { if (x0 !== undefined || vue !== v || Math.abs(vit) < .002) return; vit *= .93; v.tour += vit; peins(); requestAnimationFrame(glisse); }; glisse(); } };
}
addEventListener("resize", redessine); if (window.ResizeObserver) new ResizeObserver(redessine).observe(document.getElementById("app") || document.body);
/* Le corps entier, des deux côtés, debout. En plâtre au départ, il prend sa couleur avec ce qu'on apprend. Il fait un tour complet, puis le doigt le tourne.
   Les pièces se préparent petit à petit (8 ms par image) : l'écran ne se bloque jamais. */
const PLATRE = [1.02, .97, .90], C_IVOIRE = [1.04, .98, .86], TOUR = 14000;
/* La ligne blanche, entre les deux droits de l'abdomen : un ruban clair qui suit leur bord. Sans elle, on voit une fente. */
const ligneBlanche = () => tampons["=blanche"] ||= (p => { const t = {}; for (let i = 0; i < p.length; i += 3) { const z = Math.round(p[i + 2] / 30); if (!t[z] || p[i] > t[z][0]) t[z] = [p[i], p[i + 1], p[i + 2]]; } return tube(Object.values(t).sort((a, b) => a[2] - b[2]).map(q => [G().midi, q[1] + 1, q[2]]), 5.5); })(lis(7).p);
const forces = f => JSON.stringify(Object.fromEntries(Object.keys(window.Moteur.M).map(n => [n, +f(+n).toFixed(2)]).filter(x => x[1] > .02)));
/* o.vers : ce que tu sais maintenant ; les muscles qui ont changé s'allument un par un. o.lot : seulement ces muscles et leurs os (une région). o.fixe : il ne tourne pas tout seul. */
const htmlCorps = (force, aria, cote = 0, o = {}) => { const k = document.createElement("i"); k.className = "corps3"; k.setAttribute("role", "img"); k.setAttribute("aria-label", aria); k.dataset.corps = forces(force); k.dataset.cote = cote; if (o.vers) k.dataset.vers = forces(o.vers); if (o.lot) k.dataset.lot = JSON.stringify(o.lot); if (o.fixe) k.dataset.fixe = 1; return pret() && (!o.lot || o.lot.some(n => !G() || a3d(n))) ? k.outerHTML : null; };
const couleurs = (v, boite) => { const f = JSON.parse(boite.dataset.corps); for (const n of v.pleins) v.teintes[n] = PLATRE.map((x, i) => x + (MUSCLE[i] * 1.05 - x) * (f[n] || 0)); };
/* Change les couleurs du corps déjà à l'écran : au bilan du test, les régions s'allument une par une. */
/* L'écran n'a pas changé, mais il y a un muscle de plus à allumer. Faux : le corps n'est pas encore là, à l'écran de le refaire. */
function eveilleCorps(b, force) {
  const v = vue; if (!b || v?.boite !== b) return false; const de = JSON.parse(b.dataset.corps); b.dataset.corps = forces(force);
  const vers = JSON.parse(b.dataset.corps), neufs = v.pleins.filter(n => (vers[n] || 0) - (de[n] || 0) > .03), a = !v.deux && neufs.length === 1 ? angleDe(neufs[0]) : v.tour, angle = Math.cos(a - v.tour) < .7 ? a : undefined;   // il est derrière ? on se tourne vers lui
  if (posee() || !neufs.length) { if (angle !== undefined) v.tour = angle; couleurs(v, b); redessine(); return true; }
  couleurs(v, { dataset: { corps: JSON.stringify(de) } }); eveille(v, neufs, de, vers, () => {}, angle); return true;
}
function allumeCorps(force) { const b = document.querySelector("[data-corps]"); if (!b) return; b.dataset.corps = forces(force); if (vue?.boite === b) { couleurs(vue, b); redessine(); } }
/* L'angle d'où un muscle se voit le mieux, en radians. */
const angleDe = n => (VUE_SEULE[n] ?? VUES[window.Moteur.D.vues.find(x => x.m.includes(n)).id].t) * Math.PI / 180;
function entier(boite) {
  if (!G()) return;   // corps3d.js arrive encore : app.js rappelle « monte » quand il est là
  const lot = boite.dataset.lot && JSON.parse(boite.dataset.lot).filter(a3d), l = lot || Object.keys(G().pieces).filter(k => +k).map(Number), calme = posee(), vers = boite.dataset.vers && JSON.parse(boite.dataset.vers), la = JSON.parse(boite.dataset.corps), neufs = vers ? l.filter(n => (vers[n] || 0) - (la[n] || 0) > .03).sort((a, b) => lis(a).b[2][0] - lis(b).b[2][0]) : [];
  const v = { deux: true, boite, marques: {}, points: [], rubans: [], pleins: l, voiles: [], os: [], osVoiles: [], squelette: CORPS, pente: 0, tour: -.42, tour0: 0, cote: +boite.dataset.cote, centre: [G().midi, -75, 782], haut: 1740, large: 700, teintes: {}, suites: suites(l) };
  if (lot) { const k = cadre(l, 1.14, 260), s = neufs.length ? neufs : l, q = s.map(angleDe), devant = q.filter(a => Math.cos(a) > 0).length * 2 >= q.length, a = q.filter(a => Math.cos(a) > 0 === devant); Object.assign(v, k, { deux: false, trait: .45, large: k.large * 1.1, cote: 0, tour: Math.atan2(a.reduce((s, x) => s + Math.sin(x), 0), a.reduce((s, x) => s + Math.cos(x), 0)), squelette: [...new Set(l.flatMap(n => VUES[window.Moteur.D.vues.find(x => x.m.includes(n)).id].os))] }); }   // une région seule, tournée vers ce qu'on vient d'apprendre
  const repos = v.tour; boite.prepend(c); vue = null; let pris = false; const reste = [...v.squelette.map(k => k.replace("~", "")), ...v.suites, ...l].filter(k => !tampons[k]), ici = () => c.parentNode === boite && boite.isConnected && gl;
  const tourne = t0 => { let avant = t0, n = 0, lent = 0; const pas = t => { if (pris || vue !== v || !ici()) return; const k = (t - t0) / TOUR; if (t - avant > 70 && n++ > 3) lent++; if (k >= 1 || lent > 8) { v.tour = repos; return v.fx || peins(); } if (t - avant >= 30) { avant = t; const e = k * k * (3 - 2 * k); v.tour = repos + e * 2 * Math.PI; if (!v.fx) peins(); } requestAnimationFrame(pas); }; requestAnimationFrame(pas); };
  /* De temps en temps, un muscle que tu connais se contracte. 15 fois, puis le corps se repose. */
  let fois = 0; const vit = () => { if (vue !== v || !ici()) return; if (!document.hidden && !v.fx) { const f = JSON.parse(boite.dataset.corps), s = l.filter(n => f[n] > .2 && epaisseur(n) > 4 && Math.max(Math.cos(v.tour - angleDe(n)), v.deux ? Math.cos(v.tour + angleDe(n)) : -1) > .3); if (s.length) { sursaute(v, s[Math.floor(Math.random() * s.length)], .9); fois++; } } if (fois < 15) setTimeout(vit, 3200 + 1600 * Math.random()); };
  const apres = () => { if (calme || boite.dataset.fixe) return; setTimeout(() => tourne(performance.now()), lot ? 500 : 900); setTimeout(vit, 2600); };
  const charge = () => {
    if (!ici()) return; const t = performance.now(); while (reste.length && performance.now() - t < 8) piece(reste.pop()); if (reste.length) return void requestAnimationFrame(charge);
    v.rubans = lot ? [] : [ligneBlanche()]; couleurs(v, boite); vue = v; peins(); requestAnimationFrame(peins); boite.classList.add("la");   // deux fois : l'écran finit de se ranger juste après
     doigt(v, boite, calme, () => { pris = true; });
    boite.tape = e => { if (vue !== v) return; const q = pointe(v, e.x, e.y), r = c.getBoundingClientRect(); if (!q || !q.n) { nomme([]); return; } pris = true;
      const pres = autre => { nomme([[q.n, "", autre]]); const n = vue.noms[0], l = n.pts.map(p => { const [a, b] = ou(p, r); return [Math.hypot(a + r.left - e.x, b + r.top - e.y), p]; }).sort((a, b) => a[0] - b[0]).slice(0, 5); n.pts = l.map(x => x[1]); return l[0][0]; };   // le nom se pose juste au-dessus du doigt, pas au milieu du muscle
      const d = pres(false); if (v.deux && pres(true) > d) pres(false); redessine(); sursaute(v, q.n, 1); };   // le doigt sur un muscle : il se contracte, et il dit son nom
    if (!boite.dataset.tape) { boite.dataset.tape = 1; boite.addEventListener("touche3d", e => boite.tape(e.detail)); }
    if (!vers) return apres(); boite.dataset.corps = boite.dataset.vers; delete boite.dataset.vers; if (calme || !neufs.length) { couleurs(v, boite); peins(); return apres(); } setTimeout(() => eveille(v, neufs, la, vers, apres), 480);
  };
  charge();
}
/* Les muscles que tu viens d'apprendre s'allument un par un, de bas en haut, et chacun se contracte. L'écran est prévenu à chacun (« eveil »), pour le son. */
function eveille(v, neufs, de, vers, fin, angle) {   // angle : le corps se tourne en même temps, par le plus court
  if (vue !== v) return; const t0 = v.tour, da = angle === undefined ? 0 : Math.atan2(Math.sin(angle - t0), Math.cos(angle - t0)), pas = Math.max(55, Math.min(210, 1700 / neufs.length)), g = Object.fromEntries(neufs.map(n => [n, gonfle(v, n)])), teinte = f => PLATRE.map((x, i) => x + (MUSCLE[i] * 1.05 - x) * (f || 0)); let dit = 0;
  deroule(v, pas * (neufs.length - 1) + 760, t => { if (da) v.tour = t0 + da * entre(t, 0, 460); while (dit < neufs.length && t >= dit * pas) { v.boite.dispatchEvent(new CustomEvent("eveil", { detail: { n: neufs[dit], i: dit, sur: neufs.length } })); dit++; }
    const sur = new Map(); neufs.forEach((n, i) => { const w = t - i * pas; if (w < 0) return; v.teintes[n] = teinte((de[n] || 0) + ((vers[n] || 0) - (de[n] || 0)) * entre(w, 0, 260)); if (w < 760) sur.set(piece(n), { gonfle: g[n] * force(w), feu: [...LUEUR.clair, .6 * palier(w, 0, 110, 240, 740)], coule: coulee(n, w / 480, .9) }); }); return { sur }; }, () => { couleurs(v, v.boite); fin(); });
}
/* Explorer : le corps entier, en vraies couleurs. Un doigt : de côté il tourne, de haut en bas il glisse. Deux doigts : zoomer et déplacer. Un toucher : la pièce sous le doigt.
   o.touche(quoi) reçoit { n } pour un muscle, { os } pour un os, ou null. */
const nuance = n => { const k = Math.sin(n * 12.9898) * 43758.5453, a = k - Math.floor(k), m = Math.sin(n * 78.233) * 12543.123, b = m - Math.floor(m); return [MUSCLE[0] * (.92 + .22 * a), MUSCLE[1] * (.75 + .85 * b), MUSCLE[2] * (.8 + .7 * b)]; };
const GRAND = 1740, PRES = 190;
const numerote = (v, lit) => {   // chaque pièce peinte avec son numéro dans l'image cachée, puis on lit
  const L = [...v.pleins.map(n => ({ n })), ...v.squelette.map(os => ({ os })), ...v.suites.map(tendon => ({ tendon }))]; if (!cachette(c.width, c.height)) { gl.bindFramebuffer(gl.FRAMEBUFFER, null); return null; }
  gl.bindFramebuffer(gl.FRAMEBUFFER, cache.f); gl.disable(gl.BLEND); gl.viewport(0, 0, c.width, c.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); camera(c.width); L.forEach((p, i) => { const k = [(i + 1) / 255, 0, 0, 1]; if (p.n || p.tendon) { trace(piece(p.n || p.tendon), k, false, true); gauche(p.n || p.tendon, k, true); } else os(p.os, k, true); }); lit(); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return L;
};
const pointe = (v, x, y) => {   // au milieu d'abord, sinon la plus proche dans un rond de 14 px
  peins(); const r = c.getBoundingClientRect(), d = c.width / r.width, R = Math.round(14 * d), t = 2 * R + 1, px = new Uint8Array(t * t * 4), L = numerote(v, () => gl.readPixels(Math.round((x - r.left) * d) - R, Math.round((r.bottom - y) * d) - R, t, t, gl.RGBA, gl.UNSIGNED_BYTE, px)); peins(); if (!L) return null;
  let best = null, bd = 1e9; for (let j = 0; j < t; j++) for (let i = 0; i < t; i++) { const q = (i - R) ** 2 + (j - R) ** 2, k = px[(j * t + i) * 4]; if (k && q < bd && q <= R * R) { bd = q; best = L[k - 1]; } } return best;
};
let libre = null;   // l'exploration en cours
function explore(boite, o) {
  if (!G() || !pret()) return null; const l = Object.keys(G().pieces).filter(k => +k).map(Number), centre = [G().midi, -75, 782];
  const v = { deux: true, trait: .7, marques: {}, points: [], rubans: [], pleins: l, voiles: [], os: [], osVoiles: [], squelette: CORPS, pente: 0, tour: -.42, tour0: 0, cote: 0, centre: [...centre], haut: GRAND, large: 640, teintes: Object.fromEntries(l.map(n => [n, nuance(n)])), suites: suites(l) };
  boite.prepend(c); vue = null; libre = { boite, refait() { const k = jeu && jeu.garde(), m = v.marques, os_ = v.os; explore(boite, { ...o, pret(x) { x.reprend(k); x.vue.marques = m; x.vue.os = os_; x.vue.rayon = v.rayon; o.pret?.(x, true); } }); } }; const ici = () => vue === v && c.parentNode === boite && boite.isConnected && gl, reste = [...CORPS.map(k => k.replace("~", "")), ...v.suites, ...l].filter(k => !tampons[k]);
  // un téléphone lent : pas de traits pendant qu'on bouge, on les remet dès que ça s'arrête
  let lent = 0, repos; const bouge = () => { if (!ici() || demande) return; demande = requestAnimationFrame(() => { demande = 0; if (!ici()) return; const t = performance.now(); v.vite = lent > 3; peins(); gl.finish(); if (performance.now() - t > 26) lent++; clearTimeout(repos); if (v.vite) repos = setTimeout(() => { if (ici()) { v.vite = false; peins(); } }, 140); }); };
  const taille = () => c.getBoundingClientRect(), borne = () => { v.haut = Math.max(PRES, Math.min(GRAND, v.haut)); v.large = v.haut * 640 / GRAND; const m = (GRAND - v.haut) / 2; v.centre[2] = Math.max(centre[2] - m, Math.min(centre[2] + m, v.centre[2])); const h = Math.min(330, m); v.centre[0] = Math.max(centre[0] - h, Math.min(centre[0] + h, v.centre[0])); v.centre[1] = Math.max(-220, Math.min(80, v.centre[1])); if (v.haut >= GRAND) v.centre = [...centre]; };
  const mm = () => { const r = taille(); return Math.max(v.haut, v.large * r.height / r.width) / r.height; };   // millimètres par pixel
  const glisse = (dx, dy) => { const k = mm(), [X] = rotation(v); v.centre = v.centre.map((q, i) => q - X[i] * dx * k); v.centre[2] += dy * k; borne(); };
  /* La pièce sous le doigt. Au milieu d'abord, sinon la plus proche dans un rond de 14 px. */
  const numeros = lit => numerote(v, lit), quoi = (x, y) => ici() ? pointe(v, x, y) : null;
  const milieu = n => { const b = lis(n).b, p = b.map(x => (x[0] + x[1]) / 2), g = [2 * G().midi - p[0], p[1], p[2]], r = taille(), e = q => { const [x] = ou(q, r); return Math.abs(x - r.width / 2); }; return e(p) <= e(g) ? p : g; };   // celui des deux côtés le plus près du centre de l'écran
  let anime = 0, jeu; const vers = (but, haut, tour, ms = 420) => { const de = { c: [...v.centre], h: v.haut, t: v.tour }, moi = ++anime, t0 = performance.now(), pas = t => { if (!ici() || moi !== anime) return; const k = Math.min(1, Math.max(0, (t - t0) / ms)), e = 1 - (1 - k) ** 3; v.haut = de.h * (haut / de.h) ** e; v.centre = de.c.map((x, i) => x + (but[i] - x) * e); if (tour !== undefined) v.tour = de.t + (tour - de.t) * e; borne(); bouge(); if (k < 1) requestAnimationFrame(pas); }; if (matchMedia("(prefers-reduced-motion: reduce)").matches) ms = 1; requestAnimationFrame(pas); };
  const doigts = new Map(); let bougea = 0, elan = 0, ecart0 = 0; const deuxD = () => [...doigts.values()], ecart = ([a, b]) => Math.hypot(a.x - b.x, a.y - b.y);
  c.onpointerdown = e => { anime++; if (!doigts.size) bougea = 0; doigts.set(e.pointerId, { x: e.clientX, y: e.clientY }); elan = 0; if (doigts.size === 2) { ecart0 = ecart(deuxD()); bougea = 99; } try { c.setPointerCapture(e.pointerId); } catch (_) {} };
  c.onpointermove = e => { const p = doigts.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y, n = doigts.size; p.x = e.clientX; p.y = e.clientY; if (n === 1) { bougea += Math.abs(dx) + Math.abs(dy); if (bougea < 8) return; elan = dx * .01; v.tour += elan; if (v.haut < GRAND) glisse(0, dy); } else if (n === 2) { const k = ecart(deuxD()); v.haut *= ecart0 / (k || 1); ecart0 = k; borne(); glisse(dx / 2, dy / 2); } bouge(); };
  c.onpointerup = c.onpointercancel = e => { if (!doigts.delete(e.pointerId)) return; if (e.type === "pointerup" && !doigts.size && bougea < 8) o.touche(quoi(e.clientX, e.clientY)); else if (!doigts.size && Math.abs(elan) > .004 && !matchMedia("(prefers-reduced-motion: reduce)").matches) { elan = Math.max(-.07, Math.min(.07, elan)); const moi = ++anime, pas = () => { if (!ici() || moi !== anime || Math.abs(elan) < .002) return; elan *= .93; v.tour += elan; bouge(); requestAnimationFrame(pas); }; pas(); } };
  c.onwheel = e => { e.preventDefault(); v.haut *= Math.exp(e.deltaY * .0015); borne(); bouge(); };   // sur un ordinateur
  const eteint = f => { v.marques = f ? Object.fromEntries(v.pleins.map(n => [n, f(n)])) : {}; };
  jeu = {
    vue: v, quoi,
    choisit(p) { v.os = p && (p.os || p.tendon) ? [p.os || p.tendon] : []; v.rayon = p && p.n; v.joue = (v.joue || 0) + 1; v.fx = null; eteint(p ? k => k === p.n ? [.88, .20, .14] : v.teintes[k].map((x, i) => x * .3 + GRIS[i] * .7) : null); bouge(); if (p && p.n) sursaute(v, p.n); },
    juge(bon, rate, or) { v.os = []; v.rayon = bon; const f = k => k === bon ? VERT : k === rate ? ROUGE : GRIS; if (!moment({ ok: rate === undefined, bon, rate, or, vers: f })) { eteint(f); bouge(); } },
    /* n => vrai si on voit au moins 6 cm² du muscle en tournant autour du corps entier. */
    voit() { if (!ici()) return () => true; const k = jeu.garde(), vus = {}; v.pleins = l; v.centre = [...centre]; v.haut = GRAND; v.large = 640; const aire = (mm() * taille().width / c.width) ** 2, px = new Uint8Array(c.width * c.height * 4); for (let i = 0; i < 6; i++) { v.tour = i * Math.PI / 3; const n = {}, L = numeros(() => gl.readPixels(0, 0, c.width, c.height, gl.RGBA, gl.UNSIGNED_BYTE, px)); if (!L) return () => true; for (let j = 0; j < px.length; j += 4) if (px[j]) n[px[j]] = (n[px[j]] || 0) + 1; for (const q in n) { const m = L[q - 1]?.n; if (m) vus[m] = Math.max(vus[m] || 0, n[q] * aire); } } jeu.reprend(k); return n => vus[n] >= 600 ? vus[n] : 0; },
    garde: () => ({ c: [...v.centre], h: v.haut, t: v.tour, p: [...v.pleins] }), reprend(k) { v.centre = [...k.c]; v.haut = k.h; v.tour = k.t; v.pleins = [...k.p]; borne(); bouge(); },
    enleve(n) { v.pleins = v.pleins.filter(k => k !== n); jeu.choisit(null); }, remet() { v.pleins = l; jeu.choisit(null); }, manque: () => l.length - v.pleins.length,
    zoom(k, n) { vers(n ? milieu(n) : v.centre, Math.max(PRES, Math.min(GRAND, v.haut * k))); }, recule() { vers(centre, GRAND, -.42); },
    montre(n) { const b = lis(n).b, V = window.Moteur.D.vues.find(x => x.m.includes(n)).id; vers(b.map(x => (x[0] + x[1]) / 2), Math.max(360, (b[2][1] - b[2][0]) * 2.2), (VUE_SEULE[n] ?? VUES[V].t) * Math.PI / 180, 650); },
  };
  const charge = () => { if (c.parentNode !== boite || !boite.isConnected || !gl) return; const t = performance.now(); while (reste.length && performance.now() - t < 10) piece(reste.pop()); if (reste.length) return void requestAnimationFrame(charge); v.rubans = [ligneBlanche()]; vue = v; peins(); boite.classList.add("la"); o.pret?.(jeu); }; charge();
  return jeu;
}
/* ---------- La visite d'un ensemble ----------
   L'os d'abord. Puis chaque muscle se pose dessus, du plus profond au plus en surface. Puis le corps se tourne, et pareil derrière.
   p = { sq: ses os, voiles: os en transparence, m: tous ses muscles, cadre: ce qu'on veut voir, air }. jeu.va(s) montre une étape :
   s = { tour, pente, os: [os allumés], la: [muscles déjà posés], pose: celui qui arrive, chefs: [[nom, [morceaux]]], tache: le muscle dont on montre les attaches, bout: une seule des deux (« ins » ou « ter »), cache: pas encore montrées (flashcards), noms: [[os ou muscle, mot]], cadre } */
const CHEFS = ["#c8372c", "#f0a47c", "#8e2f55", "#e6b56c", "#d9778f", "#8a63b0"].map(rgb), C_DEPART = [.96, .58, .10], C_ARRIVEE = [.16, .47, .86];
const bornesDe = n => { const b = G().chefs?.[n]; return b ? b.map((f, i) => [i ? b[i - 1] : 0, f - (i ? b[i - 1] : 0)]) : null; };
/* Le nom d'un chef se pose là où il est le plus loin des autres. */
function ancre(n, l) {
  const { p, ix } = lis(n), B = bornesDe(n), pts = f => { const o = new Set(); B.forEach(([de, nb], i) => { if (f(i)) for (let k = de; k < de + nb; k++) o.add(ix[k]); }); return [...o].map(k => [p[k * 3], p[k * 3 + 1], p[k * 3 + 2]]); }, moy = l => l.reduce((s, q) => s.map((x, i) => x + q[i] / l.length), [0, 0, 0]);
  const lui = pts(i => l.includes(i)), autres = pts(i => !l.includes(i)); if (!autres.length) return moy(lui); const o = moy(autres), d = q => Math.hypot(q[0] - o[0], q[1] - o[1], q[2] - o[2]); return moy(lui.sort((a, b) => d(b) - d(a)).slice(0, Math.max(1, lui.length >> 2)));
}
const milieuDe = k => { const { p } = lis(k), m = [0, 0, 0]; for (let i = 0; i < p.length; i++) m[i % 3] += p[i] * 3 / p.length; return m; };
/* Les noms posés sur l'image ne se marchent jamais dessus : chacun s'écarte de ceux déjà posés. */
function pancartes(r) {
  if (vue.noms.some(e => e.fil)) auBord(r);
  const hv = vu(r), la = []; for (const e of vue.noms.filter(e => !e.fil).map(e => ({ e, q: ou(e.p, r) })).sort((a, b) => a.q[1] - b.q[1])) {
    const l = e.e.el.offsetWidth / 2 + 4, x = Math.max(l, Math.min(r.width - l, e.q[0])); let y = Math.max(16, Math.min(hv - 16, e.q[1]));
    for (let i = 0; i < 12; i++) { const b = la.find(b => Math.abs(b.y - y) < 27 && Math.abs(b.x - x) < b.l + l); if (!b) break; y = b.y + 27; } if (y > hv - 14) { y = hv - 14; for (let i = 0; i < 12; i++) { const b = la.find(b => Math.abs(b.y - y) < 27 && Math.abs(b.x - x) < b.l + l); if (!b) break; y = b.y - 27; } }
    la.push({ x, y, l }); e.e.el.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; }
}
/* Un chef, une attache : le nom se range au bord de l'image et un fil va jusqu'au bon endroit. Il ne cache jamais ce qu'il montre.
   Un nom garde son côté tant que son endroit ne passe pas franchement de l'autre : rien ne saute pendant qu'on tourne. */
function auBord(r) {
  const l = vue.noms.filter(e => e.fil), k = vue.carte, w = r.width, h = vu(r), mi = w * (!k ? .5 : k.g ? .42 : .58), moy = (q, i) => q.reduce((s, p) => s + p[i], 0) / q.length; for (const e of l) { e.q = e.pts.map(p => ou(p, r)); const dedans = q => q[0] > 2 && q[1] > 2 && q[0] < w - 2 && q[1] < h - 2; e.la = e.q.some(dedans) ? e.q.map(dedans) : e.q.map(() => true); const q = e.q.filter((_, i) => e.la[i]); e.x = moy(q, 0); e.y = Math.max(17, Math.min(h - 17, moy(q, 1))); }
  if (l.some(e => !e.cote)) {   // au départ : les chefs se partagent les deux bords, de gauche à droite. Les deux attaches aussi, si elles sont à la même hauteur
    const s = [...l].sort((a, b) => a.x - b.x), g = k && k.g ? s.length >> 1 : s.length + 1 >> 1, chefs = /chef/.test(l[0].el.className), pres = l.length === 2 && Math.abs(l[0].y - l[1].y) < 40; s.forEach((e, i) => { e.cote = l.length > 1 && (chefs || pres) ? (i < g ? -1 : 1) : e.x > mi ? 1 : -1; });
  } else for (const e of l) if ((e.x - mi) * e.cote < -w * .2) e.cote = -e.cote;
  const cx = e => { const m = e.el.offsetWidth / 2, gene = k && (e.cote < 0) === !!k.g && (k.b ? e.y > h - k.h1 - 24 : e.y < k.h1 + 24) ? k.l1 + 8 : 0; return e.cote < 0 ? m + 8 + gene : w - m - 8 - gene; };
  // à côté du petit squelette, un nom se range dessous (ou dessus), pas sur l'image
  const bornes = cote => { const la = k && (cote < 0) === !!k.g; return [la && !k.b ? k.h1 + 30 : 17, la && k.b ? h - k.h1 - 30 : h - (c.parentNode.querySelector(".aide") ? 48 : 17)]; };
  for (const e of l) { const [lo, hi] = bornes(e.cote); e.y = Math.max(lo, Math.min(hi, e.y)); const x = cx(e), m = e.el.offsetWidth / 2 + 6, q = e.q.filter((q, i) => e.la[i] && Math.abs(q[0] - x) < m && Math.abs(q[1] - e.y) < 20); if (q.length) { const haut = Math.min(...q.map(p => p[1])) - 34, bas = Math.max(...q.map(p => p[1])) + 34, autre = l.find(a => a !== e); e.y = haut >= lo && (bas > hi || !autre || autre.y > e.y) ? haut : bas; } }
  for (const cote of [-1, 1]) { const c = l.filter(e => e.cote === cote).sort((a, b) => a.y - b.y), [, fond] = bornes(cote); c.forEach((e, i) => { if (i) e.y = Math.max(e.y, c[i - 1].y + 29); }); for (let i = c.length - 1, bas = fond; i >= 0; i--) { c[i].y = Math.min(c[i].y, bas); bas = c[i].y - 29; }
    for (const e of c) { const m = e.el.offsetWidth / 2, x = cx(e); e.el.style.transform = `translate(${x}px,${e.y}px) translate(-50%,-50%)`; e.q.forEach((q, i) => { for (const t of e.traits[i]) t.style.display = e.la[i] ? "" : "none"; for (const [n, v] of [["x1", x + (q[0] > x ? 1 : -1) * Math.min(m - 6, Math.abs(q[0] - x))], ["y1", e.y], ["x2", q[0]], ["y2", q[1]]]) { e.traits[i][0].setAttribute(n, v); e.traits[i][1].setAttribute(n, v); } e.traits[i][2].setAttribute("cx", q[0]); e.traits[i][2].setAttribute("cy", q[1]); }); } }
}
/* Les zones d'attache d'un muscle, calculées à l'avance (outils/taches.cjs) : { ins: { humerus: … }, ter: { … } }. */
function programme3() {
  if (prog3) return; prog3 = gl.createProgram(); gl.attachShader(prog3, ombreur(gl.VERTEX_SHADER, VS3)); gl.attachShader(prog3, ombreur(gl.FRAGMENT_SHADER, FS3)); gl.bindAttribLocation(prog3, 0, "p"); gl.bindAttribLocation(prog3, 1, "n"); gl.bindAttribLocation(prog3, 2, "a"); gl.linkProgram(prog3); if (!gl.getProgramParameter(prog3, gl.LINK_STATUS)) throw Error("lien 3");
  for (const k of ["m", "rot", "oc", "ech", "teinte", "sens"]) u3[k] = gl.getUniformLocation(prog3, k);
}
const zonesDe = (n, bout) => Object.entries(window.TACHES3D?.[n]?.[bout] || {});
const pres = (n, bout, k, b64) => tampons[`@${n}.${bout}.${k}`] ||= (() => { const s = atob(b64), f = new Float32Array(lis(k.replace(/^-/, "")).p.length / 3).fill(99); for (let i = 0; i < s.length; i += 3) f[s.charCodeAt(i) + 256 * s.charCodeAt(i + 1)] = s.charCodeAt(i + 2) / 20; return tampon(gl.ARRAY_BUFFER, f); })();
function peinsZones(n, large, v) {
  const L = [["ins", C_DEPART], ["ter", C_ARRIVEE]].filter(([b]) => !v.bout || b === v.bout).flatMap(([b, t]) => zonesDe(n, b).map(([k, x]) => [b, t, k, x])); if (!L.length) return; programme3();
  const rot = rotation(v); gl.useProgram(prog3); gl.uniformMatrix4fv(u3.m, false, matrice(rot, large, c.height, v)); gl.uniformMatrix3fv(u3.rot, false, [0, 1, 2].flatMap(i => rot.map(l => l[i])));
  gl.enableVertexAttribArray(2); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthFunc(gl.LEQUAL); gl.depthMask(false); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-1, -1);
  for (const [b, t, k, x] of L) { const g = k[0] === "-", o = piece(k.replace(/^-/, "")); gl.uniform3fv(u3.teinte, t); gl.uniform1f(u3.sens, g ? -1 : 1); gl.uniform3fv(u3.oc, g ? [2 * G().midi, 0, 0] : [0, 0, 0]); gl.uniform3fv(u3.ech, g ? [-1, 1, 1] : [1, 1, 1]);
    gl.bindBuffer(gl.ARRAY_BUFFER, o.v); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, o.n); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, pres(n, b, k, x)); gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, o.i); gl.drawElements(gl.TRIANGLES, o.nb, gl.UNSIGNED_SHORT, 0); }
  gl.disable(gl.POLYGON_OFFSET_FILL); gl.depthMask(true); gl.depthFunc(gl.LESS); gl.disable(gl.BLEND); gl.disableVertexAttribArray(2); gl.useProgram(prog);
}
/* Les points où vont les fils d'une attache : sur l'os, au milieu de chaque morceau de zone (outils/taches.cjs). */
const filsDe = (n, bout) => window.TACHES3D?.[n]?.fils?.[bout] || [];
function visite(boite, p, o = {}) {
  if (!G() || !pret()) return null; const calme = matchMedia("(prefers-reduced-motion: reduce)").matches, voiles = p.voiles || [], base = cadre((p.cadre || p.m).map(k => String(k).replace("~", "")), p.air || 1.1, p.haut || 0, false);
  const v = { visite: true, marques: {}, points: [], rubans: [], pleins: [], voiles: [], os: [], osVoiles: voiles, squelette: p.sq.filter(k => !voiles.includes(k)), teintes: {}, pente: 0, tour: 0, tour0: 0, ...base, k: 1, chefs: {}, noms: [] };
  boite.prepend(c); vue = null; let anime = 0, jeu; const ici = () => vue === v && c.parentNode === boite && boite.isConnected && gl;
  libre = { boite, refait() { const s = v.etape; visite(boite, p, { ...o, pret(x) { if (s) x.va(s, true); o.pret?.(x, true); } }); } };
  const cadreDe = s => s.cadre ? cadre(s.cadre.map(k => String(k).replace("~", "")), s.air || 1.3, s.haut || 150, false, s.tache && !s.serre ? ["ins", "ter"].flatMap(b => filsDe(s.tache, b)) : []) : base;
  const morceaux = n => { const g = v.chefs[n], B = g && bornesDe(n); return B ? g.flatMap(([, l], i) => l.map(j => [CHEFS[i % CHEFS.length], ...B[j], i])) : [[null, 0, undefined, 0]]; };
  const place = n => { if (n !== v.arrive || v.k >= 1) return []; const e = 1 + .3 * (1 - v.k) ** 2, m = v.milieu; return [m.map(x => x * (1 - e)), [e, e, e]]; };
  const teinte = n => { const f = nuance(n), t = v.marques[n] || (n === v.arrive ? [.82, .21, .16] : v.arrive ? f.map((x, i) => x * .62 + [.62, .52, .48][i] * .38) : f); return n === v.arrive ? t.map(x => x + (1 - x) * .55 * (1 - v.k)) : t; };
  const dur = l => [...l].filter(n => n !== v.tache);
  v.scene = large => {
    camera(large); for (const k of v.squelette) if (v.os.includes(k)) os(k, [...C_OSVU, 1]); else { const n = k.replace("~", ""); if (k[0] === "~" && v.os.includes(n)) { gauche(n, [...C_OS, 1]); trace(piece(n), [...C_OSVU, 1]); } else os(k, [...C_OS, 1]); }
    for (const n of dur(v.pleins)) for (const [t, de, nb] of morceaux(n)) { const [oc, ech] = place(n), k = t && !v.marques[n] ? (n === v.arrive ? t.map(x => x + (1 - x) * .55 * (1 - v.k)) : t) : teinte(n); trace(piece(n), [...k, 1], true, false, oc, ech, de, nb); }
    for (const k of v.suites) trace(piece(k), [...C_TENDON, 1]);
    if (v.tache) peinsZones(v.tache, large, v);
    const flou = [...(v.osVoiles.length ? [f => { for (const k of v.osVoiles) os(k, f(v.os.includes(k) ? C_OSVU : C_OS, .3)); }] : []), ...(v.tache ? [f => trace(piece(v.tache), f([.80, .24, .19], .42), true)] : [])]; if (!flou.length) return;
    gl.colorMask(false, false, false, false); for (const f of flou) f(() => [0, 0, 0, 1]); gl.colorMask(true, true, true, true); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthFunc(gl.LEQUAL); gl.depthMask(false); for (const f of flou) f((k, a) => [...k, a]); gl.depthFunc(gl.LESS); gl.depthMask(true); gl.disable(gl.BLEND);
  };
  v.numeros = large => { camera(large); let k = 0; for (const b of v.squelette) os(b, [0, 0, 0, 1], true); for (const n of dur(v.pleins)) { const d = k; let haut = 0; for (const [, de, nb, i] of morceaux(n)) { haut = Math.max(haut, i + 1); trace(piece(n), [(d + i + 1) / 80, 0, 0, 1], false, true, ...(place(n).length ? place(n) : [undefined, undefined]), de, nb); } k = d + haut; } for (const b of v.suites) trace(piece(b), [.99, 0, 0, 1], false, true); };
  /* Quel muscle est sous le doigt : au milieu d'abord, sinon le plus proche dans un rond de 16 px. */
  const quoi = (x, y) => {
    if (!ici() || !cachette(c.width, c.height)) return null; const r = c.getBoundingClientRect(), d = c.width / r.width, R = Math.round(16 * d), t = 2 * R + 1, px = new Uint8Array(t * t * 4);
    gl.bindFramebuffer(gl.FRAMEBUFFER, cache.f); gl.disable(gl.BLEND); gl.viewport(0, 0, c.width, c.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); camera(c.width); for (const b of v.squelette) os(b, [0, 0, 0, 1], true); v.pleins.forEach((n, i) => trace(piece(n), [(i + 1) / 255, 0, 0, 1], false, true)); gl.readPixels(Math.round((x - r.left) * d) - R, Math.round((r.bottom - y) * d) - R, t, t, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.bindFramebuffer(gl.FRAMEBUFFER, null); peins();
    let best = null, bd = 1e9; for (let j = 0; j < t; j++) for (let i = 0; i < t; i++) { const q = (i - R) ** 2 + (j - R) ** 2, k = px[(j * t + i) * 4]; if (k && q < bd && q <= R * R) { bd = q; best = v.pleins[k - 1]; } } return best;
  };
  const svg = (t, x, mere) => { const e = document.createElementNS("http://www.w3.org/2000/svg", t); for (const k in x) e.setAttribute(k, x[k]); mere.append(e); return e; };
  const pose = l => {
    for (const e of v.noms) e.el.remove(); v.fils?.remove(); v.fils = null; l = l.filter(x => x[0]?.length); if (l.some(x => Array.isArray(x[0][0]))) v.fils = svg("svg", { class: "fils", "aria-hidden": "true" }, c.parentNode);
    v.noms = l.map(([p, mot, cl]) => { const el = document.createElement("span"), fil = Array.isArray(p[0]); el.className = "nom3d " + (cl || ""); el.textContent = mot; c.parentNode.append(el); if (!fil) return { el, p }; const t = "fil " + cl.split(" ").pop(); return { el, fil, pts: p, traits: p.map(() => [svg("line", { class: "ombre" }, v.fils), svg("line", { class: t }, v.fils), svg("circle", { class: t, r: 4 }, v.fils)]) }; });
  };
  const motsDe = s => [...(s.noms || []).map(([k, mot]) => [milieuDe(String(k).replace("~", "")), mot, +k ? "" : "os"]), ...(s.pose && s.chefs ? s.chefs.map(([mot, l], i) => [[window.TACHES3D?.[s.pose]?.chefs?.[i] ?? ancre(s.pose, l)].filter(Boolean), mot, "chef c" + i]) : []), ...(s.tache && !s.cache ? ["ins", "ter"].map((b, i) => [filsDe(s.tache, b), (s.bouts || ["Origine", "Terminaison"])[i], ["depart", "arrivee"][i]]).filter((_, i) => !s.bout || s.bout === ["ins", "ter"][i]) : [])];
  jeu = { vue: v, quoi,
    va(s, direct) {
      const moi = ++anime, de = { t: v.tour, p: v.pente, c: [...v.centre], h: v.haut, l: v.large }, cad = cadreDe(s), vite = direct || calme || !v.etape; let but = s.tour * Math.PI / 180; const pente = (s.pente || 0) * Math.PI / 180; while (but - de.t > Math.PI) but -= 2 * Math.PI; while (but - de.t < -Math.PI) but += 2 * Math.PI;
      v.joue = (v.joue || 0) + 1; v.fx = null; pose([]); v.etape = s; v.osVoiles = s.voiles || voiles; v.squelette = p.sq.filter(k => !v.osVoiles.includes(k)); v.marques = {}; v.os = s.os || []; v.arrive = s.pose || null; v.tache = !s.cache && s.tache || null; v.bout = s.bout || null; v.pleins = [...(s.la || []), ...(s.pose ? [s.pose] : []), ...(s.tache ? [s.tache] : [])]; v.chefs = s.pose && s.chefs ? { [s.pose]: s.chefs } : {}; v.suites = suites(v.pleins, v.pleins.includes(64) && v.pleins.length < 5); if (s.pose) v.milieu = milieuDe(s.pose); v.k = s.pose ? 0 : 1; v.vite = true;
      const T = vite ? 1 : Math.abs(but - de.t) > .2 || Math.abs(de.h - cad.haut) > 1 || s.cadre && cad.centre.some((x, i) => Math.abs(x - de.c[i]) > 1) ? 620 : 120, L = vite || !s.pose ? 1 : 430, t0 = performance.now(), doux = k => k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2;
      const pas = t => { if (!ici() || moi !== anime) return; const a = doux(Math.max(0, Math.min(1, (t - t0) / T))), b = Math.max(0, Math.min(1, (t - t0 - T * .8) / L)); v.tour = v.tour0 = de.t + (but - de.t) * a; v.pente = de.p + (pente - de.p) * a; v.centre = de.c.map((x, i) => x + (cad.centre[i] - x) * a); v.haut = de.h + (cad.haut - de.h) * a; v.large = de.l + (cad.large - de.l) * a; if (s.pose) v.k = b;
        if (a < 1 || s.pose && b < 1) { peins(); return void requestAnimationFrame(pas); } v.vite = false; v.pret = true; pose(motsDe(s)); peins(); if (s.pose || v.tache) sursaute(v, s.pose || v.tache, 1); s.fin?.(); };   // il se pose, ou on voit ses attaches : il se contracte entre les deux
      if (vite) { v.k = 1; pas(t0 + 1e4); } else requestAnimationFrame(pas);
    },
    /* Le muscle touché s'allume, les autres s'éteignent. */
    montre(n) { v.marques = n ? Object.fromEntries(v.pleins.map(k => [k, k === n ? [.88, .20, .14] : nuance(k).map((x, i) => x * .35 + GRIS[i] * .75)])) : {}; pose(n ? [[milieuDe(n), window.Moteur.M[n].nom, "juste"]] : []); redessine(); if (n) sursaute(v, n, 1); } };
  const reste = [...v.squelette, ...voiles].map(k => k.replace("~", "")).concat(p.m, suites(p.m, true)).filter(k => !tampons[k]);
  const charge = () => { if (c.parentNode !== boite || !boite.isConnected || !gl) return; const t = performance.now(); while (reste.length && performance.now() - t < 12) piece(reste.pop()); if (reste.length) return void requestAnimationFrame(charge);
    vue = v; v.suites = []; doigt(v, boite, calme, () => { if (v.vite) { anime++; const s = v.etape; if (s) { v.k = 1; v.vite = false; v.haut = cadreDe(s).haut; pose(motsDe(s)); redessine(); } } }); v.pleins = p.m; prepare(v, boite); v.pleins = []; o.pret?.(jeu); }; charge();
  return jeu;
}
/* ---------- Le moment : ce qui se passe sur le corps quand tu réponds ----------
   C'est le muscle qui réagit, pas des confettis. Juste : il se contracte, la lumière baisse autour, et une onde part de lui. Raté : celui que tu as pris tremble, puis le bon s'allume, calmement.
   Une seconde au plus, puis plus rien ne bouge. On peut toucher « Continuer » avant la fin. Avec « réduire les animations » : la couleur et le nom, tout de suite. */
const GRIS = [.47, .40, .40], LUEUR = { ok: [.22, .95, .48], ko: [1, .20, .14], or: [1, .72, .22], clair: [1, .88, .74] }, posee = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const entre = (t, a, b) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x); }, palier = (t, a, b, c, d) => entre(t, a, b) * (1 - entre(t, c, d));   // monte de a à b, tient, redescend de c à d
/* La force d'une contraction : elle part d'un coup, tient, puis se relâche avec un petit rebond. */
const force = t => t <= 0 ? 0 : t < 130 ? 1 - (1 - t / 130) ** 3 : t < 300 ? 1 : Math.exp(-(t - 300) / 115) * Math.cos((t - 300) / 90);
/* De combien il gonfle, en mm : selon son épaisseur, et assez pour que ça se voie sur ce téléphone. */
const gonfle = (v, n) => { const ep = epaisseur(n), px = Math.max(v.haut, v.large * c.height / c.width) * (devicePixelRatio || 1) / c.height; return Math.min(ep * .9 + 1.5, Math.max(ep * .42, 2.8 * px)); };
/* Une lumière qui court le long des fibres, d'un bout à l'autre du muscle. */
const coulee = (n, k, f) => { if (k <= 0 || k >= 1) return null; const [a, b] = lis(n).ventre, l = b - a; return [a - l * .15 + l * 1.3 * k, l * .1 + 5, f * Math.sin(Math.PI * k)]; };
/* Joue une animation image par image. image(t) rend ce que le moment fait. Un téléphone lent : les traits attendent la fin. */
function deroule(v, ms, image, fin) {
  const moi = v.joue = (v.joue || 0) + 1; let t0, avant = 0, lent = 0; v.lent = false;
  const pas = t => {
    if (vue !== v || !gl || moi !== v.joue || !c.isConnected) return; t0 ??= t; if (avant && t - avant > 36 && ++lent === 4) v.lent = true; avant = t;
    if (t - t0 >= ms) { v.fx = null; v.lent = false; fin?.(); return peins(); }
    v.fx = { nuit: 1, onde: RIEN, lueur: RIEN, sur: new Map(), ...image(t - t0) }; if (!demande) peins(); requestAnimationFrame(pas);
  }; requestAnimationFrame(pas);
}
/* Le muscle dont on parle brille une fois quand la question arrive : l'œil va droit sur lui. */
function brille(v) { const n = v.pleins[0]; if (a3d(n)) deroule(v, 900, t => ({ sur: new Map([[piece(n), { coule: coulee(n, (t - 200) / 620, .55), feu: [...LUEUR.clair, .3 * palier(t, 160, 320, 480, 860)] }]]) })); }
const melange = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
/* m = { ok, bon: le ou les muscles, rate: celui touché par erreur, or: palier de 5, vers: la couleur finale de chacun }. Rend faux si rien n'est joué. */
function moment(m) {
  const v = vue; if (!v || !gl || v.visite || posee()) return false;
  const l = [].concat(m.bon ?? (v.un || v.double ? v.pleins : [])).filter(n => v.pleins.includes(n) && a3d(n)), rate = m.rate !== m.bon && v.pleins.includes(m.rate) ? m.rate : null, teint = m.or ? LUEUR.or : m.ok || m.vers ? LUEUR.ok : LUEUR.clair, tard = m.ok ? 0 : rate ? 230 : 40, ecart = l.length > 1 ? Math.min(110, 520 / l.length) : 0;
  const autres = l.length ? [] : [...v.os.map(k => piece(k.replace("~", ""))), ...v.rubans, ...(v.points.length ? [boule] : [])]; if (!l.length && !autres.length) return false;
  const de = m.vers && Object.fromEntries(v.pleins.map(n => [n, v.marques[n] || v.teintes[n]])), but = m.vers && Object.fromEntries(v.pleins.map(n => [n, m.vers(n)])), g = Object.fromEntries(l.map(n => [n, gonfle(v, n)]));
  const o = l.length ? milieuDe(l[0]) : v.points.length ? v.points.reduce((s, p) => s.map((x, i) => x + p[i] / v.points.length), [0, 0, 0]) : v.os.length ? milieuDe(v.os[0].replace("~", "")) : v.centre; if (v.deux) { const r = c.getBoundingClientRect(), x = q => Math.abs(ou(q, r)[0] / r.width - .5), a = x(o), b = x([2 * G().midi - o[0], o[1], o[2]]); if (a < .45 && b < .45) o[0] = G().midi; else if (b < a) o[0] = 2 * G().midi - o[0]; }   // les deux côtés à l'image : au milieu ; sinon, celui qu'on regarde
  const X = rotation(v)[0], pas = l.length > 1 ? 0 : 1, loin = Math.min(v.haut, 900) * .85;
  deroule(v, (m.ok ? 940 : 1050) + tard + ecart * (l.length - 1), t => {
    const u = t - tard, sur = new Map(), k = Math.max(0, Math.min(1, (u - 90) / 760)), onde = m.ok && pas && k > 0;
    l.forEach((n, i) => { const w = u - i * ecart; sur.set(piece(n), { gonfle: g[n] * force(w) * (m.ok ? 1 : .5), feu: [...teint, (m.ok ? 1 : .7) * palier(w, 0, 90, 360, 900)], coule: coulee(n, (w - 40) / 460, m.ok ? .8 : .35) }); });
    for (const p of autres) sur.set(p, { feu: [...teint, (m.ok ? 1 : .6) * palier(u, 0, 100, 380, 900)] });
    if (rate) sur.set(piece(rate), { pas: X.map(x => x * Math.sin(t / 21) * Math.exp(-t / 95) * loin * .012), feu: [...LUEUR.ko, palier(t, 0, 50, 180, 520)] });
    if (m.vers) for (const n of v.pleins) v.marques[n] = but[n] && melange(de[n], but[n], n === rate ? entre(t, 0, 60) : l.includes(n) && !m.ok ? entre(u, 0, 160) : entre(t, 0, 150));
    return { sur, bat: force(u), nuit: 1 - (v.deux ? .34 : m.ok ? .6 : .42) * (m.ok ? palier(u, 0, 120, 420, 900) : palier(t, 0, 140, tard + 420, tard + 980)), onde: [...o, onde ? loin * (1 - (1 - k) ** 2.2) : 0], lueur: onde ? [...teint, .75 * (1 - k) ** 1.4] : RIEN };
  }, () => { if (m.vers) v.marques = but; });
  return true;
}
/* Le doigt sur un muscle : il répond tout de suite, avant même la correction. */
const eteint = k => vue.teintes[k].map((x, i) => x * .35 + GRIS[i] * .65), colore = f => { if (vue) { vue.marques = Object.fromEntries(vue.pleins.map(n => [n, f(n)])); redessine(); } };
function choisit(n) {
  const v = vue; if (!v) return; if (posee()) return colore(k => k === n ? undefined : eteint(k)); const de = Object.fromEntries(v.pleins.map(k => [k, v.marques[k] || v.teintes[k]])), g = gonfle(v, n);
  deroule(v, 420, t => { for (const k of v.pleins) v.marques[k] = melange(de[k], k === n ? v.teintes[k] : eteint(k), entre(t, 0, 130)); return { sur: new Map([[piece(n), { gonfle: g * .6 * force(t * 1.5), feu: [...LUEUR.clair, .5 * palier(t, 0, 60, 140, 400)] }]]) }; }, () => { v.marques = Object.fromEntries(v.pleins.map(k => [k, k === n ? undefined : eteint(k)])); });
}
/* Un muscle touché dans l'exploration, ou qui vit sur l'accueil : une contraction, rien de plus. */
function sursaute(v, n, fort = .7) { if (posee()) return; const g = gonfle(v, n) * fort; deroule(v, 620, t => ({ sur: new Map([[piece(n), { gonfle: g * force(t * 1.15), feu: [...LUEUR.clair, .42 * fort * palier(t, 0, 90, 230, 600)], coule: coulee(n, t / 520, .5 * fort) }]]) })); }
/* Après la réponse : vert, rouge, et tout le reste s'éteint. Les noms se posent à côté des muscles. */
function corrige(bon, rate, o = {}) {
  if (!vue) return; const faux = rate !== null && rate !== undefined && rate !== bon, f = k => k === bon ? VERT : k === rate ? ROUGE : GRIS; nomme([[bon, "juste" + (faux ? " tard" : "")], ...(faux ? [[rate, "faux"]] : [])]);
  if (!moment({ ok: rate === bon, bon, rate, or: o.or, vers: f })) colore(f);
}
/* La correction couvre le bas de l'image, sur « cache » pixels : la caméra recule et remonte d'autant. Ce qu'on montre reste entier sous les yeux. */
function decale(cache, attend = 0) {
  const v = vue, h = c.getBoundingClientRect().height; if (!v || !gl || !h) return; const de = v.bas || 0, but = Math.max(0, Math.min(.5, cache / h)), k = v.carte; if (Math.abs(but - de) < .004) return;
  c.parentNode.querySelector(".aide")?.remove(); if (k && k.b) { k.k.style.transition = `transform .34s ${attend}ms`; k.k.style.transform = `translateY(${-but * h}px)`; }
  const moi = v.glisse = (v.glisse || 0) + 1; if (posee()) { v.bas = but; return redessine(); }
  let t0; const pas = t => { if (vue !== v || moi !== v.glisse) return; t0 ??= t + attend; const x = Math.max(0, Math.min(1, (t - t0) / 340)); v.bas = de + (but - de) * (1 - (1 - x) ** 3); redessine(); if (x < 1) requestAnimationFrame(pas); }; requestAnimationFrame(pas);
}
/* Un seul muscle montré : on écrit son nom à côté de lui. */
const ditNom = n => { if (vue?.pleins.includes(n)) { nomme([[n, "juste"]]); redessine(); } };
toile();
window.Trois = { htmlCorps, allumeCorps, eveilleCorps, explore, visite, SQ, vignette, tendons: id => lis(id).bouts, LOIN, a3d, plan, VUES, POINTS, html, monte, sous, choisit, corrige, moment, decale, ditNom, lis, peut, pret, pret3: () => !!G() && pret(), tourne: a => { if (vue) { vue.tour = a * Math.PI / 180; peins(); } }, vue: () => vue };
})();
