// MODELS OF THE FIELD SET: war elephant, horse, draught ox, the gun on its stage, the great bronze gun, the camp furniture, flags, the lodge.
// Every model stands on y 0 and faces +z unless it says otherwise.
import * as THREE from 'three';
import { Build, painted, hash, glow } from './kit';
import { ct } from './tex2';
import { both, colour, floral, gilt, iron, photo, rings, sheet, signs, steps, teak, tube, ropeMat, silver, TAU, hasPlate } from './props3d';
import type { V3 } from './layout';

const lerp = (a: number, b: number, u: number) => a + (b - a) * u, cl = (x: number) => Math.min(1, Math.max(0, x));
// a tube whose thickness changes along it, with closed ends
export function taper(b: Build, pts: V3[], rad: number[], m: THREE.Material, seg = 12, rs = 10, flat = 1) {
  const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), f = c.computeFrenetFrames(seg, false), L = c.getLength(), pos: number[] = [], uv: number[] = [], ix: number[] = [];
  for (let i = 0; i <= seg; i++) { const u = i / seg, p = c.getPointAt(u), q = u * (rad.length - 1), j = Math.min(rad.length - 2, Math.floor(q)), r = lerp(rad[j], rad[j + 1], q - j);
    for (let k = 0; k <= rs; k++) { const a = (k / rs) * TAU, n = f.normals[i], w = f.binormals[i]; pos.push(p.x + r * (Math.cos(a) * n.x * flat + Math.sin(a) * w.x), p.y + r * (Math.cos(a) * n.y * flat + Math.sin(a) * w.y), p.z + r * (Math.cos(a) * n.z * flat + Math.sin(a) * w.z)); uv.push(k / rs, u * L); } }
  for (let i = 0; i < seg; i++) for (let k = 0; k < rs; k++) { const a = i * (rs + 1) + k, d = a + rs + 1; ix.push(a, a + 1, d, a + 1, d + 1, d); }
  for (const e of [0, seg]) { const o = pos.length / 3, p = c.getPointAt(e / seg); pos.push(p.x, p.y, p.z); uv.push(0.5, 0.5); for (let k = 0; k < rs; k++) { const a = e * (rs + 1) + k; e ? ix.push(a, a + 1, o) : ix.push(a + 1, a, o); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); b.add(g, m);
}
const ivory = () => colour('Tusk ivory', '#fff3d6', 0.35), ink = () => colour('Wet dark eye', '#1a1218', 0.2);
const cloth = (key: string, ground: string, a: string, b: string) => both(floral('Field ' + key, ground, a, b));

// ================= WAR ELEPHANT: 3 m at the shoulder, 5.6 m to the top of the howdah =================
export function elephant(b: Build, v: number) {
  const hide = photo('limestone', ['#8a86a0', '#a098a6'][v % 2], 0.02, 0.8), pink = photo('leather', '#d8a2a0', 0.004, 0.8), gold = gilt(), tusk = ivory();
  const rug = v % 2 ? cloth('emerald housing', '#0f7a5a', '#f0c850', '#e8e0c8') : cloth('crimson housing', '#c01f33', '#f0c850', '#ffe9b0'), red = both(colour('Howdah scarlet', '#d02734', 0.6)), hem = both(colour('Housing border ' + (v % 2), v % 2 ? '#c8202c' : '#1d3f8e', 0.7));
  // the body: one deep barrel, high at the shoulder, with a hollow flank and a sloping rump
  sheet(b, 22, 16, (u, w) => { const a = u * TAU, z = lerp(-1.72, 1.35, w), e = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(w * 2 - 1), 2.7)), 0.5), up = Math.cos(a), top = 0.98 + 0.07 * Math.sin(w * 3.1), bot = 0.92 - 0.12 * Math.cos(w * 5);
    return [Math.sin(a) * 0.95 * e * (1 - 0.05 * Math.sin(w * 9)), 1.98 + up * (up > 0 ? top : bot) * e + 0.12 * w, z]; }, hide, [5, 3]);
  for (const s of signs) {
    taper(b, [[s * 0.52, 1.7, 0.92], [s * 0.56, 1.05, 0.98], [s * 0.54, 0.5, 0.94], [s * 0.55, 0, 0.98]], [0.4, 0.33, 0.27, 0.27, 0.33], hide, 9, 11);
    taper(b, [[s * 0.5, 1.75, -1.2], [s * 0.57, 1.05, -1.12], [s * 0.53, 0.55, -1.28], [s * 0.54, 0, -1.2]], [0.46, 0.38, 0.28, 0.27, 0.32], hide, 9, 11);
    for (const z of [0.98, -1.2]) { for (let i = 0; i < 4; i++) { const a = (i - 1.5) * 0.5; b.ball([s * 0.545 + 0.31 * Math.sin(a), 0.07, z + 0.31 * Math.cos(a)], [0.062, 0.07, 0.03], tusk, 6); } b.torus([s * 0.54, 0.34, z], 0.29, 0.035, gold, [Math.PI / 2, 0, 0], 14); for (let i = 0; i < 6; i++) { const a = i * 1.047; b.ball([s * 0.54 + 0.3 * Math.sin(a), 0.28, z + 0.3 * Math.cos(a)], [0.035, 0.05, 0.035], gold, 5); } }
    // the ear: an Asian elephant's, folded over at the top, pink and freckled at its edge
    const ear = (u: number, w: number, o = 0): V3 => { const h = Math.pow(Math.sin(Math.PI * (0.16 + 0.8 * w)), 0.7); return [s * (0.44 + 0.86 * u * h), 3.04 - 1.28 * w - 0.18 * u * w + 0.1 * Math.sin(Math.PI * u), 1.62 - 0.36 * u + 0.1 * Math.sin(w * 7) * u + o]; };
    sheet(b, 7, 9, (u, w) => ear(u, w), both(hide), [1.5, 1.5]); sheet(b, 2, 9, (u, w) => ear(0.8 + 0.2 * u, w, 0.014), both(pink), [0.5, 1.5]);
    taper(b, steps(8).map((i) => ear(1, i / 7)), [0.03, 0.035, 0.03], hide, 12, 5); b.torus(ear(0.75, 0.86, 0.05), 0.1, 0.018, gold, [0, 0, 0], 14); b.ball([ear(0.75, 0.86)[0], ear(0.75, 0.86)[1] - 0.16, ear(0.75, 0.86)[2] + 0.05], [0.04, 0.06, 0.04], gold, 6);
    // tusks, banded
    taper(b, [[s * 0.27, 2.12, 2.1], [s * 0.36, 1.66, 2.5], [s * 0.36, 1.56, 2.95], [s * 0.25, 1.86, 3.35]], [0.11, 0.1, 0.075, 0.015], tusk, 12, 8); taper(b, [[s * 0.25, 2.3, 2.02], [s * 0.3, 2.0, 2.22]], [0.16, 0.145], hide, 3, 9);
    for (const [y, z, x] of [[1.72, 2.44, 0.352], [1.57, 2.78, 0.364]]) b.torus([s * x, y, z], 0.1, 0.022, gold, [0.9, 0, 0], 12);
    // eye: a small white, a dark pupil, a heavy lid
    b.ball([s * 0.44, 2.6, 2.13], [0.07, 0.085, 0.07], ivory(), 8); b.ball([s * 0.455, 2.6, 2.18], [0.04, 0.05, 0.045], ink(), 7); b.ball([s * 0.445, 2.66, 2.135], [0.085, 0.05, 0.085], hide, 7);
  }
  b.ball([0, 2.58, 1.75], [0.58, 0.66, 0.6], hide, 16); for (const s of signs) b.ball([s * 0.22, 3.03, 1.62], [0.32, 0.28, 0.36], hide, 11); b.ball([0, 2.3, 1.25], [0.62, 0.66, 0.6], hide, 12); b.ball([0, 2.02, 1.95], [0.3, 0.2, 0.3], hide, 9);
  taper(b, [[0, 2.5, 2.18], [0, 1.95, 2.5], [0, 1.25, 2.52], [0, 0.6, 2.56], [0.1, 0.34, 2.86], [0.17, 0.5, 3.12], [0.14, 0.74, 3.14]], [0.33, 0.27, 0.2, 0.155, 0.12, 0.095, 0.075], hide, 22, 11);
  for (let i = 0; i < 9; i++) { const u = i / 9, y = 2.05 - u * 1.3; b.torus([0, y, 2.475 + 0.05 * u], 0.262 - 0.11 * u, 0.012, hide, [Math.PI / 2 + 0.12, 0, 0], 14); }
  taper(b, [[0, 2.35, -1.68], [0.06, 1.8, -1.95], [0.1, 1.2, -1.9]], [0.07, 0.045, 0.03], hide, 8, 6); b.ball([0.1, 1.08, -1.9], [0.06, 0.16, 0.05], ink(), 6);
  // painted trunk and forehead, the jewelled head cloth
  const face = (x: number, y: number, o: number) => 1.75 + 0.6 * Math.sqrt(Math.max(0.02, 1 - ((y - 2.58) / 0.66) ** 2 - (x / 0.58) ** 2)) + o;
  sheet(b, 8, 9, (u, w) => { const x = (u - 0.5) * 0.74 * (1 - w * 0.86), y = 3.05 - 0.72 * w; return [x, y, Math.max(face(x, y, 0.035), 2.0 + 0.2 * w)]; }, red, [1, 1], true);
  for (const s of signs) tube(b, steps(9).map((i) => { const w = i / 8, x = s * 0.37 * (1 - w * 0.86), y = 3.05 - 0.72 * w; return [x, y, Math.max(face(x, y, 0.045), 2.02 + 0.2 * w)]; }), 0.028, gold, 10);
  b.ball([0, 2.78, face(0, 2.78, 0.05)], [0.11, 0.13, 0.04], gold, 10); b.ball([0, 2.78, face(0, 2.78, 0.085)], [0.055, 0.07, 0.03], colour('Emerald', '#1fae78', 0.2), 8); b.ball([0, 2.28, 2.32], [0.07, 0.1, 0.05], gold, 8);
  // the housing: over the back, hanging down both flanks, with a dark border, gold lace and tassels
  const hang = (a: number, w: number): V3 => { const z = lerp(-1.62, 0.78, w), s = Math.sign(a) || 1, q = Math.abs(a), over = Math.max(0, q - 1.75); const A = Math.min(q, 1.75); return [s * (Math.sin(A) * 1.03 + over * 0.06) + 0.02 * Math.sin(w * 22) * over, 2.06 + 0.08 * w + Math.cos(A) * 1.05 - over * 1.0, z * (1 - 0.0 * q)]; };
  sheet(b, 26, 12, (u, w) => hang((u - 0.5) * 4.7, w), rug, [5, 3], true);
  for (const s of signs) { sheet(b, 2, 12, (u, w) => { const p = hang(s * (2.12 + 0.24 * u), w); return [p[0] + s * 0.012, p[1], p[2]]; }, hem, [1, 1]); for (const q of [2.12, 2.36]) tube(b, steps(9).map((i) => { const p = hang(s * q, i / 8); return [p[0] + s * 0.02, p[1], p[2]]; }), 0.024, gold, 12); for (let i = 0; i < 12; i++) { const p = hang(s * 2.36, (i + 0.5) / 12); b.rod([p[0] + s * 0.02, p[1], p[2]], [p[0] + s * 0.02, p[1] - 0.17, p[2]], 0.02, gold, 0.042, 5); } }
  for (const w of [0, 1]) tube(b, steps(19).map((i) => { const p = hang((i / 18 - 0.5) * 4.7, w); return [p[0] * 1.012, p[1] + 0.012, p[2]]; }), 0.035, gold, 24);
  // breast band with bells
  tube(b, steps(11).map((i) => { const a = (i / 10 - 0.5) * 2.7; return [Math.sin(a) * 0.86, 1.72 + 0.6 * (1 - Math.cos(a)), 1.12 + 0.36 * Math.cos(a)]; }), 0.05, red, 14); for (let i = 0; i < 7; i++) { const a = (i / 6 - 0.5) * 2; b.ball([Math.sin(a) * 0.86, 1.62 + 0.6 * (1 - Math.cos(a)), 1.17 + 0.36 * Math.cos(a)], [0.07, 0.085, 0.07], gold, 7); }
  // the howdah: a scarlet box with gilt frames on a padded deck, four posts, a domed canopy
  b.box([0, 3.14, -0.42], [1.5, 0.16, 1.66], colour('Howdah pad', '#f2e3bf', 0.85)); b.box([0, 3.25, -0.42], [1.42, 0.08, 1.56], teak());
  const x1 = 0.68, z0 = -1.16, z1 = 0.32; for (const s of signs) { b.box([s * x1, 3.52, (z0 + z1) / 2], [0.07, 0.5, z1 - z0], red); for (const y of [3.3, 3.79]) b.rod([s * x1, y, z0], [s * x1, y, z1], 0.042, gold, 0.042, 6); for (let i = 0; i < 4; i++) { const z = lerp(z0, z1, (i + 0.5) / 4); b.ball([s * (x1 + 0.04), 3.54, z], [0.02, 0.15, 0.11], gold, 7); } }
  for (const z of [z0, z1]) { b.box([0, 3.48, z], [x1 * 2, 0.42, 0.07], red); for (const y of [3.3, 3.71]) b.rod([-x1, y, z], [x1, y, z], 0.042, gold, 0.042, 6); for (let i = 0; i < 3; i++) b.ball([(i - 1) * 0.42, 3.5, z + Math.sign(z + 0.4) * 0.04], [0.15, 0.13, 0.02], gold, 8); }
  for (const s of signs) for (const z of [z0, z1]) { b.rod([s * x1, 3.25, z], [s * x1, 5.02, z], 0.045, gold, 0.036, 7); b.ball([s * x1, 3.86, z], [0.07, 0.07, 0.07], gold, 7); }
  const can = v % 2 ? both(colour('Howdah saffron', '#f2a62a', 0.65)) : red;
  sheet(b, 24, 6, (u, w) => { const a = u * TAU, sq = (k: number) => Math.sign(k) * Math.pow(Math.abs(k), 0.6), r = Math.pow(Math.cos((w * Math.PI) / 2), 0.7); return [sq(Math.sin(a)) * 0.88 * r, 5.02 + 0.62 * Math.sin((w * Math.PI) / 2), -0.42 + sq(Math.cos(a)) * 0.95 * r]; }, can, [6, 1]);
  sheet(b, 48, 2, (u, w) => { const a = u * TAU, sq = (k: number) => Math.sign(k) * Math.pow(Math.abs(k), 0.6); return [sq(Math.sin(a)) * (0.88 + 0.03 * w), 5.03 - w * (0.17 + 0.1 * Math.abs(Math.sin(u * TAU * 8))), -0.42 + sq(Math.cos(a)) * (0.95 + 0.03 * w)]; }, both(colour('Howdah valance', v % 2 ? '#c8202c' : '#f2b632', 0.7)), [8, 1]);
  tube(b, steps(25).map((i) => { const a = (i / 24) * TAU, sq = (k: number) => Math.sign(k) * Math.pow(Math.abs(k), 0.6); return [sq(Math.sin(a)) * 0.9, 5.03, -0.42 + sq(Math.cos(a)) * 0.97]; }), 0.04, gold, 32); rings(b, [0, 5.6, -0.42], [[0.14, 0], [0.16, 0.06], [0.06, 0.1], [0.11, 0.2], [0.07, 0.3], [0.02, 0.36], [0, 0.6]], gold, 9);
  for (const s of signs) { tube(b, [[s * 0.75, 3.2, -0.2], [s * 1.05, 2.4, -0.15], [s * 0.94, 1.6, -0.12], [s * 0.4, 1.04, -0.1], [0, 1.0, -0.1]], 0.035, ropeMat(), 12); b.rod([s * x1, 3.4, z0 - 0.05], [s * 1.0, 6.3, z0 - 0.5], 0.025, teak(), 0.018, 5); sheet(b, 7, 2, (u, w) => [s * 0.99 + u * 1.0, 6.25 - 0.1 * u - w * 0.5 * (1 - u * 0.8) , z0 - 0.48 + 0.1 * Math.sin(u * 6 + s)], both(colour('Howdah pennon', v % 2 ? '#f2b632' : '#1fa070', 0.8))); }
}

// ================= HORSE, saddled, 1.55 m at the withers =================
export function horse(b: Build, v: number) {
  const coat = colour('Horse coat ' + v, ['#7a4426', '#ece4d6', '#2e2630', '#b97838'][v], 0.6), dark = colour('Horse mane ' + v, ['#2a1a18', '#b7a99a', '#15121a', '#f0dcb4'][v], 0.8), red = both(colour('Saddle cloth ' + v, ['#d02734', '#1d8a64', '#f2b632', '#2a4ab0'][v], 0.7)), gold = gilt();
  b.ball([0, 1.18, -0.05], [0.31, 0.34, 0.74], coat, 12); b.ball([0, 1.2, 0.52], [0.29, 0.37, 0.32], coat, 10); b.ball([0, 1.24, -0.58], [0.33, 0.35, 0.36], coat, 10);
  taper(b, [[0, 1.3, 0.6], [0, 1.68, 0.86], [0, 1.98, 1.0]], [0.27, 0.2, 0.15], coat, 7, 8); taper(b, [[0, 2.04, 0.94], [0, 1.94, 1.18], [0, 1.68, 1.4]], [0.15, 0.135, 0.085], coat, 7, 8); b.ball([0, 1.66, 1.42], [0.09, 0.08, 0.08], dark, 7);
  for (const s of signs) { b.rod([s * 0.07, 2.1, 0.95], [s * 0.1, 2.28, 0.97], 0.05, coat, 0.008, 5); b.ball([s * 0.115, 1.95, 1.15], [0.03, 0.035, 0.035], ink(), 6);
    taper(b, [[s * 0.17, 1.05, 0.58], [s * 0.18, 0.6, 0.6], [s * 0.18, 0.12, 0.58]], [0.12, 0.075, 0.055], coat, 6, 6); taper(b, [[s * 0.19, 1.1, -0.62], [s * 0.2, 0.62, -0.72], [s * 0.19, 0.12, -0.66]], [0.17, 0.085, 0.055], coat, 6, 6); for (const z of [0.6, -0.64]) b.rod([s * 0.185, 0, z], [s * 0.185, 0.13, z], 0.085, dark, 0.062, 7); }
  taper(b, [[0, 2.14, 0.9], [0, 1.95, 0.78], [0, 1.6, 0.56]], [0.05, 0.11, 0.09], dark, 8, 6, 0.5); taper(b, [[0, 1.36, -0.92], [0, 1.1, -1.12], [0, 0.55, -1.08]], [0.05, 0.1, 0.03], dark, 7, 6);
  sheet(b, 14, 3, (u, w) => { const a = (u - 0.5) * 4.1; return [Math.sin(a) * 0.35, 1.18 + Math.cos(a) * 0.37, lerp(-0.5, 0.24, w)]; }, red, [1, 1], true); b.ball([0, 1.56, -0.1], [0.2, 0.06, 0.26], colour('Saddle hide', '#5a2c1c', 0.6), 8);
  tube(b, [[-0.27, 1.32, 0.66], [0, 1.1, 0.84], [0.27, 1.32, 0.66]], 0.03, red, 8); b.ball([0, 1.06, 0.86], [0.06, 0.08, 0.04], gold, 6); tube(b, [[-0.13, 1.92, 1.06], [0, 2.02, 1.12], [0.13, 1.92, 1.06]], 0.02, gold, 6); tube(b, [[-0.1, 1.74, 1.34], [0, 1.82, 1.36], [0.1, 1.74, 1.34]], 0.02, gold, 6); tube(b, [[0.1, 1.74, 1.3], [0.22, 1.5, 0.9], [0.1, 1.62, 0.3]], 0.014, red, 8);
}
// ================= a white humped ox, yoked =================
export function ox(b: Build) {
  const hide = colour('Ox hide', '#efe6d6', 0.75), horn = colour('Ox horn', '#4a3a36', 0.5), red = colour('Painted horn', '#d02734', 0.5), bl = colour('Ox beads', '#2a78c8', 0.4);
  b.ball([0, 0.98, -0.1], [0.34, 0.38, 0.8], hide, 11); b.ball([0, 1.36, 0.36], [0.15, 0.24, 0.24], hide, 8); b.ball([0, 1.02, 0.52], [0.3, 0.38, 0.34], hide, 9); taper(b, [[0, 1.12, 0.66], [0, 1.28, 0.95], [0, 1.32, 1.1]], [0.25, 0.17, 0.14], hide, 5, 8); taper(b, [[0, 1.4, 1.06], [0, 1.22, 1.3], [0, 1.04, 1.42]], [0.15, 0.125, 0.09], hide, 5, 8); b.ball([0, 1.03, 1.45], [0.09, 0.07, 0.06], horn, 6);
  for (const s of signs) { taper(b, [[s * 0.09, 1.46, 1.06], [s * 0.26, 1.62, 1.04], [s * 0.24, 1.92, 1.0]], [0.045, 0.035, 0.012], horn, 7, 6); b.ball([s * 0.24, 1.93, 1.0], [0.035, 0.05, 0.035], red, 6); b.ball([s * 0.23, 1.34, 1.04], [0.12, 0.05, 0.04], hide, 6); b.ball([s * 0.11, 1.3, 1.22], [0.028, 0.03, 0.03], ink(), 6); for (const z of [0.46, -0.66]) { taper(b, [[s * 0.19, 0.9, z], [s * 0.2, 0.45, z], [s * 0.19, 0.08, z]], [0.12, 0.075, 0.06], hide, 5, 6); b.rod([s * 0.19, 0, z], [s * 0.19, 0.1, z], 0.075, horn, 0.06, 6); } }
  sheet(b, 5, 3, (u, w) => [0.0 + 0.03 * Math.sin(w * 9), 1.0 - 0.36 * w * Math.sin(Math.PI * u), 0.6 + 0.5 * u], both(hide)); for (let i = 0; i < 9; i++) { const a = (i / 8 - 0.5) * 2.6; b.ball([Math.sin(a) * 0.24, 1.0 + 0.2 * (1 - Math.cos(a)), 0.9 + 0.1 * Math.cos(a)], [0.035, 0.035, 0.035], i % 2 ? gilt() : bl, 5); } taper(b, [[0, 1.2, -0.86], [0.04, 0.8, -0.98], [0.02, 0.4, -0.94]], [0.035, 0.02, 0.05], hide, 5, 5);
}
const bronze = () => { const m = photo('bronze', '#e6a55c', 0.0025, 0.34, 0.72); return m; };
// ================= the Nawab's field artillery: a big gun on a timber stage on small solid wheels =================
export function stageGun(b: Build) {
  const wood = teak(), dark = photo('planks', '#8a5232', 0.003, 0.7), metal = iron(), br = bronze();
  for (const s of signs) for (const z of [-1.25, 0, 1.25]) { b.rod([s * 1.5, 0.42, z], [s * 1.74, 0.42, z], 0.42, dark, 0.42, 14); b.torus([s * 1.74, 0.42, z], 0.4, 0.035, metal, [0, Math.PI / 2, 0], 16); b.rod([s * 1.7, 0.42, z], [s * 1.82, 0.42, z], 0.1, metal, 0.08, 8); }
  for (const z of [-1.25, 0, 1.25]) b.rod([-1.5, 0.42, z], [1.5, 0.42, z], 0.07, metal, 0.07, 6); for (const x of [-1.2, 1.2]) b.box([x, 0.84, 0], [0.2, 0.3, 3.7], wood); for (let i = 0; i < 9; i++) b.box([0, 1.05, -1.72 + i * 0.43], [3.1, 0.13, 0.4], i % 2 ? wood : dark);
  b.box([0, 0.86, 1.86], [3.1, 0.34, 0.1], colour('Stage scarlet', '#c42a30', 0.7)); for (let i = 0; i < 7; i++) b.ball([(i - 3) * 0.44, 0.86, 1.92], [0.1, 0.1, 0.03], gilt(), 8);
  for (const s of signs) { b.box([s * 0.28, 1.36, -0.1], [0.14, 0.5, 1.9], dark); b.box([s * 0.28, 1.68, 0.2], [0.14, 0.2, 0.9], dark); b.rod([s * 0.4, 1.3, 0.5], [s * 0.54, 1.3, 0.5], 0.26, wood, 0.26, 12); b.rod([s * 0.4, 1.3, -0.75], [s * 0.54, 1.3, -0.75], 0.22, wood, 0.22, 12); for (const z of [-1.7, 1.6]) b.rod([s * 1.48, 1.1, z], [s * 1.48, 1.75, z], 0.05, wood, 0.04, 6); b.rod([s * 1.48, 1.66, -1.7], [s * 1.48, 1.66, 1.6], 0.035, ropeMat(), 0.035, 5); }
  const g = new THREE.LatheGeometry([[0, -1.35], [0.1, -1.33], [0.08, -1.22], [0.27, -1.14], [0.3, -1.05], [0.27, -0.98], [0.26, -0.3], [0.29, -0.25], [0.26, -0.2], [0.2, 1.1], [0.24, 1.17], [0.2, 1.25], [0.19, 1.6], [0.28, 1.78], [0.27, 1.86], [0.14, 1.86], [0.12, 1.4]].map(([r, y]) => new THREE.Vector2(r, y)), 18); b.geo(g, br, [0, 1.86, 0.35], [Math.PI / 2 - 0.05, 0, 0]);
  b.rod([0, 1.94, 1.75], [0, 1.945, 1.8], 0.12, ink(), 0.12, 12); b.rod([-0.36, 1.82, 0.2], [0.36, 1.82, 0.2], 0.08, br, 0.08, 8);
  for (let i = 0; i < 6; i++) b.ball([-1.1 + (i % 3) * 0.21 + (i > 2 ? 0.1 : 0), 1.22 + (i > 2 ? 0.16 : 0), 1.2 - (i > 2 ? 0.1 : 0)], [0.1, 0.1, 0.1], metal, 7);
}

// ================= THE GREAT GUN: bronze 24-pounder, muzzle toward -x, bore on y 1.3. Origin = GUN_B. Muzzle at x -2.6, breech at +1.2 =================
export function greatGun(b: Build) {
  const br = bronze(), gold = gilt(), dark = ink(), ROT: V3 = [0, 0, Math.PI / 2], Y = 1.3, at = (d: number) => 1.2 - d;   // d = distance from the breech
  const lathe = (p: number[][], m: THREE.Material, seg = 36) => b.geo(new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), seg), m, [at(0), Y, 0], ROT);
  lathe([[0, -0.02], [0.2, 0], [0.34, 0.03], [0.375, 0.07], [0.375, 0.13], [0.335, 0.17], [0.33, 0.55], [0.365, 0.58], [0.365, 0.63], [0.325, 0.67], [0.305, 1.35], [0.345, 1.39], [0.345, 1.47], [0.295, 1.52], [0.265, 2.4], [0.305, 2.44], [0.305, 2.5], [0.26, 2.55], [0.245, 3.0], [0.29, 3.05], [0.29, 3.12]], br);
  lathe([[0, -0.36], [0.07, -0.35], [0.1, -0.28], [0.07, -0.2], [0.06, -0.12], [0.16, -0.04], [0.2, 0]], br, 18); b.ball([at(-0.3), Y, 0], [0.11, 0.11, 0.11], br, 12);
  for (const d of [0.1, 0.605, 1.43, 2.47, 3.085]) for (let i = 0; i < 22; i++) { const a = (i / 22) * TAU, r = d < 0.2 ? 0.378 : d < 1 ? 0.368 : d < 2 ? 0.348 : d < 3 ? 0.308 : 0.292; b.ball([at(d), Y + r * Math.cos(a), r * Math.sin(a)], [0.02, 0.018, 0.018], gold, 5); }
  // leaf scales cast on the chase and an inscription cartouche (blank) on the breech
  for (let k = 0; k < 4; k++) for (let i = 0; i < 12; i++) { const d = 1.68 + k * 0.17, r = 0.292 - (d - 1.5) * 0.033, a = ((i + (k % 2) / 2) / 12) * TAU; b.ball([at(d), Y + r * Math.cos(a), r * Math.sin(a)], [0.085, 0.034, 0.05], br, 7); }
  b.ball([at(0.36), Y + 0.1, 0.3], [0.13, 0.1, 0.035], gold, 12); b.rod([at(0.42), Y + 0.3, 0], [at(0.42), Y + 0.38, 0], 0.05, br, 0.05, 8); b.rod([at(0.42), Y + 0.375, 0], [at(0.42), Y + 0.385, 0], 0.025, dark, 0.025, 8);
  for (const s of signs) { taper(b, [[at(1.06), Y + 0.27, s * 0.12], [at(1.14), Y + 0.46, s * 0.14], [at(1.34), Y + 0.52, s * 0.14], [at(1.6), Y + 0.42, s * 0.13], [at(1.66), Y + 0.26, s * 0.12]], [0.035, 0.05, 0.06, 0.045, 0.03], br, 14, 8); b.rod([at(1.75), Y - 0.04, s * 0.24], [at(1.75), Y - 0.04, s * 0.5], 0.12, br, 0.115, 16); b.ball([at(1.75), Y - 0.04, s * 0.5], [0.1, 0.1, 0.03], gold, 12); }
  // the muzzle: the open jaws of a river beast, the bore in its throat
  lathe([[0.29, 3.1], [0.3, 3.3], [0.27, 3.48], [0.2, 3.56], [0.15, 3.56], [0.13, 3.2]], br); lathe([[0.155, 3.565], [0.145, 3.3], [0, 3.28]], dark, 20);
  const jaw = (s: number) => { sheet(b, 14, 8, (u, w) => { const a = (u - 0.5) * 2.5, r = lerp(0.31, 0.235 + 0.05 * Math.cos(a * 1.6), w) + 0.06 * Math.sin(Math.PI * w); return [at(lerp(3.1, 3.83, w)), Y + s * (r * Math.cos(a) + 0.1 * w * w * (s > 0 ? 1.5 : 0.7)), r * Math.sin(a) * (1 - 0.15 * w)]; }, both(br), [2, 1]);
    for (let i = 0; i < 9; i++) { const a = (i / 8 - 0.5) * 2.3, r = 0.265, k = i === 1 || i === 7 ? 1.7 : 1, x = at(3.8 - 0.1 * Math.abs(i / 8 - 0.5) * 2), y = Y + s * (r * Math.cos(a) + (s > 0 ? 0.13 : 0.06)), z = r * Math.sin(a) * 0.86; b.rod([x, y, z], [x - 0.01, y - s * 0.085 * k, z * 0.95], 0.026, ivory(), 0.004, 6); } };
  jaw(1); jaw(-1);
  for (const s of signs) { b.ball([at(3.36), Y + 0.27, s * 0.22], [0.085, 0.085, 0.07], ivory(), 12); b.ball([at(3.385), Y + 0.275, s * 0.275], [0.045, 0.048, 0.03], dark, 10); taper(b, [[at(3.2), Y + 0.33, s * 0.2], [at(3.36), Y + 0.385, s * 0.23], [at(3.5), Y + 0.33, s * 0.25]], [0.03, 0.045, 0.02], gold, 8, 7); b.ball([at(3.76), Y + 0.4, s * 0.09], [0.04, 0.035, 0.035], br, 8);
    for (let k = 0; k < 3; k++) sheet(b, 4, 2, (u, w) => { const p = u * (0.34 - k * 0.06); return [at(3.18 - p * 0.85 - 0.03 * k), Y + 0.14 - k * 0.17 + p * (0.75 - k * 0.6) + (w - 0.5) * 0.13 * (1 - u), s * (0.29 + p * 0.5 + 0.015 * k)]; }, both(gold)); }
  // the carriage: tiered cheeks bolted through, on four wheels, wedge and bed
  const wood = photo('planks', '#b0643a', 0.004, 0.6), dk = photo('planks', '#7c4026', 0.004, 0.65), metal = iron();
  for (const s of signs) { const z = s * 0.42; ([[0.08, 2.6, 0.52, 0.34], [-0.16, 2.1, 0.84, 0.3], [-0.36, 1.7, 1.1, 0.24]] as number[][]).forEach(([x, w, y, h], i) => { b.box([x, y, z], [w, h, 0.17], i % 2 ? dk : wood); b.rod([x + w / 2, y + h / 2 - 0.02, z - 0.085], [x + w / 2, y + h / 2 - 0.02, z + 0.085], 0.035, wood, 0.035, 8); });
    for (const x of [-0.95, -0.2, 0.5, 1.1]) { const top = x > 0.9 ? 0.7 : x > 0.48 ? 1.0 : 1.22; b.box([x, (0.36 + top) / 2, z + s * 0.092], [0.075, top - 0.36, 0.02], metal); for (let y = 0.42; y < top; y += 0.2) b.ball([x, y, z + s * 0.108], [0.024, 0.024, 0.016], gold, 6); }
    b.torus([at(1.75), 1.25, z + s * 0.09], 0.15, 0.03, metal, [0, 0, 0], 16); b.torus([0.95, 0.72, z + s * 0.12], 0.075, 0.016, metal, [0, 0, 0], 14); tube(b, [[0.95, 0.65, z + s * 0.13], [1.15, 0.42, z + s * 0.24], [1.42, 0.5, z + s * 0.1]], 0.02, ropeMat(), 10); }
  b.box([0.1, 0.62, 0], [2.3, 0.1, 0.68], dk); b.box([0.82, 0.86, 0], [0.5, 0.14, 0.34], wood, [0, 0, 0.12]); b.rod([1.0, 0.88, 0], [1.28, 0.92, 0], 0.03, dk, 0.045, 8);
  for (const [x, r] of [[-0.78, 0.46], [0.98, 0.36]]) { b.rod([x, r, -0.8], [x, r, 0.8], 0.085, metal, 0.085, 10); for (const s of signs) { const z = s * 0.66; b.torus([x, r, z], r - 0.055, 0.055, dk, [0, 0, 0], 28); b.torus([x, r, z], r - 0.012, 0.034, metal, [0, 0, 0], 30); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; b.rod([x + 0.08 * Math.cos(a), r + 0.08 * Math.sin(a), z], [x + (r - 0.08) * Math.cos(a), r + (r - 0.08) * Math.sin(a), z], 0.036, wood, 0.028, 6); } b.rod([x, r, z - 0.09], [x, r, z + 0.09], 0.11, dk, 0.11, 14); b.ball([x, r, z + s * 0.1], [0.07, 0.07, 0.045], gold, 9); } }
}
// things lying round the gun (they don't recoil). Origin = GUN_B
export function gunTools(b: Build) {
  const wood = photo('planks', '#a2683e', 0.003, 0.7), metal = iron(), rope = ropeMat();
  for (let i = 0; i < 10; i++) b.box([-1.55 + i * 0.36, 0.035, 0], [0.34, 0.07, 1.95 + 0.12 * Math.sin(i * 3)], photo('planks', i % 2 ? '#a87a56' : '#8a5c3e', 0.004, 0.75), [0, 0.02 * Math.sin(i * 5), 0]);
  for (let l = 0; l < 4; l++) { const n = 4 - l; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) b.ball([-0.95 + (i - (n - 1) / 2) * 0.23, 0.115 + l * 0.163, 1.42 + (j - (n - 1) / 2) * 0.23], [0.115, 0.115, 0.115], metal, 12); } for (const s of signs) { b.box([-0.95 + s * 0.5, 0.05, 1.42], [0.05, 0.1, 1.04], wood); b.box([-0.95, 0.05, 1.42 + s * 0.5], [1.04, 0.1, 0.05], wood); }
  const bucket = (x: number, z: number, k: number) => { const s = k; for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; b.rod([x + 0.15 * s * Math.cos(a), 0, z + 0.15 * s * Math.sin(a)], [x + 0.19 * s * Math.cos(a), 0.34 * s, z + 0.19 * s * Math.sin(a)], 0.037 * s, wood, 0.045 * s, 5); } for (const y of [0.08, 0.26]) b.torus([x, y * s, z], (0.185 + y * 0.12) * s, 0.014, metal, [Math.PI / 2, 0, 0], 20); b.rod([x, 0.27 * s, z], [x, 0.28 * s, z], 0.17 * s, colour('Bucket water', '#5f7f98', 0.1, 0.2), 0.17 * s, 16); tube(b, [[x - 0.2 * s, 0.33 * s, z], [x - 0.12 * s, 0.52 * s, z], [x + 0.12 * s, 0.52 * s, z], [x + 0.2 * s, 0.33 * s, z]], 0.015, rope, 10); };
  bucket(0.42, 1.35, 1.1); bucket(0.95, 1.2, 0.85);
  // rammer and sponge across two trestles at the back; powder barrels
  for (const x of [-1.1, 0.9]) for (const s of signs) b.rod([x, 0, -1.35 + s * 0.2], [x, 0.85, -1.35 - s * 0.06], 0.03, wood, 0.03, 6); b.rod([-2.0, 0.8, -1.35], [1.5, 0.8, -1.35], 0.028, wood, 0.028, 8); b.rod([-2.35, 0.8, -1.35], [-1.98, 0.8, -1.35], 0.1, colour('Wet fleece', '#d8cdb8', 0.95), 0.1, 14); b.rod([1.45, 0.8, -1.35], [1.65, 0.8, -1.35], 0.095, wood, 0.095, 12);
  for (const [x, z, r] of [[1.5, -1.75, 0], [0.85, -1.95, 0.4]]) { rings(b, [x, 0, z], [[0, 0], [0.23, 0], [0.3, 0.3], [0.3, 0.45], [0.23, 0.75], [0.2, 0.74], [0, 0.72]], wood, 16); for (const y of [0.1, 0.24, 0.5, 0.64]) b.torus([x, y, z], 0.31 - Math.abs(y - 0.37) * 0.2, 0.014, metal, [Math.PI / 2, 0, 0], 20); void r; }
  // a burning linstock stuck in the ground
  b.rod([1.75, 0, 1.05], [1.8, 1.05, 1.0], 0.022, wood, 0.018, 7); b.torus([1.8, 1.0, 1.0], 0.05, 0.014, rope, [Math.PI / 2, 0, 0], 12); b.ball([1.8, 1.09, 1.0], [0.025, 0.045, 0.025], glow('#FF8A30', 5), 7);
}
// a wicker gabion full of earth
export function gabion(b: Build) { const w = photo('wicker', '#c89a62', 0.006, 0.9); rings(b, [0, 0, 0], [[0.36, 0], [0.4, 0.3], [0.39, 0.7], [0.42, 1.0], [0.34, 1.0], [0.3, 0.92]], both(w), 20); b.ball([0, 0.94, 0], [0.34, 0.12, 0.34], photo('redsoil', '#a07050', 0.01), 12); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; b.rod([0.4 * Math.cos(a), 0, 0.4 * Math.sin(a)], [0.42 * Math.cos(a), 1.14 + 0.06 * hash(i, 4), 0.42 * Math.sin(a)], 0.018, w, 0.012, 5); } for (const y of [0.05, 0.36, 0.68, 0.98]) b.torus([0, y, 0], 0.405, 0.022, w, [Math.PI / 2, 0, 0], 22); }

// ================= CAMP FURNITURE for Mir Jafar. Origins on the floor =================
export function campChair(b: Build) { // X-frame, seat y 0.46, 0.76 wide, open front; everything behind z 0
  const wood = photo('mahogany', '#e5a080', 0.002, 0.35), gold = gilt(), velvet = cloth('chair velvet', '#1c5f4c', '#e9b93c', '#f0d890');
  for (const z of [-0.06, -0.5]) { for (const s of signs) { taper(b, [[s * 0.36, 0, z], [s * 0.2, 0.22, z + s * 0.012], [0, 0.31, z + s * 0.012], [-s * 0.2, 0.39, z + s * 0.012], [-s * 0.37, 0.64, z], [-s * 0.4, 0.74, z]], [0.034, 0.028, 0.032, 0.028, 0.03, 0.026], wood, 18, 8); b.ball([s * 0.37, 0.02, z], [0.055, 0.03, 0.05], gold, 8); } b.ball([0, 0.31, z + (z > -0.3 ? 0.03 : -0.03)], [0.055, 0.055, 0.025], gold, 10); }
  sheet(b, 14, 6, (u, w) => [(u - 0.5) * 0.64, 0.49 - 0.07 * Math.sin(Math.PI * u), -0.04 - 0.48 * w], velvet, [3, 2], true); for (const z of [-0.035, -0.525]) tube(b, steps(9).map((i) => [(i / 8 - 0.5) * 0.64, 0.49 - 0.07 * Math.sin((Math.PI * i) / 8), z]), 0.014, gold, 12);
  for (const s of signs) { taper(b, [[s * 0.4, 0.75, -0.02], [s * 0.405, 0.765, -0.28], [s * 0.4, 0.76, -0.56]], [0.034, 0.028, 0.032], wood, 10, 8); b.ball([s * 0.4, 0.755, -0.02], [0.045, 0.045, 0.045], gold, 9); taper(b, [[s * 0.39, 0.7, -0.54], [s * 0.38, 1.0, -0.58], [s * 0.36, 1.28, -0.62]], [0.028, 0.024, 0.026], wood, 8, 8); rings(b, [s * 0.36, 1.28, -0.62], [[0.03, 0], [0.045, 0.03], [0.02, 0.06], [0.04, 0.1], [0, 0.17]], gold, 10); }
  sheet(b, 14, 8, (u, w) => [(u - 0.5) * 0.73, 0.78 + 0.46 * w - 0.03 * Math.sin(Math.PI * u) * w, -0.575 - 0.035 * w - 0.06 * Math.sin(Math.PI * u)], velvet, [3, 2]); for (const w of [0, 1]) tube(b, steps(9).map((i) => { const u = i / 8; return [(u - 0.5) * 0.73, 0.78 + 0.46 * w - 0.03 * Math.sin(Math.PI * u) * w, -0.57 - 0.035 * w - 0.06 * Math.sin(Math.PI * u)]; }), 0.016, gold, 12);
}
export function brassTable(b: Build) { // a round tray on a folding stand, teapot and cup
  const gold = gilt(), wood = photo('mahogany', '#d89a78', 0.002, 0.4), porc = colour('Tea porcelain', '#fff8ea', 0.2), blue = colour('Tea cobalt', '#24549a', 0.25);
  for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.4, r = 0.2; b.rod([r * Math.cos(a), 0, r * Math.sin(a)], [r * 0.9 * Math.cos(a + 0.9), 0.52, r * 0.9 * Math.sin(a + 0.9)], 0.02, wood, 0.016, 7); } b.torus([0, 0.25, 0], 0.15, 0.011, gold, [Math.PI / 2, 0, 0], 20);
  rings(b, [0, 0.52, 0], [[0, 0], [0.25, 0], [0.275, 0.035], [0.265, 0.035], [0.245, 0.012], [0, 0.012]], gold, 28); for (const r of [0.1, 0.17, 0.225]) b.torus([0, 0.533, 0], r, 0.004, gold, [Math.PI / 2, 0, 0], 26);
  rings(b, [-0.07, 0.533, -0.04], [[0, 0], [0.06, 0], [0.1, 0.05], [0.105, 0.09], [0.075, 0.14], [0.04, 0.155], [0.045, 0.165], [0.015, 0.185], [0.018, 0.205], [0, 0.215]], porc, 20); b.torus([-0.07, 0.62, -0.04], 0.106, 0.006, blue, [Math.PI / 2, 0, 0], 22); for (let i = 0; i < 7; i++) { const a = i * 0.898; b.ball([-0.07 + 0.098 * Math.cos(a), 0.59, -0.04 + 0.098 * Math.sin(a)], [0.014, 0.018, 0.014], blue, 6); }
  taper(b, [[0.02, 0.59, -0.01], [0.075, 0.63, 0.015], [0.1, 0.7, 0.025]], [0.024, 0.016, 0.01], porc, 8, 8); taper(b, [[-0.15, 0.66, -0.07], [-0.225, 0.67, -0.1], [-0.2, 0.58, -0.09], [-0.155, 0.58, -0.07]], [0.011, 0.012, 0.01], blue, 12, 6);
  for (const [x, z] of [[0.13, 0.1], [0.14, -0.13]]) { rings(b, [x, 0.533, z], [[0, 0], [0.05, 0.004], [0.06, 0.012], [0.02, 0.01]], porc, 16); rings(b, [x, 0.541, z], [[0.02, 0], [0.04, 0.02], [0.045, 0.055], [0.04, 0.055], [0.03, 0.02], [0, 0.018]], both(porc), 16); b.rod([x, 0.58, z], [x, 0.582, z], 0.04, colour('Tea', '#a8501e', 0.15), 0.04, 14); }
}
export function parasol(b: Build) { // pole on the origin, canopy from y 2.9 to 3.75
  const gold = gilt(), a = both(colour('Parasol crimson', '#cc2338', 0.62)), c = both(colour('Parasol saffron', '#f6b02c', 0.62)), R = 1.48, n = 16, r = (w: number) => R * Math.sin((w * Math.PI) / 2) , y = (w: number) => 2.98 + 0.74 * Math.cos((w * Math.PI) / 2);
  b.rod([0, 0, 0], [0, 3.75, 0], 0.036, photo('mahogany', '#e5a080', 0.002, 0.35), 0.028, 10); for (const q of [0.04, 1.1, 2.1]) b.rod([0, q, 0], [0, q + 0.07, 0], 0.052, gold, 0.052, 12); rings(b, [0, 3.7, 0], [[0.06, 0], [0.09, 0.05], [0.04, 0.1], [0.1, 0.2], [0.07, 0.31], [0.02, 0.38], [0, 0.56]], gold, 14);
  for (let i = 0; i < n; i++) { const m = i % 2 ? a : c, A = (u: number) => ((i + u) / n) * TAU; sheet(b, 4, 7, (u, w) => { const s = 1 - 0.05 * Math.sin(Math.PI * u) * w; return [Math.sin(A(u)) * r(w) * s, y(w) - 0.035 * Math.sin(Math.PI * u) * w, Math.cos(A(u)) * r(w) * s]; }, m); sheet(b, 5, 2, (u, w) => [Math.sin(A(u)) * (R + 0.015), 2.99 - 0.035 * Math.sin(Math.PI * u) - w * (0.12 + 0.12 * Math.sin(Math.PI * u)), Math.cos(A(u)) * (R + 0.015)], i % 2 ? c : a);
    const p = (w: number): V3 => [Math.sin(A(0)) * r(w), y(w) - 0.02, Math.cos(A(0)) * r(w)]; tube(b, [p(0.08), p(0.4), p(0.75), p(1)], 0.012, gold, 8); b.rod([0, 2.7, 0], p(0.72), 0.008, gold, 0.008, 4); for (const u of [0, 0.5]) { const q = [Math.sin(A(u)) * (R + 0.02), u ? 2.72 : 2.86, Math.cos(A(u)) * (R + 0.02)] as V3; b.rod(q, [q[0], q[1] - 0.09, q[2]], 0.008, gold, 0.02, 6); } }
  tube(b, steps(33).map((i) => [Math.sin((i / 32) * TAU) * (R + 0.02), 2.985, Math.cos((i / 32) * TAU) * (R + 0.02)]), 0.02, gold, 48); b.torus([0, 2.7, 0], 0.05, 0.02, gold, [Math.PI / 2, 0, 0], 14);
}
export function fieldRug(b: Build) {
  const pile = hasPlate('carpet') ? photo('carpet', '#ffd2c4', 0.0013) : floral('Field rug', '#902c43', '#d28b58', '#debc85'), edge = floral('Field rug border', '#1f3566', '#d8a45a', '#f0d08a'), W = 2.9, D = 2.1, yy = (x: number, z: number) => 0.014 + 0.006 * Math.sin(x * 5 + z * 3) ** 2 + 0.05 * Math.max(0, Math.sin(x * 2.1 + 1)) * Math.max(0, Math.abs(z) - 0.85);
  const part = (x0: number, x1: number, z0: number, z1: number, m: THREE.Material, o: number, k: number) => sheet(b, Math.ceil((x1 - x0) * 10), Math.max(2, Math.ceil((z1 - z0) * 10)), (u, w) => { const x = lerp(x0, x1, u), z = lerp(z0, z1, w); return [x, yy(x, z) + o, z]; }, both(m as THREE.MeshStandardMaterial), [(x1 - x0) / k, (z1 - z0) / k], true);
  part(-W / 2, W / 2, -D / 2, D / 2, pile, 0, 1.8); for (const s of signs) { part(s * (W / 2 - 0.12) - 0.12, s * (W / 2 - 0.12) + 0.12, -D / 2, D / 2, edge, 0.003, 0.4); part(-W / 2 + 0.24, W / 2 - 0.24, s * (D / 2 - 0.11) - 0.11, s * (D / 2 - 0.11) + 0.11, edge, 0.003, 0.4); part(-W / 2 + 0.24, W / 2 - 0.24, s * (D / 2 - 0.235) - 0.012, s * (D / 2 - 0.235) + 0.012, gilt(), 0.005, 1); }
  for (const s of signs) for (let i = 0; i < 52; i++) { const z = -D / 2 + 0.03 + (i / 51) * (D - 0.06); b.rod([s * W / 2, yy(s * W / 2, z), z], [s * (W / 2 + 0.1 + 0.03 * hash(i, s + 2)), 0.008, z + 0.02 * Math.sin(i * 3)], 0.006, ropeMat(), 0.003, 4); }
}

// ================= FLAGS: painted cloths, a pole =================
const emblem = (id: number) => ct('Field banner ' + id, 384, 256, (g, r) => {
  const P = [['#e0243a', '#f8cf4a'], ['#12935f', '#f8e6b0'], ['#f5b21f', '#c01f33'], ['#2f48c0', '#f8cf4a'], ['#f8f0dc', '#c01f33'], ['#8c2fa8', '#f8cf4a'], ['#12a0b4', '#fff0c8'], ['#f0701c', '#23306e']][id % 8], [bg, fg] = P; g.fillStyle = bg; g.fillRect(0, 0, 384, 256); g.strokeStyle = fg; g.lineWidth = 16; g.strokeRect(14, 14, 356, 228); g.fillStyle = fg; g.translate(192, 128);
  const k = id % 4; if (k === 0) { for (let i = 0; i < 16; i++) { g.rotate(TAU / 16); g.beginPath(); g.moveTo(-9, -46); g.lineTo(0, -88); g.lineTo(9, -46); g.fill(); } g.beginPath(); g.arc(0, 0, 42, 0, 7); g.fill(); }
  else if (k === 1) { for (const s of [-1, 1]) { g.save(); g.translate(0, s * 30); g.scale(s, 1); g.beginPath(); g.ellipse(0, 0, 78, 24, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(-66, 0); g.lineTo(-112, -28); g.lineTo(-112, 28); g.fill(); g.fillStyle = bg; g.beginPath(); g.arc(52, -5, 5, 0, 7); g.fill(); g.lineWidth = 4; g.strokeStyle = bg; for (const x of [-30, -8, 14]) { g.beginPath(); g.arc(x - 14, 0, 18, -0.9, 0.9); g.stroke(); } g.restore(); g.fillStyle = fg; } }
  else if (k === 2) { for (const x of [-92, 0, 92]) { g.save(); g.translate(x, 0); for (let i = 0; i < 8; i++) { g.rotate(TAU / 8); g.beginPath(); g.ellipse(0, -26, 10, 20, 0, 0, 7); g.fill(); } g.restore(); } }
  else { for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * 50 - 14, -90); g.lineTo(i * 50 + 14, -90); g.lineTo(i * 50 + 2, 92); g.fill(); } }
  g.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < 1500; i++) { g.globalAlpha = 0.07; g.fillStyle = r() < 0.5 ? '#000' : '#fff'; g.fillRect(r() * 384, r() * 256, 6, 1.5); } g.globalAlpha = 1;
});
// the far ranks keep half of their colour through the haze
export const thinFog = (sh: { fragmentShader: string }) => { sh.fragmentShader = sh.fragmentShader.replace('#include <fog_fragment>', `#ifdef USE_FOG
 float ff = smoothstep(fogNear, fogFar, vFogDepth) * 0.6; gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, ff);
#endif`); };
const bmat = (id: number) => { const m = both(painted('Field banner ' + id, emblem(id), { rough: 0.85, bump: 0.0006 })); m.emissive.set('#ffffff'); m.emissiveMap = m.map; m.emissiveIntensity = 0.16; if (!m.userData.thin) { m.userData.thin = 1; m.onBeforeCompile = thinFog; } return m; };
export function banner(b: Build, id: number) { // shapes: long pennant, square standard with streamers, swallowtail. Pole 5.2 m
  const k = id % 3, h = 5.2, gold = gilt(), w0 = [2.5, 1.7, 2.2][k], hh = [1.05, 1.35, 1.15][k];
  b.rod([0, 0, 0], [0, h, 0], 0.04, colour('Banner pole', '#8a4c26', 0.6), 0.026, 6); rings(b, [0, h, 0], [[0.03, 0], [0.07, 0.05], [0.03, 0.1], [0.1, 0.2], [0.07, 0.32], [0, 0.46]], gold, 8);
  sheet(b, 10, 3, (u, w) => { const t = k === 0 ? 1 - u * 0.9 : 1, mid = h - 0.12 - hh / 2 - 0.28 * u * u; return [u * w0 - (k === 2 ? 0.55 * u * (1 - Math.abs(w * 2 - 1)) : 0), mid + (0.5 - w) * hh * t, 0.16 * u * Math.sin(u * 7 + id) + 0.05 * Math.sin(u * 13 + w * 3)]; }, bmat(id), [1, 1], true);
}
export const bannerCloth = (id: number) => bmat(id);

// a sentry's far tent, red and white stripes
export function farTent(b: Build, v: number) {
  const m = both(painted('Field tent ' + v, ct('Field tent ' + v, 256, 64, (g) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#fbf0d8' : ['#d8303c', '#2e62b4', '#f0a428'][v]; g.fillRect(i * 16, 0, 16, 64); } }), { rough: 0.9, bump: 0 }));
  sheet(b, 24, 3, (u, w) => { const a = u * TAU, r = lerp(2.1, 2.0, w); return [Math.sin(a) * r, w * 1.9, Math.cos(a) * r]; }, m); sheet(b, 24, 6, (u, w) => { const a = u * TAU, r = 2.45 * Math.pow(1 - w, 1.25); return [Math.sin(a) * r, 1.85 + 2.2 * w, Math.cos(a) * r]; }, m); rings(b, [0, 4.0, 0], [[0.05, 0], [0.14, 0.1], [0.05, 0.25], [0, 0.7]], gilt(), 8); b.rod([0, 0, 2.06], [0, 1.6, 2.06], 0.5, colour('Tent doorway', '#3a2038', 0.9), 0.35, 8);
}
// ================= PLASSEY HOUSE: the Nawab's hunting lodge, white walls, a red tiled roof =================
export function lodge(b: Build) {
  const wall = photo('limestone', '#fff2e0', 0.01), tile = both(painted('Lodge tiles', ct('Lodge tiles', 256, 256, (g, r) => { g.fillStyle = '#7c2a1c'; g.fillRect(0, 0, 256, 256); for (let j = 0; j < 8; j++) for (let i = -1; i < 9; i++) { const x = i * 32 + (j % 2) * 16, y = j * 32, q = 0.85 + r() * 0.35; g.fillStyle = `rgb(${Math.round(206 * q)},${Math.round(82 * q)},${Math.round(50 * q)})`; g.beginPath(); g.roundRect(x + 2, y, 28, 30, 12); g.fill(); } }), { rough: 0.85, bump: 1.4, color: '#c9a08c' })), dark = colour('Lodge shade', '#3a2c46', 0.9), gr = colour('Lodge shutters', '#1f7a5c', 0.6);
  b.box([0, 0.25, 0], [8.4, 0.5, 6], photo('fieldstone', '#c98a72', 0.02)); b.box([0, 1.95, 0.5], [6.6, 2.9, 3.9], wall, [0, 0, 0], 2);
  sheet(b, 4, 4, (u, w) => [(u - 0.5) * 9.2 * (1 - 0.55 * w), 3.3 + 2.0 * w, -3.4 + 3.3 * w], tile, [9, 4]); sheet(b, 4, 4, (u, w) => [(u - 0.5) * 9.2 * (1 - 0.55 * w), 3.3 + 2.0 * w, 3.4 - 3.5 * w], tile, [9, 4]); for (const s of signs) sheet(b, 4, 4, (u, w) => [s * (4.6 - 2.53 * w), 3.3 + 2.0 * w, lerp(-3.4, 3.4, u) * (1 - 0.98 * w)], tile, [7, 4]); b.rod([-2.1, 5.32, 0], [2.1, 5.32, 0], 0.13, tile, 0.13, 8);
  // the veranda looks toward -z (toward the lens of "march")
  for (let i = 0; i < 6; i++) { const x = -3.9 + i * 1.56; rings(b, [x, 0.5, -2.75], [[0.2, 0], [0.22, 0.12], [0.14, 0.2], [0.13, 2.35], [0.2, 2.5], [0.22, 2.75]], wall, 12); } b.box([0, 3.2, -2.75], [8.3, 0.3, 0.4], wall);
  for (let i = 0; i < 3; i++) { const x = (i - 1) * 2.1; b.box([x, 1.65, -1.47], [0.95, 2.2, 0.05], dark); for (const s of signs) b.box([x + s * 0.72, 1.65, -1.5], [0.46, 2.2, 0.06], gr); b.box([x, 2.85, -1.5], [1.2, 0.14, 0.12], wall); } for (let i = 0; i < 3; i++) b.box([0, 0.08 + i * 0.15, -3.35 + i * 0.2], [2.2, 0.16, 0.4], wall);
}
export const mudBank = (b: Build) => { const m = photo('redsoil', '#a5714c', 0.02, 0.8); sheet(b, 70, 8, (u, w) => { const x = (u - 0.5) * 84, a = w * Math.PI, n = 0.16 * Math.sin(x * 1.7) + 0.1 * Math.sin(x * 4.3 + 1); return [x, (1.05 + n) * Math.pow(Math.sin(a), 0.75) - 0.05, 17.4 + 0.4 * Math.sin(x * 0.4) - Math.cos(a) * (1.3 + 0.3 * n)]; }, both(m), [34, 2], true); };
export { silver, cl };
