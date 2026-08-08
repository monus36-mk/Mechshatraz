"use client";

import { useState, useEffect } from "react";

export default function PreloaderWrapper({ children }) {
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [showPreloader, setShowPreloader] = useState(true);

  // Fast preloader logic (300ms boot animation)
  useEffect(() => {
    const interval = setInterval(() => {
      setLoadingProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => setShowPreloader(false), 100);
          return 100;
        }
        const step = Math.floor(Math.random() * 20) + 15; // 15% - 35% steps
        return Math.min(prev + step, 100);
      });
    }, 45); // 45ms ticks

    return () => clearInterval(interval);
  }, []);

  if (showPreloader) {
    return (
      <div className="preloader-container">
        <div className="preloader-content">
          <div className="preloader-logo text-neon-pink glitch-text" data-text="ECLAT 2026">
            ECLAT 2026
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
            {loadingProgress >= 90 && ">> Eclat system online. Launching..."}
          </div>
        </div>
      </div>
    );
  }

  return children;
}
