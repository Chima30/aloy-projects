import { NextResponse } from "next/server";
import {
  attachSessionCookie,
  checkRateLimit,
  createAdminSession,
  verifyCsrfOrigin,
  verifyOneTimeCode,
} from "@/lib/auth";

export async function POST(request: Request) {
  if (!verifyCsrfOrigin(request)) {
    return NextResponse.json(
      { ok: false, message: "Invalid request origin." },
      { status: 403 }
    );
  }

  let body: { email?: string; code?: string };
  try {
    body = (await request.json()) as { email?: string; code?: string };
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid request payload." },
      { status: 400 }
    );
  }

  const email = (body.email ?? "").trim().toLowerCase();
  const code = (body.code ?? "").trim();

  if (!email || !/^\d{6}$/.test(code)) {
    return NextResponse.json(
      { ok: false, message: "Please enter a valid 6-digit verification code." },
      { status: 400 }
    );
  }

  const clientIp =
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "local";

  const rl = await checkRateLimit(`otp-verify:${clientIp}:${email}`, 10, 15 * 60 * 1000);
  if (!rl.allowed) {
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
    return NextResponse.json(
      { ok: false, message: verified.error || "Invalid verification code." },
      { status: 401 }
    );
  }

  const { token, expiresAt } = await createAdminSession(email);
  const response = NextResponse.json({
    ok: true,
    email,
    message: "Signed in successfully.",
  });
  attachSessionCookie(response, token, expiresAt);
  return response;
}
