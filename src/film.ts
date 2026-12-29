// SHOTS 2-18: who does what. Quiet beats go through the motion filter; hits and throws are raw and written out. Times come from W (James's words).
import type { CharSpec } from './draw';
import type { Actor } from './cast';
import { V3, F, shotNo, clamp, lerp, SHAH1, CUT, W } from './cues';
import { act, squash } from './acting';
import { CLEAR, FACE, FaceName, gazeAt, hatPop, touch } from './faces';
import { mv, mv2, at, steps, toCard, arc } from './reach';
import { CLIVE, CLIVE57, SHOPCLIVE, SHAH, VIZIER, PAGE, OFFICER, SEPOYS, QUEEN, MERCHANT, PARTNER, THIRD, RIVAL, EMPERORS, NAWAB, JAFAR_S, SPY, WEAVER_S, CLERK_S, LADY, PAYERS } from './chars';
import { ZB, LON_CLIVE, LON_WIFE, QUEUE, PAL_QUEEN, PAL_KNEEL, RIVALS, DOOR_SLAM, DUR, DUR_MEN, BOWS, reign, STAGE_AT, GUN_AT, BANK_MEN, NAWAB1, WEAVER, CLERK, JAFAR, CHAIR_B, SPY1, SIRAJ_B, FIRE } from './layout';
import { sm, charterHand, charterEnd, DP0, TOSS, durbarPaper, FLY, THROW, spyX, notePos, TENT_CLIVE, TENT_OFF, CR_TOSS, CR_FLY, CR_UP, CR_ON, crownAt, LEDGER_AT, BOOK, ledgerAt, SIGN_CLIVE, GRANT, PEN0, penAt, BAG_GIVE, BAG_BACK, bagAt, CL_CLIVE, receiptHand } from './handoff';
type P = Partial<CharSpec>; type XY = [number, number]; type M = [number, XY, number, ('o' | 's' | 'i')?];
const f = (n: FaceName, o: P = {}): P => ({ ...CLEAR, ...(FACE[n] as P), ...o });
const SHUT: P = { ...CLEAR, eyes: 'line', brow: 0.15, mouth: 'line' }, GLAD: P = { ...CLEAR, eyes: 'arc', brow: -0.2, mouth: 'grin' }, GREED: P = { ...CLEAR, eyes: 'sparkle', brow: -0.35, mouth: 'grin', blush: true };
const SAD = f('dread', { skin: undefined, sweat: false });
const mk = (id: string, base: CharSpec, pos: V3, o: P, x: Partial<Actor> = {}): Actor => ({ id, spec: { ...base, ...o } as CharSpec, pos, facing: 1, pivot: 0.05, ...x });
const mix = (a: XY, b: XY, u: number): XY => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
// a hand that stays on a point in the world: worked out after the filter, so it never trails. k = how much of it (0 = the resting place)
const hold = (side: 'L' | 'R') => (a: Actor, cam: V3, p: () => V3, k = 1, rest: XY = side === 'L' ? [60, 262] : [196, 262], pose: CharSpec['poseL'] = 'grip'): void => {
  if (k <= 0.001) return; const was = a.post; a.post = (s) => { const q = mix(rest, toCard({ ...a, spec: s }, cam, p()), k), o = was?.(s) ?? {}; return side === 'L' ? { ...o, reachL: q, poseL: pose } : { ...o, reachR: q, poseR: pose }; };
};
const holdL = hold('L'), holdR = hold('R');
const NOGAZE = ['line', 'shut', 'arc', 'sparkle'];
const look = (a: Actor, cam: V3, w: V3): void => { const was = a.post; a.post = (s) => ({ ...(was?.(s) ?? {}), ...(NOGAZE.includes(s.eyes) ? {} : gazeAt({ ...a, spec: s }, cam, w)) }); };
const KNEEL: P = { legP: { L: [78, 380, 88, 428], R: [178, 380, 168, 428] } };
// a century passes: beards and brows go white
const aged = (s: CharSpec, k: number): CharSpec => { const c = ['#C8642A', '#B98A62', '#CDBFAE', '#ECE8E0', '#F6F4EE'][Math.min(4, k)]; return { ...s, ...(s.courtBeard ? { courtBeard: c } : {}), ...(s.stache && k > 1 ? { stacheCol: c } : {}), browInk: k > 2 ? '#B9B2A6' : s.browInk }; };
const OLD = [aged(MERCHANT, 4), aged(PARTNER, 4)];

// 2 -------------------------------------------------------------------------------------------------
const shop = (t: number, cam: V3): Actor[] => {
  const D = W.shop + 0.14;
  const a = mk('clive', SHOPCLIVE, LON_CLIVE, { ...at<P>(t, [[0, f('calm', { browL: -0.15, browR: -0.15, lid: 0.55 })], [W.king - 0.5, f('smugUp')], [W.king, { ...CLEAR, eyes: 'line', brow: -0.25, mouth: 'smirk' }], [D, GLAD]]),
    headRot: mv(t, -0.06, [[W.king - 0.5, 0.1, 0.14], [W.king, -0.12, 0.14], [D, 0.14, 0.12]]), headDY: mv(t, 0, [[W.king, -6, 0.2, 's'], [D, 2, 0.1]]), lean: mv(t, 0, [[W.king, -0.05, 0.2, 's'], [D, 0.08, 0.12]]),
    reachL: mv2(t, [62, 250], [[D - 0.06, [76, 244], 0.12]]), reachR: mv2(t, [186, 226], [[D - 0.08, [224, 150], 0.14]]), poseL: t < D ? 'fist' : 'open', poseR: t < D ? 'fist' : 'grip', propR: t < D - 0.04 ? undefined : 'sack', hatDY: hatPop(t, D + 0.06, 12, 0).hatDY });
  const l = mk('lady', LADY, LON_WIFE, { ...at<P>(t, [[0, f('calm')], [D + 0.1, f('hope')]]), headRot: -0.1, reachL: [44, 226], poseL: 'open', armR: 0.2 });
  look(l, cam, [LON_CLIVE[0], 1.5, LON_CLIVE[2]]); return [a, l];
};
// 3 -------------------------------------------------------------------------------------------------
const queen = (t: number, cam: V3): Actor[] => {
  const GIVE = W.gave - 0.12, GOT = W.one + 0.02;
  const q = mk('queen', QUEEN, PAL_QUEEN, { ...at<P>(t, [[0, f('calm', { browL: -0.1, browR: -0.1 })], [W.queen, f('smugUp')], [W.merchants, f('calm', { lid: 0.6, browL: -0.25, browR: -0.25, mouth: 'smirk' })]]),
    headRot: mv(t, 0, [[W.queen, -0.1, 0.14], [W.merchants, 0.1, 0.16]]), headDY: mv(t, 0, [[W.queen, -5, 0.16]]), lean: mv(t, 0, [[GIVE, -0.05, 0.16, 's']]), reachR: [196, 262], poseR: 'open' }, { air: true });
  holdL(q, cam, () => charterHand(t)); look(q, cam, [-0.7, 1.0, -0.6]);
  const men = [MERCHANT, PARTNER, THIRD].map((s, i) => {
    const d = i * 3 * F, G = GOT + i * 4 * F;
    const a = mk('man' + i, s, PAL_KNEEL[i], { ...KNEEL, ...at<P>(t, [[0, f('calm', { lid: 0.7, browL: -0.3, browR: -0.3 })], [W.some - 0.06 + d, f('hope')], [G, i === 0 ? GREED : f('oh')], [W.paper + 0.1 + d, GLAD]]),
      headRot: mv(t, 0.12 * (i === 1 ? -1 : 1), [[W.some + d, i === 1 ? -0.16 : 0.1, 0.14], [G, i === 1 ? -0.1 : -0.14, 0.12]]), headDY: mv(t, 10, [[W.some, -4, 0.14, 's']]), bodyY: mv(t, 72, [[G, 62, 0.1]]), lean: mv(t, 0.08, [[W.some, 0, 0.2, 's']]),
      reachL: mv2(t, [92, 246], [[G, [64, 190], 0.12]]), reachR: mv2(t, [156, 246], [[G + F, [196, 190], 0.12]]), poseL: i && t > G ? 'spread' : 'open', poseR: i && t > G ? 'spread' : 'open' });
    look(a, cam, t < G ? [PAL_QUEEN[0], 1.8, PAL_QUEEN[2]] : charterEnd);
    if (!i) { const k = mv(t, 0, [[W.one - 0.3, 1, 0.22, 's']]); holdL(a, cam, () => [charterEnd[0] - 0.2, charterEnd[1], charterEnd[2] + 0.02], k, [92, 246]); holdR(a, cam, () => [charterEnd[0] + 0.2, charterEnd[1], charterEnd[2] + 0.02], k, [156, 246]); }
    return a;
  });
  return [q, ...men];
};
// 4 -------------------------------------------------------------------------------------------------
const door = (t: number, cam: V3): Actor[] => {
  const S = DOOR_SLAM, out: Actor[] = [], go = (t - CUT.door) / (S - CUT.door); void cam;
  if (t < S - F) [MERCHANT, PARTNER].forEach((s, i) => { const x = 6.1 - i * 0.6 + go * 1.2; out.push(mk('in' + i, s, [x, 0, -0.75 + i * 0.5], { ...GLAD, legL: 0.3 * Math.sin(x * 7), legR: -0.3 * Math.sin(x * 7), headRot: 0.12 })); });
  RIVALS.forEach((p, i) => {
    const H = S + (i === 2 ? 5 : 1 + i) * F, run = sm((t - CUT.door + 0.2) / (H - CUT.door + 0.2)), x = p[0] - 1.15 * (1 - run), hp = hatPop(t, H + F, 30, i ? -0.12 : 0.14), mov = t < H, A = W.trade - 0.1 + i * 0.12;
    const face = at<P>(t, [[0, f('hope')], [H, { ...CLEAR, eyes: 'shut', brow: 0.3, mouth: 'bare', gape: 0.5 }], [H + 7 * F, SHUT], [H + 9 * F, SAD], [A - 2 * F, SHUT], [A, i === 1 ? f('fury', { steam: true }) : i === 2 ? f('doubt', { mouth: 'frown', gape: 0.5 }) : f('uneasy', { sweat: false, mouth: 'frown', gape: 0.4 })]]);
    out.push(mk('rival' + i, RIVAL[i], [x, 0, p[2]], { ...face, legL: mov ? 0.42 * Math.sin(x * 8 + i) : -0.07, legR: mov ? -0.42 * Math.sin(x * 8 + i) : 0.07, legBend: 14, look: 0.5,
      lean: mv(t, 0.2, [[H, -0.2, 0.06], [H + 0.22, 0, 0.26, 's'], [A, i === 1 ? 0.12 : i ? -0.05 : 0.05, 0.14]]), bodyX: mv(t, 0, [[H, 12, 0.04], [H + 2 * F, -14, 0.1], [H + 0.3, 0, 0.2, 's']]), bodyY: mv(t, 0, [[H, 20, 0.06], [H + 0.24, 0, 0.2, 's'], [A, i === 2 ? 26 : 0, 0.24, 's']]), sq: squash(t, H, 0.15),
      headRot: mv(t, 0.06, [[H, 0.2, 0.05], [H + 0.16, -0.14, 0.16, 's'], [A, [-0.14, 0.12, 0.2][i], 0.14]]), headDY: mv(t, 0, [[H, 10, 0.05], [H + 0.2, 0, 0.14, 's'], [A, i === 2 ? 8 : 0, 0.2]]),
      reachL: mv2(t, [50, 200], [[H, [36, 150], 0.06], [H + 0.3, [60, 262], 0.2, 's'], [A, i === 1 ? [40, 150] : [60, 264], 0.12]]), reachR: mv2(t, [226, 190], [[H + F, [226, 140], 0.06], [H + 0.34, [196, 262], 0.2, 's'], [A + 2 * F, i === 1 ? [218, 140] : [196, 264], 0.12]]),
      poseL: t < H + 0.3 ? 'spread' : i === 1 && t > A ? 'fist' : 'open', poseR: t < H + 0.34 ? 'spread' : i === 1 && t > A ? 'fist' : 'open', hatDY: hp.hatDY ?? 0, hatRot: hp.hatRot ?? 0 }, { raw: true }));
  });
  return out;
};
// 5 -------------------------------------------------------------------------------------------------
const durbar = (t: number, cam: V3): Actor[] => {
  const k = reign(t), out: Actor[] = [], S0: V3 = [DUR.seat[0], DUR.seat[1] - 0.39, DUR.seat[2]], last = k === 4 && t > W.wh0;
  const e = mk('emp' + k, EMPERORS[k], S0, { seated: 1, ...(k === 0 ? at<P>(t, [[0, f('doubt')], [W.paper2, f('smugUp')], [W.worth, SHUT], [W.nothing, f('calm', { lid: 0.65, browL: -0.2, browR: -0.2, mouth: 'smirk' })]]) : last ? f('smugUp') : [f('calm'), f('calm'), f('smugUp'), f('doubt', { mouth: 'line' }), f('calm', { lid: 0.6 })][k]),
    headRot: k === 0 ? mv(t, 0.08, [[W.paper2, -0.12, 0.14], [W.nothing, 0.14, 0.12]]) : [0, 0.1, -0.1, 0.08, last ? 0.14 : -0.08][k], lean: k === 0 ? mv(t, 0.04, [[W.nothing, -0.08, 0.1], [W.nothing + 0.4, 0, 0.3, 's']]) : 0,
    reachL: [70, 304], reachR: k === 4 ? mv2(t, [186, 304], [[W.wh0, [212, 186], 0.14], [W.wh0 + 0.18, [226, 200], 0.08], [W.wh0 + 0.28, [206, 182], 0.08]]) : [186, 304], poseL: 'open', poseR: last ? 'spread' : 'open' }, { seat: true, allow: ['platform', 'bolster'] });
  if (k === 0) { const r = t < TOSS ? 1 : 1 - sm((t - TOSS - 0.06) / 0.16); holdL(e, cam, () => { const p: V3 = t < TOSS ? durbarPaper(t).p : [1.3, 1.95, -0.3]; return [p[0] - 0.08, p[1] - 0.16, p[2]]; }, r, [70, 304], t < TOSS ? 'grip' : 'open'); look(e, cam, t < W.nothing ? DP0 : [0.2, 1.2, 0.4]); } else look(e, cam, [-0.8, 1.2, 0.2]);
  out.push(e);
  [MERCHANT, PARTNER].forEach((s, i) => {
    const d = i * 2 * F, bow = clamp(BOWS.reduce((v, b) => v + mv(t, 0, [[b - 0.04 + d, 1, 0.13, 's'], [b + 0.22 + d, 0, 0.17, 's']]), 0)), HIT = W.nothing + (3 + i * 3) * F;
    const a = mk('man' + i, aged(s, k), DUR_MEN[i], { ...at<P>(t, [[0, f('hope')], [HIT, SHUT], [HIT + 2 * F, f('oh')], [W.nothing + 0.45 + d, f('dread', { skin: undefined, sweat: i === 0 })], [BOWS[0] - 0.06 + d, f('calm', { lid: 0.75, browL: -0.3, browR: -0.3 })], [W.wh0 - 0.1 + d, f('hope')]]),
      lean: 0.02 + 1.02 * bow, bodyY: 16 * bow, bodyX: -26 * bow, legBend: 8 + 8 * bow, headRot: mv(t, 0.1, [[HIT, -0.16, 0.1], [W.nothing + 0.45, 0.14, 0.16, 's'], [BOWS[0], 0.02, 0.1]]) + 0.2 * bow, headDY: 4 * bow, armL: 0.2 - 0.1 * bow, armR: 0.2 + 0.3 * bow, hatDY: hatPop(t, HIT + F, 12, 0).hatDY });
    const clasp = t > W.wh0 - 0.12 ? sm((t - W.wh0 + 0.12) / 0.16) : 0; if (clasp > 0) { const was = a.post; a.post = (q) => ({ ...(was?.(q) ?? {}), reachL: mix([60, 262], [114, 216], clasp), reachR: mix([196, 262], [142, 216], clasp), poseL: 'open', poseR: 'open', angL: -1.1, angR: -2.04 }); }
    look(a, cam, t < W.nothing + 0.75 && t > W.nothing ? durbarPaper(t).p : [DUR.seat[0], 1.9, DUR.seat[2]]); out.push(a);
  });
  return out;
};
// 6 -------------------------------------------------------------------------------------------------
const bank = (t: number): Actor[] => OLD.map((s, i) => {
  const d = i * 2 * F, hits = STAGE_AT.map((b) => b + 2 * F + d), h = (v: number) => hits.reduce((q, b) => q + mv(t, 0, [[b, v, 0.05], [b + 5 * F, 0, 0.16, 's']]), 0), SM = [W.one1 + 0.42, W.bigger + 0.34, GUN_AT[4] + 0.1].map((x) => x + d), out3 = t > SM[2];
  const arm = (a: XY, b: XY, z: XY, e: number): XY => mv2(t, [a[0], 262], [...hits.flatMap((q): M[] => [[q + e * F, b, 0.07], [q + (9 + e) * F, [a[0], 250], 0.18, 's']]), [SM[2], z, 0.16, 's']]);
  const a = mk('man' + i, s, BANK_MEN[i], { ...at<P>(t, [[0, f('hope')], [hits[0], SHUT], [hits[0] + 3 * F, f('oh')], [SM[0], GLAD], [hits[1], SHUT], [hits[1] + 3 * F, f('oh')], [SM[1], GLAD], [hits[2], SHUT], [hits[2] + 3 * F, f('uneasy', { sweat: false })], [SM[2], i ? f('smugUp') : { ...CLEAR, eyes: 'dot', brow: -0.4, mouth: 'o' }]]),
    bodyY: h(14), sq: hits.reduce((v, b) => v + squash(t, b, 0.1), 0), lean: h(i ? -0.1 : 0.1), headRot: mv(t, i ? -0.08 : 0.08, [[SM[0], i ? 0.12 : -0.12, 0.14], [SM[1], i ? -0.12 : 0.12, 0.14], [SM[2], i ? 0.14 : -0.16, 0.14]]), headDY: h(8),
    reachL: arm([62, 262], [44, 214], [66, 246], 1), reachR: arm([194, 262], [212, 212], [190, 246], 2), poseL: out3 ? 'fist' : 'spread', poseR: out3 ? 'fist' : 'spread', hatDY: hits.reduce((v, b) => v + (hatPop(t, b + 2 * F, 16, 0).hatDY ?? 0), 0), look: out3 ? (i ? 0.8 : -0.8) : 0 }, { raw: true });
  if (!NOGAZE.includes(a.spec.eyes) && a.spec.eyes !== 'dot') a.spec.gaze = out3 ? [0.8, -0.2] : [i ? -0.1 : 0.3, -0.7]; return a;
});
// 7 -------------------------------------------------------------------------------------------------
const nawab = (t: number, cam: V3): Actor[] => {
  const out: Actor[] = [], G = W.threw, N = W.noticed, G2 = THROW[1].go, x = NAWAB1[0] - 0.85 * mv(t, 0, [[G - 0.06, 1, 0.16, 's']]);
  const n = mk('nawab', NAWAB, [x, 0, NAWAB1[2]], { ...at<P>(t, [[0, f('calm', { browL: -0.1, browR: -0.2 })], [W.bengal - 0.1, f('doubt')], [N, f('simmer', { skinK: 0.2 })], [N + 0.34, f('simmer', { skinK: 0.6, gape: 0.45, brow: 0.75 })], [W.out + 0.06, f('fury', { steam: false, gape: 0.7 })]]),
    headRot: mv(t, 0.04, [[W.bengal - 0.1, -0.1, 0.12], [N, 0.1, 0.12], [N + 0.34, -0.06, 0.12], [G, -0.2, 0.1]]), headDY: mv(t, 0, [[N, 6, 0.14], [G, 0, 0.1]]), lean: mv(t, 0, [[G - 0.14, 0.24, 0.14, 's'], [G + 0.04, -0.42, 0.1], [G + 0.22, 0.12, 0.1, 's'], [G2 - 0.02, -0.5, 0.1], [G2 + 0.24, -0.2, 0.2, 's']]), bodyY: mv(t, 0, [[G - 0.14, 16, 0.14, 's'], [G + 0.04, 6, 0.1]]),
    reachL: mv2(t, [60, 262], [[G - 0.14, [90, 200], 0.12, 's'], [G + 0.04, [-40, 120], 0.1], [G + 0.22, [70, 214], 0.1, 's'], [G2 - 0.02, [-56, 130], 0.1], [G2 + 0.26, [34, 210], 0.2, 's']]), reachR: mv2(t, [196, 262], [[N + 0.3, [186, 246], 0.12], [G - 0.14, [230, 190], 0.12, 's'], [G + 0.06, [60, 150], 0.12], [G2 + 0.2, [196, 226], 0.2, 's']]), poseL: t < G - 0.1 ? 'open' : t > G2 + 0.2 ? 'fist' : 'spread', poseR: t < N + 0.3 ? 'open' : t > G && t < G2 ? 'spread' : 'fist',
    plume: mv(t, 0, [[G + 0.06, 0.6, 0.12], [G2 + 0.1, -0.4, 0.14, 's']]), skirtSw: mv(t, 0, [[G + 0.04, -14, 0.14], [G2 + 0.1, 8, 0.16, 's']]) }, { raw: true });
  if (!NOGAZE.includes(n.spec.eyes)) Object.assign(n.spec, t < N ? { gaze: [t > W.bengal - 0.1 ? 0.5 : 0.1, -0.4] as XY } : gazeAt(n, cam, t < G ? [0.2, 1.4, -4] : [-5, 0.6, -0.5])); out.push(n);
  if (t > G - 0.3) THROW.forEach((q) => { // up by the collar, over the bank, into the boat
    const u = (t - q.go) / FLY, fl = u >= 0, dn = u >= 1, p: V3 = fl ? arc([q.from[0], 0.35, q.from[2]], q.to, clamp(u), FLY) : [q.from[0], 0.35 * sm((t - q.go + 0.1) / 0.1), q.from[2]];
    out.push({ id: 'fly' + q.who, raw: true, pos: p, facing: 1, pivot: 0.9, air: true, roll: dn ? 1.35 : clamp(u) * 5.2 + 0.2 * clamp((t - q.go + 0.1) * 10), spec: { ...OLD[q.who], ...(fl ? f('scream', { skin: undefined }) : f('uneasy')), reachL: [20, 130], reachR: [236, 130], poseL: 'spread', poseR: 'spread', legL: 0.5 * Math.sin(t * 40), legR: -0.5 * Math.sin(t * 40), hatDY: fl ? -22 * Math.min(1, u * 3) : 0, hatRot: fl ? 0.2 : 0 } as CharSpec });
  });
  return out;
};
// 8 -------------------------------------------------------------------------------------------------
const march = (t: number): Actor[] => {
  const E = W.clerk + 0.3, z = 1.5 * (1 - clamp((t - CUT.march) / (E - CUT.march))), w = t < E ? 1 : 0, ph = ((1.5 - z) / 0.5) * Math.PI * 1.6, Q = W.clerk - 0.42;
  const c = mk('clive', CLIVE57, [0, 0, z], { ...at<P>(t, [[0, f('smugUp')], [Q, f('calm', { browL: -0.25, browR: -0.25 })], [W.clerk + 0.1, { ...CLEAR, eyes: 'arc', brow: -0.2, mouth: 'smirk' }], [W.men - 0.05, f('smugUp')]]), legP: w ? steps(ph, 30) : undefined, bodyY: w * 3 * Math.abs(Math.sin(ph)), headRot: mv(t, -0.08, [[Q, 0.16, 0.14], [E, -0.1, 0.2]]), headDY: -2,
    reachL: mv2(t, [60, 262], [[E, [64, 248], 0.2, 's']]), poseL: 'fist', reachR: mv2(t, [196, 262], [[Q - 0.12, [214, 122], 0.16, 's'], [W.clerk + 0.16, [222, 112], 0.08], [W.clerk + 0.4, [194, 248], 0.24, 's']]), poseR: t > Q && t < E ? 'grip' : 'fist' });
  const side = ([[OFFICER, [1.45, 0, 1.9], 'off'], [SEPOYS[0], [-1.4, 0, 1.75], 's0'], [SEPOYS[2], [-2.35, 0, 2.15], 's1'], [SEPOYS[1], [2.4, 0, 2.2], 's2']] as [CharSpec, V3, string][]).map(([s, p, id], i) => mk(id, s, [p[0], 0, p[2] + z], { ...f('calm'), legP: w ? steps(ph + i * 0.4, 28) : undefined, armL: 0.14, armR: 0.14 }));
  return [c, ...side];
};
// 9 -------------------------------------------------------------------------------------------------
const wait = (t: number): Actor[] => {
  const S = W.fifty - 0.1, b = (s: CharSpec, id: string, p: V3, d: number): Actor => mk(id, s, p, { ...f('calm'), back: true, outfit: undefined, backHair: id === 'clive' ? '#F3ECDD' : id === 'off' ? '#B8682E' : '#2A2028', quillEar: false, bodyY: mv(t, 0, [[S + d, 12, 0.07], [S + d + 0.2, 4, 0.2, 's']]), headRot: mv(t, 0, [[W.waiting + 0.3 + d, 0.1, 0.16], [S + d, -0.08, 0.08]]), headDY: mv(t, 0, [[S + d, 8, 0.06], [S + d + 0.2, 0, 0.16, 's']]), sq: squash(t, S + d, 0.08), hatDY: hatPop(t, S + d + F, 24, 0).hatDY, armL: 0.2 + 0.25 * act(t, S + d, 0.1, 0.1), armR: 0.2 + 0.25 * act(t, S + d, 0.1, 0.1) });
  return [b(CLIVE57, 'clive', [0.3, 0, 0], 0), b(OFFICER, 'off', [1.5, 0, 0.35], 4 * F), b(SEPOYS[0], 's0', [-0.95, 0, 0.4], 6 * F)];
};
// 10 ------------------------------------------------------------------------------------------------
const jafar = (t: number, cam: V3): Actor[] => {
  const GET = W.secret + 0.28, READ = W.offer + 0.1, GO = W.throne + 0.06, sx = spyX(t), mov = t < W.mir - 0.12, back = 1.4 * sm((t - GO) / 0.6), wx = sx - back, step = mov || t > GO;
  const j = mk('jafar', JAFAR_S, JAFAR, { ...at<P>(t, [[0, f('calm')], [W.mir, f('smugUp', { mouth: 'line' })], [GET, f('doubt')], [W.stand, f('oh')], [W.still + 0.34, f('doubt', { browR: -0.5, browUpR: 15 })], [W.throne, GREED]]), headRot: mv(t, 0, [[W.mir, -0.12, 0.14], [READ, -0.04, 0.14], [W.stand, 0.1, 0.1], [W.still + 0.34, -0.1, 0.14], [W.throne, 0.2, 0.12]]), headDY: mv(t, 0, [[READ, 8, 0.14], [W.stand, -3, 0.1], [W.still + 0.34, 5, 0.14], [W.throne, -6, 0.12]]), stacheTw: t > W.throne ? 0.14 : 0, reachR: mv2(t, [196, 262], [[W.throne, [196, 200], 0.12]]), poseR: t > W.throne ? 'spread' : 'open' });
  holdL(j, cam, () => { const p = notePos(t); return [p[0], p[1] - 0.2, p[2]]; }, mv(t, 0, [[W.secret - 0.06, 1, 0.24, 's']])); look(j, cam, t < W.secret ? [SPY1[0], 1.5, 0.4] : t < W.throne ? notePos(t) : [ZB, 1.6, 6]);
  const s = mk('spy', SPY, [wx, 0, SPY1[2]], { ...at<P>(t, [[0, f('calm')], [W.mir, f('uneasy', { gape: 0.2 })], [GET + 0.1, f('hush')], [GO, f('smugUp')]]), lean: mv(t, 0.2, [[W.mir, 0.06, 0.2, 's'], [GO, -0.14, 0.16]]), bodyY: step ? 18 + 6 * Math.abs(Math.sin(wx * 12)) : 6, legBend: 16, legL: step ? 0.3 * Math.sin(wx * 9) : -0.07, legR: step ? -0.3 * Math.sin(wx * 9) : 0.07, headRot: mv(t, 0.1, [[W.mir, -0.12, 0.14], [GET, 0.12, 0.14]]), reachL: [58, 258], poseL: 'open', reachR: [196, 262], poseR: 'open' });
  holdR(s, cam, () => { const p = notePos(t); return [p[0] - 0.05, p[1] - 0.2, p[2]]; }, 1 - mv(t, 0, [[GET, 1, 0.14, 's']]));
  const sh = mv(t, 0, [[GET + 0.12, 1, 0.14, 's'], [GO, 0, 0.12, 's']]); if (sh > 0) { const was = s.post; s.post = (q) => { const c = touch(q, 'lips', -1); return { ...(was?.(q) ?? {}), reachL: mix([58, 258], c.p, sh), angL: c.ang, poseL: sh > 0.5 ? 'shh' : 'open' }; }; }
  return [j, s];
};
// 11 ------------------------------------------------------------------------------------------------
const gun = (t: number): Actor[] => {
  const H = FIRE + F;
  return [mk('nawab', NAWAB, [197.15, 0, 0.1], { ...at<P>(t, [[0, f('fury', { steam: false })], [H, { ...CLEAR, eyes: 'shut', brow: 0.2, mouth: 'bare', gape: 0.6, skin: 'red', skinK: 0.6 }], [H + 9 * F, f('fury', { mouth: 'laugh', gape: 0.7, steam: false, skinK: 0.6 })]]), headRot: mv(t, -0.12, [[H, 0.22, 0.06], [H + 8 * F, -0.16, 0.14, 's']]), lean: mv(t, -0.16, [[H, 0.22, 0.07], [H + 8 * F, -0.08, 0.2, 's']]), bodyX: mv(t, 0, [[H, 16, 0.06], [H + 8 * F, 0, 0.2, 's']]), bodyY: mv(t, 4, [[H, 18, 0.05], [H + 6 * F, 2, 0.16, 's']]), sq: squash(t, H, 0.12),
    reachL: mv2(t, [-30, 170], [[H, [40, 140], 0.06], [H + 10 * F, [20, 150], 0.14]]), reachR: mv2(t, [196, 250], [[H + F, [222, 150], 0.06], [H + 12 * F, [206, 160], 0.14]]), poseL: t < H ? 'point' : t < H + 10 * F ? 'spread' : 'fist', poseR: t < H ? 'fist' : t < H + 12 * F ? 'spread' : 'fist', hatDY: hatPop(t, H + 2 * F, 24, 0.1).hatDY, plume: mv(t, 0, [[H + F, 0.9, 0.06], [H + 10 * F, 0.1, 0.3, 's']]), skirtSw: mv(t, 0, [[H, 18, 0.07], [H + 8 * F, 0, 0.24, 's']]) }, { raw: true })];
};
// 12 ------------------------------------------------------------------------------------------------
const sat = (t: number, cam: V3): Actor[] => {
  const SIP = W.there - 0.1, q = t - CUT.sat, hop = Math.max(0, Math.sin(q * 13)), u = Math.exp(-q * 0.5);
  const j = mk('jafar', JAFAR_S, [CHAIR_B[0], 0.07, CHAIR_B[2] + 0.06], { seated: 1, ...at<P>(t, [[0, f('calm', { lid: 0.55 })], [SIP, { ...CLEAR, eyes: 'line', brow: -0.15, mouth: 'line' }]]), headRot: mv(t, 0.02, [[SIP, -0.08, 0.2, 's']]), headDY: mv(t, 0, [[SIP, 4, 0.16]]), reachL: [72, 306], poseL: 'open', reachR: mv2(t, [196, 250], [[SIP - 0.2, [166, 190], 0.24, 's']]), poseR: 'grip', propR: 'cup' }, { seat: true });
  const n = mk('nawab', NAWAB, SIRAJ_B, { ...f('fury'), gape: 0.75 + 0.2 * Math.sin(t * 31), bodyY: -10 * hop * u + 8 * (1 - hop), sq: 0.05 * hop * u - 0.03, headRot: 0.14 * Math.sin(q * 13 + 0.6) * u - 0.08, lean: -0.12, reachL: [34 + 8 * Math.sin(t * 26), 150 - 26 * hop], reachR: [226 - 8 * Math.sin(t * 26), 150 - 26 * hop], poseL: 'fist', poseR: 'fist', plume: 0.5 * Math.sin(t * 26), skirtSw: 8 * Math.sin(t * 26), legP: steps(q * 26, 18) }, { raw: true });
  Object.assign(n.spec, gazeAt(n, cam, [CHAIR_B[0], 1.4, 0.2])); return [j, n];
};
// the tent's regulars, in their places and quiet ------------------------------------------------------
const regulars = (cam: V3, w: V3, off: P = {}, offAt: V3 = [-2.25, 0, -0.75]): Actor[] => { const L = [mk('officer', OFFICER, offAt, { ...f('calm'), ...off }), mk('vizier', VIZIER, [-1.5, 0, -1.45], f('doubt')), mk('page', PAGE, [2.62, 0, 0.35], f('uneasy', { sweat: false, gape: 0.2 }))]; L.slice(1).forEach((a) => look(a, cam, w)); return L; };
const emperor = (cam: V3, o: P, w: V3 | null): Actor => { const a = mk('shah', SHAH, SHAH1, { seated: 1, plume: 0.35, hatRot: 0.13, reachL: [70, 306], reachR: [186, 306], poseL: 'open', poseR: 'open', ...o }, { seat: true, allow: ['chairBack'], pivot: 0.5 }); if (w) look(a, cam, w); return a; };
// 13 ------------------------------------------------------------------------------------------------
const crown = (t: number, cam: V3): Actor[] => {
  const HELD = t < CR_TOSS, L = CR_TOSS + CR_FLY, kb = mv(t, 0, [[LEDGER_AT - 0.1, 1, 0.12, 's']]), kk = Math.max(1 - mv(t, 0, [[CR_TOSS, 1, 0.1]]), kb);
  const c = mk('clive', CLIVE, TENT_CLIVE, { ...at<P>(t, [[0, f('calm')], [W.could, f('smugUp')], [W.taken, f('hope')], [W.crown, { ...GREED, blush: undefined }], [W.asked - 0.06, SHUT], [W.asked + 0.02, f('calm', { lid: 0.6, browL: -0.2, browR: -0.2 })], [W.far, f('smugUp')], [W.boring, f('calm', { lid: 0.5, mouth: 'smirk', browR: -0.4, browUpR: 12 })]]), headRot: mv(t, -0.04, [[W.could, 0.1, 0.14], [W.crown, -0.12, 0.14], [W.asked, 0.1, 0.1], [W.boring, -0.14, 0.12]]), headDY: mv(t, 0, [[W.crown, 6, 0.14], [W.asked, 0, 0.1], [W.boring, 8, 0.06], [W.boring + 0.12, 0, 0.16, 's']]), bodyY: mv(t, 0, [[W.boring - 0.02, 14, 0.06], [W.boring + 0.1, 0, 0.16, 's']]), lean: mv(t, 0, [[W.asked - 0.1, 0.08, 0.1], [W.asked + 0.04, -0.1, 0.1], [W.asked + 0.3, 0, 0.2, 's']]) });
  const hp = (sx: number) => (): V3 => { if (HELD || kb < 0.01) { const q = HELD ? crownAt(t).p : CR_UP; return [q[0] + sx * 0.2, q[1] - 0.06, q[2] + 0.02]; } const b = ledgerAt(t) ?? BOOK; return [b[0] + sx * 0.27, b[1] - 0.14, b[2] + 0.04]; };
  holdL(c, cam, hp(-1), kk); holdR(c, cam, hp(1), kk);
  if (HELD && t > W.could) look(c, cam, crownAt(t).p); else if (t > W.boring + 0.2) look(c, cam, [-2, 1.5, 6]);
  const off: P = { ...(t > L && t < L + 4 * F ? { eyes: 'line' } : {}), bodyY: mv(t, 0, [[L, 12, 0.05], [L + 4 * F, 0, 0.14, 's']]), headDY: mv(t, 0, [[L, 10, 0.04], [L + 4 * F, 0, 0.12, 's']]), sq: squash(t, L, 0.12) };
  return [c, ...regulars(cam, [TENT_CLIVE[0], 1.5, 1], off, TENT_OFF), emperor(cam, f('doubt'), [TENT_CLIVE[0], 1.5, 1])];
};
// 15 ------------------------------------------------------------------------------------------------
const sign = (t: number, cam: V3): Actor[] => {
  const S = W.signed, wide = t >= W.war + 0.2;
  const e = emperor(cam, { bandage: true, ...at<P>(t, [[0, SAD], [W.lost, { ...CLEAR, eyes: 'shut', brow: -0.5, mouth: 'frown', gape: 0.5 }], [W.war + 0.14, f('dread', { skin: undefined, sweat: false, gape: 0.35 })], [W.chair, f('uneasy', { sweat: false })], [W.table + 0.2, f('doubt')], [S - 0.04, { ...CLEAR, eyes: 'shut', brow: -0.4, mouth: 'bare', gape: 0.35 }], [S + 0.28, SAD]]), headRot: mv(t, 0.1, [[W.lost, -0.14, 0.14], [W.war + 0.14, 0.12, 0.16], [W.chair, -0.06, 0.14], [W.table + 0.2, 0.12, 0.14], [S, -0.1, 0.1]]), headDY: mv(t, 6, [[W.lost, 14, 0.14], [W.war + 0.14, 8, 0.2, 's'], [W.chair, 0, 0.14]]), lean: mv(t, 0, [[PEN0 - 0.06, 0.1, 0.18, 's']]) }, wide ? [GRANT[0], GRANT[1], 0.4] : null);
  holdR(e, cam, () => penAt(t), mv(t, 0, [[PEN0 - 0.22, 1, 0.2, 's']]), [186, 306]);
  const c = mk('clive', CLIVE, SIGN_CLIVE, { ...at<P>(t, [[0, f('calm')], [W.tent, GLAD], [W.table, f('smugUp')], [S + 0.1, GLAD]]), headRot: mv(t, -0.1, [[W.table, 0.1, 0.16], [S + 0.1, -0.16, 0.12]]), lean: -0.06, reachR: [192, 250], poseR: 'fist' });
  holdL(c, cam, () => [GRANT[0] + 0.14, GRANT[1] - 0.24, GRANT[2] - 0.02]);
  return [e, ...(wide ? [c] : []), ...regulars(cam, [GRANT[0], GRANT[1], 0.3])];
};
// 16 ------------------------------------------------------------------------------------------------
const office = (t: number, cam: V3): Actor[] => {
  const q = QUEUE.map((p, i) => { const tip = i === 0, a = mk('pay' + i, PAYERS[i % 5], p, { ...(i % 3 === 1 ? f('doubt') : i % 3 ? SAD : f('calm', { browL: -0.35, browR: -0.35, mouth: 'frown', gape: 0.2 })), headRot: i % 2 ? 0.1 : -0.08, headDY: 5, reachR: tip ? mv2(t, [196, 250], [[W.people2, [110, 250], 0.25, 's'], [W.paying, [70, 272], 0.16]]) : [188, 250], poseR: 'grip', propR: tip && t > W.paying + 0.1 ? undefined : 'sack', lean: tip ? mv(t, 0, [[W.people2, -0.12, 0.25, 's'], [W.paying + 0.4, 0, 0.3, 's']]) : 0.03 }); look(a, cam, [0, 2, 0]); return a; });
  const c = mk('clerk', CLERK_S, [-1.75, 0, 1.75], { ...at<P>(t, [[0, f('smugUp')], [W.twenty, f('calm', { browL: -0.2, browR: -0.2 })], [W.paying, f('smugUp')]]), headRot: mv(t, 0.1, [[W.twenty, -0.08, 0.16], [W.paying, 0.12, 0.16]]), propL: 'books', reachL: [76, 236], poseL: 'grip', reachR: [152, 226 + 5 * Math.sin(Math.floor(t * 8) * 2.1)], poseR: 'grip' }); look(c, cam, [1.5, 0.8, 3]);
  return [c, ...q];
};
// 17 ------------------------------------------------------------------------------------------------
const cloth = (t: number, cam: V3): Actor[] => {
  const TAKE = W.bengals - 0.04, SEE = W.cloth, b = bagAt(t);
  const w = mk('weaver', WEAVER_S, WEAVER, { ...at<P>(t, [[0, f('calm', { browL: -0.35, browR: -0.35, mouth: 'frown', gape: 0.2 })], [BAG_BACK + 0.16, f('hope')], [SEE - 0.06, f('doubt')], [SEE + 0.36, f('dread', { skin: undefined, sweat: false, eyes: 'lid', lid: 0.35 })]]), headRot: mv(t, 0.08, [[BAG_BACK + 0.16, -0.12, 0.14], [SEE - 0.06, 0.12, 0.12], [SEE + 0.36, -0.1, 0.14]]), headDY: mv(t, 4, [[BAG_BACK + 0.16, -3, 0.14], [SEE - 0.06, 7, 0.12]]), reachR: [196, 262], poseR: 'open' });
  const c = mk('clerk', CLERK_S, CLERK, { ...at<P>(t, [[0, f('calm')], [BAG_GIVE + 0.2, f('smugUp')], [BAG_BACK, GLAD], [SEE, f('smugUp')]]), headRot: mv(t, -0.06, [[BAG_GIVE + 0.2, 0.12, 0.14], [BAG_BACK, -0.1, 0.12], [SEE, 0.14, 0.12]]), reachL: mv2(t, [60, 258], [[TAKE, [52, 232], 0.16, 's']]), poseL: 'grip', propL: t > TAKE + 0.06 ? 'silk' : undefined });
  holdL(w, cam, () => [b[0] + 0.05, b[1] - 0.1, b[2]], mv(t, 1, [[BAG_GIVE + 0.2, 0.2, 0.14, 's'], [BAG_BACK + 0.02, 1, 0.16, 's']]));
  holdR(c, cam, () => [b[0] - 0.05, b[1] - 0.1, b[2]], mv(t, 0.3, [[BAG_GIVE - 0.1, 1, 0.14, 's'], [BAG_BACK + 0.28, 0, 0.18, 's']]));
  look(w, cam, t < SEE + 0.36 ? b : [0.4, 1.4, 5]); look(c, cam, t < SEE ? b : [WEAVER[0], 1.5, 0.1]); return [w, c];
};
// 18 ------------------------------------------------------------------------------------------------
const closer = (t: number, cam: V3): Actor[] => {
  const E = W.receipts + 0.3;
  const c = mk('clive', CLIVE, CL_CLIVE, { ...at<P>(t, [[0, f('calm')], [W.crown2 - 0.1, f('doubt', { mouth: 'line' })], [W.he2 - 0.02, SHUT], [W.he2 + 0.06, f('calm', { browL: -0.2, browR: -0.2 })], [W.kept, f('hope', { mouth: 'grin' })], [W.receipts, GLAD], [E - 2 * F, SHUT], [E, f('smugUp')]]), headRot: mv(t, 0.04, [[W.crown2 - 0.1, -0.14, 0.14], [W.he2, 0.06, 0.14], [W.receipts, 0.14, 0.14], [E, -0.12, 0.14]]), headDY: mv(t, 0, [[W.receipts, -5, 0.14]]), lean: mv(t, 0, [[W.kept, -0.06, 0.2, 's']]), reachL: mv2(t, [60, 262], [[W.crown2 - 0.04, [34, 196], 0.14], [W.crown2 + 0.14, [44, 210], 0.07], [W.crown2 + 0.22, [32, 194], 0.07], [W.he2, [62, 250], 0.2, 's']]), poseL: t > W.crown2 - 0.1 && t < W.he2 + 0.1 ? 'open' : 'fist', reachR: [196, 262], poseR: 'fist' });
  holdR(c, cam, () => receiptHand(t), mv(t, 0, [[W.he2, 1, 0.14, 's']]));
  look(c, cam, t < W.crown2 - 0.1 ? [-1.8, 1.6, 5] : t < W.he2 ? CR_ON : t < E - 2 * F ? [receiptHand(t)[0], 1.6, 1.1] : [-1.75, 1.6, 4]);
  return [c, ...regulars(cam, [CL_CLIVE[0], 1.5, 1], {}, TENT_OFF), emperor(cam, { ...SAD, bandage: true }, [receiptHand(t)[0], 1.2, 1.1])];
};
const SHOT: Record<number, (t: number, cam: V3) => Actor[]> = { 2: shop, 3: queen, 4: door, 5: durbar, 6: bank, 7: nawab, 8: march, 9: wait, 10: jafar, 11: gun, 12: sat, 13: crown, 15: sign, 16: office, 17: cloth, 18: closer };
export const filmCast = (t: number, cam: V3): Actor[] => (SHOT[shotNo(t)] ?? (() => []))(t, cam);
