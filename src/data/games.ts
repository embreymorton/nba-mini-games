import type { GameMeta } from '../types';

export const GAMES: GameMeta[] = [
  {
    id: 'higher-lower',
    name: 'Higher or Lower',
    icon: '📊',
    description: 'Compare two players and guess who has the better stat.',
    difficulty: 'Easy',
    route: '/games/higher-lower',
  },
  {
    id: 'guess-player',
    name: 'Guess the Player',
    icon: '🏀',
    description: 'Identify the mystery player from progressive stat hints.',
    difficulty: 'Medium',
    route: '/games/guess-player',
  },
  {
    id: 'stat-scramble',
    name: 'Stat Scramble',
    icon: '🎯',
    description: 'Drag and drop players into the correct stat ranking.',
    difficulty: 'Hard',
    route: '/games/stat-scramble',
  },
  // 👇 Add more games here — just add a route in App.tsx too
];
