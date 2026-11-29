// Shelf dashboard — plain JS, no framework, no build step.
// Bilingual UI (zh / en), toggle in the header, choice saved locally.
const $ = (s) => document.querySelector(s);
let token = localStorage.getItem('shelf_token') || '';
let sites = [];
let editingSlug = null; // set while the form edits an existing site
let sortMode = localStorage.getItem('shelf_sort') || 'new';
let lang = localStorage.getItem('shelf_lang') || 'zh';

const I18N = {
  zh: {
    title: 'Shelf — 我的网站架子',
    searchPh: '搜索网站…  (Ctrl+K)',
    add: '+ 添加', export: '导出', import: '导入',
    save: '保存', saveEdit: '保存修改', cancel: '取消',
    edit: '编辑', del: '删',
    titlePh: '名字（比如：Tuta 邮箱）',
    urlPh: '网址（https://…）',
    slugPh: '短码（可空，自动生成）',
    sortNew: '最新在前', sortOld: '最旧在前', sortName: '名称 A–Z',
    empty: '这里空空的，先加一个网站吧。',
    sites: (n) => `${n} 个网站`,
    found: (n) => `，找到 ${n} 个`,
    copied: '短链接已复制', deleted: '已删除', delFail: '删除失败',
    saveFail: '保存失败', exportFail: '导出失败', importFail: '导入失败',
    importOk: (n) => `导入了 ${n} 条`,
    badJson: '不是有效的 JSON',
    saved: (slug) => `已保存：/${slug}`,
    edited: '已修改',
    delConfirm: (slug) => `删掉「${slug}」？`,
    loginSub: '输入管理口令（SHELF_TOKEN）',
    loginPh: '口令', loginBtn: '进入',
  },
  en: {
    title: 'Shelf — My Site Shelf',
    searchPh: 'Search sites…  (Ctrl+K)',
    add: '+ Add', export: 'Export', import: 'Import',
    save: 'Save', saveEdit: 'Save changes', cancel: 'Cancel',
    edit: 'Edit', del: 'Delete',
    titlePh: 'Name (e.g. Tuta Mail)',
    urlPh: 'URL (https://…)',
    slugPh: 'Short code (optional, auto-generated)',
    sortNew: 'Newest first', sortOld: 'Oldest first', sortName: 'Name A–Z',
    empty: 'Nothing here yet — add your first site.',
    sites: (n) => `${n} site${n === 1 ? '' : 's'}`,
    found: (n) => `, ${n} found`,
    copied: 'Short link copied', deleted: 'Deleted', delFail: 'Delete failed',
    saveFail: 'Save failed', exportFail: 'Export failed', importFail: 'Import failed',
    importOk: (n) => `Imported ${n} item${n === 1 ? '' : 's'}`,
    badJson: 'Not valid JSON',
    saved: (slug) => `Saved: /${slug}`,
    edited: 'Updated',
    delConfirm: (slug) => `Delete "${slug}"?`,
    loginSub: 'Enter the admin passphrase (SHELF_TOKEN)',
    loginPh: 'Passphrase', loginBtn: 'Enter',
  },
};

function t(key, ...args) {
  const v = I18N[lang][key];
  return typeof v === 'function' ? v(...args) : v;
}

function applyLang() {
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  document.title = t('title');
  $('#q').placeholder = t('searchPh');
  $('#addBtn').textContent = t('add');
  $('#exportBtn').textContent = t('export');
  $('#importBtn').textContent = t('import');
  $('#langBtn').textContent = lang === 'zh' ? 'EN' : '中文';
  $('#saveBtn').textContent = editingSlug ? t('saveEdit') : t('save');
  $('#addCancel').textContent = t('cancel');
  $('#fTitle').placeholder = t('titlePh');
  $('#fUrl').placeholder = t('urlPh');
  $('#fSlug').placeholder = t('slugPh');
  const opts = $('#sort').options;
  opts[0].text = t('sortNew');
  opts[1].text = t('sortOld');
  opts[2].text = t('sortName');
  $('#loginSub').textContent = t('loginSub');
  $('#tokenInput').placeholder = t('loginPh');
  $('#loginBtn').textContent = t('loginBtn');
  render();
}

function esc(s) { return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function hostOf(u) { try { return new URL(u).hostname; } catch { return ''; } }
function dateOf(ts) { return new Date(ts).toISOString().slice(0, 10); }
function toast(msg) { const el = $('#toast'); el.textContent = msg; el.classList.add('show'); setTimeout(() => el.classList.remove('show'), 2200); }
function headers() { return { 'content-type': 'application/json', 'authorization': 'Bearer ' + token }; }

async function load() {
  const r = await fetch('/api/sites', { headers: headers() });
  if (r.status === 401) {
    $('#login').classList.add('open');
    $('main').style.display = 'none';
    $('header').style.display = 'none';
    return;
  }
  $('#login').classList.remove('open');
  $('main').style.display = '';
  $('header').style.display = '';
  const d = await r.json();
  sites = d.sites || [];
  render();
}

function sorted(list) {
  const a = [...list];
  if (sortMode === 'old') a.sort((x, y) => x.created_at - y.created_at);
  else if (sortMode === 'name') a.sort((x, y) => x.title.localeCompare(y.title, lang === 'zh' ? 'zh' : 'en'));
  else a.sort((x, y) => y.created_at - x.created_at);
  return a;
}

function render() {
  const q = $('#q').value.trim().toLowerCase();
  const found = sites.filter((s) => !q || s.title.toLowerCase().includes(q) || s.url.toLowerCase().includes(q) || s.slug.includes(q));
  const list = sorted(found);
  $('#count').textContent = t('sites', sites.length) + (q ? t('found', list.length) : '');
  const g = $('#grid');
  if (!list.length) { g.innerHTML = '<div class="empty">' + esc(t('empty')) + '</div>'; return; }
  g.innerHTML = list.map((s) => {
    const host = hostOf(s.url);
    const short = location.origin + '/' + s.slug;
    return `<div class="card">
      <div class="favwrap">
        <img class="fav" src="https://icons.duckduckgo.com/ip3/${esc(host)}.ico" alt="" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">
        <div class="fav-fallback" style="display:none">${esc((s.title || '?')[0].toUpperCase())}</div>
      </div>
      <div class="body">
        <div class="title"><a href="${esc(s.url)}" target="_blank" rel="noopener" style="color:inherit; text-decoration:none;">${esc(s.title)}</a></div>
        <div class="slug" data-copy="${esc(short)}" title="${lang === 'zh' ? '点击复制短链接' : 'Click to copy short link'}">${esc(short.replace(/^https?:\/\//, ''))}</div>
        <div class="meta">${esc(host)} · ${dateOf(s.created_at)}</div>
      </div>
      <div class="ops">
        <button data-edit="${esc(s.slug)}">${esc(t('edit'))}</button>
        <button data-del="${esc(s.slug)}">${esc(t('del'))}</button>
      </div>
    </div>`;
  }).join('');
  g.querySelectorAll('[data-copy]').forEach((el) => el.onclick = () => { navigator.clipboard.writeText(el.dataset.copy); toast(t('copied')); });
  g.querySelectorAll('[data-edit]').forEach((el) => el.onclick = () => startEdit(el.dataset.edit));
  g.querySelectorAll('[data-del]').forEach((el) => el.onclick = async () => {
    if (!confirm(t('delConfirm', el.dataset.del))) return;
    const r = await fetch('/api/sites/' + encodeURIComponent(el.dataset.del), { method: 'DELETE', headers: headers() });
    if (r.ok) { toast(t('deleted')); load(); } else toast(t('delFail'));
  });
}

function openForm() { $('#addForm').classList.add('open'); }
function closeForm() {
  $('#addForm').classList.remove('open');
  $('#addForm').reset();
  editingSlug = null;
  $('#fSlug').disabled = false;
  $('#saveBtn').textContent = t('save');
}

function startEdit(slug) {
  const s = sites.find((x) => x.slug === slug);
  if (!s) return;
  editingSlug = slug;
  $('#fTitle').value = s.title;
  $('#fUrl').value = s.url;
  $('#fSlug').value = s.slug;
  $('#fSlug').disabled = true; // 短码改了旧链接就断了，编辑时不让改
  $('#saveBtn').textContent = t('saveEdit');
  openForm();
  $('#fTitle').focus();
}

$('#q').addEventListener('input', render);
$('#sort').value = sortMode;
$('#sort').addEventListener('change', (e) => {
  sortMode = e.target.value;
  localStorage.setItem('shelf_sort', sortMode);
  render();
});
$('#langBtn').onclick = () => {
  lang = lang === 'zh' ? 'en' : 'zh';
  localStorage.setItem('shelf_lang', lang);
  applyLang();
};
$('#addBtn').onclick = () => { closeForm(); openForm(); $('#fTitle').focus(); };
$('#addCancel').onclick = closeForm;
$('#addForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const body = { title: $('#fTitle').value.trim(), url: $('#fUrl').value.trim() };
  body.slug = editingSlug || $('#fSlug').value.trim() || undefined;
  const r = await fetch('/api/sites', { method: 'POST', headers: headers(), body: JSON.stringify(body) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) { toast(t('saveFail')); return; }
  toast(editingSlug ? t('edited') : t('saved', d.slug));
  closeForm();
  load();
});
$('#exportBtn').onclick = async () => {
  const r = await fetch('/api/export', { headers: headers() });
  if (!r.ok) { toast(t('exportFail')); return; }
  const blob = await r.blob();
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'shelf-export.json';
  a.click();
  URL.revokeObjectURL(a.href);
};
$('#importBtn').onclick = () => $('#importFile').click();
$('#importFile').addEventListener('change', async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  let body;
  try { body = JSON.parse(await f.text()); } catch { toast(t('badJson')); return; }
  const r = await fetch('/api/import', { method: 'POST', headers: headers(), body: JSON.stringify(body) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) { toast(t('importFail')); return; }
  toast(t('importOk', d.imported));
  e.target.value = '';
  load();
});
$('#loginBtn').onclick = () => {
  token = $('#tokenInput').value.trim();
  if (!token) return;
  localStorage.setItem('shelf_token', token);
  load();
};
$('#tokenInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('#loginBtn').click(); });
$('#themeBtn').onclick = () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  localStorage.setItem('shelf_theme', next);
};
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); $('#q').focus(); }
  if (e.key === 'Escape') { closeForm(); $('#q').blur(); }
});
document.documentElement.dataset.theme = localStorage.getItem('shelf_theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
applyLang();
load();
