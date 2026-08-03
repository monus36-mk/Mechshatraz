"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Menu, X, LogOut, User, Trophy, Calendar, Terminal, Home } from "lucide-react";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState(null);
  const router = useRouter();
  const pathname = usePathname();

  // Load user from sessionStorage on mount & listen to state changes
  useEffect(() => {
    const checkUser = () => {
      const stored = sessionStorage.getItem("voltx_user");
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

    // Check for user login/logout custom events within the same tab
    window.addEventListener("voltx_auth_change", checkUser);
    return () => {
      window.removeEventListener("voltx_auth_change", checkUser);
    };
  }, []);

  // Sync user state on pathname change to handle redirects correctly
  useEffect(() => {
    const checkUser = () => {
      const stored = sessionStorage.getItem("voltx_user");
      if (stored) {
        try {
          setUser(JSON.parse(stored));
        } catch (e) {}
      } else {
        setUser(null);
      }
    };
    checkUser();
  }, [pathname]);

  // Direct entry redirect logic to force welcome preloader on first load of the session
  useEffect(() => {
    const sessionLoaded = sessionStorage.getItem("voltx_session_loaded");
    if (pathname === "/") {
      sessionStorage.setItem("voltx_session_loaded", "true");
      return;
    }

    if (!sessionLoaded) {
      // Mark as loaded immediately so that we don't end up in an infinite redirect loop
      sessionStorage.setItem("voltx_session_loaded", "true");
      const search = window.location.search;
      const target = pathname + search;
      router.replace(`/?redirect=${encodeURIComponent(target)}`);
    }
  }, [pathname, router]);

  const handleLogout = async () => {
    sessionStorage.removeItem("voltx_user");

    // Call API logout
    await fetch("/api/auth/logout", { method: "POST" });

    window.dispatchEvent(new Event("voltx_auth_change"));
    setIsOpen(false);
    router.push("/");
    router.refresh();
  };

  const navLinks = [
    { name: "Home", href: "/", icon: Home },
    { name: "Events", href: "/events", icon: Calendar },
    { name: "Results", href: "/results", icon: Trophy },
  ];

  return (
    <nav className="navbar-container">
      <div className="navbar-content">
        {/* LOGO */}
        <a href="/" className="logo-container" style={{ textDecoration: "none" }}>
          <Terminal className="logo-icon text-neon-pink" size={24} />
          <span className="logo-text glitch-text" data-text="VOLTX '26">
            VOLTX <span className="text-neon-pink">'26</span>
          </span>
        </a>

        {/* DESKTOP MENU */}
        <div className="desktop-menu">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            if (link.href === "/") {
              return (
                <a
                  key={link.name}
                  href={link.href}
                  className={`nav-link ${isActive ? "active" : ""}`}
                >
                  <Icon size={16} />
                  <span>{link.name}</span>
                </a>
              );
            }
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
              if (link.href === "/") {
                return (
                  <a
                    key={link.name}
                    href={link.href}
                    className={`mobile-link ${pathname === link.href ? "active" : ""}`}
                    onClick={() => setIsOpen(false)}
                  >
                    <Icon size={20} />
                    <span>{link.name}</span>
                  </a>
                );
              }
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
    </nav>
  );
}
