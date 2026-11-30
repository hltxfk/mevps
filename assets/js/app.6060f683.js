/* ==== js/utils.js ==== */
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

;
/* ==== js/api.js ==== */
/* ==== api.js：请求封装（Bearer Token） ==== */
(function () {
  const TOKEN_KEY = 'mevps_token';
  const USER_KEY = 'mevps_user';

  MEVPS.getToken = () => localStorage.getItem(TOKEN_KEY);
  MEVPS.setToken = (t, user) => {
    localStorage.setItem(TOKEN_KEY, t);
    if (user) localStorage.setItem(USER_KEY, user);
  };
  MEVPS.clearToken = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  };
  MEVPS.savedUser = () => localStorage.getItem(USER_KEY) || '';

  MEVPS.api = async function (path, opts = {}) {
    let url = '/api' + path;
    if (opts.params) {
      const qs = new URLSearchParams();
      Object.entries(opts.params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') qs.set(k, v);
      });
      const s = qs.toString();
      if (s) url += (url.includes('?') ? '&' : '?') + s;
    }
    const headers = { 'Content-Type': 'application/json' };
    const token = MEVPS.getToken();
    if (token) headers['Authorization'] = 'Bearer ' + token;

    let res;
    try {
      res = await fetch(url, { method: opts.method || 'GET', headers, body: opts.body ? JSON.stringify(opts.body) : undefined });
    } catch {
      throw new Error('网络异常，请稍后重试');
    }
    let payload = null;
    try {
      payload = await res.json();
    } catch (e) {
      /* ignore */
    }
    if (res.status === 401) {
      MEVPS.clearToken();
      window.dispatchEvent(new Event('mevps:unauthorized'));
      throw new Error((payload && payload.error) || '登录已过期，请重新登录');
    }
    if (!payload || !payload.ok) throw new Error((payload && payload.error) || '请求失败 (' + res.status + ')');
    return payload.data;
  };
})();

;
/* ==== js/ui.js ==== */
/* ==== ui.js：Toast / Modal / 分页 组件 ==== */
(function () {
  /* ---- Toast ---- */
  MEVPS.toast = function (msg, type = 'info', duration = 2600) {
    const icons = { success: 'check', error: 'x', info: 'info' };
    const el = document.createElement('div');
    el.className = 'toast ' + type;
    el.innerHTML = `${MEVPS.icon(icons[type] || 'info', 16)}<span>${MEVPS.esc(msg)}</span>`;
    document.getElementById('toast-root').appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity .25s';
      setTimeout(() => el.remove(), 260);
    }, duration);
  };

  /* ---- Modal ---- */
  /* windowed: true 时启用窗口化能力——标题栏最小化/最大化按钮（× 左侧）、
   * 拖拽标题栏移动位置、右下角拖角缩放；最小化后收起到浏览器右下角浮标。*/
  MEVPS.modal = function ({ title, content, okText = '确 定', cancelText = '取 消', onOk, onClose, hideFooter = false, width, height, windowed = false }) {
    const root = document.getElementById('modal-root');
    // 手机上不做窗口化（拖拽/缩放/最小化），终端弹窗由 CSS 直接全屏展示
    const compact = MEVPS.isMobile();
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    const sizeStyle = [width ? `width:${width}px` : '', height ? `height:${height}px` : ''].filter(Boolean).join(';');
    overlay.innerHTML = `
      <div class="modal${windowed ? ' modal-windowed' : ''}" ${sizeStyle ? `style="${sizeStyle}"` : ''}>
        <div class="modal-header">
          <span class="modal-title">${MEVPS.esc(title)}</span>
          <div class="modal-actions">
            ${windowed && !compact ? `<button class="modal-winbtn" data-win="min" title="最小化（收起到右下角）">—</button>
              <button class="modal-winbtn" data-win="max" title="最大化 / 还原">▢</button>` : ''}
            <button class="modal-close" data-act="close" title="关闭">×</button>
          </div>
        </div>
        <div class="modal-body">${content}</div>
        ${hideFooter ? '' : `<div class="modal-footer"><button class="btn" data-act="close">${cancelText}</button><button class="btn btn-primary" data-act="ok">${okText}</button></div>`}
      </div>`;
    root.appendChild(overlay);

    const modalEl = overlay.querySelector('.modal');
    let minChip = null;

    const close = () => {
      if (onClose) onClose();
      overlay.remove();
      if (minChip) { minChip.remove(); minChip = null; }
    };

    /* 最小化：隐藏弹窗，在浏览器右下角放一个可点击还原的浮标 */
    const setMinimized = (on) => {
      overlay.classList.toggle('minimized', on);
      if (on && !minChip) {
        minChip = document.createElement('button');
        minChip.type = 'button';
        minChip.className = 'modal-min-chip';
        minChip.innerHTML = `<span class="dot"></span><span>${MEVPS.esc(title)}</span>`;
        minChip.title = '点击还原窗口';
        minChip.addEventListener('click', () => setMinimized(false));
        document.body.appendChild(minChip);
      } else if (!on && minChip) {
        minChip.remove();
        minChip = null;
      }
    };

    /* 最大化 / 还原 二态切换 */
    const setMaximized = (on) => {
      modalEl.classList.toggle('maximized', on);
      const btn = overlay.querySelector('[data-win="max"]');
      if (btn) {
        btn.textContent = on ? '❐' : '▢';
        btn.title = on ? '还原' : '最大化 / 还原';
      }
    };

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) close();
      const win = e.target.closest('[data-win]');
      if (win) {
        e.stopPropagation();
        if (win.dataset.win === 'min') setMinimized(true);
        else setMaximized(!modalEl.classList.contains('maximized'));
        return;
      }
      const act = e.target.closest('[data-act]');
      if (!act) return;
      if (act.dataset.act === 'close') close();
      if (act.dataset.act === 'ok' && onOk) {
        const keep = onOk(overlay, close);
        if (keep !== false) close();
      }
    });

    if (windowed && !compact) enableWindowOps(modalEl);
    return { close, overlay };
  };

  /* ---- 窗口化弹窗：拖拽标题栏移动 + 右下角拖角缩放 ---- */
  function enableWindowOps(modalEl) {
    const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
    /* 首次拖动/缩放时从居中布局转为固定定位，之后用 left/top 控制 */
    const toPositioned = () => {
      if (modalEl.classList.contains('positioned')) return;
      const r = modalEl.getBoundingClientRect();
      modalEl.classList.add('positioned');
      modalEl.style.left = r.left + 'px';
      modalEl.style.top = r.top + 'px';
      modalEl.style.width = r.width + 'px';
      modalEl.style.height = r.height + 'px';
    };

    const header = modalEl.querySelector('.modal-header');
    header.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || e.target.closest('button')) return; // 按钮区不触发拖拽
      if (modalEl.classList.contains('maximized')) return; // 最大化时不拖动（先点还原）
      e.preventDefault();
      toPositioned();
      const r = modalEl.getBoundingClientRect();
      const ox = e.clientX - r.left, oy = e.clientY - r.top;
      const move = (ev) => {
        // 约束在视口内（允许拖出一部分，但始终留出可抓回的边）
        modalEl.style.left = clamp(ev.clientX - ox, 120 - r.width, window.innerWidth - 120) + 'px';
        modalEl.style.top = clamp(ev.clientY - oy, 0, window.innerHeight - 48) + 'px';
      };
      const up = () => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
      };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
    });

    const handle = document.createElement('div');
    handle.className = 'modal-resize';
    handle.title = '拖拽缩放窗口';
    modalEl.appendChild(handle);
    handle.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      if (modalEl.classList.contains('maximized')) return; // 最大化时不缩放
      e.preventDefault();
      e.stopPropagation();
      toPositioned();
      const r = modalEl.getBoundingClientRect();
      const sx = e.clientX, sy = e.clientY;
      const move = (ev) => {
        modalEl.style.width = clamp(r.width + ev.clientX - sx, 360, window.innerWidth - 16) + 'px';
        modalEl.style.height = clamp(r.height + ev.clientY - sy, 260, window.innerHeight - 16) + 'px';
      };
      const up = () => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
      };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
    });
  }

  /* ---- 确认框 ---- */
  MEVPS.confirm = function (message, title = '提示') {
    return new Promise((resolve) => {
      let settled = false;
      const done = (v) => {
        if (settled) return;
        settled = true;
        resolve(v);
      };
      MEVPS.modal({
        title,
        content: `<p style="line-height:1.8;color:#666">${message}</p>`,
        okText: '确 定',
        onOk: () => {
          done(true);
        },
      }).overlay.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal-overlay') || e.target.closest('[data-act="close"]')) done(false);
      });
    });
  };

  /* ---- 表格多选：同步表头全选框状态 ---- */
  MEVPS.syncCheckAll = function (headBox, tbody, selected) {
    if (!headBox || !tbody) return;
    const boxes = MEVPS.$$('.row-check', tbody);
    const checkedCount = boxes.filter((b) => selected.has(Number(b.dataset.id))).length;
    headBox.checked = boxes.length > 0 && checkedCount === boxes.length;
    headBox.indeterminate = checkedCount > 0 && checkedCount < boxes.length;
  };

  /* ---- 分页 ---- */
  MEVPS.pager = function (el, { page, pageSize, total, onChange }) {
    if (!el) return; // 分页容器已被切走/重渲染（异步返回后视图已切换），安全退出
    const pages = Math.max(1, Math.ceil(total / pageSize));
    const nums = [];
    const add = (p) => nums.push(`<button class="page-btn ${p === page ? 'active' : ''}" data-page="${p}">${p}</button>`);
    if (pages <= 7) {
      for (let i = 1; i <= pages; i++) add(i);
    } else {
      add(1);
      if (page > 3) nums.push('<span class="muted">…</span>');
      for (let i = Math.max(2, page - 1); i <= Math.min(pages - 1, page + 1); i++) add(i);
      if (page < pages - 2) nums.push('<span class="muted">…</span>');
      add(pages);
    }
    el.innerHTML = `
      <span class="total">共 ${total} 条</span>
      <button class="page-btn" data-page="${page - 1}" ${page <= 1 ? 'disabled' : ''}>‹</button>
      ${nums.join('')}
      <button class="page-btn" data-page="${page + 1}" ${page >= pages ? 'disabled' : ''}>›</button>`;
    el.onclick = (e) => {
      const btn = e.target.closest('.page-btn[data-page]');
      if (!btn || btn.disabled) return;
      const p = Number(btn.dataset.page);
      if (p >= 1 && p <= pages && p !== page) onChange(p);
    };
  };
})();

;
/* ==== js/charts.js ==== */
/* ==== charts.js：纯 SVG 图表（无第三方依赖，随容器宽度自适应） ==== */
(function () {
  /* 图表尺寸取容器实际宽度（移动端不再整体缩放导致字变小）；
   * 视口变化时防抖重绘，脱离 DOM 的容器自动从注册表清除 */
  const redraws = new Map();
  const register = (el, draw) => {
    redraws.set(el, draw);
    draw();
  };
  window.addEventListener(
    'resize',
    MEVPS.debounce(() => {
      redraws.forEach((draw, el) => {
        if (el.isConnected) draw();
        else redraws.delete(el);
      });
    }, 200)
  );

  /**
   * 面积折线图（成本趋势）
   * data: [{ date: 'MM-DD', cost: number }]
   */
  MEVPS.chartTrend = function (el, data, { color = '#646cff', valueKey = 'cost', prefix = '\u00a5' } = {}) {
    if (!el) return; // 容器已被切走/重渲染，安全退出
    if (!data || !data.length) {
      el.innerHTML = '<div class="empty">暂无数据</div>';
      redraws.delete(el);
      return;
    }
    register(el, () => drawTrend(el, data, { color, valueKey, prefix }));
  };

  function drawTrend(el, data, { color, valueKey, prefix }) {
    const W = Math.max(320, Math.round(el.clientWidth || 640));
    const H = W < 520 ? 210 : 240;
    const pad = { l: 48, r: 16, t: 16, b: 30 };
    const iw = W - pad.l - pad.r;
    const ih = H - pad.t - pad.b;
    const max = Math.max(...data.map((d) => d[valueKey]), 1) * 1.2;
    const x = (i) => pad.l + (iw * i) / Math.max(1, data.length - 1);
    const y = (v) => pad.t + ih - (ih * v) / max;

    const pts = data.map((d, i) => [x(i), y(d[valueKey])]);
    const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    const area = `${line} L ${x(data.length - 1).toFixed(1)} ${pad.t + ih} L ${pad.l} ${pad.t + ih} Z`;

    const gridLines = [0, 0.25, 0.5, 0.75, 1]
      .map((r) => {
        const gy = pad.t + ih - ih * r;
        // 用图例同款 prefix，保留 1 位小数，避免小数值取整后标签重复（如 2/2/1/1/0）
        const val = Math.round(max * r * 10) / 10;
        const label = prefix + (Number.isInteger(val) ? val : val.toFixed(1));
        return `<line x1="${pad.l}" y1="${gy}" x2="${W - pad.r}" y2="${gy}" stroke="#efeff2" stroke-width="1"/>
                <text x="${pad.l - 8}" y="${gy + 4}" text-anchor="end" font-size="11" fill="#bbb">${label}</text>`;
      })
      .join('');

    const xLabels = data
      .map((d, i) => `<text x="${x(i)}" y="${H - 8}" text-anchor="middle" font-size="11" fill="#bbb">${d.date}</text>`)
      .join('');

    const dots = pts
      .map((p, i) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.5" fill="#fff" stroke="${color}" stroke-width="2"><title>${data[i].date}：${prefix}${data[i][valueKey]}</title></circle>`)
      .join('');

    el.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block">
        <defs>
          <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="${color}" stop-opacity="0.28"/>
            <stop offset="1" stop-color="${color}" stop-opacity="0.02"/>
          </linearGradient>
        </defs>
        ${gridLines}
        <path d="${area}" fill="url(#trendFill)"/>
        <path d="${line}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
        ${dots}
        ${xLabels}
      </svg>`;
  }

  /**
   * 环形图（状态分布）
   * data: [{ label, count, color }]
   */
  MEVPS.chartDonut = function (el, data) {
    if (!el) return; // 容器已被切走/重渲染，安全退出
    const total = data.reduce((s, d) => s + d.count, 0);
    if (!total) {
      el.innerHTML = '<div class="empty">暂无数据</div>';
      return;
    }
    const size = 160;
    const r = 60;
    const C = 2 * Math.PI * r;
    let offset = 0;
    const segs = data
      .filter((d) => d.count > 0)
      .map((d) => {
        const len = (C * d.count) / total;
        const seg = `<circle cx="80" cy="80" r="${r}" fill="none" stroke="${d.color}" stroke-width="18"
            stroke-dasharray="${len.toFixed(2)} ${(C - len).toFixed(2)}"
            stroke-dashoffset="${(-offset).toFixed(2)}"><title>${d.label}：${d.count}</title></circle>`;
        offset += len;
        return seg;
      })
      .join('');

    const legend = data
      .map(
        (d) => `<div class="legend-item"><span class="legend-dot" style="background:${d.color}"></span>${MEVPS.esc(d.label)}<b>${d.count}</b></div>`
      )
      .join('');

    el.innerHTML = `
      <div class="donut-flex">
        <svg viewBox="0 0 160 160" width="${size}" height="${size}" style="flex-shrink:0;transform:rotate(-90deg)">
          <circle cx="80" cy="80" r="${r}" fill="none" stroke="#f0f1f5" stroke-width="18"/>
          ${segs}
          <text x="80" y="76" text-anchor="middle" font-size="26" font-weight="700" fill="#262626" style="transform:rotate(90deg);transform-origin:80px 80px">${total}</text>
          <text x="80" y="98" text-anchor="middle" font-size="11" fill="#999" style="transform:rotate(90deg);transform-origin:80px 80px">VPS 总数</text>
        </svg>
        <div class="donut-legend">${legend}</div>
      </div>`;
  };
})();

;
/* ==== js/views/dashboard.js ==== */
/* ==== views/dashboard.js：数据仪表盘 ==== */
window.Views = window.Views || {};

Views.dashboard = {
  label: '数据仪表盘',
  icon: 'dashboard',
  async render(container) {
    container.innerHTML = `
      <div class="stat-grid" id="stat-cards">
        ${['green', 'blue', 'orange', 'purple'].map((c) => `<div class="stat-card"><div class="stat-icon ${c}">${MEVPS.icon('activity', 24)}</div><div class="stat-info"><div class="stat-label">加载中…</div><div class="stat-value">-</div></div></div>`).join('')}
      </div>
      <div class="charts-grid">
        <div class="card">
          <div class="card-header">近 7 天新增 VPS<span class="muted" style="font-size:12px;color:#999;font-weight:400">每日新增记录</span></div>
          <div class="card-body"><div class="chart-wrap" id="chart-trend"></div></div>
        </div>
        <div class="card">
          <div class="card-header">同步状态分布</div>
          <div class="card-body" id="chart-donut"></div>
        </div>
      </div>
      <div class="bottom-grid">
        <div class="card">
          <div class="card-header">最近操作</div>
          <div class="card-body"><div class="log-list" id="recent-logs"></div></div>
        </div>
        <div class="card">
          <div class="card-header">系统信息</div>
          <div class="card-body"><div class="info-list" id="sys-info"></div></div>
        </div>
      </div>`;

    // 捕获本次渲染的节点引用。await 期间若视图被切换 / 重渲染（打开或刷新后马上点
    // 侧边栏、会话过期重登等），这些节点会随 innerHTML 重写而脱离 DOM；
    // 之后必须先确认 isConnected 再写入，否则 querySelector 返回 null，
    // "null.innerHTML" 会把 TypeError 抛回 route() 并把错误文本渲染进页面。
    const els = {
      statCards: container.querySelector('#stat-cards'),
      chartTrend: container.querySelector('#chart-trend'),
      chartDonut: container.querySelector('#chart-donut'),
      recentLogs: container.querySelector('#recent-logs'),
      sysInfo: container.querySelector('#sys-info'),
    };
    const alive = () => !!(els.statCards && els.statCards.isConnected);

    let s;
    try {
      s = await MEVPS.api('/stats');
    } catch (e) {
      MEVPS.toast(e.message, 'error');
      return;
    }
    if (!alive()) return; // 视图已被替换，丢弃本次过期结果

    const cards = [
      { label: 'VPS 总数', value: s.total, sub: '全部在册服务器', icon: 'server', cls: 'green' },
      { label: '在线', value: s.online, sub: '连接检测可达', icon: 'play', cls: 'blue' },
      { label: '离线 / 未检测', value: s.offline + s.unknown, sub: `离线 ${s.offline} · 未检测 ${s.unknown}`, icon: 'stop', cls: 'orange' },
      { label: '已同步', value: (s.dist || []).filter((d) => d.status === 'ok').reduce((a, b) => a + b.count, 0), sub: '配置 / 归属地已回填', icon: 'check', cls: 'purple' },
    ];
    els.statCards.innerHTML = cards
      .map(
        (c) => `<div class="stat-card">
          <div class="stat-icon ${c.cls}">${MEVPS.icon(c.icon, 24)}</div>
          <div class="stat-info">
            <div class="stat-label">${c.label}</div>
            <div class="stat-value">${c.value}</div>
            <div class="stat-sub">${c.sub}</div>
          </div>
        </div>`
      )
      .join('');

    MEVPS.chartTrend(els.chartTrend, s.trend, { valueKey: 'count', prefix: '' });

    const colorMap = { ok: '#52c41a', running: '#646cff', pending: '#faad14', error: '#f5222d', idle: '#999999' };
    const nameMap = { ok: '已同步', running: '同步中', pending: '待同步', error: '同步失败', idle: '未同步' };
    MEVPS.chartDonut(
      els.chartDonut,
      (s.dist || []).map((d) => ({ label: nameMap[d.status] || d.status, count: d.count, color: colorMap[d.status] || '#646cff' }))
    );

    const tagMap = { 登录: 'tag-success', 新增: 'tag-info', 修改: 'tag-warning', 删除: 'tag-error', 登出: 'tag-default', 初始化: 'tag-default', 启动: 'tag-success', 停止: 'tag-default', 重启: 'tag-warning', 设置: 'tag-info', 同步: 'tag-info' };
    els.recentLogs.innerHTML =
      (s.recentLogs || []).map((l) => `
        <div class="log-item">
          <span class="tag ${tagMap[l.action] || 'tag-default'} log-action">${MEVPS.esc(l.action)}</span>
          <span class="log-detail">${MEVPS.esc(l.detail)}</span>
          <span class="log-time">${MEVPS.fmtTime(l.created_at)}</span>
        </div>`).join('') || '<div class="empty">暂无日志</div>';

    const needRows = (s.needSync || [])
      .map((v) => `<div class="info-row"><span class="k">${MEVPS.esc(v.name)}</span><span class="v">${MEVPS.esc(v.sync_status === 'error' ? (v.sync_error || '同步失败') : v.sync_status)}</span></div>`)
      .join('');
    els.sysInfo.innerHTML = `
      <div class="info-row"><span class="k">站点名称</span><span class="v">${MEVPS.esc(s.siteName)}</span></div>
      <div class="info-row"><span class="k">系统版本</span><span class="v">v${MEVPS.esc(s.version)}</span></div>
      <div class="info-row"><span class="k">运行平台</span><span class="v">Cloudflare Workers</span></div>
      <div class="info-row"><span class="k">数据存储</span><span class="v">D1 · 绑定 db</span></div>
      <div class="info-row"><span class="k">静态资源</span><span class="v">边缘直出 · 内容哈希缓存</span></div>
      ${needRows ? `<div style="border-top:1px dashed #efeff2;padding-top:12px;font-size:12px;color:#999">待同步 / 同步失败</div>${needRows}` : ''}`;
  },
};

;
/* ==== js/views/vps.js ==== */
/* ==== views/vps.js：VPS 管理 ==== */
window.Views = window.Views || {};

Views.vps = {
  label: 'VPS管理',
  icon: 'server',
  state: { page: 1, pageSize: 10, keyword: '', status: '', selected: new Set() },

  async render(container) {
    const st = this.state;
    container.innerHTML = `
      <div class="card">
        <div class="card-body">
          <div class="toolbar">
            <div class="input-wrap"><span class="input-icon">${MEVPS.icon('search', 15)}</span>
              <input class="input" id="vps-keyword" placeholder="搜索名称 / IP / 地区" value="${MEVPS.esc(st.keyword)}" style="padding-left:34px" /></div>
            <select class="select" id="vps-status" style="width:150px">
              <option value="">全部同步状态</option>
              <option value="ok">已同步</option>
              <option value="running">同步中</option>
              <option value="pending">待同步</option>
              <option value="error">同步失败</option>
              <option value="idle">未同步</option>
            </select>
            <button class="btn btn-sm" id="vps-refresh">${MEVPS.icon('refresh', 14)} 刷新</button>
            <button class="btn btn-danger btn-sm" id="vps-batch-del" disabled>${MEVPS.icon('trash', 14)} 批量删除</button>
            <div class="spacer"></div>
            <button class="btn btn-primary btn-sm" id="vps-add">${MEVPS.icon('plus', 14)} 新增 VPS</button>
            <button class="btn btn-sm" id="vps-ssh-cfg" title="配置 GitHub Actions 触发凭据">${MEVPS.icon('key', 14)} SSH设置</button>
          </div>
          <div class="table-wrap">
            <table class="table">
              <thead>
                <tr>
                  <th class="col-check"><input type="checkbox" id="vps-check-all" title="全选 / 取消全选" /></th>
                  <th>ID</th><th>名称</th><th>IP 地址</th><th>配置</th>
                  <th>添加时间</th><th>同步状态</th><th style="width:260px">操作</th>
                </tr>
              </thead>
              <tbody id="vps-tbody"><tr><td colspan="8" class="empty">加载中…</td></tr></tbody>
            </table>
          </div>
          <div class="pagination" id="vps-pagination"></div>
        </div>
      </div>`;

    MEVPS.$('#vps-status').value = st.status;
    MEVPS.$('#vps-keyword').addEventListener('input', MEVPS.debounce((e) => {
      st.keyword = e.target.value.trim();
      st.page = 1;
      this.load();
    }, 350));
    MEVPS.$('#vps-status').addEventListener('change', (e) => {
      st.status = e.target.value;
      st.page = 1;
      this.load();
    });
    MEVPS.$('#vps-refresh').addEventListener('click', () => this.load());
    MEVPS.$('#vps-add').addEventListener('click', () => this.openForm());
    MEVPS.$('#vps-ssh-cfg').addEventListener('click', () => this.openActionsCfg());
    const tbodyEl = MEVPS.$('#vps-tbody');
    MEVPS.$('#vps-check-all').addEventListener('change', (e) => {
      MEVPS.$$('.row-check', tbodyEl).forEach((b) => {
        b.checked = e.target.checked;
        const id = Number(b.dataset.id);
        if (e.target.checked) st.selected.add(id);
        else st.selected.delete(id);
      });
      this.updateBatchUI();
    });
    tbodyEl.addEventListener('change', (e) => {
      const b = e.target.closest('.row-check');
      if (!b) return;
      const id = Number(b.dataset.id);
      if (b.checked) st.selected.add(id);
      else st.selected.delete(id);
      this.updateBatchUI();
    });
    MEVPS.$('#vps-batch-del').addEventListener('click', () => this.batchDelete());
    this.load();
  },

  async load() {
    const st = this.state;
    const tbody = MEVPS.$('#vps-tbody');
    if (!tbody) return;
    let res;
    try {
      res = await MEVPS.api('/vps', { params: { page: st.page, pageSize: st.pageSize, keyword: st.keyword, status: st.status } });
    } catch (e) {
      MEVPS.toast(e.message, 'error');
      return;
    }
    const syncTag = {
      ok: '<span class="tag tag-success">已同步</span>',
      running: '<span class="tag tag-warning">同步中</span>',
      pending: '<span class="tag tag-warning">待同步</span>',
      error: '<span class="tag tag-error">失败</span>',
      idle: '<span class="tag tag-default">未同步</span>',
    };
    tbody.innerHTML =
      res.list.map((v) => {
        return `
        <tr>
          <td class="col-check"><input type="checkbox" class="row-check" data-id="${v.id}" ${st.selected.has(v.id) ? 'checked' : ''} /></td>
          <td class="muted" data-label="ID">#${v.id}</td>
          <td data-label="名称"><b>${MEVPS.esc(v.name)}</b>${v.remark ? `<div class="muted" style="font-size:12px">${MEVPS.esc(v.remark)}</div>` : ''}</td>
          <td data-label="IP 地址">${MEVPS.hostCell(v)}</td>
          <td data-label="配置">${MEVPS.specCell(v.spec)}</td>
          <td class="muted nowrap" data-label="添加时间">${MEVPS.esc((v.created_at || '').slice(0, 10))}</td>
          <td data-label="同步状态">${syncTag[v.sync_status] || MEVPS.esc(v.sync_status)}${v.sync_error ? `<div class="muted" style="font-size:11px">${MEVPS.esc(v.sync_error)}</div>` : ''}</td>
          <td class="actions">
            <a class="link" data-act="sync" data-id="${v.id}">获取配置</a>
            <a class="link" data-act="term" data-id="${v.id}">终端</a>
            <a class="link" data-act="edit" data-id="${v.id}">编辑</a>
            <a class="link" style="color:#f5222d" data-act="del" data-id="${v.id}">删除</a>
          </td>
        </tr>`;
      }).join('') || '<tr><td colspan="8" class="empty">暂无数据</td></tr>';

    MEVPS.pager(MEVPS.$('#vps-pagination'), {
      page: res.page,
      pageSize: res.pageSize,
      total: res.total,
      onChange: (p) => {
        st.page = p;
        this.load();
      },
    });

    tbody.onclick = async (e) => {
      const a = e.target.closest('a[data-act]');
      if (!a) return;
      const id = Number(a.dataset.id);
      const item = res.list.find((v) => v.id === id);
      if (!item) return;
      if (a.dataset.act === 'edit') return this.openForm(item);
      if (a.dataset.act === 'term') return this.openTerminal(item);
      if (a.dataset.act === 'del') {
        if (!(await MEVPS.confirm(`确定删除 VPS「${MEVPS.esc(item.name)}」吗？此操作不可恢复。`))) return;
        try {
          await MEVPS.api(`/vps/${id}`, { method: 'DELETE' });
          st.selected.delete(id);
          MEVPS.toast('已删除', 'success');
          this.load();
        } catch (err) {
          MEVPS.toast(err.message, 'error');
        }
      }
      if (a.dataset.act === 'sync') {
        try {
          await MEVPS.api(`/vps/${id}/action`, { method: 'POST', body: { action: 'sync' } });
          MEVPS.toast('已触发同步，稍后自动刷新', 'success');
          this.load();
        } catch (err) {
          MEVPS.toast(err.message, 'error');
        }
      }
    };

    this.updateBatchUI();
  },

  /* 同步批量删除按钮与表头全选状态 */
  updateBatchUI() {
    const btn = MEVPS.$('#vps-batch-del');
    const tbody = MEVPS.$('#vps-tbody');
    if (!btn || !tbody) return;
    const n = this.state.selected.size;
    btn.disabled = n === 0;
    btn.innerHTML = `${MEVPS.icon('trash', 14)} 批量删除${n ? `（${n}）` : ''}`;
    MEVPS.syncCheckAll(MEVPS.$('#vps-check-all'), tbody, this.state.selected);
  },

  async batchDelete() {
    const st = this.state;
    const ids = [...st.selected];
    if (!ids.length) return MEVPS.toast('请先勾选要删除的记录', 'info');
    if (!(await MEVPS.confirm(`确定删除选中的 ${ids.length} 条 VPS 记录吗？此操作不可恢复。`))) return;
    try {
      const r = await MEVPS.api('/vps/batch-delete', { method: 'POST', body: { ids } });
      MEVPS.toast(`已删除 ${r.deleted} 条`, 'success');
      st.selected.clear();
      this.load();
    } catch (e) {
      MEVPS.toast(e.message, 'error');
    }
  },

  /* ---- SSH 设置：配置 GitHub Actions 触发凭据（Token 加密存储、不回显） ---- */
  async openActionsCfg() {
    let cfg;
    try {
      cfg = await MEVPS.api('/actions');
    } catch (e) {
      return MEVPS.toast(e.message, 'error');
    }
    const content = `
      <div class="form-grid">
        <label class="field span-2"><span class="field-label required">GitHub 仓库（Actions 所在仓库）</span>
          <input class="input" id="a-repo" value="${MEVPS.esc(cfg.repo || '')}" placeholder="如 hltxfk/mevps" spellcheck="false" autocomplete="off" /></label>
        <label class="field"><span class="field-label">触发事件类型</span>
          <input class="input" id="a-event" value="${MEVPS.esc(cfg.event || 'vps-sync')}" placeholder="vps-sync" spellcheck="false" autocomplete="off" /></label>
        <label class="field"><span class="field-label">启用哪个 Token</span>
          <select class="select" id="a-token-type">
            <option value="classic" ${cfg.active_type !== 'fine' ? 'selected' : ''}>Classic PAT（repo 权限）</option>
            <option value="fine" ${cfg.active_type === 'fine' ? 'selected' : ''}>细粒度 PAT（Contents + Secrets 读写）</option>
          </select></label>
        <label class="field"><span class="field-label">Classic Token</span>
          <input class="input" id="a-token-classic" type="password" value="" autocomplete="off" spellcheck="false"
            placeholder="${cfg.has_classic ? '已配置，留空保持不变' : 'ghp_... （需勾 repo 权限）'}" /></label>
        <label class="field"><span class="field-label">细粒度 Token</span>
          <input class="input" id="a-token-fine" type="password" value="" autocomplete="off" spellcheck="false"
            placeholder="${cfg.has_fine ? '已配置，留空保持不变' : 'github_pat_... （需 Contents 与 Secrets 均为 Read and write）'}" /></label>
        <label class="field span-2"><span class="field-label">回调密钥（CALLBACK_SECRET）</span>
          <input class="input" id="a-callback" type="password" value="" autocomplete="off" spellcheck="false"
            placeholder="${cfg.callback_set ? '已配置，留空保持不变' : '与 GitHub Secrets 的 CALLBACK_SECRET 填同一个值'}" /></label>
        <div class="field span-2">
          <button class="btn" id="a-sync-secrets" type="button">⚡ 一键同步到 GitHub Secrets</button>
          <div class="muted" style="font-size:12px;margin-top:6px">
            自动把 <code>WORKER_URL</code>（本面板地址）与 <code>CALLBACK_SECRET</code> 写入仓库的 Actions Secrets，
            不用再去 GitHub 后台手动填。回调密钥未设置时会自动生成。
          </div>
        </div>
        <div class="field span-2">
          <p class="muted" style="font-size:12px;line-height:1.9;margin:0">
            ${MEVPS.icon('info', 13)} Token 仅用于调用 GitHub API 触发 Actions（<code>repository_dispatch</code>）。<br/>
            ${MEVPS.icon('info', 13)} 回调密钥用于 Actions 回传结果时的 HMAC 签名，需与 GitHub Secrets 的 <code>CALLBACK_SECRET</code> 一致。<br/>
            ${MEVPS.icon('check', 13)} 两个 Token 可<strong>同时保存</strong>，用「启用哪个 Token」随时切换，互不影响。<br/>
            ${MEVPS.icon('info', 13)} Classic PAT 需勾 <code>repo</code>（私有仓库必需，范围较广）；细粒度 PAT 需 <code>Contents: Read and write</code>——这是 <code>repository_dispatch</code> 的要求，<b>不是</b> <code>Actions: write</code>（填错会报 403）。<br/>
            ${MEVPS.icon('info', 13)} 若用「一键同步」按钮，细粒度 PAT 还需 <code>Secrets: Read and write</code>（写入 Actions Secrets）。<br/>
            ${MEVPS.icon('check', 13)} 保存后 Token 以 <strong>AES-256-GCM</strong> 加密落库，界面永不回显明文，日志不打印。<br/>
            ${MEVPS.icon('info', 13)} 加密密钥来源：<code>${cfg.enc_source === 'secret' ? 'SSH_ENC_KEY（Cloudflare Secret）' : 'D1 settings 表'}</code>
          </p>
        </div>
      </div>`;

    const dlg = MEVPS.modal({
      title: 'SSH 设置 · GitHub Actions 触发凭据',
      content,
      okText: '保 存',
      onOk(overlay, close) {
        const g = (id) => overlay.querySelector('#' + id).value.trim();
        const repo = g('a-repo');
        if (!repo) {
          MEVPS.toast('请填写 GitHub 仓库（owner/repo）', 'error');
          return false;
        }
        const body = {
          gh_repo: repo,
          gh_event: g('a-event') || 'vps-sync',
          gh_token_type: overlay.querySelector('#a-token-type').value,
        };
        const classic = g('a-token-classic');
        const fine = g('a-token-fine');
        if (classic) body.gh_token_classic = classic;
        if (fine) body.gh_token_fine = fine;
        const cb = g('a-callback');
        if (cb) body.callback_secret = cb;
        MEVPS.api('/actions', { method: 'PUT', body })
          .then(() => {
            MEVPS.toast('SSH 设置已保存', 'success');
            close();
          })
          .catch((e) => MEVPS.toast(e.message, 'error'));
        return false;
      },
    });

    // 一键同步到 GitHub Secrets：写入 WORKER_URL 与 CALLBACK_SECRET
    const syncBtn = dlg.overlay.querySelector('#a-sync-secrets');
    if (syncBtn) {
      syncBtn.addEventListener('click', async () => {
        if (syncBtn.disabled) return;
        const oldText = syncBtn.textContent;
        syncBtn.disabled = true;
        syncBtn.textContent = '同步中…';
        try {
          const r = await MEVPS.api('/actions/sync-secrets', { method: 'POST' });
          MEVPS.toast(`已写入 GitHub Secrets：${(r.synced || []).join('、')}`, 'success');
        } catch (e) {
          MEVPS.toast(e.message, 'error');
        } finally {
          syncBtn.disabled = false;
          syncBtn.textContent = oldText;
        }
      });
    }
  },

  /* ---- 浏览器内 SSH 终端（xterm.js + WebSocket → Worker → VPS:22） ---- */
  async openTerminal(item) {
    if (typeof Terminal === 'undefined') return MEVPS.toast('终端组件未加载，请刷新页面重试', 'error');
    let ticket;
    try {
      const r = await MEVPS.api(`/vps/${item.id}/terminal-ticket`, { method: 'POST' });
      ticket = r.ticket;
    } catch (e) {
      return MEVPS.toast(e.message, 'error');
    }

    const title = `SSH 终端 · ${item.name}（${item.ssh_host}:${item.ssh_port}）`;
    const content = `
      <div class="term-shell">
        <div class="term-box" id="term-host"></div>
        <div class="term-status" id="term-status">连接中…</div>
      </div>`;

    let ws = null;
    let term = null;
    let fit = null;
    let ro = null;
    let disposed = false;
    const statusEl = (msg, isErr) => {
      const el = document.getElementById('term-status');
      if (el) {
        el.textContent = msg;
        el.classList.toggle('err', !!isErr);
      }
    };
    const cleanup = () => {
      if (disposed) return;
      disposed = true;
      window.removeEventListener('resize', onWinResize);
      try { if (ro) { ro.disconnect(); ro = null; } } catch (e) { /* ignore */ }
      try { if (ws && ws.readyState <= 1) ws.close(); } catch (e) { /* ignore */ }
      try { if (term) term.dispose(); } catch (e) { /* ignore */ }
    };
    /* 尺寸自适应：先按容器算出 cols/rows，再主动让出一行——
     * 保证终端内容下方永远有一整行空白，最后一行提示符/光标
     * 不会贴着圆角边框被裁掉（fit 行高取整会吃掉半行） */
    const fitSafe = () => {
      try {
        fit && fit.fit();
        if (term && term.rows > 2) term.resize(term.cols, term.rows - 1);
      } catch (e) { /* ignore */ }
    };
    const onWinResize = () => fitSafe();

    MEVPS.modal({ title, content, hideFooter: true, width: 860, height: 560, windowed: true, onClose: cleanup });

    term = new Terminal({
      fontSize: 13,
      fontFamily: 'Menlo, Monaco, Consolas, "Courier New", monospace',
      cursorBlink: true,
      theme: { background: '#1e1e2e', foreground: '#cdd6f4', cursor: '#f5e0dc' },
      scrollback: 5000,
    });
    fit = new FitAddon.FitAddon();
    term.loadAddon(fit);
    term.open(document.getElementById('term-host'));
    fitSafe();
    /* 弹窗尺寸变化（最大化/还原/拖角缩放）时自动重排行列（fitSafe 已含底部让行） */
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => fitSafe());
      ro.observe(document.getElementById('term-host'));
    }

    const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    ws = new WebSocket(`${proto}//${location.host}/api/vps/${item.id}/terminal?ticket=${encodeURIComponent(ticket)}`);
    ws.binaryType = 'arraybuffer';
    ws.onopen = () => {
      statusEl('已连接，正在协商 SSH…');
      ws.send(JSON.stringify({ type: 'resize', cols: term.cols, rows: term.rows }));
      term.focus();
    };
    ws.onmessage = (ev) => {
      if (typeof ev.data === 'string') {
        try {
          const m = JSON.parse(ev.data);
          if (m.type === 'ping') { ws.send(JSON.stringify({ type: 'pong' })); return; }
          if (m.type === 'ready') { statusEl('已连接 · 输入 exit 或关闭窗口断开'); return; }
          if (m.type === 'hostkey') {
            term.write(`\r\n\x1b[33m⚑ 主机密钥 ${m.algo} ${m.fp}\x1b[0m\r\n`);
            return;
          }
          if (m.type === 'error') {
            statusEl(m.message, true);
            term.write(`\r\n\x1b[31m✘ ${m.message}\x1b[0m\r\n`);
            return;
          }
          if (m.type === 'closed') {
            statusEl('连接已断开' + (m.reason ? '：' + m.reason : ''), true);
            term.write('\r\n\x1b[90m[连接已断开]\x1b[0m\r\n');
            return;
          }
        } catch (e) { /* ignore */ }
        return;
      }
      term.write(new Uint8Array(ev.data));
    };
    ws.onclose = () => { if (!disposed) statusEl('连接已关闭', true); };
    ws.onerror = () => { if (!disposed) statusEl('WebSocket 连接错误', true); };
    term.onData((d) => { if (ws && ws.readyState === 1) ws.send(d); });
    term.onResize(({ cols, rows }) => {
      if (ws && ws.readyState === 1) ws.send(JSON.stringify({ type: 'resize', cols, rows }));
    });
    window.addEventListener('resize', onWinResize);
  },

  openForm(item) {
    const isEdit = !!item;
    const v = item || {};
    const content = `
      <div class="form-grid">
        <label class="field"><span class="field-label required">名称</span>
          <input class="input" id="f-name" value="${MEVPS.esc(v.name || '')}" placeholder="如 web-01" /></label>
        <label class="field"><span class="field-label required">主机 / IP</span>
          <input class="input" id="f-host" value="${MEVPS.esc(v.ssh_host || '')}" placeholder="如 192.0.2.11" spellcheck="false" autocomplete="off" /></label>
        <label class="field"><span class="field-label">端口</span>
          <input class="input" id="f-port" type="number" min="1" max="65535" value="${v.ssh_port || 22}" /></label>
        <label class="field"><span class="field-label">用户名</span>
          <input class="input" id="f-user" value="${MEVPS.esc(v.ssh_username || 'root')}" placeholder="root" spellcheck="false" autocomplete="off" /></label>
        <label class="field"><span class="field-label">认证方式</span>
          <select class="select" id="f-auth">
            <option value="password" ${(v.ssh_auth || 'password') === 'password' ? 'selected' : ''}>密码</option>
            <option value="key" ${v.ssh_auth === 'key' ? 'selected' : ''}>私钥</option>
          </select></label>
        <label class="field span-2"><span class="field-label">密码 / 私钥</span>
          <textarea class="input" id="f-secret" rows="3" spellcheck="false" autocapitalize="off" autocorrect="off"
            placeholder="${isEdit ? '留空则保持原值不变' : '按上方认证方式填写密码或私钥'}"></textarea></label>
        <label class="field span-2"><span class="field-label">备注</span>
          <textarea class="input" id="f-remark" rows="2" placeholder="备注信息">${MEVPS.esc(v.remark || '')}</textarea></label>
        <div class="field span-2">
          <p class="muted" style="font-size:12px;line-height:1.8;margin:0">
            ${MEVPS.icon('info', 13)} 保存后点列表里的「获取配置」触发同步，自动回填 IP 归属地（国家/城市）与配置。<br/>
            ${MEVPS.icon('check', 13)} SSH 凭据加密存储，界面永不回显。
          </p>
        </div>
      </div>`;

    const self = this;
    MEVPS.modal({
      title: isEdit ? '编辑 VPS · SSH 连接' : '新增 VPS · SSH 连接',
      content,
      okText: isEdit ? '保 存' : '创 建',
      onOk(overlay, close) {
        const g = (id) => overlay.querySelector('#' + id).value.trim();
        const name = g('f-name');
        const host = g('f-host');
        if (!name || !host) {
          MEVPS.toast('名称和主机/IP 为必填项', 'error');
          return false;
        }
        const body = {
          name,
          ssh_host: host,
          ssh_port: Number(g('f-port')) || 22,
          ssh_username: g('f-user') || 'root',
          ssh_auth: overlay.querySelector('#f-auth').value,
          remark: g('f-remark'),
        };
        const secret = overlay.querySelector('#f-secret').value;
        if (secret.trim()) body.ssh_secret = secret;
        MEVPS.api(isEdit ? `/vps/${v.id}` : '/vps', { method: isEdit ? 'PUT' : 'POST', body })
          .then(() => {
            MEVPS.toast(isEdit ? '已保存' : '已创建', 'success');
            close();
            self.load();
          })
          .catch((e) => MEVPS.toast(e.message, 'error'));
        return false;
      },
    });
  },
};

;
/* ==== js/views/logs.js ==== */
/* ==== views/logs.js：操作日志 ==== */
window.Views = window.Views || {};

Views.logs = {
  label: '操作日志',
  icon: 'log',
  state: { page: 1, pageSize: 12, keyword: '', action: '', selected: new Set() },

  async render(container) {
    const st = this.state;
    container.innerHTML = `
      <div class="card">
        <div class="card-body">
          <div class="toolbar">
            <div class="input-wrap"><span class="input-icon">${MEVPS.icon('search', 15)}</span>
              <input class="input" id="log-keyword" placeholder="搜索操作人 / 目标 / 详情" value="${MEVPS.esc(st.keyword)}" style="padding-left:34px" /></div>
            <select class="select" id="log-action" style="width:140px">
              <option value="">全部类型</option>
              <option value="登录">登录</option>
              <option value="登出">登出</option>
              <option value="新增">新增</option>
              <option value="修改">修改</option>
              <option value="删除">删除</option>
              <option value="启动">启动</option>
              <option value="停止">停止</option>
              <option value="重启">重启</option>
              <option value="设置">设置</option>
            </select>
            <button class="btn btn-sm" id="log-refresh">${MEVPS.icon('refresh', 14)} 刷新</button>
            <button class="btn btn-danger btn-sm" id="log-batch-del" disabled>${MEVPS.icon('trash', 14)} 批量删除</button>
          </div>
          <div class="table-wrap">
            <table class="table">
              <thead>
                <tr><th class="col-check"><input type="checkbox" id="log-check-all" title="全选 / 取消全选" /></th><th>ID</th><th>时间</th><th>操作人</th><th>类型</th><th>目标</th><th>详情</th><th>IP</th><th>结果</th></tr>
              </thead>
              <tbody id="log-tbody"><tr><td colspan="9" class="empty">加载中…</td></tr></tbody>
            </table>
          </div>
          <div class="pagination" id="log-pagination"></div>
        </div>
      </div>`;

    MEVPS.$('#log-action').value = st.action;
    MEVPS.$('#log-keyword').addEventListener('input', MEVPS.debounce((e) => {
      st.keyword = e.target.value.trim();
      st.page = 1;
      this.load();
    }, 350));
    MEVPS.$('#log-action').addEventListener('change', (e) => {
      st.action = e.target.value;
      st.page = 1;
      this.load();
    });
    MEVPS.$('#log-refresh').addEventListener('click', () => this.load());
    const tbodyEl = MEVPS.$('#log-tbody');
    MEVPS.$('#log-check-all').addEventListener('change', (e) => {
      MEVPS.$$('.row-check', tbodyEl).forEach((b) => {
        b.checked = e.target.checked;
        const id = Number(b.dataset.id);
        if (e.target.checked) st.selected.add(id);
        else st.selected.delete(id);
      });
      this.updateBatchUI();
    });
    tbodyEl.addEventListener('change', (e) => {
      const b = e.target.closest('.row-check');
      if (!b) return;
      const id = Number(b.dataset.id);
      if (b.checked) st.selected.add(id);
      else st.selected.delete(id);
      this.updateBatchUI();
    });
    MEVPS.$('#log-batch-del').addEventListener('click', () => this.batchDelete());
    this.load();
  },

  async load() {
    const st = this.state;
    const tbody = MEVPS.$('#log-tbody');
    if (!tbody) return;
    let res;
    try {
      res = await MEVPS.api('/logs', { params: { page: st.page, pageSize: st.pageSize, keyword: st.keyword, action: st.action } });
    } catch (e) {
      MEVPS.toast(e.message, 'error');
      return;
    }
    const tagMap = { 登录: 'tag-success', 新增: 'tag-info', 修改: 'tag-warning', 删除: 'tag-error', 登出: 'tag-default', 初始化: 'tag-default', 启动: 'tag-success', 停止: 'tag-default', 重启: 'tag-warning', 设置: 'tag-info' };
    tbody.innerHTML =
      res.list.map((l) => `
        <tr>
          <td class="col-check"><input type="checkbox" class="row-check" data-id="${l.id}" ${st.selected.has(l.id) ? 'checked' : ''} /></td>
          <td class="muted" data-label="ID">#${l.id}</td>
          <td class="muted nowrap" data-label="时间">${MEVPS.fmtTime(l.created_at)}</td>
          <td data-label="操作人"><b>${MEVPS.esc(l.username)}</b></td>
          <td data-label="类型"><span class="tag ${tagMap[l.action] || 'tag-default'}">${MEVPS.esc(l.action)}</span></td>
          <td data-label="目标">${MEVPS.esc(l.target)}</td>
          <td class="muted" data-label="详情">${MEVPS.esc(l.detail)}</td>
          <td data-label="IP"><code>${MEVPS.esc(l.ip || '-')}</code></td>
          <td data-label="结果">${l.status === 'fail' ? '<span class="tag tag-error">失败</span>' : '<span class="tag tag-success">成功</span>'}</td>
        </tr>`).join('') || '<tr><td colspan="9" class="empty">暂无日志</td></tr>';

    MEVPS.pager(MEVPS.$('#log-pagination'), {
      page: res.page,
      pageSize: res.pageSize,
      total: res.total,
      onChange: (p) => {
        st.page = p;
        this.load();
      },
    });

    this.updateBatchUI();
  },

  /* 同步批量删除按钮与表头全选状态 */
  updateBatchUI() {
    const btn = MEVPS.$('#log-batch-del');
    const tbody = MEVPS.$('#log-tbody');
    if (!btn || !tbody) return;
    const n = this.state.selected.size;
    btn.disabled = n === 0;
    btn.innerHTML = `${MEVPS.icon('trash', 14)} 批量删除${n ? `（${n}）` : ''}`;
    MEVPS.syncCheckAll(MEVPS.$('#log-check-all'), tbody, this.state.selected);
  },

  async batchDelete() {
    const st = this.state;
    const ids = [...st.selected];
    if (!ids.length) return MEVPS.toast('请先勾选要删除的日志', 'info');
    if (!(await MEVPS.confirm(`确定删除选中的 ${ids.length} 条操作日志吗？此操作不可恢复。`))) return;
    try {
      const r = await MEVPS.api('/logs/batch-delete', { method: 'POST', body: { ids } });
      MEVPS.toast(`已删除 ${r.deleted} 条`, 'success');
      st.selected.clear();
      this.load();
    } catch (e) {
      MEVPS.toast(e.message, 'error');
    }
  },
};

;
/* ==== js/views/settings.js ==== */
/* ==== views/settings.js：系统设置（变量全部存 D1） ==== */
window.Views = window.Views || {};

Views.settings = {
  label: '系统设置',
  icon: 'setting',

  async render(container) {
    container.innerHTML = `
      <div class="settings-grid">
        <div class="card">
          <div class="card-header">基础设置</div>
          <div class="card-body">
            <div class="settings-form">
              <label class="field"><span class="field-label">站点名称</span>
                <input class="input" id="s-name" maxlength="50" spellcheck="false" /></label>
              <label class="field"><span class="field-label">站点描述</span>
                <textarea class="input" id="s-desc" maxlength="200" spellcheck="false" autocapitalize="off" autocorrect="off"></textarea></label>
              <label class="field"><span class="field-label">会话有效期（小时）</span>
                <input class="input" id="s-session" type="number" min="1" max="720" /></label>
              <div class="form-actions"><button class="btn btn-primary" id="s-save">保存设置</button></div>
              <p style="margin-top:14px;font-size:12px;color:#999;line-height:1.8">
                所有变量均保存在 D1 数据库 <code>settings</code> 表中，不使用环境变量。<br/>初始化时间：<span id="s-init-at">-</span>
              </p>
            </div>
          </div>
        </div>
        <div class="card">
          <div class="card-header">账号安全</div>
          <div class="card-body">
            <div class="settings-form">
              <label class="field"><span class="field-label">当前用户名</span>
                <input class="input" id="p-username" /></label>
              <label class="field"><span class="field-label required">当前密码</span>
                <input class="input" id="p-old" type="password" placeholder="修改任意项都需验证当前密码" /></label>
              <label class="field"><span class="field-label">新密码（留空则不修改）</span>
                <input class="input" id="p-new" type="password" placeholder="至少 6 位" /></label>
              <label class="field"><span class="field-label">确认新密码</span>
                <input class="input" id="p-new2" type="password" placeholder="再次输入新密码" /></label>
              <div class="form-actions"><button class="btn btn-primary" id="p-save">保存账号信息</button></div>
              <p style="margin-top:14px;font-size:12px;color:#999;line-height:1.8">
                提示：默认账号 <code>admin</code> / <code>123456</code>，首次部署后请立即修改。
              </p>
            </div>
          </div>
        </div>
      </div>
      <div class="card">
        <div class="card-header">部署信息</div>
        <div class="card-body">
          <div class="info-list" style="max-width:640px">
            <div class="info-row"><span class="k">前端资源</span><span class="v">assets/ 静态资源 · Cloudflare 边缘直接响应</span></div>
            <div class="info-row"><span class="k">缓存策略</span><span class="v">内容哈希文件名 · 长期缓存（immutable）</span></div>
            <div class="info-row"><span class="k">Worker 额度</span><span class="v">静态资源命中不进入 Worker，不消耗请求额度</span></div>
            <div class="info-row"><span class="k">数据存储</span><span class="v">D1（绑定变量名 db · 库名 mevps），表结构自动初始化</span></div>
            <div class="info-row"><span class="k">主题风格</span><span class="v">SoybeanAdmin（NaiveUI 设计语言）</span></div>
          </div>
        </div>
      </div>`;

    // 捕获本次渲染的节点引用，await 之后先验证还挂在 DOM 上再写入（防异步竞态）
    const nameEl = container.querySelector('#s-name');
    const descEl = container.querySelector('#s-desc');
    const sessionEl = container.querySelector('#s-session');
    const initAtEl = container.querySelector('#s-init-at');
    const usernameEl = container.querySelector('#p-username');

    let s;
    try {
      s = await MEVPS.api('/settings');
    } catch (e) {
      MEVPS.toast(e.message, 'error');
      return;
    }
    if (!nameEl || !nameEl.isConnected) return; // 视图已被替换，丢弃本次过期结果
    nameEl.value = s.site_name;
    descEl.value = s.site_desc;
    sessionEl.value = s.session_hours;
    initAtEl.textContent = s.init_at || '-';
    usernameEl.value = MEVPS.savedUser() || 'admin';

    MEVPS.$('#s-save').addEventListener('click', async () => {
      try {
        await MEVPS.api('/settings', {
          method: 'PUT',
          body: {
            site_name: MEVPS.$('#s-name').value,
            site_desc: MEVPS.$('#s-desc').value,
            session_hours: Number(MEVPS.$('#s-session').value) || 24,
          },
        });
        MEVPS.toast('设置已保存', 'success');
      } catch (e) {
        MEVPS.toast(e.message, 'error');
      }
    });

    MEVPS.$('#p-save').addEventListener('click', async () => {
      const oldPassword = MEVPS.$('#p-old').value;
      const newPassword = MEVPS.$('#p-new').value;
      const new2 = MEVPS.$('#p-new2').value;
      const username = MEVPS.$('#p-username').value.trim();
      if (!oldPassword) return MEVPS.toast('请输入当前密码', 'error');
      if (newPassword && newPassword.length < 6) return MEVPS.toast('新密码至少 6 位', 'error');
      if (newPassword !== new2) return MEVPS.toast('两次输入的新密码不一致', 'error');
      try {
        const r = await MEVPS.api('/profile', {
          method: 'PUT',
          body: { username, old_password: oldPassword, new_password: newPassword },
        });
        MEVPS.setToken(MEVPS.getToken(), r.username);
        MEVPS.$('#user-name').textContent = r.username;
        MEVPS.$('#user-avatar').textContent = (r.username || 'A')[0].toUpperCase();
        MEVPS.toast('账号信息已更新', 'success');
        MEVPS.$('#p-old').value = '';
        MEVPS.$('#p-new').value = '';
        MEVPS.$('#p-new2').value = '';
      } catch (e) {
        MEVPS.toast(e.message, 'error');
      }
    });
  },
};

;
/* ==== js/app.js ==== */
/* ==== app.js：登录 / 布局 / 路由 / 多标签页 ==== */
(function () {
  const MENU = ['dashboard', 'vps', 'logs', 'settings'];
  let tabs = []; // { key, closable }

  /* ---------------- 登录页 ---------------- */
  const loginPage = () => document.getElementById('login-page');
  const appLayout = () => document.getElementById('app-layout');

  function showLogin() {
    document.documentElement.classList.remove('authed');
    loginPage().classList.remove('hidden');
    appLayout().classList.add('hidden');
  }

  function showLayout() {
    document.documentElement.classList.add('authed');
    loginPage().classList.add('hidden');
    appLayout().classList.remove('hidden');
    const user = MEVPS.savedUser() || 'admin';
    document.getElementById('user-name').textContent = user;
    document.getElementById('user-avatar').textContent = user[0].toUpperCase();
    renderMenu(currentKey());
  }

  document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('login-btn');
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value;
    if (!username || !password) return MEVPS.toast('请输入用户名和密码', 'error');
    btn.disabled = true;
    btn.textContent = '登录中…';
    try {
      const r = await MEVPS.api('/login', { method: 'POST', body: { username, password } });
      MEVPS.setToken(r.token, r.username);
      MEVPS.toast('登录成功', 'success');
      tabs = [];
      location.hash = '#/dashboard';
      showLayout();
      route();
    } catch (err) {
      MEVPS.toast(err.message, 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = '登 录';
    }
  });

  /* ---------------- 侧边菜单 ---------------- */
  function renderMenu(active) {
    document.getElementById('side-menu').innerHTML =
      MENU.map((key) => {
        const v = Views[key];
        return `<div class="menu-item ${key === active ? 'active' : ''}" data-key="${key}">
          ${MEVPS.icon(v.icon, 18)}<span>${v.label}</span>
        </div>`;
      }).join('') +
      `<div class="menu-item menu-item-logout" data-key="logout">
        ${MEVPS.icon('logout', 18)}<span>退出登录</span>
      </div>`;
    document.getElementById('side-menu').onclick = (e) => {
      const item = e.target.closest('.menu-item[data-key]');
      if (!item) return;
      closeDrawer(); // 移动端点菜单后收起抽屉
      if (item.dataset.key === 'logout') return MEVPS.logout();
      location.hash = '#/' + item.dataset.key;
    };
  }

  /* ---------------- 多标签页（TagsView） ---------------- */
  function renderTabs(active) {
    const bar = document.getElementById('tabs-bar');
    bar.innerHTML = tabs
      .map((t) => {
        const v = Views[t.key];
        return `<div class="tab-chip ${t.key === active ? 'active' : ''}" data-key="${t.key}">
          ${t.closable ? '' : '<span class="tab-dot"></span>'}
          <span>${v.label}</span>
          ${t.closable ? `<span class="tab-close" data-close="${t.key}">${MEVPS.icon('x', 10, 3)}</span>` : ''}
        </div>`;
      })
      .join('');
    bar.onclick = (e) => {
      const close = e.target.closest('[data-close]');
      if (close) {
        e.stopPropagation();
        closeTab(close.dataset.close);
        return;
      }
      const chip = e.target.closest('.tab-chip');
      if (chip) location.hash = '#/' + chip.dataset.key;
    };
  }

  function openTab(key) {
    if (!tabs.find((t) => t.key === key)) {
      tabs.push({ key, closable: key !== 'dashboard' });
    }
  }

  function closeTab(key) {
    const idx = tabs.findIndex((t) => t.key === key);
    if (idx < 0 || !tabs[idx].closable) return;
    tabs.splice(idx, 1);
    if (currentKey() === key) {
      const next = tabs[idx] || tabs[tabs.length - 1] || { key: 'dashboard' };
      location.hash = '#/' + next.key;
    } else {
      renderTabs(currentKey());
    }
  }

  /* ---------------- 路由 ---------------- */
  let routeSeq = 0; // 路由世代号：每次 route() 自增，过期路由禁止再写 DOM

  function currentKey() {
    const key = (location.hash || '#/dashboard').replace(/^#\//, '').split('?')[0];
    return MENU.includes(key) ? key : 'dashboard';
  }

  async function route() {
    if (!MEVPS.getToken()) return showLogin();
    const seq = ++routeSeq;
    const key = currentKey();
    openTab(key);
    renderMenu(key);
    renderTabs(key);
    document.getElementById('breadcrumb-current').textContent = Views[key].label;
    document.title = Views[key].label + ' · MEVPS';
    const container = document.getElementById('view-container');
    container.innerHTML = '<div class="empty">加载中…</div>';
    try {
      await Views[key].render(container);
    } catch (e) {
      // 若期间已有新路由接管视图，不得把错误文本写进去覆盖新视图
      if (seq !== routeSeq) return;
      container.innerHTML = `<div class="empty">${MEVPS.esc(e.message || '加载失败')}</div>`;
      return;
    }
    if (seq !== routeSeq) return; // 过期路由：新视图已接管，丢弃收尾动作
    container.scrollTop = 0;
  }

  window.addEventListener('hashchange', route);

  /* ---------------- 顶栏交互 ---------------- */
  /* 抧屉侧栏（<= 960px）：汉堡按钮开合，点遮罩 / 选菜单自动收起 */
  function closeDrawer() {
    document.body.classList.remove('sider-open');
  }

  /* 清掉桌面折叠态的内联样式（折叠宽度 / 隐藏文字），避免带进抽屉模式 */
  function resetSiderStyle() {
    const sider = document.getElementById('sider');
    sider.dataset.collapsed = '0';
    sider.style.width = '';
    MEVPS.$$('.menu-item span', sider).forEach((el) => (el.style.display = ''));
    const logoText = MEVPS.$('.logo-text', sider);
    if (logoText) logoText.style.display = '';
  }

  document.getElementById('collapse-btn').addEventListener('click', () => {
    const sider = document.getElementById('sider');
    if (MEVPS.isDrawer()) {
      resetSiderStyle();
      document.body.classList.toggle('sider-open');
      return;
    }
    closeDrawer();
    const collapsed = sider.dataset.collapsed === '1';
    sider.dataset.collapsed = collapsed ? '0' : '1';
    sider.style.width = collapsed ? 'var(--sidebar-width)' : 'var(--sidebar-collapsed)';
    MEVPS.$$('.menu-item span', sider).forEach((el) => (el.style.display = collapsed ? '' : 'none'));
    MEVPS.$('.logo-text', sider).style.display = collapsed ? '' : 'none';
  });

  document.getElementById('sider-mask').addEventListener('click', closeDrawer);

  /* 视口跨断点（旋转屏幕 / 拖动窗口）时收敛另一种模式的残留状态 */
  window.addEventListener('resize', () => {
    if (MEVPS.isDrawer()) resetSiderStyle();
    else closeDrawer();
  });

  /* ---------------- 退出登录（系统设置页调用） ---------------- */
  MEVPS.logout = async function () {
    try {
      await MEVPS.api('/logout', { method: 'POST', body: {} });
    } catch (e) {
      /* ignore */
    }
    MEVPS.clearToken();
    tabs = [];
    showLogin();
    MEVPS.toast('已退出登录', 'info');
  };

  /* ---------------- 未授权跳转 ---------------- */
  window.addEventListener('mevps:unauthorized', () => {
    tabs = [];
    showLogin();
    MEVPS.toast('登录已过期，请重新登录', 'error');
  });

  /* ---------------- 登录页装饰交互（选项卡 / 快捷角色 / 第三方） ---------------- */
  MEVPS.$$('.login-tab').forEach((t) => {
    t.addEventListener('click', () => {
      if (t.classList.contains('active')) return;
      MEVPS.$$('.login-tab').forEach((x) => x.classList.remove('active'));
      t.classList.add('active');
      MEVPS.toast('演示环境仅开放密码登录', 'info');
    });
  });
  MEVPS.$$('.quick-btn').forEach((b) => {
    b.addEventListener('click', () => {
      document.getElementById('login-username').value = 'admin';
      document.getElementById('login-password').value = '123456';
      MEVPS.toast('已选择「' + b.dataset.role + '」演示账号', 'info');
      document.getElementById('login-form').requestSubmit();
    });
  });
  MEVPS.$$('.social').forEach((s) => s.addEventListener('click', () => MEVPS.toast('演示环境暂未开放第三方登录', 'info')));
  MEVPS.$$('.login-icon-btn').forEach((s) => s.addEventListener('click', () => MEVPS.toast('演示环境暂未开放该功能', 'info')));

  /* ---------------- 启动 ---------------- */
  (function boot() {
    if (!MEVPS.getToken()) {
      showLogin();
      return;
    }
    // 乐观渲染：本地已有登录态就立刻进后台，不阻塞在 /me 网络往返上，
    // 避免刷新时闪现登录框；会话校验放后台静默进行，
    // 若已过期，api.js 的 401 → mevps:unauthorized 会自动跳回登录页。
    showLayout();
    if (!location.hash) {
      // 用 replaceState 而非 location.hash 赋值：后者会额外触发一次 hashchange，
      // 导致 route() 在首屏并发跑两遍（双渲染 + 双 /stats 请求 + 双错误 toast）
      history.replaceState(null, '', '#/dashboard');
    }
    route();
    MEVPS.api('/me')
      .then((me) => MEVPS.setToken(MEVPS.getToken(), me.username))
      .catch(() => {
        /* 401 已由 mevps:unauthorized 处理 */
      });
  })();
})();
