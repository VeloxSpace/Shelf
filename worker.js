const COOKIE_NAME = 'shelf_session';
const SESSION_TTL = 7 * 24 * 60 * 60;
const RESERVED = new Set(['api', 'assets', 'favicon.ico', 'robots.txt', 'style.css', 'app.js', 'index.html', 'manifest.webmanifest', 'logo.svg', 'icon.svg', 'sw.js']);

const json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers } });
const now = () => new Date().toISOString();
const base64url = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromBase64url = str => Uint8Array.from(atob(str.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - str.length % 4) % 4)), c => c.charCodeAt(0));
async function hmac(secret, data) { const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return base64url(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(data))); }
async function tokenFor(env) { const payload = base64url(new TextEncoder().encode(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + SESSION_TTL, v: 1 }))); return `${payload}.${await hmac(env.SESSION_SECRET, payload)}`; }
async function validSession(request, env) { const cookie = request.headers.get('cookie') || ''; const match = cookie.match(new RegExp(`(?:^|;\\s*)${COOKIE_NAME}=([^;]+)`)); if (!match) return false; const [payload, sig] = match[1].split('.'); if (!payload || !sig) return false; try { const expected = await hmac(env.SESSION_SECRET, payload); if (!constantTimeEqual(sig, expected)) return false; const data = JSON.parse(new TextDecoder().decode(fromBase64url(payload))); return data.v === 1 && data.exp > Math.floor(Date.now() / 1000); } catch { return false; } }
function constantTimeEqual(a, b) { if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false; let out = 0; for (let i = 0; i < a.length; i++) out |= a.charCodeAt(i) ^ b.charCodeAt(i); return out === 0; }
function cookie(value, maxAge = SESSION_TTL) { return `${COOKIE_NAME}=${value}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`; }
function clearCookie() { return `${COOKIE_NAME}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`; }
function validUrl(raw) { try { const u = new URL(raw); return ['http:', 'https:'].includes(u.protocol) ? u.href : null; } catch { return null; } }
const validSlug = value => typeof value === 'string' && /^[a-zA-Z0-9]{3,12}$/.test(value);
function randomSlug(length = 7) { const chars = 'abcdefghjkmnpqrstuvwxyz23456789'; let result = ''; for (let i = 0; i < length; i++) result += chars[crypto.getRandomValues(new Uint8Array(1))[0] % chars.length]; return result; }
async function slugExists(db, slug) { return !!(await db.prepare('SELECT 1 FROM sites WHERE slug=?').bind(slug).first()); }
async function uniqueSlug(db, length = 7) { for (let i = 0; i < 30; i++) { const slug = randomSlug(length); if (!(await slugExists(db, slug))) return slug; } throw new Error('Unable to create unique short code'); }
function importedSlug(item) { const direct = item?.slug ?? item?.short_code ?? item?.shortCode ?? item?.code ?? item?.short; if (typeof direct === 'string' && validSlug(direct)) return direct; for (const candidate of [item?.short_url, item?.shortUrl, item?.shortlink, item?.shortLink]) { if (typeof candidate !== 'string' || !candidate) continue; if (validSlug(candidate)) return candidate; try { const pathSlug = new URL(candidate, 'https://shelf-import.invalid').pathname.split('/').filter(Boolean).at(-1); if (validSlug(pathSlug)) return pathSlug; } catch {} } return typeof direct === 'string' ? direct : ''; }
async function resolveImportSlug(db, preferred) { if (validSlug(preferred) && !(await slugExists(db, preferred))) return preferred; return uniqueSlug(db, 7); }
function mapSite(row) { return { id: row.id, slug: row.slug, url: row.url, title: row.title, description: row.description || '', created_at: row.created_at, updated_at: row.updated_at }; }
async function readBody(request) { try { return await request.json(); } catch { return null; } }
async function route(request, env) {
  const url = new URL(request.url), path = url.pathname, method = request.method;
  if (path === '/api/auth/login' && method === 'POST') { const body = await readBody(request); if (!body || typeof body.password !== 'string') return json({ error: 'Password required' }, 400); if (!env.PASSWORD || !env.SESSION_SECRET) return json({ error: 'Server auth is not configured' }, 500); if (!constantTimeEqual(body.password, env.PASSWORD)) return json({ error: 'Invalid password' }, 401); const token = await tokenFor(env); return json({ authenticated: true }, 200, { 'set-cookie': cookie(token) }); }
  if (path === '/api/auth/session' && method === 'GET') return json({ authenticated: await validSession(request, env) });
  if (path === '/api/auth/logout' && method === 'POST') return json({ ok: true }, 200, { 'set-cookie': clearCookie() });
  if (path === '/api/health' && method === 'GET') return json({ ok: true });
  if (path.startsWith('/api/')) {
    if (!(await validSession(request, env))) return json({ error: 'Unauthorized' }, 401);
    const db = env.DB;
    if (path === '/api/sites' && method === 'GET') { const rows = await db.prepare('SELECT * FROM sites ORDER BY created_at DESC').all(); return json({ sites: (rows.results || []).map(mapSite) }); }
    if (path === '/api/sites' && method === 'POST') {
      const body = await readBody(request); if (!body) return json({ error: 'Invalid JSON' }, 400);
      const normalized = validUrl(body.url), title = String(body.title || '').trim().slice(0, 100); if (!normalized || !title) return json({ error: 'Valid URL and title required' }, 400);
      const dupUrl = await db.prepare('SELECT id FROM sites WHERE url=?').bind(normalized).first(); if (dupUrl) return json({ error: 'URL already saved' }, 409);
      const requestedSlug = String(body.slug || '').trim(); if (requestedSlug && !validSlug(requestedSlug)) return json({ error: 'Short code must be 3-12 letters or numbers' }, 400);
      const slug = requestedSlug || await uniqueSlug(db, 7); if (await slugExists(db, slug)) return json({ error: 'Short code already exists' }, 409);
      const id = crypto.randomUUID(), timestamp = now(), description = String(body.description || '').trim().slice(0, 300);
      await db.prepare('INSERT INTO sites(id,slug,url,title,description,created_at,updated_at) VALUES(?,?,?,?,?,?,?)').bind(id, slug, normalized, title, description, timestamp, timestamp).run();
      const row = await db.prepare('SELECT * FROM sites WHERE id=?').bind(id).first(); return json({ site: mapSite(row) }, 201);
    }
    const siteMatch = path.match(/^\/api\/sites\/([^/]+)$/);
    if (siteMatch) { const id = decodeURIComponent(siteMatch[1]);
      if (method === 'PUT') { const body = await readBody(request); if (!body) return json({ error: 'Invalid JSON' }, 400); const normalized = validUrl(body.url), title = String(body.title || '').trim().slice(0, 100); if (!normalized || !title) return json({ error: 'Valid URL and title required' }, 400); const existing = await db.prepare('SELECT id FROM sites WHERE url=? AND id<>?').bind(normalized, id).first(); if (existing) return json({ error: 'URL already saved' }, 409); const result = await db.prepare('UPDATE sites SET url=?,title=?,description=?,updated_at=? WHERE id=?').bind(normalized, title, String(body.description || '').trim().slice(0, 300), now(), id).run(); if (!result.meta.changes) return json({ error: 'Not found' }, 404); const row = await db.prepare('SELECT * FROM sites WHERE id=?').bind(id).first(); return json({ site: mapSite(row) }); }
      if (method === 'DELETE') { const result = await db.prepare('DELETE FROM sites WHERE id=?').bind(id).run(); if (!result.meta.changes) return json({ error: 'Not found' }, 404); return json({ ok: true }); }
    }
    if (path === '/api/export' && method === 'GET') { const rows = await db.prepare('SELECT slug,url,title,description,created_at,updated_at FROM sites ORDER BY created_at DESC').all(); return json({ version: 2, exported_at: now(), sites: rows.results || [] }); }
    if (path === '/api/import' && method === 'POST') {
      const body = await readBody(request), items = Array.isArray(body) ? body : (body?.sites || body?.links || body?.data); if (!Array.isArray(items)) return json({ error: 'sites array required' }, 400); if (items.length > 1000) return json({ error: 'Import limit is 1000 sites' }, 413);
      let imported = 0, skipped = 0, preservedSlugs = 0, regeneratedSlugs = 0;
      for (const item of items) {
        const urlValue = validUrl(item?.url); let title = String(item?.title || '').trim().slice(0, 100); if (!title && urlValue) { try { title = new URL(urlValue).hostname.replace(/^www\./, '').slice(0, 100); } catch {} } if (!urlValue || !title) { skipped++; continue; }
        if (await db.prepare('SELECT id FROM sites WHERE url=?').bind(urlValue).first()) { skipped++; continue; }
        const id = crypto.randomUUID(), incomingSlug = importedSlug(item), slug = await resolveImportSlug(db, incomingSlug), description = String(item.description ?? item.comment ?? '').trim().slice(0, 300);
        // Preserve the incoming timestamp value (ISO string or numeric epoch) when present; only missing values use now.
        const createdAt = item.created_at ?? item.createdAt ?? now(), updatedAt = item.updated_at ?? item.updatedAt ?? createdAt;
        if (validSlug(incomingSlug) && slug === incomingSlug) preservedSlugs++; else regeneratedSlugs++;
        await db.prepare('INSERT INTO sites(id,slug,url,title,description,created_at,updated_at) VALUES(?,?,?,?,?,?,?)').bind(id, slug, urlValue, title, description, createdAt, updatedAt).run(); imported++;
      }
      return json({ ok: true, imported, skipped, preservedSlugs, regeneratedSlugs });
    }
    return json({ error: 'API endpoint not found' }, 404);
  }
  if (method === 'GET' && path !== '/' && !path.includes('.') && !RESERVED.has(path.slice(1)) && path.split('/').filter(Boolean).length === 1) { const slug = decodeURIComponent(path.slice(1)); if (!validSlug(slug)) return json({ error: 'Short link not found' }, 404); const row = await env.DB.prepare('SELECT url FROM sites WHERE slug=?').bind(slug).first(); if (!row) return json({ error: 'Short link not found' }, 404); return Response.redirect(row.url, 302); }
  return env.ASSETS.fetch(request);
}
export default { fetch(request, env) { return route(request, env).catch(err => { console.error('Shelf request error', err); return json({ error: 'Internal server error' }, 500); }); } };
