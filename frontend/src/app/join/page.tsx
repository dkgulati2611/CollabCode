"use client";
import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '../../utils/authContext';

export default function JoinPage() {
  const [createLoading, setCreateLoading] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [joinLoading, setJoinLoading] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isAuthenticated } = useAuth();

  // Get room ID and mode from URL query parameters
  const roomId = searchParams.get('room');
  const mode = searchParams.get('mode');
  
  // Initialize showCreate based on mode parameter
  const [showCreate, setShowCreate] = useState(mode === 'create');
  
  // Update showCreate when mode parameter changes
  useEffect(() => {
    setShowCreate(mode === 'create');
  }, [mode]);

  const handleJoin = async (roomId: string, user?: any, password?: string) => {
    setJoinLoading(true);
    setJoinError(null);
    console.log(user);
    try {
      const response = await fetch('http://localhost:4000/api/rooms/join', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          roomId,
          password,
          userId: user?.id || user?.accessToken || 'temp_' + Math.random().toString(36).slice(2, 10)
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || data.error || 'Failed to join room');
      }

      // Navigate to the room
      router.push(`/?room=${roomId}&joined=true`);
    } catch (error: any) {
      setJoinError(error.message);
    } finally {
      setJoinLoading(false);
    }
  };

  const handleCreate = async (roomId: string, password: string) => {
    setCreateLoading(true);
    setCreateError(null);
    try {
      const response = await fetch('http://localhost:4000/api/rooms/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user?.accessToken}`
        },
        body: JSON.stringify({
          roomId,
          password
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to create room');
      }

      // Navigate to the room
      router.push(`/?room=${roomId}&joined=true`);
    } catch (error: any) {
      setCreateError(error.message);
    } finally {
      setCreateLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    }}>
      <div style={{
        background: 'rgba(255,255,255,0.95)',
        borderRadius: 24,
        padding: '48px',
        boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
        maxWidth: 500,
        width: '100%',
        textAlign: 'center'
      }}>
        <h1 style={{
          fontSize: '2.5rem',
          fontWeight: 700,
          color: '#1f2937',
          marginBottom: '8px',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent'
        }}>
          {showCreate ? 'Create a Room' : 'Join a Room'}
        </h1>
        <p style={{
          fontSize: '1.1rem',
          color: '#6b7280',
          marginBottom: '32px'
        }}>
          {showCreate ? 'Create a new room to start collaborating' : 'Enter a room ID to start collaborating'}
        </p>

        <div style={{ width: '100%' }}>
          <form
            onSubmit={e => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              const roomId = formData.get('roomId') as string;
              const password = formData.get('password') as string;
              
              if (showCreate) {
                handleCreate(roomId, password);
              } else {
                if (isAuthenticated) {
                  handleJoin(roomId, user, password);
                } else {
                  const tempUser = {
                    id: 'temp_' + Math.random().toString(36).slice(2, 10),
                    name: 'Guest_' + Math.floor(Math.random() * 10000),
                    accessToken: 'temp',
                    refreshToken: 'temp',
                    temp: true,
                  };
                  handleJoin(roomId, tempUser, password);
                }
              }
            }}
            style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16, width: "100%" }}
          >
            {(joinError || createError) && (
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
                {joinError || createError}
              </div>
            )}
            
            <input
              name="roomId"
              type="text"
              defaultValue={roomId || ""}
              placeholder="Room ID (e.g. team123)"
              required
              style={{ padding: "12px 16px", borderRadius: 8, border: "1px solid #93c5fd", background: "#fff", color: "#1e40af", outline: "none", width: "100%", fontSize: 16 }}
            />
            <input
              name="password"
              type="password"
              placeholder="Room Password"
              required
              style={{ padding: "12px 16px", borderRadius: 8, border: "1px solid #93c5fd", background: "#fff", color: "#1e40af", outline: "none", width: "100%", fontSize: 16 }}
            />
            
            <div style={{ display: 'flex', gap: 12, width: '100%', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                type="submit"
                disabled={joinLoading || createLoading || (showCreate && !isAuthenticated)}
                style={{ 
                  padding: "12px 24px", 
                  borderRadius: 12, 
                  background: "linear-gradient(90deg,#3b82f6,#a21caf)", 
                  color: "#fff", 
                  fontWeight: 700, 
                  boxShadow: "0 2px 8px rgba(0,0,0,0.08)", 
                  fontSize: 16, 
                  border: "none", 
                  cursor: (joinLoading || createLoading || (showCreate && !isAuthenticated)) ? 'not-allowed' : 'pointer', 
                  opacity: (joinLoading || createLoading || (showCreate && !isAuthenticated)) ? 0.6 : 1, 
                  transition: "all 0.2s",
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: 8 
                }}
              >
                {(joinLoading || createLoading) && (
                  <span className="spinner" style={{ width: 16, height: 16, border: '2px solid #fff', borderTop: '2px solid #a21caf', borderRadius: '50%', display: 'inline-block', animation: 'spin 1s linear infinite' }} />
                )}
                {joinLoading ? 'Joining...' : createLoading ? 'Creating...' : (showCreate ? 'Create Room' : (isAuthenticated ? 'Join Room' : 'Join as Guest'))}
              </button>
            </div>
          </form>

          {!isAuthenticated && !showCreate && (
              <div style={{ display: 'flex', gap: 12, width: '100%', justifyContent: 'center', marginBottom: 16 }}>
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
        </div>
        
        <div style={{ marginTop: 24 }}>
          <button
            onClick={() => router.push('/')}
            style={{
              padding: "8px 16px",
              borderRadius: 8,
              background: "transparent",
              color: "#6b7280",
              fontWeight: 600,
              fontSize: 14,
              border: "1px solid #d1d5db",
              cursor: "pointer",
              transition: "all 0.2s"
            }}
          >
            ← Back to Home
          </button>
        </div>
        
        <style jsx>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    </div>
  );
} 