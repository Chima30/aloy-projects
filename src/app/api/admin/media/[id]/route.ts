import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { deleteMediaRecord, updateMediaRecord } from "@/lib/cms";
import { deleteImageObject } from "@/lib/storage";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  let body: { altText?: string; description?: string };
  try {
    body = (await request.json()) as { altText?: string; description?: string };
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const asset = await updateMediaRecord(id, body);
  if (!asset) {
    return NextResponse.json(
      { ok: false, message: "Media asset not found." },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true, asset });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const deleted = await deleteMediaRecord(id);
  if (!deleted) {
    return NextResponse.json(
      { ok: false, message: "Media asset not found." },
      { status: 404 }
    );
  }

  await deleteImageObject(deleted.r2Key);
  return NextResponse.json({ ok: true, message: "Image deleted." });
}
