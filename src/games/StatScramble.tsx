import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PLAYERS, TEAM_COLORS } from '../data/players';
import { shuffle, randomFrom, formatStat, STAT_LABELS, SORTABLE_STATS } from '../utils/stats';
import { useScores } from '../hooks/useScores';
import type { Player, StatKey } from '../types';
import styles from './StatScramble.module.css';

const POOL_SIZE = 5;

export default function StatScramble() {
  const navigate = useNavigate();
  const { addResult } = useScores();
  const [stat] = useState<StatKey>(() => randomFrom(SORTABLE_STATS));
  const [pool] = useState<Player[]>(() => shuffle(PLAYERS).slice(0, POOL_SIZE));
  const [order, setOrder] = useState<Player[]>(() => shuffle(pool));
  const [dragging, setDragging] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [correct, setCorrect] = useState(false);

  const correctOrder = [...pool].sort((a, b) =>
    stat === 'draft'
      ? a[stat] - b[stat]
      : (b[stat] as number) - (a[stat] as number)
  );

  const isCorrectPos = (player: Player, i: number) =>
    player.id === correctOrder[i].id;

  const handleDragStart = (i: number) => setDragging(i);

  const handleDragOver = (e: React.DragEvent, i: number) => {
    e.preventDefault();
    if (dragging === null || dragging === i) return;
    const next = [...order];
    const [item] = next.splice(dragging, 1);
    next.splice(i, 0, item);
    setOrder(next);
    setDragging(i);
  };

  const submit = () => {
    const allCorrect = order.every((p, i) => isCorrectPos(p, i));
    const correctCount = order.filter((p, i) => isCorrectPos(p, i)).length;
    setCorrect(allCorrect);
    setSubmitted(true);
    addResult({
      gameId: 'stat-scramble',
      score: correctCount,
      maxScore: POOL_SIZE,
      date: new Date().toISOString(),
    });
  };

  return (
    <div className={styles.game}>
      <div className={styles.topBar}>
        <h2 className={styles.heading}>Stat Scramble</h2>
        <span className={styles.badge}>
          {stat === 'draft' ? '⬇ Earliest First' : '⬇ Highest First'}
        </span>
      </div>

      <div className={styles.instruction}>
        Drag to rank by <strong>{STAT_LABELS[stat]}</strong>
      </div>

      <div className={styles.list}>
        {order.map((player, i) => {
          const color = TEAM_COLORS[player.teamAbbr] ?? '#444';
          const posCorrect = submitted && isCorrectPos(player, i);
          const posWrong = submitted && !isCorrectPos(player, i);
          return (
            <div
              key={player.id}
              className={`${styles.item} ${posCorrect ? styles.correct : ''} ${posWrong ? styles.wrong : ''}`}
              style={{ '--color': color } as React.CSSProperties}
              draggable={!submitted}
              onDragStart={() => handleDragStart(i)}
              onDragOver={e => handleDragOver(e, i)}
              onDragEnd={() => setDragging(null)}
            >
              <span className={styles.rank}>{i + 1}</span>
              <div className={styles.playerInfo}>
                <span className={styles.name}>{player.name}</span>
                <span className={styles.team}>{player.teamAbbr}</span>
              </div>
              {submitted ? (
                <span className={styles.revealedStat}>
                  {formatStat(stat, player[stat] as number)}
                </span>
              ) : (
                <span className={styles.dragHandle}>⠿</span>
              )}
            </div>
          );
        })}
      </div>

      {!submitted ? (
        <button className="btn-primary" style={{ width: '100%' }} onClick={submit}>
          Submit Order
        </button>
      ) : (
        <div className={`${styles.result} ${correct ? styles.correct : styles.wrong}`}>
          <div className={styles.resultIcon}>{correct ? '🏆' : '😬'}</div>
          <h3>{correct ? 'Perfect Order!' : 'Not Quite...'}</h3>
          {!correct && (
            <p className={styles.correctAnswer}>
              Correct order: {correctOrder.map(p => p.name.split(' ')[1]).join(' → ')}
            </p>
          )}
          <div className={styles.resultBtns}>
            <button className="btn-primary" onClick={() => navigate(0)}>Play Again</button>
            <button className="btn-secondary" onClick={() => navigate('/')}>← Menu</button>
          </div>
        </div>
      )}
    </div>
  );
}
