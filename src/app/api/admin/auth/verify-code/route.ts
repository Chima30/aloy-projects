import { NextResponse } from "next/server";
import {
  attachSessionCookie,
  checkRateLimit,
  createAdminSession,
  verifyCsrfOrigin,
  verifyOneTimeCode,
} from "@/lib/auth";
import { getClientIp, logAuditEvent, parseJsonBody } from "@/lib/security";

export async function POST(request: Request) {
  if (!verifyCsrfOrigin(request)) {
    return NextResponse.json(
      { ok: false, message: "Invalid request origin." },
      { status: 403 }
    );
  }

  const parsed = await parseJsonBody<{ email?: string; code?: string }>(
    request,
    4096
  );
  if (!parsed.ok) return parsed.response;

  const email = (parsed.data.email ?? "").trim().toLowerCase();
  const code = (parsed.data.code ?? "").trim();

  if (!email || !/^\d{6}$/.test(code)) {
    return NextResponse.json(
      { ok: false, message: "Please enter a valid 6-digit verification code." },
      { status: 400 }
    );
  }

  const clientIp = getClientIp(request);
  const rl = await checkRateLimit(
    `otp-verify:${clientIp}:${email}`,
    8,
    15 * 60 * 1000
  );
  if (!rl.allowed) {
    await logAuditEvent(
      "rate_limit_triggered",
      email,
      request,
      "OTP verification rate-limited"
    );
    return NextResponse.json(
      {
        ok: false,
        message: `Too many verification attempts. Please try again in ${rl.retryAfterSec} seconds.`,
      },
      { status: 429 }
    );
  }

  const verified = await verifyOneTimeCode(email, code);
  if (!verified.ok) {
    await logAuditEvent(
      "auth_login_failed",
      email,
      request,
      "Invalid, expired, or unauthorized OTP attempt"
    );
    return NextResponse.json(
      { ok: false, message: "Invalid or expired verification code." },
      { status: 401 }
    );
  }

  const { token, expiresAt } = await createAdminSession(email);
  await logAuditEvent("auth_login_success", email, request, "Session issued");

  const response = NextResponse.json({
    ok: true,
    email,
    message: "Signed in successfully.",
  });
  attachSessionCookie(response, token, expiresAt);
  return response;
}
