import { NextResponse } from "next/server";
import { getResults, saveResult, getRegistrations, getUsers, getDbEvents } from "@/lib/db";
import { sendResultsDeclaredEmail } from "@/lib/email";

export const dynamic = "force-dynamic";

// Fetch all event winners results
export async function GET() {
  try {
    const results = await getResults();
    return NextResponse.json({ results });
  } catch (err) {
    console.error("Fetch results API error:", err);
    return NextResponse.json({ error: "Failed to load standings scoreboard." }, { status: 500 });
  }
}

// Update winners standings (Admin only)
export async function POST(request) {
  try {
    const { eventId, winner1st, winner2nd, winner3rd } = await request.json();

    if (!eventId) {
      return NextResponse.json({ error: "Event ID is required." }, { status: 400 });
    }

    const saved = await saveResult(eventId, { winner1st, winner2nd, winner3rd });

    // Auto dispatch results emails to all event participants
    try {
      const [regs, users, events] = await Promise.all([
        getRegistrations(),
        getUsers(),
        getDbEvents()
      ]);

      const matchedEvent = events.find(e => e.id === eventId);
      const eventTitle = matchedEvent ? matchedEvent.title : eventId;

      // Filter users who registered for this event
      const eventParticipants = regs
        .filter(r => r.eventId === eventId)
        .map(r => users.find(u => u.id === r.userId))
        .filter(Boolean);

      // Trigger email promises
      const emailPromises = eventParticipants.map(u => 
        sendResultsDeclaredEmail(u.email, u.name, eventTitle, winner1st, winner2nd, winner3rd)
          .catch(err => console.error(`Error sending results email to ${u.email}:`, err))
      );

      // Run in background without blocking API response
      Promise.all(emailPromises).then(() => {
        console.log(`All results emails sent for event ${eventTitle}.`);
      });

    } catch (emailTriggerErr) {
      console.error("Failed to trigger results emails:", emailTriggerErr);
    }

    return NextResponse.json({ result: saved }, { status: 200 });
  } catch (err) {
    console.error("Save results API error:", err);
    return NextResponse.json({ error: "Failed to write standings data." }, { status: 500 });
  }
}
