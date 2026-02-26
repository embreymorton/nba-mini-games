import { Link } from 'react-router-dom';
import { GAMES } from '../data/games';
import { useScores } from '../hooks/useScores';
import styles from './Home.module.css';

const DIFFICULTY_COLOR = {
  Easy: '#4ade80',
  Medium: '#fbbf24',
  Hard: '#f87171',
};

export default function Home() {
  const { bestScore } = useScores();

  return (
    <div className={styles.page}>
      <div className={styles.hero}>
        <h1 className={styles.title}>NBA StatZone</h1>
        <p className={styles.subtitle}>TEST YOUR BASKETBALL KNOWLEDGE</p>
        <div className={styles.divider} />
      </div>

      <div className={styles.grid}>
        {GAMES.map((game) => {
          const best = bestScore(game.id);
          return (
            <Link key={game.id} to={game.route} className={styles.card}>
              <div className={styles.cardIcon}>{game.icon}</div>
              <div className={styles.cardBody}>
                <h2 className={styles.cardName}>{game.name}</h2>
                <p className={styles.cardDesc}>{game.description}</p>
              </div>
              <div className={styles.cardFooter}>
                <span
                  className={styles.difficulty}
                  style={{ color: DIFFICULTY_COLOR[game.difficulty] }}
                >
                  {game.difficulty}
                </span>
                {best > 0 && (
                  <span className={styles.best}>Best: {best}</span>
                )}
              </div>
              <span className={styles.arrow}>→</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
