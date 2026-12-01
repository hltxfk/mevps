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
                <tr><th class="col-check"><input type="checkbox" id="log-check-all" title="全选 / 取消全选" /></th><th class="col-center">ID</th><th class="col-center">时间</th><th>操作人</th><th class="col-center">类型</th><th class="col-center">目标</th><th>详情</th><th class="col-center">IP</th><th class="col-center">结果</th></tr>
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
          <td class="muted">#${l.id}</td>
          <td class="col-center muted nowrap">${MEVPS.fmtTime(l.created_at)}</td>
          <td><b>${MEVPS.esc(l.username)}</b></td>
          <td class="col-center"><span class="tag ${tagMap[l.action] || 'tag-default'}">${MEVPS.esc(l.action)}</span></td>
          <td class="col-center">${MEVPS.esc(l.target)}</td>
          <td class="muted">${MEVPS.esc(l.detail)}</td>
          <td class="col-left"><code>${MEVPS.esc(l.ip || '-')}</code></td>
          <td class="col-center">${l.status === 'fail' ? '<span class="tag tag-error">失败</span>' : '<span class="tag tag-success">成功</span>'}</td>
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
