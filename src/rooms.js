// Furniture positions in plan feet: [part, p, q, width, depth, height, facing, floor, option]
// width runs across the front of the piece; facing is where its front looks: 'p+' road, 'p-' rear, 'q+' right, 'q-' left.
// Positions follow the furniture drawn on the plans; designs, and pieces marked (added), are a proposal.
import { sheet, FT, H } from './units.js';
const G = 0, F = 1;
const list = [
  // ground: living and dining
  ['tv', 33.85, 5.7, 9.6, 1.3, 1.6, 'p-', G], ['sofa', 23.2, 7.1, 8.4, 2.8, 2.7, 'p+', G, '#cfc5b6'], ['sofa', 27.1, 1.95, 4.6, 2.8, 2.7, 'q+', G, '#8d8580'],
  ['table', 27.7, 7, 3.6, 2, 1.3, 'p+', G], ['plant', 22.5, 1.5, 1.3, 1.3, 4, 'p+', G, 'rubber'],
  ['dining', 17.6, 5.5, 5.4, 5, 2.5, 'p+', G], ['basin', 13, 1.17, 1.6, 1.3, 2.8, 'q+', G],
  ['stool', 13.1, 3.9, 1.2, 1.2, 2.2, 'p-', G], ['stool', 13.1, 6.1, 1.2, 1.2, 2.2, 'p-', G],
  // ground: kitchen
  ['counter', 1.5, 5.88, 10.7, 2, 2.85, 'p+', G, 'oven'], ['counter', 4.5, 1.5, 4, 2, 2.85, 'q+', G, 'hob'], ['counter', 8.97, 1.5, 4.94, 2, 2.85, 'q+', G, 'sink'], ['counter', 11, 4.9, 4.8, 2, 2.85, 'p-', G, 'plain'],
  ['uppers', 4.5, 1.08, 4, 1.15, 2.5, 'q+', G], ['uppers', 1.08, 8.8, 4.8, 1.15, 2.5, 'p+', G, 'nohood'], ['fridge', 5.9, 10.07, 3.2, 2.3, 6, 'q-', G],
  // ground: master bedroom
  ['bed', 3.9, 20.4, 5.8, 6.7, 3.4, 'p+', G, { c: '#a8722c', edge: '#6b2226', wall: 'mist', board: 'pearl', head: 'leather' }], ['bedside', 1.2, 16.75, 1.3, 1.3, 1.7, 'p+', G], ['bedside', 1.2, 24.05, 1.3, 1.3, 1.7, 'p+', G],
  ['wardrobe', 4.4, 12.77, 7.4, 2, 8.6, 'q+', G], ['lowunit', 6, 26.98, 10.8, 2, 2.7, 'q-', G], ['tv', 10.83, 19.7, 5, 1.3, 1.6, 'p-', G],
  // ground: pooja, toilet, sitout
  ['altar', 14.75, 18.82, 4.6, 1.3, 3, 'q-', G], ['vilakku', 12.95, 17.35, 1, 1, 2.5, 'q-', G, 'manjal'], ['vilakku', 16.55, 17.35, 1, 1, 2.5, 'q-', G], ['uruli', 39.6, 5.6, 1.6, 1.6, 0.8, 'p+', G],
  ['basin', 12.68, 22, 1.6, 1.3, 2.8, 'p+', G], ['wc', 16.38, 26.5, 1.3, 2.2, 2.6, 'p-', G], ['shower', 17.27, 22, 0.8, 0.4, 6.8, 'p-', G],
  ['armchair', 37.4, 2.3, 2.6, 2.6, 2.7, 'q+', G, '#8d8580'], ['armchair', 37.4, 8.9, 2.6, 2.6, 2.7, 'q-', G, '#8d8580'], ['cafe', 37.4, 5.6, 2.2, 2.2, 1.7, 'p+', G], ['plant', 36.1, 15.2, 1.2, 1.2, 3.4, 'p+', G, 'areca'],
  // first: front bedroom
  ['bed', 28.7, 7.85, 5.8, 6.7, 3.4, 'q-', F, { c: '#6e2430', edge: '#c39a3c', wall: 'greige', board: 'fluted', head: 'hide' }], ['bedside', 25.05, 10.55, 1.3, 1.3, 1.7, 'q-', F], ['bedside', 32.35, 10.55, 1.3, 1.3, 1.7, 'q-', F],
  ['wardrobe', 19.02, 2.6, 4.1, 2, 8.6, 'p+', F], ['armchair', 32.6, 2.2, 2.6, 2.6, 2.7, 'q+', F, '#a98f86'],
  // first: master bedroom, dress
  ['bed', 3.9, 20.55, 5.8, 6.7, 3.4, 'p+', F, { c: '#28596a', edge: '#b5622f', wall: 'mist', board: 'slate', head: 'leather' }], ['bedside', 1.2, 16.9, 1.3, 1.3, 1.7, 'p+', F], ['bedside', 1.2, 24.2, 1.3, 1.3, 1.7, 'p+', F],
  ['lowunit', 6, 26.98, 10.8, 2, 2.7, 'q-', F], ['dresser', 10.82, 23, 3.4, 1.3, 2.6, 'p-', F],
  ['wardrobe', 14.75, 16.1, 5.4, 2, 8.6, 'q+', F], ['wardrobe', 16.48, 18.52, 2.7, 2, 8.6, 'p-', F],
  // first: toilets
  ['basin', 12.68, 5.7, 1.6, 1.3, 2.8, 'p+', F], ['wc', 16.38, 9.2, 1.3, 2.2, 2.6, 'p-', F], ['shower', 17.27, 2.7, 0.8, 0.4, 6.8, 'p-', F],
  ['basin', 12.68, 26.4, 1.6, 1.3, 2.8, 'p+', F], ['wc', 16.38, 22.8, 1.3, 2.2, 2.6, 'p-', F], ['shower', 17.27, 26.2, 0.8, 0.4, 6.8, 'p-', F],
  // first: passage, terrace, balcony (added)
  ['loom', 25.6, 12.32, 3.5, 1.05, 2.5, 'q+', F], ['plant', 30.2, 12.5, 1.3, 1.3, 4, 'p+', F, 'monstera'], ['armchair', 3, 2.4, 2.6, 2.6, 2.7, 'q+', F, '#8d8580'], ['armchair', 3, 9, 2.6, 2.6, 2.7, 'q-', F, '#8d8580'], ['cafe', 3, 5.7, 2.2, 2.2, 1.7, 'p+', F],
  ['plant', 10.6, 1.4, 1.3, 1.3, 3.6, 'p+', F, 'snake'], ['plant', 40, 1.1, 1.3, 1.3, 3, 'p+', F, 'areca'], ['plant', 36, 9.9, 1.3, 1.3, 3, 'p+', F, 'snake'],
];
export const kolams = [[14.75, 16.55, 1.25], [37.6, 13.1, 1.6]]; // p, q, radius in feet: in front of the pooja, and outside the main door
// drawings on walls: [name, p, q of the wall face, height of the centre in feet from the site, width, height, facing, floor]
// the three on the stair climb with the steps; the last is on the upper wall, so it opens with the first floor
export const pictures = [['paddy', 32.25, 0.5, 17.6, 3.6, 2.66, 'q+', F], ['rivers', 18, 17.55, 7.4, 3, 2.24, 'p+', G], ['falls', 18, 21, 10.05, 3, 2.24, 'p+', G], ['hills', 18, 24.45, 13.3, 3, 2.24, 'p+', F]];
export const angle = { 'p+': 0, 'p-': Math.PI, 'q+': Math.PI / 2, 'q-': -Math.PI / 2 };
export const furniture = list.map(([part, p, q, w, d, h, face, floor, opt]) => {
  const [x, z] = sheet(p, q), W = w * FT, D = d * FT, side = face[0] === 'q', hx = (side ? D : W) / 2, hz = (side ? W : D) / 2;
  return { part, floor, x, z, y: floor ? H.first : H.ground, w: W, d: D, h: h * FT, rot: angle[face], opt, x0: x - hx, x1: x + hx, z0: z - hz, z1: z + hz };
});
// pieces that block walking
export const blocks = furniture.filter((f) => !['uppers', 'shower'].includes(f.part))
  .map((f) => ({ x0: f.x0, x1: f.x1, z0: f.z0, z1: f.z1, y0: f.y, y1: f.y + Math.max(f.h, 0.6) }));
// top terrace: centres of the water tank stand and the solar heater (p, q), and the space they take
export const roofPlaces = { tank: sheet(3.15, 25.45), heater: sheet(4.4, 17.2) };
{ const add = ([x, z], x0, x1, z0, z1, h) => blocks.push({ x0: x + x0, x1: x + x1, z0: z + z0, z1: z + z1, y0: H.roof, y1: H.roof + h }); add(roofPlaces.tank, -0.88, 0.75, -0.78, 1.0, 2.8); add(roofPlaces.heater, -1.15, 1.1, -0.98, 0.98, 1.6); }
