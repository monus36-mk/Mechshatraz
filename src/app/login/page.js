"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Terminal, Key, Mail, ShieldAlert, ArrowRight, X } from "lucide-react";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [redirectPath, setRedirectPath] = useState("/dashboard");

  useEffect(() => {
    const r = searchParams.get("redirect");
    if (r) setRedirectPath(r);
  }, [searchParams]);

  // If already logged in, redirect automatically
  useEffect(() => {
    const checkRedirect = () => {
      const stored = sessionStorage.getItem("eclat_user");
      if (stored) {
        try {
          const user = JSON.parse(stored);
          if (user.role === "admin") {
            router.push("/admin");
          } else {
            router.push("/dashboard");
          }
        } catch (e) {}
      }
    };

    checkRedirect();
  }, [router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (res.ok) {
        sessionStorage.setItem("eclat_user", JSON.stringify(data.user));
        // Fire authentication change event for navbar reactiveness
        window.dispatchEvent(new Event("eclat_auth_change"));
        
        if (data.user.role === "admin") {
          router.push("/admin");
        } else {
          router.push(redirectPath);
        }
        router.refresh();
      } else {
        setError(data.error || "Access Denied: Invalid credentials.");
      }
    } catch (err) {
      setError("System fault: Unable to connect to authorization servers.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page-container container">
      <div className="cyber-card auth-card">
        {/* Close button positioned absolutely */}
        <div className="terminal-close-btn">
          <Link href="/" title="Close Panel">
            <X size={18} />
          </Link>
        </div>
        
        {/* Terminal Header */}
        <div className="auth-terminal-header">
          <Terminal size={16} className="text-neon-cyan" />
          <span>MECHSHATRAZ PORTAL // LOGIN</span>
          <div className="terminal-status-dot"></div>
        </div>

        <h2 className="auth-title">Login Portal</h2>
        <p className="auth-subtitle">Enter your email and password to access your dashboard.</p>

        {error && (
          <div className="auth-error-box">
            <ShieldAlert size={18} className="text-neon-pink" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label className="cyber-label">EMAIL ADDRESS</label>
            <div className="input-with-icon">
              <Mail size={16} className="input-icon" />
              <input 
                type="email" 
                required 
                placeholder="participant@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="cyber-input"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="cyber-label">PASSWORD</label>
            <div className="input-with-icon">
              <Key size={16} className="input-icon" />
              <input 
                type="password" 
                required 
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="cyber-input"
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="btn-cyber btn-pink auth-submit-btn"
          >
            {loading ? "SIGNING IN..." : "LOGIN"}
            {!loading && <ArrowRight size={16} />}
          </button>
        </form>

        <div className="auth-footer-links">
          <span>First deployment to Mechshatraz? </span>
          <Link href={`/register?redirect=${encodeURIComponent(redirectPath)}`} className="text-neon-cyan">
            Sign Up
          </Link>
        </div>
      </div>

      <style jsx>{`
        .login-page-container {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: calc(100vh - 160px);
          padding-top: 40px;
          padding-bottom: 60px;
        }
        .auth-card {
          position: relative;
          width: 100%;
          max-width: 450px;
          background: var(--bg-card);
          border-color: var(--border-glow-purple);
          padding: 35px 30px;
        }
        .auth-card::after {
          background: linear-gradient(90deg, var(--neon-pink), var(--neon-cyan));
        }
        .auth-terminal-header {
          display: flex;
          align-items: center;
          gap: 8px;
          font-family: var(--font-display);
          font-size: 0.65rem;
          color: var(--text-muted);
          margin-bottom: 24px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
          padding-bottom: 8px;
        }
        .terminal-status-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: var(--neon-cyan);
          box-shadow: var(--shadow-neon-cyan);
          margin-left: auto;
          animation: pulse 1.5s infinite;
        }
        .auth-title {
          font-size: 1.6rem;
          margin-bottom: 8px;
        }
        .auth-subtitle {
          font-size: 0.95rem;
          color: var(--text-secondary);
          margin-bottom: 24px;
        }
        .auth-error-box {
          display: flex;
          align-items: center;
          gap: 10px;
          background: rgba(255, 0, 127, 0.1);
          border: 1px solid var(--neon-pink);
          color: var(--neon-pink);
          padding: 12px 16px;
          border-radius: 4px;
          font-size: 0.9rem;
          margin-bottom: 24px;
        }
        .auth-form {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        .form-group {
          display: flex;
          flex-direction: column;
        }
        .input-with-icon {
          position: relative;
        }
        .input-icon {
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--text-muted);
        }
        .input-with-icon :global(.cyber-input) {
          padding-left: 42px;
        }
        .auth-submit-btn {
          width: 100%;
          margin-top: 10px;
          padding: 14px;
        }
        .auth-footer-links {
          margin-top: 24px;
          text-align: center;
          font-size: 0.9rem;
          color: var(--text-secondary);
        }
        .auth-footer-links a {
          text-decoration: none;
          font-weight: 600;
        }
        .auth-footer-links a:hover {
          text-decoration: underline;
        }
        .terminal-close-btn {
          position: absolute;
          top: 15px;
          right: 15px;
          z-index: 10;
        }
        .terminal-close-btn :global(a) {
          color: var(--text-muted) !important;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 4px;
          cursor: pointer;
        }
        .terminal-close-btn :global(a):hover {
          color: var(--neon-pink) !important;
          filter: drop-shadow(0 0 6px var(--neon-pink));
          transform: scale(1.1);
        }
      `}</style>
    </div>
  );
}

export default function Login() {
  return (
    <Suspense fallback={
      <div className="container" style={{ padding: "100px 0", textAlign: "center" }}>
        <h2 className="text-neon-pink">INITIALIZING SECURITY INTERFACE...</h2>
      </div>
    }>
      <LoginContent />
    </Suspense>
  );
}
