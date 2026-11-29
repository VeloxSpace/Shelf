# Shelf

A tiny personal site shelf on Cloudflare Workers + D1. Built to replace Sink
for storing a few dozen frequently used websites — no framework, no author to
follow, no breaking changes ever.

- Dashboard: card grid with favicon, name, short link and date, plus search
  (Ctrl/⌘+K), sort, dark mode, and a zh / EN language switch (Chinese default)
- Add / edit / delete sites, custom short code or auto-generated
  (short code is fixed once created, so old links never break)
- Short redirect: `/abc123` → target URL
- Export / import JSON backup (also accepts Sink-style exports)

## Layout

```
public/
  index.html   dashboard page
  app.js       dashboard logic (plain JS, no framework)
  style.css    dashboard styles
src/
  worker.js    API + short redirect (static assets via ASSETS binding)
schema.sql     the one D1 table
wrangler.toml  Worker config (no secrets inside)
```

## Deploy

```bash
npx wrangler d1 create shelf            # put the id in wrangler.toml
npx wrangler d1 execute shelf --file schema.sql
npx wrangler secret put SHELF_TOKEN     # admin password for the dashboard
npx wrangler deploy
```

Then open the Worker URL, enter the token once, and import the JSON you
exported from Sink. Optionally bind a custom domain (e.g.
`shelf.222382.xyz`) under Workers → Custom Domains.

## License

MIT
