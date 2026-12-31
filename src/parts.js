// Furniture shapes. Origin is the centre of the footprint on the floor; the front faces +z. Metres.
import * as THREE from 'three';
import { plant, smallPlant, bouquet, garland } from './plants.js';
import * as K from './kitchen.js';
import { loomTable } from './loom.js';
import { bull, turmericTray, vilakku, uruli } from './erode.js';
const two = [-1, 1];
export const parts = {
  bed(b, M, { w, d, opt }) { // painted panel wall, leather headboard on a rounded board, plain rug
    const back = -d / 2 - 0.02, W = 2.7, o = opt, wall = M[o.wall], n = 8, t = (w + 0.12) / n;
    for (let i = 0; i < 3; i++) b.box(wall, W / 3 - 0.006, 2.74, 0.022, (i - 1) * (W / 3), 0, back + 0.004); for (const s of two) b.box(M.fluted, 0.05, 2.74, 0.034, s * (W / 2 + 0.024), 0, back + 0.008);
    b.box(M[o.board], w + 0.34, 1.28, 0.05, 0, 0.02, back + 0.04, 0.024); b.box(M.led, w + 0.2, 0.012, 0.016, 0, 1.302, back + 0.024);
    for (let i = 0; i < n; i++) b.box(M[o.head], t - 0.005, 0.72, 0.09, -(w + 0.12) / 2 + t * (i + 0.5), 0.46, back + 0.105, 0.034);
    b.box(M.rugPlain, w + 1.1, 0.014, d * 0.72, 0, 0.002, d * 0.2);
    b.box(M[o.head], w - 0.02, 0.27, d - 0.2, 0, 0.06, 0.08, 0.03); b.box(M.linen, w - 0.1, 0.24, d - 0.26, 0, 0.32, 0.08, 0.08);
    b.box(M.linen, w - 0.02, 0.07, d * 0.62, 0, 0.525, d * 0.13, 0.034); b.box(M.weave(o.c, o.edge), w + 0.01, 0.055, d * 0.4, 0, 0.56, d * 0.21, 0.02); for (const s of two) { b.box(M.fabric(o.c), 0.03, 0.34, d * 0.4, s * (w / 2 - 0.008), 0.26, d * 0.21, 0.012); for (const e of two) b.box(M.fabric(o.edge), 0.006, 0.31, d * 0.03, s * (w / 2 + 0.008), 0.265, d * (0.21 + e * 0.16)); b.box(M.linen, 0.03, 0.26, d * 0.62, s * (w / 2 - 0.02), 0.31, d * 0.13, 0.014); }
    for (const s of two) { b.box(M.linen, w * 0.43, 0.42, 0.16, s * w * 0.235, 0.55, back + 0.31, 0.075, -0.3); b.box(M.fabric('#8b9497'), w * 0.3, 0.36, 0.13, s * w * 0.25, 0.55, back + 0.48, 0.06, -0.38, s * 0.08); }
    b.box(M.weave(o.c, o.edge), 0.5, 0.3, 0.12, 0, 0.56, back + 0.61, 0.05, -0.42);
  },
  bedside(b, M, { w, d, h }) { // white drawers with black channels
    b.box(M.fluted, w, 0.4, d - 0.02, 0, h - 0.42, -0.01, 0.004); for (const k of [0, 1]) { b.box(M.pearl, w - 0.03, 0.165, 0.016, 0, h - 0.41 + k * 0.197, d / 2 - 0.01); b.box(M.black, w - 0.03, 0.022, 0.01, 0, h - 0.243 + k * 0.197, d / 2 - 0.014); } b.box(M.marble, w + 0.01, 0.02, d, 0, h - 0.02, 0);
    b.cyl(M.brass, 0.06, 0.06, 0.018, 0, h, 0, 28); b.cyl(M.brass, 0.008, 0.008, 0.16, 0, h + 0.018, 0, 10); b.ball(M.globe, 0.085, 0, h + 0.25, 0); b.box(M.fabric('#8b9497'), 0.13, 0.025, 0.18, w * 0.27, h, 0.06, 0.004, 0, 0.2);
  },
  wardrobe(b, M, { w, d, h }) { // white and grey doors, lofts above, long black handles in pairs, dark timber surround
    const loft = 0.5, e = 0.04, W = w - 2 * e, n = Math.max(2, 2 * Math.round(W / 0.9)), t = W / n, y1 = h - loft, z = d / 2 - 0.022; b.box(M.greige, w - 0.01, h, d - 0.05, 0, 0, -0.025);
    for (const s of two) b.box(M.fluted, e, h, d, s * (w / 2 - e / 2), 0, 0); b.box(M.fluted, W, 0.028, d - 0.002, 0, y1 - 0.016, 0); b.box(M.black, W, 0.07, 0.02, 0, 0, z - 0.02);
    for (let i = 0; i < n; i++) { const x = -W / 2 + t * (i + 0.5), pair = i >> 1, pairs = n / 2, m = pairs > 1 && pair === (pairs >> 1) ? M.slate : M.pearl, s = i % 2 ? -1 : 1, hx = x + s * (t / 2 - 0.035); b.box(m, t - 0.004, y1 - 0.09, 0.022, x, 0.07, z, 0.002); b.box(m, t - 0.004, loft - 0.02, 0.022, x, y1 + 0.015, z, 0.002); b.box(M.black, 0.016, 0.78, 0.026, hx, 0.72, d / 2 + 0.004, 0.005); b.box(M.black, 0.016, 0.16, 0.026, hx, y1 + 0.04, d / 2 + 0.004, 0.005); }
  },
  dresser(b, M, { w, d, h }) {
    b.box(M.marble, w, 0.03, d, 0, h - 0.03, 0); b.box(M.wood, w - 0.02, 0.17, d - 0.03, 0, h - 0.2, 0); for (const s of two) { b.box(M.greige, w / 2 - 0.03, 0.13, 0.012, s * w * 0.245, h - 0.18, d / 2 - 0.012); b.box(M.brass, 0.03, h - 0.2, 0.03, s * (w / 2 - 0.05), 0, d / 2 - 0.05); b.box(M.brass, 0.03, h - 0.2, 0.03, s * (w / 2 - 0.05), 0, -d / 2 + 0.05); }
    const ring = (mat, r, z) => { for (const [y, a] of [[h + 0.35, 0], [h + 0.95, 1]]) b.add(mat, new THREE.CylinderGeometry(r, r, 0.012, 32), new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(0, y, z)); b.box(mat, r * 2, 0.6, 0.012, 0, h + 0.35, z); }; ring(M.brass, 0.27, -d / 2 + 0.02); ring(M.mirror, 0.25, -d / 2 + 0.03);
    b.box(M.fabric('#a98f80'), 0.42, 0.12, 0.3, 0, 0.32, d / 2 - 0.17, 0.05); for (const x of two) for (const z of two) b.box(M.brass, 0.02, 0.33, 0.02, x * 0.16, 0, d / 2 - 0.17 + z * 0.1);
  },
  tv(b, M, { w, d }) { // dark marble centre, black wall with cream fins on both sides, floating unit
    const back = -d / 2, H = 2.72, m = Math.max(1.5, w * 0.56), side = (w - m) / 2; b.box(M.blackMarble, m, H, 0.03, 0, 0, back + 0.016);
    for (const s of two) { const X = s * (m / 2 + side / 2), n = Math.max(3, Math.round(side / 0.062)), t = side / n; b.box(M.black, side, H, 0.014, X, 0, back + 0.008); for (let i = 0; i < n; i++) b.box(M.greige, t * 0.42, H, 0.04, X - side / 2 + t * (i + 0.5), 0, back + 0.034, 0.006); b.box(M.brass, 0.012, H, 0.052, s * (m / 2), 0, back + 0.027); }
    b.box(M.black, 1.36, 0.78, 0.035, 0, 0.93, back + 0.075, 0.008); b.box(M.led, 1.24, 0.012, 0.012, 0, 0.92, back + 0.045);
    b.box(M.greige, w - 0.1, 0.27, d - 0.08, 0, 0.22, 0.01, 0.004); b.box(M.blackMarble, w - 0.08, 0.026, d - 0.04, 0, 0.49, 0.02); b.box(M.led, w - 0.3, 0.01, 0.02, 0, 0.212, d / 2 - 0.12);
    const k = Math.max(2, Math.round(w / 0.8)), t = (w - 0.12) / k; for (let i = 0; i < k; i++) b.box(M.greige, t - 0.005, 0.225, 0.016, -(w - 0.12) / 2 + t * (i + 0.5), 0.225, d / 2 - 0.022, 0.002); b.box(M.black, w - 0.12, 0.03, 0.012, 0, 0.455, d / 2 - 0.028);
    b.cyl(M.brass, 0.03, 0.06, 0.2, w * 0.38, 0.516, 0.02, 28); b.cyl(M.black, 0.045, 0.03, 0.13, w * 0.31, 0.516, 0.05, 24); if (w > 2) bull(b, M, -w * 0.36, 0.516, 0.03); else b.box(M.linen, 0.2, 0.03, 0.14, -w * 0.36, 0.516, 0.03, 0.003);
  },
  vilakku, uruli,
  sofa(b, M, { w, d, opt }) {
    const f = M.fabric(opt), big = w > 1.5, n = big ? 3 : 1, a = 0.16, s = (w - 2 * a) / n; b.box(M.dark, w - 0.06, 0.05, d - 0.08, 0, 0.07, 0); for (const x of two) for (const z of two) b.box(M.brass, 0.04, 0.08, 0.04, x * (w / 2 - 0.1), 0, z * (d / 2 - 0.1));
    b.box(f, w, 0.2, d, 0, 0.12, 0, 0.05); b.box(f, w, 0.52, 0.18, 0, 0.14, -d / 2 + 0.09, 0.07); for (const k of two) b.box(f, a, 0.44, d, k * (w / 2 - a / 2), 0.12, 0, 0.07);
    for (let i = 0; i < n; i++) { const x = -w / 2 + a + s * (i + 0.5); b.box(f, s - 0.012, 0.17, d - 0.22, x, 0.3, 0.1, 0.06); b.box(f, s - 0.03, 0.42, 0.2, x, 0.44, -d / 2 + 0.26, 0.09, -0.18); }
    const cu = (c, x, r) => b.box(M.fabric(c), 0.42, 0.4, 0.14, x, 0.47, -d / 2 + 0.43, 0.065, -0.32, r); if (big) { cu('#2e2b2a', -w / 2 + a + 0.2, 0.25); cu('#f0ebe3', -w / 2 + a + 0.52, 0.1); cu('#7a4a38', w / 2 - a - 0.24, -0.2); b.box(M.fabric('#8a6a5a'), 0.42, 0.03, d - 0.28, w * 0.1, 0.465, 0.12, 0.012); b.box(M.fabric('#8a6a5a'), 0.42, 0.28, 0.03, w * 0.1, 0.19, d / 2 + 0.005, 0.012); } else cu('#f0ebe3', 0, 0.1);
  },
  armchair(b, M, o) { parts.sofa(b, M, o); },
  table(b, M, { w, d, h }) {
    b.box(M.jamakkalam, w + 1.3, 0.014, d + 1.3, 0, 0.004, 0); for (const s of two) for (let k = 0; k < 56; k++) b.box(M.linen, 0.07, 0.005, 0.008, s * ((w + 1.3) / 2 + 0.032), 0.005, -(d + 1.28) / 2 + ((d + 1.28) * k) / 55, 0, 0, Math.sin(k * 7) * 0.12); // Bhavani jamakkalam with its fringe
    const S = new THREE.Vector3(w / 2, 1, d / 2), at = (y, k = 1) => new THREE.Matrix4().compose(new THREE.Vector3(0, y, 0), new THREE.Quaternion(), new THREE.Vector3(S.x * k, 1, S.z * k));
    b.add(M.brass, new THREE.CylinderGeometry(1, 1, 0.02, 48), at(h - 0.045)); b.add(M.blackMarble, new THREE.CylinderGeometry(1, 1, 0.035, 48), at(h - 0.018, 0.985)); b.add(M.brass, new THREE.CylinderGeometry(1, 1, 0.02, 48), at(0.05, 0.8)); b.add(M.blackMarble, new THREE.CylinderGeometry(1, 1, 0.012, 48), at(0.066, 0.76));
    for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4 + 0.39; b.cyl(M.brass, 0.012, 0.012, h - 0.09, Math.cos(a) * S.x * 0.78, 0.04, Math.sin(a) * S.z * 0.78, 8); }
    b.box(M.linen, 0.26, 0.03, 0.19, -0.2, h, 0.05, 0, 0, 0.3); b.box(M.black, 0.22, 0.02, 0.16, -0.2, h + 0.03, 0.05, 0, 0, 0.15); b.cyl(M.glass, 0.05, 0.06, 0.17, 0.2, h, -0.03); bouquet(b, M, 0.2, h, -0.03);
  },
  dining: K.diningSet,
  plant,
  counter(b, M, { w, d, h, opt }) { // shutters and deep drawers with slim steel edge pulls, recessed plinth, stone top with a rounded edge
    const F = d / 2 - 0.035, T = h - 0.045; b.box(M.black, w, 0.1, d - 0.12, 0, 0, -0.06); const low = opt === 'sink' ? 0.2 : 0; b.box(M.black, w, T - 0.12 - low, d - 0.06, 0, 0.1, -0.03); if (low) b.box(M.black, w, T - 0.12, 0.012, 0, 0.1, F - 0.018); // room for the sink
    const n = Math.max(3, Math.round(w / 0.6)), t = w / n; for (let i = 0; i < n; i++) {
      const x = -w / 2 + t * (i + 0.5), drawers = opt === 'sink' ? 0 : i % 3 === 1 ? 0 : 3, rows = drawers ? [[0.108, 0.27], [0.384, 0.21], [0.6, T - 0.6 - 0.03]] : [[0.108, T - 0.138]];
      for (const [y, H] of rows) { b.box(M.taupe, t - 0.005, H, 0.022, x, y, F, 0.003); if (drawers) { b.box(M.brushed, t * 0.5, 0.004, 0.022, x, y + H, F + 0.006, 0.001); b.box(M.brushed, t * 0.5, 0.014, 0.003, x, y + H - 0.012, F + 0.016, 0.001); } else { const s = i % 2 ? -1 : 1; b.box(M.brushed, 0.003, 0.24, 0.022, x + s * (t / 2 - 0.004), y + H - 0.3, F + 0.007, 0.001); } }
    }
    const back = -d / 2, wall = back + 0.016; if (opt !== 'sink') b.box(M.blackMarble, w, 0.045, d, 0, T, 0, 0.006);
    if (opt === 'plain') { b.box(M.blackMarble, w, T, 0.03, 0, 0, back + 0.015); for (const s of two) b.box(M.blackMarble, 0.035, T, d, s * (w / 2 - 0.0175), 0, 0); turmericTray(b, M, -0.27, h, 0); K.fruitBowl(b, M, 0.38, h, 0, 0.95); return; }
    b.box(M.blackMarble, w, opt === 'hob' ? 1.86 : 0.6, 0.014, 0, h, back + 0.008);
    if (opt === 'oven') { K.microwave(b, M, 0.65, h, -0.07); K.kettle(b, M, 1.15, h, -0.04); K.mixie(b, M, 0.12, h, -0.08); [[-0.32, 0.05, 0.17, M.turmeric], [-0.44, 0.05, 0.14, M.coriander], [-0.555, 0.045, 0.11, M.chilli]].forEach(([x, r, H, f]) => K.jar(b, M, x, h, -0.17, r, H, f)); K.socket(b, M, 0.3, h + 0.3, wall); K.socket(b, M, 0.98, h + 0.34, wall); smallPlant(b, M, -0.75, h, -0.12, 0.065, 'herb'); return; }
    if (opt === 'hob') { K.gasHob(b, M, h); K.ladleRail(b, M, -0.57, -0.2, h + 0.5, wall); K.spiceBox(b, M, 0.5, h, 0.1); K.oilAndSalt(b, M, -0.5, h, -0.2); K.utensils(b, M, 0.53, h, -0.2); return; }
    K.sinkSet(b, M, h, w, d); K.dishRack(b, M, -0.54, h, 0.0); K.boardAndKnife(b, M, 0.55, h, 0.06); K.socket(b, M, 0.6, h + 0.28, wall);
  },
  uppers(b, M, { w, d, h, opt }) {
    const y = 1.5; if (opt !== 'nohood') return K.chimney(b, M, d);
    const n = Math.max(2, Math.round(w / 0.5)), t = w / n; b.box(M.taupe, w, h, 0.016, 0, y, -d / 2 + 0.01); // plain doors and one open lit shelf
    for (let i = 0; i < n; i++) { const x = -w / 2 + t * (i + 0.5); if (i >= n - 1) { for (const k of [0, 0.5, 0.97]) b.box(M.taupe, t, 0.022, d - 0.02, x, y + h * k, 0, 0.002); for (const s of two) b.box(M.taupe, 0.018, h, d - 0.02, x + s * (t / 2 - 0.009), y, 0); for (const k of [0.485, 0.955]) b.box(M.led, t - 0.08, 0.008, 0.014, x, y + h * k, -d / 2 + 0.05);
        for (let k = 0; k < 3; k++) { const X = x + (k - 1) * t * 0.27; b.cyl(M.china, 0.034, 0.041, 0.085, X, y + 0.024, 0, 24); b.add(M.china, new THREE.TorusGeometry(0.022, 0.005, 8, 18), new THREE.Matrix4().makeRotationY(Math.PI / 2).setPosition(X, y + 0.067, 0.048)); K.jar(b, M, X, y + h * 0.5 + 0.022, 0, 0.046, 0.12, [M.turmeric, M.mustard, M.coriander][k]); }
      } else { b.box(M.taupe, t, h - 0.006, d - 0.045, x, y + 0.004, -0.018); b.box(M.taupe, t - 0.005, h - 0.004, 0.02, x, y, d / 2 - 0.02, 0.003); b.box(M.brushed, 0.003, 0.2, 0.022, x + (i % 2 ? -1 : 1) * (t / 2 - 0.004), y + 0.03, d / 2 - 0.014, 0.001); } }
    b.box(M.led, w - 0.1, 0.01, 0.02, 0, y - 0.01, -d / 2 + 0.08);
  },
  fridge(b, M, { w, d, h }) { // black glass doors, cream loft above
    b.box(M.greige, w, h + 0.74, d - 0.05, 0, 0, -0.025); for (const s of two) { b.box(M.carGlass, w / 2 - 0.008, h - 0.03, 0.026, s * w * 0.25, 0.03, d / 2 - 0.016, 0.004); b.box(M.black, 0.014, h * 0.55, 0.03, s * 0.03, h * 0.22, d / 2 + 0.006, 0.005); b.box(M.greige, w / 2 - 0.008, 0.68, 0.022, s * w * 0.25, h + 0.05, d / 2 - 0.016, 0.002); } b.box(M.black, w, 0.035, 0.03, 0, h + 0.005, d / 2 - 0.028);
  },
  stool: K.barStool,
  loom: loomTable,
  cafe(b, M, { w, h }) { b.cyl(M.marble, w / 2, w / 2, 0.03, 0, h - 0.03, 0, 36); b.cyl(M.black, 0.03, 0.03, h - 0.05, 0, 0.02, 0, 12); b.cyl(M.black, 0.2, 0.18, 0.025, 0, 0, 0, 28); smallPlant(b, M, 0, h, 0, 0.07, 'herb', M.pot, 7); },
  lowunit(b, M, { w, d, h }) { // cream drawers with black channels under a dark marble top
    b.box(M.black, w - 0.02, h - 0.03, d - 0.05, 0, 0, -0.025); const n = Math.max(2, Math.round(w / 0.7)), t = w / n; for (let i = 0; i < n; i++) { const x = -w / 2 + t * (i + 0.5); for (const [y, k] of [[0.075, 0.4], [0.075 + (h - 0.1) * 0.5, 0.41]]) b.box(M.greige, t - 0.005, (h - 0.1) * k, 0.022, x, y, d / 2 - 0.018, 0.002); }
    b.box(M.blackMarble, w, 0.035, d, 0, h - 0.035, 0, 0.003); b.box(M.linen, 0.26, 0.04, 0.2, -w * 0.3, h, 0.02, 0.008); b.cyl(M.brass, 0.04, 0.07, 0.2, w * 0.32, h, 0, 28); smallPlant(b, M, w * 0.24, h, 0, 0.085, 'pothos');
  },
  altar(b, M, { w, d }) {
    b.box(M.marble, w, 2.3, 0.025, 0, 0, -d / 2 + 0.013); for (const s of two) b.box(M.brass, 0.02, 2.3, 0.035, s * (w / 2 - 0.01), 0, -d / 2 + 0.018); b.box(M.wood, w - 0.04, 0.5, d - 0.03, 0, 0, 0.012, 0.01); for (const s of two) b.box(M.pearl, w / 2 - 0.05, 0.42, 0.012, s * w * 0.24, 0.04, d / 2 - 0.004); b.box(M.marble, w, 0.03, d, 0, 0.5, 0);
    b.box(M.marble, w * 0.6, 0.14, d * 0.42, 0, 0.53, -d * 0.22); const y = 1.32, z = -d / 2 + 0.04; // brass ring with rays, lit from behind
    b.add(M.led, new THREE.TorusGeometry(0.3, 0.012, 8, 48), new THREE.Matrix4().makeTranslation(0, y, z - 0.008)); b.add(M.brass, new THREE.TorusGeometry(0.27, 0.014, 8, 48), new THREE.Matrix4().makeTranslation(0, y, z)); b.add(M.brass, new THREE.TorusGeometry(0.15, 0.008, 8, 36), new THREE.Matrix4().makeTranslation(0, y, z)); for (let k = 0; k < 24; k++) { const a = (k * Math.PI) / 12; b.add(M.brass, new THREE.BoxGeometry(0.008, 0.11, 0.008), new THREE.Matrix4().makeRotationZ(a - Math.PI / 2).setPosition(Math.cos(a) * 0.21, y + Math.sin(a) * 0.21, z)); }
    for (const s of two) { const x = s * w * 0.38; b.cyl(M.brass, 0.055, 0.02, 0.05, x, 0.53, 0.05); b.cyl(M.brass, 0.012, 0.012, 0.26, x, 0.55, 0.05, 8); b.cyl(M.brass, 0.02, 0.055, 0.03, x, 0.8, 0.05); b.ball(M.flame, 0.014, x, 0.85, 0.05, 1, 1.8, 1); } garland(b, M, -0.21, 0.21, 0.669, -d * 0.1);
  },
  wc(b, M, { d }) { b.box(M.white, 0.36, 0.36, 0.17, 0, 0.4, -d / 2 + 0.09, 0.03); b.box(M.white, 0.24, 0.36, 0.38, 0, 0, -0.03, 0.06); b.ball(M.white, 0.2, 0, 0.36, 0.06, 0.95, 0.4, 1.25); b.cyl(M.cream, 0.18, 0.18, 0.025, 0, 0.42, 0.06, 24); },
  basin(b, M, { w, d, h }) { b.box(M.marble, w, 0.03, d, 0, h - 0.12, 0); b.cyl(M.white, 0.13, 0.18, 0.11, 0, h - 0.09, 0.01, 28); b.box(M.fluted, w - 0.03, 0.38, d - 0.04, 0, h - 0.5, 0); b.cyl(M.brass, 0.012, 0.012, 0.18, 0, h - 0.09, -0.16, 8); b.box(M.brass, 0.018, 0.018, 0.11, 0, h + 0.08, -0.11); b.box(M.led, w * 0.9, 0.7, 0.008, 0, h + 0.2, -d / 2 + 0.008); b.box(M.mirror, w * 0.85, 0.65, 0.012, 0, h + 0.225, -d / 2 + 0.018); },
  shower(b, M, { d, h }) { b.cyl(M.steel, 0.01, 0.01, 1.1, 0, 0.95, -d / 2 + 0.03, 8); b.box(M.steel, 0.015, 0.015, 0.3, 0, h - 0.03, -d / 2 + 0.17); b.cyl(M.steel, 0.1, 0.1, 0.015, 0, h - 0.06, -d / 2 + 0.32); b.box(M.steel, 0.16, 0.05, 0.05, 0, 1, -d / 2 + 0.03); },
  car(b, M, { h }) { // boxy two-door 4x4 in the style of a Mahindra Thar, about 3.99 x 1.82 x 1.85 m; no badges. Front is +z
    const prof = (pts, wd, mat, bev = 0.02, ox = 0) => { // side outline given width
      const s = new THREE.Shape(); pts.forEach(([z, y], i) => (i ? s.lineTo(z, y) : s.moveTo(z, y)));
      const g = new THREE.ExtrudeGeometry(s, { depth: wd - 2 * bev, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 2 }); g.translate(0, 0, -(wd - 2 * bev) / 2); g.rotateY(-Math.PI / 2); g.translate(ox, 0, 0); b.add(mat, g);
    };
    const zf = 1.17, zr = -1.25, R = 0.39, arch = (zc, r, from, to, n = 12) => Array.from({ length: n + 1 }, (_, k) => { const a = from + ((to - from) * k) / n; return [zc + Math.cos(a) * r, R + Math.sin(a) * r]; });
    const lo = Math.asin(0.13 / 0.47), P = M.carPaint;
    // frame, body tub with the rear wheel arch cut out, bonnet
    b.box(M.black, 1.05, 0.2, 3.5, 0, 0.34, 0);
    prof([[-1.72, 1.08], [-1.72, 0.52], ...arch(zr, 0.47, Math.PI - lo, lo), [0.62, 0.52], [0.62, 1.08]], 1.54, P, 0.03);
    prof([[0.55, 0.56], [0.55, 1.12], [1.7, 1.07], [1.76, 1.02], [1.76, 0.56]], 1.24, P, 0.03); prof([[0.66, 1.1], [0.72, 1.155], [1.52, 1.12], [1.58, 1.07]], 0.7, P, 0.02);
    // hard top: glass, pillars, roof
    prof([[-1.64, 1.06], [-1.6, h - 0.1], [0.25, h - 0.1], [0.5, 1.06]], 1.38, M.carGlass, 0.02);
    for (const x of two) {
      const o = x * 0.71; prof([[0.4, 1.06], [0.56, 1.06], [0.31, h - 0.08], [0.19, h - 0.08]], 0.09, P, 0.015, o); prof([[-0.52, 1.06], [-0.36, 1.06], [-0.38, h - 0.08], [-0.5, h - 0.08]], 0.09, P, 0.015, o); prof([[-1.7, 1.06], [-1.46, 1.06], [-1.46, h - 0.08], [-1.66, h - 0.08]], 0.09, M.black, 0.015, o);
      // squared wheel flares, side step, mirror, door lines, handle, hinges
      for (const [zc, wd, ox] of [[zf, 0.33, 0.745], [zr, 0.17, 0.825]]) prof([[zc - 0.66, 0.5], [zc - 0.5, 0.86], [zc - 0.36, 0.95], [zc + 0.36, 0.95], [zc + 0.5, 0.86], [zc + 0.62, 0.52], ...arch(zc, 0.46, lo, Math.PI - lo)], wd, M.black, 0.015, x * ox);
      b.box(M.black, 0.16, 0.05, 1.12, x * 0.83, 0.4, -0.04, 0.02); for (const z of [-0.4, 0.3]) b.box(M.black, 0.2, 0.04, 0.05, x * 0.72, 0.4, z);
      b.box(M.black, 0.16, 0.19, 0.09, x * 0.87, 1.12, 0.42, 0.03); b.box(M.black, 0.1, 0.04, 0.04, x * 0.77, 1.12, 0.42);
      for (const z of [-0.5, 0.46]) b.box(M.rubber, 0.006, 0.5, 0.012, x * 0.771, 0.56, z); b.box(M.wheel, 0.02, 0.03, 0.15, x * 0.778, 0.95, -0.36, 0.008); for (const y of [0.66, 0.92]) b.box(M.black, 0.02, 0.05, 0.09, x * 0.776, y, 0.5, 0.008);
      for (const z of [zf, zr]) wheel(x * 0.785, z, x);
      // round head lamps, fog lamps, indicators, tail lamps
      b.cyl(M.wheel, 0.118, 0.118, 0.05, x * 0.47, 0.845 - 0.025, 1.775, 28, Math.PI / 2); b.cyl(M.white, 0.1, 0.1, 0.06, x * 0.47, 0.845 - 0.03, 1.785, 28, Math.PI / 2); b.cyl(M.carGlass, 0.045, 0.045, 0.064, x * 0.47, 0.845 - 0.032, 1.787, 20, Math.PI / 2);
      b.box(M.fabric('#d9822b'), 0.16, 0.05, 0.03, x * 0.75, 0.82, zf + 0.5, 0.01); b.cyl(M.white, 0.05, 0.05, 0.04, x * 0.58, 0.5 - 0.02, 1.95, 18, Math.PI / 2);
      b.box(M.black, 0.15, 0.32, 0.05, x * 0.67, 0.68, -1.76, 0.015); b.box(M.fabric('#b3231f'), 0.11, 0.2, 0.03, x * 0.67, 0.77, -1.785, 0.01); b.box(M.white, 0.11, 0.05, 0.03, x * 0.67, 0.705, -1.785, 0.01);
    }
    prof([[-1.74, h - 0.12], [-1.72, h - 0.02], [-1.6, h], [0.2, h], [0.36, h - 0.06], [0.38, h - 0.12]], 1.5, M.black, 0.02);
    for (const x of [-0.42, 0, 0.42]) b.box(M.black, 0.05, 0.02, 1.6, x, h, -0.72, 0.008); // ribs on the roof
    function wheel(x, z, s) { b.cyl(M.rubber, R, R, 0.25, x, R - 0.125, z, 32, 0, Math.PI / 2); b.cyl(M.black, 0.25, 0.25, 0.256, x, R - 0.128, z, 24, 0, Math.PI / 2); for (let k = 0; k < 3; k++) b.box(M.wheel, 0.02, 0.47, 0.065, x + s * 0.126, R - 0.235, z, 0, (k * Math.PI) / 3); b.cyl(M.wheel, 0.07, 0.07, 0.03, x + s * 0.13, R - 0.015, z, 16, 0, Math.PI / 2); }
    // upright grille with seven slots, bumpers, plates
    for (let k = -3; k <= 3; k++) { b.box(M.wheel, 0.066, 0.29, 0.02, k * 0.092, 0.7, 1.79, 0.012); b.box(M.rubber, 0.046, 0.265, 0.02, k * 0.092, 0.7125, 1.796, 0.01); }
    b.box(M.black, 1.7, 0.2, 0.2, 0, 0.4, 1.85, 0.04); b.box(M.wheel, 0.7, 0.08, 0.1, 0, 0.33, 1.88, 0.02); b.box(M.white, 0.46, 0.1, 0.012, 0, 0.45, 1.957);
    b.box(M.black, 1.66, 0.18, 0.16, 0, 0.42, -1.79, 0.04); b.box(M.white, 0.34, 0.16, 0.012, 0.36, 0.56, -1.765);
    // spare wheel on the tail gate, wiper
    b.cyl(M.rubber, 0.37, 0.37, 0.22, -0.05, 1 - 0.11, -1.87, 32, Math.PI / 2); b.cyl(M.black, 0.24, 0.24, 0.226, -0.05, 1 - 0.113, -1.87, 24, Math.PI / 2); for (let k = 0; k < 3; k++) b.box(M.wheel, 0.06, 0.45, 0.02, -0.05, 1 - 0.225, -1.985, 0, 0, 0, (k * Math.PI) / 3); b.cyl(M.wheel, 0.06, 0.06, 0.03, -0.05, 1 - 0.015, -1.99, 16, Math.PI / 2);
    for (const x of [-0.3, 0.25]) b.box(M.rubber, 0.42, 0.012, 0.012, x, 1.13, 0.5);
  },
  scooter(b, M, { d }) {
    for (const z of two) { b.cyl(M.rubber, 0.23, 0.23, 0.09, 0, 0.185, z * (d / 2 - 0.25), 22, 0, Math.PI / 2); b.cyl(M.steel, 0.12, 0.12, 0.1, 0, 0.18, z * (d / 2 - 0.25), 12, 0, Math.PI / 2); }
    b.box(M.scooter, 0.32, 0.4, 0.75, 0, 0.32, -0.36, 0.12); b.box(M.black, 0.27, 0.1, 0.68, 0, 0.72, -0.32, 0.05); b.box(M.scooter, 0.28, 0.08, 0.5, 0, 0.24, 0.18, 0.03);
    b.box(M.scooter, 0.36, 0.62, 0.08, 0, 0.28, 0.42, 0.04, -0.2); b.cyl(M.steel, 0.03, 0.03, 0.75, 0, 0.3, 0.55, 8, -0.2); b.box(M.scooter, 0.24, 0.17, 0.18, 0, 0.88, 0.42, 0.06);
    b.box(M.black, 0.6, 0.035, 0.035, 0, 0.98, 0.38, 0.015); b.box(M.white, 0.13, 0.09, 0.03, 0, 0.92, 0.52, 0.02);
  },
};

// hung from the ceiling: these move with the floor above, so an opened floor stays easy to see
export const hanging = {
  dining(b, M, f, y1) { for (const k of [-1, 0, 1]) { const x = f.x + Math.sin(f.rot + Math.PI / 2) * k * 0.42, z = f.z + Math.cos(f.rot + Math.PI / 2) * k * 0.42, y = y1 - 1.05 - (k ? 0 : 0.14); b.cyl(M.black, 0.004, 0.004, y1 - y - 0.2, x, y + 0.2, z, 6); b.cyl(M.brass, 0.11, 0.03, 0.2, x, y, z, 28); b.ball(M.globe, 0.045, x, y + 0.02, z); } },
  table(b, M, f, y1) { b.box(M.wood, 0.5, 0.05, 0.5, f.x, y1 - 0.05, f.z); for (let k = 0; k < 46; k++) { const a = k * 2.39996, r = 0.03 + 0.21 * Math.sqrt(k / 46), L = 0.18 + 0.42 * (0.5 + 0.5 * Math.cos(a - 0.8)) * (r / 0.24) + (k % 5) * 0.03, x = f.x + Math.cos(a) * r, z = f.z + Math.sin(a) * r; b.cyl(M.steel, 0.0015, 0.0015, L, x, y1 - 0.05 - L, z, 4); b.add(M.crystal, new THREE.IcosahedronGeometry(0.02, 1), new THREE.Matrix4().makeTranslation(x, y1 - 0.05 - L, z)); } },
};
// recessed tray ceiling with hidden light and spotlights
export function tray(b, M, r, y1) {
  const w = 0.42, h = 0.12, y = y1 - h, X = (r.x0 + r.x1) / 2, Z = (r.z0 + r.z1) / 2, L = r.x1 - r.x0, D = r.z1 - r.z0;
  for (const s of two) {
    b.box(M.white, L, h - 0.006, w, X, y, s < 0 ? r.z0 + w / 2 : r.z1 - w / 2); b.box(M.white, w, h - 0.006, D - 2 * w, s < 0 ? r.x0 + w / 2 : r.x1 - w / 2, y, Z);
    b.box(M.led, L - 2 * w, 0.022, 0.012, X, y + 0.07, s < 0 ? r.z0 + w + 0.004 : r.z1 - w - 0.004); b.box(M.led, 0.012, 0.022, D - 2 * w, s < 0 ? r.x0 + w + 0.004 : r.x1 - w - 0.004, y + 0.07, Z);
    const e = 0.13; b.box(M.dark, L - 2 * w + 2 * e, 0.012, e, X, y - 0.011, s < 0 ? r.z0 + w - e / 2 : r.z1 - w + e / 2); b.box(M.dark, e, 0.012, D - 2 * w, s < 0 ? r.x0 + w - e / 2 : r.x1 - w + e / 2, y - 0.011, Z); // dark border
    const n = Math.round(D / 1.3); for (let k = 0; k < n; k++) { b.cyl(M.steel, 0.05, 0.05, 0.006, s < 0 ? r.x0 + w / 3 : r.x1 - w / 3, y - 0.005, r.z0 + (D * (k + 0.5)) / n, 18); b.cyl(M.lamp, 0.036, 0.036, 0.008, s < 0 ? r.x0 + w / 3 : r.x1 - w / 3, y - 0.008, r.z0 + (D * (k + 0.5)) / n, 18); }
  }
}
