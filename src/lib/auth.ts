import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { dbQuery } from "@/lib/db";

export const SESSION_COOKIE_NAME = "aloy_admin_session";
const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours (short-lived, revocable)
const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
const MAX_OTP_ATTEMPTS = 5;

function getAuthSecret(): string {
  const envSecret = process.env.ADMIN_SESSION_SECRET;
  if (envSecret && envSecret.length >= 24) {
    return envSecret;
  }
  // Stable per-process fallback for local development only
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "ADMIN_SESSION_SECRET environment variable must be set (min 24 chars) in production."
    );
  }
  return "aloy-local-dev-ephemeral-secret-configure-in-env";
}

export function getAllowedAdminEmails(): string[] {
  const raw = process.env.ADMIN_ALLOWED_EMAILS ?? "";
  return raw
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function isEmailAllowed(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  const allowlist = getAllowedAdminEmails();
  return allowlist.includes(normalized);
}

function hashToken(value: string): string {
  return crypto
    .createHmac("sha256", getAuthSecret())
    .update(value, "utf8")
    .digest("hex");
}

function timingSafeEqualHex(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "hex");
  const bufB = Buffer.from(b, "hex");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function checkRateLimit(
  key: string,
  maxAttempts: number,
  windowMs: number
): Promise<{ allowed: boolean; retryAfterSec: number }> {
  const now = Date.now();
  const res = await dbQuery<{ count: number; window_start: number }>(
    "SELECT count, window_start FROM rate_limits WHERE key = ?",
    [key]
  );

  const row = res.rows[0];
  if (!row || now - row.window_start > windowMs) {
    await dbQuery(
      "INSERT OR REPLACE INTO rate_limits (key, count, window_start) VALUES (?, 1, ?)",
      [key, now]
    );
    return { allowed: true, retryAfterSec: 0 };
  }

  if (row.count >= maxAttempts) {
    const retryAfterSec = Math.max(
      1,
      Math.ceil((row.window_start + windowMs - now) / 1000)
    );
    return { allowed: false, retryAfterSec };
  }

  await dbQuery(
    "UPDATE rate_limits SET count = count + 1 WHERE key = ?",
    [key]
  );
  return { allowed: true, retryAfterSec: 0 };
}

export async function createVerificationCode(email: string): Promise<{
  code: string;
  expiresAt: string;
}> {
  const normalized = email.trim().toLowerCase();
  const code = String(crypto.randomInt(100000, 1000000));
  const codeHash = hashToken(`${normalized}:${code}`);
  const id = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + OTP_TTL_MS).toISOString();

  // Invalidate any previous unused codes for this email
  await dbQuery(
    "UPDATE auth_codes SET used = 1 WHERE email = ? AND used = 0",
    [normalized]
  );

  await dbQuery(
    "INSERT INTO auth_codes (id, email, code_hash, expires_at, attempts, used) VALUES (?, ?, ?, ?, 0, 0)",
    [id, normalized, codeHash, expiresAt]
  );

  return { code, expiresAt };
}

export async function verifyOneTimeCode(
  email: string,
  code: string
): Promise<{ ok: boolean; error?: string }> {
  const normalized = email.trim().toLowerCase();
  if (!isEmailAllowed(normalized)) {
    return { ok: false, error: "This email address is not authorized." };
  }

  const res = await dbQuery<{
    id: string;
    code_hash: string;
    expires_at: string;
    attempts: number;
    used: number;
  }>(
    "SELECT id, code_hash, expires_at, attempts, used FROM auth_codes WHERE email = ? AND used = 0 ORDER BY created_at DESC LIMIT 1",
    [normalized]
  );

  const record = res.rows[0];
  if (!record) {
    return {
      ok: false,
      error: "No active verification code found. Please request a new code.",
    };
  }

  if (new Date(record.expires_at).getTime() < Date.now()) {
    await dbQuery("UPDATE auth_codes SET used = 1 WHERE id = ?", [record.id]);
    return {
      ok: false,
      error: "This verification code has expired. Please request a new code.",
    };
  }

  if (record.attempts >= MAX_OTP_ATTEMPTS) {
    await dbQuery("UPDATE auth_codes SET used = 1 WHERE id = ?", [record.id]);
    return {
      ok: false,
      error: "Too many failed attempts. Please request a fresh verification code.",
    };
  }

  const candidateHash = hashToken(`${normalized}:${code.trim()}`);
  const match = timingSafeEqualHex(record.code_hash, candidateHash);

  if (!match) {
    await dbQuery(
      "UPDATE auth_codes SET attempts = attempts + 1 WHERE id = ?",
      [record.id]
    );
    return { ok: false, error: "Invalid verification code. Please try again." };
  }

  await dbQuery("UPDATE auth_codes SET used = 1 WHERE id = ?", [record.id]);
  return { ok: true };
}

export async function createAdminSession(email: string): Promise<{
  token: string;
  expiresAt: Date;
}> {
  const normalized = email.trim().toLowerCase();
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(rawToken);
  const id = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  await dbQuery(
    "INSERT INTO sessions (id, email, token_hash, expires_at) VALUES (?, ?, ?, ?)",
    [id, normalized, tokenHash, expiresAt.toISOString()]
  );

  return { token: rawToken, expiresAt };
}

export async function getAdminSession(): Promise<{
  authenticated: boolean;
  email?: string;
}> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) {
    return { authenticated: false };
  }

  const tokenHash = hashToken(rawToken);
  const res = await dbQuery<{
    id: string;
    email: string;
    expires_at: string;
  }>(
    "SELECT id, email, expires_at FROM sessions WHERE token_hash = ? LIMIT 1",
    [tokenHash]
  );

  const session = res.rows[0];
  if (!session) {
    return { authenticated: false };
  }

  if (
    new Date(session.expires_at).getTime() < Date.now() ||
    !isEmailAllowed(session.email)
  ) {
    await dbQuery("DELETE FROM sessions WHERE id = ?", [session.id]);
    return { authenticated: false };
  }

  return { authenticated: true, email: session.email };
}

export async function destroyAdminSession(): Promise<void> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (rawToken) {
    const tokenHash = hashToken(rawToken);
    await dbQuery("DELETE FROM sessions WHERE token_hash = ?", [tokenHash]);
  }
}

export async function revokeAllSessionsForEmail(email: string): Promise<number> {
  const normalized = email.trim().toLowerCase();
  const res = await dbQuery("DELETE FROM sessions WHERE email = ?", [normalized]);
  await dbQuery("UPDATE auth_codes SET used = 1 WHERE email = ? AND used = 0", [
    normalized,
  ]);
  return res.changes;
}

export function verifyCsrfOrigin(request: Request): boolean {
  const method = request.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return true;
  }

  const host = request.headers.get("host");
  if (!host) return false;

  const origin = request.headers.get("origin");
  if (origin) {
    try {
      return new URL(origin).host === host;
    } catch {
      return false;
    }
  }

  const referer = request.headers.get("referer");
  if (referer) {
    try {
      return new URL(referer).host === host;
    } catch {
      return false;
    }
  }

  // Allow non-browser same-origin test requests only when sec-fetch-site isn't cross-site
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") {
    return false;
  }

  return true;
}

export async function requireAdminApi(request: Request): Promise<
  | { ok: true; email: string }
  | { ok: false; response: NextResponse }
> {
  if (!verifyCsrfOrigin(request)) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, message: "Invalid request origin." },
        { status: 403 }
      ),
    };
  }

  const session = await getAdminSession();
  if (!session.authenticated || !session.email) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, message: "Unauthorized. Owner sign-in required." },
        { status: 401 }
      ),
    };
  }

  return { ok: true, email: session.email };
}

export function attachSessionCookie(
  response: NextResponse,
  token: string,
  expiresAt: Date
): void {
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}
