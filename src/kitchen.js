// Dining and kitchen pieces with real detail. All shapes are made here. Metres; y is the height of the surface a thing stands on.
import * as THREE from 'three';
const two = [-1, 1], V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI;
const mat4 = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz));
const turned = (b, m, pts, x, y, z, seg = 32, rx = 0, ry = 0, rz = 0) => b.add(m, new THREE.LatheGeometry(pts.map(([r, h]) => new THREE.Vector2(Math.max(r, 0.0001), h)), seg), mat4(x, y, z, rx, ry, rz));
const tube = (b, m, pts, r, seg = 16, side = 8, closed = false) => b.add(m, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(...p)), closed), seg, r, side, closed));
const rod = (b, m, p, q, r0, r1 = r0, seg = 12) => { const A = V(...p), B = V(...q), d = B.clone().sub(A), L = d.length(); b.add(m, new THREE.CylinderGeometry(r1, r0, L, seg), new THREE.Matrix4().compose(A.add(B).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()), V(1, 1, 1))); };
const inside = (b, x, y, z, ry, f) => { const k = b.m.clone(); b.m.multiply(mat4(x, y, z, 0, ry)); f(); b.m.copy(k); };
const pw = (a, e) => Math.sign(a) * Math.abs(a) ** e;
function mesh(P, T, I) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I); g.computeVertexNormals(); return g; }
/** soft cushion with rounded sides and a raised middle; centre at 0 */
function cushion(w, h, d, crown = 0.015, taper = 0) {
  const R = 16, C = 40, P = [], T = [], I = []; for (let i = 0; i <= R; i++) for (let j = 0; j < C; j++) { const v = (i / R - 0.5) * PI, u = (j / C) * 2 * PI, k = pw(Math.cos(v), 0.42), nx = k * pw(Math.cos(u), 0.42), nz = k * pw(Math.sin(u), 0.42), ny = pw(Math.sin(v), 0.55); const x = (nx * w * (1 - taper * nz)) / 2, z = (nz * d) / 2; P.push(x, (ny * h) / 2 + (ny > 0 ? crown * (1 - nx * nx) * (1 - nz * nz) : 0), z); T.push(x * 4, z * 4 + ny * h * 2); }
  for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) { const a = i * C + j, q = i * C + ((j + 1) % C); I.push(a, a + C, q, q, a + C, q + C); } return mesh(P, T, I);
}
/** padded back that wraps round the sitter, with soft upright channels on the front; sitter looks to -z */
function wrapBack(R, A, H, T0, lean, ribs) {
  const N = ribs * 8, K = 12, P = [], T = [], I = [], W = N + 1; for (const s of [1, -1]) for (let i = 0; i <= K; i++) for (let j = 0; j <= N; j++) { const u = (j / N) * 2 - 1, v = i / K, a = u * A, y = H * v * (1 - 0.13 * u ** 4) + 0.03 * u * u, t = T0 * Math.sqrt(Math.max(0, 1 - Math.abs(u) ** 7)) * Math.sqrt(Math.max(0, 1 - Math.abs(2 * v - 1) ** 6)), soft = s > 0 ? 0.013 * Math.sqrt(Math.abs(Math.sin((ribs * PI * (u + 1)) / 2))) * (t / T0) : 0, r = R - s * (t + soft); P.push(Math.sin(a) * r, y, Math.cos(a) * r - R + lean * y); T.push(u * A * R * 4, y * 4); }
  const o = W * (K + 1); for (let i = 0; i < K; i++) for (let j = 0; j < N; j++) { const a = i * W + j; I.push(a, a + W, a + 1, a + 1, a + W, a + W + 1); I.push(o + a, o + a + 1, o + a + W, o + a + 1, o + a + W + 1, o + a + W); } return mesh(P, T, I);
}
/** dining chair: padded seat with piping, wrapped channel back, walnut legs with brass feet. Sitter looks to -z */
export function diningChair(b, M) {
  b.add(M.softHide, cushion(0.49, 0.1, 0.48, 0.02, 0.05), mat4(0, 0.452, 0)); b.box(M.walnut, 0.43, 0.045, 0.42, 0, 0.365, 0, 0.012);
  const rim = []; for (let i = 0; i < 28; i++) { const u = (i / 28) * 2 * PI; rim.push([pw(Math.cos(u), 0.42) * 0.246 * (1 - 0.05 * pw(Math.sin(u), 0.42)), 0.452, pw(Math.sin(u), 0.42) * 0.241]); } tube(b, M.piping, rim, 0.0038, 84, 6, true);
  b.add(M.softHide, wrapBack(0.31, 0.92, 0.43, 0.024, 0.15, 7), mat4(0, 0.505, 0.235));
  const top = []; for (let i = 0; i <= 14; i++) { const u = (i / 14) * 1.8 - 0.9, a = u * 0.92, y = 0.43 * (1 - 0.13 * u ** 4) + 0.03 * u * u; top.push([Math.sin(a) * 0.31, 0.505 + y - 0.004, 0.235 + Math.cos(a) * 0.31 - 0.31 + 0.15 * y]); } tube(b, M.brass, top, 0.0042, 40, 6);
  for (const s of two) {
    for (const [z0, z1] of [[-0.175, -0.205], [0.165, 0.225]]) { const p = [s * 0.185, 0.385, z0], q = [s * 0.208, 0, z1], m = p.map((v, i) => v + (q[i] - v) * 0.87); rod(b, M.walnut, m, p, 0.0125, 0.02); rod(b, M.brass, q, m, 0.0098, 0.0128); }
    rod(b, M.walnut, [s * 0.19, 0.2, -0.188], [s * 0.19, 0.2, 0.193], 0.0075);
  } rod(b, M.walnut, [-0.19, 0.2, 0], [0.19, 0.2, 0], 0.0075);
}
export function barStool(b, M, { h }) {
  b.add(M.softHide, cushion(0.39, 0.085, 0.36, 0.014), mat4(0, h - 0.045, 0)); turned(b, M.walnut, [[0, 0], [0.15, 0], [0.165, 0.012], [0.165, 0.02], [0, 0.02]], 0, h - 0.108, 0);
  inside(b, 0, 0, 0, 0, () => { b.add(M.softHide, wrapBack(0.2, 0.95, 0.17, 0.017, 0.12, 5), mat4(0, h - 0.005, 0.185)); }); for (const s of two) rod(b, M.brass, [s * 0.07, h - 0.1, 0.12], [s * 0.07, h + 0.07, 0.2], 0.006);
  b.cyl(M.brass, 0.024, 0.02, h - 0.13, 0, 0.025, 0, 20); turned(b, M.brass, [[0, 0], [0.19, 0], [0.195, 0.006], [0.185, 0.013], [0.06, 0.024], [0.03, 0.05], [0.026, 0.09]], 0, 0, 0, 40); b.add(M.brass, new THREE.TorusGeometry(0.135, 0.008, 8, 36), mat4(0, h * 0.36, 0, PI / 2)); for (const a of [0, 1.57, 3.14, 4.71]) rod(b, M.brass, [0, h * 0.36, 0], [Math.cos(a) * 0.135, h * 0.36, Math.sin(a) * 0.135], 0.005, 0.005, 8);
}
/** bowl of oranges, mangoes, apples and bananas */
export function fruitBowl(b, M, x, y, z, s = 1) {
  inside(b, x, y, z, 0.4, () => {
    b.m.multiply(mat4(0, 0, 0, 0, 0, 0, s, s, s)); turned(b, M.brass, [[0, 0], [0.06, 0], [0.065, 0.008], [0.055, 0.016], [0.1, 0.034], [0.15, 0.066], [0.172, 0.096], [0.176, 0.097], [0.156, 0.062], [0.1, 0.026], [0, 0.02]], 0, 0, 0, 44);
    const f = (m, X, Y, Z, r, sx = 1, sy = 1, rz = 0) => { b.add(m, new THREE.SphereGeometry(r, 20, 14), mat4(X, Y, Z, 0, X * 20, rz, sx, sy, 1)); rod(b, M.walnut, [X, Y + r * sy * 0.92, Z], [X + 0.004, Y + r * sy + 0.008, Z], 0.0018, 0.0014, 5); };
    f(M.orange, -0.075, 0.075, 0.03, 0.04); f(M.orange, 0.0, 0.07, 0.085, 0.039); f(M.orange, -0.03, 0.075, -0.075, 0.041); f(M.mango, 0.075, 0.078, 0.03, 0.036, 1.4, 0.95, 0.3); f(M.mango, 0.055, 0.08, -0.05, 0.036, 1.35, 0.95, -0.25); f(M.apple, 0.0, 0.112, 0.012, 0.038, 1, 0.9); f(M.orange, 0.005, 0.06, 0.0, 0.03);
    for (let k = 0; k < 3; k++) { const o = (k - 1) * 0.024, pts = []; for (let i = 0; i <= 8; i++) { const a = -0.95 + i * 0.235; pts.push(V(Math.sin(a) * 0.1 - 0.035, 0.225 - Math.cos(a) * 0.1, -0.03 + o * (1 + i * 0.12))); } const c = new THREE.CatmullRomCurve3(pts), g = new THREE.TubeGeometry(c, 14, 0.016, 8), p = g.attributes.position; for (let i = 0; i <= 14; i++) { const q = c.getPointAt(i / 14), e = 0.3 + 0.7 * Math.sin(PI * Math.min(1, Math.max(0, 0.07 + (i / 14) * 0.86))) ** 0.45; for (let j = 0; j <= 8; j++) { const n = i * 9 + j; p.setXYZ(n, q.x + (p.getX(n) - q.x) * e, q.y + (p.getY(n) - q.y) * e, q.z + (p.getZ(n) - q.z) * e); } } g.computeVertexNormals(); b.add(M.banana, g); }
  });
}
const plate = (b, M, x, y, z, r, m = M.china) => turned(b, m, [[0, 0.004], [r * 0.58, 0.004], [r * 0.62, 0], [r * 0.66, 0.004], [r * 0.98, 0.017], [r, 0.02], [r * 0.97, 0.021], [r * 0.68, 0.009], [r * 0.6, 0.007], [0, 0.007]], x, y, z, 40);
const tumbler = (b, M, x, y, z, m = M.glass) => turned(b, m, [[0, 0.004], [0.027, 0], [0.03, 0.004], [0.036, 0.11], [0.034, 0.11], [0.028, 0.012], [0, 0.012]], x, y, z, 24);
/** one place at the table: woven mat, two plates, folded napkin, spoon and fork, steel tumbler. Sitter at +z */
function place(b, M, X, y, Z, turn) {
  inside(b, X, y, Z, turn, () => {
    b.box(M.kora, 0.42, 0.003, 0.29, 0, 0, 0); plate(b, M, 0, 0.003, 0, 0.128); plate(b, M, 0, 0.017, 0, 0.09); b.box(M.napkin, 0.075, 0.007, 0.15, 0, 0.0275, 0, 0.003, 0, 0.25); b.box(M.napkin, 0.07, 0.006, 0.145, 0.004, 0.034, 0, 0.003, 0, 0.25); b.add(M.brass, new THREE.TorusGeometry(0.041, 0.003, 6, 28), mat4(0, 0.033, 0, 0, 0.25, 0, 1, 0.25, 1));
    b.box(M.brushed, 0.009, 0.0022, 0.13, 0.162, 0.004, 0.03, 0.001); b.add(M.brushed, new THREE.SphereGeometry(0.02, 14, 8), mat4(0.162, 0.006, -0.055, 0, 0, 0, 0.85, 0.2, 1.35)); b.box(M.brushed, 0.009, 0.0022, 0.13, -0.162, 0.004, 0.03, 0.001); b.box(M.brushed, 0.02, 0.0022, 0.02, -0.162, 0.004, -0.042, 0.001); for (let k = 0; k < 4; k++) b.box(M.brushed, 0.0026, 0.0022, 0.036, -0.1695 + k * 0.005, 0.004, -0.068);
    tumbler(b, M, 0.17, 0.003, -0.13, M.brushed);
  });
}
export function diningSet(b, M, { w, d, h }) {
  const td = d * 0.6; b.box(M.blackMarble, w, 0.022, td, 0, h - 0.022, 0, 0.005); b.box(M.walnut, w - 0.03, 0.028, td - 0.03, 0, h - 0.05, 0, 0.004); b.box(M.brass, w - 0.024, 0.005, td - 0.024, 0, h - 0.0265, 0);
  for (const s of two) { const x = s * w * 0.32; for (const e of two) { rod(b, M.black, [x - s * 0.06, 0.02, e * td * 0.36], [x + s * 0.02, h - 0.05, e * td * 0.2], 0.026, 0.024, 4); rod(b, M.brass, [x - s * 0.061, 0, e * td * 0.363], [x - s * 0.058, 0.03, e * td * 0.357], 0.029, 0.029, 4); } b.box(M.black, 0.045, 0.03, td * 0.5, x + s * 0.02, h - 0.08, 0, 0.004); } b.box(M.black, w * 0.66, 0.035, 0.035, 0, h - 0.085, 0, 0.004);
  for (const z of two) for (const x of two) { inside(b, x * w * 0.24, 0, z * (d / 2 - 0.2), z < 0 ? PI : 0, () => diningChair(b, M)); place(b, M, x * w * 0.24, h, z * (td / 2 - 0.165), z < 0 ? PI : 0); }
  fruitBowl(b, M, 0, h, 0, 0.92);
  for (const s of two) { const x = s * w * 0.4; if (s < 0) turned(b, M.glass, [[0, 0.003], [0.05, 0], [0.056, 0.01], [0.058, 0.08], [0.036, 0.17], [0.032, 0.2], [0.04, 0.225], [0.038, 0.225], [0.03, 0.2], [0.034, 0.17], [0.054, 0.08], [0.05, 0.012], [0, 0.01]], x, h, 0, 30); if (s > 0) { b.cyl(M.brass, 0.03, 0.034, 0.012, x, h, 0, 24); b.cyl(M.napkin, 0.022, 0.022, 0.09, x, h + 0.012, 0, 20); b.cyl(M.black, 0.001, 0.001, 0.01, x, h + 0.1, 0, 4); } }
}
// ---- kitchen
const jar = (b, M, x, y, z, r, H, fill) => { b.cyl(fill, r - 0.005, r - 0.005, H * 0.72, x, y + 0.005, z, 22); turned(b, M.glass, [[0, 0], [r, 0], [r, H * 0.92], [r * 0.9, H], [0, H]], x, y, z, 26); turned(b, M.walnut, [[0, 0], [r * 0.94, 0], [r * 0.96, 0.004], [r * 0.96, 0.02], [r * 0.9, 0.024], [0, 0.024]], x, y + H, z, 26); };
/** pressure cooker */
function cooker(b, M, x, y, z, ry) { inside(b, x, y, z, ry, () => { turned(b, M.brushed, [[0, 0], [0.098, 0], [0.106, 0.008], [0.106, 0.118], [0.112, 0.121], [0.112, 0.128], [0.105, 0.134], [0.07, 0.15], [0.025, 0.156], [0, 0.156]], 0, 0, 0, 40); for (const o of [0.1, 0.128]) b.box(M.black, 0.024, 0.019, 0.17, 0, o, 0.185, 0.008); b.box(M.black, 0.03, 0.02, 0.04, 0, 0.1, -0.125, 0.008); b.cyl(M.brushed, 0.007, 0.007, 0.018, 0, 0.154, 0, 12); b.cyl(M.black, 0.013, 0.011, 0.024, 0, 0.17, 0, 16); b.cyl(M.redEnamel, 0.006, 0.006, 0.01, 0.04, 0.15, 0.02, 10); }); }
function kadai(b, M, x, y, z) { inside(b, x, y, z, 0.5, () => { turned(b, M.iron, [[0, 0], [0.05, 0], [0.09, 0.018], [0.122, 0.05], [0.135, 0.078], [0.139, 0.079], [0.132, 0.074], [0.118, 0.05], [0.085, 0.022], [0, 0.008]], 0, 0, 0, 40); for (const s of two) tube(b, M.iron, [[s * 0.13, 0.07, -0.032], [s * 0.165, 0.086, -0.022], [s * 0.17, 0.088, 0], [s * 0.165, 0.086, 0.022], [s * 0.13, 0.07, 0.032]], 0.0055, 14, 7); rod(b, M.walnut, [0.02, 0.03, 0.01], [-0.14, 0.17, 0.13], 0.006, 0.008); }); }
export function gasHob(b, M, y) {
  b.box(M.obsidian, 0.76, 0.008, 0.46, 0, y, 0.03, 0.003); for (const s of two) b.box(M.brushed, 0.006, 0.0105, 0.462, s * 0.381, y, 0.03);
  const spots = [[-0.24, -0.005, 0.045], [0, -0.07, 0.034], [0.24, -0.005, 0.05]], t = y + 0.008;
  for (const [x, z, r] of spots) {
    turned(b, M.brushed, [[0, 0], [r * 1.75, 0], [r * 1.7, 0.003], [r * 1.2, 0.004], [0, 0.004]], x, t, z, 36); turned(b, M.brass, [[0, 0], [r, 0], [r, 0.012], [r * 0.9, 0.017], [r * 0.45, 0.017], [r * 0.4, 0.012], [0, 0.012]], x, t + 0.004, z, 32); for (let k = 0; k < 20; k++) { const a = (k / 20) * 2 * PI; b.box(M.black, 0.002, 0.005, 0.002, x + Math.cos(a) * r, t + 0.009, z + Math.sin(a) * r); }
    const R = 0.098, H = 0.034; b.add(M.iron, new THREE.TorusGeometry(R, 0.005, 6, 36), mat4(x, t + 0.012, z, PI / 2)); for (let k = 0; k < 4; k++) { const a = PI / 4 + (k * PI) / 2, c = Math.cos(a), s = Math.sin(a); rod(b, M.iron, [x + c * R, t, z + s * R], [x + c * R, t + H, z + s * R], 0.005, 0.005, 6); b.box(M.iron, 0.068, 0.008, 0.008, x + c * 0.066, t + H - 0.004, z + s * 0.066, 0.002, 0, -a); }
  }
  for (const x of [-0.12, 0, 0.12]) { turned(b, M.brushed, [[0, 0], [0.023, 0], [0.021, 0.006], [0.018, 0.024], [0.015, 0.027], [0, 0.027]], x, t, 0.205, 26); b.box(M.black, 0.003, 0.002, 0.014, x, t + 0.027, 0.197); }
  const top = t + 0.038; cooker(b, M, 0.24, top, -0.005, -0.25); kadai(b, M, -0.24, top, -0.005);
}
/** steel sink set into the stone, tap, soap, sponge. The stone round it is made here too. w counter width */
export const SINK = { x: 0.02, w: 0.58, d: 0.4, z: 0.03, deep: 0.17 };
export function sinkSet(b, M, y, w, d) {
  const { x, w: W, d: D, z, deep: H } = SINK, T = 0.045, l = x - W / 2 + w / 2, r = w / 2 - x - W / 2, bk = z - D / 2 + d / 2, f = d / 2 - z - D / 2;
  b.box(M.blackMarble, l, T, d, -w / 2 + l / 2, y - T, 0); b.box(M.blackMarble, r, T, d, w / 2 - r / 2, y - T, 0); b.box(M.blackMarble, W, T, bk, x, y - T, -d / 2 + bk / 2); b.box(M.blackMarble, W, T, f, x, y - T, d / 2 - f / 2);
  const m = M.brushed, e = 0.004, B = y - 0.02 - H; b.box(m, W + 0.02, e, D + 0.02, x, B, z); for (const s of two) { b.box(m, e, H + 0.012, D, x + s * (W / 2 + e / 2 - 0.006), B, z); b.box(m, W, H + 0.012, e, x, B, z + s * (D / 2 + e / 2 - 0.006)); }
  turned(b, M.steel, [[0, 0.002], [0.02, 0.002], [0.024, 0.005], [0.043, 0.006], [0.047, 0.003], [0.048, 0]], x, B + e, z - 0.03, 28); for (let k = 0; k < 8; k++) { const a = (k * PI) / 4; b.cyl(M.black, 0.0035, 0.0035, 0.001, x + Math.cos(a) * 0.013, B + e + 0.0025, z - 0.03 + Math.sin(a) * 0.013, 8); }
  const tz = z - D / 2 - 0.045; turned(b, m, [[0, 0], [0.027, 0], [0.027, 0.006], [0.02, 0.012], [0.019, 0.075], [0.016, 0.08], [0, 0.08]], x, y, tz, 26); tube(b, m, [[x, y + 0.07, tz], [x, y + 0.27, tz], [x, y + 0.36, tz + 0.045], [x, y + 0.375, tz + 0.1], [x, y + 0.34, tz + 0.16], [x, y + 0.275, tz + 0.172]], 0.0115, 40, 14); b.cyl(m, 0.0145, 0.0145, 0.045, x, y + 0.235, tz + 0.173, 18); rod(b, m, [x + 0.018, y + 0.05, tz], [x + 0.075, y + 0.085, tz + 0.012], 0.006, 0.0045);
  const sx = x + W / 2 - 0.03; turned(b, M.amber, [[0, 0], [0.03, 0], [0.032, 0.006], [0.032, 0.1], [0.022, 0.118], [0.012, 0.122], [0.012, 0.13], [0, 0.13]], sx, y, tz + 0.005, 26); b.box(M.china, 0.0645, 0.05, 0.001, sx, y + 0.03, tz + 0.0375); b.cyl(M.black, 0.013, 0.013, 0.014, sx, y + 0.13, tz + 0.005, 16); b.cyl(M.black, 0.004, 0.004, 0.025, sx, y + 0.144, tz + 0.005, 8); b.box(M.black, 0.012, 0.007, 0.05, sx, y + 0.166, tz + 0.02, 0.003);
  b.box(M.sponge, 0.085, 0.022, 0.055, sx - 0.09, y, tz + 0.01, 0.005, 0, 0.2); b.box(M.scrub, 0.085, 0.006, 0.055, sx - 0.09, y + 0.021, tz + 0.01, 0.002, 0, 0.2);
}
/** wire rack with plates and steel tumblers */
export function dishRack(b, M, x, y, z) {
  inside(b, x, y, z, 0, () => { const w = 0.3, d = 0.26; b.box(M.black, w + 0.03, 0.008, d + 0.03, 0, 0, 0, 0.003); for (const [Y, k] of [[0.022, 1], [0.1, 1.04]]) tube(b, M.brushed, [[-w / 2 * k, Y, -d / 2], [0, Y, -d / 2 * k], [w / 2 * k, Y, -d / 2], [w / 2 * k, Y, d / 2], [0, Y, d / 2 * k], [-w / 2 * k, Y, d / 2]], 0.003, 60, 6, true); for (let k = 0; k <= 10; k++) { const X = -w / 2 + (w * k) / 10; tube(b, M.brushed, [[X, 0.1, -d / 2], [X, 0.024, -d / 2 + 0.01], [X, 0.02, 0], [X, 0.024, d / 2 - 0.01], [X, 0.1, d / 2]], 0.0019, 12, 5); }
    for (let k = 0; k < 6; k++) turned(b, k % 3 === 2 ? M.brushed : M.china, [[0, 0.004], [0.06, 0.004], [0.066, 0], [0.1, 0.016], [0.103, 0.02], [0.068, 0.009], [0, 0.008]], -0.125 + k * 0.03, 0.128, -0.02, 32, 0, 0, -PI / 2 + 0.12); for (const zz of [-0.06, 0.03]) { inside(b, 0.098, 0.1355, zz, 0, () => { b.m.multiply(mat4(0, 0, 0, PI)); tumbler(b, M, 0, 0, 0, M.brushed); }); } });
}
export function microwave(b, M, x, y, z) {
  inside(b, x, y, z, 0, () => { for (const s of two) for (const e of two) b.cyl(M.black, 0.012, 0.012, 0.012, s * 0.2, 0, e * 0.13, 10); b.box(M.iron, 0.5, 0.275, 0.36, 0, 0.012, 0, 0.008); b.box(M.brushed, 0.498, 0.27, 0.014, 0, 0.0145, 0.181, 0.004); b.box(M.obsidian, 0.345, 0.226, 0.006, -0.064, 0.0365, 0.187, 0.003); b.box(M.black, 0.27, 0.15, 0.003, -0.064, 0.0745, 0.1895, 0.001); rod(b, M.brushed, [0.127, 0.045, 0.214], [0.127, 0.255, 0.214], 0.0075); for (const Y of [0.055, 0.245]) rod(b, M.brushed, [0.127, Y, 0.187], [0.127, Y, 0.214], 0.005);
    b.box(M.obsidian, 0.085, 0.235, 0.006, 0.193, 0.032, 0.187, 0.002); b.box(M.led, 0.05, 0.016, 0.002, 0.193, 0.235, 0.1905); for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) b.box(M.napkin, 0.014, 0.007, 0.001, 0.171 + c * 0.022, 0.19 - r * 0.02, 0.1905); turned(b, M.brushed, [[0, 0], [0.021, 0], [0.019, 0.016], [0, 0.017]], 0.193, 0.075, 0.189, 26, PI / 2); });
}
/** mixer grinder with steel jar */
export function mixie(b, M, x, y, z) {
  inside(b, x, y, z, -0.35, () => { b.box(M.china, 0.2, 0.135, 0.2, 0, 0.008, 0, 0.035); b.box(M.black, 0.17, 0.012, 0.17, 0, 0, 0, 0.004); b.box(M.redEnamel, 0.202, 0.012, 0.202, 0, 0.05, 0, 0.005); turned(b, M.black, [[0, 0], [0.022, 0], [0.02, 0.014], [0.008, 0.018], [0, 0.018]], 0, 0.095, 0.1, 22, PI / 2); turned(b, M.black, [[0, 0], [0.07, 0], [0.066, 0.022], [0.056, 0.026], [0, 0.026]], 0, 0.143, 0, 32); turned(b, M.brushed, [[0, 0], [0.05, 0], [0.054, 0.02], [0.072, 0.15], [0.074, 0.155], [0.072, 0.158], [0, 0.158]], 0, 0.169, 0, 36); turned(b, M.obsidian, [[0, 0], [0.076, 0], [0.076, 0.014], [0.05, 0.024], [0.022, 0.027], [0.022, 0.044], [0, 0.046]], 0, 0.325, 0, 32); tube(b, M.black, [[0.064, 0.31, 0], [0.108, 0.312, 0], [0.118, 0.27, 0], [0.11, 0.215, 0], [0.058, 0.2, 0]], 0.0095, 22, 8); });
}
export function kettle(b, M, x, y, z) {
  inside(b, x, y, z, 0.6, () => { b.cyl(M.black, 0.078, 0.076, 0.016, 0, 0, 0, 32); turned(b, M.brushed, [[0, 0], [0.072, 0], [0.077, 0.01], [0.074, 0.08], [0.058, 0.165], [0.054, 0.17], [0, 0.17]], 0, 0.017, 0, 40); turned(b, M.black, [[0, 0], [0.054, 0], [0.048, 0.01], [0.012, 0.016], [0.012, 0.03], [0, 0.033]], 0, 0.187, 0, 28); tube(b, M.black, [[0.05, 0.185, 0], [0.1, 0.196, 0], [0.116, 0.16, 0], [0.108, 0.085, 0], [0.074, 0.055, 0]], 0.0105, 24, 8); rod(b, M.brushed, [-0.052, 0.13, 0], [-0.096, 0.184, 0], 0.02, 0.012, 16); });
}
/** steel spice box with its seven cups, lid leaning behind */
export function spiceBox(b, M, x, y, z) {
  inside(b, x, y, z, 0, () => { turned(b, M.brushed, [[0, 0], [0.095, 0], [0.098, 0.004], [0.098, 0.052], [0.095, 0.052], [0.094, 0.006], [0, 0.006]], 0, 0, 0, 44); const F = [M.manjal, M.chilli, M.turmeric, M.coriander, M.mustard, M.napkin, M.leafHerb]; F.forEach((m, k) => { const a = k * (PI / 3), r = k === 6 ? 0 : 0.062, X = Math.cos(a) * r, Z = Math.sin(a) * r; turned(b, M.brushed, [[0, 0], [0.027, 0], [0.0285, 0.034], [0.0272, 0.034], [0.026, 0.003], [0, 0.003]], X, 0.007, Z, 22); turned(b, m, [[0, 0.009], [0.014, 0.006], [0.0268, 0]].reverse(), X, 0.03, Z, 20); }); });
}
export function oilAndSalt(b, M, x, y, z) { turned(b, M.oil, [[0, 0], [0.031, 0], [0.033, 0.006], [0.033, 0.15], [0.013, 0.2], [0.012, 0.235], [0, 0.235]], x, y, z, 26); b.cyl(M.walnut, 0.013, 0.014, 0.022, x, y + 0.235, z, 16); jar(b, M, x + 0.004, y, z + 0.1, 0.034, 0.085, M.china); }
export function utensils(b, M, x, y, z) {
  turned(b, M.china, [[0, 0], [0.047, 0], [0.052, 0.008], [0.055, 0.14], [0.052, 0.145], [0.047, 0.14], [0.044, 0.02], [0, 0.02]], x, y, z, 32); b.cyl(M.piping, 0.0555, 0.0555, 0.012, x, y + 0.1, z, 32);
  [[-0.02, -0.01, -0.16], [0.018, -0.02, 0.12], [0, 0.02, 0.02], [0.024, 0.014, 0.24]].forEach(([dx, dz, t], k) => { const e = [x + dx + Math.sin(t) * 0.27, y + 0.27 + (k % 2) * 0.03, z + dz - 0.01]; rod(b, k % 2 ? M.brushed : M.walnut, [x + dx * 0.4, y + 0.03, z + dz * 0.4], e, 0.0045, 0.0055, 8); b.add(k % 2 ? M.brushed : M.walnut, new THREE.SphereGeometry(0.03, 16, 10), mat4(e[0], e[1] + 0.025, e[2], 0, 0, -t, 0.8, 1.3, k === 1 ? 0.6 : 0.22)); });
}
export function boardAndKnife(b, M, x, y, z) { b.box(M.walnut, 0.34, 0.02, 0.22, x, y, z, 0.006); const t = y + 0.02; b.box(M.brushed, 0.17, 0.0016, 0.03, x - 0.03, t, z + 0.07, 0.0005); b.box(M.black, 0.1, 0.013, 0.02, x + 0.1, t, z + 0.067, 0.005); for (const [dx, dz, r] of [[-0.09, -0.04, 0.03], [-0.025, -0.055, 0.028]]) { b.add(M.tomato, new THREE.SphereGeometry(r, 20, 12), mat4(x + dx, t + r * 0.84, z + dz, 0, 0, 0, 1, 0.86, 1)); for (let k = 0; k < 5; k++) b.box(M.leafHerb, 0.013, 0.001, 0.004, x + dx + Math.cos(k * 1.257) * 0.007, t + r * 1.68, z + dz + Math.sin(k * 1.257) * 0.007, 0, 0, -k * 1.257); } for (let k = 0; k < 4; k++) b.add(M.tomato, new THREE.CylinderGeometry(0.027, 0.027, 0.005, 22), mat4(x + 0.045 + k * 0.021, t + 0.006 + k * 0.0035, z - 0.045, 0, 0, 0.35)); }
/** chimney over the hob: slanting black glass, steel filters below, touch panel; d is its depth, back at -d/2 */
export function chimney(b, M, d) {
  const s = new THREE.Shape(); [[0, 0], [0.44, 0], [0.45, 0.012], [0.45, 0.055], [0.29, 0.3], [0, 0.3]].forEach(([z, y], i) => (i ? s.lineTo(z, y) : s.moveTo(z, y))); const W = 0.84, g = new THREE.ExtrudeGeometry(s, { depth: W, bevelEnabled: false }); g.rotateY(-PI / 2); g.translate(W / 2, 0, 0); b.add(M.obsidian, g, mat4(0, 1.6, -d / 2));
  b.box(M.brushed, W + 0.004, 0.02, 0.006, 0, 1.612, -d / 2 + 0.451, 0.002); b.box(M.iron, 0.3, 0.86, 0.27, 0, 1.89, -d / 2 + 0.14, 0.003); for (const x of [-0.2, 0.2]) { b.box(M.brushed, 0.36, 0.006, 0.32, x, 1.594, -d / 2 + 0.22); for (let k = 0; k < 9; k++) b.box(M.iron, 0.33, 0.003, 0.012, x, 1.5915, -d / 2 + 0.09 + k * 0.032); }
  for (const x of two) b.cyl(M.lamp, 0.022, 0.022, 0.004, x * 0.37, 1.594, -d / 2 + 0.4, 18); for (let k = -2; k <= 2; k++) b.add(M.led, new THREE.CylinderGeometry(0.0045, 0.0045, 0.002, 12), mat4(k * 0.035, 1.69, -d / 2 + 0.428, PI / 2 - 0.579));
}
/** steel rail with hanging ladles on the splash wall. z is the wall face */
export function ladleRail(b, M, x0, x1, y, z) {
  rod(b, M.brushed, [x0, y, z + 0.04], [x1, y, z + 0.04], 0.006); for (const x of [x0 + 0.02, x1 - 0.02]) { rod(b, M.brushed, [x, y, z], [x, y, z + 0.04], 0.006); b.add(M.brushed, new THREE.CylinderGeometry(0.014, 0.014, 0.004, 18), mat4(x, y, z + 0.002, PI / 2)); }
  const n = 4; for (let k = 0; k < n; k++) { const x = x0 + ((x1 - x0) * (k + 0.8)) / (n + 0.6), L = 0.2 + (k % 2) * 0.03; tube(b, M.brushed, [[x, y - 0.03, z + 0.045], [x, y + 0.006, z + 0.05], [x, y + 0.008, z + 0.036], [x, y - 0.006, z + 0.032]], 0.0018, 12, 5); b.box(M.brushed, 0.012, L, 0.0025, x, y - 0.03 - L, z + 0.044, 0.001); const Y = y - 0.03 - L; if (k % 2) b.add(M.brushed, new THREE.SphereGeometry(0.036, 20, 10, 0, 2 * PI, PI / 2, PI / 2), mat4(x, Y + 0.012, z + 0.06)); else if (k === 0) b.box(M.brushed, 0.07, 0.085, 0.003, x, Y - 0.075, z + 0.044, 0.001); else b.add(M.brushed, new THREE.CylinderGeometry(0.047, 0.047, 0.003, 28), mat4(x, Y - 0.035, z + 0.045, PI / 2)); }
}
export function socket(b, M, x, y, z) { b.box(M.china, 0.13, 0.08, 0.008, x, y, z + 0.004, 0.003); for (const s of [-0.03]) for (const [dx, dy, r] of [[0, 0.055, 0.006], [-0.012, 0.03, 0.0045], [0.012, 0.03, 0.0045]]) b.add(M.black, new THREE.CylinderGeometry(r, r, 0.002, 12), mat4(x + s + dx, y + dy, z + 0.0085, PI / 2)); b.box(M.napkin, 0.022, 0.034, 0.004, x + 0.036, y + 0.023, z + 0.009, 0.001, 0.12); }
export { jar, rod, tube, turned };
