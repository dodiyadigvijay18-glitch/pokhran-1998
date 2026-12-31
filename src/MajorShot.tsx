import React, { useEffect, useMemo } from 'react';
import {
  AbsoluteFill,
  Composition,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { Canvas, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  CW,
  CH,
  FEET,
  PX,
  SIGN_FONT,
  CharSpec,
  charTexture,
  setFrame,
  setLook,
} from './draw';
import { LitCard, setCardLights } from './lightkit';
import {
  boardTex,
  ct,
  glowTex,
  ironTex,
  plankTex,
  starTex,
  steelTex,
} from './tex2';

const FPS = 30;
const TOTAL_FRAMES = 135;
const CHAR_W = CW / PX;
const CHAR_H = CH / PX;
const CHAR_YOFF = 0.0;

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const easeOut = Easing.out(Easing.cubic);
const easeInOut = Easing.inOut(Easing.cubic);

const VO_WORDS = [
  { w: 'The', s: 0.05, e: 0.22 },
  { w: 'Pakistani', s: 0.22, e: 0.72 },
  { w: 'Army', s: 0.72, e: 1.05 },
  { w: 'literally', s: 1.05, e: 1.50 },
  { w: 'promoted', s: 1.50, e: 1.98 },
  { w: 'an', s: 1.98, e: 2.12 },
  { w: 'Indian', s: 2.12, e: 2.52 },
  { w: 'spy', s: 2.52, e: 2.95 },
  { w: 'to', s: 2.95, e: 3.08 },
  { w: 'the', s: 3.08, e: 3.20 },
  { w: 'rank', s: 3.20, e: 3.55 },
  { w: 'of', s: 3.55, e: 3.70 },
  { w: 'Major!', s: 3.70, e: 4.35 },
];

const makeMapTex = () =>
  ct(
    'ghq_green_map',
    1024,
    640,
    (g, r) => {
      g.fillStyle = '#254330';
      g.fillRect(0, 0, 1024, 640);
      for (let i = 0; i < 650; i++) {
        g.fillStyle =
          r() > 0.5 ? 'rgba(220,245,215,0.035)' : 'rgba(10,22,14,0.06)';
        g.fillRect(r() * 1024, r() * 640, 2 + r() * 10, 2 + r() * 10);
      }
      g.strokeStyle = 'rgba(170,220,175,0.18)';
      g.lineWidth = 2;
      for (let x = 0; x <= 1024; x += 96) {
        g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 640); g.stroke();
      }
      for (let y = 0; y <= 640; y += 80) {
        g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke();
      }
      g.strokeStyle = 'rgba(128,195,136,0.34)';
      g.lineWidth = 3;
      const drawLoop = (cx: number, cy: number, rx: number, ry: number) => {
        for (let k = 0; k < 4; k++) {
          const s = 1 - k * 0.2;
          g.beginPath(); g.ellipse(cx, cy, rx * s, ry * s, 0.25, 0, Math.PI * 2); g.stroke();
        }
      };
      drawLoop(310, 290, 190, 130);
      drawLoop(710, 355, 175, 115);
      g.strokeStyle = '#C94C4C';
      g.lineWidth = 6;
      g.setLineDash([18, 12]);
      g.beginPath();
      g.moveTo(120, 560);
      g.bezierCurveTo(340, 420, 520, 390, 640, 240);
      g.bezierCurveTo(730, 140, 820, 120, 940, 80);
      g.stroke();
      g.setLineDash([]);
      const pins: [number, number, string][] = [
        [280, 260, '#E8C55A'], [490, 315, '#E05353'],
        [690, 200, '#E8C55A'], [755, 360, '#F0EFEA'],
      ];
      for (const [px, py, col] of pins) {
        g.fillStyle = '#1A1714'; g.beginPath(); g.arc(px + 2, py + 3, 12, 0, Math.PI * 2); g.fill();
        g.fillStyle = col; g.beginPath(); g.arc(px, py, 10, 0, Math.PI * 2); g.fill();
        g.strokeStyle = '#1A1714'; g.lineWidth = 3; g.stroke();
      }
      g.fillStyle = 'rgba(18,32,22,0.82)'; g.fillRect(28, 24, 420, 62);
      g.strokeStyle = '#A8C69F'; g.lineWidth = 3; g.strokeRect(28, 24, 420, 62);
      g.fillStyle = '#E6F0DD'; g.font = `800 30px "${SIGN_FONT}", sans-serif`;
      g.fillText('SECTOR COMMAND MAP', 46, 66);
      g.strokeStyle = '#1A1714'; g.lineWidth = 10; g.strokeRect(5, 5, 1014, 630);
    },
    { srgb: true }
  );

const EngineActor: React.FC<{
  id: string;
  spec: CharSpec;
  base: [number, number, number];
  cam: [number, number, number];
  frameKey: string;
  dim?: number;
}> = ({ id, spec, base, cam, frameKey, dim = 1 }) => {
  const tex = useMemo(() => {
    setLook('inked', true);
    return charTexture(spec);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frameKey]);
  useEffect(() => () => { tex.dispose(); }, [tex]);
  return (
    <LitCard
      id={id}
      tex={tex}
      base={base}
      w={CHAR_W}
      h={CHAR_H}
      yOff={CHAR_YOFF}
      cam={cam}
      dim={dim}
      shadow={true}
      texPx={[CW, CH]}
    />
  );
};

const SceneRig: React.FC<{
  camPos: [number, number, number];
  lookAt: [number, number, number];
  roll: number;
  lampPower: number;
}> = ({ camPos, lookAt, roll, lampPower }) => {
  const { camera } = useThree();
  useEffect(() => {
    camera.position.set(camPos[0], camPos[1], camPos[2]);
    camera.lookAt(lookAt[0], lookAt[1], lookAt[2]);
    camera.rotation.z += roll;
    camera.updateMatrixWorld();
    setCardLights(
      [
        { pos: [-0.95, 1.55, 0.35], dir: [0.4, -0.45, -0.5], col: '#FFD491', i: lampPower * 1.4, rim: 0.35, cardCol: '#FFE4B5' },
        { pos: [1.6, 2.8, 3.2], dir: [-0.25, -0.35, -0.85], col: '#FFF5E4', i: 1.05, fill: true, cardCol: '#FFF8EC' },
      ],
      { amb: '#5E6B5C', ambI: 0.72, at: [0, 1.3, 0], level: 0.95 }
    );
  }, [camera, camPos, lookAt, roll, lampPower]);
  return null;
};

const OfficeWorld: React.FC<{ t: number }> = ({ t }) => {
  const woodWall = useMemo(() => plankTex('ghq_wall_wood', '#5B402D', 512, 256), []);
  const deskWood = useMemo(() => plankTex('ghq_desk_wood', '#6E4528', 512, 256), []);
  const floorWood = useMemo(() => plankTex('ghq_floor_wood', '#3E2E22', 512, 256), []);
  const iron = useMemo(() => ironTex(), []);
  const steel = useMemo(() => steelTex(), []);
  const mapTex = useMemo(() => makeMapTex(), []);
  const lampGlow = useMemo(() => glowTex(), []);
  const badgeStar = useMemo(() => starTex(), []);
  const topSecretTex = useMemo(
    () => boardTex('top_secret_folder', [
      { t: 'TOP SECRET', size: 46, col: '#FFF5E8', y: 92 },
      { t: 'PROMOTION FILE', size: 28, col: '#FFD7C9', y: 150 },
      { t: 'RANK: MAJOR', size: 32, col: '#FFE175', y: 205 },
    ], { w: 512, h: 256, bg: '#9B1F1F', chalk: false }), []
  );
  const rankPlaque = useMemo(
    () => boardTex('ghq_plaque', [{ t: 'GHQ OFFICE', size: 44, col: '#F2D27A', y: 86 }], { w: 512, h: 128, bg: '#2A1E15', chalk: false }), []
  );
  const slamT = interpolate(t, [0.42, 0.68], [0, 1], { ...clamp, easing: easeInOut });
  const folderY = interpolate(slamT, [0, 1], [1.62, 0.905], clamp);
  const folderRotX = interpolate(slamT, [0, 1], [-0.45, 0], clamp);
  const folderRotZ = interpolate(slamT, [0, 1], [0.18, -0.06], clamp);
  const stampBobL = Math.max(0, Math.sin(t * 7.2)) * 0.14;
  const stampBobR = Math.max(0, Math.sin(t * 7.2 + Math.PI)) * 0.14;
  const starScale = interpolate(t, [1.55, 1.72, 2.08], [0, 0.62, 0], { ...clamp, easing: easeOut });

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[16, 12]} />
        <meshStandardMaterial map={floorWood} roughness={0.86} />
      </mesh>
      <mesh position={[0, 2.6, -2.35]} receiveShadow>
        <planeGeometry args={[14, 5.2]} />
        <meshStandardMaterial color="#42503F" roughness={0.92} />
      </mesh>
      <mesh position={[0, 0.85, -2.32]} receiveShadow>
        <boxGeometry args={[14, 1.7, 0.08]} />
        <meshStandardMaterial map={woodWall} roughness={0.82} />
      </mesh>
      <mesh position={[0, 1.72, -2.27]}>
        <boxGeometry args={[14, 0.08, 0.12]} />
        <meshStandardMaterial color="#2D1E15" roughness={0.75} />
      </mesh>
      <mesh position={[0.15, 2.45, -2.27]}>
        <boxGeometry args={[3.78, 2.38, 0.09]} />
        <meshStandardMaterial color="#241710" roughness={0.78} />
      </mesh>
      <mesh position={[0.15, 2.45, -2.21]}>
        <planeGeometry args={[3.55, 2.18]} />
        <meshStandardMaterial map={mapTex} roughness={0.75} />
      </mesh>
      <mesh position={[0.15, 3.85, -2.24]}>
        <planeGeometry args={[1.95, 0.48]} />
        <meshStandardMaterial map={rankPlaque} roughness={0.7} />
      </mesh>
      {[-1.25, 1.25].map((dx, i) => (
        <group key={i} position={[dx, 0, -1.65]}>
          <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.55, 0.08, 0.75]} />
            <meshStandardMaterial map={deskWood} roughness={0.78} />
          </mesh>
          <mesh position={[-0.65, 0.36, 0]} receiveShadow>
            <boxGeometry args={[0.12, 0.72, 0.65]} />
            <meshStandardMaterial color="#3A2518" roughness={0.85} />
          </mesh>
          <mesh position={[0.65, 0.36, 0]} receiveShadow>
            <boxGeometry args={[0.12, 0.72, 0.65]} />
            <meshStandardMaterial color="#3A2518" roughness={0.85} />
          </mesh>
          <mesh position={[i === 0 ? 0.2 : -0.2, 0.80, 0.08]}>
            <boxGeometry args={[0.42, 0.09, 0.32]} />
            <meshStandardMaterial color="#EFE7D6" roughness={0.95} />
          </mesh>
          <mesh position={[i === 0 ? 0.2 : -0.2, 0.89 + (i === 0 ? stampBobL : stampBobR), 0.08]}>
            <cylinderGeometry args={[0.045, 0.06, 0.14, 12]} />
            <meshStandardMaterial map={iron} roughness={0.5} />
          </mesh>
        </group>
      ))}
      <group position={[0, 0, 0.72]}>
        <mesh position={[0, 0.84, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.45, 0.1, 1.05]} />
          <meshStandardMaterial map={deskWood} roughness={0.62} />
        </mesh>
        <mesh position={[0, 0.42, -0.32]} castShadow receiveShadow>
          <boxGeometry args={[3.15, 0.78, 0.12]} />
          <meshStandardMaterial map={woodWall} roughness={0.78} />
        </mesh>
        <mesh position={[-1.35, 0.42, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.56, 0.78, 0.92]} />
          <meshStandardMaterial color="#4B2F1D" roughness={0.76} />
        </mesh>
        <mesh position={[1.35, 0.42, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.56, 0.78, 0.92]} />
          <meshStandardMaterial color="#4B2F1D" roughness={0.76} />
        </mesh>
        <group position={[-0.86, 0.89, -0.14]}>
          <mesh position={[0, 0.04, 0]} castShadow>
            <cylinderGeometry args={[0.16, 0.19, 0.08, 20]} />
            <meshStandardMaterial map={steel} color="#C9A24E" metalness={0.75} roughness={0.32} />
          </mesh>
          <mesh position={[0, 0.28, 0]}>
            <cylinderGeometry args={[0.028, 0.032, 0.48, 12]} />
            <meshStandardMaterial color="#C9A24E" metalness={0.78} roughness={0.28} />
          </mesh>
          <mesh position={[0.03, 0.50, 0.03]} rotation={[0.15, 0, -0.18]}>
            <cylinderGeometry args={[0.10, 0.24, 0.16, 18]} />
            <meshStandardMaterial color="#2D7A4E" emissive="#1C5434" emissiveIntensity={0.65} roughness={0.22} />
          </mesh>
          <mesh position={[0.03, 0.41, 0.03]}>
            <sphereGeometry args={[0.065, 14, 14]} />
            <meshBasicMaterial color="#FFF1B8" />
          </mesh>
          <sprite position={[0.03, 0.42, 0.08]} scale={[1.15, 1.15, 1]}>
            <spriteMaterial map={lampGlow} color="#FFD97D" transparent opacity={0.72} depthWrite={false} />
          </sprite>
        </group>
        <group position={[-0.12, folderY - 0.02, 0.06]} rotation={[folderRotX, 0.08, folderRotZ]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.68, 0.055, 0.46]} />
            <meshStandardMaterial color="#A01E1E" roughness={0.65} />
          </mesh>
          <mesh position={[0.01, -0.005, 0.01]}>
            <boxGeometry args={[0.64, 0.038, 0.43]} />
            <meshStandardMaterial color="#F2EBD9" roughness={0.95} />
          </mesh>
          <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.62, 0.36]} />
            <meshStandardMaterial map={topSecretTex} roughness={0.72} />
          </mesh>
        </group>
      </group>
      {starScale > 0.01 && (
        <sprite position={[0.48, 1.26, 0.46]} scale={[starScale, starScale, 1]}>
          <spriteMaterial map={badgeStar} color="#FFE066" transparent opacity={0.98} depthWrite={false} />
        </sprite>
      )}
    </group>
  );
};

export const MajorShot: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  setFrame(frame);

  const whipT = interpolate(t, [0, 0.45], [0, 1], { ...clamp, easing: easeOut });
  const pushBadge = interpolate(t, [1.05, 1.85], [0, 1], { ...clamp, easing: easeInOut });
  const closeFace = interpolate(t, [2.75, 3.55], [0, 1], { ...clamp, easing: easeInOut });
  const shakeEnv = interpolate(t, [0.66, 0.72, 0.92], [0, 1, 0], clamp);
  const shakeX = Math.sin(t * 70) * 0.075 * shakeEnv;
  const shakeY = Math.cos(t * 58) * 0.055 * shakeEnv;

  let camX = interpolate(whipT, [0, 1], [-3.8, 0.0], clamp);
  let camY = interpolate(whipT, [0, 1], [1.65, 1.58], clamp);
  let camZ = interpolate(whipT, [0, 1], [6.4, 6.2], clamp);
  let lookX = interpolate(whipT, [0, 1], [-1.9, 0.0], clamp);
  let lookY = interpolate(whipT, [0, 1], [1.40, 1.38], clamp);
  const roll = interpolate(whipT, [0, 0.5, 1], [-0.07, -0.025, 0], clamp);

  if (pushBadge > 0) {
    camX = interpolate(pushBadge, [0, 1], [0.0, 0.16], clamp);
    camZ = interpolate(pushBadge, [0, 1], [6.2, 4.7], clamp);
    lookX = interpolate(pushBadge, [0, 1], [0.0, 0.20], clamp);
    lookY = interpolate(pushBadge, [0, 1], [1.38, 1.44], clamp);
  }
  if (closeFace > 0) {
    camX = interpolate(closeFace, [0, 1], [0.16, 0.50], clamp);
    camY = interpolate(closeFace, [0, 1], [1.58, 1.66], clamp);
    camZ = interpolate(closeFace, [0, 1], [4.7, 3.25], clamp);
    lookX = interpolate(closeFace, [0, 1], [0.20, 0.50], clamp);
    lookY = interpolate(closeFace, [0, 1], [1.44, 1.58], clamp);
  }

  const camPos: [number, number, number] = [camX + shakeX, camY + shakeY, camZ];
  const lookAt: [number, number, number] = [lookX, lookY, 0];

  const officerSlam = interpolate(t, [0.35, 0.68], [0, 1], { ...clamp, easing: easeInOut });
  const officerPin = interpolate(t, [1.05, 1.55, 1.95], [0, 1, 0], { ...clamp, easing: easeInOut });
  const officerReachR: [number, number] =
    t < 0.95
      ? [interpolate(officerSlam, [0, 1], [105, 130], clamp), interpolate(officerSlam, [0, 1], [125, 285], clamp)]
      : [interpolate(officerPin, [0, 1], [130, 215], clamp), interpolate(officerPin, [0, 1], [285, 232], clamp)];

  const officerSpec: CharSpec = {
    coat: '#3B4D2B', trousers: '#2A3820', accent: '#D8AD45',
    outfit: 'uniform', hat: 'peaked', hatCol: '#2F3E22',
    epaulettes: '#F2C94C', stripes: 3,
    stache: 'walrus', stacheCol: '#261E18', stacheK: 1,
    hairStyle: 'slick', hairCol: '#241D18', tie: '#1D2716', collar: true,
    boots: true, bootCol: '#1A1714', headShape: 'squircle', bodyShape: 'barrel',
    eyes: 'half', mouth: t > 0.72 ? 'smirk' : 'grin',
    brow: 0.45, browUpL: 4, browR: 0.35, lid: 0.25,
    armL: -0.25, armR: 0.6, legL: 0, legR: 0, propR: 'none', propL: 'none',
    reachR: officerReachR, poseR: t < 0.95 ? 'fist' : 'grip', elbR: 1,
    lean: t < 0.95 ? interpolate(officerSlam, [0, 0.5, 1], [-0.04, 0.09, 0.03], clamp) : officerPin * 0.1,
    sq: shakeEnv * -0.05, headRot: t > 1.2 ? -0.05 : 0.04,
  };

  const saluteAmt = interpolate(t, [2.05, 2.38], [0, 1], { ...clamp, easing: easeOut });
  const slyBlink = interpolate(t, [3.22, 3.36, 3.48, 3.64], [0, 1, 1, 0], clamp);
  const ravindraSpec: CharSpec = {
    coat: '#4B5E36', trousers: '#354326', accent: '#E0B84F',
    outfit: 'uniform', hat: 'peaked', hatCol: '#3D4E2B',
    epaulettes: t >= 1.55 ? '#FFE066' : '#8A7A42', stripes: t >= 1.55 ? 2 : 0,
    hairStyle: 'side', hairCol: '#191614', tie: '#222B1A', collar: true,
    boots: true, bootCol: '#1A1714', headShape: 'round', bodyShape: 'bean',
    eyes: slyBlink > 0.55 ? 'lid' : 'dot',
    mouth: 'line', mouthX: slyBlink > 0.25 ? 4 : 0,
    brow: 0.08, lid: slyBlink * 0.92,
    gaze: slyBlink > 0.15 ? [0.16, 0.06] : [0, 0],
    armL: -0.1, armR: 0.1, legL: 0, legR: 0, propR: 'none', propL: 'none',
    reachR: saluteAmt > 0.01 ? [interpolate(saluteAmt, [0, 1], [85, 62], clamp), interpolate(saluteAmt, [0, 1], [295, 92], clamp)] : undefined,
    poseR: saluteAmt > 0.5 ? 'open' : 'none', elbR: 1,
    sq: interpolate(t, [2.05, 2.22, 2.38], [0, 0.03, 0], clamp),
    headRot: interpolate(t, [3.1, 3.45], [0, -0.04], clamp),
    bodyY: Math.sin(t * 2.5) * 2,
  };

  const makeSoldier = (phase: number): CharSpec => {
    const down = Math.max(0, Math.sin(t * 7.2 + phase));
    return {
      coat: '#4A5939', trousers: '#39452C', accent: '#C4A04B',
      outfit: 'soldier', hat: 'peaked', hatCol: '#3A462B',
      plain: true, noStar: true, boots: true, bootCol: '#1A1714',
      headShape: 'bean', bodyShape: 'bean', eyes: 'dot', mouth: 'line', brow: 0.12,
      armL: -0.2, armR: 0.35, legL: 0, legR: 0, propR: 'none', propL: 'none',
      reachR: [110, 215 + down * 48], poseR: 'fist', elbR: 1,
      lean: down * 0.045, sq: down * -0.02,
    };
  };

  const activeIdx = VO_WORDS.findIndex((item) => t >= item.s && t < item.e);
  const lampPower = 1.0 + Math.sin(t * 6.0) * 0.04;

  return (
    <AbsoluteFill style={{ backgroundColor: '#1E251B' }}>
      <Canvas shadows dpr={1} gl={{ preserveDrawingBuffer: true, antialias: true }} camera={{ fov: 36, near: 0.1, far: 60 }}>
        <color attach="background" args={['#242E22']} />
        <fog attach="fog" args={['#2A3427', 7, 22]} />
        <ambientLight intensity={0.48} color="#DCE4D2" />
        <directionalLight position={[2.5, 4.5, 3.8]} intensity={1.15} color="#FFF3DC" castShadow shadow-mapSize-width={512} shadow-mapSize-height={512} />
        <pointLight position={[-1.0, 1.45, 0.72]} intensity={2.6 * lampPower} distance={6} color="#FFD27D" />
        <SceneRig camPos={camPos} lookAt={lookAt} roll={roll} lampPower={lampPower} />
        <OfficeWorld t={t} />
        <EngineActor id="soldier_l" spec={makeSoldier(0)} base={[-1.18, 0, -1.95]} cam={camPos} frameKey={`sl_${Math.floor(frame / 4)}`} dim={0.78} />
        <EngineActor id="soldier_r" spec={makeSoldier(Math.PI)} base={[1.18, 0, -1.95]} cam={camPos} frameKey={`sr_${Math.floor(frame / 4)}`} dim={0.78} />
        <EngineActor id="senior_officer" spec={officerSpec} base={[-0.50, 0, 0.08]} cam={camPos} frameKey={`off_${Math.floor(frame / 2)}`} />
        <EngineActor id="ravindra_major" spec={ravindraSpec} base={[0.50, 0, 0.14]} cam={camPos} frameKey={`rav_${Math.floor(frame / 2)}`} />
      </Canvas>
      <div style={{ position: 'absolute', left: 36, right: 36, bottom: 118, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '6px 10px', pointerEvents: 'none' }}>
        {VO_WORDS.map((item, idx) => {
          const isNow = idx === activeIdx;
          const past = t >= item.s;
          if (activeIdx >= 0 && (idx < activeIdx - 1 || idx > activeIdx + 2)) return null;
          return (
            <span key={idx} style={{
              fontFamily: `"${SIGN_FONT}", sans-serif`, fontWeight: 900,
              fontSize: isNow ? 48 : 42, lineHeight: 1.08,
              color: isNow ? '#FFD54F' : past ? '#FFFFFF' : 'rgba(255,255,255,0.42)',
              WebkitTextStroke: '3px #1A1714', paintOrder: 'stroke fill',
              textShadow: '0 4px 12px rgba(0,0,0,0.65)',
              transform: isNow ? 'scale(1.08)' : 'scale(1)', display: 'inline-block',
            }}>{item.w}</span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const MajorShotRoot: React.FC = () => (
  <Composition id="MajorShot" component={MajorShot} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1080} height={1920} />
);
