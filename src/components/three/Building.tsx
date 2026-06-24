import React, { useMemo } from 'react';

interface BuildingProps {
  level: number;
  position: [number, number, number];
}

const BUILDING_COLORS = ['#4CAF50', '#2196F3', '#FF9800', '#F44336', '#FFD700'];
const BUILDING_SIZES: [number, number, number][] = [
  [0.3, 0.22, 0.3],
  [0.35, 0.3, 0.35],
  [0.38, 0.38, 0.38],
  [0.4, 0.45, 0.4],
  [0.42, 0.55, 0.42],
];

export default function Building({ level, position }: BuildingProps) {
  const colorIndex = Math.min(level - 1, 4);
  const [w, h, d] = BUILDING_SIZES[colorIndex];
  const color = BUILDING_COLORS[colorIndex];

  const isHotel = level >= 5;

  return (
    <group position={[position[0], position[1] + h / 2, position[2]]}>
      {/* Main building body */}
      <mesh castShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial
          color={color}
          roughness={0.4}
          metalness={0.2}
        />
      </mesh>

      {/* Roof for levels 3+ */}
      {level >= 3 && (
        <mesh position={[0, h / 2 + 0.06, 0]} castShadow>
          <coneGeometry args={[w * 0.55, 0.12, 4]} />
          <meshStandardMaterial color="#8B0000" roughness={0.5} />
        </mesh>
      )}

      {/* Hotel sign */}
      {isHotel && (
        <mesh position={[0, 0.5, 0]} castShadow>
          <boxGeometry args={[0.25, 0.08, 0.04]} />
          <meshStandardMaterial
            color="#FF0000"
            roughness={0.2}
            emissive="#FF0000"
            emissiveIntensity={0.5}
          />
        </mesh>
      )}
    </group>
  );
}
