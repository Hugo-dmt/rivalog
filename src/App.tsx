/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import Home from './pages/Home';
import GameSetup from './pages/GameSetup';
import MatchPlay from './pages/MatchPlay';
import OrderOfPlay from './pages/OrderOfPlay';
import { initAuthListener } from './services/authService';

export default function App() {
  useEffect(() => {
    initAuthListener();
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/setup/:gameId" element={<GameSetup />} />
        <Route path="/order/:gameId" element={<OrderOfPlay />} />
        <Route path="/match/:matchId" element={<MatchPlay />} />
      </Routes>
    </BrowserRouter>
  );
}

