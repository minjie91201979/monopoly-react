import React, { useMemo, useState } from 'react';
import { TileConfig, TileState } from '../../game/types';
import { GROUP_COLORS } from '../../game/Board';

interface TileProps {
  config: TileConfig;
  state: TileState;
  position: [number, number, number];
}

const TILE_COLORS: Record<string, string> = {
  start: '#4CAF50',
  jail: '#9E9E9E',
  'go-to-jail': '#616161',
  'free-parking': '#FFC107',
  chance: '#FF9800',
  community: '#2196F3',
  tax: '#F44336',
  railroad: '#5D4037',
  utility: '#9C27B0',
  property: '#ffffff',
};

export default function Tile({ config, state, position }: TileProps) {
  const [hovered, setHovered] = useState(false);
  const color = config.group ? GROUP_COLORS[config.group] : TILE_COLORS[config.type] || '#cccccc';

  const tileColor = useMemo(() => {
    if (state.mortgaged) return '#888';
    if (hovered) return '#ffffff';
    return color;
  }, [color, state.mortgaged, hovered]);

  // Owner indicator ring
  const ownerColor = useMemo(() => {
    if (!state.owner) return null;
    const colors: Record<string, string> = {
      red: '#FF4444', blue: '#4488FF', green: '#44CC44',
      yellow: '#FFCC00', purple: '#CC44CC', orange: '#FF8844',
    };
    return colors.red; // default
  }, [state.owner]);

  return (
    <group position={[position[0], position[1], position[2]]}>
      {/* Main tile body */}
      <mesh
        castShadow
        receiveShadow
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
      >
        <boxGeometry args={[1.0, 0.12, 1.0]} />
        <meshStandardMaterial
          color={tileColor}
          roughness={0.4}
          metalness={0.1}
          emissive={config.type === 'start' ? '#2E7D32' : '#000000'}
          emissiveIntensity={config.type === 'start' ? 0.3 : 0}
        />
      </mesh>

      {/* Color band - top strip for property groups */}
      {config.group && (
        <mesh position={[0, 0.07, 0]}>
          <boxGeometry args={[0.9, 0.02, 0.9]} />
          <meshStandardMaterial
            color={GROUP_COLORS[config.group]}
            roughness={0.3}
            emissive={GROUP_COLORS[config.group]}
            emissiveIntensity={0.1}
          />
        </mesh>
      )}

      {/* Price label */}
      {config.price && (
        <mesh position={[0, 0.08, -0.3]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.8, 0.3]} />
          <meshBasicMaterial color="transparent" opacity={0} transparent />
        </mesh>
      )}

      {/* Owner chip */}
      {state.owner && (
        <mesh position={[0, 0.14, 0]}>
          <cylinderGeometry args={[0.12, 0.12, 0.02, 16]} />
          <meshStandardMaterial color={ownerColor || '#fff'} roughness={0.3} emissive={ownerColor || '#ccc'} emissiveIntensity={0.4} />
        </mesh>
      )}

      {/* Hover highlight */}
      {hovered && (
        <mesh position={[0, 0.07, 0]}>
          <boxGeometry args={[1.02, 0.005, 1.02]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.3} />
        </mesh>
      )}
    </group>
  );
}
