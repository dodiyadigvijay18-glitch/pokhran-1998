// Materials, procedural plates and the <Parts> renderer for the sets. Photo plates come from public/tex (art.ts `plate`);
// the ones Flow could not deliver (brick, flags, wallpaper, lead shot, coins) are painted here with relief for the bump map.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Build, plate, paint, V3, hash } from './art';
import { ct } from './tex2';
export { Build, plate, paint, hash };
export type { V3 };

// ---------- painted plates (colour + the same canvas as bump) ----------
const pm = new Map<string, THREE.MeshStandardMaterial>();
export const painted = (key: string, tex: THREE.Texture, o: { color?: string; rough?: number; metal?: number; bump?: number; rep?: [number, number]; emi?: string; emiI?: number } = {}) => {
  const k = key + JSON.stringify(o); let m = pm.get(k);
  if (!m) {
    const map = tex.clone(); map.wrapS = map.wrapT = THREE.RepeatWrapping; if (o.rep) map.repeat.set(...o.rep); map.needsUpdate = true;
    m = new THREE.MeshStandardMaterial({ map, bumpMap: map, bumpScale: o.bump ?? 1.2, color: o.color ?? '#ffffff', roughness: o.rough ?? 0.85, metalness: o.metal ?? 0, emissive: o.emi ?? '#000000', emissiveIntensity: o.emiI ?? 0 });
    m.name = key; pm.set(k, m);
  }
  return m;
};
// London stock brick, soot-stained, Flemish bond
export const brickTex = (base = '#9A7A52') => ct('brick' + base, 1024, 1024, (g, r) => {
  g.fillStyle = '#4A4038'; g.fillRect(0, 0, 1024, 1024);
  const bh = 64, bw = 128;
  for (let row = 0; row < 16; row++) for (let i = -1; i < 9; i++) {
    const off = row % 2 ? bw / 2 : 0, x = i * bw + off + 4, y = row * bh + 4, w = (row % 2 && i % 2 ? bw / 2 : bw) - 8;
    const k = 0.75 + r() * 0.5, c = new THREE.Color(base).multiplyScalar(k); if (r() < 0.15) c.lerp(new THREE.Color('#5A3A2A'), 0.5); if (r() < 0.1) c.lerp(new THREE.Color('#B89A6A'), 0.4);
    g.fillStyle = '#' + c.getHexString(); g.fillRect(x, y, w, bh - 8);
    for (let s = 0; s < 40; s++) { g.globalAlpha = 0.25; g.fillStyle = r() < 0.5 ? '#2A2018' : '#D8C8A0'; g.fillRect(x + r() * w, y + r() * (bh - 8), 2 + r() * 4, 2 + r() * 3); }
    g.globalAlpha = 1;
  }
  const gr = g.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, 'rgba(20,16,14,0.45)'); gr.addColorStop(0.5, 'rgba(20,16,14,0.1)'); gr.addColorStop(1, 'rgba(20,16,14,0.3)'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024);
});
// York stone flags, worn, with dark joints
export const flagTex = () => ct('flags', 1024, 1024, (g, r) => {
  g.fillStyle = '#2E2A28'; g.fillRect(0, 0, 1024, 1024);
  for (let row = 0; row < 4; row++) { let x = row % 2 ? -128 : 0; while (x < 1024) { const w = 200 + Math.floor(r() * 3) * 60; const k = 0.8 + r() * 0.35; g.fillStyle = `rgb(${Math.round(150 * k)},${Math.round(140 * k)},${Math.round(124 * k)})`; g.fillRect(x + 5, row * 256 + 5, w - 10, 246);
    for (let s = 0; s < 260; s++) { g.globalAlpha = 0.18; g.fillStyle = r() < 0.5 ? '#3A3430' : '#D8D0C0'; g.beginPath(); g.arc(x + 5 + r() * (w - 10), row * 256 + 5 + r() * 246, 1 + r() * 6, 0, 7); g.fill(); }
    g.globalAlpha = 1; x += w; } }
});
// dark green flock damask (1850s office), or any colour
export const paperTex = (base: string, ink: string) => ct('paper' + base + ink, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512); g.fillStyle = ink;
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const cx = i * 128 + (j % 2) * 64 + 32, cy = j * 128 + 64; g.save(); g.translate(cx, cy);
    for (let k = 0; k < 6; k++) { g.rotate(Math.PI / 3); g.beginPath(); g.ellipse(0, -22, 9, 22, 0, 0, 7); g.fill(); }
    g.beginPath(); g.arc(0, 0, 9, 0, 7); g.fill(); g.restore(); }
  for (let x = 0; x < 512; x += 64) { g.globalAlpha = 0.25; g.fillRect(x, 0, 3, 512); } g.globalAlpha = 1;
  for (let s = 0; s < 3000; s++) { g.globalAlpha = 0.08; g.fillStyle = r() < 0.5 ? '#000' : '#fff'; g.fillRect(r() * 512, r() * 512, 2, 2); } g.globalAlpha = 1;
});
// a heap of lead shot: thousands of 4 mm balls with a highlight each
export const shotTex = () => ct('shot', 512, 512, (g, r) => {
  g.fillStyle = '#2A2C30'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) { const x = r() * 512, y = r() * 512, s = 5 + r() * 2.5, k = 0.7 + r() * 0.45; const gr = g.createRadialGradient(x - s * 0.35, y - s * 0.35, 0.5, x, y, s);
    gr.addColorStop(0, `rgb(${Math.round(205 * k)},${Math.round(208 * k)},${Math.round(212 * k)})`); gr.addColorStop(0.45, `rgb(${Math.round(120 * k)},${Math.round(124 * k)},${Math.round(130 * k)})`); gr.addColorStop(1, '#25272B');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); }
});
// American $10 eagles, a spilled layer
export const coinTex = () => ct('coins', 512, 512, (g, r) => {
  g.fillStyle = '#5A3A10'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 260; i++) { const x = r() * 512, y = r() * 512, s = 17 + r() * 3, sq = 0.55 + r() * 0.45, a = r() * 3;
    g.save(); g.translate(x, y); g.rotate(a); g.scale(1, sq);
    const gr = g.createLinearGradient(-s, -s, s, s); gr.addColorStop(0, '#FFE9A0'); gr.addColorStop(0.5, '#D6A238'); gr.addColorStop(1, '#8A5A12');
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, s, 0, 7); g.fill(); g.strokeStyle = '#7A4A0E'; g.lineWidth = 2; g.stroke(); g.beginPath(); g.arc(0, 0, s * 0.72, 0, 7); g.strokeStyle = 'rgba(120,70,10,0.6)'; g.stroke();
    g.fillStyle = 'rgba(110,64,10,0.55)'; g.beginPath(); g.ellipse(0, 0, s * 0.35, s * 0.42, 0.3, 0, 7); g.fill(); g.restore(); }
});
// painted riveted steel (1920s mail car) and painted tongue-and-groove (Victorian van)
export const steelPlate = (base: string) => ct('stp' + base, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let s = 0; s < 1600; s++) { g.globalAlpha = 0.1; g.fillStyle = r() < 0.5 ? '#000' : '#fff'; g.fillRect(r() * 512, r() * 512, 3 + r() * 8, 1 + r() * 2); } g.globalAlpha = 1;
  g.strokeStyle = 'rgba(0,0,0,0.5)'; g.lineWidth = 3; g.strokeRect(2, 2, 508, 508);
  for (let i = 12; i < 512; i += 32) for (const [x, y] of [[i, 12], [i, 500], [12, i], [500, i]]) { const gr = g.createRadialGradient(x - 2, y - 2, 0, x, y, 6); gr.addColorStop(0, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(0,0,0,0.5)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); }
});
export const tgTex = (base: string) => ct('tg' + base, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 42.67) { const k = 0.85 + r() * 0.3; g.fillStyle = '#' + new THREE.Color(base).multiplyScalar(k).getHexString(); g.fillRect(x + 2, 0, 39, 512);
    for (let s = 0; s < 30; s++) { g.globalAlpha = 0.18; g.strokeStyle = r() < 0.5 ? '#2A1A10' : '#E8C8A0'; g.lineWidth = 1 + r(); const y0 = r() * 512; g.beginPath(); g.moveTo(x + 4 + r() * 34, y0); g.bezierCurveTo(x + r() * 40, y0 + 60, x + r() * 40, y0 + 120, x + 4 + r() * 34, y0 + 200); g.stroke(); }
    g.globalAlpha = 1; g.fillStyle = 'rgba(10,6,4,0.75)'; g.fillRect(x, 0, 2.5, 512); }
});
// a sign board: words in a period face
export const signTex = (key: string, lines: [string, number][], bg: string, fg: string, w = 1024, h = 256, font = 'Georgia') => ct('sign' + key, w, h, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(12, 12, w - 24, h - 24);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; const tot = lines.reduce((a, l) => a + l[1] * 1.15, 0); let y = h / 2 - tot / 2;
  for (const [t, s] of lines) { g.font = `700 ${s}px ${font}`; g.fillText(t, w / 2, y + s * 0.58); y += s * 1.15; }
});
export const signMat = (key: string, lines: [string, number][], bg = '#1E2A20', fg = '#E8D8A8', w = 1024, h = 256) => { const k = 'sgn' + key; let m = pm.get(k); if (!m) { m = new THREE.MeshStandardMaterial({ map: signTex(key, lines, bg, fg, w, h), roughness: 0.6 }); m.name = k; pm.set(k, m); } return m; };

// emissive glass / flame (bloom picks these up in their own colour)
export const glow = (color: string, i: number) => { const k = 'glow' + color + i; let m = pm.get(k); if (!m) { m = new THREE.MeshStandardMaterial({ color: '#000000', emissive: color, emissiveIntensity: i, roughness: 1 }); m.name = k; pm.set(k, m); } return m; };
export const glass = (tint = '#C8D8E8', o = 0.25) => { const k = 'glass' + tint + o; let m = pm.get(k); if (!m) { m = new THREE.MeshStandardMaterial({ color: tint, roughness: 0.05, metalness: 0.2, transparent: true, opacity: o, depthWrite: false }); m.name = k; pm.set(k, m); } return m; };

// common finishes
export const M = {
  iron: () => plate('iron', '#5A5E66', 0.6, 0.55, 0.65),
  blackIron: () => plate('iron', '#2A2C30', 0.6, 0.5, 0.6),
  green: () => plate('iron', '#2E5A3E', 0.5, 0.45, 0.35),
  brass: () => plate('bronze', '#E8B85A', 0.3, 0.28, 0.9),
  gold: () => plate('gold', '#FFD27A', 0.3, 0.2, 1.0),
  teak: () => painted('teak', tgTex('#7A4A2A'), { rough: 0.5, bump: 1.5, rep: [1, 1] }),
  van: () => painted('vanIn', tgTex('#8A6A48'), { rough: 0.7, bump: 1.5 }),
  oak: () => plate('planks', '#9A7A5A', 0.8, 0.55),
  leather: () => plate('leather', '#6A3A22', 0.7, 0.6),
  canvas: () => plate('linen', '#C8B890', 0.8, 0.9),
  burlap: () => plate('burlap', '#B8A47C', 1.0, 0.95),
  red: () => paint('#8A1E1E', 0.55),
  black: () => paint('#18181C', 0.45, 0.2),
  rubber: () => paint('#141414', 0.8),
  wax: () => paint('#B8241E', 0.35),
  greenWax: () => paint('#3E7A3A', 0.4),
};

// render a Build, cached by key
const builds = new Map<string, { m: THREE.Material; g: THREE.BufferGeometry }[]>();
export const built = (key: string, make: (b: Build) => void) => { let p = builds.get(key); if (!p) { const b = new Build(); make(b); p = b.done(); builds.set(key, p); } return p; };
export const Parts: React.FC<{ k: string; make: (b: Build) => void; p?: V3; r?: V3; s?: number | V3; shadow?: boolean; receive?: boolean; vis?: boolean }> = ({ k, make, p = [0, 0, 0], r = [0, 0, 0], s = 1, shadow = true, receive = true, vis = true }) => {
  const parts = useMemo(() => built(k, make), [k]);   // eslint-disable-line
  if (!vis) return null;
  return <group position={p} rotation={r} scale={s}>{parts.map((q, i) => <mesh key={i} geometry={q.g} material={q.m} castShadow={shadow} receiveShadow={receive} />)}</group>;
};
// a soft dark pool under anything resting on a floor
let POOL: THREE.Texture | null = null;
const poolTex = () => { if (POOL) return POOL; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!, gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); POOL = new THREE.CanvasTexture(c); return POOL; };
export const Pool: React.FC<{ p: V3; w: number; d: number; o?: number; r?: number }> = ({ p, w, d, o = 0.7, r = 0 }) => (
  <mesh position={[p[0], p[1] + 0.006, p[2]]} rotation={[-Math.PI / 2, 0, r]} renderOrder={2}><planeGeometry args={[w, d]} /><meshBasicMaterial map={poolTex()} color="#1A0E38" transparent opacity={o} depthWrite={false} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-2} /></mesh>
);
