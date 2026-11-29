# Shelf · Private web bookshelf

Shelf is a private, bilingual bookmark collection with custom short links. It is built with plain HTML, CSS and JavaScript (no frontend framework, dependencies, or build step) and runs on Cloudflare Workers with D1.


## Features

- Chinese default / English toggle
- Light and dark themes
- Password login using signed HttpOnly, Secure, SameSite session cookie
- Bookmark cards with favicon, title, domain, note and saved date
- **Custom short code on create:** optional 3–12 character alphanumeric slug; leave blank to get a random 7-character code; duplicate slugs are rejected
- Short-link redirects at `https://your-domain/<slug>` using HTTP 302
- Editing does not alter a bookmark's slug, so existing links remain valid
- JSON import/export; imports preserve valid original short codes and created_at values (ISO strings or numeric timestamps); slug collisions/missing slugs are regenerated, duplicate URLs skipped
- Search title, URL, domain, note and slug; Ctrl/⌘+K focus shortcut
- Sort by newest, oldest, or name
- Today-added count in the dashboard overview
- Add/edit/delete, immediate UI updates
- PWA manifest, SVG and PNG app icons (192/512), and lightweight service worker for static asset caching
- Responsive desktop and mobile layout


## Cloudflare deployment (use your existing D1 database named `shelf`)

> **Migration is destructive to the existing `sites` table. Export your data first and keep the JSON backup somewhere safe.** The import flow is designed to retain each item's original short code and saved timestamp when possible.

### 1. Export from the old Shelf version

Before replacing your deployed code, log in to your current Shelf and use **Export JSON**. Download the export file and verify it contains your saved sites, their `slug` values and `created_at` values. Keep a backup outside this project folder.

### 2. Fill in the existing D1 database ID

Do **not** create another D1 database. Open `wrangler.toml` and fill the `database_id` blank with the ID of your existing database named `shelf`:


```toml
[[d1_databases]]
binding = "DB"
database_name = "shelf"
database_id = "PASTE_YOUR_EXISTING_SHELF_D1_ID_HERE"
```

### 3. Remove the old table and create the updated schema

After the JSON backup has been verified, run the destructive table reset against the existing D1 database. This migration replaces the old table layout; it does not create a new database.

```bash
npx wrangler d1 execute shelf --remote --command="DROP TABLE IF EXISTS sites;"
npx wrangler d1 execute shelf --remote --file=./schema.sql
```

The new schema intentionally leaves `created_at` without a declared SQLite affinity, so imported ISO text and numeric epoch timestamps retain their original value type. **Do not run the DROP command before making and checking your export backup.**

### 4. Set or refresh Worker secrets

Set your password and session signing secret (keep them private):

```bash
npx wrangler secret put PASSWORD
npx wrangler secret put SESSION_SECRET
```

Generate a secure signing key locally, if needed:


```bash
openssl rand -hex 32
```

### 5. Import your backup

Deploy the new build, open Shelf and sign in. Use **Import JSON** and select the old export. Sink link-export JSON with a top-level `links` array is supported; its `slug`, `createdAt` (numeric Unix timestamp), `comment` (note), `url`, and optional `title` fields are recognized:

- Existing, valid short codes are retained unchanged if they are not already occupied.
- Missing or conflicting short codes are assigned new random 7-character codes.
- `created_at` is imported as provided (ISO date string or numeric timestamp); if missing, a current timestamp is assigned.
- Duplicate URLs are skipped.

Review the import completion toast (added / preserved codes / regenerated codes / skipped). Confirm the expected number of links and test a few migrated short URLs before removing your backup.

### 6. Deploy

```bash
npx wrangler deploy
```

Use the Worker `workers.dev` URL or bind a custom domain under Cloudflare Worker settings. A dedicated hostname such as `shelf.example.com` is recommended because short links use the root path (`/<slug>`).


## Local development

Install Node.js and Wrangler (Wrangler is only for local serving/deployment; Shelf itself has no npm dependencies or build command). Copy `.dev.vars.example` to `.dev.vars`, fill in the local password and session secret, and run:


```bash
npx wrangler dev
```


## API endpoints

- `POST /api/auth/login`
- `GET /api/auth/session`
- `POST /api/auth/logout`
- `GET /api/sites`
- `POST /api/sites` (optional `slug`)
- `PUT /api/sites/:id` (slug is immutable)
- `DELETE /api/sites/:id`
- `GET /api/export`
- `POST /api/import`
- `GET /:slug` — 302 redirect to the saved destination


## Project structure

```text
Shelf/
├── worker.js
├── schema.sql
├── wrangler.toml
├── README.md
├── .dev.vars.example
└── public/
    ├── index.html
    ├── style.css
    ├── app.js
    ├── manifest.webmanifest
    ├── sw.js
    └── assets/
        ├── logo.svg
        └── icon.svg
```

## Notes

- Only `http://` and `https://` URLs are accepted.
- Duplicate destination URLs are prevented on create/edit and skipped on import.
- Import limit is 1,000 records per request.
- Session cookie lifetime is seven days.
- Short codes are case-sensitive alphanumeric strings from 3 to 12 characters; auto-generated codes are 7 characters.
- Short link routes are redirected with HTTP 302.
- Bookmark management is authenticated; short links are intentionally public redirect endpoints.
