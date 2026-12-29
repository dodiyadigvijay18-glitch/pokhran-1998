// TIMING, CAMERA AND LAYOUT. Everything is timed from the words, so a new voice take moves the whole film.
// This file holds the tent (Clive's tent at Allahabad, August 1765: the hook and the last scenes) and every camera. The other five sets are in layout.ts. Metres. +z = toward the lens, y 0 = the ground.
import words from './words.json';
import { CUT, W, setAt, LON_CLIVE, PAL_QUEEN, ZB } from './layout';
export { CUT, W, setAt };
export type V3 = [number, number, number];
export const FPS = 30, F = 1 / FPS;
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const WD = words as { w: string; s: number; e: number }[], s = (i: number) => WD[i].s, e = (i: number) => WD[i].e;
const snap = (t: number) => Math.round(t * FPS) / FPS, smooth = (x: number) => { const u = clamp(x); return u * u * (3 - 2 * u); };
export const DURATION = CUT.end;
// the tent's own clock: the hook runs in real time; the later tent scenes are the same afternoon, held at the moment after the emperor has sat down
export const tentT = (t: number) => (t < CUT.shop ? t : 3.3);

export const T = { lifted: s(1), armchair: s(3), table: s(7), sat: s(8), emperor: s(10), it: s(12), and: s(13), walked: s(15), off: s(16), twenty: s(18), million: s(19), peoples: s(20), taxes: s(21) };

// ---------- events ----------
export const SLAM = snap(0.4);                       // the armchair hits the table
export const SCOOP = snap(T.sat + 0.02);             // the emperor leaves the ground on Clive's palm
export const PLOP = snap(T.emperor + 0.13);          // he lands in the chair
export const ROPE_GRAB = snap(T.and + 0.14);         // Clive has the rope
export const BREAK = snap(T.walked + 0.12);          // after one failed heave the cart comes unstuck
export const WHIP = snap(T.peoples - 0.1), LANDED = snap(T.peoples + 0.2);   // the lens leaves Clive and lands on the emperor
export const PEAK = snap(T.peoples + 0.7);             // the emperor's biggest face

// ---------- layout ----------
export const TABLE = { c: [0.35, 0, -0.3] as V3, w: 2.8, d: 1.2, h: 0.76 };             // the top's upper face is at y = h
export const TENT = { x: 3.0, zf: 2.0, zb: -3.2, front: 3.5, ridge: 4.9, ridgeZ: -0.6, back: 2.7 };   // half width; front/back pole lines; eave and ridge heights
export const CHAIR = { w: 1.0, d: 0.85, h: 1.5, seat: 0.5 };                             // an oversized 1760s armchair. origin = floor centre, front = +z
const CH0: V3 = [-0.98, 1.74, 0.34], CH1: V3 = [0.35, TABLE.h, -0.3], CH_YAW = -0.7;
// the chair: overhead on frame 1, thrown onto the table by SLAM, a 3 cm bounce, then still (a jolt when the emperor lands)
export const chairAt = (t: number): { p: V3; r: V3 } => {
  if (t < SLAM) { const w = smooth(t / 0.13), u = clamp((t - 0.12) / (SLAM - 0.12)), k = u * u * 0.35 + u * 0.65, lift = 0.1 * w * (1 - u) + 0.5 * u * (1 - u);
    return { p: [lerp(CH0[0] - 0.07 * w, CH1[0], k), lerp(CH0[1], CH1[1], u * u) + lift, lerp(CH0[2], CH1[2], k)], r: [0, CH_YAW * k, lerp(0.16 + 0.07 * w, 0, u * u)] }; }
  const b = (t - SLAM) / 0.13, q = (t - PLOP) / 0.1, hop = (b < 1 ? 0.035 * 4 * b * (1 - b) : 0) + (q > 0 && q < 1 ? 0.012 * 4 * q * (1 - q) : 0);
  return { p: [CH1[0], CH1[1] + hop, CH1[2]], r: [0, CH_YAW, 0] };
};
// things standing on the table jump at both hits, each a little differently, and land where they stood. i = any number
export const hopY = (t: number, i: number) => { const h = (at: number, k: number) => { const d = at + rnd(i) * 0.02, T1 = 0.18 + 0.1 * rnd(i + 9), u = (t - d) / T1, v = (u - 1) / 0.45; return u <= 0 ? 0 : u < 1 ? k * (0.5 + rnd(i + 3)) * 4 * u * (1 - u) : v < 1 ? k * 0.14 * 4 * v * (1 - v) : 0; }; return h(SLAM, 0.16) + h(PLOP, 0.05); };
const fall = (a: V3, b: V3, t: number, at: number, span: number): V3 => { const q = clamp((t - at) / span) * span, vy = (b[1] - a[1] + 4.905 * span * span) / span, u = q / span; return [lerp(a[0], b[0], u), a[1] + vy * q - 4.905 * q * q, lerp(a[2], b[2], u)]; };
// the roast fowl stood where the chair lands: it is knocked off the front of the table, hits the carpet, rolls a little and stays
export const ROAST0: V3 = [0.3, TABLE.h + 0.13, 0.12];
export const roastAt = (t: number): { p: V3; r: V3 } => { if (t < SLAM) return { p: ROAST0, r: [0, 0.4, 0] }; const A: V3 = [0.12, 0.13, 1.62], B: V3 = [0.02, 0.13, 1.86], t1 = SLAM + 0.62;
  if (t < t1) { const u = (t - SLAM) / 0.62; return { p: fall(ROAST0, A, t, SLAM, 0.62), r: [u * 5.4, 0.4 + u, 0] }; }
  const u = smooth((t - t1) / 0.35); return { p: [lerp(A[0], B[0], u), 0.13 + 0.05 * 4 * u * (1 - u) * (u < 1 ? 1 : 0), lerp(A[2], B[2], u)], r: [lerp(5.4, Math.PI * 2, u), 1.4, 0] }; };
// one wine glass tips at SLAM, rolls to the table's left end and drops onto the carpet, where it stays
export const glassAt = (t: number): { p: V3; r: V3 } => { const a: V3 = [-0.72, TABLE.h, 0.1], edge: V3 = [-1.1, TABLE.h + 0.04, 0.16], flo: V3 = [-1.34, 0.055, 0.28];
  if (t < SLAM) return { p: a, r: [0, 0, 0] }; const u = (t - SLAM) / 0.5; if (u < 1) return { p: [lerp(a[0], edge[0], u * u), a[1] + 0.04 * smooth(u * 3), lerp(a[2], edge[2], u)], r: [0, 0, 1.57 * smooth(u * 3)] };
  const v = clamp((t - SLAM - 0.5) / 0.38); return { p: fall(edge, flo, t, SLAM + 0.5, 0.38), r: [0, v * 0.9, 1.57] }; };

// ---------- the money cart: a wagon 3 m wide and 5 m long under a 9 m heap, parked behind the tent's right side ----------
export const CART = { x: 5.8, w: 3.0, len: 5.2, h: 9, wheel: 0.85, hitchY: 0.75 };
export const CLIVE0: V3 = [-1.0, 0, 0.95], CLIVE1: V3 = [2.58, 0, 1.2], CLIVE2: V3 = [3.7, 0, 3.1], CLIVE3: V3 = [2.55, 0, 6.4];
export const STEP_IN = 0.8;                         // one long step toward the table as he serves
export const cliveAt = (t: number): V3 => {
  const step = 0.1 * smooth((t - 0.1) / 0.3);
  const a = smooth((t - 1.2) / (SCOOP - 0.27 - 1.2)), sw = smooth((t - SCOOP - 0.18) / (PLOP - SCOOP - 0.2)), b = smooth((t - PLOP - 0.12) / (ROPE_GRAB - PLOP - 0.14)), c = clamp((t - BREAK) / (WHIP + 0.5 - BREAK)), k = c * c * 0.35 + c * 0.65;
  const p0: V3 = [CLIVE0[0] + step, 0, CLIVE0[2]], m = (x: V3, y: V3, u: number): V3 => [lerp(x[0], y[0], u), 0, lerp(x[2], y[2], u)];
  const A = m(p0, CLIVE1, a); A[2] += 0.5 * 4 * a * (1 - a);                                       // he walks round the front of the emperor
  const S: V3 = [CLIVE1[0] - STEP_IN * sw, 0, CLIVE1[2]];
  const B = m(S, CLIVE2, b); B[2] += 0.55 * 4 * b * (1 - b);                                           // and round the outside of the tent pole
  return t < SCOOP ? A : t < ROPE_GRAB ? B : m(CLIVE2, CLIVE3, k);
};
const HZ0 = -2.6, SH = 1.12, hitchX = CART.x - 0.5, ROPE_L = Math.hypot(hitchX - CLIVE2[0], HZ0 - CLIVE2[2]) + 0.02;
// the rope is as long as it is, so the cart's place follows from where Clive is
export const hitchZ = (t: number) => { if (t < BREAK) return HZ0; const c = cliveAt(t); return Math.max(HZ0, c[2] - Math.sqrt(ROPE_L ** 2 - (hitchX - c[0]) ** 2)); };
export const cartZ = (t: number) => hitchZ(t) - CART.len / 2;                                                   // the cart's centre
export const wheelRot = (t: number) => (hitchZ(t) - HZ0) / CART.wheel;
// the heap rocks once when he heaves in vain, once when it lurches, then rides steady. rad about z / x
export const heapSway = (t: number) => { const k = (at: number, a: number) => (t > at ? a * Math.exp(-(t - at) * 5) * Math.sin((t - at) * 15) : 0); return k(ROPE_GRAB + 0.14, 0.006) + k(BREAK, 0.022); };
// rope end points: the hitch on the cart, and Clive's shoulder (or its loose end, lying on the ground, before he takes it). slack 0-1
export const ropeAt = (t: number): { a: V3; b: V3; slack: number } => { const a: V3 = [hitchX, CART.hitchY, hitchZ(t)], c = cliveAt(t), u = smooth((t - (ROPE_GRAB - 0.1)) / 0.14); return { a, b: [lerp(CLIVE2[0] + 0.5, c[0] + 0.1, u), lerp(0.03, SH, u), lerp(CLIVE2[2] - 0.3, c[2] - 0.2, u)], slack: 1 - u }; };

// the emperor: standing, scooped up on Clive's palm, carried over the chair arm and dropped into the seat. The card's floor point; seated he shows no legs, so he rests on SIT_UP
export const SIT_UP = 0.39, SHAH0: V3 = [1.86, 0, 0.82], SHAH1: V3 = [0.26, TABLE.h + CHAIR.seat - SIT_UP, -0.19];
export const shahAt = (t: number): V3 => {
  if (t < SCOOP) return SHAH0;
  const up = smooth((t - SCOOP) / 0.2), ov = smooth((t - SCOOP - 0.17) / (PLOP - SCOOP - 0.27)), dn = clamp((t - (PLOP - 0.13)) / 0.13), q = (t - PLOP) / 0.12;
  return [lerp(SHAH0[0] + 0.06 * up, SHAH1[0], ov), lerp(1.36 * up, SHAH1[1], dn * dn) + (q > 0 && q < 1 ? 0.03 * 4 * q * (1 - q) : 0), lerp(lerp(SHAH0[2], 0.5, up), SHAH1[2], ov)];
};
export const LET_GO = snap(PLOP - 0.12);             // the palm leaves him: the last bit is a toss

// ---------- camera ----------
// carried: who holds the eye ('camera', 'cast', or 'deadpan' for a still punchline of 1 s at most). Keys: p = lens, l = look point, f = vertical fov, ap = blur, fd = focus distance when it isn't the look point.
export type Key = { t: number; p: V3; l: V3; f: number; ap: number; fd?: number; r?: number };
export const SEAT_HEAD: V3 = [0.26, 2.3, -0.19];
export const SHOTS: { at: number; carried: 'camera' | 'cast' | 'deadpan'; keys: Key[] }[] = [
  { at: 0, carried: 'camera', keys: [
    { t: 0, p: [-0.1, 0.72, 4.75], l: [-0.36, 1.95, 0.3], f: 66, ap: 10 },
    { t: SLAM + 0.16, p: [-0.1, 0.8, 4.85], l: [-0.24, 1.72, 0.2], f: 65, ap: 10 },
    { t: 1.2, p: [1.7, 2.2, 9.8], l: [1.35, 2.35, -0.5], f: 62, ap: 8 },
    { t: SCOOP - 0.35, p: [1.1, 1.85, 8.0], l: [1.25, 2.0, 0.2], f: 60, ap: 9 },
    { t: PLOP - 0.15, p: [0.75, 1.5, 6.5], l: [1.08, 1.85, 0.2], f: 60, ap: 10 },
    { t: PLOP + 0.14, p: [0.8, 1.45, 6.6], l: [1.15, 1.8, 0.3], f: 60, ap: 10 },
    { t: ROPE_GRAB - 0.28, p: [2.0, 1.1, 8.0], l: [2.45, 2.05, 0.6], f: 62, ap: 9, fd: 5.6 },
    { t: BREAK + 0.2, p: [3.75, 0.6, 8.9], l: [4.35, 3.35, 0], f: 66, ap: 8, fd: 6.2 },
    { t: WHIP, p: [3.45, 0.56, 9.5], l: [4.05, 3.6, 0], f: 66, ap: 8, fd: 5.2 },
    { t: LANDED, p: [-1.9, 1.95, 1.9], l: [0.66, 2.08, -0.3], f: 54, ap: 11, fd: 3.1 },
    { t: CUT.shop, p: [-1.74, 1.98, 1.74], l: [0.64, 2.12, -0.3], f: 53, ap: 11, fd: 2.85 }] },
  // 2 SHOP: a grand close-up, then the truth
  { at: CUT.shop, carried: 'camera', keys: [
    { t: CUT.shop, p: [2.25, 1.62, 3.5], l: [2.62, 1.72, 0.72], f: 40, ap: 12 }, { t: W.shop - 0.34, p: [2.35, 1.62, 3.3], l: [2.62, 1.74, 0.72], f: 40, ap: 12 },
    { t: W.shop + 0.04, p: [1.6, 1.75, 10.2], l: [1.1, 2.9, 0], f: 60, ap: 8 }, { t: CUT.queen, p: [1.55, 1.75, 9.8], l: [1.1, 2.85, 0], f: 60, ap: 8 }] },
  // 3 QUEEN: up the dais, down with the paper
  { at: CUT.queen, carried: 'camera', keys: [
    { t: CUT.queen, p: [1.5, 1.0, 4.6], l: [0.1, 1.9, -2.5], f: 60, ap: 9 }, { t: W.gave, p: [0.15, 1.55, 2.2], l: [0.0, 1.75, -2.5], f: 54, ap: 11 }, { t: W.some - 0.1, p: [0.1, 1.55, 2.1], l: [-0.02, 1.7, -2.5], f: 54, ap: 11 },
    { t: W.merchants + 0.1, p: [-0.4, 1.15, 3.9], l: [-0.55, 1.35, -0.9], f: 58, ap: 11 }, { t: CUT.door, p: [-0.4, 1.08, 3.65], l: [-0.55, 1.32, -0.9], f: 58, ap: 11 }] },
  // 4 DOOR: the East, for members only
  { at: CUT.door, carried: 'cast', keys: [
    { t: CUT.door, p: [-1.0, 1.3, 2.0], l: [4.2, 1.75, -0.5], f: 56, ap: 10, fd: 4.9 }, { t: CUT.durbar, p: [-0.7, 1.3, 1.75], l: [4.2, 1.7, -0.5], f: 55, ap: 10, fd: 4.6 }] },
  // 5 DURBAR: a paper, four bows, four emperors
  { at: CUT.durbar, carried: 'cast', keys: [
    { t: CUT.durbar, p: [0.95, 1.45, 5.6], l: [0.95, 1.75, -0.3], f: 56, ap: 11 }, { t: W.nothing + 0.45, p: [0.92, 1.48, 5.3], l: [0.95, 1.75, -0.3], f: 56, ap: 11 }, { t: W.century, p: [0.6, 1.65, 6.9], l: [0.55, 1.85, -0.3], f: 58, ap: 9 }, { t: CUT.bank, p: [0.58, 1.62, 6.5], l: [0.55, 1.8, -0.3], f: 58, ap: 9 }] },
  // 6 BANK: three warehouses out of the ground
  { at: CUT.bank, carried: 'camera', keys: [
    { t: CUT.bank, p: [0.2, 1.25, 4.6], l: [0.2, 1.75, -4], f: 60, ap: 9, fd: 6 }, { t: W.bigger - 0.1, p: [0.3, 1.2, 5.3], l: [0.4, 2.1, -4], f: 62, ap: 9, fd: 6 }, { t: W.bigger + 0.3, p: [0.4, 1.15, 7.2], l: [0.6, 2.9, -4], f: 62, ap: 8, fd: 8 },
    { t: W.cannons - 0.1, p: [0.5, 1.1, 8.6], l: [0.8, 3.3, -4], f: 62, ap: 8, fd: 10 }, { t: CUT.nawab, p: [0.5, 1.15, 8.2], l: [0.8, 3.2, -4], f: 61, ap: 8, fd: 10 }] },
  // 7 NAWAB: he sees it, he clears it
  { at: CUT.nawab, carried: 'cast', keys: [
    { t: CUT.nawab, p: [1.9, 1.5, 4.0], l: [1.35, 1.75, 0], f: 50, ap: 12 }, { t: W.threw - 0.22, p: [1.8, 1.5, 3.7], l: [1.3, 1.72, 0], f: 50, ap: 12 }, { t: W.threw + 0.1, p: [-2.95, 1.6, 11.7], l: [-2.9, 1.85, -0.3], f: 55, ap: 8 }, { t: CUT.march, p: [-3.1, 1.6, 11.5], l: [-3.05, 1.8, -0.3], f: 55, ap: 8 }] },
  // 8 MARCH: the clerk and his three thousand (looking back toward +z)
  { at: CUT.march, carried: 'camera', keys: [
    { t: CUT.march, p: [-0.7, 1.15, -3.9], l: [0, 1.5, 0], f: 52, ap: 12 }, { t: W.clerk + 0.1, p: [0.35, 1.3, -3.0], l: [0.02, 1.55, 0], f: 50, ap: 12 }, { t: W.three + 0.35, p: [1.2, 5.2, -7.6], l: [0, 1.6, 5.5], f: 56, ap: 8, fd: 9 }, { t: CUT.wait, p: [1.1, 5.5, -8.0], l: [0, 1.5, 5.5], f: 56, ap: 8, fd: 9 }] },
  // 9 WAIT: over his shoulder, then up
  { at: CUT.wait, carried: 'camera', keys: [
    { t: CUT.wait, p: [1.15, 1.35, 3.7], l: [-0.2, 1.55, -8], f: 56, ap: 10, fd: 4 }, { t: W.fifty - 0.12, p: [1.1, 1.4, 3.9], l: [-0.2, 1.7, -8], f: 56, ap: 10, fd: 4.2 }, { t: W.fifty + 0.4, p: [0.8, 6.6, 10.8], l: [0.1, 1.6, -30], f: 60, ap: 6, fd: 30 }, { t: CUT.jafar, p: [0.8, 6.9, 10.6], l: [0.1, 1.7, -30], f: 60, ap: 6, fd: 30 }] },
  // 10 JAFAR: a note
  { at: CUT.jafar, carried: 'cast', keys: [
    { t: CUT.jafar, p: [ZB - 0.5, 1.4, 4.8], l: [ZB - 0.6, 1.7, 0], f: 54, ap: 11 }, { t: W.offer + 0.1, p: [ZB - 0.5, 1.45, 4.5], l: [ZB - 0.58, 1.65, 0], f: 53, ap: 11 }, { t: CUT.gun, p: [ZB - 0.15, 1.5, 3.3], l: [ZB - 0.1, 1.68, 0], f: 50, ap: 12 }] },
  // 11 GUN
  { at: CUT.gun, carried: 'camera', keys: [
    { t: CUT.gun, p: [ZB - 6.3, 0.95, 7.9], l: [ZB - 5.3, 1.5, -0.4], f: 60, ap: 9 }, { t: CUT.sat, p: [ZB - 6.0, 1.0, 7.4], l: [ZB - 5.3, 1.5, -0.4], f: 60, ap: 9 }] },
  // 12 SAT
  { at: CUT.sat, carried: 'cast', keys: [
    { t: CUT.sat, p: [ZB + 0.9, 1.2, 5.5], l: [ZB + 0.9, 1.6, 0], f: 57, ap: 10 }, { t: CUT.crown, p: [ZB + 0.85, 1.2, 5.1], l: [ZB + 0.87, 1.58, 0], f: 57, ap: 10 }] },
  // 13 CROWN (the tent again)
  { at: CUT.crown, carried: 'cast', keys: [
    { t: CUT.crown, p: [-2.3, 1.5, 5.5], l: [-2.0, 1.7, 0.9], f: 52, ap: 11 }, { t: W.crown, p: [-2.2, 1.5, 4.95], l: [-2.0, 1.72, 0.9], f: 52, ap: 11 }, { t: CUT.diwani, p: [-2.15, 1.45, 4.75], l: [-1.98, 1.55, 0.9], f: 52, ap: 11 }] },
  // 14 DIWANI: down on the paper
  { at: CUT.diwani, carried: 'camera', keys: [
    { t: CUT.diwani, p: [1.2, 2.2, 1.95], l: [1.2, 0.74, 0.12], f: 45, ap: 12 }, { t: CUT.sign, p: [1.2, 2.05, 1.7], l: [1.2, 0.74, 0.12], f: 44, ap: 12 }] },
  // 15 SIGN: his face, then everything he is sitting on
  { at: CUT.sign, carried: 'cast', keys: [
    { t: CUT.sign, p: [-1.35, 2.3, 2.3], l: [0.3, 2.38, -0.2], f: 44, ap: 12 }, { t: W.war + 0.2, p: [-1.3, 2.25, 2.5], l: [0.3, 2.3, -0.2], f: 46, ap: 12 }, { t: W.tent + 0.1, p: [0.1, 1.9, 6.9], l: [0.35, 1.95, 0], f: 58, ap: 9 }, { t: W.table + 0.15, p: [0.4, 1.6, 5.8], l: [0.75, 1.65, 0], f: 56, ap: 10 }, { t: CUT.office, p: [0.45, 1.65, 5.1], l: [0.85, 1.75, 0], f: 55, ap: 10 }] },
  // 16 OFFICE: the money finds the door
  { at: CUT.office, carried: 'camera', keys: [
    { t: CUT.office, p: [-1.3, 0.75, 6.2], l: [0.9, 1.4, 0.4], f: 58, ap: 9 }, { t: W.twenty + 0.1, p: [-0.6, 1.2, 8.2], l: [2.2, 1.9, 1.5], f: 60, ap: 8 }, { t: W.paying, p: [-4.2, 4.3, 13.2], l: [5.4, 2.0, 4.2], f: 60, ap: 8 }, { t: W.paying + 0.35, p: [-3.9, 4.4, 13.4], l: [4.6, 2.5, 3.6], f: 60, ap: 8 }, { t: W.five - 0.1, p: [-0.4, 4.4, 14.2], l: [0, 5.6, 0], f: 56, ap: 8 }, { t: CUT.cloth, p: [-0.2, 4.5, 12.6], l: [0, 5.6, 0], f: 56, ap: 8 }] },
  // 17 CLOTH
  { at: CUT.cloth, carried: 'cast', keys: [
    { t: CUT.cloth, p: [0.3, 1.4, 5.7], l: [0.35, 1.6, 0], f: 56, ap: 10 }, { t: CUT.closer, p: [0.35, 1.42, 5.3], l: [0.35, 1.6, 0], f: 55, ap: 10 }] },
  // 18 CLOSER
  { at: CUT.closer, carried: 'cast', keys: [
    { t: CUT.closer, p: [-1.9, 1.5, 5.2], l: [-1.55, 1.75, 0.9], f: 54, ap: 11 }, { t: W.kept, p: [-1.8, 1.55, 4.3], l: [-1.6, 1.7, 0.9], f: 52, ap: 12 }, { t: DURATION, p: [-1.75, 1.6, 3.9], l: [-1.6, 1.72, 0.9], f: 50, ap: 12 }] },
];
void LON_CLIVE; void PAL_QUEEN;
export const CUTS = () => SHOTS.map((x) => x.at), CARRIED = SHOTS.map((x) => x.carried);
export const shotNo = (t: number) => { let n = 1; SHOTS.forEach((x, i) => { if (t >= x.at - 1e-6) n = i + 1; }); return n; };
export const shotStart = (t: number) => SHOTS[shotNo(t) - 1].at;
export const RIDES: [number, number, string][] = [[Math.round(SLAM * FPS), Math.round(1.2 * FPS), "the hook's scale reveal"], [Math.round((PLOP + 0.14) * FPS), Math.round((BREAK + 0.2) * FPS), 'rides out with Clive to show the money mountain']];
export const JOLTS: { t: number; k: number }[] = [{ t: SLAM, k: 0.075 }, { t: PLOP, k: 0.025 }, { t: BREAK, k: 0.03 }];
// monotone Hermite through a shot's keys: eases into every key, never overshoots
const herm = (ks: Key[], g: (k: Key) => number, t: number) => {
  const n = ks.length - 1; if (t <= ks[0].t) return g(ks[0]); if (t >= ks[n].t) return g(ks[n]);
  let i = 0; while (i < n - 1 && t > ks[i + 1].t) i++;
  const h = ks[i + 1].t - ks[i].t, u = (t - ks[i].t) / h, u2 = u * u, u3 = u2 * u;
  const d = (j: number) => { if (j <= 0 || j >= n) return 0; const a = (g(ks[j]) - g(ks[j - 1])) / (ks[j].t - ks[j - 1].t), b = (g(ks[j + 1]) - g(ks[j])) / (ks[j + 1].t - ks[j].t); return a * b <= 0 ? 0 : (2 * a * b) / (a + b); };
  return (2 * u3 - 3 * u2 + 1) * g(ks[i]) + (u3 - 2 * u2 + u) * d(i) * h + (-2 * u3 + 3 * u2) * g(ks[i + 1]) + (u3 - u2) * d(i + 1) * h;
};
export const camAt = (t: number) => {
  const ks = SHOTS[shotNo(t) - 1].keys, g = (f: (k: Key) => number) => herm(ks, f, t);
  const p: V3 = [g((k) => k.p[0]), g((k) => k.p[1]), g((k) => k.p[2])], l: V3 = [g((k) => k.l[0]), g((k) => k.l[1]), g((k) => k.l[2])];
  for (const j of JOLTS) { const a = t - j.t - F; if (a >= 0) { const q = j.k * Math.exp(-a * 9) * Math.sin(a * 62); p[1] += q; l[1] += q * 0.6; } }
  return { p, l, f: g((k) => k.f), r: g((k) => k.r ?? 0), ap: g((k) => k.ap), fd: g((k) => k.fd ?? Math.hypot(k.l[0] - k.p[0], k.l[1] - k.p[1], k.l[2] - k.p[2])) };
};
export const camPrev = (t: number) => {
  if (shotNo(t) === shotNo(t - F) && t >= F) return camAt(t - F);
  const a = camAt(t), b = camAt(t + F), m = (x: V3, y: V3): V3 => [2 * x[0] - y[0], 2 * x[1] - y[1], 2 * x[2] - y[2]]; return { ...a, p: m(a.p, b.p), l: m(a.l, b.l), f: 2 * a.f - b.f };
};

// things that move. at = its centre, down = centre to underside
export const MOVERS: { name: string; at: (t: number) => V3 | null; down: number; held?: (t: number) => boolean }[] = [
  { name: 'roast', at: (t) => (t < CUT.shop ? roastAt(t).p : null), down: 0.12 },
];
export const SUN: V3 = [-0.52, 0.5, 0.69];            // toward the sun: late afternoon, over the lens's left shoulder, so it reaches under the raised tent front
export const CANDLES: V3[] = [[-0.62, 1.42, -0.5], [-0.78, 1.36, -0.5], [-0.46, 1.36, -0.5]];   // flame centres of the candelabrum on the table (before its hop)
