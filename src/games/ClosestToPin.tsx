import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { PLAYERS, TEAM_COLORS } from '../data/players';
import { shuffle, formatStat, STAT_LABELS } from '../utils/stats';
import { useScores } from '../hooks/useScores';
import type { Player, StatKey } from '../types';
import styles from './ClosestToPin.module.css';

// Stats suitable for guessing (not rings/mvps — too low variance)
const PIN_STATS: StatKey[] = [
  'ppg', 'rpg', 'apg', 'spg', 'bpg',
  'fgPct', 'threePct', 'ftPct',
  'allStarAppearances',
];

// How far off = 0 points (linear decay from 100 to 0)
const NORM_FACTORS: Record<StatKey, number> = {
  ppg: 12, rpg: 8, apg: 6, spg: 1.5, bpg: 1.5,
  fgPct: 15, threePct: 15, ftPct: 20,
  rings: 5, mvps: 5, allStarAppearances: 15, draft: 10,
};

const INPUT_STEP: Record<StatKey, string> = {
  ppg: '0.1', rpg: '0.1', apg: '0.1', spg: '0.1', bpg: '0.1',
  fgPct: '0.1', threePct: '0.1', ftPct: '0.1',
  rings: '1', mvps: '1', allStarAppearances: '1', draft: '1',
};

const ROUNDS = 5;
const MAX_PER_ROUND = 100;

function calcScore(stat: StatKey, guess: number, actual: number): number {
  const error = Math.abs(guess - actual);
  return Math.max(0, Math.round(MAX_PER_ROUND * (1 - error / NORM_FACTORS[stat])));
}

function fillColor(score: number): string {
  if (score >= 70) return 'var(--green)';
  if (score >= 40) return '#facc15';
  return 'var(--red)';
}

type Phase = 'input' | 'reveal';

interface Round { player: Player; stat: StatKey; }

function buildRounds(): Round[] {
  const players = shuffle(PLAYERS).slice(0, ROUNDS);
  return players.map(player => ({
    player,
    stat: PIN_STATS[Math.floor(Math.random() * PIN_STATS.length)],
  }));
}

export default function ClosestToPin() {
  const navigate = useNavigate();
  const { addResult } = useScores();

  const [rounds] = useState<Round[]>(buildRounds);
  const [roundIndex, setRoundIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>('input');
  const [guess, setGuess] = useState('');
  const [scores, setScores] = useState<number[]>([]);
  const [gameOver, setGameOver] = useState(false);

  const { player, stat } = rounds[roundIndex];
  const actual = player[stat] as number;
  const teamColor = TEAM_COLORS[player.teamAbbr] ?? '#333';
  const totalSoFar = scores.reduce((a, b) => a + b, 0);
  const guessNum = parseFloat(guess);
  const roundScore = scores[roundIndex] ?? null;
  const error = phase === 'reveal' ? Math.abs(guessNum - actual) : null;

  const submit = useCallback(() => {
    const g = parseFloat(guess);
    if (isNaN(g)) return;
    const pts = calcScore(stat, g, actual);
    setScores(prev => [...prev, pts]);
    setPhase('reveal');
  }, [guess, stat, actual]);

  const next = useCallback(() => {
    if (roundIndex + 1 >= ROUNDS) {
      const total = scores.reduce((a, b) => a + b, 0);
      addResult({
        gameId: 'closest-to-pin',
        score: total,
        maxScore: ROUNDS * MAX_PER_ROUND,
        date: new Date().toISOString(),
      });
      setGameOver(true);
    } else {
      setRoundIndex(i => i + 1);
      setPhase('input');
      setGuess('');
    }
  }, [roundIndex, scores, addResult]);

  const restart = () => navigate(0);

  if (gameOver) {
    const total = scores.reduce((a, b) => a + b, 0);
    const pct = total / (ROUNDS * MAX_PER_ROUND);
    const emoji = pct >= 0.8 ? '🏆' : pct >= 0.5 ? '🔥' : '💀';
    return (
      <div className={styles.gameOver}>
        <div className={styles.gameOverIcon}>{emoji}</div>
        <h2 className={styles.gameOverTitle}>Game Over</h2>
        <div className={styles.finalScore}>{total}<span>/{ROUNDS * MAX_PER_ROUND}</span></div>
        <div className={styles.breakdown}>
          {rounds.map((r, i) => (
            <div key={i} className={styles.breakdownRow}>
              <span className={styles.breakdownLeft}>
                {r.player.name.split(' ').slice(-1)[0]} — {STAT_LABELS[r.stat]}
              </span>
              <span className={styles.breakdownPts}>{scores[i]} pts</span>
            </div>
          ))}
        </div>
        <div className={styles.btnRow}>
          <button className="btn-primary" onClick={restart}>Play Again</button>
          <button className="btn-secondary" onClick={() => navigate('/')}>← Menu</button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.game}>
      <div className={styles.topBar}>
        <span className={styles.roundBadge}>Round {roundIndex + 1}/{ROUNDS}</span>
        <span className={styles.scoreBadge}>⭐ {totalSoFar}</span>
      </div>

      <div
        className={styles.playerCard}
        style={{ '--color': teamColor } as React.CSSProperties}
      >
        <div className={styles.cardTeam}>{player.teamAbbr}</div>
        <div className={styles.cardName}>{player.name}</div>
        <div className={styles.statPill}>{STAT_LABELS[stat]}</div>
      </div>

      {phase === 'input' ? (
        <div className={styles.inputArea}>
          <p className={styles.prompt}>
            Guess {player.name.split(' ')[0]}'s career {STAT_LABELS[stat]}
          </p>
          <div className={styles.inputRow}>
            <input
              type="number"
              step={INPUT_STEP[stat]}
              className={styles.guessInput}
              value={guess}
              onChange={e => setGuess(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && submit()}
              placeholder="0"
              autoFocus
            />
            <button
              className="btn-primary"
              onClick={submit}
              disabled={guess === '' || isNaN(guessNum)}
            >
              Lock In
            </button>
          </div>
          {['fgPct', 'threePct', 'ftPct'].includes(stat) && (
            <p className={styles.hint}>Enter as a percentage, e.g. 45.2</p>
          )}
        </div>
      ) : (
        <div className={styles.reveal}>
          <div className={styles.compareRow}>
            <div className={styles.compareItem}>
              <div className={styles.compareLabel}>Your Guess</div>
              <div className={styles.compareValue}>{formatStat(stat, guessNum)}</div>
            </div>
            <div className={styles.compareDivider}>vs</div>
            <div className={styles.compareItem}>
              <div className={styles.compareLabel}>Actual</div>
              <div className={`${styles.compareValue} ${styles.actual}`}>
                {formatStat(stat, actual)}
              </div>
            </div>
          </div>

          <div className={styles.errorLine}>
            Off by {formatStat(stat, error!)}
          </div>

          <div className={styles.barWrap}>
            <div className={styles.barTrack}>
              <div
                className={styles.barFill}
                style={{
                  width: `${roundScore ?? 0}%`,
                  background: fillColor(roundScore ?? 0),
                }}
              />
            </div>
          </div>

          <div className={styles.pointsEarned}>
            +{roundScore} <span>pts</span>
          </div>

          <button className="btn-primary" onClick={next}>
            {roundIndex + 1 >= ROUNDS ? 'See Results' : 'Next Round →'}
          </button>
        </div>
      )}
    </div>
  );
}
