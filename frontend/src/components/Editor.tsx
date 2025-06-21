import dynamic from 'next/dynamic';
import styles from './Editor.module.css';

const MonacoEditor = dynamic(() => import('@monaco-editor/react'), { ssr: false });

interface EditorProps {
  value: string;
  onChange: (value: string | undefined) => void;
  language: string;
}

export default function Editor({ value, onChange, language }: EditorProps) {
  return (
    <div className={styles.editorContainer}>
      <MonacoEditor
        height="100%"
        width="100%"
        language={language}
        theme="vs-dark"
        value={value}
        onChange={onChange}
        options={{ fontSize: 16, minimap: { enabled: false } }}
      />
    </div>
  );
} 