import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { createProject, listProjects, type ProjectInput } from "@/lib/cms";

export async function GET(request: Request) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) return auth.response;

  const projects = await listProjects({ status: "all" });
  return NextResponse.json({ ok: true, projects });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) return auth.response;

  let body: ProjectInput;
  try {
    body = (await request.json()) as ProjectInput;
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  if (!body.title?.trim() || !body.category?.trim()) {
    return NextResponse.json(
      { ok: false, message: "Project title and category are required." },
      { status: 400 }
    );
  }

  const project = await createProject(body);
  revalidatePath("/");
  revalidatePath("/projects");
  revalidatePath(`/projects/${project.slug}`);

  return NextResponse.json({ ok: true, project }, { status: 201 });
}
