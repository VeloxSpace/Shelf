import { ADMIN_CSS } from './ui/styles';
import { ADMIN_SCRIPT } from './ui/script';

export function renderAdminUI(): string {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Shelf Dashboard</title>
  <link rel="icon" type="image/svg+xml" href="/logo.svg" />
  <link rel="manifest" href="/manifest.webmanifest" />
  <meta name="theme-color" content="#173C30" />
  <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="default" />
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
${ADMIN_CSS}  </style>
</head>
<body id="appBody" class="font-sans min-h-screen p-4 md:p-8 bg-pattern-grid selection:bg-emerald-500 selection:text-black">
  <!-- Decorative geometric topology watermark -->
  <svg class="fixed bottom-4 right-4 w-64 h-64 opacity-10 pointer-events-none select-none z-0" viewBox="0 0 200 200" fill="none">
    <circle cx="100" cy="100" r="80" stroke="currentColor" stroke-width="1" stroke-dasharray="4 4"/>
    <circle cx="100" cy="100" r="50" stroke="currentColor" stroke-width="1"/>
    <path d="M20 100H180M100 20V180M43 43L157 157M157 43L43 157" stroke="currentColor" stroke-width="0.8"/>
  </svg>

  <div class="relative z-10 max-w-6xl mx-auto space-y-5">
    <!-- Top brand bar and global controls -->
    <header class="glass-panel border rounded-2xl p-5 md:px-7 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-lg">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-3">
          <a href="/" class="flex items-center gap-3 group">
            <img src="/logo.svg" alt="Shelf" class="w-12 h-12 shrink-0 group-hover:scale-105 transition" />
            <div>
              <div class="flex items-center gap-2">
                <h1 class="text-2xl font-bold tracking-tight" style="color: var(--accent)">Shelf</h1>
                <span class="text-[11px] font-mono px-2 py-0.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">EDGE</span>
              </div>
              <p id="subtitle" class="text-sm opacity-70 mt-0.5"></p>
            </div>
          </a>
        </div>
      </div>

      <!-- Nav tabs: Links / Analytics / Realtime -->
      <nav class="flex items-center gap-1 bg-black/25 p-1 rounded-xl border border-zinc-700/40 self-start lg:self-auto">
        <button id="tabLinksBtn" onclick="switchTab('links')" class="px-5 py-2 rounded-lg text-sm font-semibold transition cursor-pointer"></button>
        <button id="tabAnalyticsBtn" onclick="switchTab('analytics')" class="px-5 py-2 rounded-lg text-sm font-semibold transition cursor-pointer"></button>
        <button id="tabRealtimeBtn" onclick="switchTab('realtime')" class="px-5 py-2 rounded-lg text-sm font-semibold transition cursor-pointer"></button>
      </nav>

      <!-- Right-side tools: theme, language, import/export, Token -->
      <div class="flex flex-wrap items-center gap-2">
        <button onclick="toggleThemeDrawer()" class="glass-panel border hover:opacity-80 rounded-lg px-3.5 py-2 text-sm flex items-center gap-1 transition cursor-pointer">
          <span>🎨</span><span id="themeBtnText"></span>
        </button>
        <button onclick="toggleLang()" class="glass-panel border hover:opacity-80 rounded-lg px-3.5 py-2 text-sm transition cursor-pointer">
          🌐 EN / 中文
        </button>
        <button id="exportBtn" onclick="exportBackup()" class="glass-panel border hover:opacity-80 rounded-lg px-3.5 py-2 text-sm transition cursor-pointer"></button>
        <label class="glass-panel border hover:opacity-80 rounded-lg px-3.5 py-2 text-sm transition cursor-pointer">
          <span id="importBtnText"></span>
          <input type="file" accept=".json" class="hidden" onchange="importBackup(event)" />
        </label>
        <button onclick="logout()" class="glass-panel border hover:opacity-80 rounded-lg px-3.5 py-2 text-sm transition cursor-pointer">🚪 <span id="logoutBtnText"></span></button>
      </div>
    </header>

    <!-- Collapsible background and theme customization panel -->
    <section id="themeDrawer" class="glass-panel border rounded-2xl p-4 hidden space-y-3 shadow-lg">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div class="flex flex-wrap items-center gap-2">
          <span id="labelPreset" class="text-sm opacity-75"></span>
          <button onclick="applyPreset('obsidian')" class="px-3 py-1.5 rounded text-sm bg-zinc-900 text-emerald-400 border border-zinc-700 cursor-pointer">Obsidian 暗夜</button>
          <button onclick="applyPreset('cyber')" class="px-3 py-1.5 rounded text-sm bg-slate-900 text-cyan-400 border border-slate-700 cursor-pointer">Cyber 深海</button>
          <button onclick="applyPreset('matrix')" class="px-3 py-1.5 rounded text-sm bg-black text-green-400 border border-green-900 cursor-pointer">Matrix 矩阵</button>
          <button onclick="applyPreset('light')" class="px-3 py-1.5 rounded text-sm bg-zinc-100 text-zinc-900 border border-zinc-300 cursor-pointer">Titanium 钛白</button>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <span id="labelPattern" class="text-sm opacity-75"></span>
          <button onclick="applyPattern('bg-pattern-grid')" class="px-3 py-1.5 rounded text-sm border border-zinc-600/50 cursor-pointer">Grid 网格</button>
          <button onclick="applyPattern('bg-pattern-dots')" class="px-3 py-1.5 rounded text-sm border border-zinc-600/50 cursor-pointer">Dots 点阵</button>
          <button onclick="applyPattern('bg-pattern-aurora')" class="px-3 py-1.5 rounded text-sm border border-zinc-600/50 cursor-pointer">Aurora 极光</button>
          <button onclick="applyPattern('')" class="px-3 py-1.5 rounded text-sm border border-zinc-600/50 cursor-pointer">Clean 纯净</button>
        </div>
      </div>
      <div class="flex flex-col sm:flex-row gap-2 pt-2 border-t border-zinc-700/40">
        <input id="customBgUrl" type="url" class="flex-1 bg-black/30 border border-zinc-700/60 rounded-lg px-3.5 py-2 text-sm focus:outline-none" />
        <button id="applyBgBtn" onclick="applyCustomBg()" class="px-4 py-2 rounded-lg text-sm font-bold text-zinc-950 cursor-pointer" style="background-color: var(--accent)"></button>
        <button id="clearBgBtn" onclick="clearCustomBg()" class="px-4 py-2 rounded-lg text-sm border border-zinc-600/60 cursor-pointer"></button>
      </div>
    </section>

    <!-- ==================== TAB 1: Links (card grid) ==================== -->
    <div id="viewLinks" class="space-y-4">
      <!-- Top action bar: create button + sort + search + batch delete -->
      <div class="glass-panel border rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-2.5">
          <button id="openCreateBtn" onclick="openFormModal()" class="px-5 py-2.5 rounded-xl text-sm font-bold text-zinc-950 shadow-sm transition cursor-pointer" style="background-color: var(--accent)"></button>
          <select id="sortSelect" onchange="loadLinks()" class="bg-black/30 border border-zinc-700/60 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none">
            <option value="newest" id="optNewest"></option>
            <option value="az" id="optAz"></option>
            <option value="za" id="optZa"></option>
            <option value="clicks" id="optClicks"></option>
          </select>
          <span id="totalBadge" class="text-sm font-mono px-3 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-400">0</span>
          <button id="batchDelBtn" onclick="batchDelete()" class="hidden px-4 py-2 rounded-xl text-sm font-semibold bg-red-500/20 text-red-400 border border-red-500/40 hover:bg-red-500/30 transition cursor-pointer"></button>
        </div>
        <div class="flex items-center gap-2">
          <input id="searchInput" type="text" autocomplete="off" oninput="debounceSearch()" class="bg-black/30 border border-zinc-700/60 rounded-xl px-4 py-2.5 text-sm w-full sm:w-64 focus:outline-none focus:border-emerald-500" />
          <button id="refreshBtn" onclick="loadLinks()" class="glass-panel border hover:opacity-80 px-4 py-2.5 rounded-xl text-sm transition cursor-pointer"></button>
        </div>
      </div>

      <!-- Card grid container -->
      <div id="cardsGrid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"></div>
    </div>

    <!-- ==================== TAB 2: Analytics ==================== -->
    <div id="viewAnalytics" class="hidden space-y-4">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div class="glass-panel border rounded-2xl p-5">
          <div id="statTotalLinksLabel" class="text-sm opacity-70"></div>
          <div id="statTotalLinksVal" class="text-3xl font-extrabold font-mono mt-1" style="color: var(--accent)">0</div>
        </div>
        <div class="glass-panel border rounded-2xl p-5">
          <div id="statTotalClicksLabel" class="text-sm opacity-70"></div>
          <div id="statTotalClicksVal" class="text-3xl font-extrabold font-mono mt-1 text-cyan-400">0</div>
        </div>
      </div>
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="glass-panel border rounded-2xl p-5 space-y-3">
          <h3 id="topLinksTitle" class="text-sm font-bold"></h3>
          <div id="topLinksList" class="space-y-2 text-sm"></div>
        </div>
        <div class="glass-panel border rounded-2xl p-5 space-y-3">
          <h3 id="topCountriesTitle" class="text-sm font-bold"></h3>
          <div id="topCountriesList" class="space-y-2 text-sm"></div>
        </div>
      </div>
    </div>

    <!-- ==================== TAB 3: Realtime (24h) ==================== -->
    <div id="viewRealtime" class="hidden space-y-4">
      <div class="glass-panel border rounded-2xl p-5 space-y-3">
        <div class="flex items-center justify-between">
          <h3 id="realtimeTitle" class="text-sm font-bold flex items-center gap-2">
            <span class="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
            <span id="realtimeTitleText"></span>
          </h3>
          <button onclick="loadAnalytics()" class="text-sm px-2.5 py-1 rounded-lg border border-zinc-600/60 cursor-pointer" id="realtimeRefreshBtn"></button>
        </div>
        <div id="realtimeLogsList" class="space-y-2 text-sm"></div>
      </div>
    </div>
  </div>

  <!-- Footer: copyright + social links -->
  <footer class="max-w-6xl mx-auto px-6 py-6 mt-8 border-t border-zinc-700/40 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs opacity-70">
    <div class="flex items-center gap-2">
      <img src="/logo.svg" alt="Shelf" class="w-5 h-5 rounded" />
      <span>Copyright © 2026 Velox | All rights reserved.</span>
    </div>
    <div class="flex items-center gap-4">
      <a href="https://t.me/Velox95" target="_blank" rel="noopener noreferrer" title="Telegram" class="hover:opacity-100 transition">
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
      </a>
      <a href="mailto:velox@muse.ai" title="Email" class="hover:opacity-100 transition">
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
      </a>
      <a href="https://github.com/VeloxSpace/Shelf" target="_blank" rel="noopener noreferrer" title="GitHub" class="hover:opacity-100 transition">
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/></svg>
      </a>
      <span title="X" class="opacity-30">
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="4" x2="20" y2="20"/><line x1="20" y1="4" x2="4" y2="20"/></svg>
      </span>
      <span title="WhatsApp" class="opacity-30">
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
      </span>
    </div>
  </footer>

  <!-- Create / edit short-link modal -->
  <div id="formModal" class="fixed inset-0 bg-black/75 backdrop-blur-sm hidden items-center justify-center p-4 z-50">
    <div class="glass-panel border rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
      <div class="flex items-center justify-between border-b border-zinc-700/50 pb-3">
        <h3 id="formModalTitle" class="text-sm font-bold" style="color: var(--accent)"></h3>
        <button onclick="closeFormModal()" class="opacity-70 hover:opacity-100 text-sm px-2 cursor-pointer">✕</button>
      </div>
      <input type="hidden" id="editModeSlug" value="" />
      <div class="space-y-3 text-sm">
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
        <button id="cancelFormBtn" onclick="closeFormModal()" class="px-4 py-2 rounded-xl text-sm border border-zinc-600/60 cursor-pointer"></button>
        <button id="submitFormBtn" onclick="submitLinkForm()" class="px-5 py-2 rounded-xl text-sm font-bold text-zinc-950 cursor-pointer" style="background-color: var(--accent)"></button>
      </div>
    </div>
  </div>

  <!-- Visitor details and QR code modal -->
  <div id="modalOverlay" class="fixed inset-0 bg-black/75 backdrop-blur-sm hidden items-center justify-center p-4 z-50">
    <div class="glass-panel border rounded-2xl max-w-2xl w-full max-h-[80vh] flex flex-col shadow-2xl">
      <div class="flex items-center justify-between px-5 py-3.5 border-b border-zinc-700/50">
        <h3 id="modalTitle" class="text-sm font-bold" style="color: var(--accent)"></h3>
        <button onclick="closeModal()" class="opacity-70 hover:opacity-100 text-sm px-2 cursor-pointer">✕</button>
      </div>
      <div id="modalContent" class="p-5 overflow-y-auto text-sm space-y-2"></div>
    </div>
  </div>

  <!-- 登录门禁：未验证 token 前遮住整个后台 -->
  <div id="loginGate" class="fixed inset-0 z-50 flex items-center justify-center p-4" style="background: rgba(9,9,11,0.92); backdrop-filter: blur(8px);">
    <div class="glass-panel border rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-2xl text-center">
      <div class="w-14 h-14 mx-auto rounded-2xl bg-white p-1.5 shadow-lg"><img src="/logo.svg" alt="Shelf" class="w-full h-full" /></div>
      <h2 class="text-lg font-bold" style="color: var(--accent, #10b981)">Shelf</h2>
      <p id="loginDesc" class="text-sm opacity-70"></p>
      <input id="loginTokenInput" type="password" class="w-full bg-black/35 border border-zinc-700/70 rounded-xl px-3.5 py-2.5 text-sm font-mono text-center focus:outline-none focus:border-emerald-500" />
      <button id="loginBtn" onclick="submitLogin()" class="w-full px-5 py-2.5 rounded-xl text-sm font-bold text-zinc-950 cursor-pointer" style="background-color: var(--accent, #10b981)"></button>
      <p id="loginError" class="text-sm text-red-400 hidden"></p>
      <a href="/" id="backHomeLink" class="block text-sm opacity-60 hover:opacity-100 underline"></a>
    </div>
  </div>

  <!-- Copy feedback toast (replaces blocking alert) -->
  <div id="copyToast" class="fixed left-1/2 bottom-8 -translate-x-1/2 z-50 hidden px-4 py-2.5 rounded-xl text-sm font-semibold bg-emerald-500 text-zinc-950 shadow-2xl"></div>

  <script>
${ADMIN_SCRIPT}  </script>
</body>
</html>`;
}
