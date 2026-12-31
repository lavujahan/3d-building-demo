import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Batch } from './batch.js';
import { framed } from './loom.js';
import { roofGear } from './roof.js';
import { parts, hanging, tray } from './parts.js';
import { furniture, kolams, pictures, angle, roofPlaces } from './rooms.js';
import { kolam } from './erode.js';
import { marigold } from './plants.js';
import { cuttable, cutDepth } from './materials.js';
import { B, H, FT, sheet, toX, toZ } from './units.js';
import { floorsBoxes, roofBoxes, rooms, roomAt, isOut, openings, rails, slopes, compoundBoxes, gate, beds, car, shed, FRAME } from './structure.js';

const NONE = [-999, -999, -999, -999, 0, 0];
const AX = [ // normal, corner order seen from outside
  { n: [1, 0, 0], q: (b) => [[b.x1, b.y0, b.z1], [b.x1, b.y0, b.z0], [b.x1, b.y1, b.z0], [b.x1, b.y1, b.z1]], uv: (p) => [-p[2], p[1]] },
  { n: [-1, 0, 0], q: (b) => [[b.x0, b.y0, b.z0], [b.x0, b.y0, b.z1], [b.x0, b.y1, b.z1], [b.x0, b.y1, b.z0]], uv: (p) => [p[2], p[1]] },
  { n: [0, 0, 1], q: (b) => [[b.x0, b.y0, b.z1], [b.x1, b.y0, b.z1], [b.x1, b.y1, b.z1], [b.x0, b.y1, b.z1]], uv: (p) => [p[0], p[1]] },
  { n: [0, 0, -1], q: (b) => [[b.x1, b.y0, b.z0], [b.x0, b.y0, b.z0], [b.x0, b.y1, b.z0], [b.x1, b.y1, b.z0]], uv: (p) => [-p[0], p[1]] },
  { n: [0, 1, 0], q: (b) => [[b.x0, b.y1, b.z1], [b.x1, b.y1, b.z1], [b.x1, b.y1, b.z0], [b.x0, b.y1, b.z0]], uv: (p) => [p[0], -p[2]] },
  { n: [0, -1, 0], q: (b) => [[b.x0, b.y0, b.z0], [b.x1, b.y0, b.z0], [b.x1, b.y0, b.z1], [b.x0, b.y0, b.z1]], uv: (p) => [p[0], p[2]] },
];
class Faces {
  constructor() { this.map = new Map(); }
  quad(mat, side, b, room = NONE) {
    if (!this.map.has(mat)) this.map.set(mat, { p: [], n: [], u: [], r: [], y: [] });
    const o = this.map.get(mat), q = side.q(b);
    for (const i of [0, 1, 2, 0, 2, 3]) { o.p.push(...q[i]); o.n.push(...side.n); o.u.push(...side.uv(q[i])); o.r.push(...room.slice(0, 4)); o.y.push(room[4], room[5]); }
  }
  build(group) {
    for (const [mat, o] of this.map) {
      const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.Float32BufferAttribute(a, n);
      g.setAttribute('position', f(o.p, 3)); g.setAttribute('normal', f(o.n, 3)); g.setAttribute('uv', f(o.u, 2)); g.setAttribute('aRoom', f(o.r, 4)); g.setAttribute('aRoomY', f(o.y, 2));
      const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; group.add(m);
    }
  }
}
const shade = (r) => r.shade;
const paintOf = (M, r) => (r.type === 'toilet' ? M.bathWall : r.type === 'bed' ? (r.floor ? (r.id === 'f-bed1' ? M.paintWarm : M.paintCool) : (r.id === 'g-bed1' ? M.paintCool : M.paintWarm)) : r.type === 'pooja' ? M.paintWarm : M.paint);
const floorOf = (M, r) => (r.type === 'toilet' ? M.bathFloor : r.id === 'f-terrace' ? M.paving : M.floor);
const frontZ = sheet(35, 0)[1];

function structure(boxes, i, M, group) {
  const F = new Faces();
  for (const b of boxes) for (const s of AX) {
    const c = [(b.x0 + b.x1) / 2 + s.n[0] * ((b.x1 - b.x0) / 2 + 0.06), (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2 + s.n[2] * ((b.z1 - b.z0) / 2 + 0.06)];
    let mat = M.ext, room = NONE;
    if (b.kind === 'plinth' || b.kind === 'slab') { mat = s.n[1] === 1 ? (i === 2 ? M.trim : M.step) : s.n[1] ? M.ext : M.trim; const v = i === 1 && !s.n[1] && roomAt(1, c[0], c[2]); if (v && v.type === 'void') { mat = M.paint; room = shade(v); } }
    else if (b.kind === 'step') mat = s.n[1] === -1 ? M.ext : M.step;
    else if (b.kind === 'parapet') mat = s.n[1] ? M.trim : M.ext;
    else if (b.kind === 'fin') mat = b.dark ? M.black : M.ext;
    else if (s.n[1] === 1) mat = Math.abs(b.y1 - rooms[i][0].y1) < 0.02 ? M.trim : M.granite;
    else if (s.n[1] === 0) {
      const r = roomAt(i, c[0], c[2]);
      if (!isOut(r)) { mat = paintOf(M, r); room = shade(r); }
    }
    F.quad(mat, s, b, room);
  }
  // room floors and ceilings
  if (i < 2) for (const r of rooms[i]) {
    for (const q of [r]) {
      if (r.type !== 'void') F.quad(floorOf(M, r), AX[4], { ...q, y1: r.y0 + 0.004 }, shade(r));
      if (!['open', 'double'].includes(r.type)) F.quad(M.ceil, AX[5], { ...q, y0: r.y1 - 0.004 }, shade(r));
    }
  }
  F.build(group);
}

function openingsOn(i, M, b) {
  for (const o of openings) if (o.floor === i && o.k !== 'gap') {
    const L = o.b - o.a, mid = (o.a + o.b) / 2, t = (o.t0 + o.t1) / 2, T = o.t1 - o.t0, h = o.y1 - o.y0, z = o.axis === 'z';
    b.m.compose(new THREE.Vector3(z ? t : mid, o.y0, z ? mid : t), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), z ? -Math.PI / 2 : 0), new THREE.Vector3(1, 1, 1));
    // local x runs along the wall (towards +z for z walls), local z across it (towards -x for z walls)
    const at = (d) => (z ? roomAt(i, d < 0 ? o.t1 + 0.1 : o.t0 - 0.1, mid) : roomAt(i, mid, d < 0 ? o.t0 - 0.1 : o.t1 + 0.1));
    const outward = [-1, 1].find((d) => { const r = at(d); return isOut(r); });
    const f = 0.05;
    if (o.k === 'window') {
      const dz = (outward || 1) * (T / 2 - 0.07);
      for (const s of [-1, 1]) b.box(M.frame, f, h, 0.06, s * (L / 2 - f / 2), 0, dz);
      b.box(M.frame, L, f, 0.06, 0, 0, dz); b.box(M.frame, L, f, 0.06, 0, h - f, dz); b.box(M.frame, 0.04, h, 0.05, 0, 0, dz);
      b.box(M.glass, L - 0.08, h - 0.08, 0.008, 0, 0.04, dz);
      for (let k = 1; k < 8; k++) b.box(M.frame, 0.01, h, 0.01, -L / 2 + (L * k) / 8, 0, dz - (outward || 1) * 0.07);
      for (const k of [0.33, 0.66]) b.box(M.frame, L, 0.012, 0.012, 0, h * k, dz - (outward || 1) * 0.07);
      const roadFace = z === false && o.t1 > frontZ - 0.02;
      if (outward) b.box(M.granite, L + (roadFace ? 0 : 0.1), 0.03, 0.1, 0, -0.03, outward * (T / 2 - (roadFace ? 0.05 : 0.0)));
      const room = at(-(outward || 1)); if (outward && room && ['hall', 'bed'].includes(room.type)) { const bz = -outward * (T / 2 + 0.025); b.box(M.wood, L + 0.16, 0.07, 0.05, 0, h + 0.02, bz); b.box(M.linen, L + 0.1, h * 0.3, 0.014, 0, h * 0.72, bz); for (const k of [0.1, 0.2]) b.box(M.linen, L + 0.1, 0.02, 0.026, 0, h * (0.72 + k), bz, 0.008); b.box(M.brass, L + 0.1, 0.014, 0.022, 0, h * 0.715, bz); }
      const under = false;
      if (outward && !roadFace && !under) b.box(M.trim, L + 0.3, 0.07, 0.38, 0, h + 0.05, outward * (T / 2 + 0.19));
    } else {
      const fr = Math.min(T, 0.11);
      for (const s of [-1, 1]) b.box(M.dark, 0.05, h, fr, s * (L / 2 - 0.025), 0, 0);
      b.box(M.dark, L, 0.05, fr, 0, h - 0.05, 0);
      const lw = L - 0.1, hs = o.hinge === 'a' ? -1 : 1, sw = z ? -o.swing[0] : o.swing[1]; // leaf stands open as drawn
      const x = hs * (L / 2 - 0.075), zz = sw * (T / 2 + lw / 2 - 0.03);
      const main = outward !== undefined, mat = main ? M.wood : M.dark;
      b.box(mat, 0.04, h - 0.07, lw, x, 0.01, zz, 0.004);
      for (const k of [0.08, 0.55]) b.box(main ? M.dark : M.wood, 0.048, h * 0.34, lw * 0.7, x, h * k, zz, 0.004);
      b.cyl(M.brass, 0.012, 0.012, 0.13, x - hs * 0.045, 0.95, zz + sw * (lw / 2 - 0.08), 8);
      if (outward && i === 1 && !roomAt(1, z ? t : mid, z ? mid : t)) b.box(M.trim, L + 0.3, 0.07, 0.42, 0, h + 0.05, outward * (T / 2 + 0.21));
    }
  }
  b.m.identity();
}
// surfaces and lights on the front wall and balcony frame, floor by floor
function frontage(i, M, b) {
  const X = (q) => sheet(0, q)[0], Z = (p) => sheet(p, 0)[1], f = H.first, u = FRAME.under;
  const panel = (mat, q0, q1, y0, y1, t = 0.03) => b.box(mat, X(q1) - X(q0), y1 - y0, t, (X(q0) + X(q1)) / 2, y0, frontZ + t / 2);
  const spot = (p, q, y) => { b.cyl(M.frame, 0.075, 0.075, 0.02, X(q), y - 0.02, Z(p), 20); b.cyl(M.lamp, 0.055, 0.055, 0.012, X(q), y - 0.03, Z(p), 20); };
  const light = (q, y0, y1) => b.box(M.led, 0.035, y1 - y0, 0.02, X(q), y0, frontZ + 0.03);
  const soffit = (p0, p1, q0, q1, y) => { b.box(M.timber, X(q1) - X(q0), 0.025, Z(p1) - Z(p0), (X(q0) + X(q1)) / 2, y - 0.026, (Z(p0) + Z(p1)) / 2); b.box(M.led, X(q1) - X(q0), 0.016, 0.035, (X(q0) + X(q1)) / 2, y - 0.044, Z(p0) + 0.05); };
  const RIGHT = [17.5, 27.6];
  if (i === 0) {
    panel(M.charcoal, ...RIGHT, H.ground + 0.12, f - H.slab - 0.1); light(17.25, H.ground + 0.12, f - H.slab - 0.1);
    panel(M.timber, 8.9, 11.25, H.ground, H.ground + H.head + 0.3); light(8.8, H.ground, H.ground + H.head + 0.3);
    soffit(35.2, 39.9, 0.15, 15.9, f - H.slab); for (const q of [2.5, 13.2]) for (const p of [36.6, 39]) spot(p, q, f - H.slab - 0.026);
  }
  if (i === 1) {
    panel(M.charcoal, ...RIGHT, f + 0.08, H.roof - H.slab - 0.1); light(17.25, f + 0.08, H.roof - H.slab - 0.1);
    panel(M.charcoal, 0.05, 2.5, f, u); light(2.65, f, u);
    panel(M.timber, 2.8, 9.1, f, f + 2.9 * FT); panel(M.timber, 2.8, 9.1, f + H.head + 0.03, u); panel(M.timber, 9.1, 11.3, f, u);
    // the frame leans forward to meet the canopy
    const s = new THREE.Shape(); [[0, 0], [Z(FRAME.out) - Z(FRAME.p), u - f + 0.12 + H.slab], [0, u - f + 0.12 + H.slab]].forEach(([z, y], k) => (k ? s.lineTo(z, y) : s.moveTo(z, y)));
    for (const [q0, q1] of [[FRAME.q0, 0], [10.2, FRAME.q1]]) { const g = new THREE.ExtrudeGeometry(s, { depth: X(q1) - X(q0), bevelEnabled: false }); g.rotateY(-Math.PI / 2); g.translate(X(q1), f - H.slab - 0.12, Z(FRAME.p)); b.add(M.ext, g); }
  }
  if (i === 2) {
    panel(M.charcoal, ...RIGHT, H.roof + 0.06, H.roof + H.parapet - 0.12);
    soffit(35.15, 42.1, 0.05, 10.15, u); for (const q of [1.8, 5.1, 8.4]) for (const p of [37, 40.2]) spot(p, q, u - 0.026);
  }
}
function glassRail(b, M, a, c, y) { // clear panels between slim posts, steel handrail
  const [xa, za] = sheet(...a), [xb, zb] = sheet(...c), L = Math.hypot(xb - xa, zb - za), ang = -Math.atan2(zb - za, xb - xa), at = (t) => [xa + (xb - xa) * t, za + (zb - za) * t], n = Math.max(1, Math.round(L / 1.25));
  const [X, Z] = at(0.5); b.box(M.steel, L, 0.045, 0.05, X, y + 1.02, Z, 0, 0, ang); b.box(M.frame, L, 0.06, 0.05, X, y, Z, 0, 0, ang);
  for (let i = 0; i <= n; i++) b.box(M.steel, 0.03, 1.03, 0.03, at(i / n)[0], y, at(i / n)[1], 0, 0, ang);
  for (let i = 0; i < n; i++) { const [x, z] = at((i + 0.5) / n); b.box(M.glass, L / n - 0.05, 0.92, 0.012, x, y + 0.07, z, 0, 0, ang); }
}
function rail(b, M, a, c, y) {
  const [xa, za] = sheet(...a), [xb, zb] = sheet(...c), L = Math.hypot(xb - xa, zb - za), ang = -Math.atan2(zb - za, xb - xa), X = (xa + xb) / 2, Z = (za + zb) / 2;
  b.box(M.steel, L, 0.045, 0.045, X, y + 1.02, Z, 0, 0, ang);
  for (const k of [0.15, 0.37, 0.59, 0.81]) b.box(M.steel, L, 0.016, 0.016, X, y + k, Z, 0, 0, ang);
  const n = Math.max(1, Math.round(L / 1.1)); for (let i = 0; i <= n; i++) b.box(M.frame, 0.035, 1.03, 0.035, xa + ((xb - xa) * i) / n, y, za + ((zb - za) * i) / n);
}
const contactGeo = () => { const g = new THREE.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); return g; };

// a separate copy of the surfaces for each floor, so one floor can fade on its own
function surfaceSet(base) {
  const cache = new Map();
  const copy = (m) => { if (!cache.has(m)) { const c = m.clone(); c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; cuttable(c); c.userData = { ...m.userData, see: m.transparent, op: m.opacity }; cache.set(m, c); } return cache.get(m); };
  return { all: cache, set: new Proxy({}, { get: (_, k) => (k === 'fabric' || k === 'weave' ? (...c) => copy(base[k](...c)) : copy(base[k])) }) };
}

function slope(b, M, s) { // handrail along a flight
  const [xa, z] = sheet(...s.a), [xb] = sheet(...s.b), dx = xb - xa, dy = s.y1 - s.y0, L = Math.hypot(dx, dy), a = Math.atan2(dy, dx), X = (xa + xb) / 2, Y = (s.y0 + s.y1) / 2;
  if (s.f) { // outside flight: glass like the balcony
    const sh = new THREE.Shape(); [[xa, s.y0 + 0.08], [xb, s.y1 + 0.08], [xb, s.y1 + 0.98], [xa, s.y0 + 0.98]].forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)));
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: false }); g.translate(0, 0, z - 0.006); b.add(M.glass, g); b.box(M.steel, L, 0.045, 0.05, X, Y + 1, z, 0, 0, 0, a);
    for (let k = 0; k <= 3; k++) b.box(M.steel, 0.03, 1.02, 0.03, xa + (dx * k) / 3, s.y0 + (dy * k) / 3, z); return;
  }
  b.box(M.steel, L, 0.045, 0.045, X, Y + 1, z, 0, 0, 0, a); for (const k of [0.25, 0.5, 0.75]) b.box(M.steel, L, 0.016, 0.016, X, Y + k, z, 0, 0, 0, a);
  for (let k = 0; k <= 5; k++) b.box(M.frame, 0.035, 1.02, 0.035, xa + (dx * k) / 5, s.y0 + (dy * k) / 5, z);
}
function chandelier(b, M, x, top, z) { // long cluster of glass drops for the double-height space
  b.cyl(M.brass, 0.42, 0.42, 0.04, x, top - 0.04, z, 40);
  for (let k = 0; k < 70; k++) { const a = k * 2.39996, r = 0.38 * Math.sqrt((k + 0.5) / 70), L = 0.7 + 1.5 * (0.5 + 0.5 * Math.cos(a * 0.5 + r * 6)) + (k % 4) * 0.09, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r; b.cyl(M.steel, 0.0018, 0.0018, L, X, top - 0.04 - L, Z, 4); b.add(M.crystal, new THREE.IcosahedronGeometry(k % 6 ? 0.026 : 0.045, 1), new THREE.Matrix4().makeTranslation(X, top - 0.04 - L, Z)); }
}
export function buildModel(base) {
  const groups = [new THREE.Group(), new THREE.Group(), new THREE.Group()], sets = groups.map(() => surfaceSet(base));
  const all = [floorsBoxes[0], floorsBoxes[1], roofBoxes];
  groups.forEach((g, i) => structure(all[i], i, sets[i].set, g));
  const lamps = [];
  for (const i of [0, 1]) {
    const M = sets[i].set, b = new Batch(), flat = new Batch(), U = sets[i + 1].set, up = new Batch();
    openingsOn(i, M, b);
    for (const f of furniture) if (f.floor === i) {
      b.m.compose(new THREE.Vector3(f.x, f.y + 0.004, f.z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), f.rot), new THREE.Vector3(1, 1, 1));
      parts[f.part](b, M, f); b.m.identity(); if (hanging[f.part]) hanging[f.part](up, U, f, rooms[i][0].y1);
      if (!['uppers', 'shower'].includes(f.part)) {
        const r = roomAt(i, (f.x0 + f.x1) / 2, (f.z0 + f.z1) / 2), w = isOut(r) ? [-99, 99, -99, 99] : shade(r); // a shadow stops at the walls
        const x0 = Math.max(f.x0 - 0.11, w[0]), x1 = Math.min(f.x1 + 0.11, w[1]), z0 = Math.max(f.z0 - 0.11, w[2]), z1 = Math.min(f.z1 + 0.11, w[3]);
        flat.add(M.contact, contactGeo(), new THREE.Matrix4().compose(new THREE.Vector3((x0 + x1) / 2, f.y + (f.part === 'table' ? 0.026 : 0.009), (z0 + z1) / 2), new THREE.Quaternion(), new THREE.Vector3(x1 - x0, 1, z1 - z0)));
      }
    }
    for (const r of rooms[i]) {
      const lx = (r.x0 + r.x1) / 2, lz = (r.z0 + r.z1) / 2; if (r.type === 'open' && !r.roofed) continue;
      if (r.type === 'double') { lamps.push({ floor: 0, pos: [sheet(0, 20.7)[0], H.first + 1.1, lz], power: 24, main: true }); continue; }
      if (r.type === 'void') { chandelier(up, U, sheet(0, 20.7)[0], r.y1, lz); continue; }
      if (['hall', 'bed'].includes(r.type)) tray(up, U, r, r.y1); else up.cyl(U.lamp, 0.13, 0.13, 0.03, lx, r.y1 - 0.035, lz, 24);
      if (['hall', 'bed'].includes(r.type)) { // ceiling fan beside the lamp
        const fx = lx, fz = lz; up.cyl(U.frame, 0.012, 0.012, 0.3, fx, r.y1 - 0.3, fz, 8); up.cyl(U.wood, 0.1, 0.08, 0.08, fx, r.y1 - 0.38, fz);
        for (let k = 0; k < 3; k++) { const a = (k * 2 * Math.PI) / 3 + 0.4; up.box(U.wood, 0.5, 0.008, 0.12, fx + Math.cos(a) * 0.34, r.y1 - 0.34, fz - Math.sin(a) * 0.34, 0, 0.12, a); }
      }
      if (r.type !== 'toilet') lamps.push({ floor: i, pos: [lx, r.y1 - 0.35, lz], power: { pooja: 3, hall: 16, lobby: 4, dress: 4, pass: 8, open: 7 }[r.type] || 10, main: ['hall', 'pass'].includes(r.type) });
    }
    frontage(i, M, b); if (i) { frontage(2, U, up); const [x, z] = sheet(38.6, 5.2); lamps.push({ floor: 1, pos: [x, FRAME.under - 0.5, z], power: 7 }); }
    b.build(groups[i]); flat.build(groups[i]); up.build(groups[i + 1]);
  }
  { const b = new Batch(); for (const [p, q, r] of kolams) { const [x, z] = sheet(p, q); kolam(b, sets[0].set, x, H.ground + 0.004, z, r * FT); } b.build(groups[0]); }
  for (const i of [0, 1]) { const b = new Batch(); for (const [n, p, q, y, w, h, face, f] of pictures) if (f === i) { const [x, z] = sheet(p, q); b.m.compose(new THREE.Vector3(x, y * FT, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), angle[face]), new THREE.Vector3(1, 1, 1)); framed(b, sets[i].set, `art_${n}`, w * FT, h * FT); } b.build(groups[i]); }
  { const b = new Batch(); roofGear(b, sets[2].set, roofPlaces.tank, roofPlaces.heater, H.roof); b.build(groups[2]); }
  { // raised plaster panels on the plain wall beside the living room windows
    const b = new Batch(), M = sets[0].set, x = sheet(0, 0.5)[0] + 0.009; for (const [p0, p1] of [[19.4, 22.6], [29.8, 33.1]]) { const z0 = sheet(p0, 0)[1], z1 = sheet(p1, 0)[1]; for (const [g, y0, y1] of [[0, 0.35, 0.95], [0, 1.1, 2.62], [0.07, 0.42, 0.88], [0.07, 1.17, 2.55]]) { const a = z0 + g, c = z1 - g, w = g ? 0.012 : 0.028; for (const y of [y0, y1 - w]) b.box(M.pearl, 0.018, w, c - a, x, H.ground + y, (a + c) / 2, 0.005); for (const z of [a + w / 2, c - w / 2]) b.box(M.pearl, 0.018, y1 - y0, w, x, H.ground + y0, z, 0.005); } }
    b.build(groups[0]);
  }
  groups.forEach((g, i) => { const b = new Batch(), M = sets[i].set; for (const r of rails) if (r.f === i) (r.a[0] >= 34.9 ? glassRail : rail)(b, M, r.a, r.b, r.y); for (const s of slopes) if (s.f === i) slope(b, M, s); b.build(g); });
  for (const g of groups) g.traverse((o) => { if (o.isMesh) o.customDepthMaterial = cutDepth; });
  return { groups, sets, lamps, boxes: all };
}

const ball = (R) => { const g = new THREE.IcosahedronGeometry(R, 5); g.deleteAttribute('normal'); g.deleteAttribute('uv'); const m = mergeVertices(g); m.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(m.attributes.position.count * 2).fill(0), 2)); return m; };
function rng(s) { return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
function compound(M, group) { // low dark stone wall in front, plain walls on the other sides, two sliding gates
  const b = new Batch(), y0 = H.site, X = (q) => sheet(0, q)[0], zg = sheet(gate.p, 0)[1], lift = y0 + 0.06, h = gate.high * FT - 0.06;
  for (const s of compoundBoxes) {
    const w = s.x1 - s.x0, d = s.z1 - s.z0, x = (s.x0 + s.x1) / 2, z = (s.z0 + s.z1) / 2, stone = s.kind === 'stone';
    b.box(stone ? M.stone : M.compound, w, s.y1 - s.y0, d, x, s.y0, z); if (!stone) b.box(M.trim, w + 0.1, 0.06, d + 0.1, x, s.y1, z); else b.box(M.stone, w + 0.05, 0.07, d + 0.06, x, s.y1, z, 0.02);
  }
  const frame = (q) => { const a = X(q[0]), e = X(q[1]), w = e - a; for (const x of [a + 0.03, e - 0.03]) b.box(M.black, 0.06, h, 0.05, x, lift, zg); for (const y of [0, h - 0.06]) b.box(M.black, w, 0.06, 0.05, (a + e) / 2, lift + y, zg); for (const x of [a + 0.25, e - 0.25]) b.cyl(M.steel, 0.045, 0.045, 0.03, x, y0 + 0.035, zg, 14, Math.PI / 2); return [a, e, w]; };
  { const [a, e, w] = frame(gate.wood); b.box(M.timber, w - 0.12, h - 0.12, 0.035, (a + e) / 2, lift + 0.06, zg); b.box(M.black, 0.03, 0.3, 0.1, e - 0.1, lift + 0.42, zg); }
  { const [a, , w] = frame(gate.bars), n = Math.round((w - 0.12) / 0.075); for (let k = 1; k < n; k++) b.box(M.black, 0.022, h - 0.12, 0.03, a + 0.06 + ((w - 0.12) * k) / n, lift + 0.06, zg); }
  b.box(M.steel, X(31.6) - X(-3), 0.012, 0.03, (X(31.6) + X(-3)) / 2, y0, zg); // track
  b.build(group); group.traverse((o) => { if (o.isMesh) o.customDepthMaterial = cutDepth; });
}
// ---- planting. Leaves are flat cards; every plant is made here, so nothing is downloaded.
const inX = [-3.2, 31.7].map((q) => sheet(0, q)[0]); // leaves stay inside the side walls
const cards = (b, mat, pos) => { for (let i = 0; i < pos.length; i += 3) pos[i] = Math.max(inX[0], Math.min(inX[1], pos[i])); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0), 2)); g.computeVertexNormals(); b.add(mat, g); };
function strap(b, mat, r, x, y, z, n, L, w, up = 1.1) { // arching long leaves from one root: lilies, grasses, banana
  const pos = []; for (let i = 0; i < n; i++) {
    const a = i * 2.4 + r() * 0.6, l = L * (0.7 + r() * 0.45), t = up * (0.55 + r() * 0.5), c = Math.cos(a), s = Math.sin(a), S = 4, pt = (u) => { const d = l * u * Math.cos(t * 0.75); return [x + c * (0.03 + d), y + l * u * Math.sin(t) - l * 0.55 * u * u * u, z + s * (0.03 + d)]; }, wd = (u) => w * Math.sin(Math.PI * Math.min(1, 0.16 + u * 0.84)) * 0.5;
    for (let k = 0; k < S; k++) { const A = pt(k / S), B2 = pt((k + 1) / S), p = wd(k / S), q = wd((k + 1) / S), P = (v, e) => [v[0] - s * e, v[1], v[2] + c * e]; pos.push(...P(A, -p), ...P(A, p), ...P(B2, q), ...P(A, -p), ...P(B2, q), ...P(B2, -q)); }
  } cards(b, mat, pos);
}
function shrub(b, mat, r, x, y, z, rx, ry, rz, n, l) { // rounded mass of pointed leaves
  const pos = []; for (let i = 0; i < n; i++) {
    const u = r() * 2 - 1, a = r() * 6.283, k = Math.sqrt(1 - u * u), m = 0.55 + 0.45 * Math.sqrt(r()), d = [k * Math.cos(a), u, k * Math.sin(a)], o = [x + d[0] * rx * m, y + d[1] * ry * m, z + d[2] * rz * m], e = a + (r() - 0.5) * 1.6, t = 0.55 * u + (r() - 0.35) * 0.7, L = l * (0.7 + r() * 0.6), w = L * 0.24, c = Math.cos(e) * Math.cos(t), s = Math.sin(e) * Math.cos(t), v = Math.sin(t), P = (f, g, h) => [o[0] + c * L * f - Math.sin(e) * g, o[1] + v * L * f + h, o[2] + s * L * f + Math.cos(e) * g];
    pos.push(...P(0, 0, 0), ...P(0.45, w, 0.012), ...P(1, 0, -0.02), ...P(0, 0, 0), ...P(1, 0, -0.02), ...P(0.45, -w, 0.012));
  } cards(b, mat, pos);
}
function planting(M, b) {
  const r = rng(57), at = (p, q) => sheet(p, q), base = {};
  for (const [name, [p1, p2, q1, q2, k]] of Object.entries(beds)) { // concrete kerb filled with soil
    const [x0, z0] = at(p1, q1), [x1, z1] = at(p2, q2), g = name.startsWith('road') ? H.road : H.site, h = k * FT, X = (x0 + x1) / 2, Z = (z0 + z1) / 2, t = 0.09; base[name] = g + h - 0.03;
    for (const s of [0, 1]) { b.box(M.kerb, x1 - x0, h, t, X, g, s ? z1 - t / 2 : z0 + t / 2); b.box(M.kerb, t, h, z1 - z0 - t * 2, s ? x1 - t / 2 : x0 + t / 2, g, Z); } b.box(M.soil, x1 - x0 - t * 2, h - 0.03, z1 - z0 - t * 2, X, g, Z);
  }
  const row = (name, along, step, off, fn) => { const [p1, p2, q1, q2] = beds[name], a = along === 'q' ? q1 : p1, e = along === 'q' ? q2 : p2, n = Math.max(1, Math.round((e - a - 0.8) / step)); for (let i = 0; i <= n; i++) { const v = a + 0.5 + ((e - a - 1) * i) / n + (r() - 0.5) * 0.25, [x, z] = along === 'q' ? at(p1 + (p2 - p1) * off, v) : at(v, q1 + (q2 - q1) * off); fn(x, base[name], z, i); } };
  // foot of the stone wall, on the road side: two rows of strap leaves
  for (const n of ['roadLeft', 'roadRight']) { row(n, 'q', 1.25, 0.66, (x, y, z) => strap(b, M.fern, r, x, y, z, 17, 0.5, 0.045)); row(n, 'q', 1.4, 0.26, (x, y, z, i) => strap(b, i % 3 ? M.leaf : M.lime, r, x, y, z, 15, 0.66, 0.055, 1.25)); }
  // behind the wall: broad leaves, crotons and a few tall plants, so green shows above the stone
  row('front', 'q', 1.5, 0.5, (x, y, z, i) => shrub(b, [M.leaf, M.lime, M.fern, M.croton][i % 4], r, x, y + 0.62, z, 0.38, 0.68, 0.34, 160, 0.21)); row('front', 'q', 3.4, 0.25, (x, y, z) => strap(b, M.palm, r, x, y, z, 8, 1.4, 0.25, 1.5));
  row('side', 'p', 1.5, 0.5, (x, y, z, i) => (i % 3 === 1 ? strap(b, M.palm, r, x, y, z, 8, 1, 0.22, 1.5) : shrub(b, i % 2 ? M.leaf : M.fern, r, x, y + 0.4, z, 0.24, 0.45, 0.36, 90, 0.2)));
  row('steps', 'q', 1.35, 0.5, (x, y, z, i) => shrub(b, i % 2 ? M.fern : M.leaf, r, x, y + 0.26, z, 0.3, 0.32, 0.24, 110, 0.17)); row('steps', 'q', 1.1, 0.8, (x, y, z) => strap(b, M.lime, r, x, y, z, 12, 0.34, 0.04, 1));
  row('right', 'p', 1.6, 0.68, (x, y, z, i) => (i % 3 === 0 ? strap(b, M.palm, r, x, y, z, 8, 1.1, 0.24, 1.5) : shrub(b, i % 3 === 1 ? M.leaf : M.croton, r, x, y + 0.42, z, 0.3, 0.5, 0.34, 110, 0.2))); row('right', 'p', 1.2, 0.22, (x, y, z) => strap(b, M.fern, r, x, y, z, 14, 0.42, 0.045));
  // creepers falling over the wall beside the gates
  const wall = compoundBoxes[3], zw = (wall.z0 + wall.z1) / 2;
  for (const [q, w] of [[8.6, 0.42], [5.2, 0.3], [28.2, 0.4]]) { const [x] = at(0, q); shrub(b, M.leaf, r, x, wall.y1 + 0.08, zw, w, 0.12, 0.2, 110, 0.12); shrub(b, M.leaf, r, x - 0.05, wall.y1 - 0.24, wall.z1 + 0.05, w * 0.7, 0.36, 0.07, 130, 0.11); }
  // low garden lights
  for (const [p, q] of [[57.9, 9.6], [51.5, 9.6], [45.6, 9.6]]) { const [x, z] = at(p, q); b.box(M.black, 0.09, 0.42, 0.09, x, H.site, z); b.box(M.lamp, 0.075, 0.09, 0.075, x, H.site + 0.42, z); b.box(M.black, 0.1, 0.02, 0.1, x, H.site + 0.51, z); }
}
function carShed(M, b) { // bamboo frame, ribbed sheet roof, creeper screen and a charging point
  const X = (q) => sheet(0, q)[0], Z = (p) => sheet(p, 0)[1], [p1, p2, q1, q2] = shed.roof, W = X(q2) - X(q1), D = Z(p2) - Z(p1), hi = shed.high * FT, lo = shed.low * FT, tilt = Math.atan2(hi - lo, W);
  const under = (q) => hi - ((q - q1) / (q2 - q1)) * (hi - lo), g0 = H.site;
  for (const [p, q] of shed.posts) { // three canes tied together on a stone foot
    const h = under(q) - 0.2; b.box(M.step, 0.3, 0.22, 0.3, X(q), g0, Z(p), 0.02);
    for (let k = 0; k < 3; k++) b.cyl(M.bamboo, 0.045, 0.042, h - 0.2, X(q) + Math.cos(k * 2.094) * 0.048, g0 + 0.2, Z(p) + Math.sin(k * 2.094) * 0.048, 12);
    for (const y of [0.5, h - 0.35]) b.cyl(M.wood, 0.104, 0.104, 0.05, X(q), g0 + y, Z(p), 16);
  }
  for (const q of [16.75, 26.75]) for (const o of [-0.045, 0.045]) b.cyl(M.bamboo, 0.045, 0.045, D, X(q) + o, g0 + under(q) - 0.2 - D / 2, (Z(p1) + Z(p2)) / 2, 12, Math.PI / 2);
  // sloping roof: rafters, slats, ribbed sheet
  b.m.makeTranslation((X(q1) + X(q2)) / 2, g0 + (hi + lo) / 2, (Z(p1) + Z(p2)) / 2).multiply(new THREE.Matrix4().makeRotationZ(-tilt));
  const L = W / Math.cos(tilt);
  for (let k = 0; k < 6; k++) b.cyl(M.bamboo, 0.036, 0.036, L, 0, -0.07 - L / 2, -D / 2 + 0.12 + ((D - 0.24) * k) / 5, 10, 0, Math.PI / 2);
  for (let k = 0; k < 22; k++) b.box(M.wood, 0.07, 0.018, D, -L / 2 + 0.05 + ((L - 0.1) * k) / 21, -0.035, 0);
  for (const s of [-1, 1]) { b.box(M.frame, L + 0.06, 0.07, 0.03, 0, -0.015, s * (D / 2 + 0.015)); b.box(M.frame, 0.03, 0.07, D, s * (L / 2 + 0.015), -0.015, 0); }
  b.box(M.roofSheet, L + 0.16, 0.012, D + 0.16, 0, 0.02, 0); for (let k = 0; k <= 24; k++) b.box(M.roofSheet, L + 0.16, 0.026, 0.045, 0, 0.03, (k / 24 - 0.5) * (D + 0.1));
  b.box(M.led, 0.03, 0.014, D - 0.8, -L / 2 + 0.55, -0.05, 0); b.box(M.led, 0.03, 0.014, D - 0.8, L / 2 - 0.55, -0.05, 0);
  b.m.identity();
  // bamboo screen on the wall side with creepers
  const r = rng(23), sx = X(26.75), za = Z(46.2) + 0.12, zb = Z(58.2) - 0.12, S = zb - za;
  for (const y of [0.55, 1.05, 1.55, 2.05]) b.cyl(M.bamboo, 0.014, 0.014, S, sx, g0 + y - S / 2, (za + zb) / 2, 8, Math.PI / 2);
  for (let k = 0; k <= 9; k++) b.cyl(M.bamboo, 0.012, 0.012, 2, sx, g0 + 0.18, za + (S * k) / 9, 8);
  b.box(M.step, 0.3, 0.24, S, sx, g0, (za + zb) / 2, 0.02);
  const pos = []; for (let k = 0; k < 3000; k++) { const z = za + r() * S, vine = 0.5 + 0.5 * Math.sin(z * 3.1) * Math.sin(z * 1.3 + 1), y = 0.24 + r() * r() * 0.5 + r() * (0.7 + vine * 1.15), x = sx + (r() - 0.5) * 0.2, a = r() * 6.28, t = r() * 1.2 - 0.6, l = 0.1 + r() * 0.07, w = l * 0.45, c = Math.cos(a), s = Math.sin(a), dy = Math.sin(t) * l;
    pos.push(x, g0 + y, z, x + c * l * 0.5 - s * w, g0 + y + dy * 0.5, z + s * l * 0.5 + c * w, x + c * l, g0 + y + dy, z + s * l, x, g0 + y, z, x + c * l, g0 + y + dy, z + s * l, x + c * l * 0.5 + s * w, g0 + y + dy * 0.5, z + s * l * 0.5 - c * w);
    if (k % 60 === 0) b.ball(M.flower, 0.03, x - 0.05, g0 + y, z); }
  const leaves = new THREE.BufferGeometry(); leaves.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); leaves.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0), 2)); leaves.computeVertexNormals(); b.add(M.leaf, leaves);
  // charging point on the post nearest the house
  const cx = X(16.75), cz = Z(46.2); b.box(M.white, 0.07, 0.34, 0.2, cx + 0.13, g0 + 1.05, cz, 0.02); b.box(M.black, 0.012, 0.12, 0.12, cx + 0.17, g0 + 1.22, cz); b.box(M.led, 0.014, 0.012, 0.1, cx + 0.17, g0 + 1.14, cz);
  for (let k = 0; k < 14; k++) { const a = (k / 14) * 6.283; b.ball(M.rubber, 0.014, cx + 0.17, g0 + 0.92 + Math.cos(a) * 0.12, cz + Math.sin(a) * 0.1, 1, 2, 2); }
}
export function buildSite(M) {
  for (const k of ['compound', 'trim', 'frame', 'brass', 'ext', 'charcoal', 'timber', 'stone', 'kerb', 'soil', 'roofSheet', 'fern', 'lime', 'croton', 'palm', 'black', 'steel', 'bamboo', 'leaf', 'flower', 'wood', 'lamp', 'led']) cuttable(M[k]);
  const g = new THREE.Group(), walls = new THREE.Group(), trees = new THREE.Group(), t = new Batch();
  // paved plot, true to the slanted boundary
  const sh = new THREE.Shape(); B.site.plot.forEach(([x, y], i) => (i ? sh.lineTo(toX(x), -toZ(y)) : sh.moveTo(toX(x), -toZ(y))));
  const pg = new THREE.ExtrudeGeometry(sh, { depth: 0.3, bevelEnabled: false }); pg.rotateX(-Math.PI / 2); pg.translate(0, H.site - 0.3, 0);
  const n = pg.attributes.position.count; pg.setAttribute('aRoom', new THREE.Float32BufferAttribute(new Array(n * 4).fill(-999), 4)); pg.setAttribute('aRoomY', new THREE.Float32BufferAttribute(new Array(n * 2).fill(0), 2));
  const pave = new THREE.Mesh(pg, M.paver); pave.receiveShadow = true; g.add(pave);
  const b = new Batch(), front = toZ(B.site.plot[1][1]), road = front + 3.85;
  compound(M, walls);
  const plane = (mat, w, d, x, y, z) => { const q = new THREE.PlaneGeometry(w, d, 1, 1); q.rotateX(-Math.PI / 2); const uv = q.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w, uv.getY(i) * d); const m = new THREE.Mesh(q, mat); m.position.set(x, y, z); m.receiveShadow = true; g.add(m); };
  plane(M.earth, 520, 520, 0, H.road - 0.05, 0); plane(M.asphalt, 520, 6.1, 0, H.road - 0.02, road);
  for (let k = -14; k <= 14; k++) b.box(M.line, 1.8, 0.004, 0.09, k * 5, H.road - 0.019, road);
  { // garden beside the sitout, and a path from the road
    const r = B.site.garden, x0 = toX(r.x1), x1 = toX(r.x2), za = toZ(r.y2), zb = toZ(r.y1), W = x1 - x0, D = zb - za, X = (x0 + x1) / 2, Z = (za + zb) / 2, rr = rng(7);
    plane(M.lawn, W, D, X, H.site + 0.06, Z); for (const s of [-1, 1]) { b.box(M.step, W, 0.14, 0.09, X, H.site, Z + s * (D / 2 - 0.045)); b.box(M.step, 0.09, 0.14, D, X + s * (W / 2 - 0.045), H.site, Z); }
    for (let k = 0; k < 11; k++) { const x = x0 + 0.3 + ((W - 0.6) * k) / 10; shrub(b, k % 2 ? M.leaf : M.fern, rr, x, H.site + 0.36, zb - 0.34, 0.24, 0.32, 0.22, 90, 0.17); }
    for (let k = 0; k < 9; k++) { const x = x0 + 0.4 + rr() * (W - 0.8), z = za + 0.3 + rr() * 0.4; strap(b, k % 3 ? M.fern : M.lime, rr, x, H.site + 0.06, z, 14, 0.42, 0.045); if (k % 2) marigold(b, M, x, H.site + 0.06, z, 0.42, 0.05); }
    const patch = (mat, p1, p2, q1, q2, y) => { const [xa, zc] = sheet(p1, q1), [xe, ze] = sheet(p2, q2); plane(mat, xe - xa, ze - zc, (xa + xe) / 2, y, (zc + ze) / 2); };
    patch(M.lawn, 45, 58.7, -1.7, 9.2, H.site + 0.03); { const [xk, zk] = sheet(51.85, 9.25); b.box(M.kerb, 0.07, 0.06, 13.7 * FT, xk, H.site, zk); } // front lawn
    patch(M.lawn, 62, 64.6, -12, 10.2, H.road + 0.012); patch(M.lawn, 62, 64.6, 26.4, 42, H.road + 0.012); // grass beside the road
    { const [xa, zr] = sheet(63.35, 18.3); b.box(M.paver, 16.2 * FT, 0.05, 0.86, xa, H.site - 0.115, zr, 0, 0.17); } // slope up from the road
    planting(M, b);
  }
  carShed(M, b);
  { // car parking: wheel stop and one car
    const r = B.site.parking, x0 = toX(r.x1), x1 = toX(r.x2), za = toZ(r.y2), zb = toZ(r.y1), X = (x0 + x1) / 2, Z = (za + zb) / 2;
    b.box(M.step, 1.7, 0.11, 0.16, X, H.site, za + 0.5, 0.02);
    const [cx, cz] = sheet(car.p, car.q); b.m.makeTranslation(cx, H.site + 0.012, cz); parts.car(b, M, car); b.m.identity();
  }
  b.build(g);
  // illustrative trees; not surveyed
  const r = rng(91), green = [[0.2, 0.33, 0.12], [0.27, 0.4, 0.15], [0.16, 0.28, 0.1], [0.33, 0.43, 0.18]];
  const far = new Batch(), road2 = new THREE.Group(); // trees across the road stand apart, so a view from the road can leave them out
  const leafy = (x, z, h) => { const t0 = z > 18 && Math.abs(x) < 20 ? far : t; t0.cyl(M.bark, 0.16 * h / 5, 0.09 * h / 5, h * 0.55, x, H.road - 0.1, z, 9); const c0 = green[(r() * 4) | 0];
    for (let k = 0; k < 9; k++) { const R = h * (0.17 + r() * 0.1), geo = ball(R), p = geo.attributes.position, col = [], a = r() * 6.28, d = k ? h * 0.24 * (0.4 + r() * 0.7) : 0, sd = r() * 50;
      const X = x + Math.cos(a) * d, Y = h * (0.6 + r() * 0.28), Z = z + Math.sin(a) * d;
      for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i), u = v.clone().divideScalar(R), nn = Math.sin(u.x * 9 + sd) * Math.sin(u.y * 8 + sd * 2) * Math.sin(u.z * 10 + sd * 3), n2 = Math.sin(u.x * 23 + sd) * Math.sin(u.y * 25) * Math.sin(u.z * 21 + sd); v.multiplyScalar(1 + nn * 0.2 + n2 * 0.12); p.setXYZ(i, v.x, v.y * 0.86, v.z); const l = 0.42 + u.y * 0.24 + (nn + n2) * 0.45; col.push(c0[0] * l, c0[1] * l, c0[2] * l); }
      geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals(); t0.add(M.foliage, geo, new THREE.Matrix4().makeTranslation(X, Y, Z)); } };
  const palm = (x, z, h) => { const lean = (r() - 0.5) * 0.9, px = (k) => x + lean * k * k, N = 7; for (let k = 0; k < N; k++) t.cyl(M.bark, 0.15 - k * 0.008, 0.14 - k * 0.008, h / N + 0.05, px((k + 0.5) / N), H.road + (h * k) / N, z, 8);
    for (let k = 0; k < 15; k++) { const a = k * 2.4 + r(), L = 2.1 + r() * 0.6, lift = 0.75 - (k / 15) * 1.1, pos = [], S = 9, pt = (s) => { const d = L * s; return [Math.cos(a) * d * 0.93, lift * d - 0.36 * d * d, Math.sin(a) * d * 0.93]; };
      for (let s = 0; s < S; s++) for (const side of [-1, 1]) for (const e of [0, 0.5]) { const u = (s + e) / S, A = pt(u), C = pt(u + 0.4 / S), wd = 0.52 * Math.sin(Math.min(1, u * 1.15 + 0.12) * 2.9) + 0.05, tip = pt(u + 0.13); pos.push(...A, ...C, tip[0] - Math.sin(a) * side * wd, tip[1] - 0.2 * wd - 0.04, tip[2] + Math.cos(a) * side * wd); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0), 2)); geo.computeVertexNormals(); t.add(M.palm, geo, new THREE.Matrix4().makeTranslation(px(1), H.road + h, z)); }
    for (let k = 0; k < 5; k++) t.ball(M.leaf, 0.12, px(1) + Math.cos(k * 1.3) * 0.22, H.road + h - 0.15, z + Math.sin(k * 1.3) * 0.22); };
  [[-9.5, -8, 6], [-12, 3, 5], [-7.5, -18, 7], [6, -20, 6.5], [12, -17, 5.5], [-8.2, 1, 3.6], [-8.8, -5.5, 3.2], [-7.6, 7.5, 3], [8.8, -10, 3.6], [0.5, -11, 3.6], [-4.5, -11.5, 3.1], [5, -12, 3.2], [9.5, 0, 3], [-16, 4, 6], [-24, -10, 7], [24, -14, 7], [27, 3, 6], [-14, 25, 6.5], [-2, 27, 5.5], [-28, 24, 7], [30, 27, 7], [-36, 4, 8], [16, -34, 8], [-20, -32, 8], [0, -40, 8], [40, -28, 8], [-6, 36, 6]].forEach((a) => leafy(...a));
  [[-8.5, -13.5, 9], [-10, 4.5, 8], [8.5, -15, 9.5], [15, -9, 8.5], [-18, -4, 10], [-3, -17, 10], [20, -24, 10], [-15, -20, 9], [-7.3, 10.2, 8.5], [-13.5, 9, 9.5], [-8, -2, 9.5], [-13, -8, 10.5], [-5.5, -12.5, 10.5], [2, -14, 10], [6, -12, 9], [12, -13, 10.5], [12.5, -4, 9]].forEach((a) => palm(...a));
  t.build(trees); far.build(road2); trees.add(road2); trees.userData.across = road2;
  return { group: g, walls, trees };
}
