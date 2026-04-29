'use client';
import { useState, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Sky } from '@react-three/drei';
import { FlowerMesh } from './FlowerMesh';
import { Particles } from './Particles';
import { FlowerData, Theme } from '@/store/garden.store';

const THEME_CONFIG: Record<Theme, { sky: string; ground: string; fog: string }> = {
  SPRING:  { sky: '#87ceeb', ground: '#4a7c59', fog: '#c8e6c9' },
  FANTASY: { sky: '#2d1b69', ground: '#1a3a2a', fog: '#3d2b7a' },
  NIGHT:   { sky: '#0a0a1a', ground: '#1a1a2e', fog: '#0f0f2e' },
  AUTUMN:  { sky: '#c2714f', ground: '#8b5e3c', fog: '#d4896a' },
};

interface Props {
  flowers:        FlowerData[];
  theme:          Theme;
  onSelect:       (userId: string) => void;
  selectedUserId: string | null;
}

function flowerPosition(index: number, total: number): [number, number, number] {
  if (total <= 1) return [0, 0, 0];
  const rings     = Math.ceil(Math.sqrt(total));
  const ring      = Math.floor(index / rings);
  const idxInRing = index % rings;
  const radius    = 3 + ring * 3.5;
  const angle     = (idxInRing / rings) * Math.PI * 2 + ring * 0.5;
  return [Math.cos(angle) * radius, 0, Math.sin(angle) * radius];
}

export function GardenScene({ flowers, theme, onSelect, selectedUserId }: Props) {
  const [hovered, setHovered] = useState<string | null>(null);
  const cfg = THEME_CONFIG[theme];

  const handleHover = useCallback((userId: string, v: boolean) => {
    setHovered(v ? userId : null);
  }, []);

  return (
    <Canvas
      shadows
      camera={{ position: [0, 8, 18], fov: 55 }}
      style={{ width: '100%', height: '100%' }}
    >
      <fog attach="fog" args={[cfg.fog, 20, 60]} />
      <color attach="background" args={[cfg.sky]} />

      <ambientLight intensity={0.6} />
      <directionalLight
        position={[10, 20, 10]}
        intensity={1.2}
        castShadow
        shadow-mapSize={[2048, 2048]}
      />

      {/* Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[80, 80]} />
        <meshStandardMaterial color={cfg.ground} roughness={0.9} />
      </mesh>

      {flowers.map((flower, i) => (
        <FlowerMesh
          key={flower.userId}
          flower={flower}
          position={flowerPosition(i, flowers.length)}
          onClick={() => onSelect(flower.userId)}
          hovered={hovered === flower.userId}
          selected={selectedUserId === flower.userId}
          onHover={(v) => handleHover(flower.userId, v)}
        />
      ))}

      <Particles theme={theme} />

      <Sky
        sunPosition={theme === 'NIGHT' ? [0, -1, 0] : [1, 0.5, 0]}
        turbidity={theme === 'NIGHT' ? 0 : 8}
        rayleigh={theme === 'FANTASY' ? 4 : 2}
      />

      <OrbitControls
        minDistance={5}
        maxDistance={40}
        maxPolarAngle={Math.PI / 2.1}
        enablePan={false}
        dampingFactor={0.1}
        enableDamping
      />
    </Canvas>
  );
}
