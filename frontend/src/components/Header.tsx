import styles from './Header.module.css';

export default function Header() {
  return (
    <header className={styles.header}>
      <span className={styles.logo}>CollabCode</span>
      <span className={styles.tagline}>Realtime Collaborative Code Editor</span>
    </header>
  );
} 