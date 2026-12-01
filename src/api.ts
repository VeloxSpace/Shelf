import { Hono } from 'hono';
import { Bindings } from './index';
import { CachedLink } from './edge';

export const apiRoutes = new Hono<{ Bindings: Bindings }>();

// Reserved slugs: route names and static-asset basenames a custom slug must never shadow.
// Note: slugs cannot contain dots (regex below), so dotted asset names like "sw.js" are
// unreachable as slugs; their dotless basenames are blocked here for safety.
const RESERVED_SLUGS = new Set([
  'admin', 'api', 'logo', 'logo-light',
  'favicon', 'robots',
  'sw', 'manifest', 'icon-192', 'icon-512', 'apple-touch-icon',
]);
const ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

function generateRandomSlug(length = 7): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let result = '';
  for (let i = 0; i < length; i++) {
    result += ALPHABET[bytes[i] % ALPHABET.length];
  }
  return result;
}

// Link passwords are stored hashed (SHA-256 + random per-link salt), never plaintext.
// Stored format: "sha256$<salt-hex>$<hash-hex>". Legacy plaintext passwords (if any)
// are still accepted on verify, so old links keep working.
async function hashLinkPassword(password: string): Promise<string> {
  const saltBytes = new Uint8Array(8);
  crypto.getRandomValues(saltBytes);
  const salt = Array.from(saltBytes).map((b) => b.toString(16).padStart(2, '0')).join('');
  const data = new TextEncoder().encode(salt + ':' + password);
  const hash = await crypto.subtle.digest('SHA-256', data);
  const hashHex = Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, '0')).join('');
  return `sha256$${salt}$${hashHex}`;
}

function isHashedPassword(stored: string): boolean {
  return stored.startsWith('sha256$');
}

// Normalize a password for storage: keep an already-hashed value as-is (export/re-import),
// hash a plaintext one. Empty stays empty (no password).
async function normalizePasswordForStorage(password: string): Promise<string> {
  if (!password) return '';
  if (isHashedPassword(password)) return password;
  return hashLinkPassword(password);
}

// Simple KV-backed rate limiter (coarse, per-IP). Returns true when the request is allowed.
async function checkRateLimit(
  kv: KVNamespace,
  key: string,
  limit: number,
  windowSeconds: number
): Promise<boolean> {
  const count = Number((await kv.get(key)) || 0);
  if (count >= limit) return false;
  await kv.put(key, String(count + 1), { expirationTtl: windowSeconds });
  return true;
}

function buildKvOptions(expiresAt: number | null, now: number): KVNamespacePutOptions {
  if (!expiresAt) return {};
  const ttl = expiresAt - now;
  return ttl >= 60 ? { expirationTtl: ttl } : {};
}

// List short links (keyword search and sorting supported)
apiRoutes.get('/links', async (c) => {
  const q = c.req.query('q')?.trim();
  const sort = c.req.query('sort') || 'newest';

  let orderBy = 'created_at DESC';
  if (sort === 'az') orderBy = 'slug ASC';
  else if (sort === 'za') orderBy = 'slug DESC';
  else if (sort === 'clicks') orderBy = 'clicks DESC';

  if (q) {
    const pattern = `%${q}%`;
    const { results } = await c.env.DB.prepare(
      `SELECT * FROM links WHERE slug LIKE ? OR target_url LIKE ? OR remark LIKE ? ORDER BY ${orderBy} LIMIT 300`
    )
      .bind(pattern, pattern, pattern)
      .all();
    return c.json({ links: results });
  }

  const { results } = await c.env.DB.prepare(
    `SELECT * FROM links ORDER BY ${orderBy} LIMIT 300`
  ).all();
  return c.json({ links: results });
});

// Create a short link (plain INSERT to avoid overwriting on collision; random slug collision auto-retries)
apiRoutes.post('/links', async (c) => {
  // Rate limit: 30 creates per minute per IP (admin is single-user; this stops token-abuse floods)
  const clientIp = c.req.header('CF-Connecting-IP') || 'unknown';
  if (!(await checkRateLimit(c.env.KV, `ratelimit:create:${clientIp}`, 30, 60))) {
    return c.text('Too Many Requests: slow down', 429);
  }

  const body = await c.req.json();
  const target_url = String(body.target_url || '').trim();
  if (!/^https?:\/\//i.test(target_url)) {
    return c.text('Invalid URL: must start with http:// or https://', 400);
  }

  const rawSlug = String(body.slug || '').trim();
  if (rawSlug && !/^[a-zA-Z0-9_-]+$/.test(rawSlug)) {
    return c.text('Slug can only contain letters, numbers, underscores, and hyphens', 400);
  }

  const isCustom = Boolean(rawSlug);
  const remark = String(body.remark || '').trim();
  const password = await normalizePasswordForStorage(String(body.password || '').trim());
  const ttlHours = body.ttl_hours ? Number(body.ttl_hours) : 0;
  const now = Math.floor(Date.now() / 1000);
  const expires_at = ttlHours > 0 ? now + Math.floor(ttlHours * 3600) : null;

  let parsedGeo: Record<string, string> = {};
  try {
    if (body.geo_rules && String(body.geo_rules).trim()) {
      parsedGeo = JSON.parse(String(body.geo_rules));
    }
  } catch {
    return c.text('Invalid Geo-Routing JSON format', 400);
  }

  const geoStr = JSON.stringify(parsedGeo);
  let finalSlug = '';
  const maxAttempts = isCustom ? 1 : 6;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const candidate = isCustom ? rawSlug : generateRandomSlug(7);
    if (RESERVED_SLUGS.has(candidate.toLowerCase())) {
      if (isCustom) return c.text('Reserved system slug', 400);
      continue;
    }

    try {
      await c.env.DB.prepare(
        `INSERT INTO links (slug, target_url, remark, password, geo_rules, expires_at, clicks, created_at)
         VALUES (?, ?, ?, ?, ?, ?, 0, ?)`
      )
        .bind(candidate, target_url, remark, password, geoStr, expires_at, now)
        .run();
      finalSlug = candidate;
      break;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('UNIQUE') || msg.includes('PRIMARY KEY')) {
        if (isCustom) {
          return c.text(`Slug "/${candidate}" already exists`, 409);
        }
        continue;
      }
      throw err;
    }
  }

  if (!finalSlug) {
    return c.text('Failed to allocate unique slug after retries', 500);
  }

  const cachePayload: CachedLink = {
    target_url,
    password,
    geo_rules: parsedGeo,
    expires_at,
  };
  await c.env.KV.put(`link:${finalSlug}`, JSON.stringify(cachePayload), buildKvOptions(expires_at, now));

  return c.json({ ok: true, slug: finalSlug });
});

// Edit an existing short link (preserve original created_at and clicks)
apiRoutes.put('/links/:slug', async (c) => {
  const slug = c.req.param('slug');
  const existing = await c.env.DB.prepare('SELECT created_at, expires_at FROM links WHERE slug = ?')
    .bind(slug)
    .first<{ created_at: number; expires_at: number | null }>();

  if (!existing) {
    return c.text('Short link not found', 404);
  }

  const body = await c.req.json();
  const target_url = String(body.target_url || '').trim();
  if (!/^https?:\/\//i.test(target_url)) {
    return c.text('Invalid URL: must start with http:// or https://', 400);
  }

  const remark = String(body.remark || '').trim();
  const password = await normalizePasswordForStorage(String(body.password || '').trim());
  const ttlHours = body.ttl_hours ? Number(body.ttl_hours) : 0;
  const now = Math.floor(Date.now() / 1000);
  const expires_at =
    body.clear_ttl ? null : ttlHours > 0 ? now + Math.floor(ttlHours * 3600) : (body.expires_at ?? existing.expires_at ?? null);

  let parsedGeo: Record<string, string> = {};
  try {
    if (body.geo_rules && String(body.geo_rules).trim()) {
      parsedGeo = JSON.parse(String(body.geo_rules));
    }
  } catch {
    return c.text('Invalid Geo-Routing JSON format', 400);
  }

  await c.env.DB.prepare(
    `UPDATE links
     SET target_url = ?, remark = ?, password = ?, geo_rules = ?, expires_at = ?
     WHERE slug = ?`
  )
    .bind(target_url, remark, password, JSON.stringify(parsedGeo), expires_at, slug)
    .run();

  const cachePayload: CachedLink = {
    target_url,
    password,
    geo_rules: parsedGeo,
    expires_at,
  };
  await c.env.KV.put(`link:${slug}`, JSON.stringify(cachePayload), buildKvOptions(expires_at, now));

  return c.json({ ok: true, slug });
});

// Delete one or many short links (delete from both D1 and KV)
apiRoutes.delete('/links/:slug', async (c) => {
  const slug = c.req.param('slug');
  await c.env.DB.batch([
    c.env.DB.prepare('DELETE FROM links WHERE slug = ?').bind(slug),
    c.env.DB.prepare('DELETE FROM click_logs WHERE slug = ?').bind(slug),
  ]);
  await c.env.KV.delete(`link:${slug}`);
  return c.json({ ok: true });
});

apiRoutes.post('/links/batch-delete', async (c) => {
  const body = await c.req.json();
  const slugs: string[] = Array.isArray(body.slugs) ? body.slugs.map(String) : [];
  if (!slugs.length) return c.json({ ok: true, deleted: 0 });

  const stmts: D1PreparedStatement[] = [];
  for (const slug of slugs) {
    stmts.push(c.env.DB.prepare('DELETE FROM links WHERE slug = ?').bind(slug));
    stmts.push(c.env.DB.prepare('DELETE FROM click_logs WHERE slug = ?').bind(slug));
  }
  await c.env.DB.batch(stmts);
  await Promise.all(slugs.map((s) => c.env.KV.delete(`link:${s}`)));

  return c.json({ ok: true, deleted: slugs.length });
});

// Get per-link visitor detail logs
apiRoutes.get('/stats/:slug', async (c) => {
  const slug = c.req.param('slug');
  const { results } = await c.env.DB.prepare(
    'SELECT country, city, asn, ip_hash, referer, user_agent, created_at FROM click_logs WHERE slug = ? ORDER BY created_at DESC LIMIT 50'
  )
    .bind(slug)
    .all();
  return c.json({ logs: results });
});

// Global aggregate analytics (for the Analytics and Realtime tabs)
apiRoutes.get('/analytics', async (c) => {
  const now = Math.floor(Date.now() / 1000);
  const since24h = now - 86400;

  const [totals, topLinks, countries, recentLogs] = await Promise.all([
    c.env.DB.prepare('SELECT COUNT(*) as total_links, COALESCE(SUM(clicks), 0) as total_clicks FROM links').first<{ total_links: number; total_clicks: number }>(),
    c.env.DB.prepare('SELECT slug, target_url, remark, clicks FROM links ORDER BY clicks DESC LIMIT 8').all(),
    c.env.DB.prepare('SELECT country, COUNT(*) as count FROM click_logs GROUP BY country ORDER BY count DESC LIMIT 10').all(),
    c.env.DB.prepare('SELECT slug, country, city, asn, ip_hash, referer, user_agent, created_at FROM click_logs WHERE created_at >= ? ORDER BY created_at DESC LIMIT 40').bind(since24h).all()
  ]);

  return c.json({
    total_links: totals?.total_links ?? 0,
    total_clicks: totals?.total_clicks ?? 0,
    top_links: topLinks.results,
    countries: countries.results,
    recent_logs: recentLogs.results
  });
});

// Export a full JSON snapshot (also archive to R2 when bound)
apiRoutes.post('/backup', async (c) => {
  const { results } = await c.env.DB.prepare('SELECT * FROM links ORDER BY created_at DESC').all();
  const snapshot = JSON.stringify(
    { exported_at: new Date().toISOString(), count: results.length, links: results },
    null,
    2
  );

  if (c.env.BACKUP_BUCKET) {
    const key = `backups/shelf-links-${Date.now()}.json`;
    await c.env.BACKUP_BUCKET.put(key, snapshot, {
      httpMetadata: { contentType: 'application/json' },
    });
  }

  return c.json({ ok: true, count: results.length, snapshot: JSON.parse(snapshot) });
});

// Import a JSON snapshot to restore data
apiRoutes.post('/import', async (c) => {
  const body = await c.req.json();
  const items = Array.isArray(body.links) ? body.links : [];
  if (!items.length) return c.text('No valid links array found in JSON', 400);

  const now = Math.floor(Date.now() / 1000);
  let imported = 0;

  for (const item of items) {
    const slug = String(item.slug || '').trim();
    const target_url = String(item.target_url || '').trim();
    if (!slug || !/^[a-zA-Z0-9_-]+$/.test(slug) || RESERVED_SLUGS.has(slug.toLowerCase())) continue;
    if (!/^https?:\/\//i.test(target_url)) continue;

    const remark = String(item.remark || '');
    const password = await normalizePasswordForStorage(String(item.password || ''));
    const geo_rules = typeof item.geo_rules === 'string' ? item.geo_rules : JSON.stringify(item.geo_rules || {});
    const expires_at = item.expires_at ? Number(item.expires_at) : null;
    const clicks = item.clicks ? Number(item.clicks) : 0;
    const created_at = item.created_at ? Number(item.created_at) : now;

    const result = await c.env.DB.prepare(
      `INSERT OR IGNORE INTO links (slug, target_url, remark, password, geo_rules, expires_at, clicks, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(slug, target_url, remark, password, geo_rules, expires_at, clicks, created_at)
      .run();
    if ((result.meta?.changes ?? 0) === 0) continue;

    const cachePayload: CachedLink = {
      target_url,
      password,
      geo_rules: JSON.parse(geo_rules || '{}'),
      expires_at,
    };
    await c.env.KV.put(`link:${slug}`, JSON.stringify(cachePayload), buildKvOptions(expires_at, now));
    imported++;
  }

  return c.json({ ok: true, imported });
});
