export const ADMIN_SCRIPT_CORE = `    let lang = localStorage.getItem('shelf_lang') || (navigator.language.startsWith('zh') ? 'zh' : 'en');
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

    // Site favicon: try the site's own /favicon.ico first so sites whose icon
    // Google has not indexed (e.g. a blog with only favicon.png) still show
    // their own logo; faviconFallback() walks the chain on error.
    function getFaviconUrl(targetUrl) {
      try {
        const u = new URL(targetUrl);
        return u.origin + '/favicon.ico';
      } catch {
        return '/logo.svg';
      }
    }

    // Favicon fallback chain: /favicon.ico -> /favicon.png -> Google s2 -> Shelf logo
    function faviconFallback(img) {
      try {
        const src = img.src;
        const u = new URL(src);
        if (src.endsWith('/favicon.ico')) {
          img.src = u.origin + '/favicon.png';
        } else if (src.endsWith('/favicon.png')) {
          img.src = 'https://www.google.com/s2/favicons?domain=' + encodeURIComponent(u.hostname) + '&sz=64';
        } else {
          img.onerror = null;
          img.src = '/logo.svg';
        }
      } catch {
        img.onerror = null;
        img.src = '/logo.svg';
      }
    }

    function pad2(n) {
      return String(n).padStart(2, '0');
    }

    function formatDate(ts) {
      if (!ts) return '-';
      const d = new Date(ts * 1000);
      return d.toISOString().slice(0, 10);
    }

    function formatDateTime(ts) {
      if (!ts) return '-';
      const d = new Date(ts * 1000);
      return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
    }

    function formatRemaining(expiresAt, t) {
      const diff = expiresAt - Math.floor(Date.now() / 1000);
      if (diff <= 0) return t.ttlExpired;
      if (diff >= 86400) return Math.floor(diff / 86400) + t.ttlDay;
      if (diff >= 3600) return Math.floor(diff / 3600) + t.ttlHour;
      return Math.max(1, Math.floor(diff / 60)) + t.ttlMin;
    }

    function updateActiveSelector(attr, activeValue) {
      document.querySelectorAll('#themeDrawer [' + attr + ']').forEach(btn => {
        const isActive = activeValue !== null && btn.getAttribute(attr) === activeValue;
        btn.style.boxShadow = isActive ? '0 0 0 2px var(--accent)' : '';
        btn.classList.toggle('font-bold', isActive);
        btn.setAttribute('aria-pressed', String(isActive));
      });
    }

    function applyPreset(name) {
      const activeName = presets[name] ? name : 'obsidian';
      const p = presets[activeName];
      Object.entries(p).forEach(([k, v]) => document.documentElement.style.setProperty(k, v));
      document.documentElement.setAttribute('data-theme', activeName);
      localStorage.setItem('shelf_preset', activeName);
      updateActiveSelector('data-preset', activeName);
      // Logo follows the theme: dark S on the light theme, light S on dark themes
      const logoSrc = activeName === 'light' ? '/logo.svg' : '/logo-light.svg';
      const headerLogo = document.getElementById('headerLogo');
      if (headerLogo) headerLogo.src = logoSrc;
      const footerLogo = document.getElementById('footerLogo');
      if (footerLogo) footerLogo.src = logoSrc;
    }

    function applyPattern(cls) {
      const normalized = cls || '';
      const body = document.getElementById('appBody');
      body.classList.remove('bg-pattern-grid', 'bg-pattern-dots', 'bg-pattern-aurora');
      if (normalized) body.classList.add(normalized);
      localStorage.setItem('shelf_pattern', normalized);
      updateActiveSelector('data-pattern', normalized);
    }

    function applyCustomBg() {
      const url = document.getElementById('customBgUrl').value.trim();
      if (!url) return;
      const lower = url.toLowerCase();
      if (!lower.startsWith('http://') && !lower.startsWith('https://')) {
        return alert(i18n[lang].invalidUrl);
      }
      const safeCssUrl = Array.from(url).map(ch => [34, 39, 40, 41, 92].includes(ch.charCodeAt(0)) ? '%' + ch.charCodeAt(0).toString(16).toUpperCase() : ch).join('');
      document.body.style.backgroundImage = "linear-gradient(rgba(9,9,11,0.65), rgba(9,9,11,0.75)), url('" + safeCssUrl + "')";
      document.body.style.backgroundSize = 'cover';
      localStorage.setItem('shelf_bg_url', url);
      updateActiveSelector('data-pattern', null);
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

    function applyI18n() {
      const t = i18n[lang];
      document.getElementById('subtitle').textContent = t.subtitle;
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
      const searchEl = document.getElementById('linkSearch');
      if (searchEl) searchEl.placeholder = t.searchPlaceholder;
      document.getElementById('refreshBtn').textContent = t.refreshBtn;
      document.getElementById('lblTarget').textContent = t.lblTarget;
      document.getElementById('lblSlug').textContent = t.lblSlug;
      document.getElementById('lblRemark').textContent = t.lblRemark;
      document.getElementById('lblPwd').textContent = t.lblPwd;
      document.getElementById('lblClearPwd').textContent = t.clearPwd;
      document.getElementById('lblTtl').textContent = t.lblTtl;
      document.getElementById('lblClearTtl').textContent = t.clearTtl;
      document.getElementById('lblGeo').textContent = t.lblGeo;
      document.getElementById('cancelFormBtn').textContent = t.cancel;
      document.getElementById('submitFormBtn').textContent = t.save;
      updateBatchBtn();
    }

    function toggleLang() {
      lang = lang === 'zh' ? 'en' : 'zh';
      localStorage.setItem('shelf_lang', lang);
      applyI18n();
      if (adminToken.trim()) {
        loadLinks();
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
    let searchInternalClear = false;
    function debounceSearch() {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(loadLinks, 280);
    }

    function handleSearchInput() {
      const el = document.getElementById('linkSearch');
      searchTyped = Boolean(el && el.value.trim());
      debounceSearch();
    }

    // Mount the search input only after login. Before login there is no
    // search field in the DOM at all, so Chrome cannot pair the login
    // password field with it and autofill a saved username into it.
    function mountSearch() {
      if (document.getElementById('linkSearch')) return;
      const slot = document.getElementById('searchSlot');
      if (!slot) return;
      slot.innerHTML = '<input id="linkSearch" name="link_search" type="search" autocomplete="off" oninput="handleSearchInput()" onsearch="handleSearchInput()" class="bg-black/30 border border-zinc-700/60 rounded-xl px-4 py-2.5 text-sm w-full sm:w-64 focus:outline-none focus:border-emerald-500" />';
      const el = document.getElementById('linkSearch');
      el.placeholder = i18n[lang].searchPlaceholder;
      // Trigger filtering even when a script clears el.value = '' without dispatching an input event
      const desc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
      if (desc && desc.get && desc.set) {
        Object.defineProperty(el, 'value', {
          configurable: true,
          get() { return desc.get.call(this); },
          set(v) {
            const prev = desc.get.call(this);
            const nextVal = String(v ?? '');
            desc.set.call(this, v);
            if (!searchInternalClear && prev !== nextVal && nextVal === '') {
              searchTyped = false;
              debounceSearch();
            }
          }
        });
      }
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
        if (searchEl && searchEl.value.trim() && !searchTyped) {
          searchInternalClear = true;
          searchEl.value = '';
          searchInternalClear = false;
        }
        const q = searchEl ? encodeURIComponent(searchEl.value.trim()) : '';
        const sort = encodeURIComponent(document.getElementById('sortSelect').value);
        const data = await api('/api/links?sort=' + sort + (q ? '&q=' + q : ''));
        cachedLinks = data.links || [];
        document.getElementById('totalBadge').textContent = String(cachedLinks.length);

        if (!cachedLinks.length) {
          grid.innerHTML = '<div class="col-span-full glass-panel border rounded-2xl p-10 text-center opacity-60 text-base">' + escapeHtml(t.emptyList) + '</div>';
          return;
        }

        const nowSec = Math.floor(Date.now() / 1000);
        grid.innerHTML = cachedLinks.map(l => {
          const safeSlug = escapeHtml(l.slug);
          const safeUrl = escapeHtml(l.target_url);
          const safeRemark = escapeHtml(l.remark || t.noRemark);
          const favicon = escapeHtml(getFaviconUrl(l.target_url));
          const isChecked = selectedSlugs.has(l.slug) ? 'checked' : '';
          const ttlBadge = l.expires_at
            ? (nowSec > l.expires_at
              ? '<span class="text-xs px-1.5 py-0.5 rounded badge-expired" title="' + escapeHtml(formatDateTime(l.expires_at)) + '">' + escapeHtml(t.ttlExpired) + '</span>'
              : '<span class="text-xs px-1.5 py-0.5 rounded badge-ttl" title="' + escapeHtml(formatDateTime(l.expires_at)) + '">TTL · ' + escapeHtml(formatRemaining(l.expires_at, t)) + '</span>')
            : '';
          const badges = [
            (l.has_password || l.password) ? '<span class="text-xs px-1.5 py-0.5 rounded badge-pwd">PWD</span>' : '',
            ttlBadge,
            (l.geo_rules && l.geo_rules !== '{}') ? '<span class="text-xs px-1.5 py-0.5 rounded badge-geo">GEO</span>' : ''
          ].join('');

          return '<div class="glass-panel border rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-emerald-500/50 transition shadow-md">' +
            '<div class="flex items-start justify-between gap-2">' +
              '<div class="flex items-center gap-2.5 min-w-0">' +
                '<img src="' + favicon + '" onerror="faviconFallback(this)" alt="" class="w-11 h-11 rounded-lg bg-black/30 p-1 shrink-0 object-contain border border-zinc-700/50" />' +
                '<div class="min-w-0">' +
                  '<div class="flex items-center gap-1.5">' +
                    '<span class="font-mono font-bold text-lg truncate" style="color: var(--accent)">/' + safeSlug + '</span>' +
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
              '<div class="flex items-center gap-2 opacity-75 font-mono flex-wrap">' +
                '<span>' + formatDate(l.created_at) + '</span>' +
                badges +
              '</div>' +
              '<div class="flex items-center gap-2.5">' +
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

    function toggleClearPwd() {
      const checked = document.getElementById('clearLinkPwd').checked;
      const pwdInput = document.getElementById('linkPwd');
      pwdInput.disabled = checked;
      pwdInput.classList.toggle('opacity-50', checked);
      if (checked) pwdInput.value = '';
    }

    function toggleClearTtl() {
      const checked = document.getElementById('clearLinkTtl').checked;
      const ttlInput = document.getElementById('ttlHours');
      ttlInput.disabled = checked;
      ttlInput.classList.toggle('opacity-50', checked);
      if (checked) ttlInput.value = '';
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
      document.getElementById('linkPwd').placeholder = '';
      document.getElementById('clearLinkPwd').checked = false;
      toggleClearPwd();
      const clearRow = document.getElementById('clearPwdRow');
      clearRow.classList.add('hidden');
      clearRow.classList.remove('flex');
      document.getElementById('clearLinkTtl').checked = false;
      toggleClearTtl();
      const ttlRow = document.getElementById('ttlStatusRow');
      ttlRow.classList.add('hidden');
      ttlRow.classList.remove('flex');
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
      const pwdInput = document.getElementById('linkPwd');
      pwdInput.value = '';
      const hasPwd = Boolean(item.has_password || item.password);
      pwdInput.placeholder = hasPwd ? i18n[lang].pwdKeepPlaceholder : '';
      document.getElementById('clearLinkPwd').checked = false;
      toggleClearPwd();
      const clearRow = document.getElementById('clearPwdRow');
      clearRow.classList.toggle('hidden', !hasPwd);
      clearRow.classList.toggle('flex', hasPwd);
      document.getElementById('ttlHours').value = '';
      document.getElementById('clearLinkTtl').checked = false;
      toggleClearTtl();
      const ttlRow = document.getElementById('ttlStatusRow');
      const hasTtl = Boolean(item.expires_at);
      ttlRow.classList.toggle('hidden', !hasTtl);
      ttlRow.classList.toggle('flex', hasTtl);
      if (hasTtl) {
        const t = i18n[lang];
        const nowSec = Math.floor(Date.now() / 1000);
        const statusLabel = nowSec > item.expires_at ? t.ttlExpired : t.ttlLeft + formatRemaining(item.expires_at, t);
        document.getElementById('ttlCurrentText').textContent = statusLabel + ' (' + formatDateTime(item.expires_at) + ')';
      }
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
      const clear_password = document.getElementById('clearLinkPwd').checked;
      const ttl_hours = document.getElementById('ttlHours').value.trim();
      const clear_ttl = document.getElementById('clearLinkTtl').checked;
      const geo_rules = document.getElementById('geoRules').value.trim();

      if (!target_url) return alert(t.invalidUrl);

      try {
        if (editSlug) {
          await api('/api/links/' + encodeURIComponent(editSlug), {
            method: 'PUT',
            body: JSON.stringify({ target_url, remark, password, clear_password, ttl_hours, clear_ttl, geo_rules })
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
      try {
        await api('/api/links/' + encodeURIComponent(slug), { method: 'DELETE' });
        selectedSlugs.delete(slug);
        updateBatchBtn();
        loadLinks();
      } catch (e) {
        alert(e.message);
      }
    }

    async function batchDelete() {
      if (!selectedSlugs.size) return;
      if (!confirm(i18n[lang].confirmBatchDel)) return;
      try {
        await api('/api/links/batch-delete', {
          method: 'POST',
          body: JSON.stringify({ slugs: Array.from(selectedSlugs) })
        });
        selectedSlugs.clear();
        updateBatchBtn();
        loadLinks();
      } catch (e) {
        alert(e.message);
      }
    }

    let toastTimer;
    function showToast(msg) {
      const el = document.getElementById('copyToast');
      el.textContent = msg;
      el.classList.remove('hidden');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => el.classList.add('hidden'), 2000);
    }

    async function copyUrl(slug) {
      const url = location.origin + '/' + slug;
      try {
        await navigator.clipboard.writeText(url);
        showToast(i18n[lang].copied + url);
      } catch {
        prompt(i18n[lang].copied, url);
      }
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

    function closeModal() {
      const modal = document.getElementById('modalOverlay');
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }

    async function exportBackup() {
      try {
        const data = await api('/api/backup', { method: 'POST' });
        const blob = new Blob([JSON.stringify(data.snapshot, null, 2)], { type: 'application/json' });
        const blobUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = 'shelf-links-backup-' + Date.now() + '.json';
        a.click();
        setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
      } catch (e) {
        alert(e.message);
      }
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
        alert(i18n[lang].importSuccess + (res.imported ?? 0) + i18n[lang].importSkipped + (res.skipped ?? 0));
        loadLinks();
      } catch (e) {
        alert(i18n[lang].importFailed + e.message);
        // Refresh anyway so any links that did land before the failure show up
        loadLinks();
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
    // Back to top button: show after scrolling down, smooth-scroll to top on click
    const backToTopBtn = document.getElementById('backToTop');
    const toggleBackToTop = () => backToTopBtn.classList.toggle('visible', window.scrollY > 300);
    window.addEventListener('scroll', toggleBackToTop, { passive: true });
    backToTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    toggleBackToTop();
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
