"use client";
import styles from './Header.module.css';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function Header() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [mounted, setMounted] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
    const checkToken = () => {
      if (typeof window !== 'undefined') {
        setLoggedIn(!!localStorage.getItem('token'));
      }
    };
    checkToken();
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'token') {
        checkToken();
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setLoggedIn(false);
    router.push('/signin');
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
              onClick={() => router.push('/')}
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
              onClick={() => router.push('/signin')}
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