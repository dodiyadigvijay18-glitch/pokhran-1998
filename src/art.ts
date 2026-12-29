// Photo plates (Google Flow), instanced batches, and small geometry helpers. Everything is rebuilt from t each frame: batches are
// emptied, refilled and committed; nothing carries over.
import * as THREE from 'three';
import { staticFile, delayRender, continueRender, cancelRender } from 'remotion';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export type V3 = [number, number, number];

// the frame is held until every plate has loaded, then the world redraws (redraw.fn) before release
let pending = 0; const holds: number[] = []; export const redraw = { fn: () => {} };
const settle = () => { if (--pending === 0) requestAnimationFrame(() => { redraw.fn(); requestAnimationFrame(() => { redraw.fn(); holds.splice(0).forEach((h) => continueRender(h)); }); }); };
const maps = new Map<string, { map: THREE.Texture; bump: THREE.Texture }>();
export const pair = (name: string) => {
  let p = maps.get(name); if (p) return p;
  holds.push(delayRender('plate ' + name, { timeoutInMilliseconds: 180000 })); pending += 2;
  const load = (b: boolean) => { const tx = new THREE.TextureLoader().load(staticFile('tex/' + name + (b ? '_bump' : '') + '.jpg'), settle, undefined, () => cancelRender(new Error('plate ' + name))); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.anisotropy = 8; tx.colorSpace = b ? THREE.NoColorSpace : THREE.SRGBColorSpace; return tx; };
  p = { map: load(false), bump: load(true) }; maps.set(name, p); return p;
};
const mats = new Map<string, THREE.MeshStandardMaterial>();
export const plate = (name: string, color = '#ffffff', bump = 0.6, rough = 0.85, metal = 0) => {
  const k = name + color + bump + rough + metal; let m = mats.get(k);
  if (!m) { const p = pair(name); m = new THREE.MeshStandardMaterial({ color, map: p.map, bumpMap: p.bump, bumpScale: bump, roughness: rough, metalness: metal }); mats.set(k, m); } return m;
};
export const paint = (color: string, rough = 0.8, metal = 0) => { const k = color + rough + metal; let m = mats.get(k); if (!m) { m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal }); mats.set(k, m); } return m; };

// ---- geometry ----
const UP = new THREE.Vector3(0, 1, 0);
export const uvs = (g: THREE.BufferGeometry, sx: number, sy: number) => { const a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * sx, a.getY(i) * sy); return g; };
const pose = (c: V3, r: V3) => new THREE.Matrix4().compose(new THREE.Vector3(...c), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(1, 1, 1));
export class Build {
  parts = new Map<THREE.Material, THREE.BufferGeometry[]>();
  add(g: THREE.BufferGeometry, m: THREE.Material) { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k); if (!this.parts.has(m)) this.parts.set(m, []); this.parts.get(m)!.push(n); }
  box(c: V3, s: V3, m: THREE.Material, r: V3 = [0, 0, 0], tile = 1) { const g = new THREE.BoxGeometry(...s); const u = g.attributes.uv, n = g.attributes.normal; for (let i = 0; i < u.count; i++) { const ax = Math.abs(n.getX(i)) > 0.5 ? [s[2], s[1]] : Math.abs(n.getY(i)) > 0.5 ? [s[0], s[2]] : [s[0], s[1]]; u.setXY(i, (u.getX(i) * ax[0]) / tile, (u.getY(i) * ax[1]) / tile); } g.applyMatrix4(pose(c, r)); this.add(g, m); }
  rod(a: V3, b: V3, r: number, m: THREE.Material, r2 = r, seg = 10) { const va = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(va), l = d.length(); const g = uvs(new THREE.CylinderGeometry(r2, r, l, seg), Math.max(1, Math.round(r * 8)), l); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.normalize())); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); this.add(g, m); }
  tube(pts: V3[], r: number, m: THREE.Material, seg = 24, rs = 8) { const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))); this.add(uvs(new THREE.TubeGeometry(c, seg, r, rs), c.getLength(), 1), m); }
  ball(c: V3, s: V3, m: THREE.Material, seg = 12) { const g = new THREE.SphereGeometry(1, seg, Math.round(seg * 0.75)); g.scale(...s); g.translate(...c); this.add(g, m); }
  torus(c: V3, R: number, r: number, m: THREE.Material, rot: V3 = [0, 0, 0], seg = 40) { const g = uvs(new THREE.TorusGeometry(R, r, 8, seg), R * 6, 1); g.applyMatrix4(pose(c, rot)); this.add(g, m); }
  geo(g: THREE.BufferGeometry, m: THREE.Material, c: V3 = [0, 0, 0], r: V3 = [0, 0, 0]) { g.applyMatrix4(pose(c, r)); this.add(g, m); }
  done() { return [...this.parts].map(([m, gs]) => ({ m, g: mergeGeometries(gs, false)! })); }
}

// ---- instanced batches ----
export class Batch {
  meshes: THREE.InstancedMesh[]; n = 0;
  constructor(public key: string, parts: { g: THREE.BufferGeometry; m: THREE.Material }[], public max: number, shadow = true, receive = true) {
    this.meshes = parts.map(({ g, m }) => { const im = new THREE.InstancedMesh(g, m, max); im.frustumCulled = false; im.castShadow = shadow; im.receiveShadow = receive; im.count = 0; im.name = key; return im; });
  }
  push(m: THREE.Matrix4, col?: THREE.Color) { if (this.n >= this.max) return -1; for (const im of this.meshes) { im.setMatrixAt(this.n, m); if (col) im.setColorAt(this.n, col); } return this.n++; }
  commit() { for (const im of this.meshes) { im.count = this.n; im.visible = this.n > 0; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; } }
}
export const STAGE = new THREE.Group(); STAGE.name = 'battle';
const pool = new Map<string, Batch>();
export const batch = (key: string, make: () => { g: THREE.BufferGeometry; m: THREE.Material }[], max: number, shadow = true, receive = true) => {
  let b = pool.get(key); if (!b) { b = new Batch(key, make(), max, shadow, receive); pool.set(key, b); for (const m of b.meshes) STAGE.add(m); } return b;
};
export const beginStage = () => { for (const b of pool.values()) b.n = 0; };
export const commitStage = () => { for (const b of pool.values()) b.commit(); };
export const trs = (p: V3, r: V3 = [0, 0, 0], s: V3 | number = 1, order: THREE.EulerOrder = 'YXZ') => new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(r[0], r[1], r[2], order)), typeof s === 'number' ? new THREE.Vector3(s, s, s) : new THREE.Vector3(...s));
// something modelled along +Y, placed at a and pointed along d
export const aim = (a: V3, d: V3, len = 1, w = 1) => new THREE.Matrix4().compose(new THREE.Vector3(...a), new THREE.Quaternion().setFromUnitVectors(UP, new THREE.Vector3(...d).normalize()), new THREE.Vector3(w, len, w));
export const hash = (a: number, b = 0) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
