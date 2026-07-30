"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { events } from "@/lib/eventsData";
import { Terminal, Users, Award, Download, Check, Save, ShieldAlert } from "lucide-react";

export default function AdminDashboard() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("registrations");

  // Registrations state
  const [registrations, setRegistrations] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState(events[0].id);
  const [registeredUsers, setRegisteredUsers] = useState([]);

  // Winners declarations state
  const [winnerEventId, setWinnerEventId] = useState(events[0].id);
  const [winner1st, setWinner1st] = useState("");
  const [winner2nd, setWinner2nd] = useState("");
  const [winner3rd, setWinner3rd] = useState("");
  const [results, setResults] = useState([]);
  
  const [updating, setUpdating] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  // Authenticate Admin
  useEffect(() => {
    const checkAdmin = async () => {
      const stored = localStorage.getItem("voltx_user");
      if (!stored) {
        router.push("/login?redirect=/admin");
        return;
      }

      try {
        const parsed = JSON.parse(stored);
        if (parsed.role !== "admin") {
          router.push("/dashboard");
          return;
        }
        setUser(parsed);

        // Fetch all registrations and results
        const [regRes, resultsRes] = await Promise.all([
          fetch("/api/admin/registrations"),
          fetch("/api/admin/results")
        ]);

        if (regRes.ok) {
          const data = await regRes.json();
          setRegistrations(data.registrations || []);
        }

        if (resultsRes.ok) {
          const data = await resultsRes.json();
          setResults(data.results || []);
        }

      } catch (err) {
        console.error("Admin verification failed:", err);
      } finally {
        setLoading(false);
      }
    };

    checkAdmin();
  }, [router]);

  // Sync registered users for selected event
  useEffect(() => {
    if (loading) return;

    // Filter registrations matching selectedEventId
    const matchingRegs = registrations.filter(r => r.eventId === selectedEventId);
    setRegisteredUsers(matchingRegs.map(r => r.user).filter(Boolean));
  }, [selectedEventId, registrations, loading]);

  // Sync winner input fields when selected winner event changes
  useEffect(() => {
    const existingResult = results.find(r => r.eventId === winnerEventId);
    if (existingResult) {
      setWinner1st(existingResult.winner1st || "");
      setWinner2nd(existingResult.winner2nd || "");
      setWinner3rd(existingResult.winner3rd || "");
    } else {
      setWinner1st("");
      setWinner2nd("");
      setWinner3rd("");
    }
  }, [winnerEventId, results]);

  const handleUpdateWinners = async (e) => {
    e.preventDefault();
    setUpdating(true);
    setStatusMessage("");

    try {
      const res = await fetch("/api/admin/results", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId: winnerEventId,
          winner1st,
          winner2nd,
          winner3rd
        })
      });

      if (res.ok) {
        const data = await res.json();
        
        // Update local results state
        const index = results.findIndex(r => r.eventId === winnerEventId);
        const updatedResult = data.result;
        if (index !== -1) {
          const newResults = [...results];
          newResults[index] = updatedResult;
          setResults(newResults);
        } else {
          setResults([...results, updatedResult]);
        }

        setStatusMessage("WINNER DATABASES UPDATED SUCCESSFULLY!");
        setTimeout(() => setStatusMessage(""), 4000);
      } else {
        setStatusMessage("ERROR: Unable to write to database nodes.");
      }
    } catch (err) {
      setStatusMessage("SYSTEM FAULT: Network write failure.");
    } finally {
      setUpdating(false);
    }
  };

  // Export registrations as CSV file
  const exportToCSV = () => {
    if (registeredUsers.length === 0) return;

    const eventTitle = events.find(e => e.id === selectedEventId)?.title || selectedEventId;
    
    // CSV Header
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Serial No,Name,Email,College,Phone Number,Registration ID\r\n";

    // Row Entries
    registeredUsers.forEach((user, index) => {
      const row = [
        index + 1,
        `"${user.name}"`,
        `"${user.email}"`,
        `"${user.college}"`,
        `"${user.phone}"`,
        `"${user.id}"`
      ].join(",");
      csvContent += row + "\r\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `voltx_registrations_${selectedEventId}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: "100px 0", textAlign: "center" }}>
        <h2 className="text-neon-cyan">LOADING ROOT CONTROL NODE...</h2>
      </div>
    );
  }

  const selectedEventDetails = events.find(e => e.id === selectedEventId);

  return (
    <div className="admin-page container">
      <div className="admin-header">
        <div className="admin-badge-wrapper">
          <Terminal size={14} className="text-neon-cyan" />
          <span>VOLTX_ROOT_USER: {user?.name.toUpperCase()}</span>
          <span className="pulse-indicator pulse-cyan"></span>
        </div>
        <h1 className="glitch-text" data-text="ADMIN TERMINAL">ADMIN TERMINAL</h1>
      </div>

      {/* TABS BAR */}
      <div className="admin-tabs">
        <button 
          className={`admin-tab ${activeTab === "registrations" ? "active" : ""}`}
          onClick={() => setActiveTab("registrations")}
        >
          <Users size={16} />
          <span>PARTICIPANT REGISTRY</span>
        </button>
        <button 
          className={`admin-tab ${activeTab === "winners" ? "active" : ""}`}
          onClick={() => setActiveTab("winners")}
        >
          <Award size={16} />
          <span>DECLARE WINNERS</span>
        </button>
      </div>

      {/* TAB CONTENT: REGISTRATIONS */}
      {activeTab === "registrations" && (
        <div className="tab-content">
          <div className="cyber-card control-card">
            <div className="selector-bar">
              <div className="select-wrapper">
                <label className="cyber-label">Select Event Database:</label>
                <select 
                  value={selectedEventId}
                  onChange={(e) => setSelectedEventId(e.target.value)}
                  className="cyber-select"
                >
                  {events.map((e) => (
                    <option key={e.id} value={e.id}>{e.title}</option>
                  ))}
                </select>
              </div>

              {registeredUsers.length > 0 && (
                <button onClick={exportToCSV} className="btn-cyber btn-cyan export-btn">
                  <Download size={16} />
                  <span>Export CSV</span>
                </button>
              )}
            </div>

            {/* Quick stats grid */}
            <div className="quick-stats">
              <div className="stat-pill">
                <span className="lbl">TOTAL ENTRIES:</span>
                <span className="val text-neon-cyan">{registeredUsers.length}</span>
              </div>
              <div className="stat-pill">
                <span className="lbl">CATEGORY:</span>
                <span className="val">{selectedEventDetails?.category}</span>
              </div>
              <div className="stat-pill">
                <span className="lbl">VENUE:</span>
                <span className="val">{selectedEventDetails?.venue}</span>
              </div>
            </div>

            {/* Registrants Table */}
            {registeredUsers.length > 0 ? (
              <div className="table-wrapper">
                <table className="cyber-table">
                  <thead>
                    <tr>
                      <th>S.NO</th>
                      <th>PARTICIPANT NAME</th>
                      <th>SECURE EMAIL</th>
                      <th>COLLEGE NODE</th>
                      <th>PHONE FREQUENCY</th>
                    </tr>
                  </thead>
                  <tbody>
                    {registeredUsers.map((pUser, index) => (
                      <tr key={pUser.id}>
                        <td>{index + 1}</td>
                        <td className="text-neon-pink">{pUser.name}</td>
                        <td>{pUser.email}</td>
                        <td>{pUser.college}</td>
                        <td>{pUser.phone}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="empty-table-state">
                <ShieldAlert size={36} className="text-neon-pink" style={{ opacity: 0.5 }} />
                <h3>NO PARTICIPANT LOGS REGISTERED IN THIS SECTOR</h3>
                <p>Verify event listings or encourage student sign-ups.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB CONTENT: WINNERS DECLARATIONS */}
      {activeTab === "winners" && (
        <div className="tab-content">
          <div className="cyber-card control-card max-width-600">
            <h2 className="card-title text-neon-pink">Declare Event Standings</h2>
            <p className="card-subtitle">Assign winners. Changes populate on the public scoreboard instantly.</p>

            {statusMessage && (
              <div className="status-notice">
                <Check size={16} className="text-neon-cyan" />
                <span>{statusMessage}</span>
              </div>
            )}

            <form onSubmit={handleUpdateWinners} className="winners-form">
              <div className="form-group">
                <label className="cyber-label">SELECT SYMPOSIUM EVENT</label>
                <select 
                  value={winnerEventId}
                  onChange={(e) => setWinnerEventId(e.target.value)}
                  className="cyber-select"
                >
                  {events.map((e) => (
                    <option key={e.id} value={e.id}>{e.title}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="cyber-label">1ST PLACE (GOLD) WINNER</label>
                <input 
                  type="text"
                  placeholder="Enter Name (e.g. John Doe, NIT)"
                  value={winner1st}
                  onChange={(e) => setWinner1st(e.target.value)}
                  className="cyber-input"
                />
              </div>

              <div className="form-group">
                <label className="cyber-label">2ND PLACE (SILVER) WINNER</label>
                <input 
                  type="text"
                  placeholder="Enter Name (e.g. Jane Smith, IIT)"
                  value={winner2nd}
                  onChange={(e) => setWinner2nd(e.target.value)}
                  className="cyber-input"
                />
              </div>

              <div className="form-group">
                <label className="cyber-label">3RD PLACE (BRONZE) WINNER</label>
                <input 
                  type="text"
                  placeholder="Enter Name (e.g. Robert Down, VIT)"
                  value={winner3rd}
                  onChange={(e) => setWinner3rd(e.target.value)}
                  className="cyber-input"
                />
              </div>

              <button 
                type="submit" 
                disabled={updating}
                className="btn-cyber btn-pink save-btn"
              >
                <Save size={18} />
                <span>{updating ? "WRITING TO DATABASE..." : "SAVE STANDINGS"}</span>
              </button>
            </form>
          </div>
        </div>
      )}

      <style jsx>{`
        .admin-page {
          padding-top: 40px;
          padding-bottom: 80px;
        }
        .admin-header {
          margin-bottom: 40px;
        }
        .admin-badge-wrapper {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          background: rgba(0, 243, 255, 0.08);
          border: 1px solid rgba(0, 243, 255, 0.2);
          padding: 6px 14px;
          border-radius: 50px;
          font-family: var(--font-display);
          font-size: 0.7rem;
          margin-bottom: 16px;
        }
        .admin-header h1 {
          font-size: 2.2rem;
        }
        
        .admin-tabs {
          display: flex;
          gap: 15px;
          margin-bottom: 30px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
          padding-bottom: 10px;
        }
        .admin-tab {
          display: flex;
          align-items: center;
          gap: 10px;
          background: transparent;
          border: none;
          color: var(--text-muted);
          font-family: var(--font-sub);
          font-size: 1.15rem;
          font-weight: 700;
          text-transform: uppercase;
          cursor: pointer;
          padding: 10px 16px;
          transition: all 0.2s;
          border-radius: 4px;
        }
        .admin-tab:hover, .admin-tab.active {
          color: #fff;
        }
        .admin-tab.active {
          background: rgba(255, 255, 255, 0.03);
          color: var(--neon-cyan);
          border-bottom: 2px solid var(--neon-cyan);
          border-radius: 4px 4px 0 0;
        }
        
        .control-card {
          background: rgba(18, 7, 43, 0.4);
          padding: 30px;
        }
        .control-card::after {
          background: linear-gradient(90deg, var(--neon-cyan), var(--neon-pink));
        }
        .max-width-600 {
          max-width: 600px;
          margin: 0 auto;
        }

        .selector-bar {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 20px;
          flex-wrap: wrap;
          margin-bottom: 24px;
        }
        .select-wrapper {
          flex-grow: 1;
          max-width: 400px;
        }
        .export-btn {
          height: 48px;
          padding: 0 24px;
        }

        .quick-stats {
          display: flex;
          gap: 15px;
          flex-wrap: wrap;
          margin-bottom: 30px;
        }
        .stat-pill {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.05);
          padding: 8px 16px;
          border-radius: 4px;
          font-size: 0.9rem;
          display: flex;
          gap: 8px;
        }
        .stat-pill .lbl {
          font-family: var(--font-display);
          font-size: 0.7rem;
          color: var(--text-muted);
        }
        .stat-pill .val {
          font-family: var(--font-sans);
          font-weight: 600;
          color: #fff;
        }

        /* TABLE */
        .table-wrapper {
          overflow-x: auto;
          background: rgba(5, 2, 12, 0.4);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 8px;
        }
        .cyber-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
          font-family: var(--font-sans);
          font-size: 0.95rem;
        }
        .cyber-table th {
          background: rgba(255, 255, 255, 0.03);
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          font-family: var(--font-display);
          font-size: 0.75rem;
          color: var(--text-muted);
          padding: 16px;
          letter-spacing: 0.05em;
        }
        .cyber-table td {
          padding: 16px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.03);
          color: var(--text-secondary);
        }
        .cyber-table tr:hover td {
          background: rgba(255, 255, 255, 0.01);
          color: #fff;
        }

        .empty-table-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 50px 20px;
          text-align: center;
          gap: 15px;
        }
        .empty-table-state h3 {
          font-size: 1.1rem;
          color: var(--neon-pink);
        }
        .empty-table-state p {
          color: var(--text-muted);
        }

        /* DECLARE WINNERS FORM */
        .card-title {
          font-size: 1.5rem;
          margin-bottom: 8px;
        }
        .card-subtitle {
          font-size: 0.95rem;
          color: var(--text-secondary);
          margin-bottom: 30px;
        }
        .status-notice {
          display: flex;
          align-items: center;
          gap: 10px;
          background: rgba(0, 243, 255, 0.08);
          border: 1px solid var(--neon-cyan);
          color: #fff;
          padding: 12px 16px;
          border-radius: 4px;
          font-size: 0.9rem;
          margin-bottom: 24px;
          font-family: var(--font-display);
          font-size: 0.75rem;
          letter-spacing: 0.05em;
        }
        .winners-form {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        .winners-form .form-group {
          display: flex;
          flex-direction: column;
        }
        .save-btn {
          width: 100%;
          padding: 14px;
          margin-top: 10px;
        }
      `}</style>
    </div>
  );
}
