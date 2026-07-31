import { NextResponse } from "next/server";
import { getResults, saveResult } from "@/lib/db";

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
    return NextResponse.json({ result: saved }, { status: 200 });
  } catch (err) {
    console.error("Save results API error:", err);
    return NextResponse.json({ error: "Failed to write standings data." }, { status: 500 });
  }
}
