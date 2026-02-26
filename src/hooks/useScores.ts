import { useState, useEffect } from 'react';
import type { GameResult } from '../types';

const STORAGE_KEY = 'nba-statzone-scores';

export function useScores() {
  const [results, setResults] = useState<GameResult[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(results));
  }, [results]);

  const addResult = (result: GameResult) => {
    setResults(prev => [result, ...prev].slice(0, 100)); // keep last 100
  };

  const bestScore = (gameId: string): number => {
    return results
      .filter(r => r.gameId === gameId)
      .reduce((max, r) => Math.max(max, r.score), 0);
  };

  const clearAll = () => setResults([]);

  return { results, addResult, bestScore, clearAll };
}
