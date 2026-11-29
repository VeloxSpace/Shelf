export function renderAdminUI(): string {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Shelf Dashboard</title>
  <link rel="icon" type="image/svg+xml" href="/logo.svg" />
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    :root {
      --bg-base: #09090b;
      --bg-card: rgba(24, 24, 27, 0.78);
      --border-color: rgba(63, 63, 70, 0.65);
      --text-main: #f4f4f5;
      --text-muted: #a1a1aa;
      --placeholder: #a1a1aa;
      --accent: #10b981;
      --pattern-color: rgba(16, 185, 129, 0.08);
    }
    body {
      background-color: var(--bg-base);
      color: var(--text-main);
      background-size: cover;
      background-position: center;
      background-attachment: fixed;
      transition: background-color 0.25s ease, color 0.25s ease;
    }
    input::placeholder, textarea::placeholder {
      color: var(--placeholder) !important;
      opacity: 1;
    }
    .glass-panel {
      background-color: var(--bg-card);
      border-color: var(--border-color);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
    }
    .bg-pattern-grid {
      background-image: linear-gradient(to right, var(--pattern-color) 1px, transparent 1px),
                        linear-gradient(to bottom, var(--pattern-color) 1px, transparent 1px);
      background-size: 32px 32px;
    }
    .bg-pattern-dots {
      background-image: radial-gradient(var(--pattern-color) 1.5px, transparent 1.5px);
      background-size: 20px 20px;
    }
    .bg-pattern-aurora {
      background-image: radial-gradient(circle at 15% 15%, rgba(16, 185, 129, 0.18), transparent 40%),
                        radial-gradient(circle at 85% 80%, rgba(99, 102, 241, 0.18), transparent 45%);
    }
  </style>
</head>
<body id="appBody" class="font-sans min-h-screen p-4 md:p-8 bg-pattern-grid selection:bg-emerald-500 selection:text-black">
  <!-- 装饰性几何拓扑水印图案 -->
  <svg class="fixed bottom-4 right-4 w-64 h-64 opacity-10 pointer-events-none select-none z-0" viewBox="0 0 200 200" fill="none">
    <circle cx="100" cy="100" r="80" stroke="currentColor" stroke-width="1" stroke-dasharray="4 4"/>
    <circle cx="100" cy="100" r="50" stroke="currentColor" stroke-width="1"/>
    <path d="M20 100H180M100 20V180M43 43L157 157M157 43L43 157" stroke="currentColor" stroke-width="0.8"/>
  </svg>

  <div class="relative z-10 max-w-6xl mx-auto space-y-5">
    <!-- 顶部品牌与全局控制栏 -->
    <header class="glass-panel border rounded-2xl p-4 md:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-lg">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-3">
          <a href="/" class="flex items-center gap-3 group">
            <img src="/logo.svg" alt="Shelf" class="w-10 h-10 shrink-0 group-hover:scale-105 transition" />
            <div>
              <div class="flex items-center gap-2">
                <h1 class="text-lg font-bold tracking-tight" style="color: var(--accent)">Shelf</h1>
                <span class="text-[11px] font-mono px-2 py-0.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">EDGE</span>
              </div>
              <p id="subtitle" class="text-xs opacity-70 mt-0.5"></p>
            </div>
          </a>
        </div>
      </div>

      <!-- 导航三标签：连结 / 分析 / 即时 -->
      <nav class="flex items-center gap-1 bg-black/25 p-1 rounded-xl border border-zinc-700/40 self-start lg:self-auto">
        <button id="tabLinksBtn" onclick="switchTab('links')" class="px-4 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer"></button>
        <button id="tabAnalyticsBtn" onclick="switchTab('analytics')" class="px-4 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer"></button>
        <button id="tabRealtimeBtn" onclick="switchTab('realtime')" class="px-4 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer"></button>
      </nav>

      <!-- 右侧工具：主题、双语、导入导出、Token -->
      <div class="flex flex-wrap items-center gap-2">
        <button onclick="toggleThemeDrawer()" class="glass-panel border hover:opacity-80 rounded-lg px-2.5 py-1.5 text-xs flex items-center gap-1 transition cursor-pointer">
          <span>🎨</span><span id="themeBtnText"></span>
        </button>
        <button onclick="toggleLang()" class="glass-panel border hover:opacity-80 rounded-lg px-2.5 py-1.5 text-xs transition cursor-pointer">
          🌐 EN / 中文
        </button>
        <button id="exportBtn" onclick="exportBackup()" class="glass-panel border hover:opacity-80 rounded-lg px-2.5 py-1.5 text-xs transition cursor-pointer"></button>
        <label class="glass-panel border hover:opacity-80 rounded-lg px-2.5 py-1.5 text-xs transition cursor-pointer">
          <span id="importBtnText"></span>
          <input type="file" accept=".json" class="hidden" onchange="importBackup(event)" />
        </label>
        <input id="tokenInput" type="password" class="bg-black/35 border border-zinc-700/70 rounded-lg px-3 py-1.5 text-xs font-mono w-40 focus:outline-none focus:border-emerald-500" />
      </div>
    </header>

    <!-- 可折叠的背景与主题自定义面板 -->
    <section id="themeDrawer" class="glass-panel border rounded-2xl p-4 hidden space-y-3 shadow-lg">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div class="flex flex-wrap items-center gap-2">
          <span id="labelPreset" class="text-xs opacity-75"></span>
          <button onclick="applyPreset('obsidian')" class="px-2.5 py-1 rounded text-xs bg-zinc-900 text-emerald-400 border border-zinc-700 cursor-pointer">Obsidian 暗夜</button>
          <button onclick="applyPreset('cyber')" class="px-2.5 py-1 rounded text-xs bg-slate-900 text-cyan-400 border border-slate-700 cursor-pointer">Cyber 深海</button>
          <button onclick="applyPreset('matrix')" class="px-2.5 py-1 rounded text-xs bg-black text-green-400 border border-green-900 cursor-pointer">Matrix 矩阵</button>
          <button onclick="applyPreset('light')" class="px-2.5 py-1 rounded text-xs bg-zinc-100 text-zinc-900 border border-zinc-300 cursor-pointer">Titanium 钛白</button>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <span id="labelPattern" class="text-xs opacity-75"></span>
          <button onclick="applyPattern('bg-pattern-grid')" class="px-2 py-1 rounded text-xs border border-zinc-600/50 cursor-pointer">Grid 网格</button>
          <button onclick="applyPattern('bg-pattern-dots')" class="px-2 py-1 rounded text-xs border border-zinc-600/50 cursor-pointer">Dots 点阵</button>
          <button onclick="applyPattern('bg-pattern-aurora')" class="px-2 py-1 rounded text-xs border border-zinc-600/50 cursor-pointer">Aurora 极光</button>
          <button onclick="applyPattern('')" class="px-2 py-1 rounded text-xs border border-zinc-600/50 cursor-pointer">Clean 纯净</button>
        </div>
      </div>
      <div class="flex flex-col sm:flex-row gap-2 pt-2 border-t border-zinc-700/40">
        <input id="customBgUrl" type="url" class="flex-1 bg-black/30 border border-zinc-700/60 rounded-lg px-3 py-1.5 text-xs focus:outline-none" />
        <button id="applyBgBtn" onclick="applyCustomBg()" class="px-3 py-1.5 rounded-lg text-xs font-bold text-zinc-950 cursor-pointer" style="background-color: var(--accent)"></button>
        <button id="clearBgBtn" onclick="clearCustomBg()" class="px-3 py-1.5 rounded-lg text-xs border border-zinc-600/60 cursor-pointer"></button>
      </div>
    </section>

    <!-- ==================== TAB 1: 连结 (Links 卡片网格) ==================== -->
    <div id="viewLinks" class="space-y-4">
      <!-- 顶部操作栏：创建连结按钮 + 排序 + 搜索 + 批量删除 -->
      <div class="glass-panel border rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-2.5">
          <button id="openCreateBtn" onclick="openFormModal()" class="px-4 py-2 rounded-xl text-xs font-bold text-zinc-950 shadow-sm transition cursor-pointer" style="background-color: var(--accent)"></button>
          <select id="sortSelect" onchange="loadLinks()" class="bg-black/30 border border-zinc-700/60 rounded-xl px-3 py-2 text-xs focus:outline-none">
            <option value="newest" id="optNewest"></option>
            <option value="az" id="optAz"></option>
            <option value="za" id="optZa"></option>
            <option value="clicks" id="optClicks"></option>
          </select>
          <span id="totalBadge" class="text-xs font-mono px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-400">0</span>
          <button id="batchDelBtn" onclick="batchDelete()" class="hidden px-3 py-1.5 rounded-xl text-xs font-semibold bg-red-500/20 text-red-400 border border-red-500/40 hover:bg-red-500/30 transition cursor-pointer"></button>
        </div>
        <div class="flex items-center gap-2">
          <input id="searchInput" type="text" oninput="debounceSearch()" class="bg-black/30 border border-zinc-700/60 rounded-xl px-3.5 py-2 text-xs w-full sm:w-64 focus:outline-none focus:border-emerald-500" />
          <button id="refreshBtn" onclick="loadLinks()" class="glass-panel border hover:opacity-80 px-3 py-2 rounded-xl text-xs transition cursor-pointer"></button>
        </div>
      </div>

      <!-- 卡片网格容器 -->
      <div id="cardsGrid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"></div>
    </div>

    <!-- ==================== TAB 2: 分析 (Analytics) ==================== -->
    <div id="viewAnalytics" class="hidden space-y-4">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div class="glass-panel border rounded-2xl p-5">
          <div id="statTotalLinksLabel" class="text-xs opacity-70"></div>
          <div id="statTotalLinksVal" class="text-3xl font-extrabold font-mono mt-1" style="color: var(--accent)">0</div>
        </div>
        <div class="glass-panel border rounded-2xl p-5">
          <div id="statTotalClicksLabel" class="text-xs opacity-70"></div>
          <div id="statTotalClicksVal" class="text-3xl font-extrabold font-mono mt-1 text-cyan-400">0</div>
        </div>
      </div>
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="glass-panel border rounded-2xl p-5 space-y-3">
          <h3 id="topLinksTitle" class="text-sm font-bold"></h3>
          <div id="topLinksList" class="space-y-2 text-xs"></div>
        </div>
        <div class="glass-panel border rounded-2xl p-5 space-y-3">
          <h3 id="topCountriesTitle" class="text-sm font-bold"></h3>
          <div id="topCountriesList" class="space-y-2 text-xs"></div>
        </div>
      </div>
    </div>

    <!-- ==================== TAB 3: 即时 (Realtime 24h) ==================== -->
    <div id="viewRealtime" class="hidden space-y-4">
      <div class="glass-panel border rounded-2xl p-5 space-y-3">
        <div class="flex items-center justify-between">
          <h3 id="realtimeTitle" class="text-sm font-bold flex items-center gap-2">
            <span class="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
            <span id="realtimeTitleText"></span>
          </h3>
          <button onclick="loadAnalytics()" class="text-xs px-2.5 py-1 rounded-lg border border-zinc-600/60 cursor-pointer" id="realtimeRefreshBtn"></button>
        </div>
        <div id="realtimeLogsList" class="space-y-2 text-xs"></div>
      </div>
    </div>
  </div>

  <!-- 创建 / 编辑短链弹窗 -->
  <div id="formModal" class="fixed inset-0 bg-black/75 backdrop-blur-sm hidden items-center justify-center p-4 z-50">
    <div class="glass-panel border rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
      <div class="flex items-center justify-between border-b border-zinc-700/50 pb-3">
        <h3 id="formModalTitle" class="text-sm font-bold" style="color: var(--accent)"></h3>
        <button onclick="closeFormModal()" class="opacity-70 hover:opacity-100 text-sm px-2 cursor-pointer">✕</button>
      </div>
      <input type="hidden" id="editModeSlug" value="" />
      <div class="space-y-3 text-xs">
        <div>
          <label id="lblTarget" class="block opacity-75 mb-1"></label>
          <input id="targetUrl" type="url" class="w-full bg-black/35 border border-zinc-700/70 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-500" />
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label id="lblSlug" class="block opacity-75 mb-1"></label>
            <input id="customSlug" type="text" class="w-full bg-black/35 border border-zinc-700/70 rounded-xl px-3 py-2 font-mono focus:outline-none focus:border-emerald-500" />
          </div>
          <div>
            <label id="lblRemark" class="block opacity-75 mb-1"></label>
            <input id="remark" type="text" class="w-full bg-black/35 border border-zinc-700/70 rounded-xl px-3 py-2 focus:outline-none focus:border-emerald-500" />
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label id="lblPwd" class="block opacity-75 mb-1"></label>
            <input id="linkPwd" type="text" class="w-full bg-black/35 border border-zinc-700/70 rounded-xl px-3 py-2 font-mono focus:outline-none focus:border-emerald-500" />
          </div>
          <div>
            <label id="lblTtl" class="block opacity-75 mb-1"></label>
            <input id="ttlHours" type="number" min="1" class="w-full bg-black/35 border border-zinc-700/70 rounded-xl px-3 py-2 font-mono focus:outline-none focus:border-emerald-500" />
          </div>
        </div>
        <div>
          <label id="lblGeo" class="block opacity-75 mb-1"></label>
          <input id="geoRules" type="text" class="w-full bg-black/35 border border-zinc-700/70 rounded-xl px-3 py-2 font-mono focus:outline-none focus:border-emerald-500" />
        </div>
      </div>
      <div class="flex justify-end gap-2 pt-2">
        <button id="cancelFormBtn" onclick="closeFormModal()" class="px-4 py-2 rounded-xl text-xs border border-zinc-600/60 cursor-pointer"></button>
        <button id="submitFormBtn" onclick="submitLinkForm()" class="px-5 py-2 rounded-xl text-xs font-bold text-zinc-950 cursor-pointer" style="background-color: var(--accent)"></button>
      </div>
    </div>
  </div>

  <!-- 访客明细与二维码弹窗 -->
  <div id="modalOverlay" class="fixed inset-0 bg-black/75 backdrop-blur-sm hidden items-center justify-center p-4 z-50">
    <div class="glass-panel border rounded-2xl max-w-2xl w-full max-h-[80vh] flex flex-col shadow-2xl">
      <div class="flex items-center justify-between px-5 py-3.5 border-b border-zinc-700/50">
        <h3 id="modalTitle" class="text-sm font-bold" style="color: var(--accent)"></h3>
        <button onclick="closeModal()" class="opacity-70 hover:opacity-100 text-sm px-2 cursor-pointer">✕</button>
      </div>
      <div id="modalContent" class="p-5 overflow-y-auto text-xs space-y-2"></div>
    </div>
  </div>

  <script>
    const presets = {
      obsidian: { '--bg-base': '#09090b', '--bg-card': 'rgba(24, 24, 27, 0.78)', '--border-color': 'rgba(63, 63, 70, 0.65)', '--text-main': '#f4f4f5', '--accent': '#10b981', '--pattern-color': 'rgba(16, 185, 129, 0.08)' },
      cyber:    { '--bg-base': '#020617', '--bg-card': 'rgba(15, 23, 42, 0.78)', '--border-color': 'rgba(56, 189, 248, 0.3)', '--text-main': '#f8fafc', '--accent': '#06b6d4', '--pattern-color': 'rgba(6, 182, 212, 0.1)' },
      matrix:   { '--bg-base': '#000000', '--bg-card': 'rgba(5, 20, 10, 0.84)', '--border-color': 'rgba(34, 197, 94, 0.35)', '--text-main': '#dcfce7', '--accent': '#22c55e', '--pattern-color': 'rgba(34, 197, 94, 0.12)' },
      light:    { '--bg-base': '#f4f4f5', '--bg-card': 'rgba(255, 255, 255, 0.86)', '--border-color': 'rgba(212, 212, 216, 0.9)', '--text-main': '#18181b', '--accent': '#059669', '--pattern-color': 'rgba(5, 150, 105, 0.08)', '--placeholder': '#3f3f46' }
    };

    const i18n = {
      zh: {
        subtitle: 'Cloudflare Workers + D1 + KV 边缘短链控制台',
        tabLinks: '连结',
        tabAnalytics: '分析',
        tabRealtime: '即时',
        themeBtn: '主题 / 背景',
        exportBtn: '导出',
        importBtn: '导入',
        labelPreset: '配色主题:',
        labelPattern: '几何底纹:',
        customBgPlaceholder: '输入自定义背景壁纸 URL...',
        applyBg: '应用壁纸',
        clearBg: '清除',
        tokenPlaceholder: '输入 ADMIN_TOKEN',
        openCreateBtn: '+ 创建连结',
        optNewest: '最新创建',
        optAz: '短连结排序 (A-Z)',
        optZa: '短连结排序 (Z-A)',
        optClicks: '按点击量排序',
        searchPlaceholder: '搜寻短码 / 备注 / 目标链接...',
        refreshBtn: '刷新',
        batchDelBtn: '删除已选',
        emptyAuth: '请先在右上角输入 ADMIN_TOKEN 后点击刷新',
        emptyList: '暂无短链卡片',
        noRemark: '无备注',
        clicks: '次点击',
        qr: '二维码',
        logs: '日志',
        edit: '编辑',
        del: '删除',
        copied: '已复制短链: ',
        confirmDel: '确认彻底删除该短链及访问日志？',
        confirmBatchDel: '确认批量删除选中的短链？',
        createTitle: '创建新短连结',
        editTitle: '编辑短连结',
        lblTarget: '目标长链接 *',
        lblSlug: '自定义短码 (留空生成7位随机码)',
        lblRemark: '备注',
        lblPwd: '访问密码 (可选)',
        lblTtl: '有效期 / 小时 (可选)',
        lblGeo: '地理分流 JSON (可选, 如 {"US":"https://..."})',
        cancel: '取消',
        save: '保存并同步边缘',
        invalidUrl: '请输入有效的 http:// 或 https:// 链接',
        modalLogs: '最近 50 条边缘访问日志: /',
        modalQr: '短链二维码: /',
        noLogs: '暂无访客访问记录',
        statTotalLinks: '总活跃短链数',
        statTotalClicks: '累计边缘总点击量',
        topLinksTitle: '热门短链排行 (Top 8)',
        topCountriesTitle: '访客国家/地区分布 (Top 10)',
        realtimeTitle: '最近 24 小时实时边缘点击流',
        importSuccess: '成功导入短链数量: '
      },
      en: {
        subtitle: 'Cloudflare Workers + D1 + KV Edge ShortLink Console',
        tabLinks: 'Links',
        tabAnalytics: 'Analytics',
        tabRealtime: 'Realtime',
        themeBtn: 'Theme / BG',
        exportBtn: 'Export',
        importBtn: 'Import',
        labelPreset: 'Color Theme:',
        labelPattern: 'SVG Pattern:',
        customBgPlaceholder: 'Enter custom wallpaper image URL...',
        applyBg: 'Apply',
        clearBg: 'Clear',
        tokenPlaceholder: 'Enter ADMIN_TOKEN',
        openCreateBtn: '+ Create Link',
        optNewest: 'Newest First',
        optAz: 'Sort Slug (A-Z)',
        optZa: 'Sort Slug (Z-A)',
        optClicks: 'Most Clicks',
        searchPlaceholder: 'Search slug / remark / URL...',
        refreshBtn: 'Refresh',
        batchDelBtn: 'Delete Selected',
        emptyAuth: 'Enter ADMIN_TOKEN at top-right and click Refresh',
        emptyList: 'No short link cards found',
        noRemark: 'No remark',
        clicks: 'clicks',
        qr: 'QR Code',
        logs: 'Logs',
        edit: 'Edit',
        del: 'Delete',
        copied: 'Copied link: ',
        confirmDel: 'Permanently delete this short link and logs?',
        confirmBatchDel: 'Delete all selected short links?',
        createTitle: 'Create Short Link',
        editTitle: 'Edit Short Link',
        lblTarget: 'Destination URL *',
        lblSlug: 'Custom Slug (blank = 7-char random)',
        lblRemark: 'Remark',
        lblPwd: 'Access Password (Optional)',
        lblTtl: 'TTL in Hours (Optional)',
        lblGeo: 'Geo-Routing JSON (e.g. {"US":"https://..."})',
        cancel: 'Cancel',
        save: 'Save & Sync Edge',
        invalidUrl: 'Please enter a valid http:// or https:// URL',
        modalLogs: 'Recent 50 Edge Access Logs: /',
        modalQr: 'Short Link QR Code: /',
        noLogs: 'No access logs recorded yet',
        statTotalLinks: 'Total Active Links',
        statTotalClicks: 'Total Edge Clicks',
        topLinksTitle: 'Top Performing Links (Top 8)',
        topCountriesTitle: 'Visitor Countries (Top 10)',
        realtimeTitle: 'Last 24h Realtime Edge Click Stream',
        importSuccess: 'Successfully imported links: '
      }
    };

    let lang = localStorage.getItem('shelf_lang') || (navigator.language.startsWith('zh') ? 'zh' : 'en');
    let currentTab = 'links';
    let cachedLinks = [];
    const selectedSlugs = new Set();

    const tokenEl = document.getElementById('tokenInput');
    tokenEl.value = localStorage.getItem('shelf_admin_token') || '';

    // 严格 HTML 转义防止存储型 XSS
    function escapeHtml(unsafe) {
      return String(unsafe ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    function getFaviconUrl(targetUrl) {
      try {
        const u = new URL(targetUrl);
        return 'https://www.google.com/s2/favicons?domain=' + encodeURIComponent(u.hostname) + '&sz=64';
      } catch {
        return '/logo.svg';
      }
    }

    function formatDate(ts) {
      if (!ts) return '-';
      const d = new Date(ts * 1000);
      return d.toISOString().slice(0, 10);
    }

    function applyPreset(name) {
      const p = presets[name] || presets.obsidian;
      Object.entries(p).forEach(([k, v]) => document.documentElement.style.setProperty(k, v));
      localStorage.setItem('shelf_preset', name);
    }

    function applyPattern(cls) {
      const body = document.getElementById('appBody');
      body.classList.remove('bg-pattern-grid', 'bg-pattern-dots', 'bg-pattern-aurora');
      if (cls) body.classList.add(cls);
      localStorage.setItem('shelf_pattern', cls);
    }

    function applyCustomBg() {
      const url = document.getElementById('customBgUrl').value.trim();
      if (!url) return;
      document.body.style.backgroundImage = "linear-gradient(rgba(9,9,11,0.65), rgba(9,9,11,0.75)), url('" + url.replace(/'/g, '%27') + "')";
      localStorage.setItem('shelf_bg_url', url);
    }

    function clearCustomBg() {
      document.body.style.backgroundImage = '';
      document.getElementById('customBgUrl').value = '';
      localStorage.removeItem('shelf_bg_url');
      applyPattern(localStorage.getItem('shelf_pattern') || 'bg-pattern-grid');
    }

    function toggleThemeDrawer() {
      document.getElementById('themeDrawer').classList.toggle('hidden');
    }

    function switchTab(tab) {
      currentTab = tab;
      ['links', 'analytics', 'realtime'].forEach(name => {
        const view = document.getElementById('view' + name.charAt(0).toUpperCase() + name.slice(1));
        const btn = document.getElementById('tab' + name.charAt(0).toUpperCase() + name.slice(1) + 'Btn');
        if (name === tab) {
          view.classList.remove('hidden');
          btn.style.backgroundColor = 'var(--accent)';
          btn.style.color = '#09090b';
        } else {
          view.classList.add('hidden');
          btn.style.backgroundColor = 'transparent';
          btn.style.color = 'inherit';
        }
      });
      if (tab === 'analytics' || tab === 'realtime') {
        loadAnalytics();
      }
    }

    function applyI18n() {
      const t = i18n[lang];
      document.getElementById('subtitle').textContent = t.subtitle;
      document.getElementById('tabLinksBtn').textContent = t.tabLinks;
      document.getElementById('tabAnalyticsBtn').textContent = t.tabAnalytics;
      document.getElementById('tabRealtimeBtn').textContent = t.tabRealtime;
      document.getElementById('themeBtnText').textContent = t.themeBtn;
      document.getElementById('exportBtn').textContent = t.exportBtn;
      document.getElementById('importBtnText').textContent = t.importBtn;
      document.getElementById('labelPreset').textContent = t.labelPreset;
      document.getElementById('labelPattern').textContent = t.labelPattern;
      document.getElementById('customBgUrl').placeholder = t.customBgPlaceholder;
      document.getElementById('applyBgBtn').textContent = t.applyBg;
      document.getElementById('clearBgBtn').textContent = t.clearBg;
      tokenEl.placeholder = t.tokenPlaceholder;
      document.getElementById('openCreateBtn').textContent = t.openCreateBtn;
      document.getElementById('optNewest').textContent = t.optNewest;
      document.getElementById('optAz').textContent = t.optAz;
      document.getElementById('optZa').textContent = t.optZa;
      document.getElementById('optClicks').textContent = t.optClicks;
      document.getElementById('searchInput').placeholder = t.searchPlaceholder;
      document.getElementById('refreshBtn').textContent = t.refreshBtn;
      document.getElementById('realtimeRefreshBtn').textContent = t.refreshBtn;
      document.getElementById('lblTarget').textContent = t.lblTarget;
      document.getElementById('lblSlug').textContent = t.lblSlug;
      document.getElementById('lblRemark').textContent = t.lblRemark;
      document.getElementById('lblPwd').textContent = t.lblPwd;
      document.getElementById('lblTtl').textContent = t.lblTtl;
      document.getElementById('lblGeo').textContent = t.lblGeo;
      document.getElementById('cancelFormBtn').textContent = t.cancel;
      document.getElementById('submitFormBtn').textContent = t.save;
      document.getElementById('statTotalLinksLabel').textContent = t.statTotalLinks;
      document.getElementById('statTotalClicksLabel').textContent = t.statTotalClicks;
      document.getElementById('topLinksTitle').textContent = t.topLinksTitle;
      document.getElementById('topCountriesTitle').textContent = t.topCountriesTitle;
      document.getElementById('realtimeTitleText').textContent = t.realtimeTitle;
      updateBatchBtn();
    }

    function toggleLang() {
      lang = lang === 'zh' ? 'en' : 'zh';
      localStorage.setItem('shelf_lang', lang);
      applyI18n();
      if (tokenEl.value.trim()) {
        loadLinks();
        if (currentTab !== 'links') loadAnalytics();
      }
    }

    tokenEl.addEventListener('change', () => {
      localStorage.setItem('shelf_admin_token', tokenEl.value.trim());
      loadLinks();
    });

    async function api(path, options = {}) {
      const res = await fetch(path, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + tokenEl.value.trim(),
          ...(options.headers || {})
        }
      });
      if (!res.ok) throw new Error(await res.text());
      return res.json();
    }

    let searchTimer;
    function debounceSearch() {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(loadLinks, 280);
    }

    function toggleSelectSlug(slug, checked) {
      if (checked) selectedSlugs.add(slug);
      else selectedSlugs.delete(slug);
      updateBatchBtn();
    }

    function updateBatchBtn() {
      const btn = document.getElementById('batchDelBtn');
      if (selectedSlugs.size > 0) {
        btn.classList.remove('hidden');
        btn.textContent = i18n[lang].batchDelBtn + ' (' + selectedSlugs.size + ')';
      } else {
        btn.classList.add('hidden');
      }
    }

    async function loadLinks() {
      const t = i18n[lang];
      const grid = document.getElementById('cardsGrid');
      if (!tokenEl.value.trim()) {
        grid.innerHTML = '<div class="col-span-full glass-panel border rounded-2xl p-10 text-center opacity-60 text-sm">' + escapeHtml(t.emptyAuth) + '</div>';
        return;
      }
      try {
        const q = encodeURIComponent(document.getElementById('searchInput').value.trim());
        const sort = encodeURIComponent(document.getElementById('sortSelect').value);
        const data = await api('/api/links?sort=' + sort + (q ? '&q=' + q : ''));
        cachedLinks = data.links || [];
        document.getElementById('totalBadge').textContent = String(cachedLinks.length);

        if (!cachedLinks.length) {
          grid.innerHTML = '<div class="col-span-full glass-panel border rounded-2xl p-10 text-center opacity-60 text-sm">' + escapeHtml(t.emptyList) + '</div>';
          return;
        }

        grid.innerHTML = cachedLinks.map(l => {
          const safeSlug = escapeHtml(l.slug);
          const safeUrl = escapeHtml(l.target_url);
          const safeRemark = escapeHtml(l.remark || t.noRemark);
          const favicon = escapeHtml(getFaviconUrl(l.target_url));
          const isChecked = selectedSlugs.has(l.slug) ? 'checked' : '';
          const badges = [
            l.password ? '<span class="text-[10px] px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-400">PWD</span>' : '',
            l.expires_at ? '<span class="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400">TTL</span>' : '',
            (l.geo_rules && l.geo_rules !== '{}') ? '<span class="text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300">GEO</span>' : ''
          ].join('');

          return '<div class="glass-panel border rounded-2xl p-4 flex flex-col justify-between gap-3 hover:border-emerald-500/50 transition shadow-md">' +
            '<div class="flex items-start justify-between gap-2">' +
              '<div class="flex items-center gap-2.5 min-w-0">' +
                '<img src="' + favicon + '" onerror="this.onerror=null;this.src=\\'/logo.svg\\'" alt="" class="w-8 h-8 rounded-lg bg-black/30 p-1 shrink-0 object-contain border border-zinc-700/50" />' +
                '<div class="min-w-0">' +
                  '<div class="flex items-center gap-1.5">' +
                    '<a href="/' + safeSlug + '" target="_blank" class="font-mono font-bold text-sm truncate hover:underline" style="color: var(--accent)">/' + safeSlug + '</a>' +
                    '<button onclick="copyUrl(\\'' + safeSlug + '\\')" title="' + escapeHtml(t.copied) + '" class="opacity-65 hover:opacity-100 text-xs cursor-pointer">📋</button>' +
                  '</div>' +
                  '<div class="text-xs opacity-70 truncate mt-0.5">' + safeRemark + '</div>' +
                '</div>' +
              '</div>' +
              '<!-- 右上角操作图标：复制链接、二维码、勾选 -->' +
              '<div class="flex items-center gap-1.5 shrink-0">' +
                '<button onclick="copyUrl(\\'' + safeSlug + '\\')" title="Copy" class="p-1.5 rounded-lg hover:bg-white/10 text-xs opacity-75 hover:opacity-100 cursor-pointer">' +
                  '<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>' +
                '</button>' +
                '<button onclick="showQr(\\'' + safeSlug + '\\')" title="QR Code" class="p-1.5 rounded-lg hover:bg-white/10 text-xs opacity-75 hover:opacity-100 cursor-pointer">' +
                  '<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z"/></svg>' +
                '</button>' +
                '<input type="checkbox" ' + isChecked + ' onchange="toggleSelectSlug(\\'' + safeSlug + '\\', this.checked)" class="w-3.5 h-3.5 accent-emerald-500 rounded cursor-pointer" />' +
              '</div>' +
            '</div>' +
            '<div class="text-xs opacity-60 truncate font-mono bg-black/20 px-2.5 py-1.5 rounded-lg">' + safeUrl + '</div>' +
            '<div class="flex items-center justify-between pt-1 border-t border-zinc-700/35 text-[11px]">' +
              '<div class="flex items-center gap-2 opacity-75 font-mono">' +
                '<span>' + formatDate(l.created_at) + '</span>' +
                '<span>•</span>' +
                '<span class="text-emerald-400 font-semibold">' + Number(l.clicks || 0) + ' ' + escapeHtml(t.clicks) + '</span>' +
                badges +
              '</div>' +
              '<div class="flex items-center gap-2.5">' +
                '<button onclick="viewStats(\\'' + safeSlug + '\\')" class="text-purple-400 hover:underline cursor-pointer">' + escapeHtml(t.logs) + '</button>' +
                '<button onclick="openEditModal(\\'' + safeSlug + '\\')" class="text-cyan-400 hover:underline cursor-pointer">' + escapeHtml(t.edit) + '</button>' +
                '<button onclick="deleteLink(\\'' + safeSlug + '\\')" class="text-red-400 hover:underline cursor-pointer">' + escapeHtml(t.del) + '</button>' +
              '</div>' +
            '</div>' +
          '</div>';
        }).join('');
      } catch (e) {
        grid.innerHTML = '<div class="col-span-full glass-panel border rounded-2xl p-6 text-center text-red-400 text-xs">' + escapeHtml(e.message) + '</div>';
      }
    }

    function openFormModal() {
      document.getElementById('editModeSlug').value = '';
      document.getElementById('formModalTitle').textContent = i18n[lang].createTitle;
      const slugInput = document.getElementById('customSlug');
      slugInput.disabled = false;
      slugInput.classList.remove('opacity-50');
      ['targetUrl', 'customSlug', 'remark', 'linkPwd', 'ttlHours', 'geoRules'].forEach(id => {
        document.getElementById(id).value = '';
      });
      const modal = document.getElementById('formModal');
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }

    function openEditModal(slug) {
      const item = cachedLinks.find(x => x.slug === slug);
      if (!item) return;
      document.getElementById('editModeSlug').value = slug;
      document.getElementById('formModalTitle').textContent = i18n[lang].editTitle + ' (/' + slug + ')';
      document.getElementById('targetUrl').value = item.target_url || '';
      const slugInput = document.getElementById('customSlug');
      slugInput.value = slug;
      slugInput.disabled = true;
      slugInput.classList.add('opacity-50');
      document.getElementById('remark').value = item.remark || '';
      document.getElementById('linkPwd').value = item.password || '';
      document.getElementById('ttlHours').value = '';
      document.getElementById('geoRules').value = (item.geo_rules && item.geo_rules !== '{}') ? item.geo_rules : '';

      const modal = document.getElementById('formModal');
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }

    function closeFormModal() {
      const modal = document.getElementById('formModal');
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }

    async function submitLinkForm() {
      const t = i18n[lang];
      const editSlug = document.getElementById('editModeSlug').value.trim();
      const target_url = document.getElementById('targetUrl').value.trim();
      const slug = document.getElementById('customSlug').value.trim();
      const remark = document.getElementById('remark').value.trim();
      const password = document.getElementById('linkPwd').value.trim();
      const ttl_hours = document.getElementById('ttlHours').value.trim();
      const geo_rules = document.getElementById('geoRules').value.trim();

      if (!target_url) return alert(t.invalidUrl);

      try {
        if (editSlug) {
          await api('/api/links/' + encodeURIComponent(editSlug), {
            method: 'PUT',
            body: JSON.stringify({ target_url, remark, password, ttl_hours, geo_rules })
          });
        } else {
          await api('/api/links', {
            method: 'POST',
            body: JSON.stringify({ target_url, slug, remark, password, ttl_hours, geo_rules })
          });
        }
        closeFormModal();
        loadLinks();
      } catch (e) {
        alert(e.message);
      }
    }

    async function deleteLink(slug) {
      if (!confirm(i18n[lang].confirmDel)) return;
      await api('/api/links/' + encodeURIComponent(slug), { method: 'DELETE' });
      selectedSlugs.delete(slug);
      updateBatchBtn();
      loadLinks();
    }

    async function batchDelete() {
      if (!selectedSlugs.size) return;
      if (!confirm(i18n[lang].confirmBatchDel)) return;
      await api('/api/links/batch-delete', {
        method: 'POST',
        body: JSON.stringify({ slugs: Array.from(selectedSlugs) })
      });
      selectedSlugs.clear();
      updateBatchBtn();
      loadLinks();
    }

    function copyUrl(slug) {
      const url = location.origin + '/' + slug;
      navigator.clipboard.writeText(url);
      alert(i18n[lang].copied + url);
    }

    function showQr(slug) {
      const url = location.origin + '/' + slug;
      const modal = document.getElementById('modalOverlay');
      document.getElementById('modalTitle').textContent = i18n[lang].modalQr + slug;
      document.getElementById('modalContent').innerHTML =
        '<div class="flex flex-col items-center gap-4 py-4">' +
          '<img src="https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=' + encodeURIComponent(url) + '" alt="QR Code" class="rounded-xl border border-zinc-700 p-2 bg-white" />' +
          '<code class="text-xs px-3 py-1.5 rounded bg-black/40 border border-zinc-700 select-all">' + escapeHtml(url) + '</code>' +
        '</div>';
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }

    async function viewStats(slug) {
      const t = i18n[lang];
      const modal = document.getElementById('modalOverlay');
      const content = document.getElementById('modalContent');
      document.getElementById('modalTitle').textContent = t.modalLogs + slug;
      modal.classList.remove('hidden');
      modal.classList.add('flex');
      content.innerHTML = 'Loading...';
      try {
        const data = await api('/api/stats/' + encodeURIComponent(slug));
        if (!data.logs.length) {
          content.innerHTML = '<div class="opacity-50 py-6 text-center">' + escapeHtml(t.noLogs) + '</div>';
          return;
        }
        content.innerHTML = data.logs.map(log => {
          const safeCountry = escapeHtml(log.country || 'XX');
          const safeCity = escapeHtml(log.city || '');
          const safeAsn = escapeHtml(log.asn || '-');
          const safeHash = escapeHtml(log.ip_hash || '');
          const safeRef = escapeHtml(log.referer || 'Direct');
          const safeUa = escapeHtml(log.user_agent || '');
          const timeStr = escapeHtml(new Date(log.created_at * 1000).toLocaleString());

          return '<div class="bg-black/35 border border-zinc-700/60 rounded-lg p-2.5 flex flex-col gap-1">' +
            '<div class="flex justify-between font-mono">' +
              '<span class="font-bold">[' + safeCountry + ' ' + safeCity + '] ASN:' + safeAsn + ' | Hash:' + safeHash + '</span>' +
              '<span class="opacity-60">' + timeStr + '</span>' +
            '</div>' +
            '<div class="opacity-65 truncate font-mono">Ref: ' + safeRef + ' | UA: ' + safeUa + '</div>' +
          '</div>';
        }).join('');
      } catch (e) {
        content.innerHTML = '<div class="text-red-400">' + escapeHtml(e.message) + '</div>';
      }
    }

    function closeModal() {
      const modal = document.getElementById('modalOverlay');
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }

    async function loadAnalytics() {
      if (!tokenEl.value.trim()) return;
      try {
        const data = await api('/api/analytics');
        document.getElementById('statTotalLinksVal').textContent = String(data.total_links || 0);
        document.getElementById('statTotalClicksVal').textContent = String(data.total_clicks || 0);

        const topLinksEl = document.getElementById('topLinksList');
        topLinksEl.innerHTML = (data.top_links || []).map(item =>
          '<div class="flex items-center justify-between bg-black/25 px-3 py-2 rounded-lg">' +
            '<span class="font-mono font-bold truncate" style="color: var(--accent)">/' + escapeHtml(item.slug) + ' <span class="opacity-60 font-normal">(' + escapeHtml(item.remark || '-') + ')</span></span>' +
            '<span class="font-mono font-bold shrink-0">' + Number(item.clicks || 0) + '</span>' +
          '</div>'
        ).join('') || '<div class="opacity-50">-</div>';

        const countriesEl = document.getElementById('topCountriesList');
        countriesEl.innerHTML = (data.countries || []).map(c =>
          '<div class="flex items-center justify-between bg-black/25 px-3 py-2 rounded-lg">' +
            '<span class="font-mono font-bold">' + escapeHtml(c.country || 'XX') + '</span>' +
            '<span class="font-mono shrink-0">' + Number(c.count || 0) + '</span>' +
          '</div>'
        ).join('') || '<div class="opacity-50">-</div>';

        const rtEl = document.getElementById('realtimeLogsList');
        rtEl.innerHTML = (data.recent_logs || []).map(log =>
          '<div class="bg-black/25 border border-zinc-700/40 rounded-lg p-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 font-mono">' +
            '<div class="truncate">' +
              '<span class="font-bold" style="color: var(--accent)">/' + escapeHtml(log.slug) + '</span> ' +
              '<span>[' + escapeHtml(log.country || 'XX') + ' ' + escapeHtml(log.city || '') + ']</span> ' +
              '<span class="opacity-60">Ref: ' + escapeHtml(log.referer || 'Direct') + '</span>' +
            '</div>' +
            '<span class="opacity-60 shrink-0">' + escapeHtml(new Date(log.created_at * 1000).toLocaleTimeString()) + '</span>' +
          '</div>'
        ).join('') || '<div class="opacity-50 py-4 text-center">' + escapeHtml(i18n[lang].noLogs) + '</div>';
      } catch (e) {
        console.error(e);
      }
    }

    async function exportBackup() {
      const data = await api('/api/backup', { method: 'POST' });
      const blob = new Blob([JSON.stringify(data.snapshot, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'shelf-links-backup-' + Date.now() + '.json';
      a.click();
    }

    async function importBackup(event) {
      const file = event.target.files && event.target.files[0];
      if (!file) return;
      try {
        const text = await file.text();
        const json = JSON.parse(text);
        const res = await api('/api/import', {
          method: 'POST',
          body: JSON.stringify(json)
        });
        alert(i18n[lang].importSuccess + res.imported);
        loadLinks();
      } catch (e) {
        alert('Import failed: ' + e.message);
      } finally {
        event.target.value = '';
      }
    }

    // 初始化主题、背景、双语与默认标签页
    applyPreset(localStorage.getItem('shelf_preset') || 'obsidian');
    const savedBg = localStorage.getItem('shelf_bg_url');
    if (savedBg) {
      document.getElementById('customBgUrl').value = savedBg;
      applyCustomBg();
    } else {
      applyPattern(localStorage.getItem('shelf_pattern') || 'bg-pattern-grid');
    }
    applyI18n();
    switchTab('links');
    loadLinks();
  </script>
</body>
</html>`;
}
