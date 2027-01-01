import * as THREE from 'three';
import type { Stage } from './Stage';
import { useStore, type Floor, type Panel, type View } from '../store';
const get = useStore.getState, set = useStore.setState;
export const ref: { stage: Stage | null } = { stage: null };
const S = () => ref.stage!;
function toOrbit() { if (get().mode !== 'orbit') { set({ mode: 'orbit', room: '', tourName: '', tourAt: 0, hint: '' }); S().leave(); } }
export const act = {
  night() { S().high = get().view === 'night' && get().mode === 'orbit' ? !S().high : true; toOrbit(); // pressed again: between the view from above and the house front
    const f = get().floor; set({ view: 'night', floor: 'all', quad: false, cut: false, apart: false, panel: null }); S().applyCut(); if (f !== 'all') S().applyFloor('all'); S().go('night'); },
  view(view: View) { toOrbit(); set({ view, quad: false, panel: null }); S().go(view); },
  floor(floor: Floor) { toOrbit(); set({ floor, view: 'sky', quad: false, panel: null, apart: false }); S().applyFloor(floor); S().go('sky'); if (get().cut) S().applyCut(); },
  walk() { set({ mode: 'walk', floor: 'all', panel: null, quad: false, cut: false, apart: false, hint: 'Drag to look around. Use the buttons or W A S D to walk.' }); S().enter('walk'); setTimeout(() => set({ hint: '' }), 4500); },
  tour() { set({ mode: 'tour', floor: 'all', panel: null, quad: false, cut: false, apart: false, tourAt: 0, tourName: 'Entrance gate' }); S().tourData.stops.forEach((s: any) => (s.seen = false)); S().enter('tour'); },
  room(id: string) { set({ mode: 'room', room: id, panel: null, cut: false, apart: false }); S().enter('room', id); },
  back() { const f = get().floor; toOrbit(); set({ view: 'sky' }); S().go('sky'); if (f !== 'all') S().applyFloor(f, true); },
  evening() { if (get().view === 'night' && get().mode === 'orbit') { set({ evening: true, view: 'front' }); S().go('front'); return; } set({ evening: !get().evening }); S().light(get().evening); },
  cut(on = !get().cut) { toOrbit(); set({ cut: on, quad: false, panel: null, apart: false, view: 'sky' }); S().applyCut(); if (on) act.cutLook(); else S().go('sky'); },
  cutLook() { const a = get().cutAxis, s = S(); s.leaveOrtho(); s.controls.enabled = true; s.move(s.fit(a === 0 ? new THREE.Vector3(0.45, 0.42, 1) : new THREE.Vector3(1, 0.42, 0.35), get().floor)); },
  cutPos(v: number) { set({ cutPos: v }); S().applyCut(); },
  cutTurn() { set({ cutAxis: get().cutAxis ? 0 : 1 }); S().applyCut(); act.cutLook(); },
  apart(on = !get().apart) { toOrbit(); const f = get().floor; set({ apart: on, floor: 'all', quad: false, cut: false, panel: null, view: 'sky' }); S().applyCut(); if (f !== 'all') S().applyFloor('all'); S().go('sky'); },
  gap(v: number) { set({ gap: v }); S().go('sky'); },
  quad(on = !get().quad) { toOrbit(); set({ quad: on, cut: false, apart: false, panel: null, view: 'sky' }); S().applyCut(); S().go('sky'); },
  panel(p: Panel) { set({ panel: get().panel === p ? null : p }); },
  hold(k: string, on: boolean) { if (on) S().keys.add(k); else S().keys.delete(k); S().invalidate(); },
};
