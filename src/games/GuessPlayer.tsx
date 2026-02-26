import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { PLAYERS } from '../data/players';
import { randomFrom, formatStat } from '../utils/stats';
import { useScores } from '../hooks/useScores';
import type { Player, StatKey } from '../types';
import styles from './GuessPlayer.module.css';

type Hint = { label: string; value: string };

function buildHints(p: Player): Hint[] {
  return [
    { label: 'Position', value: p.pos },
    { label: 'Draft Year', value: String(p.draft) },
    { label: 'Team', value: p.team },
    { label: 'PPG', value: formatStat('ppg', p.ppg) },
    { label: 'RPG', value: formatStat('rpg', p.rpg) },
    { label: 'APG', value: formatStat('apg', p.apg) },
    { label: 'Rings 💍', value: String(p.rings) },
    { label: 'MVPs', value: String(p.mvps) },
    { label: 'Jersey #', value: `#${p.number}` },
  ];
}

export default function GuessPlayer() {
  const navigate = useNavigate();
  const { addResult } = useScores();
  const [player] = useState<Player>(() => randomFrom(PLAYERS));
  const hints = buildHints(player);
  const [revealed, setRevealed] = useState(1);
  const [input, setInput] = useState('');
  const [status, setStatus] = useState<'correct' | 'wrong' | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const maxPoints = hints.length;
  const points = Math.max(maxPoints - revealed + 1, 1);

  const submit = () => {
    if (!input.trim()) return;
    const norm = (s: string) => s.toLowerCase().trim();
    const correct =
      norm(input) === norm(player.name) ||
      norm(player.name).includes(norm(input));
    setStatus(correct ? 'correct' : 'wrong');
    addResult({
      gameId: 'guess-player',
      score: correct ? points : 0,
      maxScore: maxPoints,
      date: new Date().toISOString(),
    });
  };

  const addHint = () => {
    if (revealed < hints.length) {
      setRevealed(r => r + 1);
      inputRef.current?.focus();
    }
  };

  return (
    <div className={styles.game}>
      <div className={styles.topBar}>
        <h2 className={styles.heading}>Guess the Player</h2>
        <span className={styles.pointsBadge}>⚡ {points} pts</span>
      </div>

      <div className={styles.hintsGrid}>
        {hints.slice(0, revealed).map((h, i) => (
          <div key={h.label} className={styles.hint} style={{ animationDelay: `${i * 0.04}s` }}>
            <div className={styles.hintLabel}>{h.label}</div>
            <div className={styles.hintValue}>{h.value}</div>
          </div>
        ))}
      </div>

      {status === null ? (
        <div className={styles.inputArea}>
          {revealed < hints.length && (
            <button className={styles.btnHint} onClick={addHint}>
              + Reveal Hint ({hints[revealed]?.label})
            </button>
          )}
          <div className={styles.inputRow}>
            <input
              ref={inputRef}
              className={styles.input}
              placeholder="Enter player name..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && submit()}
            />
            <button className="btn-primary" onClick={submit}>Guess</button>
          </div>
        </div>
      ) : (
        <div className={`${styles.result} ${status === 'correct' ? styles.correct : styles.wrong}`}>
          <div className={styles.resultIcon}>{status === 'correct' ? '🏀' : '❌'}</div>
          <h3>
            {status === 'correct'
              ? <>Correct! <span>{player.name}</span></>
              : <>It was <span>{player.name}</span></>
            }
          </h3>
          {status === 'correct' && (
            <div className={styles.pointsEarned}>+{points} points</div>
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
