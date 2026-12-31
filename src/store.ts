import { create } from 'zustand';
export type View = 'sky' | 'plan' | 'around' | 'front' | 'right' | 'rear' | 'left' | 'top' | 'night';
export type Floor = 'all' | 0 | 1;
export type Panel = null | 'highlights' | 'trust' | 'materials' | 'details';
export interface State {
  ready: boolean; opening: boolean; view: View; floor: Floor; mode: 'orbit' | 'walk' | 'tour' | 'room'; evening: boolean;
  cut: boolean; cutPos: number; cutAxis: 0 | 1; apart: boolean; gap: number; quad: boolean;
  panel: Panel; room: string; tourName: string; tourAt: number; hint: string; speed: string;
}
export const useStore = create<State>(() => ({
  ready: false, opening: true, view: 'sky', floor: 'all', mode: 'orbit', evening: false, cut: false, cutPos: 0.45, cutAxis: 0,
  apart: false, gap: 0.5, quad: false, panel: null, room: '', tourName: '', tourAt: 0, hint: '', speed: '',
}));
