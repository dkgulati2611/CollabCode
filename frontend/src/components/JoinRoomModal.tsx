import { User } from "../utils/authContext";
import { useState, useEffect } from "react";

function generateTempUser(): User {
  return {
    id: 'temp_' + Math.random().toString(36).slice(2, 10),
    name: 'Guest_' + Math.floor(Math.random() * 10000),
    accessToken: 'temp',
    refreshToken: 'temp',
    temp: true,
  } as User;
}

export default function JoinRoomModal({ 
  open, 
  onJoin, 
  onShowCreate,
  loading, 
  isAuthenticated,
  error,
  initialRoomId
}: { 
  open: boolean; 
  onJoin: (roomId: string, user?: User, password?: string) => void; 
  onShowCreate: () => void;
  loading?: boolean; 
  isAuthenticated?: boolean;
  error?: string | null;
  initialRoomId?: string;
}) {
  const [roomId, setRoomId] = useState("");
  const [password, setPassword] = useState("");

  // Set initial room ID when provided
  useEffect(() => {
    if (initialRoomId && initialRoomId !== roomId) {
      setRoomId(initialRoomId);
    }
  }, [initialRoomId, roomId]);

  if (!open) return null;
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 10, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.15)", pointerEvents: 'auto' }}>
      <form
        onSubmit={e => {
          e.preventDefault();
          if (isAuthenticated) {
            onJoin(roomId, undefined, password);
          } else {
            onJoin(roomId, generateTempUser(), password);
          }
        }}
        style={{ background: "rgba(255,255,255,0.8)", borderRadius: 16, boxShadow: "0 8px 32px rgba(0,0,0,0.12)", padding: 32, display: "flex", flexDirection: "column", alignItems: "center", gap: 16, border: "1px solid #dbeafe", minWidth: 320 }}
      >
        <h2 style={{ fontSize: 24, fontWeight: 700, color: "#1e40af", marginBottom: 8 }}>Join a Room</h2>
        
        {error && (
          <div style={{ 
            padding: "8px 12px", 
            borderRadius: 8, 
            background: "#fee2e2", 
            color: "#dc2626", 
            fontSize: 14, 
            border: "1px solid #fecaca",
            width: "100%",
            textAlign: "center"
          }}>
            {error}
          </div>
        )}
        
        <input
          type="text"
          value={roomId}
          onChange={e => setRoomId(e.target.value)}
          placeholder="Room ID (e.g. team123)"
          required
          style={{ padding: "8px 16px", borderRadius: 8, border: "1px solid #93c5fd", background: "#fff", color: "#1e40af", outline: "none", width: "100%", fontSize: 16, marginBottom: 8 }}
        />
        <input
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          placeholder="Room Password"
          required
          style={{ padding: "8px 16px", borderRadius: 8, border: "1px solid #93c5fd", background: "#fff", color: "#1e40af", outline: "none", width: "100%", fontSize: 16, marginBottom: 8 }}
        />
        {!isAuthenticated && (
          <div style={{ display: 'flex', gap: 12, width: '100%', justifyContent: 'center' }}>
            <button
              type="button"
              onClick={() => window.location.href = '/signin'}
              style={{ padding: "8px 18px", borderRadius: 8, background: "#2563eb", color: "#fff", fontWeight: 700, fontSize: 16, border: "none", cursor: 'pointer' }}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => window.location.href = '/signup'}
              style={{ padding: "8px 18px", borderRadius: 8, background: "#a21caf", color: "#fff", fontWeight: 700, fontSize: 16, border: "none", cursor: 'pointer' }}
            >
              Sign Up
            </button>
          </div>
        )}
        <div style={{ display: 'flex', gap: 12, width: '100%', justifyContent: 'center' }}>
          <button
            type="submit"
            disabled={loading}
            style={{ padding: "8px 24px", borderRadius: 12, background: "linear-gradient(90deg,#3b82f6,#a21caf)", color: "#fff", fontWeight: 700, boxShadow: "0 2px 8px rgba(0,0,0,0.08)", fontSize: 16, border: "none", cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.6 : 1, transition: "all 0.2s", marginTop: 8, display: 'flex', alignItems: 'center', gap: 8 }}
          >
            {loading && (
              <span className="spinner" style={{ width: 16, height: 16, border: '2px solid #fff', borderTop: '2px solid #a21caf', borderRadius: '50%', display: 'inline-block', animation: 'spin 1s linear infinite' }} />
            )}
            {loading ? 'Joining...' : 'Join as Guest'}
          </button>
          {isAuthenticated && (
            <button
              type="button"
              onClick={onShowCreate}
              style={{ padding: "8px 24px", borderRadius: 12, background: "linear-gradient(90deg,#10b981,#059669)", color: "#fff", fontWeight: 700, boxShadow: "0 2px 8px rgba(0,0,0,0.08)", fontSize: 16, border: "none", cursor: 'pointer', transition: "all 0.2s", marginTop: 8 }}
            >
              Create Room
            </button>
          )}
        </div>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </form>
    </div>
  );
} 