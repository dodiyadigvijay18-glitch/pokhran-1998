// THE PROPS PEOPLE HANDLE in shots 2-18. Where they are comes from handoff.ts, so the hands and the things can't drift apart.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { V3, F, clamp, lerp, shotNo, W, CUT, TABLE } from './cues';
import { mv, arc } from './reach';
import { hash } from './art';
import { ct } from './tex2';
import { Parts, Pool } from './kit';
import { Puff, sack, coinModel, gilt, mahogany, colour, brightGold, Instances, iron } from './props3d';
import { THROW, FLY } from './handoff';
import { sm, charterHand, charterEnd, charterOut, durbarPaper, notePos, crownAt, ledgerAt, GRANT, penAt, bagAt, receiptHand, receiptLen } from './handoff';

// ---------- written things ----------
const INK = '#2A1A22', RED = '#A3202C';
const parchment = (g: CanvasRenderingContext2D, w: number, h: number, r: () => number, base = '#F3E6C6') => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 420; i++) { g.globalAlpha = 0.05 + r() * 0.06; g.fillStyle = r() < 0.6 ? '#B08A4E' : '#FFF8E4'; g.beginPath(); g.ellipse(r() * w, r() * h, 4 + r() * 30, 3 + r() * 14, r() * 3, 0, 7); g.fill(); } g.globalAlpha = 1;
  const e = g.createLinearGradient(0, 0, w, 0); e.addColorStop(0, 'rgba(140,90,40,0.4)'); e.addColorStop(0.06, 'rgba(140,90,40,0)'); e.addColorStop(0.94, 'rgba(140,90,40,0)'); e.addColorStop(1, 'rgba(140,90,40,0.4)'); g.fillStyle = e; g.fillRect(0, 0, w, h);
};
const word = (g: CanvasRenderingContext2D, s: string, x: number, y: number, px: number, col = INK, font = 'Georgia', st = '700') => { g.fillStyle = col; g.font = `${st} ${px}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); };
const scrawl = (g: CanvasRenderingContext2D, x0: number, x1: number, y: number, r: () => number) => { g.strokeStyle = 'rgba(60,36,40,0.75)'; g.lineWidth = 4; g.beginPath(); let x = x0; g.moveTo(x, y); while (x < x1) { x += 10 + r() * 8; g.quadraticCurveTo(x - 6, y - 12 + r() * 4, x, y + r() * 5); if (r() < 0.16) x += 18, g.moveTo(x, y); } g.stroke(); };
const seal = (g: CanvasRenderingContext2D, x: number, y: number, q: number, t = 'E R') => { g.fillStyle = '#8E1622'; g.beginPath(); for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2, k = q * (1 + 0.07 * Math.sin(a * 7)); g.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); } g.fill(); g.fillStyle = '#C8323E'; g.beginPath(); g.arc(x - 2, y - 3, q * 0.74, 0, 7); g.fill(); word(g, t, x, y, q * 0.62, '#7A0E1A'); };
const mat = (name: string, tex: THREE.Texture) => { const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.86, side: THREE.DoubleSide }); m.name = name; return m; };
const M = {
  charter: () => mat('charter', ct('st charter', 512, 2048, (g, r) => { parchment(g, 512, 2048, r); word(g, 'ELIZABETH R.', 256, 110, 62, RED); for (let y = 200; y < 900; y += 46) scrawl(g, 50, 462, y, r); word(g, 'THE EAST', 256, 1010, 84, RED); word(g, 'THESE MEN', 256, 1130, 74); word(g, 'ONLY', 256, 1250, 110, RED); for (let y = 1360; y < 1760; y += 46) scrawl(g, 50, 462, y, r); seal(g, 256, 1890, 84); })),
  durbar: () => mat('charter copy', ct('st durbar', 512, 660, (g, r) => { parchment(g, 512, 660, r); word(g, 'THE EAST', 256, 110, 84, RED); word(g, 'IS OURS', 256, 214, 84, RED); for (let y = 300; y < 500; y += 40) scrawl(g, 50, 462, y, r); seal(g, 256, 575, 56); })),
  note: () => mat('secret note', ct('st note', 640, 480, (g, r) => { parchment(g, 640, 480, r, '#FBF1D8'); word(g, 'STAND STILL.', 320, 120, 82); word(g, 'GET THRONE.', 320, 240, 86, RED); word(g, 'Clive', 440, 380, 70, INK, 'Georgia', 'italic 700'); g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(340, 424); g.quadraticCurveTo(440, 400, 560, 428); g.stroke(); })),
  diwani: () => mat('the grant', ct('st diwani', 1280, 640, (g, r) => { parchment(g, 1280, 640, r); g.strokeStyle = '#B8862A'; g.lineWidth = 12; g.strokeRect(34, 34, 1212, 572); g.strokeStyle = RED; g.lineWidth = 4; g.strokeRect(54, 54, 1172, 532); word(g, 'TOP SECRET', 640, 168, 150, RED); word(g, 'the right to collect the taxes of', 640, 300, 58, INK, 'Georgia', 'italic 700'); word(g, 'BENGAL · BIHAR · ORISSA', 640, 398, 70); scrawl(g, 120, 800, 492, r); scrawl(g, 120, 700, 540, r); })),
  grant: () => mat('the grant to sign', ct('st grant', 800, 620, (g, r) => { parchment(g, 800, 620, r); word(g, 'TOP SECRET', 400, 110, 104, RED); for (let y = 200; y < 400; y += 44) scrawl(g, 70, 730, y, r); g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(150, 520); g.lineTo(560, 520); g.stroke(); word(g, 'x', 120, 504, 60, RED); seal(g, 670, 510, 58, 'IND'); })),
  receipt: () => mat('receipts', ct('st receipt', 384, 3072, (g, r) => { parchment(g, 384, 3072, r, '#FBF3DE'); const L = ['SHAKTI-1', 'SHAKTI-2', 'SHAKTI-3']; for (let i = 0; i < 9; i++) { const y = 60 + i * 338; word(g, 'COMPLETED', 192, y + 44, 56, RED); word(g, L[i % 3], 192, y + 120, 72); scrawl(g, 40, 344, y + 186, r); word(g, 'TEST DONE', 192, y + 236, 42); g.strokeStyle = 'rgba(90,50,40,0.6)'; g.setLineDash([16, 10]); g.lineWidth = 5; g.beginPath(); g.moveTo(12, y + 296); g.lineTo(372, y + 296); g.stroke(); g.setLineDash([]); } })),
  cover: () => mat('ledger title', ct('st cover', 640, 480, (g) => { g.fillStyle = '#6E1E24'; g.fillRect(0, 0, 640, 480); for (let i = 0; i < 900; i++) { g.globalAlpha = 0.1; g.fillStyle = i % 2 ? '#2A0A0E' : '#B0484E'; g.fillRect((i * 97) % 640, (i * 53) % 480, 5, 3); } g.globalAlpha = 1; g.strokeStyle = '#E9B93C'; g.lineWidth = 12; g.strokeRect(30, 30, 580, 420); g.lineWidth = 4; g.strokeRect(52, 52, 536, 376); word(g, 'SHAKTI', 320, 205, 150, '#F0C850'); word(g, '1998', 320, 340, 64, '#F0C850'); })),
};
const memo = new Map<string, THREE.Material>(); const m = (k: keyof typeof M) => { let x = memo.get(k); if (!x) { x = M[k](); memo.set(k, x); } return x; };

// a strip of paper along a path: `at(v)` is its middle line, `w` its width along x, the texture runs from v0 to v1
const Strip: React.FC<{ at: (v: number) => V3; w: number; n?: number; mat: THREE.Material; v1?: number; curl?: number }> = ({ at, w, n = 56, mat: mt, v1 = 1, curl = 0 }) => {
  const g = useMemo(() => { const b = new THREE.BufferGeometry(), ix: number[] = []; b.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array((n + 1) * 9), 3)); b.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((n + 1) * 6), 2)); for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const a = i * 3 + j; ix.push(a, a + 3, a + 1, a + 1, a + 3, a + 4); } b.setIndex(ix); return b; }, [n]);
  const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i <= n; i++) { const v = i / n, q = at(v); for (let j = 0; j < 3; j++) { p.setXYZ(i * 3 + j, q[0] + (j - 1) * w * 0.5, q[1] + (j === 1 ? 0 : curl), q[2] + (j === 1 ? 0 : curl)); u.setXY(i * 3 + j, j / 2, 1 - v * v1); } }
  p.needsUpdate = u.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere(); return <mesh geometry={g} material={mt} castShadow receiveShadow frustumCulled={false} />;
};
const Roll: React.FC<{ p: V3; w: number; r: number }> = ({ p, w, r }) => <group position={p}><mesh rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[r, r, w, 18]} /><primitive object={colour('paper roll', '#EAD9B0', 0.85)} attach="material" /></mesh>{[-1, 1].map((s) => <mesh key={s} position={[s * (w / 2 + 0.03), 0, 0]} castShadow><sphereGeometry args={[r * 0.8, 12, 9]} /><primitive object={gilt()} attach="material" /></mesh>)}</group>;
const along = (pts: V3[]) => { const c = new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q)), false, 'centripetal'); return (u: number): V3 => { const q = c.getPointAt(clamp(u)); return [q.x, q.y, q.z]; }; };
const Sheet: React.FC<{ p: V3; r: V3; w: number; h: number; k: keyof typeof M }> = ({ p, r, w, h, k }) => { const g = useMemo(() => { const b = new THREE.PlaneGeometry(w, h, 10, 10), a = b.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i) / w, y = a.getY(i) / h; a.setZ(i, 0.06 * h * (x * x * 1.6 + (y < -0.3 ? (y + 0.3) ** 2 * 6 : 0))); } b.computeVertexNormals(); return b; }, [w, h]); return <mesh geometry={g} position={p} rotation={r} material={m(k)} castShadow receiveShadow />; };
const crownMake = (b: Parameters<typeof sack>[0]) => { const g = brightGold(), v = colour('crown velvet', '#A01E34', 0.7), R = 0.185;
  b.geo(new THREE.CylinderGeometry(R, R * 0.96, 0.07, 36, 1, true), g); b.torus([0, 0.035, 0], R, 0.013, g, [Math.PI / 2, 0, 0]); b.torus([0, -0.035, 0], R, 0.015, g, [Math.PI / 2, 0, 0]); b.ball([0, 0.05, 0], [R * 0.9, 0.1, R * 0.9], v, 18);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, x = Math.cos(a) * R, z = Math.sin(a) * R; b.rod([x, 0.03, z], [x * 1.1, 0.15, z * 1.1], 0.024, g, 0.004, 6); b.ball([x * 1.1, 0.163, z * 1.1], [0.02, 0.02, 0.02], colour('pearl', '#FFF8EC', 0.2), 9); const c = a + Math.PI / 8; b.ball([Math.cos(c) * R * 1.02, 0, Math.sin(c) * R * 1.02], [0.02, 0.024, 0.02], colour(['ruby', 'emerald', 'sapphire'][i % 3], ['#D0203A', '#169A62', '#2A5FC8'][i % 3], 0.12, 0.1), 10); }
  for (const q of [0, Math.PI / 2]) b.geo(new THREE.TorusGeometry(R * 0.96, 0.013, 8, 24, Math.PI), g, [0, 0.03, 0], [0, q, 0]); b.ball([0, 0.225, 0], [0.026, 0.026, 0.026], g, 12); b.box([0, 0.275, 0], [0.012, 0.06, 0.012], g); b.box([0, 0.282, 0], [0.042, 0.012, 0.012], g); };
const quillMake = (b: Parameters<typeof sack>[0]) => { b.rod([0, 0, 0], [0.05, 0.16, 0.02], 0.004, colour('quill shaft', '#E9DCC0'), 0.006, 6); const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(-0.05, 0.12, 0.03, 0.26); s.quadraticCurveTo(0.07, 0.14, 0.018, 0); b.geo(new THREE.ExtrudeGeometry(s, { depth: 0.004, bevelEnabled: false, curveSegments: 10 }), colour('quill feather', '#FBF8F0'), [0.042, 0.13, 0.016], [0, 0, -0.3]); };

const Queen: React.FC<{ t: number }> = ({ t }) => {
  const u = charterOut(t), h = charterHand(t), lift = sm((t - W.one + 0.3) / 0.24), end: V3 = [lerp(-0.6, charterEnd[0], lift), lerp(0.05, charterEnd[1], lift), lerp(-0.86, charterEnd[2] + 0.04, lift)];
  const path = along([h, [-0.5, 0.86, -2.1], [-0.5, 0.5, -1.93], [-0.5, 0.39, -1.8], [-0.5, 0.215, -1.44], [-0.54, 0.06, -1.24], [-0.6, 0.05 + 0.12 * lift, -1.02], end]);
  const tip = path(u); return <>{u > 0.02 && <Strip at={(v) => path(v * u)} w={0.44} mat={m('charter')} v1={u} />}<Roll p={[h[0], h[1], h[2]]} w={0.48} r={0.028} />{u < 0.995 || lift < 0.02 ? <Roll p={[tip[0], tip[1] + 0.02, tip[2] + 0.02]} w={0.46} r={lerp(0.085, 0.03, u)} /> : <Roll p={end} w={0.48} r={0.024} />}</>;
};
const Diwani: React.FC<{ t: number }> = ({ t }) => {
  const u = sm((t - W.diwani + 0.04) / 0.3), w = 0.92, d = 0.44, c: V3 = [1.2, TABLE.h + 0.055, 0.06], x0 = c[0] - w / 2, x = x0 + w * u, St = W.collect, dn = mv(t, 0.9, [[St - 0.3, 0.1, 0.2, 's'], [St - 0.05, 0, 0.06, 'i'], [St + 0.14, 0.1, 0.12, 's'], [St + 0.26, 1.1, 0.3, 's']]), sx = c[0] + 0.33;
  const g = useMemo(() => { const b = new THREE.PlaneGeometry(1, 1, 40, 4); return b; }, []); const a = g.attributes.position, q = g.attributes.uv; for (let i = 0; i < a.count; i++) { const ix = i % 41, iy = Math.floor(i / 41), k = ix / 40; a.setXYZ(i, x0 + w * u * k, c[1] + 0.006 * Math.sin(k * 9) + (k < 0.05 ? 0.02 * (1 - k / 0.05) : 0), c[2] - d / 2 + (d * iy) / 4); q.setXY(i, k * u, 1 - iy / 4); } a.needsUpdate = q.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere();
  return <><mesh geometry={g} material={m('diwani')} castShadow receiveShadow frustumCulled={false} /><mesh position={[x0, c[1] + 0.018, c[2]]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.02, 0.02, d + 0.04, 14]} /><primitive object={mahogany()} attach="material" /></mesh><mesh position={[x, c[1] + lerp(0.06, 0.02, u), c[2]]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[lerp(0.062, 0.02, u), lerp(0.062, 0.02, u), d + 0.04, 16]} /><primitive object={colour('paper roll', '#EAD9B0', 0.85)} attach="material" /></mesh>
    {t >= St && <Parts k="St wax seal" p={[sx, c[1] + 0.012, c[2] + 0.11]} make={(b) => { const x = colour('sealing wax', '#B01828', 0.25); b.geo(new THREE.CylinderGeometry(0.052, 0.06, 0.014, 22), x); b.torus([0, 0.008, 0], 0.042, 0.007, x, [Math.PI / 2, 0, 0]); for (let i = 0; i < 5; i++) b.ball([0.058 * Math.cos(i * 1.4), 0, 0.058 * Math.sin(i * 1.4)], [0.014, 0.006, 0.012], x, 8); b.box([0, 0.012, 0], [0.04, 0.006, 0.008], x); b.box([0, 0.012, 0], [0.008, 0.006, 0.04], x); }} />}
    <Parts k="St seal stamp" p={[sx, c[1] + 0.024 + dn, c[2] + 0.11]} make={(b) => { b.geo(new THREE.CylinderGeometry(0.046, 0.046, 0.03, 24), gilt(), [0, 0.015, 0]); b.rod([0, 0.03, 0], [0, 0.09, 0], 0.02, gilt(), 0.014); b.ball([0, 0.125, 0], [0.036, 0.048, 0.036], mahogany(), 16); b.torus([0, 0.08, 0], 0.018, 0.006, gilt(), [Math.PI / 2, 0, 0]); }} />
    <Rain t={t} c={c} /></>;
};
// taxes: a handful of coins drops onto the page and stays
const Rain: React.FC<{ t: number; c: V3 }> = ({ t, c }) => {
  const im = useMemo(() => { const parts = (() => { const b = new THREE.CylinderGeometry(0.03, 0.03, 0.007, 18); return b; })(); const x = new THREE.InstancedMesh(parts, brightGold(), 44); x.castShadow = true; x.receiveShadow = true; x.frustumCulled = false; x.name = 'tax coins'; return x; }, []);
  const o = new THREE.Object3D(); for (let i = 0; i < 44; i++) { const go = W.taxes2 - 0.28 + 0.55 * hash(i, 3), x = c[0] - 0.36 + 0.5 * hash(i, 5), z = c[2] - 0.15 + 0.33 * hash(i, 7), pile = 0.008 * (i % 4), y1 = c[1] + 0.012 + pile, T0 = 0.34, u = (t - go) / T0, b = (u - 1) / 0.5; const y = u < 0 ? -5 : u < 1 ? y1 + 0.57 * (1 - u * u) : b < 1 ? y1 + 0.05 * 4 * b * (1 - b) : y1; o.position.set(x, y, z); const sp = u < 1 ? (1 - u) * 9 * (hash(i, 9) - 0.5) : b < 1 ? 0.5 * (1 - b) * (hash(i, 9) - 0.5) : 0; o.rotation.set(sp, hash(i, 11) * 6, sp * 0.7); o.scale.setScalar(1 + 0.15 * hash(i, 13)); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } im.instanceMatrix.needsUpdate = true;
  return <primitive object={im} userData={{ auditSkip: true }} />;
};
const Ledger: React.FC<{ t: number }> = ({ t }) => {
  const p = ledgerAt(t); if (!p) return null; const q = t - W.boring;
  return <><group position={p} rotation={[-0.1, 0.06, 0]}><Parts k="St ledger" make={(b) => { b.box([0, 0, -0.045], [0.6, 0.45, 0.012], colour('ledger back', '#5A181E', 0.7)); b.box([0.008, 0, 0], [0.57, 0.425, 0.08], colour('ledger pages', '#EFE2C2', 0.9)); b.box([-0.297, 0, 0], [0.018, 0.45, 0.1], colour('ledger back', '#5A181E', 0.7)); for (const x of [-0.27, 0.27]) for (const y of [-0.2, 0.2]) b.box([x, y, 0.05], [0.06, 0.055, 0.012], gilt()); b.box([0.3, 0, 0.0], [0.014, 0.07, 0.11], iron()); }} /><mesh position={[0, 0, 0.0465]} material={m('cover')} castShadow><planeGeometry args={[0.6, 0.45]} /></mesh></group>
    {q > 0 && q < 0.7 && [0, 1, 2, 3, 4, 5].map((i) => <Puff key={i} p={[p[0] + (i - 2.5) * 0.14 * (1 + q), p[1] + 0.2 + q * (0.25 + 0.2 * hash(i, 2)), p[2] + 0.1]} size={0.12 + q * 0.5} opacity={0.55 * (1 - q / 0.7)} />)}</>;
};
const Receipts: React.FC<{ t: number }> = ({ t }) => {
  const L = receiptLen(t), h = receiptHand(t); if (L < 0.02) return null; const drop = h[1] - 0.03;
  const at = (v: number): V3 => { const s = v * L; if (s < drop - 0.12) return [h[0] + 0.012 * Math.sin(s * 5), h[1] - s, h[2] + 0.03 + 0.05 * Math.sin(Math.min(1, s / drop) * Math.PI)]; const q = s - (drop - 0.12), a = Math.min(q / 0.12, Math.PI / 2); return q < 0.12 * (Math.PI / 2) ? [h[0] + 0.012 * Math.sin(s * 5), 0.15 - 0.12 * Math.sin(a), h[2] + 0.03 + 0.12 * (1 - Math.cos(a))] : [h[0] + 0.012 * Math.sin(s * 5), 0.03 + 0.02 * Math.abs(Math.sin(s * 9)), h[2] + 0.15 + (q - 0.12 * (Math.PI / 2))]; };
  return <><Strip at={at} w={0.34} n={90} mat={m('receipt')} v1={L / 2.75} /><Pool p={[h[0], 0.002, h[2] + 0.4]} w={0.6} d={0.9} o={0.4} /></>;
};
export const Story: React.FC<{ t: number }> = ({ t }) => {
  const n = shotNo(t);
  if (n === 3) return <Queen t={t} />;
  if (n === 5) { const q = durbarPaper(t); return <Sheet p={q.p} r={q.r} w={0.42} h={0.54} k="durbar" />; }
  if (n === 7) return <>{THROW.map((q, j) => { const a = t - q.go - FLY; return a < 0 || a > 0.5 ? null : [0, 1, 2, 3, 4, 5, 6].map((i) => <Puff key={j + '-' + i} smoke p={arc([q.to[0] + (i - 3) * 0.1, -0.3, q.to[2] + 0.5], [q.to[0] + (i - 3) * 0.42, -0.45, q.to[2] + 0.8], a / 0.5, 0.5)} size={0.22 + a * 0.8} opacity={0.75 * (1 - a * 2)} />); })}</>;
  if (n === 10 && t < CUT.gun) return <Sheet p={notePos(t)} r={[-0.1, 0.02, 0.05]} w={0.46} h={0.35} k="note" />;
  if (n === 13) { const q = crownAt(t); return <><Parts k="St crown" make={crownMake} p={q.p} r={q.r} /><Ledger t={t} /></>; }
  if (n === 14) return <Diwani t={t} />;
  if (n === 15) return t < W.war + 0.2 ? null : <><Sheet p={GRANT} r={[-0.06, -0.1, 0.03]} w={0.54} h={0.42} k="grant" /><Parts k="St quill" make={quillMake} p={penAt(t)} r={[0, 0, -0.1]} /></>;
  if (n === 17) { const q = bagAt(t); return <group position={[q[0], q[1] - 0.14, q[2]]}><Parts k="Sack 0" make={(b) => sack(b, 0)} s={[0.33, 0.27, 0.3]} /><Parts k="St bag coins" p={[0, 0.27, 0]} make={(b) => { for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.012 + 0.006 * i; b.geo(new THREE.CylinderGeometry(0.024, 0.024, 0.006, 14), brightGold(), [r * Math.cos(a), 0.006 * i * 0.6, r * Math.sin(a)], [0.5 * Math.sin(a), 0, 0.5 * Math.cos(a)]); } }} /></group>; }
  if (n === 18) { const q = crownAt(t); return <><Parts k="St crown" make={crownMake} p={q.p} r={q.r} /><Receipts t={t} /></>; }
  return null;
};
void F; void coinModel; void Instances;
