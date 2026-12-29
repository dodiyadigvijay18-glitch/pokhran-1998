// SET DURBAR: a Mughal audience court. Marble platform and canopy at the right (layout DUR), a deep arcade of cusped arches behind, a pool and cypresses at the left.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Build, Parts, glow, painted, hash } from './kit';
import { ct } from './tex2';
import { DUR, YEARS, reign } from './layout';
import type { V3 } from './layout';
import { TAU, signs, steps, named, colour, photo, hasPlate, floral, sheet, both, tube, rings, Instances, Contact, silver, crimson, trim, teak, cobalt, pavilion, spriteTexture, Placement, Material } from './props3d';
import { skyMaterial, buildTree, canopyCards, leafMaterial, coreMaterial, barkMaterial, FOLIAGE, rng } from './nature';

const SUN: V3 = [-0.5, 0.66, 0.56];
const mix = (a: number, b: number, u: number) => a + (b - a) * u;

// ---------- finishes ----------
const marble = () => painted('Makrana marble', ct('durMarble', 512, 512, (g, r) => {
  g.fillStyle = '#fbf3e8'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 60; i++) { const x = r() * 512, y = r() * 512, s = 40 + r() * 90, f = g.createRadialGradient(x, y, 0, x, y, s); f.addColorStop(0, r() < .5 ? 'rgba(214,190,176,.22)' : 'rgba(255,255,255,.4)'); f.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = f; g.fillRect(x - s, y - s, s * 2, s * 2); }
  for (let i = 0; i < 26; i++) { g.strokeStyle = r() < .5 ? 'rgba(150,130,140,.28)' : 'rgba(190,160,140,.3)'; g.lineWidth = .6 + r() * 1.6; let x = r() * 512, y = r() * 512; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 7; k++) { x += 14 + r() * 40; y += (r() - .4) * 50; g.lineTo(x, y); } g.stroke(); }
}), { rough: .34, bump: .0004 });
const redstone = (k = '#f0a284') => photo(hasPlate('sandstone') ? 'sandstone' : 'fieldstone', k, .012);
const plainRed = (k = '#b4513c') => colour('Dressed red sandstone ' + k, k, .8);
const frieze = () => hasPlate('marble') ? photo('marble', '#fff4e8', .002, .4) : floral('Pietra dura scroll', '#f6ecdd', '#3d7c5c', '#bb3138');
// one flowering plant in a bordered panel: the stone inlay of the Mughal dados
const inlay = (hue: 0 | 1 | 2) => painted('Pietra dura panel ' + hue, ct('durPanel' + hue, 384, 512, (g, r) => {
  g.fillStyle = '#f8efe1'; g.fillRect(0, 0, 384, 512);
  for (let i = 0; i < 900; i++) { g.fillStyle = r() < .5 ? 'rgba(170,150,140,.14)' : 'rgba(255,255,255,.4)'; g.fillRect(r() * 384, r() * 512, 2 + r() * 8, 2); }
  g.strokeStyle = '#2e6b55'; g.lineWidth = 9; g.strokeRect(14, 14, 356, 484); g.strokeStyle = '#c8953c'; g.lineWidth = 4; g.strokeRect(24, 24, 336, 464); g.strokeRect(46, 46, 292, 420);
  for (let i = 0; i < 44; i++) { const a = i < 12 ? [35, 60 + i * 35.5] : i < 24 ? [349, 60 + (i - 12) * 35.5] : i < 34 ? [64 + (i - 24) * 28.5, 35] : [64 + (i - 34) * 28.5, 477]; g.fillStyle = i % 2 ? '#b42e34' : '#2c5f8c'; g.beginPath(); g.ellipse(a[0], a[1], 7, 7, 0, 0, TAU); g.fill(); }
  const petal = ['#c62f34', '#e08a2c', '#8a3f96'][hue], heart = ['#f0c050', '#b02a30', '#f0c050'][hue];
  const leaf = (x: number, y: number, a: number, l: number) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#2f7350'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .5, -l * .26, l, 0); g.quadraticCurveTo(l * .5, l * .2, 0, 0); g.fill(); g.strokeStyle = '#8fbf7a'; g.lineWidth = 2; g.beginPath(); g.moveTo(4, 0); g.lineTo(l * .85, 0); g.stroke(); g.restore(); };
  const bloom = (x: number, y: number, s: number) => { for (let i = 0; i < 6; i++) { g.save(); g.translate(x, y); g.rotate(i * TAU / 6 + .3); g.fillStyle = petal; g.beginPath(); g.ellipse(0, -s * .62, s * .34, s * .56, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,235,210,.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -s * .2); g.lineTo(0, -s * .95); g.stroke(); g.restore(); } g.fillStyle = heart; g.beginPath(); g.arc(x, y, s * .24, 0, TAU); g.fill(); };
  for (const s of signs) { g.strokeStyle = '#2f7350'; g.lineWidth = 7; g.beginPath(); g.moveTo(192, 440); g.bezierCurveTo(192 + s * 10, 340, 192 + s * 90, 330, 192 + s * 88, 232); g.stroke(); leaf(192 + s * 34, 350, s > 0 ? -.2 : Math.PI + .2, 70); leaf(192 + s * 70, 300, s > 0 ? .5 : Math.PI - .5, 50); leaf(192 + s * 8, 430, s > 0 ? -.5 : Math.PI + .5, 86); bloom(192 + s * 88, 212, 42); }
  g.beginPath(); g.moveTo(192, 440); g.lineTo(192, 150); g.stroke(); leaf(192, 260, -.9, 58); leaf(192, 260, Math.PI + .9, 58); bloom(192, 124, 56);
  g.fillStyle = '#c8953c'; g.beginPath(); g.moveTo(140, 452); g.quadraticCurveTo(192, 404, 244, 452); g.fill();
}), { rough: .34, bump: .0006 });
// pierced marble screen: a hexagon lattice cut out with an alpha test, two leaves thick
let JALI: THREE.MeshStandardMaterial | null = null;
const jali = () => {
  if (JALI) return JALI; const tx = ct('durJali', 256, 256, g => {
    g.clearRect(0, 0, 256, 256); g.strokeStyle = '#fbf3e8'; g.lineWidth = 13;
    for (let j = -1; j < 5; j++) for (let i = -1; i < 5; i++) { const x = i * 64 + (j % 2 ? 32 : 0), y = j * 64; g.beginPath(); for (let k = 0; k < 6; k++) g.lineTo(x + 34 * Math.cos(k * TAU / 6 + .52), y + 34 * Math.sin(k * TAU / 6 + .52)); g.closePath(); g.stroke(); }
  }); const m = tx.clone(); m.wrapS = m.wrapT = THREE.RepeatWrapping; m.needsUpdate = true;
  JALI = named(new THREE.MeshStandardMaterial({ map: m, alphaTest: .5, side: THREE.DoubleSide, roughness: .4 }), 'Marble jali'); return JALI;
};
const slabs = () => painted('Court slabs', ct('durSlabs', 1024, 1024, (g, r) => {
  g.fillStyle = '#5d2c24'; g.fillRect(0, 0, 1024, 1024);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const k = .82 + r() * .34, w = r() < .25; const c = new THREE.Color(w ? '#d08a66' : '#b65e48').multiplyScalar(k); g.fillStyle = '#' + c.getHexString(); g.fillRect(i * 256 + 4, j * 256 + 4, 248, 248);
    for (let s = 0; s < 420; s++) { g.globalAlpha = .13; g.fillStyle = r() < .5 ? '#4e2018' : '#f2c0a0'; g.fillRect(i * 256 + 4 + r() * 240, j * 256 + 4 + r() * 240, 2 + r() * 18, 1 + r() * 4); } g.globalAlpha = 1;
    g.strokeStyle = 'rgba(255,214,186,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(i * 256 + 7, j * 256 + 249); g.lineTo(i * 256 + 7, j * 256 + 7); g.lineTo(i * 256 + 249, j * 256 + 7); g.stroke(); }
}), { rough: .68, bump: .003 });
const jade = () => colour('Jade glaze', '#2d8a70', .3), lapis = () => colour('Lapis inlay', '#2a4f94', .3), ruby = () => colour('Ruby glass', '#b3202f', .2);
const gold = () => { const m = colour('Durbar gilding', '#ffc65c', .3, .45); m.emissive.set('#8a4c08'); m.emissiveIntensity = .32; return m; };
const silk = () => hasPlate('textile') ? photo('textile', '#ffe9cf', .0015) : floral('Silk field', '#d69a35', '#24506c', '#a82c34');
const brocade = () => floral('Green brocade', '#1f6f5c', '#d9a648', '#e8c46a');

// ---------- the arcade ----------
const BAY = 2.7, HALF = .98, SPR = 3.05, RISE = 1.36, TOP = 4.95, DEP = .3;
const arch = (u: number, k = 1): [number, number] => { const a = u * Math.PI, r = (1 - .115 * (1 - Math.abs(Math.sin(9 * a)) ** .75)) * k, c = Math.cos(a); return [-c * HALF * r, SPR + (Math.sin(a) * r + .13 * Math.max(0, 1 - Math.abs(c) / .2) ** 1.6) * RISE]; };
function column(b: Build, x: number, z: number, m: Material, rich: boolean) {
  b.box([x, .17, z], [.36, .34, .36], m); b.box([x, .36, z], [.31, .05, .31], rich ? gold() : m);
  rings(b, [x, 0, z], [[.155, .38], [.17, .46], [.13, .58], [.115, .66], [.142, .95], [.137, 1.4], [.118, 2.3], [.112, 2.42], [.15, 2.47], [.15, 2.52], [.115, 2.56], [.17, 2.7], [.19, 2.8]], m, 12);
  if (rich) { for (const y of [.62, 2.495]) b.torus([x, y, z], .135, .02, gold(), [Math.PI / 2, 0, 0], 14); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + .39; b.ball([x + .15 * Math.cos(a), 2.66, z + .15 * Math.sin(a)], [.035, .08, .035], m, 6); } }
  b.box([x, 2.86, z], [.42, .12, .42], m); b.box([x, 2.98, z], [.46, .14, .5], m);
}
const bay = (row: number) => (b: Build) => {
  const rich = row === 0, body = row === 0 ? redstone('#ffa98c') : redstone(['', '#b9806e', '#87594f'][row]), white = row === 0 ? marble() : colour('Shaded marble ' + row, ['', '#c6b0a6', '#947a78'][row], .6);
  const N = rich ? 108 : 54;
  for (const s of signs) sheet(b, N, 3, (u, v) => { const [x, y] = arch(u); return [mix(x, -Math.cos(u * Math.PI) * HALF, v), mix(y, TOP, v), s * DEP]; }, both(body), [.7, .7]);
  sheet(b, N, 1, (u, v) => { const [x, y] = arch(u); return [x, y, mix(-DEP, DEP, v)]; }, both(white), [2, .4]);
  // raised marble band round the cusps
  sheet(b, N, 1, (u, v) => { const [x, y] = arch(u), [X, Y] = arch(u, 1.16 + .04 * Math.sin(u * Math.PI)); return [mix(x, Math.sign(X) * Math.min(Math.abs(X), BAY / 2 - .12), v), mix(y, Y + .04, v), DEP + .035 - .012 * v]; }, both(white), [3, .3]);
  for (const s of signs) b.box([s * (HALF + BAY / 2) / 2, (SPR + TOP) / 2, 0], [BAY / 2 - HALF, TOP - SPR, DEP * 2], body, [0, 0, 0], 1.6);
  for (const s of signs) column(b, s * (BAY / 2 - .2), 0, white, rich);
  if (!rich) return;
  tube(b, steps(73).map(i => { const [x, y] = arch(i / 72); return [x, y, DEP + .045]; }), .017, gold(), 110);
  for (const s of signs) { const x = s * HALF * .86, y = SPR + RISE * 1.0;       // rosettes in the spandrels
    b.ball([x, y, DEP], [.19, .19, .045], marble(), 18); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; b.ball([x + .1 * Math.cos(a), y + .1 * Math.sin(a), DEP + .045], [.045, .045, .022], i % 2 ? jade() : lapis(), 7); } b.ball([x, y, DEP + .05], [.05, .05, .03], gold(), 9);
    b.box([s * (BAY / 2 - .17), SPR + .62, DEP + .02], [.2, .78, .04], inlay(0), [0, 0, 0], .9); }
  b.ball([0, SPR + RISE * 1.22, DEP + .03], [.09, .12, .05], gold(), 10);
  // mouldings, inlaid frieze, brackets and the deep sloping eave
  b.box([0, TOP + .05, .02], [BAY, .1, DEP * 2 + .16], marble()); b.box([0, TOP + .42, 0], [BAY, .64, DEP * 2 + .06], frieze(), [0, 0, 0], .95); b.box([0, TOP + .105, .02], [BAY, .025, DEP * 2 + .2], gold()); b.box([0, TOP + .77, .03], [BAY, .1, DEP * 2 + .2], marble());
  for (let i = 0; i < 4; i++) { const x = (i - 1.5) * BAY / 4; tube(b, [[x, TOP + .16, DEP + .02], [x, TOP + .3, DEP + .2], [x, TOP + .62, DEP + .3], [x, TOP + .7, DEP + .66]], .055, plainRed(), 8); b.ball([x, TOP + .2, DEP + .07], [.06, .1, .07], plainRed(), 7); }
  sheet(b, 1, 3, (u, v) => [(u - .5) * BAY, TOP + .95 - .24 * v - .05 * v * v, DEP + .95 * v - .02], both(plainRed('#c9644a')), [1, 1], true);
  b.box([0, TOP + .66, DEP + .93], [BAY, .05, .05], marble()); for (let i = 0; i < 9; i++) b.box([(i - 4) * BAY / 9, TOP + .815, DEP + .45], [.03, .03, .9], marble(), [.29, 0, 0]);
  // parapet with leaf-shaped merlons
  b.box([0, TOP + 1.16, .0], [BAY, .46, .44], redstone('#ffb79a'), [0, 0, 0], 1.6); b.box([0, TOP + 1.42, 0], [BAY, .07, .52], marble());
  for (let i = 0; i < 6; i++) { const x = (i - 2.5) * BAY / 6; for (const z of [.13, -.13]) sheet(b, 12, 2, (u, v) => { const a = u * 2 - 1, w = .19 * (1 - .12 * Math.sin(v * 9)); return [x + a * w, TOP + 1.45 + v * .5 * (1 - Math.abs(a) ** 1.7) + .1 * v * Math.max(0, 1 - Math.abs(a) * 4), z + .03 * (1 - Math.abs(a))]; }, both(marble())); b.ball([x, TOP + 1.62, .165], [.045, .06, .02], i % 2 ? ruby() : jade(), 7); }
};
// half-lowered crimson awning behind the arch, and brocade curtains gathered at the columns
const blind = (b: Build) => {
  const m = both(crimson()), y0 = 3.5; b.rod([-1.12, 4.85, -.42], [1.12, 4.85, -.42], .05, teak());
  sheet(b, 24, 8, (u, v) => [(u - .5) * 2.2, mix(4.85, y0, v), -.42 + .035 * Math.sin(u * Math.PI * 9) * (.3 + v)], m, [1.6, 1.1]);
  b.rod([-1.1, y0, -.4], [1.1, y0, -.4], .075, trim()); for (const x of [-.8, -.27, .27, .8]) b.rod([x - .03, y0, -.4], [x + .03, y0, -.4], .084, gold());
  for (let i = 0; i < 8; i++) { const at = (u: number, v: number): V3 => [-1.1 + (i + u) * .275, y0 - .05 - v * (.06 + .15 * Math.sin(u * Math.PI)), -.38]; sheet(b, 8, 1, at, m, [.3, .2]); tube(b, steps(7).map(k => at(k / 6, 1)), .012, gold(), 7); for (let k = 0; k < 5; k++) { const p = at((k + .5) / 5, 1); b.rod(p, [p[0], p[1] - .05, p[2]], .008, gold(), .004, 4); } }
  for (const s of signs) { sheet(b, 14, 12, (u, v) => { const g = Math.sin(Math.PI * Math.min(1, v * 1.15)) ** 2; return [s * mix(1.16, mix(.62, .98, g), u), mix(3.5, .02, v), -.5 + .05 * Math.sin(u * Math.PI * 6)]; }, both(brocade()), [1.2, 5]); b.torus([s * 1.07, 1.66, -.5], .1, .022, gold(), [Math.PI / 2, 0, 0], 14); }
};
const hallLamp = (b: Build) => { b.rod([0, 0, 0], [0, -1.5, 0], .009, gold(), .009, 5); rings(b, [0, -1.95, 0], [[.02, 0], [.1, .05], [.15, .16], [.12, .3], [.07, .4], [.02, .47]], glow('#ffa64a', 3.2), 14); for (const y of [-1.9, -1.64]) b.torus([0, y, 0], y === -1.9 ? .11 : .135, .016, gold(), [Math.PI / 2, 0, 0], 16); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; b.rod([.15 * Math.cos(a), -1.78, .15 * Math.sin(a)], [.03 * Math.cos(a), -1.5, .03 * Math.sin(a)], .006, gold(), .006, 4); } b.ball([0, -2.02, 0], [.03, .07, .03], gold(), 8); };
const K = steps(10).map(i => i - 5), bayX = (k: number) => .65 + BAY * k, ROWS = [DUR.arcadeZ, -9.6, -12.7], FL = .32;
const hall = (b: Build) => {
  const x0 = bayX(-5) - BAY / 2, w = BAY * 10, cx = x0 + w / 2, dark = photo('limestone', '#8a6a70', .004);
  b.box([cx, FL / 2, -10.9], [w, FL, 10.2], marble()); b.box([cx, FL - .13, -5.79], [w, .06, .04], gold()); b.box([cx, .07, -5.72], [w, .14, .5], marble());
  b.box([cx, TOP + .5, -11.2], [w, .2, 9], colour('Painted hall ceiling', '#7a3038', .8)); for (let i = 0; i < 20; i++) b.box([x0 + i * BAY / 2, TOP + .36, -11.2], [.12, .16, 9], plainRed('#8e4036'));
  b.box([cx, 2.7, -15.9], [w, 5.5, .3], dark, [0, 0, 0], 3);
  K.forEach(k => { const x = bayX(k); sheet(b, 30, 2, (u, v) => { const [X, Y] = arch(u); return [x + X * .9, mix(FL, Y * .86, v), -15.72]; }, both(colour('Niche shadow', '#4a2836', .9))); tube(b, steps(31).map(i => { const [X, Y] = arch(i / 30); return [x + X * .9, Y * .86, -15.7]; }), .05, gold(), 40); b.box([x, 1.3, -15.66], [.9, 1.3, .06], inlay((Math.abs(k) % 3) as 0 | 1 | 2), [0, 0, 0], 1.2); });
};
const dome = (b: Build) => {
  const m = marble(); b.rod([0, 0, 0], [0, .9, 0], 1.0, redstone('#ffb79a'), 1.0, 32); for (const y of [.06, .86]) b.torus([0, y, 0], 1.02, .06, m, [Math.PI / 2, 0, 0], 36);
  for (let i = 0; i < 20; i++) { const a = i * TAU / 20; b.box([1.0 * Math.sin(a), .46, 1.0 * Math.cos(a)], [.17, .5, .05], i % 2 ? m : frieze(), [0, a, 0], .5); }
  const pr = [[.97, .9], [1.02, 1.0], [1.1, 1.2], [1.16, 1.45], [1.15, 1.7], [1.05, 1.98], [.87, 2.24], [.62, 2.46], [.37, 2.62], [.19, 2.74], [.12, 2.86]];
  sheet(b, 96, pr.length - 1, (u, v) => { const j = Math.round(v * (pr.length - 1)), a = u * TAU, f = 1 + .022 * Math.abs(Math.sin(a * 12)); return [pr[j][0] * f * Math.sin(a), pr[j][1], pr[j][0] * f * Math.cos(a)]; }, both(m), [4, 2]);
  for (let i = 0; i < 24; i++) { const a = i * TAU / 24; b.ball([1.04 * Math.sin(a), 1.0, 1.04 * Math.cos(a)], [.12, .16, .07], m, 7); const q = (i + .5) * TAU / 24; b.ball([.33 * Math.sin(q), 2.68, .33 * Math.cos(q)], [.06, .04, .06], gold(), 6); }
  rings(b, [0, 2.8, 0], [[.3, -.1], [.22, .03], [.07, .09], [.05, .18], [.14, .28], [.14, .36], [.05, .46], [.04, .53], [.09, .6], [.035, .7], [.02, .86], [0, 1.12]], gold(), 14);
};

// ---------- the emperor's platform ----------
const [X0, X1] = DUR.plat.x, [Z0, Z1] = DUR.plat.z, PY = DUR.plat.y, PCX = (X0 + X1) / 2, PCZ = (Z0 + Z1) / 2, PW = X1 - X0, PD = Z1 - Z0;
const platform = (b: Build) => {
  const m = marble();
  b.box([PCX, .06, PCZ], [PW + .08, .12, PD + .08], m); b.box([PCX, .135, PCZ], [PW + .04, .03, PD + .04], gold()); b.box([PCX, .4, PCZ], [PW - .06, .56, PD - .06], m);
  b.box([PCX, .69, PCZ], [PW + .02, .04, PD + .02], gold()); b.box([PCX, .755, PCZ], [PW + .06, .09, PD + .06], m);
  for (let i = 0; i < 25; i++) b.ball([X0 + .05 + i * (PW - .1) / 24, .655, Z1 - .015], [.042, .035, .03], m, 7);
  for (let i = 0; i < 23; i++) b.ball([X0 + .015, .655, Z0 + .05 + i * (PD - .1) / 22], [.03, .035, .042], m, 7);
  const pane = (c: V3, w: number, yaw: number, k: 0 | 1 | 2) => { b.geo(new THREE.PlaneGeometry(w, .44), inlay(k), c, [0, yaw, 0]);
    const h = w / 2, dx = Math.cos(yaw), dz = -Math.sin(yaw), P = (u: number, y: number): V3 => [c[0] + dx * u, c[1] + y, c[2] + dz * u]; for (const s of signs) b.rod(P(s * h, -.22), P(s * h, .22), .012, gold(), .012, 6); };
  [0, 1, 2].forEach(i => pane([2.4 + i * .36, .4, Z1 - .02], .31, 0, i as 0 | 1 | 2));
  for (let i = 0; i < 7; i++) for (const s of signs) pane([s < 0 ? X0 + .02 : X1 - .02, .4, Z0 + .19 + i * .337], .3, s * Math.PI / 2, (i % 3) as 0 | 1 | 2);
  // silk carpet with a border
  const rug = (x0: number, x1: number, z0: number, z1: number, y: number, mt: Material, tile: number) => sheet(b, 12, 10, (u, v) => [mix(x0, x1, u), y, mix(z0, z1, v)], mt, [(x1 - x0) / tile, (z1 - z0) / tile], true);
  rug(X0 + .1, X1 - .1, Z0 + .12, Z1 - .06, PY + .006, both(floral('Indigo silk border', '#233a66', '#d9a648', '#e8c46a')), .3); rug(X0 + .26, X1 - .26, Z0 + .26, Z1 - .2, PY + .010, both(silk()), .75);
  for (const [a, c] of [[[X0 + .25, Z0 + .25], [X1 - .25, Z0 + .25]], [[X0 + .25, Z1 - .19], [X1 - .25, Z1 - .19]], [[X0 + .25, Z0 + .25], [X0 + .25, Z1 - .19]], [[X1 - .25, Z0 + .25], [X1 - .25, Z1 - .19]]]) b.rod([a[0], PY + .012, a[1]], [c[0], PY + .012, c[1]], .008, gold(), .008, 5);
  // jali railing: back and right side
  const rail = (a: V3, c: V3, n: number) => { const dx = c[0] - a[0], dz = c[2] - a[2], L = Math.hypot(dx, dz), yaw = -Math.atan2(dz, dx);
    for (let i = 0; i < n; i++) { const u = (i + .5) / n, w = L / n - .09; for (const o of signs) { const g = new THREE.PlaneGeometry(w, .29), q = g.attributes.uv; for (let k = 0; k < q.count; k++) q.setXY(k, q.getX(k) * w / .2, q.getY(k) * 1.45); b.geo(g, jali(), [a[0] + dx * u + Math.sin(yaw) * o * .016, PY + .23, a[2] + dz * u + Math.cos(yaw) * o * .016], [0, yaw, 0]); }
      for (const y of [.06, .4]) b.box([a[0] + dx * u, PY + y, a[2] + dz * u], [w + .04, .05, .07], m, [0, yaw, 0]); }
    for (let i = 0; i <= n; i++) { const x = a[0] + dx * i / n, z = a[2] + dz * i / n; b.box([x, PY + .24, z], [.085, .48, .085], m); b.box([x, PY + .49, z], [.11, .03, .11], gold()); rings(b, [x, PY + .5, z], [[.03, 0], [.055, .05], [.05, .09], [.015, .13], [0, .17]], m, 10); } };
  rail([X0 + .2, 0, Z0 + .06], [X1 - .2, 0, Z0 + .06], 4); rail([X1 - .06, 0, Z0 + .2], [X1 - .06, 0, Z1 - .35], 3);
  // bolsters and cushions
  const bolster = (a: V3, c: V3, r: number, mt: Material) => { const ax = Math.abs(c[0] - a[0]) > .01, at = (k: number): V3 => [mix(a[0], c[0], k), a[1], mix(a[2], c[2], k)]; b.rod(a, c, r, mt, r, 18);
    for (const [p, s] of [[a, -1], [c, 1]] as [V3, number][]) { b.ball(p, [ax ? .06 : r * .97, r * .97, ax ? r * .97 : .06], gold(), 14); b.ball([p[0] + (ax ? s * .07 : 0), p[1], p[2] + (ax ? 0 : s * .07)], [.035, .035, .035], ruby(), 8); } for (const k of [.12, .88]) b.torus(at(k), r + .004, .013, gold(), ax ? [0, Math.PI / 2, 0] : [0, 0, 0], 22); };
  bolster([1.5, PY + .22, -1.28], [2.8, PY + .22, -1.28], .2, both(crimson())); bolster([1.4, PY + .15, -.85], [1.4, PY + .15, -.25], .13, brocade()); bolster([2.9, PY + .15, -.85], [2.9, PY + .15, -.25], .13, brocade());
  // two peacock fans in gilt stands at the back corners
  for (const s of signs) { const x = PCX + s * .78, z = -1.6; rings(b, [x, PY, z], [[.14, 0], [.15, .03], [.05, .08], [.03, .2]], gold(), 14); b.rod([x, PY + .1, z], [x + s * .06, PY + 1.35, z], .022, gold(), .016);
    for (let i = 0; i < 17; i++) { const a = (i / 16 - .5) * 2.7 + s * .12, o: V3 = [x + s * .06, PY + 1.32, z], L = .62 + .03 * (i % 2), dir = [Math.sin(a), Math.cos(a)];
      sheet(b, 2, 4, (u, v) => [o[0] + dir[0] * L * v + (u - .5) * (.035 + .075 * v) * dir[1], o[1] + dir[1] * L * v - (u - .5) * (.035 + .075 * v) * dir[0], z + .006 * (i % 2) + .01 * Math.sin(v * 3)], both(colour('Peacock barb ' + i % 2, i % 2 ? '#1f8a62' : '#2fa06a', .45)));
      const e: V3 = [o[0] + dir[0] * L * .86, o[1] + dir[1] * L * .86, z + .014 + .006 * (i % 2)]; b.ball(e, [.044, .05, .006], colour('Peacock bronze', '#d19a34', .35, .3), 10); b.ball([e[0], e[1], e[2] + .005], [.029, .034, .006], colour('Peacock blue', '#1f62c4', .3), 9); b.ball([e[0], e[1] - .004, e[2] + .009], [.014, .018, .005], colour('Peacock heart', '#182a66', .3), 8); }
    b.ball([x + s * .06, PY + 1.34, z + .015], [.085, .085, .03], gold(), 12); b.ball([x + s * .06, PY + 1.34, z + .045], [.035, .035, .015], ruby(), 8); }
};
const CY = DUR.canopy.y, CP = DUR.canopy.peak, cx0 = .95, cx1 = 3.35, cz0 = -1.85, cz1 = .45, CXM = (cx0 + cx1) / 2, CZM = (cz0 + cz1) / 2;
const canopyTop = (b: Build) => {
  const red = crimson(), E = .1;
  for (const x of [cx0, cx1]) for (const z of [cz0, cz1]) {
    b.rod([x, PY - .02, z], [x, CY + .06, z], .034, gold(), .028, 14); rings(b, [x, PY, z], [[.085, 0], [.09, .03], [.05, .07], [.065, .12], [.034, .18]], gold(), 14);
    for (const y of [.75, 1.4, 2.05, 2.5]) { b.ball([x, PY + y, z], [.052, .05, .052], gold(), 10); b.torus([x, PY + y + .06, z], .036, .012, jade(), [Math.PI / 2, 0, 0], 12); }
    rings(b, [x, CY + .05, z], [[.06, 0], [.075, .05], [.03, .1], [.07, .18], [.065, .24], [.025, .32], [0, .46]], gold(), 12);
  }
  // tented roof: a concave pyramid; crimson lining below, the same cloth above, gold seams
  const roof = (u: number, v: number, dy: number): V3 => { const x = mix(cx0 - E, cx1 + E, u), z = mix(cz0 - E, cz1 + E, v), k = Math.max(Math.abs(u * 2 - 1), Math.abs(v * 2 - 1)); return [x, CY + (CP - CY) * (1 - k) ** 1.25 + dy - .02 * Math.sin(u * 9 * Math.PI) ** 2 * k, z]; };
  sheet(b, 28, 28, (u, v) => roof(u, v, 0), both(red), [3, 3]); sheet(b, 28, 28, (u, v) => roof(u, v, .015), both(red), [3, 3], true);
  for (const [a, c] of [[[0, 0], [1, 1]], [[1, 0], [0, 1]]]) tube(b, steps(25).map(i => roof(mix(a[0], c[0], i / 24), mix(a[1], c[1], i / 24), .03)), .02, gold(), 40);
  for (const k of [.16, .31]) { const P = [[k, k], [1 - k, k], [1 - k, 1 - k], [k, 1 - k]]; P.forEach((p, i) => { const q = P[(i + 1) % 4]; tube(b, steps(9).map(j => roof(mix(p[0], q[0], j / 8), mix(p[1], q[1], j / 8), .03)), .012, gold(), 14); }); }
  rings(b, [CXM, CP - .06, CZM], [[.2, 0], [.16, .05], [.06, .1], [.05, .15], [.15, .24], [.16, .33], [.07, .42], [.05, .48], [.085, .54], [.03, .62], [0, .82]], gold(), 18);
  // scalloped valance, a gold braid and a long fringe, on all four sides
  const val = (a: V3, c: V3, n: number) => { const at = (u: number, d: number): V3 => [mix(a[0], c[0], u), a[1] - d, mix(a[2], c[2], u)];
    for (let i = 0; i < n; i++) { const xy = (u: number, v: number) => at((i + u) / n, (.2 + .14 * Math.sin(u * Math.PI)) * v); sheet(b, 10, 2, xy, both(red), [.5, .35]); tube(b, steps(11).map(j => xy(j / 10, 1)), .016, gold(), 12);
      for (let j = 0; j < 9; j++) { const p = xy((j + .5) / 9, 1); b.rod(p, [p[0], p[1] - .085, p[2]], .009, gold(), .005, 4); } const m = xy(.5, .52), nz = Math.abs(c[0] - a[0]) > .1; for (const s of signs) b.ball([m[0] + (nz ? 0 : s * .01), m[1], m[2] + (nz ? s * .01 : 0)], nz ? [.045, .06, .008] : [.008, .06, .045], gold(), 9); }
    b.rod(a, c, .035, gold(), .035, 10); b.rod(at(0, .1), at(1, .1), .012, gold(), .012, 6); };
  for (const z of [cz0 - E, cz1 + E]) val([cx0 - E, CY, z], [cx1 + E, CY, z], 8); for (const x of [cx0 - E, cx1 + E]) val([x, CY, cz0 - E], [x, CY, cz1 + E], 8);
};

// ---------- the board ----------
const BD = { ...DUR.board, c: [1.56, DUR.board.c[1], DUR.board.c[2]] as V3 };   // left of the contract's 2.15: the lens crops the platform's right end
const boardMat = (y: string) => { const m = painted('Reign board ' + y, ct('durYear' + y, 1024, 446, (g, r) => {
  g.fillStyle = '#fff3d6'; g.fillRect(0, 0, 1024, 446); for (let i = 0; i < 500; i++) { g.fillStyle = 'rgba(190,140,80,.10)'; g.fillRect(r() * 1024, r() * 446, 20 + r() * 80, 2); }
  g.strokeStyle = '#b3202c'; g.lineWidth = 40; g.strokeRect(20, 20, 984, 406); g.strokeStyle = '#d99c34'; g.lineWidth = 8; g.strokeRect(52, 52, 920, 342);
  g.fillStyle = '#2a1512'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 330px Georgia'; g.save(); g.translate(512, 226); const w = g.measureText(y).width; g.scale(Math.min(1.15, 850 / w), 1); g.fillText(y, 0, 0); g.restore();
}), { rough: .75, bump: .0002, emi: '#fff3d6', emiI: .1 }); m.emissiveMap = m.map; return m; };
const boardFrame = (b: Build) => { b.box([0, 0, -.025], [BD.w + .08, BD.h + .08, .05], colour('Vermilion lacquer', '#a81f2a', .4)); for (const s of signs) for (const k of signs) b.ball([s * (BD.w / 2 + .012), k * (BD.h / 2 + .012), .012], [.035, .035, .025], gold(), 10); };

// ---------- court ----------
const floor = (b: Build) => {
  sheet(b, 30, 30, (u, v) => [(u - .5) * 90, -.002, mix(-46, 24, v)], slabs(), [90 / 3.2, 70 / 3.2], true);
  const strip = (x0: number, x1: number, z0: number, z1: number) => b.box([(x0 + x1) / 2, .004, (z0 + z1) / 2], [x1 - x0, .008, z1 - z0], marble());
  for (const z of [-5.48, 2.35]) { strip(-22, 22, z, z + .34); for (let i = 0; i < 70; i++) b.box([-22 + i * .63, .0095, z + .17], [.2, .004, .2], i % 2 ? jade() : plainRed('#8c2c2c'), [0, Math.PI / 4, 0]); }
  strip(3.75, 4.05, -5.14, 2.35);
};
const CARPET = { x: [-3.25, .62], z: [-1.5, 1.55] };
const carpet = (b: Build) => {
  const field = hasPlate('carpet') ? photo('carpet', '#ffd6c8', .0013) : floral('Court carpet', '#a02338', '#d28b58', '#debc85'), [x0, x1] = CARPET.x, [z0, z1] = CARPET.z, blue = floral('Indigo border', '#22335c', '#c8944a', '#e0b25c');
  const lay = (a: number, c: number, d: number, e: number, y: number, m: Material, t: number) => sheet(b, 20, 14, (u, v) => [mix(a, c, u), y + .004 * Math.sin(u * 17 + v * 5), mix(d, e, v)], m, [(c - a) / t, (e - d) / t], true);
  lay(x0, x1, z0, z1, .014, both(blue), .36); lay(x0 + .24, x1 - .24, z0 + .24, z1 - .24, .021, both(field), 1.5);
  for (const o of [.05, .23]) { b.rod([x0 + o, .021, z0 + o], [x1 - o, .021, z0 + o], .011, gold(), .011, 5); b.rod([x0 + o, .021, z1 - o], [x1 - o, .021, z1 - o], .011, gold(), .011, 5); b.rod([x1 - o, .021, z0 + o], [x1 - o, .021, z1 - o], .011, gold(), .011, 5); }
  for (let i = 0; i < 110; i++) { const z = z0 + i * (z1 - z0) / 109; b.rod([x1, .016, z], [x1 + .07, .006, z + .02 * Math.sin(i * 2.1)], .006, photo('linen', '#f0d9a8', .0013), .003, 4); }
};
const POOL = { x: [-3.35, -1.85], z: [-5.0, -1.8], y: .16 }, FC: V3 = [-2.6, .74, -3.4];
const poolBody = (b: Build) => { const [x0, x1] = POOL.x, [z0, z1] = POOL.z, m = marble(), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  for (const x of [x0, x1]) { b.box([x, .11, cz], [.24, .22, z1 - z0 + .24], m); b.box([x, .23, cz], [.3, .05, z1 - z0 + .3], m); } for (const z of [z0, z1]) { b.box([cx, .11, z], [x1 - x0, .22, .24], m); b.box([cx, .23, z], [x1 - x0 + .3, .05, .3], m); }
  for (let i = 0; i < 4; i++) b.geo(new THREE.PlaneGeometry(.26, .15), frieze(), [x0 + .2 + i * .37, .11, z1 + .125]);
  for (let i = 0; i < 9; i++) b.geo(new THREE.PlaneGeometry(.28, .15), frieze(), [x1 + .125, .11, z0 + .2 + i * .35], [0, Math.PI / 2, 0]);
  rings(b, [cx, .1, cz], [[.16, 0], [.1, .1], [.06, .25], [.09, .32], [.3, .4], [.36, .47], [.33, .48], [.08, .43], [.04, .5], [.06, .56], [.02, .62], [0, .62]], m, 24); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; b.ball([cx + .31 * Math.cos(a), .52, cz + .31 * Math.sin(a)], [.06, .05, .06], m, 7); }
  const pad = both(colour('Lotus pad', '#4f9a4a', .5)); for (let i = 0; i < 16; i++) { const x = mix(x0 + .3, x1 - .3, hash(i, 1)), z = mix(z0 + .3, z1 - .25, hash(i, 2)), r = .1 + .07 * hash(i, 3); if (Math.hypot(x - cx, z - cz) < .62) continue; b.geo(new THREE.CircleGeometry(r, 14, .3, 5.7), pad, [x, POOL.y + .012 + i * .0006, z], [-Math.PI / 2, 0, i]);
    if (i % 3 === 0) for (let k = 0; k < 8; k++) { const a = k * TAU / 8; b.ball([x + .045 * Math.cos(a), POOL.y + .055, z + .045 * Math.sin(a)], [.022, .045, .022], colour('Lotus pink', '#f28aa6', .5), 6); } }
};
let WATER: THREE.MeshStandardMaterial | null = null;
const water = () => { if (WATER) return WATER; const m = named(new THREE.MeshStandardMaterial({ color: '#1f7f94', roughness: .16, metalness: .1 }), 'Pool water'); m.userData.uT = { value: 0 };
  m.onBeforeCompile = (sh) => { sh.uniforms.uT = m.userData.uT; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', '#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW; uniform float uT;
    vec3 ripple(vec2 q){ vec2 o=q-vec2(${FC[0].toFixed(2)},${FC[2].toFixed(2)}); float r=length(o)+.001; vec2 d=.05*vec2(sin(q.x*21.+uT*2.1+sin(q.y*9.)),cos(q.y*17.-uT*1.8+sin(q.x*13.)))+o/r*.16*sin(r*26.-uT*9.)*exp(-r*1.7); return normalize(vec3(d.x,1.,d.y)); }`)
      .replace('#include <normal_fragment_maps>', 'normal=normalize((viewMatrix*vec4(ripple(vW.xz),0.)).xyz);')
      .replace('#include <emissivemap_fragment>', `vec3 Vw=normalize(cameraPosition-vW), wn=ripple(vW.xz), Rr=reflect(-Vw,wn); float fr=.12+.88*pow(clamp(1.-dot(Vw,wn),0.,1.),3.);
      totalEmissiveRadiance+=mix(vec3(.5,.26,.17),vec3(.14,.34,.75),smoothstep(.36,.52,Rr.y))*fr*.8;`); };
  WATER = m; return m; };
const Fountain: React.FC<{ t: number }> = ({ t }) => { const N = 170, im = useMemo(() => { const q = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 5), named(new THREE.MeshStandardMaterial({ color: '#eaf6ff', roughness: .1, emissive: '#9fc8e8', emissiveIntensity: .45 }), 'Fountain drops'), N); q.frustumCulled = false; return q; }, []);
  const m = new THREE.Matrix4(); for (let i = 0; i < N; i++) { const life = .98, u = ((t / life + hash(i, 5)) % 1), a = hash(i, 6) * TAU, v = .18 + .34 * hash(i, 7), s = u * life, y = FC[1] + 4.35 * s - 4.905 * s * s, r = y < POOL.y ? 0 : .008 + .009 * hash(i, 8); m.makeScale(r, r * 2.1, r).setPosition(FC[0] + Math.cos(a) * v * s, y, FC[2] + Math.sin(a) * v * s); im.setMatrixAt(i, m); } im.instanceMatrix.needsUpdate = true;
  return <><primitive object={im} userData={{ auditSkip: true }} />{steps(5).map(i => <sprite key={i} userData={{ auditSkip: true }} position={[FC[0], FC[1] + .1 + i * .2, FC[2] + .01 * i]} scale={[.16 + .07 * i, .4, 1]}><spriteMaterial name="Fountain mist" map={spriteTexture()} color="#f2faff" transparent opacity={.3} depthWrite={false} /></sprite>)}</>; };

// ---------- plants ----------
const CYP = [[-.72, -4.95], [4.65, -4.95], [-3.95, -4.95], [7.4, -4.95]], BEDS = [[-1.42, -4.8, -1.9], [-3.85, -4.4, -1.6]] as [number, number, number][];
const Plants: React.FC = () => {
  const kit = useMemo(() => {
    const f = FOLIAGE.overcast, cy = { ...FOLIAGE.overcast, leaf: [[.30, .5, .24], [.28, .55, .3], [.32, .45, .2], [.27, .5, .34]] as [number, number, number][], core: ['#1f4a2c', '#2a5a32', '#183a24', '#346a3a'], coreBase: '#10281a' }, g = FOLIAGE.summer;
    const cyp = canopyCards(steps(11).map(i => ({ c: new THREE.Vector3(.03 * Math.sin(i * 2), .55 + i * .27, .03 * Math.cos(i * 3)), r: .34 * Math.sin(Math.PI * (.2 + .78 * (i / 10))) ** .8 + .05 })), { cardsPerM2: 120, card: .13, leafCol: cy.leaf, coreK: .95, cardOut: .42, sun: SUN }, rng(5));
    const bush = canopyCards(steps(5).map(i => ({ c: new THREE.Vector3((i - 2) * .17, .24 + .05 * (i % 2), .05 * Math.sin(i * 2)), r: .19 })), { cardsPerM2: 130, card: .12, leafCol: f.leaf, coreK: .9, sun: SUN }, rng(9));
    const tree = buildTree({ seed: 77, trunkH: 3.3, trunkR: .26, limbs: 4, depth: 1, lenK: .7, spread: [1.0], up: .4, wobble: .18, leafR: [1.05, 1.35], cardsPerM2: 4.2, card: .38, leafCol: g.leaf, squash: .85, coreK: .9, sun: SUN });
    const M = { cl: named(leafMaterial('olive', cy, SUN), 'Cypress needles'), cc: named(coreMaterial(cy, SUN, 4, 5), 'Cypress core'), bl: named(leafMaterial('round', f, SUN), 'Rose leaves'), bc: named(coreMaterial(f, SUN, 6), 'Rose core'), tl: named(leafMaterial('round', g, SUN), 'Mango leaf'), tc: named(coreMaterial(g, SUN, 8), 'Mango core'), tb: named(barkMaterial('#856952', '#453d38', '#b7a086', 4), 'Mango bark') };
    return { cyp: [[cyp.leaves, M.cl], [cyp.cores, M.cc]], bush: [[bush.leaves, M.bl], [bush.cores, M.bc]], tree: [[tree.leaves, M.tl], [tree.cores, M.tc], [tree.wood, M.tb]] } as Record<string, [THREE.BufferGeometry, THREE.Material][]>;
  }, []);
  const put = (k: string, p: V3, s = 1, yaw = 0) => <group key={k + p.join()} position={p} rotation={[0, yaw, 0]} scale={s}>{kit[k].map(([g, m], i) => <mesh key={i} geometry={g} material={m} castShadow receiveShadow />)}</group>;
  return <>{CYP.map(([x, z], i) => put('cyp', [x, .42, z], 1, i * 1.3))}{BEDS.flatMap(([x, z0, z1], j) => steps(Math.floor((z1 - z0 - .3) / .6) + 1).map(i => put('bush', [x, .1, z0 + .35 + i * .6], .9 + .12 * hash(i, j), Math.PI / 2 + hash(i, j) * .4)))}
    {put('tree', [-5.7, 0, -3.6], 1.05, .6)}{put('tree', [7.2, 0, -3.2], 1.0, 2.2)}{put('tree', [-9.5, 0, -2], 1.2, 3)}</>;
};
const roses = (): Placement[][] => { const out: Placement[][] = [[], [], []]; BEDS.forEach(([x, z0, z1], j) => { for (let i = 0; i < 85; i++) { const a = hash(i, j + 3), q = (hash(i, j + 5) - .5), h = .30 + .20 * Math.sqrt(Math.max(0, 1 - (q * 2.2) ** 2)); out[i % 3].push({ p: [x + q * .42, h + .07 * hash(i, 9), mix(z0 + .1, z1 - .1, a)], r: [hash(i, 1) - .3, hash(i, 2) * 6, 0], s: .8 + .6 * hash(i, 4) }); } }); return out; };
const rose = (hex: string) => (b: Build) => { const m = both(colour('Damask rose ' + hex, hex, .6)); b.ball([0, .006, 0], [.026, .022, .026], m, 7); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; b.ball([.024 * Math.cos(a), 0, .024 * Math.sin(a)], [.021, .014, .021], m, 6); } };
const beds = (b: Build) => { for (const [x, z0, z1] of BEDS) { b.box([x, .05, (z0 + z1) / 2], [.5, .1, z1 - z0], photo('redsoil', '#a8705a', .01), [0, 0, 0], 1); for (const s of signs) b.box([x + s * .27, .06, (z0 + z1) / 2], [.05, .12, z1 - z0 + .1], marble()); for (const z of [z0, z1]) b.box([x, .06, z], [.5, .12, .05], marble()); }
  for (const [x, z] of CYP) { rings(b, [x, 0, z], [[.2, 0], [.27, .02], [.27, .08], [.2, .12], [.3, .3], [.34, .42], [.35, .46], [.3, .46], [.28, .42], [0, .42]], marble(), 18); for (let i = 0; i < 10; i++) { const a = i * TAU / 10; b.ball([x + .275 * Math.cos(a), .27, z + .275 * Math.sin(a)], [.035, .05, .035], i % 2 ? jade() : ruby(), 7); } b.rod([x, .4, z], [x, 1.1, z], .035, teak()); } };

// ---------- standards, birds, near props ----------
const standard = (kind: 'sun' | 'fish') => (b: Build) => {
  const H = 4.15, g = gold(); rings(b, [0, 0, 0], [[.26, 0], [.28, .05], [.2, .1], [.13, .22], [.07, .34], [.04, .5]], marble(), 16); b.rod([0, .1, 0], [0, H - .2, 0], .033, colour('Vermilion lacquer', '#a81f2a', .4), .026, 10);
  for (let i = 0; i < 9; i++) b.torus([0, .7 + i * .36, 0], .035, .013, g, [Math.PI / 2, 0, 0], 12); b.ball([0, H - .22, 0], [.085, .07, .085], g, 12); b.rod([-.3, H - .3, 0], [.3, H - .3, 0], .018, g);
  for (const s of signs) { sheet(b, 5, 8, (u, v) => [s * (.06 + u * .23), H - .3 - v * (.75 + .16 * (1 - Math.abs(u * 2 - 1))), .03 * Math.sin(v * 5 + u * 4)], both(kind === 'sun' ? brocade() : crimson()), [.8, 2]); b.ball([s * .3, H - .3, 0], [.035, .035, .035], g, 8); }
  if (kind === 'sun') { const y = H + .28; b.rod([0, H - .16, 0], [0, y, 0], .02, g); b.ball([0, y, 0], [.22, .22, .05], g, 24); for (const z of signs) b.torus([0, y, z * .02], .2, .018, ruby(), [0, 0, 0], 30); for (let i = 0; i < 16; i++) { const a = i * TAU / 16, L = i % 2 ? .42 : .34; sheet(b, 2, 3, (u, v) => { const r = .2 + (L - .2) * v, w = .04 * (1 - v) * (i % 2 ? 1 : 1.2), q = (u - .5) * 2 * w + (i % 2 ? .012 * Math.sin(v * 7) : 0); return [Math.sin(a) * r + Math.cos(a) * q, y + Math.cos(a) * r - Math.sin(a) * q, .012 * (1 - Math.abs(u * 2 - 1))]; }, both(g)); } }
  else { const y = H + .2, P = (u: number): V3 => [-.42 + .84 * u, y + .16 * Math.sin(u * Math.PI) - .03, 0];
    const prof = (u: number) => u < .74 ? .115 * Math.sin(Math.PI * Math.min(1, .12 + u / .86)) ** .8 : .03; sheet(b, 26, 12, (u, v) => { const p = P(u * .84), r = prof(u * .84), a = v * TAU; return [p[0], p[1] + r * Math.cos(a), r * .5 * Math.sin(a)]; }, both(g));
    for (const s of signs) sheet(b, 3, 4, (u, v) => { const p = P(.8 + .2 * v); return [p[0] + .07 * v, p[1] + s * v * (.03 + .13 * u), .01 * Math.sin(u * 8)]; }, both(g)); for (let i = 0; i < 14; i++) for (let k = -1; k <= 1; k++) { const u = .2 + i * .037, p = P(u); for (const z of signs) b.ball([p[0], p[1] + k * prof(u) * .52, z * prof(u) * .46], [.017, .022, .008], i % 2 ? g : colour('Scale gilt', '#d98f2a', .3, .5), 6); }
    for (const z of signs) b.ball([P(.09)[0], P(.09)[1] + .03, z * .038], [.02, .02, .012], ruby(), 8); sheet(b, 6, 3, (u, v) => { const p = P(.3 + .3 * u); return [p[0] - .05 * v, p[1] + prof(.3 + .3 * u) * .95 + v * .09 * Math.sin(Math.PI * u), 0]; }, both(g)); b.rod([0, H - .16, 0], [0, y + .1, 0], .02, g); }
};
const bird = (col: string, parrot: boolean) => (b: Build) => { const m = colour('Bird ' + col, col, .7), neck = parrot ? m : colour('Pigeon neck', '#4d7a70', .45); b.ball([0, .1, 0], [.058, .062, .1], m, 12); b.ball([0, .19, .07], [.04, .042, .044], neck, 10); b.rod([0, .14, .05], [0, .185, .068], .044, neck, .034, 9); b.rod([0, .186, .105], [0, .178, .135], .012, colour(parrot ? 'Parrot beak' : 'Pigeon beak', parrot ? '#d23a2c' : '#5d5660', .5), .002, 6);
  b.box([0, .075, -.14], [.05, .012, parrot ? .24 : .12], m, [parrot ? -.45 : -.12, 0, 0]); for (const s of signs) { b.ball([s * .05, .11, -.02], [.018, .045, .09], parrot ? colour('Parrot wing', '#2f9e44', .6) : colour('Pigeon wing', '#7e879c', .7), 9); b.ball([s * .035, .2, .085], [.006, .008, .008], colour('Bird eye', '#1c1416', .2), 6); b.rod([s * .02, 0, 0], [s * .02, .06, 0], .006, colour('Bird leg', '#c0564a', .6), .006, 5); } };
const CORN = FL + TOP + 1.455;   // the coping between two merlons
const pigeons: Placement[] = [...[[-3, .4], [-2, -.6], [-1, .1], [0, 1.2], [2, -.4], [6, -.8], [7, .7]].map(([k, r]) => ({ p: [bayX(-1) + k * .45 + .0, CORN, DUR.arcadeZ + .18] as V3, r: [0, r, 0] as V3, s: 1.25 })), ...[[-1.85, -2.3, 1.2], [-1.85, -2.75, -2], [-2.35, -1.8, .5]].map(([x, z, r]) => ({ p: [x, .255, z] as V3, r: [0, r, 0] as V3, s: 1 }))];
const ewer = (b: Build) => { const g = gold(); rings(b, [0, 0, 0], [[.07, 0], [.085, .012], [.05, .03], [.04, .05], [.11, .11], [.128, .165], [.11, .22], [.06, .262], [.038, .3], [.036, .345], [.062, .37], [.066, .38], [.05, .382]], g, 28); for (const y of [.11, .225]) b.torus([0, y, 0], .113, .006, ruby(), [Math.PI / 2, 0, 0], 28); for (let i = 0; i < 14; i++) { const a = i * TAU / 14; b.ball([.125 * Math.cos(a), .165, .125 * Math.sin(a)], [.016, .034, .016], i % 2 ? jade() : lapis(), 7); }
  tube(b, [[.1, .15, 0], [.17, .18, 0], [.17, .27, 0], [.21, .35, 0], [.235, .345, 0]], .017, g, 20); tube(b, [[-.1, .14, 0], [-.19, .19, 0], [-.18, .3, 0], [-.05, .36, 0]], .013, g, 20); b.ball([0, .4, 0], [.052, .035, .052], g, 14); b.ball([0, .445, 0], [.014, .022, .014], ruby(), 8); };
const roseTray = (b: Build) => { const g = silver(); rings(b, [0, 0, 0], [[.12, 0], [.13, .02], [.26, .035], [.31, .065], [.315, .07], [.25, .048], [0, .04]], g, 36); b.torus([0, .068, 0], .31, .009, gold(), [Math.PI / 2, 0, 0], 36); ['#d8304e', '#f08aa0', '#fff0e0', '#b81f38'].forEach((h, k) => { const m = both(colour('Damask rose ' + h, h, .6)); for (let i = 0; i < 14; i++) { const a = (i * 4 + k) * 2.4, r = .24 * Math.sqrt((i * 4 + k) / 56), y = .07 + .07 * (1 - r / .25); b.ball([r * Math.cos(a), y, r * Math.sin(a)], [.034, .027, .034], m, 8); for (let q = 0; q < 5; q++) { const c = q * TAU / 5 + i; b.ball([r * Math.cos(a) + .028 * Math.cos(c), y - .004, r * Math.sin(a) + .028 * Math.sin(c)], [.022, .015, .022], m, 6); } } }); };
const hookah = (b: Build) => { const g = gold(), bl = cobalt(); rings(b, [0, 0, 0], [[.09, 0], [.1, .01], [.15, .06], [.165, .12], [.14, .19], [.07, .24], [.045, .27]], bl, 28); for (const y of [.06, .19]) b.torus([0, y, 0], y < .1 ? .15 : .138, .007, g, [Math.PI / 2, 0, 0], 28); for (let i = 0; i < 10; i++) { const a = i * TAU / 10; for (let k = 0; k < 5; k++) { const c = k * TAU / 5; b.ball([.168 * Math.cos(a + .06 * Math.cos(c)), .12 + .02 * Math.sin(c), .168 * Math.sin(a + .06 * Math.cos(c))], [.009, .01, .009], colour('Enamel white', '#fff2e0', .3), 6); } }
  rings(b, [0, .26, 0], [[.05, 0], [.03, .04], [.045, .08], [.022, .12], [.02, .2], [.04, .23], [.02, .26], [.022, .33], [.05, .36], [.018, .39]], g, 16); rings(b, [0, .64, 0], [[.02, 0], [.07, .03], [.085, .07], [.08, .08], [.03, .075], [0, .075]], colour('Red earthenware', '#b4532f', .7), 16); for (let i = 0; i < 7; i++) { const a = i * 2.4; b.ball([.04 * Math.cos(a), .725, .04 * Math.sin(a)], [.018, .014, .018], glow('#ff6a24', 1.6), 6); }
  tube(b, [[.02, .4, 0], [.12, .43, .02], [.21, .33, .06], [.22, .16, .1], [.15, .03, .2], [-.05, .025, .28], [-.24, .025, .2], [-.28, .03, .0], [-.2, .12, -.1], [-.12, .3, -.04], [-.04, .4, 0]], .016, trim(), 60); };

export const Durbar: React.FC<{ t: number }> = ({ t }) => {
  const sky = useMemo(() => named(skyMaterial({ zen: '#1f5fc0', hor: '#ffe2b8', sun: SUN, sunCol: '#fff4dc', belly: '#dcd2dc', cover: .46, base: .8, thick: 1.2, scale: 1, dens: 1, off: [.7, 1.4] }), 'Durbar sky'), []);
  const ro = useMemo(roses, []), bays = useMemo(() => ROWS.map(z => K.map(k => ({ p: [bayX(k), FL, z] as V3 }))), []), blinds = useMemo(() => K.map(k => ({ p: [bayX(k), FL, DUR.arcadeZ] as V3 })), []);
  const lamps = useMemo(() => K.flatMap(k => [-8, -11.1].map((z, i) => ({ p: [bayX(k), FL + TOP + .05 - i * .1, z] as V3 }))), []), domes = useMemo(() => [{ p: [-1.5, 5.6, -13.5] as V3, s: 2.35 }, { p: [4.6, 5.6, -12.6] as V3, s: 1.8 }, { p: [-7.4, 5.6, -12.6] as V3, s: 1.8 }], []);
  const year = YEARS[reign(t)], wm = water(); wm.userData.uT.value = t;
  return <>
    <mesh material={sky} renderOrder={-1000}><sphereGeometry args={[145, 28, 14]} /></mesh>
    <Parts k="durbar floor" make={floor} shadow={false} /><Parts k="durbar carpet" make={carpet} shadow={false} />
    {ROWS.map((_, r) => <Instances key={r} id={'durbar bay ' + r} make={bay(r)} places={bays[r]} />)}<Instances id="durbar blind" make={blind} places={blinds} /><Parts k="durbar hall" make={hall} /><Instances id="durbar lamp" make={hallLamp} places={lamps} shadow={false} /><Instances id="durbar dome" make={dome} places={domes} />
    {[-4.75, 3.35].map(x => <Parts key={x} k="durbar chhatri" make={pavilion} p={[x, FL + TOP + 1.0, -7.9]} s={.46} />)}
    <Contact p={[.65, 0, -5.6]} w={30} d={1.6} o={.35} />
    <Contact p={[PCX, 0, PCZ]} w={PW + .9} d={PD + .9} o={.55} /><Parts k="durbar platform" make={platform} /><Parts k="durbar canopy" make={canopyTop} />
    <Contact p={[PCX, PY + .012, -.55]} w={1.5} d={1.1} o={.35} />
    <Parts k="durbar board" make={boardFrame} p={[BD.c[0], BD.c[1], BD.c[2] + .04]} /><mesh position={[BD.c[0], BD.c[1], BD.c[2] + .044]} material={boardMat(year)} receiveShadow><planeGeometry args={[BD.w, BD.h]} /></mesh>
    <Parts k="durbar pool" make={poolBody} /><mesh position={[FC[0], POOL.y, FC[2]]} rotation={[-Math.PI / 2, 0, 0]} material={wm} receiveShadow><planeGeometry args={[POOL.x[1] - POOL.x[0], POOL.z[1] - POOL.z[0]]} /></mesh><Contact p={[FC[0], 0, FC[2]]} w={2.3} d={4.1} o={.4} /><Fountain t={t} />
    <Parts k="durbar beds" make={beds} /><Plants />{['#d8304e', '#f08aa0', '#fff0e0'].map((h, i) => <Instances key={h} id={'durbar rose ' + i} make={rose(h)} places={ro[i]} />)}
    {CYP.map(([x, z]) => <Contact key={x} p={[x, 0, z]} w={1} d={.9} />)}
    <Parts k="durbar sun standard" make={standard('sun')} p={[.32, 0, -2.9]} /><Parts k="durbar fish standard" make={standard('fish')} p={[-.95, 0, -3.1]} />{[[.32, -2.9], [-.95, -3.1]].map(([x, z]) => <Contact key={x} p={[x, 0, z]} w={.9} d={.8} />)}
    <Instances id="durbar pigeon" make={bird('#98a2b6', false)} places={pigeons} /><Parts k="durbar parrot" make={bird('#3fb54a', true)} p={[cx0 + .35, CY + .035, cz1 + .1]} r={[0, .5, 0]} s={1.1} /><Parts k="durbar parrot" make={bird('#3fb54a', true)} p={[cx0 + .62, CY + .035, cz1 + .1]} r={[0, -.7, 0]} s={1.1} />
    <Parts k="durbar ewer" make={ewer} p={[1.72, .0, 2.02]} r={[0, 2.6, 0]} s={1.1} /><Contact p={[1.72, 0, 2.02]} w={.5} d={.45} /><Parts k="durbar rose tray" make={roseTray} p={[1.28, 0, 2.15]} s={.85} /><Contact p={[1.28, 0, 2.15]} w={.75} d={.62} /><Parts k="durbar hookah" make={hookah} p={[-.6, 0, 1.95]} r={[0, .7, 0]} s={.92} /><Contact p={[-.6, 0, 1.95]} w={.62} d={.55} />
  </>;
};
