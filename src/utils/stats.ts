import type { Player, StatKey } from '../types';

export const shuffle = <T>(arr: T[]): T[] =>
  [...arr].sort(() => Math.random() - 0.5);

export const randomFrom = <T>(arr: T[]): T =>
  arr[Math.floor(Math.random() * arr.length)];

export const formatStat = (key: StatKey, value: number): string => {
  if (['fgPct', 'threePct', 'ftPct'].includes(key)) return `${value.toFixed(1)}%`;
  if (Number.isInteger(value)) return String(value);
  return value.toFixed(1);
};

export const STAT_LABELS: Record<StatKey, string> = {
  ppg: 'Points Per Game',
  rpg: 'Rebounds Per Game',
  apg: 'Assists Per Game',
  spg: 'Steals Per Game',
  bpg: 'Blocks Per Game',
  fgPct: 'FG%',
  threePct: '3P%',
  ftPct: 'FT%',
  rings: 'Championship Rings',
  mvps: 'MVP Awards',
  draft: 'Draft Year',
  allStarAppearances: 'All-Star Appearances',
};

export const SORTABLE_STATS: StatKey[] = [
  'ppg', 'rpg', 'apg', 'spg', 'bpg', 'rings', 'mvps', 'allStarAppearances',
];

export const compareableStat = (key: StatKey, a: Player, b: Player) => {
  // For draft year, ascending = earlier; for all others, higher = better
  return key === 'draft' ? a[key] - b[key] : (b[key] as number) - (a[key] as number);
};
