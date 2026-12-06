<div align="center">
  <a href="https://github.com/VeloxSpace/Shelf">
    <img src="./public/logo.svg?v=2" alt="Shelf Logo" width="84" height="84" />
  </a>

  <h1>Shelf</h1>

  <p>
    <strong>Simple, Fast, and Secure Edge ShortLink & Geo-Router on Cloudflare.</strong>
  </p>

  <p>
    <a href="#-features">Features</a> •
    <a href="#%EF%B8%8F-architecture">Architecture</a> •
    <a href="#-deployment">Deployment</a> •
    <a href="#-api-reference">API Reference</a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/Cloudflare-Workers%20%2B%20D1%20%2B%20KV-F38020?style=flat-square&logo=cloudflare&logoColor=white" alt="Cloudflare" />
    <img src="https://img.shields.io/badge/Hono-v4.6-E36002?style=flat-square&logo=hono&logoColor=white" alt="Hono" />
    <img src="https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/UI-Bilingual%20(EN%20%2F%20%E4%B8%AD%E6%96%87)-10B981?style=flat-square" alt="Bilingual" />
    <img src="https://img.shields.io/badge/License-AGPL--3.0-09090B?style=flat-square" alt="License" />
  </p>

  <br />

  <img src="./public/screenshot.png" alt="Shelf Admin Console" width="100%" />
</div>

<br />

## ✨ Features

Shelf is engineered from the ground up to run 100% on **Cloudflare's Global Edge Network** with zero VPS overhead and enterprise-grade access control.

| Capability | Description |
| :--- | :--- |
| ⚡ **Write-Through Edge Cache** | Fast global `302` redirects served directly from **Workers KV**, backed by **Cloudflare D1 (SQLite)** as the durable source of truth. |
| 🎨 **Theme & Wallpaper Engine** | 4 built-in themes (**Obsidian**, **Cyber Navy**, **Matrix**, **Titanium Light**), switchable SVG geometric patterns, or custom wallpaper URLs with Glassmorphism UI. |
| 🌐 **Bilingual Interface (ZH / EN)** | Instant one-click switching between English and Simplified Chinese across both the public landing page (`/`) and card-grid dashboard (`/admin`). |
| 🔒 **Edge Password Gate** | Protect sensitive endpoints or private subscriptions at the edge. Accepts strictly `POST` form verification to prevent password leakage in access logs or `Referer` headers. |
| 🌍 **Country Geo-Routing** | Route visitors dynamically based on Cloudflare `cf.country` edge headers (e.g., `{"US": "https://...", "CN": "https://..."}`). |
| ⏳ **Precision TTL Expiration** | Set hour-based link lifespans enforced simultaneously via KV `expirationTtl` and D1 timestamps, returning `410 Gone` upon expiry. |
| 📦 **Snapshot Export & R2 Sync** | One-click full JSON backup download, batch JSON import, and optional automatic archiving to **Cloudflare R2**. |

---

## 🏗️ Architecture

```text
                          ┌───────────────────────────────────────────┐
                          │        Cloudflare Global Edge (300+)      │
                          │                                           │
[Visitor GET /:slug] ────►│  1. Workers KV Lookup             │
                          │     ├─ HIT  ──► Check TTL & Password Gate │
                          │     └─ MISS ──► Query D1 ──► Backfill KV  │
                          │                                           │
                          │  2. Geo-Routing (cf.country resolution)   │
                          │                                           │
                          │  3. HTTP 302 Redirect (Immediate)         │
                          └───────────────────────────────────────────┘
```

---

## 🚀 Deployment

Two ways to deploy. Neither puts real IDs into the repo —
`wrangler.toml` only has placeholders; the real IDs come from variables
you set yourself.

### Method 1: Git Integration (no Node.js needed)

1. Fork this repository to your own GitHub account.
2. In the Cloudflare dashboard, create a **D1 database** named `shelf`
   and a **KV namespace**. Copy their IDs.
3. Open **Cloudflare Dashboard → Workers & Pages → Create → Workers →
   Import a repository** and connect your fork.
4. Configure the build settings:
   - **Build command:** `npm install`
   - **Deploy command:** `npm run deploy`
5. Under **Settings → Variables and Secrets**, add these **build
   variables** (not secrets — plain variables):
   - `DEPLOY_D1_DATABASE_ID`: your D1 database ID
   - `DEPLOY_KV_NAMESPACE_ID`: your KV namespace ID
6. Add an encrypted secret:
   - `ADMIN_TOKEN`: letters and digits only (see below).
7. Push to `main` — every push auto-deploys. You will get a
   `*.workers.dev` domain; attach a custom domain under
   **Settings → Domains & Routes** if you want one.
8. After the first deploy, check **Settings → Bindings**. The deploy
   normally adds the D1 (`DB`) and KV (`KV`) bindings automatically.
   If they are missing, add them manually: **Add binding → D1
   database → `DB` → `shelf`**, and **Add binding → KV namespace →
   `KV` → `shelf`**.

### Method 2: Wrangler CLI (Node.js 18+)

```bash
git clone https://github.com/VeloxSpace/Shelf.git
cd Shelf
npm install
npx wrangler login

# Create D1 database and KV namespace, then copy the returned IDs
npx wrangler d1 create shelf
npx wrangler kv namespace create KV

# Set the IDs (macOS / Linux)
export DEPLOY_D1_DATABASE_ID="your-d1-database-id"
export DEPLOY_KV_NAMESPACE_ID="your-kv-namespace-id"

# First deploy: generates wrangler.deploy.toml, applies D1 migrations, and deploys the Worker
npm run deploy

# Upload ADMIN_TOKEN after the Worker exists (letters and digits only)
npx wrangler secret put ADMIN_TOKEN --config wrangler.deploy.toml
```

On Windows PowerShell, set the variables before `npm run deploy`:

```powershell
$env:DEPLOY_D1_DATABASE_ID="your-d1-database-id"
$env:DEPLOY_KV_NAMESPACE_ID="your-kv-namespace-id"
npm run deploy
npx wrangler secret put ADMIN_TOKEN --config wrangler.deploy.toml
```

> **Note:** If you deploy on a Cloudflare account that has not previously used Workers and the default `*.workers.dev` URL returns **Error 1101** with `0` invocations in metrics, attach a custom domain under **Workers & Pages → `shelf` → Domains** — requests through the custom domain will work immediately.

### Admin password

`ADMIN_TOKEN` is the dashboard login password. Use letters and digits
only. Other characters (such as `!` or spaces) make every login fail
with `400 Bad Request`. Generate one with `openssl rand -hex 32`, or on
Windows PowerShell with
`[guid]::NewGuid().ToString("N") + [guid]::NewGuid().ToString("N")`.

### How it works

`scripts/deploy.mjs` reads `DEPLOY_D1_DATABASE_ID` and
`DEPLOY_KV_NAMESPACE_ID`, fills them into `wrangler.toml`, writes a
gitignored `wrangler.deploy.toml`, runs the D1 migration, and deploys.
The generated config is never committed, so no real IDs ever land in
the repo.

---

## 🔌 API Reference

All `/api/*` endpoints require `Authorization: Bearer <ADMIN_TOKEN>`.

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/links?q=&sort=` | List, search, and sort short links (`newest`, `az`, `za`). |
| `POST` | `/api/links` | Create a new short link (auto-generates 7-char crypto slug if omitted). |
| `PUT` | `/api/links/:slug` | Update destination URL, remark, password, TTL, or geo-rules. |
| `DELETE` | `/api/links/:slug` | Delete a short link and purge KV cache. |
| `POST` | `/api/backup` | Export a full JSON snapshot (and archive to R2 if bound). |
| `POST` | `/api/import` | Batch import links from a JSON snapshot. |

### Example: Create Short Link via cURL

```bash
curl -X POST https://your-domain.com/api/links \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "target_url": "https://github.com/VeloxSpace/Shelf",
    "slug": "shelf",
    "remark": "Official Repo",
    "geo_rules": "{\"US\":\"https://github.com/VeloxSpace/Shelf\"}"
  }'
```

---

<div align="center">
  <sub>Built with ❤️ by <a href="https://github.com/VeloxSpace">VeloxSpace</a> • © 2026 VeloxSpace. Released under the AGPL-3.0 License.</sub>
</div>
