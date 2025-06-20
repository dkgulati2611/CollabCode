import { useState } from "react";

export default function JoinRoomModal({ open, onJoin, loading }: { open: boolean; onJoin: (roomId: string) => void; loading?: boolean }) {
  const [roomId, setRoomId] = useState("");
  if (!open) return null;
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.3)", backdropFilter: "blur(4px)" }}>
      <form
        onSubmit={e => { e.preventDefault(); onJoin(roomId); }}
        style={{ background: "rgba(255,255,255,0.8)", borderRadius: 16, boxShadow: "0 8px 32px rgba(0,0,0,0.12)", padding: 32, display: "flex", flexDirection: "column", alignItems: "center", gap: 16, border: "1px solid #dbeafe", minWidth: 320 }}
      >
        <h2 style={{ fontSize: 24, fontWeight: 700, color: "#1e40af", marginBottom: 8 }}>Join a Room</h2>
        <input
          type="text"
          value={roomId}
          onChange={e => setRoomId(e.target.value)}
          placeholder="Room ID (e.g. team123)"
          required
          style={{ padding: "8px 16px", borderRadius: 8, border: "1px solid #93c5fd", background: "#fff", color: "#1e40af", outline: "none", width: "100%", fontSize: 16, marginBottom: 8 }}
        />
        <button
          type="submit"
          disabled={loading}
          style={{ padding: "8px 24px", borderRadius: 12, background: "linear-gradient(90deg,#3b82f6,#a21caf)", color: "#fff", fontWeight: 700, boxShadow: "0 2px 8px rgba(0,0,0,0.08)", fontSize: 16, border: "none", cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.6 : 1, transition: "all 0.2s" }}
        >
          {loading ? "Joining..." : "Join Room"}
        </button>
      </form>
    </div>
  );
} 