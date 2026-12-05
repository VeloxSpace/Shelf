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

// Simple KV-backed fixed-window rate limiter (coarse, per-IP). Returns true when allowed.
async function checkRateLimit(
  kv: KVNamespace,
  key: string,
  limit: number,
  windowSeconds: number
): Promise<boolean> {
  const bucket = Math.floor(Date.now() / (windowSeconds * 1000));
  const bucketKey = `${key}:${bucket}`;
  const count = Number((await kv.get(bucketKey)) || 0);
  if (count >= limit) return false;
  await kv.put(bucketKey, String(count + 1), { expirationTtl: Math.max(windowSeconds * 2, 60) });
  return true;
}

function buildKvOptions(expiresAt: number | null, now: number): KVNamespacePutOptions {
  if (!expiresAt) return {};
  const ttl = expiresAt - now;
  return ttl >= 60 ? { expirationTtl: ttl } : {};
}

// Parse and validate geo_rules (JSON string or plain object), ensuring 2-letter country codes and http(s):// targets.
function parseGeoRules(
  raw: unknown
): { ok: true; parsed: Record<string, string>; json: string } | { ok: false; error: string } {
  if (raw === undefined || raw === null || raw === '') {
    return { ok: true, parsed: {}, json: '{}' };
  }
  let candidate: unknown = raw;
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return { ok: true, parsed: {}, json: '{}' };
    try {
      candidate = JSON.parse(trimmed);
    } catch {
      return { ok: false, error: 'Invalid Geo-Routing JSON format' };
    }
  }
  if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) {
    return { ok: false, error: 'Invalid Geo-Routing JSON format' };
  }
  const parsed: Record<string, string> = {};
  for (const [country, url] of Object.entries(candidate as Record<string, unknown>)) {
    const code = country.trim().toUpperCase();
    const target = String(url ?? '').trim();
    if (!/^[A-Z]{2}$/.test(code)) {
      return { ok: false, error: `Invalid Geo-Routing country code "${code}": must be 2 letters` };
    }
    if (!/^https?:\/\//i.test(target)) {
      return { ok: false, error: `Invalid Geo-Routing URL for "${code}": must start with http:// or https://` };
    }
    parsed[code] = target;
  }
  return { ok: true, parsed, json: JSON.stringify(parsed) };
}

// List short links (keyword search and sorting supported; never expose password hashes)
const LINK_LIST_COLUMNS =
  "slug, target_url, remark, CASE WHEN password != '' THEN 1 ELSE 0 END AS has_password, geo_rules, expires_at, clicks, created_at";

apiRoutes.get('/links', async (c) => {
  const q = c.req.query('q')?.trim();
  const sort = c.req.query('sort') || 'newest';

  let orderBy = 'created_at DESC';
  if (sort === 'az') orderBy = 'slug ASC';
  else if (sort === 'za') orderBy = 'slug DESC';

  if (q) {
    const pattern = `%${q}%`;
    const { results } = await c.env.DB.prepare(
      `SELECT ${LINK_LIST_COLUMNS} FROM links WHERE slug LIKE ? OR target_url LIKE ? OR remark LIKE ? ORDER BY ${orderBy} LIMIT 300`
    )
      .bind(pattern, pattern, pattern)
      .all();
    return c.json({ links: results });
  }

  const { results } = await c.env.DB.prepare(
    `SELECT ${LINK_LIST_COLUMNS} FROM links ORDER BY ${orderBy} LIMIT 300`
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
  if (rawSlug && !/^[a-zA-Z0-9_-]{1,128}$/.test(rawSlug)) {
    return c.text('Slug can only contain letters, numbers, underscores, and hyphens (max 128 chars)', 400);
  }

  const isCustom = Boolean(rawSlug);
  const remark = String(body.remark || '').trim();
  const password = await normalizePasswordForStorage(String(body.password || '').trim());
  const rawTtl = body.ttl_hours === undefined || body.ttl_hours === null || String(body.ttl_hours).trim() === '' ? 0 : Number(body.ttl_hours);
  if (!Number.isFinite(rawTtl) || rawTtl < 0) {
    return c.text('Invalid TTL hours', 400);
  }
  const now = Math.floor(Date.now() / 1000);
  const expires_at = rawTtl > 0 ? now + Math.floor(rawTtl * 3600) : null;

  const geoResult = parseGeoRules(body.geo_rules);
  if (!geoResult.ok) {
    return c.text(geoResult.error, 400);
  }
  const parsedGeo = geoResult.parsed;
  const geoStr = geoResult.json;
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
  const existing = await c.env.DB.prepare('SELECT created_at, expires_at, password FROM links WHERE slug = ?')
    .bind(slug)
    .first<{ created_at: number; expires_at: number | null; password: string | null }>();

  if (!existing) {
    return c.text('Short link not found', 404);
  }

  const body = await c.req.json();
  const target_url = String(body.target_url || '').trim();
  if (!/^https?:\/\//i.test(target_url)) {
    return c.text('Invalid URL: must start with http:// or https://', 400);
  }

  const remark = String(body.remark || '').trim();
  const rawPassword = String(body.password || '').trim();
  // If a new password is provided, it takes precedence over clear_password
  const password = rawPassword
    ? await normalizePasswordForStorage(rawPassword)
    : body.clear_password
      ? ''
      : (existing.password || '');

  const rawTtl = body.ttl_hours === undefined || body.ttl_hours === null || String(body.ttl_hours).trim() === '' ? 0 : Number(body.ttl_hours);
  if (!Number.isFinite(rawTtl) || rawTtl < 0) {
    return c.text('Invalid TTL hours', 400);
  }
  const now = Math.floor(Date.now() / 1000);
  const expires_at =
    rawTtl > 0 ? now + Math.floor(rawTtl * 3600) : body.clear_ttl ? null : (body.expires_at ?? existing.expires_at ?? null);

  const geoResult = parseGeoRules(body.geo_rules);
  if (!geoResult.ok) {
    return c.text(geoResult.error, 400);
  }
  const parsedGeo = geoResult.parsed;

  await c.env.DB.prepare(
    `UPDATE links
     SET target_url = ?, remark = ?, password = ?, geo_rules = ?, expires_at = ?
     WHERE slug = ?`
  )
    .bind(target_url, remark, password, geoResult.json, expires_at, slug)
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
  const slugs: string[] = Array.isArray(body.slugs)
    ? Array.from(new Set(body.slugs.map((s: unknown) => String(s).trim()).filter(Boolean)))
    : [];
  if (!slugs.length) return c.json({ ok: true, deleted: 0 });

  // Chunk in groups of 25 slugs (50 D1 statements per batch) to avoid D1 batch limits
  const BATCH_SIZE = 25;
  for (let i = 0; i < slugs.length; i += BATCH_SIZE) {
    const chunk = slugs.slice(i, i + BATCH_SIZE);
    const stmts: D1PreparedStatement[] = [];
    for (const slug of chunk) {
      stmts.push(c.env.DB.prepare('DELETE FROM links WHERE slug = ?').bind(slug));
      stmts.push(c.env.DB.prepare('DELETE FROM click_logs WHERE slug = ?').bind(slug));
    }
    await c.env.DB.batch(stmts);
    await Promise.all(chunk.map((s) => c.env.KV.delete(`link:${s}`)));
  }

  return c.json({ ok: true, deleted: slugs.length });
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

// Import a JSON snapshot to restore data.
// Batch the D1 writes (one round-trip per 50 links, not one per link) so a
// large import finishes before the Worker request times out; the old
// one-by-one loop stalled at 49/76 on a real restore.
apiRoutes.post('/import', async (c) => {
  const body = await c.req.json();
  const items = Array.isArray(body.links) ? body.links : [];
  if (!items.length) return c.text('No valid links array found in JSON', 400);

  const now = Math.floor(Date.now() / 1000);

  // Validate and normalize everything first (no I/O yet)
  const valid: Array<{
    slug: string;
    target_url: string;
    remark: string;
    password: string;
    geo_rules: string;
    parsedGeo: Record<string, string>;
    expires_at: number | null;
    clicks: number;
    created_at: number;
  }> = [];
  for (const item of items) {
    const slug = String(item.slug || '').trim();
    const target_url = String(item.target_url || '').trim();
    if (!slug || !/^[a-zA-Z0-9_-]{1,128}$/.test(slug) || RESERVED_SLUGS.has(slug.toLowerCase())) continue;
    if (!/^https?:\/\//i.test(target_url)) continue;

    const geoResult = parseGeoRules(item.geo_rules);
    if (!geoResult.ok) continue;

    const remark = String(item.remark || '');
    const password = await normalizePasswordForStorage(String(item.password || ''));
    const rawExp = item.expires_at !== undefined && item.expires_at !== null && item.expires_at !== '' ? Number(item.expires_at) : null;
    const expires_at = rawExp !== null && Number.isFinite(rawExp) ? rawExp : null;
    const rawClicks = item.clicks ? Number(item.clicks) : 0;
    const clicks = Number.isFinite(rawClicks) && rawClicks >= 0 ? rawClicks : 0;
    const rawCreated = item.created_at ? Number(item.created_at) : now;
    const created_at = Number.isFinite(rawCreated) && rawCreated > 0 ? rawCreated : now;
    valid.push({
      slug,
      target_url,
      remark,
      password,
      geo_rules: geoResult.json,
      parsedGeo: geoResult.parsed,
      expires_at,
      clicks,
      created_at,
    });
  }
  if (!valid.length) return c.json({ ok: true, imported: 0, skipped: items.length });

  // Batch-insert into D1 in chunks of 50
  const BATCH_SIZE = 50;
  const inserted: typeof valid = [];
  for (let i = 0; i < valid.length; i += BATCH_SIZE) {
    const chunk = valid.slice(i, i + BATCH_SIZE);
    const stmts = chunk.map((v) =>
      c.env.DB.prepare(
        `INSERT OR IGNORE INTO links (slug, target_url, remark, password, geo_rules, expires_at, clicks, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      ).bind(v.slug, v.target_url, v.remark, v.password, v.geo_rules, v.expires_at, v.clicks, v.created_at)
    );
    const results = await c.env.DB.batch(stmts);
    results.forEach((r, idx) => {
      if ((r.meta?.changes ?? 0) > 0) inserted.push(chunk[idx]);
    });
  }

  // Refresh the KV redirect cache for newly inserted links, in parallel (using pre-validated geo_rules)
  await Promise.all(
    inserted.map((v) => {
      const cachePayload: CachedLink = {
        target_url: v.target_url,
        password: v.password,
        geo_rules: v.parsedGeo,
        expires_at: v.expires_at,
      };
      return c.env.KV.put(`link:${v.slug}`, JSON.stringify(cachePayload), buildKvOptions(v.expires_at, now));
    })
  );

  return c.json({ ok: true, imported: inserted.length, skipped: items.length - inserted.length });
});
