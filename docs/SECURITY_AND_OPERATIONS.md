# ALOY PROJECTS — Security, Infrastructure Hardening & Operations Runbook

## 1. Environment Separation (Development / Staging / Production)

- **Development (Local):** `.env.local` (gitignored), local SQLite `.data/aloy.sqlite`, local `.data/uploads/`.
- **Staging (`aloy-projects-staging`):** Configured in `[env.staging]` of `wrangler.toml`. Create a separate staging D1 database (`wrangler d1 create aloy-projects-staging-db`) and staging secrets before deploying staging with `npx wrangler deploy --env staging`. Never point staging at live production D1/KV credentials.
- **Production (`aloy-projects`):** Live Cloudflare Worker (`aloy-projects.aloyprojects.workers.dev` / `www.aloyprojects.com`), `aloy-projects-db` D1 database, `aloy-projects-media` KV storage, and encrypted Cloudflare Worker Secrets (`ADMIN_SESSION_SECRET`, `CLOUDFLARE_API_TOKEN`, `RESEND_API_KEY`).

---

## 2. Cloudflare Dashboard Manual Security Settings

Enable these in Cloudflare Dashboard once `aloyprojects.com` is on Cloudflare DNS:

1. **SSL/TLS → Overview:** Set encryption mode to **Full (strict)**.
2. **SSL/TLS → Edge Certificates:** Enable **Always Use HTTPS**, **Automatic HTTPS Rewrites**, and **Minimum TLS Version: 1.2**.
3. **Security → Bots:** Enable **Bot Fight Mode** (included on Free plan).
4. **Security → WAF → Custom Rules / Rate Limiting:**
   - Protect `/admin*` and `/api/admin/*`: Optional Cloudflare Access policy or rate-limit rule (`10 req / 1 min` per IP on `/api/admin/auth/*`).
   - Protect `/api/contact`: Rate-limit rule (`5 req / 5 min` per IP).
5. **Cloudflare Account Security:**
   - Enable **Two-Factor Authentication (2FA)** (TOTP authenticator app + saved recovery codes).
   - Use narrowly scoped API Tokens only (never Global API Key).
   - Review **Manage Account → Members** and keep access limited to essential administrators.

---

## 3. GitHub Repository Security Settings

Configure on `https://github.com/Chima30/aloy-projects/settings`:

1. Keep the repository **Private**.
2. Enable **2FA** on your GitHub account.
3. **Branches → Branch protection rules (`main`):**
   - Require status checks to pass (`verify` job in `.github/workflows/ci.yml`).
   - Block force pushes and branch deletion.
4. **Code security & analysis:**
   - Enable **Dependabot alerts** and **Secret scanning + Push protection**.

---

## 4. Domain Registrar Security Checklist

At your domain registrar for `aloyprojects.com`:

1. Enable **Two-Factor Authentication (2FA)**.
2. Enable **Registrar Transfer Lock** (ClientTransferProhibited).
3. Enable **Auto-Renewal** and verify billing/recovery email details.
4. Keep registrar login separate from studio CMS admin credentials.

---

## 5. Rollback Procedure (Zero-Downtime Workers Rollback)

If a production deployment introduces an issue, immediately roll back to the previous verified Cloudflare Worker version:

```bash
# 1. List recent deployed versions
npx wrangler deployments list

# 2. Roll back immediately to the previous working version ID
npx wrangler rollback
```

Cloudflare preserves previous Worker versions so rollback completes in seconds without touching your D1 database or uploaded media.

---

## 6. Secret Rotation & Incident Response

If any credential (`ADMIN_SESSION_SECRET`, `CLOUDFLARE_API_TOKEN`, `RESEND_API_KEY`) is ever suspected exposed:

1. **Rotate immediately** in Cloudflare Dashboard / Resend Dashboard.
2. Update the Worker secret via Dashboard (**Settings → Variables and Secrets**) or `npx wrangler secret put <NAME>`.
3. If `ADMIN_SESSION_SECRET` was rotated, all existing admin sessions are automatically invalidated; you can also trigger **Revoke All Sessions** in `/admin → 06. Settings`.
4. Review `/api/admin/audit-logs` and Cloudflare Account Audit Logs for unauthorized activity.

---

## 7. Backup & Tested Recovery Procedure

See `docs/CLOUDFLARE_AND_BACKUP.md` for full D1 SQL export and media backup commands:

```bash
# Weekly off-Cloudflare D1 SQL export
npx wrangler d1 export aloy-projects-db --remote --output="./backups/aloy-d1-$(date +%Y-%m-%d).sql"
```

Always test restoring the exported SQL file into a fresh temporary SQLite/D1 database periodically to verify backup integrity.
