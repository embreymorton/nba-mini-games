import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { PLAYERS, TEAM_COLORS } from '../data/players';
import { shuffle, randomFrom, formatStat, STAT_LABELS, SORTABLE_STATS } from '../utils/stats';
import { useScores } from '../hooks/useScores';
import type { Player, StatKey } from '../types';
import styles from './HigherLower.module.css';

type Round = { p1: Player; p2: Player };
type Result = 'correct' | 'wrong' | null;

function buildDeck(): Round[] {
  const players = shuffle(PLAYERS);
  const rounds: Round[] = [];
  for (let i = 0; i < players.length - 1; i++) {
    rounds.push({ p1: players[i], p2: players[i + 1] });
  }
  return rounds;
}

export default function HigherLower() {
  const navigate = useNavigate();
  const { addResult } = useScores();
  const [stat] = useState<StatKey>(() => randomFrom(SORTABLE_STATS));
  const [deck] = useState<Round[]>(buildDeck);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [result, setResult] = useState<Result>(null);
  const [revealed, setRevealed] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  const { p1, p2 } = deck[index];
  const teamColor1 = TEAM_COLORS[p1.teamAbbr] ?? '#333';
  const teamColor2 = TEAM_COLORS[p2.teamAbbr] ?? '#333';

  const guess = useCallback((dir: 'higher' | 'lower') => {
    if (revealed) return;
    setRevealed(true);
    const v1 = p1[stat] as number;
    const v2 = p2[stat] as number;
    const correct = dir === 'higher' ? v2 >= v1 : v2 <= v1;

    setResult(correct ? 'correct' : 'wrong');
    if (correct) {
      setTimeout(() => {
        const newScore = score + 1;
        setScore(newScore);
        setStreak(s => s + 1);
        if (index + 1 >= deck.length) {
          addResult({ gameId: 'higher-lower', score: newScore, maxScore: deck.length, date: new Date().toISOString() });
          setGameOver(true);
          return;
        }
        setIndex(i => i + 1);
        setRevealed(false);
        setResult(null);
      }, 800);
    } else {
      setTimeout(() => {
        addResult({ gameId: 'higher-lower', score, maxScore: deck.length, date: new Date().toISOString() });
        setGameOver(true);
      }, 800);
    }
  }, [revealed, p1, p2, stat, score, index, deck.length, addResult]);

  const restart = () => navigate(0); // reload route

  if (gameOver) return (
    <div className={styles.gameOver}>
      <div className={styles.gameOverIcon}>{score >= 8 ? '🏆' : score >= 4 ? '🔥' : '💀'}</div>
      <h2 className={styles.gameOverTitle}>Game Over</h2>
      <div className={styles.finalScore}>{score}<span>/{deck.length}</span></div>
      <p className={styles.statUsed}>{STAT_LABELS[stat]}</p>
      <div className={styles.btnRow}>
        <button className="btn-primary" onClick={restart}>Play Again</button>
        <button className="btn-secondary" onClick={() => navigate('/')}>← Menu</button>
      </div>
    </div>
  );

  return (
    <div className={styles.game}>
      <div className={styles.topBar}>
        <span className={styles.statBadge}>{STAT_LABELS[stat]}</span>
        <span className={styles.streakBadge}>🔥 {streak}</span>
      </div>

      <div className={styles.cards}>
        <PlayerCard player={p1} stat={stat} color={teamColor1} show />
        <div className={styles.vs}>VS</div>
        <PlayerCard
          player={p2}
          stat={stat}
          color={teamColor2}
          show={revealed}
          status={result}
        />
      </div>

      {!revealed ? (
        <div className={styles.buttons}>
          <button className={styles.btnHigher} onClick={() => guess('higher')}>↑ Higher</button>
          <button className={styles.btnLower} onClick={() => guess('lower')}>↓ Lower</button>
        </div>
      ) : (
        <div className={`${styles.resultFlash} ${result === 'correct' ? styles.correct : styles.wrong}`}>
          {result === 'correct' ? '✓ Correct!' : '✗ Wrong!'}
        </div>
      )}
    </div>
  );
}

function PlayerCard({
  player, stat, color, show, status,
}: {
  player: Player; stat: StatKey; color: string; show: boolean; status?: Result;
}) {
  return (
    <div
      className={`${styles.card} ${status === 'correct' ? styles.correct : ''} ${status === 'wrong' ? styles.wrong : ''}`}
      style={{ '--color': color } as React.CSSProperties}
    >
      <div className={styles.cardTeam}>{player.teamAbbr}</div>
      <div className={styles.cardName}>{player.name}</div>
      <div className={`${styles.cardStat} ${!show ? styles.hidden : ''}`}>
        {show ? formatStat(stat, player[stat] as number) : '?'}
      </div>
      <div className={styles.cardStatLabel}>{STAT_LABELS[stat]}</div>
    </div>
  );
}
