import { NextResponse } from "next/server";
import {
  checkRateLimit,
  createVerificationCode,
  getAllowedAdminEmails,
  isEmailAllowed,
  verifyCsrfOrigin,
} from "@/lib/auth";
import { getClientIp, logAuditEvent, parseJsonBody } from "@/lib/security";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const GENERIC_SENT_MESSAGE =
  "If this email address is authorized for ALOY PROJECTS studio access, a 6-digit verification code has been sent.";

export async function POST(request: Request) {
  if (!verifyCsrfOrigin(request)) {
    return NextResponse.json(
      { ok: false, message: "Invalid request origin." },
      { status: 403 }
    );
  }

  const parsed = await parseJsonBody<{ email?: string }>(request, 4096);
  if (!parsed.ok) return parsed.response;

  const email = (parsed.data.email ?? "").trim().toLowerCase();
  if (!EMAIL_REGEX.test(email) || email.length > 254) {
    return NextResponse.json(
      { ok: false, message: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  const clientIp = getClientIp(request);

  // Rate limit per IP + per email to resist brute force & email flooding
  const ipRl = await checkRateLimit(`otp-req-ip:${clientIp}`, 12, 15 * 60 * 1000);
  const emailRl = await checkRateLimit(
    `otp-req:${clientIp}:${email}`,
    6,
    15 * 60 * 1000
  );
  if (!ipRl.allowed || !emailRl.allowed) {
    const retry = Math.max(ipRl.retryAfterSec, emailRl.retryAfterSec);
    await logAuditEvent("rate_limit_triggered", email, request, "OTP request rate-limited");
    return NextResponse.json(
      {
        ok: false,
        message: `Too many login attempts. Please wait ${retry} seconds before trying again.`,
      },
      { status: 429 }
    );
  }

  // Production safety: if no approved emails are configured, admin access stays disabled
  if (getAllowedAdminEmails().length === 0) {
    return NextResponse.json(
      { ok: false, message: "Studio administration is currently disabled." },
      { status: 503 }
    );
  }

  // Anti-enumeration: never disclose whether an email is on the allowlist
  if (!isEmailAllowed(email)) {
    await logAuditEvent(
      "auth_login_rejected",
      email,
      request,
      "Unapproved email attempted OTP sign-in"
    );
    return NextResponse.json({ ok: true, message: GENERIC_SENT_MESSAGE });
  }

  const { code } = await createVerificationCode(email);
  await logAuditEvent("auth_code_requested", email, request, "OTP generated");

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
      signal: AbortSignal.timeout(8000),
    });

    if (!emailRes.ok) {
      await logAuditEvent(
        "auth_email_error",
        email,
        request,
        `Resend returned HTTP ${emailRes.status}`
      );
      return NextResponse.json(
        {
          ok: false,
          message: "Unable to deliver verification email right now. Please try again shortly.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true, message: GENERIC_SENT_MESSAGE });
  }

  // Strictly non-production local dev preview only
  if (
    process.env.NODE_ENV !== "production" &&
    process.env.ALLOW_DEV_OTP_PREVIEW === "true"
  ) {
    return NextResponse.json({
      ok: true,
      message: GENERIC_SENT_MESSAGE,
      devPreviewCode: code,
    });
  }

  return NextResponse.json(
    { ok: false, message: "Authentication email service is not configured." },
    { status: 503 }
  );
}
