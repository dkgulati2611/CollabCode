"use client";
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import UserRoom from '../components/UserRoom';
import { useAuth } from '../utils/authContext';

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();

  const handleJoinFromUserRooms = async (roomId: string, userId: string) => {
    router.push(`/join?room=${roomId}`);
  };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: 0, right: 0, width: 384, height: 384, background: "rgba(59,130,246,0.2)", borderRadius: "50%", filter: "blur(32px)", zIndex: 0, animation: "pulse 2s infinite alternate" }} />
      <div style={{ position: "absolute", bottom: 0, left: "50%", width: 384, height: 384, background: "rgba(244,114,182,0.2)", borderRadius: "50%", filter: "blur(32px)", zIndex: 0, animation: "pulse 2s infinite alternate" }} />
      
      <div style={{ paddingTop: 16, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", position: "relative", zIndex: 10 }}>        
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