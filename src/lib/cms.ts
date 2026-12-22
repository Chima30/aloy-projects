import crypto from "node:crypto";
import { dbQuery } from "@/lib/db";
import type {
  ArchitecturalDetailItem,
  JournalLayoutVariant,
  ProjectGalleryItem,
} from "@/data/projects";
import {
  SERVICES as DEFAULT_SERVICES,
  SITE as DEFAULT_SITE,
  type ServiceItem,
  type TestimonialItem,
} from "@/data/site";

export interface CmsProject {
  id: string;
  slug: string;
  number: string;
  title: string;
  subtitle: string;
  category: string;
  location?: string;
  year?: string;
  status: "draft" | "published";
  featured: boolean;
  layoutVariant: JournalLayoutVariant;
  excerpt: string;
  overview: string;
  designConcept: string;
  architecturalDetails: ArchitecturalDetailItem[];
  materialNotes: string[];
  heroImage: string;
  heroAlt: string;
  secondaryImage?: string;
  secondaryAlt?: string;
  gallery: ProjectGalleryItem[];
  isPlaceholder: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface CmsMediaAsset {
  id: string;
  r2Key: string;
  url: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  altText: string;
  description: string;
  createdAt: string;
}

export interface CmsCategory {
  id: string;
  name: string;
  slug: string;
  sortOrder: number;
  createdAt: string;
}

export interface EditableSiteContent {
  hero: {
    statement: string;
    headlineLine1: string;
    headlineLine2: string;
    supportingText: string;
    heroImage: string;
    heroImageAlt: string;
  };
  studio: {
    headlineLine1: string;
    headlineLine2: string;
    introParagraph1: string;
    introParagraph2: string;
    philosophyQuote: string;
    studioImage: string;
    studioImageAlt: string;
  };
  founder: {
    name: string;
    role: string;
    introParagraph1: string;
    introParagraph2: string;
    philosophyQuote: string;
    portraitImage: string;
    portraitAlt: string;
  };
  services: ServiceItem[];
  contact: {
    headlineLine1: string;
    headlineLine2: string;
    supportingText: string;
    whatsappNumber: string;
    instagramUrl: string;
    instagramHandle: string;
    studioEmail: string;
    studioLocation: string;
  };
  testimonials: TestimonialItem[];
}

interface ProjectRow {
  id: string;
  slug: string;
  number: string;
  title: string;
  subtitle: string;
  category: string;
  location: string | null;
  year: string | null;
  status: string;
  featured: number;
  layout_variant: string;
  excerpt: string;
  overview: string;
  design_concept: string;
  architectural_details_json: string;
  material_notes_json: string;
  hero_image: string;
  hero_alt: string;
  secondary_image: string | null;
  secondary_alt: string | null;
  gallery_json: string;
  is_placeholder: number;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function mapProjectRow(row: ProjectRow): CmsProject {
  const layout = (
    ["panorama", "split", "offset", "diptych"].includes(row.layout_variant)
      ? row.layout_variant
      : "panorama"
  ) as JournalLayoutVariant;

  return {
    id: row.id,
    slug: row.slug,
    number: row.number,
    title: row.title,
    subtitle: row.subtitle,
    category: row.category,
    location: row.location ?? undefined,
    year: row.year ?? undefined,
    status: row.status === "published" ? "published" : "draft",
    featured: Boolean(row.featured),
    layoutVariant: layout,
    excerpt: row.excerpt,
    overview: row.overview,
    designConcept: row.design_concept,
    architecturalDetails: safeJsonParse<ArchitecturalDetailItem[]>(
      row.architectural_details_json,
      []
    ),
    materialNotes: safeJsonParse<string[]>(row.material_notes_json, []),
    heroImage: row.hero_image,
    heroAlt: row.hero_alt,
    secondaryImage: row.secondary_image ?? undefined,
    secondaryAlt: row.secondary_alt ?? undefined,
    gallery: safeJsonParse<ProjectGalleryItem[]>(row.gallery_json, []),
    isPlaceholder: Boolean(row.is_placeholder),
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || `project-${Date.now()}`
  );
}

export async function listProjects(options?: {
  status?: "published" | "draft" | "all";
  featuredOnly?: boolean;
}): Promise<CmsProject[]> {
  const status = options?.status ?? "all";
  const clauses: string[] = [];
  const params: (string | number | null)[] = [];

  if (status !== "all") {
    clauses.push("status = ?");
    params.push(status);
  }
  if (options?.featuredOnly) {
    clauses.push("featured = 1");
  }

  const where = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
  const res = await dbQuery<ProjectRow>(
    `SELECT * FROM projects ${where} ORDER BY sort_order ASC, updated_at DESC`,
    params
  );

  return res.rows.map(mapProjectRow);
}

export async function getProjectById(id: string): Promise<CmsProject | null> {
  const res = await dbQuery<ProjectRow>(
    "SELECT * FROM projects WHERE id = ? LIMIT 1",
    [id]
  );
  return res.rows[0] ? mapProjectRow(res.rows[0]) : null;
}

export async function getProjectBySlug(
  slug: string,
  includeDraft = false
): Promise<CmsProject | null> {
  const sql = includeDraft
    ? "SELECT * FROM projects WHERE slug = ? LIMIT 1"
    : "SELECT * FROM projects WHERE slug = ? AND status = 'published' LIMIT 1";
  const res = await dbQuery<ProjectRow>(sql, [slug]);
  return res.rows[0] ? mapProjectRow(res.rows[0]) : null;
}

export interface ProjectInput {
  title: string;
  slug?: string;
  number?: string;
  subtitle?: string;
  category: string;
  location?: string;
  year?: string;
  status?: "draft" | "published";
  featured?: boolean;
  layoutVariant?: JournalLayoutVariant;
  excerpt?: string;
  overview?: string;
  designConcept?: string;
  architecturalDetails?: ArchitecturalDetailItem[];
  materialNotes?: string[];
  heroImage?: string;
  heroAlt?: string;
  secondaryImage?: string;
  secondaryAlt?: string;
  gallery?: ProjectGalleryItem[];
  isPlaceholder?: boolean;
  sortOrder?: number;
}

export async function createProject(input: ProjectInput): Promise<CmsProject> {
  const id = crypto.randomUUID();
  const baseSlug = slugify(input.slug || input.title);
  let slug = baseSlug;

  // Ensure unique slug
  const existing = await dbQuery<{ slug: string }>(
    "SELECT slug FROM projects WHERE slug = ?",
    [slug]
  );
  if (existing.rows.length > 0) {
    slug = `${baseSlug}-${crypto.randomBytes(2).toString("hex")}`;
  }

  const countRes = await dbQuery<{ count: number }>(
    "SELECT COUNT(*) as count FROM projects"
  );
  const nextNum = (countRes.rows[0]?.count ?? 0) + 1;
  const number = input.number?.trim() || String(nextNum).padStart(2, "0");
  const now = new Date().toISOString();

  await dbQuery(
    `INSERT INTO projects (
      id, slug, number, title, subtitle, category, location, year,
      status, featured, layout_variant, excerpt, overview, design_concept,
      architectural_details_json, material_notes_json, hero_image, hero_alt,
      secondary_image, secondary_alt, gallery_json, is_placeholder, sort_order,
      created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      slug,
      number,
      input.title.trim(),
      (input.subtitle ?? "").trim(),
      input.category.trim(),
      input.location?.trim() || null,
      input.year?.trim() || null,
      input.status === "published" ? "published" : "draft",
      input.featured === false ? 0 : 1,
      input.layoutVariant ?? "panorama",
      (input.excerpt ?? "").trim(),
      (input.overview ?? "").trim(),
      (input.designConcept ?? "").trim(),
      JSON.stringify(input.architecturalDetails ?? []),
      JSON.stringify(input.materialNotes ?? []),
      (input.heroImage ?? "").trim(),
      (input.heroAlt ?? input.title).trim(),
      input.secondaryImage?.trim() || null,
      input.secondaryAlt?.trim() || null,
      JSON.stringify(input.gallery ?? []),
      input.isPlaceholder ? 1 : 0,
      input.sortOrder ?? nextNum,
      now,
      now,
    ]
  );

  const created = await getProjectById(id);
  if (!created) throw new Error("Failed to load created project.");
  return created;
}

export async function updateProject(
  id: string,
  input: Partial<ProjectInput>
): Promise<CmsProject | null> {
  const existing = await getProjectById(id);
  if (!existing) return null;

  const nextSlug =
    input.slug && input.slug.trim() !== existing.slug
      ? slugify(input.slug)
      : existing.slug;

  const now = new Date().toISOString();

  await dbQuery(
    `UPDATE projects SET
      slug = ?, number = ?, title = ?, subtitle = ?, category = ?,
      location = ?, year = ?, status = ?, featured = ?, layout_variant = ?,
      excerpt = ?, overview = ?, design_concept = ?,
      architectural_details_json = ?, material_notes_json = ?,
      hero_image = ?, hero_alt = ?, secondary_image = ?, secondary_alt = ?,
      gallery_json = ?, is_placeholder = ?, sort_order = ?, updated_at = ?
    WHERE id = ?`,
    [
      nextSlug,
      input.number !== undefined ? input.number.trim() : existing.number,
      input.title !== undefined ? input.title.trim() : existing.title,
      input.subtitle !== undefined ? input.subtitle.trim() : existing.subtitle,
      input.category !== undefined ? input.category.trim() : existing.category,
      input.location !== undefined
        ? input.location.trim() || null
        : existing.location ?? null,
      input.year !== undefined ? input.year.trim() || null : existing.year ?? null,
      input.status !== undefined
        ? input.status === "published"
          ? "published"
          : "draft"
        : existing.status,
      input.featured !== undefined
        ? input.featured
          ? 1
          : 0
        : existing.featured
          ? 1
          : 0,
      input.layoutVariant ?? existing.layoutVariant,
      input.excerpt !== undefined ? input.excerpt.trim() : existing.excerpt,
      input.overview !== undefined ? input.overview.trim() : existing.overview,
      input.designConcept !== undefined
        ? input.designConcept.trim()
        : existing.designConcept,
      JSON.stringify(input.architecturalDetails ?? existing.architecturalDetails),
      JSON.stringify(input.materialNotes ?? existing.materialNotes),
      input.heroImage !== undefined ? input.heroImage.trim() : existing.heroImage,
      input.heroAlt !== undefined ? input.heroAlt.trim() : existing.heroAlt,
      input.secondaryImage !== undefined
        ? input.secondaryImage.trim() || null
        : existing.secondaryImage ?? null,
      input.secondaryAlt !== undefined
        ? input.secondaryAlt.trim() || null
        : existing.secondaryAlt ?? null,
      JSON.stringify(input.gallery ?? existing.gallery),
      input.isPlaceholder !== undefined
        ? input.isPlaceholder
          ? 1
          : 0
        : existing.isPlaceholder
          ? 1
          : 0,
      input.sortOrder !== undefined ? input.sortOrder : existing.sortOrder,
      now,
      id,
    ]
  );

  return getProjectById(id);
}

export async function deleteProject(id: string): Promise<boolean> {
  const res = await dbQuery("DELETE FROM projects WHERE id = ?", [id]);
  return res.changes > 0;
}

// Media Assets
interface MediaRow {
  id: string;
  r2_key: string;
  url: string;
  filename: string;
  mime_type: string;
  size_bytes: number;
  alt_text: string;
  description: string;
  created_at: string;
}

function mapMediaRow(row: MediaRow): CmsMediaAsset {
  return {
    id: row.id,
    r2Key: row.r2_key,
    url: row.url,
    filename: row.filename,
    mimeType: row.mime_type,
    sizeBytes: row.size_bytes,
    altText: row.alt_text,
    description: row.description,
    createdAt: row.created_at,
  };
}

export async function listMediaAssets(): Promise<CmsMediaAsset[]> {
  const res = await dbQuery<MediaRow>(
    "SELECT * FROM media_assets ORDER BY created_at DESC"
  );
  return res.rows.map(mapMediaRow);
}

export async function getMediaAssetById(
  id: string
): Promise<CmsMediaAsset | null> {
  const res = await dbQuery<MediaRow>(
    "SELECT * FROM media_assets WHERE id = ? LIMIT 1",
    [id]
  );
  return res.rows[0] ? mapMediaRow(res.rows[0]) : null;
}

export async function createMediaRecord(data: {
  r2Key: string;
  url: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  altText?: string;
  description?: string;
}): Promise<CmsMediaAsset> {
  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  await dbQuery(
    `INSERT INTO media_assets (id, r2_key, url, filename, mime_type, size_bytes, alt_text, description, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      data.r2Key,
      data.url,
      data.filename,
      data.mimeType,
      data.sizeBytes,
      (data.altText ?? "").trim(),
      (data.description ?? "").trim(),
      now,
    ]
  );

  const created = await getMediaAssetById(id);
  if (!created) throw new Error("Failed to load created media asset.");
  return created;
}

export async function updateMediaRecord(
  id: string,
  data: { altText?: string; description?: string }
): Promise<CmsMediaAsset | null> {
  const existing = await getMediaAssetById(id);
  if (!existing) return null;

  await dbQuery(
    "UPDATE media_assets SET alt_text = ?, description = ? WHERE id = ?",
    [
      data.altText !== undefined ? data.altText.trim() : existing.altText,
      data.description !== undefined
        ? data.description.trim()
        : existing.description,
      id,
    ]
  );

  return getMediaAssetById(id);
}

export async function deleteMediaRecord(id: string): Promise<CmsMediaAsset | null> {
  const existing = await getMediaAssetById(id);
  if (!existing) return null;
  await dbQuery("DELETE FROM media_assets WHERE id = ?", [id]);
  return existing;
}

// Categories
interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  sort_order: number;
  created_at: string;
}

export async function listCategories(): Promise<CmsCategory[]> {
  const res = await dbQuery<CategoryRow>(
    "SELECT * FROM categories ORDER BY sort_order ASC, name ASC"
  );
  return res.rows.map((r) => ({
    id: r.id,
    name: r.name,
    slug: r.slug,
    sortOrder: r.sort_order,
    createdAt: r.created_at,
  }));
}

export async function createCategory(name: string): Promise<CmsCategory> {
  const id = crypto.randomUUID();
  const slug = slugify(name);
  const countRes = await dbQuery<{ count: number }>(
    "SELECT COUNT(*) as count FROM categories"
  );
  const sortOrder = (countRes.rows[0]?.count ?? 0) + 1;
  const now = new Date().toISOString();

  await dbQuery(
    "INSERT INTO categories (id, name, slug, sort_order, created_at) VALUES (?, ?, ?, ?, ?)",
    [id, name.trim(), slug, sortOrder, now]
  );

  return { id, name: name.trim(), slug, sortOrder, createdAt: now };
}

export async function updateCategory(
  id: string,
  name: string
): Promise<CmsCategory | null> {
  const slug = slugify(name);
  const res = await dbQuery(
    "UPDATE categories SET name = ?, slug = ? WHERE id = ?",
    [name.trim(), slug, id]
  );
  if (res.changes === 0) return null;
  const updated = await dbQuery<CategoryRow>(
    "SELECT * FROM categories WHERE id = ? LIMIT 1",
    [id]
  );
  const r = updated.rows[0];
  return r
    ? {
        id: r.id,
        name: r.name,
        slug: r.slug,
        sortOrder: r.sort_order,
        createdAt: r.created_at,
      }
    : null;
}

export async function deleteCategory(id: string): Promise<boolean> {
  const res = await dbQuery("DELETE FROM categories WHERE id = ?", [id]);
  return res.changes > 0;
}

// Website Content
export const DEFAULT_SITE_CONTENT: EditableSiteContent = {
  hero: {
    statement: DEFAULT_SITE.statement,
    headlineLine1: "Interiors shaped by",
    headlineLine2: "space, light and detail.",
    supportingText:
      "We create thoughtful environments where architecture, material and everyday living come together.",
    heroImage: "/images/hero-living.jpg",
    heroImageAlt:
      "Contemporary architectural living space with natural light and sculptural furniture",
  },
  studio: {
    headlineLine1: "Beyond aesthetics.",
    headlineLine2: "A way of experiencing space.",
    introParagraph1: DEFAULT_SITE.positioning,
    introParagraph2:
      "We approach every commission with architectural discipline and human sensitivity — studying how light enters a room, how surfaces invite touch, and how spatial proportion shapes the rhythm of daily life.",
    philosophyQuote:
      "Good design is not simply about how a space looks. It is about how it feels, how it functions, and how it becomes part of the lives lived within it.",
    studioImage: "/images/studio-threshold.jpg",
    studioImageAlt:
      "Quiet arched plaster threshold with stone plinth and diagonal natural sunlight",
  },
  founder: {
    name: "Hope",
    role: "Founder, ALOY PROJECTS",
    introParagraph1:
      "Hope leads ALOY PROJECTS with an architectural eye for proportion, tactile honesty, and calm spatial flow — guiding each interior from initial spatial study through final styling.",
    introParagraph2:
      "Her approach centres on listening closely to how clients live, gather, and move through their environments, translating those rhythms into refined, enduring spaces rather than fleeting trends.",
    philosophyQuote:
      "A truly timeless space never shouts — it welcomes you in through light, proportion, and honest material.",
    portraitImage: "/images/material-craft.jpg",
    portraitAlt: "Hope — Founder, ALOY PROJECTS (replace with founder portrait in Admin)",
  },
  services: DEFAULT_SERVICES,
  contact: {
    headlineLine1: "Let's shape",
    headlineLine2: "your next space.",
    supportingText:
      "Tell us about your vision. We'd love to explore what we can create together.",
    whatsappNumber: DEFAULT_SITE.whatsappNumber,
    instagramUrl: DEFAULT_SITE.instagram,
    instagramHandle: DEFAULT_SITE.instagramHandle,
    studioEmail: "aloyprojectsltd@gmail.com",
    studioLocation: "",
  },
  testimonials: [],
};

export async function getSiteContent(): Promise<EditableSiteContent> {
  const res = await dbQuery<{ key: string; value_json: string }>(
    "SELECT key, value_json FROM site_content"
  );

  const merged: EditableSiteContent = {
    hero: { ...DEFAULT_SITE_CONTENT.hero },
    studio: { ...DEFAULT_SITE_CONTENT.studio },
    founder: { ...DEFAULT_SITE_CONTENT.founder },
    services: [...DEFAULT_SITE_CONTENT.services],
    contact: { ...DEFAULT_SITE_CONTENT.contact },
    testimonials: [],
  };

  for (const row of res.rows) {
    if (row.key === "hero") {
      merged.hero = {
        ...merged.hero,
        ...safeJsonParse(row.value_json, {}),
      };
    } else if (row.key === "studio") {
      merged.studio = {
        ...merged.studio,
        ...safeJsonParse(row.value_json, {}),
      };
    } else if (row.key === "founder") {
      merged.founder = {
        ...merged.founder,
        ...safeJsonParse(row.value_json, {}),
      };
    } else if (row.key === "services") {
      const parsed = safeJsonParse<ServiceItem[]>(row.value_json, []);
      if (parsed.length > 0) merged.services = parsed;
    } else if (row.key === "contact") {
      merged.contact = {
        ...merged.contact,
        ...safeJsonParse(row.value_json, {}),
      };
    } else if (row.key === "testimonials") {
      const parsed = safeJsonParse<TestimonialItem[]>(row.value_json, []);
      merged.testimonials = Array.isArray(parsed) ? parsed : [];
    }
  }

  return merged;
}

export async function updateSiteContent(
  section: keyof EditableSiteContent,
  value: unknown
): Promise<EditableSiteContent> {
  const now = new Date().toISOString();
  await dbQuery(
    "INSERT OR REPLACE INTO site_content (key, value_json, updated_at) VALUES (?, ?, ?)",
    [section, JSON.stringify(value), now]
  );
  return getSiteContent();
}

export async function getDashboardOverview() {
  const [projects, media, categories] = await Promise.all([
    listProjects({ status: "all" }),
    listMediaAssets(),
    listCategories(),
  ]);

  const publishedCount = projects.filter((p) => p.status === "published").length;
  const draftCount = projects.filter((p) => p.status === "draft").length;
  const recentProjects = [...projects]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 5);

  return {
    totalProjects: projects.length,
    publishedProjects: publishedCount,
    draftProjects: draftCount,
    totalMedia: media.length,
    totalCategories: categories.length,
    recentProjects,
  };
}

export async function exportDatabaseSnapshot() {
  const [projects, media, categories, content] = await Promise.all([
    listProjects({ status: "all" }),
    listMediaAssets(),
    listCategories(),
    getSiteContent(),
  ]);

  return {
    exportedAt: new Date().toISOString(),
    brand: "ALOY PROJECTS",
    projects,
    mediaAssets: media,
    categories,
    siteContent: content,
  };
}
