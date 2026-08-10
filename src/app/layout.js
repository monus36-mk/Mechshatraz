import "./globals.css";
import Navbar from "./components/Navbar";

export const metadata = {
  title: "MECHSHATRAZ '26 | College Symposium",
  description: "Experience the ultimate mechanical engineering symposium at MECHSHATRAZ '26. Register, compete, and conquer.",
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
          {/* Glowing footer */}
          <footer className="footer-container">
            <div className="footer-content">
              {/* Left Column: Brand, College & Credits */}
              <div className="footer-info">
                <div className="footer-brand">
                  MECH<span className="text-neon-pink">SHATRAZ</span> '26 | Department of Mechanical Engineering, AAMEC
                </div>
                <div className="footer-subtext">
                  National Level Technical Symposium
                </div>
                <div className="footer-credits-top" style={{ marginTop: "12px", fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                  Designed & Developed by <span className="text-neon-cyan" style={{ fontWeight: "bold" }}>Monus Kumar Karunanithi</span>
                </div>
              </div>
              
              {/* Right Column: Contact details */}
              <div className="footer-contact">
                <div className="contact-item">
                  <span className="contact-label">EMAIL US:</span>
                  <a href="mailto:rare36monus@gmail.com" className="contact-link text-neon-cyan">rare36monus@gmail.com</a>
                </div>
                <div className="contact-item">
                  <span className="contact-label">WHATSAPP:</span>
                  <a 
                    href="https://wa.me/918973667957?text=Hello%20Monus,%20I%20saw%20the%20Mechshatraz%20website%20and%20would%20like%20to%20discuss%20a%20website%20proposal%20for%20our%20event." 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="contact-link text-neon-pink"
                  >
                    +91 89736 67957
                  </a>
                </div>
              </div>
            </div>
            
            {/* Bottom Credits bar */}
            <div className="footer-bottom">
              <div className="footer-proposal-cta" style={{ width: "100%", justifyContent: "center" }}>
                <span className="cta-text">Want a website for your college event?</span>
                <a 
                  href="https://wa.me/918973667957?text=Hello%20Monus,%20I%20saw%20the%20Mechshatraz%20website%20and%20would%20like%20to%20get%20a%20website%20proposal%20for%20our%20own%20college/event." 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="btn-cyber btn-whatsapp cta-btn"
                  style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
                >
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.455 5.703 1.456h.004c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                  <span>Enquire via WhatsApp</span>
                </a>
            </div>
          </div>
        </footer>
        </div>
      </body>
    </html>
  );
}
