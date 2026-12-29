// npx tsx tools/overlap_check.ts  -> every frame, in numbers: feet with no floor under them, bodies inside solids, props that sink, float or pass through things.
// Reads solidAt / groundAt from src/collide.ts and MOVERS from src/cues.ts. It samples a thin body outline and knows nothing about arms or held props,
// so it never replaces the picture audit (audit.mjs). Run both.
import { castMotion } from '../src/motion';
import { camAt, DURATION, FPS, MOVERS } from '../src/cues';
import { groundAt, solidAt } from '../src/collide';
const bad = new Map<string, number[]>(), N = Math.round(DURATION * FPS);
const issue = (k: string, f: number) => { const l = bad.get(k) ?? bad.set(k, []).get(k)!; if (l[l.length - 1] !== f) l.push(f); };
const BODY: [number, number, number][] = [[0.03, 0.44, 0.12], [0.44, 1.16, 0.17], [1.16, 1.78, 0.19]];   // from, to, half width (m, at scale 1)
let poses = 0;
for (let f = 0; f < N; f++) {
  const t = f / FPS, cam = camAt(t).p;
  for (const a of castMotion(t, cam)) {   // the filtered motion the picture really shows
    poses++; const [x, y, z] = a.pos, s = a.s ?? 1, g = groundAt(x, z, t);
    if (!a.air && !a.seat && !a.lie && Math.abs(y - g) > 0.02) issue(`${a.id}: feet ${y > g ? 'above' : 'under'} the floor`, f);
    if (a.air && y < g - 0.02) issue(`${a.id}: jump goes under the floor`, f);
    if (a.lie) continue;   // lying down: the picture audit and your eyes
    const yaw = Math.atan2(cam[0] - x, cam[2] - z), dx = Math.cos(yaw), dz = -Math.sin(yaw);
    for (const [lo, hi, w] of BODY) for (let h = lo; h < hi; h += 0.08) for (const k of [-1, -0.5, 0, 0.5, 1]) {
      const hit = solidAt(x + k * w * s * dx, y + h * s, z + k * w * s * dz, t);
      if (hit && !(a.allow ?? []).includes(hit) && !(a.seat && hit === 'ground')) issue(`${a.id} inside ${hit}`, f);
    }
  }
  for (const m of MOVERS) {
    const p = m.at(t), q = m.at(t - 1 / FPS); if (!p) continue;
    const under = p[1] - m.down, g = groundAt(p[0], p[2], t), hit = solidAt(p[0], p[1], p[2], t);
    if (hit) issue(`${m.name} inside ${hit}`, f);
    if (under < g - 0.02) issue(`${m.name} sinks into the floor`, f);
    const still = q && Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 0.001;
    if (still && !m.held?.(t) && under > g + 0.03 && !solidAt(p[0], under - 0.03, p[2], t)) issue(`${m.name} floats`, f);
  }
}
for (const [k, l] of bad) console.log(`${k}: frames ${l[0]}-${l[l.length - 1]} (${l.length})`);
console.log(`${N} frames, ${poses} poses, ${MOVERS.length} moving props. ${bad.size ? bad.size + ' to fix' : 'CLEAN'}`);
if (bad.size) process.exitCode = 1;
