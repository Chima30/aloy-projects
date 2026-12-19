import fs from "node:fs";
import path from "node:path";
import { PROJECTS as SEED_PROJECTS } from "@/data/projects";
import { SERVICES as SEED_SERVICES, SITE as SEED_SITE } from "@/data/site";

interface LocalSqliteStatement {
  all(...params: Array<string | number | null>): unknown[];
  run(...params: Array<string | number | null>): {
    changes: number | bigint;
  };
}

interface LocalSqliteDb {
  exec(sql: string): void;
  prepare(sql: string): LocalSqliteStatement;
}

export type SqlParam = string | number | null;

export interface QueryResult<T = Record<string, unknown>> {
  rows: T[];
  changes: number;
}

const DATA_DIR = path.join(process.cwd(), ".data");
const SQLITE_PATH = path.join(DATA_DIR, "aloy.sqlite");
const SCHEMA_PATH = path.join(process.cwd(), "db", "schema.sql");

function isCloudflareD1Configured(): boolean {
  return Boolean(
    process.env.CLOUDFLARE_ACCOUNT_ID &&
      process.env.CLOUDFLARE_D1_DATABASE_ID &&
      process.env.CLOUDFLARE_API_TOKEN
  );
}

export function getDatabaseMode(): "cloudflare-d1" | "local-sqlite" {
  return isCloudflareD1Configured() ? "cloudflare-d1" : "local-sqlite";
}

let localDbInstance: LocalSqliteDb | null = null;
let seeded = false;

function getLocalSqlite(): LocalSqliteDb {
  if (!localDbInstance) {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    // Load node:sqlite dynamically only in local Node.js dev so Cloudflare Workers workerd never tries to bundle it
    const dynamicRequire = Function("return require")() as NodeRequire;
    const sqliteMod = dynamicRequire("node:sqlite") as {
      DatabaseSync: new (location: string) => LocalSqliteDb;
    };
    localDbInstance = new sqliteMod.DatabaseSync(SQLITE_PATH);
    localDbInstance.exec("PRAGMA journal_mode = WAL;");
    localDbInstance.exec("PRAGMA foreign_keys = ON;");

    if (fs.existsSync(SCHEMA_PATH)) {
      const ddl = fs.readFileSync(SCHEMA_PATH, "utf8");
      localDbInstance.exec(ddl);
    }
  }
  return localDbInstance;
}

async function queryCloudflareD1<T = Record<string, unknown>>(
  sql: string,
  params: SqlParam[] = []
): Promise<QueryResult<T>> {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID!;
  const databaseId = process.env.CLOUDFLARE_D1_DATABASE_ID!;
  const apiToken = process.env.CLOUDFLARE_API_TOKEN!;

  const response = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${accountId}/d1/database/${databaseId}/query`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ sql, params }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    }
  );

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Cloudflare D1 query failed (${response.status}): ${errText}`);
  }

  const data = (await response.json()) as {
    success: boolean;
    result?: Array<{
      results?: T[];
      meta?: { changes?: number };
    }>;
    errors?: Array<{ message: string }>;
  };

  if (!data.success) {
    throw new Error(
      `Cloudflare D1 error: ${data.errors?.map((e) => e.message).join("; ") || "Unknown error"}`
    );
  }

  const first = data.result?.[0];
  return {
    rows: first?.results ?? [],
    changes: first?.meta?.changes ?? 0,
  };
}

async function rawQuery<T = Record<string, unknown>>(
  sql: string,
  params: SqlParam[] = []
): Promise<QueryResult<T>> {
  if (isCloudflareD1Configured()) {
    return queryCloudflareD1<T>(sql, params);
  }

  const db = getLocalSqlite();
  const stmt = db.prepare(sql);
  const trimmed = sql.trim().toUpperCase();

  if (trimmed.startsWith("SELECT") || trimmed.startsWith("PRAGMA")) {
    const rows = stmt.all(...params) as T[];
    return { rows, changes: 0 };
  }

  const res = stmt.run(...params);
  return {
    rows: [],
    changes: Number(res.changes ?? 0),
  };
}

async function ensureSeeded(): Promise<void> {
  if (seeded) return;
  seeded = true;

  try {
    // Seed categories if empty
    const catCount = await rawQuery<{ count: number }>(
      "SELECT COUNT(*) as count FROM categories"
    );
    if ((catCount.rows[0]?.count ?? 0) === 0) {
      const defaultCategories = [
        "Residential Interiors",
        "Commercial Interiors",
        "Hospitality",
        "Contemporary Living",
        "Architectural Interiors",
      ];
      for (let i = 0; i < defaultCategories.length; i++) {
        const name = defaultCategories[i];
        const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
        await rawQuery(
          "INSERT OR IGNORE INTO categories (id, name, slug, sort_order) VALUES (?, ?, ?, ?)",
          [`cat-${slug}`, name, slug, i + 1]
        );
      }
    }

    // Seed initial demonstration projects if empty
    const projCount = await rawQuery<{ count: number }>(
      "SELECT COUNT(*) as count FROM projects"
    );
    if ((projCount.rows[0]?.count ?? 0) === 0) {
      for (let i = 0; i < SEED_PROJECTS.length; i++) {
        const p = SEED_PROJECTS[i];
        await rawQuery(
          `INSERT OR IGNORE INTO projects (
            id, slug, number, title, subtitle, category, location, year,
            status, featured, layout_variant, excerpt, overview, design_concept,
            architectural_details_json, material_notes_json, hero_image, hero_alt,
            secondary_image, secondary_alt, gallery_json, is_placeholder, sort_order
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'published', 1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            `proj-${p.slug}`,
            p.slug,
            p.number,
            p.title,
            p.subtitle,
            p.category,
            p.location ?? null,
            p.year ?? null,
            p.layoutVariant,
            p.excerpt,
            p.overview,
            p.designConcept,
            JSON.stringify(p.architecturalDetails),
            JSON.stringify(p.materialNotes),
            p.heroImage,
            p.heroAlt,
            p.secondaryImage ?? null,
            p.secondaryAlt ?? null,
            JSON.stringify(p.gallery),
            p.isPlaceholder ? 1 : 0,
            i + 1,
          ]
        );
      }
    }

    // Seed default editable website content if empty
    const contentCount = await rawQuery<{ count: number }>(
      "SELECT COUNT(*) as count FROM site_content"
    );
    if ((contentCount.rows[0]?.count ?? 0) === 0) {
      const defaults: Record<string, unknown> = {
        hero: {
          statement: SEED_SITE.statement,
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
          introParagraph1: SEED_SITE.positioning,
          introParagraph2:
            "We approach every commission with architectural discipline and human sensitivity — studying how light enters a room, how surfaces invite touch, and how spatial proportion shapes the rhythm of daily life.",
          philosophyQuote:
            "Good design is not simply about how a space looks. It is about how it feels, how it functions, and how it becomes part of the lives lived within it.",
          studioImage: "/images/studio-threshold.jpg",
          studioImageAlt:
            "Quiet arched plaster threshold with stone plinth and diagonal natural sunlight",
        },
        services: SEED_SERVICES,
        contact: {
          headlineLine1: "Let's shape",
          headlineLine2: "your next space.",
          supportingText:
            "Tell us about your vision. We'd love to explore what we can create together.",
          whatsappNumber: SEED_SITE.whatsappNumber,
          instagramUrl: SEED_SITE.instagram,
          instagramHandle: SEED_SITE.instagramHandle,
          studioEmail: "aloyprojectsltd@gmail.com",
          studioLocation: "",
        },
        testimonials: [],
      };

      for (const [key, value] of Object.entries(defaults)) {
        await rawQuery(
          "INSERT OR IGNORE INTO site_content (key, value_json) VALUES (?, ?)",
          [key, JSON.stringify(value)]
        );
      }
    }
  } catch (err) {
    seeded = false;
    throw err;
  }
}

export async function dbQuery<T = Record<string, unknown>>(
  sql: string,
  params: SqlParam[] = []
): Promise<QueryResult<T>> {
  await ensureSeeded();
  return rawQuery<T>(sql, params);
}
