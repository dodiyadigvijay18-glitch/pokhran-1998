import React, { useMemo } from 'react';
import { useThree } from '@react-three/fiber';

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

export const PokhranScene: React.FC<{ t: number }> = ({ t }) => {
  const { camera } = useThree();

  // Smooth cinematic camera orbit + push-in over 0..5s
  const p = clamp(t / 5, 0, 1);
  const ease = p * p * (3 - 2 * p);
  const cx = Math.sin(ease * 0.7) * 2.2 - 1.2 + ease * 1.4;
  const cy = 2.6 - ease * 0.65;
  const cz = 7.4 - ease * 2.3;
  camera.position.set(cx, cy, cz);
  camera.lookAt(0, 0.7 - ease * 0.2, 0);

  // Satellite slowly orbits & scans left-to-right over Rajasthan
  const satX = -1.6 + ease * 3.1;
  const satY = 2.35 + Math.sin(t * 1.4) * 0.08;
  const satZ = 0.0;
  const scanSwing = Math.sin(t * 1.8) * 0.35;
  const blink = Math.sin(t * 9) > 0.2 ? 1 : 0.15;

  // Deterministic starfield
  const stars = useMemo(() => {
    const arr: [number, number, number, number][] = [];
    for (let i = 0; i < 160; i++) {
      const a = Math.sin(i * 12.9898) * 43758.5453;
      const b = Math.sin(i * 78.233) * 19341.123;
      const c = Math.sin(i * 45.164) * 28471.712;
      const rx = (a - Math.floor(a)) * 26 - 13;
      const ry = (b - Math.floor(b)) * 14 + 0.5;
      const rz = -((c - Math.floor(c)) * 10 + 4.5);
      const sz = 0.025 + ((i * 17) % 10) * 0.004;
      arr.push([rx, ry, rz, sz]);
    }
    return arr;
  }, []);

  // Desert dunes beneath satellite
  const dunes = useMemo(
    () => [
      [-4.2, -2.55, -2.0, 2.8, 0.65, 2.0],
      [-1.4, -2.65, -2.4, 3.2, 0.72, 2.2],
      [1.8, -2.55, -2.1, 3.0, 0.68, 2.0],
      [4.5, -2.6, -2.5, 2.8, 0.62, 2.1],
      [-2.5, -2.7, -0.4, 2.6, 0.5, 1.8],
      [0.6, -2.72, -0.2, 3.1, 0.55, 2.0],
      [3.3, -2.68, -0.5, 2.4, 0.48, 1.7],
    ],
    []
  );

  // Target reticle pulse
  const ringScale = 1 + Math.sin(t * 5) * 0.12;
  const targetX = satX * 0.65 + scanSwing * 1.4;

  return (
    <group>
      <color attach="background" args={['#050a18']} />
      <fog attach="fog" args={['#09142b', 9, 24]} />

      {/* Lighting */}
      <ambientLight intensity={0.65} color="#b8d4ff" />
      <directionalLight position={[6, 8, 5]} intensity={2.2} color="#fff1d0" />
      <directionalLight position={[-5, 2, -4]} intensity={1.0} color="#4aa3ff" />
      <pointLight position={[satX, satY - 0.5, satZ + 1]} intensity={2.5} distance={6} color="#ff4a4a" />

      {/* Stars */}
      {stars.map(([x, y, z, sz], i) => (
        <mesh key={i} position={[x, y, z]}>
          <sphereGeometry args={[sz, 6, 6]} />
          <meshBasicMaterial color={i % 5 === 0 ? '#a8d5ff' : '#ffffff'} />
        </mesh>
      ))}

      {/* Curved atmospheric glow horizon */}
      <mesh position={[0, -3.2, -5.5]}>
        <sphereGeometry args={[7.2, 32, 20]} />
        <meshBasicMaterial color="#1f63d8" transparent opacity={0.28} />
      </mesh>
      <mesh position={[0, -3.4, -5.2]}>
        <sphereGeometry args={[6.9, 32, 20]} />
        <meshBasicMaterial color="#ff9d42" transparent opacity={0.14} />
      </mesh>

      {/* Rajasthan Thar Desert floor */}
      <mesh position={[0, -2.6, -1.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[28, 16]} />
        <meshStandardMaterial color="#c88d4b" roughness={0.95} metalness={0.02} />
      </mesh>

      {/* Stylized 3D desert dunes */}
      {dunes.map(([x, y, z, sx, sy, sz], i) => (
        <mesh key={i} position={[x, y, z]} scale={[sx, sy, sz]}>
          <sphereGeometry args={[1, 20, 12]} />
          <meshStandardMaterial color={i % 2 === 0 ? '#d89b55' : '#b87b3c'} roughness={0.92} />
        </mesh>
      ))}

      {/* Subtle camp tents in desert below (tiny scale) */}
      {[
        [-0.3, -2.18, -0.5],
        [0.45, -2.18, -0.8],
        [0.15, -2.18, -0.15],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]} rotation={[0, 0.3 * i, 0]}>
          <coneGeometry args={[0.22, 0.24, 4]} />
          <meshStandardMaterial color="#4e5e3e" roughness={0.9} />
        </mesh>
      ))}

      {/* Glowing red radar target rings on Rajasthan ground */}
      <mesh position={[targetX, -2.1, -0.45]} rotation={[-Math.PI / 2, 0, 0]} scale={[ringScale, ringScale, 1]}>
        <ringGeometry args={[0.62, 0.72, 32]} />
        <meshBasicMaterial color="#ff3b30" transparent opacity={0.9} />
      </mesh>
      <mesh position={[targetX, -2.09, -0.45]} rotation={[-Math.PI / 2, 0, 0]} scale={[ringScale * 1.45, ringScale * 1.45, 1]}>
        <ringGeometry args={[0.68, 0.72, 32]} />
        <meshBasicMaterial color="#ff9f0a" transparent opacity={0.55} />
      </mesh>

      {/* SPY SATELLITE GROUP */}
      <group position={[satX, satY, satZ]} rotation={[0.18, 0.35 + ease * 0.25, -0.12]}>
        {/* Gold thermal foil main body */}
        <mesh>
          <cylinderGeometry args={[0.42, 0.42, 1.35, 12]} />
          <meshStandardMaterial color="#e0a92b" metalness={0.85} roughness={0.28} />
        </mesh>
        {/* Metallic dark trim rings */}
        <mesh position={[0, 0.62, 0]}>
          <cylinderGeometry args={[0.46, 0.46, 0.14, 16]} />
          <meshStandardMaterial color="#2a3140" metalness={0.9} roughness={0.3} />
        </mesh>
        <mesh position={[0, -0.62, 0]}>
          <cylinderGeometry args={[0.46, 0.46, 0.14, 16]} />
          <meshStandardMaterial color="#2a3140" metalness={0.9} roughness={0.3} />
        </mesh>

        {/* Left & Right solar panel trusses */}
        <mesh position={[-1.45, 0, 0]}>
          <boxGeometry args={[2.0, 0.06, 0.06]} />
          <meshStandardMaterial color="#7d8799" metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh position={[1.45, 0, 0]}>
          <boxGeometry args={[2.0, 0.06, 0.06]} />
          <meshStandardMaterial color="#7d8799" metalness={0.8} roughness={0.3} />
        </mesh>

        {/* Solar wings (deep electric blue) */}
        <mesh position={[-1.55, 0, 0]} rotation={[0.35, 0, 0]}>
          <boxGeometry args={[1.9, 0.04, 0.78]} />
          <meshStandardMaterial color="#1247a8" emissive="#0a2463" emissiveIntensity={0.7} metalness={0.7} roughness={0.2} />
        </mesh>
        <mesh position={[1.55, 0, 0]} rotation={[0.35, 0, 0]}>
          <boxGeometry args={[1.9, 0.04, 0.78]} />
          <meshStandardMaterial color="#1247a8" emissive="#0a2463" emissiveIntensity={0.7} metalness={0.7} roughness={0.2} />
        </mesh>

        {/* Spy Camera Lens / Dish pointing down */}
        <group position={[0, -0.82, 0]} rotation={[0, 0, scanSwing]}>
          <mesh>
            <cylinderGeometry args={[0.24, 0.34, 0.35, 16]} />
            <meshStandardMaterial color="#1b2230" metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh position={[0, -0.18, 0]}>
            <sphereGeometry args={[0.14, 16, 12]} />
            <meshBasicMaterial color="#ff2a2a" />
          </mesh>
          {/* Sweeping translucent red laser scan cone */}
          <mesh position={[0, -2.55, 0]}>
            <coneGeometry args={[1.15, 4.7, 24, 1, true]} />
            <meshBasicMaterial color="#ff2a2a" transparent opacity={0.18} depthWrite={false} />
          </mesh>
        </group>

        {/* Blinking telemetry beacon on top */}
        <mesh position={[0, 0.92, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 0.45, 8]} />
          <meshStandardMaterial color="#cfd8e3" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh position={[0, 1.15, 0]}>
          <sphereGeometry args={[0.075, 12, 12]} />
          <meshBasicMaterial color={blink > 0.5 ? '#ff3b30' : '#4a0c0c'} />
        </mesh>
      </group>
    </group>
  );
};
