import { NextResponse } from "next/server";
import {
  clearSessionCookie,
  requireAdminApi,
  revokeAllSessionsForEmail,
} from "@/lib/auth";
import { logAuditEvent } from "@/lib/security";

export async function POST(request: Request) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) return auth.response;

  const revokedCount = await revokeAllSessionsForEmail(auth.email);
  await logAuditEvent(
    "auth_sessions_revoked",
    auth.email,
    request,
    `Revoked ${revokedCount} active session(s)`
  );

  const response = NextResponse.json({
    ok: true,
    message: "All active sessions have been revoked.",
  });
  clearSessionCookie(response);
  return response;
}
