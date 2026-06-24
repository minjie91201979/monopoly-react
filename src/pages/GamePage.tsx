import React from 'react';
import ThreeCanvas from '../components/three/ThreeCanvas';
import Board from '../components/three/Board';
import TopBar from '../components/ui/TopBar';
import DicePanel from '../components/ui/DicePanel';
import ActionButtons from '../components/ui/ActionButtons';
import GameLog from '../components/ui/GameLog';
import AIController from '../components/ui/AIController';
import { useGame } from '../store/GameContext';

export default function GamePage() {
  const { state } = useGame();

  if (state.phase === 'ended') {
    const winner = state.players.find(p => p.id === state.winner);
    return (
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        height: '100vh', background: 'linear-gradient(135deg, #1a1a2e, #16213e)',
        color: '#fff',
      }}>
        <div style={{ fontSize: 48, marginBottom: 20 }}>🏆</div>
        <div style={{ fontSize: 32, fontWeight: 700, marginBottom: 12 }}>
          {winner?.name} 获胜！
        </div>
        <button
          onClick={() => window.location.reload()}
          style={{
            marginTop: 40, padding: '12px 40px', borderRadius: 12,
            border: 'none', background: 'linear-gradient(135deg, #7C3AED, #A855F7)',
            color: '#fff', fontSize: 18, fontWeight: 600, cursor: 'pointer',
          }}
        >
          再来一局
        </button>
      </div>
    );
  }

  return (
    <div style={{ width: '100vw', height: '100vh', overflow: 'hidden' }}>
      {/* 3D Scene */}
      <ThreeCanvas>
        <Board />
      </ThreeCanvas>

      {/* UI Overlay */}
      <TopBar />
      <DicePanel />
      <ActionButtons />
      <GameLog />
      <AIController />
    </div>
  );
}
