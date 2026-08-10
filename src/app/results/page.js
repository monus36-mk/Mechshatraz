"use client";

import { useState, useEffect } from "react";
import { Trophy, ShieldAlert, Award, Star, Terminal } from "lucide-react";

export default function Results() {
  const [resultsList, setResultsList] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [resultsRes, eventsRes] = await Promise.all([
          fetch("/api/admin/results"),
          fetch("/api/events")
        ]);

        if (resultsRes.ok) {
          const data = await resultsRes.json();
          setResultsList(data.results || []);
        }

        if (eventsRes.ok) {
          const data = await eventsRes.json();
          setEvents(data.events || []);
        }
      } catch (err) {
        console.error("Failed to fetch results or events:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="container" style={{ padding: "100px 0", textAlign: "center" }}>
        <h2 className="text-neon-pink">DECRYPTING SYMPOSIUM SCOREBOARD...</h2>
      </div>
    );
  }

  // Helper to find results for a specific event
  const getEventResults = (eventId) => {
    return resultsList.find(r => r.eventId === eventId) || null;
  };

  return (
    <div className="results-page container">
      <div className="results-header">
        <h1 className="glitch-text" data-text="HALL OF FAME">HALL OF FAME</h1>
        <p className="subtitle">Official standings and winners list for MECHSHATRAZ '26 events.</p>
      </div>

      <div className="results-grid">
        {events.map((event) => {
          const eventResults = getEventResults(event.id);
          const hasWinners = eventResults && (eventResults.winner1st || eventResults.winner2nd || eventResults.winner3rd);

          return (
            <div key={event.id} className="cyber-card results-card" style={{ "--event-color": event.color }}>
              {/* Event Name */}
              <div className="card-event-header">
                <span className={`cyber-badge ${event.category === "Technical" ? "badge-tech" : "badge-nontech"}`}>
                  {event.category}
                </span>
                <h3 className="event-title">{event.title}</h3>
              </div>

              {/* Winners structure */}
              {hasWinners ? (
                <div className="winners-list">
                  {/* 1st Place */}
                  {eventResults.winner1st && (
                    <div className="winner-row gold">
                      <div className="trophy-wrapper">
                        <Trophy size={18} className="trophy-gold" />
                      </div>
                      <div className="winner-details">
                        <span className="position-label">1ST PLACE</span>
                        <span className="winner-name">{eventResults.winner1st}</span>
                      </div>
                      <Award size={18} className="trophy-gold award-dec" />
                    </div>
                  )}

                  {/* 2nd Place */}
                  {eventResults.winner2nd && (
                    <div className="winner-row silver">
                      <div className="trophy-wrapper">
                        <Trophy size={18} className="trophy-silver" />
                      </div>
                      <div className="winner-details">
                        <span className="position-label">2ND PLACE</span>
                        <span className="winner-name">{eventResults.winner2nd}</span>
                      </div>
                    </div>
                  )}

                  {/* 3rd Place */}
                  {eventResults.winner3rd && (
                    <div className="winner-row bronze">
                      <div className="trophy-wrapper">
                        <Trophy size={18} className="trophy-bronze" />
                      </div>
                      <div className="winner-details">
                        <span className="position-label">3RD PLACE</span>
                        <span className="winner-name">{eventResults.winner3rd}</span>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="pending-results">
                  <div className="pulse-wrapper">
                    <span className="pulse-indicator pulse-pink"></span>
                    <Terminal size={16} className="text-neon-pink" />
                  </div>
                  <span className="pending-label">TRANSMISSION PENDING</span>
                  <span className="pending-sub">Result computation in progress by board judges.</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <style jsx>{`
        .results-page {
          padding-top: 40px;
          padding-bottom: 80px;
        }
        .results-header {
          text-align: center;
          margin-bottom: 50px;
        }
        .results-header h1 {
          font-size: 2.2rem;
          margin-bottom: 8px;
        }
        .subtitle {
          color: var(--text-secondary);
          font-size: 1.05rem;
        }

        .results-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
          gap: 30px;
        }
        
        .results-card {
          background: rgba(10, 16, 27, 0.6);
          border-color: rgba(255, 255, 255, 0.05);
          padding: 24px;
          display: flex;
          flex-direction: column;
          min-height: 260px;
          justify-content: flex-start;
        }
        .results-card:hover {
          border-color: var(--event-color);
          box-shadow: 0 8px 30px rgba(0, 0, 0, 0.5), 0 0 10px rgba(255, 255, 255, 0.02);
        }
        .results-card::after {
          background: linear-gradient(90deg, var(--neon-purple), var(--event-color));
        }

        .card-event-header {
          display: flex;
          flex-direction: column;
          gap: 10px;
          border-bottom: 1px dashed var(--border-glow-purple);
          padding-bottom: 14px;
          margin-bottom: 16px;
        }
        .event-title {
          font-size: 1.25rem;
          color: var(--text-primary);
          letter-spacing: 0.02em;
        }

        /* WINNERS LIST */
        .winners-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .winner-row {
          display: flex;
          align-items: center;
          gap: 16px;
          background: rgba(255, 255, 255, 0.01);
          border: 1px solid rgba(255, 255, 255, 0.03);
          border-radius: 6px;
          padding: 10px 16px;
          position: relative;
        }
        .winner-row.gold {
          background: rgba(255, 215, 0, 0.03);
          border-color: rgba(255, 215, 0, 0.15);
        }
        .winner-row.silver {
          background: rgba(192, 192, 192, 0.02);
          border-color: rgba(192, 192, 192, 0.1);
        }
        .winner-row.bronze {
          background: rgba(205, 127, 50, 0.02);
          border-color: rgba(205, 127, 50, 0.1);
        }
        
        .trophy-wrapper {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(255, 255, 255, 0.03);
        }
        .gold .trophy-wrapper {
          background: rgba(255, 215, 0, 0.1);
        }
        .silver .trophy-wrapper {
          background: rgba(192, 192, 192, 0.1);
        }
        .bronze .trophy-wrapper {
          background: rgba(205, 127, 50, 0.1);
        }

        .trophy-gold { color: var(--neon-yellow); filter: drop-shadow(0 0 4px var(--neon-yellow)); }
        .trophy-silver { color: #d1d5db; filter: drop-shadow(0 0 4px rgba(209, 213, 219, 0.5)); }
        .trophy-bronze { color: #cd7f32; filter: drop-shadow(0 0 4px rgba(205, 127, 50, 0.5)); }

        .winner-details {
          display: flex;
          flex-direction: column;
        }
        .position-label {
          font-family: var(--font-display);
          font-size: 0.6rem;
          color: var(--text-muted);
          letter-spacing: 0.05em;
        }
        .gold .position-label { color: var(--neon-yellow); }
        .winner-name {
          font-family: var(--font-sub);
          font-size: 1.05rem;
          font-weight: 700;
          color: var(--text-primary);
          margin-top: 2px;
        }
        .award-dec {
          position: absolute;
          right: 16px;
          opacity: 0.15;
        }

        /* PENDING STATE */
        .pending-results {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          margin-top: auto;
          margin-bottom: auto;
          gap: 10px;
          background: rgba(255, 255, 255, 0.01);
          border: 1px dashed rgba(255, 255, 255, 0.03);
          border-radius: 8px;
          padding: 24px;
        }
        .pulse-wrapper {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .pending-label {
          font-family: var(--font-display);
          font-size: 0.75rem;
          letter-spacing: 0.1em;
          color: var(--neon-pink);
          font-weight: 700;
        }
        .pending-sub {
          font-size: 0.85rem;
          color: var(--text-secondary);
          max-width: 250px;
          line-height: 1.4;
        }
      `}</style>
    </div>
  );
}
