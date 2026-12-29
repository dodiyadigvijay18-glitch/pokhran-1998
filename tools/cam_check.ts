// npx tsx tools/cam_check.ts  -> every frame where the lens, or a point 6 cm round it, is inside the set. The picture audit only tests the cast,
// so a crane passing through a wall is caught here and nowhere else. Reads solidAt from src/collide.ts.
import { camAt, FPS, DURATION, shotNo } from '../src/cues';
import { solidAt } from '../src/collide';
const R = 0.06, N = Math.round(DURATION * FPS), bad = new Map<string, number[]>();
for (let f = 0; f < N; f++) {
  const t = (f + 1e-3) / FPS, { p } = camAt(t);
  for (const [x, y, z] of [[0, 0, 0], [R, 0, 0], [-R, 0, 0], [0, R, 0], [0, -R, 0], [0, 0, R], [0, 0, -R]]) {
    const hit = solidAt(p[0] + x, p[1] + y, p[2] + z, t); if (hit) { const k = `S${shotNo(t)} lens inside ${hit}`, l = bad.get(k) ?? bad.set(k, []).get(k)!; if (l[l.length - 1] !== f) l.push(f); break; }
  }
}
for (const [k, l] of bad) console.log(`${k}: frames ${l[0]}-${l[l.length - 1]} (${l.length})`);
console.log(`${N} frames. ${bad.size ? bad.size + ' to fix' : 'CLEAN: the lens is never inside the set'}`);
if (bad.size) process.exitCode = 1;
