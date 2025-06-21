import styles from './LanguageSelector.module.css';

interface LanguageOption {
  label: string;
  value: string;
}

interface LanguageSelectorProps {
  value: string;
  onChange: (value: string) => void;
  options: LanguageOption[];
}

export default function LanguageSelector({ value, onChange, options }: LanguageSelectorProps) {
  return (
    <select
      className={styles.select}
      value={value}
      onChange={e => onChange(e.target.value)}
    >
      {options.map(opt => (
        <option key={opt.value} value={opt.value}>{opt.label}</option>
      ))}
    </select>
  );
} 