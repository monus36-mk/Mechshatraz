import { NextResponse } from "next/server";
import { saveUser } from "@/lib/db";
import { sendWelcomeEmail } from "@/lib/email";

export async function POST(request) {
  try {
    const { name, email, college, phone, password, department, year } = await request.json();

    if (!name || !email || !college || !phone || !password || !department || !year) {
      return NextResponse.json({ error: "All profile fields are required." }, { status: 400 });
    }

    // Default role for sign-ups is "user"
    const userRole = "user";

    const newUser = await saveUser({
      name,
      email,
      college,
      phone,
      password,
      department,
      year,
      role: userRole
    });

    // Fire welcome pass email
    try {
      await sendWelcomeEmail(newUser.email, newUser.name, newUser.id);
    } catch (e) {
      console.error("Welcome email async dispatch exception:", e);
    }

    const { password: _, ...userWithoutPassword } = newUser;

    // Set cookie session
    const response = NextResponse.json({ user: userWithoutPassword }, { status: 201 });
    response.cookies.set("voltx_session", newUser.id, {
      path: "/",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7
    });

    return response;
  } catch (err) {
    console.error("Register API error:", err);
    return NextResponse.json({ error: err.message || "Registry database failure." }, { status: 400 });
  }
}
