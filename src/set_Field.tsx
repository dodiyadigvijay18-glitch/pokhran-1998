// SET FIELD: Plassey, 23 June 1757. Zone A (x 0): the Company's 3,000 (shot 8, toward +z) and the Nawab's 50,000 (shot 9, toward -z). Zone B (x 200): Mir Jafar's post, the great gun.
// Only the side the shot looks at is drawn. Models are in field_models.ts, the soldiers in field_crowd.tsx.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Parts, Build, hash, glow } from './kit';
import { ct } from './tex2';
import { pair, trs } from './art';
import { shotNo, CUT } from './cues';
import { Contact, Instances, Placement, Model, both, colour, flagMat, gilt, gunCarriage, drum, hasPlate, iron, named, photo, rings, sheet, spriteTexture, steps, teak, tube, TAU, ropeMat, palm } from './props3d';
import { makeGrass, buildTree, leafMaterial, coreMaterial, barkMaterial, FOLIAGE, skyMaterial, fbm2 } from './nature';
import { V3, ZB, JAFAR, CHAIR_B, GUN_B, FIRE, gunKick, jafarSits, BALLS } from './layout';
import { Crowd, Man, SEAT_DROP } from './field_crowd';
import { banner, brassTable, campChair, elephant, farTent, fieldRug, gabion, greatGun, gunTools, horse, lodge, mudBank, ox, parasol, stageGun, taper } from './field_models';

type T = { t: number };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u, cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (x: number) => { const u = cl(x); return u * u * (3 - 2 * u); };
const F = 1 / 30;

// ================= GROUND: dead flat where people stand; the far side climbs like an amphitheatre, so every rank shows above the one in front =================
const yA = (x: number, z: number) => { const u = cl((-41 - z) / 100, 0, 1.3); return z < -41 ? 23 * Math.pow(u, 1.22) + sm(u * 6) * (0.5 * Math.sin(x * 0.09 + z * 0.05) + 0.25 * Math.sin(x * 0.21)) : z > 19 ? 0.5 * sm((z - 19) / 3) + 1.6 * sm((z - 26) / 30) : 0; };
const yB = (x: number, z: number) => (z < -5 ? 6.2 * Math.pow(cl((-5 - z) / 40, 0, 1.5), 1.15) + 0.2 * sm((-9 - z) / 8) * Math.sin((x - ZB) * 0.23) : 0);
const soil = () => { const p = hasPlate('meadow') ? 'meadow' : 'redsoil', q = pair(p), m = new THREE.MeshStandardMaterial({ map: q.map, bumpMap: q.bump, bumpScale: 0.02, roughness: 0.62, vertexColors: true }); m.name = 'Wet meadow'; return m; };
const ground = (cx: number, zs: [number, number], y: (x: number, z: number) => number, trod: (x: number, z: number) => number) => {
  const nx = 110, nz = 130, pos: number[] = [], uv: number[] = [], col: number[] = [], ix: number[] = [], c = new THREE.Color();
  const zf = (v: number) => { const w = v * 2 - 1, o = 0; return w < 0 ? o + zs[0] * Math.pow(-w, 1.7) : o + zs[1] * Math.pow(w, 1.5); };
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const w = (i / nx) * 2 - 1, x = cx + Math.sign(w) * Math.pow(Math.abs(w), 1.6) * 150, z = zf(j / nz); pos.push(x, y(x, z), z); uv.push(x / 3.1, -z / 3.1);
    const n = fbm2(x * 0.11 + 7, z * 0.13 + 3, 4), n2 = fbm2(x * 0.5, z * 0.45 + 9, 3), k = trod(x, z); c.setRGB(lerp(1.7, 2.6, n), lerp(2.5, 3.5, n), lerp(0.95, 1.2, n)).lerp(new THREE.Color(2.5, 1.95, 1.45), cl((n2 - 0.52) * 3 + k)); col.push(c.r, c.g, c.b); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, d = a + nx + 1; ix.push(a, d, a + 1, a + 1, d, d + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
};
// puddles: a ragged pool that mirrors the sky, in a ring of wet mud. One shader, drawn by instances
const puddleMat = named(new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
  vertexShader: 'varying vec2 vP; varying vec3 vW; varying float vS; void main(){ vP = uv*2.0-1.0; vec4 w = modelMatrix*instanceMatrix*vec4(position,1.0); vW = w.xyz; vS = fract(instanceMatrix[3].x*0.37+instanceMatrix[3].z*0.71)*40.0; gl_Position = projectionMatrix*viewMatrix*w; }',
  fragmentShader: `varying vec2 vP; varying vec3 vW; varying float vS;
    float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
    void main(){ float d = length(vP) + (n(vP*2.1+vS)*0.65+n(vP*5.0+vS)*0.25+n(vP*13.0+vS)*0.1-0.5)*0.75;
      float w = smoothstep(0.60,0.565,d), m = smoothstep(0.9,0.6,d)*0.8*smoothstep(1.0,0.9,length(vP));
      vec3 V = normalize(vW-cameraPosition), R = reflect(V, normalize(vec3((n(vW.xz*3.0)-0.5)*0.02,1.0,(n(vW.zx*2.6)-0.5)*0.03)));
      float e = max(R.y,0.02); vec2 q = R.xz/(e+0.25)*1.3; float c = n(q*1.7+3.0)*0.6+n(q*4.1)*0.28+n(q*9.0)*0.12;
      vec3 sky = mix(vec3(0.98,0.86,0.62), vec3(0.22,0.42,0.76), pow(e,0.42)); sky = mix(sky, vec3(0.80,0.84,0.92), smoothstep(0.46,0.72,c)*0.6);
      float fr = 0.5+0.5*pow(1.0-e,2.2); vec3 wet = mix(vec3(0.30,0.24,0.19), sky, fr); wet += smoothstep(0.50,0.585,d)*0.07;
      vec3 col = mix(vec3(0.21,0.135,0.09)*(0.85+0.4*n(vW.xz*9.0)), wet, w);
      float f = smoothstep(34.0,175.0,length(vW-cameraPosition)); col = mix(col, vec3(0.725,0.78,0.823), f);
      gl_FragColor = vec4(col, max(m,w)); }` }), 'Rain pools');
const Pools: React.FC<{ id: string; at: number[][] }> = ({ id, at }) => { const im = useMemo(() => { const g = new THREE.PlaneGeometry(2, 2); g.rotateX(-Math.PI / 2); const m = new THREE.InstancedMesh(g, puddleMat, at.length); at.forEach(([x, z, a, b], i) => m.setMatrixAt(i, trs([x, 0.012 + 0.0007 * i, z], [0, (hash(i, 5) - 0.5) * 0.7, 0], [a, 1, b]))); m.name = id; m.renderOrder = 1; m.frustumCulled = false; m.userData.auditSkip = true; return m; }, [id, at]); return <primitive object={im} />; };
// wheel ruts: a pressed wet trough between two lips of mud
let RUT: THREE.MeshStandardMaterial | null = null;
const rutMat = () => { if (!RUT) { const tx = ct('Field rut', 512, 256, (g, r) => { g.transform(0, 1, 1, 0, 0, 0); for (let k = 0; k < 2; k++) for (let i = 0; i < 420; i++) { const y = r() * 512, e = 34 + 20 * Math.sin((y / 512) * TAU * 2) + 12 * Math.sin((y / 512) * TAU * 5 + 1), x = 128 + (r() - 0.5) * 2 * (k ? 46 : 112 - e * 0.9), s = 5 + r() * 15; g.globalAlpha = k ? 0.6 : 0.55; g.fillStyle = k ? ['#2a1a12', '#382318', '#221510'][i % 3] : ['#5a3c28', '#6e4a30', '#4a3020', '#3f5a24'][i % 4]; for (const o of [-512, 0, 512]) { g.beginPath(); g.ellipse(x, y + o, s * 0.7, s * 1.7, (r() - 0.5) * 0.4, 0, 7); g.fill(); } } g.globalAlpha = 0.5; for (let i = 0; i < 3; i++) { const y = r() * 512; g.fillStyle = '#8fa6c8'; for (const o of [-512, 0, 512]) { g.beginPath(); g.ellipse(128 + (r() - 0.5) * 22, y + o, 9 + r() * 12, 40 + r() * 30, 0.05, 0, 7); g.fill(); } } for (let i = 0; i < 60; i++) { const s = r() < 0.5 ? -1 : 1, y = r() * 512; g.globalAlpha = 0.5; g.fillStyle = '#8f6a48'; g.beginPath(); g.ellipse(128 + s * (48 + r() * 12), y, 4 + r() * 5, 10 + r() * 16, 0, 0, 7); g.fill(); } }, { repeat: [1, 1] }); RUT = both(named(new THREE.MeshStandardMaterial({ map: tx, transparent: true, roughness: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), 'Wheel rut')); } return RUT; };
const rut = (b: Build, path: (u: number) => [number, number], w = 0.3, n = 60, len = 40) => sheet(b, n, 6, (u, v) => { const [x, z] = path(u), [x1, z1] = path(u + 0.01), l = Math.hypot(x1 - x, z1 - z) || 1, k = (v - 0.5) * 2, h = 0.003; return [x + ((z1 - z) / l) * k * w, 0.004 + h, z - ((x1 - x) / l) * k * w]; }, rutMat(), [len / 4.2, 1]);
const wetGrass = (seed: number, n: number, place: (r: () => number) => [number, number] | null, h: [number, number], y?: (x: number, z: number) => number) => { const im = makeGrass({ n, seed, place, yAt: y, h, w: [0.014, 0.034], hue: [0.2, 0.28], sat: [0.62, 0.85], lig: [0.3, 0.46], bend: 0.5, tuft: [11, 0.16], shadow: false }); (im.material as THREE.Material).name = 'Wet grass'; im.userData.auditSkip = true; return im; };

// ================= SKY: a monsoon ceiling over a bright band, one shaft of sun, hazy tree lines =================
const Sky: React.FC<{ x: number }> = ({ x }) => { const m = useMemo(() => named(skyMaterial(x ? { zen: '#2c62b8', hor: '#ffd894', sun: [-0.55, 0.6, 0.58], sunCol: '#fff0d0', belly: '#7f92c4', cover: 0.57, base: 0.8, thick: 1.5, scale: 0.9, dens: 1.15, off: [0.6, 1.9] }
  : { zen: '#2a5db2', hor: '#ffd48c', sun: [-0.55, 0.6, 0.58], sunCol: '#c9b08a', belly: '#6b80b6', cover: 0.63, base: 0.8, thick: 1.5, scale: 0.9, dens: 1.15, off: [0.6, 1.9] }), 'Monsoon ceiling'), [x]); return <mesh material={m} position={[x, 0, 0]} renderOrder={-1000} frustumCulled={false}><sphereGeometry args={[170, 28, 14]} /></mesh>; };
const treeLine = (id: number) => ct('Field tree line ' + id, 2048, 256, (g, r) => { for (let l = 0; l < 3; l++) { g.fillStyle = [['#9fb4b4', '#86a293', '#6d8f74'], ['#93aaa6', '#6f9477', '#4f7c50']][id][l]; for (let i = 0; i < 150; i++) { const x = (i / 150) * 2048, s = 18 + r() * 34, y = 120 + l * 42 + r() * 26; for (const o of [-2048, 0, 2048]) { g.beginPath(); g.ellipse(x + o, y, s * 1.25, s, 0, 0, 7); g.fill(); } } g.globalAlpha = 0.35; for (let i = 0; i < 500; i++) { g.fillStyle = r() < 0.5 ? '#d8e6c0' : '#2f5a4c'; g.globalAlpha = 0.12; g.beginPath(); g.ellipse(r() * 2048, 100 + l * 42 + r() * 60, 6 + r() * 12, 4 + r() * 6, 0, 0, 7); g.fill(); } g.globalAlpha = 1; g.fillStyle = [['#9fb4b4', '#86a293', '#6d8f74'], ['#93aaa6', '#6f9477', '#4f7c50']][id][l]; for (let i = 0; i < 0; i++) { const x = r() * 2048, h = 60 + r() * 50, y = 120 + l * 42; g.strokeStyle = g.fillStyle; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y + 20); g.quadraticCurveTo(x + 8, y - h / 2, x + 4, y - h); g.stroke(); for (let k = 0; k < 9; k++) { const a = (k / 8) * Math.PI * 1.2 - 0.3; g.lineWidth = 6; g.beginPath(); g.moveTo(x + 4, y - h); g.quadraticCurveTo(x + 4 + Math.cos(a) * 20, y - h - Math.sin(a) * 22 - 8, x + 4 + Math.cos(a) * 38, y - h - Math.sin(a) * 16 + 12); g.stroke(); } } g.fillRect(0, 160 + l * 42, 2048, 256); } });
const TreeLine: React.FC<{ p: V3; w: number; h: number; id?: number; back?: boolean }> = ({ p, w, h, id = 0, back }) => { const m = useMemo(() => named(new THREE.MeshBasicMaterial({ map: treeLine(id), transparent: true, alphaTest: 0.5, fog: false, side: THREE.DoubleSide }), 'Far tree line ' + id), [id]); return <mesh position={[p[0], p[1] + h / 2, p[2]]} rotation={[0, back ? Math.PI : 0, 0]} material={m} frustumCulled={false} userData={{ auditSkip: true }}><planeGeometry args={[w, h]} /></mesh>; };
const shaftTex = () => ct('Field sun shaft', 128, 256, (g) => { const a = g.createLinearGradient(0, 0, 128, 0); a.addColorStop(0, 'rgba(255,255,255,0)'); a.addColorStop(0.35, 'rgba(255,255,255,.9)'); a.addColorStop(0.6, 'rgba(255,255,255,.7)'); a.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = a; g.fillRect(0, 0, 128, 256); g.globalCompositeOperation = 'destination-in'; const v = g.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(0.3, 'rgba(0,0,0,1)'); v.addColorStop(0.75, 'rgba(0,0,0,.75)'); v.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = v; g.fillRect(0, 0, 128, 256); });
const Shafts: React.FC<{ at: [V3, number, number, number, number][] }> = ({ at }) => { const m = useMemo(() => at.map((q) => named(new THREE.MeshBasicMaterial({ map: shaftTex(), color: '#ffe2a0', transparent: true, opacity: q[4], blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide }), 'Shaft of sun')), [at]); return <>{at.map(([p, w, h, r], i) => <mesh key={i} position={p} rotation={[0, 0, r]} material={m[i]} renderOrder={5} userData={{ auditSkip: true }}><planeGeometry args={[w, h]} /></mesh>)}</>; };
const Dust: React.FC<{ p: V3; w: number; h: number; o: number; c?: string }> = ({ p, w, h, o, c = '#e8d3ac' }) => <sprite position={p} scale={[w, h, 1]} renderOrder={4} userData={{ auditSkip: true }}><spriteMaterial name="Field dust" map={spriteTexture()} color={c} transparent opacity={o} depthWrite={false} fog={false} /></sprite>;

// ================= SMALL MODELS used only here =================
const ensign = (b: Build) => { b.rod([0, 0, 0], [0, 4.5, 0], 0.035, teak(), 0.024, 8); rings(b, [0, 4.5, 0], [[0.03, 0], [0.055, 0.05], [0.02, 0.12], [0, 0.34]], gilt(), 10); sheet(b, 18, 6, (u, v) => [0.02 + u * 2.1, 4.42 - v * 1.35 - 0.16 * u * u, 0.17 * u * Math.sin(u * 8) + 0.05 * Math.sin(u * 15 + v * 3)], flagMat(), [1, 1], true); for (const y of [4.4, 3.06]) b.rod([-0.03, y, 0], [0.05, y, 0], 0.02, gilt(), 0.02, 5); };
const longSpear = (b: Build) => { b.rod([0, 0, 0], [0, 3.9, 0], 0.028, colour('Spear ash', '#9a5c30', 0.7), 0.02, 4); b.rod([0, 3.9, 0], [0, 4.35, 0], 0.07, colour('Spear steel', '#eef2f8', 0.3, 0.3), 0.004, 4); b.ball([0, 3.8, 0], [0.09, 0.13, 0.09], colour('Spear tassel', '#e0243a', 0.8), 5); };
const gunTeamBits = (b: Build) => { const w = teak(); b.box([0.0, 1.24, 0.66], [2.3, 0.1, 0.12], w); for (const x of [-0.95, -0.3, 0.3, 0.95]) b.rod([x, 0.86, 0.7], [x, 1.4, 0.66], 0.02, w, 0.02, 5); b.rod([0, 1.2, 0.7], [0, 0.7, -3.2], 0.05, w, 0.05, 6); tube(b, [[0, 0.75, -2.2], [0.1, 0.6, -2.9], [0, 0.8, -3.6]], 0.03, ropeMat(), 8); };
const ammoChest = (b: Build) => { const w = photo('planks', '#3f6f9a', 0.003, 0.7), m = iron(); b.box([0, 0.42, 0], [1.0, 0.46, 0.6], w); b.box([0, 0.69, 0], [1.06, 0.09, 0.66], w); for (const x of [-0.36, 0.36]) { b.box([x, 0.45, 0], [0.07, 0.56, 0.625], m); b.box([x, 0.735, 0], [0.07, 0.015, 0.67], m); } for (const x of [-0.4, 0.4]) b.box([x, 0.1, 0], [0.12, 0.2, 0.66], teak()); b.box([0, 0.6, 0.315], [0.12, 0.16, 0.03], gilt()); for (let i = 0; i < 5; i++) b.ball([-0.28 + i * 0.14, 0.79, 0.1 * Math.sin(i * 2)], [0.06, 0.06, 0.06], m, 8); };

// ================= THE COMPANY'S 3,000 (shot 8) =================
const OWN_MEN: Man[] = []; const OWN_X = [-8.35, -2.95, 2.95, 8.35], OWN_Z = [4.5, 9.0, 13.4];
OWN_Z.forEach((z0, j) => OWN_X.forEach((x0, i) => { for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) { const n = OWN_MEN.length, euro = (i + j) % 4 === 1, k = euro ? (hash(n, 4) < 0.5 ? 3 : 7) : [0, 1, 2, 4, 5, 6][Math.floor(hash(n, 8) * 6)]; OWN_MEN.push({ p: [x0 + (c - 3) * 0.69 + (hash(n, 1) - 0.5) * 0.06, 0, z0 + r * 0.96 + (hash(n, 2) - 0.5) * 0.07], k, s: 0.97 + 0.06 * hash(n, 3) }); } }));
for (const x of [-8.6, -6.4, -4.2, 4.2, 6.4, 8.6]) OWN_MEN.push({ p: [x + 0.95 * Math.sign(x), 0, 1.9], k: x < 0 ? 4 : 13, s: 1 });
const OWN_GUNS: Placement[] = [-8.6, -6.4, -4.2, 4.2, 6.4, 8.6].map((x) => ({ p: [x, 0, 1.75], r: [0, Math.PI, 0] }));
const OWN_FLAGS: Placement[] = [{ p: [-0.45, 0, 7.5], r: [0, 2.9, 0] }, { p: [0.45, 0, 7.5], r: [0, 0.25, 0] }];
const A_POOLS_S = [[-1.7, -1.1, 0.8, 0.42], [1.55, -0.6, 0.62, 0.34], [0.2, 2.0, 0.75, 0.3], [-3.2, -2.6, 1.0, 0.5], [2.7, -2.4, 0.9, 0.45], [-0.6, -4.9, 0.8, 0.35], [4.4, -0.7, 1.1, 0.5], [-5, 0.2, 1, 0.4]];
const TREES: Placement[] = steps(34).map((i) => { const row = Math.floor(i / 9), x = -27 + (i % 9) * 6.7 + (row % 2) * 3.2 + (hash(i, 21) - 0.5) * 1.6, z = 22.5 + row * 5.4 + (hash(i, 22) - 0.5) * 2; return { p: [x, yA(x, z), z] as V3, r: [0, hash(i, 23) * TAU, 0] as V3, s: 0.86 + 0.36 * hash(i, 24) }; }).filter((q) => !(q.p[0] < -1 && q.p[0] > -11.5 && q.p[2] < 27));
const Grove: React.FC = () => { const ms = useMemo(() => { const f = { ...FOLIAGE.overcast, leaf: [[0.29, 0.52, 0.27], [0.27, 0.58, 0.32], [0.31, 0.46, 0.22], [0.24, 0.6, 0.38]] as [number, number, number][], core: ['#24502a', '#2f6330', '#1c4023', '#3b7436', '#17351d'], coreBase: '#122c18' }, o = buildTree({ seed: 612, trunkH: 2.7, trunkR: 0.27, limbs: 4, depth: 1, lenK: 0.85, spread: [1.05], up: 0.3, wobble: 0.2, leafR: [1.5, 1.95], cardsPerM2: 2.1, card: 0.66, leafCol: f.leaf, squash: 0.86, coreK: 0.95, sun: [-0.55, 0.62, -0.56] });
  return ([[o.wood, named(barkMaterial('#6f5646', '#3a2f2c', '#a08a74', 4), 'Mango bark')], [o.cores, named(coreMaterial(f, [-0.55, 0.62, -0.56], 5), 'Mango crown')], [o.leaves, named(leafMaterial('round', f, [-0.55, 0.62, -0.56]), 'Mango leaves')]] as [THREE.BufferGeometry, THREE.Material][]).map(([g, m]) => { const im = new THREE.InstancedMesh(g, m, TREES.length); TREES.forEach((q, i) => im.setMatrixAt(i, trs(q.p, q.r, q.s))); im.name = 'Mango grove'; im.frustumCulled = false; im.receiveShadow = true; return im; }); }, []); return <>{ms.map((m, i) => <primitive key={i} object={m} />)}</>; };
const OwnSide: React.FC<T> = ({ t }) => {
  const grass = useMemo(() => wetGrass(57, 7600, (r) => { const x = (r() - 0.5) * 22, z = -6.5 + r() * 9.2; return (Math.abs(x) < 0.75 && z > -5.2) || Math.hypot(x - 0.2, z + 3.4) < 0.7 ? null : [x, z]; }, [0.07, 0.3]), []);
  return <>
    <Crowd id="Company foot" a="own" men={OWN_MEN} t={t} shadow blob={0.6} />
    <Instances id="Field six pounder" make={gunCarriage} places={OWN_GUNS} />{OWN_GUNS.map((q, i) => <Contact key={i} p={[q.p[0], 0.004, 1.9]} w={1.7} d={2.8} />)}
    <Instances id="Field Company colours" make={ensign} places={OWN_FLAGS} />
    <Parts k="Field drum A" make={drum} p={[-3.25, 0, 3.0]} /><Contact p={[-3.25, 0.004, 3.0]} w={0.95} d={0.9} /><Parts k="Field ammunition chest" make={ammoChest} p={[3.4, 0, 3.0]} r={[0, 0.25, 0]} /><Contact p={[3.4, 0.004, 3.0]} w={1.5} d={1.1} />
    <Parts k="Field mud bank" make={mudBank} /><Parts k="Field hunting lodge" make={lodge} p={[-6.2, yA(-6.2, 24.5) - 0.05, 25.2]} /><Grove /><TreeLine p={[0, 1.5, 56]} w={150} h={13} id={1} back />
    <Parts k="Field ruts A" shadow={false} make={(b) => { for (const s of [-1, 1]) { rut(b, (u) => [2.6 + s * 0.5 + 1.5 * Math.sin(u * 3), 2.6 - 11 * u]); rut(b, (u) => [-2.9 + s * 0.5 - 1.1 * Math.sin(u * 4), 2.6 - 11 * u]); } }} /><Pools id="Field pools march" at={A_POOLS_S} /><primitive object={grass} />
  </>;
};

// ================= THE NAWAB'S 50,000 (shot 9) =================
const LENS: V3 = [0.9, 7.6, 8.4], half = (z: number) => 6 + 0.36 * (LENS[2] - z);       // half the width of the picture at depth z, with a margin
const ELE: (Placement & { v: number })[] = ([[-11.8, -46, 0.25, 0], [-4.4, -44.5, 0.1, 1], [4.6, -45.5, -0.12, 0], [12.4, -45, -0.2, 1], [-17.5, -57, 0.2, 1], [0.3, -59.5, 0, 0], [17.8, -58, -0.25, 0], [-9.4, -71, 0.1, 0], [9.6, -72.5, -0.1, 1], [-24, -76, 0.2, 0], [26, -78, -0.2, 1], [0.2, -88, 0, 1], [-18, -93, 0.1, 1], [18.5, -95, -0.1, 0], [-34, -104, 0.1, 0], [35, -106, -0.1, 0]] as number[][]).map(([x, z, r, v], i) => ({ p: [x, yA(x, z) - 0.03, z] as V3, r: [0, r, 0] as V3, s: 1.18 + 0.1 * hash(i, 3), v }));
const GUNS_E: Placement[] = [-14.6, -7.7, -1.2, 6.9, 14.4, -27, -38, -50, -62, 27, 38, 50, 62].map((x, i) => ({ p: [x, yA(x, -38.5 - (i % 3) * 0.9), -38.5 - (i % 3) * 0.9] as V3, r: [0, (hash(i, 7) - 0.5) * 0.24, 0] as V3, s: 1.08 })).concat([-13.5, 13.2, -26, 26.5, 0].map((x, i) => ({ p: [x, yA(x, -66) + 0.1, -66 - i % 2] as V3, r: [0, 0, 0] as V3, s: 1.1 })));
const YOKES: Placement[] = GUNS_E.slice(0, 9).flatMap((q) => [0, 1].map((k) => ({ p: [q.p[0] + 3.15, q.p[1], q.p[2] - 0.4 - k * 2.6] as V3, r: [0, 0.22, 0] as V3 })));
const OXEN: Placement[] = YOKES.flatMap((q, i) => [-0.62, 0.62].map((d) => ({ p: [q.p[0] + d, q.p[1], q.p[2] - d * 0.2] as V3, r: [0, 0.22 + 0.1 * (hash(i, d + 4) - 0.5), 0] as V3, s: 1.08 })));
const near = (x: number, z: number, m: number) => ELE.some((e) => Math.abs(e.p[0] - x) < m && z - e.p[2] < 3.6 && z - e.p[2] > -2.6);
const HOST_MEN: Man[] = [], BAN: Placement[][] = steps(8).map(() => []), SPEARS: Placement[] = [], HORSES: Placement[][] = steps(4).map(() => []);
for (let row = 0; row < 17; row++) { const z0 = -43 - row * 6.15 - row * row * 0.06; for (let c = -9; c <= 9; c++) {
  const x0 = c * 7.7 + (row % 2) * 3.85, id = row * 31 + c + 9, kind = [0, 2, 4, 1, 7, 5, 3, 6][(c + 40 + row * 3) % 8], kind2 = [3, 1, 2, 4, 5, 6, 0, 7][(id * 5) % 8]; if (Math.abs(x0) > half(z0) + 4) continue;
  const cav = row > 0 && row < 8 && Math.abs(x0) > half(z0) * 0.6 && (row + c) % 2 === 0;
  if (cav) { for (let r = 0; r < 2; r++) for (let q = 0; q < 4; q++) { const x = x0 + (q - 1.5) * 1.65, z = z0 - r * 3.0; if (near(x, z, 2.6)) continue; HORSES[(id + q * (r + 1)) % 4].push({ p: [x, yA(x, z), z], r: [0, -0.35 + 0.5 * hash(id, q + r * 4), 0], s: 1.08 }); HOST_MEN.push({ p: [x, yA(x, z) + 1.3, z + 0.1], k: kind + (q % 2) * 8, s: 1.04, float: true }); } }
  else { const dz = 1.16 + row * 0.02, nr = 4, nc = 6; for (let r = 0; r < nr; r++) for (let q = 0; q < nc; q++) { const n = HOST_MEN.length, x = x0 + (q - (nc - 1) / 2) * 1.08 + (hash(n, 1) - 0.5) * 0.28 + (r % 2) * 0.5, z = z0 - r * dz + (hash(n, 2) - 0.5) * 0.3; if (near(x, z, 2.3)) continue; HOST_MEN.push({ p: [x, yA(x, z) - 0.02, z], k: (hash(n, 5) < 0.84 ? kind : kind2) + (hash(n, 6) < 0.3 ? 8 : 0), s: 1.08 + 0.1 * hash(n, 4) }); } }
  for (const e of [-1, 1]) { const x = x0 + e * 3.2, z = z0 + 0.5; if (!near(x, z, 2.4)) BAN[(kind + (e > 0 ? 3 : 0)) % 8].push({ p: [x, yA(x, z), z], r: [0, -0.3 + 0.6 * hash(id, e + 3), 0], s: 0.95 + 0.4 * hash(id, e + 8) }); }
  for (let q = 0; q < 5; q++) { const x = x0 + (q - 2) * 1.4, z = z0 - 4.4; SPEARS.push({ p: [x, yA(x, z), z], r: [0.06 * (hash(id, q) - 0.5), 0, 0.16 * (hash(id, q + 9) - 0.5)], s: 1 }); }
} }
GUNS_E.forEach((q) => [[-0.95, 1.12, -0.9], [0.95, 1.12, -1.1]].forEach(([x, y, z], i) => HOST_MEN.push({ p: [q.p[0] + x, q.p[1] + y * 1.08, q.p[2] + z], k: i ? 12 : 3, float: true })));
const RIDERS: Man[] = ELE.flatMap((e, i) => { const s = e.s as number, at = (x: number, y: number, z: number, k: number, q: number): Man => { const a = e.r![1]; return { p: [e.p[0] + s * (x * Math.cos(a) + z * Math.sin(a)), e.p[1] + s * y, e.p[2] + s * (z * Math.cos(a) - x * Math.sin(a))], k, s: q, float: true }; }; return [at(-0.28, 3.02, -0.2, (i * 3) % 8, 1.05), at(0.3, 3.02, -0.5, (i * 5 + 2) % 8, 1), at(0, 2.82, 1.05, (i + 4) % 8, 0.95)]; });
const CAMP: Placement[][] = [0, 1, 2].map((v) => steps(9).map((i) => { const x = -58 + i * 14 + v * 4.6, z = -141 - hash(i, v) * 4; return { p: [x, yA(x, z) - 0.1, z] as V3, r: [0, hash(i, v + 2) - 0.5, 0] as V3, s: 1.5 + 0.6 * hash(i, v + 5) }; }));
const FAR_PALMS: Placement[] = steps(13).map((i) => { const x = -54 + i * 9 + hash(i, 41) * 5, z = -150; return { p: [x, yA(x, z) - 0.2, z] as V3, r: [0, i * 2.1, 0] as V3, s: 1.1 + 0.5 * hash(i, 42) }; });
const A_POOLS_N = [[3.9, 0.1, 1.2, 0.7], [-2.9, -2.3, 1.7, 0.9], [2.9, -5.4, 2.1, 1.0], [-1.2, -8.6, 1.5, 0.8], [-5.2, -7.2, 1.8, 0.9], [5.6, -10.5, 2.6, 1.3], [0.9, -14, 2.4, 1.2], [-5.8, -15, 3, 1.4], [8.2, -19, 3, 1.5], [-1.8, -21, 2.6, 1.4], [-10, -23, 3.4, 1.7], [4.0, -26.5, 3.4, 1.6], [-5, -30, 3.2, 1.5], [12, -30, 3.6, 1.8], [-0.1, 1.5, 0.8, 0.4], [-14, -31, 3, 1.6]];
const EnemySide: React.FC<T> = ({ t }) => {
  const [g1, g2] = useMemo(() => [wetGrass(1757, 8200, (r) => { const z = 4.5 - 17 * Math.pow(r(), 1.3), x = (r() - 0.5) * (10 + (8.4 - z) * 0.9); return Math.hypot(x, z) < 0.7 || Math.hypot(x - 1.1, z - 3.8) < 0.75 ? null : [x, z]; }, [0.08, 0.34]), wetGrass(23, 5200, (r) => { const z = -10 - 26 * r(); return [(r() - 0.5) * 2 * half(z), z]; }, [0.22, 0.6])], []);
  const shafts = useMemo(() => [[[-13, 52, -116], 17, 120, -0.3, 0.3], [[3, 52, -122], 7, 120, -0.3, 0.2]] as [V3, number, number, number, number][], []);
  return <>
    {[0, 1].map((v) => <Instances key={v} id={'Field war elephant ' + v} make={(b) => elephant(b, v)} places={useMemo(() => ELE.filter((e) => e.v === v), [v])} />)}
    {ELE.map((e, i) => <Contact key={i} p={[e.p[0], e.p[1] + 0.1, e.p[2]]} w={5} d={5.6} o={0.6} />)}
    <Crowd id="Nawab host" a="host" men={HOST_MEN} t={t} blob={0.55} /><Crowd id="Howdah riders" a="seat" men={RIDERS} t={t} blob={0} />
    {HORSES.map((p, v) => p.length ? <Instances key={v} id={'Field horse ' + v} make={(b) => horse(b, v)} places={p} shadow={false} /> : null)}
    {BAN.map((p, v) => p.length ? <Instances key={v} id={'Field banner ' + v} make={(b) => banner(b, v)} places={p} shadow={false} /> : null)}
    <Instances id="Field long spears" make={longSpear} places={SPEARS} shadow={false} />
    <Instances id="Field stage gun" make={stageGun} places={GUNS_E} /><Instances id="Field draught ox" make={ox} places={OXEN} /><Instances id="Field yoke" make={gunTeamBits} places={YOKES} />
    {GUNS_E.slice(0, 5).map((q, i) => <Contact key={i} p={[q.p[0], 0.03, q.p[2]]} w={5} d={5.4} o={0.55} />)}
    {CAMP.map((p, v) => <Instances key={v} id={'Field far tent ' + v} make={(b) => farTent(b, v)} places={p} shadow={false} />)}<Instances id="Field far palm" make={palm} places={FAR_PALMS} shadow={false} />
    <TreeLine p={[0, yA(0, -160) - 5, -163]} w={240} h={18} /><Shafts at={shafts} />
    {steps(11).map((i) => <Dust key={i} p={[(hash(i, 61) - 0.5) * 70 + t * 0.6 - 18, yA(0, -50 - i * 7.5) + 2.2, -50 - i * 7.5]} w={24} h={5} o={0.13} />)}
    <Parts k="Field ruts N" shadow={false} make={(b) => { for (const s of [-1, 1]) { rut(b, (u) => [3.1 + s * 0.62 + 3.2 * Math.sin(u * 2.6) - 5 * u, 3.4 - 39 * u], 0.36, 150, 60); rut(b, (u) => [-3.4 + s * 0.62 - 2.2 * Math.sin(u * 4.2) - 3 * u, 1.4 - 37 * u], 0.36, 150, 60); } }} />
    <Pools id="Field pools wait" at={A_POOLS_N} /><primitive object={g1} /><primitive object={g2} />
  </>;
};

// ================= ZONE B: Mir Jafar's post (shots 10 and 12) and the great gun (shot 11) =================
const ELE_B: Placement[] = [[196.6, -18.5, 0.3], [205.2, -16.5, -0.25], [213.5, -19, -0.5], [225, -31, -0.5]].map(([x, z, r]) => ({ p: [x, yB(x, z) - 0.03, z] as V3, r: [0, r, 0] as V3, s: 1.12 }));
const B_MEN: Man[] = [], B_BAN: Placement[][] = steps(8).map(() => []), B_HORSE: Placement[][] = steps(4).map(() => []), B_HMEN: Man[] = [];
for (let row = 0; row < 8; row++) { const z0 = -5.6 - row * 4.7; for (let c = -4; c <= 8; c++) { const x0 = 200 + c * 5.5 + (row % 2) * 2.75, d = 4.6 - z0, inA = Math.abs(x0 - 199.9) < 0.33 * d + 3.5, inB = x0 > 191.4 + 0.22 * d - 2 && x0 < 191.4 + 1.14 * d + 3; if (!inA && !inB) continue;
  const id = row * 17 + c + 4, kind = [4, 0, 2, 1, 5, 7, 6, 3][(c + 12 + row * 3) % 8], far = (x: number, z: number) => !ELE_B.some((e) => Math.abs(e.p[0] - x) < 2.3 && z - e.p[2] < 3.8 && z - e.p[2] > -2.6);
  if (row > 1 && (id * 7) % 5 === 0) { for (let q = 0; q < 3; q++) { const x = x0 + (q - 1) * 1.6, z = z0 - 1.2; if (!far(x, z)) continue; B_HORSE[(id + q) % 4].push({ p: [x, yB(x, z), z], r: [0, 0.4 * (hash(id, q) - 0.5), 0] }); B_HMEN.push({ p: [x, yB(x, z) + 1.2, z + 0.1], k: kind, float: true }); } }
  else for (let r = 0; r < 3; r++) for (let q = 0; q < 5; q++) { const n = B_MEN.length, x = x0 + (q - 2) * 0.94 + (hash(n, 1) - 0.5) * 0.12, z = z0 - r * 1.12 + (hash(n, 2) - 0.5) * 0.14; if (far(x, z)) B_MEN.push({ p: [x, yB(x, z) - 0.01, z], k: (hash(n, 3) < 0.86 ? kind : (n * 3) % 8) + (hash(n, 4) < 0.3 ? 8 : 0), s: 0.97 + 0.07 * hash(n, 5) }); }
  const bx = x0 + 2.75, bz = z0 + 0.4; if (far(bx, bz) && row > 0) B_BAN[(kind + row) % 8].push({ p: [bx, yB(bx, bz), bz], r: [0, -0.2 + 0.4 * hash(id, 3), 0], s: 0.9 + 0.2 * hash(id, 7) }); } }
const B_SEAT: Man[] = B_MEN.map((m, i) => ({ ...m, p: [m.p[0], m.p[1] - SEAT_DROP * (m.s ?? 1), m.p[2] + (hash(i, 9) - 0.5) * 0.12], k: m.k })), B_STAND = B_MEN.concat(B_HMEN), B_SIT_DOWN = B_SEAT.concat(B_HMEN.map((m) => ({ ...m, p: [m.p[0] + 0.1, m.p[1] - 1.2 - SEAT_DROP, m.p[2] + 1.75] as V3, float: false })));
const B_RIDERS: Man[] = ELE_B.flatMap((e, i) => { const a = e.r![1], s = 1.12; return [[-0.28, 3.02, -0.2], [0.3, 3.02, -0.5], [0, 2.82, 1.05]].map(([x, y, z], k) => ({ p: [e.p[0] + s * (x * Math.cos(a) + z * Math.sin(a)), e.p[1] + s * y, e.p[2] + s * (z * Math.cos(a) - x * Math.sin(a))] as V3, k: (i * 3 + k * 2) % 8, float: true })); });
const B_POOLS = [[198.2, 1.75, 0.62, 0.3], [201.9, 1.5, 0.7, 0.34], [197.2, -2.6, 0.9, 0.4], [203.6, -1.9, 1.0, 0.45], [192.3, 1.9, 0.95, 0.42], [194.9, 2.15, 0.6, 0.26], [190.6, -1.8, 1.2, 0.6], [196.9, 1.3, 0.5, 0.24], [204.5, 1.2, 1, 0.4]];
// the standard behind him: green silk, a gold sun and fringe
const standard = (b: Build) => { banner(b, 4); };

// the shot: a hard flash, a rolling cloud to the left, a spray of sparks. MUZ = the muzzle in the world
const GS = 0.76, GX = GUN_B[0] + 0.5, MUZ: V3 = [GX - 2.63 * GS, 1.3 * GS + 0.07, GUN_B[2]];   // the gun stands a little right of the contract and smaller, so the beast's mouth is inside the frame
const star = (b: Build) => { const m = both(glow('#FFD27A', 9)), core = both(glow('#FFF6DC', 12)); for (let k = 0; k < 3; k++) sheet(b, 36, 1, (u, v) => { const a = u * TAU, r = v * (Math.round(u * 36) % 4 === 0 ? 1.5 : Math.round(u * 36) % 4 === 2 ? 0.95 : 0.4) * (0.8 + 0.4 * hash(Math.round(u * 36), k)); return k === 0 ? [0, Math.cos(a) * r, Math.sin(a) * r] : k === 1 ? [-0.5 + Math.sin(a) * r * 1.1, Math.cos(a) * r, 0] : [-0.5 + Math.sin(a) * r * 1.1, 0, Math.cos(a) * r]; }, m); b.ball([-0.25, 0, 0], [0.62, 0.42, 0.42], core, 14); taper(b, [[0.1, 0, 0], [-0.9, 0, 0], [-2.1, 0.03, 0]], [0.2, 0.42, 0.02], m, 8, 10); };
const Blast: React.FC<T> = ({ t }) => {
  const a = t - FIRE; if (a < -1e-6) return null; const x0 = MUZ[0] + gunKick(t) * 0.6, fr = Math.round(a / F);
  return <>
    {fr < 2 && <Parts k="Field muzzle flash" make={star} p={[x0 - 0.1, MUZ[1], MUZ[2]]} r={[fr * 0.5, 0, 0]} s={fr ? 1.25 : 0.95} shadow={false} receive={false} />}
    {steps(44).map((i) => { const born = i < 30 ? 0 : (i - 30) * 0.012, q = a - born; if (q < 0.02) return null; const sp = 1.2 + 4.6 * hash(i, 81), th = (hash(i, 82) - 0.5) * 1.5, ph = (hash(i, 83) - 0.22) * 1.5, k = (1 - Math.exp(-q * 4.2)) / 4.2, p: V3 = [x0 - Math.cos(th) * Math.cos(ph) * sp * k * 1.1 - 0.25 + 0.5 * q * hash(i, 88), Math.max(0.35, MUZ[1] + Math.sin(ph) * sp * k + 0.5 * q * q + 0.25 * q), MUZ[2] + Math.sin(th) * sp * k * 0.85]; const grow = 0.45 + 3.6 * (1 - Math.exp(-q * 3)) * (0.6 + 0.6 * hash(i, 84)), hot = cl(1 - q / 0.16);
      return <sprite key={i} position={p} scale={[grow, grow, 1]} renderOrder={6} userData={{ auditSkip: true }}><spriteMaterial name="Gun smoke" map={spriteTexture()} rotation={hash(i, 85) * 6 + q * (hash(i, 86) - 0.5) * 2} color={new THREE.Color(['#e9e2dc', '#b4adbd', '#d3ccd2', '#938da2'][i % 4]).lerp(new THREE.Color('#ffb45a'), hot)} transparent opacity={0.66 * cl(q / 0.05) * Math.pow(cl(1 - q / (1.15 + 0.35 * hash(i, 87))), 0.8)} depthWrite={false} fog={false} /></sprite>; })}
    {a < 0.62 && steps(46).map((i) => { const v = 6 + 11 * hash(i, 91), th = (hash(i, 92) - 0.5) * 0.9, ph = (hash(i, 93) - 0.3) * 0.9, dx = -Math.cos(th) * Math.cos(ph), dy = Math.sin(ph), dz = Math.sin(th), at = (q: number): V3 => [x0 + dx * v * q, MUZ[1] + dy * v * q - 4.9 * q * q, MUZ[2] + dz * v * q], p = at(a), b0 = at(Math.max(0, a - 0.022)); if (p[1] < 0.02 || a > 0.25 + 0.35 * hash(i, 94)) return null; const d = new THREE.Vector3(p[0] - b0[0], p[1] - b0[1], p[2] - b0[2]), l = d.length() || 0.02; return <mesh key={'s' + i} position={[(p[0] + b0[0]) / 2, (p[1] + b0[1]) / 2, (p[2] + b0[2]) / 2]} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())} material={glow('#FFB040', 7)} userData={{ auditSkip: true }}><cylinderGeometry args={[0.012, 0.004, Math.max(l, 0.04), 4]} /></mesh>; })}
  </>;
};
// cannonballs in "sat": one low bounce behind the chair; the mud they throw lands and stays
const BOUNCE: [number, number][] = [[199.15, -2.15], [201.45, -2.3], [198.75, -2.4], [201.95, -2.1]], BR = 0.13;
const ballAt = (q: number, i: number): V3 => { const [bx, bz] = BOUNCE[i], x = lerp(193, 207, q), ub = (bx - 193) / 14, y = q < ub ? BR + 1.75 * (1 - (q / ub) ** 1.7) : BR + 1.5 * Math.sin((Math.PI * Math.min(1, ((q - ub) / (1 - ub)) * 0.8))); return [x, y, bz]; };
const CLOD: Model = (b) => b.geo(new THREE.IcosahedronGeometry(1, 0), photo('redsoil', '#6f4630', 0.02, 0.5));
const Shot: React.FC<{ t: number; i: number }> = ({ t, i }) => { const q = (t - BALLS[i]) / 0.5, [bx, bz] = BOUNCE[i], ub = (bx - 193) / 14, age = t - BALLS[i] - ub * 0.5; if (q < 0) return null;
  const ball = colour('Cannonball', '#16161c', 0.35, 0.3);
  return <>{q <= 1 && <>{[0, 1, 2].map((k) => { const p = ballAt(Math.max(0, q - k * 0.026), i); return <mesh key={k} position={p} material={k ? trail[k - 1] : ball} castShadow={!k} userData={{ auditSkip: true }}><sphereGeometry args={[BR * (1 - k * 0.16), 18, 12]} /></mesh>; })}</>}
    {age >= 0 && <>
      <mesh position={[bx, 0.022, bz]} rotation={[-Math.PI / 2, 0, i]} scale={[0.72 * sm(age / 0.12) + 0.05, 0.42 * sm(age / 0.12) + 0.05, 1]} material={splat()} renderOrder={2} userData={{ auditSkip: true }}><planeGeometry args={[2, 2]} /></mesh>
      {steps(30).map((k) => { const a = hash(k, 101 + i) * TAU, v = 0.5 + 1.5 * hash(k, 111 + i), vy = 2.2 + 3.4 * hash(k, 121 + i), s = 0.022 + 0.05 * hash(k, 131 + i) ** 2, T1 = (vy + Math.sqrt(vy * vy)) / 9.81, u = Math.min(age, T1); return <Parts key={k} k="Field clod" make={CLOD} p={[bx + (Math.cos(a) * v + 0.7) * u, Math.max(s * 0.4, vy * u - 4.905 * u * u), bz + Math.sin(a) * v * 0.55 * u]} r={[u * 9 + k, k, u * 7]} s={u < T1 ? s : [s * 1.3, s * 0.6, s * 1.3]} />; })}
      {age < 0.5 && steps(7).map((k) => <Dust key={'m' + k} p={[bx + (k - 3) * 0.16 * (1 + age * 3) + 0.4 * age, 0.2 + age * (1.6 + hash(k, 3)) - 2 * age * age, bz]} w={0.4 + age * 1.5} h={0.5 + age * 1.5} o={0.7 * (1 - age / 0.5)} c="#8a6a52" />)}
    </>}</>; };
const trail = [0.35, 0.16].map((o) => named(new THREE.MeshBasicMaterial({ color: '#20202a', transparent: true, opacity: o, depthWrite: false }), 'Cannonball smear'));
let SPL: THREE.Material | null = null;
const splat = () => { if (!SPL) { const tx = ct('Field mud splat', 256, 256, (g, r) => { g.translate(128, 128); g.fillStyle = '#4a2f20'; for (let i = 0; i < 46; i++) { const a = r() * TAU, d = 30 + r() * 80; g.save(); g.rotate(a); g.beginPath(); g.ellipse(d * 0.6, 0, d * 0.62, 3 + r() * 9, 0, 0, 7); g.fill(); g.beginPath(); g.arc(d + 8, 0, 2 + r() * 6, 0, 7); g.fill(); g.restore(); } g.beginPath(); g.arc(0, 0, 46, 0, 7); g.fill(); g.fillStyle = '#2c1b14'; g.beginPath(); g.ellipse(0, 0, 30, 30, 0, 0, 7); g.fill(); }); SPL = named(new THREE.MeshStandardMaterial({ map: tx, transparent: true, roughness: 0.35, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }), 'Mud splat'); } return SPL; };

const Post: React.FC<T> = ({ t }) => {
  const n = shotNo(t), gun = n === 11, sits = jafarSits(t);
  const [grass, blown] = useMemo(() => [wetGrass(801, 8600, (r) => { const x = 188 + r() * 18, z = 3.4 - 11 * Math.pow(r(), 1.25); const rug = Math.abs(x - 200) < 1.6 && Math.abs(z) < 1.2, carriage = x > 192.9 && x < 196.8 && Math.abs(z + 0.4) < 1.15, lens = Math.hypot(x - 199.8, z - 3.8) < 0.9 || Math.hypot(x - 191.7, z - 4.4) < 1.1, fan = x < 192.6 && Math.abs(z + 0.4) < 1.4, spies = x > 196.9 && x < 199 && z > 0.1 && z < 0.8; return rug || carriage || lens || fan || spies ? null : [x, z]; }, [0.07, 0.3], yB), wetGrass(802, 1500, (r) => [188 + r() * 4.6, -0.4 + (r() - 0.5) * 2.8], [0.12, 0.32])], []);
  const k = t >= FIRE ? sm((t - FIRE) / 0.07) : 0; blown.matrixAutoUpdate = false; blown.matrix.set(1, -0.95 * k, 0, 0, 0, lerp(1, 0.3, k), 0, 0, 0, 0, 1, 0, 0, 0, 0, 1); blown.matrixWorldNeedsUpdate = true;
  const shafts = useMemo(() => [[[193, 26, -54], 9, 66, -0.3, 0.26]] as [V3, number, number, number, number][], []);
  return <>
    <Crowd id={sits ? 'Jafar ranks seated' : 'Jafar ranks'} key={sits ? 1 : 0} a={sits ? 'seat' : 'host'} men={sits ? B_SIT_DOWN : B_STAND} t={t} shadow blob={0.55} /><Crowd id="Jafar howdah riders" a="seat" men={B_RIDERS} t={t} blob={0} />
    <Instances id="Field war elephant 1" make={(b) => elephant(b, 1)} places={ELE_B} />{ELE_B.map((e, i) => <Contact key={i} p={[e.p[0], e.p[1] + 0.2, e.p[2]]} w={5} d={5} o={0.55} />)}
    {B_HORSE.map((p, v) => p.length ? <Instances key={v} id={'Field horse ' + v} make={(b) => horse(b, v)} places={p} shadow={false} /> : null)}{B_BAN.map((p, v) => p.length ? <Instances key={v} id={'Field banner ' + v} make={(b) => banner(b, v)} places={p} shadow={false} /> : null)}
    <Parts k="Field rug" make={fieldRug} p={[JAFAR[0], 0, 0]} shadow={false} /><Contact p={[CHAIR_B[0], 0.03, CHAIR_B[2] - 0.42]} w={1.1} d={0.85} /><Parts k="Field camp chair" make={campChair} p={[CHAIR_B[0], 0.015, CHAIR_B[2] - 0.14]} />
    <Parts k="Field tea table" make={brassTable} p={[200.95, 0.02, 0.15]} /><Contact p={[200.95, 0.03, 0.15]} w={0.75} d={0.6} /><Parts k="Field parasol" make={parasol} p={[200.75, 0, -0.75]} /><Contact p={[200.75, 0.03, -0.75]} w={0.4} d={0.35} />
    <Parts k="Field Jafar standard" make={standard} p={[198.7, 0, -1.35]} r={[0, Math.PI + 0.25, 0]} /><Contact p={[198.7, 0.01, -1.35]} w={0.4} d={0.35} />
    <Contact p={[GX + 0.1 + gunKick(t), 0.075, GUN_B[2]]} w={3.0} d={1.9} o={0.6} /><Parts k="Field gun tools" make={gunTools} p={GUN_B} /><Parts k="Field great gun" make={greatGun} p={[GX + gunKick(t), 0.07, GUN_B[2]]} s={GS} /><Contact p={[193.65, 0.01, 1.02]} w={1.5} d={1.4} />
    {[[190.7, -2.5], [191.75, -2.75], [197.6, -3.0]].map(([x, z], i) => <group key={i} position={[x, 0, z]} rotation={[0, i * 1.3, 0]}><Contact p={[0, 0.01, 0]} w={1.15} d={1.1} /><Parts k="Field gabion" make={gabion} /></group>)}
    <TreeLine p={[208, yB(208, -62) - 2, -64]} w={130} h={9} id={0} /><Shafts at={shafts} />{steps(5).map((i) => <Dust key={i} p={[192 + i * 9 + t * 0.4 - 14, 3 + i * 0.5, -15 - i * 5]} w={15} h={4} o={0.16} />)}
    <Parts k="Field ruts B" shadow={false} make={(b) => { for (const s of [-1, 1]) rut(b, (u) => [197.0 + 12 * u, -1.9 + s * 0.45 - 1.6 * u + 0.4 * Math.sin(u * 5)], 0.3, 60, 14); }} /><Pools id="Field pools post" at={B_POOLS} /><primitive object={grass} /><primitive object={blown} />
    {gun && <Blast t={t} />}{n === 12 && BALLS.map((_, i) => <Shot key={i} t={t} i={i} />)}
  </>;
};

export const Field: React.FC<{ t: number }> = ({ t }) => {
  const n = shotNo(t), a = n < 10, m = useMemo(soil, []);
  const g = useMemo(() => a ? ground(0, [-178, 70], yA, (x, z) => sm((-37 - z) / 6) * 0.75 + (z > 2.8 && z < 17 ? 0.35 : 0)) : ground(ZB, [-75, 30], yB, (x, z) => sm((-4.6 - z) / 4) * 0.6), [a]);
  return <><Sky x={a ? 0 : ZB} /><mesh geometry={g} material={m} receiveShadow />{n === 8 ? <OwnSide t={t} /> : n === 9 ? <EnemySide t={t} /> : <Post t={t} />}</>;
};
void CUT;
