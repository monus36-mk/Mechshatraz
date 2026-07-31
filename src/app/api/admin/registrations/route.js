import { NextResponse } from "next/server";
import { getRegistrations, getUsers } from "@/lib/db";

export const dynamic = "force-dynamic";

// Fetch all event registrations with user profiles mapped (Admin only)
export async function GET() {
  try {
    const [regs, users] = await Promise.all([
      getRegistrations(),
      getUsers()
    ]);

    const usersMap = {};
    users.forEach((u) => {
      const { password, ...safeUser } = u;
      usersMap[u.id] = safeUser;
    });

    const mappedRegs = regs.map((r) => ({
      ...r,
      user: usersMap[r.userId] || null
    }));

    return NextResponse.json({ registrations: mappedRegs });
  } catch (err) {
    console.error("Admin registrations API error:", err);
    return NextResponse.json({ error: "System query exception." }, { status: 500 });
  }
}
