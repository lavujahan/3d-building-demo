// Plain geometry data (no three.js), shared by the 3D model, walking and tools/check.mjs.
import { B, H, FT, toX, toZ, box, sheet } from './units.js';

export const ceilOf = (i) => (i === 0 ? H.first : H.roof) - H.slab;
const flip = (r) => ({ x0: toX(r.x1), x1: toX(r.x2), z0: toZ(r.y2), z1: toZ(r.y1) });
const R4 = ([p1, p2, q1, q2]) => { const [x0, z0] = sheet(p1, q1), [x1, z1] = sheet(p2, q2); return { x0, x1, z0, z1 }; };

export const rooms = B.floors.map((f, i) => f.rooms.map((r) => ({
  ...r, floor: i, ...flip(r), y0: f.level, y1: ceilOf(i), cam: [toX(r.eye[0]), toZ(r.eye[1])], look: r.look && [toX(r.look[0]), toZ(r.look[1])],
  // walls this space really has, for the soft darkening in corners
  shade: ((s) => [s.x0, s.x1, s.z0, s.z1, r.tall ? H.ground : f.level, r.tall ? ceilOf(1) : ceilOf(i)])(flip(r.sh)),
})));
export const isOut = (r) => !r || r.type === 'open';
export const roomAt = (i, x, z) => rooms[i]?.find((r) => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1);

// long walls are cut where cross walls meet, so each piece faces one room on each side
const cutsZ = [11.75, 17.75].map((p) => sheet(p, 0)[1]), cutsX = [11.5, 14.9, 16.65, 20.1].map((q) => sheet(0, q)[0]);
function split(b, axis) {
  const a0 = axis + '0', a1 = axis + '1';
  const cs = (axis === 'z' ? cutsZ : cutsX).filter((c) => c > b[a0] + 0.02 && c < b[a1] - 0.02), pts = [b[a0], ...cs, b[a1]];
  return pts.slice(1).map((p, i) => ({ ...b, [a0]: pts[i], [a1]: p }));
}

export const openings = []; // doors and windows in scene terms
function floorBoxes(i) {
  const f = B.floors[i], out = [], lo = f.level, head = lo + H.head;
  for (const w of f.walls) {
    const axis = w.axis === 'y' ? 'z' : 'x', full = box(w, lo, w.high ? lo + w.high : ceilOf(i), { kind: w.high ? 'parapet' : 'wall' });
    const conv = axis === 'z' ? (a, b) => [toZ(b), toZ(a)] : (a, b) => [toX(a), toX(b)];
    const list = w.open.map((o) => { const [a, b] = conv(o.a, o.b); return { ...o, a, b }; }).sort((m, n) => m.a - n.a), k0 = axis + '0', k1 = axis + '1';
    let at = full[k0]; const add = (p) => out.push(...split(p, axis));
    for (const o of list) {
      if (o.a - at > 0.005) add({ ...full, [k0]: at, [k1]: o.a });
      add({ ...full, [k0]: o.a, [k1]: o.b, y0: head });
      if (o.k === 'window') add({ ...full, [k0]: o.a, [k1]: o.b, y1: lo + o.sill });
      const hinge = o.hinge && (axis === 'z' ? (o.hinge === 'a' ? 'b' : 'a') : o.hinge); // z runs opposite to y
      const swing = o.swing && { 'x+': [1, 0], 'x-': [-1, 0], 'y+': [0, -1], 'y-': [0, 1] }[o.swing];
      openings.push({ floor: i, k: o.k, axis, a: o.a, b: o.b, hinge, swing, y0: lo + (o.sill || 0), y1: head, t0: axis === 'z' ? full.x0 : full.z0, t1: axis === 'z' ? full.x1 : full.z1 });
      at = o.b;
    }
    if (full[k1] - at > 0.005) add({ ...full, [k0]: at });
  }
  for (const c of f.cols) out.push(box(c, lo, ceilOf(i), { kind: 'col' }));
  return out;
}
export const floorsBoxes = [floorBoxes(0), floorBoxes(1)];
for (const s of B.floors[0].slab) floorsBoxes[0].push(box(s, H.road, H.ground, { kind: 'plinth' }));
for (const s of B.frontSteps) floorsBoxes[0].push(box(s, H.road, s.h, { kind: 'step' }));
for (const s of B.floors[1].slab) floorsBoxes[1].push(box(s, H.first - H.slab, H.first, { kind: 'slab' }));

// front elevation (a proposal, not on the plan): white frame around the balcony, on two dark columns. p1, p2, q1, q2 in feet
const fin = (r, y0, y1, extra) => ({ ...R4(r), y0, y1, kind: 'fin', ...extra });
export const FRAME = { q0: -0.65, q1: 10.95, p: 41.4, under: H.roof - 0.9 * FT, top: H.roof + 0.45 * FT, out: 42.4 };
floorsBoxes[0].push(...[[0.05, 0.95], [10.05, 10.95]].map((q) => fin([39.95, 40.95, ...q], H.ground, H.first - H.slab, { dark: true })));
floorsBoxes[1].push(fin([35, FRAME.p, FRAME.q0, 0], H.first - H.slab - 0.12, FRAME.under), fin([40.95, FRAME.p, 0, FRAME.q1], H.first - H.slab - 0.12, H.first + 0.04), fin([40.1, FRAME.p, 10.2, FRAME.q1], H.first + 0.04, FRAME.under));

// railings: a, b in sheet feet; y0..y1 floor height at each end; f = floor it belongs to
export const rails = [
  { a: [18, 17], b: [31, 17], y: H.first, f: 1 },
  { a: [40.9, 0.1], b: [40.9, 16.6], y: H.first, f: 1 }, { a: [35, 0.1], b: [40.9, 0.1], y: H.first, f: 1 }, { a: [35, 16.6], b: [38, 16.6], y: H.first, f: 1 },
  { a: [37.95, 13.7], b: [37.95, 16.65], y: H.roof, f: 2 }, { a: [35, 13.7], b: [37.95, 13.7], y: H.roof, f: 2 },
];
export const slopes = [], solids = [];
const solid = (b) => solids.push({ x0: b.x0, x1: b.x1, z0: b.z0, z1: b.z1, y0: b.y0, y1: b.y1 });

// both staircases: equal risers, flight a to the right, landing, flight b back to the left
for (const s of B.stairs) {
  const y0 = H[s.from], rise = (H[s.to] - y0) / (s.na + s.nb), mid = y0 + s.na * rise, out = floorsBoxes[s.floor], T = s.tread;
  const guard = (p, q1, q2, y) => solid({ ...R4([p - 0.08, p + 0.08, q1, q2]), y0: y, y1: y + 1 });
  for (let n = 0; n < s.na - 1; n++) { const q = s.q0 + n * T, h = y0 + (n + 1) * rise, b = { ...R4([...s.a, q, q + T]), y0: Math.max(y0, h - 0.34), y1: h, kind: 'step' }; out.push(b); solid({ ...b, y0, y1: h - 0.05 }); if (s.floor) { guard(40.9, q, q + T, h); guard(38, q, q + T, h); } else guard(21.5, q, q + T, h); }
  for (let n = 0; n < s.nb - 1; n++) { const q = s.q1 - (n + 1) * T, h = mid + (n + 1) * rise, b = { ...R4([...s.b, q, q + T]), y0: h - 0.34, y1: h, kind: 'step' }; out.push(b); solid({ ...b, y1: h - 0.05 }); guard(s.floor ? 38 : 31, q, q + T, h); }
  const L = { ...R4(s.landing), y0: mid - 0.15, y1: mid, kind: 'step' }; out.push(L);
  if (!s.floor) solid({ ...L, y0: H.ground, y1: mid - 0.2 }); // too low to walk under
  const f = s.floor, e = f ? 40.9 : 21.45;
  slopes.push({ a: [e, s.q0], b: [e, s.q1], y0: y0 + rise, y1: mid, f }, { a: [f ? 38 : 31.05, s.q1], b: [f ? 38 : 31.05, s.q1 - (s.nb - 1) * T], y0: mid, y1: H[s.to], f });
  if (f) rails.push({ a: [40.9, 25], b: [40.9, 28.4], y: mid, f }, { a: [35, 28.4], b: [40.9, 28.4], y: mid, f }); else rails.push({ a: [21.45, 24.55], b: [31.05, 24.55], y: mid, f });
}

// roof slab and parapet
export const roofBoxes = B.roof.map((s) => box(s, H.roof - H.slab, H.roof, { kind: 'slab' }));
const par = (...r) => roofBoxes.push({ ...R4(r), y0: H.roof, y1: H.roof + H.parapet, kind: 'parapet' });
par(0, 0.45, 11.25, 28.5); par(0.45, 11.95, 11.25, 11.7); par(11.5, 11.95, 0, 11.25); par(11.95, 34.55, 0, 0.45); par(34.55, 35, 0, 13.65); par(34.55, 35, 16.65, 28.5); par(0.45, 34.55, 28.05, 28.5);

roofBoxes.push(fin([35, FRAME.out, FRAME.q0, FRAME.q1], FRAME.under, FRAME.top));

for (const fb of floorsBoxes) for (const b of fb) if (['wall', 'col', 'parapet', 'fin'].includes(b.kind)) solid(b);
for (const r of rails) { const [xa, za] = sheet(...r.a), [xb, zb] = sheet(...r.b); solid({ x0: Math.min(xa, xb) - 0.03, x1: Math.max(xa, xb) + 0.03, z0: Math.min(za, zb) - 0.03, z1: Math.max(za, zb) + 0.03, y0: r.y, y1: r.y + 1.07 }); }

// compound wall, gate posts and gates, in sheet feet
const C = B.site.compound, [[pa, qa], , [pb, qb]] = C.plot, T0 = C.thick, W0 = C.pillar;
const cb = (r, top, kind) => ({ ...R4(r), y0: H.road, y1: H.site + top * FT, kind });
// front: low stone walls with one wide opening; two sliding gates run on a track just inside the wall (wood on the left, black bars on the right)
export const gate = { open: C.open, p: C.track, wood: C.wood, bars: C.bars, high: C.gate };
export const compoundBoxes = [
  cb([pa, pa + T0, qa, qb], C.high, 'fence'), cb([pa + T0, pb - T0, qa, qa + T0], C.high, 'fence'), cb([pa + T0, pb - T0, qb - T0, qb], C.high, 'fence'),
  cb([pb - T0, pb, qa, C.open[0]], C.low, 'stone'), cb([pb - T0, pb, C.open[1], qb], C.low, 'stone'),
];
compoundBoxes.forEach(solid);
export const car = { p: 52.6, q: 21.4, w: 1.86, d: 4, h: 1.85 };
{ const [x, z] = sheet(car.p, car.q); solid({ x0: x - car.w / 2, x1: x + car.w / 2, z0: z - car.d / 2, z1: z + car.d / 2, y0: H.site, y1: H.site + car.h }); }
for (const q of [gate.wood, gate.bars]) solid(cb([gate.p - 0.1, gate.p + 0.1, ...q], C.gate, 'gate')); // both gates stand partly open
// planting beds: p1, p2, q1, q2, kerb height in feet
export const beds = {
  steps: [43.3, 45, -3.2, 8.4, 1.1], front: [58.7, 60.7, -3.2, 9.2, 0.5], side: [45, 58.7, -3.2, -1.7, 0.5], right: [43.3, 60.4, 28.8, 31.7, 0.7],
  roadLeft: [62.1, 63.5, -3.9, 10, 0.5], roadRight: [62.1, 63.5, 26.6, 32.4, 0.5],
};
for (const [p1, p2, q1, q2] of Object.values(beds)) solid(cb([p1, p2, q1, q2], 2.2, 'bed'));

// car shed: four bamboo posts under a sloping sheet roof, in sheet feet (roof edges p1, p2, q1, q2)
export const shed = { roof: [45, 59.4, 16, 27.4], posts: [[46.2, 16.75], [58.2, 16.75], [46.2, 26.75], [58.2, 26.75]], high: 9.2, low: 8.2 };
for (const [p, q] of shed.posts) solid(cb([p - 0.3, p + 0.3, q - 0.3, q + 0.3], 8, 'post'));

// floors to stand on
const zones = [];
for (const b of [...floorsBoxes[0], ...floorsBoxes[1], ...roofBoxes]) if (['plinth', 'step', 'slab'].includes(b.kind)) zones.push({ x0: b.x0, x1: b.x1, z0: b.z0, z1: b.z1, y: b.y1 });
export const EYE = 1.62, R = 0.2, STEP = 0.32;
export function groundAt(x, z, cur) {
  let best = H.site;
  for (const s of zones) if (x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1 && s.y <= cur + STEP && s.y > best) best = s.y;
  return best;
}
export function collide(x, z, y, list = solids) {
  for (let k = 0; k < 3; k++) for (const s of list) {
    if (s.y1 < y + STEP + 0.02 || s.y0 > y + 1.7) continue;
    const px = Math.max(s.x0, Math.min(x, s.x1)), pz = Math.max(s.z0, Math.min(z, s.z1)), dx = x - px, dz = z - pz, d = Math.hypot(dx, dz);
    if (d >= R) continue;
    if (d > 1e-6) { x = px + (dx / d) * R; z = pz + (dz / d) * R; }
    else { const o = [[x - s.x0, -1, 0], [s.x1 - x, 1, 0], [z - s.z0, 0, -1], [s.z1 - z, 0, 1]].sort((a, b) => a[0] - b[0])[0]; x += o[1] * (o[0] + R); z += o[2] * (o[0] + R); }
  }
  return [Math.max(-5.1, Math.min(5.1, x)), Math.max(-7.3, Math.min(13.8, z))]; // stay near the house
}
