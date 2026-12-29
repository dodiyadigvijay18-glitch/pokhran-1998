// WARDROBE KIT (2026-12-17): costumes with one oversized signature piece, dressed wrists and feet, a hero / rival split, wear, and
// parts that move. Rules: references/faces/COSTUMES.md. Our own designs from period references. Body space 256 x 384, head centre (128, 112), r 80.
//  signature hats   wigCurls, tankhelm, earflaps, shakoTall, mobcap, newsboy, stationcap      (hat: '…', hatCol, trim; goggles: 'up' | 'on')
//  outfits          dungarees, flannel, courtcoat, market (heroes) · tailcoat, furcoat (rivals)
//  add-ons          stache, sideHair, cuffs, shoe, longScarf (it streams), patches, wear
import type { CharSpec } from './draw';
type G = CanvasRenderingContext2D;
const shade = (h: string, k: number) => { const n = parseInt(h.slice(1, 7), 16); const c = (v: number) => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, '0'); return '#' + c(n >> 16) + c((n >> 8) & 255) + c(n & 255); };
const hsh = (i: number) => { const x = Math.sin(i * 91.7 + 13.1) * 43758.5; return x - Math.floor(x); };
const OUT = new Set(['dungarees', 'flannel', 'courtcoat', 'market', 'tailcoat', 'furcoat']);
// hats that ride up with the brows (faces.ts hatRoom). The older ones do it only for the new big mouths and raised brows, so old films don't change
export const BRIMMED = new Set(['pagri', 'topi', 'tricorne', 'capotain', 'flatcap', 'newsboy', 'stationcap', 'shakoTall', 'earflaps']), BRIMMED_OLD = new Set(['top', 'bowler', 'cap', 'peaked', 'bicorne', 'shako', 'workcap', 'fedora', 'porkpie']);
export const isWard = (s: CharSpec) => OUT.has(s.outfit as string);
// a closed shape: [x, y] = line, [cx, cy, x, y] = quadratic, six numbers = bezier
const blob = (g: G, pts: number[][]) => {
  g.beginPath();
  pts.forEach((p, i) => { if (!i) g.moveTo(p[0], p[1]); else if (p.length === 2) g.lineTo(p[0], p[1]); else if (p.length === 4) g.quadraticCurveTo(p[0], p[1], p[2], p[3]); else g.bezierCurveTo(p[0], p[1], p[2], p[3], p[4], p[5]); });
  g.closePath();
};
const shine = (g: G, x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, w = 5, a = 0.35) => { g.save(); g.lineCap = 'round'; g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke(); g.restore(); };
// shade on the far side of a piece, inside its clip
const side = (g: G, s: CharSpec, x0: number, x1: number, y0: number, y1: number, a = 0.32) => { const f = (s.shadeSide ?? 1) > 0, gr = g.createLinearGradient(f ? x0 : x1, 0, f ? x1 : x0, 0); gr.addColorStop(0, 'rgba(20,10,30,0)'); gr.addColorStop(0.55, 'rgba(20,10,30,0)'); gr.addColorStop(1, `rgba(20,10,30,${a})`); g.fillStyle = gr; g.fillRect(x0, y0, x1 - x0, y1 - y0); };
const stitch = (g: G, f: () => void, col = 'rgba(255,240,210,0.65)', w = 2) => { g.save(); g.setLineDash([5, 4]); g.strokeStyle = col; g.lineWidth = w; f(); g.stroke(); g.restore(); };
const patch = (g: G, x: number, y: number, w: number, h: number, r: number, col: string, L: string) => {
  g.save(); g.translate(x, y); g.rotate(r); g.fillStyle = col; g.strokeStyle = L; g.lineWidth = 2.6; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 2); g.fill(); g.stroke();
  g.lineWidth = 1.8; g.beginPath(); for (let i = -w / 2 + 4; i < w / 2; i += 6) { g.moveTo(i, -h / 2 - 3); g.lineTo(i, -h / 2 + 3); g.moveTo(i, h / 2 - 3); g.lineTo(i, h / 2 + 3); } g.stroke(); g.restore();
};

function goggles(g: G, hx: number, y: number, L: string, strap: string) {
  g.save(); g.lineCap = 'round'; g.strokeStyle = L; g.lineWidth = 15; g.beginPath(); g.moveTo(hx - 80, y + 5); g.quadraticCurveTo(hx, y - 9, hx + 80, y + 5); g.stroke(); g.strokeStyle = strap; g.lineWidth = 9; g.stroke();
  for (const d of [-1, 1]) {
    const x = hx + d * 24; g.fillStyle = '#B8863A'; g.strokeStyle = L; g.lineWidth = 5.5; g.beginPath(); g.arc(x, y - 2, 20, 0, 7); g.fill(); g.stroke();
    const gr = g.createRadialGradient(x - 4, y - 7, 2, x, y, 15); gr.addColorStop(0, '#CDEBF4'); gr.addColorStop(1, '#3F7C92'); g.fillStyle = gr; g.lineWidth = 3; g.beginPath(); g.arc(x, y - 2, 13, 0, 7); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 3; g.beginPath(); g.arc(x, y - 2, 8, 3.5, 4.6); g.stroke();
  }
  g.strokeStyle = L; g.lineWidth = 6; g.beginPath(); g.moveTo(hx - 5, y - 4); g.lineTo(hx + 5, y - 4); g.stroke(); g.restore();
}
const cracks = (g: G, x: number, y: number, k: number, L: string) => {
  g.save(); g.strokeStyle = L; g.lineWidth = 2.8; g.lineJoin = 'miter'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 7 * k, y + 15 * k); g.lineTo(x - 3 * k, y + 25 * k); g.lineTo(x + 8 * k, y + 42 * k);
  g.moveTo(x + 7 * k, y + 15 * k); g.lineTo(x + 19 * k, y + 21 * k); g.moveTo(x - 3 * k, y + 25 * k); g.lineTo(x - 14 * k, y + 30 * k); g.stroke(); g.restore();
};

// ================= signature hats =================
export function wardHat(g: G, s: CharSpec, hx: number, hy: number, L: string): boolean {
  const X = (d: number) => hx + d, Y = (d: number) => hy + d, w = s.wear ?? 0;
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = L;
  const done = () => { g.restore(); return true; };
  if (s.hat === 'wigCurls') { // a powdered court wig: a high rolled crown, three fat side curls a side, a black ribbon
    const c = s.hatCol ?? '#EFE6D2', dk = shade(c, 0.74);
    g.fillStyle = '#23202A'; g.lineWidth = 5;
    for (const d of [-1, 1]) { blob(g, [[X(d * 70), Y(66)], [X(d * 96), Y(58), X(d * 112), Y(78)], [X(d * 98), Y(88)], [X(d * 108), Y(104)], [X(d * 84), Y(98), X(d * 72), Y(78)]]); g.fill(); g.stroke(); }
    const cap = () => blob(g, [[X(-88), Y(6)], [X(-104), Y(-62), X(-66), Y(-112), X(-14), Y(-114)], [X(-4), Y(-114), X(0), Y(-106)], [X(6), Y(-116), X(18), Y(-114)], [X(72), Y(-110), X(106), Y(-60), X(88), Y(6)],
      [X(76), Y(-16), X(70), Y(-38)], [X(48), Y(-76), X(0), Y(-64)], [X(-48), Y(-76), X(-70), Y(-38)], [X(-76), Y(-16), X(-88), Y(6)]]);
    g.fillStyle = c; cap(); g.fill(); g.save(); cap(); g.clip(); side(g, s, X(-100), X(100), Y(-120), Y(10), 0.26);
    g.strokeStyle = dk; g.lineWidth = 3;
    for (let i = 0; i < 6; i++) for (const d of [-1, 1]) { g.beginPath(); g.moveTo(X(d * (4 + i * 3)), Y(-108 + i * 2)); g.bezierCurveTo(X(d * (20 + i * 9)), Y(-104 + i * 5), X(d * (46 + i * 8)), Y(-78 + i * 9), X(d * (58 + i * 6)), Y(-36 + i * 6)); g.stroke(); }
    g.restore(); shine(g, X(-58), Y(-66), X(-46), Y(-92), X(-18), Y(-100), 7, 0.6); g.lineWidth = 7.5; cap(); g.stroke();
    for (const d of [-1, 1]) for (let i = 2; i >= 0; i--) {
      const x = X(d * (90 - i * 2)), y = Y(-12 + i * 29), rx = 25 - i * 2, ry = 17 - i;
      g.fillStyle = c; g.strokeStyle = L; g.beginPath(); g.ellipse(x, y, rx, ry, d * 0.12, 0, 7); g.fill(); g.lineWidth = 6; g.stroke();
      g.strokeStyle = dk; g.lineWidth = 3.2; g.beginPath(); for (let k = 0; k <= 26; k++) { const a = k * 0.36, r = 1 - k / 30; g.lineTo(x + d * 5 + Math.cos(a) * rx * 0.62 * r, y + Math.sin(a) * ry * 0.66 * r); } g.stroke();
    }
    return done();
  }
  if (s.hat === 'tankhelm') { // a padded leather crew helmet: fat ribs, ear cups, goggles pushed up
    const c = s.hatCol ?? '#3A302A', lt = shade(c, 1.5);
    const cap = () => blob(g, [[X(-92), Y(40)], [X(-108), Y(-40), X(-84), Y(-116), X(0), Y(-118)], [X(84), Y(-116), X(108), Y(-40), X(92), Y(40)], [X(80), Y(48), X(68), Y(36)],
      [X(74), Y(-14), X(62), Y(-42)], [X(0), Y(-62), X(-62), Y(-42)], [X(-74), Y(-14), X(-68), Y(36)], [X(-80), Y(48), X(-92), Y(40)]]);
    g.fillStyle = c; cap(); g.fill(); g.save(); cap(); g.clip();
    for (const d of [-56, -28, 0, 28, 56]) {
      g.strokeStyle = L; g.lineWidth = 25; g.beginPath(); g.moveTo(X(d * 0.95), Y(-40)); g.quadraticCurveTo(X(d * 1.08), Y(-92), X(d * 0.7), Y(-122)); g.stroke(); g.strokeStyle = shade(c, 1.16); g.lineWidth = 18; g.stroke();
      g.strokeStyle = lt; g.lineWidth = 3.5; g.beginPath(); g.moveTo(X(d * 0.95 - 4), Y(-58)); g.quadraticCurveTo(X(d * 1.08 - 4), Y(-88), X(d * 0.75 - 3), Y(-106)); g.stroke();
    }
    side(g, s, X(-104), X(104), Y(-120), Y(50), 0.4); g.restore(); g.strokeStyle = L; g.lineWidth = 7.5; cap(); g.stroke();
    for (const d of [-1, 1]) { g.fillStyle = shade(c, 0.85); g.lineWidth = 6; g.beginPath(); g.ellipse(X(d * 86), Y(16), 17, 25, d * 0.1, 0, 7); g.fill(); g.stroke(); g.fillStyle = lt; g.beginPath(); g.arc(X(d * 87), Y(16), 5.5, 0, 7); g.fill(); g.lineWidth = 2.6; g.stroke(); }
    goggles(g, hx, s.goggles === 'on' ? Y(-8) : Y(-70), L, s.trim ?? '#B4873E'); return done();
  }
  if (s.hat === 'earflaps') { g.translate(0, -17); // a trapper cap: a wool crown, a deep fleece brim, flaps hanging loose
    const c = s.hatCol ?? '#A63A2C', f = s.furCol ?? '#EADBBE';
    for (const d of [-1, 1]) {
      const fl = () => blob(g, [[X(d * 66), Y(-30)], [X(d * 112), Y(-34), X(d * 110), Y(30)], [X(d * 106), Y(62), X(d * 84), Y(60)], [X(d * 70), Y(54), X(d * 70), Y(20)]]);
      g.fillStyle = f; g.strokeStyle = L; fl(); g.fill(); g.lineWidth = 6; g.stroke(); g.strokeStyle = shade(f, 0.76); g.lineWidth = 3; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(X(d * (80 + hsh(i) * 20)), Y(-12 + i * 11), 5, 0.3, 2.6); g.stroke(); }
      g.strokeStyle = L; g.lineWidth = 4; g.beginPath(); g.moveTo(X(d * 88), Y(60)); g.quadraticCurveTo(X(d * 96), Y(74), X(d * 88), Y(88)); g.stroke();
    }
    const cr = () => blob(g, [[X(-84), Y(-40)], [X(-88), Y(-122), X(88), Y(-122), X(84), Y(-40)]]); g.fillStyle = c; cr(); g.fill(); g.save(); cr(); g.clip();
    if (s.check) { g.fillStyle = s.check; for (let i = -5; i < 6; i++) g.fillRect(X(i * 32), Y(-125), 16, 100); g.globalAlpha = 0.55; for (let j = 0; j < 4; j++) g.fillRect(X(-95), Y(-118 + j * 32), 190, 16); g.globalAlpha = 1; }
    side(g, s, X(-90), X(90), Y(-125), Y(-30), 0.35); g.restore(); g.lineWidth = 7; cr(); g.stroke();
    const br = () => {
      g.beginPath();
      for (let i = 0; i <= 18; i++) { const u = i / 18, x = X(-98 + 196 * u), y = Y(-66 + (u * 2 - 1) ** 2 * 12); if (!i) g.moveTo(x, y); else g.quadraticCurveTo(x - 5.5, y - 12, x, y); }
      for (let i = 18; i >= 0; i--) { const u = i / 18, x = X(-98 + 196 * u), y = Y(-34 + (u * 2 - 1) ** 2 * 14); g.quadraticCurveTo(x + 5.5, y + 9, x, y); } g.closePath();
    };
    g.fillStyle = f; br(); g.fill(); g.lineWidth = 6.5; g.stroke(); g.strokeStyle = shade(f, 0.76); g.lineWidth = 3; for (let i = 0; i < 13; i++) { g.beginPath(); g.arc(X(-84 + i * 14), Y(-50 + hsh(i) * 8), 5, 0.4, 2.7); g.stroke(); }
    if (s.goggles) goggles(g, hx, s.goggles === 'on' ? Y(-8) : Y(-74), L, s.trim ?? '#5A3A22'); return done();
  }
  if (s.hat === 'shakoTall') { g.translate(0, -10); // a guardsman's shako, taller than his face. wear > 0.4: crushed on one side, cracked, the plume broken
    const c = s.hatCol ?? '#26222C', bend = w * 22, T = -156, old = w > 0.4;
    const pl = old ? () => blob(g, [[X(0 + bend), Y(T + 4)], [X(-12 + bend), Y(T - 14), X(4 + bend), Y(T - 24)], [X(22 + bend), Y(T - 30), X(44 + bend), Y(T - 10)], [X(50 + bend), Y(T + 6), X(38 + bend), Y(T + 12)], [X(26 + bend), Y(T - 6), X(14 + bend), Y(T + 4)]])
      : () => blob(g, [[X(-8), Y(T + 6)], [X(-26), Y(T - 22), X(-8), Y(T - 46)], [X(2), Y(T - 54), X(10), Y(T - 46)], [X(26), Y(T - 22), X(8), Y(T + 6)]]);
    g.fillStyle = s.trim ?? '#C8322E'; pl(); g.fill(); g.lineWidth = 5.5; g.stroke(); g.strokeStyle = 'rgba(255,220,200,0.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(X(-4 + bend), Y(T - 6)); g.lineTo(X(2 + bend * 1.2), Y(T - (old ? 18 : 36))); g.stroke(); g.strokeStyle = L;
    const b = () => blob(g, old
      ? [[X(-70), Y(-44)], [X(-84), Y(-110), X(-72 + bend), Y(T + 8)], [X(-10 + bend), Y(T - 12), X(34 + bend), Y(T + 2)], [X(52 + bend), Y(T + 20)], [X(62 + bend), Y(T + 14), X(72 + bend), Y(T + 34)], [X(80), Y(-100), X(70), Y(-44)], [X(0), Y(-66), X(-70), Y(-44)]]
      : [[X(-70), Y(-44)], [X(-76), Y(-110), X(-84), Y(T + 6)], [X(0), Y(T - 14), X(84), Y(T + 6)], [X(76), Y(-110), X(70), Y(-44)], [X(0), Y(-66), X(-70), Y(-44)]]);
    g.fillStyle = c; b(); g.fill(); g.save(); b(); g.clip(); side(g, s, X(-90), X(96), Y(T - 20), Y(-30), 0.5); shine(g, X(-58), Y(-70), X(-68), Y(-110), X(-58 + bend * 0.8), Y(T + 26), 8, 0.26); g.restore(); g.lineWidth = 7.5; b(); g.stroke();
    g.strokeStyle = shade(c, 2.1); g.lineWidth = 4; g.beginPath(); g.moveTo(X(-68), Y(-56)); g.quadraticCurveTo(X(0), Y(-78), X(68), Y(-56)); g.stroke(); g.strokeStyle = L;
    const bx = X(bend * 0.4), by = Y(-108); g.fillStyle = '#E2AE3A'; g.lineWidth = 4; g.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 15 : 25; g.lineTo(bx + Math.cos(a) * r, by + Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke();
    g.fillStyle = s.accent; g.lineWidth = 3; g.beginPath(); g.arc(bx, by, 9, 0, 7); g.fill(); g.stroke();
    g.lineWidth = 8; g.beginPath(); g.moveTo(X(-66), Y(-66)); g.quadraticCurveTo(X(0), Y(-52 - 12 * (1 - w)), X(66), Y(-66)); g.stroke(); g.strokeStyle = '#E2AE3A'; g.lineWidth = 4.5; g.setLineDash([7, 3]); g.stroke(); g.setLineDash([]);
    g.fillStyle = shade(c, 0.8); g.strokeStyle = L; g.lineWidth = 6; blob(g, [[X(-72), Y(-46)], [X(0), Y(-70), X(72), Y(-46)], [X(0), Y(-30), X(-72), Y(-46)]]); g.fill(); g.stroke(); shine(g, X(-44), Y(-48), X(-10), Y(-55), X(20), Y(-53), 3.5, 0.5);
    if (w > 0.2) cracks(g, X(-46), Y(-146), 1, '#0B080C'); if (w > 0.6) cracks(g, X(50), Y(-108), 0.8, '#0B080C'); return done();
  }
  if (s.hat === 'mobcap') { // a market woman's frilled cap: a puffed crown, a deep ruffle all round the face, a ribbon
    const c = s.hatCol ?? '#F3E9D2', dk = shade(c, 0.76), N = 16, A0 = Math.PI * 1.12, AS = Math.PI * 1.24;
    const pt = (u: number, r: number): [number, number] => { const a = A0 - AS * u; return [X(Math.cos(a) * r), Y(-6 - Math.sin(a) * r * 0.98)]; };
    const ring = () => {
      g.beginPath();
      for (let i = 0; i <= N; i++) { const [x, y] = pt(i / N, 95); if (!i) g.moveTo(x, y); else { const [mx, my] = pt((i - 0.5) / N, 113); g.quadraticCurveTo(mx, my, x, y); } }
      for (let i = N; i >= 0; i--) { const [x, y] = pt(i / N, 70); if (i === N) g.lineTo(x, y); else { const [mx, my] = pt((i + 0.5) / N, 62); g.quadraticCurveTo(mx, my, x, y); } } g.closePath();
    };
    g.fillStyle = shade(c, 0.94); g.beginPath(); g.ellipse(X(0), Y(-86), 66, 44, 0, Math.PI, 0); g.closePath(); g.fill(); g.lineWidth = 7; g.stroke(); g.strokeStyle = dk; g.lineWidth = 3;
    for (const d of [-40, -15, 15, 40]) { g.beginPath(); g.moveTo(X(d), Y(-92)); g.quadraticCurveTo(X(d * 1.1), Y(-112), X(d * 0.5), Y(-124)); g.stroke(); }
    g.fillStyle = c; ring(); g.fill(); g.save(); ring(); g.clip(); side(g, s, X(-110), X(110), Y(-120), Y(60), 0.25); g.strokeStyle = dk; g.lineWidth = 2.8; for (let i = 1; i < N; i++) { const [x0, y0] = pt(i / N, 74), [x1, y1] = pt(i / N, 93); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); } g.restore();
    g.strokeStyle = L; g.lineWidth = 6.5; ring(); g.stroke();
    g.fillStyle = s.trim ?? '#B23A4A'; g.lineWidth = 4.5; for (const d of [-1, 1]) { blob(g, [[X(0), Y(-97)], [X(d * 12), Y(-118), X(d * 32), Y(-114)], [X(d * 36), Y(-94), X(d * 28), Y(-84)], [X(d * 10), Y(-86), X(0), Y(-97)]]); g.fill(); g.stroke(); } g.beginPath(); g.arc(X(0), Y(-97), 7.5, 0, 7); g.fill(); g.stroke(); return done();
  }
  if (s.hat === 'newsboy') { g.translate(0, -25); // an eight-panel cap two sizes too big, slumped to one side
    const c = s.hatCol ?? '#B4532E', dk = shade(c, 0.66);
    const cr = () => blob(g, [[X(-84), Y(-34)], [X(-122), Y(-62), X(-108), Y(-112), X(-30), Y(-124)], [X(58), Y(-134), X(120), Y(-102), X(106), Y(-56)], [X(100), Y(-40), X(82), Y(-34)], [X(0), Y(-62), X(-84), Y(-34)]]);
    g.fillStyle = c; cr(); g.fill(); g.save(); cr(); g.clip();
    if (s.check) { g.strokeStyle = s.check; g.lineWidth = 4; g.globalAlpha = 0.5; for (let i = -8; i < 9; i++) { g.beginPath(); g.moveTo(X(i * 17 - 20), Y(-140)); g.lineTo(X(i * 17 + 8), Y(-20)); g.moveTo(X(-130), Y(-84 + i * 14)); g.lineTo(X(130), Y(-92 + i * 14)); g.stroke(); } g.globalAlpha = 1; }
    side(g, s, X(-118), X(116), Y(-136), Y(-30), 0.38); g.restore();
    g.strokeStyle = dk; g.lineWidth = 3.4; for (const [x, y, qx] of [[-92, -52, -70], [-50, -50, -40], [2, -54, 2], [56, -50, 44], [96, -54, 74]]) { g.beginPath(); g.moveTo(X(x), Y(y)); g.quadraticCurveTo(X(qx), Y(-96), X(4), Y(-122)); g.stroke(); } shine(g, X(-84), Y(-82), X(-70), Y(-104), X(-36), Y(-111), 6, 0.32);
    g.strokeStyle = L; g.lineWidth = 7.5; cr(); g.stroke(); g.fillStyle = dk; g.lineWidth = 4; g.beginPath(); g.ellipse(X(4), Y(-125), 10, 6, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = shade(c, 0.86); g.lineWidth = 6.5; blob(g, [[X(-82), Y(-40)], [X(-8), Y(-66), X(74), Y(-40)], [X(58), Y(-16), X(-12), Y(-22)], [X(-84), Y(-20), X(-82), Y(-40)]]); g.fill(); g.stroke(); stitch(g, () => { g.beginPath(); g.moveTo(X(-70), Y(-34)); g.quadraticCurveTo(X(-6), Y(-34), X(62), Y(-34)); });
    if (w > 0.3) patch(g, X(46), Y(-84), 26, 20, 0.2, shade(c, 1.35), L); return done();
  }
  if (s.hat === 'stationcap') { g.translate(0, -19); // a railwayman's cap: a wide drum crown, gold braid, a brass winged badge, a gloss peak
    const c = s.hatCol ?? '#22304E', gold = s.trim ?? '#E2AE3A';
    const cr = () => blob(g, [[X(-76), Y(-44)], [X(-82), Y(-70), X(-106), Y(-92)], [X(-100), Y(-122), X(0), Y(-124)], [X(100), Y(-122), X(106), Y(-92)], [X(82), Y(-70), X(76), Y(-44)], [X(0), Y(-64), X(-76), Y(-44)]]);
    g.fillStyle = c; cr(); g.fill(); g.save(); cr(); g.clip(); g.fillStyle = shade(c, 0.72); g.beginPath(); g.ellipse(X(0), Y(-66), 96, 16, 0, Math.PI, 0); g.lineTo(X(96), Y(-30)); g.lineTo(X(-96), Y(-30)); g.fill(); side(g, s, X(-106), X(106), Y(-126), Y(-36), 0.42); g.restore();
    shine(g, X(-86), Y(-96), X(-50), Y(-113), X(-6), Y(-114), 5, 0.4); g.lineWidth = 7.5; cr(); g.stroke();
    g.strokeStyle = gold; g.lineWidth = 4; g.beginPath(); g.moveTo(X(-78), Y(-60)); g.quadraticCurveTo(X(0), Y(-80), X(78), Y(-60)); g.stroke(); g.lineWidth = 2.4; g.beginPath(); g.moveTo(X(-94), Y(-84)); g.quadraticCurveTo(X(0), Y(-104), X(94), Y(-84)); g.stroke(); g.strokeStyle = L;
    g.fillStyle = gold; g.lineWidth = 3.4; for (const d of [-1, 1]) { blob(g, [[X(d * 6), Y(-80)], [X(d * 24), Y(-96), X(d * 40), Y(-92)], [X(d * 34), Y(-82)], [X(d * 24), Y(-78)], [X(d * 14), Y(-70), X(d * 6), Y(-74)]]); g.fill(); g.stroke(); } g.beginPath(); g.arc(X(0), Y(-80), 12, 0, 7); g.fill(); g.stroke();
    g.lineWidth = 2.2; g.beginPath(); g.arc(X(0), Y(-80), 5, 0, 7); for (let i = 0; i < 6; i++) { const a = i * 1.047; g.moveTo(X(Math.cos(a) * 5), Y(-80 + Math.sin(a) * 5)); g.lineTo(X(Math.cos(a) * 11), Y(-80 + Math.sin(a) * 11)); } g.stroke();
    g.fillStyle = '#14121A'; g.lineWidth = 6; blob(g, [[X(-78), Y(-44)], [X(0), Y(-66), X(78), Y(-44)], [X(54), Y(-22), X(0), Y(-24)], [X(-54), Y(-22), X(-78), Y(-44)]]); g.fill(); g.stroke(); shine(g, X(-44), Y(-40), X(-8), Y(-48), X(34), Y(-44), 4.5, 0.6); return done();
  }
  g.restore(); return false;
}

// ================= hair and moustaches =================
// hair beside the face, under any hat. Call inside the head clip
export function sideHair(g: G, s: CharSpec, hx: number, hy: number) {
  if (!s.sideHair) return; g.fillStyle = s.sideHair;
  for (const d of [-1, 1]) { blob(g, [[hx + d * 96, hy - 60], [hx + d * 50, hy - 60], [hx + d * 62, hy - 34, hx + d * 60, hy - 12], [hx + d * 66, hy + 6], [hx + d * 70, hy - 2], [hx + d * 74, hy + 16], [hx + d * 80, hy + 4], [hx + d * 96, hy + 14]]); g.fill(); }
  g.strokeStyle = shade(s.sideHair, 0.62); g.lineWidth = 2.6; for (const d of [-1, 1]) for (const k of [0, 8]) { g.beginPath(); g.moveTo(hx + d * (62 + k), hy - 46); g.quadraticCurveTo(hx + d * (70 + k), hy - 24, hx + d * (68 + k), hy - 6); g.stroke(); }
}
// how far the mouth moves down to sit under each moustache
export const STACHE_DROP: Record<string, number> = { handlebar: 15, walrus: 20, pencil: 7, brushy: 13 };
// stacheK sizes it, stacheTw lifts the tips (rad): a twitch, or both tips springing up in a shock
export function moustache(g: G, s: CharSpec, x: number, y: number, L: string) {
  const c = s.stacheCol ?? '#5A3420', k = s.stacheK ?? 1, tw = s.stacheTw ?? 0;
  g.save(); g.translate(x, y); g.scale(k, k); g.lineJoin = 'round'; g.lineCap = 'round';
  for (const d of [-1, 1]) {
    g.save(); g.scale(d, 1); g.rotate(-tw); g.strokeStyle = L; g.fillStyle = c;
    if (s.stache === 'handlebar') { blob(g, [[0, -4], [16, -13, 34, -2], [48, 8, 60, -6], [64, -16, 57, -23], [50, -22, 51, -15], [58, -32, 70, -20], [76, 2, 54, 15], [28, 22, 0, 8]]); g.fill(); g.lineWidth = 5; g.stroke(); g.strokeStyle = shade(c, 1.5); g.lineWidth = 3; g.beginPath(); g.moveTo(8, -1); g.quadraticCurveTo(26, -3, 42, 7); g.stroke(); }
    else if (s.stache === 'walrus') { blob(g, [[0, -8], [26, -16, 46, 4], [58, 20, 52, 32], [44, 26], [40, 36], [32, 27], [26, 34], [18, 22], [8, 26], [0, 14]]); g.fill(); g.lineWidth = 5; g.stroke(); g.strokeStyle = shade(c, 0.62); g.lineWidth = 2.4; for (const q of [10, 22, 34]) { g.beginPath(); g.moveTo(q * 0.8, -4 + q * 0.1); g.quadraticCurveTo(q, 8, q + 3, 20); g.stroke(); } }
    else if (s.stache === 'pencil') { g.lineWidth = 6; g.beginPath(); g.moveTo(4, 0); g.quadraticCurveTo(18, -2, 30, 8); g.stroke(); }
    else { blob(g, [[0, -6], [20, -12, 33, 4], [30, 13, 20, 12], [8, 14, 0, 9]]); g.fill(); g.lineWidth = 4.5; g.stroke(); }
    g.restore();
  }
  g.restore();
}

// ================= wrists and feet =================
// a cuff behind the hand at (x, y); a = the direction the hand points
export function cuff(g: G, s: CharSpec, x: number, y: number, a: number, L: string) {
  if (!s.cuffs) return; g.save(); g.translate(x, y); g.rotate(a); g.strokeStyle = L; g.lineWidth = 4.5; g.lineJoin = 'round'; g.fillStyle = s.cuffs;
  if (s.cuffFur) { g.beginPath(); for (let i = 0; i <= 24; i++) { const q = (i / 24) * Math.PI * 2, r = 1 + 0.12 * Math.sin(q * 7); g.lineTo(-18 + Math.cos(q) * 12 * r, Math.sin(q) * 17 * r); } g.closePath(); g.fill(); g.stroke(); }
  else {
    g.beginPath(); g.moveTo(-31, -11); g.lineTo(-12, -14.5); g.quadraticCurveTo(-8, 0, -12, 14.5); g.lineTo(-31, 11); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-16, -11); g.quadraticCurveTo(-13, 0, -16, 11); g.stroke();
    g.fillStyle = s.cuffBtn ?? '#E2AE3A'; g.strokeStyle = L; g.lineWidth = 1.8; g.beginPath(); g.arc(-23, 5, 3.2, 0, 7); g.fill(); g.stroke();
  }
  g.restore();
}
// a shoe at the foot (fx, fy), toe toward side d; (ux, uy) = unit vector up the shin
export function shoe(g: G, s: CharSpec, fx: number, fy: number, d: number, ux: number, uy: number, L: string) {
  const c = s.shoeCol ?? '#7A4A28', k = s.shoe!; g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
  const shaft = (len: number, w: number, col: string) => { g.strokeStyle = L; g.lineWidth = w + 7; g.beginPath(); g.moveTo(fx, fy - 4); g.lineTo(fx + ux * len, fy - 4 + uy * len); g.stroke(); g.strokeStyle = col; g.lineWidth = w; g.stroke(); };
  if (k === 'laced') shaft(24, 12, c); else if (k === 'riding') shaft(46, 13, c); else if (k === 'spats') shaft(20, 12, '#F2EBDC'); else if (k === 'buckle' && s.stocking) shaft(50, 9, s.stocking);
  g.strokeStyle = L; g.lineWidth = 5; const f = () => { g.beginPath(); g.moveTo(fx - d * 13, fy + 7); g.lineTo(fx - d * 12, fy - 6); g.quadraticCurveTo(fx, fy - 13, fx + d * 10, fy - 7); g.quadraticCurveTo(fx + d * 27, fy - 5, fx + d * 26, fy + 7); g.closePath(); };
  g.fillStyle = k === 'spats' ? '#1C1A20' : c; f(); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(fx + d * 13, fy - 3.5); g.quadraticCurveTo(fx + d * 20, fy - 2.5, fx + d * 22, fy + 1); g.stroke();
  if (k === 'laced') { g.strokeStyle = '#F0D9A0'; g.lineWidth = 2.4; for (const q of [6, 13, 20]) { const x = fx + ux * q, y = fy - 4 + uy * q; g.beginPath(); g.moveTo(x - 4.5, y - 2); g.lineTo(x + 4.5, y + 2); g.moveTo(x + 4.5, y - 2); g.lineTo(x - 4.5, y + 2); g.stroke(); } }
  if (k === 'buckle') { g.strokeStyle = L; g.lineWidth = 6; g.strokeRect(fx + d * 5 - 6, fy - 9, 12, 10); g.strokeStyle = '#E9C04C'; g.lineWidth = 3; g.strokeRect(fx + d * 5 - 6, fy - 9, 12, 10); }
  if (k === 'spats') { g.fillStyle = L; for (const q of [3, 10, 17]) { g.beginPath(); g.arc(fx + ux * q + d * 3, fy - 4 + uy * q, 1.9, 0, 7); g.fill(); } }
  if (k === 'riding') shine(g, fx + ux * 10 - 3, fy - 4 + uy * 10, fx + ux * 24 - 3, fy - 4 + uy * 24, fx + ux * 40 - 3, fy - 4 + uy * 40, 2.6, 0.5);
  g.restore();
}

// ================= outfits, painted inside the body clip =================
const button = (g: G, x: number, y: number, r: number, L: string, c = '#E2AE3A') => { g.fillStyle = c; g.strokeStyle = L; g.lineWidth = 1.9; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.65)'; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.35, r * 0.28, 0, 7); g.fill(); };
export function wardBody(g: G, s: CharSpec, L: string) {
  const c = s.coat, a = s.accent, tr = s.trim ?? '#E2AE3A', M = (f: (X: (x: number) => number, d: number) => void) => { f((x) => x, 1); f((x) => 256 - x, -1); };
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = L;
  if (s.outfit === 'dungarees') { // hero: striped railway bib over a work shirt, brass clips, a spanner in the pocket
    g.fillStyle = a; g.fillRect(56, 174, 144, 64); g.strokeStyle = shade(a, 0.72); g.lineWidth = 2; for (let x = 62; x < 200; x += 11) { g.beginPath(); g.moveTo(x, 176); g.lineTo(x - 3, 238); g.stroke(); }
    const bib = () => blob(g, [[98, 210], [158, 210], [162, 246], [204, 250], [204, 330], [52, 330], [52, 250], [94, 246]]); g.fillStyle = c; bib(); g.fill(); g.save(); bib(); g.clip(); g.strokeStyle = s.check ?? 'rgba(255,255,255,0.5)'; g.lineWidth = 2.6; for (let x = 56; x < 204; x += 10) { g.beginPath(); g.moveTo(x, 206); g.lineTo(x, 330); g.stroke(); } g.restore();
    g.strokeStyle = L; g.lineWidth = 4; bib(); g.stroke();
    M((X) => { g.strokeStyle = L; g.lineWidth = 13; g.beginPath(); g.moveTo(X(106), 214); g.lineTo(X(94), 178); g.stroke(); g.strokeStyle = c; g.lineWidth = 7; g.stroke(); button(g, X(106), 218, 5.5, L); });
    g.strokeStyle = L; g.lineWidth = 8; g.beginPath(); g.moveTo(136, 232); g.lineTo(140, 210); g.stroke(); g.strokeStyle = '#B9C0C8'; g.lineWidth = 4; g.stroke();
    g.fillStyle = c; g.strokeStyle = L; g.lineWidth = 3; g.beginPath(); g.roundRect(110, 226, 36, 26, 4); g.fill(); g.stroke(); stitch(g, () => { g.beginPath(); g.moveTo(113, 232); g.lineTo(143, 232); });
    g.fillStyle = '#5A3822'; g.lineWidth = 3; g.fillRect(52, 266, 152, 15); g.strokeRect(50, 266, 156, 15); g.fillStyle = '#E2AE3A'; g.beginPath(); g.roundRect(114, 262, 28, 23, 4); g.fill(); g.stroke(); g.fillStyle = '#5A3822'; g.fillRect(121, 268, 14, 11);
  } else if (s.outfit === 'flannel') { // hero: buffalo check, a tool belt, braces
    g.fillStyle = s.check ?? '#1E1A1E'; for (let i = 0; i < 8; i++) g.fillRect(52 + i * 22, 174, 11, 150); g.globalAlpha = 0.6; for (let j = 0; j < 8; j++) g.fillRect(50, 180 + j * 22, 156, 11); g.globalAlpha = 1;
    g.lineWidth = 3.4; g.beginPath(); g.moveTo(128, 196); g.lineTo(128, 290); g.stroke(); for (const y of [214, 236, 254]) button(g, 128, y, 4, L, '#F2EBDC');
    M((X) => { g.fillStyle = c; g.strokeStyle = L; blob(g, [[X(128), 198], [X(112), 180], [X(96), 184], [X(106), 210]]); g.fill(); g.lineWidth = 3.4; g.stroke(); });
    M((X) => { g.strokeStyle = L; g.lineWidth = 11; g.beginPath(); g.moveTo(X(92), 180); g.lineTo(X(98), 272); g.stroke(); g.strokeStyle = a; g.lineWidth = 6; g.stroke(); });
    g.fillStyle = '#6B4326'; g.strokeStyle = L; g.lineWidth = 3; g.fillRect(50, 266, 156, 16); g.strokeRect(48, 266, 160, 16); g.beginPath(); g.roundRect(76, 270, 24, 28, 4); g.fill(); g.stroke(); g.fillStyle = '#E2AE3A'; g.beginPath(); g.roundRect(116, 262, 24, 23, 4); g.fill(); g.stroke();
  } else if (s.outfit === 'courtcoat') { // hero with ideas: an open coat with leaf embroidery over a bright waistcoat, a satchel strap
    g.fillStyle = a; g.fillRect(92, 176, 72, 124); g.strokeStyle = shade(a, 0.75); g.lineWidth = 2; for (const x of [104, 116, 140, 152]) { g.beginPath(); g.moveTo(x, 200); g.lineTo(x, 296); g.stroke(); } for (const y of [240, 258, 276]) button(g, 128, y, 4.2, L);
    M((X, d) => {
      const f = () => blob(g, [[X(50), 174], [X(104), 180], [X(112), 222, X(98), 330], [X(50), 330]]); g.fillStyle = c; f(); g.fill(); g.strokeStyle = L; g.lineWidth = 4; f(); g.stroke();
      g.strokeStyle = tr; g.lineWidth = 2.4; g.beginPath(); g.moveTo(X(96), 194); g.quadraticCurveTo(X(102), 240, X(90), 300); g.stroke(); g.fillStyle = tr; for (let i = 0; i < 7; i++) for (const q of [-1, 1]) { const y = 202 + i * 14, x = X(98.5 - Math.abs(i - 2) * 0.9); g.beginPath(); g.ellipse(x + q * 5, y, 5, 2.5, q * d * 0.7, 0, 7); g.fill(); }
      g.fillStyle = shade(c, 0.82); g.strokeStyle = L; g.lineWidth = 3; blob(g, [[X(66), 262], [X(88), 262], [X(87), 276], [X(77), 281], [X(67), 276]]); g.fill(); g.stroke(); button(g, X(77), 272, 2.8, L);
    });
    g.strokeStyle = L; g.lineWidth = 11; g.beginPath(); g.moveTo(160, 180); g.lineTo(80, 292); g.stroke(); g.strokeStyle = '#7A4A28'; g.lineWidth = 6; g.stroke(); stitch(g, () => { g.beginPath(); g.moveTo(160, 180); g.lineTo(80, 292); }, 'rgba(255,220,170,0.7)', 1.6);
    g.fillStyle = s.neck ?? '#FBF6EA'; g.strokeStyle = L; g.lineWidth = 4; blob(g, [[106, 184], [128, 178, 150, 184], [146, 198, 138, 202], [146, 222], [128, 234], [110, 222], [118, 202], [110, 198, 106, 184]]); g.fill(); g.stroke(); g.lineWidth = 2.4; g.beginPath(); g.moveTo(118, 202); g.lineTo(138, 202); g.moveTo(124, 206); g.lineTo(121, 224); g.moveTo(133, 206); g.lineTo(135, 224); g.stroke();
  } else if (s.outfit === 'market') { // hero: a fringed shawl with a brooch over a patched apron and a striped skirt
    g.strokeStyle = shade(c, 0.7); g.lineWidth = 7; for (let x = 56; x < 204; x += 18) { g.beginPath(); g.moveTo(x, 240); g.lineTo(x - 4, 330); g.stroke(); }
    const ap = () => blob(g, [[100, 222], [156, 222], [170, 330], [86, 330]]); g.fillStyle = '#F0E6D0'; ap(); g.fill(); g.strokeStyle = L; g.lineWidth = 4; ap(); g.stroke(); patch(g, 114, 284, 20, 20, -0.08, a, L); g.strokeStyle = L; g.lineWidth = 3; g.beginPath(); g.roundRect(134, 266, 24, 22, 4); g.stroke();
    const sh = () => blob(g, [[48, 176], [128, 196, 208, 176], [204, 214], [128, 256], [52, 214]]); g.strokeStyle = L; g.lineWidth = 2.6; for (let i = 0; i <= 14; i++) { const u = i / 14, x = 54 + 148 * u, y = 214 + (1 - Math.abs(u * 2 - 1)) * 41; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (u - 0.5) * 3, y + 12); g.stroke(); }
    g.fillStyle = a; sh(); g.fill(); g.lineWidth = 4; sh(); g.stroke(); g.strokeStyle = shade(a, 1.45); g.lineWidth = 3; g.beginPath(); g.moveTo(56, 204); g.lineTo(128, 243); g.lineTo(200, 204); g.stroke(); button(g, 128, 208, 9, L);
  } else if (s.outfit === 'tailcoat') { // rival: a loud tailcoat, satin lapels, white waistcoat, watch chain, a medal too many
    g.fillStyle = '#FBF7EE'; g.fillRect(96, 176, 64, 130); g.strokeStyle = 'rgba(60,50,70,0.3)'; g.lineWidth = 2; g.beginPath(); for (const y of [218, 236, 254, 272]) { g.moveTo(104, y - 4); g.lineTo(128, y); g.lineTo(152, y - 4); } g.stroke(); for (const y of [226, 244, 262]) button(g, 128, y, 4, L);
    M((X) => {
      const f = () => blob(g, [[X(48), 172], [X(100), 178], [X(118), 252], [X(104), 284, X(84), 330], [X(48), 330]]); g.fillStyle = c; f(); g.fill(); g.strokeStyle = L; g.lineWidth = 4; f(); g.stroke();
      g.fillStyle = a; blob(g, [[X(98), 178], [X(120), 246], [X(108), 240], [X(84), 216], [X(96), 208], [X(80), 198]]); g.fill(); g.lineWidth = 3.4; g.stroke(); for (const y of [258, 274]) button(g, X(92), y, 4.6, L);
    });
    g.strokeStyle = L; g.lineWidth = 6; g.beginPath(); g.moveTo(128, 246); g.quadraticCurveTo(142, 274, 158, 256); g.stroke(); g.strokeStyle = '#E9C04C'; g.lineWidth = 3; g.setLineDash([4, 2.5]); g.stroke(); g.setLineDash([]);
    for (const [x, k] of [[76, '#3A6CB8'], [89, '#2F8F5A']] as [number, string][]) { g.fillStyle = k; g.strokeStyle = L; g.lineWidth = 2.4; blob(g, [[x - 5, 222], [x + 5, 222], [x + 3, 236], [x - 3, 236]]); g.fill(); g.stroke(); button(g, x, 241, 6, L); }
    g.fillStyle = s.neck ?? '#1E1A22'; g.strokeStyle = L; g.lineWidth = 3.6; for (const d of [-1, 1]) { blob(g, [[128, 198], [128 + d * 24, 186], [128 + d * 27, 212]]); g.fill(); g.stroke(); } g.beginPath(); g.roundRect(121, 191, 14, 15, 4); g.fill(); g.stroke();
  } else if (s.outfit === 'furcoat') { // rival: the waistcoat peeping out of a coat that is mostly animal (the fur itself is in wardOver)
    g.fillStyle = a; g.fillRect(96, 176, 64, 150); for (const y of [230, 246, 278, 294]) button(g, 128, y, 4, L); g.strokeStyle = L; g.lineWidth = 6; g.beginPath(); g.moveTo(106, 254); g.quadraticCurveTo(128, 276, 150, 254); g.stroke(); g.strokeStyle = '#E9C04C'; g.lineWidth = 3; g.stroke();
    g.fillStyle = s.neck ?? '#FBF6EA'; g.strokeStyle = L; g.lineWidth = 3.6; blob(g, [[108, 182], [148, 182], [140, 214], [128, 222], [116, 214]]); g.fill(); g.stroke();
  }
  g.restore();
}

// ================= over the body, outside its clip: fur, patches, scuffs, the long scarf =================
export function wardOver(g: G, s: CharSpec, L: string) {
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = L;
  if (s.outfit === 'furcoat') {
    const c = s.coat, out = [[22, 184], [46, 180], [66, 200], [74, 226], [78, 254], [78, 282], [72, 306], [52, 322], [32, 326], [16, 318]], inn = [[14, 300], [17, 274], [20, 248], [24, 222], [22, 184]];
    for (const d of [-1, 1]) {
      const X = (x: number) => 128 + d * x;
      const f = () => { // every span is two tufts pushed outward
        g.beginPath(); g.moveTo(X(out[0][0]), out[0][1]); const all = [...out, ...inn];
        for (let j = 1; j < all.length; j++) for (let i = 0; i < 2; i++) {
          const [px, py] = all[j - 1], [qx, qy] = all[j], ax = px + ((qx - px) * i) / 2, ay = py + ((qy - py) * i) / 2, bx = px + ((qx - px) * (i + 1)) / 2, by = py + ((qy - py) * (i + 1)) / 2, nx = by - ay, ny = -(bx - ax), l = Math.hypot(nx, ny) || 1, k = j < out.length ? 11 : 6;
          g.quadraticCurveTo(X((ax + bx) / 2 + (nx / l) * k), (ay + by) / 2 + (ny / l) * k + 3, X(bx), by);
        }
        g.closePath();
      };
      g.fillStyle = c; f(); g.fill(); g.save(); f(); g.clip();
      for (let i = 0; i < 30; i++) { const x = X(22 + hsh(i) * 56), y = 188 + hsh(i + 40) * 130; g.strokeStyle = i % 3 ? shade(c, 0.66) : shade(c, 1.5); g.lineWidth = 3.4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 4, y + 7, x + 1, y + 14); g.stroke(); }
      if (d === (s.shadeSide ?? 1)) { g.fillStyle = 'rgba(20,10,30,0.28)'; g.fillRect(d > 0 ? 128 : 30, 170, 98, 170); } g.restore();
      g.strokeStyle = L; g.lineWidth = 6.5; f(); g.stroke();
    }
  }
  if (s.patches) { patch(g, 98, 284, 24, 21, -0.14, s.patchCol ?? '#C9974A', L); if (s.patches > 1) patch(g, 158, 238, 19, 18, 0.2, shade(s.patchCol ?? '#C9974A', 0.75), L); }
  if (s.wear && s.wear > 0.3) { g.strokeStyle = 'rgba(30,18,12,0.55)'; g.lineWidth = 2.6; for (const [x, y] of [[92, 250], [148, 268], [112, 298]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 9, y + 4); g.moveTo(x + 2, y + 5); g.lineTo(x + 8, y + 9); g.stroke(); } }
  if (s.longScarf) { // striped, fringed. scarfWind -1..1 = how far it streams and which way; scarfPh moves the ripple
    const [c1, c2] = s.longScarf, wd = s.scarfWind ?? 0, ph = s.scarfPh ?? 0, h = Math.abs(wd), dir = wd < 0 ? -1 : 1, n = 14, len = 112, x0 = 128 + dir * 24;
    const P = (u: number): [number, number] => { const q = u * len; return [x0 + dir * (q * h * 0.96 + (1 - h) * q * 0.1) + Math.sin(u * 6 - ph) * 5 * (1 - h) * u, 204 + q * (1 - h * 0.86) + Math.sin(u * 6.5 - ph) * 13 * h * u]; };
    const edge = (u: number, k: number): [number, number] => { const [a0, b0] = P(Math.max(0, u - 0.02)), [a1, b1] = P(Math.min(1, u + 0.02)), l = Math.hypot(a1 - a0, b1 - b0) || 1, [x, y] = P(u), w = 13 + 3 * u; return [x - ((b1 - b0) / l) * w * k, y + ((a1 - a0) / l) * w * k]; };
    const tail = () => { g.beginPath(); for (let i = 0; i <= n; i++) g.lineTo(...edge(i / n, 1)); for (let i = n; i >= 0; i--) g.lineTo(...edge(i / n, -1)); g.closePath(); };
    const [fx, fy] = P(0.94), [ex, ey] = P(1); for (let i = -2; i <= 2; i++) { const [x, y] = edge(1, i / 2.3); g.strokeStyle = L; g.lineWidth = 7; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (ex - fx) * 1.9, y + (ey - fy) * 1.9); g.stroke(); g.strokeStyle = i % 2 ? c1 : c2; g.lineWidth = 3; g.stroke(); }
    g.fillStyle = c1; tail(); g.fill(); g.fillStyle = c2;
    for (let i = 1; i < n - 1; i += 4) { g.beginPath(); g.moveTo(...edge(i / n, 1)); g.lineTo(...edge((i + 1) / n, 1)); g.lineTo(...edge((i + 2) / n, 1)); g.lineTo(...edge((i + 2) / n, -1)); g.lineTo(...edge((i + 1) / n, -1)); g.lineTo(...edge(i / n, -1)); g.closePath(); g.fill(); }
    g.strokeStyle = L; g.lineWidth = 5.5; tail(); g.stroke();
    const wr = () => blob(g, [[72, 188], [128, 206, 184, 188], [194, 206, 180, 216], [128, 236, 76, 216], [62, 206, 72, 188]]); g.fillStyle = c1; wr(); g.fill(); g.save(); wr(); g.clip(); g.fillStyle = c2; for (const x of [84, 116, 148, 178]) { blob(g, [[x - 7, 180], [x + 6, 180], [x + 10, 240], [x - 3, 240]]); g.fill(); } g.restore(); g.lineWidth = 6; wr(); g.stroke();
  }
  g.restore();
}
