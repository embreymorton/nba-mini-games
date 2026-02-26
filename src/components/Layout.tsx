import { Link, Outlet, useLocation } from 'react-router-dom';
import styles from './Layout.module.css';

export default function Layout() {
  const { pathname } = useLocation();
  const isHome = pathname === '/';

  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <Link to="/" className={styles.logo}>
          <span className={styles.logoText}>NBA</span>
          <span className={styles.logoAccent}>StatZone</span>
        </Link>
        {!isHome && (
          <Link to="/" className={styles.backLink}>← All Games</Link>
        )}
      </header>
      <main className={styles.main}>
        <Outlet />
      </main>
      <footer className={styles.footer}>
        <span>NBA StatZone · Stats are career averages</span>
      </footer>
    </div>
  );
}
