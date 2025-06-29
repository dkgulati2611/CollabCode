import React, { useCallback, useEffect, useState } from 'react';

type Room = {
  id: string;
  roomId: string;
  memberCount: number;
  createdAt: string;
};

type UserRoomsProps = {
  userToken: string;
  userId: string;
  onJoinRoom: (roomId: string, userId: string, password?: string) => void;
};

const UserRooms: React.FC<UserRoomsProps> = ({ userToken, userId, onJoinRoom }) => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [joiningRoom, setJoiningRoom] = useState<string | null>(null);

  const fetchUserRooms = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch('http://localhost:4000/api/rooms/user/rooms', {
        headers: {
          'Authorization': `Bearer ${userToken}`
        }
      });
      if (!response.ok) {
        setError('Failed to load your rooms');
      }
      else {
        const data = await response.json();
        setRooms(data.rooms || []);
      }
    } catch (err) {
      setError('Failed to load your rooms');
      console.error('Error fetching user rooms:', err);
    } finally {
      setLoading(false);
    }
  }, [userToken]);

  useEffect(() => {
    fetchUserRooms();
  }, [fetchUserRooms]);

  const handleJoinRoom = async (roomId: string) => {
    setJoiningRoom(roomId);
    try {
      // For now, we'll join without password since these are user's own rooms
      // In a real app, you might want to prompt for password or store it
      onJoinRoom(roomId, userId);
    } catch (err) {
      console.error('Error joining room:', err);
    } finally {
      setJoiningRoom(null);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div style={{
        background: "rgba(255,255,255,0.9)",
        borderRadius: 16,
        padding: 24,
        marginBottom: 24,
        boxShadow: "0 4px 16px rgba(0,0,0,0.1)"
      }}>
        <h3 style={{ marginBottom: 16, color: "#1e40af", fontSize: 18, fontWeight: 600 }}>Your Rooms</h3>
        <div style={{ textAlign: "center", padding: "20px 0" }}>
          <div style={{
            width: 20,
            height: 20,
            border: "2px solid #e5e7eb",
            borderTop: "2px solid #3b82f6",
            borderRadius: "50%",
            animation: "spin 1s linear infinite",
            margin: "0 auto"
          }}></div>
          <p style={{ marginTop: 8, color: "#6b7280" }}>Loading your rooms...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{
        background: "rgba(255,255,255,0.9)",
        borderRadius: 16,
        padding: 24,
        marginBottom: 24,
        boxShadow: "0 4px 16px rgba(0,0,0,0.1)"
      }}>
        <h3 style={{ marginBottom: 16, color: "#1e40af", fontSize: 18, fontWeight: 600 }}>Your Rooms</h3>
        <div style={{ textAlign: "center", padding: "20px 0" }}>
          <p style={{ color: "#ef4444", marginBottom: 12 }}>{error}</p>
          <button
            onClick={fetchUserRooms}
            style={{
              padding: "8px 16px",
              borderRadius: 8,
              background: "#3b82f6",
              color: "#fff",
              border: "none",
              cursor: "pointer",
              fontSize: 14
            }}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      background: "rgba(255,255,255,0.9)",
      borderRadius: 16,
      padding: 24,
      marginBottom: 24,
      boxShadow: "0 4px 16px rgba(0,0,0,0.1)"
    }}>
      <h3 style={{ marginBottom: 16, color: "#1e40af", fontSize: 18, fontWeight: 600 }}>
        Your Rooms ({rooms.length})
      </h3>
      
      {rooms.length === 0 ? (
        <div style={{ textAlign: "center", padding: "20px 0" }}>
          <p style={{ color: "#6b7280", marginBottom: 12 }}>You haven&apos;t joined any rooms yet.</p>
          <p style={{ color: "#9ca3af", fontSize: 14 }}>Create a room or join one to get started!</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {rooms.map((room) => (
            <div
              key={room.id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "12px 16px",
                background: "#f8fafc",
                borderRadius: 8,
                border: "1px solid #e2e8f0"
              }}
            >
              <div>
                <div style={{ fontWeight: 600, color: "#1e293b", marginBottom: 4 }}>
                  {room.roomId}
                </div>
                <div style={{ fontSize: 12, color: "#64748b" }}>
                  {room.memberCount} member{room.memberCount !== 1 ? 's' : ''} • Created {formatDate(room.createdAt)}
                </div>
              </div>
              <button
                onClick={() => handleJoinRoom(room.roomId)}
                disabled={joiningRoom === room.roomId}
                style={{
                  padding: "6px 12px",
                  borderRadius: 6,
                  background: joiningRoom === room.roomId ? "#9ca3af" : "#10b981",
                  color: "#fff",
                  border: "none",
                  cursor: joiningRoom === room.roomId ? "not-allowed" : "pointer",
                  fontSize: 12,
                  fontWeight: 500
                }}
              >
                {joiningRoom === room.roomId ? "Joining..." : "Join"}
              </button>
            </div>
          ))}
        </div>
      )}
      
      <style jsx>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default UserRooms;