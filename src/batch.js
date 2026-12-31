import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const ONE = new THREE.Vector3(1, 1, 1);
const place = (x, y, z, rx = 0, ry = 0, rz = 0, s = ONE) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), s);
// Collects shapes and merges everything that shares a material into one piece.
export class Batch {
  constructor() { this.map = new Map(); this.m = new THREE.Matrix4(); }
  add(mat, geo, matrix) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    g.applyMatrix4(matrix ? new THREE.Matrix4().multiplyMatrices(this.m, matrix) : this.m);
    if (!this.map.has(mat)) this.map.set(mat, []);
    this.map.get(mat).push(g); return this;
  }
  // centre x,z and bottom y
  box(mat, w, h, d, x, y, z, r = 0, rx = 0, ry = 0, rz = 0) {
    const g = r ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new THREE.BoxGeometry(w, h, d);
    if (!r && mat.userData.metric) { const u = g.attributes.uv, s = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let i = 0; i < 24; i++) { const [a, c] = s[i >> 2]; u.setXY(i, u.getX(i) * a, u.getY(i) * c); } }
    return this.add(mat, g, place(x, y + h / 2, z, rx, ry, rz));
  }
  cyl(mat, r0, r1, h, x, y, z, seg = 18, rx = 0, rz = 0) { return this.add(mat, new THREE.CylinderGeometry(r1, r0, h, seg), place(x, y + h / 2, z, rx, 0, rz)); }
  ball(mat, r, x, y, z, sx = 1, sy = 1, sz = 1) { return this.add(mat, new THREE.SphereGeometry(r, 16, 10), place(x, y, z, 0, 0, 0, new THREE.Vector3(sx, sy, sz))); }
  build(group) {
    for (const [mat, list] of this.map) {
      const mesh = new THREE.Mesh(mergeGeometries(list), mat);
      mesh.castShadow = mesh.receiveShadow = !mat.transparent;
      group.add(mesh); list.forEach((g) => g.dispose());
    }
    return group;
  }
}
