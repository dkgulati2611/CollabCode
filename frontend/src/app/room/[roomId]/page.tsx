"use client";
import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { io, Socket } from 'socket.io-client';
import Editor from '../../../components/Editor';
import OutputPanel from '../../../components/OutputPanel';
import LanguageSelector from '../../../components/LanguageSelector';
import RunButton from '../../../components/RunButton';
import { useAuth } from '../../../utils/authContext';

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

export default function RoomPage() {
  const params = useParams();
  const router = useRouter();
  const roomId = params.roomId as string;
  
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("javascript");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [roomMembers, setRoomMembers] = useState<string[]>([]);
  const [isLeaving, setIsLeaving] = useState(false);
  const isLeavingRef = useRef(false);
  const [isInteractionBlocked, setIsInteractionBlocked] = useState(false);
  
  const socketRef = useRef<Socket | null>(null);
  const isRemoteUpdate = useRef(false);
  
  const { user, isAuthenticated } = useAuth();

  // Load room data when component mounts
  useEffect(() => {
    const loadRoomData = async () => {
      try {
        const response = await fetch(`http://localhost:4000/api/rooms/${roomId}/code`);
        if (response.ok) {
          const roomData = await response.json();
          if (roomData.success) {
            setCode(roomData.code || "");
            setLanguage(roomData.language || "javascript");
            setOutput(roomData.output || "");
          }
        }
      } catch (error) {
        console.error('Failed to load room data:', error);
      }
    };

    if (roomId) {
      loadRoomData();
    }
  }, [roomId]);

  // Socket connection
  useEffect(() => {
    if (!roomId) return;
    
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
  }, [roomId, user]);

  const handleBackToHome = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (isLeavingRef.current || isInteractionBlocked) return;
    isLeavingRef.current = true;
    setIsLeaving(true);
    setIsInteractionBlocked(true);
    
    // Immediately disconnect socket
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }
    
    // Navigate back to home
    router.push('/');
    
    // Reset the leaving state after a delay
    setTimeout(() => {
      setIsLeaving(false);
      isLeavingRef.current = false;
      setIsInteractionBlocked(false);
    }, 1000);
  };

  const handleLeaveRoom = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (isLeavingRef.current || isInteractionBlocked) return;
    isLeavingRef.current = true;
    setIsLeaving(true);
    setIsInteractionBlocked(true);
    
    // Immediately disconnect socket
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }
    
    // Navigate back to home
    router.push('/');
    
    // Reset the leaving state after a delay
    setTimeout(() => {
      setIsLeaving(false);
      isLeavingRef.current = false;
      setIsInteractionBlocked(false);
    }, 1000);
  };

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

  // Wrapper functions to prevent double clicks
  const handleBackClick = (e: React.MouseEvent) => {
    if (isLeavingRef.current || isInteractionBlocked) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    handleBackToHome(e);
  };

  const handleLeaveClick = (e: React.MouseEvent) => {
    if (isLeavingRef.current || isInteractionBlocked) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    handleLeaveRoom(e);
  };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: 0, right: 0, width: 384, height: 384, background: "rgba(59,130,246,0.2)", borderRadius: "50%", filter: "blur(32px)", zIndex: 0, animation: "pulse 2s infinite alternate" }} />
      <div style={{ position: "absolute", bottom: 0, left: "50%", width: 384, height: 384, background: "rgba(244,114,182,0.2)", borderRadius: "50%", filter: "blur(32px)", zIndex: 0, animation: "pulse 2s infinite alternate" }} />
      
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
              onClick={handleBackClick}
              disabled={isLeaving || isLeavingRef.current}
              style={{
                padding: "8px 16px",
                borderRadius: 8,
                background: (isLeaving || isLeavingRef.current) ? "#9ca3af" : "#6b7280",
                color: "#fff",
                fontWeight: 600,
                fontSize: 14,
                border: "none",
                cursor: (isLeaving || isLeavingRef.current) ? "not-allowed" : "pointer",
                transition: "all 0.2s",
                opacity: (isLeaving || isLeavingRef.current) ? 0.6 : 1,
                pointerEvents: (isLeaving || isLeavingRef.current) ? "none" : "auto",
                userSelect: "none",
                WebkitUserSelect: "none",
                MozUserSelect: "none",
                msUserSelect: "none"
              }}
              onMouseDown={(e) => {
                if (isLeaving || isLeavingRef.current) {
                  e.preventDefault();
                  e.stopPropagation();
                }
              }}
            >
              {(isLeaving || isLeavingRef.current) ? "..." : "← Back"}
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
              onClick={handleLeaveClick}
              disabled={isLeaving || isLeavingRef.current}
              style={{
                padding: "8px 16px",
                borderRadius: 8,
                background: (isLeaving || isLeavingRef.current) ? "#9ca3af" : "#ef4444",
                color: "#fff",
                fontWeight: 600,
                fontSize: 14,
                border: "none",
                cursor: (isLeaving || isLeavingRef.current) ? "not-allowed" : "pointer",
                transition: "all 0.2s",
                opacity: (isLeaving || isLeavingRef.current) ? 0.6 : 1,
                pointerEvents: (isLeaving || isLeavingRef.current) ? "none" : "auto",
                userSelect: "none",
                WebkitUserSelect: "none",
                MozUserSelect: "none",
                msUserSelect: "none"
              }}
              onMouseDown={(e) => {
                if (isLeaving || isLeavingRef.current) {
                  e.preventDefault();
                  e.stopPropagation();
                }
              }}
            >
              {(isLeaving || isLeavingRef.current) ? "Leaving..." : "Leave Room"}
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
      
      <style jsx>{`
        @keyframes pulse {
          0% { opacity: 0.5; }
          100% { opacity: 1; }
        }
      `}</style>
    </div>
  );
}