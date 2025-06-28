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
      position: "fixed",
      inset: 0,
      zIndex: 10,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "rgba(0,0,0,0.15)",
      pointerEvents: "auto"
    }}>
      <div style={{
        maxWidth: 480,
        width: "100%",
        background: "#fff",
        borderRadius: 16,
        boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
        padding: 32
      }}>
        <h2 style={{ fontSize: 24, fontWeight: 700, color: "#1e40af", marginBottom: 16 }}>Sign Up</h2>
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <input type="text" placeholder="Name" value={name} onChange={e => setName(e.target.value)} required style={{ padding: 12, borderRadius: 8, border: "1px solid #93c5fd", fontSize: 16 }} />
          <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required style={{ padding: 12, borderRadius: 8, border: "1px solid #93c5fd", fontSize: 16 }} />
          <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required style={{ padding: 12, borderRadius: 8, border: "1px solid #93c5fd", fontSize: 16 }} />
          {error && <div style={{ color: "red" }}>{error}</div>}
          <button type="submit" disabled={loading} style={{ padding: 12, borderRadius: 8, background: "#2563eb", color: "#fff", fontWeight: 700, fontSize: 16, border: "none", cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.6 : 1 }}>{loading ? "Signing up..." : "Sign Up"}</button>
        </form>
        <div style={{ marginTop: 16, textAlign: "center", color:'#2563eb' }}>
          Already have an account?{' '}
          <Link href="/signin" style={{ color: "#2563eb", textDecoration: "underline", cursor: "pointer", fontWeight: 600 }}>Sign In</Link>
        </div>
      </div>
    </div>
  );
}