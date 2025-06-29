"use client";
import { useState, useEffect, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { io, Socket } from 'socket.io-client';
import Editor from '../components/Editor';
import OutputPanel from '../components/OutputPanel';
import LanguageSelector from '../components/LanguageSelector';
import RunButton from '../components/RunButton';
import Header from '../components/Header';
import UserRoom from '../components/UserRoom';
import { useAuth } from '../utils/authContext';

const LANGUAGES = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'python', label: 'Python' },
  { value: 'cpp', label: 'C++' },
  { value: 'java', label: 'Java' },
  { value: 'go', label: 'Go' },
  { value: 'ruby', label: 'Ruby' },
  { value: 'php', label: 'PHP' },
  { value: 'csharp', label: 'C#' },
  { value: 'rust', label: 'Rust' },
  { value: 'swift', label: 'Swift' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'kotlin', label: 'Kotlin' },
  { value: 'scala', label: 'Scala' },
  { value: 'perl', label: 'Perl' },
  { value: 'r', label: 'R' },
];

export default function Home() {
  const [roomId, setRoomId] = useState("");
  const [joined, setJoined] = useState(false);
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("javascript");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const isRemoteUpdate = useRef(false);
  const [roomMembers, setRoomMembers] = useState<string[]>([]);
  const [isLeaving, setIsLeaving] = useState(false);
  const isLeavingRef = useRef(false);
  
  const { user, isAuthenticated } = useAuth();
  const searchParams = useSearchParams();
  const router = useRouter();

  // Get room ID from URL query parameter
  useEffect(() => {
    const roomIdFromUrl = searchParams.get('room');
    const joinedFromUrl = searchParams.get('joined');
    
    if (roomIdFromUrl && !joined) {
      setRoomId(roomIdFromUrl);
      
      if (joinedFromUrl === 'true') {
        // User is coming from join page, set joined state
        setJoined(true);
      } else {
        // Automatically navigate to join page with the room ID
        router.push(`/join?room=${roomIdFromUrl}`);
      }
    }
  }, [searchParams, joined, router]);

  const handleBackToHome = () => {
    if (isLeavingRef.current) return; // Prevent double clicks
    isLeavingRef.current = true;
    setIsLeaving(true);
    
    setJoined(false);
    setRoomId("");
    setCode("");
    setLanguage("javascript");
    setOutput("");
    setRoomMembers([]);
    if (socketRef.current) {
      socketRef.current.disconnect();
    }
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.delete("room");
      window.history.replaceState({}, '', url.toString());
    }
    
    // Reset the leaving state immediately after state changes
    setTimeout(() => {
      setIsLeaving(false);
      isLeavingRef.current = false;
    }, 100);
  };

  const handleLeaveRoom = () => {
    if (isLeavingRef.current) return; // Prevent double clicks
    isLeavingRef.current = true;
    setIsLeaving(true);
    
    if (socketRef.current) {
      socketRef.current.disconnect();
    }
    setJoined(false);
    setRoomId("");
    setCode("");
    setLanguage("javascript");
    setOutput("");
    setRoomMembers([]);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.delete("room");
      window.history.replaceState({}, '', url.toString());
    }
    
    // Reset the leaving state immediately after state changes
    setTimeout(() => {
      setIsLeaving(false);
      isLeavingRef.current = false;
    }, 100);
  };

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

    socketRef.current.on("roomMembersUpdate", (members: string[]) => {
      setRoomMembers(members);
    });

    // Join the room via socket
    socketRef.current.emit("joinRoom", roomId, user?.name || (user?.id ? `temp_${user.id.slice(0, 8)}` : null));

    return () => {
      socketRef.current?.disconnect();
    };
  }, [joined, roomId, user]);

  const handleEditorChange = (value: string | undefined) => {
    if (value !== undefined && !isRemoteUpdate.current) {
      setCode(value);
      socketRef.current?.emit('codeChange', value);
    }
    isRemoteUpdate.current = false;
  };

  const handleLanguageChange = (newLanguage: string) => {
    setLanguage(newLanguage);
    socketRef.current?.emit('languageChange', newLanguage);
  };

  const handleRun = () => {
    setLoading(true);
    socketRef.current?.emit('runCode', { code, language });
  };

  const handleJoinFromUserRooms = async (roomId: string, userId: string) => {
    router.push(`/join?room=${roomId}`);
  };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: 0, right: 0, width: 384, height: 384, background: "rgba(59,130,246,0.2)", borderRadius: "50%", filter: "blur(32px)", zIndex: 0, animation: "pulse 2s infinite alternate" }} />
      <div style={{ position: "absolute", bottom: 0, left: "50%", width: 384, height: 384, background: "rgba(244,114,182,0.2)", borderRadius: "50%", filter: "blur(32px)", zIndex: 0, animation: "pulse 2s infinite alternate" }} />
      <div style={{ paddingTop: 16, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", position: "relative", zIndex: 10 }}>        
        {!joined && (
          <div style={{ 
            maxWidth: 900, 
            margin: "32px auto 0 auto", 
            padding: "48px", 
            background: "rgba(255,255,255,0.95)", 
            borderRadius: 24, 
            boxShadow: "0 20px 40px rgba(0,0,0,0.1)",
            textAlign: "center"
          }}>
            <h1 style={{
              fontSize: '3rem',
              fontWeight: 700,
              color: '#1f2937',
              marginBottom: '16px',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>
              Collaborative Code Editor
            </h1>
            <p style={{
              fontSize: '1.2rem',
              color: '#6b7280',
              marginBottom: '32px',
              maxWidth: 600
            }}>
              Real-time collaborative coding with support for multiple programming languages. 
              Join a room to start coding together with your team.
            </p>
            
            <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                onClick={() => router.push('/join')}
                style={{
                  padding: "16px 32px",
                  borderRadius: 12,
                  background: "linear-gradient(90deg,#3b82f6,#a21caf)",
                  color: "#fff",
                  fontWeight: 700,
                  fontSize: 18,
                  border: "none",
                  cursor: "pointer",
                  transition: "all 0.2s",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.15)"
                }}
              >
                Join a Room
              </button>
              
              {isAuthenticated && (
                <button
                  onClick={() => router.push('/join?mode=create')}
                  style={{
                    padding: "16px 32px",
                    borderRadius: 12,
                    background: "linear-gradient(90deg,#10b981,#059669)",
                    color: "#fff",
                    fontWeight: 700,
                    fontSize: 18,
                    border: "none",
                    cursor: "pointer",
                    transition: "all 0.2s",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.15)"
                  }}
                >
                  Create a Room
                </button>
              )}
            </div>
            
            {isAuthenticated && (
              <div style={{ marginTop: 32 }}>
                <UserRoom 
                  userToken={user?.accessToken || ''} 
                  userId={user?.id || ''}
                  onJoinRoom={handleJoinFromUserRooms} 
                />
              </div>
            )}
          </div>
        )}

        {joined && (
          <div style={{ width: "100%", maxWidth: 900, margin: "32px auto 0 auto" }}>
            {/* Header with back/leave buttons and room info */}
            <div style={{ 
              maxWidth: 900, 
              margin: "0 auto", 
              padding: "1rem", 
              display: "flex", 
              justifyContent: "space-between", 
              alignItems: "center",
              background: "rgba(255,255,255,0.9)",
              borderRadius: "16px 16px 0 0",
              borderBottom: "1px solid #e2e8f0"
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <button
                  onClick={handleBackToHome}
                  disabled={isLeaving}
                  style={{
                    padding: "8px 16px",
                    borderRadius: 8,
                    background: isLeaving ? "#9ca3af" : "#6b7280",
                    color: "#fff",
                    fontWeight: 600,
                    fontSize: 14,
                    border: "none",
                    cursor: isLeaving ? "not-allowed" : "pointer",
                    transition: "all 0.2s",
                    opacity: isLeaving ? 0.6 : 1
                  }}
                >
                  {isLeaving ? "..." : "← Back"}
                </button>
                <span style={{ 
                  padding: "4px 12px", 
                  borderRadius: 8, 
                  background: "#dbeafe", 
                  color: "#1e40af", 
                  fontFamily: "monospace", 
                  fontSize: 14, 
                  fontWeight: 600
                }}>
                  Room: {roomId}
                </span>
              </div>
              
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                {/* Room Members */}
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 14, color: "#6b7280", fontWeight: 500 }}>
                    Members ({roomMembers.length}):
                  </span>
                  <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                    {roomMembers.map((member, index) => (
                      <span
                        key={index}
                        style={{
                          padding: "2px 8px",
                          borderRadius: 12,
                          background: "#f3f4f6",
                          color: "#374151",
                          fontSize: 12,
                          fontWeight: 500
                        }}
                      >
                        {member.startsWith('temp_') ? `Guest_${member.slice(5, 9)}` : member}
                      </span>
                    ))}
                  </div>
                </div>
                
                <button
                  onClick={handleLeaveRoom}
                  disabled={isLeaving}
                  style={{
                    padding: "8px 16px",
                    borderRadius: 8,
                    background: isLeaving ? "#9ca3af" : "#ef4444",
                    color: "#fff",
                    fontWeight: 600,
                    fontSize: 14,
                    border: "none",
                    cursor: isLeaving ? "not-allowed" : "pointer",
                    transition: "all 0.2s",
                    opacity: isLeaving ? 0.6 : 1
                  }}
                >
                  {isLeaving ? "Leaving..." : "Leave Room"}
                </button>
              </div>
            </div>

            {/* Toolbar */}
            <div style={{ maxWidth: 900, margin: "0 auto", padding: "2rem 1rem" }}>
              <div style={{ display: "flex", alignItems: "center", marginBottom: 18 }}>
                <LanguageSelector value={language} onChange={handleLanguageChange} options={LANGUAGES} />
                <RunButton onClick={handleRun} loading={loading} />
              </div>
            </div>
            {/* Main Card */}
            <div style={{ borderRadius: "0 0 24px 24px", background: "rgba(255,255,255,0.8)", boxShadow: "0 8px 32px rgba(0,0,0,0.12)", border: "1px solid #dbeafe", padding: 24 }}>
              <Editor value={code} onChange={handleEditorChange} language={language === "cpp" ? "cpp" : language} />
              <OutputPanel output={output} error={output.toLowerCase().includes("error") || output.toLowerCase().includes("exception") || output.toLowerCase().includes("syntaxerror")}/>
            </div>
          </div>
        )}
      </div>
      <style jsx>{`
        @keyframes pulse {
          0% { opacity: 0.5; }
          100% { opacity: 1; }
        }
      `}</style>
    </div>
  );
} 