import React, { useEffect, useRef } from 'react';
import { useGame } from '../../store/GameContext';
import { PLAYER_COLORS } from '../../game/Board';

export default function GameLog() {
  const { state } = useGame();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [state.gameLog.length]);

  const logs = state.gameLog.slice(-20); // show last 20 entries

  return (
    <div style={{
      position: 'fixed', left: 10, bottom: 20, zIndex: 10,
      width: 260, maxHeight: 200, overflowY: 'auto',
      borderRadius: 12, padding: 10,
      background: 'rgba(26,26,46,0.9)',
      backdropFilter: 'blur(10px)',
      border: '1px solid rgba(255,255,255,0.1)',
      fontSize: 11,
    }} ref={scrollRef}>
      <div style={{ color: '#888', fontSize: 12, fontWeight: 600, marginBottom: 8 }}>操作日志</div>
      {logs.map((entry, i) => {
        const player = state.players.find(p => p.id === entry.playerId);
        const color = player ? PLAYER_COLORS[player.color] : '#888';
        return (
          <div key={i} style={{ color: '#ccc', lineHeight: 1.8 }}>
            <span style={{ color, fontWeight: 500 }}>{player?.name || '系统'}</span>
            : {entry.message}
          </div>
        );
      })}
    </div>
  );
}
