'use client';
import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { FlowerData } from '@/store/garden.store';
import { hashNumber } from '@/lib/utils';

interface Props {
  flower:   FlowerData;
  position: [number, number, number];
  onClick:  () => void;
  hovered:  boolean;
  selected: boolean;
  onHover:  (v: boolean) => void;
}

function getGrowthStage(count: number): 0 | 1 | 2 | 3 {
  if (count >= 20) return 3;
  if (count >= 10) return 2;
  if (count >= 5)  return 1;
  return 0;
}

export function FlowerMesh({ flower, position, onClick, hovered, selected, onHover }: Props) {
  const groupRef  = useRef<THREE.Group>(null);
  const petalRefs = useRef<THREE.Mesh[]>([]);

  const phase      = useMemo(() => (hashNumber(flower.userId) % 1000) / 1000 * Math.PI * 2, [flower.userId]);
  const stage      = getGrowthStage(flower.messageCount);
  const color      = new THREE.Color(flower.flowerColor);
  const center     = new THREE.Color(flower.flowerColor).lerp(new THREE.Color('#ffffff'), 0.4);
  const stemHeight = 1.2 + stage * 0.4;
  const petalCount = 5 + stage;
  const petalScale = 0.18 + stage * 0.06;
  const targetScale = selected ? 1.4 : hovered ? 1.1 : 1.0;

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.rotation.z = Math.sin(t * 0.6 + phase) * 0.04;
    groupRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);

    if (stage === 3) {
      petalRefs.current.forEach((p, i) => {
        if (p) p.rotation.y = t * 0.3 + (i / petalCount) * Math.PI * 2;
      });
    }
  });

  const petals = useMemo(() => {
    const arr = [];
    for (let i = 0; i < petalCount; i++) {
      const angle = (i / petalCount) * Math.PI * 2;
      const r = petalScale * 2.2;
      arr.push({
        key: i,
        pos: [Math.cos(angle) * r, stemHeight + 0.05, Math.sin(angle) * r] as [number, number, number],
      });
    }
    if (stage >= 1) {
      for (let i = 0; i < petalCount; i++) {
        const angle = (i / petalCount) * Math.PI * 2 + Math.PI / petalCount;
        const r = petalScale * 1.4;
        arr.push({
          key: petalCount + i,
          pos: [Math.cos(angle) * r, stemHeight + 0.02, Math.sin(angle) * r] as [number, number, number],
        });
      }
    }
    return arr;
  }, [stage, petalCount, petalScale, stemHeight]);

  return (
    <group
      ref={groupRef}
      position={position}
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      onPointerOver={() => onHover(true)}
      onPointerOut={() => onHover(false)}
    >
      <mesh position={[0, stemHeight / 2, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.06, stemHeight, 8]} />
        <meshStandardMaterial color="#4a7c59" roughness={0.8} />
      </mesh>

      {petals.map(({ key, pos }) => (
        <mesh
          key={key}
          ref={(el) => { if (el) petalRefs.current[key] = el; }}
          position={pos}
          rotation={[Math.PI / 5, 0, 0]}
          castShadow
        >
          <sphereGeometry args={[petalScale, 8, 6]} />
          <meshStandardMaterial
            color={color}
            roughness={0.4}
            transparent
            opacity={0.92}
            emissive={selected ? color : undefined}
            emissiveIntensity={selected ? 0.3 : 0}
          />
        </mesh>
      ))}

      <mesh position={[0, stemHeight, 0]} castShadow>
        <sphereGeometry args={[petalScale * 0.8, 12, 10]} />
        <meshStandardMaterial
          color={center}
          roughness={0.2}
          emissive={stage >= 2 || selected ? center : undefined}
          emissiveIntensity={selected ? 0.8 : stage >= 2 ? 0.4 : 0}
        />
      </mesh>

      {(hovered || selected) && (
        <Html position={[0, stemHeight + 0.7, 0]} center>
          <div className="bg-white/90 backdrop-blur-sm rounded-full px-3 py-1 text-xs font-medium text-[--forest] shadow-md whitespace-nowrap border border-[--mist]">
            {flower.name}
          </div>
        </Html>
      )}
    </group>
  );
}
