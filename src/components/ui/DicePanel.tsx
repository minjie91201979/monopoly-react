import React, { useState } from 'react';
import { useGame } from '../../store/GameContext';

export default function DicePanel() {
  const { state, engine } = useGame();
  const [rolling, setRolling] = useState(false);
  const player = engine.currentPlayer;
  const canRoll = state.phase === 'waiting';

  const handleRoll = async () => {
    if (!canRoll || rolling) return;
    setRolling(true);
    // Simulate rolling delay
    await new Promise(r => setTimeout(r, 1000));
    engine.rollDice();
    setRolling(false);
  };

  return (
    <div style={{
      position: 'fixed', bottom: 100, left: '50%', transform: 'translateX(-50%)',
      zIndex: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12,
    }}>
      {/* Dice result display */}
      {state.diceResult && (
        <div style={{
          display: 'flex', gap: 12, padding: '10px 20px',
          borderRadius: 12, background: 'rgba(26,26,46,0.95)',
          border: '1px solid rgba(255,255,255,0.15)',
        }}>
          <DiceDot value={state.diceResult.dice1} />
          <DiceDot value={state.diceResult.dice2} />
          <div style={{ color: '#FFD700', fontSize: 18, fontWeight: 600, alignSelf: 'center' }}>
            = {state.diceResult.total}
            {state.diceResult.isDouble && <span style={{ marginLeft: 8, color: '#FF6B6B', fontSize: 14 }}>双数!</span>}
          </div>
        </div>
      )}

      {/* Roll button */}
      <button
        onClick={handleRoll}
        disabled={!canRoll || rolling}
        style={{
          width: 120, height: 48,
          borderRadius: 24,
          border: 'none',
          background: canRoll ? 'linear-gradient(135deg, #7C3AED, #A855F7)' : '#444',
          color: '#fff',
          fontSize: 18,
          fontWeight: 600,
          cursor: canRoll ? 'pointer' : 'not-allowed',
          boxShadow: canRoll ? '0 4px 20px rgba(124,58,237,0.5)' : 'none',
          transition: 'all 0.2s',
        }}
      >
        {rolling ? '🎲 ...' : '🎲 掷骰子'}
      </button>
    </div>
  );
}

function DiceDot({ value }: { value: number }) {
  return (
    <div style={{
      width: 48, height: 48, borderRadius: 10,
      background: '#f5f5f0', display: 'flex', justifyContent: 'center', alignItems: 'center',
    }}>
      <span style={{ fontSize: 24, fontWeight: 700, color: '#222' }}>{value}</span>
    </div>
  );
}
