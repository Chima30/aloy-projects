import { NextResponse } from "next/server";
import { getAllowedAdminEmails, requireAdminApi } from "@/lib/auth";
import { getDashboardOverview } from "@/lib/cms";
import { getDatabaseMode } from "@/lib/db";
import { getStorageMode } from "@/lib/storage";

export async function GET(request: Request) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) return auth.response;

  const overview = await getDashboardOverview();
  return NextResponse.json({
    ok: true,
    email: auth.email,
    overview,
    system: {
      databaseMode: getDatabaseMode(),
      storageMode: getStorageMode(),
      allowedEmailCount: getAllowedAdminEmails().length,
      emailDeliveryConfigured: Boolean(process.env.RESEND_API_KEY),
    },
  });
}
