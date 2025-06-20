"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import io from "socket.io-client";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), { ssr: false });

const LANGUAGES = [
  { label: "JavaScript", value: "javascript" },
  { label: "Python", value: "python" },
  { label: "C++", value: "cpp" },
  // Add more languages as needed
];

export default function Home() {
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("javascript");
  const [output, setOutput] = useState("");
  const socketRef = useRef<any>(null);
  const isRemoteUpdate = useRef(false);

  useEffect(() => {
    // Connect to backend
    socketRef.current = io("ws://localhost:4000");

    socketRef.current.on("codeUpdate", (newCode: string) => {
      isRemoteUpdate.current = true;
      setCode(newCode);
    });

    socketRef.current.on("runResult", (result: string) => {
      console.log(result);
      setOutput(result);
    });

    return () => {
      socketRef.current.disconnect();
    };
  }, []);

  const handleEditorChange = (value: string | undefined) => {
    if (isRemoteUpdate.current) {
      isRemoteUpdate.current = false;
      return;
    }
    setCode(value || "");
    socketRef.current.emit("codeChange", value || "");
  };

  const handleRun = () => {
    setOutput("Running...");
    console.log(code);
    socketRef.current.emit("runCode", { code, language });
  };

  return (
    <main style={{ height: "100vh", width: "100vw", margin: 0, padding: 0 }}>
      <h1 style={{ textAlign: "center" }}>Realtime Collaborative Code Editor</h1>
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", marginBottom: 16 }}>
        <label htmlFor="language-select" style={{ marginRight: 8 }}>Language:</label>
        <select
          id="language-select"
          value={language}
          onChange={e => setLanguage(e.target.value)}
          style={{ fontSize: 16, padding: 4 }}
        >
          {LANGUAGES.map(lang => (
            <option key={lang.value} value={lang.value}>{lang.label}</option>
          ))}
        </select>
        <button onClick={handleRun} style={{ marginLeft: 16, fontSize: 16, padding: "4px 12px" }}>Run</button>
      </div>
      <div style={{ height: "60vh", width: "80vw", margin: "0 auto" }}>
        <MonacoEditor
          height="100%"
          width="100%"
          language={language === "cpp" ? "cpp" : language}
          theme="vs-dark"
          value={code}
          onChange={handleEditorChange}
          options={{ fontSize: 16 }}
        />
      </div>
      <div style={{ width: "80vw", margin: "16px auto 0 auto", background: "#222", color: "#fff", padding: 16, borderRadius: 8, minHeight: 60 }}>
        <strong>Output:</strong>
        <pre style={{ margin: 0, whiteSpace: "pre-wrap" }}>{output}</pre>
      </div>
    </main>
  );
}
