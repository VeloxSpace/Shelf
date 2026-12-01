import { Context } from 'hono';
import { Bindings } from './index';

export interface CachedLink {
  target_url: string;
  password?: string;
  geo_rules?: Record<string, string>;
  expires_at?: number | null;
}

async function hashIP(ip: string): Promise<string> {
  const data = new TextEncoder().encode(ip + '_shelf_edge_salt');
  const hash = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hash))
    .slice(0, 8)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Verify a link password. Stored format is "sha256$<salt>$<hash>" (see api.ts);
// legacy plaintext passwords (if any) are still accepted so old links keep working.
async function verifyLinkPassword(input: string, stored: string): Promise<boolean> {
  if (!stored) return false;
  if (stored.startsWith('sha256$')) {
    const parts = stored.split('$');
    if (parts.length !== 3) return false;
    const [, salt, expectedHash] = parts;
    const data = new TextEncoder().encode(salt + ':' + input);
    const hash = await crypto.subtle.digest('SHA-256', data);
    const hashHex = Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, '0')).join('');
    return hashHex === expectedHash;
  }
  return input === stored;
}

function renderPasswordGate(slug: string, error = false): string {
  const safeSlug = escapeHtml(slug);
  return `<!DOCTYPE html>
<html lang="en" class="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Protected Link | Shelf</title>
  <link rel="icon" type="image/svg+xml" href="/logo.svg" />
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-zinc-950 text-zinc-100 font-mono min-h-screen flex items-center justify-center p-4">
  <form method="POST" action="/${safeSlug}" class="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-6 max-w-sm w-full space-y-4 shadow-2xl">
    <div class="flex items-center gap-2.5 text-emerald-400 font-bold">
      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>
      <span>Protected Link (/${safeSlug})</span>
    </div>
    <p class="text-xs text-zinc-400">This Shelf link is password-protected. Enter password to unlock.</p>
    ${error ? '<p class="text-xs text-red-400">Invalid password. Access denied.</p>' : ''}
    <input type="password" name="pwd" required autofocus placeholder="Enter Password / 输入访问密码"
      class="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-500" />
    <button type="submit" class="w-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold rounded-lg py-2 text-sm transition cursor-pointer">
      Unlock / 解锁跳转
    </button>
  </form>
</body>
</html>`;
}

export async function handleEdgeRedirect(c: Context<{ Bindings: Bindings }>) {
  const slug = c.req.param('slug');
  if (!slug || slug === 'favicon.ico' || slug === 'robots.txt') {
    return c.notFound();
  }

  const now = Math.floor(Date.now() / 1000);
  let linkData = await c.env.KV.get<CachedLink>(`link:${slug}`, 'json');

  if (!linkData) {
    const row = await c.env.DB.prepare(
      'SELECT target_url, password, geo_rules, expires_at FROM links WHERE slug = ?'
    )
      .bind(slug)
      .first<{ target_url: string; password: string; geo_rules: string; expires_at: number | null }>();

    if (!row) return c.text('404 - Short Link Not Found', 404);

    if (row.expires_at && now > row.expires_at) {
      return c.text('410 - Short Link Expired', 410);
    }

    linkData = {
      target_url: row.target_url,
      password: row.password || '',
      geo_rules: JSON.parse(row.geo_rules || '{}'),
      expires_at: row.expires_at,
    };

    const kvOptions: KVNamespacePutOptions = {};
    if (row.expires_at) {
      const ttl = row.expires_at - now;
      if (ttl >= 60) {
        kvOptions.expirationTtl = ttl;
      }
    }

    c.executionCtx.waitUntil(
      c.env.KV.put(`link:${slug}`, JSON.stringify(linkData), kvOptions).catch((err) => {
        console.error(`[shelf] KV backfill failed for slug "${slug}":`, err);
      })
    );
  }

  if (linkData.expires_at && now > linkData.expires_at) {
    c.executionCtx.waitUntil(c.env.KV.delete(`link:${slug}`));
    return c.text('410 - Short Link Expired', 410);
  }

  // Password gate: accept form POST only, reject GET ?pwd= to keep passwords out of logs and Referer
  if (linkData.password) {
    if (c.req.method !== 'POST') {
      return c.html(renderPasswordGate(slug, false), 401);
    }
    const form = await c.req.parseBody();
    const input = String(form['pwd'] || '');
    if (!(await verifyLinkPassword(input, linkData.password))) {
      return c.html(renderPasswordGate(slug, true), 401);
    }
  }

  const cf = c.req.raw.cf as Record<string, unknown> | undefined;
  const country = (cf?.country as string) || 'XX';
  const finalUrl =
    (linkData.geo_rules && linkData.geo_rules[country]) || linkData.target_url;

  c.executionCtx.waitUntil(
    (async () => {
      const ip = c.req.header('CF-Connecting-IP') || '0.0.0.0';
      const ipHash = await hashIP(ip);
      const city = (cf?.city as string) || '';
      const asn = String(cf?.asn || '');
      const ua = (c.req.header('User-Agent') || '').slice(0, 200);
      const referer = (c.req.header('Referer') || '').slice(0, 200);

      await c.env.DB.batch([
        c.env.DB.prepare('UPDATE links SET clicks = clicks + 1 WHERE slug = ?').bind(slug),
        c.env.DB.prepare(
          'INSERT INTO click_logs (slug, country, city, asn, ip_hash, user_agent, referer, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
        ).bind(slug, country, city, asn, ipHash, ua, referer, now),
      ]);
    })().catch((err) => {
      console.error(`[shelf] click logging failed for slug "${slug}":`, err);
    })
  );

  return c.redirect(finalUrl, 302);
}
