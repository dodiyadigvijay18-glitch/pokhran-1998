// Motion layer. Stateless, so every frame can render on its own:
// the cast is sampled over the last ~1 s and filtered per frame.
//  - pose params (arms, look, roll, lean): critically damped smoother, NO overshoot, 95% in ~4 f. The acting timing itself
//    (slow wind-up, 3-7 f action, hold) is written in cast.ts with act()/ease(), per references/acting/MOTION_STUDY.md
//  - shock (eyes swap to 'ring'): the face swaps on one frame; the body does NOT change size (the old 12-22% pop is off)
//  - closed-eye change: 2 shut frames just before a strong face change (automatic)
//  - blinks: every 2.3-5 s per character, [half, shut, shut, half], occasional double blink 15 f later, never near a swap
//  - walk: no lift of the actor (feet stay on the boards); legs scissor about 15 deg; head bob under 0.03 head heights
// Expressions still swap on a single frame: the face enums are never filtered.
import { castAt, Actor } from './cast';
import { FPS, V3 } from './cues';

// v2 (2026-12-12): poses ease in and settle with NO
// overshoot, then hold dead still. Critically damped: 1 - (1 + wn k) e^(-wn k).
const WN = 1.1, N = 26;   // a light smoother (95% in about 4 frames): the timing itself is written in cast.ts (slow wind-up, 3-7 f action)
const step = (k: number) => 1 - (1 + WN * k) * Math.exp(-WN * k);
const KER = (() => { const h = Array.from({ length: N }, (_, k) => step(k + 1) - step(k)); const s = h.reduce((a, b) => a + b, 0); return h.map((x) => x / s); })();
const POPN = 32;
const POPK = (() => { const h = Array.from({ length: POPN }, (_, k) => 0.16 * 0.84 ** k); const s = h.reduce((a, b) => a + b, 0); return h.map((x) => x / s); })();

const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0) / 4294967296; };
const rr = (a: number, b: number) => { const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - Math.floor(x); };

// blink frame offset (0..3) if a blink covers frame f for this character, else -1
const blinkAt = (id: string, f: number) => {
  const seed = hash(id) * 1000;
  let start = Math.floor(rr(seed, 0) * 90);
  for (let n = 1; start <= f; n++) {
    if (f < start + 4) return f - start;
    if (rr(seed, n + 0.5) < 0.2 && f >= start + 15 && f < start + 19) return f - start - 15; // double blink
    start += 69 + Math.floor(rr(seed, n) * 81);
  }
  return -1;
};
const BLINK = ['half', 'line', 'line', 'half'] as const;
const OPEN = new Set(['dot', 'ring', 'half', 'lid']);
// face numbers (2026-12-17): they grow over 3 frames, so a mouth opens instead of being swapped. [key, value when a frame doesn't set it]
const FK = [0.5, 0.3, 0.2], GROW: [string, number][] = [['gape', 0], ['mouthW', 1], ['mouthX', 0], ['pupil', 1], ['eyeK', 1], ['lid', 0.45], ['lidT', 0.15], ['browUpL', 0], ['browUpR', 0], ['specsUp', 0]];
const SKN = 9;   // skin colour comes and goes over 9 frames
const STRONG = new Set(['ring', 'shut', 'arc', 'sparkle']);

export function castMotion(t: number, cam: V3): Actor[] {
  const f = Math.round(t * FPS);
  const hist: Map<string, Actor>[] = [];
  for (let k = 0; k < POPN; k++) hist.push(new Map(castAt(t - k / FPS, cam).map((a) => [a.id, a])));
  const ahead: Map<string, Actor>[] = [];
  for (let k = 1; k <= 8; k++) ahead.push(new Map(castAt(t + k / FPS, cam).map((a) => [a.id, a])));
  const now = [...hist[0].values()];
  return now.map((a) => {
    if (a.raw) return a;   // a scene written on the reach kit carries its own eases, holds and closed-eye changes
    const at = (k: number) => hist[k].get(a.id) ?? a;
    const spec = { ...a.spec };
    // filtered limbs and look (legs keep their own walk cycle)
    for (const key of ['armL', 'armR', 'look', 'bendL', 'bendR', 'lean', 'bodyX', 'bodyY', 'sq', 'headRot', 'headDX', 'headDY', 'legL', 'legR'] as const) {
      let v = 0;
      for (let k = 0; k < N; k++) v += KER[k] * ((at(k).spec[key] as number | undefined) ?? 0);
      (spec as Record<string, unknown>)[key] = v;
    }
    for (const [key, def] of GROW) {
      const val = (k: number) => (at(k).spec as unknown as Record<string, number | undefined>)[key];
      if ([0, 1, 2].every((k) => val(k) === undefined)) continue;
      (spec as Record<string, unknown>)[key] = FK.reduce((v, w, k) => v + w * (val(k) ?? def), 0);
    }
    const tone = a.spec.skin ?? Array.from({ length: SKN }, (_, k) => at(k).spec.skin).find((x) => x);
    if (tone) { let v = 0; for (let k = 0; k < SKN; k++) if (at(k).spec.skin === tone) v += (at(k).spec.skinK ?? 1) / SKN; if (v > 0.02) { spec.skin = tone; spec.skinK = v; } else spec.skin = undefined; }
    let roll = 0;
    for (let k = 0; k < N; k++) roll += KER[k] * (at(k).roll ?? 0);
    // shock pop
    let ring = 0;
    for (let k = 0; k < POPN; k++) ring += POPK[k] * (at(k).spec.eyes === 'ring' ? 1 : 0);
    const s = (a.s ?? 1) * (1 + 0.0 * ring);   // v2: no scale pop (a shock is a face swap plus a small recoil, the body never grows)
    // blinks: only on open eyes, and only when the eyes are not about to change or just changed
    const b = blinkAt(a.id, f);
    if (b >= 0 && OPEN.has(spec.eyes as string)) {
      let steady = true;
      for (let k = 1; k <= 6; k++) if (at(k).spec.eyes !== a.spec.eyes) steady = false;
      for (const m of ahead.slice(0, 4)) if ((m.get(a.id) ?? a).spec.eyes !== a.spec.eyes) steady = false;
      if (steady) { if (spec.eyes === 'lid' && BLINK[b] === 'half') spec.lid = 0.85; else spec.eyes = BLINK[b]; }
    }
    // closed-eye change (2026-12-17): between two strong faces the eyes are shut for the 2 frames before the new one, which still lands on its word.
    // Only when both faces are really held (6 f before, 6 f after), so flick() runs and cuts are left alone
    const next = ahead.findIndex((m) => m.has(a.id) && m.get(a.id)!.spec.eyes !== a.spec.eyes);
    if (next === 0 || next === 1) {
      const to = ahead[next].get(a.id)!.spec.eyes as string, from = a.spec.eyes as string;
      const held = [1, 2, 3, 4, 5, 6].every((k) => hist[k].get(a.id)?.spec.eyes === from) && ahead.slice(next, next + 6).every((m) => m.get(a.id)?.spec.eyes === to);
      if (held && from !== 'line' && to !== 'line' && (STRONG.has(from) || STRONG.has(to))) spec.eyes = 'line';
    }
    // feet stay on the floor: a walk's small body dip is in the drawing (bodyY), never a lift of the whole actor
    const pos = a.pos;
    const post = (a as { post?: (s: typeof spec) => Partial<typeof spec> }).post;   // hands on the face, aimed pupils: worked out from the pose as filtered
    if (post) Object.assign(spec, post(spec));
    return { ...a, spec, roll, s, pos };
  });
}
