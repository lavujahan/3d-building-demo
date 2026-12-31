// Framed drawings and the small wooden handloom. Metres.
import * as THREE from 'three';
import { rod, tube, turned } from './kitchen.js';
const two = [-1, 1], PI = Math.PI;
/** picture on a wall: origin at its centre, back on the wall (z = 0), front to +z */
export function framed(b, M, art, w, h) {
  const t = 0.03, D = 0.028; for (const s of two) { b.box(M.walnut, w, t, D, 0, s < 0 ? -h / 2 : h / 2 - t, D / 2 + 0.002, 0.004); b.box(M.walnut, t, h - 2 * t, D, s * (w / 2 - t / 2), -h / 2 + t, D / 2 + 0.002, 0.004); b.box(M.brass, w - 2 * t, 0.004, 0.006, 0, s * (h / 2 - t - 0.002) - 0.002, 0.02); b.box(M.brass, 0.004, h - 2 * t, 0.006, s * (w / 2 - t - 0.002), -h / 2 + t, 0.02); }
  b.add(M[art], new THREE.PlaneGeometry(w - 2 * t, h - 2 * t), new THREE.Matrix4().makeTranslation(0, 0, 0.016));
}
const beam = (b, m, r, L, x, y, seg = 20) => b.add(m, new THREE.CylinderGeometry(r, r, L, seg), new THREE.Matrix4().makeRotationX(PI / 2).setPosition(x, y, 0));
/** model of a frame loom with half-woven cloth, on a slim table. Cloth end at -x */
export function loomTable(b, M, { w, d, h }) {
  b.box(M.walnut, w, 0.032, d, 0, h - 0.032, 0, 0.006); b.box(M.walnut, w - 0.08, 0.022, d - 0.05, 0, 0.2, 0, 0.004); for (const x of two) { for (const z of two) b.box(M.black, 0.022, h - 0.032, 0.022, x * (w / 2 - 0.04), 0, z * (d / 2 - 0.03)); b.box(M.black, 0.022, 0.022, d - 0.06, x * (w / 2 - 0.04), h - 0.054, 0); }
  // folded handloom cloth and cones of yarn on the shelf
  [['#6e2430', '#c39a3c'], ['#28596a', '#b5622f'], ['#a8722c', '#6b2226']].forEach(([c, e], k) => b.box(M.weave(c, e), 0.27, 0.034, 0.2, -0.24, 0.222 + k * 0.035, 0, 0.012)); ['#6e2430', '#c39a3c', '#28596a', '#b5622f'].forEach((c, k) => { const x = 0.08 + k * 0.092; turned(b, M.fabric(c), [[0, 0.01], [0.036, 0.01], [0.038, 0.02], [0.02, 0.1], [0, 0.1]], x, 0.222, (k % 2) * 0.05 - 0.02, 22); b.cyl(M.walnut, 0.012, 0.009, 0.12, x, 0.222, (k % 2) * 0.05 - 0.02, 10); });
  const k0 = b.m.clone(); b.m.multiply(new THREE.Matrix4().makeTranslation(0.05, h, 0)); const W = M.wood, Z = 0.115, cy = 0.19, wy = 0.205;
  for (const z of two) { // side frames
    b.box(W, 0.74, 0.02, 0.022, 0, 0, z * Z, 0.003); b.box(W, 0.7, 0.018, 0.018, 0, 0.165, z * Z, 0.003); for (const [x, t] of [[-0.32, 0.215], [-0.03, 0.43], [0.09, 0.43], [0.33, 0.23]]) b.box(W, 0.022, t, 0.022, x, 0, z * Z, 0.003); b.box(W, 0.2, 0.022, 0.024, 0.03, 0.42, z * Z, 0.003); rod(b, W, [-0.03, 0.31, z * Z], [-0.16, 0.18, z * Z], 0.006);
  }
  for (const [x, y] of [[-0.32, 0.03], [0.33, 0.03], [-0.03, 0.422], [0.09, 0.422]]) b.box(W, 0.018, 0.018, 2 * Z, x, y, 0, 0.002);
  beam(b, W, 0.017, 2 * Z + 0.05, -0.32, cy); beam(b, M.weave('#6e2430', '#c39a3c'), 0.027, 0.176, -0.32, cy, 28); beam(b, W, 0.018, 2 * Z + 0.05, 0.33, wy); beam(b, M.kora, 0.031, 0.176, 0.33, wy, 28); for (const x of [-0.32, 0.33]) for (let k = 0; k < 4; k++) { const a = (k * PI) / 2 + 0.4, y = x < 0 ? cy : wy; rod(b, W, [x, y, Z + 0.024], [x + Math.cos(a) * 0.04, y + Math.sin(a) * 0.04, Z + 0.024], 0.0035, 0.003, 8); }
  const y0 = cy + 0.027, y1 = wy + 0.031, X = (t) => -0.32 + t * 0.65, Y = (t) => y0 + (y1 - y0) * t; // cloth, then open yarn in two crossing layers
  b.box(M.weave('#6e2430', '#c39a3c'), 0.2, 0.0025, 0.172, X(0.155), Y(0.155) - 0.001, 0, 0, 0, 0, Math.atan2(y1 - y0, 0.65)); for (const s of two) b.box(M.fabric('#c39a3c'), 0.2, 0.003, 0.012, X(0.155), Y(0.155) - 0.001, s * 0.08, 0, 0, 0, Math.atan2(y1 - y0, 0.65));
  const n = 44; for (let k = 0; k < n; k++) { const z = -0.084 + (0.168 * k) / (n - 1), up = k % 2 ? 0.022 : -0.016, c = Math.abs(z) > 0.073 ? M.fabric('#c39a3c') : k % 11 === 5 ? M.napkin : M.fabric('#6e2430'); rod(b, c, [-0.12, Y(0.31), z], [0.03, Y(0.54) + up, z], 0.0009, 0.0009, 4); rod(b, c, [0.03, Y(0.54) + up, z], [0.33, y1, z], 0.0009, 0.0009, 4); }
  for (const [x, o] of [[0.012, 0.022], [0.048, -0.016]]) { // heddle frames on cords over a roller
    for (const y of [0.13 + o, 0.315 + o]) b.box(W, 0.008, 0.012, 0.2, x, y, 0, 0.002); for (const z of two) b.box(W, 0.008, 0.19, 0.008, x, 0.13 + o, z * 0.096); for (let k = 0; k < 24; k++) b.box(M.napkin, 0.0012, 0.175, 0.0012, x, 0.142 + o, -0.084 + (0.168 * k) / 23); for (const z of two) { rod(b, M.napkin, [x, 0.327 + o, z * 0.06], [x, 0.412, z * 0.06], 0.0012, 0.0012, 5); rod(b, M.napkin, [x, 0.13 + o, 0], [x, 0.05 + o * 0.6, 0.02 * (o > 0 ? 1 : -1)], 0.0011, 0.0011, 5); }
    rod(b, W, [-0.2, 0.03, o > 0 ? 0.02 : -0.02], [0.2, 0.048 + o * 0.6, o > 0 ? 0.02 : -0.02], 0.0065); // treadle
  } beam(b, W, 0.009, 2 * Z, 0.03, 0.414, 14);
  // swinging beater with its reed, and the shuttle on the cloth
  const rx = -0.075; for (const z of two) b.box(W, 0.012, 0.26, 0.012, rx, 0.165, z * 0.1); b.box(W, 0.024, 0.022, 0.216, rx, 0.165, 0, 0.003); b.box(W, 0.02, 0.022, 0.216, rx, 0.262, 0, 0.003); b.box(W, 0.014, 0.014, 2 * Z + 0.022, rx, 0.424, 0, 0.002); for (let k = 0; k < 36; k++) b.box(M.brass, 0.005, 0.076, 0.0012, rx, 0.187, -0.086 + (0.172 * k) / 35); for (const z of two) rod(b, W, [rx, 0.43, z * Z], [-0.02, 0.43, z * Z], 0.006);
  b.add(M.walnut, new THREE.SphereGeometry(0.011, 18, 10), new THREE.Matrix4().makeScale(0.95, 0.75, 4.4).setPosition(-0.19, y0 + 0.013, 0.012)); b.box(M.fabric('#c39a3c'), 0.009, 0.004, 0.038, -0.19, y0 + 0.018, 0.012, 0.001); tube(b, M.fabric('#c39a3c'), [[-0.19, y0 + 0.02, 0.0], [-0.165, y0 + 0.012, -0.03], [-0.13, y0 + 0.01, -0.06]], 0.0008, 10, 4);
  b.box(W, 0.05, 0.012, 0.18, -0.44, 0.11, 0, 0.002); for (const z of two) b.box(W, 0.04, 0.11, 0.012, -0.44, 0, z * 0.075, 0.002); b.m.copy(k0);
}
