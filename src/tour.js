// Tour path in drawing feet. A stop has a name and looks at a point: [p, q, name?, [lookP, lookQ, lookHeightFt]?]
import { sheet, FT, H } from './units.js';
import { groundAt, EYE } from './structure.js';
const path = [
  [65.4, 15.6, 'Entrance gate', [50, 11, 5.5]], [61, 15.2], [59.6, 14], [58.6, 13, 'Garden and car shed', [51, 21.4, 4]], [47, 13], [45, 13], [40, 13], [37.6, 13.05, 'Sitout', [37.5, 4, 2.5]], [36, 13.05], [33, 13.05],
  [31, 12.7, 'Living room', [25, 5, 3]], [30, 14.5], [29, 15.6, 'Double-height space', [21, 25, 11]], [25, 13.3], [21.5, 12.6],
  [19.9, 10.6, 'Dining', [17.3, 4.5, 3]], [16, 9.9], [13.5, 9.2], [10.8, 8.9], [9.2, 7.6], [8.4, 6, 'Kitchen', [2.5, 4, 3.4]], [9.2, 7.6], [10.8, 8.9], [13.5, 9.5],
  [14.6, 12.4, 'Pooja', [14.75, 18.6, 4]], [13.5, 13.3], [10.4, 13.6], [9.4, 14.9, 'Master bedroom, ground floor', [3.5, 21, 3]], [10.4, 13.6], [13.5, 13.3], [17, 13.2], [19.4, 14.2],
  [19.75, 16], [19.75, 24], [20.2, 26.1], [26.2, 26.2, 'Stair landing', [26, 14, 3]], [32.2, 26.1], [32.75, 24], [32.75, 17], [32.4, 14.2], [33, 13.25], [36.7, 13.25, 'Balcony', [48, 14, -4]], [33, 13.25], [32, 14.6],
  [27.5, 14.6, 'Upstairs passage', [25, 25, 3]], [21, 14.2], [19.5, 13], [19.5, 9.5], [21.8, 7.5], [22.9, 5.2, 'Front bedroom', [29.5, 8.5, 2.5]], [21.8, 7.5], [19.5, 9.5], [19.5, 13], [18.6, 13.25], [12.5, 13.25],
  [10.2, 14.4], [9.4, 15.3, 'Master bedroom, first floor', [3.5, 21, 3]], [8.6, 13.4], [8.6, 9.2, 'Terrace', [3, 5, 2.5]], [8.6, 13.4], [9.4, 15.3], [9.4, 17.6], [10.5, 18.6], [12.6, 18.6], [13.3, 18.6, 'Dressing area', [16, 16.4, 4]],
];
export const tourStops = path.filter((p) => p[2]).map((p) => p[2]);
export function buildTour() {
  const pts = [], stops = [];
  let y = H.site;
  path.forEach((n, i) => {
    const [x1, z1] = sheet(n[0], n[1]);
    if (i > 0) {
      const [x0, z0] = sheet(path[i - 1][0], path[i - 1][1]), len = Math.hypot(x1 - x0, z1 - z0), k = Math.max(1, Math.ceil(len / 0.05));
      for (let j = 1; j <= k; j++) { const x = x0 + ((x1 - x0) * j) / k, z = z0 + ((z1 - z0) * j) / k; y = groundAt(x, z, y); pts.push([x, y, z]); }
    } else { y = groundAt(x1, z1, y); pts.push([x1, y, z1]); }
    if (n[2]) { const [lx, lz] = sheet(n[3][0], n[3][1]); stops.push({ name: n[2], at: pts.length - 1, look: [lx, y + n[3][2] * FT, lz] }); }
  });
  // round the corners and smooth the stairs
  const smooth = (w) => pts.map((_, i) => { const s = [0, 0, 0]; let c = 0; for (let j = Math.max(0, i - w); j <= Math.min(pts.length - 1, i + w); j++) { c++; for (let a = 0; a < 3; a++) s[a] += pts[j][a]; } return s.map((v) => v / c); });
  const sm = smooth(8);
  return { raw: pts, pts: sm.map((p) => [p[0], p[1] + EYE - 0.05, p[2]]), stops, step: 0.05 };
}
