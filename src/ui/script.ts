export const ADMIN_SCRIPT = `    // 注册 PWA Service Worker (仅注册，不拦截短链与接口请求)
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js'));
    }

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
        logoutBtn: '退出',
        labelPreset: '配色主题:',
        labelPattern: '几何底纹:',
        customBgPlaceholder: '输入自定义背景壁纸 URL...',
        applyBg: '应用壁纸',
        clearBg: '清除',
        loginDesc: '请输入 ADMIN_TOKEN 进入仪表板',
        loginBtn: '进入仪表板',
        loginError: 'Token 不正确，请重试',
        loginPlaceholder: '输入 ADMIN_TOKEN',
        backHome: '← 返回首页',
        openCreateBtn: '+ 创建连结',
        optNewest: '最新创建',
        optAz: '短连结排序 (A-Z)',
        optZa: '短连结排序 (Z-A)',
        optClicks: '按点击量排序',
        searchPlaceholder: '搜寻短码 / 备注 / 目标链接...',
        refreshBtn: '刷新',
        batchDelBtn: '删除已选',
        batchCancelBtn: '取消选择',
        emptyAuth: '请先登录（输入 ADMIN_TOKEN）',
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
        logoutBtn: 'Logout',
        labelPreset: 'Color Theme:',
        labelPattern: 'SVG Pattern:',
        customBgPlaceholder: 'Enter custom wallpaper image URL...',
        applyBg: 'Apply',
        clearBg: 'Clear',
        loginDesc: 'Enter ADMIN_TOKEN to open the dashboard',
        loginBtn: 'Enter Dashboard',
        loginError: 'Invalid token, please try again',
        loginPlaceholder: 'Enter ADMIN_TOKEN',
        backHome: '← Back to home',
        openCreateBtn: '+ Create Link',
        optNewest: 'Newest First',
        optAz: 'Sort Slug (A-Z)',
        optZa: 'Sort Slug (Z-A)',
        optClicks: 'Most Clicks',
        searchPlaceholder: 'Search slug / remark / URL...',
        refreshBtn: 'Refresh',
        batchDelBtn: 'Delete Selected',
        batchCancelBtn: 'Cancel Selection',
        emptyAuth: 'Please log in first (enter ADMIN_TOKEN)',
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

    let adminToken = localStorage.getItem('shelf_admin_token') || '';

    // Strict HTML escaping to prevent stored XSS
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
      document.body.style.backgroundSize = 'cover';
      localStorage.setItem('shelf_bg_url', url);
    }

    function clearCustomBg() {
      document.body.style.backgroundImage = '';
      document.body.style.backgroundSize = '';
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
      document.getElementById('logoutBtnText').textContent = t.logoutBtn;
      document.getElementById('labelPreset').textContent = t.labelPreset;
      document.getElementById('labelPattern').textContent = t.labelPattern;
      document.getElementById('customBgUrl').placeholder = t.customBgPlaceholder;
      document.getElementById('applyBgBtn').textContent = t.applyBg;
      document.getElementById('clearBgBtn').textContent = t.clearBg;
      document.getElementById('loginDesc').textContent = t.loginDesc;
      document.getElementById('loginTokenInput').placeholder = t.loginPlaceholder;
      document.getElementById('loginBtn').textContent = t.loginBtn;
      document.getElementById('backHomeLink').textContent = t.backHome;
      document.getElementById('openCreateBtn').textContent = t.openCreateBtn;
      document.getElementById('optNewest').textContent = t.optNewest;
      document.getElementById('optAz').textContent = t.optAz;
      document.getElementById('optZa').textContent = t.optZa;
      document.getElementById('optClicks').textContent = t.optClicks;
      const searchEl = document.getElementById('linkSearch');
      if (searchEl) searchEl.placeholder = t.searchPlaceholder;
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
      if (adminToken.trim()) {
        loadLinks();
        if (currentTab !== 'links') loadAnalytics();
      }
    }

    async function api(path, options = {}) {
      const res = await fetch(path, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + adminToken.trim(),
          ...(options.headers || {})
        }
      });
      if (!res.ok) throw new Error(await res.text());
      return res.json();
    }

    // Login gate: verify the token against the API (401 = invalid)
    async function checkAuth() {
      try {
        await api('/api/links?sort=newest');
        return true;
      } catch (e) {
        return false;
      }
    }

    async function submitLogin() {
      const input = document.getElementById('loginTokenInput');
      const errEl = document.getElementById('loginError');
      const token = input.value.trim();
      if (!token) return;
      adminToken = token;
      localStorage.setItem('shelf_admin_token', token);
      const ok = await checkAuth();
      if (ok) {
        document.getElementById('loginGate').classList.add('hidden');
        mountSearch();
        loadLinks();
      } else {
        errEl.textContent = i18n[lang].loginError;
        errEl.classList.remove('hidden');
        input.value = '';
        input.focus();
      }
    }

    // Logout: clear the saved token and show the login gate again
    function logout() {
      adminToken = '';
      localStorage.removeItem('shelf_admin_token');
      unmountSearch();
      const input = document.getElementById('loginTokenInput');
      input.value = '';
      document.getElementById('loginError').classList.add('hidden');
      document.getElementById('loginGate').classList.remove('hidden');
      input.focus();
    }

    let searchTimer;
    let searchTyped = false;
    function debounceSearch() {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(loadLinks, 280);
    }

    // Mount the search input only after login. Before login there is no
    // search field in the DOM at all, so Chrome cannot pair the login
    // password field with it and autofill a saved username into it.
    function mountSearch() {
      if (document.getElementById('linkSearch')) return;
      const slot = document.getElementById('searchSlot');
      if (!slot) return;
      slot.innerHTML = '<input id="linkSearch" name="link_search" type="search" autocomplete="off" oninput="debounceSearch()" class="bg-black/30 border border-zinc-700/60 rounded-xl px-4 py-2.5 text-sm w-full sm:w-64 focus:outline-none focus:border-emerald-500" />';
      const el = document.getElementById('linkSearch');
      el.placeholder = i18n[lang].searchPlaceholder;
      el.addEventListener('keydown', () => { searchTyped = true; });
    }

    // Unmount the search input on logout, restoring the logged-out state.
    function unmountSearch() {
      const slot = document.getElementById('searchSlot');
      if (slot) slot.innerHTML = '';
      searchTyped = false;
    }

    function toggleSelectSlug(slug, checked) {
      if (checked) selectedSlugs.add(slug);
      else selectedSlugs.delete(slug);
      updateBatchBtn();
    }

    function updateBatchBtn() {
      const btn = document.getElementById('batchDelBtn');
      const cancelBtn = document.getElementById('batchCancelBtn');
      if (selectedSlugs.size > 0) {
        btn.classList.remove('hidden');
        btn.textContent = i18n[lang].batchDelBtn + ' (' + selectedSlugs.size + ')';
        cancelBtn.classList.remove('hidden');
        cancelBtn.textContent = i18n[lang].batchCancelBtn;
      } else {
        btn.classList.add('hidden');
        cancelBtn.classList.add('hidden');
      }
    }

    function clearSelection() {
      selectedSlugs.clear();
      document.querySelectorAll('#cardsGrid input[type="checkbox"]').forEach(cb => { cb.checked = false; });
      updateBatchBtn();
    }

    async function loadLinks() {
      const t = i18n[lang];
      const grid = document.getElementById('cardsGrid');
      if (!adminToken.trim()) {
        grid.innerHTML = '<div class="col-span-full glass-panel border rounded-2xl p-10 text-center opacity-60 text-base">' + escapeHtml(t.emptyAuth) + '</div>';
        return;
      }
      try {
        const searchEl = document.getElementById('linkSearch');
        // The search box is only mounted after login; guard the logged-out state.
        // If the box has text but the user never typed (browser autofill),
        // clear it so the list is not wrongly filtered to zero.
        if (searchEl && searchEl.value.trim() && !searchTyped) searchEl.value = '';
        const q = searchEl ? encodeURIComponent(searchEl.value.trim()) : '';
        const sort = encodeURIComponent(document.getElementById('sortSelect').value);
        const data = await api('/api/links?sort=' + sort + (q ? '&q=' + q : ''));
        cachedLinks = data.links || [];
        document.getElementById('totalBadge').textContent = String(cachedLinks.length);

        if (!cachedLinks.length) {
          grid.innerHTML = '<div class="col-span-full glass-panel border rounded-2xl p-10 text-center opacity-60 text-base">' + escapeHtml(t.emptyList) + '</div>';
          return;
        }

        grid.innerHTML = cachedLinks.map(l => {
          const safeSlug = escapeHtml(l.slug);
          const safeUrl = escapeHtml(l.target_url);
          const safeRemark = escapeHtml(l.remark || t.noRemark);
          const favicon = escapeHtml(getFaviconUrl(l.target_url));
          const isChecked = selectedSlugs.has(l.slug) ? 'checked' : '';
          const badges = [
            l.password ? '<span class="text-xs px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-400">PWD</span>' : '',
            l.expires_at ? '<span class="text-xs px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400">TTL</span>' : '',
            (l.geo_rules && l.geo_rules !== '{}') ? '<span class="text-xs px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300">GEO</span>' : ''
          ].join('');

          return '<div class="glass-panel border rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-emerald-500/50 transition shadow-md">' +
            '<div class="flex items-start justify-between gap-2">' +
              '<div class="flex items-center gap-2.5 min-w-0">' +
                '<img src="' + favicon + '" onerror="this.onerror=null;this.src=\\'/logo.svg\\'" alt="" class="w-11 h-11 rounded-lg bg-black/30 p-1 shrink-0 object-contain border border-zinc-700/50" />' +
                '<div class="min-w-0">' +
                  '<div class="flex items-center gap-1.5">' +
                    '<button onclick="viewStats(\\'' + safeSlug + '\\')" class="font-mono font-bold text-lg truncate hover:underline cursor-pointer" style="color: var(--accent)">/' + safeSlug + '</button>' +
                  '</div>' +
                  '<div class="text-sm opacity-70 truncate mt-0.5">' + safeRemark + '</div>' +
                '</div>' +
              '</div>' +
              '<!-- Top-right action icons: open target, copy link, QR code, checkbox -->' +
              '<div class="flex items-center gap-1.5 shrink-0">' +
                '<a href="' + safeUrl + '" target="_blank" rel="noopener noreferrer" title="Open target" class="p-2 rounded-lg hover:bg-white/10 text-sm opacity-75 hover:opacity-100 cursor-pointer">' +
                  '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>' +
                '</a>' +
                '<button onclick="copyUrl(\\'' + safeSlug + '\\')" title="Copy" class="p-2 rounded-lg hover:bg-white/10 text-sm opacity-75 hover:opacity-100 cursor-pointer">' +
                  '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>' +
                '</button>' +
                '<button onclick="showQr(\\'' + safeSlug + '\\')" title="QR Code" class="p-2 rounded-lg hover:bg-white/10 text-sm opacity-75 hover:opacity-100 cursor-pointer">' +
                  '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z"/></svg>' +
                '</button>' +
                '<input type="checkbox" ' + isChecked + ' onchange="toggleSelectSlug(\\'' + safeSlug + '\\', this.checked)" class="w-5 h-5 accent-emerald-500 rounded cursor-pointer" />' +
              '</div>' +
            '</div>' +
            '<div class="text-sm opacity-60 truncate font-mono bg-black/20 px-2.5 py-2 rounded-lg">' + safeUrl + '</div>' +
            '<div class="flex items-center justify-between pt-1 border-t border-zinc-700/35 text-sm">' +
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
        grid.innerHTML = '<div class="col-span-full glass-panel border rounded-2xl p-6 text-center text-red-400 text-sm">' + escapeHtml(e.message) + '</div>';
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

    let toastTimer;
    function showToast(msg) {
      const el = document.getElementById('copyToast');
      el.textContent = msg;
      el.classList.remove('hidden');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => el.classList.add('hidden'), 2000);
    }

    function copyUrl(slug) {
      const url = location.origin + '/' + slug;
      navigator.clipboard.writeText(url);
      showToast(i18n[lang].copied + url);
    }

    function showQr(slug) {
      const url = location.origin + '/' + slug;
      const modal = document.getElementById('modalOverlay');
      document.getElementById('modalTitle').textContent = i18n[lang].modalQr + slug;
      document.getElementById('modalContent').innerHTML =
        '<div class="flex flex-col items-center gap-4 py-4">' +
          '<img src="https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=' + encodeURIComponent(url) + '" alt="QR Code" class="rounded-xl border border-zinc-700 p-2 bg-white" />' +
          '<code class="text-sm px-3 py-1.5 rounded bg-black/40 border border-zinc-700 select-all">' + escapeHtml(url) + '</code>' +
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
      if (!adminToken.trim()) return;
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

    // Initialize theme, background, language, and the default tab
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
    // Login gate: validate the saved token before showing the dashboard
    (async () => {
      const ok = adminToken.trim() ? await checkAuth() : false;
      if (ok) {
        document.getElementById('loginGate').classList.add('hidden');
        mountSearch();
        loadLinks();
      } else {
        document.getElementById('loginGate').classList.remove('hidden');
        document.getElementById('loginTokenInput').focus();
      }
    })();
`;
