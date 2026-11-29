# Shelf

<p align="center">
  <img src="./public/logo.svg" width="88" height="88" alt="Shelf Logo" />
</p>

A high-performance, zero-server Edge ShortLink, Geo-Router & Analytics Engine built on **Cloudflare Workers + D1 + KV + Hono**.

## Features
- **Write-Through Edge Cache**: Sub-10ms global redirects powered by Workers KV + D1 SQLite source of truth.
- **Public Landing Page & Card Dashboard**: Modern landing page at `/` and card-grid management dashboard at `/admin`.
- **Custom Theme & Wallpaper Engine**: 4 switchable themes (Obsidian / Cyber Navy / Matrix / Titanium Light), SVG geometric patterns, or custom wallpaper URLs.
- **Bilingual UI (ZH / EN)**: Instant one-click language switch across both landing page and dashboard.
- **Access Password Gate**: POST-verified edge password gate for sensitive links.
- **Geo-Routing & TTL**: Country-level traffic routing (`{"US":"...", "CN":"..."}`) and automatic link expiration with KV `expirationTtl`.
- **Telemetry, QR Code & Backup**: Real-time visitor logs (Country, City, ASN, Anonymized IP Hash, Referer, UA), instant QR code, JSON export & batch import.

## Deployment
1. Create a D1 database and KV namespace in Cloudflare Dashboard and fill their IDs into `wrangler.toml`.
2. Push this repository to GitHub (`https://github.com/VeloxSpace/Shelf`) and import it into **Cloudflare Workers**.
3. Set Build Command: `npm install` and Deploy Command: `npx wrangler d1 migrations apply DB --remote && npx wrangler deploy`.
4. Add secret environment variable `ADMIN_TOKEN` in Worker Settings.
