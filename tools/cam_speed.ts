// npx tsx tools/cam_speed.ts  -> how fast the picture moves in each shot, from the camera code alone (no render).
// Speed = how far five points at the look distance (centre and four corners) shift on screen per frame, in px at 1080 wide.
// Add `[first frame, last frame, 'who carries it']` rows to SPANS to check stretches of a long take.
// Guide (SKILL.md, section 8): the camera carries it 14-30, up to about 60 on a ride; the cast carries it 1-4; under 1 is a stopped camera.
// WHIP = over 60 px. Allowed for 15 frames at most, with motion blur on, and never while a face changes. Longer only when the lens follows a thing in
// flight or a hook's scale reveal: name it in RIDES in src/cues.ts ([first frame, last frame, why]).
import * as cues from '../src/cues';
import * as cast from '../src/cast';
const Q = cues as any, { camAt, FPS, DURATION } = Q;
// films name their cuts differently: CUTS(), CUTS_T(), CUT = { shot: time }, or only shotStart(t)
const CUTS = (): number[] => { const c = typeof Q.CUTS === 'function' ? Q.CUTS() : typeof Q.CUTS_T === 'function' ? Q.CUTS_T() : Q.CUTS ?? Q.CUT; if (c) return (Array.isArray(c) ? c : Object.values(c)) as number[];
  const out = [0]; if (Q.shotStart) for (let f = 1; f < DURATION * FPS; f++) { const s = Q.shotStart(f / FPS); if (s > out[out.length - 1] + 1e-6) out.push(s); } return out; };
const SPANS: [number, number, string][] = [];
type C = { p: number[]; l: number[]; f: number; r?: number; fd?: number };
const basis = (c: C) => { const f = [0, 1, 2].map((i) => c.l[i] - c.p[i]), L = Math.hypot(...f) || 1, n = f.map((v) => v / L), h = Math.hypot(n[0], n[2]) || 1e-6, r = [-n[2] / h, 0, n[0] / h], u = [r[1] * n[2] - r[2] * n[1], r[2] * n[0] - r[0] * n[2], r[0] * n[1] - r[1] * n[0]], R = c.r ?? 0;
  return { n, L, r: r.map((v, i) => v * Math.cos(R) + u[i] * Math.sin(R)), u: u.map((v, i) => v * Math.cos(R) - r[i] * Math.sin(R)), T: Math.tan((c.f * Math.PI) / 360) }; };
const dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const speed = (a: C, b: C) => { const A = basis(a), B = basis(b), dist = Math.max(0.2, a.fd ?? A.L); let s = 0;
  for (const [x, y] of [[0, 0], [-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]]) {
    const p = [0, 1, 2].map((i) => a.p[i] + dist * (A.n[i] + A.r[i] * x * A.T * 0.5625 + A.u[i] * y * A.T)), d = p.map((v, i) => v - b.p[i]), z = Math.max(0.05, dot(d, B.n));
    s += Math.hypot((dot(d, B.r) / z / (B.T * 0.5625) - x) * 540, (dot(d, B.u) / z / B.T - y) * 960) / 5; }
  return s; };
const med = (v: number[]) => [...v].sort((p, q) => p - q)[Math.floor(v.length / 2)] ?? 0, N = Math.round(DURATION * FPS), cuts = CUTS().map((c) => Math.ceil(c * FPS - 1e-6));
const row = (a: number, b: number) => { const v: number[] = []; for (let f = a; f < b - 1; f++) v.push(speed(camAt((f + 1e-3) / FPS), camAt((f + 1 + 1e-3) / FPS))); return { m: med(v), x: Math.max(...v) }; };
const shots = cuts.map((a, i) => ({ i: i + 1, a, b: cuts[i + 1] ?? N, ...row(a, cuts[i + 1] ?? N) }));
for (const s of shots) console.log(`S${String(s.i).padStart(2, '0')}  ${String(s.a).padStart(5)}-${String(s.b).padEnd(5)} typical ${s.m.toFixed(1).padStart(6)}  top ${s.x.toFixed(0).padStart(5)}  ${s.m < 1 ? 'STOPPED: is someone acting through it?' : s.m < 4 ? 'cast carries it' : s.m < 14 ? 'between' : 'camera carries it'}`);
for (const [a, b, who] of SPANS) { const r = row(a, b); console.log(`${a}-${b} ${who}: typical ${r.m.toFixed(1)}, top ${r.x.toFixed(0)}`); }
console.log('slowest three: ' + [...shots].sort((p, q) => p.m - q.m).slice(0, 3).map((s) => 'S' + s.i).join(', ') + '  (the climax must not be one of them unless the cast acts through it)');
const carried: string[] = Q.CARRIED ?? [], RIDES: [number, number, string][] = Q.RIDES ?? []; let bad = 0;
const flag = (m: string) => { bad++; console.log('FIX  ' + m); };
shots.forEach((s, i) => {
  if (carried[i] === 'cast' && s.m > 14) flag(`S${s.i} is carried by the cast but the camera runs at ${s.m.toFixed(0)} px`);
  if (carried[i] === 'camera' && s.m < 1 && s.x < 14) flag(`S${s.i} is carried by the camera but the camera stands still`);
  if (carried[i] === 'deadpan' && s.b - s.a > 30) flag(`S${s.i} is a deadpan hold of ${((s.b - s.a) / FPS).toFixed(1)} s; 1 s is the limit`);
  const v = (f: number) => (f < s.b - 1 ? speed(camAt((f + 1e-3) / FPS), camAt((f + 1 + 1e-3) / FPS)) : 0);
  for (let f = s.a; f < s.b; f++) if (v(f) > 60) {
    const a = f; while (f < s.b && v(f) > 60) f++; const ride = RIDES.find(([x, y]) => a <= y && f - 1 >= x);
    console.log(`whip S${s.i} frames ${a}-${f - 1} (${f - a})${ride ? ', ride: ' + ride[2] : ''}`);
    if (f - a > 15 && !ride) flag(`S${s.i} whips for ${f - a} frames, 15 is the limit`);
    const face = (k: number) => new Map(((cast as any).castAt(k / FPS, camAt(k / FPS).p) as any[]).map((x) => [x.id, x.spec.eyes + '/' + x.spec.mouth]));
    for (let k = Math.max(a, s.a + 1); k < f; k++) { const A = face(k - 1), B = face(k); for (const [id, x] of B) if (A.has(id) && A.get(id) !== x) flag(`${id} changes face on frame ${k}, inside a whip: nobody will see it`); }
  }
});
console.log(bad ? `${bad} to fix` : 'camera speeds fit the plan'); if (bad) process.exitCode = 1;
