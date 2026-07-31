import { NextResponse } from "next/server";
import { getRegistrations, saveRegistration, deleteRegistration } from "@/lib/db";

// Fetch user registrations
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json({ error: "Missing userId query param." }, { status: 400 });
    }

    const allRegs = await getRegistrations();
    const userRegs = allRegs.filter(r => r.userId === userId).map(r => r.eventId);

    return NextResponse.json({ registrations: userRegs });
  } catch (err) {
    console.error("Get registrations API error:", err);
    return NextResponse.json({ error: "Database read failure." }, { status: 500 });
  }
}

// Add event registration
export async function POST(request) {
  try {
    // Check if registration period has ended (September 5, 2026)
    if (new Date() > new Date("2026-09-05T23:59:59")) {
      return NextResponse.json({ error: "Registration period has ended." }, { status: 400 });
    }

    const { userId, eventId } = await request.json();

    if (!userId || !eventId) {
      return NextResponse.json({ error: "Missing parameters." }, { status: 400 });
    }

    const saved = await saveRegistration(userId, eventId);
    return NextResponse.json({ registration: saved }, { status: 201 });
  } catch (err) {
    console.error("Register event API error:", err);
    return NextResponse.json({ error: "Database write failure." }, { status: 500 });
  }
}

// Remove event registration
export async function DELETE(request) {
  try {
    const { userId, eventId } = await request.json();

    if (!userId || !eventId) {
      return NextResponse.json({ error: "Missing parameters." }, { status: 400 });
    }

    await deleteRegistration(userId, eventId);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Delete registration API error:", err);
    return NextResponse.json({ error: "Database deletion failure." }, { status: 500 });
  }
}
