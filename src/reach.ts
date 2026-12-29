// REACH KIT (2026-12-17): the helpers behind physical acting. Rules: REACTIONS.md. Worked example: grenadeScene.ts.
//  mv / mv2 / at      keyed channels that ease and hold with no overshoot; `at` swaps a value on one frame (faces, hand poses)
//  headToCanvas       a point painted on the head, after the body's and head's own moves -> card pixels
//  toWorld / toCard   card pixels <-> world, so one man's hand can stay on another man's helmet, a rail or a prop on every frame
//  steps              stepping or running seen from the front: the knee comes up, the foot leaves the ground
//  arc                a throw or a fall under real gravity
import { CharSpec, FEET, PX } from './draw';
import type { Actor } from './cast';
type V3 = [number, number, number];
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a: number, b: number, u: number) => a + (b - a) * u;

// a channel: from v0, at each [time, value, duration, ease] it moves to the value. No overshoot: 'o' eases out, 's' in and out, 'i' in (falls)
type Mv = [number, number, number, ('o' | 's' | 'i')?];
const E = { o: (u: number) => 1 - (1 - u) ** 3, s: (u: number) => u * u * (3 - 2 * u), i: (u: number) => u * u };
export const mv = (t: number, v0: number, list: Mv[]) => { let v = v0; for (const [a, b, d, e] of list) if (t > a) v = lerp(v, b, E[e ?? 'o'](clamp((t - a) / d))); return v; };
export const mv2 = (t: number, v0: [number, number], list: [number, [number, number], number, ('o' | 's' | 'i')?][]): [number, number] =>
  [mv(t, v0[0], list.map(([a, b, d, e]) => [a, b[0], d, e])), mv(t, v0[1], list.map(([a, b, d, e]) => [a, b[1], d, e]))];
export const at = <X,>(t: number, list: [number, X][]): X => { let c = list[0][1]; for (const [a, x] of list) if (t >= a - 1e-4) c = x; return c; };

// ---------- card <-> world ----------
export const bodyPt = (s: CharSpec, x: number, y: number): [number, number] => { const l = s.lean ?? 0, q = s.sq ?? 0, X = (x - 128) * (1 - q * 0.5), Y = (y - 300) * (1 + q); return [128 + (s.bodyX ?? 0) + X * Math.cos(l) - Y * Math.sin(l), 300 + (s.bodyY ?? 0) + X * Math.sin(l) + Y * Math.cos(l)]; };
// a point painted on the head (head space) -> canvas
export const headToCanvas = (s: CharSpec, x: number, y: number): [number, number] => { const r = s.headRot ?? 0, X = x - 128, Y = y - 190; return bodyPt(s, 128 + (s.headDX ?? 0) + X * Math.cos(r) - Y * Math.sin(r), 190 + (s.headDY ?? 0) + X * Math.sin(r) + Y * Math.cos(r)); };
export const toWorld = (a: Actor, cam: V3, [cx, cy]: [number, number], fwd = 0): V3 => {
  const yaw = Math.atan2(cam[0] - a.pos[0], cam[2] - a.pos[2]), r0 = (cx - 128) / PX, u0 = (FEET - cy) / PX, P = a.pivot ?? 1, ro = a.roll ?? 0;
  const r = r0 * Math.cos(ro) - (u0 - P) * Math.sin(ro), u = P + r0 * Math.sin(ro) + (u0 - P) * Math.cos(ro);
  return [a.pos[0] + Math.cos(yaw) * r + Math.sin(yaw) * fwd, a.pos[1] + u, a.pos[2] - Math.sin(yaw) * r + Math.cos(yaw) * fwd];
};
// where the line from the lens through a world point crosses this actor's card
export const toCard = (a: Actor, cam: V3, w: V3): [number, number] => {
  const yaw = Math.atan2(cam[0] - a.pos[0], cam[2] - a.pos[2]), n: V3 = [Math.sin(yaw), 0, Math.cos(yaw)], d: V3 = [w[0] - cam[0], w[1] - cam[1], w[2] - cam[2]];
  const k = ((a.pos[0] - cam[0]) * n[0] + (a.pos[2] - cam[2]) * n[2]) / (d[0] * n[0] + d[2] * n[2]), p: V3 = [cam[0] + d[0] * k, cam[1] + d[1] * k, cam[2] + d[2] * k];
  const r = (p[0] - a.pos[0]) * Math.cos(yaw) - (p[2] - a.pos[2]) * Math.sin(yaw), u = p[1] - a.pos[1], P = a.pivot ?? 1, ro = a.roll ?? 0;
  return [128 + (r * Math.cos(ro) + (u - P) * Math.sin(ro)) * PX, FEET - (P - r * Math.sin(ro) + (u - P) * Math.cos(ro)) * PX];
};
// stepping in place or running, seen from the front: the knee comes up and out, the foot leaves the boards
export const steps = (ph: number, lift: number, dy = 0): CharSpec['legP'] => {
  const one = (hx: number, side: number, p: number): [number, number, number, number] => { const u = Math.max(0, Math.sin(p)) * lift; return [hx + side * (10 + u * 0.45), 364 + dy * 0.5 - u * 0.75, hx + side * 6, 428 - u]; };
  return { L: one(112, -1, ph), R: one(144, 1, ph + Math.PI) };
};

const G9 = 9.81;
// a thrown thing from a to b in `span` seconds under real gravity; u is 0-1. A fall of h metres from rest needs sqrt(2h / 9.81) s
export const arc = (a: V3, b: V3, u: number, span: number): V3 => { const s = u * span, vy = (b[1] - a[1] + 0.5 * G9 * span * span) / span; return [lerp(a[0], b[0], u), a[1] + vy * s - 0.5 * G9 * s * s, lerp(a[2], b[2], u)]; };
