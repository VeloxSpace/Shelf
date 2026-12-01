<div align="center">
  <a href="https://github.com/VeloxSpace/Shelf">
    <img src="./public/logo.svg?v=2" alt="Shelf Logo" width="84" height="84" />
  </a>

  <h1>Shelf</h1>

  <p>
    <strong>Simple, Fast, and Secure Edge ShortLink, Geo-Router & Telemetry Engine on Cloudflare.</strong>
  </p>

  <p>
    <a href="#-features">Features</a> •
    <a href="#%EF%B8%8F-architecture">Architecture</a> •
    <a href="#-one-click-deployment">Deployment</a> •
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
| 📊 **Non-Blocking Telemetry** | Asynchronous `ctx.waitUntil()` logging captures clicks, country/city, ASN, anonymized SHA-256 IP hashes, Referer, and User-Agent without blocking redirects. |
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
                          │     └─ ctx.waitUntil() ──► Async Log D1   │
                          └───────────────────────────────────────────┘
```

---

## 🚀 One-Click Deployment

### 0. Prerequisites

- Node.js 18+ and npm installed.
- A Cloudflare account. Log in to Wrangler first — without this step every
  command below fails:

```bash
npx wrangler login
```

### 1. Provision Cloudflare Resources
Create a **D1 Database** and a **KV Namespace** via Wrangler CLI:

```bash
npx wrangler d1 create shelf
npx wrangler kv namespace create KV
```

The D1 name must be `shelf`, matching `database_name` in `wrangler.toml`.
Copy the generated `database_id` and KV `id` into `wrangler.toml`
(`[[d1_databases]]` and `[[kv_namespaces]]`).

### 2. Set the admin password

```bash
npx wrangler secret put ADMIN_TOKEN
```

Type a password made of letters and digits only. Other characters (such as
`!` or spaces) make every login fail with `400 Bad Request`.
Generate one with `openssl rand -hex 32`, or on Windows PowerShell with
`[guid]::NewGuid().ToString("N") + [guid]::NewGuid().ToString("N")`.

### 3. Create the tables and deploy

```bash
npx wrangler d1 migrations apply DB --remote
npx wrangler deploy
```

### 4. Deploy via Git Integration (alternative to step 3)
1. Push this repository to your GitHub account (`https://github.com/VeloxSpace/Shelf`).
2. Open **Cloudflare Dashboard → Workers & Pages → Create → Workers → Import a repository**.
3. Configure the build settings:
   - **Build command:** `npm install`
   - **Deploy command:** `npx wrangler d1 migrations apply DB --remote && npx wrangler deploy`
4. Navigate to **Settings → Variables and Secrets** and add an encrypted secret:
   - `ADMIN_TOKEN`: letters and digits only (see step 2).
5. Attach your custom domain under **Settings → Domains & Routes**.

---

## 🔌 API Reference

All `/api/*` endpoints require `Authorization: Bearer <ADMIN_TOKEN>`.

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/links?q=&sort=` | List, search, and sort short links (`newest`, `az`, `za`, `clicks`). |
| `POST` | `/api/links` | Create a new short link (auto-generates 7-char crypto slug if omitted). |
| `PUT` | `/api/links/:slug` | Update destination URL, remark, password, TTL, or geo-rules. |
| `DELETE` | `/api/links/:slug` | Delete a short link and purge KV cache + click logs. |
| `GET` | `/api/stats/:slug` | Retrieve the latest 50 edge access logs for a specific slug. |
| `GET` | `/api/analytics` | Fetch global click totals, top links, country breakdown, and 24h stream. |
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
