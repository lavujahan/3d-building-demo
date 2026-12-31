import { B, FT, H } from './units.js';
import { openings } from './structure.js';
const ft = (m) => { const i = Math.round((m / FT) * 12); return `${Math.floor(i / 12)}'${i % 12 ? ` ${i % 12}"` : ''}`; };
const count = (i, k) => openings.filter((o) => o.floor === i && o.k === k).length;
const sq = (a) => `${a.sqft.toLocaleString('en-IN')} sq ft (${a.sqm} m²)`, X = B.extra;
export const totalText = `${X.total.sqft.toLocaleString('en-IN')} sq ft on two floors`;
export const floorFacts = B.floors.map((f, i) => ({
  name: f.name, key: f.key,
  rows: [
    ['Area inside outer walls', sq(f.area)],
    ...(i === 0 ? [['Sitout', sq(X.sitout)], ['Garden', sq(X.garden)], ['Inside staircase', '21 risers, 10" treads']] : [['of which open to below', sq(X.void)], ['Terrace', sq(X.terrace)], ['Balcony', sq(X.balcony)], ['Outside staircase', '22 risers, 10" treads']]),
    ['Doors', String(count(i, 'door'))], ['Windows', String(count(i, 'window'))], ['Main walls', '6" thick'], ['Columns drawn', String(f.cols.length)], ['Floor to floor', `${ft(H.first - H.ground)} (assumed)`],
  ],
  rooms: f.rooms.filter((r) => !r.hidden).map((r) => ({ name: r.name, label: r.label })),
}));
export const toCheck = [
  { floor: 0, text: 'The long wardrobe on the right wall of the bedroom covers its window. The model shows a low unit under the window instead.' },
  { floor: 0, text: 'The stair landing crosses the tall windows on the right wall about half way up. Fix the window heights with the landing.' },
  { floor: 0, text: 'The pooja side facing the living area is a single line with no wall or door, so it is shown open.' },
  { floor: 0, text: 'The space between pooja and toilet is 1 foot, with a 4" strip hatched inside. It is modelled as solid wall; confirm what it is.' },
  { floor: 0, text: `The plan is titled 41' long on one side and 43' on the other. 43' includes the two front steps.` },
  { floor: 1, text: 'The plan has no way out to the balcony. The passage window is now a door, so the outside staircase to the roof can be used. Confirm this change.' },
  { floor: 1, text: `The plan has no door to the rear terrace. A 3' door from the master bedroom is added and the window beside it is shortened from 6' to 3'3". Confirm this change.` },
  { floor: 1, text: `The front bedroom is labelled 16'3" long but is drawn 16'6".` },
  { floor: 1, text: 'The long wardrobe on the right wall of the master bedroom covers its window. A low unit is shown.' },
  { floor: 1, text: 'No columns are drawn under the balcony or the outside staircase. The new front shows two slim columns at the sitout and a white frame around the balcony; the structural engineer must confirm how they are held.' },
  { floor: 0, text: `The car shed is an added proposal, 14'5" × 11'5" and 8' to 9' high. The bamboo frame, its roof sheet, footings and wind fixing need a structural engineer, and the car charger a licensed electrician.` },
  { floor: -1, text: 'No section or elevation was supplied. Floor heights, window heights, parapet, sunshades and outside colours are assumed.' },
  { floor: -1, text: `No plot boundary, compound wall, gate, north arrow or road is marked. The sitout side is taken as the road front, with 4' open at the sides and rear and 19' in front of the steps for the car. The owner has confirmed that the 36'6" × 66' layout fits the plot; the exact boundary still comes from the site survey.` },
];
