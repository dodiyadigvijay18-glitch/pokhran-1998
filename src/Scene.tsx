// LIGHT, CARDS AND PICTURE. Late afternoon, August: a low warm sun over the lens's left shoulder reaches under the raised tent front; three candles on the table.
import React, { useMemo } from 'react';
import { getInputProps } from 'remotion';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { setAt, CUT, shotNo, V3, F, camAt, camPrev, MOVERS, SUN, CANDLES, hopY, tentT, cartZ, hitchZ, CART, cliveAt, PLOP, WHIP } from './cues';
import type { Actor } from './cast';
import { castMotion } from './motion';
import { charTexture, setFrame, setLook, CW, CH, PX, OY, FEET } from './draw';
import { LitCard, LightPost, setCardLights, lightSide, CardLight } from './lightkit';
import { AuditPass, AUDIT } from './audit';
import { World } from './World';
import { dusk, doorOpen, gunKick, FIRE, ZB } from './layout';
import { Story } from './story';
import { redraw } from './art';

const AUDIT_ON = !!(getInputProps() as { audit?: boolean }).audit;
const sunT = new THREE.Object3D();
const Rig: React.FC<{ t: number }> = ({ t }) => {
  const { gl, scene, camera, advance } = useThree(); redraw.fn = () => advance(performance.now());   // draw again once the photo plates are in
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
  useMemo(() => { scene.environment = new THREE.PMREMGenerator(gl).fromScene(new RoomEnvironment(), 0.04).texture; }, [gl, scene]); scene.environmentIntensity = 0.3;
  const c = camAt(t), cam = camera as THREE.PerspectiveCamera;
  cam.position.set(...c.p); cam.up.set(0, 1, 0); cam.lookAt(...c.l); if (c.r) cam.rotateZ(c.r); cam.near = 0.1; cam.far = 400; cam.fov = c.f; cam.updateProjectionMatrix(); return null;
};
let POOL: THREE.Texture | null = null;
const pool = () => { if (POOL) return POOL; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!, r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,0.9)'); r.addColorStop(0.45, 'rgba(255,255,255,0.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return (POOL = new THREE.CanvasTexture(c)); };
const Card: React.FC<{ a: Actor; cam: V3 }> = ({ a, cam }) => { const s = a.s ?? 1; return <>
  <LitCard id={a.id} tex={charTexture({ ...a.spec, shadeSide: lightSide(a.pos, cam) > 0 ? -1 : 1 })} base={a.pos} w={(CW / PX) * s} h={(CH / PX) * s} yOff={(-(CH - (OY + FEET)) / PX) * s} pivot={a.pivot ?? 1} roll={a.roll ?? 0} cam={cam} shadow={!a.noShadow} tilt={a.tilt ?? 0} texPx={[CW, CH]} />
  {!a.air && <mesh position={[a.pos[0], a.pos[1] + 0.012, a.pos[2]]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={2} userData={{ auditSkip: true }}><planeGeometry args={[0.66 * s, 0.36 * s]} /><meshBasicMaterial map={pool()} color="#1A0E38" transparent opacity={0.6} depthWrite={false} /></mesh>}
</>; };
// LIGHT PER PLACE. sun = direction toward it, sc = the point the shadow map is centred on, lamps = visible sources (the first light in `cards` throws the cards' shadows)
type Lamp = { pos: V3; col: string; i: number; dist?: number; rim?: number; fill?: boolean };
type Mood = { sun: V3; col: string; i: number; rim?: number; sc: V3; hemi: [string, string, number]; fog: [string, number, number]; amb: string; ambI: number; level: number; bloom: number; lamps?: Lamp[]; floors?: string[]; probe: V3; key: string; keyLamp?: boolean };
const moodAt = (t: number): Mood => {
  const k = setAt(t), n = shotNo(t), fl = 1 + 0.06 * Math.sin(t * 23) + 0.04 * Math.sin(t * 37 + 1);
  if (k === 'london') return dusk(t)
    ? { sun: [-0.45, 0.5, 0.75], col: '#A8B2FF', i: 1.35, sc: [1.5, 2, 1], hemi: ['#4C5CD0', '#2E2250', 0.8], fog: ['#4A4C8C', 22, 95], amb: '#C0BAFF', ambI: 0.26, level: 1.0, bloom: 0.4, lamps: [{ pos: [0, 3.05, 0.75], col: '#FFB45C', i: 26, dist: 14, rim: 1.2 }, { pos: [1.3, 0.9, 3.2], col: '#FFC24A', i: 7, dist: 7, fill: true }], probe: [1, 2, 4], key: 'lonDusk' }
    : { sun: [-0.5, 0.62, 0.62], col: '#FFEBCB', i: 3.2, sc: [1.2, 2, 1], hemi: ['#98A4FF', '#7A668C', 1.0], fog: ['#D9DDEA', 26, 110], amb: '#DCDCFF', ambI: 0.46, level: 1.3, bloom: 0.16, probe: [1, 2, 4], key: 'lonDay' };
  if (k === 'palace') { const op = doorOpen(t) / 1.35; return { sun: [-0.78, 0.48, 0.34], col: '#FFE6BC', i: 2.5, rim: 0, sc: [0, 1.5, -1], hemi: ['#6068E8', '#43306E', 0.75], fog: ['#4A3A6A', 14, 60], amb: '#B4AEFF', ambI: 0.2, level: 1.4, bloom: 0.2,
    lamps: [{ pos: [-2.55, 2.15, -3.1], col: '#FFB25E', i: 9 * fl, dist: 9, rim: 0.2 }, { pos: [2.55, 2.15, -3.1], col: '#FFB25E', i: 9 * fl, dist: 9, rim: 0.2 }, { pos: [5.7, 2.2, -0.5], col: '#FFC65A', i: 34 * op + 0.01, dist: 9, rim: 0.8 }], floors: ['palaceFloor'], probe: [0, 1.8, 0.5], key: 'palace' }; }
  if (k === 'durbar') return { sun: [-0.5, 0.66, 0.56], col: '#FFEDCB', i: 3.4, sc: [0.8, 1.5, -1], hemi: ['#8A94FF', '#8A607C', 0.95], fog: ['#F0D8B8', 28, 130], amb: '#D8D2FF', ambI: 0.44, level: 1.3, bloom: 0.18, probe: [1, 1.6, 2], key: 'durbar' };
  if (k === 'bank') return t >= CUT.cloth
    ? { sun: [0.62, 0.4, 0.62], col: '#FFCE8C', i: 3.3, rim: 0.3, sc: [0.8, 1.5, -1], hemi: ['#7C80F0', '#7A4E78', 0.85], fog: ['#F2C79A', 24, 110], amb: '#C4B8FF', ambI: 0.36, level: 1.22, bloom: 0.24, probe: [0.5, 1.6, 2.5], key: 'bankEve' }
    : { sun: [0.5, 0.64, 0.58], col: '#FFEED0', i: 3.3, sc: [0.3, 2, -2.2], hemi: ['#8E9CFF', '#6E6488', 1.0], fog: ['#CFE0EC', 30, 130], amb: '#DADCFF', ambI: 0.46, level: 1.3, bloom: 0.16, probe: [0.5, 1.6, 2.5], key: 'bankDay' };
  if (k === 'field') { const flash = t >= FIRE && t < FIRE + 0.2 ? 60 * (1 - (t - FIRE) / 0.2) : 0; return { sun: n === 8 ? [-0.55, 0.62, -0.56] : [-0.55, 0.6, 0.58], col: '#FFE9C0', i: 2.7, sc: n === 8 ? [0, 1, 3.5] : n === 9 ? [0, 1, 0] : [ZB - 1.5, 1, -2], hemi: ['#8A9CF0', '#5C6A6E', 1.05], fog: ['#B9C7D2', n === 9 ? 60 : 34, n === 9 ? 330 : 175], amb: '#D6DCFF', ambI: 0.48, level: 1.26, bloom: 0.2,
    lamps: flash ? [{ pos: [ZB - 7.1 + gunKick(t), 1.06, -0.1], col: '#FFB050', i: flash, dist: 16, rim: 2 }] : undefined, probe: n < 10 ? [0, 1.6, 0] : [ZB, 1.6, 2], key: n < 10 ? 'fieldA' : 'fieldB' }; }
  const tt = tentT(t), cnd: V3 = [CANDLES[0][0], CANDLES[0][1] + hopY(tt, 0) * 0.33, CANDLES[0][2]];
  return { sun: SUN, col: '#FFE2B4', i: 3.4, sc: [1.2, 1.5, -0.5], hemi: ['#8A90FF', '#7A5A86', 0.95], fog: ['#E9CFAE', 30, 150], amb: '#CFCBFF', ambI: 0.42, level: 1.28, bloom: 0.2, lamps: [{ pos: cnd, col: '#FF9A3C', i: 1.6 * fl, dist: 5, fill: true }], probe: [0.4, 2.2, 1.6], key: 'tent' };
};
export const Scene: React.FC<{ t: number; frame: number }> = ({ t, frame }) => {
  setFrame(frame); setLook('inked', false);
  const c = camAt(t), pv = camPrev(t), actors = castMotion(t, c.p), m = moodAt(t); AUDIT.actors = actors;
  const cards: CardLight[] = [{ dir: m.sun, col: m.col, cardCol: '#FFF0DA', i: m.i, rim: m.rim ?? 0 }, ...(m.lamps ?? []).filter((l) => l.i > 0.1).map((l) => ({ pos: l.pos, col: l.col, i: l.i * 0.6, rim: l.rim ?? 0, fill: l.fill }))];
  setCardLights(cards, { amb: m.amb, ambI: m.ambI, at: actors[0]?.pos ?? [0, 0, 0], level: m.level });
  const hook = t < CUT.shop, cv = hook ? (hitchZ(t) - hitchZ(t - F)) / F : 0, cart = cv > 0.3 ? [{ c: [CART.x, 4.5, cartZ(t)] as V3, h: [2.2, 4.9, 3] as V3, v: [0, 0, cv] as V3 }] : [];
  const ca = cliveAt(t), cb = cliveAt(t - F), run = t > PLOP + 0.2 && t < WHIP ? [{ c: [ca[0], 1.1, ca[2]] as V3, h: [0.75, 1.25, 0.2] as V3, v: ca.map((x, i) => (x - cb[i]) / F) as V3 }] : [];   // he stays sharp while he runs
  const movers = [...cart, ...run, ...MOVERS.flatMap((q) => { const a = q.at(t), b = q.at(t - F); if (!a || !b) return []; const v = a.map((x, i) => (x - b[i]) / F) as V3; return Math.hypot(...v) > 0.3 ? [{ c: a, h: [q.down + 0.5, q.down + 0.2, q.down + 0.5] as V3, v }] : []; })].slice(0, 4);
  const far = 45;
  return <>
    <Rig t={t} /><fog attach="fog" args={m.fog} /><hemisphereLight args={m.hemi} /><primitive object={sunT} position={m.sc} />
    {[0, 1, 2].map((i) => { const l = m.lamps?.[i]; return <pointLight key={i} position={l?.pos ?? [0, -50, 0]} color={l?.col ?? '#000'} intensity={l?.i ?? 0} distance={l?.dist ?? 1} decay={2} />; })}
    <directionalLight target={sunT} position={[m.sc[0] + m.sun[0] * far, m.sc[1] + m.sun[1] * far, m.sc[2] + m.sun[2] * far]} intensity={m.i} color={m.col} castShadow shadow-mapSize-width={4096} shadow-mapSize-height={4096} shadow-normalBias={0.02} shadow-bias={-0.0004} shadow-radius={2.5} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={11} shadow-camera-bottom={-9} shadow-camera-near={10} shadow-camera-far={90} />
    <World t={t} /><Story t={t} />
    {actors.map((a) => <Card key={a.id} a={a} cam={c.p} />)}
    {AUDIT_ON ? <AuditPass frame={frame} /> : <LightPost fd={c.fd} ap={c.ap} bloom={m.bloom} probe={m.probe} pkey={m.key} floors={m.floors} blur={{ prev: { p: pv.p, l: pv.l, f: pv.f, r: pv.r }, dt: F, movers }} />}
  </>;
};
