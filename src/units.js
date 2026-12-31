import data from './building.json' with { type: 'json' };
export const B = data;
export const FT = 0.3048;
export const cx = data.size.x / 2, cy = data.size.y / 2;
// building.json metres -> 3D scene. Scene +X = right (seen from the road), +Z = towards the road.
export const toX = (x) => x - cx, toZ = (y) => cy - y;
// drawing feet (p left-right, q bottom-top on the sheet) -> scene
export const sheet = (p, q) => [(q - 14.25) * FT, (p - 21.5) * FT];
export const box = (r, y0, y1, extra) => ({ x0: toX(r.x1), x1: toX(r.x2), z0: toZ(r.y2), z1: toZ(r.y1), y0, y1, ...extra });
export const H = data.heights;
