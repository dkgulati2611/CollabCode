"use client";
import styles from './Header.module.css';
import { useEffect, useState } from 'react';

export default function Header() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (typeof window !== 'undefined') {
      setLoggedIn(!!localStorage.getItem('token'));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    window.location.href = '/signin';
  };

  return (
    <header className={styles.header}>
      <span className={styles.logo}>CollabCode</span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
        <span className={styles.tagline}>Realtime Collaborative Code Editor</span>
        {mounted && (loggedIn ? (
          <button
            onClick={handleLogout}
            style={{
              padding: '8px 18px',
              borderRadius: 8,
              background: '#ef4444',
              color: '#fff',
              fontWeight: 700,
              fontSize: 16,
              border: 'none',
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
            }}
          >
            Logout
          </button>
        ) : (
          <>
            <button
              onClick={() => window.location.href = '/'}
              style={{
                padding: '8px 18px',
                borderRadius: 8,
                background: '#10b981',
                color: '#fff',
                fontWeight: 700,
                fontSize: 16,
                border: 'none',
                cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
              }}
            >
              Join as Guest
            </button>
            <button
              onClick={() => window.location.href = '/signin'}
              style={{
                padding: '8px 18px',
                borderRadius: 8,
                background: '#2563eb',
                color: '#fff',
                fontWeight: 700,
                fontSize: 16,
                border: 'none',
                cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
              }}
            >
              Sign In
            </button>
          </>
        ))}
      </div>
    </header>
  );
}