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

// 公开落地页 (首页)
app.get('/', (c) => c.html(renderLandingPage()));

// 静态资源直通 (/logo.svg, /banner.svg 等)
app.get('/logo.svg', async (c) => {
  if (c.env.ASSETS) {
    return c.env.ASSETS.fetch(c.req.raw);
  }
  return c.notFound();
});

app.get('/banner.svg', async (c) => {
  if (c.env.ASSETS) {
    return c.env.ASSETS.fetch(c.req.raw);
  }
  return c.notFound();
});

// 中英文双语卡片网格管理后台
app.get('/admin', (c) => c.html(renderAdminUI()));

// 管理接口严格 Bearer Token 鉴权
app.use('/api/*', async (c, next) => {
  if (!c.env.ADMIN_TOKEN) {
    return c.text('Server Misconfigured: ADMIN_TOKEN not set', 500);
  }
  const auth = bearerAuth<{ Bindings: Bindings }>({ token: c.env.ADMIN_TOKEN });
  return auth(c, next);
});

app.route('/api', apiRoutes);

// 边缘短链跳转引擎
app.all('/:slug', handleEdgeRedirect);

export default app;
