export function renderLandingPage(): string {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Shelf — 简单、快速、安全的短链接生成器</title>
  <link rel="icon" type="image/svg+xml" href="/logo.svg" />
  <link rel="manifest" href="/manifest.webmanifest" />
  <meta name="theme-color" content="#173C30" />
  <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="default" />
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-white text-zinc-900 antialiased selection:bg-zinc-900 selection:text-white">
  <!-- Top navigation bar -->
  <header class="sticky top-0 z-30 bg-white/85 backdrop-blur-md border-b border-zinc-100">
    <div class="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
      <a href="/" class="flex items-center gap-2.5 font-bold text-lg tracking-tight">
        <img src="/logo.svg" alt="Shelf" class="w-8 h-8 rounded-lg" />
        <span>Shelf</span>
      </a>
      <div class="flex items-center gap-3">
        <button id="langBtn" onclick="toggleLandingLang()" class="text-xs font-medium text-zinc-600 hover:text-zinc-900 px-2.5 py-1.5 rounded-lg border border-zinc-200 transition cursor-pointer">
          EN / 中文
        </button>
        <a id="navDash" href="/admin" class="text-sm font-medium bg-zinc-900 hover:bg-zinc-800 text-white px-4 py-2 rounded-lg transition">
          仪表板
        </a>
        <a href="https://github.com/VeloxSpace/Shelf" target="_blank" rel="noopener noreferrer"
          class="inline-flex items-center gap-1.5 text-sm font-medium border border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50 px-3.5 py-2 rounded-lg transition">
          <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path fill-rule="evenodd" clip-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/></svg>
          <span>GitHub</span>
        </a>
      </div>
    </div>
  </header>

  <!-- Hero headline section -->
  <section class="max-w-4xl mx-auto px-6 pt-20 pb-16 text-center space-y-6">
    <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-100 text-zinc-700 text-xs font-medium">
      <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
      <span id="heroBadge">Edge-Native URL Shortener & Analytics</span>
    </div>
    <h1 id="heroTitle" class="text-4xl sm:text-6xl font-extrabold tracking-tight text-zinc-950 leading-tight">
      简单、快速、安全的<br class="hidden sm:inline" />短链接生成器
    </h1>
    <p id="heroDesc" class="max-w-2xl mx-auto text-base sm:text-lg text-zinc-500 leading-relaxed">
      基于 Cloudflare 全球边缘网络构建的开源短链引擎，毫秒级响应、实时流量分析、零服务器运维成本。
    </p>
    <div class="pt-2 flex flex-wrap items-center justify-center gap-4">
      <a id="heroPrimaryBtn" href="/admin" class="bg-zinc-900 hover:bg-zinc-800 text-white font-semibold px-6 py-3 rounded-xl text-sm shadow-sm transition">
        进入仪表板 →
      </a>
      <a id="heroSecondaryBtn" href="https://github.com/VeloxSpace/Shelf" target="_blank" rel="noopener noreferrer"
        class="border border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50 text-zinc-800 font-semibold px-6 py-3 rounded-xl text-sm transition">
        查看源码
      </a>
    </div>
  </section>

  <!-- Features section (6-card grid) -->
  <section class="max-w-6xl mx-auto px-6 py-16 border-t border-zinc-100">
    <div class="text-center mb-12 space-y-2">
      <h2 id="featHeading" class="text-2xl sm:text-3xl font-bold tracking-tight">核心功能特色</h2>
      <p id="featSub" class="text-sm text-zinc-500">专为开发者与高并发边缘场景打造的完整短链工具箱</p>
    </div>
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <!-- 1. URL shortening -->
      <div class="p-6 rounded-2xl border border-zinc-200/80 bg-zinc-50/50 hover:bg-white hover:shadow-md transition space-y-3">
        <div class="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center font-bold text-lg">⚡</div>
        <h3 id="f1Title" class="font-bold text-base">URL 缩短</h3>
        <p id="f1Desc" class="text-sm text-zinc-500 leading-relaxed">Write-Through 双层缓存架构，KV 边缘直出配合 D1 持久化存储，全球节点 10ms 内完成 302 跳转。</p>
      </div>
      <!-- 2. Analytics -->
      <div class="p-6 rounded-2xl border border-zinc-200/80 bg-zinc-50/50 hover:bg-white hover:shadow-md transition space-y-3">
        <div class="w-10 h-10 rounded-xl bg-cyan-500/10 text-cyan-600 flex items-center justify-center font-bold text-lg">📊</div>
        <h3 id="f2Title" class="font-bold text-base">数据分析</h3>
        <p id="f2Desc" class="text-sm text-zinc-500 leading-relaxed">异步无阻塞采集点击量、访客国家与城市分布、ASN 运营商、Referer 来源及匿名化独立访客统计。</p>
      </div>
      <!-- 3. Serverless -->
      <div class="p-6 rounded-2xl border border-zinc-200/80 bg-zinc-50/50 hover:bg-white hover:shadow-md transition space-y-3">
        <div class="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-600 flex items-center justify-center font-bold text-lg">☁️</div>
        <h3 id="f3Title" class="font-bold text-base">免服务器</h3>
        <p id="f3Desc" class="text-sm text-zinc-500 leading-relaxed">100% 运行在 Cloudflare Workers 边缘计算网络，无需购买或维护任何传统 VPS，免费额度即可轻松承载。</p>
      </div>
      <!-- 4. Custom short links -->
      <div class="p-6 rounded-2xl border border-zinc-200/80 bg-zinc-50/50 hover:bg-white hover:shadow-md transition space-y-3">
        <div class="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold text-lg">🔗</div>
        <h3 id="f4Title" class="font-bold text-base">自定义短链接</h3>
        <p id="f4Desc" class="text-sm text-zinc-500 leading-relaxed">支持语义化自定义后缀、访问密码门禁保护、国家/地区地理分流重定向以及一键生成高清二维码。</p>
      </div>
      <!-- 5. Smart random slugs -->
      <div class="p-6 rounded-2xl border border-zinc-200/80 bg-zinc-50/50 hover:bg-white hover:shadow-md transition space-y-3">
        <div class="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center font-bold text-lg">✨</div>
        <h3 id="f5Title" class="font-bold text-base">AI 短链接</h3>
        <p id="f5Desc" class="text-sm text-zinc-500 leading-relaxed">高熵密码学安全随机短码生成器，自动碰撞检测与重试，兼容自动化工作流与 RESTful API 批量调用。</p>
      </div>
      <!-- 6. Link expiration -->
      <div class="p-6 rounded-2xl border border-zinc-200/80 bg-zinc-50/50 hover:bg-white hover:shadow-md transition space-y-3">
        <div class="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-600 flex items-center justify-center font-bold text-lg">⏳</div>
        <h3 id="f6Title" class="font-bold text-base">短链接过期</h3>
        <p id="f6Desc" class="text-sm text-zinc-500 leading-relaxed">支持按小时精确设定链接生命周期（TTL），边缘 KV 与数据库双重到期自动失效并返回 410 状态码。</p>
      </div>
    </div>
  </section>

  <!-- Tech stack section (Cloudflare + Hono) -->
  <section class="max-w-5xl mx-auto px-6 py-16 border-t border-zinc-100 text-center space-y-8">
    <div class="space-y-2">
      <h2 id="techHeading" class="text-2xl font-bold tracking-tight">现代边缘技术栈驱动</h2>
      <p id="techSub" class="text-sm text-zinc-500">极简架构，零冷启动延迟，全球 300+ 城市边缘节点就近分发</p>
    </div>
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-3xl mx-auto">
      <div class="p-6 rounded-2xl border border-zinc-200 flex items-center gap-4 text-left">
        <div class="w-12 h-12 rounded-xl bg-orange-500/10 text-orange-500 flex items-center justify-center shrink-0 font-extrabold text-xl">CF</div>
        <div>
          <h4 class="font-bold text-base">Cloudflare Workers + D1 + KV</h4>
          <p id="cfDesc" class="text-xs text-zinc-500 mt-1">全球边缘算力、分布式 SQLite 数据库与低延迟键值存储三位一体。</p>
        </div>
      </div>
      <div class="p-6 rounded-2xl border border-zinc-200 flex items-center gap-4 text-left">
        <div class="w-12 h-12 rounded-xl bg-red-500/10 text-red-500 flex items-center justify-center shrink-0 font-extrabold text-xl">🔥</div>
        <div>
          <h4 class="font-bold text-base">Hono Web Standard Framework</h4>
          <p id="honoDesc" class="text-xs text-zinc-500 mt-1">超轻量、零依赖的现代 Web 路由引擎，专为边缘运行时极致优化。</p>
        </div>
      </div>
    </div>
  </section>

  <!-- Bottom "Deploy now" dark block -->
  <section class="max-w-6xl mx-auto px-6 py-10">
    <div class="bg-zinc-950 text-white rounded-3xl p-10 sm:p-14 text-center space-y-6 shadow-xl">
      <h2 id="ctaTitle" class="text-2xl sm:text-4xl font-extrabold tracking-tight">准备好部署你自己的 Shelf 了吗？</h2>
      <p id="ctaDesc" class="max-w-xl mx-auto text-sm sm:text-base text-zinc-400">
        Fork 仓库，绑定你的 Cloudflare D1 与 KV，一分钟内即可拥有专属的高速短链与流量分析平台。
      </p>
      <div class="pt-2 flex flex-wrap items-center justify-center gap-4">
        <a id="ctaDeployBtn" href="https://github.com/VeloxSpace/Shelf" target="_blank" rel="noopener noreferrer"
          class="bg-white hover:bg-zinc-100 text-zinc-950 font-bold px-6 py-3 rounded-xl text-sm transition">
          立即部署
        </a>
        <a id="ctaAdminBtn" href="/admin" class="border border-zinc-700 hover:border-zinc-500 text-zinc-200 font-semibold px-6 py-3 rounded-xl text-sm transition">
          打开控制台
        </a>
      </div>
    </div>
  </section>

  <!-- Footer -->
  <footer class="max-w-6xl mx-auto px-6 py-8 border-t border-zinc-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
    <div class="flex items-center gap-2">
      <img src="/logo.svg" alt="Shelf" class="w-5 h-5 rounded" />
      <span>Copyright © 2026 Velox | All rights reserved.</span>
    </div>
    <div class="flex items-center gap-5">
      <a href="/admin" class="hover:text-zinc-900 transition">Dashboard</a>
      <a href="https://github.com/VeloxSpace/Shelf" target="_blank" rel="noopener noreferrer" class="hover:text-zinc-900 transition">GitHub</a>
    </div>
  </footer>

  <script>
    const landingI18n = {
      zh: {
        navDash: '仪表板',
        heroTitle: '简单、快速、安全的<br class="hidden sm:inline" />短链接生成器',
        heroDesc: '基于 Cloudflare 全球边缘网络构建的开源短链引擎，毫秒级响应、实时流量分析、零服务器运维成本。',
        heroPrimaryBtn: '进入仪表板 →',
        heroSecondaryBtn: '查看源码',
        featHeading: '核心功能特色',
        featSub: '专为开发者与高并发边缘场景打造的完整短链工具箱',
        f1Title: 'URL 缩短',
        f1Desc: 'Write-Through 双层缓存架构，KV 边缘直出配合 D1 持久化存储，全球节点 10ms 内完成 302 跳转。',
        f2Title: '数据分析',
        f2Desc: '异步无阻塞采集点击量、访客国家与城市分布、ASN 运营商、Referer 来源及匿名化独立访客统计。',
        f3Title: '免服务器',
        f3Desc: '100% 运行在 Cloudflare Workers 边缘计算网络，无需购买或维护任何传统 VPS，免费额度即可轻松承载。',
        f4Title: '自定义短链接',
        f4Desc: '支持语义化自定义后缀、访问密码门禁保护、国家/地区地理分流重定向以及一键生成高清二维码。',
        f5Title: 'AI 短链接',
        f5Desc: '高熵密码学安全随机短码生成器，自动碰撞检测与重试，兼容自动化工作流与 RESTful API 批量调用。',
        f6Title: '短链接过期',
        f6Desc: '支持按小时精确设定链接生命周期（TTL），边缘 KV 与数据库双重到期自动失效并返回 410 状态码。',
        techHeading: '现代边缘技术栈驱动',
        techSub: '极简架构，零冷启动延迟，全球 300+ 城市边缘节点就近分发',
        cfDesc: '全球边缘算力、分布式 SQLite 数据库与低延迟键值存储三位一体。',
        honoDesc: '超轻量、零依赖的现代 Web 路由引擎，专为边缘运行时极致优化。',
        ctaTitle: '准备好部署你自己的 Shelf 了吗？',
        ctaDesc: 'Fork 仓库，绑定你的 Cloudflare D1 与 KV，一分钟内即可拥有专属的高速短链与流量分析平台。',
        ctaDeployBtn: '立即部署',
        ctaAdminBtn: '打开控制台'
      },
      en: {
        navDash: 'Dashboard',
        heroTitle: 'Simple, Fast, and Secure <br class="hidden sm:inline" />Short Link Generator',
        heroDesc: 'Open-source edge short-link engine powered by Cloudflare global network. Sub-10ms redirects, real-time analytics, zero server maintenance.',
        heroPrimaryBtn: 'Open Dashboard →',
        heroSecondaryBtn: 'Source Code',
        featHeading: 'Core Features',
        featSub: 'A complete edge URL toolkit engineered for speed and privacy',
        f1Title: 'URL Shortening',
        f1Desc: 'Write-through caching with Workers KV and D1 SQLite delivers sub-10ms 302 redirects across 300+ edge locations.',
        f2Title: 'Analytics',
        f2Desc: 'Non-blocking telemetry captures clicks, country/city breakdown, ASN, Referer, and privacy-safe visitor hashes.',
        f3Title: 'Serverless',
        f3Desc: 'Runs 100% on Cloudflare Workers edge runtime. Zero VPS provisioning, zero maintenance, generous free tier.',
        f4Title: 'Custom Short Links',
        f4Desc: 'Custom semantic slugs, edge password protection gates, country geo-routing, and instant QR code generation.',
        f5Title: 'Smart Random Slugs',
        f5Desc: 'Cryptographically secure 7-char alphanumeric slug generator with automatic collision retry and REST API support.',
        f6Title: 'Link Expiration',
        f6Desc: 'Precision hour-based TTL expiration enforced at both KV cache and D1 database layers with HTTP 410 responses.',
        techHeading: 'Powered by Modern Edge Stack',
        techSub: 'Zero cold starts, ultra-lightweight runtime, global edge distribution',
        cfDesc: 'Global edge compute, distributed SQLite database, and low-latency KV store unified.',
        honoDesc: 'Ultrafast, zero-dependency Web Standards framework optimized for edge runtimes.',
        ctaTitle: 'Ready to deploy your own Shelf?',
        ctaDesc: 'Fork the repository, bind your Cloudflare D1 & KV, and launch your private edge shortener in under a minute.',
        ctaDeployBtn: 'Deploy Now',
        ctaAdminBtn: 'Open Console'
      }
    };

    let lLang = localStorage.getItem('shelf_lang') || (navigator.language.startsWith('zh') ? 'zh' : 'en');
    function applyLandingI18n() {
      const t = landingI18n[lLang];
      document.getElementById('navDash').textContent = t.navDash;
      document.getElementById('heroTitle').innerHTML = t.heroTitle;
      document.getElementById('heroDesc').textContent = t.heroDesc;
      document.getElementById('heroPrimaryBtn').textContent = t.heroPrimaryBtn;
      document.getElementById('heroSecondaryBtn').textContent = t.heroSecondaryBtn;
      document.getElementById('featHeading').textContent = t.featHeading;
      document.getElementById('featSub').textContent = t.featSub;
      ['f1Title','f1Desc','f2Title','f2Desc','f3Title','f3Desc','f4Title','f4Desc','f5Title','f5Desc','f6Title','f6Desc','techHeading','techSub','cfDesc','honoDesc','ctaTitle','ctaDesc','ctaDeployBtn','ctaAdminBtn'].forEach(id => {
        document.getElementById(id).textContent = t[id];
      });
    }
    function toggleLandingLang() {
      lLang = lLang === 'zh' ? 'en' : 'zh';
      localStorage.setItem('shelf_lang', lLang);
      applyLandingI18n();
    }
    applyLandingI18n();
  </script>
  <script>
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js'));
    }
  </script>
</body>
</html>`;
}
