import { NextResponse } from "next/server";
import { getRegistrations, getUsers, deleteRegistration } from "@/lib/db";

export const dynamic = "force-dynamic";

// Fetch all event registrations with user profiles mapped (Admin only)
export async function GET() {
  try {
    const [regs, users] = await Promise.all([
      getRegistrations(),
      getUsers()
    ]);

    const safeUsers = [];
    const usersMap = {};
    users.forEach((u) => {
      const { password, ...safeUser } = u;
      usersMap[u.id] = safeUser;
      safeUsers.push(safeUser);
    });

    const mappedRegs = regs.map((r) => ({
      ...r,
      user: usersMap[r.userId] || null
    }));

    return NextResponse.json({ registrations: mappedRegs, users: safeUsers });
  } catch (err) {
    console.error("Admin registrations API error:", err);
    return NextResponse.json({ error: "System query exception." }, { status: 500 });
  }
}

// Delete an event registration (Admin only)
export async function DELETE(request) {
  try {
    const { userId, eventId } = await request.json();
    if (!userId || !eventId) {
      return NextResponse.json({ error: "Missing userId or eventId." }, { status: 400 });
    }
    
    await deleteRegistration(userId, eventId);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Admin delete registration API error:", err);
    return NextResponse.json({ error: "System mutation exception." }, { status: 500 });
  }
}
