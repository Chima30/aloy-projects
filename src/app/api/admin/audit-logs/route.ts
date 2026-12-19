import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { listRecentAuditLogs } from "@/lib/security";

export async function GET(request: Request) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) return auth.response;

  const logs = await listRecentAuditLogs(25);
  return NextResponse.json(
    { ok: true, logs },
    { headers: { "Cache-Control": "no-store" } }
  );
}
