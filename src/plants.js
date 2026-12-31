// Indoor plants. Every leaf is a curved, veined blade made here; nothing is downloaded. Metres.
import * as THREE from 'three';
import { floorsBoxes } from './structure.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const seeded = (n) => { let s = (Math.abs(Math.round(n * 7919)) % 2147483646) + 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
const turned = (pts, seg = 40) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
const at = (x, y, z, ry = 0) => new THREE.Matrix4().makeRotationY(-ry).setPosition(x, y, z);

/** a leaf growing along +x from its base: L length, W width, up start angle, sag how far it bends down, fold V shape, wave rippled edge */
function blade({ L, W, up = 0, sag = 0.5, fold = 0.25, wave = 0, twist = 0, n = 10, half = 2, shape }) {
  const c = 2 * half + 1, P = [], T = [], I = []; let x = 0, y = 0;
  for (let i = 0; i <= n; i++) {
    const v = i / n, a = up - sag * v ** 1.4, w = (W / 2) * shape(v), tw = twist * v; if (i) { x += (Math.cos(a) * L) / n; y += (Math.sin(a) * L) / n; }
    for (let j = 0; j < c; j++) { const u = j / half - 1, e = u * w, lift = fold * Math.abs(e) + wave * Math.sin(v * 19 + u * 2 + L * 90) * Math.abs(u) + e * Math.sin(tw); P.push(x - Math.sin(a) * lift, y + Math.cos(a) * lift, e * Math.cos(tw)); T.push(0.5 + u / 2, v); }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < c - 1; j++) { const k = i * c + j; I.push(k, k + 1, k + c, k + 1, k + c + 1, k + c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
const oval = (v) => Math.sin(Math.PI * Math.min(1, 0.03 + v * 0.97) ** 0.85) ** 0.8 + 0.01, lance = (v) => Math.sin(Math.PI * Math.min(1, 0.05 + v * 0.95) ** 0.75) ** 0.9 + 0.01, sword = (v) => Math.min(1, 0.55 + v * 1.4) * Math.min(1, ((1 - v) * 3.2) ** 0.7) + 0.01, heart = (v) => (v < 0.22 ? 0.62 + 0.38 * Math.sin((v / 0.22) * 1.57) : Math.cos(((v - 0.22) / 0.78) * 1.57) ** 0.75) + 0.01;
// monstera: a heart with deep cuts from the edge
const split = (v) => heart(v) * (v > 0.16 && v < 0.9 && (v * 7.2) % 1 < 0.2 ? 0.34 : 1);

/** adds shapes in scene space and gently presses anything that would pass a wall back into the room */
function pen(b, reach) {
  const k = b.m.clone(), c = V(0, 0, 0).applyMatrix4(k), press = (d, lim) => { const s = Math.sign(d), a = Math.abs(d), m = lim * 0.6; return a <= m ? d : s * (m + (lim - m) * (1 - Math.exp(-(a - m) / (lim - m)))); };
  let lim = null; if (reach) {
    const y0 = c.y + 0.4, y1 = c.y + reach; lim = [1.2, 1.2, 1.2, 1.2]; const near = 0.3;
    for (const w of floorsBoxes.flat()) { if (w.y0 > y1 || w.y1 < y0) continue;
      if (w.z0 < c.z + near && w.z1 > c.z - near) { if (w.x0 >= c.x) lim[1] = Math.min(lim[1], w.x0 - c.x - 0.03); if (w.x1 <= c.x) lim[0] = Math.min(lim[0], c.x - w.x1 - 0.03); }
      if (w.x0 < c.x + near && w.x1 > c.x - near) { if (w.z0 >= c.z) lim[3] = Math.min(lim[3], w.z0 - c.z - 0.03); if (w.z1 <= c.z) lim[2] = Math.min(lim[2], c.z - w.z1 - 0.03); } }
  }
  return (mat, geo, m) => {
    const g = geo.index ? geo.clone() : geo; g.applyMatrix4(m ? k.clone().multiply(m) : k);
    if (lim) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const dx = p.getX(i) - c.x, dz = p.getZ(i) - c.z; p.setX(i, c.x + press(dx, dx < 0 ? lim[0] : lim[1])); p.setZ(i, c.z + press(dz, dz < 0 ? lim[2] : lim[3])); } }
    b.m.identity(); b.add(mat, g); b.m.copy(k);
  };
}
const stalk = (pts, r0, seg = 10, side = 7, r1 = r0) => { const c = new THREE.CatmullRomCurve3(pts), g = new THREE.TubeGeometry(c, seg, 1, side), p = g.attributes.position; for (let i = 0; i <= seg; i++) { const o = c.getPointAt(i / seg), r = r0 + ((r1 - r0) * i) / seg; for (let j = 0; j <= side; j++) { const q = i * (side + 1) + j; p.setXYZ(q, o.x + (p.getX(q) - o.x) * r, o.y + (p.getY(q) - o.y) * r, o.z + (p.getZ(q) - o.z) * r); } } return g; };

function pot(put, M, mat, R, H, r, saucer = true) {
  put(mat, turned([[0, 0.012], [R * 0.72, 0.012], [R * 0.76, 0.02], [R * 0.97, H * 0.86], [R, H * 0.88], [R * 1.03, H * 0.9], [R * 1.03, H * 0.985], [R * 1.005, H], [R * 0.95, H], [R * 0.93, H * 0.98], [R * 0.91, H * 0.86]]));
  if (saucer) put(mat, turned([[0, 0], [R * 0.86, 0], [R * 0.95, 0.02], [R * 0.93, 0.024], [R * 0.84, 0.01], [0, 0.01]]));
  const top = H * 0.9; put(M.soil, turned([[0.0001, top + R * 0.05], [R * 0.5, top + R * 0.03], [R * 0.925, top]].reverse(), 28));
  for (let i = 0; i < 26; i++) { const a = r() * 6.283, d = R * 0.86 * Math.sqrt(r()), s = R * (0.03 + r() * 0.05); put(i % 3 ? M.soil : M.pebble, new THREE.SphereGeometry(s, 6, 5), new THREE.Matrix4().makeScale(1, 0.6, 1).setPosition(Math.cos(a) * d, top + R * 0.045, Math.sin(a) * d)); }
  return top;
}
const kinds = {
  // rubber plant: woody stems, big glossy oval leaves, reddish new leaf at the tip
  rubber(put, M, h, r) {
    const y0 = pot(put, M, M.potWhite, 0.19, 0.36, r);
    for (let s = 0; s < 3; s++) {
      const a = s * 2.1 + 0.4, H = (h - y0) * [0.94, 0.72, 0.55][s], P = [V(Math.cos(a) * 0.04, y0 - 0.02, Math.sin(a) * 0.04), V(Math.cos(a) * 0.07, y0 + H * 0.35, Math.sin(a) * 0.06), V(Math.cos(a) * 0.1, y0 + H * 0.7, Math.sin(a) * 0.11), V(Math.cos(a) * 0.13, y0 + H, Math.sin(a) * 0.12)], c = new THREE.CatmullRomCurve3(P); put(M.bark, stalk(P, 0.0115, 14, 8, 0.005));
      const n = [14, 10, 8][s]; for (let i = 0; i < n; i++) { const t = 0.2 + (0.8 * i) / (n - 1), o = c.getPointAt(t), e = i * 2.4 + s + (r() - 0.5) * 0.5, up = -0.05 + t * t * 1.05 + (r() - 0.5) * 0.3, L = (0.2 + r() * 0.06) * (t > 0.93 ? 0.6 : 1), pe = 0.045, q = V(o.x + Math.cos(e) * pe * Math.cos(up + 0.4), o.y + pe * Math.sin(up + 0.4), o.z + Math.sin(e) * pe * Math.cos(up + 0.4)); put(M.stem, stalk([o, o.clone().lerp(q, 0.5), q], 0.0035, 3, 5)); put(M.leafRubber, blade({ L, W: L * 0.52, up, sag: 0.45 + r() * 0.45, fold: 0.3, wave: 0.002, n: 10, shape: oval }), at(q.x, q.y, q.z, e)); }
      const tip = c.getPointAt(1); put(M.leafBud, blade({ L: 0.085, W: 0.018, up: 1.35, sag: 0.1, fold: 1.2, n: 6, shape: lance }), at(tip.x, tip.y, tip.z, a));
    }
  },
  // areca palm: thin ringed canes and arching feather leaves
  areca(put, M, h, r) {
    const y0 = pot(put, M, M.potGrey, 0.19, 0.34, r), N = 13;
    for (let i = 0; i < N; i++) {
      const a = i * 2.4 + r() * 0.4, inner = i / N, rise = (h - y0) * (0.42 + 0.3 * (1 - inner) + r() * 0.06), lean = 0.05 + inner * 0.2, L = 0.5 + r() * 0.12, ca = Math.cos(a), sa = Math.sin(a), o = V(ca * 0.05, y0 - 0.02, sa * 0.05), m = V(ca * (0.05 + lean * 0.5), y0 + rise * 0.55, sa * (0.05 + lean * 0.5)), q = V(ca * (0.05 + lean), y0 + rise, sa * (0.05 + lean));
      put(M.cane, stalk([o, m, q], 0.0065, 8, 7, 0.0035)); const up = 1.25 - inner * 0.55, sag = 1.35 + r() * 0.4, S = 20, pts = []; let x = 0, y = 0; for (let k = 0; k <= S; k++) { const v = k / S, g = up - sag * v ** 1.3; if (k) { x += (Math.cos(g) * L) / S; y += (Math.sin(g) * L) / S; } pts.push([V(q.x + ca * x, q.y + y, q.z + sa * x), g]); }
      put(M.cane, stalk(pts.filter((_, k) => k % 4 === 0).map((p) => p[0]), 0.0034, 12, 5, 0.0012));
      for (let k = 2; k <= S; k++) for (const s of [-1, 1]) {
        const [p, g] = pts[k], v = k / S, len = (0.06 + 0.17 * Math.sin(Math.PI * (0.12 + v * 0.8))) * (0.9 + r() * 0.2), T = V(ca * Math.cos(g), Math.sin(g), sa * Math.cos(g)), Z = V(-sa, 0, ca).multiplyScalar(s), Nn = V(-ca * Math.sin(g), Math.cos(g), -sa * Math.sin(g)), f = 0.75 - v * 0.35, X = T.clone().multiplyScalar(Math.cos(f)).addScaledVector(Z, Math.sin(f)).addScaledVector(Nn, 0.28).normalize(), Y = Nn.clone().addScaledVector(X, -Nn.dot(X)).normalize(), W = X.clone().cross(Y);
        put(M.leafPalm, blade({ L: len, W: 0.017 + len * 0.02, up: 0, sag: 0.55 + r() * 0.35, fold: 0.45, n: 4, half: 1, shape: lance }), new THREE.Matrix4().makeBasis(X, Y, W).setPosition(p));
      }
    }
  },
  // monstera: long stalks, wide heart leaves with deep cuts
  monstera(put, M, h, r) {
    const y0 = pot(put, M, M.potWhite, 0.19, 0.34, r), N = 14; put(M.bark, stalk([V(0, y0 - 0.02, 0), V(0.012, y0 + 0.14, 0.01), V(-0.008, y0 + 0.3, 0.012)], 0.013, 6, 8, 0.01));
    for (let i = 0; i < N; i++) { const t = i / (N - 1), a = i * 2.4 + r() * 0.35, ca = Math.cos(a), sa = Math.sin(a), rise = (h - y0) * (0.34 + 0.6 * t), out = 0.3 - t * 0.17 + r() * 0.05, b0 = V(ca * 0.012, y0 + 0.03 + t * 0.24, sa * 0.012), q = V(ca * out, y0 + rise, sa * out), m = V(ca * out * 0.42, y0 + 0.05 + rise * 0.72, sa * out * 0.42); put(M.stem, stalk([b0, m, q], 0.0055, 10, 6, 0.0036)); const L = 0.22 + (1 - t) * 0.07 + r() * 0.04; put(M.leafMonstera, blade({ L, W: L * 0.98, up: 0.25 + t * 0.35 - r() * 0.3, sag: 0.95 + r() * 0.4, fold: 0.2, wave: 0.004, n: 44, shape: i % 5 === 4 ? heart : split }), at(q.x, q.y, q.z, a + (r() - 0.5) * 0.7)); }
  },
  // snake plant: stiff upright banded leaves
  snake(put, M, h, r) {
    const y0 = pot(put, M, M.potGrey, 0.18, 0.32, r); for (let i = 0; i < 17; i++) { const a = i * 2.4, d = 0.022 + 0.1 * Math.sqrt(i / 17), L = (h - y0) * (1 - (i / 17) * 0.5) * (0.88 + r() * 0.14); put(M.leafSnake, blade({ L, W: 0.062 + r() * 0.016, up: 1.5 - (i / 17) * 0.24, sag: -0.03 + r() * 0.12, fold: 0.55, wave: 0.0025, twist: (r() - 0.5) * 1.1, n: 14, shape: sword }), at(Math.cos(a) * d, y0 - 0.01, Math.sin(a) * d, a)); }
  },
};
export function plant(b, M, { h, opt }) { kinds[opt || 'rubber'](pen(b, h), M, h, seeded(h * 13 + (opt || 'r').length * 5 + b.m.elements[12] + b.m.elements[14] * 3)); }

/** small table plant: 'herb' (tulsi like) or 'pothos' (heart leaves that spill over the rim). R = pot radius */
export function smallPlant(b, M, x, y, z, R = 0.065, kind = 'herb', potMat = M.potWhite, blooms = 0) {
  const k = b.m.clone(); b.m.multiply(at(x, y, z)); const put = pen(b, 0), r = seeded(x * 31 + z * 17 + R * 900 + 3), H = R * 1.75, y0 = pot(put, M, potMat, R, H, r, false);
  if (kind === 'herb') for (let s = 0; s < 11; s++) {
    const a = s * 2.4, d = R * 0.6 * Math.sqrt(s / 11), T = R * (1.7 + r() * 0.9) * (1 - s * 0.025), le = 0.12 + d * 6, tip = V(Math.cos(a) * (d + T * le * 0.6), y0 + T, Math.sin(a) * (d + T * le * 0.6)), P = [V(Math.cos(a) * d, y0 - 0.004, Math.sin(a) * d), V(Math.cos(a) * (d + T * le * 0.2), y0 + T * 0.55, Math.sin(a) * (d + T * le * 0.2)), tip], c = new THREE.CatmullRomCurve3(P); put(M.stem, stalk(P, 0.0016, 5, 4));
    for (let i = 0; i < 6; i++) for (const o of [0, Math.PI]) { const t = 0.3 + i * 0.14, q = c.getPointAt(Math.min(1, t)), L = R * (0.62 - i * 0.05) * (0.85 + r() * 0.3); put(i > 3 ? M.leafYoung : M.leafHerb, blade({ L, W: L * 0.56, up: 0.1 + t * 0.7, sag: 0.8, fold: 0.35, n: 5, half: 1, shape: oval }), at(q.x, q.y, q.z, a + i * 1.57 + o + r() * 0.4)); }
    if (s < blooms) bloom(put, M, tip.x, tip.y + R * 0.12, tip.z, R * 0.36, s % 3 === 2 ? M.petalRed : M.petal);
  }
  else for (let i = 0; i < 30; i++) { const a = i * 2.4 + r() * 0.3, t = i / 30, out = R * (0.45 + t * 1.05), top = y0 + R * (1.35 - t * 1.25) + r() * R * 0.2, q = V(Math.cos(a) * out, top, Math.sin(a) * out), L = R * (0.75 + r() * 0.25); put(M.stem, stalk([V(Math.cos(a) * R * 0.25, y0, Math.sin(a) * R * 0.25), V(Math.cos(a) * out * 0.6, Math.max(top + R * 0.08, y0 + R * 0.35), Math.sin(a) * out * 0.6), q], 0.0016, 5, 4)); put(i % 4 ? M.leafMonstera : M.leafYoung, blade({ L, W: L * 0.8, up: 0.55 - t * 0.7, sag: 0.95, fold: 0.25, n: 7, shape: heart }), at(q.x, q.y, q.z, a + (r() - 0.5) * 0.6)); }
  b.m.copy(k);
}
/** marigold: rings of small petals around a centre */
function bloom(put, M, x, y, z, R, mat) { for (let g = 0; g < 4; g++) { const n = 15 - g * 3; for (let i = 0; i < n; i++) put(mat, blade({ L: R * (1 - g * 0.17), W: R * 0.42, up: 0.05 + g * 0.38, sag: 0.5, fold: 0.3, n: 3, half: 1, shape: oval }), at(x, y + g * R * 0.06, z, (i / n) * 6.283 + g * 0.3)); } put(M.stem, new THREE.SphereGeometry(R * 0.22, 8, 6), at(x, y - R * 0.08, z)); }
/** cut marigolds standing in a vase whose floor is at y */
export function bouquet(b, M, x, y, z) {
  const k = b.m.clone(); b.m.multiply(at(x, y, z)); const put = pen(b, 0), r = seeded(77);
  for (let i = 0; i < 10; i++) { const a = i * 2.4, d = 0.022 + 0.075 * Math.sqrt(i / 10), T = 0.285 - d * 0.75 + r() * 0.02, q = V(Math.cos(a) * d, T, Math.sin(a) * d); put(M.stem, stalk([V(-Math.cos(a) * 0.018, 0.012, -Math.sin(a) * 0.018), V(Math.cos(a) * 0.02, 0.16, Math.sin(a) * 0.02), q], 0.0022, 6, 5)); bloom(put, M, q.x, q.y, q.z, 0.031 + r() * 0.006, i % 4 === 3 ? M.petalRed : M.petal); for (const e of [0.6, 2.6]) put(M.leafHerb, blade({ L: 0.055, W: 0.02, up: 0.5, sag: 0.9, fold: 0.3, n: 5, half: 1, shape: lance }), at(q.x * 0.7, 0.19 + r() * 0.03, q.z * 0.7, a + e)); }
  b.m.copy(k);
}
/** fresh turmeric plant: broad pleated leaves rising from one clump, base at x y z */
export function turmericPlant(b, M, x, y, z) { const k = b.m.clone(); b.m.multiply(at(x, y, z)); const put = pen(b, 0), r = seeded(41); for (let i = 0; i < 9; i++) { const a = i * 2.4, up = 1.12 - (i / 9) * 0.5, L = 0.27 + r() * 0.08, s = 0.13 + r() * 0.08, q = V(Math.cos(a) * 0.022, s, Math.sin(a) * 0.022); put(M.stem, stalk([V(Math.cos(a) * 0.008, 0, Math.sin(a) * 0.008), V(Math.cos(a) * 0.012, s * 0.5, Math.sin(a) * 0.012), q], 0.0065, 5, 7, 0.004)); put(i % 3 ? M.leafHerb : M.leafYoung, blade({ L, W: 0.08, up, sag: 0.75 + r() * 0.5, fold: 0.38, wave: 0.003, n: 14, shape: lance }), at(q.x, q.y, q.z, a)); } b.m.copy(k); }
/** one garden marigold with its stalk */
export function marigold(b, M, x, y, z, H, R) { const k = b.m.clone(); b.m.multiply(at(x, y, z)); const put = pen(b, 0); put(M.stem, stalk([V(0, 0, 0), V(0.012, H * 0.5, 0.006), V(0, H, 0)], 0.003, 4, 5)); bloom(put, M, 0, H, 0, R, M.petal); b.m.copy(k); }
/** a row of marigold heads lying on a shelf, from x0 to x1 */
export function garland(b, M, x0, x1, y, z) { const put = pen(b, 0), n = Math.round((x1 - x0) / 0.042); for (let i = 0; i <= n; i++) bloom(put, M, x0 + ((x1 - x0) * i) / n, y + 0.012 + (i % 2) * 0.004, z + (i % 2 ? 0.006 : -0.006), 0.03, i % 5 === 2 ? M.petalRed : M.petal); }
