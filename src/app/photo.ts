// Room pictures made by tools/photo: a full turn around the eye point, shown on the inside of a ball.
import * as THREE from 'three';
export class PhotoRoom {
  mesh: THREE.Mesh; mat = new THREE.MeshBasicMaterial({ side: THREE.BackSide, transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false, toneMapped: false });
  key = ''; ready = false; private cache = new Map<string, THREE.Texture>(); private load = new THREE.TextureLoader();
  /** picture sizes: '' 8192 wide for computers, '-m' 6144 for phones with about 6 GB or more, '-s' 4096 for the rest. Large ones take 75 to 135 MB each, so only two are kept. */
  private size: string; private keep: number;
  constructor(phone: boolean, max: number, public redraw: () => void) {
    const gb = (navigator as any).deviceMemory as number | undefined; // not reported by iPhones and some browsers
    this.size = phone ? (gb !== undefined && gb >= 4 && max >= 6144 ? '-m' : '-s') : max >= 8192 && (gb ?? 8) >= 4 ? '' : '-s'; this.keep = this.size === '-s' ? 4 : 2;
    const g = new THREE.SphereGeometry(10, 96, 48); g.scale(-1, 1, 1); this.mat.side = THREE.FrontSide;
    const uv = g.attributes.uv, p = g.attributes.position; // middle of the picture looks towards the rear wall (-z), right is +x
    for (let i = 0; i < uv.count; i++) { const row = Math.floor(i / 97), col = i % 97, a = (col / 96 - 0.5) * 2 * Math.PI, b = (0.5 - row / 48) * Math.PI; p.setXYZ(i, Math.sin(a) * Math.cos(b) * 10, Math.sin(b) * 10, -Math.cos(a) * Math.cos(b) * 10); uv.setXY(i, col / 96, 1 - row / 48); }
    this.mat.side = THREE.DoubleSide; this.mesh = new THREE.Mesh(g, this.mat); this.mesh.renderOrder = 1000; this.mesh.frustumCulled = false; this.mesh.visible = false;
  }
  show(id: string, evening: boolean) {
    const key = `${id}-${evening ? 'evening' : 'day'}`; if (key === this.key) return; this.key = key; this.ready = false;
    const put = (t: THREE.Texture) => { if (this.key !== key) return; this.mat.map = t; this.mat.needsUpdate = true; this.ready = true; this.redraw(); };
    const had = this.cache.get(key); if (had) return put(had); this.redraw();
    const get = (size: string) => this.load.load(`${import.meta.env.BASE_URL}rooms/${key}${size}.jpg`, (t) => {
      if (this.key !== key) return t.dispose(); // another room was opened meanwhile
      t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; this.cache.set(key, t);
      for (const [k, old] of this.cache) if (this.cache.size > this.keep && k !== key) { this.cache.delete(k); old.dispose(); }
      put(t);
    }, undefined, () => { if (size !== '-s') get('-s'); /* no picture for this room: the live 3D room stays */ });
    get(this.size);
  }
  hide() { this.key = ''; this.ready = false; this.mat.opacity = 0; this.mesh.visible = false; }
  /** fades in when the picture has arrived; true while fading */
  step(dt: number, eye: THREE.Vector3) {
    this.mesh.position.copy(eye); const to = this.ready ? 1 : 0; if (this.mat.opacity === to) { this.mesh.visible = to > 0; return false; }
    this.mat.opacity = to ? Math.min(1, this.mat.opacity + dt / 0.45) : 0; this.mesh.visible = this.mat.opacity > 0; return this.mat.opacity < 1 && !!to;
  }
}
