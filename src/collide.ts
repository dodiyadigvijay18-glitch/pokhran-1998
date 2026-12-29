// WHAT IS SOLID. The set is built from the same constants (cues.ts), and the checkers test against it, so the two can't drift apart.
import { TABLE, TENT, CART, CHAIR, SLAM, cartZ, tentT, CUT } from './cues';
import { setAt, PAL, LON, doorOpen } from './layout';
export type Solid = { name: string; x: [number, number]; y: [number, number]; z: [number, number] };
const tx: [number, number] = [TABLE.c[0] - TABLE.w / 2, TABLE.c[0] + TABLE.w / 2], tz: [number, number] = [TABLE.c[2] - TABLE.d / 2, TABLE.c[2] + TABLE.d / 2];
const pole = (name: string, x: number, z: number, h: number): Solid => ({ name, x: [x - 0.06, x + 0.06], y: [0, h], z: [z - 0.06, z + 0.06] });
export const SOLIDS: Solid[] = [
  { name: 'tableTop', x: tx, y: [TABLE.h - 0.12, TABLE.h], z: tz },
  ...[[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j]): Solid => { const x = i ? tx[1] - 0.12 : tx[0] + 0.12, z = j ? tz[1] - 0.12 : tz[0] + 0.12; return { name: 'tableLeg', x: [x - 0.05, x + 0.05], y: [0, TABLE.h], z: [z - 0.05, z + 0.05] }; }),
  pole('tentPole', -TENT.x, TENT.zf, TENT.front), pole('tentPole', TENT.x, TENT.zf, TENT.front), pole('tentPole', -TENT.x, TENT.zb, TENT.back), pole('tentPole', TENT.x, TENT.zb, TENT.back),
  pole('ridgePole', -TENT.x + 0.1, TENT.ridgeZ, TENT.ridge), pole('ridgePole', TENT.x - 0.1, TENT.ridgeZ, TENT.ridge),
  { name: 'tentBack', x: [-TENT.x, TENT.x], y: [0, TENT.back], z: [TENT.zb - 0.06, TENT.zb + 0.02] },
  { name: 'tentLeft', x: [-TENT.x - 0.04, -TENT.x + 0.04], y: [0, TENT.back], z: [TENT.zb, TENT.ridgeZ] },
];
const roofY = (z: number) => (z > TENT.ridgeZ ? TENT.ridge + ((z - TENT.ridgeZ) / (TENT.zf - TENT.ridgeZ)) * (TENT.front - TENT.ridge) : TENT.ridge + ((TENT.ridgeZ - z) / (TENT.ridgeZ - TENT.zb)) * (TENT.back - TENT.ridge));
type B = [string, number, number, number, number, number, number];
// the other five sets: name, x from-to, y from-to, z from-to (the builders' own lists)
const DURBAR: B[] = [['platform', 0.86, 3.44, 0, 0.8, -1.94, 0.54], ['bolster', 1.4, 2.9, 0.8, 1.22, -1.48, -1.08], ['standard', 0.04, 0.6, 0, 4.9, -3.2, -2.6], ['standard', -1.4, -0.45, 0, 4.6, -3.4, -2.8], ['pool', -3.5, -1.7, 0, 0.26, -5.15, -1.65], ['arcade', -14.2, 12.8, 0, 6.9, -16, -5.5], ['hookah', -0.9, -0.35, 0, 0.7, 1.7, 2.25], ['ewer', 1.45, 2, 0, 0.52, 1.75, 2.3]];
const BANKS: B[] = [['curtainWall', -2.6, 12, 0, 4.85, -4.4, -3.15], ['warehouse', -3.6, 6, 0, 8.5, -10.2, -4.6], ['bale', -3.2, -2.3, 0, 0.56, -2.4, -1.7], ['crate', 3.2, 3.9, 0, 0.85, -2.7, -2], ['crate', -3, -1.75, 0, 0.76, 3.25, 4.25], ['ropeCoil', 1.2, 2.05, 0, 0.3, 4.9, 5.55]];
const CLOTHS: B[] = [['clothTable', 1.5, 2.8, 0, 1.1, -0.95, -0.05], ['loom', 1.75, 3.45, 0, 1.56, -2.7, -1.3], ['bales', -2.4, -0.65, 0, 1.1, -2.3, -1.5]];
const boxes = (t: number): B[] => { const k = setAt(t); if (k === 'durbar') return DURBAR; if (k === 'bank') return t >= CUT.cloth ? [...BANKS, ...CLOTHS] : BANKS; if (k === 'london') return [['houseFront', LON.x0, LON.x1, 0, LON.h, -1, 0], ['counter', LON.counter.x[0], LON.counter.x[1], 0, LON.counter.h, LON.counter.z[0], LON.counter.z[1]]];
  if (k === 'palace') return [['leftWall', -PAL.x - 0.3, -PAL.x, 0, PAL.h, PAL.zb, 7], ['backWall', -PAL.x, PAL.x, 0, PAL.h, PAL.zb - 0.3, PAL.zb], ...(doorOpen(t) < 0.02 ? [['door', PAL.door.x - 0.05, PAL.door.x + 0.2, 0, PAL.door.h, PAL.door.z[0], PAL.door.z[1]] as B] : [])]; return []; };
export const groundAt = (x: number, z: number, t: number): number => { if (setAt(t) !== 'palace') return 0; return z < PAL.step2.z && Math.abs(x) < PAL.step2.x ? PAL.step2.y : z < PAL.step1.z && Math.abs(x) < PAL.step1.x ? PAL.step1.y : 0; };
export const solidAt = (x: number, y: number, z: number, t: number): string | undefined => {
  if (y < (setAt(t) === 'bank' && x < -3.6 ? -0.45 : -0.005)) return 'ground';
  if (setAt(t) !== 'tent') return boxes(t).find((b) => x > b[1] && x < b[2] && y > b[3] && y < b[4] && z > b[5] && z < b[6])?.[0];
  const cz = cartZ(tentT(t));
  if (x > CART.x - 2.12 && x < CART.x + 1.9 && Math.abs(z - cz) < CART.len / 2 && y < CART.h) return 'cart';
  if (Math.abs(x) < TENT.x && z < TENT.zf && z > TENT.zb && Math.abs(y - roofY(z)) < 0.05) return 'tentRoof';
  if (t >= SLAM && Math.abs(x - TABLE.c[0]) < CHAIR.w / 2 && z < TABLE.c[2] - 0.3 && z > TABLE.c[2] - 0.45 && y > TABLE.h && y < TABLE.h + CHAIR.h) return 'chairBack';
  return SOLIDS.find((s) => x > s.x[0] && x < s.x[1] && y > s.y[0] && y < s.y[1] && z > s.z[0] && z < s.z[1])?.name;
};
