"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Menu, X, LogOut, User, Trophy, Calendar, Terminal } from "lucide-react";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState(null);
  const router = useRouter();
  const pathname = usePathname();

  // Load user from localStorage on mount & listen to state changes
  useEffect(() => {
    const checkUser = () => {
      const stored = localStorage.getItem("voltx_user");
      if (stored) {
        try {
          setUser(JSON.parse(stored));
        } catch (e) {
          setUser(null);
        }
      } else {
        setUser(null);
      }
    };

    checkUser();

    // Check for user login/logout custom events
    window.addEventListener("voltx_auth_change", checkUser);
    return () => window.removeEventListener("voltx_auth_change", checkUser);
  }, []);

  const handleLogout = async () => {
    localStorage.removeItem("voltx_user");

    // Call API logout
    await fetch("/api/auth/logout", { method: "POST" });

    window.dispatchEvent(new Event("voltx_auth_change"));
    setIsOpen(false);
    router.push("/");
    router.refresh();
  };

  const navLinks = [
    { name: "Events", href: "/events", icon: Calendar },
    { name: "Results", href: "/results", icon: Trophy },
  ];

  return (
    <nav className="navbar-container">
      <div className="navbar-content">
        {/* LOGO */}
        <Link href="/" className="logo-container">
          <Terminal className="logo-icon text-neon-pink" size={24} />
          <span className="logo-text glitch-text" data-text="VOLTX '26">
            VOLTX <span className="text-neon-pink">'26</span>
          </span>
        </Link>

        {/* DESKTOP MENU */}
        <div className="desktop-menu">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.name}
                href={link.href}
                className={`nav-link ${isActive ? "active" : ""}`}
              >
                <Icon size={16} />
                <span>{link.name}</span>
              </Link>
            );
          })}

          {/* DYNAMIC USER MENU */}
          {user ? (
            <>
              {user.role === "admin" ? (
                <Link
                  href="/admin"
                  className={`nav-link admin-nav-link ${pathname === "/admin" ? "active" : ""}`}
                >
                  <Terminal size={16} className="text-neon-cyan" />
                  <span>Admin Panel</span>
                </Link>
              ) : (
                <Link
                  href="/dashboard"
                  className={`nav-link ${pathname === "/dashboard" ? "active" : ""}`}
                >
                  <User size={16} />
                  <span>Dashboard</span>
                </Link>
              )}
              <button onClick={handleLogout} className="logout-btn">
                <LogOut size={16} />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <Link href="/login" className="btn-cyber btn-pink btn-login">
              Sign In
            </Link>
          )}
        </div>

        {/* MOBILE MENU TOGGLE */}
        <button className="mobile-toggle" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X size={24} className="text-neon-pink" /> : <Menu size={24} className="text-neon-cyan" />}
        </button>
      </div>

      {/* MOBILE DRAWER */}
      {isOpen && (
        <div className="mobile-drawer">
          <div className="mobile-links">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`mobile-link ${pathname === link.href ? "active" : ""}`}
                  onClick={() => setIsOpen(false)}
                >
                  <Icon size={20} />
                  <span>{link.name}</span>
                </Link>
              );
            })}

            {user ? (
              <>
                {user.role === "admin" ? (
                  <Link
                    href="/admin"
                    className={`mobile-link ${pathname === "/admin" ? "active" : ""}`}
                    onClick={() => setIsOpen(false)}
                  >
                    <Terminal size={20} className="text-neon-cyan" />
                    <span>Admin Panel</span>
                  </Link>
                ) : (
                  <Link
                    href="/dashboard"
                    className={`mobile-link ${pathname === "/dashboard" ? "active" : ""}`}
                    onClick={() => setIsOpen(false)}
                  >
                    <User size={20} />
                    <span>Dashboard</span>
                  </Link>
                )}
                <button onClick={handleLogout} className="mobile-logout-btn">
                  <LogOut size={20} />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="btn-cyber btn-pink mobile-login-btn"
                onClick={() => setIsOpen(false)}
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      )}

      {/* NAVBAR SPECIFIC STYLES */}
      <style jsx>{`
        .navbar-container {
          position: sticky;
          top: 0;
          left: 0;
          right: 0;
          z-index: 100;
          background: rgba(5, 2, 12, 0.75);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border-bottom: 1px solid rgba(185, 47, 252, 0.15);
          transition: all 0.3s ease;
        }
        .navbar-content {
          max-width: 1200px;
          margin: 0 auto;
          padding: 16px 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .logo-container {
          display: flex;
          align-items: center;
          gap: 10px;
          text-decoration: none;
        }
        .logo-icon {
          filter: drop-shadow(0 0 5px var(--neon-pink));
        }
        .logo-text {
          font-family: var(--font-display);
          font-size: 1.5rem;
          font-weight: 900;
          letter-spacing: 0.1em;
          color: #fff;
        }
        .desktop-menu {
          display: flex;
          align-items: center;
          gap: 24px;
        }
        .nav-link {
          display: flex;
          align-items: center;
          gap: 8px;
          color: var(--text-secondary);
          text-decoration: none;
          font-family: var(--font-sub);
          font-size: 1.1rem;
          font-weight: 600;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          transition: all 0.2s ease;
          padding: 8px 12px;
          border-radius: 4px;
        }
        .nav-link:hover, .nav-link.active {
          color: #fff;
          text-shadow: 0 0 8px rgba(255, 255, 255, 0.5);
          background: rgba(255, 255, 255, 0.05);
        }
        .admin-nav-link {
          border: 1px solid rgba(0, 243, 255, 0.3);
          background: rgba(0, 243, 255, 0.05);
          color: var(--neon-cyan);
        }
        .admin-nav-link:hover {
          color: #fff;
          background: rgba(0, 243, 255, 0.15);
          box-shadow: var(--shadow-neon-cyan);
        }
        .logout-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          background: transparent;
          border: 1px solid rgba(255, 0, 127, 0.3);
          color: var(--neon-pink);
          padding: 8px 16px;
          border-radius: 4px;
          cursor: pointer;
          font-family: var(--font-sub);
          font-size: 1.1rem;
          font-weight: 600;
          text-transform: uppercase;
          transition: all 0.2s ease;
        }
        .logout-btn:hover {
          background: rgba(255, 0, 127, 0.1);
          color: #fff;
          box-shadow: var(--shadow-neon-pink);
        }
        .btn-login {
          padding: 8px 20px;
          font-size: 0.8rem;
        }
        .mobile-toggle {
          display: none;
          background: transparent;
          border: none;
          cursor: pointer;
          outline: none;
        }
        .mobile-drawer {
          display: none;
          position: absolute;
          top: 100%;
          left: 0;
          right: 0;
          background: rgba(5, 2, 12, 0.95);
          border-bottom: 1px solid rgba(185, 47, 252, 0.3);
          backdrop-filter: blur(20px);
          animation: slideDown 0.3s ease forwards;
        }
        .mobile-links {
          display: flex;
          flex-direction: column;
          padding: 20px;
          gap: 16px;
        }
        .mobile-link {
          display: flex;
          align-items: center;
          gap: 12px;
          color: var(--text-secondary);
          text-decoration: none;
          font-family: var(--font-sub);
          font-size: 1.2rem;
          font-weight: 600;
          text-transform: uppercase;
          padding: 12px;
          border-radius: 6px;
          transition: all 0.2s ease;
        }
        .mobile-link:hover, .mobile-link.active {
          color: #fff;
          background: rgba(255, 255, 255, 0.05);
        }
        .mobile-logout-btn {
          display: flex;
          align-items: center;
          gap: 12px;
          background: transparent;
          border: 1px solid var(--neon-pink);
          color: var(--neon-pink);
          padding: 12px;
          border-radius: 6px;
          width: 100%;
          font-family: var(--font-sub);
          font-size: 1.2rem;
          font-weight: 600;
          text-transform: uppercase;
          cursor: pointer;
        }
        .mobile-login-btn {
          width: 100%;
          padding: 12px;
          text-align: center;
        }
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @media (max-width: 768px) {
          .desktop-menu {
            display: none;
          }
          .mobile-toggle {
            display: block;
          }
          .mobile-drawer {
            display: block;
          }
        }
      `}</style>
    </nav>
  );
}
