// Finds furniture inside walls, columns or other furniture, blocked doors, and tour or stair paths that hit something.
import { floorsBoxes, solids, openings, collide, groundAt, rooms } from '../src/structure.js';
import { furniture, blocks } from '../src/rooms.js';
import { buildTour } from '../src/tour.js';
import { sheet, H } from '../src/units.js';
let bad = 0;
const fail = (...m) => { bad++; console.log('  FAIL', ...m); };
const hit = (a, b, e = 0.02) => a.x0 < b.x1 - e && a.x1 > b.x0 + e && a.z0 < b.z1 - e && a.z1 > b.z0 + e;
const at = (f) => `${f.part} floor ${f.floor} at p=${(f.z / 0.3048 + 21.5).toFixed(1)} q=${(f.x / 0.3048 + 14.25).toFixed(1)}`;
for (const f of furniture) {
  for (const b of floorsBoxes[f.floor]) if (['wall', 'col', 'parapet'].includes(b.kind) && f.y + f.h > b.y0 + 0.02 && f.y < b.y1 && hit(f, b)) fail(at(f), 'is inside a', b.kind);
  if (!rooms[f.floor].some((r) => f.x0 > r.x0 - 0.03 && f.x1 < r.x1 + 0.03 && f.z0 > r.z0 - 0.03 && f.z1 < r.z1 + 0.03)) fail(at(f), 'is not inside one room');
}
furniture.forEach((f, i) => furniture.slice(i + 1).forEach((g) => {
  if (f.floor === g.floor && ![f.part, g.part].includes('uppers') && !(f.part === 'counter' && g.part === 'counter') && hit(f, g)) fail(at(f), 'overlaps', at(g));
}));
for (const o of openings) if (o.k !== 'window') { // half a metre clear on both sides of every door
  const r = o.axis === 'z' ? { x0: o.t0 - 0.5, x1: o.t1 + 0.5, z0: o.a + 0.05, z1: o.b - 0.05 } : { x0: o.a + 0.05, x1: o.b - 0.05, z0: o.t0 - 0.5, z1: o.t1 + 0.5 };
  for (const f of furniture) if (f.floor === o.floor && hit(f, r)) fail(at(f), 'blocks a', o.k);
}
const all = [...solids, ...blocks], t = buildTour();
t.raw.forEach(([x, y, z], i) => { const [a, b] = collide(x, z, y, all); if (Math.hypot(a - x, b - z) > 0.03) fail(`tour point ${i} (p=${(z / 0.3048 + 21.5).toFixed(1)} q=${(x / 0.3048 + 14.25).toFixed(1)}, height ${y.toFixed(2)}) touches something`); });
const top = Math.max(...t.raw.map((p) => p[1]));
if (Math.abs(top - H.first) > 0.01) fail('tour never reaches the first floor, highest', top);
for (const s of t.stops) console.log('  stop', s.name.padEnd(24), 'height', t.raw[s.at][1].toFixed(2));
for (const r of rooms.flat()) { const [x, z] = r.cam; const [a, b] = collide(x, z, r.y0, all); if (Math.hypot(a - x, b - z) > 0.01) fail('room camera inside something:', r.id); if (!(x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1)) fail('room camera outside its room:', r.id); }
{ const [x, z] = sheet(19.75, 22); if (groundAt(x, z, H.ground) !== H.ground) fail('can jump onto stairs from the side'); }
console.log(bad ? `${bad} problem(s)` : `Overlap check passed: ${furniture.length} pieces, ${openings.length} openings, ${t.raw.length} tour points`);
process.exit(bad ? 1 : 0);
