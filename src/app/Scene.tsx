import { useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Stage } from './Stage';
import { act, ref } from './actions';
import { useStore } from '../store';
declare global { interface Window { __load?: (p: number, t: string) => void } }
let started = false;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

function Rig() {
  const { gl, scene, invalidate, size, setDpr } = useThree();
  useEffect(() => {
    if (started) return; started = true;
    const s = new Stage(gl, scene, () => invalidate()); ref.stage = s; s.dpr = gl.getPixelRatio(); s.setDpr = setDpr; s.onTourEnd = () => act.back();
    if (import.meta.env.DEV) { (window as any).__stage = s; (window as any).__export = () => import('./exportScene').then((m) => m.exportScene(s)); }
    s.build((p, t) => window.__load?.(p, t)).then(() => {
      s.resize(innerWidth, innerHeight); useStore.setState({ ready: true, view: 'night' }); s.light(false); // the site opens on the Night lights view, seen from above
      const time = reduced ? 0 : 2.6; const end = s.nightPose(); s.pose({ ...end, dir: end.dir.clone().add({ x: 0.3, y: 0.25, z: 0 } as any).normalize(), dist: end.dist * 1.25 }); s.move(end, time, () => {
        useStore.setState({ opening: false }); s.go('night'); s.warm();
        if (s.phone) { useStore.setState({ hint: 'One finger rotates. Two fingers move and zoom.' }); setTimeout(() => useStore.setState({ hint: '' }), 2500); }
      });
    }).catch((e) => { console.error(e); window.__load?.(-1, 'This device could not start the 3D view. Please try another browser.'); });
  }, []);
  useEffect(() => { const s = ref.stage; if (s?.controls) s.resize(size.width, size.height); }, [size.width, size.height]);
  useFrame((_, dt) => ref.stage?.frame(dt), 1);
  return null;
}
export function Scene() {
  const phone = matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 600;
  return <Canvas frameloop="demand" dpr={Math.min(devicePixelRatio, phone ? 1.6 : 2)} gl={{ antialias: true, powerPreference: 'high-performance' }} style={{ position: 'fixed', inset: 0, touchAction: 'none' }} aria-label="3D view of the building"><Rig /></Canvas>;
}
