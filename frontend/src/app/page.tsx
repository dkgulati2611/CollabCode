"use client";
import { useEffect, useRef, useState } from "react";
import io, { Socket } from "socket.io-client";
import LanguageSelector from "../components/LanguageSelector";
import RunButton from "../components/RunButton";
import OutputPanel from "../components/OutputPanel";
import Editor from "../components/Editor";
import JoinRoomModal from "../components/JoinRoomModal";
import CreateRoomModal from "../components/CreateRoomModal";
import UserRooms from "../components/UserRoom";
import { useAuth, User } from "../utils/authContext";

const LANGUAGES = [
  { label: "JavaScript", value: "javascript" },
  { label: "Python", value: "python" },
  { label: "C++", value: "cpp" },
  { label: "Java", value: "java" },
  { label: "Go", value: "go" },
  { label: "Ruby", value: "ruby" },
  { label: "PHP", value: "php" },
  { label: "C#", value: "csharp" },
  { label: "Rust", value: "rust" },
  { label: "Swift", value: "swift" },
  { label: "TypeScript", value: "typescript" },
  { label: "Kotlin", value: "kotlin" },
  { label: "Scala", value: "scala" },
  { label: "Perl", value: "perl" },
  { label: "R", value: "r" },
  // Add more languages as needed
];

function getRoomIdFromUrl() {
  if (typeof window === "undefined") return "";
  const params = new URLSearchParams(window.location.search);
  return params.get("room") || "";
}

export default function Home() {
  const [roomId, setRoomId] = useState("");
  const [joined, setJoined] = useState(false);
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("javascript");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const isRemoteUpdate = useRef(false);
  const [showJoin, setShowJoin] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [joinLoading, setJoinLoading] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    const id = getRoomIdFromUrl();
    if (id) setRoomId(id);

    const openJoin = () => setShowJoin(true);
    window.addEventListener("open-join-modal", openJoin);
    return () => window.removeEventListener("open-join-modal", openJoin);
  }, []);

  useEffect(() => {
    if (!joined) return;
    if (socketRef.current) {
      socketRef.current.disconnect();
    }
    socketRef.current = io("ws://localhost:4000");

    socketRef.current.on("codeUpdate", (newCode: string) => {
      isRemoteUpdate.current = true;
      setCode(newCode);
    });

    socketRef.current.on("languageUpdate", (newLanguage: string) => {
      setLanguage(newLanguage);
    });

    socketRef.current.on("outputUpdate", (newOutput: string) => {
      setOutput(newOutput);
    });

    socketRef.current.on("runResult", (result: string) => {
      setOutput(result);
      setLoading(false);
    });

    // Join the room via socket
    socketRef.current.emit("joinRoom", roomId);

    return () => {
      socketRef.current?.disconnect();
    };
  }, [joined, roomId]);

  const handleEditorChange = (value: string | undefined) => {
    if (isRemoteUpdate.current) {
      isRemoteUpdate.current = false;
      return;
    }
    setCode(value || "");
    socketRef.current?.emit("codeChange", value || "");
  };

  const handleLanguageChange = (newLanguage: string) => {
    setLanguage(newLanguage);
    socketRef.current?.emit("languageChange", newLanguage);
  };

  const handleRun = () => {
    setOutput("");
    setLoading(true);
    socketRef.current?.emit("runCode", { code, language });
  };

  const handleJoin = async (roomId: string, userObj?: User, password?: string) => {
    setJoinError(null);
    setJoinLoading(true);
    setRoomId(roomId);
    try {
      // Use REST API to join room
      const userId = userObj?.id || user?.id;
      const response = await fetch('http://localhost:4000/api/rooms/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roomId, userId, password })
      });
      const data = await response.json();
      if (!response.ok) {
        setJoinError(data.error || 'Failed to join room');
        setJoinLoading(false);
        return;
      }

      // Load existing code from the room
      try {
        const codeResponse = await fetch(`http://localhost:4000/api/rooms/${roomId}/code`);
        if (codeResponse.ok) {
          const codeData = await codeResponse.json();
          if (codeData.code) {
            setCode(codeData.code);
          }
          if (codeData.language) {
            setLanguage(codeData.language);
          }
          if (codeData.output) {
            setOutput(codeData.output);
          }
        }
      } catch (codeError) {
        console.error('Error loading room code:', codeError);
        // Continue even if code loading fails
      }

      // Success: show editor, connect socket for code
      setJoined(true);
      setShowJoin(false);
      setJoinLoading(false);
      if (typeof window !== "undefined") {
        const url = new URL(window.location.href);
        url.searchParams.set("room", roomId);
        window.history.replaceState({}, '', url.toString());
      }
    } catch {
      setJoinError('Network error. Please try again.');
      setJoinLoading(false);
    }
  };

  const handleShowCreate = () => {
    setShowJoin(false);
    setShowCreate(true);
    setCreateError(null);
  };

  const handleCreate = async (roomId: string, password: string) => {
    setCreateError(null);
    if (!user || !user.accessToken) {
      setCreateError('You must be signed in to create a room');
      return;
    }
    if (!password) {
      setCreateError('Password is required');
      return;
    }
    setCreateLoading(true);
    try {
      const response = await fetch('http://localhost:4000/api/rooms/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.accessToken}`
        },
        body: JSON.stringify({
          roomId,
          password
        })
      });

      const data = await response.json();
      
      if (data.success) {
        setShowCreate(false);
        handleJoin(roomId, undefined, password);
      } else {
        setCreateError(data.error || 'Failed to create room');
      }
    } catch {
      setCreateError('Failed to create room. Please try again.');
    } finally {
      setCreateLoading(false);
    }
  };

  const handleBackToJoin = () => {
    setShowCreate(false);
    setShowJoin(true);
    setCreateError(null);
  };

  const handleJoinFromUserRooms = async (roomId: string) => {
    // For user's own rooms, we'll try to join without password first
    // If that fails, we can show a password prompt

    console.log("dhjfbjdhbfjhdb");
    try {
      await handleJoin(roomId, undefined, undefined);
    } catch (err) {
      // If joining without password fails, show the join modal
      console.log(err);
      setRoomId(roomId);
      setShowJoin(true);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#151821" }}>
      {/* Blurred floating shapes for depth */}
      <div style={{ position: "absolute", top: -128, left: -128, width: 384, height: 384, background: "rgba(244,114,182,0.3)", borderRadius: "50%", filter: "blur(48px)", zIndex: 0, animation: "pulse 2s infinite alternate" }} />
      <div style={{ position: "absolute", top: "50%", right: 0, width: 320, height: 320, background: "rgba(96,165,250,0.2)", borderRadius: "50%", filter: "blur(32px)", zIndex: 0, animation: "pulse 2s infinite alternate" }} />
      <div style={{ position: "absolute", bottom: 0, left: "50%", width: 384, height: 384, background: "rgba(244,114,182,0.2)", borderRadius: "50%", filter: "blur(32px)", zIndex: 0, animation: "pulse 2s infinite alternate" }} />
      <div style={{ paddingTop: 16, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", position: "relative", zIndex: 10 }}>
        <JoinRoomModal 
          open={showJoin && !joined} 
          onJoin={handleJoin} 
          onShowCreate={handleShowCreate}
          loading={joinLoading}
          isAuthenticated={isAuthenticated} 
          error={joinError}
          initialRoomId={roomId}
        />
        <CreateRoomModal 
          open={showCreate && !joined} 
          onCreate={handleCreate} 
          onBack={handleBackToJoin}
          loading={createLoading} 
          isAuthenticated={isAuthenticated} 
          error={createError}
        />

        {/* Show UserRooms when user is signed in and not in a room */}
        {isAuthenticated && !joined && (
          <div style={{ width: "100%", maxWidth: 600, margin: "0 auto 32px auto" }}>
            <UserRooms 
              userToken={user!.accessToken} 
              onJoinRoom={handleJoinFromUserRooms}
            />
          </div>
        )}
        {joined && (
          <div style={{ width: "100%", maxWidth: 900, margin: "32px auto 0 auto" }}>
            {/* Toolbar */}
            <div style={{ maxWidth: 900, margin: "0 auto", padding: "2rem 1rem" }}>
              <div style={{ display: "flex", alignItems: "center", marginBottom: 18 }}>
                <LanguageSelector value={language} onChange={handleLanguageChange} options={LANGUAGES} />
                <RunButton onClick={handleRun} loading={loading} />
              </div>
              <span style={{ marginLeft: 16, padding: "4px 12px", borderRadius: 8, background: "#dbeafe", color: "#1e40af", fontFamily: "monospace", fontSize: 12, boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>Room: {roomId}</span>
            </div>
            {/* Main Card */}
            <div style={{ borderRadius: 24, background: "rgba(255,255,255,0.8)", boxShadow: "0 8px 32px rgba(0,0,0,0.12)", border: "1px solid #dbeafe", padding: 24 }}>
              <Editor value={code} onChange={handleEditorChange} language={language === "cpp" ? "cpp" : language} />
              <OutputPanel output={output} error={output.toLowerCase().includes("error") || output.toLowerCase().includes("exception") || output.toLowerCase().includes("syntaxerror")}/>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
