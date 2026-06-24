import React, { useMemo } from 'react';
import { BOARD_TILES, GROUP_COLORS } from '../../game/Board';
import { TileState, TileConfig } from '../../game/types';
import Tile from './Tile';
import PlayerToken from './PlayerToken';
import Building from './Building';
import Dice from './Dice';
import { useGame } from '../../store/GameContext';

const BOARD_SIZE = 10;
const SPACING = 1.15;
const HALF = (BOARD_SIZE - 1) / 2;

function getTilePosition(index: number): [number, number, number] {
  if (index <= 10) {
    return [(index - HALF) * SPACING, 0, -HALF * SPACING];
  } else if (index <= 20) {
    return [HALF * SPACING, 0, ((index - 10) - HALF) * SPACING];
  } else if (index < 30) {
    return [((30 - index) - HALF) * SPACING, 0, HALF * SPACING];
  } else {
    return [-HALF * SPACING, 0, (-(index - 30) + HALF) * SPACING];
  }
}

export function getTilePos(index: number): [number, number, number] {
  return getTilePosition(index);
}

export default function Board() {
  const { state } = useGame();

  const tiles = useMemo(() => {
    return BOARD_TILES.map((config, index) => ({
      config,
      state: state.board[index] as TileState,
      position: getTilePosition(index),
    }));
  }, [state.board]);

  return (
    <group>
      {/* Floor plane */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]}>
        <planeGeometry args={[13, 13]} />
        <meshStandardMaterial color="#2a2a3a" roughness={0.8} />
      </mesh>

      {/* Tiles */}
      {tiles.map(({ config, state: tileState, position }) => (
        <group key={config.index}>
          <Tile
            config={config}
            state={tileState}
            position={position}
          />
          {tileState.houses > 0 && (
            <Building
              level={tileState.houses}
              position={[position[0], 0.25, position[2]]}
            />
          )}
        </group>
      ))}

      {/* Player tokens */}
      {state.players.filter(p => !p.bankrupt).map(player => (
        <PlayerToken
          key={player.id}
          player={player}
          position={getTilePosition(player.position)}
        />
      ))}

      {/* Dice */}
      <Dice diceResult={state.diceResult} />
    </group>
  );
}
