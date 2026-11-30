import { Hono } from 'hono';
import { bearerAuth } from 'hono/bearer-auth';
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

// Public landing page (home)
app.get('/', (c) => c.html(renderLandingPage()));

// Static assets passthrough (/logo.svg, etc.)
app.get('/logo.svg', async (c) => {
  if (c.env.ASSETS) {
    return c.env.ASSETS.fetch(c.req.raw);
  }
  return c.notFound();
});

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

// Admin API: strict Bearer Token auth
app.use('/api/*', async (c, next) => {
  if (!c.env.ADMIN_TOKEN) {
    return c.text('Server Misconfigured: ADMIN_TOKEN not set', 500);
  }
  const auth = bearerAuth<{ Bindings: Bindings }>({ token: c.env.ADMIN_TOKEN });
  return auth(c, next);
});

app.route('/api', apiRoutes);

// Edge short-link redirect engine
app.all('/:slug', handleEdgeRedirect);

export default app;
