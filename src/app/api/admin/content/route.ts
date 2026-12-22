import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import {
  getSiteContent,
  updateSiteContent,
  type EditableSiteContent,
} from "@/lib/cms";

const VALID_SECTIONS = new Set<keyof EditableSiteContent>([
  "hero",
  "studio",
  "founder",
  "services",
  "contact",
  "testimonials",
]);

export async function GET(request: Request) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) return auth.response;

  const content = await getSiteContent();
  return NextResponse.json({ ok: true, content });
}

export async function PUT(request: Request) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) return auth.response;

  let body: { section?: keyof EditableSiteContent; value?: unknown };
  try {
    body = (await request.json()) as {
      section?: keyof EditableSiteContent;
      value?: unknown;
    };
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  if (!body.section || !VALID_SECTIONS.has(body.section) || body.value === undefined) {
    return NextResponse.json(
      { ok: false, message: "Valid section and value are required." },
      { status: 400 }
    );
  }

  const content = await updateSiteContent(body.section, body.value);
  revalidatePath("/");
  revalidatePath("/projects");
  revalidatePath("/about");
  revalidatePath("/studio");

  return NextResponse.json({
    ok: true,
    content,
    message: "Website content updated and published.",
  });
}
