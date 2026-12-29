// FACES KIT (2026-12-17): the top gear of the face. Rules: references/faces/FACES.md. Everything is opt-in: a spec without these
// fields paints exactly as before.
//  painters (called by draw.ts)  bigMouth (gape, laugh, bare, frown: sized by numbers, so they grow), lidEye, skinMood, faceThings
//  acting (call from cast.ts)    FACE presets, climb() toward a big face, hatPop(), gazeAt(), touch() for a hand on the face
import type { CharSpec } from './draw';
import type { Actor } from './cast';
import { headToCanvas, toCard } from './reach';
type G = CanvasRenderingContext2D; type V3 = [number, number, number]; type P = Partial<CharSpec>;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a: number, b: number, u: number) => a + (b - a) * u;

export const BIG = new Set(['gape', 'laugh', 'bare', 'frown']);
// how far the eyes climb to make room for a huge mouth (px)
// and how far a brimmed hat rides up so it never covers ring eyes, a raised brow or a scream (px)
export const hatRoom = (s: CharSpec) => Math.max(eyeRoom(s) * 1.5 + (s.eyes === 'ring' ? 9 : 0), (Math.max(s.browUpL ?? 0, s.browUpR ?? 0)) * 0.8);
export const eyeRoom = (s: CharSpec) => (s.mouth === 'gape' || s.mouth === 'laugh' ? cl((s.gape ?? 0.5) - 0.45, 0, 0.75) * 16 : 0);

// ---------- mouths ----------
// gape 0 = a closed line, 0.2 = a narrow gap over clenched teeth, 0.5 = open, 1 = a scream. mouthW scales the width (0.45 = a tall "oh").
// maxY = the lowest the mouth may reach (the chin), so a big one under a moustache gets shorter instead of leaving the face.
export function bigMouth(g: G, s: CharSpec, x: number, y0: number, L: string, maxY = 1e4) {
  const k = s.gape ?? 0.5, mw = s.mouthW ?? 1, cx = x + (s.mouthX ?? 0);
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = L;
  if (s.mouth === 'frown') {
    const w = 15 * mw + 5 * k, h = 7 + 9 * k; g.lineWidth = 7.5; g.beginPath(); g.moveTo(cx - w, y0 + h * 0.7); g.quadraticCurveTo(cx, y0 - h, cx + w, y0 + h * 0.7); g.stroke(); g.restore(); return;
  }
  if (s.mouth === 'bare') { // gritted teeth: a lens of teeth, wider and taller with gape
    const w = (17 + 20 * k) * mw, h = 4.5 + 13 * k, p = () => { g.beginPath(); g.moveTo(cx - w, y0); g.bezierCurveTo(cx - w * 0.9, y0 - h * 1.25, cx + w * 0.9, y0 - h * 1.25, cx + w, y0); g.bezierCurveTo(cx + w * 0.9, y0 + h * 1.25, cx - w * 0.9, y0 + h * 1.25, cx - w, y0); g.closePath(); };
    g.fillStyle = '#FFFFFF'; p(); g.fill(); g.save(); p(); g.clip();
    if (s.toothGap) { g.fillStyle = L; g.fillRect(cx + w * 0.12, y0 - h * 1.2, w * 0.27, h * 1.2); }
    g.lineWidth = 2.8; g.beginPath(); g.moveTo(cx - w, y0); g.lineTo(cx + w, y0); if (k > 0.12) for (let i = -3; i <= 3; i++) { g.moveTo(cx + (i * w) / 3.7, y0 - h * 1.3); g.lineTo(cx + (i * w) / 3.7, y0 + h * 1.3); } g.stroke(); g.restore();
    g.lineWidth = 5.5; p(); g.stroke(); g.restore(); return;
  }
  const laugh = s.mouth === 'laugh', w = lerp(12, laugh ? 47 : 47, cl(k, 0, 1.15)) * mw, top = y0 - (laugh ? 5 : 2) - 13 * k, H = Math.max(3.5, Math.min((laugh ? 52 : 63) * k, maxY - top)), bot = top + H;
  const p = () => {
    g.beginPath();
    if (!laugh && mw < 0.7) { g.ellipse(cx, top + H / 2, w * 0.86, H / 2, 0, 0, 7); }   // a round or tall "oh"
    else if (laugh) { g.moveTo(cx - w, top - 4 * k); g.quadraticCurveTo(cx, top + 8 * k, cx + w, top - 4 * k); g.bezierCurveTo(cx + w * 0.98, top + H * 0.75, cx + w * 0.5, bot + 3, cx, bot); g.bezierCurveTo(cx - w * 0.5, bot + 3, cx - w * 0.98, top + H * 0.75, cx - w, top - 4 * k); }
    else { g.moveTo(cx - w * 0.72, top + H * 0.06); g.bezierCurveTo(cx - w * 0.35, top - H * 0.07, cx + w * 0.35, top - H * 0.07, cx + w * 0.72, top + H * 0.06); g.bezierCurveTo(cx + w * 1.02, top + H * 0.24, cx + w * 1.04, bot - H * 0.12, cx + w * 0.5, bot - H * 0.01); g.bezierCurveTo(cx + w * 0.2, bot + H * 0.03, cx - w * 0.2, bot + H * 0.03, cx - w * 0.5, bot - H * 0.01); g.bezierCurveTo(cx - w * 1.04, bot - H * 0.12, cx - w * 1.02, top + H * 0.24, cx - w * 0.72, top + H * 0.06); }
    g.closePath();
  };
  if (k < 0.24 && !laugh) { g.fillStyle = k < 0.1 ? L : '#F4EFEA'; p(); g.fill(); g.lineWidth = 5.5; p(); g.stroke(); g.restore(); return; } // the first crack of a mouth: teeth still shut
  g.fillStyle = '#6A1626'; p(); g.fill(); g.save(); p(); g.clip();
  g.fillStyle = '#35060F'; g.beginPath(); g.ellipse(cx, top + H * 0.5, w * 0.52, H * 0.36, 0, 0, 7); g.fill();                        // the throat
  g.fillStyle = '#E0607E'; g.beginPath(); g.ellipse(cx, bot + H * 0.02, w * 0.62, H * 0.3, 0, 0, 7); g.fill();                         // the tongue
  g.strokeStyle = 'rgba(120,20,44,0.55)'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(cx, bot - H * 0.22); g.lineTo(cx, bot); g.stroke(); g.strokeStyle = L;
  if (k > 0.75 && !laugh) { g.fillStyle = '#C94A68'; g.beginPath(); g.ellipse(cx, top + H * 0.3, w * 0.085, H * 0.11, 0, 0, 7); g.fill(); }
  const tooth = (y: number, h: number, up: boolean) => {
    g.fillStyle = '#FFFFFF'; g.fillRect(cx - w * 1.2, y, w * 2.4, h); g.lineWidth = 2.4; g.beginPath(); g.moveTo(cx - w * 1.2, up ? y + h : y); g.lineTo(cx + w * 1.2, up ? y + h : y);
    for (let i = -3; i <= 3; i++) { g.moveTo(cx + (i * w) / 3.4, y); g.lineTo(cx + (i * w) / 3.4, y + h); } g.stroke();
    if (s.toothGap && up) { g.fillStyle = '#35060F'; g.fillRect(cx + (0.06 * w), y - 2, w / 3.6, h + 3); }
  };
  if (mw > 0.6) tooth(top - H * 0.1, H * (laugh ? 0.32 : 0.27), true);
  if (s.teethBoth) tooth(bot - H * 0.2, H * 0.24, false);
  g.restore(); g.lineWidth = 6; p(); g.stroke(); g.restore();
}

// ---------- the lid eye: a heavy lid line with the eye hanging under it; the brow is a separate stroke above ----------
// lid 0 = open, 1 = shut. lidT tilts the lid (positive = cross). side: -1 screen-left, 1 screen-right.
export function lidEye(g: G, s: CharSpec, x: number, ey: number, side: number, lx: number, ly: number, L: string) {
  const open = 1 - cl(s.lid ?? 0.45), T = s.lidT ?? 0.15, w = 17, yl = ey - 2, rise = (u: number) => yl - side * u * T * 11;   // the inner end drops when cross
  g.save(); g.strokeStyle = L; g.fillStyle = L; g.lineCap = 'round';
  if (open > 0.06) {
    g.save(); g.beginPath(); g.moveTo(x - w * 1.3, rise(-1.3)); g.lineTo(x + w * 1.3, rise(1.3)); g.lineTo(x + w * 1.3, ey + 40); g.lineTo(x - w * 1.3, ey + 40); g.closePath(); g.clip();
    g.beginPath(); g.ellipse(x + lx, yl + 3 + ly - (1 - open) * 8, 11, 6 + 13 * open, 0, 0, 7); g.fill();
    g.fillStyle = '#FFFFFF'; if (open > 0.45) { g.beginPath(); g.arc(x + lx + 3.4, yl + 6.5 + ly, 2.4, 0, 7); g.fill(); } g.restore();
  }
  g.lineWidth = 6.5; g.beginPath(); g.moveTo(x - w, rise(-1)); g.lineTo(x + w, rise(1)); g.stroke(); g.restore();
}

// ---------- skin that carries the feeling. Call inside the head clip, after the head's own shade ----------
export function skinMood(g: G, s: CharSpec, hx: number, hy: number) {
  const k = s.skinK ?? 1; if (!s.skin || k <= 0) return;
  g.save();
  if (s.skin === 'pale') { // the blood leaves from the top: cold white, a blue-lilac brow, thin dread lines
    const a = cl(k); g.globalAlpha = a; const gr = g.createLinearGradient(0, hy - 80, 0, hy + 80); gr.addColorStop(0, '#C6CBE6'); gr.addColorStop(0.45, '#E8EBF5'); gr.addColorStop(1, '#F7F8FC'); g.fillStyle = gr; g.fillRect(hx - 110, hy - 100, 220, 220);
    g.strokeStyle = 'rgba(70,74,130,0.5)'; g.lineWidth = 2.4; g.lineCap = 'round'; for (let i = 0; i < 5; i++) { const x = hx + 30 + i * 8; g.beginPath(); g.moveTo(x, hy - 62 + i * 3); g.lineTo(x, hy - 40 + (i % 2) * 8 + i * 3); g.stroke(); }
  } else if (s.skin === 'red') { // rage climbs from the chin like a thermometer: skinK is the level
    const y = hy + 84 - 176 * cl(k), gr = g.createLinearGradient(0, y - 26, 0, y + 70); gr.addColorStop(0, 'rgba(232,74,52,0)'); gr.addColorStop(0.35, 'rgba(232,74,52,0.62)'); gr.addColorStop(1, 'rgba(214,44,34,0.86)'); g.fillStyle = gr; g.fillRect(hx - 110, y - 26, 220, 320);
  } else { // pink: a laugh or a blush warming the whole face, strongest on the cheeks
    g.globalAlpha = cl(k); g.fillStyle = 'rgba(255,150,140,0.34)'; g.fillRect(hx - 110, hy - 100, 220, 220);
    for (const d of [-1, 1]) { const r = g.createRadialGradient(hx + d * 44, hy + 20, 4, hx + d * 44, hy + 20, 36); r.addColorStop(0, 'rgba(244,92,92,0.62)'); r.addColorStop(1, 'rgba(244,92,92,0)'); g.fillStyle = r; g.fillRect(hx - 110, hy - 40, 220, 130); }
  }
  g.restore();
}

// ---------- things on the face: shades that jump, a monocle that drops, a bubble that bursts, tears ----------
export function faceThings(g: G, s: CharSpec, ex: number[], ey: number, fx: number, my: number, L: string) {
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = L;
  if (s.shades) {
    g.save(); g.translate(0, -(s.specsUp ?? 0)); g.lineWidth = 5.5;
    g.beginPath(); g.moveTo(fx - 76, ey - 9); g.lineTo(fx + 76, ey - 9); g.stroke();
    for (const x of ex) { const gr = g.createLinearGradient(0, ey - 14, 0, ey + 20); gr.addColorStop(0, s.shades); gr.addColorStop(1, '#10141E'); g.fillStyle = gr; g.beginPath(); g.moveTo(x - 22, ey - 12); g.lineTo(x + 22, ey - 12); g.quadraticCurveTo(x + 23, ey + 18, x + 2, ey + 19); g.quadraticCurveTo(x - 21, ey + 18, x - 22, ey - 12); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 11, ey + 7); g.lineTo(x - 1, ey - 6); g.stroke(); g.strokeStyle = L; g.lineWidth = 5.5; }
    g.restore();
  }
  if (s.monocle) { // gold rim and chain. monoDrop 0 = in the eye, 1 = hanging at the chest (it swings with monoSw, rad)
    const i = s.monocle < 0 ? 0 : 1, d = cl(s.monoDrop ?? 0), sw = s.monoSw ?? 0, ax = 128 + s.monocle * 30, ay = 206, hang: [number, number] = [ax + Math.sin(sw) * 34, ay + Math.cos(sw) * 34];
    const mx = lerp(ex[i], hang[0], d), m = lerp(ey, hang[1], d * d), r = 21 - 4 * d;
    for (const [c, w] of [[L, 5.5], ['#E2B13C', 2.8]] as [string, number][]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(mx + s.monocle * r * 0.7 * (1 - d), m + r * 0.8 - d * r * 1.7); g.quadraticCurveTo(lerp(128 + s.monocle * 84, ax, d), lerp(188, (ay + m) / 2, d), ax, ay); g.stroke(); }
    g.fillStyle = 'rgba(196,226,246,0.28)'; g.beginPath(); g.arc(mx, m, r, 0, 7); g.fill(); g.strokeStyle = L; g.lineWidth = 8; g.stroke(); g.strokeStyle = '#E2B13C'; g.lineWidth = 4; g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 3; g.beginPath(); g.arc(mx, m, r * 0.62, Math.PI * 1.08, Math.PI * 1.42); g.stroke(); g.strokeStyle = L;
  }
  if (s.gum !== undefined && s.gum > 0) { // 0-1 a bubble blowing up, 1-2 burst: a skin of gum over the mouth and cheeks, drips growing
    if (s.gum <= 1) { const r = 5 + 34 * s.gum, y = my + r * 0.5; g.fillStyle = '#F46FB6'; g.beginPath(); g.arc(fx, y, r, 0, 7); g.fill(); g.fillStyle = 'rgba(214,52,140,0.4)'; g.beginPath(); g.arc(fx + r * 0.16, y + r * 0.2, r * 0.8, 0.1, 2.3); g.fill(); g.fillStyle = 'rgba(255,255,255,0.8)'; g.beginPath(); g.ellipse(fx - r * 0.36, y - r * 0.4, r * 0.2, r * 0.13, -0.7, 0, 7); g.fill(); g.lineWidth = 5; g.beginPath(); g.arc(fx, y, r, 0, 7); g.stroke(); }
    else {
      const d = s.gum - 1, spl = () => { g.beginPath(); for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2, k = 1 + 0.13 * Math.sin(a * 5 + 1) + 0.07 * Math.sin(a * 9), x = fx + Math.cos(a) * 41 * k, y = my + 6 + Math.sin(a) * 25 * k; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); };
      for (const [x, l] of [[-24, 30], [-6, 46], [17, 36]]) { g.strokeStyle = L; g.lineWidth = 13; g.beginPath(); g.moveTo(fx + x, my + 20); g.lineTo(fx + x, my + 24 + l * d); g.stroke(); g.strokeStyle = '#F46FB6'; g.lineWidth = 7; g.stroke(); }
      g.strokeStyle = L; g.fillStyle = '#F46FB6'; spl(); g.fill(); g.lineWidth = 5; g.stroke(); g.fillStyle = 'rgba(255,255,255,0.55)'; g.beginPath(); g.ellipse(fx - 25, my - 5, 7, 3.6, -0.5, 0, 7); g.fill();
      for (const [x, y, r] of [[-54, -14, 8], [50, -22, 6], [38, -58, 6], [-30, -62, 5]]) { g.fillStyle = '#F46FB6'; g.beginPath(); g.arc(fx + x, my + y, r, 0, 7); g.fill(); g.lineWidth = 3.5; g.stroke(); }
      g.fillStyle = L; g.beginPath(); g.ellipse(fx, my + 7, 9, 7.5, 0, 0, 7); g.fill();
    }
  }
  if (s.tears) { // big drops thrown off the outer corners: s.tears runs 0-1 and loops
    for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const u = (s.tears + i / 3) % 1, x = ex[d < 0 ? 0 : 1] + d * (20 + u * 46), y = ey + 6 - Math.sin(u * 2.4) * 22 + u * u * 46, r = 7.5 * (1 - u * 0.45); g.fillStyle = '#7EC8F0'; g.save(); g.translate(x, y); g.rotate(d * (-0.9 + u * 0.9)); g.beginPath(); g.moveTo(0, -r * 1.7); g.quadraticCurveTo(r * 1.5, r * 0.6, 0, r); g.quadraticCurveTo(-r * 1.5, r * 0.6, 0, -r * 1.7); g.fill(); g.lineWidth = 3.4; g.stroke(); g.restore(); }
  }
  if (s.freckles) { g.fillStyle = 'rgba(190,96,60,0.75)'; for (const d of [-1, 1]) for (const [x, y] of [[36, 22], [44, 28], [51, 20], [43, 15]]) { g.beginPath(); g.arc(fx + d * x, ey + y, 2.3, 0, 7); g.fill(); } }
  g.restore();
}

// ================= ACTING =================
// Faces as data. Spread one into set(): set(h, FACE.dread). Add head tilt and look for the shot.
export const FACE = {
  calm: { eyes: 'lid', lid: 0.5, lidT: 0.05, brow: 0.05, mouth: 'line' },
  smugUp: { eyes: 'lid', lid: 0.5, lidT: 0.05, browL: 0.1, browR: -0.35, browUpR: 11, mouth: 'smirk' },        // one brow up
  doubt: { eyes: 'lid', lid: 0.35, lidT: 0.2, browL: 0.45, browR: -0.3, browUpR: 13, mouth: 'frown', gape: 0.1 },
  hope: { eyes: 'ring', pupil: 1.25, brow: -0.3, mouth: 'laugh', gape: 0.3, mouthW: 0.8 },
  oh: { eyes: 'ring', brow: -0.35, mouth: 'gape', gape: 0.32, mouthW: 0.55 },
  uneasy: { eyes: 'ring', pupil: 0.8, browL: -0.6, browR: -0.35, browUpL: 5, mouth: 'gape', gape: 0.26, mouthW: 0.5, sweat: true },
  dread: { eyes: 'ring', pupil: 0.55, brow: -0.75, mouth: 'frown', gape: 0.2, mouthW: 0.55, sweat: true, skin: 'pale' },
  squeeze: { eyes: 'shut', brow: 0.35, mouth: 'bare', gape: 0.35, mouthW: 0.8, skin: 'pale' },
  scream: { eyes: 'ring', eyeK: 1.12, pupil: 0.36, brow: -0.8, browUpL: 6, browUpR: 6, mouth: 'gape', gape: 1, skin: 'pale' },
  panic: { eyes: 'ring', eyeK: 1.15, pupil: 0.4, brow: -0.6, mouth: 'gape', gape: 0.85, mouthW: 1.12, teethBoth: true, sweat: true },
  simmer: { eyes: 'lid', lid: 0.45, lidT: 0.7, brow: 0.55, mouth: 'bare', gape: 0.2, skin: 'red', skinK: 0.35 },
  fury: { eyes: 'ring', pupil: 0.5, brow: 0.8, mouth: 'gape', gape: 0.92, mouthW: 1.15, teethBoth: true, skin: 'red', skinK: 1, steam: true },
  chuckle: { eyes: 'arc', brow: -0.15, mouth: 'laugh', gape: 0.4 },
  howl: { eyes: 'shut', brow: -0.35, mouth: 'laugh', gape: 1, skin: 'pink', tears: 0.2 },
  hush: { eyes: 'lid', lid: 0.5, lidT: 0.1, browL: 0.2, browR: -0.2, browUpR: 8, mouth: 'gape', gape: 0.24, mouthW: 0.42 },
} satisfies Record<string, P>;
export type FaceName = keyof typeof FACE;
// The way up to a big face. Four to six steps; each is held for `s` seconds, the last one lands exactly on the word.
export const CLIMB: Record<'scream' | 'fury' | 'howl', [FaceName, number][]> = {
  scream: [['oh', 0.2], ['hope', 0.3], ['uneasy', 0.2], ['dread', 0.27], ['squeeze', 0.13], ['scream', 0]],
  fury: [['calm', 0.2], ['doubt', 0.3], ['simmer', 0.4], ['squeeze', 0.1], ['fury', 0]],
  howl: [['smugUp', 0.3], ['chuckle', 0.35], ['squeeze', 0.1], ['howl', 0]],
};
// the face at time t of a climb that peaks at `at`; undefined before it starts. `slow` stretches every step.
export const climb = (t: number, at: number, kind: keyof typeof CLIMB | [FaceName, number][], slow = 1): P | undefined => {
  const L = typeof kind === 'string' ? CLIMB[kind] : kind; let a = at - L.reduce((n, x) => n + x[1], 0) * slow; let f: P | undefined;
  for (const [n, d] of L) { if (t >= a - 1e-4) f = { ...CLEAR, ...FACE[n] }; a += d * slow; } return f;
};
// clears what a previous face may have left behind (spread first when you set a face by hand over another one)
export const CLEAR: P = { gape: undefined, mouthW: undefined, pupil: undefined, eyeK: undefined, lid: undefined, lidT: undefined, browL: undefined, browR: undefined, browUpL: undefined, browUpR: undefined, skin: undefined, skinK: undefined, sweat: undefined, steam: undefined, tears: undefined, teethBoth: undefined };
// a hat thrown up by a shock: up, back down under gravity, one small second hop, still. up = px (keep under 55 on tall hats, or it leaves the card)
export const hatPop = (t: number, at: number, up = 45, tip = 0.14): P => {
  const u = t - at; if (u < 0) return {}; const T = 0.36, T2 = 0.14;
  if (u < T) { const q = u / T; return { hatDY: -up * 4 * q * (1 - q), hatRot: tip * q }; }
  if (u < T + T2) { const q = (u - T) / T2; return { hatDY: -up * 0.14 * 4 * q * (1 - q), hatRot: tip }; }
  return { hatDY: 0, hatRot: tip };
};
// pupils pointed at a thing in the world, any direction. Returns { gaze }. Eyes jump; never ease this.
export const gazeAt = (a: Actor, cam: V3, w: V3): P => { const [x, y] = toCard(a, cam, w), [hx, hy] = headToCanvas(a.spec, 128, 104), r = a.spec.headRot ?? 0, dx = x - hx, dy = y - hy, d = Math.max(60, Math.hypot(dx, dy)); return { gaze: [(dx * Math.cos(r) + dy * Math.sin(r)) / d, (-dx * Math.sin(r) + dy * Math.cos(r)) / d] }; };
// where a hand goes to touch the face, following the head: reachR: touch(spec, 'lips'). The fingertip lands on the point, so the hand stops short of it.
const SPOT = { lips: [128, 140], nose: [128, 118], chin: [128, 182], cheekL: [72, 138], cheekR: [184, 138], brow: [150, 56], mouth: [128, 150], temple: [202, 86] } as const;
export const touch = (s: CharSpec, spot: keyof typeof SPOT, from: 1 | -1 = 1, len = 20): { p: [number, number]; ang: number } => {
  const [x, y] = headToCanvas(s, SPOT[spot][0], SPOT[spot][1]), a = spot === 'lips' || spot === 'nose' ? -Math.PI / 2 : spot === 'mouth' ? (from > 0 ? -Math.PI * 0.78 : -Math.PI * 0.22) : Math.atan2(y - 230, x - (128 + from * 60));
  return { p: [x - Math.cos(a) * len, y - Math.sin(a) * len], ang: a };
};
