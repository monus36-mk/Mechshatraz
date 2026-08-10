"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Terminal, Calendar, User, LogOut, Trash2, ArrowRight, MapPin, Copy, Check, Download } from "lucide-react";

export default function Dashboard() {
  const router = useRouter();
  
  const [user, setUser] = useState(null);
  const [registeredIds, setRegisteredIds] = useState([]);
  const [registrationsDetails, setRegistrationsDetails] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      const stored = sessionStorage.getItem("eclat_user");
      if (!stored) {
        router.push("/login?redirect=/dashboard");
        return;
      }
      
      try {
        const parsedUser = JSON.parse(stored);
        setUser(parsedUser);
        
        if (parsedUser.role === "admin") {
          router.push("/admin");
          return;
        }

        // Fetch user's registrations and events database list
        const [regRes, eventsRes] = await Promise.all([
          fetch(`/api/events/register?userId=${parsedUser.id}`),
          fetch("/api/events")
        ]);

        if (regRes.ok) {
          const data = await regRes.json();
          setRegisteredIds(data.registrations || []);
          setRegistrationsDetails(data.registrationsDetails || []);
          if (data.user) {
            setUser(data.user);
            const stored = sessionStorage.getItem("eclat_user");
            if (stored) {
              try {
                const u = JSON.parse(stored);
                sessionStorage.setItem("eclat_user", JSON.stringify({ ...u, ...data.user }));
              } catch (e) {}
            }
          }
        }

        if (eventsRes.ok) {
          const data = await eventsRes.json();
          setEvents(data.events || []);
        }
      } catch (err) {
        console.error("Auth check failed:", err);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [router]);

  const handleDeRegister = async (eventId, eventTitle) => {
    if (!confirm(`Are you sure you want to cancel your registration for: ${eventTitle}?`)) {
      return;
    }

    setActionLoading(true);
    try {
      const res = await fetch("/api/events/register", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, eventId })
      });

      if (res.ok) {
        setRegisteredIds(registeredIds.filter(id => id !== eventId));
      } else {
        alert("Failed to cancel registration.");
      }
    } catch (err) {
      alert("Network error.");
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: "100px 0", textAlign: "center" }}>
        <h2 className="text-neon-pink">LOADING DASHBOARD...</h2>
      </div>
    );
  }

  // Get matching event details
  const registeredEvents = events
    .filter(e => registeredIds.includes(e.id))
    .map(e => {
      const reg = registrationsDetails.find(r => r.eventId === e.id) || {};
      return {
        ...e,
        attended: reg.attended || false,
        certificateUrl: reg.certificateUrl || ""
      };
    });

  return (
    <div className="dashboard-page container">
      <div className="dashboard-grid">
        {/* Profile Details (Left column) */}
        <div className="profile-details-column">
          <div className="cyber-card profile-card">
            <div className="terminal-header">
              <Terminal size={14} className="text-neon-pink" />
              <span>PARTICIPANT PROFILE</span>
            </div>
            
            <div className="profile-avatar-wrapper">
              <div className="profile-avatar">
                <span>{user?.name ? user.name.substring(0, 2).toUpperCase() : "PX"}</span>
              </div>
              <div>
                <h2 className="profile-name">{user?.name}</h2>
                <span className="cyber-badge badge-tech">{user?.role}</span>
              </div>
            </div>

            <div className="profile-metadata-list">
              <div className="meta-item">
                <span className="meta-label">EMAIL ADDRESS:</span>
                <span className="meta-val">{user?.email}</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">COLLEGE NAME:</span>
                <span className="meta-val">{user?.college}</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">PHONE NUMBER:</span>
                <span className="meta-val">{user?.phone}</span>
              </div>
              {user?.department && (
                <div className="meta-item">
                  <span className="meta-label">DEPARTMENT:</span>
                  <span className="meta-val text-neon-yellow">{user.department}</span>
                </div>
              )}
              {user?.year && (
                <div className="meta-item">
                  <span className="meta-label">YEAR OF STUDY:</span>
                  <span className="meta-val">{user.year === "PG" ? "Post Graduate (PG)" : `${user.year} Year`}</span>
                </div>
              )}
              <div className="meta-item">
                <span className="meta-label">USER ID:</span>
                <span className="meta-val text-neon-purple">{user?.id}</span>
              </div>
            </div>
          </div>

          {/* Registered Events List */}
          <div className="cyber-card registrations-card">
            <div className="terminal-header">
              <Calendar size={14} className="text-neon-cyan" />
              <span>REGISTERED EVENTS</span>
              <span className="pulse-indicator pulse-cyan" style={{ marginLeft: "auto" }}></span>
            </div>

            <h3 className="card-section-title">My Registered Events ({registeredEvents.length})</h3>

            {registeredEvents.length > 0 ? (
              <div className="registrations-list">
                {registeredEvents.map((event) => (
                  <div key={event.id} className="registered-event-item" style={{ borderLeftColor: event.color }}>
                    <div className="reg-item-body">
                      <span className="reg-item-cat">{event.category}</span>
                      <h4>{event.title}</h4>
                      <div className="reg-item-meta">
                        <span><MapPin size={10} /> {event.venue}</span>
                        <span>•</span>
                        <span><Calendar size={10} /> {event.time}</span>
                      </div>
                      {event.certificateUrl && (
                        <div style={{ marginTop: "10px" }}>
                          <a 
                            href={event.certificateUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="btn-cyber btn-cyan"
                            style={{ 
                              display: "inline-flex", 
                              alignItems: "center", 
                              gap: "6px", 
                              fontSize: "0.75rem", 
                              padding: "4px 10px", 
                              textDecoration: "none",
                              textTransform: "uppercase",
                              fontWeight: "bold",
                              borderRadius: "2px",
                              cursor: "pointer"
                            }}
                          >
                            <Download size={12} />
                            <span>Download Certificate</span>
                          </a>
                        </div>
                      )}
                    </div>
                    <button 
                      onClick={() => handleDeRegister(event.id, event.title)}
                      disabled={actionLoading}
                      className="de-register-btn"
                      title="De-register"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-registrations">
                <p>No active registrations detected on your profile.</p>
                <Link href="/events" className="btn-cyber btn-pink" style={{ marginTop: "16px" }}>
                  <span>Explore Grid Events</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Digital Ticket Gate Pass (Right column) */}
        <div className="ticket-column">
          <div className="cyber-card ticket-card">
            <div className="ticket-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span className="ticket-tag">MECHSHATRAZ '26</span>
              {user?.gateCheckedIn ? (
                <span className="ticket-tag text-neon-cyan" style={{ border: "1px solid var(--neon-cyan)", padding: "2px 8px", borderRadius: "4px", fontSize: "0.6rem", textShadow: "0 0 5px var(--neon-cyan)", background: "rgba(0, 243, 255, 0.1)" }}>GATE ENTRY ACTIVE</span>
              ) : (
                <span className="ticket-tag text-neon-pink">OFFICIAL PASS</span>
              )}
            </div>

            <div className="ticket-body">
              <div className="ticket-main-title">ENTRY PASS</div>
              
              <div className="ticket-user-info">
                <div>
                  <span className="ticket-lbl">NAME:</span>
                  <span className="ticket-val">{user?.name}</span>
                </div>
                <div>
                  <span className="ticket-lbl">COLLEGE:</span>
                  <span className="ticket-val">{user?.college}</span>
                </div>
              </div>

              {/* Dotted separator line */}
              <div className="ticket-divider">
                <div className="divider-circle left"></div>
                <div className="divider-line"></div>
                <div className="divider-circle right"></div>
              </div>

              {/* QR Code and barcode */}
              <div className="ticket-footer">
                <div className="qr-wrapper" style={{ position: "relative", width: "130px", height: "130px", background: "rgba(10, 16, 27, 0.4)", borderRadius: "8px", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${user?.id || ""}&color=00a2ff&bgcolor=070a13`}
                    alt="Entry QR Pass"
                    width={120}
                    height={120}
                    style={{ display: "block" }}
                  />
                  <div className="qr-border-glow"></div>
                </div>
                <div className="ticket-scan-text">
                  <span className="ticket-lbl">TICKET ID</span>
                  <code className="text-neon-purple">{user?.id?.substring(0, 10).toUpperCase()}</code>
                  <span className="scan-instructions">SHOW THIS AT ENTRY GATE</span>
                </div>
              </div>
            </div>

            {/* Glowing neon barcode effect */}
            <div className="barcode-container">
              <div className="barcode-lines"></div>
              <div className="barcode-text">MECHSHATRAZ PASS</div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .dashboard-page {
          padding-top: 40px;
          padding-bottom: 80px;
        }
        .dashboard-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 30px;
        }
        
        .terminal-header {
          display: flex;
          align-items: center;
          gap: 8px;
          font-family: var(--font-display);
          font-size: 0.65rem;
          color: var(--text-muted);
          margin-bottom: 20px;
          border-bottom: 1px solid var(--border-glow-purple);
          padding-bottom: 8px;
        }

        /* PROFILE CARD */
        .profile-card {
          margin-bottom: 30px;
          background: var(--bg-card);
        }
        .profile-card::after {
          background: linear-gradient(90deg, var(--neon-pink), var(--neon-cyan));
        }
        .profile-avatar-wrapper {
          display: flex;
          align-items: center;
          gap: 20px;
          margin-bottom: 24px;
        }
        .profile-avatar {
          width: 60px;
          height: 60px;
          border-radius: 50%;
          border: 2px solid var(--neon-pink);
          box-shadow: var(--shadow-neon-pink);
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(230, 92, 0, 0.15);
          font-family: var(--font-display);
          font-size: 1.4rem;
          font-weight: 700;
          color: var(--neon-pink);
        }
        .profile-name {
          font-size: 1.4rem;
          margin-bottom: 4px;
        }
        .profile-metadata-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .meta-item {
          display: flex;
          justify-content: space-between;
          border-bottom: 1px dashed var(--border-glow-purple);
          padding-bottom: 8px;
          font-size: 0.95rem;
        }
        .meta-label {
          font-family: var(--font-sub);
          font-weight: 700;
          color: var(--text-secondary);
          letter-spacing: 0.05em;
        }
        .meta-val {
          color: var(--text-primary);
          word-break: break-all;
          text-align: right;
          max-width: 60%;
        }

        /* REGISTRATIONS LOG */
        .registrations-card {
          background: var(--bg-card);
        }
        .registrations-card::after {
          background: linear-gradient(90deg, var(--neon-cyan), var(--neon-pink));
        }
        .card-section-title {
          font-size: 1.1rem;
          margin-bottom: 16px;
          letter-spacing: 0.05em;
        }
        .registrations-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .registered-event-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: rgba(255, 255, 255, 0.02);
          border-left: 3px solid #fff;
          border-radius: 4px;
          padding: 12px 16px;
          transition: background 0.2s;
        }
        .registered-event-item:hover {
          background: rgba(255, 255, 255, 0.05);
        }
        .reg-item-body h4 {
          font-size: 1.05rem;
          margin: 2px 0 6px 0;
          color: var(--text-primary);
        }
        .reg-item-cat {
          font-family: var(--font-display);
          font-size: 0.65rem;
          color: var(--text-muted);
          letter-spacing: 0.05em;
        }
        .reg-item-meta {
          display: flex;
          gap: 12px;
          color: var(--text-secondary);
          font-size: 0.8rem;
          align-items: center;
        }
        .de-register-btn {
          background: transparent;
          border: none;
          color: var(--text-muted);
          cursor: pointer;
          padding: 8px;
          transition: color 0.2s;
          border-radius: 4px;
        }
        .de-register-btn:hover {
          color: var(--neon-pink);
          background: rgba(255, 0, 127, 0.1);
        }
        .empty-registrations {
          text-align: center;
          padding: 30px 20px;
          color: var(--text-secondary);
        }

        /* ENTRY PASS TICKET */
        .ticket-card {
          background: #ffffff;
          border: 1px dashed var(--neon-pink);
          border-radius: 16px;
          padding: 0;
          overflow: visible;
          box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
        }
        .ticket-card::after {
          display: none;
        }
        .ticket-header {
          display: flex;
          justify-content: space-between;
          background: rgba(230, 92, 0, 0.05);
          border-bottom: 1px dashed rgba(230, 92, 0, 0.2);
          padding: 16px 24px;
          border-radius: 16px 16px 0 0;
        }
        .ticket-tag {
          font-family: var(--font-display);
          font-size: 0.8rem;
          font-weight: 700;
          letter-spacing: 0.1em;
        }
        .ticket-body {
          padding: 24px;
        }
        .ticket-main-title {
          font-family: var(--font-display);
          font-size: 2.2rem;
          font-weight: 900;
          letter-spacing: 0.1em;
          text-align: center;
          margin-bottom: 24px;
          color: var(--text-primary);
          text-shadow: none;
        }
        .ticket-user-info {
          display: flex;
          flex-direction: column;
          gap: 16px;
          margin-bottom: 24px;
        }
        .ticket-lbl {
          font-family: var(--font-display);
          font-size: 0.7rem;
          color: var(--text-muted);
          letter-spacing: 0.1em;
          display: block;
        }
        .ticket-val {
          font-family: var(--font-sub);
          font-size: 1.2rem;
          font-weight: 700;
          color: var(--text-primary);
          margin-top: 4px;
          display: block;
        }
        
        /* Dashed separator */
        .ticket-divider {
          position: relative;
          height: 20px;
          margin: 0 -24px 24px -24px;
        }
        .divider-line {
          border-top: 2px dashed rgba(0, 243, 255, 0.25);
          position: absolute;
          top: 50%;
          left: 0;
          right: 0;
          transform: translateY(-50%);
        }
        .divider-circle {
          width: 20px;
          height: 20px;
          background: var(--bg-darker);
          border-radius: 50%;
          position: absolute;
          top: 0;
          border: 1px solid var(--border-glow-purple);
        }
        .divider-circle.left {
          left: -10px;
          border-left: none;
        }
        .divider-circle.right {
          right: -10px;
          border-right: none;
        }
        
        .ticket-footer {
          display: flex;
          gap: 24px;
          align-items: center;
          flex-wrap: wrap;
          justify-content: center;
        }
        .qr-wrapper {
          position: relative;
          padding: 8px;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(0, 243, 255, 0.2);
          border-radius: 8px;
        }
        .qr-icon {
          filter: drop-shadow(0 0 4px var(--neon-cyan));
        }
        .qr-border-glow {
          position: absolute;
          top: -2px;
          left: -2px;
          right: -2px;
          bottom: -2px;
          border: 1px solid var(--neon-cyan);
          pointer-events: none;
          border-radius: 10px;
          animation: ticketPulse 2s infinite;
        }
        @keyframes ticketPulse {
          0% { box-shadow: 0 0 0 0 rgba(0, 243, 255, 0.4); }
          70% { box-shadow: 0 0 0 8px rgba(0, 243, 255, 0); }
          100% { box-shadow: 0 0 0 0 rgba(0, 243, 255, 0); }
        }
        .ticket-scan-text {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .ticket-scan-text code {
          font-family: monospace;
          font-size: 1.1rem;
          letter-spacing: 0.1em;
          background: rgba(255, 255, 255, 0.05);
          padding: 4px 8px;
          border-radius: 4px;
        }
        .scan-instructions {
          font-family: var(--font-display);
          font-size: 0.65rem;
          color: var(--neon-pink);
          font-weight: 700;
          letter-spacing: 0.1em;
          margin-top: 8px;
        }

        /* Barcode footer */
        .barcode-container {
          background: rgba(0, 243, 255, 0.02);
          border-top: 1px dashed rgba(0, 243, 255, 0.25);
          border-radius: 0 0 16px 16px;
          padding: 16px;
          text-align: center;
          overflow: hidden;
        }
        .barcode-lines {
          height: 35px;
          background-image: repeating-linear-gradient(
            90deg,
            var(--text-muted),
            var(--text-muted) 2px,
            transparent 2px,
            transparent 6px,
            var(--text-muted) 6px,
            var(--text-muted) 7px,
            transparent 7px,
            transparent 12px
          );
          opacity: 0.3;
          margin-bottom: 6px;
        }
        .barcode-text {
          font-family: var(--font-display);
          font-size: 0.6rem;
          color: var(--text-muted);
          letter-spacing: 0.3em;
        }

        @media (min-width: 768px) {
          .dashboard-grid {
            grid-template-columns: 1.2fr 0.8fr;
          }
          .ticket-column {
            position: sticky;
            top: 100px;
            align-self: flex-start;
          }
        }
      `}</style>
    </div>
  );
}
