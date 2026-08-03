import { NextResponse } from "next/server";
import { sendWelcomeEmail } from "@/lib/email";

export async function GET(request) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const email = searchParams.get("email") || "shinchan36mk@gmail.com";
    
    // Check SMTP Env values first (masking passwords)
    const envStatus = {
      SMTP_HOST: process.env.SMTP_HOST || "not set",
      SMTP_PORT: process.env.SMTP_PORT || "not set",
      SMTP_USER: process.env.SMTP_USER || "not set",
      SMTP_PASS: process.env.SMTP_PASS ? "PRESENT (MASKED)" : "not set",
      SMTP_FROM: process.env.SMTP_FROM || "not set",
    };

    const res = await sendWelcomeEmail(email, "Test Recipient", "test_id_12345");
    return NextResponse.json({
      message: "SMTP Diagnostic Run",
      envStatus,
      result: res
    });
  } catch (err) {
    return NextResponse.json({
      error: err.message,
      stack: err.stack
    }, { status: 500 });
  }
}
