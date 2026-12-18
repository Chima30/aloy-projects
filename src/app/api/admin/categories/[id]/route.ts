import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { deleteCategory, updateCategory } from "@/lib/cms";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  let body: { name?: string };
  try {
    body = (await request.json()) as { name?: string };
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const name = (body.name ?? "").trim();
  if (name.length < 2) {
    return NextResponse.json(
      { ok: false, message: "Category name must be at least 2 characters." },
      { status: 400 }
    );
  }

  const category = await updateCategory(id, name);
  if (!category) {
    return NextResponse.json(
      { ok: false, message: "Category not found." },
      { status: 404 }
    );
  }

  revalidatePath("/");
  revalidatePath("/projects");
  return NextResponse.json({ ok: true, category });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const deleted = await deleteCategory(id);
  if (!deleted) {
    return NextResponse.json(
      { ok: false, message: "Category not found." },
      { status: 404 }
    );
  }

  revalidatePath("/");
  revalidatePath("/projects");
  return NextResponse.json({ ok: true, message: "Category deleted." });
}
