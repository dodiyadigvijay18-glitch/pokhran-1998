import React, { useMemo } from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import * as THREE from 'three';

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);

function mkTex(w: number, h: number, fn: (g: CanvasRenderingContext2D, w: number, h: number) => void) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d')!;
  fn(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function drawChar(
  g: CanvasRenderingContext2D,
  role: 'senior' | 'ravindra' | 'soldier',
  t: number,
  salute: number,
  pinArm: number,
  wink: number,
  hasBadge: boolean,
  stampBob: number
) {
  const W = 512, H = 768;
  g.clearRect(0, 0, W, H);
  g.lineJoin = 'round';
  g.lineCap = 'round';
  const cx = W / 2;

  const uniform = role === 'senior' ? '#3E5233' : role === 'ravindra' ? '#4B613E' : '#435538';
  const darkUni = '#26331F';
  const gold = '#F5C542';
  const ink = '#121212';

  // Legs
  g.strokeStyle = ink; g.lineWidth = 16;
  g.beginPath(); g.moveTo(cx - 38, 520); g.lineTo(cx - 42, 700); g.stroke();
  g.beginPath(); g.moveTo(cx + 38, 520); g.lineTo(cx + 42, 700); g.stroke();
  // Boots
  g.fillStyle = '#181818';
  g.strokeStyle = ink; g.lineWidth = 9;
  g.beginPath(); g.roundRect(cx - 72, 682, 58, 34, 10); g.fill(); g.stroke();
  g.beginPath(); g.roundRect(cx + 14, 682, 58, 34, 10); g.fill(); g.stroke();

  // Torso (olive uniform jacket)
  g.fillStyle = uniform;
  g.strokeStyle = ink; g.lineWidth = 13;
  g.beginPath(); g.roundRect(cx - 92, 315, 184, 215, 36); g.fill(); g.stroke();

  // Collar lapels & tie
  g.fillStyle = '#2B3A23';
  g.beginPath(); g.moveTo(cx - 46, 318); g.lineTo(cx, 392); g.lineTo(cx + 46, 318); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#E5E7EB';
  g.beginPath(); g.moveTo(cx - 22, 318); g.lineTo(cx, 378); g.lineTo(cx + 22, 318); g.closePath(); g.fill();
  g.fillStyle = '#1A2416';
  g.beginPath(); g.moveTo(cx - 8, 326); g.lineTo(cx + 8, 326); g.lineTo(cx + 10, 415); g.lineTo(cx, 430); g.lineTo(cx - 10, 415); g.closePath(); g.fill();

  // Belt & brass buckle
  g.fillStyle = '#1E1A16';
  g.fillRect(cx - 90, 466, 180, 26);
  g.strokeRect(cx - 90, 466, 180, 26);
  g.fillStyle = gold;
  g.fillRect(cx - 22, 464, 44, 30);
  g.strokeRect(cx - 22, 464, 44, 30);

  // Epaulettes & buttons
  g.fillStyle = gold;
  g.fillRect(cx - 88, 318, 42, 16);
  g.fillRect(cx + 46, 318, 42, 16);
  [380, 422].forEach((by) => {
    g.beginPath(); g.arc(cx, by, 7, 0, Math.PI * 2); g.fill(); g.lineWidth = 4; g.stroke();
  });

  // Gleaming Major badge on Ravindra's chest
  if (hasBadge) {
    g.save();
    g.translate(cx - 42, 386);
    g.fillStyle = '#FFE066'; g.strokeStyle = ink; g.lineWidth = 5;
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 22 : 10;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      if (i === 0) g.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    g.closePath(); g.fill(); g.stroke();
    g.restore();
  }

  // Arms
  g.strokeStyle = ink; g.lineWidth = 18;
  // Left arm
  if (role === 'soldier') {
    const sy = 425 + Math.sin(stampBob) * 58;
    g.beginPath(); g.moveTo(cx - 86, 348); g.quadraticCurveTo(cx - 125, 395, cx - 102, sy); g.stroke();
    g.fillStyle = '#B91C1C'; g.fillRect(cx - 122, sy - 6, 40, 22); g.lineWidth = 6; g.strokeRect(cx - 122, sy - 6, 40, 22);
  } else {
    g.beginPath(); g.moveTo(cx - 86, 348); g.quadraticCurveTo(cx - 118, 420, cx - 96, 495); g.stroke();
    g.fillStyle = '#F8F4EA'; g.beginPath(); g.arc(cx - 96, 498, 17, 0, Math.PI * 2); g.fill(); g.lineWidth = 7; g.stroke();
  }

  // Right arm (salute or pin/slam)
  g.strokeStyle = ink; g.lineWidth = 18;
  if (role === 'ravindra' && salute > 0.01) {
    const hx = cx + 96 - salute * 44;
    const hy = 490 - salute * 290;
    const ex = cx + 132 + salute * 40;
    const ey = 420 - salute * 125;
    g.beginPath(); g.moveTo(cx + 86, 348); g.quadraticCurveTo(ex, ey, hx, hy); g.stroke();
    g.fillStyle = '#F8F4EA'; g.beginPath(); g.roundRect(hx - 14, hy - 22, 34, 24, 9); g.fill(); g.lineWidth = 7; g.stroke();
  } else if (role === 'senior' && pinArm > 0.01) {
    const hx = cx + 96 + pinArm * 115;
    const hy = 470 - pinArm * 90;
    g.beginPath(); g.moveTo(cx + 86, 348); g.quadraticCurveTo(cx + 150, 390, hx, hy); g.stroke();
    g.fillStyle = '#F8F4EA'; g.beginPath(); g.arc(hx, hy, 18, 0, Math.PI * 2); g.fill(); g.lineWidth = 7; g.stroke();
  } else if (role === 'soldier') {
    const sy = 425 + Math.cos(stampBob) * 58;
    g.beginPath(); g.moveTo(cx + 86, 348); g.quadraticCurveTo(cx + 125, 395, cx + 102, sy); g.stroke();
    g.fillStyle = '#1E293B'; g.fillRect(cx + 82, sy - 6, 40, 22); g.lineWidth = 6; g.strokeRect(cx + 82, sy - 6, 40, 22);
  } else {
    g.beginPath(); g.moveTo(cx + 86, 348); g.quadraticCurveTo(cx + 118, 420, cx + 96, 495); g.stroke();
    g.fillStyle = '#F8F4EA'; g.beginPath(); g.arc(cx + 96, 498, 17, 0, Math.PI * 2); g.fill(); g.lineWidth = 7; g.stroke();
  }

  // Round flat white head (Demo style thick ink outline)
  const bob = Math.sin(t * 2.4) * 3;
  g.fillStyle = '#FBF9F2'; g.strokeStyle = ink; g.lineWidth = 14;
  g.beginPath(); g.arc(cx, 225 + bob, 98, 0, Math.PI * 2); g.fill(); g.stroke();

  // Peaked military station cap
  g.fillStyle = darkUni; g.lineWidth = 12;
  g.beginPath(); g.ellipse(cx, 148 + bob, 118, 42, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = uniform;
  g.beginPath(); g.roundRect(cx - 88, 102 + bob, 176, 52, 22); g.fill(); g.stroke();
  g.fillStyle = gold;
  g.beginPath(); g.arc(cx, 128 + bob, 13, 0, Math.PI * 2); g.fill(); g.lineWidth = 5; g.stroke();
  g.fillStyle = '#111111';
  g.beginPath(); g.ellipse(cx, 166 + bob, 90, 18, 0, 0, Math.PI); g.fill(); g.stroke();

  // Eyes & expressions
  g.strokeStyle = ink; g.fillStyle = ink; g.lineWidth = 8;
  const ey = 224 + bob;
  if (role === 'senior') {
    // Smug raised brow & half-lid eyes
    g.beginPath(); g.moveTo(cx - 48, ey - 28); g.lineTo(cx - 12, ey - 18); g.stroke();
    g.beginPath(); g.moveTo(cx + 12, ey - 20); g.lineTo(cx + 50, ey - 32); g.stroke();
    g.beginPath(); g.arc(cx - 28, ey + 2, 10, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(cx + 28, ey + 2, 10, 0, Math.PI * 2); g.fill();
    // Thick proud mustache
    g.beginPath(); g.moveTo(cx - 42, ey + 34); g.quadraticCurveTo(cx, ey + 20, cx + 42, ey + 34); g.quadraticCurveTo(cx, ey + 46, cx - 42, ey + 34); g.fill();
    // Smug smirk
    g.lineWidth = 7;
    g.beginPath(); g.moveTo(cx - 20, ey + 56); g.quadraticCurveTo(cx + 8, ey + 66, cx + 30, ey + 48); g.stroke();
  } else if (role === 'ravindra') {
    // Calm poker face + sly blink toward camera
    g.beginPath(); g.moveTo(cx - 46, ey - 22); g.lineTo(cx - 12, ey - 22); g.stroke();
    g.beginPath(); g.moveTo(cx + 12, ey - 22); g.lineTo(cx + 46, ey - 22); g.stroke();
    g.beginPath(); g.arc(cx - 26, ey + 2, 10, 0, Math.PI * 2); g.fill();
    if (wink > 0.4) {
      g.lineWidth = 8;
      g.beginPath(); g.moveTo(cx + 12, ey + 2); g.quadraticCurveTo(cx + 28, ey + 14, cx + 44, ey + 2); g.stroke();
      g.fillStyle = '#FFE066';
      g.beginPath(); g.moveTo(cx + 68, ey - 8); g.lineTo(cx + 76, ey + 4); g.lineTo(cx + 90, ey + 6); g.lineTo(cx + 76, ey + 12); g.lineTo(cx + 68, ey + 24); g.lineTo(cx + 60, ey + 12); g.lineTo(cx + 46, ey + 6); g.lineTo(cx + 60, ey + 4); g.closePath(); g.fill();
    } else {
      g.beginPath(); g.arc(cx + 26, ey + 2, 10, 0, Math.PI * 2); g.fill();
    }
    g.strokeStyle = ink; g.lineWidth = 7;
    g.beginPath(); g.moveTo(cx - 24, ey + 44); g.lineTo(cx + 24, ey + 44); g.stroke();
  } else {
    g.beginPath(); g.arc(cx - 24, ey, 8, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(cx + 24, ey, 8, 0, Math.PI * 2); g.fill();
    g.lineWidth = 6;
    g.beginPath(); g.moveTo(cx - 16, ey + 34); g.lineTo(cx + 16, ey + 34); g.stroke();
  }
}

const CharCard: React.FC<{
  role: 'senior' | 'ravindra' | 'soldier';
  pos: [number, number, number];
  scale: number;
  t: number;
  salute?: number;
  pinArm?: number;
  wink?: number;
  hasBadge?: boolean;
  stampBob?: number;
}> = ({ role, pos, scale, t, salute = 0, pinArm = 0, wink = 0, hasBadge = false, stampBob = 0 }) => {
  const tex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 768;
    const tr = new THREE.CanvasTexture(c);
    tr.colorSpace = THREE.SRGBColorSpace;
    return tr;
  }, []);
  const g = (tex.image as HTMLCanvasElement).getContext('2d')!;
  drawChar(g, role, t, salute, pinArm, wink, hasBadge, stampBob);
  tex.needsUpdate = true;

  return (
    <mesh position={[pos[0], pos[1] + 1.5 * scale, pos[2]]}>
      <planeGeometry args={[2.1 * scale, 3.15 * scale]} />
      <meshBasicMaterial map={tex} transparent alphaTest={0.08} side={THREE.DoubleSide} />
    </mesh>
  );
};

const WORDS = [
  'The', 'Pakistani', 'Army', 'literally', 'promoted', 'an', 'Indian', 'spy', 'to', 'the', 'rank', 'of', 'Major!'
];

export const MajorShot: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps; // 0 .. 4.5s

  const mapTex = useMemo(() => mkTex(1024, 640, (g, w, h) => {
    g.fillStyle = '#1D3E2E'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(130,220,160,0.22)'; g.lineWidth = 3;
    for (let x = 0; x < w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    for (let y = 0; y < h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.fillStyle = '#2F6347'; g.strokeStyle = '#9FE2BF'; g.lineWidth = 6;
    g.beginPath(); g.moveTo(220, 120); g.lineTo(540, 150); g.lineTo(680, 340); g.lineTo(510, 520); g.lineTo(250, 480); g.lineTo(180, 300); g.closePath(); g.fill(); g.stroke();
    [[350, 260], [490, 330], [410, 420]].forEach(([px, py]) => {
      g.fillStyle = '#EF4444'; g.beginPath(); g.arc(px, py, 14, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#FFFFFF'; g.lineWidth = 4; g.stroke();
    });
    g.fillStyle = '#F8FAFC'; g.font = 'bold 40px sans-serif';
    g.fillText('SECTOR COMMAND MAP', 46, 62);
  }), []);

  const woodTex = useMemo(() => mkTex(512, 256, (g, w, h) => {
    g.fillStyle = '#5C3820'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 8) {
      g.fillStyle = y % 16 === 0 ? 'rgba(38,20,10,0.32)' : 'rgba(130,84,48,0.22)';
      g.fillRect(0, y, w, 4);
    }
  }), []);

  const folderTex = useMemo(() => mkTex(256, 180, (g, w, h) => {
    g.fillStyle = '#DC2626'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#7F1D1D'; g.lineWidth = 10; g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = '#FEF08A'; g.textAlign = 'center'; g.font = 'bold 34px sans-serif';
    g.fillText('TOP SECRET', w / 2, 102);
  }), []);

  // Beats (0..4.5s)
  const whip = easeOut(t / 0.45);
  const camX = interpolate(whip, [0, 1], [-4.8, 0]);
  const camZ = interpolate(t, [0.45, 4.5], [7.2, 5.8], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const slam = easeOut((t - 0.55) / 0.22);
  const shake = t > 0.72 && t < 1.05 ? Math.sin((t - 0.72) * 55) * 0.14 * (1 - (t - 0.72) / 0.33) : 0;
  const pinArm = t < 2.2 ? easeOut((t - 1.05) / 0.35) : 1 - easeOut((t - 2.2) / 0.3);
  const hasBadge = t >= 1.5;
  const salute = easeOut((t - 2.2) / 0.25);
  const wink = t > 3.25 && t < 3.85 ? 1 : 0;
  const wordIdx = Math.min(WORDS.length - 1, Math.floor((t / 4.35) * WORDS.length));

  return (
    <AbsoluteFill style={{ backgroundColor: '#1E1510' }}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{ fov: 42, position: [camX + shake, 2.3 + shake * 0.5, camZ], near: 0.1, far: 60 }}
      >
        <color attach="background" args={['#241911']} />
        <ambientLight intensity={0.75} color="#FFE8C2" />
        <directionalLight position={[3, 6, 5]} intensity={1.8} color="#FFF0D4" castShadow shadow-mapSize={[1024, 1024]} />
        <pointLight position={[-1.4, 2.1, 0.8]} intensity={3.6} distance={8} color="#FFB84D" />

        {/* Back Wall + Warm Wood Paneling + Green Tactical Map */}
        <mesh position={[0, 2.8, -4.4]}>
          <boxGeometry args={[18, 8, 0.3]} />
          <meshStandardMaterial color="#3A281C" roughness={0.85} />
        </mesh>
        <mesh position={[0, 3.0, -4.2]}>
          <boxGeometry args={[6.4, 3.9, 0.12]} />
          <meshStandardMaterial map={mapTex} />
        </mesh>
        <mesh position={[0, -0.05, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[20, 20]} />
          <meshStandardMaterial color="#2A1D14" roughness={0.85} />
        </mesh>

        {/* Two background uniformed soldiers stamping files */}
        <mesh position={[-2.9, 0.65, -2.5]}><boxGeometry args={[2.0, 1.3, 0.9]} /><meshStandardMaterial map={woodTex} /></mesh>
        <mesh position={[2.9, 0.65, -2.5]}><boxGeometry args={[2.0, 1.3, 0.9]} /><meshStandardMaterial map={woodTex} /></mesh>
        <CharCard role="soldier" pos={[-2.9, 0.1, -3.2]} scale={0.78} t={t} stampBob={t * 8} />
        <CharCard role="soldier" pos={[2.9, 0.1, -3.2]} scale={0.78} t={t} stampBob={t * 8 + 1.5} />

        {/* Main Characters: Senior Officer (left) & Ravindra / Nabi Ahmed (right) */}
        <CharCard role="senior" pos={[-1.15, 0.0, -0.4]} scale={1.12} t={t} pinArm={pinArm} />
        <CharCard role="ravindra" pos={[1.05, 0.0, -0.4]} scale={1.12} t={t} salute={salute} wink={wink} hasBadge={hasBadge} />

        {/* Foreground Wooden Desk */}
        <mesh position={[0, 0.58, 1.15]} castShadow receiveShadow>
          <boxGeometry args={[4.6, 1.16, 1.4]} />
          <meshStandardMaterial map={woodTex} roughness={0.7} />
        </mesh>
        <mesh position={[0, 1.2, 1.15]} receiveShadow>
          <boxGeometry args={[4.9, 0.12, 1.65]} />
          <meshStandardMaterial color="#734525" roughness={0.55} />
        </mesh>

        {/* Glowing Brass Desk Lamp */}
        <group position={[-1.6, 1.26, 1.05]}>
          <mesh position={[0, 0.06, 0]}><cylinderGeometry args={[0.2, 0.24, 0.12, 14]} /><meshStandardMaterial color="#C89B3C" metalness={0.7} roughness={0.3} /></mesh>
          <mesh position={[0, 0.42, 0]}><cylinderGeometry args={[0.04, 0.05, 0.72, 10]} /><meshStandardMaterial color="#C89B3C" metalness={0.7} roughness={0.3} /></mesh>
          <mesh position={[0.14, 0.78, 0]} rotation={[0, 0, -0.4]}><coneGeometry args={[0.3, 0.24, 14]} /><meshStandardMaterial color="#166534" emissive="#22C55E" emissiveIntensity={0.35} /></mesh>
          <mesh position={[0.14, 0.66, 0]}><sphereGeometry args={[0.11, 10, 10]} /><meshBasicMaterial color="#FFF3B0" /></mesh>
        </group>

        {/* Slammed Red Folder */}
        <mesh position={[0.05, 1.29 + (1 - slam) * 1.45, 1.2]} rotation={[0, -0.18, (1 - slam) * 0.25]}>
          <boxGeometry args={[1.25, 0.06, 0.88]} />
          <meshStandardMaterial map={folderTex} />
        </mesh>

        {/* Golden Badge Flash Burst */}
        {t > 1.45 && t < 1.95 && (
          <mesh position={[0.72, 1.88, 0.1]} scale={1 + (t - 1.45) * 3.5}>
            <ringGeometry args={[0.14, 0.24, 16]} />
            <meshBasicMaterial color="#FFE066" transparent opacity={1 - (t - 1.45) / 0.5} side={THREE.DoubleSide} />
          </mesh>
        )}
      </ThreeCanvas>

      {/* Bold Word-Synced Caption */}
      <AbsoluteFill style={{ justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 220, pointerEvents: 'none' }}>
        <div style={{
          fontFamily: 'Inter, Open Sans, sans-serif',
          fontSize: 64,
          fontWeight: 900,
          color: '#FFFFFF',
          textShadow: '0 6px 0 #000, -4px -4px 0 #000, 4px -4px 0 #000, -4px 4px 0 #000, 4px 4px 0 #000',
          letterSpacing: 1,
          textAlign: 'center',
          padding: '0 36px',
        }}>
          <span style={{ color: wordIdx >= WORDS.length - 1 || WORDS[wordIdx] === 'Indian' || WORDS[wordIdx] === 'spy' ? '#FACC15' : '#FFFFFF' }}>
            {WORDS[wordIdx]}
          </span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
