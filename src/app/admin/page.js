"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Terminal, Users, Award, Download, Check, Save, ShieldAlert, Edit, X, Trash2, QrCode, RotateCw } from "lucide-react";

export default function AdminDashboard() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("registrations");

  // Dynamic events state
  const [events, setEvents] = useState([]);

  // Registrations state
  const [registrations, setRegistrations] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState("");
  const [registeredUsers, setRegisteredUsers] = useState([]);
  const [viewingUser, setViewingUser] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [attendanceFilter, setAttendanceFilter] = useState("gate"); // "gate", "all-events", or <eventId>

  // Winners declarations state
  const [winnerEventId, setWinnerEventId] = useState("");
  const [winner1st, setWinner1st] = useState("");
  const [winner2nd, setWinner2nd] = useState("");
  const [winner3rd, setWinner3rd] = useState("");
  const [results, setResults] = useState([]);

  const [updating, setUpdating] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  // Manage Events Edit state
  const [editEventId, setEditEventId] = useState("");
  const [editVenue, setEditVenue] = useState("");
  const [editTime, setEditTime] = useState("");
  const [editPrizePool, setEditPrizePool] = useState("");
  const [editRules, setEditRules] = useState("");
  const [editCoord1Name, setEditCoord1Name] = useState("");
  const [editCoord1Phone, setEditCoord1Phone] = useState("");
  const [editCoord2Name, setEditCoord2Name] = useState("");
  const [editCoord2Phone, setEditCoord2Phone] = useState("");
  const [editMaxParticipants, setEditMaxParticipants] = useState("0");
  const [editTitle, setEditTitle] = useState("");

  // Entry Scan state
  const [scanMode, setScanMode] = useState("gate"); // "gate" or "event"
  const [scanEventId, setScanEventId] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [scannerActive, setScannerActive] = useState(false);
  const [scannedUser, setScannedUser] = useState(null);
  const [scannedRegs, setScannedRegs] = useState([]);
  const [scanError, setScanError] = useState("");
  const [scanSuccessMsg, setScanSuccessMsg] = useState("");
  const [verifyingScan, setVerifyingScan] = useState(false);
  const [submittingCheckIn, setSubmittingCheckIn] = useState(false);

  // Sync edit form fields when selecting a different event to edit
  const handleSelectEditEvent = (eventId, currentEvents = events) => {
    setEditEventId(eventId);
    const ev = currentEvents.find(e => e.id === eventId);
    if (ev) {
      setEditTitle(ev.title || "");
      setEditVenue(ev.venue || "");
      setEditTime(ev.time || "");
      setEditPrizePool(ev.prizePool || "");
      setEditRules(ev.rules ? ev.rules.join("\n") : "");

      setEditCoord1Name(ev.coordinators?.[0]?.name || "");
      setEditCoord1Phone(ev.coordinators?.[0]?.phone || "");
      setEditCoord2Name(ev.coordinators?.[1]?.name || "");
      setEditCoord2Phone(ev.coordinators?.[1]?.phone || "");
      setEditMaxParticipants(ev.maxParticipants !== undefined ? String(ev.maxParticipants) : "0");
    }
  };

  const fetchAdminData = async (silent = false) => {
    if (!silent) setUpdating(true);
    try {
      const [regRes, resultsRes, eventsRes] = await Promise.all([
        fetch("/api/admin/registrations?t=" + Date.now()),
        fetch("/api/admin/results?t=" + Date.now()),
        fetch("/api/events?t=" + Date.now())
      ]);

      let fetchedEvents = [];
      if (eventsRes.ok) {
        const data = await eventsRes.json();
        fetchedEvents = data.events || [];
        setEvents(fetchedEvents);
      }

      if (regRes.ok) {
        const data = await regRes.json();
        setRegistrations(data.registrations || []);
        setUsersList(data.users || []);
      }

      if (resultsRes.ok) {
        const data = await resultsRes.json();
        setResults(data.results || []);
      }

      return fetchedEvents;
    } catch (err) {
      console.error("Fetch admin data error:", err);
    } finally {
      if (!silent) setUpdating(false);
    }
  };

  // Authenticate Admin and Fetch Data
  useEffect(() => {
    const checkAdmin = async () => {
      const stored = sessionStorage.getItem("eclat_user");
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

        const fetchedEvents = await fetchAdminData(true);

        // Initialize selected IDs after events are loaded
        if (fetchedEvents && fetchedEvents.length > 0) {
          setSelectedEventId("all");
          setWinnerEventId(fetchedEvents[0].id);
          setScanEventId(fetchedEvents[0].id);
          handleSelectEditEvent(fetchedEvents[0].id, fetchedEvents);
        }

      } catch (err) {
        console.error("Admin verification failed:", err);
      } finally {
        setLoading(false);
      }
    };

    checkAdmin();
  }, [router]);

  // Dynamic refresh when changing tabs to prevent caching and keep synced
  useEffect(() => {
    if (loading) return;
    if (activeTab === "registrations" || activeTab === "attendance" || activeTab === "scan") {
      fetchAdminData(true);
    }
  }, [activeTab]);

  // Sync registered users for selected event
  useEffect(() => {
    if (loading) return;

    if (selectedEventId === "all") {
      // Group registrations by userId to show unique users
      const grouped = {};
      registrations.forEach(r => {
        if (!r.user) return;
        const uId = r.userId;
        const matchedEvent = events.find(e => e.id === r.eventId);
        const eventTitle = matchedEvent ? matchedEvent.title : r.eventId;

        if (!grouped[uId]) {
          grouped[uId] = {
            ...r.user,
            registeredEvents: [{ eventId: r.eventId, title: eventTitle, attended: r.attended, attendedAt: r.attendedAt, regId: r.id }]
          };
        } else {
          grouped[uId].registeredEvents.push({ eventId: r.eventId, title: eventTitle, attended: r.attended, attendedAt: r.attendedAt, regId: r.id });
        }
      });

      setRegisteredUsers(Object.values(grouped));
    } else {
      const matchingRegs = registrations.filter(r => r.eventId === selectedEventId);
      setRegisteredUsers(matchingRegs.map(r => r.user).filter(Boolean));
    }
  }, [selectedEventId, registrations, events, loading]);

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

  const handleDeleteParticipant = async (userId, eventId) => {
    if (!confirm("Are you sure you want to delete this participant's event registration?")) {
      return;
    }

    try {
      const targetEventId = eventId || selectedEventId;
      const res = await fetch(`/api/admin/registrations`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, eventId: targetEventId })
      });

      if (res.ok) {
        // Refresh local registrations state
        setRegistrations(prev => prev.filter(r => !(r.userId === userId && r.eventId === targetEventId)));
      } else {
        alert("Failed to delete participant registration.");
      }
    } catch (err) {
      console.error("Error deleting registration:", err);
      alert("An error occurred while deleting registration.");
    }
  };

  const handleVerifyScanResult = async (scannedId) => {
    if (!scannedId) return;
    setVerifyingScan(true);
    setScanError("");
    setScanSuccessMsg("");
    setScannedUser(null);
    setScannedRegs([]);

    try {
      const res = await fetch(`/api/admin/checkin?userId=${encodeURIComponent(scannedId)}`);
      const data = await res.json();

      if (res.ok) {
        setScannedUser(data.user);
        setScannedRegs(data.registrations || []);

        // Custom validations based on mode
        if (scanMode === "gate") {
          if (data.user.gateCheckedIn) {
            setScanError(`ATTENTION: This ticket was already checked in at the gate on ${new Date(data.user.checkedInAt).toLocaleString()}`);
          }
        } else {
          // Event Mode: check if registered
          const isRegistered = (data.registrations || []).some(r => r.eventId === scanEventId);
          if (!isRegistered) {
            setScanError("ACCESS DENIED: Participant is NOT registered for this specific event.");
          } else {
            const eventReg = (data.registrations || []).find(r => r.eventId === scanEventId);
            if (eventReg?.attended) {
              setScanError(`ATTENTION: Attendance was already recorded for this event on ${new Date(eventReg.attendedAt).toLocaleString()}`);
            }
          }
        }
      } else {
        setScanError(data.error || "Verification failed. Invalid Ticket ID.");
      }
    } catch (err) {
      console.error("Scan verification error:", err);
      setScanError("Network failure. Unable to verify ticket.");
    } finally {
      setVerifyingScan(false);
    }
  };

  const handleConfirmCheckIn = async () => {
    if (!scannedUser) return;
    setSubmittingCheckIn(true);
    setScanError("");
    setScanSuccessMsg("");

    try {
      const res = await fetch("/api/admin/checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: scannedUser.id,
          eventId: scanMode === "event" ? scanEventId : undefined
        })
      });
      const data = await res.json();

      if (res.ok) {
        if (scanMode === "gate") {
          setScanSuccessMsg(`GATE CHECK-IN CONFIRMED FOR ${scannedUser.name.toUpperCase()}!`);
          setScannedUser(prev => ({ ...prev, gateCheckedIn: true, checkedInAt: data.checkedInAt }));
        } else {
          setScanSuccessMsg(`EVENT ATTENDANCE RECORDED FOR ${scannedUser.name.toUpperCase()}!`);
          setScannedRegs(prev => prev.map(r => r.eventId === scanEventId ? { ...r, attended: true, attendedAt: data.attendedAt } : r));
        }
      } else {
        setScanError(data.error || "Failed to commit check-in status.");
      }
    } catch (err) {
      console.error("Confirm check-in error:", err);
      setScanError("Failed to save check-in. Network error.");
    } finally {
      setSubmittingCheckIn(false);
    }
  };

  // Scanner dynamic loader
  useEffect(() => {
    if (activeTab !== "scan" || !scannerActive) return;

    let scanner = null;

    import("html5-qrcode")
      .then(({ Html5QrcodeScanner }) => {
        scanner = new Html5QrcodeScanner(
          "reader",
          {
            fps: 10,
            qrbox: { width: 250, height: 250 },
            aspectRatio: 1.0,
            videoConstraints: {
              facingMode: "environment"
            }
          },
          false
        );

        scanner.render(
          (decodedText) => {
            handleVerifyScanResult(decodedText);
            setScannerActive(false);
          },
          (error) => {
            // silent catch scanning loops
          }
        );
      })
      .catch(err => {
        console.error("Failed to load html5-qrcode dynamically:", err);
        setScanError("Failed to initialize camera scanner.");
      });

    return () => {
      if (scanner) {
        scanner.clear().catch(err => console.error("Scanner clean error:", err));
      }
    };
  }, [activeTab, scannerActive, scanMode, scanEventId]);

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

  const handleSaveEventDetails = async (e) => {
    e.preventDefault();
    setUpdating(true);
    setStatusMessage("");

    const currentEvent = events.find(ev => ev.id === editEventId);
    if (!currentEvent) {
      setStatusMessage("ERROR: Event not found.");
      setUpdating(false);
      return;
    }

    const updatedEvent = {
      ...currentEvent,
      title: editTitle,
      venue: editVenue,
      time: editTime,
      prizePool: editPrizePool,
      maxParticipants: parseInt(editMaxParticipants || "0", 10),
      rules: editRules.split("\n").map(r => r.trim()).filter(Boolean),
      coordinators: [
        { name: editCoord1Name, phone: editCoord1Phone },
        { name: editCoord2Name, phone: editCoord2Phone }
      ].filter(c => c.name || c.phone)
    };

    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event: updatedEvent })
      });

      if (res.ok) {
        const data = await res.json();
        setEvents(events.map(ev => ev.id === editEventId ? data.event : ev));
        setStatusMessage("EVENT DETAILS UPDATED SUCCESSFULLY!");
        setTimeout(() => setStatusMessage(""), 4000);
      } else {
        setStatusMessage("ERROR: Unable to update event in database.");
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

    const isAll = selectedEventId === "all";

    // CSV Header
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += isAll
      ? "Serial No,Name,Email,College,Phone Number,Event Registered,Registration ID\r\n"
      : "Serial No,Name,Email,College,Phone Number,Registration ID\r\n";

    // Row Entries
    registeredUsers.forEach((user, index) => {
      const row = isAll
        ? [
          index + 1,
          `"${user.name}"`,
          `"${user.email}"`,
          `"${user.college}"`,
          `"${user.phone}"`,
          `"${user.eventName}"`,
          `"${user.id}"`
        ].join(",")
        : [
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
    link.setAttribute("download", `mech_registrations_${selectedEventId}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportAttendanceToCSV = () => {
    let listToExport = [];
    let headers = "";

    if (attendanceFilter === "gate") {
      headers = "Serial No,Name,Email,College,Phone Number,Gate Check-In Time\r\n";
      listToExport = usersList
        .filter(u => u.gateCheckedIn)
        .map((u, idx) => [
          idx + 1,
          `"${u.name}"`,
          `"${u.email}"`,
          `"${u.college}"`,
          `"${u.phone}"`,
          `"${u.checkedInAt ? new Date(u.checkedInAt).toLocaleString() : "Yes"}"`
        ]);
    } else if (attendanceFilter === "all-events") {
      headers = "Serial No,Name,Email,College,Phone Number,Attended Events (Event: Time)\r\n";
      const grouped = {};
      registrations.filter(r => r.attended).forEach(r => {
        if (!r.user) return;
        const uId = r.userId;
        const matchedEvent = events.find(e => e.id === r.eventId);
        const eventTitle = matchedEvent ? matchedEvent.title : r.eventId;
        const timeStr = r.attendedAt ? new Date(r.attendedAt).toLocaleString() : "Yes";

        if (!grouped[uId]) {
          grouped[uId] = {
            name: r.user.name,
            email: r.user.email,
            college: r.user.college,
            phone: r.user.phone,
            events: [`${eventTitle} (${timeStr})`]
          };
        } else {
          grouped[uId].events.push(`${eventTitle} (${timeStr})`);
        }
      });

      listToExport = Object.values(grouped).map((u, idx) => [
        idx + 1,
        `"${u.name}"`,
        `"${u.email}"`,
        `"${u.college}"`,
        `"${u.phone}"`,
        `"${u.events.join(" | ")}"`
      ]);
    } else {
      headers = "Serial No,Name,Email,College,Phone Number,Event Category,Event Title,Attendance Time\r\n";
      const matchingRegs = registrations.filter(r => r.attended && r.eventId === attendanceFilter);

      listToExport = matchingRegs.map((r, idx) => {
        const u = r.user || {};
        const ev = events.find(e => e.id === r.eventId) || {};
        return [
          idx + 1,
          `"${u.name || "Unknown"}"`,
          `"${u.email || ""}"`,
          `"${u.college || ""}"`,
          `"${u.phone || ""}"`,
          `"${ev.category || ""}"`,
          `"${ev.title || r.eventId}"`,
          `"${r.attendedAt ? new Date(r.attendedAt).toLocaleString() : "Yes"}"`
        ];
      });
    }

    if (listToExport.length === 0) {
      alert("No attendance records found to export.");
      return;
    }

    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += headers;
    listToExport.forEach(row => {
      csvContent += row.join(",") + "\r\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `mech_attendance_${attendanceFilter}.csv`);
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
      <div className="admin-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "20px" }}>
        <div>
          <div className="admin-badge-wrapper">
            <Terminal size={14} className="text-neon-cyan" />
            <span>MECH_ROOT_USER: {user?.name.toUpperCase()}</span>
            <span className="pulse-indicator pulse-cyan"></span>
          </div>
          <h1 className="glitch-text" data-text="ADMIN TERMINAL" style={{ margin: 0 }}>ADMIN TERMINAL</h1>
        </div>
        <button
          onClick={() => {
            fetchAdminData();
            setStatusMessage("DATABASES RESYNCED WITH SERVER CONSOLE");
            setTimeout(() => setStatusMessage(""), 3000);
          }}
          className="btn-cyber btn-cyan"
          style={{ padding: "10px 20px", display: "flex", alignItems: "center", gap: "8px", height: "42px", marginBottom: "5px" }}
          title="Resync local database cache with server"
        >
          <RotateCw size={14} className={updating ? "spin-animation" : ""} />
          <span>REFRESH SYNC</span>
        </button>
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
        <button
          className={`admin-tab ${activeTab === "manage-events" ? "active" : ""}`}
          onClick={() => setActiveTab("manage-events")}
        >
          <Edit size={16} />
          <span>MANAGE EVENTS</span>
        </button>
        <button
          className={`admin-tab ${activeTab === "scan" ? "active" : ""}`}
          onClick={() => {
            setActiveTab("scan");
            setScannerActive(false);
            setScannedUser(null);
            setScanError("");
            setScanSuccessMsg("");
          }}
        >
          <QrCode size={16} />
          <span>ENTRY SCAN</span>
        </button>
        <button
          className={`admin-tab ${activeTab === "attendance" ? "active" : ""}`}
          onClick={() => setActiveTab("attendance")}
        >
          <Check size={16} />
          <span>ATTENDANCE LOGS</span>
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
                  <option value="all">-- ALL PARTICIPANTS (SYMPOSIUM LOGS) --</option>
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
                <span className="val">{selectedEventId === "all" ? "ALL SECTORS" : selectedEventDetails?.category}</span>
              </div>
              <div className="stat-pill">
                <span className="lbl">VENUE:</span>
                <span className="val">{selectedEventId === "all" ? "MULTIPLE VENUES" : selectedEventDetails?.venue}</span>
              </div>
              {selectedEventId !== "all" && selectedEventDetails && (
                <div className="stat-pill">
                  <span className="lbl">SEAT CAPACITY LIMIT:</span>
                  <span className="val text-neon-pink">
                    {selectedEventDetails.maxParticipants > 0 
                      ? `${registeredUsers.length} / ${selectedEventDetails.maxParticipants} (${selectedEventDetails.maxParticipants - registeredUsers.length} Left)` 
                      : "UNLIMITED"}
                  </span>
                </div>
              )}
            </div>

            {/* Registrants Table */}
            {registeredUsers.length > 0 ? (
              <div className="table-wrapper">
                <table className="cyber-table">
                  <thead>
                    <tr>
                      <th>S.NO</th>
                      <th>PARTICIPANT NAME (CLICK ROW TO VIEW PROFILE)</th>
                      <th>EMAIL ADDRESS</th>
                      <th>COLLEGE</th>
                      <th>PHONE NUMBER</th>
                      <th style={{ textAlign: "center" }}>ACTION</th>
                    </tr>
                  </thead>
                  <tbody>
                    {registeredUsers.map((pUser, index) => (
                      <tr
                        key={pUser.id || index}
                        onClick={() => setViewingUser(pUser)}
                        style={{ cursor: "pointer" }}
                        className="clickable-row"
                        title="Click to view full participant profile"
                      >
                        <td>{index + 1}</td>
                        <td className="text-neon-pink" style={{ fontWeight: "bold" }}>{pUser.name}</td>
                        <td>{pUser.email}</td>
                        <td>{pUser.college}</td>
                        <td>{pUser.phone}</td>
                        <td style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
                          {selectedEventId === "all" ? (
                            <button
                              onClick={async (e) => {
                                e.stopPropagation();
                                if (confirm(`Are you sure you want to delete ALL registrations for ${pUser.name}?`)) {
                                  try {
                                    const deletePromises = (pUser.registeredEvents || []).map(ev =>
                                      fetch("/api/admin/registrations", {
                                        method: "DELETE",
                                        headers: { "Content-Type": "application/json" },
                                        body: JSON.stringify({ userId: pUser.id, eventId: ev.eventId })
                                      })
                                    );
                                    const delResults = await Promise.all(deletePromises);
                                    if (delResults.every(res => res.ok)) {
                                      setRegistrations(prev => prev.filter(r => r.userId !== pUser.id));
                                    } else {
                                      alert("Failed to delete some registrations.");
                                    }
                                  } catch (err) {
                                    console.error("Delete all registrations exception:", err);
                                    alert("Error occurred while deleting registrations.");
                                  }
                                }
                              }}
                              className="btn-delete"
                              title="Delete All Registrations"
                            >
                              <Trash2 size={16} />
                            </button>
                          ) : (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteParticipant(pUser.id);
                              }}
                              className="btn-delete"
                              title="Delete Registration"
                            >
                              <Trash2 size={16} />
                            </button>
                          )}
                        </td>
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

      {/* TAB CONTENT: MANAGE EVENTS */}
      {activeTab === "manage-events" && (
        <div className="tab-content">
          <div className="cyber-card control-card">
            <div className="selector-bar" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginBottom: "30px" }}>
              <div className="select-wrapper" style={{ display: "flex", flexDirection: "column" }}>
                <label className="cyber-label">Select Event to Edit:</label>
                <select
                  value={editEventId}
                  onChange={(e) => handleSelectEditEvent(e.target.value)}
                  className="cyber-select"
                >
                  {events.map((e) => (
                    <option key={e.id} value={e.id}>{e.title}</option>
                  ))}
                </select>
              </div>

              <div className="input-wrapper" style={{ display: "flex", flexDirection: "column" }}>
                <label className="cyber-label">EDIT EVENT NAME / TITLE</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Technical Quiz"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="cyber-input"
                />
              </div>
            </div>

            <form onSubmit={handleSaveEventDetails} className="cyber-form">
              <div className="form-row" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginBottom: "20px" }}>
                <div className="form-group">
                  <label className="cyber-label">EVENT VENUE</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Main Seminar Hall"
                    value={editVenue}
                    onChange={(e) => setEditVenue(e.target.value)}
                    className="cyber-input"
                  />
                </div>

                <div className="form-group">
                  <label className="cyber-label">EVENT SCHEDULE TIME</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Day 1 - 10:30 AM"
                    value={editTime}
                    onChange={(e) => setEditTime(e.target.value)}
                    className="cyber-input"
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: "20px" }}>
                <label className="cyber-label">PRIZE POOL DETAILS</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. ₹5,000 (1st: ₹2,500, 2nd: ₹1,500, 3rd: ₹1,000)"
                  value={editPrizePool}
                  onChange={(e) => setEditPrizePool(e.target.value)}
                  className="cyber-input"
                />
              </div>

              <div className="form-group" style={{ marginBottom: "20px" }}>
                <label className="cyber-label">MAXIMUM PARTICIPANTS / SEAT LIMIT (ENTER 0 FOR UNLIMITED)</label>
                <input
                  type="number"
                  required
                  min="0"
                  placeholder="e.g. 50 (Enter 0 for no limit)"
                  value={editMaxParticipants}
                  onChange={(e) => setEditMaxParticipants(e.target.value)}
                  className="cyber-input"
                />
              </div>

              <div className="form-group" style={{ marginBottom: "20px" }}>
                <label className="cyber-label">EVENT RULES & GUIDELINES (ONE RULE PER LINE)</label>
                <textarea
                  rows={6}
                  required
                  placeholder="Enter each rule on a new line..."
                  value={editRules}
                  onChange={(e) => setEditRules(e.target.value)}
                  className="cyber-input"
                  style={{ fontFamily: "inherit", resize: "vertical" }}
                />
              </div>

              <h3 className="cyber-label" style={{ marginTop: "30px", marginBottom: "15px", fontSize: "0.95rem", color: "var(--neon-pink)", textTransform: "uppercase" }}>
                Coordinators Contact Details
              </h3>

              <div className="form-row" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginBottom: "15px" }}>
                <div className="form-group">
                  <label className="cyber-label">CO-ORDINATOR 1 NAME</label>
                  <input
                    type="text"
                    placeholder="Coordinator Name"
                    value={editCoord1Name}
                    onChange={(e) => setEditCoord1Name(e.target.value)}
                    className="cyber-input"
                  />
                </div>
                <div className="form-group">
                  <label className="cyber-label">CO-ORDINATOR 1 PHONE NUMBER</label>
                  <input
                    type="text"
                    placeholder="Phone e.g. +91 99999 88888"
                    value={editCoord1Phone}
                    onChange={(e) => setEditCoord1Phone(e.target.value)}
                    className="cyber-input"
                  />
                </div>
              </div>

              <div className="form-row" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginBottom: "30px" }}>
                <div className="form-group">
                  <label className="cyber-label">CO-ORDINATOR 2 NAME</label>
                  <input
                    type="text"
                    placeholder="Coordinator Name"
                    value={editCoord2Name}
                    onChange={(e) => setEditCoord2Name(e.target.value)}
                    className="cyber-input"
                  />
                </div>
                <div className="form-group">
                  <label className="cyber-label">CO-ORDINATOR 2 PHONE NUMBER</label>
                  <input
                    type="text"
                    placeholder="Phone e.g. +91 99999 88888"
                    value={editCoord2Phone}
                    onChange={(e) => setEditCoord2Phone(e.target.value)}
                    className="cyber-input"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={updating}
                className="btn-cyber btn-cyan save-btn"
                style={{ width: "100%" }}
              >
                <Save size={18} />
                <span>{updating ? "MODIFYING RECORD..." : "SAVE EVENT DETAILS"}</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {statusMessage && (
        <div className="admin-status-toast">
          <ShieldAlert size={18} className={statusMessage.startsWith("ERROR") || statusMessage.startsWith("SYSTEM") ? "text-neon-pink" : "text-neon-cyan"} />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Participant Detail Modal Overlay */}
      {viewingUser && (
        <div className="modal-overlay" onClick={() => setViewingUser(null)}>
          <div className="cyber-card modal-card" onClick={(e) => e.stopPropagation()} style={{ width: "90%", maxWidth: "500px", border: "1px solid var(--neon-pink)", boxShadow: "0 0 25px rgba(255, 0, 127, 0.3)", position: "relative" }}>
            <div className="terminal-header" style={{ borderBottom: "1px solid rgba(255, 0, 127, 0.2)", paddingBottom: "10px", marginBottom: "20px" }}>
              <Terminal size={14} className="text-neon-pink" style={{ marginRight: "8px" }} />
              <span style={{ fontSize: "0.85rem", letterSpacing: "0.1em", fontWeight: "bold" }}>PARTICIPANT DETAIL PROFILE</span>
              <button
                onClick={() => setViewingUser(null)}
                style={{ marginLeft: "auto", background: "none", border: "none", color: "#fff", cursor: "pointer", display: "flex", alignItems: "center" }}
              >
                <X size={16} className="text-neon-pink" />
              </button>
            </div>

            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "15px", marginBottom: "25px" }}>
                <div style={{ width: "55px", height: "55px", borderRadius: "50%", background: "rgba(255, 0, 127, 0.1)", border: "1px solid var(--neon-pink)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold", fontSize: "1.3rem", color: "var(--neon-pink)" }}>
                  {viewingUser.name.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: "1.4rem", letterSpacing: "0.05em" }} className="text-neon-pink">{viewingUser.name}</h3>
                  <span className="cyber-badge badge-tech" style={{ fontSize: "0.7rem", marginTop: "4px", display: "inline-block" }}>{viewingUser.role || "PARTICIPANT"}</span>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "12px", marginBottom: "25px" }}>
                <div style={{ background: "rgba(255, 255, 255, 0.02)", border: "1px solid rgba(255, 255, 255, 0.05)", padding: "12px 15px", borderRadius: "4px" }}>
                  <span style={{ fontSize: "0.7rem", color: "var(--text-muted)", display: "block", letterSpacing: "0.1em", marginBottom: "2px" }}>COLLEGE NAME</span>
                  <span style={{ fontSize: "0.95rem", color: "#fff" }}>{viewingUser.college}</span>
                </div>
                <div style={{ background: "rgba(255, 255, 255, 0.02)", border: "1px solid rgba(255, 255, 255, 0.05)", padding: "12px 15px", borderRadius: "4px" }}>
                  <span style={{ fontSize: "0.7rem", color: "var(--text-muted)", display: "block", letterSpacing: "0.1em", marginBottom: "2px" }}>EMAIL ADDRESS</span>
                  <span style={{ fontSize: "0.95rem", color: "#fff" }}>{viewingUser.email}</span>
                </div>
                <div style={{ background: "rgba(255, 255, 255, 0.02)", border: "1px solid rgba(255, 255, 255, 0.05)", padding: "12px 15px", borderRadius: "4px" }}>
                  <span style={{ fontSize: "0.7rem", color: "var(--text-muted)", display: "block", letterSpacing: "0.1em", marginBottom: "2px" }}>PHONE NUMBER</span>
                  <span style={{ fontSize: "0.95rem", color: "var(--neon-cyan)" }}>{viewingUser.phone}</span>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                  <div style={{ background: "rgba(255, 255, 255, 0.02)", border: "1px solid rgba(255, 255, 255, 0.05)", padding: "12px 15px", borderRadius: "4px" }}>
                    <span style={{ fontSize: "0.7rem", color: "var(--text-muted)", display: "block", letterSpacing: "0.1em", marginBottom: "2px" }}>DEPARTMENT / BRANCH</span>
                    <span style={{ fontSize: "0.95rem", color: "var(--neon-yellow)", fontWeight: "bold" }}>{viewingUser.department || "N/A"}</span>
                  </div>
                  <div style={{ background: "rgba(255, 255, 255, 0.02)", border: "1px solid rgba(255, 255, 255, 0.05)", padding: "12px 15px", borderRadius: "4px" }}>
                    <span style={{ fontSize: "0.7rem", color: "var(--text-muted)", display: "block", letterSpacing: "0.1em", marginBottom: "2px" }}>YEAR OF STUDY</span>
                    <span style={{ fontSize: "0.95rem", color: "#fff" }}>{viewingUser.year ? `${viewingUser.year} Year` : "N/A"}</span>
                  </div>
                </div>
                {(() => {
                  const viewingUserEvents = registrations.filter(r => r.userId === viewingUser.id).map(r => {
                    const matchedEvent = events.find(e => e.id === r.eventId);
                    return {
                      eventId: r.eventId,
                      title: matchedEvent ? matchedEvent.title : r.eventId,
                      attended: r.attended,
                      attendedAt: r.attendedAt,
                      certificateUrl: r.certificateUrl || ""
                    };
                  });

                  return (
                    <div style={{ background: "rgba(255, 255, 255, 0.02)", border: "1px solid rgba(255, 255, 255, 0.05)", padding: "12px 15px", borderRadius: "4px", marginTop: "12px" }}>
                      <span style={{ fontSize: "0.7rem", color: "var(--text-muted)", display: "block", letterSpacing: "0.1em", marginBottom: "8px" }}>REGISTERED EVENTS & ATTENDANCE</span>
                      {viewingUserEvents.length > 0 ? (
                        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                          {viewingUserEvents.map(ev => (
                            <div key={ev.eventId} style={{ display: "flex", flexDirection: "column", padding: "10px", background: "rgba(10, 5, 24, 0.4)", borderLeft: "3px solid var(--neon-cyan)", borderRadius: "2px" }}>
                              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                                <div>
                                  <span style={{ fontSize: "0.85rem", color: "#fff", fontWeight: "bold" }}>{ev.title}</span>
                                  <div style={{ fontSize: "0.7rem" }}>
                                    {ev.attended ? (
                                      <span className="text-neon-cyan">✓ Attended ({new Date(ev.attendedAt).toLocaleTimeString()})</span>
                                    ) : (
                                      <span style={{ color: "var(--text-muted)" }}>Registered</span>
                                    )}
                                  </div>
                                </div>
                                <button
                                  onClick={async (e) => {
                                    e.stopPropagation();
                                    if (confirm(`Remove event registration for ${ev.title}?`)) {
                                      try {
                                        const res = await fetch("/api/admin/registrations", {
                                          method: "DELETE",
                                          headers: { "Content-Type": "application/json" },
                                          body: JSON.stringify({ userId: viewingUser.id, eventId: ev.eventId })
                                        });
                                        if (res.ok) {
                                          setRegistrations(prev => prev.filter(r => !(r.userId === viewingUser.id && r.eventId === ev.eventId)));
                                        } else {
                                          alert("Failed to delete event registration.");
                                        }
                                      } catch (err) {
                                        console.error("Delete registration err:", err);
                                      }
                                    }
                                  }}
                                  style={{ background: "none", border: "none", color: "var(--neon-pink)", cursor: "pointer", display: "flex", alignItems: "center", padding: "4px" }}
                                  title="Delete Registration"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>

                              {/* Participation Certificate Input Block */}
                              <div style={{ marginTop: "8px", display: "flex", gap: "6px", width: "100%" }}>
                                <input 
                                  type="text" 
                                  placeholder="Certificate URL (PDF/Image link)" 
                                  defaultValue={ev.certificateUrl || ""}
                                  id={`cert-${viewingUser.id}-${ev.eventId}`}
                                  style={{ flexGrow: 1, padding: "6px 8px", fontSize: "0.75rem", background: "rgba(0,0,0,0.4)", border: "1px solid rgba(255,255,255,0.1)", color: "#fff", borderRadius: "2px" }}
                                />
                                <button
                                  onClick={async () => {
                                    const val = document.getElementById(`cert-${viewingUser.id}-${ev.eventId}`).value;
                                    if (!val) {
                                      alert("Please enter a valid certificate link URL.");
                                      return;
                                    }
                                    try {
                                      const res = await fetch("/api/admin/registrations/certificate", {
                                        method: "POST",
                                        headers: { "Content-Type": "application/json" },
                                        body: JSON.stringify({ userId: viewingUser.id, eventId: ev.eventId, certificateUrl: val })
                                      });
                                      if (res.ok) {
                                        alert("Certificate saved and emailed successfully!");
                                        setRegistrations(prev => prev.map(r => 
                                          r.userId === viewingUser.id && r.eventId === ev.eventId 
                                            ? { ...r, certificateUrl: val } 
                                            : r
                                        ));
                                      } else {
                                        alert("Failed to save certificate.");
                                      }
                                    } catch (err) {
                                      console.error(err);
                                    }
                                  }}
                                  className="btn-cyber btn-cyan"
                                  style={{ fontSize: "0.7rem", padding: "4px 10px", height: "auto", minHeight: "26px", alignSelf: "center", cursor: "pointer" }}
                                >
                                  SAVE & EMAIL
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <span style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>No registered events.</span>
                      )}
                    </div>
                  );
                })()}
              </div>
            </div>

            <button className="btn-cyber btn-pink" onClick={() => setViewingUser(null)} style={{ width: "100%", padding: "12px" }}>
              CLOSE TERMINAL PROFILE
            </button>
          </div>
        </div>
      )}

      {/* TAB CONTENT: ENTRY SCAN */}
      {activeTab === "scan" && (
        <div className="tab-content">
          <div className="dashboard-grid" style={{ display: "grid", gridTemplateColumns: "1fr", gap: "25px" }}>
            <div className="cyber-card control-card" style={{ maxWidth: "800px", margin: "0 auto", width: "100%" }}>
              <h2 className="card-title text-neon-pink">Terminal Entry Check & Attendance</h2>
              <p className="card-subtitle">Scan student entry pass QR codes or verify manually to grant entry status.</p>

              {/* Mode Selection */}
              <div className="scan-mode-selectors" style={{ display: "flex", gap: "15px", marginBottom: "25px", flexWrap: "wrap" }}>
                <div style={{ flex: 1, minWidth: "220px" }}>
                  <label className="cyber-label">SCANNER FUNCTION</label>
                  <div style={{ display: "flex", gap: "10px", marginTop: "8px" }}>
                    <button
                      type="button"
                      onClick={() => { setScanMode("gate"); setScannedUser(null); setScanError(""); setScanSuccessMsg(""); }}
                      className={`btn-cyber ${scanMode === "gate" ? "btn-pink" : ""}`}
                      style={{ flex: 1, padding: "10px", fontSize: "0.8rem", textShadow: scanMode === "gate" ? "0 0 5px #fff" : "none" }}
                    >
                      Gate Entry
                    </button>
                    <button
                      type="button"
                      onClick={() => { setScanMode("event"); setScannedUser(null); setScanError(""); setScanSuccessMsg(""); }}
                      className={`btn-cyber ${scanMode === "event" ? "btn-cyan" : ""}`}
                      style={{ flex: 1, padding: "10px", fontSize: "0.8rem", textShadow: scanMode === "event" ? "0 0 5px #fff" : "none" }}
                    >
                      Event Attendance
                    </button>
                  </div>
                </div>

                {scanMode === "event" && (
                  <div style={{ flex: 1, minWidth: "220px" }}>
                    <label className="cyber-label">SELECT TARGET SYMPOSIUM EVENT</label>
                    <select
                      value={scanEventId}
                      onChange={(e) => { setScanEventId(e.target.value); setScannedUser(null); setScanError(""); setScanSuccessMsg(""); }}
                      className="cyber-select"
                      style={{ marginTop: "8px", width: "100%" }}
                    >
                      {events.map((e) => (
                        <option key={e.id} value={e.id}>{e.title} ({e.category})</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* Camera Scanner View */}
              <div className="scanner-camera-section" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", border: "1px dashed rgba(185, 47, 252, 0.3)", borderRadius: "8px", padding: "20px", background: "rgba(10, 5, 24, 0.4)", marginBottom: "25px", minHeight: "220px" }}>
                {scannerActive ? (
                  <div style={{ width: "100%", maxWidth: "350px", display: "flex", flexDirection: "column", alignItems: "center" }}>
                    <div id="reader" style={{ width: "100%", overflow: "hidden", borderRadius: "8px", border: "1px solid var(--neon-pink)" }}></div>
                    <button
                      onClick={() => setScannerActive(false)}
                      className="btn-cyber btn-pink"
                      style={{ marginTop: "15px", padding: "8px 20px" }}
                    >
                      Disable Camera
                    </button>
                  </div>
                ) : (
                  <div style={{ textAlign: "center" }}>
                    <QrCode size={48} className="text-neon-cyan" style={{ marginBottom: "15px", animation: "pulse 2s infinite" }} />
                    <h3 style={{ marginBottom: "10px", fontSize: "1.1rem" }}>CAMERA TICKET SCANNER</h3>
                    <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginBottom: "15px" }}>Uses your device webcam to automatically read student passes.</p>
                    <button
                      onClick={() => { setScannerActive(true); setScannedUser(null); setScanError(""); setScanSuccessMsg(""); }}
                      className="btn-cyber btn-cyan"
                      style={{ padding: "10px 24px" }}
                    >
                      Initialize Camera
                    </button>
                  </div>
                )}
              </div>

              {/* Manual Lookup */}
              <div className="manual-lookup-section" style={{ borderTop: "1px solid rgba(255, 255, 255, 0.05)", paddingTop: "25px", marginBottom: "25px" }}>
                <label className="cyber-label">MANUAL VERIFY (TICKET ID OR USER ID)</label>
                <div style={{ display: "flex", gap: "10px", marginTop: "8px" }}>
                  <input
                    type="text"
                    placeholder="Enter Ticket ID (e.g. 6A6CDAC897) or full User ID..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="cyber-input"
                    style={{ flex: 1 }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && searchQuery.trim()) {
                        handleVerifyScanResult(searchQuery.trim());
                      }
                    }}
                  />
                  <button
                    onClick={() => searchQuery.trim() && handleVerifyScanResult(searchQuery.trim())}
                    disabled={verifyingScan || !searchQuery.trim()}
                    className="btn-cyber btn-cyan"
                    style={{ padding: "0 24px" }}
                  >
                    {verifyingScan ? "VERIFYING..." : "VERIFY"}
                  </button>
                </div>
              </div>

              {/* Result Notifications */}
              {scanError && (
                <div className="status-notice text-neon-pink" style={{ background: "rgba(255, 0, 127, 0.08)", borderColor: "var(--neon-pink)", display: "flex", gap: "10px", padding: "15px", border: "1px solid", borderRadius: "4px", marginBottom: "25px" }}>
                  <ShieldAlert size={20} />
                  <div>
                    <h4 style={{ fontWeight: "bold", marginBottom: "4px" }}>ALERT STATUS DETECTED</h4>
                    <p style={{ fontSize: "0.85rem" }}>{scanError}</p>
                  </div>
                </div>
              )}

              {scanSuccessMsg && (
                <div className="status-notice text-neon-cyan" style={{ background: "rgba(0, 243, 255, 0.08)", borderColor: "var(--neon-cyan)", display: "flex", gap: "10px", padding: "15px", border: "1px solid", borderRadius: "4px", marginBottom: "25px" }}>
                  <Check size={20} />
                  <div>
                    <h4 style={{ fontWeight: "bold", marginBottom: "4px" }}>ACTION SECURED</h4>
                    <p style={{ fontSize: "0.85rem" }}>{scanSuccessMsg}</p>
                  </div>
                </div>
              )}

              {/* Scanned User Profile Summary */}
              {scannedUser && (
                <div className="scanned-user-profile" style={{ border: "1px solid rgba(185, 47, 252, 0.3)", borderRadius: "8px", padding: "20px", background: "rgba(10, 5, 24, 0.6)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "15px", borderBottom: "1px solid rgba(255, 255, 255, 0.05)", paddingBottom: "15px", marginBottom: "15px" }}>
                    <div>
                      <span className="cyber-badge badge-tech" style={{ marginBottom: "5px" }}>VALID PARTICIPANT</span>
                      <h3 style={{ fontSize: "1.4rem", fontWeight: "bold", color: "#fff" }}>{scannedUser.name}</h3>
                      <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem" }}>{scannedUser.college} • {scannedUser.phone}</p>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <span className="cyber-label">TICKET ID</span>
                      <code style={{ display: "block", color: "var(--neon-purple)", fontWeight: "bold", fontSize: "1.1rem" }}>{scannedUser.id.substring(0, 10).toUpperCase()}</code>
                    </div>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", flexWrap: "wrap", marginBottom: "20px" }}>
                    <div>
                      <span className="cyber-label">GATE STATUS</span>
                      <div style={{ marginTop: "5px" }}>
                        {scannedUser.gateCheckedIn ? (
                          <span className="text-neon-cyan" style={{ fontWeight: "bold" }}>✓ CHECKED IN ({new Date(scannedUser.checkedInAt).toLocaleTimeString()})</span>
                        ) : (
                          <span className="text-neon-pink" style={{ fontWeight: "bold" }}>✗ NOT CHECKED IN</span>
                        )}
                      </div>
                    </div>
                    <div>
                      <span className="cyber-label">DEPARTMENT / YEAR</span>
                      <div style={{ marginTop: "5px", color: "#fff", fontSize: "0.9rem" }}>
                        {scannedUser.department || "N/A"} • {scannedUser.year ? `${scannedUser.year} Year` : "N/A"}
                      </div>
                    </div>
                  </div>

                  <div style={{ marginBottom: "25px" }}>
                    <span className="cyber-label">REGISTERED EVENTS</span>
                    {scannedRegs.length > 0 ? (
                      <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "8px" }}>
                        {scannedRegs.map(r => {
                          const eventDetail = events.find(e => e.id === r.eventId);
                          return (
                            <div key={r.eventId} style={{ display: "flex", justifyContent: "space-between", padding: "8px 12px", background: "rgba(255, 255, 255, 0.02)", borderLeft: `3px solid ${eventDetail?.color || "var(--neon-purple)"}`, borderRadius: "4px" }}>
                              <span style={{ fontWeight: "bold", fontSize: "0.85rem" }}>{eventDetail?.title || r.eventId}</span>
                              <span style={{ fontSize: "0.75rem" }}>
                                {r.attended ? (
                                  <span className="text-neon-cyan">✓ Attended ({new Date(r.attendedAt).toLocaleTimeString()})</span>
                                ) : (
                                  <span className="text-neon-yellow">Registered</span>
                                )}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginTop: "5px" }}>No registered events found for this student.</p>
                    )}
                  </div>

                  {/* Submission Action */}
                  <div style={{ display: "flex", justifyContent: "flex-end" }}>
                    {scanMode === "gate" ? (
                      <button
                        onClick={handleConfirmCheckIn}
                        disabled={submittingCheckIn || scannedUser.gateCheckedIn}
                        className="btn-cyber btn-pink"
                        style={{ padding: "12px 30px" }}
                      >
                        {submittingCheckIn ? "PROCESSING..." : scannedUser.gateCheckedIn ? "GATE ACCESS COMMITTED" : "CONFIRM VENUE ENTRY"}
                      </button>
                    ) : (
                      <button
                        onClick={handleConfirmCheckIn}
                        disabled={
                          submittingCheckIn ||
                          !scannedRegs.some(r => r.eventId === scanEventId) ||
                          scannedRegs.find(r => r.eventId === scanEventId)?.attended
                        }
                        className="btn-cyber btn-cyan"
                        style={{ padding: "12px 30px" }}
                      >
                        {submittingCheckIn
                          ? "PROCESSING..."
                          : !scannedRegs.some(r => r.eventId === scanEventId)
                            ? "DENIED: NOT REGISTERED"
                            : scannedRegs.find(r => r.eventId === scanEventId)?.attended
                              ? "ATTENDANCE RE-VERIFIED"
                              : "CONFIRM EVENT ATTENDANCE"
                        }
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: ATTENDANCE LOGS */}
      {activeTab === "attendance" && (
        <div className="tab-content">
          <div className="cyber-card control-card">
            <div className="selector-bar" style={{ display: "flex", gap: "20px", alignItems: "flex-end", flexWrap: "wrap", justifyContent: "space-between", marginBottom: "25px" }}>
              <div className="select-wrapper" style={{ flex: 1, minWidth: "250px" }}>
                <label className="cyber-label">Filter Attendance Database:</label>
                <select
                  value={attendanceFilter}
                  onChange={(e) => setAttendanceFilter(e.target.value)}
                  className="cyber-select"
                  style={{ width: "100%" }}
                >
                  <option value="gate">MAIN VENUE GATE ENTRIES</option>
                  <option value="all-events">ALL EVENTS (COMBINED ATTENDANCE)</option>
                  {events.map((e) => (
                    <option key={e.id} value={e.id}>{e.title} ({e.category})</option>
                  ))}
                </select>
              </div>

              <button
                onClick={exportAttendanceToCSV}
                className="btn-cyber btn-cyan export-btn"
                style={{ height: "42px" }}
              >
                <Download size={16} />
                <span>Export Attendance CSV</span>
              </button>
            </div>

            {/* Quick stats for attendance */}
            <div className="quick-stats" style={{ marginBottom: "25px" }}>
              <div className="stat-pill">
                <span className="lbl">CHECKED-IN COUNT:</span>
                <span className="val text-neon-cyan">
                  {attendanceFilter === "gate"
                    ? usersList.filter(u => u.gateCheckedIn).length
                    : registrations.filter(r => {
                      if (!r.attended) return false;
                      if (attendanceFilter === "all-events") return true;
                      return r.eventId === attendanceFilter;
                    }).length
                  }
                </span>
              </div>
              <div className="stat-pill">
                <span className="lbl">LOG MODE:</span>
                <span className="val" style={{ color: "var(--neon-pink)" }}>
                  {attendanceFilter === "gate"
                    ? "GATE ENTRANCE VERIFICATION"
                    : attendanceFilter === "all-events"
                      ? "ALL EVENTS COMBINED"
                      : events.find(e => e.id === attendanceFilter)?.title?.toUpperCase()
                  }
                </span>
              </div>
            </div>

            {/* Attendance Logs Table */}
            {(() => {
              let logs = [];
              if (attendanceFilter === "gate") {
                logs = usersList.filter(u => u.gateCheckedIn).map(u => ({
                  id: u.id,
                  userId: u.id,
                  name: u.name,
                  email: u.email,
                  college: u.college,
                  phone: u.phone,
                  time: u.checkedInAt ? new Date(u.checkedInAt).toLocaleString() : "Yes"
                }));
              } else if (attendanceFilter === "all-events") {
                const grouped = {};
                registrations.filter(r => r.attended).forEach(r => {
                  if (!r.user) return;
                  const uId = r.userId;
                  const matchedEvent = events.find(e => e.id === r.eventId);
                  const eventTitle = matchedEvent ? matchedEvent.title : r.eventId;
                  const timeStr = r.attendedAt ? new Date(r.attendedAt).toLocaleString() : "Yes";

                  if (!grouped[uId]) {
                    grouped[uId] = {
                      id: uId,
                      userId: uId,
                      name: r.user.name,
                      email: r.user.email,
                      college: r.user.college,
                      phone: r.user.phone,
                      attendedEvents: [{ title: eventTitle, time: timeStr }]
                    };
                  } else {
                    grouped[uId].attendedEvents.push({ title: eventTitle, time: timeStr });
                  }
                });
                logs = Object.values(grouped);
              } else {
                logs = registrations.filter(r => r.attended && r.eventId === attendanceFilter).map(r => {
                  const u = r.user || {};
                  const ev = events.find(e => e.id === r.eventId) || {};
                  return {
                    id: r.id,
                    userId: r.userId,
                    name: u.name || "Unknown",
                    email: u.email || "",
                    college: u.college || "",
                    phone: u.phone || "",
                    eventName: ev.title || r.eventId,
                    time: r.attendedAt ? new Date(r.attendedAt).toLocaleString() : "Yes"
                  };
                });
              }

              return logs.length > 0 ? (
                <div className="table-wrapper">
                  <table className="cyber-table">
                    <thead>
                      <tr>
                        <th>S.NO</th>
                        <th>PARTICIPANT NAME (CLICK ROW TO VIEW PROFILE)</th>
                        {attendanceFilter !== "all-events" && attendanceFilter !== "gate" && <th>ATTENDED EVENT</th>}
                        <th>EMAIL ADDRESS</th>
                        <th>COLLEGE</th>
                        <th>PHONE NUMBER</th>
                        {attendanceFilter !== "all-events" && <th>CHECK-IN TIMESTAMP</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {logs.map((log, index) => (
                        <tr key={log.id} className="clickable-row" onClick={() => {
                          const profileUser = usersList.find(u => u.id === log.userId) || log;
                          setViewingUser(profileUser);
                        }}>
                          <td>{index + 1}</td>
                          <td className="text-neon-pink" style={{ fontWeight: "bold" }}>{log.name}</td>

                          {attendanceFilter !== "all-events" && attendanceFilter !== "gate" && (
                            <td className="text-neon-cyan" style={{ fontWeight: "bold" }}>{log.eventName}</td>
                          )}

                          <td>{log.email}</td>
                          <td>{log.college}</td>
                          <td>{log.phone}</td>

                          {attendanceFilter !== "all-events" && (
                            <td className="text-neon-yellow">{log.time}</td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="empty-table-state" style={{ padding: "40px 0" }}>
                  <ShieldAlert size={36} className="text-neon-pink" style={{ opacity: 0.5 }} />
                  <h3>NO ATTENDANCE RECORDS FOUND</h3>
                  <p>Students have not scanned or manually checked in under this criteria yet.</p>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      <style jsx>{`
        .clickable-row {
          cursor: pointer;
          transition: background 0.15s ease;
        }
        .clickable-row:hover {
          background: rgba(255, 0, 127, 0.05) !important;
        }
        .btn-delete {
          background: none;
          border: none;
          color: var(--neon-pink);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 6px;
          border-radius: 4px;
          transition: all 0.2s ease;
        }
        .btn-delete:hover {
          color: #fff !important;
          background: rgba(255, 0, 127, 0.2);
          box-shadow: 0 0 8px rgba(255, 0, 127, 0.5);
          transform: scale(1.1);
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .spin-animation {
          animation: spin 1s linear infinite;
        }
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100vw;
          height: 100vh;
          background: rgba(2, 0, 5, 0.85);
          backdrop-filter: blur(5px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 100001;
        }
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
          overflow-x: auto;
          white-space: nowrap;
          -webkit-overflow-scrolling: touch;
        }
        .admin-tabs::-webkit-scrollbar {
          display: none;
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
          flex-shrink: 0;
        }
        .admin-tab:hover, .admin-tab.active {
          color: #000;
        }
        .admin-tab.active {
          background: rgba(15, 23, 42, 0.05);
          color: var(--neon-cyan);
          border-bottom: 2px solid var(--neon-cyan);
          border-radius: 4px 4px 0 0;
        }
        
        .control-card {
          background: var(--bg-card);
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
          background: rgba(15, 23, 42, 0.03);
          border: 1px solid var(--border-glow-purple);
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
          color: var(--text-primary);
        }

        /* TABLE */
        .table-wrapper {
          overflow-x: auto;
          background: var(--bg-card);
          border: 1px solid var(--border-glow-purple);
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
          background: rgba(15, 23, 42, 0.02);
          border-bottom: 1px solid var(--border-glow-purple);
          font-family: var(--font-display);
          font-size: 0.75rem;
          color: var(--text-muted);
          padding: 16px;
          letter-spacing: 0.05em;
        }
        .cyber-table td {
          padding: 16px;
          border-bottom: 1px solid var(--border-glow-purple);
          color: var(--text-secondary);
        }
        .cyber-table tr:hover td {
          background: rgba(15, 23, 42, 0.02);
          color: #000;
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
          color: var(--text-secondary);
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
          background: rgba(0, 243, 255, 0.05);
          border: 1px solid var(--neon-cyan);
          color: var(--text-primary);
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
