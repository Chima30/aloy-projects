import { NextResponse } from "next/server";
import {
  clearSessionCookie,
  destroyAdminSession,
  verifyCsrfOrigin,
} from "@/lib/auth";

export async function POST(request: Request) {
  if (!verifyCsrfOrigin(request)) {
    return NextResponse.json(
      { ok: false, message: "Invalid request origin." },
      { status: 403 }
    );
  }

  await destroyAdminSession();
  const response = NextResponse.json({ ok: true, message: "Signed out." });
  clearSessionCookie(response);
  return response;
}
