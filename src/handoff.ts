// THINGS PEOPLE HAND TO EACH OTHER in shots 2-18. story.tsx draws them, film.ts makes the hands follow them. Pure functions of t.
import { V3, F, clamp, lerp, CUT, W } from './cues';
import { mv, arc } from './reach';
import { WEAVER, CLERK, SPY0, SPY1, JAFAR } from './layout';
export const sm = (x: number) => { const u = clamp(x); return u * u * (3 - 2 * u); };

// 3 QUEEN: the charter, from her hand down the steps to the merchant's
export const charterHand = (t: number): V3 => [-0.5, 1.12 + 0.2 * sm((t - W.gave + 0.1) / 0.25), -2.26];
export const charterEnd: V3 = [-0.66, 0.82, -0.62];
export const charterOut = (t: number) => sm((t - W.some) / 0.6);          // 0 = rolled in her hand, 1 = all the way down

// 5 DURBAR: the same paper in the emperor's hand, tossed, down onto the carpet, where it stays
export const DP0: V3 = [1.72, 1.82, -0.36], DP1: V3 = [0.42, 0.035, 0.85], TOSS = W.nothing;
export const durbarPaper = (t: number): { p: V3; r: V3 } => {
  if (t < TOSS) { const k = sm((t - W.paper2) / 0.2); return { p: [DP0[0], DP0[1] + 0.02 * k, DP0[2]], r: [-0.12, 0.1, 0.08 + 0.1 * k] }; }
  const u = clamp((t - TOSS) / 0.85), h = DP0[1] + 0.35 * Math.sin(Math.PI * Math.min(1, u * 1.6));
  return { p: [lerp(DP0[0], DP1[0], sm(u)) + 0.16 * Math.sin(u * 11) * (1 - u), lerp(h, DP1[1], u * u), lerp(DP0[2], DP1[2], sm(u))], r: [lerp(-0.12, -Math.PI / 2, sm(u)), 0.4 * u, 0.5 * Math.sin(u * 13) * (1 - u) + 0.25 * u] };
};

// 7 NAWAB: two merchants fly into the boat
export const FLY = 0.46;
export const THROW: { go: number; from: V3; to: V3; who: number }[] = [
  { go: W.threw + 0.12, from: [0.1, 0, -0.15], to: [-6.1, 0.1, -0.2], who: 1 },
  { go: W.threw + 0.34, from: [-1.15, 0, -0.65], to: [-7.1, 0.1, -0.85], who: 0 }];

// 10 JAFAR: the note, from the spy's hand to his
export const spyX = (t: number) => lerp(SPY0[0], SPY1[0], sm((t - CUT.jafar) / (W.mir - CUT.jafar - 0.1)));
export const notePos = (t: number): V3 => {
  const u = sm((t - W.secret) / 0.3), a: V3 = [spyX(t) + 0.42, 0.86, 0.5], b: V3 = [JAFAR[0] - 0.36, 0.86, 0.36];
  return [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + 0.08 * Math.sin(Math.PI * u), lerp(a[2], b[2], u)];
};

// 13 CROWN: over his wig, tossed back over his shoulder, down onto the officer's hat, where it stays for the rest of the film
export const TENT_CLIVE: V3 = [-1.75, 0, 0.95], TENT_OFF: V3 = [-2.62, 0, 0.0];
export const CR_TOSS = W.asked + 0.04, CR_FLY = 0.42, CR_UP: V3 = [-1.75, 2.42, 0.86], CR_ON: V3 = [-2.62, 2.13, 0.03];
export const crownAt = (t: number): { p: V3; r: V3 } => {
  const q = t - CR_TOSS - CR_FLY;
  if (t >= CUT.closer || q >= 0) { const b = t < CUT.closer && q < 0.14 ? 0.05 * 4 * (q / 0.14) * (1 - q / 0.14) : 0; return { p: [CR_ON[0], CR_ON[1] + b, CR_ON[2]], r: [0, 0.3, 0.12] }; }
  if (t < CR_TOSS) return { p: [CR_UP[0], CR_UP[1] - 0.1 * sm((t - W.taken) / 0.3) + 0.04 * sm((t - W.crown) / 0.15), CR_UP[2]], r: [0, 0, 0] };
  const u = (t - CR_TOSS) / CR_FLY; return { p: arc([CR_UP[0], CR_UP[1] - 0.06, CR_UP[2]], CR_ON, u, CR_FLY), r: [-6.28 * u, 0.3 * u, 0.12 * u] };
};
// the ledger he would rather have: up from below the frame, thumped once on "boring"
export const LEDGER_AT = W.far, BOOK: V3 = [-1.72, 0.9, 1.16];
export const ledgerAt = (t: number): V3 | null => (t < LEDGER_AT - 0.02 || t >= CUT.diwani ? null : [BOOK[0], BOOK[1] + mv(t, -0.75, [[LEDGER_AT - 0.02, 0.12, 0.18, 's'], [W.boring - 0.06, -0.06, 0.07], [W.boring + 0.04, 0, 0.1]]), BOOK[2]]);

// 15 SIGN: the grant held out, and the pen
export const SIGN_CLIVE: V3 = [1.62, 0, 1.0], GRANT: V3 = [0.98, 1.56, 0.42], PEN0 = W.table + 0.3;
export const penAt = (t: number): V3 => {
  const u = sm((t - PEN0) / 0.18), s = clamp((t - W.signed + 0.02) / 0.3), w = t > W.signed - 0.02 && t < W.signed + 0.3 ? 1 : 0;
  return [lerp(0.62, GRANT[0] - 0.14 + 0.24 * s, u), lerp(1.75, GRANT[1] - 0.06 + 0.035 * Math.sin(s * 26) * w, u), lerp(0.08, GRANT[2] + 0.06, u)];
};

// 17 CLOTH: one bag of coins, there and back
export const BAG_GIVE = W.and13 + 0.12, BAG_BACK = W.taxes3 - 0.02;
export const bagAt = (t: number): V3 => {
  const w: V3 = [WEAVER[0] - 0.42, 0.84, 0.44], c: V3 = [CLERK[0] + 0.42, 0.84, 0.44], u = sm((t - BAG_GIVE) / 0.26) - sm((t - BAG_BACK) / 0.3);
  return [lerp(w[0], c[0], u), lerp(w[1], c[1], u) + 0.14 * 4 * u * (1 - u), 0.44];
};

// 18 CLOSER: the receipts, pulled out of his sleeve
export const CL_CLIVE: V3 = [-1.6, 0, 0.95], PULL = W.kept - 0.04;
export const receiptHand = (t: number): V3 => [-1.16, mv(t, 1.0, [[W.he2 + 0.02, 1.02, 0.14, 's'], [PULL, 1.98, 0.34]]), 1.14];
export const receiptLen = (t: number): number => mv(t, 0, [[PULL, 1.9, 0.34], [PULL + 0.34, 2.6, 0.5]]);
void F;
