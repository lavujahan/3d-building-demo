// "Night lights" view: warm light on the house front at dusk. Light on walls, steps and paving is painted on thin
// see-through cards that only add brightness, so it costs phones almost nothing; a few real lamps do the rest.
import * as THREE from 'three';
import { Batch } from './batch.js';
import { H, FT, sheet } from './units.js';
import { openings, roomAt, isOut, beds, compoundBoxes, FRAME } from './structure.js';
const PI = Math.PI, X = (q) => sheet(0, q)[0], Z = (p) => sheet(p, 0)[1], F = H.first, G = H.ground;
let seed = 91; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
function paint(w, h, f) { // f(u, v) gives brightness 0..1; v = 0 at the bottom
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), d = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = Math.max(0, Math.min(1, f((x + 0.5) / w, 1 - (y + 0.5) / h))) * 255 + (rnd() - 0.5) * 1.4, i = (y * w + x) * 4; d.data[i] = d.data[i + 1] = d.data[i + 2] = k; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); return new THREE.CanvasTexture(c);
}
const soft = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const glow = (map, color, k = 1) => new THREE.MeshBasicMaterial({ map, color: new THREE.Color(color).multiplyScalar(k), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: THREE.DoubleSide });
function curtain() { // lit room behind thin curtains
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'), l = g.createLinearGradient(0, 0, 0, 256); [[0, '#ffe9c2'], [0.35, '#ffd899'], [0.8, '#e8b06a'], [1, '#c48a4e']].forEach(([a, b]) => l.addColorStop(a, b)); g.fillStyle = l; g.fillRect(0, 0, 512, 256);
  for (let x = 0; x < 512; x += 3) { const s = Math.min(x, 512 - x) / 256, fold = Math.sin(x * 0.22) * 0.5 + Math.sin(x * 0.083 + 1) * 0.5, a = (s < 0.44 ? 0.3 : 0.07) * Math.abs(fold); g.fillStyle = fold > 0 ? `rgba(255,240,205,${a})` : `rgba(90,45,12,${a})`; g.fillRect(x, 0, 3, 256); }
  const k = g.createRadialGradient(256, 70, 4, 256, 70, 150); k.addColorStop(0, 'rgba(255,248,222,.85)'); k.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = k; g.fillRect(0, 0, 512, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
/** blue dusk with thin pink clouds low down */
export function nightSky() {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const g = c.getContext('2d'), l = g.createLinearGradient(0, 0, 0, 1024); [[0, '#13244a'], [0.22, '#1f3f7c'], [0.36, '#2f56a0'], [0.44, '#4a6fb2'], [0.482, '#7f8fbe'], [0.5, '#c09aa6'], [0.52, '#3a4254'], [1, '#20262f']].forEach(([a, b]) => l.addColorStop(a, b)); g.fillStyle = l; g.fillRect(0, 0, 2048, 1024);
  for (let i = 0; i < 70; i++) { const y = 330 + rnd() * 160, x = rnd() * 2048, w = 90 + rnd() * 260, h = 5 + rnd() * 15; for (let k = 0; k < 7; k++) for (const o of [-2048, 0, 2048]) { const cx = x + (rnd() - 0.5) * w + o, cy = y + (rnd() - 0.5) * h; g.save(); g.translate(cx, cy); g.scale(w * 0.4, h); const r = g.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, y > 425 ? 'rgba(236,160,160,.13)' : 'rgba(150,150,196,.16)'); r.addColorStop(1, 'rgba(200,150,170,0)'); g.fillStyle = r; g.fillRect(-1, -1, 2, 2); g.restore(); } }
  { let from = c; for (const w of [1024, 512, 256]) { const n = document.createElement('canvas'); n.width = w; n.height = w / 2; const q = n.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(from, 0, 0, w, w / 2); from = n; } g.imageSmoothingQuality = 'high'; g.drawImage(from, 0, 0, 2048, 1024); } // smooths away the fine grid that many faint layers leave
  for (let i = 0; i < 260; i++) { g.globalAlpha = 0.15 + rnd() * 0.5; g.fillStyle = '#fff'; g.fillRect(rnd() * 2048, rnd() * 300, 1.3, 1.3); } g.globalAlpha = 1; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// real lamps for this view: [p, q, height in metres, power]. A phone has three lamps and uses the first three
export const nightLamps = [[38.8, 8, 2.7, 7.5], [38.8, 6.4, 5.9, 8], [46.2, 3.2, 1.15, 9], [58.2, 3.4, 1.2, 8], [51.5, 12.4, 1.5, 7], [38.6, 20.5, 5.2, 10], [52, 21.7, 2.25, 10], [66, 3, 1.3, 9], [66.2, 29.4, 1.3, 7], [28, 7, 2.9, 14], [46, 30.4, 1.4, 6], [20, 16, 9.2, 12]];
const EXTRA = G + 1.75, UP = F + 1.75; // heights of the wall lights
const front = Z(35), wallLights = [ // [x, y, z, turn]: turn 0 faces the road
  [X(1.1), EXTRA, front, 0], [X(8.1), EXTRA, front, 0], [X(16.1), EXTRA, front, 0], [X(16.1), UP, front, 0],
  ...[[11.7, 0], [18, 0], [33.4, 0], [11.7, 1], [18, 1], [33.4, 1]].map(([p, f]) => [X(28.5), f ? UP : EXTRA, Z(p), PI / 2]), ...[[12.3, 0], [20, 0], [32, 0], [20, 1], [32, 1]].map(([p, f]) => [X(0), f ? UP : EXTRA, Z(p), -PI / 2]), ...[[9.6, 0], [21.5, 0], [21.5, 1]].map(([q, f]) => [X(q), f ? UP : EXTRA, Z(0), PI]),
];
/** the fittings themselves are always there: slim black wall lights and light strips under the step edges */
export function nightFittings(M, groups) {
  for (const f of [0, 1]) { const b = new Batch(); for (const [x, y, z, t] of wallLights) if ((y > F) === !!f) { b.m.makeRotationY(t).setPosition(x, y, z); b.box(M[f].black, 0.06, 0.1, 0.03, 0, -0.05, 0.015); b.cyl(M[f].black, 0.042, 0.042, 0.24, 0, -0.12, 0.07, 20); for (const y1 of [-0.123, 0.119]) b.cyl(M[f].lamp, 0.034, 0.034, 0.004, 0, y1, 0.07, 16); } b.m.identity();
    if (!f) for (const [p, h] of [[41, 1.5], [42, 1], [43, 0.5]]) b.box(M[0].led, X(15.8) - X(0.2), 0.012, 0.012, (X(15.8) + X(0.2)) / 2, h * FT - 0.05, Z(p) + 0.008); b.build(groups[f]); }
}
export function buildNight() {
  const g = new THREE.Group(), b = new Batch(), WARM = '#ffae58';
  const cone = paint(128, 256, (u, v) => { const x = (u - 0.5) * 2, w = 0.1 + 0.78 * Math.pow(v, 0.62), e = Math.abs(x) / w; return (Math.exp(-e * e * 1.9) * (1 / (1 + Math.pow(v * 2.7, 1.7))) + 0.28 * Math.exp(-(x * x * 22 + v * v * 130))) * (1 - soft(0.55, 1, v)) * (1 - soft(0.8, 1, Math.abs(x))); });
  const pool = paint(128, 128, (u, v) => { const r = Math.hypot(u - 0.5, v - 0.5) * 2; return Math.pow(Math.max(0, 1 - r), 1.9); }), wash = paint(128, 128, (u, v) => Math.pow(v, 2.4) * soft(0, 0.06, u) * soft(0, 0.06, 1 - u)); // wash: bright at its top edge
  const m = { wall: glow(cone, WARM, 0.62), dim: glow(cone, WARM, 0.3), pool: glow(pool, WARM, 0.5), low: glow(pool, WARM, 0.26), soft: glow(pool, WARM, 0.1), halo: glow(pool, '#ffd08a', 0.62), leaf: glow(pool, '#c9d86a', 0.34), wash: glow(wash, WARM, 0.75), faint: glow(wash, WARM, 0.36) };
  const card = (mat, w, h, x, y, z, turn = 0, flip = 0) => { const q = new THREE.PlaneGeometry(w, h); if (flip) q.rotateZ(PI); b.add(mat, q, new THREE.Matrix4().makeRotationY(turn).setPosition(x, y, z)); }, flat = (mat, w, d, x, y, z, turn = 0) => { const q = new THREE.PlaneGeometry(w, d); q.rotateX(-PI / 2); if (turn) q.rotateY(turn); b.add(mat, q, new THREE.Matrix4().makeTranslation(x, y, z)); };
  const off = (x, z, t, d) => [x + Math.sin(t) * d, z + Math.cos(t) * d], cones = (mat, x, y, z, t, w, h, d = 0.012) => { const [a, c] = off(x, z, t, d); card(mat, w, h, a, y + 0.12 + h / 2, c, t); card(mat, w, h, a, y - 0.12 - h / 2, c, t, 1); };
  for (const [x, y, z, t] of wallLights) cones(m.wall, x, y, z, t, 1.25, 1.55);
  // steps: each edge lights the riser below it and the tread in front
  const sx = (X(15.8) + X(0.2)) / 2, sw = X(15.8) - X(0.2); for (const [p, h] of [[41, 1.5], [42, 1], [43, 0.5]]) { card(m.wash, sw, 0.15, sx, h * FT - 0.076, Z(p) + 0.01); const q = new THREE.PlaneGeometry(sw, 0.34); q.rotateX(-PI / 2); b.add(m.wash, q, new THREE.Matrix4().makeTranslation(sx, (h - 0.5) * FT + 0.012, Z(p) + 0.17)); }
  // glowing windows, and light coming out of the open doors
  const lit = new THREE.MeshBasicMaterial({ map: curtain(), color: new THREE.Color('#ffe8c4').multiplyScalar(0.9), transparent: true, opacity: 0.86, depthWrite: false, fog: false, side: THREE.DoubleSide }), glass = new Batch();
  for (const o of openings) if (o.k === 'window') { const z = o.axis === 'z', mid = (o.a + o.b) / 2, L = o.b - o.a - 0.1, h = o.y1 - o.y0 - 0.1, at = (d) => (z ? roomAt(o.floor, d > 0 ? o.t1 + 0.1 : o.t0 - 0.1, mid) : roomAt(o.floor, mid, d > 0 ? o.t1 + 0.1 : o.t0 - 0.1)), out = [-1, 1].find((d) => isOut(at(d))); if (!out) continue; const t = z ? (out > 0 ? PI / 2 : -PI / 2) : out > 0 ? 0 : PI, c = (out > 0 ? o.t1 : o.t0) - out * 0.175, y = (o.y0 + o.y1) / 2, n = Math.max(1, Math.round(L / 1.3)); for (let k = 0; k < n; k++) { const s = mid - L / 2 + (L * (k + 0.5)) / n; glass.add(lit, new THREE.PlaneGeometry(L / n, h), new THREE.Matrix4().makeRotationY(t).setPosition(z ? c : s, y, z ? s : c)); } const face = (out > 0 ? o.t1 : o.t0) + out * 0.02; card(m.soft, L * 1.3, h * 1.8, z ? face : mid, y - 0.15, z ? mid : face, t); }
  glass.build(g);
  // porch, balcony and roof canopy
  for (const q of [2.5, 13.2]) for (const p of [36.6, 39]) flat(m.pool, 1.9, 1.9, X(q), G + 0.014, Z(p)); for (const q of [1.8, 5.1, 8.4]) flat(m.pool, 1.6, 1.6, X(q), F + 0.05, Z(38.4));
  for (const q of [4.6, 13]) card(m.dim, 1.7, 1.9, X(q), H.first - H.slab - 0.95, front + 0.045, 0, 1); for (const q of [5.6]) card(m.faint, X(9) - X(0.2), 0.9, X(4.6), FRAME.under - 0.5, front + 0.045); 
  card(m.faint, X(FRAME.q1) - X(FRAME.q0), 0.5, (X(FRAME.q0) + X(FRAME.q1)) / 2, F - H.slab - 0.12 + 0.16, Z(FRAME.p) + 0.012); card(m.low, 1.5, 2.3, X(13.05), G + 1.1, Z(34.6)); card(m.low, 1.5, 2.3, X(13.2), F + 1.1, Z(34.6));
  for (const [x, z, t, w] of [[X(14.4), front, 0, X(17.4) - X(11.4)], [X(22.6), front + 0.034, 0, X(27.6) - X(17.5)], [X(28.5), Z(17.5), PI / 2, Z(35) - Z(0)], [X(0), Z(23.25), -PI / 2, Z(35) - Z(11.5)], [X(19.9), Z(0), PI, X(28.5) - X(11.25)]]) { const [a, c] = off(x, z, t, 0.014); card(m.faint, w, 0.75, a, H.roof + H.parapet - 0.42, c, t); } // glow under the roof edge
  // stone wall by the road: up and down lights, and light on the leaves
  for (const [k, qs] of [[3, [1.2, 5.2, 9.2]], [4, [28.6, 31]]]) for (const q of qs) { const w = compoundBoxes[k]; card(m.wall, 1.15, 1.0, X(q), H.site + 0.62, w.z1 + 0.05); card(m.dim, 1.1, 0.95, X(q), H.site + 0.66, w.z0 - 0.05, PI); }
  for (const [n, list] of [['front', [-1.4, 2, 5.4, 8.2]], ['steps', [-1.6, 1.6, 4.8, 7.4]]]) { const [p1, p2] = beds[n], p = (p1 + p2) / 2; for (const q of list) { flat(m.pool, 1.7, 1.3, X(q), H.site + beds[n][4] * FT + 0.02, Z(p)); card(m.leaf, 1.5, 1.25, X(q), H.site + 0.62, Z(p2) + 0.02); card(m.leaf, 1.3, 1.1, X(q) + 0.2, H.site + 0.6, Z(p)); } }
  for (const [p, q] of [[46.5, 30.3], [51.5, 30.3], [56.5, 30.3]]) { flat(m.pool, 1.2, 1.7, X(q), H.site + 0.24, Z(p)); card(m.leaf, 1.1, 1.2, X(q), H.site + 0.7, Z(p) + 0.1); card(m.leaf, 1.4, 1.2, X(q) - 0.2, H.site + 0.7, Z(p), -PI / 2); }
  // path lamps, with a long soft shine on the paving as after rain
  for (const [p, q] of [[57.9, 9.6], [51.5, 9.6], [45.6, 9.6]]) { flat(m.pool, 3, 3, X(q), H.site + 0.075, Z(p)); flat(m.pool, 0.9, 3.6, X(q + 1.7), H.site + 0.016, Z(p) + 0.7); } for (const q of [11.4, 13.6]) flat(m.pool, 1.0, 5.2, X(q), H.site + 0.018, Z(50)); flat(m.pool, sw * 1.05, 2.6, sx, H.site + 0.02, Z(44.6)); flat(m.pool, 3.4, 4.6, X(21.6), H.site + 0.022, Z(52.3)); flat(m.low, 5, 2.6, X(13), H.road + 0.04, Z(66)); for (const q of [3.4, 29.6]) flat(m.low, 4, 2, X(q), H.road + 0.05, Z(64.8));
  b.build(g); g.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = false; o.renderOrder = 3; } });
  const halo = new THREE.SpriteMaterial({ map: pool, color: new THREE.Color('#ffc987').multiplyScalar(0.75), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false }); // small glow round each path lamp
  for (const [p, q] of [[57.9, 9.6], [51.5, 9.6], [45.6, 9.6]]) { const s = new THREE.Sprite(halo); s.position.set(X(q), H.site + 0.47, Z(p)); s.scale.set(0.95, 0.95, 1); g.add(s); }
  g.visible = false; return g;
}
