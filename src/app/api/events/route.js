import { NextResponse } from "next/server";
import { getDbEvents, saveDbEvent } from "@/lib/db";
import { events as defaultEvents } from "@/lib/eventsData";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    let list = await getDbEvents();
    if (!list || list.length === 0) {
      console.log(">>> Database events empty. Seeding defaults...");
      const promises = defaultEvents.map(e => saveDbEvent(e));
      await Promise.all(promises);
      list = await getDbEvents();
    }
    return NextResponse.json({ events: list });
  } catch (err) {
    console.error("Events GET API error:", err);
    return NextResponse.json({ error: "Query failed." }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { event } = body;
    if (!event || !event.id) {
      return NextResponse.json({ error: "Missing event parameters." }, { status: 400 });
    }

    const updated = await saveDbEvent(event);
    return NextResponse.json({ success: true, event: updated });
  } catch (err) {
    console.error("Events POST API error:", err);
    return NextResponse.json({ error: "Write failed." }, { status: 500 });
  }
}
