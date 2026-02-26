import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './components/Home';
import HigherLower from './games/HigherLower';
import GuessPlayer from './games/GuessPlayer';
import StatScramble from './games/StatScramble';
import ClosestToPin from './games/ClosestToPin';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/games/higher-lower" element={<HigherLower />} />
          <Route path="/games/guess-player" element={<GuessPlayer />} />
          <Route path="/games/stat-scramble" element={<StatScramble />} />
          <Route path="/games/closest-to-pin" element={<ClosestToPin />} />
          {/* Add new game routes here */}
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
