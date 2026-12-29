// THIS FILM'S WARDROBE: Company court dress, Mughal court dress, sepoys. Body space 256 x 384, head centre (128, 112), r 80.
// References: B. West, Shah 'Alam conveying the Diwani (gold jama, jewelled turban, courtiers in yellow, green and white); Shah Alam II miniature, 1790s (patterned
// coat, pearl ropes, black heron plume on a jewelled turban); Clive's portraits (red coat, gold lace, white waistcoat, Bath star).
// seated 0-1: 0 = standing, the jama hangs to the shins; 1 = cross-legged, the skirt spread over the knees, no legs seen
import type { CharSpec } from './draw';
type G = CanvasRenderingContext2D;
const shade = (h: string, k: number) => { const n = parseInt(h.slice(1, 7), 16); const c = (v: number) => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, '0'); return '#' + c(n >> 16) + c((n >> 8) & 255) + c(n & 255); };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const blob = (g: G, pts: number[][]) => { g.beginPath(); pts.forEach((p, i) => { if (!i) g.moveTo(p[0], p[1]); else if (p.length === 2) g.lineTo(p[0], p[1]); else if (p.length === 4) g.quadraticCurveTo(p[0], p[1], p[2], p[3]); else g.bezierCurveTo(p[0], p[1], p[2], p[3], p[4], p[5]); }); g.closePath(); };
const side = (g: G, s: CharSpec, x0: number, x1: number, y0: number, y1: number, a = 0.3) => { const f = (s.shadeSide ?? 1) > 0, gr = g.createLinearGradient(f ? x0 : x1, 0, f ? x1 : x0, 0); gr.addColorStop(0, 'rgba(30,10,40,0)'); gr.addColorStop(0.55, 'rgba(30,10,40,0)'); gr.addColorStop(1, `rgba(30,10,40,${a})`); g.fillStyle = gr; g.fillRect(x0, y0, x1 - x0, y1 - y0); };
const dot = (g: G, x: number, y: number, r: number, c: string, L: string, w = 1.8) => { g.fillStyle = c; g.strokeStyle = L; g.lineWidth = w; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); };
const pearls = (g: G, p: (u: number) => [number, number], n: number, r: number, L: string) => { for (let i = 0; i <= n; i++) { const [x, y] = p(i / n); dot(g, x, y, r, '#FFFBF2', L, 1.5); g.fillStyle = 'rgba(160,140,170,0.5)'; g.beginPath(); g.arc(x + r * 0.25, y + r * 0.3, r * 0.5, 0, 7); g.fill(); } };
const gem = (g: G, x: number, y: number, rx: number, ry: number, c: string, L: string) => { g.fillStyle = '#E9B93C'; g.strokeStyle = L; g.lineWidth = 3.2; g.beginPath(); g.ellipse(x, y, rx + 5, ry + 5, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = c; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.85)'; g.beginPath(); g.arc(x - rx * 0.35, y - ry * 0.4, rx * 0.26, 0, 7); g.fill(); };
// a flowering sprig, the Mughal buti
const buti = (g: G, x: number, y: number, k: number, c1: string, c2: string) => { g.save(); g.translate(x, y); g.scale(k, k); g.strokeStyle = c2; g.lineWidth = 1.8; g.beginPath(); g.moveTo(0, 9); g.quadraticCurveTo(-1, 3, 0, -2); g.stroke(); g.fillStyle = c2; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * 4.4, 4, 4.4, 1.9, d * -0.6, 0, 7); g.fill(); } g.fillStyle = c1; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.62; g.beginPath(); g.ellipse(Math.cos(a) * 4.6, -3 + Math.sin(a) * 4.6, 3.4, 2, a, 0, 7); g.fill(); } g.restore(); };

export const isJama = (s: CharSpec) => s.outfit === 'jama';
export const isMughal = (s: CharSpec) => s.outfit === 'jama' || s.outfit === 'clive' || s.outfit === 'sepoy' || s.outfit === 'queen' || s.outfit === 'doublet';

// ---------- the skirt of the jama: behind the body, over the legs ----------
export function jamaSkirt(g: G, s: CharSpec, L: string) {
  const u = s.seated ?? 0, sw = s.skirtSw ?? 0, c = s.coat, a = s.accent, b = s.trim ?? '#B3263A';
  const hw = lerp(86, 78, u), yb = lerp(386, 342, u), yk = lerp(340, 306, u), kx = lerp(74, 104, u);
  const sk = () => blob(g, [[82, 256], [128 - kx + 4 + sw * 0.4, lerp(300, 270, u), 128 - hw + sw, yk], [128 - hw - lerp(4, 8, u) + sw, lerp(370, 332, u), 128 - hw + lerp(4, 20, u) + sw, yb], [128 + sw, yb + lerp(14, 8, u), 128 + hw - lerp(4, 20, u) + sw, yb], [128 + hw + lerp(4, 8, u) + sw, lerp(370, 332, u), 128 + hw + sw, yk], [128 + kx - 4 + sw * 0.4, lerp(300, 270, u), 174, 256]]);
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.fillStyle = c; sk(); g.fill(); g.save(); sk(); g.clip();
  if (!s.plain) for (let j = 0; j < 8; j++) for (let i = -6; i <= 6; i++) { const v = j / 7, y = lerp(268, yb - 16, v), x = 128 + sw * v + (i + (j % 2 ? 0.5 : 0)) * lerp(13, lerp(17, 20, u), v); buti(g, x, y, 0.95, b, a); }
  if (u < 0.5) { g.strokeStyle = shade(c, 0.7); g.lineWidth = 2.8; for (let i = -5; i <= 5; i++) { g.beginPath(); g.moveTo(128 + i * 8, 262); g.quadraticCurveTo(128 + i * 12, 320, 128 + i * 17 + sw, yb + 8); g.stroke(); } }
  else { g.strokeStyle = shade(c, 0.66); g.lineWidth = 3; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(128 + d * 18, 284); g.quadraticCurveTo(128 + d * 60, 288, 128 + d * 88, 322); g.stroke(); g.beginPath(); g.moveTo(128 + d * 8, 300); g.quadraticCurveTo(128 + d * 44, 312, 128 + d * 64, 340); g.stroke(); } g.beginPath(); g.moveTo(92, 334); g.quadraticCurveTo(128, 318, 164, 334); g.stroke(); }
  g.strokeStyle = b; g.lineWidth = 11; g.beginPath(); g.moveTo(128 - hw - 8 + sw, yb - 6); g.quadraticCurveTo(128 + sw, yb + lerp(10, 4, u), 128 + hw + 8 + sw, yb - 6); g.stroke(); g.strokeStyle = '#F0C850'; g.lineWidth = 2.6; g.setLineDash([4, 4]); g.stroke(); g.setLineDash([]);
  side(g, s, 20, 236, 240, 400, 0.34); g.restore(); g.strokeStyle = L; g.lineWidth = 7.5; sk(); g.stroke();
  if (s.darn) { g.save(); g.translate(128 + 40 + sw, lerp(344, 318, u)); g.rotate(0.16); g.fillStyle = '#A9803A'; g.strokeStyle = L; g.lineWidth = 2.6; g.beginPath(); g.roundRect(-11, -10, 22, 20, 2); g.fill(); g.stroke(); g.lineWidth = 1.8; g.beginPath(); for (let i = -7; i < 11; i += 6) { g.moveTo(i, -13); g.lineTo(i, -7); g.moveTo(i, 7); g.lineTo(i, 13); } g.stroke(); g.restore(); }   // a darn: the treasury is empty
  g.restore();
}

// the sash, over the waist seam: after the skirt
export function jamaSash(g: G, s: CharSpec, L: string) {
  const tr = s.trim ?? '#B3263A', u = s.seated ?? 0, w = s.bodyShape === 'bean' ? 57 : 59; g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = L; g.fillStyle = tr;
  const yb = lerp(340, 326, u), dx = (s.skirtSw ?? 0) * 0.6; g.lineWidth = 4; blob(g, [[114, 270], [142, 270], [149 + dx, yb], [109 + dx, yb]]); g.fill(); g.stroke(); g.fillStyle = '#F0C850'; g.fillRect(112 + dx * 0.8, yb - 22, 34, 5); for (let i = 0; i < 4; i++) buti(g, 117 + dx + i * 7.6, yb - 9, 0.7, '#F0C850', '#2E7A54');
  g.fillStyle = tr; g.lineWidth = 6; blob(g, [[128 - w, 252], [128, 264, 128 + w, 252], [128 + w + 6, 264, 128 + w, 277], [128, 290, 128 - w, 277], [128 - w - 6, 264, 128 - w, 252]]); g.fill(); g.stroke(); g.strokeStyle = shade(tr, 0.62); g.lineWidth = 2.4; for (const y of [260, 268]) { g.beginPath(); g.moveTo(128 - w + 2, y); g.quadraticCurveTo(128, y + 12, 128 + w - 2, y); g.stroke(); }
  g.restore();
}
export function mughalBody(g: G, s: CharSpec, L: string) {
  const c = s.coat, a = s.accent, tr = s.trim ?? '#B3263A', M = (f: (X: (x: number) => number, d: number) => void) => { f((x) => x, 1); f((x) => 256 - x, -1); };
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = L;
  if (s.outfit === 'jama') { // a crossed, side-tied bodice with sprigs, a long sash, ropes of pearls
    if (!s.plain) for (let j = 0; j < 6; j++) for (let i = -4; i <= 4; i++) buti(g, 128 + (i + (j % 2 ? 0.5 : 0)) * 17, 190 + j * 17, 0.95, tr, a);
    g.strokeStyle = L; g.lineWidth = 4; g.beginPath(); g.moveTo(104, 178); g.quadraticCurveTo(120, 220, 168, 238); g.stroke(); g.strokeStyle = '#F0C850'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(98, 180); g.quadraticCurveTo(116, 226, 166, 244); g.stroke();
    g.strokeStyle = tr; g.lineWidth = 4; for (const q of [0, 8]) { g.beginPath(); g.moveTo(167, 238); g.quadraticCurveTo(176 + q, 248, 170 + q, 262); g.stroke(); }
    if (s.jewels) { pearls(g, (u) => [lerp(92, 164, u), 186 + Math.sin(u * Math.PI) * 30], 13, 3.6, L); pearls(g, (u) => [lerp(84, 172, u), 188 + Math.sin(u * Math.PI) * 54], 17, 4, L); gem(g, 128, 246, 8, 10, '#1E9A6A', L); gem(g, 128, 217, 5, 6, '#C8242E', L); }
  } else if (s.outfit === 'clive') { // scarlet coat, deep blue lapels looped with gold lace, white waistcoat edged in gold, cravat, the star of the Bath
    g.fillStyle = '#FBF5E6'; g.fillRect(90, 176, 76, 130); g.strokeStyle = '#E2AE3A'; g.lineWidth = 5; g.beginPath(); g.moveTo(128, 206); g.lineTo(128, 300); g.stroke(); g.strokeStyle = L; g.lineWidth = 1.6; for (const d of [-3.4, 3.4]) { g.beginPath(); g.moveTo(128 + d, 206); g.lineTo(128 + d, 300); g.stroke(); } for (const y of [232, 250, 268, 286]) dot(g, 128, y, 4, '#F0C850', L);
    M((X) => {
      const f = () => blob(g, [[X(44), 172], [X(102), 178], [X(116), 224, X(96), 332], [X(44), 332]]); g.fillStyle = c; f(); g.fill(); g.strokeStyle = L; g.lineWidth = 4; f(); g.stroke();
      const l = () => blob(g, [[X(104), 180], [X(115), 226, X(100), 304], [X(88), 298], [X(98), 232, X(90), 186]]); g.fillStyle = a; l(); g.fill(); g.strokeStyle = '#E9B93C'; g.lineWidth = 4.2; l(); g.stroke(); g.strokeStyle = L; g.lineWidth = 1.6; l(); g.stroke();
      for (const y of [204, 222, 240, 258, 276]) { g.strokeStyle = '#F0C850'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(X(82), y); g.lineTo(X(104), y + 1); g.stroke(); dot(g, X(83), y, 3.6, '#F6D468', L, 1.6); }
      g.strokeStyle = '#E9B93C'; g.lineWidth = 3; g.beginPath(); g.moveTo(X(56), 278); g.lineTo(X(78), 280); g.moveTo(X(57), 285); g.lineTo(X(78), 287); g.stroke();
    });
    if (!s.noStar) { g.fillStyle = '#EEF1F6'; g.strokeStyle = L; g.lineWidth = 2; g.beginPath(); for (let i = 0; i < 16; i++) { const q = (i / 16) * Math.PI * 2, r = i % 2 ? 7 : 14; g.lineTo(170 + Math.cos(q) * r, 250 + Math.sin(q) * r); } g.closePath(); g.fill(); g.stroke(); dot(g, 170, 250, 5, '#C8242E', L, 1.6); }
    g.fillStyle = '#FFFDF6'; g.strokeStyle = L; g.lineWidth = 4; blob(g, [[104, 182], [128, 176, 152, 182], [148, 200], [154, 218], [142, 214], [140, 234], [128, 226], [116, 234], [114, 214], [102, 218], [108, 200]]); g.fill(); g.stroke(); g.lineWidth = 2.2; g.beginPath(); for (const x of [118, 128, 138]) { g.moveTo(x, 198); g.lineTo(x + (x - 128) * 0.3, 222); } g.stroke();
  } else if (s.outfit === 'doublet') { // a London merchant, 1600: a close doublet with a row of buttons, slashed panes, a chain of office
    g.strokeStyle = shade(c, 0.55); g.lineWidth = 3; for (const x of [84, 100, 156, 172]) { g.beginPath(); g.moveTo(x, 186); g.quadraticCurveTo(x + (x < 128 ? -4 : 4), 240, x + (x < 128 ? 6 : -6), 300); g.stroke(); }
    g.strokeStyle = a; g.lineWidth = 4; g.beginPath(); g.moveTo(128, 196); g.lineTo(128, 296); g.stroke(); for (const y of [206, 220, 234, 248, 262, 276]) dot(g, 128, y, 4, '#F0C850', L);
    for (const d of [-1, 1]) for (const y of [206, 226, 246]) { g.fillStyle = a; g.strokeStyle = L; g.lineWidth = 1.8; g.beginPath(); g.ellipse(128 + d * 27, y, 3, 8, d * 0.25, 0, 7); g.fill(); g.stroke(); }
    if (s.jewels) { g.strokeStyle = L; g.lineWidth = 8; g.beginPath(); g.moveTo(80, 196); g.quadraticCurveTo(128, 276, 176, 196); g.stroke(); g.strokeStyle = '#F0C850'; g.lineWidth = 4.5; g.setLineDash([7, 3]); g.stroke(); g.setLineDash([]); dot(g, 128, 239, 9, '#F0C850', L, 2.6); dot(g, 128, 239, 4, '#C8242E', L, 1.5); }
  } else if (s.outfit === 'queen') { // Elizabeth: a long pointed stomacher crusted with pearls and gold
    g.fillStyle = a; blob(g, [[98, 176], [158, 176], [148, 262], [128, 306, 108, 262]]); g.fill(); g.strokeStyle = '#E9B93C'; g.lineWidth = 4; g.stroke(); g.strokeStyle = L; g.lineWidth = 1.5; g.stroke();
    for (let j = 0; j < 6; j++) for (let i = -2; i <= 2; i++) { const x = 128 + i * (12 - j * 1.1) + (j % 2 ? 5 : 0), y = 196 + j * 16; if (Math.abs(x - 128) < 27 - j * 2.5) dot(g, x, y, 3, (i + j) % 3 ? '#FFFBF2' : '#C8242E', L, 1.3); }
    for (const d of [-1, 1]) for (let j = 0; j < 5; j++) buti(g, 128 + d * 46, 196 + j * 20, 1, '#E9B93C', '#8C2A3A');
  } else if (s.outfit === 'sepoy') { // the Company's Bengal sepoy: a short red coat with coloured facings, white crossbelts, white drawers
    g.fillStyle = '#F4EEDF'; g.fillRect(112, 176, 32, 120); M((X) => { g.fillStyle = c; blob(g, [[X(44), 172], [X(114), 180], [X(119), 236, X(108), 300], [X(44), 300]]); g.fill(); g.strokeStyle = L; g.lineWidth = 3.6; g.stroke(); g.fillStyle = a; blob(g, [[X(113), 182], [X(117), 236, X(109), 290], [X(101), 288], [X(105), 226, X(101), 188]]); g.fill(); g.lineWidth = 2.4; g.stroke(); });
    for (const d of [-1, 1]) { g.strokeStyle = L; g.lineWidth = 10; g.beginPath(); g.moveTo(128 + d * 46, 184); g.lineTo(128 - d * 44, 284); g.stroke(); g.strokeStyle = '#FBF7EE'; g.lineWidth = 5.5; g.stroke(); } dot(g, 128, 234, 7, '#E2AE3A', L, 2.4);
    g.fillStyle = '#F4EEDF'; g.strokeStyle = L; g.lineWidth = 3.4; g.fillRect(44, 292, 170, 40); g.beginPath(); g.moveTo(44, 292); g.lineTo(214, 292); g.stroke();
  }
  g.restore();
}

// ---------- Tudor pieces that go over the body: the farthingale, trunk hose, the ruff ----------
export function tudorOver(g: G, s: CharSpec, L: string) {
  const c = s.coat, a = s.accent; g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = L;
  if (s.outfit === 'queen') { // the drum farthingale: out flat at the hips, straight down to the floor
    const sk = () => blob(g, [[84, 262], [40, 264, 16, 284], [8, 350, 4, 420], [128, 440, 252, 420], [248, 350, 240, 284], [216, 264, 172, 262], [128, 310, 84, 262]]); g.fillStyle = c; sk(); g.fill(); g.save(); sk(); g.clip();
    g.fillStyle = a; blob(g, [[128, 286], [96, 330, 78, 440], [178, 440], [160, 330, 128, 286]]); g.fill(); g.strokeStyle = '#E9B93C'; g.lineWidth = 6; g.stroke();
    for (let j = 0; j < 8; j++) for (let i = -6; i <= 6; i++) { const y = 286 + j * 19, x = 128 + (i + (j % 2 ? 0.5 : 0)) * 20; if (Math.abs(x - 128) > 12 + j * 6) buti(g, x, y, 1.05, '#E9B93C', '#8C2A3A'); else dot(g, x, y, 2.6, '#FFFBF2', L, 1.1); }
    g.strokeStyle = shade(c, 0.62); g.lineWidth = 3; for (const x of [30, 62, 194, 226]) { g.beginPath(); g.moveTo(x + (x < 128 ? 8 : -8), 272); g.lineTo(x - (x < 128 ? 6 : -6), 430); g.stroke(); } side(g, s, 0, 256, 250, 440, 0.34); g.restore(); g.lineWidth = 7.5; sk(); g.stroke();
    pearls(g, (u) => [lerp(86, 170, u), 264 + Math.sin(u * Math.PI) * 26], 12, 4, L);
  }
  if (s.outfit === 'doublet') for (const d of [-1, 1]) { // padded, paned trunk hose
    const p = () => blob(g, [[128, 278], [128 + d * 30, 270, 128 + d * 58, 284], [128 + d * 76, 310, 128 + d * 52, 336], [128 + d * 20, 344, 128 + d * 4, 330]]); g.fillStyle = s.trousers; p(); g.fill(); g.save(); p(); g.clip(); g.strokeStyle = a; g.lineWidth = 6; for (const q of [14, 31, 48]) { g.beginPath(); g.moveTo(128 + d * q * 0.8, 272); g.quadraticCurveTo(128 + d * q * 1.35, 308, 128 + d * q, 342); g.stroke(); } side(g, s, 60, 200, 260, 350, 0.3); g.restore(); g.lineWidth = 6; p(); g.stroke();
  }
  if (s.ruff) { // a starched figure-of-eight ruff; big = the Queen's, with a standing lace fan behind the head
    const big = s.ruff > 1, R = 60 + 34 * s.ruff, ry = 22 + 12 * s.ruff, cy = 188 - 4 * s.ruff;
    if (big) { g.fillStyle = 'rgba(255,252,244,0.92)'; g.lineWidth = 5; g.beginPath(); for (let i = 0; i <= 22; i++) { const q = Math.PI * (1.06 - (1.12 * i) / 22) , r = i % 2 ? 124 : 112; const x = 128 + Math.cos(q) * r, y = 128 - Math.sin(q) * r * 0.98; if (!i) g.moveTo(x, y); else g.lineTo(x, y); } g.lineTo(128, 196); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = 'rgba(150,130,170,0.6)'; g.lineWidth = 2; for (let i = 1; i < 22; i++) { const q = Math.PI * (1.06 - (1.12 * i) / 22); g.beginPath(); g.moveTo(128 + Math.cos(q) * 84, 128 - Math.sin(q) * 84); g.lineTo(128 + Math.cos(q) * 110, 128 - Math.sin(q) * 108); g.stroke(); } g.strokeStyle = L; }
    const n = 22, rf = (k: number) => { g.beginPath(); for (let i = 0; i <= n * 4; i++) { const q = (i / (n * 4)) * Math.PI * 2, w = 1 + 0.06 * Math.sin(q * n); g.lineTo(128 + Math.cos(q) * R * k * w, cy + Math.sin(q) * ry * k * w); } g.closePath(); };
    g.fillStyle = '#FFFDF6'; rf(1); g.fill(); g.lineWidth = 5.5; g.stroke(); g.strokeStyle = 'rgba(130,112,150,0.75)'; g.lineWidth = 2.4; for (let i = 0; i < n; i++) { const q = (i / n) * Math.PI * 2 + 0.07; g.beginPath(); g.moveTo(128 + Math.cos(q) * R * 0.45, cy + Math.sin(q) * ry * 0.45); g.lineTo(128 + Math.cos(q) * R * 0.95, cy + Math.sin(q) * ry * 0.95); g.stroke(); } g.strokeStyle = L; g.lineWidth = 2.4; rf(0.52); g.stroke();
  }
  g.restore();
}
// the hauling rope where it crosses his chest, from the shoulder it comes over to his fists (body space)
export function haulRope(g: G, L: string) {
  g.save(); g.lineCap = 'round'; const p = () => { g.beginPath(); g.moveTo(176, 188); g.quadraticCurveTo(146, 206, 96, 246); g.quadraticCurveTo(84, 258, 80, 276); }; g.strokeStyle = L; g.lineWidth = 17; p(); g.stroke(); g.strokeStyle = '#C79A5A'; g.lineWidth = 10.5; p(); g.stroke(); g.strokeStyle = '#7E5A2C'; g.lineWidth = 2.6;
  for (let i = 1; i < 10; i++) { const u = i / 10, x = (1 - u) ** 2 * 176 + 2 * u * (1 - u) * 146 + u * u * 96, y = (1 - u) ** 2 * 188 + 2 * u * (1 - u) * 206 + u * u * 246; g.beginPath(); g.moveTo(x - 1, y - 5); g.lineTo(x + 3, y + 5); g.stroke(); } g.restore();
}
// ---------- turbans ----------
export function mughalHat(g: G, s: CharSpec, hx: number, hy: number, L: string): boolean {
  if (s.hat !== 'shahi' && s.hat !== 'pagri' && s.hat !== 'topi' && s.hat !== 'tricorne' && s.hat !== 'tudor' && s.hat !== 'capotain' && s.hat !== 'flatcap') return false;
  const X = (d: number) => hx + d, Y = (d: number) => hy + d, c = s.hatCol ?? '#F6EBCF', b = s.trim ?? '#B3263A';
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = L; g.translate(0, s.hat === 'tricorne' || s.hat === 'capotain' || s.hat === 'flatcap' ? -8 : s.hat === 'tudor' ? -3 : -15);
  if (s.hat === 'tudor') { // the Queen's red wig: tight rolls piled high, ropes of pearl, a small jewelled crown
    const w = s.hatCol ?? '#C8502A'; const rolls: [number, number, number][] = [[-82, -20, 24], [-86, -56, 26], [-66, -90, 28], [-32, -110, 29], [4, -116, 30], [40, -108, 29], [70, -86, 28], [88, -52, 26], [82, -18, 24]];
    for (const [x, y, q] of rolls) { g.fillStyle = w; g.lineWidth = 5.5; g.beginPath(); g.arc(X(x), Y(y), q, 0, 7); g.fill(); g.stroke(); g.strokeStyle = shade(w, 0.62); g.lineWidth = 3; g.beginPath(); for (let k = 0; k < 22; k++) { const z = k * 0.42, r = q * 0.72 * (1 - k / 26); g.lineTo(X(x) + Math.cos(z) * r, Y(y) + Math.sin(z) * r); } g.stroke(); g.strokeStyle = L; }
    g.fillStyle = w; blob(g, [[X(-76), Y(-24)], [X(-70), Y(-74), X(0), Y(-78)], [X(70), Y(-74), X(76), Y(-24)], [X(40), Y(-56), X(0), Y(-54)], [X(-40), Y(-56), X(-76), Y(-24)]]); g.fill(); g.lineWidth = 5; g.stroke(); pearls(g, (u) => [X(lerp(-64, 64, u)), Y(-58 - Math.sin(u * Math.PI) * 14)], 12, 4.6, L);
    g.save(); g.translate(X(2), Y(-132)); g.fillStyle = '#E9B93C'; g.lineWidth = 4.5; g.beginPath(); g.moveTo(-40, 10); for (let i = 0; i <= 4; i++) { g.lineTo(-44 + i * 22, i % 2 ? -22 : -34); if (i < 4) g.lineTo(-33 + i * 22, -6); } g.lineTo(40, 10); g.closePath(); g.fill(); g.stroke(); for (let i = 0; i <= 4; i++) dot(g, -44 + i * 22, i % 2 ? -24 : -37, 5, '#FFFBF2', L, 2); for (const [x, q] of [[-20, '#1E9A6A'], [0, '#C8242E'], [20, '#2F5FA8']] as [number, string][]) dot(g, x, 1, 4.6, q, L, 1.8); g.restore(); g.restore(); return true;
  }
  if (s.hat === 'capotain') { // a sugar-loaf hat: taller than his face, a buckled band
    g.fillStyle = c; blob(g, [[X(-58), Y(-44)], [X(-54), Y(-120), X(-38), Y(-166)], [X(0), Y(-182), X(38), Y(-166)], [X(54), Y(-120), X(58), Y(-44)]]); g.fill(); g.lineWidth = 7; g.stroke(); g.save(); g.clip(); side(g, s, X(-60), X(60), Y(-190), Y(-40), 0.45); g.restore(); g.strokeStyle = 'rgba(255,255,255,0.22)'; g.lineWidth = 6; g.beginPath(); g.moveTo(X(-38), Y(-80)); g.quadraticCurveTo(X(-36), Y(-126), X(-27), Y(-154)); g.stroke(); g.strokeStyle = L;
    g.fillStyle = b; blob(g, [[X(-58), Y(-70)], [X(0), Y(-82), X(58), Y(-70)], [X(60), Y(-50)], [X(0), Y(-62), X(-60), Y(-50)]]); g.fill(); g.lineWidth = 4; g.stroke(); g.strokeStyle = L; g.lineWidth = 8; g.strokeRect(X(-13), Y(-78), 26, 20); g.strokeStyle = '#F0C850'; g.lineWidth = 4.5; g.strokeRect(X(-13), Y(-78), 26, 20); g.strokeStyle = L;
    g.fillStyle = c; blob(g, [[X(-106), Y(-44)], [X(0), Y(-74), X(106), Y(-44)], [X(96), Y(-30), X(80), Y(-34)], [X(0), Y(-54), X(-80), Y(-34)], [X(-96), Y(-30), X(-106), Y(-44)]]); g.fill(); g.lineWidth = 6.5; g.stroke(); g.restore(); return true;
  }
  if (s.hat === 'flatcap') { // a Tudor flat cap with a curled feather
    g.fillStyle = c; blob(g, [[X(-84), Y(-42)], [X(-112), Y(-78), X(-60), Y(-92)], [X(0), Y(-112), X(70), Y(-92)], [X(116), Y(-76), X(84), Y(-42)], [X(0), Y(-64), X(-84), Y(-42)]]); g.fill(); g.lineWidth = 7; g.stroke(); g.strokeStyle = shade(c, 0.6); g.lineWidth = 3; for (const x of [-60, -30, 0, 30, 60]) { g.beginPath(); g.moveTo(X(x), Y(-60)); g.quadraticCurveTo(X(x * 1.2), Y(-82), X(x * 0.9), Y(-96)); g.stroke(); } g.strokeStyle = L;
    g.fillStyle = '#FBF7EE'; g.lineWidth = 4.5; blob(g, [[X(60), Y(-72)], [X(96), Y(-134), X(40), Y(-146)], [X(0), Y(-150), X(-8), Y(-126)], [X(24), Y(-132), X(44), Y(-116)], [X(56), Y(-100), X(50), Y(-74)]]); g.fill(); g.stroke(); dot(g, X(54), Y(-72), 8, b, L, 3); g.restore(); return true;
  }
  if (s.hat === 'tricorne') { // black felt, three sides turned up, gold lace on the edge, the British black cockade
    g.fillStyle = c; blob(g, [[X(-58), Y(-50)], [X(-62), Y(-112), X(0), Y(-114)], [X(62), Y(-112), X(58), Y(-50)]]); g.fill(); g.lineWidth = 6; g.stroke();
    const t = () => blob(g, [[X(-112), Y(-44)], [X(-96), Y(-66), X(-72), Y(-92)], [X(-30), Y(-70), X(0), Y(-40)], [X(30), Y(-70), X(72), Y(-92)], [X(96), Y(-66), X(112), Y(-44)], [X(54), Y(-48), X(0), Y(-30)], [X(-54), Y(-48), X(-112), Y(-44)]]);
    g.fillStyle = c; t(); g.fill(); g.lineWidth = 7; t(); g.stroke(); g.strokeStyle = '#E9B93C'; g.lineWidth = 4; g.beginPath(); g.moveTo(X(-104), Y(-50)); g.quadraticCurveTo(X(-92), Y(-66), X(-71), Y(-84)); g.quadraticCurveTo(X(-30), Y(-64), X(0), Y(-33)); g.quadraticCurveTo(X(30), Y(-64), X(71), Y(-84)); g.quadraticCurveTo(X(92), Y(-66), X(104), Y(-50)); g.stroke();
    dot(g, X(-58), Y(-72), 11, '#17141C', L, 3); dot(g, X(-58), Y(-72), 4, '#E9B93C', L, 1.8); g.restore(); return true;
  }
  if (s.hat === 'topi') { // a sepoy's stiff dark turban-hat of the 1760s: flat-topped, a white band and tuft
    const t = () => blob(g, [[X(-82), Y(-36)], [X(-96), Y(-84), X(-70), Y(-112)], [X(0), Y(-128), X(70), Y(-112)], [X(96), Y(-84), X(82), Y(-36)], [X(0), Y(-62), X(-82), Y(-36)]]); g.fillStyle = c; t(); g.fill(); g.save(); t(); g.clip(); g.strokeStyle = shade(c, 1.5); g.lineWidth = 3; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(X(-96), Y(-56 - i * 15)); g.quadraticCurveTo(X(0), Y(-76 - i * 15), X(96), Y(-56 - i * 15)); g.stroke(); } side(g, s, X(-96), X(96), Y(-130), Y(-30), 0.4); g.restore();
    g.strokeStyle = '#FBF7EE'; g.lineWidth = 7; g.beginPath(); g.moveTo(X(-84), Y(-44)); g.quadraticCurveTo(X(0), Y(-70), X(84), Y(-44)); g.stroke(); g.strokeStyle = L; g.lineWidth = 7; t(); g.stroke(); dot(g, X(0), Y(-92), 9, '#E2AE3A', L, 3); g.restore(); return true;
  }
  const big = s.hat === 'shahi', k = big ? 1 : 0.84, P = (x: number, y: number) => [X(x * k), Y(-36 + (y + 36) * k)];
  if (big) { // the black heron plume, curling over, behind the wraps
    const bend = s.plume ?? 0; g.fillStyle = '#1C1A24'; g.lineWidth = 4.5;
    for (const [dx, w, h] of [[-12, 13, 74], [4, 16, 92], [20, 13, 70]]) { const tx = X(18 + dx + 26 + bend * 46), ty = Y(-130 - 1.0 * h * (1 - 0.34 * Math.abs(bend))); g.beginPath(); g.moveTo(X(10 + dx * 0.4), Y(-112)); g.bezierCurveTo(X(dx - w + bend * 8), Y(-132 - h * 0.5), tx - 26, ty - 6, tx, ty + 8); g.bezierCurveTo(tx - 8, ty + 18, X(dx + w + bend * 16), Y(-132 - h * 0.3), X(20 + dx * 0.4), Y(-110)); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = 'rgba(150,170,230,0.6)'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(X(14 + dx * 0.4), Y(-116)); g.quadraticCurveTo(X(dx + 4 + bend * 14), Y(-132 - h * 0.55), tx - 10, ty + 6); g.stroke(); g.strokeStyle = L; g.lineWidth = 4.5; }
  }
  const t = () => blob(g, [P(-88, -30), [...P(-126, -62), ...P(-116, -128), ...P(-36, -138)], [...P(10, -150), ...P(60, -136)], [...P(124, -116), ...P(116, -56), ...P(88, -30)], [...P(0, -66), ...P(-88, -30)]]);
  g.fillStyle = c; t(); g.fill(); g.save(); t(); g.clip();
  for (let i = 0; i < 8; i++) { g.strokeStyle = shade(c, 0.72); g.lineWidth = 4; g.beginPath(); g.moveTo(...(P(-124, -40 - i * 15) as [number, number])); g.quadraticCurveTo(...(P(-6, -62 - i * 13) as [number, number]), ...(P(124, -62 - i * 14) as [number, number])); g.stroke(); g.strokeStyle = 'rgba(255,255,255,0.65)'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(...(P(-122, -45 - i * 15) as [number, number])); g.quadraticCurveTo(...(P(-6, -68 - i * 13) as [number, number]), ...(P(122, -67 - i * 14) as [number, number])); g.stroke(); }
  if (big) { g.strokeStyle = b; g.lineWidth = 12; g.beginPath(); g.moveTo(...(P(-110, -118) as [number, number])); g.quadraticCurveTo(...(P(10, -70) as [number, number]), ...(P(112, -92) as [number, number])); g.stroke(); g.strokeStyle = '#F0C850'; g.lineWidth = 3; g.setLineDash([5, 4]); g.stroke(); g.setLineDash([]); }
  side(g, s, X(-120), X(120), Y(-150), Y(-20), 0.3); g.restore(); g.lineWidth = 7.5; t(); g.stroke();
  if (big) { // pearls looped over the wraps, and the sarpech: three gems on gold
    pearls(g, (u) => [X(lerp(-92, -6, u)), Y(-62 - Math.sin(u * 2.2) * 22)], 10, 4.4, L); pearls(g, (u) => [X(lerp(92, 10, u)), Y(-60 - Math.sin(u * 2.2) * 22)], 10, 4.4, L);
    g.fillStyle = '#E9B93C'; g.lineWidth = 4; blob(g, [[X(0), Y(-146)], [X(22), Y(-124), X(16), Y(-104)], [X(30), Y(-92), X(22), Y(-72)], [X(0), Y(-56), X(-22), Y(-72)], [X(-30), Y(-92), X(-16), Y(-104)], [X(-22), Y(-124), X(0), Y(-146)]]); g.fill(); g.stroke();
    gem(g, X(0), Y(-86), 9, 11, '#C8242E', L); gem(g, X(0), Y(-117), 6, 8, '#1E9A6A', L); dot(g, X(0), Y(-60), 5.5, '#FFFBF2', L, 2);
  } else { g.fillStyle = '#E9B93C'; g.lineWidth = 3.4; g.beginPath(); g.ellipse(X(0), Y(-82), 12, 15, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = b; g.beginPath(); g.ellipse(X(0), Y(-82), 6, 8, 0, 0, 7); g.fill(); g.lineWidth = 2; g.stroke(); }
  g.restore(); return true;
}
// a trimmed court beard along the jaw, with a moustache (the mouth stays clear). Head space
export function courtBeard(g: G, s: CharSpec, hx: number, hy: number, L: string) {
  const c = s.courtBeard!; g.save(); g.lineJoin = 'round'; g.fillStyle = c; g.strokeStyle = L; g.lineWidth = 5;
  blob(g, [[hx - 84, hy - 8], [hx - 88, hy + 52, hx - 42, hy + 82], [hx, hy + 108, hx + 42, hy + 82], [hx + 88, hy + 52, hx + 84, hy - 8], [hx + 72, hy + 4, hx + 66, hy + 30], [hx + 50, hy + 64, hx, hy + 66], [hx - 50, hy + 64, hx - 66, hy + 30], [hx - 72, hy + 4, hx - 84, hy - 8]]); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.16)'; g.lineWidth = 2.4; for (const d of [-1, 1]) for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(hx + d * (72 - i * 14), hy + 30 + i * 13); g.quadraticCurveTo(hx + d * (66 - i * 14), hy + 48 + i * 11, hx + d * (54 - i * 13), hy + 58 + i * 10); g.stroke(); }
  g.restore();
}

// a goose quill stuck behind the ear (head space), and a war bandage round the turban with a plaster on the cheek
export function quillEar(g: G, hx: number, hy: number, L: string) {
  g.save(); g.translate(hx + 78, hy - 6); g.rotate(0.5); g.strokeStyle = L; g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = 7; g.beginPath(); g.moveTo(-18, 26); g.lineTo(4, -26); g.stroke(); g.strokeStyle = '#E8DCC0'; g.lineWidth = 3; g.stroke(); g.strokeStyle = L; g.lineWidth = 4.5;
  g.fillStyle = '#FBF8F0'; blob(g, [[-2, -10], [-22, -60, 14, -116], [34, -76, 20, -28], [12, -14, 4, -8]]); g.fill(); g.stroke(); g.lineWidth = 2; g.beginPath(); g.moveTo(1, -12); g.quadraticCurveTo(2, -60, 13, -106); for (const y of [-34, -52, -70]) { g.moveTo(4, y); g.lineTo(17, y - 8); g.moveTo(3, y + 4); g.lineTo(-9, y - 4); } g.stroke(); g.restore();
}
export function bandage(g: G, hx: number, hy: number, L: string) {
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = L; g.lineWidth = 24; g.beginPath(); g.moveTo(hx - 104, hy - 64); g.quadraticCurveTo(hx - 4, hy - 104, hx + 100, hy - 132); g.stroke(); g.strokeStyle = '#F7F1E4'; g.lineWidth = 16; g.stroke(); g.strokeStyle = 'rgba(140,120,130,0.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(hx - 96, hy - 66); g.quadraticCurveTo(hx - 4, hy - 102, hx + 96, hy - 128); g.stroke(); g.fillStyle = '#C8323A'; g.beginPath(); g.ellipse(hx - 62, hy - 82, 12, 7, -0.3, 0, 7); g.fill();
  for (const q of [0.7, -0.7]) { g.save(); g.translate(hx + 46, hy + 26); g.rotate(q); g.fillStyle = '#F2D9B4'; g.strokeStyle = L; g.lineWidth = 3; g.beginPath(); g.roundRect(-18, -5.5, 36, 11, 4); g.fill(); g.stroke(); g.restore(); } g.restore();
}
