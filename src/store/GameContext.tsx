import React, { createContext, useContext, useReducer, useRef, useEffect, useMemo, ReactNode } from 'react';
import { GameState } from '../game/types';
import { GameEngine } from '../game/GameEngine';

// ============================================================
// Context
// ============================================================

interface GameContextValue {
  state: GameState;
  engine: GameEngine;
}

const GameContext = createContext<GameContextValue | null>(null);

// ============================================================
// Provider
// ============================================================

export function GameProvider({ children }: { children: ReactNode }) {
  const engineRef = useRef<GameEngine>(new GameEngine());
  const [, forceUpdate] = useReducer(x => x + 1, 0);

  useEffect(() => {
    const engine = engineRef.current;
    const unsub = engine.subscribe((_newState) => {
      forceUpdate();
    });
    return unsub;
  }, []);

  const value = useMemo(() => ({
    state: engineRef.current.state,
    engine: engineRef.current,
  }), [engineRef.current.state.phase, engineRef.current.state.currentPlayerIndex, engineRef.current.state.turnNumber]);

  return (
    <GameContext.Provider value={value}>
      {children}
    </GameContext.Provider>
  );
}

// ============================================================
// Hook
// ============================================================

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used within GameProvider');
  return ctx;
}
