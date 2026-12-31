// Water tank on a stand and solar water heater on the top terrace (added on request). Metres; origin on the terrace floor, x right, z towards the road.
import * as THREE from 'three';
import { rod, turned } from './kitchen.js';
const two = [-1, 1], PI = Math.PI;
const STAND = 1.5, elbow = (b, m, p, r) => b.add(m, new THREE.SphereGeometry(r, 14, 10), new THREE.Matrix4().makeTranslation(...p));
/** straight pipes with sockets at each bend */
function pipe(b, m, pts, r) { pts.forEach((p, i) => { if (i) rod(b, m, pts[i - 1], p, r, r, 14); if (i && i < pts.length - 1) elbow(b, m, p, r * 1.45); }); }
function valve(b, M, [x, y, z]) { b.box(M.brass, 0.05, 0.05, 0.07, x, y - 0.025, z, 0.01); b.cyl(M.brass, 0.008, 0.008, 0.03, x, y + 0.02, z, 10); b.box(M.redEnamel, 0.018, 0.008, 0.1, x, y + 0.05, z + 0.03, 0.003); }
/** 1000 litre tank, ribbed, with a screw lid, on a concrete stand */
export function waterTank(b, M) {
  for (const x of two) for (const z of two) { b.box(M.ext, 0.2, STAND - 0.12, 0.2, x * 0.6, 0, z * 0.6); b.box(M.step, 0.26, 0.05, 0.26, x * 0.6, 0, z * 0.6); } b.box(M.ext, 1.44, 0.12, 1.44, 0, STAND - 0.12, 0, 0.012); for (const s of two) { b.box(M.ext, 1.0, 0.16, 0.14, 0, STAND - 0.28, s * 0.6); b.box(M.ext, 0.14, 0.16, 1.0, s * 0.6, STAND - 0.28, 0); }
  const R = 0.54, P = [[0, 0], [R - 0.03, 0], [R, 0.03]]; for (let k = 0; k < 5; k++) { const y = 0.1 + k * 0.19; P.push([R, y], [R + 0.018, y + 0.02], [R + 0.018, y + 0.055], [R, y + 0.075]); } P.push([R, 1.03], [R - 0.02, 1.08], [R - 0.14, 1.17], [0.24, 1.225], [0.235, 1.25], [0, 1.25]); turned(b, M.tank, P, 0, STAND, 0, 56);
  for (let k = 0; k < 8; k++) { const a = (k * PI) / 4 + 0.2, y = STAND + 1.155; rod(b, M.tank, [Math.cos(a) * 0.49, y - 0.035, Math.sin(a) * 0.49], [Math.cos(a) * 0.27, y + 0.052, Math.sin(a) * 0.27], 0.018, 0.014, 10); }
  turned(b, M.tank, [[0, 0], [0.225, 0], [0.23, 0.01], [0.23, 0.05], [0.21, 0.065], [0, 0.075]], 0, STAND + 1.245, 0, 40); for (let k = 0; k < 24; k++) { const a = (k * PI) / 12; b.box(M.tank, 0.012, 0.045, 0.014, Math.cos(a) * 0.233, STAND + 1.25, Math.sin(a) * 0.233, 0, 0, -a); }
  // steel ladder on the front of the stand
  for (const s of two) rod(b, M.brushed, [s * 0.17 - 0.1, 0, 1.0], [s * 0.17 - 0.1, STAND + 0.35, 0.735], 0.014); for (let k = 1; k <= 6; k++) { const t = k / 7.4; rod(b, M.brushed, [-0.27, (STAND + 0.35) * t, 1.0 - 0.265 * t], [0.07, (STAND + 0.35) * t, 1.0 - 0.265 * t], 0.01); }
  // filling pipe from below, overflow, and the house supply
  pipe(b, M.china, [[0.66, 0, -0.76], [0.66, STAND + 0.98, -0.76], [0.4, STAND + 0.98, -0.5], [0.34, STAND + 0.98, -0.42]], 0.017); pipe(b, M.china, [[-0.3, STAND + 0.93, -0.46], [-0.42, STAND + 0.93, -0.74], [-0.42, 0.12, -0.74]], 0.014);
  pipe(b, M.china, [[0.25, STAND + 0.09, 0.49], [0.25, STAND + 0.09, 0.79], [0.25, 0.05, 0.79], [0.25, 0, 0.79]], 0.02); valve(b, M, [0.25, STAND + 0.09, 0.66]);
}
/** 200 litre heater: insulated steel drum with 20 glass tubes on a steel frame; tubes slope down to +z */
export function solarHeater(b, M) {
  const Y = 1.3, Z = -0.72, R = 0.225, L = 1.94, y1 = 0.24, z1 = 0.86, n = 20;
  const lie = (m, r, len, x) => b.add(m, new THREE.CylinderGeometry(r, r, len, 44), new THREE.Matrix4().makeRotationZ(PI / 2).setPosition(x, Y, Z)); lie(M.drum, R, L, 0); for (const s of two) { lie(M.brushed, R + 0.006, 0.035, s * (L / 2 - 0.02)); lie(M.brushed, R - 0.02, 0.03, s * (L / 2 + 0.008)); lie(M.brushed, R + 0.004, 0.02, s * 0.5); }
  const dz = z1 - Z, dy = y1 - Y, len = Math.hypot(dz, dy), u = [dy / len, dz / len], at = (t, off = 0) => [Y + u[0] * t + u[1] * off, Z + u[1] * t - u[0] * off]; // off: above the tube plane
  for (let k = 0; k < n; k++) { const x = -0.86 + (1.72 * k) / (n - 1), [ya, za] = at(R - 0.02), [yb, zb] = at(len - 0.05); rod(b, M.solarTube, [x, ya, za], [x, yb, zb], 0.0285, 0.0285, 18); const [yr, zr] = at(R + 0.018); rod(b, M.rubber, [x, ...at(R - 0.01)], [x, yr, zr], 0.036, 0.034, 16); const [yc, zc] = at(len - 0.09); rod(b, M.brushed, [x, yc, zc], [x, ...at(len - 0.03)], 0.03, 0.03, 14); }
  { const [y, z] = at(len - 0.03); b.box(M.brushed, 1.86, 0.075, 0.05, 0, y - 0.04, z, 0.006, Math.atan2(-dy, dz)); }
  for (const x of [-0.9, 0.9]) { // galvanised frame
    const [ya, za] = at(R + 0.02, -0.05), [yb, zb] = at(len, -0.05); rod(b, M.brushed, [x, ya, za], [x, yb, zb], 0.017, 0.017, 4); rod(b, M.brushed, [x, 0, Z - 0.12], [x, Y - R + 0.03, Z - 0.1], 0.018, 0.018, 4); rod(b, M.brushed, [x, 0, Z + 0.24], [x, Y - R + 0.06, Z + 0.1], 0.018, 0.018, 4); rod(b, M.brushed, [x, 0, zb - 0.03], [x, yb, zb], 0.018, 0.018, 4); rod(b, M.brushed, [x, 0.06, Z - 0.12], [x, 0.06, zb], 0.013, 0.013, 4); for (const z of [Z - 0.12, Z + 0.24, zb - 0.03]) b.box(M.step, 0.17, 0.05, 0.17, x, 0, z, 0.01); b.box(M.brushed, 0.05, 0.012, 0.3, x, Y - R - 0.012, Z);
  } for (const [y, z] of [[0.45, Z - 0.115], [0.06, Z - 0.12]]) rod(b, M.brushed, [-0.9, y, z], [0.9, y, z], 0.013, 0.013, 4); rod(b, M.brushed, [-0.9, 0.08, Z - 0.12], [0.9, Y - R, Z - 0.1], 0.009, 0.009, 4);
  { const [y, z] = at(len * 0.6, -0.05); rod(b, M.brushed, [-0.9, y, z], [0.9, y, z], 0.013, 0.013, 4); }
  pipe(b, M.china, [[-0.62, Y + R - 0.01, Z], [-0.62, Y + R + 1.34, Z], [-0.62, Y + R + 1.34, Z + 0.1], [-0.62, Y + R + 1.27, Z + 0.1]], 0.012); // air vent, higher than the water in the tank
  pipe(b, M.rubber, [[-L / 2, Y + 0.12, Z], [-L / 2 - 0.14, Y + 0.12, Z], [-L / 2 - 0.14, 0.05, Z], [-L / 2 - 0.14, 0, Z]], 0.024); valve(b, M, [-L / 2 - 0.14, 0.75, Z]); // hot water, wrapped
}
/** the two pieces and the cold pipe between them. tank and heater are [x, z] of their centres */
export function roofGear(b, M, tank, heater, y) {
  const k = b.m.clone(), go = (p, f) => { b.m.makeTranslation(p[0], y, p[1]); f(b, M); }; go(tank, waterTank); go(heater, solarHeater); b.m.makeTranslation(0, y, 0);
  const x0 = tank[0] - 0.49, x1 = heater[0] + 0.97, zz = heater[1] - 0.72, zt = tank[1]; pipe(b, M.china, [[x0, STAND + 0.09, zt], [x0 - 0.36, STAND + 0.09, zt], [x0 - 0.36, 1.16, zt], [x0 - 0.36, 1.16, zz], [x1, 1.16, zz]], 0.017); valve(b, M, [x0 - 0.36, 1.16, (zt + zz) / 2]); b.m.copy(k);
}
