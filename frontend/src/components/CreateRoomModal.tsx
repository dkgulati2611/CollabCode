import { useState } from "react";

export default function CreateRoomModal({ 
  open, 
  onCreate, 
  onBack,
  loading, 
  isAuthenticated,
  error
}: { 
  open: boolean; 
  onCreate: (roomId: string, password: string) => void; 
  onBack: () => void;
  loading?: boolean; 
  isAuthenticated?: boolean;
  error?: string | null;
}) {
  const [roomId, setRoomId] = useState("");
  const [password, setPassword] = useState("");

  if (!open) return null;

  return (
    <div style={{ 
      position: "fixed", 
      inset: 0, 
      zIndex: 10, 
      display: "flex", 
      alignItems: "center", 
      justifyContent: "center", 
      background: "rgba(0,0,0,0.15)", 
      pointerEvents: 'auto' 
    }}>
      <form
        onSubmit={e => {
          e.preventDefault();
          onCreate(roomId, password);
        }}
        style={{ 
          background: "rgba(255,255,255,0.8)", 
          borderRadius: 16, 
          boxShadow: "0 8px 32px rgba(0,0,0,0.12)", 
          padding: 32, 
          display: "flex", 
          flexDirection: "column", 
          alignItems: "center", 
          gap: 16, 
          border: "1px solid #dbeafe", 
          minWidth: 320 
        }}
      >
        <h2 style={{ fontSize: 24, fontWeight: 700, color: "#1e40af", marginBottom: 8 }}>Create a Room</h2>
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
          style={{ 
            padding: "8px 16px", 
            borderRadius: 8, 
            border: "1px solid #93c5fd", 
            background: "#fff", 
            color: "#1e40af", 
            outline: "none", 
            width: "100%", 
            fontSize: 16, 
            marginBottom: 8 
          }}
        />
        <input
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          placeholder="Room Password"
          required
          style={{ 
            padding: "8px 16px", 
            borderRadius: 8, 
            border: "1px solid #93c5fd", 
            background: "#fff", 
            color: "#1e40af", 
            outline: "none", 
            width: "100%", 
            fontSize: 16, 
            marginBottom: 8 
          }}
        />

        {!isAuthenticated && (
          <div style={{ display: 'flex', gap: 12, width: '100%', justifyContent: 'center' }}>
            <button
              type="button"
              onClick={() => window.location.href = '/signin'}
              style={{ 
                padding: "8px 18px", 
                borderRadius: 8, 
                background: "#2563eb", 
                color: "#fff", 
                fontWeight: 700, 
                fontSize: 16, 
                border: "none", 
                cursor: 'pointer' 
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => window.location.href = '/signup'}
              style={{ 
                padding: "8px 18px", 
                borderRadius: 8, 
                background: "#a21caf", 
                color: "#fff", 
                fontWeight: 700, 
                fontSize: 16, 
                border: "none", 
                cursor: 'pointer' 
              }}
            >
              Sign Up
            </button>
          </div>
        )}

        <div style={{ display: 'flex', gap: 12, width: '100%', justifyContent: 'center' }}>
          <button
            type="button"
            onClick={onBack}
            style={{ 
              padding: "8px 24px", 
              borderRadius: 12, 
              background: "#6b7280", 
              color: "#fff", 
              fontWeight: 700, 
              boxShadow: "0 2px 8px rgba(0,0,0,0.08)", 
              fontSize: 16, 
              border: "none", 
              cursor: 'pointer', 
              transition: "all 0.2s", 
              marginTop: 8 
            }}
          >
            Back
          </button>
          <button
            type="submit"
            disabled={loading || !isAuthenticated}
            style={{ 
              padding: "8px 24px", 
              borderRadius: 12, 
              background: "linear-gradient(90deg,#3b82f6,#a21caf)", 
              color: "#fff", 
              fontWeight: 700, 
              boxShadow: "0 2px 8px rgba(0,0,0,0.08)", 
              fontSize: 16, 
              border: "none", 
              cursor: (loading || !isAuthenticated) ? 'not-allowed' : 'pointer', 
              opacity: (loading || !isAuthenticated) ? 0.6 : 1, 
              transition: "all 0.2s", 
              marginTop: 8 
            }}
          >
            {loading ? 'Creating...' : 'Create Room'}
          </button>
        </div>
      </form>
    </div>
  );
} 