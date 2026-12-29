// THE ARMIES OF THE FIELD SET: soldiers painted once with drawChar into an atlas, then thousands of instanced planes that turn to the lens.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { drawChar, setLook, CharSpec } from './draw';
import { SEPOYS, OFFICER, VIZIER, PAGE } from './chars';
import { camAt } from './cues';
import { trs, hash } from './art';
import type { V3 } from './layout';
import { thinFog } from './field_models';

// ---------- weapons, painted over the figure in its own body space (soles y 432, 220 px to the metre) ----------
type G = CanvasRenderingContext2D;
const INK = '#160C0E';
const line = (g: G, p: number[][], w: number, c: string) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
const poly = (g: G, p: number[][], c: string, w = 5) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = c; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); };
const fist = (g: G, x: number, y: number, c: string) => { g.fillStyle = c; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.ellipse(x, y, 14, 12, -0.2, 0, 7); g.fill(); g.stroke(); g.lineWidth = 2.4; for (const d of [-4, 2]) { g.beginPath(); g.moveTo(x - 8, y + d); g.lineTo(x + 6, y + d - 1); g.stroke(); } };
const musket = (g: G, c: string) => { // shouldered: the butt in the hand, the barrel up past the head, a bayonet
  line(g, [[186, 300], [212, -40]], 20, INK); line(g, [[183, 306], [189, 262]], 27, INK); line(g, [[186, 300], [211, -28]], 10, '#8A4E26'); line(g, [[183, 304], [189, 262]], 17, '#9C5A2C');
  line(g, [[193, 250], [214, -40]], 6, '#AEB6C2'); line(g, [[216, -44], [221, -128]], 12, INK); line(g, [[216, -44], [221, -126]], 5.5, '#E8EEF6'); for (const y of [40, 120, 200]) line(g, [[189 + (200 - y) * 0.075, y], [200 + (200 - y) * 0.075, y + 1]], 4, '#E2AE3A'); fist(g, 187, 290, c);
};
const spear = (g: G, c: string, col: string, pennon = true) => {
  line(g, [[204, 428], [204, -120]], 15, INK); line(g, [[204, 426], [204, -118]], 7, '#A8662E');
  if (pennon) poly(g, [[207, -104], [272, -84], [240, -70], [268, -46], [207, -52]], col);
  poly(g, [[204, -196], [219, -146], [204, -116], [189, -146]], '#E8EEF6'); line(g, [[194, -110], [214, -110]], 9, '#E2AE3A'); fist(g, 202, 270, c);
};
const shield = (g: G, col: string) => { g.fillStyle = INK; g.beginPath(); g.arc(70, 262, 47, 0, 7); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(70, 262, 41, 0, 7); g.fill(); g.strokeStyle = '#E9B93C'; g.lineWidth = 5; g.beginPath(); g.arc(70, 262, 32, 0, 7); g.stroke(); for (let i = 0; i < 5; i++) { const a = i * 1.257; g.fillStyle = '#F0C850'; g.beginPath(); g.arc(70 + 17 * Math.cos(a), 262 + 17 * Math.sin(a), 5.5, 0, 7); g.fill(); } g.fillStyle = 'rgba(255,255,255,0.25)'; g.beginPath(); g.ellipse(56, 244, 14, 8, -0.7, 0, 7); g.fill(); };
const talwar = (g: G, c: string) => { g.strokeStyle = INK; g.lineCap = 'round'; for (const [w, k] of [[17, INK], [8, '#E8EEF6']] as [number, string][]) { g.strokeStyle = k; g.lineWidth = w; g.beginPath(); g.moveTo(194, 262); g.quadraticCurveTo(206, 130, 258, 66); g.stroke(); } line(g, [[180, 256], [212, 262]], 12, INK); line(g, [[181, 256], [211, 262]], 6, '#E9B93C'); fist(g, 192, 274, c); };

type Fig = { s: CharSpec; post: (g: G, skin: string) => void };
const arm: Partial<CharSpec> = { armR: 0.55, armL: 0.2 };
const own = (s: CharSpec, o: Partial<CharSpec> = {}, p = musket): Fig => ({ s: { ...s, ...arm, shadeSide: 1, ...o }, post: (g, c) => p(g, c) });
const OWN: Fig[] = [own(SEPOYS[0]), own(SEPOYS[1]), own(SEPOYS[2]), own(OFFICER), own(SEPOYS[0], { mouth: 'frown', brow: 0.4, accent: '#E9C04C' }), own(SEPOYS[1], { eyes: 'dot', mouth: 'o', accent: '#2F5FA8' }), own(SEPOYS[2], { look: 0.6, accent: '#2F5FA8' }),
  own(OFFICER, { coat: '#C4362F', hatCol: '#1E1A20', sideHair: '#E9DCC0', stache: 'handlebar', stacheCol: '#C9A86A' })];
const V = VIZIER, P = PAGE, skins = ['#D9A77A', '#C98F62', '#B97C50'];
const host = (base: CharSpec, coat: string, accent: string, trim: string, hatCol: string, w: (g: G, c: string) => void, i: number, o: Partial<CharSpec> = {}): Fig => ({ s: { ...base, ...arm, coat, trousers: coat, accent, trim, hatCol, cuffs: trim, glove: skins[i % 3], shadeSide: 1, ...o }, post: w });
const HOST: Fig[] = [
  host(P, '#17A06A', '#F6D468', '#F7E7B0', '#F08A2C', (g, c) => spear(g, c, '#F08A2C'), 0, { stacheCol: '#2A2028' }),
  host(P, '#3C4FC4', '#F6D468', '#F6F0E0', '#FBF3DE', musket, 1),
  host(P, '#F2B21E', '#B3263A', '#C8242E', '#D8342E', (g, c) => { shield(g, '#8A2A22'); spear(g, c, '#D8342E', false); }, 2),
  host(V, '#F6EEDC', '#C8242E', '#D8342E', '#C8242E', (g, c) => { shield(g, '#2A3560'); talwar(g, c); }, 1, { courtBeard: '#2A2028', browInk: '#2A2028', bodyShape: 'bean' }),
  host(V, '#CF2B3C', '#F6D468', '#F0C850', '#F6C42E', (g, c) => spear(g, c, '#F6C42E'), 0, { courtBeard: '#3A2420', browInk: '#3A2420' }),
  host(P, '#18A6B8', '#F7E7B0', '#F2A0B4', '#F28AA8', (g, c) => { shield(g, '#7A2A6A'); talwar(g, c); }, 2, { stache: undefined, courtBeard: '#2A2028' }),
  host(P, '#9A3AB0', '#F6D468', '#F6C42E', '#F7D24A', (g, c) => spear(g, c, '#9A3AB0'), 1),
  host(V, '#EE7A22', '#F7E7B0', '#2A4A9A', '#2A4A9A', musket, 0, { courtBeard: '#2A2028', browInk: '#2A2028' }),
];
// the same men sitting on the ground, weapons laid down, very much at home
const SEAT: Fig[] = HOST.map((f, i) => ({ s: { ...f.s, seated: 1, armR: 0.35, armL: 0.35, mouth: (['smile', 'line', 'smirk', 'yawn', 'line', 'smile', 'smirk', 'line'] as const)[i], eyes: (['lid', 'shut', 'lid', 'shut', 'half', 'lid', 'lid', 'half'] as const)[i] }, post: () => {} }));
export const SEAT_DROP = (432 - 356) / 220;

// cell: body space x -24..280, y -206..446
const X0 = -24, Y0 = -206, WB = 304, HB = 652;
export type Atlas = 'own' | 'host' | 'seat';
const sets: Record<Atlas, Fig[]> = { own: OWN, host: HOST, seat: SEAT };
const atlases = new Map<Atlas, THREE.Texture>();
export const atlas = (a: Atlas) => {
  const hit = atlases.get(a); if (hit) return hit;
  const K = 1.16, w = Math.floor((WB * K) / 32) * 32, h = Math.floor((HB * K) / 32) * 32, c = document.createElement('canvas'); c.width = w * 4; c.height = h * 2; const g = c.getContext('2d')!;
  setLook('inked', false);
  sets[a].forEach((f, i) => { g.save(); g.beginPath(); g.rect((i % 4) * w, Math.floor(i / 4) * h, w, h); g.clip(); g.translate((i % 4) * w, Math.floor(i / 4) * h); g.scale(w / WB, h / HB); g.translate(-X0, -Y0); drawChar(g, f.s); g.save(); f.post(g, f.s.glove ?? '#D9A77A'); g.restore(); g.restore(); });
  // mip levels by hand: each keeps the figure's coverage (so a far man doesn't thin out) and lifts the ink a little, so a far block stays a colour
  const mips: HTMLCanvasElement[] = [c]; let p = c;
  for (let l = 1; l < 7; l++) { const q = document.createElement('canvas'); q.width = Math.max(1, p.width >> 1); q.height = Math.max(1, p.height >> 1); const k = q.getContext('2d', { willReadFrequently: true })!; k.imageSmoothingQuality = 'high'; k.drawImage(p, 0, 0, q.width, q.height); mips.push(q); p = q; }
  mips.slice(1).forEach((q, l) => { const k = q.getContext('2d')!, d = k.getImageData(0, 0, q.width, q.height), b = 1 + 0.28 * (l + 1), up = Math.min(0.42, 0.13 * (l + 1)); for (let i = 0; i < d.data.length; i += 4) { if (!d.data[i + 3]) continue; const m = Math.max(d.data[i], d.data[i + 1], d.data[i + 2]), gain = 1 + up * (1 - m / 255) * 1.6; for (let j = 0; j < 3; j++) d.data[i + j] = Math.min(255, d.data[i + j] * gain + 8 * up); d.data[i + 3] = Math.min(255, d.data[i + 3] * b); } k.putImageData(d, 0, 0); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.mipmaps = mips as unknown as THREE.Texture['mipmaps']; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; atlases.set(a, t); return t;
};
const mats = new Map<Atlas, THREE.MeshLambertMaterial>();
const mat = (a: Atlas) => { let m = mats.get(a); if (!m) { m = new THREE.MeshLambertMaterial({ map: atlas(a), alphaTest: 0.42, side: THREE.DoubleSide }); m.alphaToCoverage = true; m.onBeforeCompile = thinFog; m.name = 'Army sprites ' + a; mats.set(a, m); } return m; };
const geos = new Map<string, THREE.BufferGeometry>();
const geo = (k: number) => { const id = 'g' + k; let g = geos.get(id); if (g) return g;
  g = new THREE.PlaneGeometry(WB / 220, HB / 220); g.translate((X0 + WB / 2 - 128) / 220, (432 - (Y0 + HB / 2)) / 220, 0);
  const flip = k >= 8, c = k % 8, u0 = (c % 4) / 4, v1 = 1 - Math.floor(c / 4) / 2, uv = g.attributes.uv, n = g.attributes.normal, e = 0.0012;
  for (let i = 0; i < uv.count; i++) { const u = uv.getX(i); uv.setXY(i, u0 + (flip ? 1 - u : u) * (0.25 - e * 2) + e, v1 - 0.5 + e + uv.getY(i) * (0.5 - 2 * e)); n.setXYZ(i, 0, 0.5, 0.866); }
  if (flip) g.translate((-2 * (X0 + WB / 2 - 128)) / 220, 0, 0);
  geos.set(id, g); return g; };

export type Man = { p: V3; k: number; s?: number; tint?: string; float?: boolean };   // k 0-7 = which figure, +8 = mirrored; float = on a horse or an elephant, no ground shadow
let BLOB: THREE.Texture | null = null;
const blobTex = () => { if (BLOB) return BLOB; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d')!, r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.5, 'rgba(255,255,255,0.6)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return (BLOB = new THREE.CanvasTexture(c)); };
export const Crowd: React.FC<{ id: string; a: Atlas; men: Man[]; t: number; shadow?: boolean; blob?: number }> = ({ id, a, men, t, shadow = false, blob = 0.5 }) => {
  const q = useMemo(() => {
    const by: Man[][] = Array.from({ length: 16 }, () => []); men.forEach((m) => by[m.k].push(m));
    const meshes = by.map((list, k) => { if (!list.length) return null; const im = new THREE.InstancedMesh(geo(k), mat(a), list.length); im.name = id; im.castShadow = shadow; im.frustumCulled = false; const c = new THREE.Color(); list.forEach((m, i) => im.setColorAt(i, c.set(m.tint ?? '#ffffff').multiplyScalar(0.94 + 0.14 * hash(i, k + 3)))); return { im, list }; }).filter(Boolean) as { im: THREE.InstancedMesh; list: Man[] }[];
    const feet = men.filter((m) => !m.float), g = new THREE.PlaneGeometry(1.15, 0.62); g.rotateX(-Math.PI / 2);
    const bm = new THREE.MeshBasicMaterial({ map: blobTex(), color: '#141030', transparent: true, opacity: blob, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); bm.name = 'Army contact shadows';
    const b = new THREE.InstancedMesh(g, bm, Math.max(1, feet.length)); b.count = feet.length; b.frustumCulled = false; b.renderOrder = 2; b.userData.auditSkip = true; feet.forEach((m, i) => b.setMatrixAt(i, trs([m.p[0] + 0.1, m.p[1] + 0.03, m.p[2]], [0, 0, 0], m.s ?? 1)));
    return { meshes, b };
  }, [id, men]);   // eslint-disable-line
  const c = camAt(t).p, M = new THREE.Matrix4();
  for (const { im, list } of q.meshes) { list.forEach((m, i) => { const y = Math.atan2(c[0] - m.p[0], c[2] - m.p[2]), s = m.s ?? 1; M.makeRotationY(y).scale(new THREE.Vector3(s, s, s)).setPosition(...m.p); im.setMatrixAt(i, M); }); im.instanceMatrix.needsUpdate = true; }
  return <>{q.meshes.map(({ im }, i) => <primitive object={im} key={i} />)}{blob > 0 && <primitive object={q.b} />}</>;
};
