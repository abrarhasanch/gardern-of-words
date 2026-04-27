'use client';
import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Theme } from '@/store/garden.store';

const PARTICLE_COLORS: Record<Theme, string> = {
  SPRING:  '#ffffff',
  FANTASY: '#a78bfa',
  NIGHT:   '#93c5fd',
  AUTUMN:  '#fcd34d',
};

interface Props { count?: number; theme: Theme }

export function Particles({ count = 300, theme }: Props) {
  const mesh  = useRef<THREE.Points>(null);
  const color = PARTICLE_COLORS[theme];

  const [positions, phases] = useMemo(() => {
    const pos    = new Float32Array(count * 3);
    const phases = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3]     = (Math.random() - 0.5) * 40;
      pos[i * 3 + 1] = Math.random() * 12;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 40;
      phases[i]      = Math.random() * Math.PI * 2;
    }
    return [pos, phases];
  }, [count]);

  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions.slice(), 3));
    return g;
  }, [positions]);

  useFrame(({ clock }) => {
    if (!mesh.current) return;
    const t   = clock.getElapsedTime() * 0.2;
    const pos = mesh.current.geometry.attributes['position'] as THREE.BufferAttribute;
    for (let i = 0; i < count; i++) {
      pos.array[i * 3 + 1] = (positions[i * 3 + 1] + t + phases[i]) % 12;
    }
    pos.needsUpdate = true;
  });

  return (
    <points ref={mesh} geometry={geo}>
      <pointsMaterial color={color} size={0.06} transparent opacity={0.6} sizeAttenuation />
    </points>
  );
}
