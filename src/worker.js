// Shelf — API + short redirect. The dashboard website lives in public/
// (index.html, app.js, style.css) and is served as static assets.
// Data lives in a D1 table `sites` (slug, url, title, created_at).
// Admin calls need a Bearer token from env SHELF_TOKEN
// (set with `wrangler secret put SHELF_TOKEN`, never in the repo).

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });
}

function randomSlug(n = 6) {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  const buf = new Uint8Array(n);
  crypto.getRandomValues(buf);
  return [...buf].map((b) => chars[b % chars.length]).join('');
}

function validSlug(s) {
  return typeof s === 'string' && /^[a-z0-9][a-z0-9-]{0,31}$/i.test(s);
}

function validUrl(u) {
  try {
    const x = new URL(u);
    return x.protocol === 'http:' || x.protocol === 'https:';
  } catch {
    return false;
  }
}

// Constant-time compare so the token is not leakable via timing.
function authed(request, env) {
  const token = env.SHELF_TOKEN;
  if (!token) return false;
  const h = request.headers.get('authorization') || '';
  if (!h.startsWith('Bearer ')) return false;
  const given = h.slice(7);
  if (given.length !== token.length) return false;
  let diff = 0;
  for (let i = 0; i < token.length; i++) diff |= given.charCodeAt(i) ^ token.charCodeAt(i);
  return diff === 0;
}

async function listSites(env) {
  const { results } = await env.DB.prepare(
    'SELECT slug, url, title, created_at FROM sites ORDER BY created_at DESC'
  ).all();
  return results;
}

// Accept Shelf's own export, a plain array, or Sink-style { links: [...] }.
function normalizeImport(body) {
  const arr = Array.isArray(body) ? body : body.sites || body.links || [];
  const out = [];
  for (const item of arr) {
    if (!item || typeof item !== 'object') continue;
    const slug = item.slug || item.short || item.id;
    const url = item.url || item.target || item.longUrl;
    const title = item.title || item.name || url;
    if (!validSlug(String(slug || '')) || !validUrl(String(url || ''))) continue;
    out.push({
      slug: String(slug).toLowerCase(),
      url: String(url),
      title: String(title).slice(0, 120),
      created_at: Number(item.created_at) || Date.now(),
    });
  }
  return out;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    // ---- API ----
    if (path === '/api/sites' && request.method === 'GET') {
      if (!authed(request, env)) return json({ error: 'unauthorized' }, 401);
      return json({ sites: await listSites(env) });
    }

    if (path === '/api/sites' && request.method === 'POST') {
      if (!authed(request, env)) return json({ error: 'unauthorized' }, 401);
      const body = await request.json().catch(() => ({}));
      const slug = (body.slug || randomSlug()).toLowerCase();
      if (!validSlug(slug)) return json({ error: 'bad slug (a-z, 0-9, -, max 32)' }, 400);
      if (!validUrl(body.url)) return json({ error: 'bad url (must start with http:// or https://)' }, 400);
      const title = String(body.title || body.url).slice(0, 120);
      const now = Date.now();
      const r = await env.DB.prepare(
        'INSERT INTO sites (slug, url, title, created_at) VALUES (?, ?, ?, ?) ' +
        'ON CONFLICT(slug) DO UPDATE SET url=excluded.url, title=excluded.title'
      ).bind(slug, body.url, title, now).run();
      if (!r.success) return json({ error: 'db error' }, 500);
      return json({ slug, url: body.url, title, created_at: now }, 201);
    }

    if (path.startsWith('/api/sites/') && request.method === 'DELETE') {
      if (!authed(request, env)) return json({ error: 'unauthorized' }, 401);
      const slug = decodeURIComponent(path.slice('/api/sites/'.length));
      await env.DB.prepare('DELETE FROM sites WHERE slug = ?').bind(slug).run();
      return json({ ok: true });
    }

    if (path === '/api/export' && request.method === 'GET') {
      if (!authed(request, env)) return json({ error: 'unauthorized' }, 401);
      const sites = await listSites(env);
      return new Response(JSON.stringify({ version: 1, exported_at: new Date().toISOString(), sites }, null, 2), {
        headers: {
          'content-type': 'application/json; charset=utf-8',
          'content-disposition': 'attachment; filename="shelf-export.json"',
        },
      });
    }

    if (path === '/api/import' && request.method === 'POST') {
      if (!authed(request, env)) return json({ error: 'unauthorized' }, 401);
      const body = await request.json().catch(() => null);
      if (!body) return json({ error: 'bad json' }, 400);
      const sites = normalizeImport(body);
      if (!sites.length) return json({ error: 'nothing importable found' }, 400);
      const stmts = sites.map((s) =>
        env.DB.prepare(
          'INSERT INTO sites (slug, url, title, created_at) VALUES (?, ?, ?, ?) ' +
          'ON CONFLICT(slug) DO NOTHING'
        ).bind(s.slug, s.url, s.title, s.created_at)
      );
      await env.DB.batch(stmts);
      return json({ ok: true, imported: sites.length });
    }

    if (path.startsWith('/api/')) return json({ error: 'not found' }, 404);

    // ---- Short redirect: /:slug -> target (public) ----
    if (request.method === 'GET' && /^\/[A-Za-z0-9][A-Za-z0-9-]{0,31}$/.test(path)) {
      const slug = path.slice(1).toLowerCase();
      const row = await env.DB.prepare('SELECT url FROM sites WHERE slug = ?').bind(slug).first();
      if (row) return Response.redirect(row.url, 302);
      return new Response('404 — no such shelf item', { status: 404 });
    }

    // ---- Everything else: the dashboard website (public/) ----
    return env.ASSETS.fetch(request);
  },
};
