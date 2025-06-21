import styles from './OutputPanel.module.css';

interface OutputPanelProps {
  output: string;
  error?: boolean;
}

export default function OutputPanel({ output, error }: OutputPanelProps) {
  return (
    <div className={error ? styles.error : styles.panel}>
      <strong>Output:</strong>
      <pre className={styles.pre}>{output}</pre>
    </div>
  );
} 