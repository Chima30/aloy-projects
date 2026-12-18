# ALOY PROJECTS — Interior Architecture & Design

Official website and private Owner Studio CMS for **ALOY PROJECTS** (`https://www.aloyprojects.com`), built with Next.js (App Router), React, TypeScript, Tailwind CSS, Framer Motion, Cloudflare D1, and Cloudflare R2.

## Local Development

1. Copy `.env.example` to `.env.local` and configure `ADMIN_ALLOWED_EMAILS` and `ADMIN_SESSION_SECRET`.
2. Start the app:
   ```bash
   npm install
   npm run dev
   ```
3. Public site: `http://localhost:3000`
4. Owner Admin Login: `http://localhost:3000/admin/login`
5. Owner Dashboard: `http://localhost:3000/admin`

## Independent Content Management (Owner Dashboard)

- **Owner-only access** via developer-approved email allowlist (`ADMIN_ALLOWED_EMAILS`) and one-time 6-digit verification codes (no public signup).
- Manage **Projects** (create, upload cover & gallery photos, reorder gallery, save draft, preview draft, publish live, edit, delete), **Image Library** (Cloudflare R2), **Categories**, **Website Content**, and **JSON Backups** directly from `/admin` — no code editing or redeployment required.

## Cloudflare Deployment & Backup Strategy

See [docs/CLOUDFLARE_AND_BACKUP.md](./docs/CLOUDFLARE_AND_BACKUP.md) for full instructions on deploying to **Cloudflare Pages / Workers + Cloudflare D1 + Cloudflare R2** and executing the documented database & media backup strategy.
