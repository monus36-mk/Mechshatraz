import "./globals.css";
import Navbar from "./components/Navbar";

export const metadata = {
  title: "VoltX 2026 | College Symposium",
  description: "Experience the ultimate technical and non-technical showdown at VoltX 2026. Register, compete, and conquer.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {/* Retro scanline overlay */}
        <div className="scanlines"></div>
        
        <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
          {/* Top navigation */}
          <Navbar />
          
          {/* Main content viewport */}
          <main style={{ flexGrow: 1, position: "relative" }}>
            {children}
          </main>
          
          {/* Glowing footer */}
          <footer className="footer-container">
            <div className="footer-content">
              <div className="footer-brand">
                <span className="text-neon-pink">VoltX 2026</span> | Department of EEE, AAMEC
              </div>
              <div className="footer-credits">
                Designed & Developed by <span className="text-neon-cyan">Monus Kumar Karunanithi</span>
              </div>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
