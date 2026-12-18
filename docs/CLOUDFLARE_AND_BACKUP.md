# ALOY PROJECTS — Cloudflare Architecture, Deployment & Backup Strategy

## 1. Architecture Overview (Low-Cost Cloudflare Stack)

ALOY PROJECTS runs on Cloudflare's zero-idle-cost infrastructure:

- **Frontend & SSR / APIs**: Cloudflare Pages / Workers (`@opennextjs/cloudflare` adapter or Cloudflare Pages Next.js runtime)
- **Database**: **Cloudflare D1** (SQLite-compatible serverless SQL database, schema in `db/schema.sql`)
- **Uploaded Media**: **Cloudflare R2** (S3-compatible object storage with zero egress fees, served over `https://media.aloyprojects.com`)
- **Transactional Email (OTP & Contact Form)**: Resend free tier (up to 3,000 emails/month)

No Vercel hosting, no managed Postgres server fees, and zero R2 bandwidth egress charges.

---

## 2. Provisioning Cloudflare D1 & R2

1. Install Wrangler CLI and sign in:
   ```bash
   npm install -g wrangler
   wrangler login
   ```
2. Create the D1 database and apply the schema:
   ```bash
   wrangler d1 create aloy-projects-db
   wrangler d1 execute aloy-projects-db --remote --file=./db/schema.sql
   ```
3. Create the R2 bucket for uploaded photography:
   ```bash
   wrangler r2 bucket create aloy-projects-media
   ```
   In the Cloudflare Dashboard → **R2** → `aloy-projects-media` → **Settings**:
   - Attach a custom public domain (e.g. `media.aloyprojects.com`) for fast CDN delivery.
   - Create an R2 API Token with **Object Read & Write** permissions scoped ONLY to `aloy-projects-media`.
4. Create a Cloudflare API Token scoped to **D1 Edit** for your account (for server-side D1 REST queries).
5. Configure environment variables in Cloudflare Pages/Workers Settings (see `.env.example`):
   - `ADMIN_ALLOWED_EMAILS` — set to the studio owner's approved email address.
   - `ADMIN_SESSION_SECRET` — generate with `openssl rand -hex 32`.
   - `RESEND_API_KEY`, `AUTH_FROM_EMAIL`, `CONTACT_TO_EMAIL`.
   - `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_D1_DATABASE_ID`, `CLOUDFLARE_API_TOKEN`.
   - `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `R2_PUBLIC_URL`.
   - Leave `ALLOW_DEV_OTP_PREVIEW` unset or `false` in production.
6. Attach custom domain `www.aloyprojects.com` (and redirect `aloyprojects.com` → `www.aloyprojects.com`) in Cloudflare DNS.

---

## 3. Backup & Disaster Recovery Strategy

> **Important:** Cloudflare D1 Time Travel and R2 durability are **not** a complete backup strategy on their own (accidental deletion, account compromise, or misconfiguration can still cause data loss). Maintain independent off-Cloudflare copies using the three-layer procedure below.

### Layer A — Automated Weekly D1 SQL Exports (Off-Cloudflare)

Export the entire D1 database to a versioned SQL file stored in an encrypted off-site drive (e.g., private Google Drive, Backblaze B2, or encrypted local studio archive):

```bash
DATE=$(date +%Y-%m-%d)
wrangler d1 export aloy-projects-db --remote --output="./backups/aloy-d1-${DATE}.sql"
```

Automate this via a scheduled GitHub Actions workflow (storing encrypted artifacts or uploading to a separate cloud bucket) or weekly studio cron job.

### Layer B — Off-Cloudflare R2 Media Mirror (`rclone`)

Mirror all uploaded portfolio photography from Cloudflare R2 to an independent backup location (local external drive or secondary object store) using `rclone`:

```bash
# One-time setup: rclone config (configure "r2" as S3-compatible Cloudflare R2)
rclone sync r2:aloy-projects-media ./backups/r2-media-mirror --fast-list
```

Run weekly or after major portfolio photo uploads.

### Layer C — One-Click Owner JSON Snapshot

At any time, the studio owner can sign into `/admin` → **06. Settings** → **Download JSON Backup** (`/api/admin/backup`) to save a complete timestamped JSON snapshot of all projects, categories, media metadata, and website copy directly to her computer.

---

## 4. Recovery Procedure

### Restoring the Database (D1)
1. Locate the latest verified SQL export (`aloy-d1-YYYY-MM-DD.sql`) or use D1 Time Travel for recent accidental deletes:
   ```bash
   # Point-in-time recovery (within Cloudflare D1 Time Travel window):
   wrangler d1 time-travel restore aloy-projects-db --timestamp="2026-12-18T12:00:00Z"

   # Full restore from off-Cloudflare SQL export into a fresh D1 database:
   wrangler d1 create aloy-projects-db-restored
   wrangler d1 execute aloy-projects-db-restored --remote --file=./backups/aloy-d1-YYYY-MM-DD.sql
   ```
2. Update `CLOUDFLARE_D1_DATABASE_ID` in Cloudflare environment variables to point to the restored database.

### Restoring Uploaded Images (R2)
1. Re-sync your off-Cloudflare media mirror back into R2:
   ```bash
   rclone copy ./backups/r2-media-mirror r2:aloy-projects-media --fast-list
   ```
2. Verify images resolve at `https://media.aloyprojects.com/media/...`.
