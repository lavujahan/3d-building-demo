import { PhotoRoom } from './photo';
import { project } from '../project';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { cutPlane, makeMaterials, skyTexture } from '../materials.js';
import { buildModel, buildSite } from '../model.js';
import { rooms, roomAt, collide, solids, compoundBoxes, groundAt, EYE } from '../structure.js';
import { blocks } from '../rooms.js';
import { buildTour } from '../tour.js';
import { buildNight, nightFittings, nightLamps, nightSky } from '../night.js';
import { B, H, toX, toZ, sheet } from '../units.js';
import { useStore, type Floor, type View } from '../store';

const get = useStore.getState, set = useStore.setState;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease = (t: number) => t * t * (3 - 2 * t);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const NIGHT_HIGH: [number, number, number] = [0.62, 0.56, 0.95]; // the night view from above
const DIR: Record<View, [number, number, number]> = {
  sky: [0.72, 0.62, 0.92], plan: [1, 1, 1], around: [0.42, 0.62, 0.92], front: [0, 0.2, 1], right: [1, 0.04, 0], rear: [0, 0.04, -1], left: [-1, 0.04, 0], top: [0, 1, 0], night: [-0.2, 0.05, 1],
};
type Pose = { target: THREE.Vector3; dir: THREE.Vector3; dist: number; fov: number };
const nextPaint = () => new Promise<void>((r) => { let done = false; const go = () => { if (!done) { done = true; r(); } }; requestAnimationFrame(() => setTimeout(go)); setTimeout(go, 120); });

export class Stage {
  photo!: PhotoRoom; glow!: THREE.Group; night = false; high = true; // high: the night view is seen from above, as at the start; night: the "Night lights" view is on
  cam = new THREE.PerspectiveCamera(38, 1, 0.05, 700);
  ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, -200, 400);
  useOrtho = false; W = 1; Hh = 1; phone = false;
  M: any; model: any; site: any; sun = new THREE.DirectionalLight(); hemi = new THREE.HemisphereLight(); sky: THREE.Mesh; skies: THREE.Texture[] = [];
  lamps: { l: THREE.PointLight; main: boolean; power: number; floor: number }[] = [];
  controls!: OrbitControls; tween: null | { a: Pose; b: Pose; t: number; time: number; done?: () => void } = null;
  lift = [0, 0, 0]; liftTo = [0, 0, 0]; gapNow = 0; plane = new THREE.Plane(V(0, 0, -1), 0); cap = new THREE.Mesh();
  pos = V(); yaw = 0; pitch = 0; fov = 68; keys = new Set<string>(); feet = 0; tour: any = null; tourData = buildTour(); tourWait = 0; tourD = 0; saved: Pose | null = null;
  labels = new Map<string, HTMLElement>(); invalidate: () => void; all = [...solids, ...blocks]; dpr = 1; slow = 0; lastFps = 0; frames = 0; moved = false;

  constructor(public gl: THREE.WebGLRenderer, public scene: THREE.Scene, invalidate: () => void) {
    this.invalidate = invalidate;
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 24), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false }));
  }
  async build(step: (p: number, t: string) => void) {
    const { gl, scene } = this; this.phone = matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 600;
    gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap; gl.shadowMap.autoUpdate = false; gl.toneMapping = THREE.ACESFilmicToneMapping; gl.setScissorTest(false); gl.autoClear = false;
    step(0.3, 'Preparing surfaces'); await nextPaint();
    this.M = makeMaterials(); this.skies = [skyTexture(false), skyTexture(true), nightSky()];
    step(0.5, 'Raising walls and floors'); await nextPaint();
    this.model = buildModel(this.M); this.model.groups.forEach((g: THREE.Group) => scene.add(g));
    nightFittings(this.model.sets.map((q: any) => q.set), this.model.groups); this.glow = buildNight(); scene.add(this.glow);
    step(0.7, 'Laying out the plot'); await nextPaint();
    this.site = buildSite(this.M); scene.add(this.site.group, this.site.walls, this.site.trees, this.sky);
    this.cap.material = this.M.cap; this.cap.visible = false; this.cap.receiveShadow = false; scene.add(this.cap); this.photo = new PhotoRoom(this.phone, gl.capabilities.maxTextureSize, () => this.invalidate()); scene.add(this.photo.mesh);
    const sz = this.phone ? 2048 : 4096, s = this.sun; s.castShadow = true; s.shadow.mapSize.set(sz, sz); s.shadow.bias = -0.0003; s.shadow.normalBias = 0.03;
    Object.assign(s.shadow.camera, { left: -21, right: 21, top: 21, bottom: -21, near: 1, far: 90 }); scene.add(s, s.target, this.hemi);
    const list = this.model.lamps.filter((l: any) => !this.phone || l.main);
    for (const o of list) { const l = new THREE.PointLight('#ffd9a8', 0, 5.4, 1.7); l.position.set(o.pos[0], o.pos[1], o.pos[2]); l.userData.y = o.pos[1]; l.userData.home = [...o.pos]; this.lamps.push({ l, main: o.main, power: o.power * (this.phone ? 1.4 : 1), floor: o.floor }); scene.add(l); }
    const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose();
    this.controls = new OrbitControls(this.cam, gl.domElement); Object.assign(this.controls, { enableDamping: true, dampingFactor: 0.09, maxPolarAngle: Math.PI / 2, minDistance: 2, maxDistance: 130, zoomToCursor: false, enabled: false });
    this.controls.addEventListener('change', this.invalidate);
    this.controls.addEventListener('start', () => { this.tween = null; this.moved = true; if (get().hint) set({ hint: '' }); });
    this.controls.addEventListener('end', () => { if (get().view === 'plan' && !get().quad && get().mode === 'orbit') this.settle(); });
    this.bindLook(); this.resize(innerWidth, innerHeight);
    step(0.85, 'Lighting the rooms'); await nextPaint();
    this.pose({ ...this.fit(V(0.78, 0.2, 1), 'all'), dist: this.fit(V(0.78, 0.2, 1), 'all').dist * 1.25 });
    const jobs = [false, true].map((e) => { this.light(e); return gl.compileAsync(scene, this.cam); }); await Promise.all(jobs);
    for (const e of [false, true]) { this.light(e); gl.clear(); gl.render(scene, this.cam); await nextPaint(); }
    this.glow.visible = true; await gl.compileAsync(scene, this.cam); this.glow.visible = false;
    step(1, 'Ready');
  }
  // after the opening: prepare the fading versions used when a floor is opened
  async warm() {
    const mats = this.model.sets.slice(1).flatMap((q: any) => [...q.all.values()]).filter((m: any) => !m.userData.see), flip = (v: boolean) => mats.forEach((m: any) => { m.transparent = v; m.needsUpdate = true; });
    if (this.lift.some((v) => v > 0)) return;
    flip(true); const job = this.gl.compileAsync(this.scene, this.cam); flip(false); await job;
  }
  resize(w: number, h: number) {
    this.W = w; this.Hh = h; this.cam.aspect = w / h; this.cam.updateProjectionMatrix();
    if (get().ready && get().mode === 'orbit' && !this.moved) this.go(get().view, true); else if (this.useOrtho) this.frameOrtho();
    this.invalidate();
  }
  light(evening: boolean) {
    const night = this.night = get().view === 'night' && get().mode === 'orbit', on = evening || night; this.glow.visible = night; this.site.trees.userData.across.visible = !night;
    const s = this.sun, inside = get().mode !== 'orbit'; if (get().mode === 'room' && project.roomPictures) this.photo.show(get().room, evening);
    if (night) { s.position.set(-16, 20, 24); s.color.set('#93a9e0'); s.intensity = this.high ? 1.15 : 0.5; this.hemi.color.set('#6f86c4'); this.hemi.groundColor.set('#4b3d38'); this.hemi.intensity = this.high ? 1.15 : 0.62; /* more moonlight from above, for the roof and garden */ this.scene.environmentIntensity = 0.1; this.scene.fog = new THREE.Fog('#5b5f7c', 60, 260); }
    else if (evening) { s.position.set(17, 7, 26); s.color.set('#ff9d5c'); s.intensity = 1.25; this.hemi.color.set('#7d86b8'); this.hemi.groundColor.set('#574a45'); this.hemi.intensity = 0.75; this.scene.environmentIntensity = 0.16; this.scene.fog = new THREE.Fog('#d9a583', 90, 300); }
    else { s.position.set(20, 31, 17); s.color.set('#fff1da'); s.intensity = 3; this.hemi.color.set('#dbe9f7'); this.hemi.groundColor.set(inside ? '#d3cabb' : '#a8957a'); this.hemi.intensity = inside ? 1.45 : 0.95; this.scene.environmentIntensity = inside ? 0.4 : 0.26; this.scene.fog = new THREE.Fog('#dfe7e9', 90, 300); }
    const mat = this.sky.material as THREE.MeshBasicMaterial; mat.map = this.skies[night ? 2 : evening ? 1 : 0]; mat.needsUpdate = true;
    for (const x of this.lamps) { x.l.visible = on; x.l.intensity = on ? x.power : 0; } this.placeLamps();
    for (const m of [this.M, ...this.model.sets.map((q: any) => q.set)]) { m.lamp.emissiveIntensity = on ? 2.6 : 0.6; m.led.emissiveIntensity = on ? 2.4 : 1.1; m.globe.emissiveIntensity = on ? 2.2 : 0.6; m.crystal.emissiveIntensity = on ? 1.6 : 0.55; }
    this.M.paver.roughness = night ? 0.42 : 0.88;
    this.gl.toneMappingExposure = inside ? 1.08 : evening ? 1.05 : 0.86; this.gl.shadowMap.needsUpdate = true; this.invalidate();
  }
  /** the same lamps serve both: rooms in the evening, the house front in the night view */
  placeLamps() {
    this.lamps.forEach((x, i) => { const o = this.night ? nightLamps[i] : null, h = x.l.userData.home; if (o) { const [a, c] = sheet(o[0], o[1]); x.l.position.set(a, o[2], c); x.l.userData.y = o[2]; } else { x.l.position.set(h[0], h[1], h[2]); x.l.userData.y = h[1]; } });
  }
  bounds(floor: Floor, view?: View) {
    if (view === 'night' && !this.high) return new THREE.Box3(V(-4.9, -0.9, 5), V(4.9, H.roof + 1.3, 12.2));
    if (view === 'around') return new THREE.Box3(V(-18, 0, -19), V(18, 7, 19));
    const top = floor === 0 ? H.first : floor === 1 ? H.roof : H.roof + H.parapet, g = get().apart ? get().gap * 4 : 0;
    if (floor === 'all' && !g && (!view || ['night', 'sky', 'plan', 'top', 'front'].includes(view))) return new THREE.Box3(V(-5.4, -0.2, -7.4), V(5.4, top - 0.3, 12.2)); // with the compound wall
    return new THREE.Box3(V(-4.6, floor === 1 ? H.first - 0.6 : -0.2, -6.7), V(4.6, top + g * 2, 6.9));
  }
  fit(dir: THREE.Vector3, floor: Floor, view?: View): Pose {
    const box = this.bounds(floor, view), target = box.getCenter(V()), d = dir.clone().normalize(), side = V().crossVectors(V(0, 1, 0), d); if (side.lengthSq() < 1e-10) side.set(1, 0, 0); side.normalize();
    const up = V().crossVectors(d, side), small = this.W < 760, fx = Math.max(0.5, (this.W - (small ? 60 : 170)) / this.W), fy = Math.max(0.42, (this.Hh - (small ? 280 : 160)) / this.Hh), fov = 38, tv = Math.tan((fov * Math.PI) / 360), th = tv * (this.W / this.Hh);
    let dist = 1; for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) { const p = V(x, y, z).sub(target), k = p.dot(d); dist = Math.max(dist, Math.abs(p.dot(side)) / (th * fx) + k, Math.abs(p.dot(up)) / (tv * fy) + k); }
    if (view === 'night' && this.high) dist *= 0.9; else if (view === 'sky' || !view) dist *= 0.9; else if (view === 'night') dist *= this.W < 760 ? 0.86 : 0.85; // the building is slimmer than the box around it
    return { target, dir: d, dist, fov };
  }
  nightPose() { return this.fit(V(...(this.high ? NIGHT_HIGH : DIR.night)), 'all', 'night'); }
  current(): Pose { const t = this.controls.target.clone(), v = this.cam.position.clone().sub(t); return { target: t, dist: v.length(), dir: v.normalize(), fov: this.cam.fov }; }
  pose(p: Pose) { this.controls.target.copy(p.target); this.cam.position.copy(p.target).addScaledVector(p.dir, p.dist); this.cam.fov = p.fov; this.cam.updateProjectionMatrix(); this.cam.up.set(0, 1, 0); this.cam.lookAt(p.target); }
  move(b: Pose, time = 1.15, done?: () => void) {
    if (reduced || time === 0) { this.tween = null; this.pose(b); this.controls.update(); done?.(); } else this.tween = { a: this.current(), b, t: 0, time, done };
    this.invalidate();
  }
  go(view: View, instant = false) {
    if (view === 'night' || this.night) this.light(get().evening);
    const f = get().floor, d = V(...DIR[view]); if (view === 'sky' && f !== 'all') d.set(0.5, 1.25, 0.8);
    if (view === 'night' && this.high) d.set(...NIGHT_HIGH);
    if (view === 'top') { d.set(0, 1, 0.002); } // same way up as the drawing sheet
    this.leaveOrtho(); this.moved = false; this.controls.enabled = true; this.site.trees.visible = view === 'sky' || view === 'around' || view === 'plan' ? !get().cut : true;
    const side = view === 'front' || view === 'right' || view === 'rear' || view === 'left'; if (side) this.site.trees.visible = false; this.site.walls.visible = !side || view === 'front'; // the compound wall would hide the ground floor
    this.gl.shadowMap.needsUpdate = true;
    this.move(this.fit(d, f, view), instant ? 0 : 1.15, () => { if (get().view === 'plan' && view === 'plan') this.enterOrtho(); });
  }
  enterOrtho() { this.useOrtho = true; this.frameOrtho(); (this.controls as any).object = this.ortho; this.ortho.zoom = 1; this.ortho.updateProjectionMatrix(); this.controls.update(); }
  frameOrtho() { const c = this.current(), h = c.dist * Math.tan((c.fov * Math.PI) / 360), a = this.W / this.Hh; Object.assign(this.ortho, { left: -h * a, right: h * a, top: h, bottom: -h }); this.ortho.position.copy(this.cam.position); this.ortho.quaternion.copy(this.cam.quaternion); this.ortho.updateProjectionMatrix(); }
  leaveOrtho() { if (!this.useOrtho) return; const o = this.ortho; this.cam.position.copy(this.controls.target).addScaledVector(o.position.clone().sub(this.controls.target).normalize(), this.current().dist / o.zoom); this.useOrtho = false; (this.controls as any).object = this.cam; }
  settle() { // back to the nearest true corner
    const o = this.useOrtho ? this.ortho : this.cam, v = o.position.clone().sub(this.controls.target), az = Math.PI / 4 + Math.round((Math.atan2(v.x, v.z) - Math.PI / 4) / (Math.PI / 2)) * (Math.PI / 2);
    const zoom = this.ortho.zoom; this.leaveOrtho(); const c = this.current(); this.move({ ...c, dir: V(Math.sin(az), Math.SQRT1_2, Math.cos(az)).normalize() }, 0.6, () => { if (get().view === 'plan') { void zoom; this.enterOrtho(); } });
  }
  applyFloor(f: Floor, instant = false) { this.liftTo = f === 'all' ? [0, 0, 0] : f === 0 ? [0, 1, 1] : [0, 0, 1]; if (instant || reduced) { this.lift = [...this.liftTo]; } this.gl.shadowMap.needsUpdate = true; this.invalidate(); }
  applyCut() {
    const s = get(), on = s.cut && s.mode === 'orbit';
    if (on) { if (s.cutAxis === 0) { this.plane.normal.set(0, 0, -1); this.plane.constant = THREE.MathUtils.lerp(-6.4, 5.8, 1 - s.cutPos); } else { this.plane.normal.set(-1, 0, 0); this.plane.constant = THREE.MathUtils.lerp(-4.2, 4.1, 1 - s.cutPos); } }
    if (on) cutPlane.value.set(this.plane.normal.x, this.plane.normal.y, this.plane.normal.z, this.plane.constant); else cutPlane.value.set(0, 0, 0, 1);
    this.cap.visible = on; this.site.trees.visible = !on; if (on) this.site.walls.visible = true;
    if (on) this.buildCap(); this.gl.shadowMap.needsUpdate = true; this.invalidate();
  }
  buildCap() { // solid faces where walls and slabs are cut
    const ax = this.plane.normal.z !== 0, c = this.plane.constant - 0.003, p: number[] = [], n: number[] = [];
    [...this.model.boxes, this.site.walls.visible ? compoundBoxes : []].forEach((list: any[], j: number) => { const i = j % 3; if (!this.model.groups[i].visible) return; const dy = this.model.groups[i].position.y;
      for (const b of list) { const [a0, a1, u0, u1] = ax ? [b.z0, b.z1, b.x0, b.x1] : [b.x0, b.x1, b.z0, b.z1]; if (!(a0 < c && a1 > c)) continue; const P = (u: number, y: number) => (ax ? [u, y + dy, c] : [c, y + dy, u]); for (const [u, y] of [[u0, b.y0], [u1, b.y0], [u1, b.y1], [u0, b.y0], [u1, b.y1], [u0, b.y1]]) { p.push(...P(u, y)); n.push(ax ? 0 : 1, 0, ax ? 1 : 0); } } });
    this.cap.geometry.dispose(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); this.cap.geometry = g;
  }
  // ---- inside: walking, room view, tour
  enter(mode: 'walk' | 'tour' | 'room', id?: string) {
    this.leaveOrtho(); this.tween = null; this.controls.enabled = false; this.lift = [0, 0, 0]; this.liftTo = [0, 0, 0]; this.site.trees.visible = true; this.applyCut(); this.site.trees.visible = this.site.walls.visible = true; this.light(get().evening); this.keys.clear();
    if (mode === 'walk') { const [x, z] = sheet(65.4, 15.6); this.pos.set(x, 0, z); this.feet = H.site; this.yaw = 0; this.pitch = 0; this.fov = 68; }
    if (mode !== 'room' || !project.roomPictures) this.photo.hide(); else this.photo.show(id!, get().evening);
    if (mode === 'room') { const r: any = rooms.flat().find((q: any) => q.id === id); this.pos.set(r.cam[0], 0, r.cam[1]); this.feet = r.y0; const cx = (r.look ? r.look[0] : (r.x0 + r.x1) / 2) - r.cam[0], cz = (r.look ? r.look[1] : (r.z0 + r.z1) / 2) - r.cam[1]; this.yaw = Math.atan2(-cx, -cz); this.pitch = ({ double: 0.16, toilet: -0.26, pooja: -0.38, pass: -0.24 } as Record<string, number>)[r.type] ?? -0.08; this.fov = project.roomPictures ? 78 : 72; }
    if (mode === 'tour') { this.tourD = 0; this.tourWait = 0; this.tour = this.tourData; this.fov = this.W > this.Hh ? 62 : 80; const s = this.tour.stops[0], p = this.tour.pts[0]; this.yaw = Math.atan2(p[0] - s.look[0], p[2] - s.look[2]); this.pitch = 0; }
    this.invalidate();
  }
  leave() { this.keys.clear(); if (!this.photo || !this.site) return; this.photo.hide(); this.site.walls.visible = true; this.light(get().evening); const f = get().floor; this.applyFloor(f, true); this.applyCut(); const p = this.fit(V(...DIR.sky), f); this.pose({ ...p, dist: p.dist * 1.1 }); }
  bindLook() {
    const el = this.gl.domElement, pts = new Map<number, [number, number]>(); let gap = 0;
    el.addEventListener('pointerdown', (e) => { if (get().mode === 'orbit') return; pts.set(e.pointerId, [e.clientX, e.clientY]); try { el.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ } if (get().hint) set({ hint: '' }); });
    el.addEventListener('pointermove', (e) => {
      const o = pts.get(e.pointerId); if (!o || get().mode === 'orbit') return; const k = this.cam.fov / this.Hh * 0.0175 * 1.25;
      if (pts.size === 1 && get().mode !== 'tour') { this.yaw += (e.clientX - o[0]) * k; this.pitch = THREE.MathUtils.clamp(this.pitch + (e.clientY - o[1]) * k, -1.35, 1.35); }
      pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 2 && get().mode === 'room') { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) this.fov = THREE.MathUtils.clamp((this.fov * gap) / d, 45, 95); gap = d; }
      this.invalidate();
    });
    const up = (e: PointerEvent) => { pts.delete(e.pointerId); gap = 0; }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', (e) => { if (get().mode === 'room') { e.preventDefault(); this.fov = THREE.MathUtils.clamp(this.fov + e.deltaY * 0.03, 45, 95); this.invalidate(); } }, { passive: false });
    const map: Record<string, string> = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r' };
    addEventListener('keydown', (e) => { if ((get().mode === 'walk' || (get().mode === 'room' && !project.roomPictures)) && map[e.code] && !(e.target instanceof HTMLInputElement)) { e.preventDefault(); this.keys.add(map[e.code]); this.invalidate(); } });
    addEventListener('keyup', (e) => { if (map[e.code]) this.keys.delete(map[e.code]); }); addEventListener('blur', () => this.keys.clear());
  }
  walk(dt: number) {
    const k = this.keys, f = +k.has('f') - +k.has('b'), s = +k.has('r') - +k.has('l'); let busy = false;
    if (f || s) {
      const v = 1.9 * dt / Math.hypot(f, s), sn = Math.sin(this.yaw), cs = Math.cos(this.yaw), n = Math.ceil(v / 0.06);
      for (let i = 0; i < n; i++) { const [x, z] = collide(this.pos.x + ((-sn * f + cs * s) * v) / n, this.pos.z + ((-cs * f - sn * s) * v) / n, this.feet, this.all); this.pos.x = THREE.MathUtils.clamp(x, -4.6, 4.7); this.pos.z = THREE.MathUtils.clamp(z, -12.1, 12.2); this.feet = groundAt(this.pos.x, this.pos.z, this.feet); }
      busy = true;
    }
    const y = this.feet + EYE; if (this.pos.y === 0) this.pos.y = y; const d = y - this.pos.y; this.pos.y += d * Math.min(1, dt * 9); return busy || Math.abs(d) > 0.002;
  }
  stepTour(dt: number) {
    const T = this.tour, end = (T.pts.length - 1) * T.step; let i = Math.min(T.pts.length - 1, this.tourD / T.step), near: any = null, nd = 9;
    for (const s of T.stops) { const d = Math.abs(s.at * T.step - this.tourD); if (d < nd) { nd = d; near = s; } }
    if (this.tourWait > 0) this.tourWait -= dt;
    else { const before = this.tourD, next = T.stops.find((s: any) => s.at * T.step > before + 1e-6 || (before === 0 && s.at === 0 && !s.seen)); const calm = nd < 1.2 ? 0.45 + nd * 0.45 : 1; this.tourD = before + dt * 1.75 * calm;
      if (next && next.at * T.step <= this.tourD) { this.tourD = next.at * T.step + 1e-5; this.tourWait = 2.6; next.seen = true; set({ tourName: next.name }); } }
    i = Math.min(T.pts.length - 1, this.tourD / T.step); const a = T.pts[Math.floor(i)], b = T.pts[Math.min(T.pts.length - 1, Math.floor(i) + 1)], u = i % 1, ah = T.pts[Math.min(T.pts.length - 1, Math.floor(i) + 28)];
    this.pos.set(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u);
    const stop = near && nd < 1.1, l = stop ? near.look : ah, dx = l[0] - this.pos.x, dy = l[1] - this.pos.y, dz = l[2] - this.pos.z, hd = Math.hypot(dx, dz);
    if (hd > 0.15) { let dyaw = Math.atan2(-dx, -dz) - this.yaw; dyaw = Math.atan2(Math.sin(dyaw), Math.cos(dyaw)); const k = Math.min(1, dt * 2.6); this.yaw += dyaw * k; this.pitch += (Math.atan2(dy, hd) * (stop ? 1 : 0.6) - this.pitch) * k; }
    set({ tourAt: Math.min(1, this.tourD / end) });
    if (this.tourD >= end && this.tourWait <= 0) { T.stops.forEach((s: any) => (s.seen = false)); return false; } return true;
  }
  onTourEnd: () => void = () => {};
  frame(dt: number) { if (!this.model || !this.site || !this.controls || !this.photo) return;
    if (!get().ready) return; const real = Math.min(dt, 0.25); dt = Math.min(dt, 0.06); const s = get(), g = this.model.groups; let busy = false, shadows = false;
    for (let i = 0; i < 3; i++) if (this.lift[i] !== this.liftTo[i]) { const d = real / 1.25; this.lift[i] = this.liftTo[i] > this.lift[i] ? Math.min(1, this.lift[i] + d) : Math.max(0, this.lift[i] - d); busy = shadows = true; }
    const gt = s.apart && s.mode === 'orbit' ? s.gap * 4 : 0; if (Math.abs(gt - this.gapNow) > 0.002) { this.gapNow += (gt - this.gapNow) * Math.min(1, dt * 7); busy = shadows = true; } else this.gapNow = gt;
    for (let i = 0; i < 3; i++) {
      const l = this.lift[i], y = ease(l) * 7 + this.gapNow * i; if (g[i].position.y !== y) { g[i].position.y = y; shadows = true; } if (g[i].visible !== l < 1) { g[i].visible = l < 1; shadows = true; }
      const op = 1 - ease(THREE.MathUtils.clamp((l - 0.25) / 0.75, 0, 1)); for (const m of this.model.sets[i].all.values()) { const tr = m.userData.see || op < 1; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } m.opacity = m.userData.op * op; }
    }
    if (this.phone && s.evening && !this.night) { // phones have few lamps: indoors they move to the rooms nearest the viewer
      const c = this.cam.position, all = this.model.lamps, far = (o: any) => Math.hypot(o.pos[0] - c.x, (o.pos[1] - c.y) * 3, o.pos[2] - c.z);
      const use = s.mode === 'orbit' ? all.filter((o: any) => o.main) : [...all].sort((p: any, q: any) => far(p) - far(q));
      this.lamps.forEach((x, i) => { const o = use[i]; x.l.position.set(o.pos[0], o.pos[1], o.pos[2]); x.l.userData.y = o.pos[1]; x.floor = o.floor; x.power = o.power * 1.4; });
    }
    this.lamps.forEach((x, i) => { const n = this.night && nightLamps[i]; if (n) { x.l.intensity = n[3] * (this.phone ? 1.25 : 1); return; } x.l.position.y = x.l.userData.y + g[x.floor].position.y; x.l.intensity = s.evening && this.lift[x.floor] < 0.5 ? x.power : 0; });
    if (shadows) { this.gl.shadowMap.needsUpdate = true; if (s.cut) this.buildCap(); }
    if (s.mode === 'orbit') {
      const t = this.tween; if (t) { t.t = Math.min(1, t.t + real / t.time); const e = ease(t.t), sa = new THREE.Spherical().setFromVector3(t.a.dir), sb = new THREE.Spherical().setFromVector3(t.b.dir); let da = sb.theta - sa.theta; da = Math.atan2(Math.sin(da), Math.cos(da));
        this.pose({ target: t.a.target.clone().lerp(t.b.target, e), dist: THREE.MathUtils.lerp(t.a.dist, t.b.dist, e), fov: THREE.MathUtils.lerp(t.a.fov, t.b.fov, e), dir: V().setFromSphericalCoords(1, THREE.MathUtils.clamp(sa.phi + (sb.phi - sa.phi) * e, 0.0015, 3), sa.theta + da * e) }); busy = true; if (t.t >= 1) { this.tween = null; this.controls.update(); t.done?.(); } }
      else if (this.controls.enabled && this.controls.update()) busy = true;
    } else {
      if (s.mode === 'walk' || (s.mode === 'room' && !project.roomPictures)) { busy = this.walk(dt) || busy; if (s.mode === 'room') { const id = roomAt(this.feet > (H.ground + H.first) / 2 ? 1 : 0, this.pos.x, this.pos.z)?.id ?? ''; if (id !== s.room) useStore.setState({ room: id }); } } else if (s.mode === 'room') this.pos.y = this.feet + 1.5;
      else if (s.mode === 'tour') { busy = true; if (!this.stepTour(dt)) { this.onTourEnd(); return this.invalidate(); } }
      if (s.mode === 'room' && project.roomPictures) busy = this.photo.step(real, this.pos) || busy;
      this.cam.position.copy(this.pos); this.cam.rotation.set(this.pitch, this.yaw, 0, 'YXZ'); if (this.cam.fov !== this.fov) { this.cam.fov = this.fov; this.cam.updateProjectionMatrix(); }
    }
    this.sharpen(busy); this.draw(); this.placeLabels(); this.pace(real, busy); if (busy) this.invalidate();
  }
  draw() {
    const { gl, scene } = this, c = this.useOrtho && get().mode === 'orbit' ? this.ortho : this.cam; gl.setScissorTest(false); gl.setViewport(0, 0, this.W, this.Hh); gl.clear();
    if (!get().quad || get().mode !== 'orbit') { this.sky.position.copy(c.position); this.sky.visible = true; if (c === this.ortho) { this.sky.visible = false; gl.setClearColor(get().evening ? '#3a3148' : '#dfe5e4'); gl.clear(); } gl.render(scene, c); return; }
    const w = this.W / 2, h = this.Hh / 2, box = this.bounds(get().floor), ctr = box.getCenter(V()), size = box.getSize(V()); gl.setScissorTest(true); gl.setClearColor(get().evening ? '#3a3148' : '#dfe5e4'); this.sky.visible = false;
    const tall = h > w, views: [number, number, THREE.Vector3, THREE.Vector3, number, number][] = [[0, h, V(0, 1, 0), tall ? V(0, 0, -1) : V(1, 0, 0), tall ? size.x : size.z, tall ? size.z : size.x], [w, h, V(0, 0, 1), V(0, 1, 0), size.x, size.y], [0, 0, V(1, 0, 0), V(0, 1, 0), size.z, size.y]];
    const trees = this.site.trees.visible, walls = this.site.walls.visible; this.site.trees.visible = false;
    for (const [x, y, d, up, sw, sh] of views) { this.site.walls.visible = d.y === 1; const o = new THREE.OrthographicCamera(), k = Math.max((sh * 1.5) / 2, ((sw * 1.14) / 2) * (h / w)); Object.assign(o, { left: (-k * w) / h, right: (k * w) / h, top: k, bottom: -k, near: 0, far: 300 }); o.up.copy(up); o.position.copy(ctr).addScaledVector(d, 100); o.lookAt(ctr); o.updateProjectionMatrix(); gl.setViewport(x, y, w, h); gl.setScissor(x, y, w, h); gl.clear(); gl.render(scene, o); }
    this.site.trees.visible = trees; this.site.walls.visible = walls; gl.setViewport(w, 0, w, h); gl.setScissor(w, 0, w, h); this.sky.visible = true; this.sky.position.copy(this.cam.position); gl.clear(); gl.render(scene, this.cam); gl.setScissorTest(false);
  }
  placeLabels() { // room markers; small ones shrink to a dot when they would touch another
    const s = get(), show = s.mode === 'orbit' && s.floor !== 'all' && !s.quad && !s.opening, c = this.useOrtho ? this.ortho : this.cam, used: number[][] = []; if (!this.labels.size) return;
    const list = s.floor === 'all' ? [] : [...rooms[s.floor]].sort((a: any, b: any) => +(a.type === 'toilet') - +(b.type === 'toilet') || b.sqft - a.sqft);
    for (const r of list as any[]) { const el = this.labels.get(r.id); if (!el) continue; const p = V((r.x0 + r.x1) / 2, r.y0 + 0.9 + (this.model.groups[r.floor].position.y), (r.z0 + r.z1) / 2).project(c), x = ((p.x + 1) / 2) * this.W, y = ((1 - p.y) / 2) * this.Hh, w = 118, h = 42;
      const clash = used.some((u) => Math.abs(u[0] - x) < (u[2] + w) / 2 && Math.abs(u[1] - y) < (u[3] + h) / 2); el.dataset.dot = clash ? '1' : ''; used.push(clash ? [x, y, 30, 30] : [x, y, w, h]); el.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; el.style.visibility = show && Math.abs(p.z) < 1 ? 'visible' : 'hidden'; }
  }
  private still = 0; private rested = false; private sharp?: HTMLCanvasElement; private sig = '';
  /** Inside the house: once nothing has moved for a moment, one very sharp frame is drawn and laid over the view as a still picture. The next movement only hides it, so moving never waits. */
  sharpen(busy: boolean) {
    const { gl } = this, m = get().mode, el = this.sharp, top = this.phone ? Math.min(devicePixelRatio, 2.4) : 2, c0 = this.cam, sig = [...c0.position.toArray(), ...c0.quaternion.toArray(), c0.fov].map((v) => v.toFixed(5)).join() + m + get().evening + this.photo.key + this.photo.mat.opacity + this.W + 'x' + this.Hh;
    if (el && el.style.display !== 'none' && !busy && sig === this.sig) return; // still the same view
    const now = this.rested && !busy && sig === this.sig; this.sig = sig; this.rested = false; clearTimeout(this.still); if (el) el.style.display = 'none';
    if ((m !== 'walk' && m !== 'room') || top < this.dpr + 0.1 || ((navigator as any).deviceMemory ?? 8) < 4) { if (el) el.width = el.height = 1; return; }
    if (!now) { this.still = window.setTimeout(() => { this.rested = true; this.invalidate(); }, 350); return; }
    const c = (this.sharp ??= gl.domElement.parentElement!.appendChild(Object.assign(document.createElement('canvas'), { className: 'still' })));
    gl.setPixelRatio(top); this.draw(); if (c.width !== gl.domElement.width || c.height !== gl.domElement.height) { c.width = gl.domElement.width; c.height = gl.domElement.height; }
    c.getContext('2d')!.drawImage(gl.domElement, 0, 0); c.style.cssText = `position:absolute;left:0;top:0;width:${this.W}px;height:${this.Hh}px;pointer-events:none`; gl.setPixelRatio(this.dpr);
  }
  setDpr: (d: number) => void = () => {};
  pace(dt: number, busy: boolean) { // step sharpness down if the device cannot keep up; never bounces back and forth
    this.lastFps = this.lastFps * 0.9 + (1 / Math.max(dt, 0.001)) * 0.1; if (busy && dt > 0.042) this.slow++; else this.slow = Math.max(0, this.slow - 0.5);
    if (this.slow > 24 && this.dpr > 0.8 && !get().opening && document.visibilityState === 'visible') { this.slow = 0; const n = [1.25, 1, 0.8].find((v) => v < this.dpr - 0.01); if (n) { this.dpr = n; this.setDpr(n); } }
    if (location.search.includes('speed') && ++this.frames % 15 === 0) { const i = this.gl.info.render; set({ speed: `${this.lastFps.toFixed(0)} fps · ${i.calls} pieces · ${(i.triangles / 1000).toFixed(0)}k triangles · sharpness ${this.dpr}` }); }
  }
}
export const siteSize = { x: toX(B.size.x), z: toZ(0) };
