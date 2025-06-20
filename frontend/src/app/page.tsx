"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import io from "socket.io-client";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), { ssr: false });

export default function Home() {
  const [code, setCode] = useState("");
  const socketRef = useRef<any>(null);
  const isRemoteUpdate = useRef(false);

  useEffect(() => {
    // Connect to backend
    socketRef.current = io("ws://localhost:4000");

    socketRef.current.on("codeUpdate", (newCode: string) => {
      isRemoteUpdate.current = true;
      setCode(newCode);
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

  return (
    <main style={{ height: "100vh", width: "100vw", margin: 0, padding: 0 }}>
      <h1 style={{ textAlign: "center" }}>Realtime Collaborative Code Editor</h1>
      <div style={{ height: "80vh", width: "80vw", margin: "0 auto" }}>
        <MonacoEditor
          height="100%"
          width="100%"
          language="javascript"
          theme="vs-dark"
          value={code}
          onChange={handleEditorChange}
          options={{ fontSize: 16 }}
        />
      </div>
    </main>
  );
}
