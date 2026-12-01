export const LANDING_I18N_SCRIPT = `  <script>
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
`;
