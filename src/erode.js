// Local pieces from around Erode: turmeric, Kangayam bull, brass lamp, uruli and kolam. All shapes are drawn here. Metres.
import * as THREE from 'three';
import { turmericPlant } from './plants.js';
const mat4 = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
const turned = (pts, seg = 36) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
const egg = (b, m, x, y, z, a, c, d, rx = 0, ry = 0, rz = 0) => b.add(m, new THREE.SphereGeometry(1, 20, 14), mat4(x, y, z, rx, ry, rz, a, c, d));
const rod = (b, m, p, q, r0, r1) => { const A = new THREE.Vector3(...p), B = new THREE.Vector3(...q), d = B.clone().sub(A), L = d.length(); b.add(m, new THREE.CylinderGeometry(r1, r0, L, 12), new THREE.Matrix4().compose(A.add(B).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1))); };

// one smooth skin through a row of rings; st: numbers per station, ring(v, angle) gives a point
function skin(b, m, st, ring, per = 6, seg = 28) {
  const N = (st.length - 1) * per, P = [], I = [], cr = (a, c, d, e, t) => 0.5 * (2 * c + (d - a) * t + (2 * a - 5 * c + 4 * d - e) * t * t + (3 * c - a - 3 * d + e) * t * t * t), at = (u) => { const k = Math.min(st.length - 2, Math.floor(u)), t = u - k, g = (q) => st[Math.max(0, Math.min(st.length - 1, q))]; return st[0].map((_, n) => cr(g(k - 1)[n], g(k)[n], g(k + 1)[n], g(k + 2)[n], t)); };
  for (let r = 0; r <= N; r++) { const v = at(r / per); for (let q = 0; q < seg; q++) P.push(...ring(v, (q / seg) * 2 * Math.PI)); }
  for (let r = 0; r < N; r++) for (let q = 0; q < seg; q++) { const a = r * seg + q, c = r * seg + ((q + 1) % seg); I.push(a, a + seg, c, c, a + seg, c + seg); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((P.length / 3) * 2).fill(0), 2)); g.setIndex(I); g.computeVertexNormals();
  // turn the skin outwards if it came out inside out
  const p = g.attributes.position, n = g.attributes.normal; let vol = 0; for (let k = 0; k < I.length; k += 3) { const [A, B, C] = [0, 1, 2].map((e) => new THREE.Vector3().fromBufferAttribute(p, I[k + e])); vol += A.dot(B.cross(C)); } if (vol < 0) { for (let k = 0; k < I.length; k += 3) [I[k], I[k + 1]] = [I[k + 1], I[k]]; g.setIndex(I); for (let k = 0; k < n.array.length; k++) n.array[k] *= -1; }
  b.add(m, g); return at;
}
/** Kangayam bull, standing, facing +x; about 0.36 long and 0.33 high with the horns */
export function bull(b, M, x, y, z) {
  const m = M.bronze, k = b.m.clone(); b.m.multiply(mat4(x, y, z, 0, 0, 0, 1.2, 1.2, 1.2)); b.box(M.white, 0.38, 0.022, 0.13, 0.02, 0, 0, 0.004); b.m.multiply(mat4(0, 0.022, 0));
  // x, y, height above, depth below, half width, tilt: from the tail over the hump to the muzzle
  const body = [[-0.15, 0.166, 0.003, 0.003, 0.003, 0], [-0.143, 0.16, 0.026, 0.034, 0.022, 0], [-0.11, 0.152, 0.044, 0.05, 0.039, 0], [-0.06, 0.149, 0.04, 0.043, 0.041, 0], [-0.005, 0.147, 0.042, 0.049, 0.044, 0], [0.032, 0.149, 0.062, 0.056, 0.044, 0], [0.054, 0.152, 0.088, 0.06, 0.041, 0.05], [0.078, 0.16, 0.06, 0.066, 0.036, 0.25], [0.104, 0.178, 0.036, 0.06, 0.028, 0.5], [0.131, 0.201, 0.028, 0.036, 0.022, 0.45], [0.151, 0.21, 0.024, 0.026, 0.021, -0.15], [0.172, 0.198, 0.021, 0.021, 0.0175, -0.6], [0.192, 0.182, 0.014, 0.015, 0.0125, -0.7], [0.205, 0.1715, 0.0125, 0.0125, 0.0115, -0.7], [0.212, 0.1655, 0.002, 0.002, 0.002, -0.7]];
  const ring = (v, a) => { const c = Math.cos(a), up = c > 0 ? v[2] : v[3], thin = c > 0 ? 1 - c * Math.max(0, Math.min(0.5, (v[2] - 0.045) * 12)) : 1 + c * Math.max(0, Math.min(0.55, (v[5] > 0.2 ? v[3] - 0.034 : 0) * 18)), d = c * up; return [v[0] - Math.sin(v[5]) * d, v[1] + Math.cos(v[5]) * d, Math.sin(a) * v[4] * thin]; };
  const at = skin(b, m, body, ring);
  const leg = (st, s) => skin(b, m, st, ([lx, ly, rx, rz, dz], a) => [lx + Math.cos(a) * rx, ly, s * dz + Math.sin(a) * rz], 5, 16);
  for (const s of [-1, 1]) {
    leg([[0.062, 0.165, 0.012, 0.004, 0.026], [0.064, 0.14, 0.025, 0.015, 0.026], [0.068, 0.105, 0.0185, 0.0135, 0.026], [0.07, 0.07, 0.0115, 0.0105, 0.025], [0.069, 0.04, 0.0075, 0.0072, 0.025], [0.07, 0.016, 0.0088, 0.0082, 0.025], [0.073, 0, 0.0125, 0.0108, 0.025]], s);
    leg([[-0.105, 0.18, 0.016, 0.004, 0.022], [-0.107, 0.15, 0.035, 0.018, 0.024], [-0.103, 0.112, 0.027, 0.0165, 0.026], [-0.114, 0.074, 0.0135, 0.0105, 0.025], [-0.115, 0.045, 0.008, 0.0075, 0.025], [-0.108, 0.016, 0.0088, 0.0082, 0.025], [-0.104, 0, 0.0125, 0.0108, 0.025]], s);
    egg(b, m, 0.14, 0.216, s * 0.034, 0.0075, 0.0055, 0.019, s * 0.35, s * 0.3);
    const horn = new THREE.CatmullRomCurve3([[0.151, 0.222, 0.012], [0.151, 0.243, 0.03], [0.143, 0.27, 0.042], [0.127, 0.296, 0.039], [0.108, 0.314, 0.024], [0.098, 0.321, 0.012]].map(([a, c, d]) => new THREE.Vector3(a, c, s * d))), H = 20; for (let q = 0; q < H; q++) { const A = horn.getPoint(q / H), B = horn.getPoint((q + 1.08) / (H + 0.08)); rod(b, m, A.toArray(), B.toArray(), 0.0082 * (1 - (q / H) * 0.82), 0.0082 * (1 - ((q + 1) / H) * 0.82)); }
  }
  const tail = new THREE.CatmullRomCurve3([[-0.144, 0.178, 0], [-0.158, 0.155, 0], [-0.16, 0.11, 0.003], [-0.155, 0.065, 0.004]].map((v) => new THREE.Vector3(...v))); b.add(m, new THREE.TubeGeometry(tail, 20, 0.0042, 8)); egg(b, m, -0.154, 0.05, 0.004, 0.0068, 0.02, 0.0068);
  const v = at(7.75); for (let q = 0; q < 30; q++) { const a = (q / 30) * 6.283, P = ring([v[0], v[1], v[2] + 0.002, v[3] + 0.002, v[4] + 0.002, v[5]], a); b.ball(M.brass, q === 15 ? 0.008 : 0.0036, ...P); } // bell string
  b.m.copy(k);
}
/** two jars of turmeric powder and a brass bowl of dried turmeric fingers on a wooden tray */
export function turmericTray(b, M, x, y, z) {
  b.box(M.wood, 0.56, 0.018, 0.27, x, y, z, 0.006); for (const s of [-1, 1]) b.box(M.brass, 0.012, 0.03, 0.14, x + s * 0.28, y + 0.008, z, 0.004);
  for (const [dx, h, r] of [[-0.19, 0.2, 0.052], [-0.065, 0.15, 0.048]]) { b.cyl(M.turmeric, r - 0.006, r - 0.006, h * 0.68, x + dx, y + 0.024, z - 0.02, 28); b.cyl(M.glass, r, r, h, x + dx, y + 0.018, z - 0.02, 32); b.cyl(M.wood, r + 0.004, r + 0.004, 0.024, x + dx, y + 0.018 + h, z - 0.02, 28); b.ball(M.brass, 0.009, x + dx, y + 0.05 + h, z - 0.02); }
  b.add(M.brass, turned([[0, 0], [0.05, 0], [0.055, 0.008], [0.085, 0.03], [0.1, 0.056], [0.104, 0.058], [0.098, 0.05], [0.08, 0.034], [0, 0.026]]), mat4(x + 0.135, y + 0.018, z));
  for (let i = 0; i < 22; i++) { const a = i * 2.4, r = 0.066 * Math.sqrt((i % 11) / 11), L = 0.028 + (i % 4) * 0.006; b.add(i % 5 ? M.manjal : M.turmeric, new THREE.CapsuleGeometry(0.0085 + (i % 3) * 0.0012, L, 4, 9), mat4(x + 0.135 + Math.cos(a) * r, y + 0.068 + (i > 10 ? 0.017 : 0) - r * 0.12, z + Math.sin(a) * r, Math.PI / 2 + ((i % 3) - 1) * 0.25, 0, i * 1.3)); }
}
/** brass kuthuvilakku with five wicks; a fresh turmeric plant is tied to it when asked */
export function vilakku(b, M, { opt }) {
  b.add(M.brass, turned([[0, 0], [0.15, 0], [0.152, 0.012], [0.135, 0.022], [0.12, 0.05], [0.07, 0.078], [0.034, 0.095], [0.022, 0.13], [0.034, 0.15], [0.034, 0.158], [0.018, 0.176], [0.015, 0.29], [0.03, 0.31], [0.03, 0.322], [0.015, 0.342], [0.014, 0.47], [0.028, 0.49], [0.028, 0.5], [0.016, 0.52], [0.03, 0.55], [0.1, 0.565], [0.118, 0.592], [0.112, 0.59], [0.09, 0.574], [0.02, 0.572], [0.013, 0.6], [0.024, 0.625], [0.012, 0.645], [0.018, 0.668], [0.006, 0.7], [0, 0.735]], 40));
  for (let i = 0; i < 5; i++) { const a = (i * 2 * Math.PI) / 5 + Math.PI / 2; b.add(M.brass, new THREE.ConeGeometry(0.016, 0.045, 12), mat4(Math.cos(a) * 0.12, 0.586, Math.sin(a) * 0.12, Math.sin(a) * 1.45, 0, -Math.cos(a) * 1.45)); b.ball(M.flame, 0.009, Math.cos(a) * 0.122, 0.611, Math.sin(a) * 0.122, 1, 1.9, 1); }
  for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.283; b.ball(i % 4 ? M.flower : M.white, 0.013, Math.cos(a) * 0.032, 0.5 + Math.sin(a * 2) * 0.004, Math.sin(a) * 0.032); } // flower string
  if (opt !== 'manjal') return;
  turmericPlant(b, M, 0.045, 0.13, 0.045);
  for (let i = 0; i < 9; i++) { const a = i * 2.4; b.add(M.turmeric, new THREE.CapsuleGeometry(0.0115, 0.035, 4, 10), mat4(0.045 + Math.cos(a) * 0.022, 0.135 - (i % 3) * 0.013, 0.045 + Math.sin(a) * 0.022, Math.sin(a) * 0.8, 0, -Math.cos(a) * 0.8)); }
  b.add(M.turmeric, new THREE.TorusGeometry(0.036, 0.005, 6, 24), mat4(0.028, 0.27, 0.028, Math.PI / 2));
}
/** wide brass uruli with water, floating flowers and leaves on a low wooden stand */
export function uruli(b, M, { h }) {
  b.cyl(M.dark, 0.17, 0.17, 0.05, 0, 0, 0, 32); const y = 0.05; b.add(M.brass, turned([[0, 0], [0.13, 0], [0.19, 0.03], [0.225, 0.08], [0.232, 0.13], [0.25, 0.136], [0.25, 0.144], [0.222, 0.143], [0.214, 0.085], [0.18, 0.042], [0, 0.03]], 48), mat4(0, y, 0));
  for (const s of [-1, 1]) b.add(M.brass, new THREE.TorusGeometry(0.03, 0.007, 8, 20), mat4(s * 0.245, y + 0.16, 0, 0, Math.PI / 2)); b.cyl(M.carGlass, 0.217, 0.217, 0.006, 0, y + 0.108, 0, 44);
  const red = M.fabric('#a8262b'), top = y + 0.12; for (let i = 0; i < 7; i++) { const a = i ? (i * Math.PI) / 3 : 0, r = i ? 0.125 : 0, X = Math.cos(a) * r, Z = Math.sin(a) * r, c = i ? (i % 2 ? M.flower : red) : M.white; for (let k = 0; k < 9; k++) { const e = k * 2.4, q = 0.026 * Math.sqrt(k / 9); b.ball(c, 0.0135, X + Math.cos(e) * q, top + 0.012 - q * 0.25, Z + Math.sin(e) * q); } }
  for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.283; b.add(M.leaf, new THREE.SphereGeometry(0.5, 8, 5), mat4(Math.cos(a) * 0.187, top - 0.002, Math.sin(a) * 0.187, 0, -a, 0.2, 0.05, 0.006, 0.024)); } void h;
}
/** white looped kolam on a round of red ochre (kaavi), so it shows on the pale floor */
export function kolam(b, M, x, y, z, R) {
  const line = (f, n, w) => { const p = [], P = []; for (let i = 0; i <= n; i++) P.push(f((i / n) * Math.PI * 2)); for (let i = 0; i < n; i++) { const A = P[i], B = P[i + 1], at = (k) => { const a = P[(k - 1 + n) % n], c = P[(k + 1) % n], dx = c[0] - a[0], dz = c[1] - a[1], l = Math.hypot(dx, dz) || 1; return [(-dz / l) * w, (dx / l) * w]; }, u = at(i), v = at((i + 1) % n), h = 0.0045; p.push(A[0] + u[0], h, A[1] + u[1], B[0] + v[0], h, B[1] + v[1], A[0] - u[0], h, A[1] - u[1], B[0] + v[0], h, B[1] + v[1], B[0] - v[0], h, B[1] - v[1], A[0] - u[0], h, A[1] - u[1]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(p.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((p.length / 3) * 2).fill(0), 2)); b.add(M.kolam, g, mat4(x, y, z)); };
  const polar = (f) => (t) => { const r = f(t) * R; return [Math.cos(t) * r, Math.sin(t) * r]; }, w = Math.max(0.0045, R * 0.0125);
  b.cyl(M.kaavi, R * 1.08, R * 1.08, 0.003, x, y, z, 64);
  line(polar(() => 1.02), 96, w * 0.8); for (const s of [1, -1]) { line(polar((t) => 0.74 + s * 0.2 * Math.cos(8 * t)), 320, w); line(polar((t) => 0.38 + s * 0.15 * Math.cos(4 * t)), 200, w); }
  const dot = (r, a, q) => b.cyl(M.kolam, q, q, 0.0045, x + Math.cos(a) * r * R, y + 0.0005, z + Math.sin(a) * r * R, 12); dot(0, 0, w * 2); for (let k = 0; k < 16; k++) dot(0.74, ((k + 0.5) * Math.PI) / 8 - Math.PI / 16, w * 1.5); for (let k = 0; k < 8; k++) dot(0.38, (k * Math.PI) / 4, w * 1.4);
}
