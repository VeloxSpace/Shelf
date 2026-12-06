import { ADMIN_CSS } from './ui/styles';
import { ADMIN_SCRIPT_SETUP } from './ui/script-setup';
import { ADMIN_SCRIPT_I18N } from './ui/script-i18n';
import { ADMIN_SCRIPT_CORE } from './ui/script';

// The admin script is split into three parts (setup + i18n data + core logic);
// concatenated here so the shipped JS is identical to the former single bundle.
const ADMIN_SCRIPT = ADMIN_SCRIPT_SETUP + ADMIN_SCRIPT_I18N + ADMIN_SCRIPT_CORE;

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
      <div class="flex items-center justify-between min-w-0">
        <div class="flex items-center gap-3 min-w-0">
          <a href="/" class="flex items-center gap-3 group min-w-0">
            <img id="headerLogo" src="/logo.svg" alt="Shelf" class="w-12 h-12 shrink-0 group-hover:scale-105 transition" />
            <div class="min-w-0">
              <div class="flex items-center gap-2">
                <h1 class="text-2xl font-bold tracking-tight" style="color: var(--accent)">Shelf</h1>
                <span class="text-[11px] font-mono px-2 py-0.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">EDGE</span>
              </div>
              <p id="subtitle" class="text-sm opacity-70 mt-0.5 truncate"></p>
            </div>
          </a>
        </div>
      </div>

      <!-- Right-side tools: theme, language, import/export, Token -->
      <div class="flex flex-wrap lg:flex-nowrap items-center gap-2 shrink-0">
        <button onclick="toggleThemeDrawer()" class="glass-panel border hover:opacity-80 rounded-lg px-3 py-2 text-sm flex items-center gap-1 whitespace-nowrap transition cursor-pointer">
          <span>🎨</span><span id="themeBtnText"></span>
        </button>
        <button onclick="toggleLang()" class="glass-panel border hover:opacity-80 rounded-lg px-3 py-2 text-sm whitespace-nowrap transition cursor-pointer">
          🌐 EN / 中文
        </button>
        <button id="exportBtn" onclick="exportBackup()" class="glass-panel border hover:opacity-80 rounded-lg px-3 py-2 text-sm whitespace-nowrap transition cursor-pointer"></button>
        <label class="glass-panel border hover:opacity-80 rounded-lg px-3 py-2 text-sm whitespace-nowrap transition cursor-pointer">
          <span id="importBtnText"></span>
          <input type="file" accept=".json" class="hidden" onchange="importBackup(event)" />
        </label>
        <button onclick="logout()" class="glass-panel border hover:opacity-80 rounded-lg px-3 py-2 text-sm inline-flex items-center gap-1 whitespace-nowrap transition cursor-pointer"><span>🚪</span><span id="logoutBtnText"></span></button>
      </div>
    </header>

    <!-- Collapsible background and theme customization panel -->
    <section id="themeDrawer" class="glass-panel border rounded-2xl p-4 hidden space-y-3 shadow-lg">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div class="flex flex-wrap items-center gap-2">
          <span id="labelPreset" class="text-sm opacity-75"></span>
          <button data-preset="obsidian" onclick="applyPreset('obsidian')" class="px-3 py-1.5 rounded text-sm bg-zinc-900 text-emerald-400 border border-zinc-700 transition cursor-pointer">Obsidian 暗夜</button>
          <button data-preset="cyber" onclick="applyPreset('cyber')" class="px-3 py-1.5 rounded text-sm bg-slate-900 text-cyan-400 border border-slate-700 transition cursor-pointer">Cyber 深海</button>
          <button data-preset="matrix" onclick="applyPreset('matrix')" class="px-3 py-1.5 rounded text-sm bg-black text-green-400 border border-green-900 transition cursor-pointer">Matrix 矩阵</button>
          <button data-preset="light" onclick="applyPreset('light')" class="px-3 py-1.5 rounded text-sm bg-zinc-100 text-zinc-900 border border-zinc-300 transition cursor-pointer">Titanium 钛白</button>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <span id="labelPattern" class="text-sm opacity-75"></span>
          <button data-pattern="bg-pattern-grid" onclick="applyPattern('bg-pattern-grid')" class="px-3 py-1.5 rounded text-sm border border-zinc-600/50 transition cursor-pointer">Grid 网格</button>
          <button data-pattern="bg-pattern-dots" onclick="applyPattern('bg-pattern-dots')" class="px-3 py-1.5 rounded text-sm border border-zinc-600/50 transition cursor-pointer">Dots 点阵</button>
          <button data-pattern="bg-pattern-aurora" onclick="applyPattern('bg-pattern-aurora')" class="px-3 py-1.5 rounded text-sm border border-zinc-600/50 transition cursor-pointer">Aurora 极光</button>
          <button data-pattern="" onclick="applyPattern('')" class="px-3 py-1.5 rounded text-sm border border-zinc-600/50 transition cursor-pointer">Clean 纯净</button>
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
          </select>
          <span id="totalBadge" class="text-sm font-mono px-3 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-400">0</span>
          <button id="batchDelBtn" onclick="batchDelete()" class="hidden px-4 py-2 rounded-xl text-sm font-semibold bg-red-500/20 text-red-400 border border-red-500/40 hover:bg-red-500/30 transition cursor-pointer"></button>
          <button id="batchCancelBtn" onclick="clearSelection()" class="hidden px-4 py-2 rounded-xl text-sm font-semibold bg-zinc-500/20 border border-zinc-500/40 hover:bg-zinc-500/30 transition cursor-pointer"></button>
        </div>
        <div class="flex items-center gap-2">
          <div id="searchSlot"></div>
          <button id="refreshBtn" onclick="loadLinks()" class="glass-panel border hover:opacity-80 px-4 py-2.5 rounded-xl text-sm transition cursor-pointer"></button>
        </div>
      </div>

      <!-- Card grid container -->
      <div id="cardsGrid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"></div>
    </div>

  </div>

  <!-- Footer: copyright + social links -->
  <footer class="relative z-10 max-w-6xl mx-auto px-6 py-6 mt-8 border-t border-zinc-700/40 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-400">
    <div class="flex items-center gap-2">
      <img id="footerLogo" src="/logo.svg" alt="Shelf" class="w-5 h-5 rounded" />
      <span>Copyright © 2026 Velox | All rights reserved.</span>
    </div>
    <div class="flex items-center gap-4">
      <a href="https://t.me/Velox95" target="_blank" rel="noopener noreferrer" title="Telegram" class="inline-flex hover:text-sky-400 hover:-translate-y-0.5 hover:scale-110 transition-all">
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
      </a>
      <a href="mailto:velox@muse.ai" title="Email" class="inline-flex hover:text-sky-400 hover:-translate-y-0.5 hover:scale-110 transition-all">
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
      </a>
      <a href="https://github.com/VeloxSpace/Shelf" target="_blank" rel="noopener noreferrer" title="GitHub" class="inline-flex hover:text-sky-400 hover:-translate-y-0.5 hover:scale-110 transition-all">
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/></svg>
      </a>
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
            <label id="clearPwdRow" class="hidden mt-1.5 items-center gap-1.5 text-xs opacity-80 cursor-pointer select-none">
              <input id="clearLinkPwd" type="checkbox" onchange="toggleClearPwd()" class="accent-rose-500 rounded cursor-pointer" />
              <span id="lblClearPwd"></span>
            </label>
          </div>
          <div>
            <label id="lblTtl" class="block opacity-75 mb-1"></label>
            <input id="ttlHours" type="number" min="1" class="w-full bg-black/35 border border-zinc-700/70 rounded-xl px-3 py-2 font-mono focus:outline-none focus:border-emerald-500" />
            <div id="ttlStatusRow" class="hidden mt-1.5 items-center justify-between gap-2 text-xs">
              <span id="ttlCurrentText" class="opacity-75 font-mono truncate"></span>
              <label class="inline-flex items-center gap-1.5 opacity-80 cursor-pointer select-none shrink-0">
                <input id="clearLinkTtl" type="checkbox" onchange="toggleClearTtl()" class="accent-amber-500 rounded cursor-pointer" />
                <span id="lblClearTtl"></span>
              </label>
            </div>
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

  <!-- Login gate: cover the dashboard until token is verified -->
  <div id="loginGate" class="fixed inset-0 z-50 flex items-center justify-center p-4" style="background: rgba(9,9,11,0.92); backdrop-filter: blur(8px);">
    <div class="glass-panel border rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-2xl text-center">
      <div class="w-14 h-14 mx-auto"><img src="/logo-light.svg" alt="Shelf" class="w-full h-full" /></div>
      <h2 class="text-lg font-bold" style="color: var(--accent, #10b981)">Shelf</h2>
      <p id="loginDesc" class="text-sm opacity-70"></p>
      <form id="loginForm" onsubmit="submitLogin(); return false;" class="space-y-4">
        <input id="loginTokenInput" type="password" name="password" autocomplete="new-password" class="w-full bg-black/35 border border-zinc-700/70 rounded-xl px-3.5 py-2.5 text-sm font-mono text-center focus:outline-none focus:border-emerald-500" />
        <button id="loginBtn" type="submit" class="w-full px-5 py-2.5 rounded-xl text-sm font-bold text-zinc-950 cursor-pointer" style="background-color: var(--accent, #10b981)"></button>
      </form>
      <p id="loginError" class="text-sm text-red-400 hidden"></p>
      <a href="/" id="backHomeLink" class="block text-sm opacity-60 hover:opacity-100 underline"></a>
    </div>
  </div>

  <!-- Copy feedback toast (replaces blocking alert) -->
  <div id="copyToast" class="fixed left-1/2 bottom-8 -translate-x-1/2 z-50 hidden px-4 py-2.5 rounded-xl text-sm font-semibold bg-emerald-500 text-zinc-950 shadow-2xl"></div>

  <!-- Back to top button -->
  <button id="backToTop" title="Back to top" class="back-to-top">↑</button>

  <script>
${ADMIN_SCRIPT}  </script>
</body>
</html>`;
}
