import { NextResponse } from "next/server";
import { dbQuery } from "@/lib/db";

/**
 * Minimal public health check — verifies service & database availability
 * without exposing internal hostnames, database IDs, or infrastructure secrets.
 */
export async function GET() {
  try {
    await dbQuery("SELECT 1 as ok");
    return NextResponse.json(
      { ok: true, status: "healthy" },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { ok: false, status: "degraded" },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}
