import { NextResponse } from "next/server";
import { checkInUser, markEventAttendance, getRegistrations, getUsers } from "@/lib/db";

export const dynamic = "force-dynamic";

// Fetch verification status of a participant by ID or Ticket ID (Admin only)
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json({ error: "Missing userId query param." }, { status: 400 });
    }

    const [regs, users] = await Promise.all([
      getRegistrations(),
      getUsers()
    ]);

    // Find the user (either by full ID or by Ticket ID match - first 10 characters)
    const userProfile = users.find(u => 
      u.id === userId || 
      u.id.substring(0, 10).toUpperCase() === userId.toUpperCase()
    );

    if (!userProfile) {
      return NextResponse.json({ error: "Participant not found." }, { status: 404 });
    }

    // Get user registrations
    const userRegs = regs.filter(r => r.userId === userProfile.id);

    return NextResponse.json({
      user: {
        id: userProfile.id,
        name: userProfile.name,
        email: userProfile.email,
        college: userProfile.college,
        phone: userProfile.phone,
        department: userProfile.department,
        year: userProfile.year,
        role: userProfile.role,
        gateCheckedIn: userProfile.gateCheckedIn || false,
        checkedInAt: userProfile.checkedInAt || ""
      },
      registrations: userRegs.map(r => ({
        eventId: r.eventId,
        attended: r.attended || false,
        attendedAt: r.attendedAt || ""
      }))
    });
  } catch (err) {
    console.error("Verify participant error:", err);
    return NextResponse.json({ error: "System verify operation exception." }, { status: 500 });
  }
}

// Handle Gate Check-in & Event Specific Attendance check-in (Admin only)
export async function POST(request) {
  try {
    const { userId, eventId } = await request.json();

    if (!userId) {
      return NextResponse.json({ error: "Missing parameter: userId." }, { status: 400 });
    }

    if (!eventId) {
      // General Gate Check-in Mode
      const updatedUser = await checkInUser(userId);
      if (!updatedUser) {
        return NextResponse.json({ error: "Participant account not found." }, { status: 404 });
      }
      return NextResponse.json({ 
        success: true, 
        mode: "gate", 
        gateCheckedIn: true, 
        checkedInAt: updatedUser.checkedInAt 
      });
    } else {
      // Event Specific Attendance Mode
      // 1. Verify if user is registered for the selected event
      const allRegs = await getRegistrations();
      const match = allRegs.find(r => r.userId === userId && r.eventId === eventId);
      
      if (!match) {
        return NextResponse.json({ 
          error: "Access Denied: Student is NOT registered for this event." 
        }, { status: 400 });
      }

      // 2. Mark event attendance
      const updatedReg = await markEventAttendance(userId, eventId);
      if (!updatedReg) {
        return NextResponse.json({ error: "Failed to mark event attendance." }, { status: 500 });
      }

      return NextResponse.json({ 
        success: true, 
        mode: "event", 
        attended: true, 
        attendedAt: updatedReg.attendedAt 
      });
    }
  } catch (err) {
    console.error("Admin check-in API error:", err);
    return NextResponse.json({ error: "System check-in operation exception." }, { status: 500 });
  }
}
