import * as THREE from 'three';
import { drawing } from './art.js';
// All surfaces are drawn here, so the viewer needs no picture downloads.
let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
function canvas(size, fn) { const c = document.createElement('canvas'); c.width = c.height = size; fn(c.getContext('2d'), size); return c; }
function tex(c, metres, color = true) {
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / metres, 1 / metres);
  t.anisotropy = 8; if (color) t.colorSpace = THREE.SRGBColorSpace; return t;
}
function speck(g, s, n, cols, r0, r1, a) {
  for (let i = 0; i < n; i++) {
    g.globalAlpha = a * rnd(); g.fillStyle = cols[(rnd() * cols.length) | 0];
    const r = r0 + rnd() * (r1 - r0), x = rnd() * s, y = rnd() * s;
    for (const ox of [-s, 0, s]) for (const oy of [-s, 0, s]) {
      if (x + ox + r < 0 || x + ox - r > s || y + oy + r < 0 || y + oy - r > s) continue;
      g.beginPath(); g.arc(x + ox, y + oy, r, 0, 7); g.fill();
    }
  }
  g.globalAlpha = 1;
}
function tiles(base, joint, n, vein, vary = 5) {
  return (g, s) => {
    const t = s / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      g.fillStyle = base; g.fillRect(i * t, j * t, t, t);
      g.fillStyle = rnd() > 0.5 ? '#fff' : '#000'; g.globalAlpha = (rnd() * vary) / 100; g.fillRect(i * t, j * t, t, t); g.globalAlpha = 1;
      if (vein) {
        g.save(); g.beginPath(); g.rect(i * t, j * t, t, t); g.clip(); g.strokeStyle = vein;
        for (let k = 0; k < 5; k++) {
          g.globalAlpha = 0.05 + rnd() * 0.12; g.lineWidth = 1 + rnd() * 5; g.beginPath();
          let x = i * t + rnd() * t, y = j * t; g.moveTo(x, y);
          while (y < (j + 1) * t) { x += (rnd() - 0.45) * 40; y += 24; g.lineTo(x, y); }
          g.stroke();
        }
        g.restore(); g.globalAlpha = 1;
      }
    }
    g.strokeStyle = joint; g.lineWidth = Math.max(2, s / 340);
    for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * t, 0); g.lineTo(i * t, s); g.moveTo(0, i * t); g.lineTo(s, i * t); g.stroke(); }
  };
}
const woodFn = (a, b) => (g, s) => {
  g.fillStyle = a; g.fillRect(0, 0, s, s); g.strokeStyle = b;
  for (let i = 0; i < 150; i++) {
    g.globalAlpha = 0.05 + rnd() * 0.16; g.lineWidth = 0.6 + rnd() * 3;
    const x = rnd() * s, w = 3 + rnd() * 9, f = 1 + ((rnd() * 2) | 0); g.beginPath();
    for (let y = 0; y <= s; y += 16) g.lineTo(x + Math.sin((y / s) * 6.283 * f + i) * w, y);
    g.stroke();
  }
  g.globalAlpha = 1;
};

// dark rubble stone with recessed joints; the same stones give the colour and the relief
const rubble = (relief) => (g, s) => {
  let k = 31; const r = () => { k = (k * 16807) % 2147483647; return k / 2147483647; };
  const n = 7, c = s / n, P = []; for (let i = 0; i < n * n; i++) P.push([(i % n + 0.12 + r() * 0.76) * c, (((i / n) | 0) + 0.12 + r() * 0.76) * c, 0.7 + r() * 0.6, r()]);
  const im = g.createImageData(s, s), wave = 6.283 / s;
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
    const wx = x + Math.sin(y * wave * 9) * 5 + Math.sin(y * wave * 23) * 2, wy = y + Math.sin(x * wave * 8) * 5 + Math.sin(x * wave * 21) * 2, gx = Math.floor(wx / c), gy = Math.floor(wy / c); let a = 1e9, b = 1e9, w = null;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const X = gx + i, Y = gy + j, p = P[((Y + n) % n) * n + ((X + n) % n)], dx = wx - p[0] - (X - ((X + n) % n)) * c, dy = wy - p[1] - (Y - ((Y + n) % n)) * c, d = Math.sqrt(dx * dx * 0.7 + dy * dy * 1.3); if (d < a) { b = a; a = d; w = p; } else if (d < b) b = d; }
    const edge = Math.min(1, (b - a) / 13), f = w[3] * 40, rough = 0.5 + 0.13 * Math.sin((x * 5 + y * 3) * wave + f + 2 * Math.sin((y * 7 - x * 2) * wave + f)) + 0.1 * Math.sin((y * 11 - x * 6) * wave + f * 2 + 1.7 * Math.sin((x * 13 + y * 4) * wave)) + (r() - 0.5) * 0.4, o = (y * s + x) * 4; let R, G, B;
    if (relief) R = G = B = edge * (150 + rough * 90); else { const l = (0.35 + 0.65 * edge) * w[2] * (0.72 + rough * 0.5), warm = w[3] > 0.72 ? 12 : 0; R = (92 + warm) * l; G = (93 + warm * 0.4) * l; B = (92 - warm * 0.5) * l; }
    im.data[o] = R; im.data[o + 1] = G; im.data[o + 2] = B; im.data[o + 3] = 255;
  }
  g.putImageData(im, 0, 0);
};
const pavers = (g, s) => { // long grey pavers laid like brickwork
  g.fillStyle = '#5d5c58'; g.fillRect(0, 0, s, s); const n = 9, h = s / n, w = s / 3;
  for (let j = 0; j < n; j++) for (let i = -1; i < 3; i++) { const v = 118 + ((i + 3) % 3 * 37 + j * 53) % 23; g.fillStyle = `rgb(${v + 2},${v + 1},${v - 3})`; const x = (i + (j % 3) / 3) * w; for (const o of i < 0 ? [0, s] : [0]) g.fillRect(x + o + 2.5, j * h + 2.5, w - 5, h - 5); }
  speck(g, s, 7000, ['#5a5955', '#a9a79f'], 0.6, 2, 0.35);
};
const marble = (base, vein, n, soft = 1) => (g, s) => {
  g.fillStyle = base; g.fillRect(0, 0, s, s); g.strokeStyle = vein; g.lineCap = g.lineJoin = 'round';
  const line = (x, y, a, len) => { const p = [[x, y]]; for (let k = 0; k < len; k++) { x += Math.cos(a) * 9; y += Math.sin(a) * 9; a += (rnd() - 0.5) * 0.55; p.push([x, y]); } return p; };
  const stroke = (p, w, al) => { g.globalAlpha = al * soft; g.lineWidth = w; for (const ox of [-s, 0, s]) for (const oy of [-s, 0]) { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x + ox, y + oy) : g.moveTo(x + ox, y + oy))); g.stroke(); } };
  for (let i = 0; i < n; i++) {
    const a = 0.95 + (rnd() - 0.5) * 0.5, p = line(rnd() * s, rnd() * s, a, 60 + rnd() * 60);
    for (let w = 46; w > 4; w *= 0.72) stroke(p, w, 0.022); stroke(p, 2.2, 0.3); // soft shadow, then the fine vein
    for (let k = 0; k < 5; k++) { const [x, y] = p[(rnd() * p.length) | 0], q = line(x, y, a + (rnd() - 0.5) * 1.8, 14 + rnd() * 26); stroke(q, 9, 0.03); stroke(q, 1.1, 0.24); }
  }
  g.globalAlpha = 1;
};
const flutes = (light, mid, deep, n, grain) => (g, s) => {
  const t = s / n; for (let i = 0; i < n; i++) { const l = g.createLinearGradient(i * t, 0, (i + 1) * t, 0); l.addColorStop(0, deep); l.addColorStop(0.16, mid); l.addColorStop(0.5, light); l.addColorStop(0.84, mid); l.addColorStop(1, deep); g.fillStyle = l; g.fillRect(i * t, 0, t + 1, s); }
  if (grain) for (let i = 0; i < 420; i++) { g.globalAlpha = 0.12 * rnd(); g.fillStyle = grain; g.fillRect(rnd() * s, rnd() * s, 1 + rnd() * 1.5, 40 + rnd() * 200); } g.globalAlpha = 1;
};
const herring = (cols) => (g, s) => { // 8 x 8 cells repeat; planks are 4 cells long
  const c = s / 8, plank = (x, y, w, h, v) => { const col = cols[(rnd() * cols.length) | 0], sd = [...Array(9)].map(() => [rnd(), rnd()]); for (const ox of [-s, 0, s]) for (const oy of [-s, 0, s]) { const X = x + ox, Y = y + oy; if (X + w < 0 || X > s || Y + h < 0 || Y > s) continue; g.fillStyle = col; g.fillRect(X, Y, w, h); g.fillStyle = '#1d0f08'; for (const [a, b] of sd) { g.globalAlpha = 0.05 + b * 0.09; if (v) g.fillRect(X + a * w, Y, 1.5 + b * 3, h); else g.fillRect(X, Y + a * h, w, 1.5 + b * 3); } g.globalAlpha = 0.55; g.strokeStyle = '#2a170d'; g.lineWidth = 2; g.strokeRect(X, Y, w, h); g.globalAlpha = 1; } };
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const k = (i - j + 8) % 8; if (k === 0) plank(i * c, j * c, 4 * c, c, false); if (k === 7) plank(i * c, j * c, c, 4 * c, true); }
};
const planks = (cols) => (g, s) => { const n = 8, h = s / n; for (let j = 0; j < n; j++) { const off = rnd() * s; for (const o of [0, s / 2]) for (const w of [-s, 0]) { g.fillStyle = cols[(j * 2 + (o ? 1 : 0)) % cols.length]; const x = off + o + w; g.fillRect(x, j * h, s / 2, h); g.globalAlpha = 0.4; g.strokeStyle = '#7a5a3c'; g.lineWidth = 1.5; g.strokeRect(x, j * h, s / 2, h); g.globalAlpha = 1; } } for (let i = 0; i < 260; i++) { g.globalAlpha = 0.09 * rnd(); g.fillStyle = '#6a4526'; g.fillRect(rnd() * s, rnd() * s, 60 + rnd() * 260, 1 + rnd() * 2); } g.globalAlpha = 1; };
const chevron = (g, s) => { g.fillStyle = '#b9aca0'; g.fillRect(0, 0, s, s); for (const [o, c, a] of [[0, '#75695f', 0.75], [4, '#fff7ee', 0.5]]) { g.strokeStyle = c; g.globalAlpha = a; g.lineWidth = 3; for (let y = -s; y < s * 2; y += s / 13) { g.beginPath(); g.moveTo(0, y + o); g.lineTo(s / 2, y + s * 0.2 + o); g.lineTo(s, y + o); g.stroke(); } } g.globalAlpha = 1; };
const grooves = (g, s) => { g.fillStyle = '#cbbfb3'; g.fillRect(0, 0, s, s); const line = (x, y, w, h) => { g.fillStyle = '#8f8378'; g.fillRect(x, y, w, h); g.fillStyle = '#efe6db'; g.fillRect(x + (w < h ? w : 0), y + (w < h ? 0 : h), w < h ? 2 : w, w < h ? h : 2); }; line(s * 0.36, 0, 4, s); line(s * 0.44, 0, 4, s * 0.62); line(s * 0.5, 0, 4, s * 0.62); line(s * 0.8, 0, 4, s); line(0, s * 0.62, s * 0.8, 4); line(s * 0.8, s * 0.3, s * 0.2, 4); };
// one leaf, stalk end at the bottom: darker towards the edge, midrib, side veins, small colour spots
const leafArt = ({ base, deep, vein, n, slope = 0.2, line, bands }) => (g, s) => {
  let q = 4321; const r = () => (q = (q * 16807) % 2147483647) / 2147483647; const f = g.createLinearGradient(0, 0, s, 0); for (const [o, c] of [[0, deep], [0.3, base], [0.5, base], [0.7, base], [1, deep]]) f.addColorStop(o, c); g.fillStyle = f; g.fillRect(0, 0, s, s);
  for (let i = 0; i < 900; i++) { g.globalAlpha = 0.05 + r() * 0.06; g.fillStyle = r() > 0.5 ? vein : deep; g.beginPath(); g.ellipse(r() * s, r() * s, 3 + r() * 16, 3 + r() * 26, r() * 3, 0, 7); g.fill(); }
  if (bands) { for (let y = 0; y < s; y += 13 + r() * 9) { g.globalAlpha = 0.5; g.strokeStyle = r() > 0.45 ? '#223d28' : '#a9bd94'; g.lineWidth = 3 + r() * 6; g.beginPath(); for (let x = 0; x <= s; x += 16) g.lineTo(x, y + (r() - 0.5) * 11); g.stroke(); } g.globalAlpha = 1; g.fillStyle = '#c9bd62'; g.fillRect(0, 0, s * 0.09, s); g.fillRect(s * 0.91, 0, s * 0.09, s); return; }
  g.strokeStyle = vein; for (let x = 0; x < s; x += n ? 1e9 : 26) { g.globalAlpha = line * 0.7; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, s); g.stroke(); }
  for (let i = 0; i < n; i++) for (const e of [-1, 1]) { const y = s * (1 - (i + 0.35) / n), x = s / 2, up = s * slope; for (const [c, a, w, o] of [[deep, line * 0.8, 5, 4], [vein, line, 2.6, 0]]) { g.strokeStyle = c; g.globalAlpha = a; g.lineWidth = w; g.beginPath(); g.moveTo(x, y + o); g.quadraticCurveTo(x + e * s * 0.28, y - up * 0.35 + o, x + e * s * 0.5, y - up + o); g.stroke(); } }
  g.globalAlpha = 0.85; g.fillStyle = vein; g.beginPath(); g.moveTo(s * 0.485, s); g.lineTo(s * 0.515, s); g.lineTo(s * 0.503, 0); g.lineTo(s * 0.497, 0); g.fill(); g.globalAlpha = 1;
};
const threads = (g, s, a) => { for (let y = 0; y < s; y += 4) { g.fillStyle = y % 8 ? '#000' : '#fff'; g.globalAlpha = a * (0.6 + rnd() * 0.8); g.fillRect(0, y, s, 2); g.fillRect(y, 0, 1.5, s); } g.globalAlpha = 1; };
// Bhavani style jamakkalam: broad bands of strong colour with fine lines between, woven rib across
const jamakkalam = (g, s) => {
  const R = '#9e2529', G = '#1d5a43', K = '#1d1a1b', Y = '#d9a635', W = '#e9dfcc', half = [[K, 3], [Y, 0.6], [R, 5], [W, 0.5], [G, 1], [W, 0.5], [R, 4], [Y, 0.6], [K, 1.6], [Y, 0.6], [G, 6], [W, 0.5], [K, 1], [W, 0.5], [G, 3], [Y, 0.6], [R, 1.6], [Y, 0.6], [K, 4.2], [W, 0.6]], all = [...half, [R, 9], ...[...half].reverse()], sum = all.reduce((a, b) => a + b[1], 0);
  let x = 0; for (const [c, w] of all) { const t = (w / sum) * s; g.fillStyle = c; g.fillRect(x, 0, t + 1, s); x += t; }
  threads(g, s, 0.1); g.globalAlpha = 0.16; g.fillStyle = '#000'; for (let y = 0; y < s; y += 13) g.fillRect(0, y, s, 3); g.globalAlpha = 1;
};
const handloom = (c, edge) => (g, s) => {
  g.fillStyle = c; g.fillRect(0, 0, s, s); const W = '#ebe2d0'; g.globalAlpha = 0.2; g.fillStyle = W; for (let y = 0.24; y < 0.77; y += 0.052) g.fillRect(0, y * s, s, 3); g.globalAlpha = 1;
  for (const f of [0, 1]) { const y = (v, h) => (f ? (1 - v - h) * s : v * s); for (const [v, h, k] of [[0.03, 0.022, W], [0.062, 0.075, edge], [0.147, 0.01, W], [0.165, 0.01, edge]]) { g.fillStyle = k; g.fillRect(0, y(v, h), s, h * s); } g.fillStyle = W; const n = 26, t = s / n; for (let k = 0; k < n; k++) { const a = f ? s - 0.13 * s : 0.13 * s, b = f ? s - 0.075 * s : 0.075 * s; g.beginPath(); g.moveTo(k * t + 5, a); g.lineTo((k + 1) * t - 5, a); g.lineTo((k + 0.5) * t, b); g.fill(); } }
  threads(g, s, 0.09);
};

// darkens corners where the walls, floor and ceiling of a room meet
function cornerShade(m, amount = 0.42) {
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 aRoom; attribute vec2 aRoomY; varying vec4 vRoom; varying vec2 vRoomY; varying vec3 vP; varying vec3 vN;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRoom=aRoom; vRoomY=aRoomY; vP=position; vN=abs(normal);');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec4 vRoom; varying vec2 vRoomY; varying vec3 vP; varying vec3 vN;\nfloat cs(float d,float n){ return n>0.5?1.0:1.0-${amount.toFixed(2)}*exp(-abs(d)*3.4); }`)
      .replace('#include <map_fragment>', '#include <map_fragment>\nif(vRoom.x>-900.0){ diffuseColor.rgb*=max(0.3,cs(vP.x-vRoom.x,vN.x)*cs(vP.x-vRoom.y,vN.x)*cs(vP.z-vRoom.z,vN.z)*cs(vP.z-vRoom.w,vN.z)*cs(vP.y-vRoomY.x,vN.y)*cs(vP.y-vRoomY.y,vN.y)); }');
  };
  m.customProgramCacheKey = () => 'corner' + amount;
  return m;
}

// Cut view: one shared plane, always part of the surface, so switching it on needs no preparation.
export const cutPlane = { value: new THREE.Vector4(0, 0, 0, 1) };
export function cuttable(m) {
  const before = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.onBeforeCompile = (s, r) => {
    before.call(m, s, r); s.uniforms.uCut = cutPlane;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCut;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCut=(modelMatrix*vec4(transformed,1.0)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCut; uniform vec4 uCut;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif(dot(uCut.xyz,vCut)+uCut.w<0.0) discard;');
  };
  m.customProgramCacheKey = () => (key.startsWith('corner') ? key : '') + 'cut'; return m;
}
export const cutDepth = cuttable(new THREE.MeshDepthMaterial());

// dark marble with bold pale veins
const bold = (g, s) => {
  g.fillStyle = '#1d1615'; g.fillRect(0, 0, s, s); speck(g, s, 260, ['#3a2b27', '#0d0a0a', '#4a3831', '#241b1a'], s / 40, s / 9, 0.28); g.lineCap = g.lineJoin = 'round';
  const vein = (x, y, a, len, w, col, al) => { for (let k = 0; k < len; k++) { const nx = x + Math.cos(a) * 7, ny = y + Math.sin(a) * 7, ww = w * (0.35 + Math.abs(Math.sin(k * 0.13 + x)) * 0.9); g.strokeStyle = col; for (const [f, o] of [[3, 0.03], [1.6, 0.1], [1, al * 0.72]]) { g.globalAlpha = o; g.lineWidth = ww * f; for (const ox of [-s, 0, s]) for (const oy of [-s, 0, s]) { if (Math.abs(x + ox - s / 2) > s || Math.abs(y + oy - s / 2) > s) continue; g.beginPath(); g.moveTo(x + ox, y + oy); g.lineTo(nx + ox, ny + oy); g.stroke(); } } x = (nx + s) % s; y = (ny + s) % s; a += (rnd() - 0.5) * 0.34; if (w > 3 && rnd() < 0.05) vein(x, y, a + (rnd() > 0.5 ? 0.8 : -0.8), 18 + rnd() * 40, w * 0.4, col, al * 0.8); } };
  for (let i = 0; i < 6; i++) vein(rnd() * s, rnd() * s, 0.75 + (rnd() - 0.5) * 0.7, 90 + rnd() * 70, 3.5 + rnd() * 5, i % 3 ? '#ddd3c8' : '#b9a899', 0.8);
  for (let i = 0; i < 16; i++) vein(rnd() * s, rnd() * s, rnd() * 6.28, 30 + rnd() * 50, 0.9 + rnd(), '#cdbdac', 0.45); g.globalAlpha = 1;
};
const laminate = (base, a, c) => (g, s) => { g.fillStyle = base; g.fillRect(0, 0, s, s); for (let i = 0; i < 900; i++) { g.globalAlpha = 0.03 + rnd() * 0.09; g.fillStyle = rnd() > 0.5 ? a : c; if (rnd() > 0.35) g.fillRect(0, rnd() * s, s, 0.7 + rnd() * 1.6); else g.fillRect(rnd() * s, 0, 0.7 + rnd(), s); } g.globalAlpha = 1; };
export function makeMaterials() {
  const S = (o) => new THREE.MeshStandardMaterial({ roughness: 0.85, ...o });
  const plaster = tex(canvas(512, (g, s) => { g.fillStyle = '#808080'; g.fillRect(0, 0, s, s); speck(g, s, 5000, ['#fff', '#000'], 1, 3, 0.35); }), 1.6, false);
  const shadow = canvas(128, (g, s) => {
    const d = g.createImageData(s, s), f = (v) => { const e = Math.min(v, 1 - v) / 0.2; return e >= 1 ? 1 : e * e * (3 - 2 * e); };
    for (let i = 0; i < s * s; i++) d.data[i * 4 + 3] = 150 * f((i % s) / (s - 1)) * f(((i / s) | 0) / (s - 1));
    g.putImageData(d, 0, 0);
  });
  const m = {
    ext: S({ color: '#f3f0ea', bumpMap: plaster, bumpScale: 0.6 }),
    trim: S({ color: '#5b5650', roughness: 0.8 }),
    paint: cornerShade(S({ color: '#f3f1ec', roughness: 0.93 })),
    paintWarm: cornerShade(S({ color: '#ebe4d9', roughness: 0.93 })),
    paintCool: cornerShade(S({ color: '#eceae5', roughness: 0.93 })),
    ceil: cornerShade(S({ color: '#faf7f1', roughness: 0.95 }), 0.3),
    floor: cornerShade(S({ map: tex(canvas(1024, (g, s) => { marble('#dedad2', '#a29a8f', 5, 0.4)(g, s); g.strokeStyle = '#b9b3a8'; g.lineWidth = 2; g.strokeRect(0, 0, s, s); }), 1.2), roughness: 0.14 })),
    bathWall: cornerShade(S({ map: tex(canvas(512, (g, s) => { marble('#e6e4df', '#a09c96', 2, 0.5)(g, s); g.strokeStyle = '#c4bbb0'; g.lineWidth = 3; g.strokeRect(0, 0, s, s); }), 1.2), roughness: 0.3 })),
    bathFloor: cornerShade(S({ map: tex(canvas(512, tiles('#87847f', '#615e5a', 4, null, 7)), 1.2), roughness: 0.6 })),
    paving: cornerShade(S({ map: tex(canvas(1024, (g, s) => { tiles('#b7aa98', '#8b7f70', 6, null, 12)(g, s); speck(g, s, 5000, ['#6e6458', '#e4dac9'], 0.6, 2.2, 0.35); }), 1.8), roughness: 0.92 })),
    granite: S({ map: tex(canvas(512, (g, s) => { g.fillStyle = '#26262a'; g.fillRect(0, 0, s, s); speck(g, s, 5000, ['#7d7d85', '#0c0c0e', '#4b4a52'], 0.6, 2.4, 0.7); }), 0.8), roughness: 0.25 }),
    step: S({ map: tex(canvas(512, (g, s) => { g.fillStyle = '#9a9188'; g.fillRect(0, 0, s, s); speck(g, s, 6000, ['#5b544d', '#d8d0c4'], 0.6, 2, 0.6); }), 0.8), roughness: 0.6 }),
    herring: (() => { const t = tex(canvas(1024, herring(['#7d5036', '#6d432b', '#8a5b3f', '#744a32', '#633b26'])), 0.8); t.rotation = Math.PI / 4; return cornerShade(S({ map: t, roughness: 0.34 })); })(),
    oak: cornerShade(S({ map: tex(canvas(1024, planks(['#d3b48d', '#c9a880', '#dabd98', '#c4a279', '#d0b089'])), 1.6), roughness: 0.4 })),
    marble: S({ map: tex(canvas(1024, marble('#efe9df', '#8f7f6d', 8, 1.15)), 1.9), roughness: 0.12, userData: { metric: true } }),
    blackMarble: S({ map: tex(canvas(2048, bold), 2.2), roughness: 0.09, userData: { metric: true } }),
    fluted: S({ map: tex(canvas(512, woodFn('#33251f', '#120b08')), 1), roughness: 0.42, userData: { metric: true } }),
    greigeFlute: S({ map: tex(canvas(512, flutes('#d6cabd', '#c6b9ab', '#8b7e72', 10)), 0.5), roughness: 0.7, userData: { metric: true } }),
    grooved: S({ map: tex(canvas(1024, grooves), 2.4), roughness: 0.7, userData: { metric: true } }),
    chevron: S({ map: tex(canvas(1024, chevron), 1), roughness: 0.55 }),
    greige: S({ map: tex(canvas(1024, laminate('#c5b59f', '#a8967e', '#ded0bb')), 0.9), roughness: 0.38, userData: { metric: true } }), taupe: S({ color: '#79838f', roughness: 0.3 }), jamakkalam: S({ map: tex(canvas(2048, jamakkalam), 1), roughness: 1 }),
    pearl: S({ color: '#f0eee8', roughness: 0.24 }), slate: S({ color: '#7f8688', roughness: 0.3 }), mist: S({ color: '#8b9497', roughness: 0.62 }), leather: S({ color: '#3b2722', roughness: 0.4 }), hide: S({ color: '#6b5b55', roughness: 0.42 }), mirror: S({ color: '#e6eaea', roughness: 0.02, metalness: 1 }), globe: S({ color: '#ffffff', emissive: '#ffe3b5', emissiveIntensity: 0.6 }), rugPlain: S({ map: tex(canvas(512, (g, s) => { g.fillStyle = '#cfc6b8'; g.fillRect(0, 0, s, s); speck(g, s, 16000, ['#a99f90', '#ece5d9'], 0.7, 2.2, 0.6); }), 0.7), roughness: 1, userData: { metric: true } }),
    copper: S({ color: '#c58a68', roughness: 0.22, metalness: 0.9 }), led: S({ color: '#fff4df', emissive: '#ffd49a', emissiveIntensity: 1.1 }), crystal: S({ color: '#ffffff', roughness: 0.05, metalness: 0.1, emissive: '#fff0d6', emissiveIntensity: 0.55 }),
    charcoal: S({ map: tex(canvas(512, flutes('#62666b', '#53575c', '#2a2c2f', 10)), 0.6), roughness: 0.75, userData: { metric: true } }),
    timber: S({ map: tex(canvas(512, flutes('#a9703f', '#96602f', '#4e2c14', 6, '#3f210e')), 0.6), roughness: 0.55, userData: { metric: true } }),
    bamboo: S({ map: tex(canvas(256, (g, s) => { g.fillStyle = '#b99a58'; g.fillRect(0, 0, s, s); for (let i = 0; i < 60; i++) { g.fillStyle = i % 2 ? '#d0b272' : '#947741'; g.globalAlpha = 0.25; g.fillRect(rnd() * s, 0, 2 + rnd() * 5, s); } g.globalAlpha = 1; for (let k = 0; k < 6; k++) { g.fillStyle = '#6f5729'; g.fillRect(0, (k + 0.5) * (s / 6), s, 4); g.fillStyle = '#dcc48c'; g.fillRect(0, (k + 0.5) * (s / 6) + 4, s, 3); } }), 1), roughness: 0.55 }),
    wood: S({ map: tex(canvas(512, woodFn('#6e4a33', '#2e1a10')), 1), roughness: 0.5 }),
    dark: S({ map: tex(canvas(512, woodFn('#4a3426', '#1d120b')), 1), roughness: 0.45 }),
    frame: S({ color: '#33302e', roughness: 0.45, metalness: 0.3 }),
    // dining and kitchen
    ...Object.fromEntries(['paddy', 'rivers', 'falls', 'hills'].map((n) => { const t = tex(drawing(n), 1); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return [`art_${n}`, S({ map: t, roughness: 0.85 })]; })),
    tank: S({ color: '#1f2123', roughness: 0.48 }), solarTube: S({ color: '#101a2b', roughness: 0.07, metalness: 0.35 }), drum: S({ color: '#e9ebec', roughness: 0.3, metalness: 0.15 }),
    softHide: S({ map: tex(canvas(512, (g, s) => { g.fillStyle = '#8a7468'; g.fillRect(0, 0, s, s); speck(g, s, 5200, ['#77635a', '#9c8679', '#816c61'], 0.8, 2.4, 0.4); }), 1), roughness: 0.52 }), piping: S({ color: '#5d4b43', roughness: 0.5 }), walnut: S({ map: tex(canvas(512, woodFn('#6b4530', '#2c1a10')), 1), roughness: 0.42 }),
    brushed: S({ color: '#c3c6c8', roughness: 0.34, metalness: 0.85 }), iron: S({ color: '#2b2c2e', roughness: 0.55, metalness: 0.35 }), obsidian: S({ color: '#0c0d0f', roughness: 0.06, metalness: 0.2 }), china: S({ color: '#f6f3ec', roughness: 0.16 }), redEnamel: S({ color: '#a3271f', roughness: 0.22 }), amber: S({ color: '#8c4a1c', roughness: 0.12 }), oil: S({ color: '#c99a2e', roughness: 0.08 }),
    napkin: S({ color: '#e8dfcf', roughness: 0.95 }), kora: S({ map: tex(canvas(256, (g, s) => { g.fillStyle = '#c2a877'; g.fillRect(0, 0, s, s); for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { g.fillStyle = (x + y) % 2 ? '#b0945f' : '#d3bb8d'; g.fillRect(x * 8, y * 8, 7, 7); } }), 0.12), roughness: 0.95 }),
    orange: S({ color: '#e07b1c', roughness: 0.55 }), mango: S({ color: '#e3a52b', roughness: 0.45 }), apple: S({ color: '#a8261f', roughness: 0.28 }), banana: S({ color: '#e6c23a', roughness: 0.55 }), tomato: S({ color: '#c4301d', roughness: 0.22 }), chilli: S({ color: '#a52a14', roughness: 1 }), coriander: S({ color: '#9a7d4e', roughness: 1 }), mustard: S({ color: '#35271f', roughness: 0.9 }), sponge: S({ color: '#e2c33d', roughness: 1 }), scrub: S({ color: '#2f6b45', roughness: 1 }),
    steel: S({ color: '#c9ccce', roughness: 0.25, metalness: 0.9 }), black: S({ color: '#17181a', roughness: 0.3 }),
    brass: S({ color: '#b8935a', roughness: 0.3, metalness: 0.85 }),
    white: S({ color: '#f8f8f5', roughness: 0.22 }), cream: S({ color: '#ece3d3', roughness: 0.55 }), linen: S({ color: '#f4efe6', roughness: 0.95 }),
    leaf: S({ color: '#4f7a3a', roughness: 0.8, side: THREE.DoubleSide }), pot: S({ color: '#a9603f' }),
    rug: S({ color: '#a9886a', roughness: 1 }), rugEdge: S({ color: '#6d4c3c', roughness: 1 }), flower: S({ color: '#e39a2d' }),
    flame: S({ color: '#ffd9a0', emissive: '#ffb347', emissiveIntensity: 2 }), lamp: S({ color: '#ffffff', emissive: '#ffe3b5', emissiveIntensity: 0.25 }),
    carPaint: S({ color: '#343940', roughness: 0.2, metalness: 0.45 }), scooter: S({ color: '#2b5b7a', roughness: 0.3, metalness: 0.3 }), rubber: S({ color: '#1b1b1c', roughness: 0.9 }),
    glass: S({ color: '#a9c4cc', roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.3, depthWrite: false }),
    carGlass: S({ color: '#1d2529', roughness: 0.08, metalness: 0.4 }),
    contact: new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(shadow), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -4 }),
    compound: S({ color: '#d6d4ce', bumpMap: plaster, bumpScale: 0.6 }),
    asphalt: S({ map: tex(canvas(512, (g, s) => { g.fillStyle = '#5c5a58'; g.fillRect(0, 0, s, s); speck(g, s, 9000, ['#8d8a86', '#34322f'], 0.6, 2.2, 0.55); }), 3), roughness: 0.96 }),
    lawn: S({ map: tex(canvas(512, (g, s) => { g.fillStyle = '#5f7f3c'; g.fillRect(0, 0, s, s); speck(g, s, 9000, ['#4b6a2e', '#7c9a4c', '#6c8c42'], 0.8, 2.6, 0.5); }), 1.2), roughness: 1 }),
    earth: S({ map: tex(canvas(1024, (g, s) => { g.fillStyle = '#74794a'; g.fillRect(0, 0, s, s); speck(g, s, 160, ['#66733c', '#857f55', '#5f6d38'], 30, 130, 0.35); speck(g, s, 14000, ['#5f7038', '#b3a078', '#7b8a49', '#6b5a3d'], 1, 4, 0.6); }), 14), roughness: 1 }),
    bark: S({ color: '#6f5a45', roughness: 1 }), foliage: S({ color: '#ffffff', vertexColors: true, roughness: 0.9 }),
    palm: S({ color: '#5f8a3b', roughness: 0.8, side: THREE.DoubleSide }), line: S({ color: '#e8e4da' }),
    cap: S({ color: '#4a342b', roughness: 1, side: THREE.DoubleSide }),
    wheel: S({ color: '#b9bdc0', roughness: 0.55, metalness: 0.15 }),
    bronze: S({ color: '#b07a35', roughness: 0.4, metalness: 0.6 }), turmeric: S({ color: '#e2a01a', roughness: 0.95 }), manjal: S({ color: '#b97a28', roughness: 0.9 }), kolam: S({ color: '#fbfaf6', roughness: 1 }), kaavi: S({ color: '#94452f', roughness: 0.95 }),
    stone: S({ map: tex(canvas(1024, rubble(false)), 1.9), bumpMap: tex(canvas(1024, rubble(true)), 1.9, false), bumpScale: 5, roughness: 0.95, userData: { metric: true } }),
    paver: S({ map: tex(canvas(1024, pavers), 1.8), roughness: 0.88, userData: { metric: true } }), kerb: S({ color: '#a3a19b', bumpMap: plaster, bumpScale: 0.8, roughness: 0.95 }), soil: S({ color: '#4a3a2c', roughness: 1 }),
    roofSheet: S({ color: '#a34a31', roughness: 0.6 }), fern: S({ color: '#3f7230', roughness: 0.75, side: THREE.DoubleSide }), lime: S({ color: '#86a344', roughness: 0.75, side: THREE.DoubleSide }), croton: S({ color: '#a8452c', roughness: 0.75, side: THREE.DoubleSide }),
  };
  const fabrics = new Map();
  m.fabrics = fabrics;
  m.fabric = (c) => { if (!fabrics.has(c)) fabrics.set(c, S({ color: c, roughness: 0.96, bumpMap: plaster, bumpScale: 0.4 })); return fabrics.get(c); };
  // plant materials: two-sided, veined; the sheen differs from leaf to leaf type
  const leafMat = (o, roughness) => S({ map: tex(canvas(512, leafArt(o)), 1), roughness, side: THREE.DoubleSide });
  Object.assign(m, {
    leafRubber: leafMat({ base: '#2b4a27', deep: '#1c3620', vein: '#7f9a5a', n: 26, slope: 0.1, line: 0.22 }, 0.34), leafMonstera: leafMat({ base: '#376a2c', deep: '#254f22', vein: '#9dbb6d', n: 8, slope: 0.2, line: 0.5 }, 0.42),
    leafPalm: leafMat({ base: '#5d8b3a', deep: '#47752f', vein: '#a5bf6c', n: 0, line: 0.3 }, 0.55), leafHerb: leafMat({ base: '#4c8034', deep: '#37672a', vein: '#a3c479', n: 13, slope: 0.24, line: 0.42 }, 0.6), leafYoung: leafMat({ base: '#7ea548', deep: '#64903a', vein: '#c9db98', n: 11, slope: 0.22, line: 0.4 }, 0.55),
    leafSnake: leafMat({ base: '#4d6b45', deep: '#2d4a30', vein: '#8fa77c', n: 0, line: 0, bands: true }, 0.48), leafBud: S({ color: '#a04a3a', roughness: 0.5, side: THREE.DoubleSide }),
    stem: S({ color: '#6d8640', roughness: 0.6 }), cane: S({ color: '#93a04c', roughness: 0.55 }), potWhite: S({ color: '#e9e5dd', roughness: 0.42 }), potGrey: S({ color: '#77756f', roughness: 0.8 }), pebble: S({ color: '#9b9084', roughness: 0.9 }),
    petal: S({ color: '#eb9a1c', roughness: 0.8, side: THREE.DoubleSide }), petalRed: S({ color: '#b8431f', roughness: 0.8, side: THREE.DoubleSide }),
  });
  const weaves = new Map(); // Chennimalai style handloom: one colour, striped border with small temple points at both ends
  m.weave = (c, edge) => { if (!weaves.has(c)) weaves.set(c, S({ map: tex(canvas(1024, handloom(c, edge)), 1), roughness: 0.96 })); return weaves.get(c); };
  return m;
}
export function skyTexture(evening) {
  const c = document.createElement('canvas'); c.width = 16; c.height = 512;
  const g = c.getContext('2d'), l = g.createLinearGradient(0, 0, 0, 512);
  const stops = evening
    ? [[0, '#1d2747'], [0.28, '#4b4a72'], [0.42, '#a9677a'], [0.485, '#eda46f'], [0.5, '#e8b48a'], [1, '#6b5a50']]
    : [[0, '#3f7fc4'], [0.3, '#84b4e0'], [0.45, '#c5dcec'], [0.5, '#e4e9e8'], [1, '#cfcabb']];
  stops.forEach(([a, b]) => l.addColorStop(a, b)); g.fillStyle = l; g.fillRect(0, 0, 16, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
