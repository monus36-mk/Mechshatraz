import nodemailer from "nodemailer";

const smtpHost = process.env.SMTP_HOST || "smtp.gmail.com";
const smtpPort = parseInt(process.env.SMTP_PORT || "587", 10);
const smtpUser = process.env.SMTP_USER;
const smtpPass = process.env.SMTP_PASS;
const smtpFrom = process.env.SMTP_FROM || `Mechshatraz 2026 <${smtpUser}>`;

const isMockMode = !smtpUser || !smtpPass;

// Create SMTP transporter
const transporter = isMockMode
  ? null
  : nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465, // true for 465, false for 587
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

// HTML Style Template for Eclat Neon Theme
const getEmailWrapper = (title, contentHtml) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${title}</title>
  <style>
    body {
      background-color: #05010c;
      color: #e2e8f0;
      font-family: 'Courier New', Courier, monospace;
      margin: 0;
      padding: 0;
    }
    .container {
      max-width: 600px;
      margin: 20px auto;
      background: #0a0518;
      border: 1px solid #ff007f;
      box-shadow: 0 0 15px rgba(255, 0, 127, 0.2);
      border-radius: 8px;
      overflow: hidden;
      color: #ffffff;
    }
    .header {
      background: linear-gradient(135deg, #0a0518, #120224);
      padding: 30px;
      text-align: center;
      border-bottom: 2px solid #00f3ff;
    }
    .logo {
      color: #00f3ff;
      font-size: 2.2rem;
      font-weight: bold;
      text-shadow: 0 0 8px rgba(0, 243, 255, 0.6);
      margin: 0;
      letter-spacing: 2px;
    }
    .logo span {
      color: #ff007f;
      text-shadow: 0 0 8px rgba(255, 0, 127, 0.6);
    }
    .content {
      padding: 30px;
      line-height: 1.6;
      color: #ffffff;
    }
    .content p {
      color: #ffffff !important;
    }
    .title-banner {
      color: #ff007f;
      font-size: 1.4rem;
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-top: 0;
      border-left: 3px solid #ff007f;
      padding-left: 10px;
    }
    .ticket-box {
      border: 1px dashed #00f3ff;
      background: rgba(0, 243, 255, 0.03);
      padding: 20px;
      border-radius: 6px;
      margin: 25px 0;
      text-align: center;
    }
    .ticket-label {
      font-size: 0.8rem;
      color: #94a3b8;
      text-transform: uppercase;
      letter-spacing: 1px;
    }
    .ticket-id {
      font-size: 1.8rem;
      color: #00f3ff;
      font-weight: bold;
      letter-spacing: 2px;
      margin: 10px 0;
      text-shadow: 0 0 5px rgba(0, 243, 255, 0.4);
    }
    .info-grid {
      margin: 20px 0;
    }
    .info-row {
      display: flex;
      justify-content: space-between;
      border-bottom: 1px solid rgba(255, 255, 255, 0.05);
      padding: 8px 0;
      font-size: 0.9rem;
    }
    .info-lbl {
      color: #94a3b8;
    }
    .info-val {
      color: #ffffff;
      font-weight: bold;
    }
    .btn {
      display: inline-block;
      background: #ff007f;
      color: #ffffff;
      text-decoration: none;
      padding: 12px 30px;
      font-weight: bold;
      border-radius: 4px;
      margin-top: 15px;
      text-transform: uppercase;
      letter-spacing: 1px;
      box-shadow: 0 0 10px rgba(255, 0, 127, 0.4);
    }
    .footer {
      background: #05010c;
      padding: 20px;
      text-align: center;
      font-size: 0.75rem;
      color: #64748b;
      border-top: 1px solid rgba(255, 255, 255, 0.05);
    }
    .footer a {
      color: #00f3ff;
      text-decoration: none;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="logo">MECH<span>SHATRAZ</span> '26</div>
      <div style="font-size: 0.8rem; color: #94a3b8; margin-top: 5px;">DEPARTMENT OF MECHANICAL ENGINEERING, AAMEC</div>
    </div>
    <div class="content">
      ${contentHtml}
    </div>
    <div class="footer">
      <p>Mechshatraz 2026 • National Level Technical Symposium</p>
      <p>Need support? Contact organizers via <a href="https://wa.me/918973667957" target="_blank" style="color: #00f3ff; text-decoration: none;">WhatsApp</a></p>
    </div>
  </div>
</body>
</html>
`;

export async function sendWelcomeEmail(toEmail, toName, ticketId) {
  const title = "Welcome to Mechshatraz 2026 - Registration Confirmed";
  const passUrl = `http://localhost:3000/dashboard`;
  
  const contentHtml = getEmailWrapper(
    title,
    `
    <h2 class="title-banner" style="color: #00f3ff; border-left-color: #00f3ff;">Registration Confirmed</h2>
    <p style="color: #ffffff; font-size: 15px; line-height: 1.6; margin: 15px 0;">Dear <strong>${toName}</strong>,</p>
    <p style="color: #ffffff; font-size: 15px; line-height: 1.6; margin: 15px 0;">Thank you for registering for <strong>Mechshatraz 2026</strong>, the National Level Technical Symposium organized by the Department of Mechanical Engineering at AAMEC. We are pleased to welcome you as an official participant.</p>
    <p style="color: #ffffff; font-size: 15px; line-height: 1.6; margin: 15px 0;">Your registration has been successfully verified. Please find your general campus entry credentials below:</p>
    
    <div class="ticket-box">
      <div class="ticket-label">OFFICIAL GENERAL ENTRY PASS ID</div>
      <div class="ticket-id">${ticketId.substring(0, 10).toUpperCase()}</div>
      <div style="font-size: 0.85rem; color: #ff007f; font-weight: bold; letter-spacing: 0.5px;">PLEASE PRESENT THIS TICKET PASS AT THE CAMPUS ENTRANCE GATE</div>
    </div>

    <p style="color: #ffffff; font-size: 15px; line-height: 1.6; margin: 15px 0;">You can access your personalized student dashboard at any time to view your entry QR code, register for specific technical/non-technical events, and track live standings.</p>
    
    <div style="text-align: center;">
      <a href="${passUrl}" target="_blank" class="btn" style="color: #000000 !important; background-color: #00f3ff; text-decoration: none; display: inline-block; padding: 12px 30px; font-weight: bold; border-radius: 4px; text-transform: uppercase; letter-spacing: 1px; box-shadow: 0 0 10px rgba(0, 243, 255, 0.4);">Access Student Dashboard</a>
    </div>
    `
  );

  if (isMockMode) {
    console.log(`\n======================================================`);
    console.log(`>>> [MOCK EMAIL DIALOUT] WELCOME EMAIL SENT`);
    console.log(`>>> TO: ${toEmail} (${toName})`);
    console.log(`>>> TICKET ID: ${ticketId}`);
    console.log(`======================================================\n`);
    return { success: true, mock: true };
  }

  try {
    const info = await transporter.sendMail({
      from: smtpFrom,
      to: toEmail,
      subject: title,
      html: contentHtml,
    });
    console.log("Nodemailer welcome email sent successfully:", info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (err) {
    console.error("Nodemailer welcome email failed:", err);
    return { success: false, error: err.message };
  }
}

export async function sendEventConfirmationEmail(toEmail, toName, event) {
  const title = `Mechshatraz 2026 - Event Registration Confirmed: ${event.title}`;
  const passUrl = `http://localhost:3000/dashboard`;
  
  const coordinatorsHtml = (event.coordinators || []).map(c => 
    `<div>${c.name} (${c.phone})</div>`
  ).join("") || "N/A";

  const contentHtml = getEmailWrapper(
    title,
    `
    <h2 class="title-banner" style="color: #ff007f; border-left-color: #ff007f;">Event Registration Confirmed</h2>
    <p style="color: #ffffff; font-size: 15px; line-height: 1.6; margin: 15px 0;">Dear <strong>${toName}</strong>,</p>
    <p style="color: #ffffff; font-size: 15px; line-height: 1.6; margin: 15px 0;">Your seat for the event <strong>${event.title}</strong> has been successfully reserved. Below are the event schedules and venue details for your reference:</p>

    <table style="width: 100%; border-collapse: collapse; margin: 20px 0; font-family: 'Courier New', Courier, monospace;">
      <tr style="border-bottom: 1px solid rgba(255, 255, 255, 0.05);">
        <td style="padding: 10px 0; color: #94a3b8; font-size: 0.85rem; width: 40%; text-transform: uppercase;">Event Name</td>
        <td style="padding: 10px 0; color: #ff007f; font-size: 0.9rem; font-weight: bold; text-align: right; text-transform: uppercase;">${event.title}</td>
      </tr>
      <tr style="border-bottom: 1px solid rgba(255, 255, 255, 0.05);">
        <td style="padding: 10px 0; color: #94a3b8; font-size: 0.85rem; width: 40%; text-transform: uppercase;">Event Category</td>
        <td style="padding: 10px 0; color: #ffffff; font-size: 0.9rem; font-weight: bold; text-align: right; text-transform: uppercase;">${event.category}</td>
      </tr>
      <tr style="border-bottom: 1px solid rgba(255, 255, 255, 0.05);">
        <td style="padding: 10px 0; color: #94a3b8; font-size: 0.85rem; width: 40%; text-transform: uppercase;">Event Venue</td>
        <td style="padding: 10px 0; color: #ffffff; font-size: 0.9rem; font-weight: bold; text-align: right;">${event.venue || "TBA"}</td>
      </tr>
      <tr style="border-bottom: 1px solid rgba(255, 255, 255, 0.05);">
        <td style="padding: 10px 0; color: #94a3b8; font-size: 0.85rem; width: 40%; text-transform: uppercase;">Scheduled Time</td>
        <td style="padding: 10px 0; color: #ffffff; font-size: 0.9rem; font-weight: bold; text-align: right;">${event.time || "TBA"}</td>
      </tr>
      <tr style="border-bottom: 1px solid rgba(255, 255, 255, 0.05);">
        <td style="padding: 10px 0; color: #94a3b8; font-size: 0.85rem; width: 40%; text-transform: uppercase; vertical-align: top;">Event Coordinators</td>
        <td style="padding: 10px 0; color: #00f3ff; font-size: 0.85rem; font-weight: bold; text-align: right; line-height: 1.4;">
          ${coordinatorsHtml}
        </td>
      </tr>
    </table>

    <p style="color: #ffffff; font-size: 15px; line-height: 1.6; margin: 15px 0;">Please arrive at the venue at least 15 minutes before the start time. You will need to show your entry pass QR code to the coordinators at the venue entrance to record your attendance.</p>
    
    <div style="text-align: center;">
      <a href="${passUrl}" target="_blank" class="btn" style="color: #000000 !important; background-color: #ff007f; text-decoration: none; display: inline-block; padding: 12px 30px; font-weight: bold; border-radius: 4px; text-transform: uppercase; letter-spacing: 1px; box-shadow: 0 0 10px rgba(255, 0, 127, 0.4);">View Digital Pass QR</a>
    </div>
    `
  );

  if (isMockMode) {
    console.log(`\n======================================================`);
    console.log(`>>> [MOCK EMAIL DIALOUT] EVENT REGISTRATION EMAIL SENT`);
    console.log(`>>> TO: ${toEmail} (${toName})`);
    console.log(`>>> EVENT: ${event.title} (${event.category})`);
    console.log(`======================================================\n`);
    return { success: true, mock: true };
  }

  try {
    const info = await transporter.sendMail({
      from: smtpFrom,
      to: toEmail,
      subject: title,
      html: contentHtml,
    });
    console.log("Nodemailer event confirmation email sent successfully:", info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (err) {
    console.error("Nodemailer event confirmation email failed:", err);
    return { success: false, error: err.message };
  }
}

export async function sendCertificateEmail(toEmail, toName, eventTitle, certificateUrl) {
  const title = `Mechshatraz 2026 - Certificate of Participation: ${eventTitle}`;
  
  const contentHtml = getEmailWrapper(
    title,
    `
    <h2 class="title-banner" style="color: #00f3ff; border-left-color: #00f3ff;">Certificate of Participation Issued</h2>
    <p style="color: #ffffff; font-size: 15px; line-height: 1.6; margin: 15px 0;">Dear <strong>${toName}</strong>,</p>
    <p style="color: #ffffff; font-size: 15px; line-height: 1.6; margin: 15px 0;">Thank you for your active participation in <strong>${eventTitle}</strong> at <strong>Mechshatraz 2026</strong>, organized by the Department of Mechanical Engineering, AAMEC.</p>
    <p style="color: #ffffff; font-size: 15px; line-height: 1.6; margin: 15px 0;">We are pleased to inform you that your official Certificate of Participation has been issued by the symposium committee and is now ready for download:</p>
    
    <div style="text-align: center; margin: 30px 0;">
      <a href="${certificateUrl}" target="_blank" class="btn" style="color: #000000 !important; background-color: #00f3ff; text-decoration: none; display: inline-block; padding: 12px 30px; font-weight: bold; border-radius: 4px; text-transform: uppercase; letter-spacing: 1px; box-shadow: 0 0 10px rgba(0, 243, 255, 0.4);">Download Certificate</a>
    </div>

    <p style="color: #ffffff; font-size: 15px; line-height: 1.6; margin: 15px 0;">You can also log in to your student dashboard at any time to view and download all your certificates manually.</p>
    `
  );

  if (isMockMode) {
    console.log(`\n======================================================`);
    console.log(`>>> [MOCK EMAIL DIALOUT] CERTIFICATE EMAIL SENT`);
    console.log(`>>> TO: ${toEmail} (${toName})`);
    console.log(`>>> EVENT: ${eventTitle}`);
    console.log(`>>> URL: ${certificateUrl}`);
    console.log(`======================================================\n`);
    return { success: true, mock: true };
  }

  try {
    const info = await transporter.sendMail({
      from: smtpFrom,
      to: toEmail,
      subject: title,
      html: contentHtml,
    });
    console.log("Nodemailer certificate email sent successfully:", info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (err) {
    console.error("Nodemailer certificate email failed:", err);
    return { success: false, error: err.message };
  }
}

export async function sendResultsDeclaredEmail(toEmail, toName, eventTitle, winnerName1st, winnerName2nd, winnerName3rd) {
  const title = `Mechshatraz 2026 - Results Declared: ${eventTitle}`;
  
  const contentHtml = getEmailWrapper(
    title,
    `
    <h2 class="title-banner" style="color: #ff007f; border-left-color: #ff007f;">Symposium Standings & Results</h2>
    <p style="color: #ffffff; font-size: 15px; line-height: 1.6; margin: 15px 0;">Dear <strong>${toName}</strong>,</p>
    <p style="color: #ffffff; font-size: 15px; line-height: 1.6; margin: 15px 0;">We are pleased to announce that the official results and podium standings for the event <strong>${eventTitle}</strong> have been declared by the jury panel:</p>

    <table style="width: 100%; border-collapse: collapse; margin: 20px 0; font-family: 'Courier New', Courier, monospace;">
      <tr style="border-bottom: 1px solid rgba(255, 255, 255, 0.05);">
        <td style="padding: 10px 0; color: #00f3ff; font-size: 0.85rem; width: 50%; font-weight: bold; text-transform: uppercase;">1st Place (🏆 Winner)</td>
        <td style="padding: 10px 0; color: #00f3ff; font-size: 0.9rem; font-weight: bold; text-align: right;">${winnerName1st ? winnerName1st.toUpperCase() : "N/A"}</td>
      </tr>
      <tr style="border-bottom: 1px solid rgba(255, 255, 255, 0.05);">
        <td style="padding: 10px 0; color: #ff007f; font-size: 0.85rem; width: 50%; font-weight: bold; text-transform: uppercase;">2nd Place</td>
        <td style="padding: 10px 0; color: #ff007f; font-size: 0.9rem; font-weight: bold; text-align: right;">${winnerName2nd ? winnerName2nd.toUpperCase() : "N/A"}</td>
      </tr>
      <tr style="border-bottom: 1px solid rgba(255, 255, 255, 0.05);">
        <td style="padding: 10px 0; color: #ffe600; font-size: 0.85rem; width: 50%; font-weight: bold; text-transform: uppercase;">3rd Place</td>
        <td style="padding: 10px 0; color: #ffe600; font-size: 0.9rem; font-weight: bold; text-align: right;">${winnerName3rd ? winnerName3rd.toUpperCase() : "N/A"}</td>
      </tr>
    </table>

    <p style="color: #ffffff; font-size: 15px; line-height: 1.6; margin: 15px 0;">Congratulations to the winners! You can check the complete event scoreboard and other standings by visiting the results standings page:</p>
    <div style="text-align: center; margin-top: 20px;">
      <a href="http://localhost:3000/results" target="_blank" class="btn" style="color: #000000 !important; background-color: #ff007f; text-decoration: none; display: inline-block; padding: 12px 30px; font-weight: bold; border-radius: 4px; text-transform: uppercase; letter-spacing: 1px; box-shadow: 0 0 10px rgba(255, 0, 127, 0.4);">View Scoreboard</a>
    </div>
    `
  );

  if (isMockMode) {
    console.log(`\n======================================================`);
    console.log(`>>> [MOCK EMAIL DIALOUT] RESULTS DECLARED EMAIL SENT`);
    console.log(`>>> TO: ${toEmail}`);
    console.log(`>>> EVENT: ${eventTitle}`);
    console.log(`======================================================\n`);
    return { success: true, mock: true };
  }

  try {
    const info = await transporter.sendMail({
      from: smtpFrom,
      to: toEmail,
      subject: title,
      html: contentHtml,
    });
    console.log("Nodemailer results declared email sent successfully:", info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (err) {
    console.error("Nodemailer results email failed:", err);
    return { success: false, error: err.message };
  }
}
