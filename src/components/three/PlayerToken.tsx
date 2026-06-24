import React, { useRef, useEffect } from 'react';
import * as THREE from 'three';
import { PlayerState } from '../../game/types';
import { PLAYER_COLORS } from '../../game/Board';

interface PlayerTokenProps {
  player: PlayerState;
  position: [number, number, number];
}

export default function PlayerToken({ player, position }: PlayerTokenProps) {
  const groupRef = useRef<THREE.Group>(null);
  const color = PLAYER_COLORS[player.color] || '#ffffff';

  // Offset multiple tokens on the same tile
  const [x, y, z] = position;
  const tokenY = 0.2;

  return (
    <group ref={groupRef} position={[x, tokenY, z]}>
      {/* Token body - sphere */}
      <mesh castShadow>
        <sphereGeometry args={[0.1, 16, 16]} />
        <meshStandardMaterial
          color={color}
          roughness={0.3}
          metalness={0.4}
          emissive={color}
          emissiveIntensity={0.2}
        />
      </mesh>

      {/* Glow ring for current player marker */}
      <mesh>
        <torusGeometry args={[0.14, 0.02, 8, 16]} />
        <meshStandardMaterial
          color="#ffffff"
          roughness={0.3}
          emissive="#ffffff"
          emissiveIntensity={0.3}
          transparent
          opacity={0.6}
        />
      </mesh>
    </group>
  );
}
