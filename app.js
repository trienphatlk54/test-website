/* ════════════════════════════════════════════
   DATA & STATE
════════════════════════════════════════════ */
const STATUS_OPTIONS = [
  { value: 'pending',  label: 'Chưa làm',       color: '#6366f1' },
  { value: 'cancel',   label: 'Hủy',             color: '#f43f5e' },
  { value: 'hold',     label: 'Treo Payment',    color: '#f59e0b' },
  { value: 'cancel_order', label: 'Cancel Order',color: '#ef4444' },
];

const COLUMNS = [
  { key: 'mail',    label: 'Email',      sortable: true,  cls: 'td-email' },
  { key: 'pass',    label: 'Password',   sortable: false, cls: 'td-pass'  },
  { key: '2fa',     label: '2FA',        sortable: false, cls: ''         },
  { key: 'name',    label: 'Họ tên',     sortable: true,  cls: 'td-name'  },
  { key: 'phone',   label: 'Điện thoại', sortable: true,  cls: ''         },
  { key: 'company', label: 'Công ty',    sortable: true,  cls: ''         },
  { key: 'adr',     label: 'Địa chỉ',   sortable: false, cls: ''         },
  { key: 'city',    label: 'Thành phố',  sortable: true,  cls: ''         },
  { key: 'state',   label: 'Bang',       sortable: true,  cls: ''         },
  { key: 'zip',     label: 'ZIP',        sortable: true,  cls: ''         },
];

const DEFAULT_DATA = [
  { mail:'smartleif@yahoo.com',   pass:'os3qtRbJZbmtuZOzC',  '2fa':'R4AH NONX T7DG 7HUV QJZP EVUN QYTD MSGS PB7C XYDK RRDT C5LC UOVA', name:'Eloisa Coello',       phone:'6895142756', company:'Florida Policy Institute Inc',               adr:'1001 N Orange Ave',       city:'Orlando',       state:'FL', zip:'32801', status:'pending' },
  { mail:'pwalton79@yahoo.com',   pass:'OeKrWoVThiIEaA9AO',  '2fa':'RJOU X473 E5JM ZMCP FHAZ L6VW BQKH L3QI HGXW OQ6O GPKA G363 IP3A', name:'Pasquale Lisby',       phone:'4635822377', company:'Indiana Bible College Inc',                   adr:'902 Fletcher Ave',        city:'Indianapolis',  state:'IN', zip:'46203', status:'pending' },
  { mail:'braylonwilcox@yahoo.com',pass:'v2cn3Do6tYkgm8lq8', '2fa':'E4CQ JDMV SWZU WPSW KN3W 5RAL B4RA WZIG RBMJ VN6B B2DV 3Y3L 7PUA', name:'Shirleen Rebolledo',   phone:'3208996465', company:'Minnesota Precision Manufacturing Association', adr:'7700 68Th Ave N Ste 12',  city:'Brooklyn Park', state:'MN', zip:'55428', status:'pending' },
  { mail:'b.mcdonald73@yahoo.com', pass:'DKeDQTzYeDiWTAWgn',  '2fa':'SJJR GYNK CSZH VT5L 6FUW 5H64 GADN T3JM 4PCM BPES BGMV KZJT DJBA', name:'Lady Metoyer',         phone:'2514371370', company:'Alabama Home Builders Foundation',             adr:'Po Box 241305',           city:'Montgomery',    state:'AL', zip:'36124', status:'pending' },
  { mail:'vbaez96@yahoo.com',      pass:'LK99qd1w8zQ2v8eaR',  '2fa':'QJXP ZHQN RF27 EBPS ZRS4 GF4P MHUC KZFO R5K4 IM3M PH7M LBXF 6URQ', name:'Kerri Fallie',         phone:'8126836159', company:'Indiana Wildlife Federation Inc',              adr:'708 E Michigan St',       city:'Indianapolis',  state:'IN', zip:'46202', status:'pending' },
];

// State
let records      = DEFAULT_DATA.map((r, i) => ({ ...r, _id: i + 1 }));
let nextId       = records.length + 1;
let selectedIds  = new Set();
let sortKey      = null;
let sortDir      = 'asc';
let searchQuery  = '';
let columnFilter = { col: '', val: '' };
let currentPage  = 1;
let pageSize     = 10;
let activeRowId  = null;
let editingId    = null;
let passVisible  = false;
let confirmCallback = null;

/* ════════════════════════════════════════════
   FILTERING & SORTING
════════════════════════════════════════════ */
function getFilteredSorted() {
  let data = [...records];

  // Global search
  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    data = data.filter(r =>
      COLUMNS.some(c => String(r[c.key] || '').toLowerCase().includes(q))
    );
  }

  // Column filter
  if (columnFilter.col && columnFilter.val) {
    const v = columnFilter.val.toLowerCase();
    data = data.filter(r =>
      String(r[columnFilter.col] || '').toLowerCase().includes(v)
    );
  }

  // Sort
  if (sortKey) {
    data.sort((a, b) => {
      const av = String(a[sortKey] || '').toLowerCase();
      const bv = String(b[sortKey] || '').toLowerCase();
      return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
    });
  }

  return data;
}

function getPageData() {
  const all = getFilteredSorted();
  if (pageSize === 'all') return { rows: all, total: all.length };
  const start = (currentPage - 1) * pageSize;
  return { rows: all.slice(start, start + pageSize), total: all.length };
}

function totalPages() {
  if (pageSize === 'all') return 1;
  return Math.max(1, Math.ceil(getFilteredSorted().length / pageSize));
}

/* ════════════════════════════════════════════
   RENDER TABLE HEADER
════════════════════════════════════════════ */
function renderHeader() {
  const tr = document.getElementById('tableHead');
  tr.innerHTML = '';

  // Checkbox
  const thCb = document.createElement('th');
  thCb.innerHTML = `<div class="cb-wrap"><input type="checkbox" id="checkAll" title="Chọn tất cả" onchange="toggleSelectAll(this)"/></div>`;
  tr.appendChild(thCb);

  // Status column FIRST
  const thStatus = document.createElement('th');
  thStatus.className = 'sortable';
  if (sortKey === 'status') thStatus.classList.add(sortDir === 'asc' ? 'sorted-asc' : 'sorted-desc');
  thStatus.innerHTML = `Trạng thái<span class="sort-icon"><span class="sort-icon-asc"></span><span class="sort-icon-desc"></span></span>`;
  thStatus.onclick = () => toggleSort('status');
  tr.appendChild(thStatus);

  // Data columns
  COLUMNS.forEach(col => {
    const th = document.createElement('th');
    if (col.sortable) {
      th.classList.add('sortable');
      if (sortKey === col.key) th.classList.add(sortDir === 'asc' ? 'sorted-asc' : 'sorted-desc');
      th.innerHTML = `${col.label}<span class="sort-icon"><span class="sort-icon-asc"></span><span class="sort-icon-desc"></span></span>`;
      th.onclick = () => toggleSort(col.key);
    } else {
      th.textContent = col.label;
    }
    tr.appendChild(th);
  });

  // Actions
  const thAct = document.createElement('th');
  thAct.textContent = 'Thao tác';
  tr.appendChild(thAct);
}

/* ════════════════════════════════════════════
   RENDER TABLE BODY
════════════════════════════════════════════ */
function highlight(text, query) {
  if (!query) return escHtml(text);
  const re = new RegExp(`(${escRe(query)})`, 'gi');
  return escHtml(text).replace(re, '<mark>$1</mark>');
}

function escHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function truncate(s, n = 25) {
  s = String(s || '');
  return s.length > n ? s.slice(0, n) + '…' : s;
}

function renderBody() {
  const tbody = document.getElementById('tableBody');
  const { rows, total } = getPageData();
  const q = searchQuery;

  tbody.innerHTML = '';

  const emptyState = document.getElementById('emptyState');
  const tableEl    = document.querySelector('.table-scroll');

  if (rows.length === 0) {
    emptyState.style.display = 'flex';
    tableEl.style.display = 'none';
  } else {
    emptyState.style.display = 'none';
    tableEl.style.display = '';
  }

  rows.forEach(r => {
    const tr = document.createElement('tr');
    tr.dataset.id = r._id;
    if (selectedIds.has(r._id)) tr.classList.add('selected');

    // Checkbox td (not copyable)
    const tdCb = document.createElement('td');
    tdCb.innerHTML = `<div class="cb-wrap"><input type="checkbox" class="row-cb" data-id="${r._id}" ${selectedIds.has(r._id) ? 'checked' : ''} onclick="toggleRowSelect(event, ${r._id})" /></div>`;
    tr.appendChild(tdCb);

    // STATUS DROPDOWN (not copyable — interactive)
    const tdStatus = document.createElement('td');
    tdStatus.className = 'td-status';
    tdStatus.innerHTML = `
      <select class="status-select status-${r.status || 'pending'}" data-id="${r._id}"
        onchange="changeStatus(event, ${r._id})" onclick="event.stopPropagation()">
        ${STATUS_OPTIONS.map(s =>
          `<option value="${s.value}" ${(r.status||'pending')===s.value?'selected':''}>${s.label}</option>`
        ).join('')}
      </select>`;
    tr.appendChild(tdStatus);

    // Data cells — each cell is individually clickable to copy
    COLUMNS.forEach(col => {
      const td = document.createElement('td');
      if (col.cls) td.className = col.cls;

      let val = r[col.key] || '';
      let copyVal = val; // raw value for clipboard

      if (col.key === 'pass') {
        // Show password plaintext
        td.textContent = val;
        td.className = (col.cls || '') + ' td-copyable';
        copyVal = val;
      } else if (col.key === '2fa') {
        td.innerHTML = `
          <div class="twofa-cell">
            <span class="twofa-text" title="${escHtml(val)}">${escHtml(truncate(val, 16))}</span>
            <button class="row-btn twofa-btn" title="Lấy TOTP Code" onclick="showTotpModal(${r._id}); event.stopPropagation()">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/><circle cx="12" cy="16" r="1" fill="currentColor"/></svg>
            </button>
          </div>`;
        copyVal = val;
      } else if (col.key === 'state') {
        td.innerHTML = `<span class="state-badge">${escHtml(val)}</span>`;
        copyVal = val;
      } else if (col.key === 'company') {
        td.innerHTML = highlight(truncate(val, 30), q);
        td.title = val;
        copyVal = val;
      } else if (col.key === 'adr') {
        td.innerHTML = highlight(truncate(val, 22), q);
        td.title = val;
        copyVal = val;
      } else {
        td.innerHTML = highlight(truncate(val, 28), q);
        td.title = val;
        copyVal = val;
      }

      // Per-cell copy on click (skip 2fa td which has its own button handling)
      if (col.key !== '2fa') {
        td.classList.add('td-copyable');
        td.addEventListener('click', (e) => {
          e.stopPropagation();
          copyCell(copyVal, col.label);
        });
      } else {
        // For 2fa cell: clicking the text area copies the full value
        td.addEventListener('click', (e) => {
          if (e.target.closest('.twofa-btn')) return;
          e.stopPropagation();
          copyCell(copyVal, col.label);
        });
      }

      tr.appendChild(td);
    });

    // Action buttons
    const tdAct = document.createElement('td');
    tdAct.innerHTML = `
      <div class="row-actions">
        <button class="row-btn edit-btn" title="Chỉnh sửa" onclick="openEditModal(${r._id}); event.stopPropagation()">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m18.5 2.5 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
        </button>
        <button class="row-btn delete-btn" title="Xóa" onclick="confirmDeleteRow(${r._id}); event.stopPropagation()">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>
        </button>
      </div>`;
    tr.appendChild(tdAct);

    tbody.appendChild(tr);
  });

  syncCheckAll();
  renderPagination(total);
  updateStats(total);
}

/* ════════════════════════════════════════════
   PAGINATION
════════════════════════════════════════════ */
function renderPagination(filteredTotal) {
  const tp = totalPages();
  const pi = document.getElementById('pageInfo');
  const psz = pageSize === 'all' ? filteredTotal : pageSize;
  const start = pageSize === 'all' ? 1 : Math.min((currentPage - 1) * pageSize + 1, filteredTotal);
  const end   = pageSize === 'all' ? filteredTotal : Math.min(currentPage * pageSize, filteredTotal);

  pi.textContent = filteredTotal > 0
    ? `${start}–${end} / ${filteredTotal} bản ghi`
    : 'Không có dữ liệu';

  const nums = document.getElementById('pageBtns');
  nums.innerHTML = '';

  // Show up to 5 page buttons
  let startP = Math.max(1, currentPage - 2);
  let endP   = Math.min(tp, startP + 4);
  if (endP - startP < 4) startP = Math.max(1, endP - 4);

  for (let p = startP; p <= endP; p++) {
    const btn = document.createElement('button');
    btn.className = 'page-btn' + (p === currentPage ? ' active' : '');
    btn.textContent = p;
    btn.onclick = () => goToPage(p);
    nums.appendChild(btn);
  }

  document.getElementById('btnFirst').disabled = currentPage <= 1;
  document.getElementById('btnPrev').disabled  = currentPage <= 1;
  document.getElementById('btnNext').disabled  = currentPage >= tp;
  document.getElementById('btnLast').disabled  = currentPage >= tp;
}

function goToPage(p) {
  currentPage = Math.max(1, Math.min(p, totalPages()));
  render();
}
function prevPage() { goToPage(currentPage - 1); }
function nextPage() { goToPage(currentPage + 1); }
function changePageSize() {
  const sel = document.getElementById('pageSize');
  pageSize = sel.value === 'all' ? 'all' : parseInt(sel.value);
  currentPage = 1;
  render();
}

/* ════════════════════════════════════════════
   SELECTION
════════════════════════════════════════════ */
function toggleSelectAll(cb) {
  const { rows } = getPageData();
  if (cb.checked) rows.forEach(r => selectedIds.add(r._id));
  else            rows.forEach(r => selectedIds.delete(r._id));
  render();
}

function toggleRowSelect(e, id) {
  e.stopPropagation();
  if (selectedIds.has(id)) selectedIds.delete(id);
  else                      selectedIds.add(id);
  syncDeleteBtn();
  syncCheckAll();
  updateStats();
  document.querySelectorAll(`tr[data-id="${id}"]`).forEach(tr => {
    tr.classList.toggle('selected', selectedIds.has(id));
    const cb = tr.querySelector('.row-cb');
    if (cb) cb.checked = selectedIds.has(id);
  });
}

function syncCheckAll() {
  const cb = document.getElementById('checkAll');
  if (!cb) return;
  const { rows } = getPageData();
  const allChecked = rows.length > 0 && rows.every(r => selectedIds.has(r._id));
  const someChecked = rows.some(r => selectedIds.has(r._id));
  cb.checked = allChecked;
  cb.indeterminate = someChecked && !allChecked;
  syncDeleteBtn();
}

function syncDeleteBtn() {
  const btn = document.getElementById('btnDeleteSelected');
  if (selectedIds.size > 0) {
    btn.style.display = '';
    btn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg> Xóa ${selectedIds.size} hàng`;
  } else {
    btn.style.display = 'none';
  }
}

function deleteSelected() {
  const count = selectedIds.size;
  openConfirm(
    `Bạn có chắc muốn xóa <strong>${count}</strong> bản ghi đã chọn?<br><span style="color:var(--danger);font-size:0.8rem">Hành động này không thể hoàn tác!</span>`,
    () => {
      records = records.filter(r => !selectedIds.has(r._id));
      selectedIds.clear();
      currentPage = Math.min(currentPage, totalPages());
      render();
      toast(`Đã xóa ${count} bản ghi`, 'success');
    }
  );
}

/* ════════════════════════════════════════════
   COPY CELL TO CLIPBOARD
════════════════════════════════════════════ */
async function copyCell(value, colLabel) {
  if (!value) return;
  try {
    await navigator.clipboard.writeText(value);
    showCopyFlash(colLabel, value);
  } catch {
    // Fallback: execCommand
    const ta = document.createElement('textarea');
    ta.value = value;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    showCopyFlash(colLabel, value);
  }
}

function showCopyFlash(colLabel, value) {
  // Dismiss any existing flash
  document.querySelectorAll('.copy-flash').forEach(el => el.remove());

  const flash = document.createElement('div');
  flash.className = 'copy-flash';
  const preview = value.length > 32 ? value.slice(0, 32) + '…' : value;
  flash.innerHTML = `
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
    <span><strong>${colLabel}</strong> đã sao chép</span>
    <span class="copy-preview">${escHtml(preview)}</span>`;
  document.body.appendChild(flash);
  // Animate in
  requestAnimationFrame(() => flash.classList.add('visible'));
  setTimeout(() => {
    flash.classList.remove('visible');
    flash.addEventListener('transitionend', () => flash.remove());
  }, 2000);
}

// Kept as no-ops so HTML element references in the detail panel don't error
function selectRow() {}
function closeDetailPanel() {}
function openDetailPanel() {}
function editCurrentRow() { if (activeRowId) openEditModal(activeRowId); }
function deleteCurrentRow() { if (activeRowId) confirmDeleteRow(activeRowId); }
function togglePassword() {}
function updateEyeIcon() {}
function getTotpFromDetail() {
  const rowId = parseInt(document.getElementById('d2FA').dataset.rowId);
  if (rowId) showTotpModal(rowId);
}

/* ════════════════════════════════════════════
   STATUS CHANGE
════════════════════════════════════════════ */
function changeStatus(event, id) {
  const newStatus = event.target.value;
  const rec = records.find(r => r._id === id);
  if (!rec) return;
  rec.status = newStatus;
  // Update select styling
  event.target.className = `status-select status-${newStatus}`;
  // Refresh detail panel if active
  if (activeRowId === id) openDetailPanel(rec);
  const statusOpt = STATUS_OPTIONS.find(s => s.value === newStatus);
  toast(`Đã cập nhật trạng thái: ${statusOpt?.label}`, 'info');
  updateStats();
}

/* ════════════════════════════════════════════
   SORT
════════════════════════════════════════════ */
function toggleSort(key) {
  if (sortKey === key) {
    sortDir = sortDir === 'asc' ? 'desc' : 'asc';
  } else {
    sortKey = key;
    sortDir = 'asc';
  }
  currentPage = 1;
  render();
}

/* ════════════════════════════════════════════
   SEARCH & FILTER
════════════════════════════════════════════ */
document.getElementById('globalSearch').addEventListener('input', function () {
  searchQuery = this.value.trim();
  document.getElementById('clearSearch').style.display = searchQuery ? '' : 'none';
  currentPage = 1;
  render();
});

document.getElementById('clearSearch').addEventListener('click', function () {
  document.getElementById('globalSearch').value = '';
  searchQuery = '';
  this.style.display = 'none';
  currentPage = 1;
  render();
});

function applyColumnFilter() {
  const col = document.getElementById('filterColumn').value;
  const val = document.getElementById('filterValue').value.trim();
  if (!col || !val) { toast('Vui lòng chọn cột và nhập giá trị lọc', 'error'); return; }
  columnFilter = { col, val };
  currentPage = 1;
  render();
  showActiveFilters();
  document.getElementById('clearFilter').style.display = '';
}

function clearAllFilters() {
  columnFilter = { col: '', val: '' };
  document.getElementById('filterColumn').value = '';
  document.getElementById('filterValue').value  = '';
  document.getElementById('clearFilter').style.display = 'none';
  currentPage = 1;
  render();
  showActiveFilters();
}

function showActiveFilters() {
  const container = document.getElementById('activeFilters');
  if (!columnFilter.col || !columnFilter.val) {
    container.style.display = 'none';
    container.innerHTML = '';
    return;
  }
  const colLabel = COLUMNS.find(c => c.key === columnFilter.col)?.label || columnFilter.col;
  container.style.display = 'flex';
  container.innerHTML = `
    <span style="font-size:0.75rem;color:var(--text-muted)">Đang lọc:</span>
    <span class="filter-tag">
      <strong>${colLabel}</strong>: ${escHtml(columnFilter.val)}
      <button onclick="clearAllFilters()" title="Xóa bộ lọc">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M18 6 6 18M6 6l12 12"/></svg>
      </button>
    </span>`;
}

/* ════════════════════════════════════════════
   STATS
════════════════════════════════════════════ */
function updateStats(filteredTotal) {
  document.getElementById('totalCount').textContent    = records.length;
  document.getElementById('selectedCount').textContent = selectedIds.size;
  document.getElementById('filteredCount').textContent = filteredTotal !== undefined
    ? filteredTotal
    : getFilteredSorted().length;
}

/* ════════════════════════════════════════════
   ADD / EDIT MODAL
════════════════════════════════════════════ */
function openAddModal() {
  editingId = null;
  document.getElementById('modalTitle').textContent = 'Thêm bản ghi mới';
  document.getElementById('modalSaveBtn').innerHTML  = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg> Lưu bản ghi`;
  clearModalForm();
  openModal('modalOverlay');
}

function openEditModal(id) {
  const rec = records.find(r => r._id === id);
  if (!rec) return;
  editingId = id;
  document.getElementById('modalTitle').textContent = 'Chỉnh sửa bản ghi';
  document.getElementById('modalSaveBtn').innerHTML  = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg> Cập nhật`;

  document.getElementById('fMail').value    = rec.mail    || '';
  document.getElementById('fPass').value    = rec.pass    || '';
  document.getElementById('f2FA').value     = rec['2fa']  || '';
  document.getElementById('fName').value    = rec.name    || '';
  document.getElementById('fPhone').value   = rec.phone   || '';
  document.getElementById('fCompany').value = rec.company || '';
  document.getElementById('fAddr').value    = rec.adr     || '';
  document.getElementById('fCity').value    = rec.city    || '';
  document.getElementById('fState').value   = rec.state   || '';
  document.getElementById('fZip').value     = rec.zip     || '';

  openModal('modalOverlay');
}

function clearModalForm() {
  ['fMail','fPass','f2FA','fName','fPhone','fCompany','fAddr','fCity','fState','fZip']
    .forEach(id => { document.getElementById(id).value = ''; document.getElementById(id).classList.remove('error'); });
}

function saveRecord() {
  const mail = document.getElementById('fMail').value.trim();
  const pass = document.getElementById('fPass').value.trim();
  const name = document.getElementById('fName').value.trim();

  // Validation
  let valid = true;
  [['fMail', mail], ['fPass', pass], ['fName', name]].forEach(([id, val]) => {
    const el = document.getElementById(id);
    if (!val) { el.classList.add('error'); valid = false; }
    else      { el.classList.remove('error'); }
  });

  if (!valid) { toast('Vui lòng điền đầy đủ các trường bắt buộc', 'error'); return; }

  const rec = {
    mail:    mail,
    pass:    pass,
    '2fa':   document.getElementById('f2FA').value.trim(),
    name:    name,
    phone:   document.getElementById('fPhone').value.trim(),
    company: document.getElementById('fCompany').value.trim(),
    adr:     document.getElementById('fAddr').value.trim(),
    city:    document.getElementById('fCity').value.trim(),
    state:   document.getElementById('fState').value.trim().toUpperCase(),
    zip:     document.getElementById('fZip').value.trim(),
  };
  // Preserve status when editing
  if (editingId !== null) {
    const existing = records.find(r => r._id === editingId);
    if (existing) rec.status = existing.status || 'pending';
  } else {
    rec.status = 'pending';
  }

  if (editingId !== null) {
    const idx = records.findIndex(r => r._id === editingId);
    if (idx !== -1) records[idx] = { ...records[idx], ...rec };
    toast('Đã cập nhật bản ghi', 'success');
    if (activeRowId === editingId) openDetailPanel(records[idx]);
  } else {
    rec._id = nextId++;
    records.push(rec);
    // Go to last page to show new record
    currentPage = totalPages();
    toast('Đã thêm bản ghi mới', 'success');
  }

  closeModal();
  render();
}

function openModal(overlayId) {
  document.getElementById(overlayId).classList.add('visible');
}

function closeModal() {
  document.getElementById('modalOverlay').classList.remove('visible');
  editingId = null;
}

function closeModalOnOverlay(e) {
  if (e.target === document.getElementById('modalOverlay')) closeModal();
}

/* ════════════════════════════════════════════
   CONFIRM MODAL
════════════════════════════════════════════ */
function openConfirm(msg, cb) {
  document.getElementById('confirmMsg').innerHTML = msg;
  confirmCallback = cb;
  openModal('confirmOverlay');
  document.getElementById('confirmOkBtn').onclick = () => {
    closeConfirm();
    cb();
  };
}

function closeConfirm() {
  document.getElementById('confirmOverlay').classList.remove('visible');
  confirmCallback = null;
}

function closeConfirmOnOverlay(e) {
  if (e.target === document.getElementById('confirmOverlay')) closeConfirm();
}

function confirmDeleteRow(id) {
  const rec = records.find(r => r._id === id);
  if (!rec) return;
  openConfirm(
    `Bạn có chắc muốn xóa bản ghi của <strong>${escHtml(rec.name)}</strong>?<br><span style="color:var(--danger);font-size:0.8rem">Hành động này không thể hoàn tác!</span>`,
    () => {
      records = records.filter(r => r._id !== id);
      selectedIds.delete(id);
      if (activeRowId === id) { activeRowId = null; closeDetailPanel(); }
      currentPage = Math.min(currentPage, totalPages());
      render();
      toast(`Đã xóa bản ghi "${rec.name}"`, 'success');
    }
  );
}

/* ════════════════════════════════════════════
   TOTP 2FA CODE GENERATOR
════════════════════════════════════════════ */

// Decode Base32 string to Uint8Array
function base32Decode(base32) {
  const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const clean = base32.toUpperCase().replace(/[^A-Z2-7]/g, '');
  let bits = 0, value = 0;
  const output = [];
  for (const ch of clean) {
    const idx = ALPHABET.indexOf(ch);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      output.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return new Uint8Array(output);
}

// Generate TOTP using Web Crypto API
async function generateTOTP(secret, digits = 6, period = 30) {
  try {
    const keyBytes = base32Decode(secret);
    if (keyBytes.length === 0) return null;
    const counter = Math.floor(Date.now() / 1000 / period);
    const msg = new ArrayBuffer(8);
    const view = new DataView(msg);
    // Write counter as big-endian 64-bit int
    view.setUint32(4, counter & 0xffffffff);
    view.setUint32(0, Math.floor(counter / 0x100000000));
    const key = await crypto.subtle.importKey(
      'raw', keyBytes, { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']
    );
    const sig = await crypto.subtle.sign('HMAC', key, msg);
    const hash = new Uint8Array(sig);
    const offset = hash[hash.length - 1] & 0x0f;
    const code = (
      ((hash[offset]     & 0x7f) << 24) |
      ((hash[offset + 1] & 0xff) << 16) |
      ((hash[offset + 2] & 0xff) <<  8) |
       (hash[offset + 3] & 0xff)
    ) % Math.pow(10, digits);
    return String(code).padStart(digits, '0');
  } catch (e) {
    return null;
  }
}

// Remaining seconds in current TOTP window
function totpSecondsLeft(period = 30) {
  return period - (Math.floor(Date.now() / 1000) % period);
}

let totpTimerInterval = null;

async function showTotpModal(rowId) {
  const rec = records.find(r => r._id === rowId);
  if (!rec || !rec['2fa']) { toast('Không có dữ liệu 2FA', 'error'); return; }

  const overlay = document.getElementById('totpOverlay');
  const nameEl  = document.getElementById('totpName');
  const rawEl   = document.getElementById('totpRaw');
  const codeEl  = document.getElementById('totpCode');
  const timerEl = document.getElementById('totpTimer');
  const ringEl  = document.getElementById('totpRing');
  const statusEl= document.getElementById('totpStatus');

  nameEl.textContent = rec.name || rec.mail;
  rawEl.textContent  = rec['2fa'];

  overlay.classList.add('visible');
  overlay.dataset.rowId = rowId;

  // Clear existing timer
  if (totpTimerInterval) clearInterval(totpTimerInterval);

  const rawSecret = rec['2fa'].replace(/\s/g, '');

  async function refreshCode() {
    const code = await generateTOTP(rawSecret);
    const left  = totpSecondsLeft();
    const pct   = (left / 30) * 100;

    if (code) {
      codeEl.textContent = code.slice(0,3) + ' ' + code.slice(3);
      statusEl.textContent = 'TOTP hợp lệ';
      statusEl.className = 'totp-status totp-ok';
    } else {
      codeEl.textContent = '— — —';
      statusEl.textContent = 'Dùng mã backup';
      statusEl.className = 'totp-status totp-warn';
      // Show backup codes
      const parts = rec['2fa'].trim().split(/\s+/);
      if (parts.length > 1) {
        rawEl.innerHTML = parts.map((p,i) =>
          `<span class="backup-code">${p}</span>`
        ).join(' ');
      }
    }

    timerEl.textContent = left + 's';
    // SVG ring: circumference ~ 69.1 (r=11)
    const dashoffset = 69.1 * (1 - pct / 100);
    ringEl.style.strokeDashoffset = dashoffset;
    ringEl.style.stroke = left <= 5 ? 'var(--danger)' : left <= 10 ? 'var(--warning)' : 'var(--success)';
  }

  await refreshCode();
  totpTimerInterval = setInterval(refreshCode, 1000);
}

function closeTotpModal() {
  document.getElementById('totpOverlay').classList.remove('visible');
  if (totpTimerInterval) { clearInterval(totpTimerInterval); totpTimerInterval = null; }
}

function closeTotpOnOverlay(e) {
  if (e.target === document.getElementById('totpOverlay')) closeTotpModal();
}

async function copyTotpCode() {
  const code = document.getElementById('totpCode').textContent.replace(/\s/g,'');
  if (!code || code.includes('—')) return;
  try {
    await navigator.clipboard.writeText(code);
    toast('Đã sao chép code: ' + code, 'success');
  } catch {
    toast('Code: ' + code, 'info');
  }
}

// Detail panel 2FA button
async function getTotpFromDetail() {
  const rowId = parseInt(document.getElementById('d2FA').dataset.rowId);
  if (rowId) showTotpModal(rowId);
}

/* ════════════════════════════════════════════
   KEYBOARD SHORTCUTS
════════════════════════════════════════════ */
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (document.getElementById('confirmOverlay').classList.contains('visible')) { closeConfirm(); return; }
    if (document.getElementById('modalOverlay').classList.contains('visible'))   { closeModal();   return; }
    if (activeRowId) { activeRowId = null; closeDetailPanel(); render(); }
  }
  // Ctrl+N = Add new
  if ((e.ctrlKey || e.metaKey) && e.key === 'n') { e.preventDefault(); openAddModal(); }
  // Ctrl+F = Focus search
  if ((e.ctrlKey || e.metaKey) && e.key === 'f') { e.preventDefault(); document.getElementById('globalSearch').focus(); }
});

/* ════════════════════════════════════════════
   IMPORT / EXPORT CSV
════════════════════════════════════════════ */
function exportCSV() {
  const headers = COLUMNS.map(c => c.label).join('\t');
  const rows = records.map(r =>
    COLUMNS.map(c => `"${String(r[c.key] || '').replace(/"/g, '""')}"`).join('\t')
  );
  const content = [headers, ...rows].join('\n');
  const blob = new Blob(['\uFEFF' + content], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url;
  a.download = `data_export_${new Date().toISOString().slice(0,10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  toast('Đã xuất CSV thành công', 'success');
}

function importCSV(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function (e) {
    const text = e.target.result.replace(/^\uFEFF/, '');
    const lines = text.split('\n').filter(l => l.trim());
    if (lines.length < 2) { toast('File CSV không hợp lệ hoặc không có dữ liệu', 'error'); return; }

    // Auto-detect delimiter
    const delim = lines[0].includes('\t') ? '\t' : ',';
    const parseCSVLine = (line) => {
      const result = [];
      let cur = ''; let inQ = false;
      for (const ch of line) {
        if (ch === '"') { inQ = !inQ; }
        else if (ch === delim && !inQ) { result.push(cur); cur = ''; }
        else cur += ch;
      }
      result.push(cur);
      return result.map(v => v.trim().replace(/^"|"$/g, ''));
    };

    const colKeys = COLUMNS.map(c => c.key);
    let added = 0;

    lines.slice(1).forEach(line => {
      const cells = parseCSVLine(line);
      if (cells.length < 2) return;
      const rec = { _id: nextId++ };
      colKeys.forEach((k, i) => { rec[k] = cells[i] || ''; });
      if (!rec.mail && !rec.name) return;
      records.push(rec);
      added++;
    });

    event.target.value = '';
    render();
    toast(`Đã nhập ${added} bản ghi từ CSV`, 'success');
  };
  reader.readAsText(file, 'UTF-8');
}

/* ════════════════════════════════════════════
   TOAST
════════════════════════════════════════════ */
function toast(msg, type = 'info') {
  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  const container = document.getElementById('toastContainer');
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.innerHTML = `<span class="toast-icon">${icons[type]}</span><span>${msg}</span>`;
  container.appendChild(el);
  setTimeout(() => {
    el.classList.add('hide');
    el.addEventListener('animationend', () => el.remove());
  }, 3200);
}

/* ════════════════════════════════════════════
   MAIN RENDER
════════════════════════════════════════════ */
function render() {
  renderHeader();
  renderBody();
  syncDeleteBtn();
}

// Init
render();
toast('Tải dữ liệu thành công — 5 bản ghi', 'success');
