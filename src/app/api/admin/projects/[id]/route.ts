import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import {
  deleteProject,
  getProjectById,
  updateProject,
  type ProjectInput,
} from "@/lib/cms";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const project = await getProjectById(id);
  if (!project) {
    return NextResponse.json(
      { ok: false, message: "Project not found." },
      { status: 404 }
    );
  }
  return NextResponse.json({ ok: true, project });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  let body: Partial<ProjectInput>;
  try {
    body = (await request.json()) as Partial<ProjectInput>;
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const existing = await getProjectById(id);
  if (!existing) {
    return NextResponse.json(
      { ok: false, message: "Project not found." },
      { status: 404 }
    );
  }

  const project = await updateProject(id, body);
  revalidatePath("/");
  revalidatePath("/projects");
  revalidatePath(`/projects/${existing.slug}`);
  if (project && project.slug !== existing.slug) {
    revalidatePath(`/projects/${project.slug}`);
  }

  return NextResponse.json({ ok: true, project });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const existing = await getProjectById(id);
  if (!existing) {
    return NextResponse.json(
      { ok: false, message: "Project not found." },
      { status: 404 }
    );
  }

  await deleteProject(id);
  revalidatePath("/");
  revalidatePath("/projects");
  revalidatePath(`/projects/${existing.slug}`);

  return NextResponse.json({ ok: true, message: "Project deleted." });
}
