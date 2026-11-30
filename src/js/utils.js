/* ==== utils.js：通用工具与图标 ==== */
window.MEVPS = window.MEVPS || {};

MEVPS.$ = (sel, root) => (root || document).querySelector(sel);
MEVPS.$$ = (sel, root) => [...(root || document).querySelectorAll(sel)];

MEVPS.esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

MEVPS.fmtMoney = (n) => '¥' + Number(n || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

MEVPS.fmtTime = (s) => (s ? String(s).slice(0, 16) : '-');

/* 布局断点：抽屉导航（<= 960px）与手机布局（<= 768px） */
MEVPS.isDrawer = () => window.matchMedia('(max-width: 960px)').matches;
MEVPS.isMobile = () => window.matchMedia('(max-width: 768px)').matches;

/* 配置列两行渲染：
 *   第一行 = CPU核心数 / 内存总量 / 根分区容量（空值用 -）
 *   第二行 = 操作系统（灰色小字，跟列表其他辅助信息一致）
 * spec 由执行器拼成 "cpu / mem / disk / os"，其中 cpu/mem/disk 是不含空白的
 * 短 token（或空），os 是自由文本、可能含 "/"（如 "Debian GNU/Linux 12"）。
 * ⚠️ 不能用 split(' / ')：某一项为空时，分隔符之间只剩空格（"5C /  / 634G"），
 * 切出来的段数就不对了。所以用正则宽松匹配分隔符两侧空白，空白形式怎么变都能拆对。 */
MEVPS.specCell = (spec) => {
  const s = String(spec ?? '').trim();
  if (!s) return '-';
  const m = /^(\S*)\s*\/\s*(\S*)\s*\/\s*(\S*)\s*\/\s*([\s\S]*)$/.exec(s);
  if (!m) return MEVPS.esc(s); // 旧格式 / 自由文本：原样单行
  const head = [m[1], m[2], m[3]].map((x) => MEVPS.esc(x || '-')).join(' / ');
  const os = m[4].trim();
  return head + (os ? `<div class="muted" style="font-size:12px">${MEVPS.esc(os)}</div>` : '');
};

/* IP 地址列三行渲染：
 *   第一行 = IP；与填写的「主机 / IP」不同时补上域名，形如 1.2.3.4:2222 (vps.example.com)
 *   第二行 = 归属地中文（灰色小字）
 *   第三行 = 归属地英文（灰色小字，原样式，不带图标）
 * ip 由执行器从 DNS 解析；旧记录没同步过就没有 ip，回退直接显示填写的主机。 */
MEVPS.hostCell = (v) => {
  const host = String(v.ssh_host || '');
  const ip = String(v.ip || '').trim();
  const port = Number(v.ssh_port);
  const portTxt = port && port !== 22 ? ':' + port : '';
  const shown = ip || host;
  const line1 = ip && ip !== host ? shown + portTxt + ` (${host})` : shown + portTxt;
  const geoEn = String(v.geo_en || '') || [v.country, v.city].filter(Boolean).join(' · ');
  const geoZh = String(v.geo_zh || '');
  return (
    `<code>${MEVPS.esc(line1)}</code>` +
    (geoZh ? `<div class="muted" style="font-size:12px">${MEVPS.esc(geoZh)}</div>` : '') +
    (geoEn ? `<div class="muted" style="font-size:12px">${MEVPS.esc(geoEn)}</div>` : '')
  );
};

MEVPS.debounce = (fn, ms = 300) => {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
};

/* 内联 SVG 图标（stroke 风格，与面板统一） */
MEVPS.ICONS = {
  dashboard: '<path d="M3 13h8V3H3zM13 21h8V11h-8zM3 21h8v-6H3zM13 8h8V3h-8z"/>',
  server: '<rect x="2" y="3" width="20" height="7" rx="2"/><rect x="2" y="14" width="20" height="7" rx="2"/><circle cx="6.5" cy="6.5" r=".8" fill="currentColor"/><circle cx="6.5" cy="17.5" r=".8" fill="currentColor"/><path d="M10 6.5h8M10 17.5h8"/>',
  log: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="16" y2="17"/>',
  setting: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
  search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
  refresh: '<polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>',
  edit: '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4z"/>',
  trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  play: '<polygon points="5 3 19 12 5 21 5 3"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
  money: '<line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
  activity: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
  user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  check: '<polyline points="20 6 9 17 4 12"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
  x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
  info: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
  key: '<path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/>',
};

MEVPS.icon = (name, size = 16, stroke = 2) =>
  `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round">${MEVPS.ICONS[name] || ''}</svg>`;
