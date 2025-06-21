import styles from './RunButton.module.css';

interface RunButtonProps {
  onClick: () => void;
  loading?: boolean;
}

export default function RunButton({ onClick, loading }: RunButtonProps) {
  return (
    <button className={styles.button} onClick={onClick} disabled={loading}>
      {loading ? 'Running...' : 'Run'}
    </button>
  );
} 