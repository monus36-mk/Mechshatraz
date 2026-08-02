import { NextResponse } from "next/server";
import { updateCertificate, getUsers, getDbEvents } from "@/lib/db";
import { sendCertificateEmail } from "@/lib/email";

export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    const { userId, eventId, certificateUrl } = await request.json();

    if (!userId || !eventId || !certificateUrl) {
      return NextResponse.json({ error: "Missing parameters." }, { status: 400 });
    }

    // 1. Update the certificate URL in database
    const updated = await updateCertificate(userId, eventId, certificateUrl);

    // 2. Fetch User and Event details for email dispatch
    const [users, events] = await Promise.all([
      getUsers(),
      getDbEvents()
    ]);

    const user = users.find(u => u.id === userId);
    const event = events.find(e => e.id === eventId);

    if (user && event) {
      // Send the certificate email
      try {
        await sendCertificateEmail(user.email, user.name, event.title, certificateUrl);
      } catch (emailErr) {
        console.error("Async certificate email dispatch failed:", emailErr);
      }
    }

    return NextResponse.json({ success: true, registration: updated }, { status: 200 });
  } catch (err) {
    console.error("Save certificate API error:", err);
    return NextResponse.json({ error: err.message || "Failed to update certificate." }, { status: 500 });
  }
}
