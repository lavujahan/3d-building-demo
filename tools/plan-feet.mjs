// Measurements from the two plan pictures in drawings/. Written dimensions are used first; the rest is scaled from the lines.
// Unit: feet. p = rear wall (0) towards the road (43); q = left (0) to right (28.5), as on the paper.
const door = (a, b, hinge, swing) => ({ k: 'door', a, b, hinge, swing });
const win = (a, b, sill = 3) => ({ k: 'window', a, b, sill });
const gap = (a, b) => ({ k: 'gap', a, b });
export const size = { p: 43, q: 28.5 };
// No boundary is drawn; the owner confirmed this layout fits. 4' open at the sides and rear, 19' in front of the steps so a car fits. The compound wall stands just inside this line.
export const plot = [[-4, -4], [62, -4], [62, 32.5], [-4, 32.5]];
export const compound = { thick: 0.75, high: 5.5, low: 4.3, open: [10.2, 26.4], track: 61, gate: 4.5, wood: [4, 13.5], bars: [19.6, 26.6] }; // high: side and rear walls; low: stone front wall; open: q range of the entrance; wood, bars: where the two sliding gates stand
export const parking = [44, 61, 16.4, 26.4]; // one car, straight in from the main gate (added on request)
// ASSUMED: there is no section. 21 risers are drawn inside, so 10'6" floor to floor gives 6" risers.
export const heights = { road: -0.5, site: 0, ground: 1.5, first: 12, roof: 22.5, slab: 0.42, parapet: 3, head: 7 };
// wall: [p1, p2, q1, q2, openings, height?]; opening a..b runs along the wall; swing is the way the leaf opens
const cols = [[0, 1.5, 11.25, 11.75], [0, 1.5, 28, 28.5], [10.5, 12, 11.25, 11.75], [11.5, 12, 0, 1.5], [11.5, 12, 27, 28.5], [17.5, 19, 0, 0.5], [17.5, 18, 14.75, 16.25], [17.5, 18, 27, 28.5], [33.5, 35, 0, 0.5], [34.5, 35, 14.75, 16.25], [33.5, 35, 28, 28.5]];
const open1 = [12, 34.5, 0.5, 28]; // living, dining, stair hall and pooja read as one space
export const floors = [
  {
    key: 'G', name: 'Ground floor', level: 'ground', area: [[0, 35, 0, 28.5]],
    walls: [
      [0, 0.5, 0, 28.5, [win(2.96, 5.95, 3.5), win(13.75, 16.75)]],
      [0.5, 35, 0, 0.5, [win(7.3, 10.3, 3.5), win(14, 17), win(23.05, 29.05)]],
      [0.5, 35, 28, 28.5, [win(3.53, 9.53), win(13.85, 15.85, 4.5), win(20.1, 26.05), win(26.15, 32.1)]],
      [34.5, 35, 0.5, 28, [door(11.4, 14.7, 'b', 'p-')]],
      [0.5, 12, 11.25, 11.75, []],
      [11.5, 12, 11.75, 28, [door(11.85, 14.75, 'a', 'p-'), door(23.57, 25.9, 'a', 'p+')]],
      [17.5, 18, 14.75, 28, []],
      [12, 17.5, 19.5, 20.5, []],
    ],
    cols: [[0, 1.5, 0, 0.5], ...cols],
    rooms: [
      { id: 'g-hall', name: 'Living and dining', type: 'hall', r: [12, 34.5, 0.5, 14.75], sh: [0.5, 34.5, 0.5, 28], label: `14'3" × 22'6"`, eye: [32, 12.8] },
      { id: 'g-double', name: 'Double-height space', type: 'double', r: [18, 34.5, 14.75, 28], sh: open1, tall: true, label: `13'3" × 16'6"`, eye: [29.6, 15.4] },
      { id: 'g-kitchen', name: 'Kitchen', type: 'kitchen', r: [0.5, 12, 0.5, 11.25], sh: [0.5, 34.5, 0.5, 11.25], label: `10'9" × 11'6"`, eye: [9.3, 8.3] },
      { id: 'g-bed1', name: 'Master bedroom (ground)', type: 'bed', r: [0.5, 11.5, 11.75, 28], label: `16'3" × 11'0"`, eye: [10, 15] },
      { id: 'g-pooja', name: 'Pooja', type: 'pooja', r: [12, 17.5, 14.75, 19.5], sh: [12, 17.5, 0.5, 19.5], label: `4'9" × 5'6"`, eye: [14.75, 14.95], look: [14.75, 18.5] },
      { id: 'g-t1', name: 'Toilet 1', type: 'toilet', r: [12, 17.5, 20.5, 28], label: `7'6" × 5'6"`, eye: [16.7, 21.3], look: [13.6, 26.6] },
      { id: 'g-sitout', name: 'Sitout', type: 'open', roofed: true, r: [35, 41, 0, 16], label: `16'0" × 6'0"`, eye: [38.3, 14.4] },
    ],
    slab: [[0, 35, 0, 28.5], [35, 41, 0, 16]],
  },
  {
    key: '1', name: 'First floor', level: 'first', area: [[0, 35, 11.25, 28.5], [11.5, 35, 0, 11.25]],
    walls: [
      [0, 0.5, 11.25, 28.5, [win(11.85, 14.75)]],
      [0, 0.5, 0, 11.25, [], 3.5], [0.5, 11.5, 0, 0.5, [], 3.5], // terrace parapet
      [11.5, 35, 0, 0.5, [win(13.97, 15.96, 4.5), win(23.4, 29.4)]],
      [0.5, 35, 28, 28.5, [win(2.76, 8.75), win(14.1, 16.1, 4.5), win(19.95, 25.9), win(26, 31.9)]],
      [34.5, 35, 0.5, 28, [win(2.95, 8.97), door(11.8, 14.72, 'a', 'p-')]], // drawn as a window; made a door to the balcony and the stair to the roof, on request
      [0.5, 12, 11.25, 11.75, [win(2.76, 6), door(7.1, 10.1, 'a', 'q+')]], // door to the terrace added on request; the drawn window ran to 8.75
      [11.5, 12, 0.5, 11.25, []],
      [11.5, 12, 14.75, 28, [gap(17.4, 19.9)]],
      [12, 34.5, 11.25, 11.75, [door(18.07, 20.9, 'a', 'q-')]],
      [17.5, 18, 0.5, 11.25, [door(4.83, 7.25, 'a', 'p-')]],
      [17.5, 18, 11.75, 28, [door(11.85, 14.65, 'a', 'p-')]],
      [12, 17.5, 14.75, 15.08, []],
      [12, 17.5, 19.92, 20.5, [door(12.1, 14.45, 'a', 'q+')]],
    ],
    cols,
    rooms: [
      { id: 'f-bed1', name: 'Front bedroom', type: 'bed', r: [18, 34.5, 0.5, 11.25], label: `10'9" × 16'3"`, eye: [21.4, 9.8] },
      { id: 'f-bed2', name: 'Master bedroom (first)', type: 'bed', r: [0.5, 11.5, 11.75, 28], label: `16'3" × 11'0"`, eye: [10.3, 14.6] },
      { id: 'f-pass', name: 'Passage', type: 'pass', r: [18, 34.5, 11.75, 17], sh: [18, 34.5, 11.75, 28], label: `5'3" wide`, eye: [30.4, 16], look: [25, 12.75] },
      { id: 'f-void', name: 'Open to below', type: 'void', hidden: true, r: [18, 34.5, 17, 28], sh: [18, 34.5, 11.75, 28], tall: true, label: 'Double height', eye: [26, 20] },
      { id: 'f-lobby', name: 'Entry', type: 'lobby', hidden: true, r: [11.5, 17.5, 11.75, 14.75], sh: [0.5, 17.5, 11.75, 14.75], label: `3'0" wide`, eye: [15, 13.2] },
      { id: 'f-dress', name: 'Dress', type: 'dress', r: [12, 17.5, 15.08, 19.92], label: `4'10" × 5'6"`, eye: [12.1, 18.7], look: [16, 16.9] },
      { id: 'f-t1', name: 'Toilet 2', type: 'toilet', r: [12, 17.5, 0.5, 11.25], label: `10'9" × 5'6"`, eye: [13.2, 10.5], look: [15.4, 4.5] },
      { id: 'f-t2', name: 'Toilet 3', type: 'toilet', r: [12, 17.5, 20.5, 28], label: `7'6" × 5'6"`, eye: [13, 21.4], look: [15.7, 25.8] },
      { id: 'f-terrace', name: 'Terrace', type: 'open', r: [0.5, 11.5, 0.5, 11.25], label: `10'9" × 11'0"`, eye: [7, 1.3], look: [6, 11] },
      { id: 'f-balcony', name: 'Balcony', type: 'open', r: [35, 41, 0, 16.65], label: `16'8" × 6'0"`, eye: [38.6, 15.4] },
    ],
    // floor plate around the double-height opening, then the balcony
    slab: [[0, 18, 0, 17], [0, 18, 17, 28.5], [18, 35, 0, 17], [34.5, 35, 17, 28.5], [18, 34.5, 28, 28.5], [35, 41, 0, 16.65]],
  },
];
export const roof = [[0, 35, 11.25, 28.5], [11.5, 35, 0, 11.25], [35, 38, 13.65, 16.65]]; // last: small landing where the outside stair arrives (assumed)
// flight a climbs to the right, landing, flight b climbs back to the left
export const stairs = [
  { id: 'inside', floor: 0, from: 'ground', to: 'first', a: [18, 21.5], b: [31, 34.5], q0: 24.5 - 25 / 3, q1: 24.5, landing: [18, 34.5, 24.5, 28], na: 11, nb: 10, tread: 10 / 12 },
  { id: 'terrace', floor: 1, from: 'first', to: 'roof', a: [38, 41], b: [35, 38], q0: 16.65, q1: 25, landing: [35, 41, 25, 28.5], na: 11, nb: 11, tread: 0.835 },
];
export const frontSteps = [[41, 42, 0, 16, 1], [42, 43, 0, 16, 0.5]]; // last number: height in feet
export const garden = [35, 43, 16, 28.5];
