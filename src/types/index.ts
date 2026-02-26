// ─── Player ──────────────────────────────────────────────────────────────────
export interface Player {
  id: string;
  name: string;
  team: string;
  teamAbbr: string;
  pos: Position;
  number: number;
  draft: number;
  // Career averages
  ppg: number;
  rpg: number;
  apg: number;
  spg: number;
  bpg: number;
  fgPct: number;
  threePct: number;
  ftPct: number;
  // Accolades
  rings: number;
  mvps: number;
  allStarAppearances: number;
}

export type Position = 'PG' | 'SG' | 'SF' | 'PF' | 'C';

export type StatKey = keyof Pick<
  Player,
  'ppg' | 'rpg' | 'apg' | 'spg' | 'bpg' | 'fgPct' | 'threePct' | 'ftPct' | 'rings' | 'mvps' | 'draft' | 'allStarAppearances'
>;

// ─── Game Registry ────────────────────────────────────────────────────────────
export interface GameMeta {
  id: string;
  name: string;
  icon: string;
  description: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  route: string;
}

// ─── Score / Session ──────────────────────────────────────────────────────────
export interface GameResult {
  gameId: string;
  score: number;
  maxScore: number;
  date: string;
}
