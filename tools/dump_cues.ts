// npx tsx tools/dump_cues.ts  -> ../voice/cues.json: the word anchors, cuts, impacts and events the picture uses, for the Python mix
import fs from 'node:fs';
import path from 'node:path';
import * as C from '../src/cues';
import * as L from '../src/layout';
import * as H from '../src/handoff';
const whips: number[][] = []; let a = -1, top = 0;
for (let f = 1; f <= C.DURATION * C.FPS; f++) { const p = C.camAt((f - 1) / C.FPS).p, q = C.camAt(f / C.FPS).p, v = C.shotNo(f / C.FPS) === C.shotNo((f - 1) / C.FPS) ? Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) * C.FPS : 0; if (v > 5) { if (a < 0) a = f; top = Math.max(top, v); } else if (a >= 0) { whips.push([a / C.FPS, f / C.FPS, +top.toFixed(1)]); a = -1; top = 0; } }
const E = { SLAM: C.SLAM, SCOOP: C.SCOOP, PLOP: C.PLOP, GRAB: C.ROPE_GRAB, BREAK: C.BREAK, PEAK: C.PEAK, DOOR: L.DOOR_SLAM, BOWS: L.BOWS, STAGE: L.STAGE_AT, GUNS: L.GUN_AT, THROW: H.THROW.map((x) => x.go), FLY: H.FLY, FIRE: L.FIRE, BALLS: L.BALLS, TOSS: H.CR_TOSS, CATCH: H.CR_TOSS + H.CR_FLY, LEDGER: H.LEDGER_AT, GIVE: H.BAG_GIVE, BACK: H.BAG_BACK, PULL: H.PULL, PAPER: H.TOSS };
const dst = path.resolve(import.meta.dirname, '../../voice/cues.json');
fs.writeFileSync(dst, JSON.stringify({ T: C.T, W: L.W, CUT: L.CUT, E, cuts: C.CUTS(), sets: C.CUTS().map((t) => L.setAt(t + 0.001)), jolts: C.JOLTS, whips, dur: C.DURATION }, null, 1));
console.log('wrote', dst, 'shots', C.CUTS().length, 'length', C.DURATION);
