import React, { useEffect } from 'react';
import { useGame } from '../../store/GameContext';

export default function AIController() {
  const { state, engine } = useGame();
  const player = engine.currentPlayer;

  useEffect(() => {
    if (!player.isAI || player.bankrupt || state.phase === 'ended') return;

    const delay = state.phase === 'waiting' ? 1200 : 600;

    const timer = setTimeout(() => {
      if (state.phase === 'waiting') {
        engine.aiAct();
      } else if (state.phase === 'acting') {
        engine.aiAct();
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [state.phase, state.currentPlayerIndex, state.turnNumber]);

  if (!player.isAI) return null;
  if (state.phase !== 'waiting' && state.phase !== 'acting') return null;

  return (
    <div style={{
      position: 'fixed', bottom: 80, left: '50%', transform: 'translateX(-50%)', zIndex: 10,
      padding: '8px 24px', borderRadius: 20,
      background: 'rgba(124,58,237,0.2)',
      border: '1px solid rgba(124,58,237,0.4)',
      color: '#A855F7', fontSize: 14,
    }}>
      {player.name} 思考中...
    </div>
  );
}
