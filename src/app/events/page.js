"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Search, Calendar, MapPin, User, Award, X, Zap, Check, Terminal, Users } from "lucide-react";

function EventsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [user, setUser] = useState(null);
  const [registeredEvents, setRegisteredEvents] = useState([]);
  const [regLoading, setRegLoading] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [dbEvents, setDbEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(true);

  // Check if current date is past August 20th, 2026 deadline
  const isRegistrationClosed = new Date() > new Date("2026-08-20T23:59:59");

  // Fetch events from DB on mount
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await fetch("/api/events");
        if (res.ok) {
          const data = await res.json();
          setDbEvents(data.events || []);
        }
      } catch (err) {
        console.error("Failed to fetch events from DB:", err);
      } finally {
        setEventsLoading(false);
      }
    };
    fetchEvents();
  }, []);

  // Sync with category param from home page if present
  useEffect(() => {
    const catParam = searchParams.get("cat");
    if (catParam === "Technical" || catParam === "Non-Technical") {
      setActiveCategory(catParam);
    }
  }, [searchParams]);

  // Load user and their registrations
  useEffect(() => {
    const loadUserData = async () => {
      const stored = sessionStorage.getItem("eclat_user");
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          setUser(parsed);

          // Fetch registrations from API
          const response = await fetch(`/api/events/register?userId=${parsed.id}`);
          if (response.ok) {
            const data = await response.json();
            setRegisteredEvents(data.registrations || []);
          }
        } catch (e) {
          console.error("Auth check failed:", e);
        }
      }
      setAuthChecked(true);
    };

    loadUserData();
  }, []);

  const handleRegister = async (eventId) => {
    if (!user) {
      // Redirect to login
      router.push(`/login?redirect=/events`);
      return;
    }

    setRegLoading(true);
    try {
      const isRegistered = registeredEvents.includes(eventId);
      const method = isRegistered ? "DELETE" : "POST";

      const response = await fetch("/api/events/register", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, eventId }),
      });

      if (response.ok) {
        if (isRegistered) {
          setRegisteredEvents(registeredEvents.filter(id => id !== eventId));
          setDbEvents(prev => prev.map(ev => ev.id === eventId ? { ...ev, registrationCount: Math.max(0, (ev.registrationCount || 0) - 1) } : ev));
          if (selectedEvent && selectedEvent.id === eventId) {
            setSelectedEvent(prev => ({ ...prev, registrationCount: Math.max(0, (prev.registrationCount || 0) - 1) }));
          }
        } else {
          setRegisteredEvents([...registeredEvents, eventId]);
          setDbEvents(prev => prev.map(ev => ev.id === eventId ? { ...ev, registrationCount: (ev.registrationCount || 0) + 1 } : ev));
          if (selectedEvent && selectedEvent.id === eventId) {
            setSelectedEvent(prev => ({ ...prev, registrationCount: (prev.registrationCount || 0) + 1 }));
          }
        }
      } else {
        const errorData = await response.json();
        alert(errorData.error || "Failed to modify registration.");
      }
    } catch (err) {
      console.error(err);
      alert("Network error. Please try again.");
    } finally {
      setRegLoading(false);
    }
  };

  // Filter logic
  const filteredEvents = dbEvents.filter((event) => {
    const matchesSearch = event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = activeCategory === "All" || event.category === activeCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="events-page-container container">
      {/* HEADER SEARCH BAR */}
      <div className="events-header">
        <h1 className="glitch-text" data-text="EVENTS GRID">EVENTS GRID</h1>
        <div className="search-filter-wrapper">
          {/* Search Input */}
          <div className="search-bar-container">
            <Search className="search-icon" size={20} />
            <input
              type="text"
              placeholder="Search event..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="cyber-input search-input"
            />
            {searchQuery && (
              <button className="clear-search" onClick={() => setSearchQuery("")}>
                <X size={16} />
              </button>
            )}
          </div>

          {/* Filter Tabs */}
          <div className="filter-tabs">
            {["All", "Technical", "Non-Technical"].map((cat) => (
              <button
                key={cat}
                className={`filter-tab ${activeCategory === cat ? "active" : ""}`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* EVENTS GRID */}
      {eventsLoading ? (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "120px 0", gap: "12px" }}>
          <div style={{
            width: "36px",
            height: "36px",
            border: "3px solid rgba(0, 243, 255, 0.1)",
            borderTop: "3px solid var(--neon-cyan)",
            borderRadius: "50%",
            animation: "spin 0.8s linear infinite"
          }}></div>
          <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", letterSpacing: "2px", fontWeight: "bold", textTransform: "uppercase" }}>LOADING...</span>
        </div>
      ) : filteredEvents.length > 0 ? (
        <div className="cyber-grid events-grid">
          {filteredEvents.map((event) => {
            const isRegistered = registeredEvents.includes(event.id);
            const isFull = event.maxParticipants > 0 && event.registrationCount >= event.maxParticipants;
            return (
              <div
                key={event.id}
                className="cyber-card event-card"
                style={{ "--accent-color": event.color }}
              >
                {/* 3 window dots like in the reference image */}
                <div className="window-dots">
                  <span className="dot dot-pink"></span>
                  <span className="dot dot-cyan"></span>
                  <span className="dot dot-purple"></span>
                </div>

                {/* Card Background Gradient */}
                <div className="card-bg-gradient" style={{ background: event.gradient }}></div>

                {/* Event Tag */}
                <div className="card-tag-wrapper">
                  <span className={`cyber-badge ${event.category === "Technical" ? "badge-tech" : "badge-nontech"}`}>
                    {event.category}
                  </span>
                  {isRegistered && (
                    <span className="cyber-badge badge-registered">
                      <Check size={10} /> Registered
                    </span>
                  )}
                  {isFull && (
                    <span className="cyber-badge badge-full" style={{ backgroundColor: "#ef4444", color: "#ffffff", border: "1px solid #ef4444", textShadow: "none" }}>
                      FULL
                    </span>
                  )}
                </div>

                {/* Core Title */}
                <div className="card-body">
                  <span className="card-prefix">MECHSHATRAZ HOST</span>
                  <h2 className="card-title">{event.title}</h2>
                  <p className="card-desc">{event.description}</p>
                </div>

                {/* Explore Trigger Button */}
                <div className="card-actions">
                  <button
                    onClick={() => setSelectedEvent(event)}
                    className="btn-cyber btn-explore"
                  >
                    Explore
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="cyber-card empty-state">
          <Terminal size={40} className="text-neon-pink" />
          <h3>NO SECURED ENTRY MATCHES YOUR SYSTEM QUERY</h3>
          <p>Try resetting filters or checking your spelling parameters.</p>
        </div>
      )}

      {/* DETAIL MODAL */}
      {selectedEvent && (() => {
        const isSelectedRegistered = registeredEvents.includes(selectedEvent.id);
        const isSelectedFull = selectedEvent.maxParticipants > 0 && (selectedEvent.registrationCount || 0) >= selectedEvent.maxParticipants;
        
        return (
          <div className="modal-backdrop" onClick={() => setSelectedEvent(null)}>
            <div className="cyber-card modal-container" onClick={(e) => e.stopPropagation()}>
            {/* Modal header with close button */}
            <div className="modal-header">
              <span className={`cyber-badge ${selectedEvent.category === "Technical" ? "badge-tech" : "badge-nontech"}`}>
                {selectedEvent.category}
              </span>
              <button className="modal-close" onClick={() => setSelectedEvent(null)}>
                <X size={20} />
              </button>
            </div>

            {/* Modal Title */}
            <h2 className="modal-title text-neon-pink" style={{ color: selectedEvent.color }}>
              {selectedEvent.title}
            </h2>
            <p className="modal-desc">{selectedEvent.description}</p>

            {/* Info details */}
            <div className="modal-info-grid">
              <div className="info-item">
                <Calendar className="info-icon text-neon-cyan" size={16} />
                <div>
                  <span className="info-label">TIME GRID:</span>
                  <span className="info-val">{selectedEvent.time}</span>
                </div>
              </div>
              <div className="info-item">
                <MapPin className="info-icon text-neon-purple" size={16} />
                <div>
                  <span className="info-label">SECTOR/VENUE:</span>
                  <span className="info-val">{selectedEvent.venue}</span>
                </div>
              </div>
              <div className="info-item">
                <Award className="info-icon text-neon-yellow" size={16} />
                <div>
                  <span className="info-label">PRIZE CORE:</span>
                  <span className="info-val text-neon-yellow">{selectedEvent.prizePool}</span>
                </div>
              </div>
              <div className="info-item">
                <Zap className="info-icon text-neon-cyan" size={16} style={{ color: "#00f3ff" }} />
                <div>
                  <span className="info-label">REGISTRATION:</span>
                  <span className="info-val text-neon-cyan" style={{ color: "#00f3ff", fontWeight: "bold" }}>FREE ENTRY</span>
                </div>
              </div>
              {selectedEvent.maxParticipants > 0 && (
                <div className="info-item">
                  <Users className="info-icon text-neon-cyan" size={16} />
                  <div>
                    <span className="info-label">SEATS AVAILABLE:</span>
                    <span className="info-val" style={{ color: isSelectedFull && !isSelectedRegistered ? "#ef4444" : "#00f3ff" }}>
                      {isSelectedFull ? "CLOSED (NO SEATS LEFT)" : `${selectedEvent.maxParticipants - (selectedEvent.registrationCount || 0)} SEATS REMAINING (Limit: ${selectedEvent.maxParticipants})`}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Rules Section */}
            <div className="rules-section">
              <h3>EVENT RULES & GUIDELINES</h3>
              <ul>
                {selectedEvent.rules.map((rule, idx) => (
                  <li key={idx}>{rule}</li>
                ))}
              </ul>
            </div>

            {/* Coordinators Contact */}
            <div className="coordinators-section">
              <h3>EVENT CO-ORDINATORS</h3>
              <div className="coordinators-list">
                {selectedEvent.coordinators.map((c, idx) => (
                  <div key={idx} className="coordinator-card">
                    <User size={14} className="text-neon-cyan" />
                    <span>{c.name}: <strong className="text-neon-pink">{c.phone}</strong></span>
                  </div>
                ))}
              </div>
            </div>

            {/* Registration Action */}
            <div className="modal-actions">
              {isRegistrationClosed ? (
                <button
                  disabled
                  className="btn-cyber btn-outline btn-large"
                  style={{ width: "100%", opacity: 0.6, cursor: "not-allowed" }}
                >
                  <span>Registration Closed</span>
                </button>
              ) : isSelectedFull && !isSelectedRegistered ? (
                <button
                  disabled
                  className="btn-cyber btn-outline btn-large"
                  style={{ width: "100%", opacity: 0.6, cursor: "not-allowed", border: "1px solid #ef4444", color: "#ef4444" }}
                >
                  <span>EVENT FULL (NO SEATS LEFT)</span>
                </button>
              ) : (
                <button
                  onClick={() => handleRegister(selectedEvent.id)}
                  disabled={regLoading}
                  className={`btn-cyber btn-large ${isSelectedRegistered ? "btn-outline" : "btn-pink"}`}
                  style={{ width: "100%" }}
                >
                  {regLoading ? (
                    <span>REGISTERING...</span>
                  ) : isSelectedRegistered ? (
                    <>
                      <Check size={18} />
                      <span>Cancel Registration</span>
                    </>
                  ) : (
                    <>
                      <Zap size={18} />
                      <span>{user ? "Register for Event" : "Login to Register"}</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
        );
      })()}

      {/* STYLES FOR EVENTS GRID PAGE */}
      <style jsx>{`
        .events-page-container {
          padding-top: 40px;
          padding-bottom: 80px;
        }
        
        /* HEADER */
        .events-header {
          display: flex;
          flex-direction: column;
          gap: 20px;
          margin-bottom: 40px;
        }
        .events-header h1 {
          font-size: 2.2rem;
          margin-bottom: 5px;
        }
        .search-filter-wrapper {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        
        /* SEARCH BAR */
        .search-bar-container {
          position: relative;
          width: 100%;
        }
        .search-icon {
          position: absolute;
          left: 16px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--text-muted);
        }
        .search-input {
          padding-left: 50px !important;
          padding-right: 40px !important;
          font-family: var(--font-display) !important;
          font-size: 0.9rem;
          letter-spacing: 0.05em;
        }
        .clear-search {
          position: absolute;
          right: 16px;
          top: 50%;
          transform: translateY(-50%);
          background: transparent;
          border: none;
          color: var(--text-muted);
          cursor: pointer;
        }
        .clear-search:hover {
          color: var(--neon-pink);
        }
        
        /* FILTER TABS */
        .filter-tabs {
          display: flex;
          gap: 10px;
          overflow-x: auto;
          padding-bottom: 5px;
        }
        .filter-tab {
          background: rgba(255, 255, 255, 0.85);
          border: 1px solid var(--border-glow-purple);
          color: var(--text-secondary);
          padding: 8px 24px;
          border-radius: 4px;
          cursor: pointer;
          font-family: var(--font-sub);
          font-size: 1.1rem;
          font-weight: 600;
          text-transform: uppercase;
          transition: all 0.2s ease;
        }
        .filter-tab:hover, .filter-tab.active {
          border-color: var(--neon-pink);
          color: #fff;
          background: var(--neon-pink);
        }
        .filter-tab.active {
          box-shadow: var(--shadow-neon-pink);
        }

        /* GRID CARDS */
        .event-card {
          min-height: 380px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          border-color: rgba(255, 255, 255, 0.08);
          background: var(--bg-card);
          padding: 30px;
        }
        .event-card:hover {
          border-color: var(--accent-color);
          box-shadow: 0 12px 40px 0 rgba(0, 0, 0, 0.4), 0 0 20px rgba(255, 255, 255, 0.05);
        }
        
        /* Reference dots */
        .window-dots {
          display: flex;
          gap: 6px;
          position: absolute;
          top: 15px;
          left: 15px;
        }
        .dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
        }
        .dot-pink { background: var(--neon-pink); }
        .dot-cyan { background: var(--neon-cyan); }
        .dot-purple { background: var(--neon-purple); }
        
        .card-bg-gradient {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          opacity: 0.12;
          pointer-events: none;
          z-index: 0;
          transition: all 0.3s ease;
        }
        .event-card:hover .card-bg-gradient {
          opacity: 0.25;
        }
        .card-tag-wrapper {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          z-index: 1;
        }
        .badge-registered {
          background: rgba(0, 243, 255, 0.15);
          color: var(--neon-cyan);
          border: 1px solid var(--neon-cyan);
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }
        .card-body {
          z-index: 1;
          margin-bottom: auto;
        }
        .card-prefix {
          font-family: var(--font-display);
          font-size: 0.65rem;
          color: var(--text-muted);
          letter-spacing: 0.15em;
          display: block;
          margin-bottom: 4px;
        }
        .card-title {
          font-size: 1.4rem;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 12px;
          letter-spacing: 0.02em;
        }
        .card-desc {
          font-size: 0.95rem;
          line-height: 1.5;
          color: var(--text-secondary);
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .card-actions {
          z-index: 1;
          margin-top: 24px;
        }
        .btn-explore {
          width: 100%;
          background: linear-gradient(90deg, var(--neon-pink), var(--neon-cyan));
          color: #fff;
          font-weight: 700;
        }
        .btn-explore:hover {
          box-shadow: var(--shadow-neon-pink);
        }

        /* EMPTY STATE */
        .empty-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 60px 40px;
          gap: 15px;
          max-width: 600px;
          margin: 0 auto;
        }
        .empty-state h3 {
          font-size: 1.2rem;
          color: var(--neon-pink);
        }
        .empty-state p {
          color: var(--text-secondary);
        }

        /* MODAL DIALOG */
        .modal-backdrop {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(15, 23, 42, 0.6);
          backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          z-index: 200;
          overflow-y: auto;
        }
        .modal-container {
          width: 100%;
          max-width: 650px;
          max-height: 90vh;
          overflow-y: auto;
          animation: scaleUp 0.3s cubic-bezier(0.25, 0.8, 0.25, 1) forwards;
          background: var(--bg-darker);
          border-color: var(--border-glow-purple);
          padding: 30px;
        }
        .modal-container::after {
          background: linear-gradient(90deg, var(--neon-pink), var(--neon-cyan));
        }
        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }
        .modal-close {
          background: transparent;
          border: none;
          color: var(--text-secondary);
          cursor: pointer;
          transition: color 0.2s;
        }
        .modal-close:hover {
          color: var(--neon-pink);
        }
        .modal-title {
          font-size: 1.8rem;
          margin-bottom: 15px;
        }
        .modal-desc {
          font-size: 1rem;
          line-height: 1.6;
          color: var(--text-secondary);
          margin-bottom: 24px;
        }
        .modal-info-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
          gap: 15px;
          background: rgba(15, 23, 42, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 6px;
          padding: 16px;
          margin-bottom: 24px;
        }
        .info-item {
          display: flex;
          align-items: flex-start;
          gap: 12px;
        }
        .info-icon {
          margin-top: 2px;
        }
        .info-label {
          display: block;
          font-family: var(--font-display);
          font-size: 0.65rem;
          color: var(--text-muted);
          letter-spacing: 0.05em;
        }
        .info-val {
          font-family: var(--font-sub);
          font-size: 0.95rem;
          font-weight: 600;
          color: var(--text-primary);
          display: block;
          margin-top: 2px;
        }
        
        .rules-section {
          margin-bottom: 24px;
        }
        .rules-section h3, .coordinators-section h3 {
          font-family: var(--font-display);
          font-size: 0.85rem;
          letter-spacing: 0.1em;
          color: var(--text-secondary);
          margin-bottom: 12px;
          border-left: 2px solid var(--neon-pink);
          padding-left: 10px;
        }
        .rules-section ul {
          list-style: square inside;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .rules-section li {
          font-size: 0.95rem;
          line-height: 1.4;
          color: var(--text-secondary);
        }
        
        .coordinators-section {
          margin-bottom: 30px;
        }
        .coordinators-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .coordinator-card {
          display: flex;
          align-items: center;
          gap: 10px;
          background: rgba(255, 255, 255, 0.01);
          padding: 8px 12px;
          border-radius: 4px;
          font-size: 0.95rem;
          color: var(--text-secondary);
        }
        
        @keyframes scaleUp {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }

        @media (min-width: 768px) {
          .search-filter-wrapper {
            flex-direction: row;
          }
          .search-bar-container {
            flex-grow: 1;
          }
        }
      `}</style>
    </div>
  );
}

export default function Events() {
  return (
    <Suspense fallback={
      <div className="container" style={{ padding: "100px 0", textAlign: "center" }}>
        <h2 className="text-neon-pink">DECRYPTING EVENTS MODULE...</h2>
      </div>
    }>
      <EventsContent />
    </Suspense>
  );
}
