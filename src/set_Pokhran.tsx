import React, { useMemo } from 'react';
import * as THREE from 'three';

function mkTex(w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d')!;
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const useSandTex = () =>
  useMemo(() => {
    const t = mkTex(512, 512, (g, w, h) => {
      g.fillStyle = '#C9985A';
      g.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 14) {
        g.strokeStyle = y % 28 === 0 ? 'rgba(130,82,36,0.28)' : 'rgba(240,206,145,0.25)';
        g.lineWidth = 4;
        g.beginPath();
        for (let x = 0; x <= w; x += 32) {
          const yy = y + Math.sin(x * 0.03 + y * 0.07) * 5;
          if (x === 0) g.moveTo(x, yy);
          else g.lineTo(x, yy);
        }
        g.stroke();
      }
      for (let i = 0; i < 600; i++) {
        const rx = (i * 97) % w;
        const ry = (i * 193) % h;
        g.fillStyle = i % 2 === 0 ? 'rgba(95,58,24,0.18)' : 'rgba(255,228,176,0.2)';
        g.fillRect(rx, ry, 3, 2);
      }
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(8, 8);
    return t;
  }, []);

const useSignTex = (title: string, sub: string, bg: string, fg: string, border = '#D4AF37') =>
  useMemo(
    () =>
      mkTex(512, 256, (g, w, h) => {
        g.fillStyle = bg;
        g.fillRect(0, 0, w, h);
        g.strokeStyle = border;
        g.lineWidth = 10;
        g.strokeRect(10, 10, w - 20, h - 20);
        g.fillStyle = fg;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.font = 'bold 54px sans-serif';
        g.fillText(title, w / 2, sub ? h * 0.4 : h * 0.5);
        if (sub) {
          g.font = 'bold 30px sans-serif';
          g.fillStyle = border;
          g.fillText(sub, w / 2, h * 0.7);
        }
      }),
    [title, sub, bg, fg, border]
  );

const useRadarTex = () =>
  useMemo(
    () =>
      mkTex(512, 320, (g, w, h) => {
        g.fillStyle = '#07161F';
        g.fillRect(0, 0, w, h);
        g.strokeStyle = 'rgba(0,255,150,0.22)';
        g.lineWidth = 2;
        for (let x = 0; x < w; x += 32) {
          g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke();
        }
        for (let y = 0; y < h; y += 32) {
          g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke();
        }
        const cx = w * 0.5, cy = h * 0.54;
        [45, 90, 130].forEach((r) => {
          g.strokeStyle = 'rgba(0,255,150,0.55)';
          g.lineWidth = 2.5;
          g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
        });
        g.fillStyle = 'rgba(255,70,50,0.85)';
        g.beginPath(); g.arc(cx + 12, cy - 8, 9, 0, Math.PI * 2); g.fill();
        g.strokeStyle = '#FF5252';
        g.lineWidth = 3;
        g.beginPath(); g.arc(cx + 12, cy - 8, 22, 0, Math.PI * 2); g.stroke();
        g.fillStyle = '#38F9A5';
        g.font = 'bold 26px monospace';
        g.fillText('CIA KH-11 SAT · LIVE', 18, 36);
        g.fillStyle = '#FF7A59';
        g.font = 'bold 22px monospace';
        g.fillText('TARGET: RAJASTHAN · POKHRAN', 18, h - 22);
      }),
    []
  );

const IndianFlag: React.FC<{ pos: [number, number, number]; h?: number }> = ({ pos, h = 5.2 }) => (
  <group position={pos}>
    <mesh position={[0, h / 2, 0]}>
      <cylinderGeometry args={[0.05, 0.06, h, 8]} />
      <meshStandardMaterial color="#D4D8DD" metalness={0.6} roughness={0.3} />
    </mesh>
    <group position={[0.75, h - 0.5, 0]}>
      <mesh position={[0, 0.3, 0]}><boxGeometry args={[1.5, 0.3, 0.04]} /><meshStandardMaterial color="#FF9933" /></mesh>
      <mesh position={[0, 0, 0]}><boxGeometry args={[1.5, 0.3, 0.04]} /><meshStandardMaterial color="#F8F9FA" /></mesh>
      <mesh position={[0, -0.3, 0]}><boxGeometry args={[1.5, 0.3, 0.04]} /><meshStandardMaterial color="#138808" /></mesh>
      <mesh position={[0, 0, 0.025]}><torusGeometry args={[0.09, 0.018, 6, 16]} /><meshStandardMaterial color="#000080" /></mesh>
    </group>
  </group>
);

const Satellite: React.FC<{ t: number; pos?: [number, number, number] }> = ({ t, pos = [0, 5.4, -7] }) => {
  const sx = pos[0] + Math.sin(t * 0.45) * 3.8;
  const sy = pos[1] + Math.cos(t * 0.6) * 0.2;
  return (
    <group position={[sx, sy, pos[2]]} rotation={[0.18, Math.sin(t * 0.3) * 0.2, -0.1]}>
      <mesh><boxGeometry args={[0.9, 0.7, 0.7]} /><meshStandardMaterial color="#CBD5E1" metalness={0.7} roughness={0.25} /></mesh>
      <mesh position={[-1.4, 0, 0]}><boxGeometry args={[1.7, 0.65, 0.06]} /><meshStandardMaterial color="#1E3A8A" metalness={0.5} roughness={0.2} /></mesh>
      <mesh position={[1.4, 0, 0]}><boxGeometry args={[1.7, 0.65, 0.06]} /><meshStandardMaterial color="#1E3A8A" metalness={0.5} roughness={0.2} /></mesh>
      <mesh position={[0, -0.48, 0]}><cylinderGeometry args={[0.22, 0.14, 0.32, 12]} /><meshStandardMaterial color="#475569" /></mesh>
      <mesh position={[0, -3.2, 0]} rotation={[0, 0, 0]}>
        <coneGeometry args={[1.8, 5.5, 16, 1, true]} />
        <meshBasicMaterial color="#38F9A5" transparent opacity={0.14}
cd ~/pokhran-1998 && cat << 'EOF' > src/set_Pokhran.tsx
import React, { useMemo } from 'react';
import * as THREE from 'three';

function mkTex(w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d')!;
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const useSandTex = () =>
  useMemo(() => {
    const t = mkTex(512, 512, (g, w, h) => {
      g.fillStyle = '#C9985A';
      g.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 14) {
        g.strokeStyle = y % 28 === 0 ? 'rgba(130,82,36,0.28)' : 'rgba(240,206,145,0.25)';
        g.lineWidth = 4;
        g.beginPath();
        for (let x = 0; x <= w; x += 32) {
          const yy = y + Math.sin(x * 0.03 + y * 0.07) * 5;
          if (x === 0) g.moveTo(x, yy);
          else g.lineTo(x, yy);
        }
        g.stroke();
      }
      for (let i = 0; i < 600; i++) {
        const rx = (i * 97) % w;
        const ry = (i * 193) % h;
        g.fillStyle = i % 2 === 0 ? 'rgba(95,58,24,0.18)' : 'rgba(255,228,176,0.2)';
        g.fillRect(rx, ry, 3, 2);
      }
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(8, 8);
    return t;
  }, []);

const useSignTex = (title: string, sub: string, bg: string, fg: string, border = '#D4AF37') =>
  useMemo(
    () =>
      mkTex(512, 256, (g, w, h) => {
        g.fillStyle = bg;
        g.fillRect(0, 0, w, h);
        g.strokeStyle = border;
        g.lineWidth = 10;
        g.strokeRect(10, 10, w - 20, h - 20);
        g.fillStyle = fg;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.font = 'bold 54px sans-serif';
        g.fillText(title, w / 2, sub ? h * 0.4 : h * 0.5);
        if (sub) {
          g.font = 'bold 30px sans-serif';
          g.fillStyle = border;
          g.fillText(sub, w / 2, h * 0.7);
        }
      }),
    [title, sub, bg, fg, border]
  );

const useRadarTex = () =>
  useMemo(
    () =>
      mkTex(512, 320, (g, w, h) => {
        g.fillStyle = '#07161F';
        g.fillRect(0, 0, w, h);
        g.strokeStyle = 'rgba(0,255,150,0.22)';
        g.lineWidth = 2;
        for (let x = 0; x < w; x += 32) {
          g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke();
        }
        for (let y = 0; y < h; y += 32) {
          g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke();
        }
        const cx = w * 0.5, cy = h * 0.54;
        [45, 90, 130].forEach((r) => {
          g.strokeStyle = 'rgba(0,255,150,0.55)';
          g.lineWidth = 2.5;
          g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
        });
        g.fillStyle = 'rgba(255,70,50,0.85)';
        g.beginPath(); g.arc(cx + 12, cy - 8, 9, 0, Math.PI * 2); g.fill();
        g.strokeStyle = '#FF5252';
        g.lineWidth = 3;
        g.beginPath(); g.arc(cx + 12, cy - 8, 22, 0, Math.PI * 2); g.stroke();
        g.fillStyle = '#38F9A5';
        g.font = 'bold 26px monospace';
        g.fillText('CIA KH-11 SAT · LIVE', 18, 36);
        g.fillStyle = '#FF7A59';
        g.font = 'bold 22px monospace';
        g.fillText('TARGET: RAJASTHAN · POKHRAN', 18, h - 22);
      }),
    []
  );

const IndianFlag: React.FC<{ pos: [number, number, number]; h?: number }> = ({ pos, h = 5.2 }) => (
  <group position={pos}>
    <mesh position={[0, h / 2, 0]}>
      <cylinderGeometry args={[0.05, 0.06, h, 8]} />
      <meshStandardMaterial color="#D4D8DD" metalness={0.6} roughness={0.3} />
    </mesh>
    <group position={[0.75, h - 0.5, 0]}>
      <mesh position={[0, 0.3, 0]}><boxGeometry args={[1.5, 0.3, 0.04]} /><meshStandardMaterial color="#FF9933" /></mesh>
      <mesh position={[0, 0, 0]}><boxGeometry args={[1.5, 0.3, 0.04]} /><meshStandardMaterial color="#F8F9FA" /></mesh>
      <mesh position={[0, -0.3, 0]}><boxGeometry args={[1.5, 0.3, 0.04]} /><meshStandardMaterial color="#138808" /></mesh>
      <mesh position={[0, 0, 0.025]}><torusGeometry args={[0.09, 0.018, 6, 16]} /><meshStandardMaterial color="#000080" /></mesh>
    </group>
  </group>
);

const Satellite: React.FC<{ t: number; pos?: [number, number, number] }> = ({ t, pos = [0, 5.4, -7] }) => {
  const sx = pos[0] + Math.sin(t * 0.45) * 3.8;
  const sy = pos[1] + Math.cos(t * 0.6) * 0.2;
  return (
    <group position={[sx, sy, pos[2]]} rotation={[0.18, Math.sin(t * 0.3) * 0.2, -0.1]}>
      <mesh><boxGeometry args={[0.9, 0.7, 0.7]} /><meshStandardMaterial color="#CBD5E1" metalness={0.7} roughness={0.25} /></mesh>
      <mesh position={[-1.4, 0, 0]}><boxGeometry args={[1.7, 0.65, 0.06]} /><meshStandardMaterial color="#1E3A8A" metalness={0.5} roughness={0.2} /></mesh>
      <mesh position={[1.4, 0, 0]}><boxGeometry args={[1.7, 0.65, 0.06]} /><meshStandardMaterial color="#1E3A8A" metalness={0.5} roughness={0.2} /></mesh>
      <mesh position={[0, -0.48, 0]}><cylinderGeometry args={[0.22, 0.14, 0.32, 12]} /><meshStandardMaterial color="#475569" /></mesh>
      <mesh position={[0, -3.2, 0]} rotation={[0, 0, 0]}>
        <coneGeometry args={[1.8, 5.5, 16, 1, true]} />
        <meshBasicMaterial color="#38F9A5" transparent opacity={0.14} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </group>
  );
};

const Dunes: React.FC<{ sand: THREE.Texture; dark?: boolean }> = ({ sand, dark = false }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -4]} receiveShadow>
      <planeGeometry args={[60, 60]} />
      <meshStandardMaterial map={sand} color={dark ? '#8B653A' : '#E0AE6E'} roughness={0.95} />
    </mesh>
    {([-11, -6, 6, 12] as number[]).map((x, i) => (
      <mesh key={i} position={[x, -0.4, -14 - i * 1.4]} scale={[2.4, 0.75, 1.3]}>
        <sphereGeometry args={[3.2, 16, 10]} />
        <meshStandardMaterial color={dark ? '#74522E' : '#C88D4B'} roughness={0.95} />
      </mesh>
    ))}
  </group>
);

const ArmyTent: React.FC<{ pos: [number, number, number] }> = ({ pos }) => (
  <group position={pos}>
    <mesh position={[0, 1.15, 0]} castShadow><boxGeometry args={[5.4, 2.3, 3.6]} /><meshStandardMaterial color="#4A5D3B" roughness={0.9} /></mesh>
    <mesh position={[0, 2.75, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
      <coneGeometry args={[4.1, 1.35, 4]} />
      <meshStandardMaterial color="#3A4B2E" roughness={0.9} />
    </mesh>
    <mesh position={[0, 0.95, 1.82]}><boxGeometry args={[1.6, 1.9, 0.08]} /><meshStandardMaterial color="#232E1C" /></mesh>
    {([-2.3, -1.6, 1.6, 2.3] as number[]).map((x, i) => (
      <mesh key={i} position={[x, 0.25, 1.95]}><boxGeometry args={[0.62, 0.45, 0.45]} /><meshStandardMaterial color="#A88A5B" roughness={1} /></mesh>
    ))}
  </group>
);

export const PokhranBase: React.FC<{ t: number }> = ({ t }) => {
  const sand = useSandTex();
  const sign = useSignTex('POKHRAN-II', 'OPERATION SHAKTI · 1998', '#25331E', '#F8FAFC', '#FACC15');
  return (
    <group>
      <color attach="background" args={['#132035']} />
      <Dunes sand={sand} dark />
      <ArmyTent pos={[0, 0, -5.5]} />
      <IndianFlag pos={[-4.2, 0, -4.5]} />
      <mesh position={[3.8, 1.7, -3.8]}>
        <boxGeometry args={[2.8, 1.3, 0.14]} />
        <meshStandardMaterial map={sign} />
      </mesh>
      <Satellite t={t} pos={[0, 5.6, -7.5]} />
    </group>
  );
};

export const PokhranCIA: React.FC<{ t: number }> = ({ t }) => {
  const radar = useRadarTex();
  const header = useSignTex('CIA SATELLITE LAB', 'LANGLEY · LIVE FEED', '#0F172A', '#38F9A5', '#38BDF8');
  return (
    <group>
      <color attach="background" args={['#0B1220']} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial color="#1E293B" roughness={0.6} metalness={0.2} />
      </mesh>
      <mesh position={[0, 3.5, -5.5]}><boxGeometry args={[18, 7, 0.4]} /><meshStandardMaterial color="#162032" roughness={0.7} /></mesh>
      <mesh position={[-5.2, 3.2, 0]} rotation={[0, Math.PI / 2, 0]}><boxGeometry args={[14, 6.4, 0.3]} /><meshStandardMaterial color="#111A2B" /></mesh>
      <mesh position={[5.2, 3.2, 0]} rotation={[0, -Math.PI / 2, 0]}><boxGeometry args={[14, 6.4, 0.3]} /><meshStandardMaterial color="#111A2B" /></mesh>
      <mesh position={[0, 2.9, -5.2]}><boxGeometry args={[6.4, 3.8, 0.15]} /><meshStandardMaterial map={radar} emissive="#0B3B2B" emissiveIntensity={0.7} /></mesh>
      <mesh position={[0, 5.3, -5.15]}><boxGeometry args={[5.4, 1.0, 0.12]} /><meshStandardMaterial map={header} /></mesh>
      <mesh position={[0, 0.55, -2.5]}><boxGeometry args={[7.4, 1.1, 1.4]} /><meshStandardMaterial color="#334155" /></mesh>
      <mesh position={[Math.sin(t * 1.5) * 0.6, 2.9, -5.05]}>
        <ringGeometry args={[0.35, 0.44, 24]} />
        <meshBasicMaterial color="#FF4D4D" transparent opacity={0.85} />
      </mesh>
    </group>
  );
};

export const PokhranBunker: React.FC<{ t: number }> = () => {
  const board = useSignTex('OPERATION SHAKTI', 'DRDO · TOP SECRET', '#1E293B', '#F8FAFC', '#F97316');
  return (
    <group>
      <color attach="background" args={['#1A2226']} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[28, 28]} /><meshStandardMaterial color="#374151" roughness={0.85} /></mesh>
      <mesh position={[0, 3.4, -5.5]}><boxGeometry args={[16, 7, 0.5]} /><meshStandardMaterial color="#4B5563" roughness={0.9} /></mesh>
      <mesh position={[0, 3.1, -5.15]}><boxGeometry args={[6.0, 2.6, 0.16]} /><meshStandardMaterial map={board} /></mesh>
      <IndianFlag pos={[4.0, 0, -4.0]} h={4.6} />
      {([-3.2, 3.2] as number[]).map((x, i) => (
        <mesh key={i} position={[x, 0.55, -3.5]}><boxGeometry args={[1.3, 1.1, 1.0]} /><meshStandardMaterial color="#4A5D3B" roughness={0.85} /></mesh>
      ))}
    </group>
  );
};

export const PokhranCamp: React.FC<{ t: number }> = ({ t }) => {
  const sand = useSandTex();
  const s1 = useSignTex('SHAFT-1', 'READY', '#25331E', '#F8FAFC', '#FACC15');
  return (
    <group>
      <color attach="background" args={['#2A3448']} />
      <Dunes sand={sand} />
      <ArmyTent pos={[-3.4, 0, -5.8]} />
      <IndianFlag pos={[4.2, 0, -4.8]} />
      <mesh position={[1.2, 0.12, -4.5]}><cylinderGeometry args={[1.1, 1.2, 0.25, 20]} /><meshStandardMaterial color="#6B5A45" /></mesh>
      <mesh position={[1.2, 1.5, -5.2]}><boxGeometry args={[2.2, 1.0, 0.12]} /><meshStandardMaterial map={s1} /></mesh>
      <Satellite t={t} pos={[1, 6.2, -9]} />
    </group>
  );
};

export const PokhranStorm: React.FC<{ t: number }> = ({ t }) => {
  const sand = useSandTex();
  const alert = useSignTex('T-10 MIN', 'SANDSTORM ALERT', '#451A03', '#FDE047', '#F97316');
  return (
    <group>
      <color attach="background" args={['#5C3B1E']} />
      <Dunes sand={sand} dark />
      <ArmyTent pos={[0, 0, -5.5]} />
      <mesh position={[3.2, 2.0, -4.2]}><boxGeometry args={[2.6, 1.2, 0.14]} /><meshStandardMaterial map={alert} /></mesh>
      {Array.from({ length: 18 }).map((_, i) => {
        const x = ((t * 8 + i * 2.1) % 18) - 9;
        const y = 0.6 + (i % 5) * 0.85;
        return (
          <mesh key={i} position={[x, y, -2.5 - (i % 4)]}>
            <boxGeometry args={[1.6, 0.12, 0.12]} />
            <meshBasicMaterial color="#E7BA7F" transparent opacity={0.42} />
          </mesh>
        );
      })}
    </group>
  );
};

export const PokhranBlast: React.FC<{ t: number }> = ({ t }) => {
  const sand = useSandTex();
  const dt = useSignTex('11 MAY 1998', '3:45 PM · 3 TESTS DONE', '#7C2D12', '#FEF08A', '#FB923C');
  const p = (Math.sin(t * 2.2) + 1) * 0.5;
  return (
    <group>
      <color attach="background" args={['#C9783B']} />
      <Dunes sand={sand} />
      <mesh position={[0, 1.4 + p * 1.4, -7.5]} scale={[1.2 + p * 1.8, 0.9 + p * 1.1, 1.2 + p * 1.8]}>
        <sphereGeometry args={[1.8, 20, 14]} />
        <meshBasicMaterial color="#FFB347" transparent opacity={0.75} />
      </mesh>
      <mesh position={[0, 0.2, -7.5]} rotation={[-Math.PI / 2, 0, 0]} scale={[1 + p * 3.2, 1 + p * 3.2, 1]}>
        <ringGeometry args={[1.6, 2.2, 32]} />
        <meshBasicMaterial color="#FFF3C4" transparent opacity={0.7} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 4.3, -5.0]}><boxGeometry args={[4.4, 1.5, 0.16]} /><meshStandardMaterial map={dt} /></mesh>
      <IndianFlag pos={[-4.0, 0, -4.5]} />
    </group>
  );
};
