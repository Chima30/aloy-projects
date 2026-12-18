import { NextResponse } from "next/server";
import {
  checkRateLimit,
  createVerificationCode,
  getAllowedAdminEmails,
  isEmailAllowed,
  verifyCsrfOrigin,
} from "@/lib/auth";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  if (!verifyCsrfOrigin(request)) {
    return NextResponse.json(
      { ok: false, message: "Invalid request origin." },
      { status: 403 }
    );
  }

  let body: { email?: string };
  try {
    body = (await request.json()) as { email?: string };
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid request payload." },
      { status: 400 }
    );
  }

  const email = (body.email ?? "").trim().toLowerCase();
  if (!EMAIL_REGEX.test(email)) {
    return NextResponse.json(
      { ok: false, message: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  // Rate limit: max 6 code requests per 15 minutes per email/IP
  const clientIp =
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "local";

  const rl = await checkRateLimit(`otp-req:${clientIp}:${email}`, 6, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      {
        ok: false,
        message: `Too many login attempts. Please wait ${rl.retryAfterSec} seconds before trying again.`,
      },
      { status: 429 }
    );
  }

  if (getAllowedAdminEmails().length === 0) {
    return NextResponse.json(
      {
        ok: false,
        message:
          "Owner email allowlist is not configured yet. Set ADMIN_ALLOWED_EMAILS in environment variables.",
      },
      { status: 503 }
    );
  }

  if (!isEmailAllowed(email)) {
    return NextResponse.json(
      {
        ok: false,
        message:
          "This email address is not authorized to access the ALOY PROJECTS studio dashboard.",
      },
      { status: 403 }
    );
  }

  const { code } = await createVerificationCode(email);

  const resendApiKey = process.env.RESEND_API_KEY;
  const fromEmail =
    process.env.AUTH_FROM_EMAIL ||
    process.env.CONTACT_FROM_EMAIL ||
    "ALOY PROJECTS Studio <onboarding@resend.dev>";

  if (resendApiKey) {
    const emailRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [email],
        subject: "ALOY PROJECTS — Your One-Time Studio Sign-In Code",
        text: [
          "ALOY PROJECTS — Studio Administration",
          "",
          `Your one-time verification code is: ${code}`,
          "",
          "This code expires in 10 minutes and can only be used once.",
          "If you did not request this sign-in, you can safely ignore this email.",
        ].join("\n"),
      }),
    });

    if (!emailRes.ok) {
      return NextResponse.json(
        {
          ok: false,
          message:
            "Unable to deliver the verification code email right now. Please check email provider settings.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      message: "A 6-digit verification code has been sent to your approved email.",
    });
  }

  // Local testing mode (only when ALLOW_DEV_OTP_PREVIEW=true in local env)
  if (process.env.ALLOW_DEV_OTP_PREVIEW === "true") {
    console.info(`[ALOY ADMIN OTP] ${email} -> ${code}`);
    return NextResponse.json({
      ok: true,
      message:
        "Local preview mode active (RESEND_API_KEY not configured). Use the one-time code below to sign in.",
      devPreviewCode: code,
    });
  }

  return NextResponse.json(
    {
      ok: false,
      message:
        "Email delivery is not configured (set RESEND_API_KEY for production OTP email delivery).",
    },
    { status: 503 }
  );
}
