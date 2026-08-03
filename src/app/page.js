"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Terminal, Award, Users, Trophy, ChevronRight, Zap, Calendar, Clock } from "lucide-react";
import ElectricCanvas from "./components/ElectricCanvas";
import ConfettiPopper from "./components/ConfettiPopper";

export default function Home() {
  const router = useRouter();
  const [timeLeft, setTimeLeft] = useState({
    days: "00",
    hours: "00",
    minutes: "00",
    seconds: "00"
  });

  const [loadingProgress, setLoadingProgress] = useState(0);
  const [showPreloader, setShowPreloader] = useState(true);
  const [user, setUser] = useState(null);

  // Load user from sessionStorage on mount
  useEffect(() => {
    const stored = sessionStorage.getItem("voltx_user");
    if (stored) {
      try {
        setUser(JSON.parse(stored));
      } catch (err) {
        console.error("Error parsing user from sessionStorage:", err);
      }
    }
  }, []);

  // Preloader logic (0.7s sweet spot boot animation)
  useEffect(() => {
    const interval = setInterval(() => {
      setLoadingProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setShowPreloader(false);
            // Check for redirect search parameter after preloader finishes
            const params = new URLSearchParams(window.location.search);
            const redirectTo = params.get("redirect");
            if (redirectTo) {
              // Wait 1.2s so the user sees the landing page structure & confetti popper explode before redirecting
              setTimeout(() => {
                router.push(redirectTo);
              }, 1200);
            }
          }, 150);
          return 100;
        }
        const step = Math.floor(Math.random() * 10) + 8; // 8% - 18% steps
        return Math.min(prev + step, 100);
      });
    }, 75); // 75ms ticks

    return () => clearInterval(interval);
  }, [router]);

  // Calculate target date (September 9, 2026)
  useEffect(() => {
    const targetDate = new Date("2026-09-09T09:00:00").getTime();

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const difference = targetDate - now;

      if (difference <= 0) {
        clearInterval(interval);
        return;
      }

      const d = Math.floor(difference / (1000 * 60 * 60 * 24));
      const h = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const m = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const s = Math.floor((difference % (1000 * 60)) / 1000);

      setTimeLeft({
        days: d < 10 ? `0${d}` : `${d}`,
        hours: h < 10 ? `0${h}` : `${h}`,
        minutes: m < 10 ? `0${m}` : `${m}`,
        seconds: s < 10 ? `0${s}` : `${s}`
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const stats = [
    { label: "Total Prize Pool", value: "₹50K+", icon: Award, color: "text-neon-yellow" },
    { label: "Symposium Events", value: "11", icon: Trophy, color: "text-neon-pink" },
    { label: "Active Participants", value: "1000+", icon: Users, color: "text-neon-cyan" }
  ];



  if (showPreloader) {
    return (
      <div className="preloader-container">
        <div className="preloader-content">
          <div className="preloader-logo text-neon-pink glitch-text" data-text="VOLTX 2026">
            VOLTX 2026
          </div>
          <div className="preloader-sub">DEPARTMENT OF EEE // INITIALIZING</div>

          {/* Progress bar container */}
          <div className="progress-bar-wrapper">
            <div className="progress-bar-fill" style={{ width: `${loadingProgress}%` }}></div>
          </div>

          <div className="progress-percent text-neon-cyan">{loadingProgress}%</div>

          <div className="progress-status">
            {loadingProgress < 30 && ">> Connecting to EEE database..."}
            {loadingProgress >= 30 && loadingProgress < 60 && ">> Charging high-voltage capacitors..."}
            {loadingProgress >= 60 && loadingProgress < 90 && ">> Calibrating voltage regulators..."}
            {loadingProgress >= 90 && ">> VoltX system online. Launching..."}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="home-container">
      {/* Opening Celebration Confetti Pop */}
      <ConfettiPopper />

      {/* HERO SECTION */}
      <section className="hero-section" style={{ position: "relative", overflow: "hidden" }}>
        {/* Active electrical sparks canvas */}
        <ElectricCanvas />

        <div className="container hero-content">
          <div className="badge-wrapper">
            <span className="cyber-badge badge-tech">AAMEC // DEPARTMENT OF EEE</span>
            <span className="pulse-indicator pulse-pink"></span>
            <span className="time-broadcast">PRESENTS</span>
          </div>

          <h1 className="hero-title glitch-text electric-glow-text" data-text="VoltX 2026">
            VoltX 2026
          </h1>
          <p className="hero-subtitle">
            The Ultimate Electrical & Electronics Engineering Showdown.
          </p>

          {/* EVENT AND REGISTRATION DATES */}
          <div className="hero-event-dates">
            <div className="date-pill pill-cyan">
              <Calendar size={14} className="text-neon-cyan" style={{ filter: "drop-shadow(0 0 3px var(--neon-cyan))" }} />
              <span className="lbl">EVENT DATE:</span>
              <span className="val">SEPT 09, 2026</span>
            </div>
            <div className="date-pill pill-pink">
              <Clock size={14} className="text-neon-pink" style={{ filter: "drop-shadow(0 0 3px var(--neon-pink))" }} />
              <span className="lbl">REG DEADLINE:</span>
              <span className="val">SEPT 05, 2026</span>
            </div>
          </div>

          {/* COUNTDOWN TIMER */}
          <div className="countdown-container">
            <div className="countdown-header">COUNTDOWN TO START</div>
            <div className="countdown-timer">
              <div className="time-block">
                <span className="time-num">{timeLeft.days}</span>
                <span className="time-lbl">DAYS</span>
              </div>
              <div className="time-colon">:</div>
              <div className="time-block">
                <span className="time-num">{timeLeft.hours}</span>
                <span className="time-lbl">HOURS</span>
              </div>
              <div className="time-colon">:</div>
              <div className="time-block">
                <span className="time-num">{timeLeft.minutes}</span>
                <span className="time-lbl">MINS</span>
              </div>
              <div className="time-colon">:</div>
              <div className="time-block">
                <span className="time-num">{timeLeft.seconds}</span>
                <span className="time-lbl">SECS</span>
              </div>
            </div>
          </div>

          {/* ACTION BUTTONS */}
          <div className="hero-actions">
            <Link href="/events" className="btn-cyber btn-pink btn-large">
              <Zap size={18} />
              <span>Explore Events</span>
            </Link>
          </div>
        </div>
      </section>

      {/* STATS SECTION */}
      <section className="stats-section">
        <div className="container stats-grid">
          {stats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div key={idx} className="cyber-card stat-card">
                <div className="stat-icon-wrapper">
                  <Icon size={24} className={stat.color} />
                </div>
                <div className="stat-info">
                  <h3 className={`stat-value ${stat.color}`}>{stat.value}</h3>
                  <p className="stat-label">{stat.label}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* CATEGORIES BRIEF */}
      <section className="categories-brief">
        <div className="container">
          <h2 className="section-title">CHOOSE YOUR PATHWAY</h2>
          <p className="section-desc">
            VoltX 2026 is partitioned into dual modules. Select your specialty or conquer both grids.
          </p>

          <div className="module-cards">
            {/* TECHNICAL CARD */}
            <div className="cyber-card module-card tech-module">
              <div className="card-overlay"></div>
              <span className="cyber-badge badge-tech">MODULE 01</span>
              <h3 className="module-name text-neon-pink">TECHNICAL EVENTS</h3>
              <p className="module-text">
                Deploy presentations, dissect electronics circuitry, build prototype solutions, and test your computing logic against speed debuggers.
              </p>
              <div className="module-highlights">
                <span>• Paper Presentation</span>
                <span>• Project Expo</span>
                <span>• Circuit Debugging</span>
              </div>
              <Link href="/events?cat=Technical" className="btn-cyber btn-pink">
                Load Tech Grid
              </Link>
            </div>

            {/* NON-TECHNICAL CARD */}
            <div className="cyber-card module-card nontech-module">
              <div className="card-overlay"></div>
              <span className="cyber-badge badge-nontech">MODULE 02</span>
              <h3 className="module-name text-neon-cyan">NON-TECHNICAL</h3>
              <p className="module-text">
                Lock and load in Free Fire maps, test visual memory retainment, compete in kinetics flipping, and trace QR encryption clues across campus sectors.
              </p>
              <div className="module-highlights">
                <span>• Free Fire Mobile</span>
                <span>• Photography</span>
                <span>• QR Treasure Hunt</span>
              </div>
              <Link href="/events?cat=Non-Technical" className="btn-cyber btn-cyan">
                Load Fun Grid
              </Link>
            </div>
          </div>
        </div>
      </section>

      <style jsx>{`
        .home-container {
          display: flex;
          flex-direction: column;
          gap: 60px;
          padding-bottom: 80px;
        }
        
        /* HERO SECTION */
        .hero-section {
          min-height: auto;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          padding: 60px 0 10px 0;
          text-align: center;
          position: relative;
        }
        .hero-content {
          display: flex;
          flex-direction: column;
          align-items: center;
          max-width: 800px;
        }
        .badge-wrapper {
          display: flex;
          align-items: center;
          gap: 12px;
          background: rgba(185, 47, 252, 0.1);
          border: 1px solid rgba(185, 47, 252, 0.3);
          padding: 6px 16px;
          border-radius: 50px;
          margin-bottom: 24px;
        }
        .time-broadcast {
          font-family: var(--font-sub);
          font-size: 0.85rem;
          font-weight: 700;
          color: var(--text-secondary);
        }
        .hero-title {
          font-family: var(--font-display);
          font-size: 4rem;
          font-weight: 900;
          line-height: 1.1;
          letter-spacing: 0.05em;
          margin-bottom: 24px;
          color: #fff;
          text-shadow: 0 0 20px rgba(255, 0, 127, 0.2);
        }
        .hero-subtitle {
          font-size: 1.15rem;
          line-height: 1.6;
          color: var(--text-secondary);
          max-width: 650px;
          margin-bottom: 40px;
        }
        
        /* TIMER */
        .countdown-container {
          background: rgba(10, 5, 24, 0.6);
          border: 1px solid rgba(185, 47, 252, 0.2);
          padding: 20px;
          border-radius: 8px;
          margin-bottom: 25px;
          width: 100%;
          max-width: 600px;
          backdrop-filter: blur(10px);
        }
        .countdown-header {
          font-family: var(--font-display);
          font-size: 0.75rem;
          letter-spacing: 0.15em;
          color: var(--text-muted);
          margin-bottom: 12px;
          text-transform: uppercase;
        }
        .countdown-timer {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 15px;
        }
        .time-block {
          display: flex;
          flex-direction: column;
          align-items: center;
          min-width: 70px;
        }
        .time-num {
          font-family: var(--font-display);
          font-size: 2.5rem;
          font-weight: 900;
          color: #fff;
          text-shadow: 0 0 10px rgba(255, 255, 255, 0.3);
        }
        .time-lbl {
          font-family: var(--font-sub);
          font-size: 0.75rem;
          font-weight: 700;
          color: var(--text-secondary);
          letter-spacing: 0.1em;
          margin-top: 4px;
        }
        .time-colon {
          font-family: var(--font-display);
          font-size: 2rem;
          color: var(--neon-purple);
          transform: translateY(-8px);
          animation: blink 1s infinite;
        }
        @keyframes blink {
          50% { opacity: 0; }
        }
        
        /* ACTIONS */
        .hero-actions {
          display: flex;
          gap: 20px;
          flex-wrap: wrap;
          justify-content: center;
        }
        .btn-large {
          padding: 16px 36px;
          font-size: 1rem;
        }
        
        /* STATS */
        .stats-section {
          padding: 20px 0;
        }
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 24px;
        }
        .stat-card {
          display: flex;
          align-items: center;
          gap: 20px;
          padding: 20px 30px;
        }
        .stat-card::after {
          background: linear-gradient(90deg, var(--neon-purple), var(--neon-cyan));
        }
        .stat-icon-wrapper {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.05);
          width: 50px;
          height: 50px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .stat-info {
          display: flex;
          flex-direction: column;
        }
        .stat-value {
          font-family: var(--font-display);
          font-size: 1.8rem;
          font-weight: 700;
        }
        .stat-label {
          font-family: var(--font-sub);
          font-size: 1rem;
          font-weight: 600;
          color: var(--text-secondary);
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        
        /* MODULES/CATEGORIES */
        .categories-brief {
          padding: 40px 0;
        }
        .section-title {
          font-family: var(--font-display);
          font-size: 2.2rem;
          text-align: center;
          margin-bottom: 12px;
          background: linear-gradient(to right, #fff, var(--text-secondary));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .section-desc {
          font-size: 1.05rem;
          color: var(--text-secondary);
          text-align: center;
          max-width: 600px;
          margin: 0 auto 50px auto;
        }
        .module-cards {
          display: grid;
          grid-template-columns: 1fr;
          gap: 30px;
        }
        .module-card {
          display: flex;
          flex-direction: column;
          gap: 20px;
          align-items: flex-start;
          min-height: 350px;
          padding: 40px;
        }
        .card-overlay {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          opacity: 0.15;
          pointer-events: none;
          z-index: 0;
          transition: all 0.3s ease;
        }
        .tech-module::after {
          background: var(--neon-pink);
        }
        .tech-module .card-overlay {
          background-image: radial-gradient(circle at 100% 100%, var(--neon-pink) 0%, transparent 60%);
        }
        .nontech-module::after {
          background: var(--neon-cyan);
          border-color: var(--border-glow-cyan);
        }
        .nontech-module {
          border-color: var(--border-glow-cyan);
        }
        .nontech-module:hover {
          border-color: var(--neon-cyan);
          box-shadow: 0 12px 40px 0 rgba(0, 243, 255, 0.15), var(--shadow-neon-cyan);
        }
        .nontech-module .card-overlay {
          background-image: radial-gradient(circle at 100% 100%, var(--neon-cyan) 0%, transparent 60%);
        }
        .module-name {
          font-size: 1.6rem;
          margin-bottom: 5px;
          z-index: 1;
        }
        .module-text {
          font-size: 1.05rem;
          line-height: 1.6;
          color: var(--text-secondary);
          max-width: 500px;
          z-index: 1;
        }
        .module-highlights {
          display: flex;
          gap: 15px;
          flex-wrap: wrap;
          font-family: var(--font-sub);
          font-size: 1rem;
          font-weight: 700;
          color: var(--text-muted);
          z-index: 1;
          margin-bottom: auto;
        }
        
        @media (min-width: 768px) {
          .hero-title {
            font-size: 5.5rem;
          }
          .module-cards {
            grid-template-columns: 1fr 1fr;
          }
        }
        
        @media (max-width: 480px) {
          .hero-section {
            min-height: calc(100vh - 80px) !important;
            padding: 30px 0 10px 0;
          }
          .badge-wrapper {
            margin-bottom: 12px;
            padding: 4px 12px;
          }
          .hero-title {
            font-size: 2.8rem !important;
            margin-bottom: 12px;
          }
          .hero-subtitle {
            font-size: 0.95rem;
            margin-bottom: 15px;
          }
          .countdown-container {
            padding: 12px 6px;
            margin-bottom: 15px;
          }
          .countdown-timer {
            gap: 6px;
          }
          .time-block {
            min-width: 50px;
          }
          .time-num {
            font-size: 1.8rem;
          }
          .time-lbl {
            font-size: 0.65rem;
          }
          .time-colon {
            font-size: 1.4rem;
            transform: translateY(-5px);
          }
        }

        /* EVENT DATE HIGHLIGHTS */
        .hero-event-dates {
          display: flex;
          gap: 15px;
          margin-bottom: 35px;
          flex-wrap: wrap;
          justify-content: center;
          z-index: 1;
        }
        .date-pill {
          padding: 8px 18px;
          font-size: 0.9rem;
          font-weight: 700;
          display: flex;
          gap: 8px;
          align-items: center;
          font-family: var(--font-sub);
          transition: all 0.25s cubic-bezier(0.25, 0.8, 0.25, 1);
          cursor: default;
        }
        .date-pill:hover {
          transform: translateY(-2px);
        }
        .date-pill .lbl {
          color: var(--text-secondary);
          font-size: 0.75rem;
          font-family: var(--font-display);
          letter-spacing: 0.05em;
        }
        .date-pill .val {
          color: #fff;
        }
        .pill-cyan {
          border: 1px solid transparent;
          background: linear-gradient(rgba(10, 5, 24, 0.95), rgba(10, 5, 24, 0.95)) padding-box,
                      linear-gradient(135deg, #00f3ff, rgba(0, 243, 255, 0.15)) border-box;
          clip-path: polygon(10px 0%, 100% 0%, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0% 100%, 0% 10px);
          box-shadow: 0 0 10px rgba(0, 243, 255, 0.05);
        }
        .pill-cyan:hover {
          background: linear-gradient(rgba(10, 5, 24, 0.85), rgba(10, 5, 24, 0.85)) padding-box,
                      linear-gradient(135deg, #00f3ff, #0099ff) border-box;
          box-shadow: 0 0 15px rgba(0, 243, 255, 0.3);
        }
        .pill-pink {
          border: 1px solid transparent;
          background: linear-gradient(rgba(10, 5, 24, 0.95), rgba(10, 5, 24, 0.95)) padding-box,
                      linear-gradient(135deg, #ff007f, rgba(255, 0, 127, 0.15)) border-box;
          clip-path: polygon(0% 0%, calc(100% - 10px) 0%, 100% 10px, 100% 100%, 10px 100%, 0% calc(100% - 10px));
          box-shadow: 0 0 10px rgba(255, 0, 127, 0.05);
        }
        .pill-pink:hover {
          background: linear-gradient(rgba(10, 5, 24, 0.85), rgba(10, 5, 24, 0.85)) padding-box,
                      linear-gradient(135deg, #ff007f, #b92ffc) border-box;
          box-shadow: 0 0 15px rgba(255, 0, 127, 0.3);
        }
        @media (max-width: 480px) {
          .hero-event-dates {
            gap: 8px;
            flex-direction: column;
            width: 100%;
            max-width: 320px;
            margin-bottom: 15px !important;
          }
          .date-pill {
            justify-content: space-between;
          }
        }
      `}</style>
    </div>
  );
}
