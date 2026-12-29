// THE QUEEN'S PRESENCE CHAMBER, Whitehall, December 1600. Crimson and gold against deep blue-green tapestries; winter sun through tall leaded windows on the left.
// Right wall: the door to THE EAST. Light comes from Scene.tsx; the left wall and a window-shaped mask above it (never in view) cut the sun into pools.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Build, Parts, glow, painted, hash } from './kit';
import type { V3 } from './kit';
import { ct } from './tex2';
import { PAL, DOOR_SLAM, doorOpen } from './layout';
import { TAU, signs, steps, named, colour, photo, hasPlate, sheet, both, tube, rings, gilt, iron, silver, ivory, Instances, Contact, Puff, palm, pavilion } from './props3d';
import type { Placement, Model } from './props3d';

const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
// a little of the plate's own colour given back, so dark cloth and wood stay readable away from the sun
const lift = (m: THREE.MeshStandardMaterial, k: number, hex = '#ffffff') => { m.emissive.set(hex); m.emissiveMap = m.map; m.emissiveIntensity = k; return m; };
const oak = () => lift(photo('planks', '#8f5832', .003, .5), .10);
const darkOak = () => lift(photo('planks', '#6b3d24', .003, .46), .10);
const velvet = () => lift(photo('tentred', '#f2b3ad', .0015, .8), .26);
const plainVelvet = () => { const m = colour('Crimson velvet', '#a3172c', .82); m.emissive.set('#5a0715'); m.emissiveIntensity = .5; return m; };
const leaf = () => { const m = colour('Palace gold leaf', '#f0b649', .27, .66); m.emissive.set('#8a4e0c'); m.emissiveIntensity = .42; return m; };
const pearl = () => colour('Crown pearl', '#f6efe4', .25);
const ruby = () => colour('Crown ruby', '#c5142f', .2);
const sapphire = () => colour('Crown sapphire', '#1c4fb0', .2);
const bone = () => lift(photo('limestone', '#ffe9cc', .0018, .8), .20);

// ---------- painted cloths, glass, marble ----------
const marbleTex = () => ct('Pal marble', 1024, 1024, (g, r) => {
  for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
    const dark = (i + j) % 2 === 0, x = i * 512, y = j * 512; g.save(); g.beginPath(); g.rect(x, y, 512, 512); g.clip();
    g.fillStyle = dark ? '#17141d' : '#e6dfd6'; g.fillRect(x, y, 512, 512);
    for (let k = 0; k < 16; k++) { const cx = x + r() * 512, cy = y + r() * 512, q = g.createRadialGradient(cx, cy, 0, cx, cy, 160); q.addColorStop(0, dark ? 'rgba(78,66,92,.28)' : 'rgba(150,132,140,.22)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x, y, 512, 512); }
    for (let k = 0; k < 15; k++) { let px = x + r() * 512, py = y + r() * 512, a = r() * TAU; g.strokeStyle = dark ? `rgba(226,214,222,${.12 + r() * .4})` : `rgba(96,78,92,${.10 + r() * .32})`; g.lineWidth = .6 + r() * 2.2; g.beginPath(); g.moveTo(px, py); for (let n = 0; n < 16; n++) { a += (r() - .5) * .9; px += Math.cos(a) * 30; py += Math.sin(a) * 30; g.lineTo(px, py); } g.stroke(); }
    g.restore(); g.strokeStyle = '#0c0a10'; g.lineWidth = 3; g.strokeRect(x, y, 512, 512);
  }
});
const floorMat = () => painted('palaceFloor', marbleTex(), { rough: .24, bump: .0002, color: '#e9e2ea' });
function petalRose(g: CanvasRenderingContext2D, x: number, y: number, s: number, out = '#c22036', inn = '#f6ead8') {
  g.save(); g.translate(x, y);
  for (let i = 0; i < 5; i++) { g.save(); g.rotate(i * TAU / 5 + TAU / 10); g.fillStyle = '#3f7a3c'; g.beginPath(); g.moveTo(-s * .14, -s * .7); g.lineTo(0, -s * 1.12); g.lineTo(s * .14, -s * .7); g.fill(); g.restore(); }
  for (const [R, q, c] of [[.58, .42, out], [.30, .26, inn]] as [number, number, string][]) for (let i = 0; i < 5; i++) { g.save(); g.rotate(i * TAU / 5); g.fillStyle = c; g.strokeStyle = 'rgba(60,10,14,.65)'; g.lineWidth = s * .045; g.beginPath(); g.arc(0, -s * R, s * q, 0, TAU); g.fill(); g.stroke(); g.restore(); }
  g.fillStyle = '#f0b63c'; g.beginPath(); g.arc(0, 0, s * .19, 0, TAU); g.fill(); g.stroke(); g.restore();
}
function paintCrown(g: CanvasRenderingContext2D, x: number, y: number, w: number) {
  g.save(); g.translate(x, y); g.scale(w / 200, w / 200); g.lineJoin = 'round';
  g.fillStyle = '#8d1226'; g.beginPath(); g.moveTo(-84, 40); g.bezierCurveTo(-110, -60, -40, -92, 0, -70); g.bezierCurveTo(40, -92, 110, -60, 84, 40); g.fill();
  g.strokeStyle = '#7b4a10'; g.lineWidth = 22; const arcs = () => { g.beginPath(); g.moveTo(-84, 40); g.bezierCurveTo(-112, -62, -40, -96, 0, -70); g.bezierCurveTo(40, -96, 112, -62, 84, 40); g.moveTo(0, 40); g.lineTo(0, -70); g.stroke(); }; arcs(); g.strokeStyle = '#f2bd4e'; g.lineWidth = 15; arcs();
  g.fillStyle = '#fff3dc'; for (let i = 0; i < 9; i++) { const a = Math.PI * (i + .5) / 9; g.beginPath(); g.arc(-Math.cos(a) * 92, -Math.sin(a) * 78 + 12, 5, 0, TAU); g.fill(); }
  g.fillStyle = '#f2bd4e'; g.strokeStyle = '#7b4a10'; g.lineWidth = 4; g.fillRect(-90, 34, 180, 36); g.strokeRect(-90, 34, 180, 36);
  for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * 40 - 14, 34); g.lineTo(i * 40, -2); g.lineTo(i * 40 + 14, 34); g.closePath(); g.fill(); g.stroke(); g.fillStyle = i % 2 ? '#2456b8' : '#cf1d33'; g.beginPath(); g.ellipse(i * 34, 52, 9, 11, 0, 0, TAU); g.fill(); g.fillStyle = '#f2bd4e'; }
  g.beginPath(); g.arc(0, -84, 14, 0, TAU); g.fill(); g.stroke(); g.fillRect(-5, -128, 10, 32); g.fillRect(-15, -118, 30, 10); g.restore();
}
const damask = (g: CanvasRenderingContext2D, w: number, h: number, ground: string, ink: string, n = 150) => {
  g.fillStyle = ground; g.fillRect(0, 0, w, h); g.fillStyle = ink; g.strokeStyle = ink;
  for (let y = 0, j = 0; y < h + n; y += n * .75, j++) for (let x = (j % 2) * n * .5; x < w + n; x += n) { g.save(); g.translate(x, y); g.lineWidth = n * .02;
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, n * .5); g.bezierCurveTo(s * n * .5, n * .25, s * n * .36, -n * .25, 0, -n * .5); g.stroke(); }
    for (let k = 0; k < 7; k++) { g.save(); g.rotate((k - 3) * .5); g.beginPath(); g.ellipse(0, -n * .17, n * .035, n * .14, 0, 0, TAU); g.fill(); g.restore(); } g.beginPath(); g.arc(0, n * .03, n * .055, 0, TAU); g.fill(); g.restore(); }
};
const dossalMat = () => lift(painted('Pal cloth of estate', ct('Pal cloth of estate', 1024, 1900, (g, r) => {
  damask(g, 1024, 1900, '#8f1428', 'rgba(222,142,58,.36)');
  for (let k = 0; k < 9; k++) { g.fillStyle = k % 2 ? 'rgba(40,0,12,.16)' : 'rgba(255,120,90,.06)'; g.fillRect(k * 114, 0, 114, 1900); }
  g.strokeStyle = '#eeb244'; g.lineWidth = 26; g.strokeRect(30, 30, 964, 1840); g.strokeStyle = '#74400e'; g.lineWidth = 5; for (const i of [14, 47]) g.strokeRect(i, i, 1024 - 2 * i, 1900 - 2 * i);
  for (let i = 0; i < 22; i++) for (const x of [75, 949]) petalRose(g, x, 90 + i * 82, 15);
  paintCrown(g, 512, 250, 300);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 330px Georgia'; g.lineJoin = 'round';
  for (const [ch, x] of [['E', 268], ['R', 756]] as [string, number][]) { g.fillStyle = 'rgba(40,0,10,.55)'; g.fillText(ch, x + 10, 552); g.strokeStyle = '#6f3c0b'; g.lineWidth = 22; g.strokeText(ch, x, 540); g.fillStyle = '#f5c252'; g.fillText(ch, x, 540); g.strokeStyle = '#ffedb0'; g.lineWidth = 3; g.strokeText(ch, x - 2, 537); }
  for (let s = 0; s < 9000; s++) { g.globalAlpha = .10; g.fillStyle = r() < .5 ? '#000' : '#ffd9a0'; g.fillRect(r() * 1024, r() * 1900, 2, 4); } g.globalAlpha = 1;
}), { rough: .85, bump: .001 }), .34);
// a woven hunting piece: blue-green wood, a white hart, a castle, flowers all over, a crimson and gold border
const tapestryTex = (k: number) => ct('Pal tapestry ' + k, 900, 1100, (g, r) => {
  const sky = g.createLinearGradient(0, 0, 0, 1100); sky.addColorStop(0, '#356c86'); sky.addColorStop(.35, '#7c9c86'); sky.addColorStop(.5, '#2f6a55'); sky.addColorStop(1, '#123c38'); g.fillStyle = sky; g.fillRect(0, 0, 900, 1100);
  for (let j = 0; j < 3; j++) { g.fillStyle = ['#4d8178', '#356a5d', '#25564a'][j]; g.beginPath(); g.moveTo(0, 1100); for (let x = 0; x <= 900; x += 30) g.lineTo(x, 400 + j * 110 + 40 * Math.sin(x * .011 + j * 2 + k) + 18 * Math.sin(x * .031 + k)); g.lineTo(900, 1100); g.fill(); }
  const cx = k ? 250 : 640; g.fillStyle = '#d8b782'; g.strokeStyle = '#5c3f38'; g.lineWidth = 4;   // castle
  for (const [x, y, w, h] of [[-110, 300, 60, 150], [-50, 340, 110, 110], [60, 280, 56, 170], [-14, 240, 44, 110]]) { g.fillRect(cx + x, y, w, h); g.strokeRect(cx + x, y, w, h); g.fillStyle = '#b8323c'; g.beginPath(); g.moveTo(cx + x - 8, y); g.lineTo(cx + x + w / 2, y - 66); g.lineTo(cx + x + w + 8, y); g.fill(); g.stroke(); g.fillStyle = '#3a2c3e'; g.fillRect(cx + x + w / 2 - 6, y + 34, 12, 26); g.fillStyle = '#d8b782'; }
  const tree = (x: number, y: number, s: number, fruit: string) => { g.strokeStyle = '#4a2c22'; g.lineWidth = 26 * s; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 24 * s, y - 180 * s, x, y - 330 * s); g.stroke();
    for (let i = 0; i < 74; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 150 * s, px = x + Math.cos(a) * d, py = y - 400 * s + Math.sin(a) * d * .92; g.fillStyle = ['#1c4d3a', '#2f6c44', '#5c9450', '#93b25c'][Math.min(3, Math.floor((1 - (py - (y - 540 * s)) / (290 * s)) * 4 * (.5 + r() * .5)))] ?? '#2f6c44'; g.strokeStyle = 'rgba(10,30,26,.7)'; g.lineWidth = 2; g.beginPath(); g.ellipse(px, py, 30 * s, 17 * s, r() * 3, 0, TAU); g.fill(); g.stroke(); }
    g.fillStyle = fruit; for (let i = 0; i < 18; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 128 * s; g.beginPath(); g.arc(x + Math.cos(a) * d, y - 400 * s + Math.sin(a) * d * .9, 11 * s, 0, TAU); g.fill(); } };
  tree(k ? 690 : 190, 820, 1.15, '#e88a2c'); tree(k ? 520 : 440, 640, .62, '#d43a3a');
  const deer = (x: number, y: number, s: number, f: number, col: string) => { g.save(); g.translate(x, y); g.scale(s * f, s); g.fillStyle = col; g.strokeStyle = '#3a2530'; g.lineWidth = 5; g.beginPath(); g.moveTo(-90, -10); g.bezierCurveTo(-90, -64, 20, -66, 60, -52); g.lineTo(92, -128); g.bezierCurveTo(100, -150, 130, -140, 146, -118); g.lineTo(120, -104); g.lineTo(98, -20); g.bezierCurveTo(90, 6, 60, 8, 54, 10); g.lineTo(66, 96); g.lineTo(48, 96); g.lineTo(30, 14); g.lineTo(-40, 12); g.lineTo(-52, 96); g.lineTo(-70, 96); g.lineTo(-72, 20); g.closePath(); g.fill(); g.stroke(); g.lineWidth = 7; g.strokeStyle = '#c99445'; for (const q of [0, 16]) { g.beginPath(); g.moveTo(104 + q, -140); g.lineTo(96 + q * 2, -200); g.moveTo(100 + q, -172); g.lineTo(76 + q * 3, -190); g.stroke(); } g.restore(); };
  deer(k ? 300 : 600, 800, 1.2, k ? -1 : 1, '#f1e6d2'); deer(k ? 560 : 330, 930, .74, k ? 1 : -1, '#c27a42');
  for (let i = 0; i < 420; i++) { const x = r() * 900, y = 560 + Math.sqrt(r()) * 520, s = 4 + r() * 8; g.strokeStyle = '#7fa860'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 3, y + s * 2.4); g.stroke(); g.fillStyle = ['#f3dfae', '#e0562e', '#e9a53a', '#d88aa4', '#f7f1e4'][i % 5]; for (let q = 0; q < 5; q++) { g.beginPath(); g.arc(x + Math.cos(q * TAU / 5) * s * .6, y + Math.sin(q * TAU / 5) * s * .6, s * .42, 0, TAU); g.fill(); } g.fillStyle = '#7a2a1c'; g.beginPath(); g.arc(x, y, s * .3, 0, TAU); g.fill(); }
  g.lineWidth = 92; g.strokeStyle = '#7c1626'; g.strokeRect(46, 46, 808, 1008); g.lineWidth = 8; g.strokeStyle = '#e4a93e'; g.strokeRect(94, 94, 712, 912); g.strokeRect(6, 6, 888, 1088);
  for (let i = 0; i < 50; i++) { const p = i / 50 * 4, s = Math.floor(p), u = p - s, x = [48 + u * 804, 852, 852 - u * 804, 48][s], y = [48, 48 + u * 1004, 1052, 1052 - u * 1004][s]; g.fillStyle = '#4b8a54'; g.beginPath(); g.ellipse(x - 13, y + 9, 17, 7, .7, 0, TAU); g.ellipse(x + 13, y - 9, 17, 7, .7, 0, TAU); g.fill(); if (i % 2) petalRose(g, x, y, 19, '#e0a23a', '#f5e3bb'); else petalRose(g, x, y, 19, '#f0dcc0', '#d0404a'); }
  for (let y = 0; y < 1100; y += 4) { g.fillStyle = y % 8 ? 'rgba(0,0,0,.10)' : 'rgba(255,240,210,.06)'; g.fillRect(0, y, 900, 2); }
});
const tapestryMat = (k: number) => lift(painted('Pal tapestry ' + k, tapestryTex(k), { rough: .95, bump: .0015 }), .30);
const ceilTex = () => ct('Pal coffer', 512, 512, (g, r) => {
  g.fillStyle = '#1f3d78'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 900; i++) { g.globalAlpha = .12; g.fillStyle = r() < .5 ? '#0c1c44' : '#5b82c8'; g.fillRect(r() * 512, r() * 512, 8, 5); } g.globalAlpha = 1;
  g.strokeStyle = '#e9b04a'; g.lineWidth = 9; g.beginPath(); g.arc(256, 256, 168, 0, TAU); g.stroke(); g.lineWidth = 4; g.beginPath(); g.arc(256, 256, 186, 0, TAU); g.stroke();
  for (let i = 0; i < 4; i++) { g.save(); g.translate(256, 256); g.rotate(Math.PI / 4 + i * Math.PI / 2); g.translate(0, -272); g.fillStyle = '#e9b04a'; for (const a of [-.6, 0, .6]) { g.save(); g.rotate(a); g.beginPath(); g.ellipse(0, 34, 11, 36, 0, 0, TAU); g.fill(); g.restore(); } g.restore(); }
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12; g.save(); g.translate(256 + Math.cos(a) * 120, 256 + Math.sin(a) * 120); g.rotate(a); g.fillStyle = '#f6d487'; g.beginPath(); for (let q = 0; q < 10; q++) { const R = q % 2 ? 6 : 15; g.lineTo(Math.cos(q * TAU / 10) * R, Math.sin(q * TAU / 10) * R); } g.fill(); g.restore(); }
});
const glassTex = () => ct('Pal leaded glass', 512, 1024, (g, r) => {
  g.fillStyle = '#d7e6ee'; g.fillRect(0, 0, 512, 1024);
  for (let y = -64, j = 0; y < 1088; y += 32, j++) for (let x = (j % 2) * 32 - 32; x < 560; x += 64) { g.fillStyle = `hsl(${195 + r() * 30},${18 + r() * 26}%,${74 + r() * 20}%)`; g.beginPath(); g.moveTo(x, y - 32); g.lineTo(x + 32, y); g.lineTo(x, y + 32); g.lineTo(x - 32, y); g.fill(); }
  g.strokeStyle = '#23222c'; g.lineWidth = 4; g.beginPath(); for (let i = -20; i < 30; i++) { g.moveTo(i * 64, 0); g.lineTo(i * 64 + 1024, 1024); g.moveTo(i * 64, 0); g.lineTo(i * 64 - 1024, 1024); } g.stroke();
  g.save(); g.translate(256, 420); g.lineWidth = 12; g.strokeStyle = '#23222c'; const sh = new Path2D('M-150 -170 H150 V30 C150 130 60 190 0 220 C-60 190 -150 130 -150 30 Z'); g.save(); g.clip(sh); g.fillStyle = '#b51c30'; g.fillRect(-150, -170, 150, 190); g.fillRect(0, 20, 150, 200); g.fillStyle = '#2148a8'; g.fillRect(0, -170, 150, 190); g.fillRect(-150, 20, 150, 200);
  g.fillStyle = '#f3c04c'; for (const [x, y] of [[-76, -76], [76, 100]]) for (let i = 0; i < 3; i++) g.fillRect(x - 50, y - 50 + i * 42, 100, 16); for (const [x, y] of [[76, -80], [-70, 90]]) for (const [a, c] of [[-30, -26], [30, -26], [0, 34]]) { g.beginPath(); g.ellipse(x + a, y + c, 9, 24, 0, 0, TAU); g.ellipse(x + a, y + c + 6, 22, 6, 0, 0, TAU); g.fill(); } g.restore(); g.stroke(sh); g.restore();
  petalRose(g, 256, 800, 70); g.strokeStyle = '#23222c'; g.lineWidth = 14; g.strokeRect(0, 0, 512, 1024);
});
const eastTex = () => ct('Pal the east', 1024, 1024, (g) => {
  const s = g.createLinearGradient(0, 0, 0, 760); s.addColorStop(0, '#3fa7c4'); s.addColorStop(.45, '#ffd98a'); s.addColorStop(1, '#ff9d3c'); g.fillStyle = s; g.fillRect(0, 0, 1024, 1024);
  const q = g.createRadialGradient(560, 560, 10, 560, 560, 420); q.addColorStop(0, '#fffbe0'); q.addColorStop(.2, 'rgba(255,240,170,.95)'); q.addColorStop(1, 'rgba(255,190,80,0)'); g.fillStyle = q; g.fillRect(0, 0, 1024, 1024);
  const dome = (x: number, y: number, w: number, c: string) => { g.fillStyle = c; g.fillRect(x - w * .5, y, w, 400); g.beginPath(); g.moveTo(x - w * .5, y); g.bezierCurveTo(x - w * .78, y - w * .5, x - w * .12, y - w * .72, x, y - w * 1.08); g.bezierCurveTo(x + w * .12, y - w * .72, x + w * .78, y - w * .5, x + w * .5, y); g.fill(); };
  for (const [x, y, w, c] of [[700, 590, 150, '#e2824e'], [590, 640, 70, '#d8744a'], [810, 640, 70, '#d8744a'], [330, 630, 110, '#e8935c'], [480, 690, 60, '#c76146'], [930, 660, 120, '#c76146']] as [number, number, number, string][]) dome(x, y, w, c);
  for (const x of [540, 860, 240]) { g.fillStyle = '#cf6c48'; g.fillRect(x - 9, 480, 18, 300); dome(x, 486, 26, '#f0b060'); }
  g.fillStyle = '#f8c777'; g.fillRect(0, 760, 1024, 264); g.fillStyle = '#58b0b4'; g.fillRect(0, 760, 1024, 46); g.fillStyle = 'rgba(255,250,220,.8)'; for (let i = 0; i < 40; i++) g.fillRect((i * 137) % 1024, 764 + (i * 29) % 38, 40, 3);
});

// ---------- models ----------
export function crownModel(b: Build) {   // radius .15, sits on y 0
  const g = leaf(); rings(b, [0, 0, 0], [[.15, 0], [.163, .012], [.152, .028], [.156, .07], [.166, .078], [.158, .09], [.14, .09], [.14, 0]], g, 28);
  b.torus([0, .006, 0], .156, .018, colour('Crown ermine', '#f7f1e6', .9), [Math.PI / 2, 0, 0], 28);
  b.ball([0, .10, 0], [.137, .12, .137], plainVelvet(), 16);
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8, c = Math.cos(a), s = Math.sin(a), R = .16;
    b.ball([c * .158, .05, s * .158], [.017, .019, .017], i % 2 ? ruby() : sapphire(), 8); b.ball([c * R, .118, s * R], [.015, .032, .015], g, 8); for (const k of signs) b.ball([c * R - s * k * .021, .106, s * R + c * k * .021], [.012, .012, .012], g, 6); b.ball([c * R, .155, s * R], [.011, .011, .011], pearl(), 8); }
  for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + .2, c = Math.cos(a), s = Math.sin(a); tube(b, [[c * .155, .10, s * .155], [c * .172, .19, s * .172], [c * .10, .265, s * .10], [0, .235, 0]], .011, g, 16); for (let k = 0; k < 5; k++) { const u = k / 5, R = lerp(.168, .07, u * u); b.ball([c * R, .15 + .105 * Math.sin(u * 1.6), s * R], [.01, .01, .01], pearl(), 6); } }
  b.ball([0, .262, 0], [.027, .027, .027], g, 10); b.box([0, .318, 0], [.014, .07, .014], g); b.box([0, .322, 0], [.048, .014, .014], g);
}
export function roseModel(b: Build) {   // faces +z, outer radius about .5
  const gold = leaf(), w = ivory(), red = plainVelvet();
  for (let i = 0; i < 5; i++) { const a = i * TAU / 5, p = (R: number, z: number, o = 0): V3 => [Math.sin(a + o) * R, Math.cos(a + o) * R, z];
    b.ball(p(.42, .0, TAU / 10), [.07, .07, .03], colour('Rose barb', '#3c7d44', .6), 8); b.ball(p(.27, .03), [.185, .185, .06], gold, 14); b.ball(p(.275, .055), [.155, .155, .055], red, 14); b.ball(p(.14, .10), [.105, .105, .04], w, 12); }
  b.ball([0, 0, .14], [.07, .07, .045], gold, 12);
}
const roundel: Model = (b) => { b.rod([0, 0, -.01], [0, 0, .018], .5, leaf(), .46, 20); b.torus([0, 0, .02], .43, .05, leaf(), [0, 0, 0], 20); };
function linenPanel(b: Build) {   // .5 x .95, centre at the origin, faces +z
  const w = lift(photo(hasPlate('linenfold') ? 'planks' : 'planks', '#9c6238', .003, .48), .12), f = darkOak();
  sheet(b, 36, 5, (u, v) => { const x = (u - .5) * .4, k = Math.abs(u - .5) * 2, e = Math.sin(Math.PI * v) ** .12, fold = .030 * Math.abs(Math.sin(u * Math.PI * 3)) ** .6 + .010 * Math.sin(u * Math.PI * 6) ** 2; return [x, (v - .5) * (.80 + .045 * Math.cos(k * Math.PI * 3)), .004 + fold * e]; }, w, [.8, 1]);
  for (const s of signs) { b.box([s * .225, 0, .016], [.05, .95, .045], f); b.box([0, s * .45, .016], [.5, .05, .045], f); b.box([s * .196, 0, .03], [.008, .84, .012], leaf()); }
}
const panelRow = (n: number, at: (i: number, k: number) => Placement) => steps(n).flatMap((i) => [0, 1].map((k) => at(i, k)));
function drapeSheet(b: Build, x0: number, x1: number, y0: number, y1: number, z: number, m: THREE.Material, rep: number[], folds = 5, depth = .03) {
  sheet(b, Math.round(folds * 10), 8, (u, v) => [lerp(x0, x1, u), lerp(y0, y1, v) - .02 * Math.sin(u * Math.PI * folds) ** 2 * (1 - v), z + depth * Math.sin(u * TAU * folds * .5) * (1 - .55 * v)], m, rep);
}
function tapestries(b: Build) {   // the hung wall above the panelling: one unit, 2.45 wide, y 0..2.95, faces +z; k chooses the picture
  const g = leaf(); b.rod([-1.3, 3.02, .05], [1.3, 3.02, .05], .026, g); for (const s of signs) b.ball([s * 1.33, 3.02, .05], [.05, .05, .05], g, 10);
  for (let i = 0; i < 12; i++) b.torus([-1.15 + i * 2.3 / 11, 3.0, .05], .038, .007, g, [0, Math.PI / 2, 0], 12);
  for (let i = 0; i < 49; i++) b.rod([-1.2 + i * .05, .005, .03 + .02 * Math.sin(i / 48 * TAU * 2)], [-1.2 + i * .05, -.06, .03 + .02 * Math.sin(i / 48 * TAU * 2)], .008, g, .011, 4);
}
const tapUnit = (k: number): Model => (b) => { tapestries(b); drapeSheet(b, -1.22, 1.22, 0, 2.97, .03, tapestryMat(k), [1, 1], 4, .02); };
function stonePost(b: Build, x: number, z: number, y0: number, y1: number, ry: number) { void ry; const g = leaf(), w = darkOak(); b.box([x, (y0 + y1) / 2, z], [.2, y1 - y0, .2], w); rings(b, [x, y0, z], [[.16, 0], [.16, .08], [.12, .13]], g, 8); rings(b, [x, y1 - .22, z], [[.11, 0], [.17, .12], [.17, .22]], g, 8); }

function shell(b: Build) {   // back wall, right wall (with the doorway), the far end behind the lens; none of it needs to throw shadows
  const plaster = colour('Wall plaster', '#5b3a4a', .9), w = darkOak(), g = leaf(), fr = lift(painted('Pal frieze', ct('Pal frieze', 1024, 256, (q) => { q.fillStyle = '#1d3a6e'; q.fillRect(0, 0, 1024, 256); q.fillStyle = '#e3a842'; q.fillRect(0, 0, 1024, 14); q.fillRect(0, 242, 1024, 14); for (let i = 0; i < 4; i++) { petalRose(q, 128 + i * 256, 128, 62); q.strokeStyle = '#e3a842'; q.lineWidth = 10; q.beginPath(); q.moveTo(196 + i * 256, 128); q.bezierCurveTo(230 + i * 256, 30, 282 + i * 256, 226, 316 + i * 256, 128); q.stroke(); q.save(); q.translate(256 + i * 256, 128); q.rotate(.8); q.fillStyle = '#5ea060'; q.beginPath(); q.ellipse(0, -44, 11, 28, 0, 0, TAU); q.ellipse(0, 44, 11, 28, 0, 0, TAU); q.fill(); q.restore(); } }), { rough: .8, bump: .0015 }), .26);
  b.box([0, 3, -5.2], [10.8, 6, .4], plaster); for (const [a, c] of [[-5, -2.05], [1.05, 7.4]]) b.box([5.22, 3, (a + c) / 2], [.44, 6, c - a], plaster); b.box([5.22, 4.83, -.5], [.44, 2.36, 3.1], plaster);
  b.box([0, 3, 7.4], [10.8, 6, .3], w);
  // woven verdure over all the bare wall above the panelling; the framed hunting pieces hang on top of it
  if (hasPlate('tapestry')) { const v = lift(photo('tapestry', '#ffffff', .0015, .95), .34);
    sheet(b, 90, 4, (u, q) => [lerp(-4.9, 4.9, u), lerp(2.4, 5.46, q), -4.975 + .02 * Math.sin(u * 60)], v, [5.2, 1.6]);
    for (const [a, c, y0] of [[-4.9, -1.9, 2.4], [-2.4, 1.4, 4.4], [.9, 7.2, 2.4]]) sheet(b, 30, 3, (u, q) => [4.975, lerp(y0, 5.46, q), lerp(a, c, 1 - u)], v, [(c - a) / 1.88, (5.46 - y0) / 1.9], true); }
  // dado, rail, cornice and frieze: back wall, then right wall
  b.box([0, .1, -4.95], [10, .2, .12], w); b.box([0, 2.31, -4.94], [10, .10, .14], w); b.box([0, 2.385, -4.92], [10, .05, .2], g); b.box([0, 2.25, -4.93], [10, .016, .13], g);
  b.box([0, 5.72, -4.96], [10, .5, .08], fr, [0, 0, 0], 2); for (const y of [5.46, 5.97]) b.box([0, y, -4.92], [10, .06, .18], g);
  for (const [a, c] of [[-5, -2.1], [1.1, 7.2]]) { const m = (a + c) / 2, l = c - a; b.box([4.95, .1, m], [.12, .2, l], w); b.box([4.94, 2.31, m], [.14, .10, l], w); b.box([4.92, 2.385, m], [.2, .05, l], g); b.box([4.93, 2.25, m], [.13, .016, l], g); }
  b.box([4.96, 5.72, 1.1], [.08, .5, 12.2], fr, [0, 0, 0], 2); for (const y of [5.46, 5.97]) b.box([4.92, y, 1.1], [.18, .06, 12.2], g);
  for (let i = 0; i < 40; i++) { b.box([-4.87 + i * .25, 5.40, -4.90], [.10, .07, .12], g); if (i < 34) b.box([4.90, 5.40, -4.8 + i * .25], [.12, .07, .10], g); }
  stonePost(b, -4.86, -4.86, 0, 5.4, 0); stonePost(b, 4.86, -4.86, 0, 5.4, 0); for (const x of [-2.05, 2.05]) stonePost(b, x * 1.36, -4.93, 2.41, 5.4, 0);
}
const WIN = { y: [1.45, 5.35], z: [[-3, 1], [2.0, 5.6]] };
function leftWall(b: Build) {   // solid, with two tall mullioned windows; this one does throw shadows
  const st = bone(), w = darkOak(), g = leaf(), x = -5.2, t = .42, pl = colour('Wall plaster', '#5b3a4a', .9);
  const edges = [-5.4, WIN.z[0][0], WIN.z[0][1], WIN.z[1][0], WIN.z[1][1], 7.4];
  for (let i = 0; i < 6; i += 2) b.box([x, 3, (edges[i] + edges[i + 1]) / 2], [t, 6, edges[i + 1] - edges[i]], pl);
  for (const [a, c] of WIN.z) { const m = (a + c) / 2, l = c - a, [y0, y1] = WIN.y;
    b.box([x, y0 / 2, m], [t, y0, l], pl); b.box([x, (y1 + 6) / 2, m], [t, 6 - y1, l], pl); b.box([x + .12, y0 - .04, m], [.62, .10, l + .2], st); b.box([x + .1, y1 + .05, m], [.5, .12, l + .2], st);
    for (let i = 0; i <= 4; i++) { const z = lerp(a, c, i / 4), q = i === 0 || i === 4 ? .16 : .11; b.box([x, (y0 + y1) / 2, z], [.34, y1 - y0, q], st); b.rod([x + .18, y0, z], [x + .18, y1, z], q * .32, st, q * .32, 8); }
    for (const u of [.36, .70]) b.box([x, lerp(y0, y1, u), m], [.3, .10, l], st);
    for (let i = 0; i < 4; i++) { const z0 = lerp(a, c, i / 4), q = l / 4; for (const s of signs) tube(b, [[x + .06, y1 - .42, z0 + q * (.5 + s * .46)], [x + .06, y1 - .16, z0 + q * (.5 + s * .34)], [x + .06, y1 - .03, z0 + q * .5]], .035, st, 8); }
    for (const s of signs) sheet(b, 24, 10, (u, v) => { const ga = Math.sin(Math.PI * v) ** 3 * .5; return [-4.82 + .05 * Math.sin(u * TAU * 4) * (1 - ga), .25 + v * 5.1, m + s * (l / 2 + .28 - u * .44 * (1 - ga * .7))]; }, both(velvet()), [.6, 3]);
    b.rod([-4.82, 5.38, a - .4], [-4.82, 5.38, c + .4], .032, g); }
  b.box([-4.95, .1, 1], [.12, .2, 12], w); b.box([-4.92, 5.72, 1], [.1, .5, 12], w); b.box([-4.9, 5.46, 1], [.18, .06, 12], g);
}
function sunMask(b: Build) {   // above the ceiling, out of every view: cuts the sun into two window shapes for the canopy and the door
  const m = colour('Sun mask', '#222028'), x = -5.3, hole = (a: number, c: number, y0: number, y1: number) => { for (let i = 1; i < 4; i++) b.box([x, (y0 + y1) / 2, lerp(a, c, i / 4)], [.1, y1 - y0, .11], m); for (const u of [.35, .68]) b.box([x, lerp(y0, y1, u), (a + c) / 2], [.1, .10, c - a], m); };
  const A: [number, number, number, number] = [-2.9, 1.0, 6.55, 9.9], B: [number, number, number, number] = [2.0, 5.9, 6.3, 10.9]; hole(...A); hole(...B);
  b.box([x, 9, -6], [.1, 6.2, 6.2], m); b.box([x, 9, 1.5], [.1, 6.2, 1], m); b.box([x, 9, 9], [.1, 6.2, 6.2], m); b.box([x, 11.2, 1], [.1, 1.0, 16], m); b.box([x, 10.6, -.95], [.1, 1.4, 3.9], m); b.box([x, 6.2, 1], [.1, .5, 16], m);
}
function ceiling(b: Build) {
  const f = lift(painted('Pal coffer', ceilTex(), { rough: .8, bump: .002, rep: [1, 1] }), .42), p = lift(photo('limestone', '#f3dcb4', .004, .8), .22), g = leaf();
  sheet(b, 1, 1, (u, v) => [lerp(-5, 5, u), 6.0, lerp(-5, 7.5, v)], f, [8, 10]);
  for (let i = 0; i <= 8; i++) { const x = -5 + i * 1.25; b.box([x, 5.94, 1.25], [.15, .12, 12.5], p); b.box([x, 5.87, 1.25], [.05, .03, 12.5], g); }
  for (let j = 0; j <= 10; j++) { const z = -5 + j * 1.25; b.box([0, 5.94, z], [10, .12, .15], p); b.box([0, 5.87, z], [10, .03, .05], g); }
}
const pendant: Model = (b) => { const g = leaf(); rings(b, [0, 0, 0], [[0, -.34], [.035, -.31], [.05, -.26], [.03, -.22], [.09, -.15], [.12, -.08], [.17, -.05], [.19, 0]], g, 12); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; b.ball([.135 * Math.cos(a), -.07, .135 * Math.sin(a)], [.05, .035, .05], g, 6); } };
function dais(b: Build) {
  const w = oak(), g = leaf(), top = photo('planks', '#a9744a', .002, .42);
  for (const [s, y0] of [[PAL.step1, 0], [PAL.step2, .18]] as [typeof PAL.step1, number][]) { const d = s.z + 5; b.box([0, y0 + .08, -5 + d / 2], [s.x * 2, .16, d], w); b.box([0, s.y - .012, -5 + d / 2 + .02], [s.x * 2 + .06, .024, d + .03], top); b.box([0, s.y - .032, s.z + .012], [s.x * 2 + .04, .018, .03], g); for (const k of signs) b.box([k * (s.x + .012), s.y - .032, -5 + d / 2], [.03, .018, d], g);
    b.box([0, y0 + .012, s.z + .008], [s.x * 2 + .02, .022, .024], g); for (let i = 0; i < 15; i++) { const x = lerp(-s.x + .14, s.x - .14, i / 14); b.ball([x, y0 + .075, s.z + .004], [.036, .036, .014], g, 10); b.box([x + .14, y0 + .075, s.z + .004], [.1, .012, .012], i < 14 ? g : w); } }
}
// the runner: from z 3, up both risers, to the throne's foot
const RUN: [number, number][] = [[3, .012], [-1.47, .012], [-1.485, .19], [-1.925, .19], [-1.94, .372], [-3.35, .372]];
function runner(b: Build) {
  const pts: [number, number][] = []; RUN.forEach(([z, y], i) => { if (!i) { pts.push([z, y]); return; } const [a, c] = RUN[i - 1], n = Math.max(1, Math.round(Math.hypot(z - a, y - c) / .3)); for (let k = 1; k <= n; k++) pts.push([lerp(a, z, k / n), lerp(c, y, k / n)]); });
  const len = [0]; pts.forEach((p, i) => { if (i) len.push(len[i - 1] + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1])); }); const n = pts.length - 1;
  const strip = (x0: number, x1: number, m: THREE.Material, up: number, rep: number) => { const L = len[n]; sheet(b, 4, n, (u, v) => { const i = Math.round(v * n); return [lerp(x0, x1, u), pts[i][1] + up, pts[i][0] + (pts[i][1] > .02 && pts[i][1] < .37 ? up : 0)]; }, m, [rep * (x1 - x0), rep * L]); };
  strip(-.8, .8, lift(photo('carpet', '#ffd6cc', .0015, .95), .14), 0, .62);
  for (const s of signs) { const a = s * .8, c = s * .70; strip(Math.min(a, c), Math.max(a, c), photo('textile', '#ffe0a8', .001, .9), .003, 3); strip(Math.min(s * .70, s * .685), Math.max(s * .70, s * .685), leaf(), .005, 1); }
  for (let i = 0; i < 65; i++) b.rod([-.8 + i * .025, .012, 3], [-.8 + i * .025 + .008 * Math.sin(i * 3), .006, 3.07], .006, leaf(), .004, 4);
}
function throne(b: Build) {
  const g = leaf(), v = velvet(), pv = plainVelvet(), z = -.34;
  for (const s of signs) {
    rings(b, [s * .5, 0, .34], [[.075, 0], [.085, .03], [.05, .07], [.065, .16], [.04, .25], [.062, .34], [.05, .42], [.07, .5], [.045, .58], [.055, .70], [.07, .78], [.05, .84]], g, 14);   // front posts
    b.ball([s * .5, .90, .36], [.075, .08, .09], g, 12); b.ball([s * .5, .89, .44], [.045, .04, .04], g, 8); for (const k of signs) b.ball([s * .5 + k * .05, .955, .34], [.02, .028, .016], g, 6);   // lion heads
    for (let i = 0; i < 9; i++) { const a = i * TAU / 9; b.ball([s * .5 + .075 * Math.cos(a), .90 + .078 * Math.sin(a), .33], [.03, .03, .03], g, 6); }
    tube(b, [[s * .5, .80, .30], [s * .515, .84, .05], [s * .5, .90, -.30]], .042, g, 12); b.ball([s * .5, .865, .03], [.05, .035, .22], pv, 12);
    b.box([s * .5, .47, 0], [.08, .14, .66], g); for (let i = 0; i < 4; i++) b.ball([s * .545, .47, -.24 + i * .16], [.014, .04, .05], i % 2 ? ruby() : sapphire(), 8);
    for (let i = 0; i < 5; i++) b.rod([s * .5, .52, -.22 + i * .12], [s * .5, .83, -.22 + i * .12], .016, g, .016, 6);
    b.box([s * .52, 1.15, z - .02], [.11, 2.3, .11], g); for (let i = 0; i < 9; i++) { b.ball([s * .52, .62 + i * .19, z + .045], [.034, .05, .016], i % 2 ? pv : g, 8); b.torus([s * .52, .62 + i * .19, z + .04], .046, .008, g, [0, 0, 0], 12); }
    rings(b, [s * .52, 2.3, z - .02], [[.08, 0], [.095, .03], [.05, .06], [.085, .13], [.07, .19], [.03, .22], [.025, .27], [.0, .34]], g, 12);
  }
  b.box([0, .47, .33], [1.02, .15, .07], g); b.box([0, .14, .33], [.94, .07, .06], g); b.box([0, .44, 0], [.94, .06, .62], oak()); for (let i = 0; i < 7; i++) b.ball([(i - 3) * .135, .47, .37], [.045, .045, .014], i % 2 ? pv : g, 10);
  b.ball([0, .56, .02], [.46, .095, .35], pv, 22); tube(b, steps(33).map((i) => { const a = i * TAU / 32; return [.455 * Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** .9, .56, .02 + .345 * Math.sin(a)] as V3; }), .012, g, 44);
  // the back: velvet between gilded borders, an arched crest with a sunburst
  const top = (u: number) => 2.28 + .34 * Math.sin(Math.PI * u) ** 1.4, bk = (u: number, q: number, o = 0): V3 => [(u - .5) * .94, lerp(.56, top(u), q), z + o];
  sheet(b, 24, 10, (u, q) => bk(u, q, .02 + .03 * Math.sin(Math.PI * u) * Math.sin(Math.PI * q)), v, [1.2, 2.4]); sheet(b, 24, 2, (u, q) => bk(u, q, -.07), g, [1, 1], true);
  for (const [k, r] of [[0, .052], [.05, .016], [-.035, .018]]) tube(b, steps(25).map((i) => { const p = bk(i / 24, 1, .01); return [p[0] * (1 - k * .5), p[1] - k, p[2] + (k ? .035 : 0)] as V3; }), r, g, 40);
  for (let i = 0; i < 24; i++) for (const s of signs) b.ball([s * .435, .64 + i * .072, z + .035], [.011, .011, .009], g, 6);
  for (let i = 0; i < 17; i++) { const a = Math.PI * (i / 16), R = i % 2 ? .50 : .40; b.rod([.26 * Math.cos(a), 2.52 + .26 * Math.sin(a), z - .035], [R * Math.cos(a), 2.52 + R * Math.sin(a), z - .035], .022, g, .004, 5); }
}
function estate(b: Build) {   // canopy on cords, dossal with the crowned E R
  const g = leaf(), v = both(velvet()), y = 4.78, z0 = -4.9, z1 = -2.95, X = 1.5;
  sheet(b, 40, 12, (u, q) => [lerp(-1.18, 1.18, u), lerp(.37, 4.74, q), -4.80 + .022 * Math.sin(u * TAU * 4) * (1 - q * .5)], dossalMat(), [1, 1]);
  sheet(b, 12, 8, (u, q) => [lerp(-X, X, u), y + .02, lerp(z0, z1, q)], velvet(), [3, 2]);   // tester, seen from below
  b.box([0, y + .10, (z0 + z1) / 2], [X * 2, .12, z1 - z0], plainVelvet()); for (const k of [0, 1]) { b.box([0, y + .02 + k * .18, z1], [X * 2 + .1, .05, .07], g); for (const s of signs) b.box([s * X, y + .02 + k * .18, (z0 + z1) / 2], [.07, .05, z1 - z0], g); }
  const val = (p: (u: number) => [number, number], n: number) => { for (let i = 0; i < n; i++) { const at = (u: number, q: number): V3 => { const [x, z] = p((i + u) / n); return [x, y - (.26 + .17 * Math.sin(u * Math.PI)) * q, z]; }; sheet(b, 8, 2, at, v, [.5, .5]); tube(b, steps(9).map((j) => at(j / 8, 1)), .014, g, 8); for (let j = 0; j < 9; j++) { const q = at((j + .5) / 9, 1); b.rod(q, [q[0], q[1] - .085, q[2]], .009, g, .013, 5); }
    const c = at(.5, .55), side = Math.abs(p(0)[0] - p(1)[0]) < .01; b.ball([c[0] + (side ? Math.sign(c[0]) * .01 : 0), c[1], c[2] + (side ? 0 : .01)], side ? [.012, .06, .06] : [.06, .06, .012], g, 10); b.ball([c[0] + (side ? Math.sign(c[0]) * .016 : 0), c[1], c[2] + (side ? 0 : .016)], side ? [.012, .035, .035] : [.035, .035, .012], ivory(), 8); } };
  val((u) => [lerp(-X, X, u), z1 + .03], 9); for (const s of signs) val((u) => [s * (X + .03), lerp(z0, z1, u)], 6);
  for (const s of signs) { for (const z of [z1, z0 + .1]) b.rod([s * X, y + .2, z], [s * X * .98, 5.9, z], .016, g, .016, 6); rings(b, [s * X, y + .22, z1], [[.07, 0], [.085, .03], [.04, .06], [.075, .13], [.05, .19], [0, .30]], g, 12); for (let i = 0; i < 5; i++) tube(b, [[s * X, y + .42, z1], [s * X + (i - 2) * .05, y + .62, z1 + .02], [s * X + (i - 2) * .13, y + .70 - Math.abs(i - 2) * .05, z1 + .05]], .026, i % 2 ? ivory() : plainVelvet(), 8); }
}
function candelabrum(b: Build) {   // origin on the floor, centre flame at y 2.15
  const m = silver(); for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + .5, c = Math.cos(a), s = Math.sin(a); tube(b, [[c * .05, .24, s * .05], [c * .15, .20, s * .15], [c * .20, .07, s * .20], [c * .25, .03, s * .25]], .026, m, 12); b.ball([c * .25, .03, s * .25], [.045, .03, .045], m, 8); }
  rings(b, [0, .18, 0], [[.07, 0], [.09, .05], [.04, .09], [.06, .16], [.028, .22], [.024, .55], [.05, .59], [.065, .64], [.045, .69], [.022, .74], [.020, 1.12], [.045, 1.16], [.085, 1.21], [.10, 1.26], [.06, 1.31], [.03, 1.36], [.025, 1.56]], m, 18);
  const cup = (x: number, y: number, z: number) => { rings(b, [x, y - .27, z], [[.012, 0], [.065, .02], [.07, .035], [.03, .04], [.028, .075]], m, 12); b.rod([x, y - .2, z], [x, y - .05, z], .018, colour('Palace wax', '#fff0c4', .5), .017, 10); for (const k of [0, 1.9]) tube(b, [[x + .018 * Math.cos(k), y - .06, z + .018 * Math.sin(k)], [x + .021 * Math.cos(k), y - .11, z + .021 * Math.sin(k)]], .005, colour('Palace wax', '#fff0c4', .5), 3); rings(b, [x, y, z], [[0, -.045], [.013, -.028], [.016, -.012], [.011, .015], [0, .05]], glow('#ffb954', 8), 10); };
  cup(0, 2.15, 0); for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + .3, c = Math.cos(a), s = Math.sin(a); tube(b, [[c * .04, 1.42, s * .04], [c * .15, 1.36, s * .15], [c * .27, 1.50, s * .27], [c * .28, 1.70, s * .28]], .013, m, 12); b.ball([c * .17, 1.35, s * .17], [.02, .02, .02], m, 6); cup(c * .28, 1.97, s * .28); }
}
function globe(b: Build, r: number) {   // centre at the origin, tilted axis, brass meridian
  const m = lift(painted('Pal globe', ct('Pal globe', 1024, 512, (g, rr) => { g.fillStyle = '#2d7c8e'; g.fillRect(0, 0, 1024, 512); g.strokeStyle = 'rgba(250,232,180,.5)'; g.lineWidth = 1.5; for (let i = 0; i <= 24; i++) { g.beginPath(); g.moveTo(i * 42.7, 0); g.lineTo(i * 42.7, 512); g.stroke(); if (i < 12) { g.beginPath(); g.moveTo(0, i * 42.7); g.lineTo(1024, i * 42.7); g.stroke(); } }
    const land = (pts: number[][], c: string) => { g.fillStyle = c; g.strokeStyle = '#6d3d1e'; g.lineWidth = 4; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x + (rr() - .5) * 9, y + (rr() - .5) * 9) : g.moveTo(x, y))); g.closePath(); g.fill(); g.stroke(); };
    land([[470, 110], [520, 84], [600, 96], [620, 130], [560, 160], [520, 176], [478, 168], [456, 140]], '#e6b04e'); land([[462, 190], [520, 182], [590, 196], [640, 250], [606, 262], [594, 330], [560, 382], [536, 376], [520, 300], [470, 268], [448, 226]], '#d9813f'); land([[600, 96], [700, 62], [860, 70], [900, 130], [850, 190], [800, 214], [786, 262], [762, 214], [732, 202], [706, 276], [676, 214], [640, 190], [618, 150]], '#e9c165'); land([[130, 100], [250, 76], [320, 110], [282, 176], [244, 214], [270, 250], [336, 290], [314, 362], [272, 430], [250, 350], [222, 276], [196, 220], [140, 160]], '#c9a550'); land([[806, 300], [860, 290], [900, 330], [866, 360], [816, 344]], '#d9913f');
    g.fillStyle = '#fff2cf'; for (const [x, y] of [[400, 260], [690, 330], [60, 220], [960, 300]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 22, y); g.lineTo(x + 11, y - 26); g.fill(); g.fillRect(x - 4, y + 2, 30, 6); } }), { rough: .38, bump: .0006 }), .16);
  const s = new THREE.SphereGeometry(r, 36, 24); b.geo(s, m, [0, 0, 0], [0, 2.5, .4]); const g = leaf(); b.torus([0, 0, 0], r * 1.06, r * .035, g, [0, 0, 0], 48); b.rod([-Math.sin(.4) * r * 1.14, Math.cos(.4) * r * 1.14, 0], [Math.sin(.4) * r * 1.14, -Math.cos(.4) * r * 1.14, 0], r * .03, g);
}
function standingGlobe(b: Build) {   // a great floor globe in a gilt cradle: centre y .98, radius .34
  const g = leaf(), w = darkOak(), r = .34, y = .98; const tmp = new Build(); globe(tmp, r); for (const q of tmp.done()) { q.g.translate(0, y, 0); b.add(q.g, q.m); }
  b.torus([0, y, 0], r * 1.2, .032, w, [Math.PI / 2, 0, 0], 40); b.torus([0, y + .03, 0], r * 1.2, .012, g, [Math.PI / 2, 0, 0], 40);
  for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + .5, c = Math.cos(a) * r * 1.2, s = Math.sin(a) * r * 1.2; rings(b, [c, .06, s], [[.03, 0], [.045, .05], [.025, .12], [.05, .32], [.028, .46], [.045, .56], [.026, .66], [.05, .86], [.04, .90]], w, 12); for (const h of [.2, .62, .9]) b.torus([c, h, s], .044, .009, g, [Math.PI / 2, 0, 0], 14); b.ball([c, .05, s], [.055, .05, .055], g, 10); tube(b, [[c, .24, s], [c * .5, .28, s * .5], [0, .24, 0]], .022, w, 8); }
  rings(b, [0, .2, 0], [[0, 0], [.06, .02], [.03, .08], [.05, .14], [.02, .26], [.03, .40]], g, 12);
}
function tableModel(b: Build) {   // x -1.42 on the dais: crimson and gold cloth, crown on a cushion, globe, inkwell, quills, the seal
  const g = leaf(), w = .74, d = .62, h = .78, cloth = both(velvet()); b.box([0, h - .02, 0], [w, .04, d], velvet());
  const per = (u: number): [number, number] => { const P = 2 * (w + d), s = u * P; return s < w ? [-w / 2 + s, d / 2] : s < w + d ? [w / 2, d / 2 - (s - w)] : s < 2 * w + d ? [w / 2 - (s - w - d), -d / 2] : [-w / 2, -d / 2 + (s - 2 * w - d)]; };
  const side = (u: number, v: number): V3 => { const [x, z] = per(u), n = Math.hypot(x, z), q = 1 + (.10 + .05 * Math.sin(u * TAU * 13)) * v / n * .6; return [x * q, h - v * (h - .07), z * q]; }; sheet(b, 120, 6, side, cloth, [4, 1.2]); tube(b, steps(121).map((i) => side(i / 120, 1)), .014, g, 130); tube(b, steps(121).map((i) => side(i / 120, .12)), .007, g, 130); for (let i = 0; i < 110; i++) { const p = side(i / 110, 1); b.rod(p, [p[0], p[1] - .05, p[2]], .006, g, .009, 4); }
  b.ball([.02, h + .055, .12], [.20, .06, .16], colour('Cushion blue', '#22408c', .8), 18); for (const i of signs) for (const k of signs) b.ball([.02 + i * .17, h + .05, .12 + k * .13], [.03, .03, .03], g, 8);
  const c = new Build(); crownModel(c); for (const q of c.done()) { q.g.scale(.95, .95, .95); q.g.translate(.02, h + .115, .12); b.add(q.g, q.m); }
  rings(b, [-.24, h, -.16], [[.09, 0], [.095, .015], [.03, .03], [.022, .12]], g, 14); const gl = new Build(); globe(gl, .15); for (const q of gl.done()) { q.g.translate(-.24, h + .30, -.16); b.add(q.g, q.m); }
  rings(b, [.27, h, -.12], [[.055, 0], [.06, .02], [.045, .05], [.05, .075], [.03, .08]], silver(), 12); for (const [i, a] of [[0, -.5], [1, .1], [2, .55]]) { const p0: V3 = [.27, h + .07, -.12], p1: V3 = [.27 + a * .22, h + .36, -.16 + i * .02]; b.rod(p0, p1, .004, ivory(), .003, 4); sheet(b, 3, 8, (u, v) => { const k = .3 + .7 * v, q = Math.sin(Math.PI * v) ** .5 * .03; return [lerp(p0[0], p1[0], k) + (u - .5) * 2 * q, lerp(p0[1], p1[1], k), lerp(p0[2], p1[2], k) + .02 * v * v]; }, both(colour('Quill ' + i, ['#f4efe6', '#e7dccb', '#c8d4e2'][i], .9))); }
}
function plateBuffet(b: Build) {   // x 1.42 on the dais: a stepped cupboard of gilt plate
  const w = oak(), g = leaf(); for (const [y, ww, dd] of [[.40, .72, .46], [.80, .72, .46], [1.16, .60, .26]]) { b.box([0, y, -.06 + (dd === .26 ? -.1 : 0)], [ww, .045, dd], w); b.box([0, y, -.06 + (dd === .26 ? -.1 : 0) + dd / 2], [ww, .02, .02], g); }
  for (const s of signs) for (const z of [-.25, .13]) rings(b, [s * .32, 0, z], [[.04, 0], [.045, .05], [.025, .1], [.06, .22], [.025, .34], [.035, .4], [.03, .46], [.055, .6], [.025, .74], [.035, .8]], w, 10); for (const s of signs) b.rod([s * .26, .8, -.2], [s * .26, 1.16, -.2], .022, w); b.box([0, .06, -.06], [.74, .06, .48], w);
  sheet(b, 10, 6, (u, v) => [(u - .5) * .5, .825 + v * .012, .16 - v * .36], photo('linen', '#fff6e4', .001), [2, 1]);
  const dish = (x: number, y: number, z: number, r: number) => { b.rod([x, y + r, z], [x, y + r * .98, z + .02], r, g, r * .94, 26); b.torus([x, y + r * .99, z + .022], r * .9, r * .07, g, [-.1, 0, 0], 26); b.torus([x, y + r * .99, z + .024], r * .45, r * .05, g, [-.1, 0, 0], 20); b.ball([x, y + r * .99, z + .025], [r * .18, r * .18, .02], ruby(), 8); };
  dish(0, 1.19, -.24, .19); dish(-.19, .83, -.22, .15); dish(.19, .83, -.22, .15); dish(0, .43, -.18, .16);
  const cup = (x: number, y: number, z: number, s: number) => { rings(b, [x, y, z], [[.06 * s, 0], [.065 * s, .015 * s], [.018 * s, .04 * s], [.03 * s, .08 * s], [.016 * s, .11 * s], [.05 * s, .15 * s], [.062 * s, .24 * s], [.068 * s, .25 * s], [.05 * s, .27 * s], [.03 * s, .32 * s], [.012 * s, .34 * s], [.02 * s, .37 * s], [0, .40 * s]], g, 14); };
  cup(-.22, 1.18, -.12, .8); cup(.22, 1.18, -.12, .8); cup(0, .83, -.02, 1); cup(-.24, .83, .04, .8); cup(.24, .83, .04, .8); cup(-.2, .42, .04, .9); cup(.2, .42, .04, .9);
}
function armour(b: Build) {   // a gilt-edged harness on a post, halberd in hand; faces -x after its turn
  const m = colour('Harness steel', '#aeb7cc', .28, .72), g = leaf(), k = iron(); b.rod([0, 0, 0], [0, .06, 0], .30, darkOak(), .28, 16); b.torus([0, .06, 0], .285, .012, g, [Math.PI / 2, 0, 0], 24);
  for (const s of signs) { const x = s * .12; b.ball([x, .10, .06], [.058, .045, .13], m, 12); rings(b, [x, .10, 0], [[.05, 0], [.062, .18], [.072, .28], [.055, .40], [.06, .46], [.085, .62], [.095, .78], [.08, .84]], m, 14); b.ball([x, .56, .035], [.065, .06, .05], m, 10); b.ball([x + s * .06, .56, .02], [.02, .05, .05], g, 8); for (const y of [.20, .48, .64, .88]) b.torus([x, y, 0], .074, .007, g, [Math.PI / 2, 0, 0], 16);
    b.ball([s * .27, 1.44, 0], [.11, .10, .12], m, 14); b.torus([s * .27, 1.41, 0], .108, .008, g, [Math.PI / 2, 0, 0], 18); rings(b, [s * .31, 1.08, 0], [[.04, 0], [.055, .1], [.05, .2], [.065, .32]], m, 12); b.ball([s * .31, 1.12, .01], [.06, .055, .06], m, 10); b.rod([s * .31, 1.12, .0], [s * .30, .88, .16], .042, m, .05, 12); b.ball([s * .30, .86, .18], [.05, .055, .06], m, 10); }
  rings(b, [0, .86, 0], [[.21, 0], [.20, .06], [.155, .15], [.165, .25], [.20, .40], [.205, .52], [.17, .64], [.085, .70], [.08, .76]], m, 22); b.ball([0, 1.22, .10], [.15, .20, .12], m, 16); for (const y of [.90, 1.01]) b.torus([0, y, 0], y < .95 ? .205 : .16, .009, g, [Math.PI / 2, 0, 0], 24); tube(b, [[0, 1.50, .12], [0, 1.25, .222], [0, 1.02, .165]], .009, g, 10);
  b.ball([0, 1.74, 0], [.115, .145, .135], m, 18); b.ball([0, 1.70, .05], [.095, .09, .105], m, 14); b.box([0, 1.755, .132], [.15, .014, .03], k); for (let i = 0; i < 5; i++) b.ball([(i - 2) * .024, 1.685, .15], [.005, .012, .01], k, 5); tube(b, [[0, 1.80, .135], [0, 1.90, .05], [0, 1.88, -.07], [0, 1.72, -.14]], .014, g, 12);
  for (let i = 0; i < 4; i++) tube(b, [[0, 1.88, -.04], [0, 2.06, -.07 - i * .03], [0, 2.04 - i * .05, -.22 - i * .05], [0, 1.86 - i * .08, -.28 - i * .04]], .032, plainVelvet(), 12);
  b.rod([.34, .06, .24], [.34, 2.35, .20], .018, darkOak(), .016); rings(b, [.34, 2.32, .20], [[.03, 0], [.03, .10], [.016, .14], [0, .52]], m, 8); sheet(b, 6, 4, (u, v) => [.34, 2.22 + v * (.24 + .10 * u) - .05 * u, .22 + u * .24], both(m)); sheet(b, 4, 2, (u, v) => [.34, 2.30 + v * .08 * (1 - u), .18 - u * .2], both(m)); for (let i = 0; i < 10; i++) { const a = i * TAU / 10; b.rod([.34 + .02 * Math.cos(a), 2.2, .205 + .02 * Math.sin(a)], [.34 + .05 * Math.cos(a), 2.02, .208 + .05 * Math.sin(a)], .010, i % 2 ? plainVelvet() : g, .015, 4); }
}
// ---------- the door to THE EAST ----------
const DZ = PAL.door.z, DH = PAL.door.h, LW = (DZ[1] - DZ[0]) / 2;
function doorFrame(b: Build) {
  const s = bone(), g = leaf(), [z0, z1] = DZ, x = 5.1, mid = (z0 + z1) / 2, blue = lift(painted('Pal door blue', ct('Pal door blue', 256, 256, (q) => damask(q, 256, 256, '#1d3a78', 'rgba(233,176,74,.7)', 128)), { rough: .8, bump: .001 }), .25);
  for (const k of signs) { const z = k > 0 ? z1 : z0; b.box([x, 1.75, z + k * .18], [.62, 3.5, .36], s); b.box([x - .02, .22, z + k * .18], [.74, .44, .46], s);
    for (const [o, r] of [[.02, .035], [.11, .05], [.22, .035]]) b.rod([x - .31, .44, z + k * o], [x - .31, 3.42, z + k * o], r, s, r, 10);
    for (let i = 0; i < 6; i++) b.ball([x - .33, .72 + i * .48, z + k * .30], [.03, .06, .05], i % 2 ? g : s, 8);
    rings(b, [x - .30, 3.40, z + k * .18], [[.10, 0], [.20, .10], [.22, .16], [.20, .2]], s, 12);
    // obelisk finials with gilt balls
    b.box([x - .16, 3.95, z + k * .18], [.26, .18, .30], s); b.rod([x - .16, 4.04, z + k * .18], [x - .16, 4.62, z + k * .18], .11, s, .035, 4); b.ball([x - .16, 4.67, z + k * .18], [.06, .06, .06], g, 12); }
  b.box([x, 3.48, mid], [.62, .36, z1 - z0 + .72], s); for (const [y, t, o] of [[3.33, .05, .02], [3.66, .07, .10], [3.74, .08, .18]]) b.box([x - o / 2, y, mid], [.64 + o, t, z1 - z0 + .76 + o], y > 3.7 ? g : s);
  for (let i = 0; i < 9; i++) b.ball([x - .33, 3.50, lerp(z0, z1, (i + .5) / 9)], [.03, .075, .075], i % 2 ? g : s, 10);
  // the board: gilt letters on blue between two scrolls, under a small pediment with a rose
  const w = 2.15, h = .62, y = 4.18; b.box([x - .18, y, mid], [.16, h + .16, w + .16], g); b.box([x - .20, y, mid], [.16, h + .04, w + .04], darkOak());
  const face = new THREE.PlaneGeometry(w, h); const m = lift(painted('Pal the east board', ct('Pal the east board', 1400, 404, (q, r) => { q.fillStyle = '#142f63'; q.fillRect(0, 0, 1400, 404); for (let i = 0; i < 1500; i++) { q.globalAlpha = .1; q.fillStyle = r() < .5 ? '#081a3c' : '#4f7cc0'; q.fillRect(r() * 1400, r() * 404, 22, 3); } q.globalAlpha = 1; q.strokeStyle = '#f1bb4d'; q.lineWidth = 12; q.strokeRect(24, 24, 1352, 356); q.lineWidth = 4; q.strokeRect(42, 42, 1316, 320);
    q.font = '700 236px Georgia'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineJoin = 'round'; q.strokeStyle = '#4c2506'; q.lineWidth = 18; q.fillStyle = 'rgba(0,0,0,.5)'; q.fillText('THE EAST', 708, 222); q.strokeText('THE EAST', 700, 212); const gr = q.createLinearGradient(0, 110, 0, 310); gr.addColorStop(0, '#ffeaa0'); gr.addColorStop(.55, '#f6bb45'); gr.addColorStop(1, '#d98a22'); q.fillStyle = gr; q.fillText('THE EAST', 700, 212); }), { rough: .45, bump: .001 }), .45); b.geo(face, m, [x - .285, y, mid], [0, -Math.PI / 2, 0]);
  for (const k of signs) { tube(b, [[x - .2, y - .3, mid + k * (w / 2 + .12)], [x - .2, y - .05, mid + k * (w / 2 + .24)], [x - .2, y + .2, mid + k * (w / 2 + .12)], [x - .2, y + .28, mid + k * (w / 2 + .2)]], .035, g, 14); b.rod([x - .2, y + .38, mid + k * (w / 2 + .05)], [x - .2, y + .74, mid], .045, g); }
  sheet(b, 2, 1, (u, v) => [x - .16, y + .36 + v * .36 * (1 - Math.abs(u * 2 - 1)), mid + (u * 2 - 1) * (w / 2)], both(blue)); const r = new Build(); roseModel(r); for (const q of r.done()) { q.g.scale(.34, .34, .34); q.g.rotateY(-Math.PI / 2); q.g.translate(x - .24, y + .52, mid); b.add(q.g, q.m); }
  b.box([x, .02, mid], [.66, .04, z1 - z0], s);
}
function doorLeaf(b: Build, k: number) {   // hinge at the origin, the leaf runs z 0..k*LW, its face toward the room is -x
  const w = oak(), dk = darkOak(), I = lift(photo('iron', '#5b5868', .002, .45, .55), .16), g = leaf(), W1 = LW - .016, z = (u: number) => k * u * W1, box = (u0: number, u1: number, y0: number, y1: number, x: number, t: number, m: THREE.Material, tile = 1) => b.box([x, (y0 + y1) / 2, (z(u0) + z(u1)) / 2], [t, y1 - y0, Math.abs(z(u1) - z(u0))], m, [0, 0, 0], tile);
  box(0, 1, .03, DH - .01, .03, .06, dk); for (let i = 0; i < 4; i++) box(i / 4 + .006, (i + 1) / 4 - .006, .04, DH - .02, -.006, .02, w);
  for (const [a, c] of [[.0, .10], [.90, 1]]) box(a, c, .03, DH - .01, -.03, .05, dk); for (const y of [.04, 1.12, 2.16, DH - .19]) box(0, 1, y, y + .16, -.032, .05, dk);
  for (const y of [.22, 1.30, 2.34]) { const y1 = y === 2.34 ? DH - .2 : y + .88; for (const [a, c, p, q] of [[.10, .115, y, y1], [.885, .90, y, y1], [.10, .90, y, y + .015], [.10, .90, y1 - .015, y1]]) box(a, c, p, q, -.034, .03, g);
    b.ball([-.026, (y + y1) / 2, z(.5)], [.03, .17, .17], dk, 18); b.torus([-.03, (y + y1) / 2, z(.5)], .18, .018, g, [0, Math.PI / 2, 0], 28); const r = new Build(); roseModel(r); for (const q of r.done()) { q.g.scale(.27, .27, .27); q.g.rotateY(-Math.PI / 2); q.g.translate(-.045, (y + y1) / 2, z(.5)); b.add(q.g, q.m); } }
  for (const y of [.60, 2.62]) { tube(b, [[-.066, y, z(.0)], [-.07, y, z(.3)], [-.07, y, z(.74)]], .03, I, 8); for (const s of signs) tube(b, [[-.068, y, z(.66)], [-.07, y + s * .10, z(.78)], [-.07, y + s * .14, z(.90)], [-.07, y + s * .07, z(.93)]], .02, I, 12); for (let i = 0; i < 6; i++) b.ball([-.094, y, z(.06 + i * .12)], [.016, .022, .022], I, 8); b.rod([-.03, y - .10, z(.0)], [-.03, y + .10, z(.0)], .045, I); }
  for (const y of [.12, 1.20, 2.24, DH - .11]) for (let i = 0; i < 9; i++) b.ball([-.058, y, z(.055 + i * .111)], [.018, .026, .026], I, 8);
  for (let i = 0; i < 12; i++) for (const u of [.05, .95]) b.ball([-.056, .34 + i * .25, z(u)], [.016, .022, .022], I, 8);
  b.ball([-.07, 1.45, z(.80)], [.03, .07, .07], I, 12); b.torus([-.10, 1.36, z(.80)], .085, .016, I, [0, Math.PI / 2, .0], 24);
  if (k > 0) { b.box([-.10, 1.30, z(.93)], [.11, .46, .36], I); b.box([-.162, 1.30, z(.93)], [.014, .40, .30], g); b.box([-.172, 1.30, z(.93)], [.012, .36, .26], I); b.ball([-.18, 1.36, z(.93)], [.012, .032, .032], colour('Keyhole', '#07060a'), 10); b.box([-.18, 1.29, z(.93)], [.014, .10, .028], colour('Keyhole', '#07060a')); b.torus([-.18, 1.33, z(.93)], .07, .010, g, [0, Math.PI / 2, 0], 20); for (const y of signs) for (const s of signs) b.ball([-.17, 1.30 + y * .17, z(.93) + s * .12], [.018, .02, .02], g, 8); for (const y of signs) b.box([-.125, 1.30 + y * .12, z(1.06)], [.05, .06, .34], I); }
}
const East: React.FC<{ t: number }> = ({ t }) => {
  const sky = useMemo(() => { const m = new THREE.MeshBasicMaterial({ map: eastTex(), color: new THREE.Color(1.7, 1.55, 1.3), fog: false }); m.name = 'Painted East'; return m; }, []), gold = useMemo(() => { const m = new THREE.MeshStandardMaterial({ color: '#f2b45c', emissive: '#f09a36', emissiveIntensity: .9, roughness: 1 }); m.name = 'Eastern sand'; return m; }, []); void t;
  return <group name="The East"><mesh material={sky} position={[15, 3.2, -4.4]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[13, 11]} /></mesh><mesh material={gold} position={[10, -.02, -3.6]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[9.2, 14]} /></mesh>
    <Parts k="Pal palm" make={palm} p={[8.6, 0, -1.3]} s={.46} shadow={false} /><Parts k="Pal palm" make={palm} p={[9.8, 0, -5.0]} r={[0, 2, 0]} s={.58} shadow={false} /><Parts k="Pal pavilion" make={pavilion} p={[12, 0, -3.6]} s={.62} shadow={false} />
    <Parts k="Pal ship mast" shadow={false} p={[11, 0, -2.0]} make={(b) => { const w = oak(); b.rod([0, 0, 0], [0, 6, 0], .09, w, .05); for (const [y, l] of [[2.7, 1.5], [4.2, 1.1]]) { b.rod([0, y, -l], [0, y, l], .04, w); sheet(b, 10, 5, (u, v) => [-.1 - .25 * Math.sin(Math.PI * u) * Math.sin(Math.PI * v), y - v * 1.1, (u - .5) * 2 * l * .94], both(photo('canvas', '#ffe6b8', .002)), [2, 1]); } for (const s of signs) for (let i = 0; i < 3; i++) b.rod([0, 5, 0], [0, .3, s * (1 + i * .35)], .014, w, .014, 4); b.box([0, .35, 0], [1.2, .7, 4.2], w); }} /></group>;
};
const crackGlow = () => glow('#ffbe4e', 5);
const DoorEast: React.FC<{ t: number }> = ({ t }) => {
  const a = doorOpen(t), shut = a < .02, age = t - DOOR_SLAM, mid = (DZ[0] + DZ[1]) / 2;
  const spill = useMemo(() => { const tx = ct('Pal spill', 64, 128, (g) => { const q = g.createLinearGradient(0, 0, 0, 128); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.25, 'rgba(255,255,255,.35)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 128); }); const m = new THREE.MeshBasicMaterial({ map: tx, color: '#ffb648', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .55 }); m.name = 'Pal light under the door'; return m; }, []);
  return <><Parts k="Pal stone door frame" make={doorFrame} shadow={false} /><East t={t} />
    <group position={[5.06, 0, DZ[0] + .004]} rotation={[0, a, 0]}><Parts k="Pal oak leaf far" make={(b) => doorLeaf(b, 1)} shadow={false} /></group>
    <group position={[5.06, 0, DZ[1] - .004]} rotation={[0, -a, 0]}><Parts k="Pal oak leaf near" make={(b) => doorLeaf(b, -1)} shadow={false} /></group>
    {shut && <><Parts k="Pal light crack" shadow={false} receive={false} make={(b) => { const m = crackGlow(); b.box([5.012, DH / 2, mid], [.012, DH - .04, .026], m); b.box([5.14, .045, mid], [.01, .05, LW * 2], m); }} />
      <mesh material={spill} position={[4.45, .046, mid]} rotation={[-Math.PI / 2, 0, Math.PI / 2]} userData={{ auditSkip: true }}><planeGeometry args={[LW * 2, .7]} /></mesh></>}
    {age >= 0 && age < .9 && steps(18).map((i) => { const u = age / .9, top = i < 7, z = top ? lerp(DZ[0], DZ[1], (i + .5) / 7) : i % 2 ? DZ[0] - .05 : DZ[1] + .05, y = top ? DH + .25 : .3 + (i - 7) * .28; return <Puff key={i} p={[4.72 - (.25 + .3 * hash(i, 3)) * Math.sqrt(u), y - .35 * u * u + (top ? -.1 * u : 0), z + (hash(i, 5) - .5) * .4 * u]} size={.16 + .55 * Math.sqrt(u)} opacity={.75 * (1 - u) ** 1.4} />; })}
  </>;
};
// ---------- sunlight you can see ----------
const D: V3 = [.78, -.48, -.34];
const Shafts: React.FC<{ t: number }> = ({ t }) => {
  const mat = useMemo(() => { const tx = ct('Pal shaft', 256, 64, (g) => { const im = g.createImageData(256, 64); for (let y = 0; y < 64; y++) for (let x = 0; x < 256; x++) { const a = Math.sin(Math.PI * (y + .5) / 64) ** .8 * (1 - x / 255) ** 1.3 * Math.min(1, x / 20), i = (y * 256 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = 255 * a; } g.putImageData(im, 0, 0); }); const m = new THREE.MeshBasicMaterial({ map: tx, color: '#ffd9a0', transparent: true, opacity: .13, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }); m.name = 'Pal light shaft'; return m; }, []);
  const geo = useMemo(() => { const b = new Build(); for (const [a, c] of WIN.z) for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const z = lerp(a, c, (i + .5) / 4), y0 = lerp(WIN.y[0], WIN.y[1], [.0, .38, .72][j]), y1 = lerp(WIN.y[0], WIN.y[1], [.34, .68, 1][j]), L = Math.min(9.5, y1 / .48); sheet(b, 1, 1, (u, v) => [-4.95 + D[0] * L * u, lerp(y0, y1, v) + D[1] * L * u, z + D[2] * L * u], mat); } return b.done()[0].g; }, [mat]);
  const motes = useMemo(() => { const m = new THREE.PointsMaterial({ color: '#ffe2ac', size: .016, transparent: true, opacity: .7, depthWrite: false, blending: THREE.AdditiveBlending }); m.name = 'Pal dust motes'; return m; }, []);
  const pts = useMemo(() => new THREE.BufferGeometry(), []), n = 170, arr = new Float32Array(n * 3); for (let i = 0; i < n; i++) { arr[i * 3] = -3.4 + 6.2 * hash(i, 1) + .12 * Math.sin(t * .5 + i); arr[i * 3 + 1] = .3 + ((hash(i, 2) * 3.4 + t * .05 * (hash(i, 4) - .6)) % 3.4); arr[i * 3 + 2] = -4.4 + 4.4 * hash(i, 3) + .1 * Math.cos(t * .4 + i * 2); }
  pts.setAttribute('position', new THREE.BufferAttribute(arr, 3)); pts.computeBoundingSphere();
  return <><mesh geometry={geo} material={mat} renderOrder={3} userData={{ auditSkip: true }} /><points geometry={pts} material={motes} userData={{ auditSkip: true }} /></>;
};
const Windows: React.FC = () => { const m = useMemo(() => { const q = named(new THREE.MeshStandardMaterial({ map: glassTex(), emissive: '#ffffff', emissiveMap: glassTex(), emissiveIntensity: 1.5, roughness: .4 }), 'Pal heraldic glass'); return q; }, []);
  return <Parts k="Pal window glass" shadow={false} receive={false} make={(b) => { for (const [a, c] of WIN.z) for (let i = 0; i < 4; i++) { const w = (c - a) / 4; b.geo(new THREE.PlaneGeometry(w, WIN.y[1] - WIN.y[0]), m, [-5.24, (WIN.y[0] + WIN.y[1]) / 2, a + w * (i + .5)], [0, Math.PI / 2, 0]); } }} />; };

// ---------- everything ----------
const P = Math.PI;
const PANELS: Placement[] = [...panelRow(20, (i, k) => ({ p: [-4.75 + i * .5, .70 + k * 1.02, -4.975] })), ...panelRow(5, (i, k) => ({ p: [4.975, .70 + k * 1.02, -2.45 - i * .5], r: [0, -P / 2, 0] })), ...panelRow(12, (i, k) => ({ p: [4.975, .70 + k * 1.02, 1.5 + i * .5], r: [0, -P / 2, 0] }))];
const TAPS: Placement[][] = [0, 1].map((k) => ([[-3.82, -4.94, 0], [3.82, -4.94, 1]] as number[][]).filter((q) => q[2] === k).map(([x, z]) => ({ p: [x, 2.47, z] as V3, s: [.82, .97, 1] as V3 })).concat(k ? [{ p: [4.94, 2.47, -3.42], r: [0, -P / 2, 0], s: [.98, .97, 1] } as Placement as never] : [{ p: [4.94, 2.47, 2.55], r: [0, -P / 2, 0], s: [.98, .97, 1] } as Placement as never, { p: [4.94, 2.47, 5.3], r: [0, -P / 2, 0], s: [.98, .97, 1] } as Placement as never]));
const BOSSES: Placement[] = steps(9).flatMap((i) => steps(11).map((j) => ({ p: [-5 + i * 1.25, 5.87, -5 + j * 1.25] as V3 }))).filter((q) => Math.abs(q.p[0]) < 4.9 && q.p[2] > -4.9);
export const Palace: React.FC<{ t: number }> = ({ t }) => {
  const T = PAL.throne;
  return <>
    <Parts k="Pal marble floor" shadow={false} make={(b) => sheet(b, 2, 2, (u, v) => [lerp(-5.2, 5.2, u), 0, lerp(-5.2, 7.4, v)], floorMat(), [10.4 / 1.24, 12.6 / 1.24], true)} />
    <Parts k="Pal walls" make={shell} shadow={false} /><Parts k="Pal window wall" make={leftWall} /><Parts k="Pal sun mask" make={sunMask} /><Parts k="Pal ceiling" make={ceiling} shadow={false} />
    <Instances id="Pal linenfold" places={PANELS} make={linenPanel} shadow={false} /><Instances id="Pal pendants" places={BOSSES} make={pendant} shadow={false} />
    {TAPS.map((q, k) => <Instances key={k} id={'Pal hanging ' + k} places={q} make={tapUnit(k)} shadow={false} />)}
    <Windows /><Shafts t={t} />
    <Parts k="Pal dais" make={dais} /><Contact p={[0, .003, -1.36]} w={5.4} d={.8} o={.5} /><Parts k="Pal runner" make={runner} shadow={false} />
    <Parts k="Pal cloth of estate" make={estate} /><Parts k="Pal throne" make={throne} p={T} /><Contact p={[0, .365, T[2] + .1]} w={1.7} d={1.3} o={.6} />
    <Parts k="Pal crest rose" make={roseModel} p={[0, T[1] + 2.50, T[2] - .31]} s={.46} /><Parts k="Pal crest crown" make={crownModel} p={[0, T[1] + 2.74, T[2] - .36]} s={1.25} />
    {signs.map((s) => <React.Fragment key={s}><Parts k="Pal candelabrum" make={candelabrum} p={[s * 2.55, 0, -3.1]} /><Contact p={[s * 2.55, .003, -3.1]} w={.95} d={.8} o={.6} /></React.Fragment>)}
    <Parts k="Pal crown table" make={tableModel} p={[-1.40, .36, -4.05]} /><Contact p={[-1.40, .365, -4.0]} w={1.2} d={1.1} o={.55} /><Parts k="Pal plate buffet" make={plateBuffet} p={[1.42, .36, -4.22]} /><Contact p={[1.42, .365, -4.2]} w={1.1} d={.9} o={.55} />
    <Parts k="Pal harness" make={armour} p={[4.42, 0, -2.62]} r={[0, -1.15, 0]} /><Contact p={[4.42, .003, -2.62]} w={1.2} d={1.2} o={.6} />
    <Parts k="Pal great globe" make={standingGlobe} p={[2.55, 0, 1.32]} /><Contact p={[2.55, .003, 1.32]} w={1.5} d={1.5} o={.6} />
    <DoorEast t={t} />
  </>;
};
void gilt; void roundel;
