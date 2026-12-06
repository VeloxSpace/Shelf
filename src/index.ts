import { Hono } from 'hono';
import { bearerAuth } from 'hono/bearer-auth';
import { HTTPException } from 'hono/http-exception';
import { apiRoutes } from './api';
import { handleEdgeRedirect } from './edge';
import { renderAdminUI } from './ui';
import { renderLandingPage } from './landing';

export type Bindings = {
  DB: D1Database;
  KV: KVNamespace;
  ASSETS?: Fetcher;
  BACKUP_BUCKET?: R2Bucket;
  ADMIN_TOKEN: string;
};

const app = new Hono<{ Bindings: Bindings }>();

// Catch unexpected runtime errors so logs capture the stack instead of surfacing raw 1101s
app.onError((err, c) => {
  if (err instanceof HTTPException) {
    return err.getResponse();
  }
  console.error('[shelf] unhandled worker error:', err);
  return c.text('Internal Server Error', 500);
});

// Public landing page (home)
app.get('/', (c) => c.html(renderLandingPage()));

// Static assets passthrough (/logo.svg, /logo-light.svg, etc.)
for (const p of ['/logo.svg', '/logo-light.svg']) {
  app.get(p, async (c) => {
    if (c.env.ASSETS) {
      return c.env.ASSETS.fetch(c.req.raw);
    }
    return c.notFound();
  });
}

// PWA static assets passthrough (manifest / service worker / icons), must come before the short-link catch-all route
for (const p of ['/manifest.webmanifest', '/sw.js', '/icon-192.png', '/icon-512.png', '/apple-touch-icon.png']) {
  app.get(p, async (c) => {
    if (c.env.ASSETS) {
      return c.env.ASSETS.fetch(c.req.raw);
    }
    return c.notFound();
  });
}

// Bilingual card-grid admin dashboard
app.get('/admin', (c) => c.html(renderAdminUI()));

// Admin API: strict Bearer Token auth, with a fixed-window per-IP rate limit on
// failed auth attempts so a leaked or guessed token cannot be brute-forced without
// burning KV's daily write quota on normal authenticated admin requests.
app.use('/api/*', async (c, next) => {
  if (!c.env.ADMIN_TOKEN) {
    return c.text('Server Misconfigured: ADMIN_TOKEN not set', 500);
  }
  const clientIp = c.req.header('CF-Connecting-IP') || 'unknown';
  const bucket = Math.floor(Date.now() / 60000);
  const rlKey = `ratelimit:authfail:${clientIp}:${bucket}`;
  const failCount = Number((await c.env.KV.get(rlKey)) || 0);
  if (failCount >= 20) {
    return c.text('Too Many Requests: slow down', 429);
  }
  const auth = bearerAuth<{ Bindings: Bindings }>({ token: c.env.ADMIN_TOKEN });
  let passedAuth = false;
  try {
    await auth(c, async () => {
      passedAuth = true;
      await next();
    });
  } finally {
    if (!passedAuth) {
      c.executionCtx.waitUntil(
        c.env.KV.put(rlKey, String(failCount + 1), { expirationTtl: 120 }).catch((err) => {
          console.error('[shelf] rate-limit counter write failed:', err);
        })
      );
    }
  }
});

app.route('/api', apiRoutes);

// Edge short-link redirect engine
app.all('/:slug', handleEdgeRedirect);

export default app;
