"use client";
import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import JoinRoomModal from '../../components/JoinRoomModal';
import CreateRoomModal from '../../components/CreateRoomModal';
import { useAuth } from '../../utils/authContext';

export default function JoinPage() {
  const [showJoin, setShowJoin] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [joinLoading, setJoinLoading] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isAuthenticated } = useAuth();

  // Get room ID from URL query parameter
  const roomId = searchParams.get('room');

  const handleJoin = async (roomId: string, user?: any, password?: string) => {
    setJoinLoading(true);
    setJoinError(null);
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

  const handleJoinFromUserRooms = async (roomId: string, userId: string) => {
    try {
      // For user's own rooms, we can join without password
      const response = await fetch('http://localhost:4000/api/rooms/join', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          roomId,
          userId,
          // No password needed for user's own rooms
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || data.error || 'Failed to join room');
      }

      // Navigate to the room
      router.push(`/?room=${roomId}&joined=true`);
    } catch (err: any) {
      console.log(err);
      // If joining without password fails, show the join modal
      setShowJoin(true);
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
          Join a Room
        </h1>
        <p style={{
          fontSize: '1.1rem',
          color: '#6b7280',
          marginBottom: '32px'
        }}>
          Enter a room ID to start collaborating
        </p>

        {showJoin && (
          <JoinRoomModal
            open={showJoin}
            onJoin={handleJoin}
            onShowCreate={() => setShowCreate(true)}
            loading={joinLoading}
            error={joinError}
            initialRoomId={roomId || undefined}
            isAuthenticated={isAuthenticated}
          />
        )}

        {showCreate && (
          <CreateRoomModal
            open={showCreate}
            onCreate={handleCreate}
            onBack={() => setShowCreate(false)}
            loading={createLoading}
            error={createError}
            isAuthenticated={isAuthenticated}
          />
        )}
      </div>
    </div>
  );
} 