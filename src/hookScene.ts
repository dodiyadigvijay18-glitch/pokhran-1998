// THE HOOK, one take. He slams an armchair onto his dining table, serves the emperor onto it like a waiter, then hauls off a mountain of tax money.
// All actors are raw: every ease, hold and closed-eye change is written here. Rules: references/reactions/REACTIONS.md, faces/FACES.md.
import { CharSpec, PX } from './draw';
import { mv, mv2, at, steps, toCard } from './reach';
import { CLEAR, FACE, FaceName, climb, gazeAt, hatPop } from './faces';
import { CLIVE, SHAH, VIZIER, PAGE, OFFICER, SEPOYS } from './chars';
import { T, F, V3, SLAM, SCOOP, PLOP, LET_GO, ROPE_GRAB, BREAK, LANDED, PEAK, SIT_UP, SHAH0, CLIVE0, STEP_IN, chairAt, shahAt, cliveAt, hitchZ, CART, clamp, lerp } from './cues';
import type { Actor } from './cast';
type P = Partial<CharSpec>;
const mix = (a: [number, number], b: [number, number], u: number): [number, number] => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const faceAt = (t: number, l: [number, P | FaceName][]): P => { const f = at<P | FaceName>(t, l); return { ...CLEAR, ...(typeof f === 'string' ? (FACE[f] as P) : f) }; };
const SHUT: P = { eyes: 'line', brow: 0.15, mouth: 'line' };

// distance walked drives the legs, so feet never skate
const gait = (f: (t: number) => V3, t: number) => { let d = 0; const n = Math.round(t / F); for (let i = 1; i <= n; i++) { const a = f((i - 1) * F), b = f(i * F); d += Math.hypot(b[0] - a[0], b[2] - a[2]); } const q = f(t), o = f(Math.max(0, t - F)); return { d, v: Math.hypot(q[0] - o[0], q[2] - o[2]) / F, dx: q[0] - o[0] }; };

// ---------- Clive ----------
const clive = (t: number, cam: V3): Actor => {
  const p = cliveAt(t), g = gait(cliveAt, t), walk = clamp(g.v / 1.2), haul = t >= ROPE_GRAB + 0.1, sw = Math.sin((g.d / 0.46) * Math.PI) * walk;
  const HEAVE = ROPE_GRAB + 0.14;
  const face = faceAt(t, [
    [0, { ...FACE.squeeze, skin: undefined }], [SLAM + F, { eyes: 'shut', brow: 0.5, mouth: 'bare', gape: 0.5 }], [1.23, SHUT], [1.23 + 2 * F, 'smugUp'],
    [SCOOP - 5 * F, { eyes: 'lid', lid: 0.35, lidT: 0.4, brow: 0.45, mouth: 'bare', gape: 0.25 }], [SCOOP + 5 * F, SHUT], [SCOOP + 7 * F, { eyes: 'lid', lid: 0.6, lidT: -0.1, browL: -0.3, browR: -0.35, browUpL: 9, browUpR: 9, mouth: 'smile' }],
    [PLOP + 3 * F, { eyes: 'arc', brow: -0.2, mouth: 'grin' }], [ROPE_GRAB - F, SHUT], [ROPE_GRAB + F, { eyes: 'lid', lid: 0.35, lidT: 0.4, brow: 0.4, mouth: 'line' }],
    [HEAVE, { ...FACE.squeeze, skin: 'red', skinK: 0.22 }], [BREAK - 3 * F, { eyes: 'shut', brow: 0.6, mouth: 'bare', gape: 0.75, skin: 'red', skinK: 0.34 }],
    [BREAK + 15 * F, { eyes: 'line', brow: 0, mouth: 'grin', skin: 'red', skinK: 0.15 }], [BREAK + 17 * F, { eyes: 'lid', lid: 0.45, lidT: 0.05, browL: 0.05, browR: -0.35, browUpR: 11, mouth: 'grin' }]]);
  const lean = mv(t, -0.06, [[0, -0.16, 0.13, 's'], [0.13, 0.13, 0.2, 'i'], [SLAM + F, 0.17, 0.07], [SLAM + 0.34, 0, 0.35, 's'], [1.24, 0.1, 0.12, 's'], [SCOOP - 0.3, 0, 0.12, 's'], [SCOOP - 0.22, -0.34, 0.16, 's'], [SCOOP, 0.12, 0.16], [SCOOP + 0.22, -0.1, 0.16, 's'], [PLOP - 0.16, -0.34, 0.08], [PLOP + 0.14, 0, 0.18, 's'],
    [PLOP + 0.3, 0.08, 0.12, 's'], [ROPE_GRAB - 0.12, 0.28, 0.1, 's'], [ROPE_GRAB + 0.05, -0.1, 0.1, 's'], [HEAVE, -0.5, 0.07], [HEAVE + 0.1, -0.34, 0.1, 's'], [BREAK - 0.1, -0.66, 0.14], [BREAK + 0.2, -0.52, 0.3, 's']]);
  const spec: CharSpec = { ...CLIVE, ...face, lean,
    bodyY: mv(t, 12, [[0, 20, 0.12, 's'], [0.13, 4, 0.1], [SLAM, 26, 0.07], [SLAM + 0.3, 0, 0.3, 's'], [SCOOP - 0.24, 40, 0.18, 's'], [SCOOP, 0, 0.14], [LET_GO, 10, 0.08], [PLOP + 0.14, 0, 0.16, 's'], [ROPE_GRAB - 0.14, 44, 0.12, 's'], [ROPE_GRAB + 0.03, 8, 0.1], [HEAVE, 26, 0.08], [BREAK - 0.1, 34, 0.1, 's'], [BREAK + 0.2, 22, 0.3, 's']]) + 3 * Math.abs(sw),
    bodyX: mv(t, 0, [[0.13, 6, 0.2, 'i'], [SLAM + 0.3, 0, 0.3, 's'], [SCOOP - 0.22, -8, 0.16, 's'], [SCOOP + 0.04, 4, 0.14], [LET_GO - 0.04, -12, 0.08], [PLOP + 0.14, 0, 0.16, 's'], [HEAVE, -14, 0.07], [HEAVE + 0.1, -8, 0.1, 's'], [BREAK - 0.1, -22, 0.14], [BREAK + 0.2, -16, 0.3, 's']]),
    sq: mv(t, -0.05, [[0.13, 0.04, 0.08], [SLAM + F, -0.1, 0.05], [SLAM + 5 * F, 0, 0.12, 's'], [SCOOP - 0.2, -0.08, 0.14, 's'], [SCOOP, 0.05, 0.08], [SCOOP + 0.12, 0, 0.12, 's'], [BREAK - 0.1, 0.05, 0.1], [BREAK + 0.2, 0, 0.2, 's']]),
    headRot: mv(t, 0.06, [[0.13, -0.08, 0.12], [SLAM, 0.12, 0.07], [1.24, -0.12, 0.12, 's'], [SCOOP - 0.22, -0.2, 0.14, 's'], [SCOOP + 0.18, 0.12, 0.14, 's'], [PLOP + 3 * F, 0.18, 0.14, 's'], [ROPE_GRAB - 0.1, 0.16, 0.1, 's'], [ROPE_GRAB + 0.04, 0.05, 0.1, 's'], [HEAVE, 0.3, 0.07], [BREAK - 0.1, 0.42, 0.12], [BREAK + 16 * F, 0.28, 0.14, 's']]),
    headDY: mv(t, 6, [[0.13, -2, 0.1], [SLAM, 10, 0.05], [SLAM + 0.25, 0, 0.2, 's'], [SCOOP - 0.2, 6, 0.14, 's'], [SCOOP + 0.16, -4, 0.14, 's']]),
    look: 0, gaze: t > 1.25 && t < SCOOP + 0.2 ? (t < SCOOP - 0.3 ? [0.75, 0.05] : [-0.8, -0.1]) : t > SCOOP + 0.2 && t < PLOP + 0.1 ? [-0.8, -0.5] : t > BREAK + 17 * F ? [-0.2, 0.05] : undefined,
    hauls: haul, legBend: 10 };
  // the wig jumps late on the two hits he causes, one hop
  const w1 = hatPop(t, SLAM + 2 * F, 22, 0.05), w2 = hatPop(t, BREAK + 2 * F, 18, -0.05); spec.hatDY = (w1.hatDY ?? 0) + (w2.hatDY ?? 0); spec.hatRot = t < BREAK ? 0.05 * 0 + (t < 1.2 ? (w1.hatRot ?? 0) : 0) : (w2.hatRot ?? 0);
  // legs: a wide brace for the lifts; a side walk between places; long driving steps on the rope
  const brace = (k: number, dy = 0): CharSpec['legP'] => ({ L: [lerp(112, 92, k), 366 + dy * 0.4, lerp(118, 88, k), 428], R: [lerp(144, 166, k), 366 + dy * 0.4, lerp(138, 168, k), 428] });
  if (t < 1.2) spec.legP = brace(mv(t, 1, [[0.95, 0.15, 0.25, 's']]), spec.bodyY);
  else if (t > SCOOP - 0.27 && t < PLOP + 0.24) { // one long step while he serves: the left foot goes, then the right follows; whichever is down stays where it is
    const q = clamp((t - SCOOP - 0.18) / (PLOP - SCOOP - 0.2)), sm = (x: number) => { const u = clamp(x); return u * u * (3 - 2 * u); }, W = STEP_IN * PX, sh = W * sm(q), l = sm(q * 1.9), r = sm(q * 1.9 - 0.9), up = (x: number) => 26 * 4 * x * (1 - x), B = brace(0.8, spec.bodyY)!;
    const fl = B.L[2] + sh - W * l, fr = B.R[2] + sh - W * r; spec.legP = { L: [(fl + 112) / 2 - 8, B.L[1] - up(l) * 0.6, fl, 428 - up(l)], R: [(fr + 144) / 2 + 8, B.R[1] - up(r) * 0.6, fr, 428 - up(r)] };
  }
  else if (haul) { // the feet push from behind him (screen-right), one planted while the other comes through
    const ph = (g.d / 0.5) * Math.PI, st = t < BREAK ? 0 : 1, f1 = st ? Math.cos(ph) : 0.2, f2 = -f1, l1 = st ? Math.max(0, Math.sin(ph)) : 0, l2 = st ? Math.max(0, -Math.sin(ph)) : 0, b = 26;
    spec.legP = { L: [104 + f1 * 20 + b * 0.4, 362 - l1 * 14, 118 + f1 * 40 + b, 428 - l1 * 20], R: [132 + f2 * 20 + b * 0.4, 362 - l2 * 14, 136 + f2 * 40 + b, 428 - l2 * 20] };
  } else if (walk > 0.05) { if (Math.abs(g.dx) > 0.02) { spec.legL = -0.07 * (1 - walk) + sw * 0.34; spec.legR = 0.07 * (1 - walk) - sw * 0.34; } else spec.legP = steps((g.d / 0.46) * Math.PI, 30 * walk); }
  const a: Actor = { id: 'clive', raw: true, pos: p, facing: 1, pivot: 0.05, spec };
  // ---- hands ----
  const ch = chairAt(t), rail = (sx: number): V3 => { const c = Math.cos(ch.r[1]), s = Math.sin(ch.r[1]), x = sx * 0.4, z = 0.34, y = 0.4 + x * Math.sin(ch.r[2]); return [ch.p[0] + x * c + z * s, ch.p[1] + y, ch.p[2] - x * s + z * c]; };
  const OFF = SLAM - 3 * F, onCh = 1 - mv(t, 0, [[OFF, 1, 0.12]]);                           // he lets go three frames before it lands
  let L = mv2(t, [60, 150], [[OFF, [112, 250], 0.12], [SLAM + 0.16, [58, 262], 0.3, 's'], [SCOOP - 0.3, [20, 250], 0.12, 's'], [PLOP + 0.02, [10, 170], 0.1], [PLOP + 0.24, [62, 262], 0.2, 's'], [ROPE_GRAB - 0.14, [84, 350], 0.12, 's'], [ROPE_GRAB + 0.02, [84, 262], 0.1]]);
  let R = mv2(t, [196, 150], [[OFF, [262, 206], 0.12], [SLAM + 0.2, [196, 262], 0.3, 's'], [SCOOP - 0.3, [176, 300], 0.14, 's'], [SCOOP + 0.14, [186, 268], 0.14, 's'], [PLOP + 0.04, [214, 214], 0.12], [PLOP + 0.28, [194, 262], 0.2, 's'], [ROPE_GRAB - 0.12, [150, 352], 0.12, 's'], [ROPE_GRAB + 0.04, [112, 236], 0.1]]);
  if (onCh > 0) { const k = onCh; L = mix(L, toCard(a, cam, rail(-1)), k); R = mix(R, toCard(a, cam, rail(1)), k); }
  // the palm under the emperor: it comes down to him, carries him, and lets him go over the chair
  const s = shahAt(t), palm = toCard(a, cam, [s[0] + 0.02, s[1] + SIT_UP - 0.04, s[2]]), kp = mv(t, 0, [[SCOOP - 0.2, 1, 0.18, 's'], [LET_GO, 0, 0.14]]);
  if (kp > 0) L = mix(L, palm, kp);
  if (haul) { const q = Math.cos(lean), n = Math.sin(lean), B = (x: number, y: number): [number, number] => [128 + (spec.bodyX ?? 0) + (x - 128) * q - (y - 300) * n, 300 + (spec.bodyY ?? 0) + (x - 128) * n + (y - 300) * q]; const k = clamp((t - ROPE_GRAB - 0.1) / 0.08); L = mix(L, B(86, 258), k); R = mix(R, B(112, 234), k); }
  spec.reachL = L; spec.reachR = R;
  spec.poseL = at(t, [[0, 'grip'], [OFF, 'spread'], [SLAM + 0.2, 'fist'], [SCOOP - 0.22, 'spread'], [LET_GO, 'open'], [PLOP + 0.3, 'fist'], [ROPE_GRAB - 0.04, 'grip']]); spec.poseR = at(t, [[0, 'grip'], [OFF, 'spread'], [SLAM + 0.24, 'fist'], [PLOP + 0.04, 'open'], [PLOP + 0.34, 'fist'], [ROPE_GRAB - 0.02, 'grip']]);
  if (onCh > 0.5) { spec.angL = -Math.PI / 2 - 0.2; spec.angR = -Math.PI / 2 + 0.2; } else if (kp > 0.5) spec.angL = -Math.PI / 2 - 0.5; else if (haul) { spec.angL = 2.4 + lean; spec.angR = 2.5 + lean; }
  return a;
};

// ---------- the emperor ----------
const shah = (t: number, cam: V3): Actor => {
  const p = shahAt(t), up = t >= SCOOP, sat = t >= PLOP, FL = SLAM + 4 * F, DIG = PLOP + 0.42, SEE = BREAK + 0.1;
  let face = faceAt(t, [
    [0, { ...FACE.calm, browL: -0.1, browR: -0.1 }], [FL, SHUT], [FL + 2 * F, 'oh'], [1.23, SHUT], [1.23 + 2 * F, { eyes: 'lid', lid: 0.4, lidT: 0.25, browL: 0.35, browR: -0.25, browUpR: 11, mouth: 'frown', gape: 0.15 }],
    [SCOOP - F, SHUT], [SCOOP + F, { ...FACE.uneasy, sweat: undefined, gape: 0.45 }], [PLOP, { eyes: 'shut', brow: -0.3, mouth: 'bare', gape: 0.5 }], [PLOP + 5 * F, SHUT], [PLOP + 7 * F, { eyes: 'ring', pupil: 0.8, brow: -0.4, mouth: 'line' }],
    [DIG, SHUT], [DIG + 2 * F, { eyes: 'lid', lid: 0.62, lidT: -0.05, browL: -0.2, browR: -0.2, browUpL: 6, browUpR: 6, mouth: 'smirk' }], [SEE + 12 * F, { eyes: 'lid', lid: 0.4, lidT: 0.1, browL: 0.2, browR: -0.25, browUpR: 9, mouth: 'line' }]]);
  const cl = climb(t, PEAK, [['doubt', 0.14], ['oh', 0.13], ['uneasy', 0.13], ['squeeze', 0.1], ['panic', 0]]); if (cl) face = cl;
  const peak = t >= PEAK;
  const spec: CharSpec = { ...SHAH, ...face, seated: mv(t, 0, [[SCOOP + F, 1, 0.14, 's']]),
    bodyY: mv(t, 0, [[FL, 8, 0.06], [FL + 5 * F, 0, 0.14, 's'], [SCOOP - 0.06, 6, 0.06], [SCOOP, 0, 0.08], [PLOP, 10, 0.04], [PLOP + 3 * F, 0, 0.14, 's'], [PEAK - 3 * F, 8, 0.1, 's'], [PEAK, -8, 0.08]]),
    sq: mv(t, 0, [[FL, -0.08, 0.05], [FL + 4 * F, 0, 0.12], [SCOOP, 0.1, 0.06], [SCOOP + 6 * F, 0, 0.14, 's'], [PLOP, -0.15, 0.04], [PLOP + 3 * F, 0, 0.12, 's']]),
    lean: mv(t, 0, [[FL, 0.1, 0.08], [FL + 8 * F, 0, 0.2, 's'], [SCOOP, 0.16, 0.12], [SCOOP + 0.25, -0.12, 0.16, 's'], [PLOP, 0.06, 0.06], [PLOP + 6 * F, 0, 0.16, 's'], [PEAK, 0.07, 0.1]]),
    headRot: mv(t, -0.04, [[FL, 0.16, 0.07], [FL + 10 * F, -0.06, 0.2, 's'], [1.25, 0.12, 0.12], [SCOOP, -0.2, 0.08], [SCOOP + 0.25, 0.14, 0.14, 's'], [PLOP, -0.12, 0.05], [PLOP + 6 * F, 0.08, 0.14, 's'], [DIG + F, -0.1, 0.14], [SEE + 12 * F, 0.1, 0.14], [PEAK - 0.64, 0.02, 0.12], [PEAK - 0.44, 0.12, 0.1], [PEAK - 0.27, -0.06, 0.1], [PEAK - 0.1, 0.02, 0.08], [PEAK, -0.14, 0.08]]),
    headDY: mv(t, 0, [[FL, 10, 0.05], [FL + 4 * F, 0, 0.12, 's'], [SCOOP, 10, 0.05], [SCOOP + 5 * F, 0, 0.12, 's'], [PLOP, 16, 0.04], [PLOP + 4 * F, 0, 0.14, 's'], [DIG + F, -6, 0.14], [PEAK - 0.12, 8, 0.1, 's'], [PEAK, -5, 0.07]]),
    skirtSw: mv(t, 0, [[SCOOP + 2 * F, 16, 0.12], [SCOOP + 0.3, -12, 0.16, 's'], [PLOP + F, 0, 0.14, 's']]),
    legBend: 8 };
  // turban and plume: they follow late, one hop, and the plume ends up crooked after he is dropped. At the peak the turban jumps and the plume stands on end
  const h1 = hatPop(t, FL + 2 * F, 12, 0), h2 = hatPop(t, PLOP + 2 * F, 26, 0.13), h3 = hatPop(t, PEAK + F, 22, 0.06);
  spec.hatDY = (h1.hatDY ?? 0) + mv(t, 0, [[PLOP, 8, 0.04], [PLOP + 2 * F, 0, 0.05]]) + (h2.hatDY ?? 0) + (h3.hatDY ?? 0); spec.hatRot = (h2.hatRot ?? 0) + (h3.hatRot ?? 0);
  spec.plume = mv(t, 0, [[FL + 3 * F, 0.3, 0.1], [FL + 8 * F, 0, 0.2, 's'], [SCOOP + 3 * F, -0.4, 0.1], [SCOOP + 0.3, 0.5, 0.16, 's'], [PLOP + 3 * F, -0.6, 0.1], [PLOP + 9 * F, 0.35, 0.2, 's'], [PEAK + F, -0.25, 0.08]]);
  const a: Actor = { id: 'shah', raw: true, pos: p, facing: 1, pivot: 0.5, spec, air: up && !sat, seat: sat, allow: ['chairBack'], roll: mv(t, 0, [[SCOOP, -0.1, 0.12], [SCOOP + 0.22, 0.12, 0.16, 's'], [LET_GO, 0, 0.12, 's']]) };
  spec.reachL = mv2(t, [60, 264], [[FL + F, [42, 214], 0.08], [FL + 10 * F, [64, 262], 0.22, 's'], [SCOOP + F, [14, 168], 0.1], [PLOP + 2 * F, [46, 168], 0.07], [PLOP + 9 * F, [70, 306], 0.18, 's'], [PEAK - 0.2, [72, 292], 0.12, 's'], [PEAK, [26, 176], 0.1]]);
  spec.reachR = mv2(t, [196, 264], [[FL + 2 * F, [214, 214], 0.08], [FL + 11 * F, [192, 262], 0.22, 's'], [SCOOP + 2 * F, [242, 160], 0.1], [PLOP + 3 * F, [210, 166], 0.07], [PLOP + 11 * F, [186, 306], 0.18, 's'], [PEAK - 0.18, [184, 292], 0.12, 's'], [PEAK + F, [230, 172], 0.1]]);
  spec.poseL = at(t, [[0, 'open'], [FL, 'spread'], [FL + 10 * F, 'open'], [SCOOP, 'spread'], [PLOP + 12 * F, 'grip'], [PEAK, 'spread']]); spec.poseR = at(t, [[0, 'open'], [FL, 'spread'], [FL + 11 * F, 'open'], [SCOOP, 'spread'], [PLOP + 14 * F, 'grip'], [PEAK + F, 'spread']]);
  // what he is looking at: the chair, Clive, the floor going away, and then his money
  const heap: V3 = [CART.x - 0.6, 3.2, hitchZ(t) - 2], tgt: V3 | null = t < 1.2 ? [0.35, 1.4, -0.3] : t < SCOOP ? [CLIVE0[0] + 3.0, 1.5, 1] : t < PLOP ? [p[0] + 0.1, 0.1, p[2] + 0.4] : t > SEE + 12 * F ? heap : null;
  if (tgt && face.eyes !== 'line' && face.eyes !== 'shut') Object.assign(spec, gazeAt(a, cam, tgt));
  void peak; void LANDED; void SHAH0; return a;
};

// ---------- the people who have to watch ----------
// each flinches at the slam, gapes when the emperor goes up, and jumps when he lands, a few frames apart, and is dead still in between
const bystander = (t: number, cam: V3, id: string, base: CharSpec, pos: V3, d: number, calm: boolean, after: P): Actor => {
  const A = SLAM + d * F, B = SCOOP + d * F, C = PLOP + (d - 1) * F, E = BREAK + (d + 4) * F;
  const face = faceAt(t, calm ? [[0, 'calm'], [A, SHUT], [A + 3 * F, 'calm']] : [[0, 'calm'], [A, SHUT], [A + 2 * F, 'oh'], [1.23 + d * F, SHUT], [1.23 + (d + 2) * F, 'doubt'], [B, SHUT], [B + 2 * F, 'oh'], [C, { eyes: 'shut', brow: -0.2, mouth: 'bare', gape: 0.3 }], [C + 5 * F, { ...FACE.uneasy, sweat: undefined }], [E, after]]);
  const k = calm ? 0.45 : 1;
  const spec: CharSpec = { ...base, ...face,
    bodyY: mv(t, 0, [[A, 10 * k, 0.06], [A + 5 * F, 0, 0.14, 's'], [C, 7 * k, 0.05], [C + 4 * F, 0, 0.12, 's']]), lean: mv(t, 0, [[A, 0.1 * k, 0.08], [A + 9 * F, 0, 0.2, 's'], [B, 0.07 * k, 0.1], [C + 8 * F, 0, 0.2, 's']]),
    headRot: mv(t, 0, [[A, 0.14 * k, 0.07], [A + 9 * F, -0.04 * k, 0.16, 's'], [B, -0.12 * k, 0.1], [C, 0.1 * k, 0.06], [C + 8 * F, 0, 0.16, 's'], [E, 0.1 * k, 0.12]]), headDY: mv(t, 0, [[A, 9 * k, 0.05], [A + 4 * F, 0, 0.12, 's'], [C, 6 * k, 0.05], [C + 4 * F, 0, 0.12, 's']]),
    ...(calm ? { armL: 0.25, armR: 0.25 } : { reachL: mv2(t, [58, 262], [[A + F, [44, 220], 0.08], [A + 10 * F, [60, 262], 0.2, 's'], [B + F, [56, 200], 0.1], [C + 14 * F, [60, 262], 0.22, 's']]), reachR: mv2(t, [198, 262], [[A + 2 * F, [212, 218], 0.08], [A + 11 * F, [196, 262], 0.2, 's'], [B + 2 * F, [204, 196], 0.1], [C + 16 * F, [196, 262], 0.22, 's']]), poseL: at<CharSpec['poseL']>(t, [[0, 'open'], [A, 'spread'], [A + 10 * F, 'open'], [B, 'spread'], [C + 14 * F, 'open']]), poseR: at<CharSpec['poseR']>(t, [[0, 'open'], [A, 'spread'], [A + 11 * F, 'open'], [B, 'spread'], [C + 16 * F, 'open']]) }) };
  const hp = hatPop(t, A + 2 * F, 14 * k, 0); spec.hatDY = hp.hatDY ?? 0;
  const a: Actor = { id, raw: true, pos, facing: 1, pivot: 0.05, spec };
  if (!['line', 'shut'].includes(spec.eyes)) Object.assign(spec, gazeAt(a, cam, t < 1.2 ? [0.35, 1.4, -0.3] : t < E ? [shahAt(t)[0], shahAt(t)[1] + 1.4, shahAt(t)[2]] : [CART.x, 3.5, hitchZ(t) - 2]));
  return a;
};
const SEP_AT: V3[] = [[-4.5, 0, -2.2], [-5.5, 0, -2.3], [-6.5, 0, -2.4], [-4.9, 0, -3.7], [-5.9, 0, -3.8], [-6.9, 0, -3.9]];

export function hookCast(t: number, cam: V3): Actor[] {
  const out: Actor[] = [clive(t, cam), shah(t, cam)];
  out.push(bystander(t, cam, 'officer', OFFICER, [-2.25, 0, -0.75], 3, true, 'calm' as unknown as P));
  out.push(bystander(t, cam, 'vizier', VIZIER, [-1.5, 0, -1.45], 5, false, { eyes: 'ring', pupil: 0.6, brow: -0.6, mouth: 'frown', gape: 0.3 }));
  out.push(bystander(t, cam, 'page', PAGE, [2.62, 0, 0.35], 7, false, { eyes: 'ring', pupil: 0.8, brow: -0.4, mouth: 'gape', gape: 0.3, mouthW: 0.55 }));
  SEP_AT.forEach((p, i) => out.push({ id: 'sepoy' + i, raw: true, pos: p, facing: 1, spec: { ...SEPOYS[i % 3], ...FACE.calm, armL: 0.12, armR: 0.12, ...(t > SLAM + (4 + (i % 3)) * F && t < SLAM + (7 + (i % 3)) * F ? { eyes: 'line' } : {}) } as CharSpec }));
  return out;
}
void T;
