import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { GameProvider } from './store/GameContext';
import GamePage from './pages/GamePage';

export default function App() {
  return (
    <BrowserRouter>
      <GameProvider>
        <Routes>
          <Route path="/" element={<GamePage />} />
        </Routes>
      </GameProvider>
    </BrowserRouter>
  );
}
