import React from 'react';
import { useGame } from '../../store/GameContext';
import { PLAYER_COLORS } from '../../game/Board';
import { BOARD_TILES } from '../../game/Board';

export default function TopBar() {
  const { state, engine } = useGame();
  const player = engine.currentPlayer;

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 10,
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      padding: '12px 20px',
      background: 'rgba(26, 26, 46, 0.9)',
      backdropFilter: 'blur(10px)',
      borderBottom: '1px solid rgba(255,255,255,0.1)',
    }}>
      {/* Game title */}
      <div style={{ color: '#fff', fontSize: 18, fontWeight: 600 }}>
        大富翁 <span style={{ color: '#888', fontSize: 13, fontWeight: 400 }}>回合 {state.turnNumber}</span>
      </div>

      {/* Players status */}
      <div style={{ display: 'flex', gap: 16 }}>
        {state.players.map(p => (
          <div key={p.id} style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '6px 14px',
            borderRadius: 12,
            background: p.id === player.id ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.05)',
            border: p.id === player.id ? `2px solid ${PLAYER_COLORS[p.color]}` : '2px solid transparent',
            opacity: p.bankrupt ? 0.4 : 1,
          }}>
            <div style={{
              width: 12, height: 12, borderRadius: '50%',
              background: PLAYER_COLORS[p.color],
              boxShadow: `0 0 6px ${PLAYER_COLORS[p.color]}`,
            }} />
            <span style={{ color: '#ddd', fontSize: 13 }}>{p.name}</span>
            <span style={{ color: '#FFD700', fontSize: 13, fontWeight: 600 }}>
              ¥{p.money.toLocaleString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
