import { NextResponse } from "next/server";
import { getUserByEmail } from "@/lib/db";

export async function POST(request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ error: "Missing email or password." }, { status: 400 });
    }

    const user = await getUserByEmail(email);

    if (!user || user.password !== password) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    // Success response - return user details (omit password)
    const { password: _, ...userWithoutPassword } = user;
    
    // Set simple cookie
    const response = NextResponse.json({ user: userWithoutPassword });
    response.cookies.set("eclat_session", user.id, {
      path: "/",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7 // 1 week
    });

    return response;
  } catch (err) {
    console.error("Login API error:", err);
    return NextResponse.json({ error: "System authentication fault." }, { status: 500 });
  }
}
