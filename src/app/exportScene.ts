// Development only: writes the scene out for tools/photo/Trace.java (see BUILDING-NOTES.md).
import * as THREE from 'three';
import { rooms, openings, roomAt, isOut } from '../structure.js';
export async function exportScene(s: any, to = 'http://localhost:5198/') {
  const send = (name: string, body: BodyInit) => fetch(to + name, { method: 'POST', body, headers: { 'Content-Type': 'text/plain' } }).then((r) => { if (!r.ok) throw new Error(name); });
  const names = new Map<any, string>(); for (const [k, v] of Object.entries(s.M)) if ((v as any)?.isMaterial) names.set(v, k); for (const v of s.M.fabrics.values()) names.set(v, 'fabric');
  for (const q of s.model.sets) for (const [a, b] of q.all) names.set(b, names.get(a) || 'other');
  const mats: any[] = [], texs: any[] = [], lines: string[] = [], P: number[] = [], N: number[] = [], U: number[] = [], C: number[] = [], I: number[] = [];
  const matOf = async (m: any) => {
    let i = mats.indexOf(m); if (i >= 0) return i; i = mats.push(m) - 1; let t = -1;
    if (m.map) { t = texs.indexOf(m.map.image); if (t < 0) { t = texs.push(m.map.image) - 1; const blob: Blob = await new Promise((r) => m.map.image.toBlob(r)); await send(`tex${t}.png`, blob); } m.map.updateMatrix(); }
    const e = m.map ? m.map.matrix.elements : [1, 0, 0, 0, 1, 0, 0, 0, 1];
    lines.push([i, names.get(m) || 'other', m.color.r, m.color.g, m.color.b, m.roughness ?? 1, m.metalness ?? 0, t, e[0], e[1], e[3], e[4], e[6], e[7]].join(' ')); return i;
  };
  const v = new THREE.Vector3(), nm = new THREE.Matrix3(); s.scene.updateMatrixWorld(true);
  const roots = [...s.model.groups, s.site.group, s.site.walls, s.site.trees], meshes: any[] = []; for (const g of roots) g.traverse((o: any) => { if (o.isMesh && names.get(o.material) !== 'contact') meshes.push(o); });
  for (const o of meshes) {
    const g = o.geometry, a = g.attributes, id = await matOf(o.material), n = g.index ? g.index.count : a.position.count; nm.getNormalMatrix(o.matrixWorld);
    for (let k = 0; k < n; k++) { const i = g.index ? g.index.getX(k) : k; v.fromBufferAttribute(a.position, i).applyMatrix4(o.matrixWorld); P.push(v.x, v.y, v.z); v.fromBufferAttribute(a.normal, i).applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z); U.push(a.uv ? a.uv.getX(i) : 0, a.uv ? a.uv.getY(i) : 0); if (a.color && o.material.vertexColors) C.push(a.color.getX(i), a.color.getY(i), a.color.getZ(i)); else C.push(1, 1, 1); if (k % 3 === 0) I.push(id); }
  }
  for (const [k, d] of [['pos', P], ['nor', N], ['uv', U], ['col', C]] as const) await send(k + '.f32', new Float32Array(d)); await send('mat.i32', new Int32Array(I)); await send('materials.txt', lines.join('\n'));
  await send('rooms.txt', rooms.flat().filter((r: any) => !r.hidden).map((r: any) => [r.id, r.cam[0], r.y0 + 1.5, r.cam[1], isOut(r) ? 1 : 0].join(' ')).join('\n'));
  const lit = openings.filter((o: any) => { if (o.k === 'gap') return false; const m = (o.a + o.b) / 2, z = o.axis === 'z', at = (t: number) => (z ? roomAt(o.floor, t, m) : roomAt(o.floor, m, t)); return isOut(at(o.t0 - 0.1)) !== isOut(at(o.t1 + 0.1)); });
  await send('portals.txt', lit.map((o: any) => [o.axis === 'z' ? 0 : 2, (o.t0 + o.t1) / 2, o.a, o.b, o.y0, o.y1].join(' ')).join('\n'));
  return { triangles: I.length, materials: mats.length, textures: texs.length, portals: lit.length };
}
