import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { createCategory, listCategories } from "@/lib/cms";

export async function GET(request: Request) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) return auth.response;

  const categories = await listCategories();
  return NextResponse.json({ ok: true, categories });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) return auth.response;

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

  try {
    const category = await createCategory(name);
    revalidatePath("/");
    revalidatePath("/projects");
    return NextResponse.json({ ok: true, category }, { status: 201 });
  } catch {
    return NextResponse.json(
      { ok: false, message: "A category with this name already exists." },
      { status: 409 }
    );
  }
}
