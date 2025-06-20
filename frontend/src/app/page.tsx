"use client";
import { useEffect, useRef, useState } from "react";
import io from "socket.io-client";
import Header from "../components/Header";
import LanguageSelector from "../components/LanguageSelector";
import RunButton from "../components/RunButton";
import OutputPanel from "../components/OutputPanel";
import Editor from "../components/Editor";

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
  const [loading, setLoading] = useState(false);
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
      setOutput(result);
      setLoading(false);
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
    setOutput("");
    setLoading(true);
    socketRef.current.emit("runCode", { code, language });
  };

  return (
    <div style={{ minHeight: "100vh", background: "#151821" }}>
      <Header />
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "2rem 1rem" }}>
        <div style={{ display: "flex", alignItems: "center", marginBottom: 18 }}>
          <LanguageSelector
            value={language}
            onChange={setLanguage}
            options={LANGUAGES}
          />
          <RunButton onClick={handleRun} loading={loading} />
        </div>
        <Editor value={code} onChange={handleEditorChange} language={language === "cpp" ? "cpp" : language} />
        <OutputPanel output={output} error={output.toLowerCase().includes("error") || output.toLowerCase().includes("exception") || output.toLowerCase().includes("syntaxerror")}/>
      </div>
    </div>
  );
}
