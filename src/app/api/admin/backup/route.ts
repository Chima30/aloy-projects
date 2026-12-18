import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { exportDatabaseSnapshot } from "@/lib/cms";

export async function GET(request: Request) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) return auth.response;

  const snapshot = await exportDatabaseSnapshot();
  const dateTag = new Date().toISOString().slice(0, 10);

  return new NextResponse(JSON.stringify(snapshot, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="aloy-projects-backup-${dateTag}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
