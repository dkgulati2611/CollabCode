// frontend/src/app/signup/page.tsx
"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import axios from "axios";
import { useAuth } from "../../utils/authContext";

export default function SignUpPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { isAuthenticated, login } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      router.replace("/");
    }
  }, [isAuthenticated, router]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await axios.post("http://localhost:4000/api/auth/signup", { email, password, name });
      login(res.data.accessToken, res.data.refreshToken, res.data.user);
      router.push("/");
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.error || "Sign up failed");
      } else {
        setError("Sign up failed");
      }
    }
    setLoading(false);
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Background decorative elements */}
      <div style={{ 
        position: "absolute", 
        top: 0, 
        right: 0, 
        width: 384, 
        height: 384, 
        background: "rgba(59,130,246,0.2)", 
        borderRadius: "50%", 
        filter: "blur(32px)", 
        zIndex: 0, 
        animation: "pulse 2s infinite alternate" 
      }} />
      <div style={{ 
        position: "absolute", 
        bottom: 0, 
        left: "50%", 
        width: 384, 
        height: 384, 
        background: "rgba(244,114,182,0.2)", 
        borderRadius: "50%", 
        filter: "blur(32px)", 
        zIndex: 0, 
        animation: "pulse 2s infinite alternate" 
      }} />
      
      <div style={{
        background: 'rgba(255,255,255,0.95)',
        borderRadius: 24,
        padding: '48px',
        boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
        maxWidth: 480,
        width: '100%',
        textAlign: 'center',
        position: 'relative',
        zIndex: 10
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
          Join Us
        </h1>
        <p style={{
          fontSize: '1.1rem',
          color: '#6b7280',
          marginBottom: '32px'
        }}>
          Create your account to start collaborating
        </p>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 20, width: "100%" }}>
          {error && (
            <div style={{ 
              padding: "12px 16px", 
              borderRadius: 12, 
              background: "#fee2e2", 
              color: "#dc2626", 
              fontSize: 14, 
              border: "1px solid #fecaca",
              textAlign: "center"
            }}>
              {error}
            </div>
          )}
          
          <input 
            type="text" 
            placeholder="Full name" 
            value={name} 
            onChange={e => setName(e.target.value)} 
            required 
            style={{ 
              padding: "16px 20px", 
              borderRadius: 12, 
              border: "1px solid #e5e7eb", 
              background: "#fff",
              fontSize: 16, 
              outline: "none",
              transition: "all 0.2s",
              boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
              color: "#1f2937"
            }} 
          />
          
          <input 
            type="email" 
            placeholder="Email address" 
            value={email} 
            onChange={e => setEmail(e.target.value)} 
            required 
            style={{ 
              padding: "16px 20px", 
              borderRadius: 12, 
              border: "1px solid #e5e7eb", 
              background: "#fff",
              fontSize: 16, 
              outline: "none",
              transition: "all 0.2s",
              boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
              color: "#1f2937"
            }} 
          />
          
          <input 
            type="password" 
            placeholder="Password" 
            value={password} 
            onChange={e => setPassword(e.target.value)} 
            required 
            style={{ 
              padding: "16px 20px", 
              borderRadius: 12, 
              border: "1px solid #e5e7eb", 
              background: "#fff",
              fontSize: 16, 
              outline: "none",
              transition: "all 0.2s",
              boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
              color: "#1f2937"
            }} 
          />
          
          <button 
            type="submit" 
            disabled={loading} 
            style={{ 
              padding: "16px 24px", 
              borderRadius: 12, 
              background: "linear-gradient(90deg,#10b981,#059669)", 
              color: "#fff", 
              fontWeight: 700, 
              fontSize: 16, 
              border: "none", 
              cursor: loading ? 'not-allowed' : 'pointer', 
              opacity: loading ? 0.6 : 1,
              transition: "all 0.2s",
              boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8
            }}
          >
            {loading && (
              <span className="spinner" style={{ 
                width: 16, 
                height: 16, 
                border: '2px solid #fff', 
                borderTop: '2px solid transparent', 
                borderRadius: '50%', 
                display: 'inline-block', 
                animation: 'spin 1s linear infinite' 
              }} />
            )}
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>
        
        <div style={{ marginTop: 24, textAlign: "center" }}>
          <p style={{ color: '#6b7280', fontSize: 14, marginBottom: 8 }}>
            Already have an account?{' '}
            <Link href="/signin" style={{ 
              color: "#3b82f6", 
              textDecoration: "none", 
              cursor: "pointer", 
              fontWeight: 600,
              transition: "color 0.2s"
            }}>
              Sign In
            </Link>
          </p>
        </div>
        
        <div style={{ marginTop: 16 }}>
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
          @keyframes pulse {
            0% { opacity: 0.5; }
            100% { opacity: 1; }
          }
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    </div>
  );
}