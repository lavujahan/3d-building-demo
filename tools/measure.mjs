// Turns the plan measurements (feet) into src/building.json (metres).
// building.json: x runs along the road (left to right seen from the road), y runs away from the road.
import { writeFileSync } from 'node:fs';
import { size, plot, heights, floors, stairs, roof, frontSteps, garden, compound, parking } from './plan-feet.mjs';
const FT = 0.3048, D = size.p, m = (v) => Math.round(v * FT * 1e4) / 1e4;
const rect = ([p1, p2, q1, q2]) => ({ x1: m(q1), x2: m(q2), y1: m(D - p2), y2: m(D - p1) });
const dir = { 'p+': 'y-', 'p-': 'y+', 'q+': 'x+', 'q-': 'x-' };
const area = (rs) => rs.reduce((s, [a, b, c, d]) => s + (b - a) * (d - c), 0);
const both = (sqft) => ({ sqft: Math.round(sqft), sqm: Math.round(sqft * FT * FT * 10) / 10 });
const wall = ([p1, p2, q1, q2, open, high]) => {
  const alongP = p2 - p1 > q2 - q1;
  return { ...rect([p1, p2, q1, q2]), axis: alongP ? 'y' : 'x', ...(high ? { high: m(high) } : {}), open: open.map((o) => {
    const [a, b] = alongP ? [m(D - o.b), m(D - o.a)] : [m(o.a), m(o.b)], r = { k: o.k, a, b };
    if (o.sill) r.sill = m(o.sill);
    if (o.k === 'door') { r.hinge = alongP ? (o.hinge === 'a' ? 'b' : 'a') : o.hinge; r.swing = dir[o.swing]; }
    return r;
  }) };
};
const voidArea = area([[18, 34.5, 17, 28]]), gf = area(floors[0].area), ff = area(floors[1].area);
const out = {
  note: 'Made by tools/measure.mjs from tools/plan-feet.mjs. Do not edit by hand.',
  heights: Object.fromEntries(Object.entries(heights).map(([k, v]) => [k, m(v)])), size: { x: m(size.q), y: m(D) },
  site: { plot: plot.map(([p, q]) => [m(q), m(D - p)]), garden: rect(garden), parking: rect(parking), compound: { ...compound, plot } },
  floors: floors.map((f) => ({ key: f.key, name: f.name, level: m(heights[f.level]), area: both(area(f.area)), walls: f.walls.map(wall), cols: f.cols.map(rect), slab: f.slab.map(rect),
    rooms: f.rooms.map(({ r, eye, look, sh, ...o }) => ({ ...o, ...rect(r), sh: rect(sh || r), eye: [m(eye[1]), m(D - eye[0])], look: look && [m(look[1]), m(D - look[0])], sqft: Math.round(area([r])) })) })),
  roof: roof.map(rect), stairs, frontSteps: frontSteps.map(([a, b, c, d, h]) => ({ ...rect([a, b, c, d]), h: m(h) })),
  extra: { sitout: both(96), balcony: both(100), terrace: both(10.75 * 11), garden: both(100), void: both(voidArea), total: both(gf + ff - voidArea) },
};
writeFileSync(new URL('../src/building.json', import.meta.url), JSON.stringify(out, null, 1));
console.log('building.json written:', out.floors.map((f) => `${f.name} ${f.area.sqft} sq ft`).join(', '), '| total without void', out.extra.total.sqft);
