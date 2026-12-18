import { NextResponse } from "next/server";
import { listProjects } from "@/lib/cms";

export async function GET() {
  const projects = await listProjects({ status: "published" });
  return NextResponse.json(
    { ok: true, projects },
    {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    }
  );
}
