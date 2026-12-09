'use strict';
/* =====================================================================
 * SỔ TIỀN — PWA quản lý tiền cá nhân + quỹ chung
 * Offline-first: mọi thao tác ghi ngay vào máy, đồng bộ nền lên Google Sheet.
 * ===================================================================== */

/* ============================ CONFIG ============================ */
const CONFIG = {
  APP_NAME: 'Sổ Tiền',
  VERSION: '1.0.2', // đổi cùng lúc với VERSION trong sw.js khi cập nhật code
  STORAGE_PREFIX: 'sotien.v1.',
  CURRENCY: '₫',

  // Danh mục chi
  EXPENSE_CATEGORIES: [
    { id: 'an-uong', name: 'Ăn uống', icon: 'utensils', color: '#EA580C' },
    { id: 'di-lai', name: 'Đi lại', icon: 'car', color: '#2563EB' },
    { id: 'y-te', name: 'Y tế', icon: 'pill', color: '#DC2626' },
    { id: 'cun-cung', name: 'Cún cưng', icon: 'paw', color: '#A16207' },
    { id: 'hang-ngay', name: 'Chi tiêu hàng ngày', icon: 'basket', color: '#0D9488' },
    { id: 'khac', name: 'Khác', icon: 'dots', color: '#64748B' },
  ],
  // Danh mục thu
  INCOME_CATEGORIES: [
    { id: 'luong', name: 'Lương', icon: 'briefcase', color: '#059669' },
    { id: 'quy-chung', name: 'Nộp quỹ chung', icon: 'heart', color: '#7C3AED' },
    { id: 'tong-ket-quy', name: 'Tổng kết quỹ chung', icon: 'check', color: '#7C3AED' },
    { id: 'thu-khac', name: 'Thu khác', icon: 'trend', color: '#0891B2' },
  ],
  SETTLE_CATEGORY: 'tong-ket-quy',
  SHARED_INCOME_CATEGORIES: ['quy-chung', 'tong-ket-quy'], // chọn danh mục này thì tự bật "Chung"

  ACCOUNT_KINDS: {
    bank: { name: 'Ngân hàng', icon: 'bank', color: '#0F766E' },
    wallet: { name: 'Ví điện tử', icon: 'phone', color: '#2563EB' },
    saving: { name: 'Tiết kiệm', icon: 'piggy', color: '#B45309' },
    cash: { name: 'Tiền mặt', icon: 'cash', color: '#475569' },
  },

  // Đồng bộ
  SYNC_DEBOUNCE_MS: 1200,
  SYNC_INTERVAL_MS: 60000,
  REQUEST_TIMEOUT_MS: 25000,

  RECENT_TX_ON_HOME: 6,
};

/* ============================ Icons ============================ */
const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 1 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z"/>',
  grid: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>',
  chevL: '<path d="m15 18-6-6 6-6"/>',
  chevR: '<path d="m9 18 6-6-6-6"/>',
  sync: '<path d="M21 12a9 9 0 0 1-15.5 6.2L3 16M3 12a9 9 0 0 1 15.5-6.2L21 8M21 3v5h-5M3 21v-5h5"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>',
  edit: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  wallet: '<path d="M3 7a2 2 0 0 1 2-2h13v4M3 7v11a2 2 0 0 0 2 2h15V9H5a2 2 0 0 1-2-2zM16 14h.01"/>',
  bank: '<path d="M3 10 12 4l9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 21h18"/>',
  phone: '<path d="M7 3h10a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2"/>',
  piggy: '<path d="M19 11c0-3.9-3.6-7-8-7S3 7.1 3 11c0 2.1 1 4 2.7 5.3L6 20h3l.6-1.6c.9.2 1.9.2 2.8 0L13 20h3l.4-3.4c1.2-.8 2.1-1.9 2.4-3.1H21v-3h-2.1M15 9.5h.01"/>',
  cash: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
  utensils: '<path d="M4 3v7a3 3 0 0 0 3 3v8M10 3v7a3 3 0 0 1-3 3M7 3v6M18 21V3c-2.2 0-4 2.5-4 6v5h4"/>',
  car: '<path d="M5 16 6.5 9.5A2 2 0 0 1 8.4 8h7.2a2 2 0 0 1 1.9 1.5L19 16M4 16h16v3h-3v-1.5H7V19H4zM7.5 13h.01M16.5 13h.01"/>',
  pill: '<path d="M10.5 20.5a5 5 0 0 1-7-7l6-6a5 5 0 0 1 7 7zM7 10l7 7"/><path d="M17 3v6M14 6h6"/>',
  paw: '<circle cx="5" cy="10" r="1.8"/><circle cx="9" cy="5.5" r="1.8"/><circle cx="15" cy="5.5" r="1.8"/><circle cx="19" cy="10" r="1.8"/><path d="M12 12c-3 0-6 4-6 6.5 0 1.5 1.2 2.5 2.7 2.5 1.2 0 2.1-.6 3.3-.6s2.1.6 3.3.6c1.5 0 2.7-1 2.7-2.5C18 16 15 12 12 12z"/>',
  basket: '<path d="M3 9h18M5 9l1.5 10.2a1 1 0 0 0 1 .8h9a1 1 0 0 0 1-.8L19 9M9 9l3-5 3 5M10 13v3M14 13v3"/>',
  dots: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
  transfer: '<path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>',
  lend: '<path d="M7 17 17 7M8 7h9v9"/>',
  repay: '<path d="M17 7 7 17M16 17H7V8"/>',
  adjust: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
  scale: '<path d="M12 3v18M7 21h10M3 7h18M6 7l-3 7a3 3 0 0 0 6 0zM18 7l-3 7a3 3 0 0 0 6 0z"/>',
  coins: '<circle cx="9" cy="9" r="6"/><path d="M15.5 9.3A6 6 0 1 1 9.3 15.5M9 6.5v5M7 9h4"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  settings: '<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="15" cy="6" r="2" fill="#fff"/><circle cx="8" cy="12" r="2" fill="#fff"/><circle cx="17" cy="18" r="2" fill="#fff"/>',
  download: '<path d="M12 4v12M6 10l6 6 6-6M4 20h16"/>',
  upload: '<path d="M12 20V8M6 14l6-6 6 6M4 4h16"/>',
  alert: '<path d="M12 9v4M12 17h.01M10.3 3.9 2 18a2 2 0 0 0 1.7 3h16.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  trend: '<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18"/>',
  cloud: '<path d="M7 18a5 5 0 1 1 .9-9.9A6 6 0 0 1 19 10a4 4 0 0 1-1 8z"/>',
  cloudOff: '<path d="M3 3l18 18M9 5.5A6 6 0 0 1 19 10a4 4 0 0 1 2 6.5M17 18H7a5 5 0 0 1-2.8-9.1"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
};
const icon = (name, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;

/* ============================ Utils ============================ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'id-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const NF = new Intl.NumberFormat('vi-VN');
const money = (n, opt = {}) => {
  const v = Math.round(Number(n) || 0);
  const pre = v < 0 ? '−' : opt.sign && v > 0 ? '+' : '';
  return `${pre}${NF.format(Math.abs(v))}${opt.noUnit ? '' : ' ' + CONFIG.CURRENCY}`;
};
const moneyShort = (n) => {
  const v = Number(n) || 0, a = Math.abs(v), s = v < 0 ? '−' : '';
  if (a >= 1e9) return s + (a / 1e9).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + ' tỷ';
  if (a >= 1e6) return s + (a / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + 'tr';
  if (a >= 1e3) return s + (a / 1e3).toLocaleString('vi-VN', { maximumFractionDigits: 0 }) + 'k';
  return s + a;
};
const pad = (n) => String(n).padStart(2, '0');
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const todayStr = () => ymd(new Date());
const monthOf = (d) => String(d || '').slice(0, 7);
const thisMonth = () => monthOf(todayStr());
const monthLabel = (m) => { const [y, mo] = m.split('-'); return `Tháng ${Number(mo)}/${y}`; };
const shiftMonth = (m, k) => {
  let [y, mo] = m.split('-').map(Number);
  mo += k;
  while (mo < 1) { mo += 12; y--; }
  while (mo > 12) { mo -= 12; y++; }
  return `${y}-${pad(mo)}`;
};
const WD = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
const dayLabel = (d) => {
  if (d === todayStr()) return 'Hôm nay';
  const y = new Date(); y.setDate(y.getDate() - 1);
  if (d === ymd(y)) return 'Hôm qua';
  const dt = new Date(d + 'T00:00:00');
  return `${WD[dt.getDay()]}, ${dt.getDate()}/${dt.getMonth() + 1}`;
};
const shortDate = (d) => { const dt = new Date(d + 'T00:00:00'); return `${pad(dt.getDate())}/${pad(dt.getMonth() + 1)}/${dt.getFullYear()}`; };
const relTime = (ts) => {
  if (!ts) return 'chưa bao giờ';
  const s = Math.round((Date.now() - ts) / 1000);
  if (s < 60) return 'vừa xong';
  if (s < 3600) return `${Math.floor(s / 60)} phút trước`;
  if (s < 86400) return `${Math.floor(s / 3600)} giờ trước`;
  return `${Math.floor(s / 86400)} ngày trước`;
};

/** Hiểu các kiểu nhập: 50000, 50.000, 50k, 20.428k, 1.5tr, 4tr3, 4tr350, -200k */
function parseAmount(raw) {
  let s = String(raw ?? '').toLowerCase().replace(/\s+/g, '').replace(/đ|₫|vnd/g, '');
  if (!s) return 0;
  let sign = 1;
  if (s[0] === '-' || s[0] === '−') { sign = -1; s = s.slice(1); }
  if (s[0] === '+') s = s.slice(1);
  let m;
  if ((m = s.match(/^(\d+(?:[.,]\d+)?)(?:tr|m|triệu)(\d{0,3})$/))) {
    let v = parseFloat(m[1].replace(',', '.')) * 1e6;
    if (m[2]) v += parseInt(m[2].padEnd(3, '0'), 10) * 1000;
    return sign * Math.round(v);
  }
  if ((m = s.match(/^(\d+)[.,](\d{1,2})k$/))) return sign * Math.round(parseFloat(m[1] + '.' + m[2]) * 1000);
  if ((m = s.match(/^([\d.]+(?:,\d+)?)k$/))) return sign * Math.round(parseFloat(m[1].replace(/\./g, '').replace(',', '.')) * 1000);
  if (/^[\d.,]+$/.test(s)) return sign * (parseInt(s.replace(/[.,]/g, ''), 10) || 0);
  return NaN;
}
const parseQty = (raw) => parseFloat(String(raw ?? '').replace(',', '.')) || 0;

/* ============================ Local DB ============================ */
const TABLES = ['accounts', 'tx', 'earmarks', 'gold'];
const FIELD_TYPES = {
  accounts: { opening: 'n', sort: 'n', archived: 'b', lastCheck: 'n', lastCheckAmount: 'n' },
  tx: { amount: 'n', shared: 'b', noBalance: 'b' },
  earmarks: { amount: 'n', sort: 'n' },
  gold: { qty: 'n', price: 'n' },
};

const DB = {
  data: {},
  outbox: {},
  meta: {},
  version: 0,

  load() {
    const P = CONFIG.STORAGE_PREFIX;
    const read = (k, d) => { try { return JSON.parse(localStorage.getItem(P + k)) || d; } catch { return d; } };
    this.data = read('data', {});
    TABLES.forEach((t) => { if (!this.data[t]) this.data[t] = {}; });
    this.outbox = read('outbox', {});
    this.meta = Object.assign({ lastSync: 0, apiUrl: '', token: '', lastSyncAt: 0 }, read('meta', {}));
  },
  save() {
    const P = CONFIG.STORAGE_PREFIX;
    localStorage.setItem(P + 'data', JSON.stringify(this.data));
    localStorage.setItem(P + 'outbox', JSON.stringify(this.outbox));
    localStorage.setItem(P + 'meta', JSON.stringify(this.meta));
    this.version++;
  },
  all(t) { return Object.values(this.data[t]).filter((r) => !r.deleted); },
  get(t, id) { const r = this.data[t][id]; return r && !r.deleted ? r : null; },
  put(t, row) {
    const r = { ...row, id: row.id || uid(), updatedAt: Math.max(Date.now(), (this.data[t][row.id]?.updatedAt || 0) + 1), deleted: !!row.deleted };
    this.data[t][r.id] = r;
    this.outbox[`${t}:${r.id}`] = { table: t, row: r };
    this.save();
    Sync.schedule();
    App.refresh();
    return r;
  },
  remove(t, id) {
    const r = this.data[t][id];
    if (r) this.put(t, { ...r, deleted: true });
  },
  pendingCount() { return Object.keys(this.outbox).length; },
  normalize(t, row) {
    const types = FIELD_TYPES[t] || {};
    const r = { ...row, updatedAt: Number(row.updatedAt) || 0, deleted: row.deleted === true || row.deleted === 'TRUE' };
    Object.entries(types).forEach(([k, ty]) => {
      if (ty === 'n') r[k] = Number(r[k]) || 0;
      if (ty === 'b') r[k] = r[k] === true || r[k] === 'TRUE' || r[k] === 'true';
    });
    return r;
  },
  merge(changes) {
    let n = 0;
    TABLES.forEach((t) => {
      (changes?.[t] || []).forEach((raw) => {
        if (!raw || !raw.id) return;
        if (this.outbox[`${t}:${raw.id}`]) return; // thay đổi trên máy chưa gửi: ưu tiên máy
        const row = this.normalize(t, raw);
        const cur = this.data[t][row.id];
        if (!cur || row.updatedAt >= (cur.updatedAt || 0)) { this.data[t][row.id] = row; n++; }
      });
    });
    return n;
  },
};

/* ============================ Sync ============================ */
const Sync = {
  state: 'idle', // local | offline | syncing | pending | synced | error
  error: '',
  timer: null,
  running: false,
  again: false,

  configured() { return !!(DB.meta.apiUrl && DB.meta.token); },

  start() {
    this.updateState();
    this.schedule(300);
    setInterval(() => this.run(), CONFIG.SYNC_INTERVAL_MS);
    window.addEventListener('online', () => this.schedule(200));
    window.addEventListener('offline', () => this.updateState());
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') this.schedule(200);
      else this.flushBeacon();
    });
  },

  schedule(delay = CONFIG.SYNC_DEBOUNCE_MS) {
    clearTimeout(this.timer);
    this.updateState();
    this.timer = setTimeout(() => this.run(), delay);
  },

  updateState() {
    if (this.running) this.state = 'syncing';
    else if (!this.configured()) this.state = 'local';
    else if (!navigator.onLine) this.state = 'offline';
    else if (this.state === 'error') { /* giữ lỗi tới lần chạy sau */ }
    else this.state = DB.pendingCount() ? 'pending' : 'synced';
    App.renderSyncChip();
  },

  // Khi app bị ẩn/đóng: bắn nốt thay đổi lên server (không chờ phản hồi)
  flushBeacon() {
    if (!this.configured() || !DB.pendingCount() || !navigator.sendBeacon) return;
    try {
      const body = JSON.stringify({ token: DB.meta.token, since: DB.meta.lastSync, ops: Object.values(DB.outbox) });
      navigator.sendBeacon(DB.meta.apiUrl, new Blob([body], { type: 'text/plain;charset=utf-8' }));
    } catch { /* bỏ qua */ }
  },

  async request(body) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), CONFIG.REQUEST_TIMEOUT_MS);
    try {
      const res = await fetch(DB.meta.apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(body),
        signal: ctrl.signal,
        redirect: 'follow',
      });
      if (!res.ok) throw new Error(`Server trả về lỗi HTTP ${res.status}. Kiểm tra lại URL (phải là link /exec của bản triển khai).`);
      const text = await res.text();
      let json;
      try { json = JSON.parse(text); } catch {
        throw new Error('Server trả về trang web thay vì dữ liệu. Thường do mục "Người có quyền truy cập" chưa đặt là "Bất kỳ ai", hoặc "Thực thi dưới tên" chưa đặt là "Tôi".');
      }
      if (!json.ok) {
        if (json.error === 'unauthorized') throw new Error('Sai TOKEN. Nếu bạn đã sửa TOKEN sau khi triển khai, phải tạo phiên bản mới: Triển khai → Quản lý triển khai → ✏️ → Phiên bản: Phiên bản mới → Triển khai.');
        throw new Error(json.error || 'Lỗi server');
      }
      return json;
    } catch (e) {
      if (e.name === 'AbortError') throw new Error('Hết thời gian chờ server phản hồi.');
      if (e instanceof TypeError) throw new Error('Không gọi được server. Thường do mục "Người có quyền truy cập" chưa đặt là "Bất kỳ ai" (không phải "Bất kỳ ai có tài khoản Google"), hoặc URL không phải link /exec.');
      throw e;
    } finally {
      clearTimeout(t);
    }
  },

  async run() {
    clearTimeout(this.timer);
    if (!this.configured() || !navigator.onLine) { this.updateState(); return; }
    if (this.running) { this.again = true; return; }
    this.running = true;
    this.updateState();
    const ops = Object.values(DB.outbox);
    try {
      const json = await this.request({ token: DB.meta.token, action: 'sync', since: DB.meta.lastSync, ops });
      ops.forEach((op) => {
        const k = `${op.table}:${op.row.id}`;
        if (DB.outbox[k] && DB.outbox[k].row.updatedAt === op.row.updatedAt) delete DB.outbox[k];
      });
      const changed = DB.merge(json.changes);
      DB.meta.lastSync = json.serverTime;
      DB.meta.lastSyncAt = Date.now();
      DB.save();
      this.state = 'ok';
      this.error = '';
      if (changed) App.refresh();
    } catch (e) {
      this.state = 'error';
      this.error = e.message || String(e);
    } finally {
      this.running = false;
      if (this.state === 'ok') this.state = 'idle';
      this.updateState();
      if (this.again) { this.again = false; this.schedule(300); }
    }
  },
};

/* ============================ Calculations ============================ */
const catById = (id) =>
  CONFIG.EXPENSE_CATEGORIES.find((c) => c.id === id) ||
  CONFIG.INCOME_CATEGORIES.find((c) => c.id === id) ||
  { id: id || 'khac', name: id || 'Khác', icon: 'dots', color: '#64748B' };

const Calc = {
  accounts(includeArchived = false) {
    return DB.all('accounts')
      .filter((a) => includeArchived || !a.archived)
      .sort((a, b) => (a.sort || 0) - (b.sort || 0) || String(a.name).localeCompare(b.name));
  },
  accountName(id) { return DB.data.accounts[id]?.name || '—'; },
  txs() {
    return DB.all('tx').sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.updatedAt || 0) - (a.updatedAt || 0));
  },
  /** Ảnh hưởng của 1 giao dịch lên số dư từng tài khoản */
  effects(t) {
    const a = Number(t.amount) || 0;
    switch (t.type) {
      case 'expense': return [[t.accountId, -a]];
      case 'income': return [[t.accountId, a]];
      case 'transfer': return [[t.accountId, -a], [t.toAccountId, a]];
      case 'lend': return t.noBalance ? [] : [[t.accountId, -a]];
      case 'repay': return [[t.accountId, a]];
      case 'adjust': return [[t.accountId, a]];
      default: return [];
    }
  },
  balances() {
    const b = {};
    DB.all('accounts').forEach((acc) => { b[acc.id] = Number(acc.opening) || 0; });
    DB.all('tx').forEach((t) => this.effects(t).forEach(([id, v]) => { if (id in b) b[id] += v; }));
    DB.all('gold').forEach((g) => { if (g.accountId && g.accountId in b) b[g.accountId] -= g.qty * g.price; });
    return b;
  },
  earmarkTotals() {
    const m = {};
    DB.all('earmarks').forEach((e) => { m[e.accountId] = (m[e.accountId] || 0) + (Number(e.amount) || 0); });
    return m;
  },
  hasActivity(accountId) {
    return DB.all('tx').some((t) => this.effects(t).some(([id]) => id === accountId)) || DB.all('gold').some((g) => g.accountId === accountId);
  },
  loans() {
    const people = {};
    DB.all('tx').filter((t) => t.type === 'lend' || t.type === 'repay').forEach((t) => {
      const key = String(t.person || '?').trim();
      const p = people[key] || (people[key] = { person: key, lent: 0, repaid: 0, items: [] });
      if (t.type === 'lend') p.lent += t.amount; else p.repaid += t.amount;
      p.items.push(t);
    });
    return Object.values(people)
      .map((p) => ({ ...p, outstanding: p.lent - p.repaid, items: p.items.sort((a, b) => (b.date || '').localeCompare(a.date || '')) }))
      .sort((a, b) => b.outstanding - a.outstanding);
  },
  gold() {
    const lots = DB.all('gold').sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    const qty = lots.reduce((s, g) => s + g.qty, 0);
    const cost = lots.reduce((s, g) => s + g.qty * g.price, 0);
    return { lots, qty, cost, avg: qty ? cost / qty : 0 };
  },
  monthSummary(m) {
    const r = { income: 0, expense: 0, expShared: 0, expPersonal: 0, byCat: {} };
    DB.all('tx').filter((t) => monthOf(t.date) === m).forEach((t) => {
      if (t.type === 'income') r.income += t.amount;
      if (t.type === 'expense') {
        r.expense += t.amount;
        if (t.shared) r.expShared += t.amount; else r.expPersonal += t.amount;
        r.byCat[t.category] = (r.byCat[t.category] || 0) + t.amount;
      }
    });
    return r;
  },
  shared(m) {
    const all = DB.all('tx');
    const expenses = all.filter((t) => t.type === 'expense' && t.shared && monthOf(t.date) === m);
    const contributions = all.filter((t) => t.type === 'income' && t.shared && t.category !== CONFIG.SETTLE_CATEGORY && monthOf(t.date) === m);
    const settlements = all.filter((t) => t.type === 'income' && t.category === CONFIG.SETTLE_CATEGORY && (t.settleMonth || monthOf(t.date)) === m);
    const sum = (arr) => arr.reduce((s, t) => s + t.amount, 0);
    const byCat = {};
    expenses.forEach((t) => { byCat[t.category] = (byCat[t.category] || 0) + t.amount; });
    const exp = sum(expenses), contrib = sum(contributions), settled = sum(settlements);
    return { expenses, contributions, settlements, byCat, exp, contrib, settled, remaining: exp - contrib - settled };
  },
};

/* ============================ UI helpers ============================ */
const Toast = {
  show(msg, kind = 'ok') {
    const wrap = $('#toast');
    const el = document.createElement('div');
    el.className = `toast toast-${kind}`;
    el.innerHTML = `${icon(kind === 'err' ? 'alert' : 'check')}<span>${esc(msg)}</span>`;
    wrap.appendChild(el);
    requestAnimationFrame(() => el.classList.add('show'));
    setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 300); }, kind === 'err' ? 6000 : 2400);
  },
};

const Sheet = {
  open(html) {
    const root = $('#sheet');
    root.innerHTML = `<div class="sheet-backdrop" data-act="closeSheet"></div><div class="sheet-panel" role="dialog" aria-modal="true"><div class="sheet-grip"></div><div class="sheet-body">${html}</div></div>`;
    root.classList.add('open');
    document.body.classList.add('no-scroll');
    requestAnimationFrame(() => root.classList.add('show'));
  },
  replace(html) { const b = $('#sheet .sheet-body'); if (b) b.innerHTML = html; },
  close() {
    const root = $('#sheet');
    root.classList.remove('show');
    document.body.classList.remove('no-scroll');
    setTimeout(() => { if (!root.classList.contains('show')) { root.classList.remove('open'); root.innerHTML = ''; } }, 250);
  },
  confirm(message, okLabel = 'Xoá', danger = true) {
    return new Promise((resolve) => {
      Sheet._resolve = resolve;
      Sheet.open(`
        <div class="confirm">
          <div class="confirm-ic ${danger ? 'danger' : ''}">${icon(danger ? 'trash' : 'check')}</div>
          <p>${esc(message)}</p>
          <div class="row-btns">
            <button class="btn btn-ghost" data-act="confirmNo">Huỷ</button>
            <button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-act="confirmYes">${esc(okLabel)}</button>
          </div>
        </div>`);
    });
  },
};

const accountOptions = (selected, { allowEmpty = false, emptyLabel = '— Không chọn —', exclude = '' } = {}) =>
  (allowEmpty ? `<option value="">${esc(emptyLabel)}</option>` : '') +
  Calc.accounts().filter((a) => a.id !== exclude).map((a) => `<option value="${a.id}" ${a.id === selected ? 'selected' : ''}>${esc(a.name)}</option>`).join('');

const defaultAccountId = () => {
  const accs = Calc.accounts();
  return (accs.find((a) => a.kind === 'bank') || accs[0] || {}).id || '';
};

const amountField = (name, value, label = 'Số tiền', hint = 'VD: 50k · 1.5tr · 4tr3 · 120000') => `
  <label class="field amount-field">
    <span class="field-label">${label}</span>
    <input class="amount-input" name="${name}" value="${esc(value ?? '')}" autocomplete="off" inputmode="text" placeholder="0" data-amount>
    <span class="amount-preview" data-preview>${hint}</span>
    <span class="quick-chips">
      <button type="button" class="chip" data-act="amtAppend" data-v="000">000</button>
      <button type="button" class="chip" data-act="amtAppend" data-v="k">k</button>
      <button type="button" class="chip" data-act="amtAppend" data-v="tr">tr</button>
      <button type="button" class="chip" data-act="amtClear">Xoá</button>
    </span>
  </label>`;

const progressBar = (part, total, cls = '') => {
  const pct = total > 0 ? Math.min(100, Math.max(0, (part / total) * 100)) : 0;
  return `<div class="bar ${cls}"><span style="width:${pct.toFixed(1)}%"></span></div>`;
};

const emptyState = (ic, title, text, action = '') => `
  <div class="empty">
    <div class="empty-ic">${icon(ic)}</div>
    <h3>${esc(title)}</h3>
    <p>${esc(text)}</p>
    ${action}
  </div>`;

const monthSwitcher = (m, act) => `
  <div class="month-switch">
    <button class="icon-btn" data-act="${act}" data-k="-1" aria-label="Tháng trước">${icon('chevL')}</button>
    <span>${monthLabel(m)}</span>
    <button class="icon-btn" data-act="${act}" data-k="1" aria-label="Tháng sau">${icon('chevR')}</button>
  </div>`;

function txVisual(t) {
  const amt = Number(t.amount) || 0;
  switch (t.type) {
    case 'expense': { const c = catById(t.category); return { ic: c.icon, color: c.color, title: c.name, amount: -amt, sub: Calc.accountName(t.accountId) }; }
    case 'income': { const c = catById(t.category); return { ic: c.icon, color: c.color, title: c.name, amount: amt, sub: Calc.accountName(t.accountId) }; }
    case 'transfer': return { ic: 'transfer', color: '#475569', title: 'Chuyển khoản', amount: 0, display: money(amt), sub: `${Calc.accountName(t.accountId)} → ${Calc.accountName(t.toAccountId)}` };
    case 'lend': return { ic: 'lend', color: '#B45309', title: `Cho ${t.person} mượn`, amount: t.noBalance ? 0 : -amt, display: t.noBalance ? money(amt) : null, sub: t.noBalance ? 'Khoản cũ · không trừ số dư' : Calc.accountName(t.accountId) };
    case 'repay': return { ic: 'repay', color: '#059669', title: `${t.person} trả nợ`, amount: amt, sub: Calc.accountName(t.accountId) };
    case 'adjust': return { ic: 'adjust', color: '#64748B', title: 'Điều chỉnh số dư', amount: amt, sub: Calc.accountName(t.accountId) };
    default: return { ic: 'dots', color: '#64748B', title: t.type, amount: amt, sub: '' };
  }
}

function txRow(t, { showDate = false } = {}) {
  const v = txVisual(t);
  const amtText = v.display || money(v.amount, { sign: true });
  const cls = v.display ? 'neutral' : v.amount < 0 ? 'neg' : v.amount > 0 ? 'pos' : 'neutral';
  const sub = [showDate ? shortDate(t.date) : '', t.note ? esc(t.note) : esc(v.sub)].filter(Boolean).join(' · ');
  return `
    <button class="tx" data-act="editTx" data-id="${t.id}">
      <span class="tx-ic" style="--c:${v.color}">${icon(v.ic)}</span>
      <span class="tx-main">
        <span class="tx-title">${esc(v.title)}${t.shared ? '<span class="tag tag-shared">Chung</span>' : ''}</span>
        <span class="tx-sub">${sub}</span>
      </span>
      <span class="tx-amt ${cls}">${amtText}</span>
    </button>`;
}

function txGroups(list) {
  if (!list.length) return '';
  const groups = {};
  list.forEach((t) => { (groups[t.date] || (groups[t.date] = [])).push(t); });
  return Object.keys(groups).sort().reverse().map((d) => {
    const net = groups[d].reduce((s, t) => s + txVisual(t).amount, 0);
    return `
      <div class="group">
        <div class="group-head"><span>${dayLabel(d)}</span><span class="${net < 0 ? 'neg' : net > 0 ? 'pos' : ''}">${net ? money(net, { sign: true }) : ''}</span></div>
        <div class="card list">${groups[d].map((t) => txRow(t)).join('')}</div>
      </div>`;
  }).join('');
}

function catBreakdown(byCat, total) {
  const rows = Object.entries(byCat).sort((a, b) => b[1] - a[1]);
  if (!rows.length) return '';
  return `<div class="card pad breakdown">${rows.map(([id, v]) => {
    const c = catById(id);
    const pct = total ? (v / total) * 100 : 0;
    return `
      <div class="bd-row">
        <span class="bd-ic" style="--c:${c.color}">${icon(c.icon)}</span>
        <div class="bd-main">
          <div class="bd-top"><span>${esc(c.name)}</span><span class="num">${money(v)}</span></div>
          <div class="bar thin"><span style="width:${pct.toFixed(1)}%;background:${c.color}"></span></div>
        </div>
        <span class="bd-pct">${pct.toFixed(0)}%</span>
      </div>`;
  }).join('')}</div>`;
}

/* ============================ Views ============================ */
const Views = {
  home() {
    const accs = Calc.accounts();
    if (!accs.length) {
      return {
        title: CONFIG.APP_NAME,
        html: `<div class="hero"><div class="hero-label">Chào mừng</div><div class="hero-big">${CONFIG.APP_NAME}</div><div class="hero-note">Quản lý tiền ở mọi tài khoản và quỹ chung, dùng được cả khi mất mạng.</div></div>
          <div class="content">
            ${emptyState('wallet', 'Bắt đầu thiết lập', 'Kết nối Google Sheet để đồng bộ (dữ liệu sẽ tự tải về), hoặc tạo tài khoản đầu tiên.',
              `<div class="col-btns"><a class="btn btn-primary" href="#settings">${icon('cloud')} Kết nối Google Sheet</a><button class="btn btn-ghost" data-act="newAccount">${icon('plus')} Tạo tài khoản</button></div>`)}
          </div>`,
      };
    }
    const bal = Calc.balances();
    const ear = Calc.earmarkTotals();
    const cash = accs.reduce((s, a) => s + (bal[a.id] || 0), 0);
    const loans = Calc.loans().reduce((s, p) => s + Math.max(0, p.outstanding), 0);
    const gold = Calc.gold();
    const earTotal = accs.reduce((s, a) => s + (ear[a.id] || 0), 0);
    const free = cash - earTotal;
    const m = thisMonth();
    const ms = Calc.monthSummary(m);
    const sh = Calc.shared(m);
    const recent = Calc.txs().slice(0, CONFIG.RECENT_TX_ON_HOME);

    const accCards = accs.map((a) => {
      const k = CONFIG.ACCOUNT_KINDS[a.kind] || CONFIG.ACCOUNT_KINDS.bank;
      const b = bal[a.id] || 0, e = ear[a.id] || 0, f = b - e;
      return `
        <button class="acc" data-href="#account/${a.id}">
          <span class="acc-ic" style="--c:${k.color}">${icon(k.icon)}</span>
          <span class="acc-main">
            <span class="acc-name">${esc(a.name)}</span>
            <span class="acc-sub">${e ? `Dành riêng ${moneyShort(e)} · <b class="${f < 0 ? 'neg' : ''}">Tự do ${moneyShort(f)}</b>` : k.name}</span>
            ${e ? progressBar(e, Math.max(b, e), f < 0 ? 'over' : '') : ''}
          </span>
          <span class="acc-bal num">${money(b)}</span>
        </button>`;
    }).join('');

    return {
      title: CONFIG.APP_NAME,
      html: `
        <div class="hero">
          <div class="hero-label">Tổng tài sản</div>
          <div class="hero-big num">${money(cash + loans + gold.cost)}</div>
          <div class="hero-grid">
            <div><span>Trong tài khoản</span><b class="num">${moneyShort(cash)}</b></div>
            <div><span>Đang cho vay</span><b class="num">${moneyShort(loans)}</b></div>
            <div><span>Vàng (giá mua)</span><b class="num">${moneyShort(gold.cost)}</b></div>
          </div>
          <div class="hero-free">
            <div><span>Tiền tự do</span><b class="num ${free < 0 ? 'warn' : ''}">${money(free)}</b></div>
            <div><span>Đã dành riêng</span><b class="num">${money(earTotal)}</b></div>
          </div>
        </div>
        <div class="content">
          <div class="stat-row">
            <a class="stat" href="#tx"><span>Chi riêng ${monthLabel(m).toLowerCase()}</span><b class="num neg">${money(ms.expPersonal)}</b></a>
            <a class="stat" href="#shared"><span>Chi chung ${monthLabel(m).toLowerCase()}</span><b class="num shared">${money(sh.exp)}</b></a>
          </div>

          <div class="section-head"><h2>Tài khoản</h2><a href="#reconcile" class="link">${icon('scale')} Đối chiếu</a></div>
          <div class="card list">${accCards}</div>

          <div class="section-head"><h2>Giao dịch gần đây</h2><a href="#tx" class="link">Xem tất cả ${icon('chevR')}</a></div>
          ${recent.length ? `<div class="card list">${recent.map((t) => txRow(t, { showDate: true })).join('')}</div>` : emptyState('list', 'Chưa có giao dịch', 'Bấm nút + để ghi khoản chi/thu đầu tiên.')}
        </div>`,
    };
  },

  account(id) {
    const a = DB.get('accounts', id);
    if (!a) return { title: 'Tài khoản', back: '#home', html: `<div class="content">${emptyState('alert', 'Không tìm thấy', 'Tài khoản đã bị xoá.')}</div>` };
    const k = CONFIG.ACCOUNT_KINDS[a.kind] || CONFIG.ACCOUNT_KINDS.bank;
    const b = Calc.balances()[id] || 0;
    const ears = DB.all('earmarks').filter((e) => e.accountId === id).sort((x, y) => (x.sort || 0) - (y.sort || 0));
    const e = ears.reduce((s, x) => s + x.amount, 0);
    const list = Calc.txs().filter((t) => t.accountId === id || t.toAccountId === id).slice(0, 100);
    const goldLots = DB.all('gold').filter((g) => g.accountId === id);
    return {
      title: a.name,
      back: '#home',
      action: `<button class="icon-btn light" data-act="editAccount" data-id="${a.id}" aria-label="Sửa">${icon('edit')}</button>`,
      html: `
        <div class="hero compact">
          <div class="hero-label">${esc(k.name)} · Số dư theo app</div>
          <div class="hero-big num">${money(b)}</div>
          <div class="hero-free">
            <div><span>Tiền tự do</span><b class="num ${b - e < 0 ? 'warn' : ''}">${money(b - e)}</b></div>
            <div><span>Đã dành riêng</span><b class="num">${money(e)}</b></div>
          </div>
          <div class="hero-check">${icon('scale')} Đối chiếu lần cuối: ${a.lastCheck ? relTime(a.lastCheck) : 'chưa'}</div>
        </div>
        <div class="content">
          <div class="action-row">
            <button class="action" data-act="newTx" data-type="expense" data-acc="${id}">${icon('lend')}<span>Chi</span></button>
            <button class="action" data-act="newTx" data-type="income" data-acc="${id}">${icon('repay')}<span>Thu</span></button>
            <button class="action" data-act="newTx" data-type="transfer" data-acc="${id}">${icon('transfer')}<span>Chuyển</span></button>
            <a class="action" href="#reconcile">${icon('scale')}<span>Đối chiếu</span></a>
          </div>

          <div class="section-head"><h2>Khoản dành riêng</h2><button class="link" data-act="newEarmark" data-acc="${id}">${icon('plus')} Thêm</button></div>
          ${ears.length ? `<div class="card list">${ears.map(earmarkRow).join('')}</div>` : `<p class="muted small pad-x">Chưa có khoản nào. Dùng để đánh dấu tiền tiết kiệm, tiền giữ cho việc riêng… trong tài khoản này.</p>`}

          <div class="section-head"><h2>Lịch sử</h2></div>
          ${list.length || goldLots.length ? txGroups(list) : emptyState('list', 'Chưa có giao dịch', 'Các khoản thu chi của tài khoản sẽ hiện ở đây.')}
        </div>`,
    };
  },

  tx() {
    const st = App.state;
    const m = st.txMonth;
    let list = Calc.txs().filter((t) => monthOf(t.date) === m);
    if (st.txFilter === 'personal') list = list.filter((t) => !t.shared);
    if (st.txFilter === 'shared') list = list.filter((t) => t.shared);
    if (st.txAccount) list = list.filter((t) => t.accountId === st.txAccount || t.toAccountId === st.txAccount);
    if (st.txCat) list = list.filter((t) => t.category === st.txCat);
    const inc = list.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const exp = list.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    const byCat = {};
    list.filter((t) => t.type === 'expense').forEach((t) => { byCat[t.category] = (byCat[t.category] || 0) + t.amount; });
    const seg = (v, l) => `<button class="seg-btn ${st.txFilter === v ? 'on' : ''}" data-act="txFilter" data-v="${v}">${l}</button>`;
    return {
      title: 'Giao dịch',
      html: `
        <div class="subbar">
          ${monthSwitcher(m, 'txMonth')}
          <div class="seg">${seg('all', 'Tất cả')}${seg('personal', 'Riêng')}${seg('shared', 'Chung')}</div>
          <div class="filters">
            <select data-change="txAccount"><option value="">Mọi tài khoản</option>${accountOptions(st.txAccount)}</select>
            <select data-change="txCat"><option value="">Mọi danh mục</option>${CONFIG.EXPENSE_CATEGORIES.concat(CONFIG.INCOME_CATEGORIES).map((c) => `<option value="${c.id}" ${c.id === st.txCat ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>
          </div>
        </div>
        <div class="content">
          <div class="stat-row three">
            <div class="stat"><span>Thu</span><b class="num pos">${money(inc)}</b></div>
            <div class="stat"><span>Chi</span><b class="num neg">${money(exp)}</b></div>
            <div class="stat"><span>Chênh lệch</span><b class="num">${money(inc - exp, { sign: true })}</b></div>
          </div>
          ${exp ? `<details class="fold"><summary>Chi theo danh mục</summary>${catBreakdown(byCat, exp)}</details>` : ''}
          ${list.length ? txGroups(list) : emptyState('list', 'Không có giao dịch', 'Không có giao dịch nào khớp bộ lọc trong tháng này.')}
        </div>`,
    };
  },

  shared() {
    const m = App.state.sharedMonth;
    const s = Calc.shared(m);
    const list = s.expenses.concat(s.contributions, s.settlements).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    const settledBadge = s.settlements.length
      ? `<div class="pill ok">${icon('check')} Đã tổng kết ${money(s.settled)}</div>`
      : `<div class="pill">${icon('calendar')} Chưa tổng kết</div>`;
    return {
      title: 'Quỹ chung',
      html: `
        <div class="subbar">${monthSwitcher(m, 'sharedMonth')}</div>
        <div class="hero shared-hero">
          <div class="hero-label">Chi chung ${monthLabel(m).toLowerCase()}</div>
          <div class="hero-big num">${money(s.exp)}</div>
          <div class="hero-grid">
            <div><span>Nộp vào quỹ</span><b class="num">${moneyShort(s.contrib)}</b></div>
            <div><span>Đã tổng kết</span><b class="num">${moneyShort(s.settled)}</b></div>
            <div><span>${s.remaining < 0 ? 'Quỹ đang dư' : 'Bạn đang ứng'}</span><b class="num">${moneyShort(Math.abs(s.remaining))}</b></div>
          </div>
          <div class="hero-actions">${settledBadge}<button class="btn btn-light" data-act="settle" data-m="${m}">${icon('check')} Tổng kết tháng</button></div>
        </div>
        <div class="content">
          <div class="action-row two">
            <button class="action" data-act="newTx" data-type="expense" data-shared="1">${icon('plus')}<span>Thêm chi chung</span></button>
            <button class="action" data-act="newTx" data-type="income" data-cat="quy-chung">${icon('repay')}<span>Nộp vào quỹ</span></button>
          </div>
          ${s.exp ? `<div class="section-head"><h2>Theo danh mục</h2></div>${catBreakdown(s.byCat, s.exp)}` : ''}
          <div class="section-head"><h2>Chi tiết</h2></div>
          ${list.length ? txGroups(list) : emptyState('heart', 'Chưa có khoản chung', 'Khi ghi khoản chi, bật “Chi chung” để đưa vào quỹ chung.')}
        </div>`,
    };
  },

  more() {
    const loans = Calc.loans().reduce((s, p) => s + Math.max(0, p.outstanding), 0);
    const gold = Calc.gold();
    const ear = DB.all('earmarks').reduce((s, e) => s + e.amount, 0);
    const item = (href, ic, title, sub, color) => `
      <a class="menu-item" href="${href}">
        <span class="tx-ic" style="--c:${color}">${icon(ic)}</span>
        <span class="tx-main"><span class="tx-title">${title}</span><span class="tx-sub">${sub}</span></span>
        ${icon('chevR', 'muted')}
      </a>`;
    return {
      title: 'Thêm',
      html: `<div class="content top-gap">
        <div class="card list">
          ${item('#reconcile', 'scale', 'Đối chiếu số dư', 'So số dư app với số dư thực tế', '#0F766E')}
          ${item('#loans', 'lend', 'Cho vay', `Đang cho vay ${money(loans)}`, '#B45309')}
          ${item('#earmarks', 'lock', 'Khoản dành riêng', `Tổng ${money(ear)}`, '#7C3AED')}
          ${item('#gold', 'coins', 'Vàng', `${NF.format(gold.qty)} chỉ · ${money(gold.cost)}`, '#CA8A04')}
        </div>
        <div class="card list">
          ${item('#accounts', 'wallet', 'Tài khoản', `${Calc.accounts().length} tài khoản đang dùng`, '#2563EB')}
          ${item('#settings', 'settings', 'Cài đặt & đồng bộ', Sync.configured() ? `Đồng bộ ${relTime(DB.meta.lastSyncAt)}` : 'Chưa kết nối Google Sheet', '#475569')}
        </div>
        <p class="muted small center">${CONFIG.APP_NAME} · phiên bản ${CONFIG.VERSION}</p>
      </div>`,
    };
  },

  reconcile() {
    const accs = Calc.accounts();
    const bal = Calc.balances();
    const cards = accs.map((a) => {
      const raw = App.state.recon[a.id] ?? '';
      const actual = parseAmount(raw);
      const has = raw !== '' && !Number.isNaN(actual);
      const diff = has ? actual - (bal[a.id] || 0) : 0;
      const canOpening = !Calc.hasActivity(a.id);
      return `
        <div class="card pad recon" data-recon-card="${a.id}">
          <div class="recon-head">
            <div><div class="recon-name">${esc(a.name)}</div><div class="muted small">Đối chiếu: ${a.lastCheck ? relTime(a.lastCheck) : 'chưa'}</div></div>
            <div class="right"><div class="muted small">Theo app</div><div class="num strong">${money(bal[a.id] || 0)}</div></div>
          </div>
          <label class="field">
            <span class="field-label">Số dư thực tế trong ${esc(a.name)}</span>
            <input class="amount-input sm" data-recon="${a.id}" value="${esc(raw)}" placeholder="Nhập số dư thật" autocomplete="off">
          </label>
          <div class="recon-result" data-recon-result="${a.id}">${reconResult(a.id, has, diff, canOpening)}</div>
        </div>`;
    }).join('');
    return {
      title: 'Đối chiếu số dư',
      back: '#more',
      html: `<div class="content top-gap">
        <p class="muted small pad-x">Mở app ngân hàng/ví, nhập số dư thật. Nếu lệch, kiểm tra các giao dịch gần đây để tìm khoản quên ghi; chỉ ghi điều chỉnh khi không tìm ra.</p>
        ${accs.length ? cards : emptyState('wallet', 'Chưa có tài khoản', 'Tạo tài khoản trước.')}
      </div>`,
    };
  },

  loans() {
    const people = Calc.loans();
    const open = people.filter((p) => p.outstanding > 0);
    const closed = people.filter((p) => p.outstanding <= 0);
    const total = open.reduce((s, p) => s + p.outstanding, 0);
    const card = (p) => `
      <div class="card pad loan">
        <div class="loan-head">
          <span class="avatar">${esc((p.person[0] || '?').toUpperCase())}</span>
          <div class="grow"><div class="recon-name">${esc(p.person)}</div><div class="muted small">Đã mượn ${money(p.lent)} · đã trả ${money(p.repaid)}</div></div>
          <div class="right"><div class="muted small">Còn nợ</div><div class="num strong ${p.outstanding > 0 ? 'warn-t' : 'pos'}">${money(p.outstanding)}</div></div>
        </div>
        ${p.lent ? progressBar(p.repaid, p.lent, 'pos-bar') : ''}
        <div class="list inset">${p.items.map((t) => txRow(t, { showDate: true })).join('')}</div>
        <div class="row-btns">
          <button class="btn btn-ghost sm" data-act="newTx" data-type="lend" data-person="${esc(p.person)}">${icon('lend')} Cho mượn thêm</button>
          ${p.outstanding > 0 ? `<button class="btn btn-primary sm" data-act="newTx" data-type="repay" data-person="${esc(p.person)}" data-amount="${p.outstanding}">${icon('repay')} Thu nợ</button>` : ''}
        </div>
      </div>`;
    return {
      title: 'Cho vay',
      back: '#more',
      action: `<button class="icon-btn light" data-act="newTx" data-type="lend" aria-label="Cho vay mới">${icon('plus')}</button>`,
      html: `
        <div class="hero compact">
          <div class="hero-label">Tổng đang cho vay</div>
          <div class="hero-big num">${money(total)}</div>
          <div class="hero-note">${open.length} người đang nợ</div>
        </div>
        <div class="content">
          ${open.length ? open.map(card).join('') : emptyState('lend', 'Không ai đang nợ', 'Bấm + để ghi khoản cho vay.')}
          ${closed.length ? `<details class="fold"><summary>Đã trả hết (${closed.length})</summary>${closed.map(card).join('')}</details>` : ''}
        </div>`,
    };
  },

  earmarks() {
    const accs = Calc.accounts();
    const bal = Calc.balances();
    const all = DB.all('earmarks');
    const total = all.reduce((s, e) => s + e.amount, 0);
    const groups = accs.map((a) => {
      const items = all.filter((e) => e.accountId === a.id).sort((x, y) => (x.sort || 0) - (y.sort || 0));
      const sum = items.reduce((s, e) => s + e.amount, 0);
      const b = bal[a.id] || 0;
      return `
        <div class="section-head"><h2>${esc(a.name)}</h2><button class="link" data-act="newEarmark" data-acc="${a.id}">${icon('plus')} Thêm</button></div>
        <div class="card">
          <div class="pad ear-sum">
            <div><span class="muted small">Số dư</span><b class="num">${money(b)}</b></div>
            <div><span class="muted small">Dành riêng</span><b class="num">${money(sum)}</b></div>
            <div><span class="muted small">Tự do</span><b class="num ${b - sum < 0 ? 'neg' : 'pos'}">${money(b - sum)}</b></div>
          </div>
          ${items.length ? `<div class="list">${items.map(earmarkRow).join('')}</div>` : ''}
        </div>`;
    }).join('');
    return {
      title: 'Khoản dành riêng',
      back: '#more',
      html: `
        <div class="hero compact">
          <div class="hero-label">Tổng tiền đã dành riêng</div>
          <div class="hero-big num">${money(total)}</div>
          <div class="hero-note">Tiền vẫn nằm trong tài khoản, chỉ được đánh dấu để không tiêu nhầm.</div>
        </div>
        <div class="content">${accs.length ? groups : emptyState('wallet', 'Chưa có tài khoản', 'Tạo tài khoản trước.')}</div>`,
    };
  },

  gold() {
    const g = Calc.gold();
    return {
      title: 'Vàng',
      back: '#more',
      action: `<button class="icon-btn light" data-act="newGold" aria-label="Thêm">${icon('plus')}</button>`,
      html: `
        <div class="hero compact gold-hero">
          <div class="hero-label">Tổng vàng đang giữ</div>
          <div class="hero-big num">${NF.format(g.qty)} chỉ</div>
          <div class="hero-free">
            <div><span>Tổng giá mua</span><b class="num">${money(g.cost)}</b></div>
            <div><span>Giá mua TB / chỉ</span><b class="num">${money(g.avg)}</b></div>
          </div>
        </div>
        <div class="content">
          ${g.lots.length ? `<div class="card list">${g.lots.map((l) => `
            <button class="tx" data-act="editGold" data-id="${l.id}">
              <span class="tx-ic" style="--c:#CA8A04">${icon('coins')}</span>
              <span class="tx-main"><span class="tx-title">${NF.format(l.qty)} chỉ × ${money(l.price)}</span>
              <span class="tx-sub">${shortDate(l.date)}${l.accountId ? ' · trừ ' + esc(Calc.accountName(l.accountId)) : ''}${l.note ? ' · ' + esc(l.note) : ''}</span></span>
              <span class="tx-amt neutral">${money(l.qty * l.price)}</span>
            </button>`).join('')}</div>` : emptyState('coins', 'Chưa có vàng', 'Bấm + để ghi lần mua vàng.')}
        </div>`,
    };
  },

  accounts() {
    const accs = Calc.accounts(true);
    const bal = Calc.balances();
    return {
      title: 'Tài khoản',
      back: '#more',
      action: `<button class="icon-btn light" data-act="newAccount" aria-label="Thêm">${icon('plus')}</button>`,
      html: `<div class="content top-gap">
        ${accs.length ? `<div class="card list">${accs.map((a) => {
          const k = CONFIG.ACCOUNT_KINDS[a.kind] || CONFIG.ACCOUNT_KINDS.bank;
          return `<button class="tx ${a.archived ? 'dim' : ''}" data-act="editAccount" data-id="${a.id}">
            <span class="tx-ic" style="--c:${k.color}">${icon(k.icon)}</span>
            <span class="tx-main"><span class="tx-title">${esc(a.name)}${a.archived ? '<span class="tag">Đã ẩn</span>' : ''}</span><span class="tx-sub">${k.name} · đầu kỳ ${money(a.opening)}</span></span>
            <span class="tx-amt neutral">${money(bal[a.id] || 0)}</span>
          </button>`;
        }).join('')}</div>` : emptyState('wallet', 'Chưa có tài khoản', 'Tạo các tài khoản như VCB, Momo, Zalopay…', `<button class="btn btn-primary" data-act="newAccount">${icon('plus')} Tạo tài khoản</button>`)}
      </div>`,
    };
  },

  settings() {
    const st = Sync;
    const statusText = {
      local: 'Chưa kết nối — dữ liệu chỉ lưu trên máy này',
      offline: 'Đang ngoại tuyến — thay đổi sẽ tự gửi khi có mạng',
      syncing: 'Đang đồng bộ…',
      pending: `${DB.pendingCount()} thay đổi đang chờ gửi`,
      synced: 'Đã đồng bộ',
      error: `Lỗi: ${st.error}`,
    }[st.state] || '';
    return {
      title: 'Cài đặt & đồng bộ',
      back: '#more',
      html: `<div class="content top-gap">
        <div class="card pad">
          <div class="sync-status s-${st.state}">${icon(st.state === 'error' ? 'alert' : st.state === 'offline' || st.state === 'local' ? 'cloudOff' : 'cloud')}<div><b>${esc(statusText)}</b><div class="muted small">Lần đồng bộ gần nhất: ${relTime(DB.meta.lastSyncAt)} · Chờ gửi: ${DB.pendingCount()}</div></div></div>
          <form data-form="settings" class="stack">
            <label class="field"><span class="field-label">URL Web App (Apps Script, kết thúc bằng /exec)</span>
              <input name="apiUrl" value="${esc(DB.meta.apiUrl)}" placeholder="https://script.google.com/macros/s/…/exec" autocomplete="off" spellcheck="false"></label>
            <label class="field"><span class="field-label">Mã bí mật (TOKEN trong Code.gs)</span>
              <input name="token" type="password" value="${esc(DB.meta.token)}" autocomplete="off"></label>
            <div id="conn-result" class="conn-result"></div>
            <div class="row-btns">
              <button type="button" class="btn btn-ghost" data-act="testConn">Kiểm tra kết nối</button>
              <button class="btn btn-primary">Lưu & đồng bộ</button>
            </div>
          </form>
        </div>

        <div class="section-head"><h2>Dữ liệu</h2></div>
        <div class="card list">
          <button class="menu-item" data-act="syncNow"><span class="tx-ic" style="--c:#0F766E">${icon('sync')}</span><span class="tx-main"><span class="tx-title">Đồng bộ ngay</span><span class="tx-sub">Gửi thay đổi và tải dữ liệu mới</span></span></button>
          <button class="menu-item" data-act="fullResync"><span class="tx-ic" style="--c:#2563EB">${icon('download')}</span><span class="tx-main"><span class="tx-title">Tải lại toàn bộ từ Google Sheet</span><span class="tx-sub">Dùng khi bạn sửa trực tiếp trên Sheet</span></span></button>
          <button class="menu-item" data-act="exportJson"><span class="tx-ic" style="--c:#475569">${icon('upload')}</span><span class="tx-main"><span class="tx-title">Xuất file sao lưu (JSON)</span><span class="tx-sub">Lưu bản sao dữ liệu trên máy</span></span></button>
          <button class="menu-item" data-act="wipeLocal"><span class="tx-ic" style="--c:#E11D48">${icon('trash')}</span><span class="tx-main"><span class="tx-title">Xoá dữ liệu trên máy này</span><span class="tx-sub">Dữ liệu trên Google Sheet không bị ảnh hưởng</span></span></button>
        </div>
        <p class="muted small center">${CONFIG.APP_NAME} · phiên bản ${CONFIG.VERSION}</p>
      </div>`,
    };
  },
};

function earmarkRow(e) {
  return `
    <button class="tx" data-act="editEarmark" data-id="${e.id}">
      <span class="tx-ic" style="--c:#7C3AED">${icon('lock')}</span>
      <span class="tx-main"><span class="tx-title">${esc(e.name)}</span>${e.note ? `<span class="tx-sub">${esc(e.note)}</span>` : ''}</span>
      <span class="tx-amt neutral">${money(e.amount)}</span>
    </button>`;
}

function reconResult(id, has, diff, canOpening) {
  if (!has) return '';
  if (diff === 0) {
    return `<div class="recon-ok">${icon('check')} Khớp số dư</div>
      <button class="btn btn-primary sm" data-act="reconMark" data-id="${id}">Xác nhận đã đối chiếu</button>`;
  }
  return `<div class="recon-diff ${diff < 0 ? 'neg' : 'pos'}">${icon('alert')} Lệch ${money(diff, { sign: true })} <span class="muted small">(${diff < 0 ? 'thực tế ít hơn app — có thể quên ghi khoản chi' : 'thực tế nhiều hơn app — có thể quên ghi khoản thu'})</span></div>
    <div class="row-btns wrap">
      <a class="btn btn-ghost sm" data-act="reconView" data-id="${id}">Xem giao dịch</a>
      ${canOpening ? `<button class="btn btn-primary sm" data-act="reconOpening" data-id="${id}">Đặt làm số dư đầu kỳ</button>` : ''}
      <button class="btn ${canOpening ? 'btn-ghost' : 'btn-primary'} sm" data-act="reconAdjust" data-id="${id}">Ghi điều chỉnh</button>
    </div>`;
}

/* ============================ Forms ============================ */
const TX_TYPES = [
  { id: 'expense', name: 'Chi' },
  { id: 'income', name: 'Thu' },
  { id: 'transfer', name: 'Chuyển' },
  { id: 'lend', name: 'Cho vay' },
  { id: 'repay', name: 'Thu nợ' },
];

function txFormHtml(d) {
  const isEdit = !!d.id;
  const type = d.type || 'expense';
  const typeSeg = type === 'adjust'
    ? `<div class="seg full"><button type="button" class="seg-btn on">Điều chỉnh số dư</button></div>`
    : `<div class="seg full">${TX_TYPES.map((t) => `<button type="button" class="seg-btn ${t.id === type ? 'on' : ''}" data-act="txType" data-type="${t.id}">${t.name}</button>`).join('')}</div>`;
  const cats = type === 'expense' ? CONFIG.EXPENSE_CATEGORIES : type === 'income' ? CONFIG.INCOME_CATEGORIES : [];
  const people = Calc.loans();
  const debtors = people.filter((p) => p.outstanding > 0);

  let fields = '';
  if (type === 'expense' || type === 'income') {
    fields += `
      <div class="field"><span class="field-label">Danh mục</span>
        <div class="cat-grid">${cats.map((c) => `
          <label class="cat ${c.id === d.category ? 'on' : ''}" style="--c:${c.color}">
            <input type="radio" name="category" value="${c.id}" ${c.id === d.category ? 'checked' : ''} data-act-change="catPick">
            <span class="cat-ic">${icon(c.icon)}</span><span class="cat-name">${esc(c.name)}</span>
          </label>`).join('')}</div>
      </div>
      <label class="field"><span class="field-label">${type === 'expense' ? 'Trả từ tài khoản' : 'Nhận vào tài khoản'}</span><select name="accountId">${accountOptions(d.accountId)}</select></label>
      <label class="switch-row">
        <span><b>${type === 'expense' ? 'Chi chung' : 'Thuộc quỹ chung'}</b><span class="muted small">${type === 'expense' ? 'Khoản chi cho cả hai, tính vào quỹ chung' : 'Tiền nộp vào quỹ chung / tổng kết'}</span></span>
        <input type="checkbox" name="shared" ${d.shared ? 'checked' : ''}><span class="switch"></span>
      </label>`;
  }
  if (type === 'transfer') {
    fields += `
      <label class="field"><span class="field-label">Từ tài khoản</span><select name="accountId">${accountOptions(d.accountId)}</select></label>
      <label class="field"><span class="field-label">Đến tài khoản</span><select name="toAccountId">${accountOptions(d.toAccountId || Calc.accounts().find((a) => a.id !== d.accountId)?.id)}</select></label>`;
  }
  if (type === 'lend' || type === 'repay') {
    fields += `
      <label class="field"><span class="field-label">${type === 'lend' ? 'Người mượn' : 'Người trả'}</span>
        <input name="person" value="${esc(d.person || '')}" list="people-list" placeholder="Tên" autocomplete="off">
        <datalist id="people-list">${people.map((p) => `<option value="${esc(p.person)}">`).join('')}</datalist>
      </label>
      ${type === 'repay' && debtors.length && !isEdit ? `<div class="chips">${debtors.map((p) => `<button type="button" class="chip" data-act="pickDebtor" data-person="${esc(p.person)}" data-amount="${p.outstanding}">${esc(p.person)} · ${moneyShort(p.outstanding)}</button>`).join('')}</div>` : ''}
      <label class="field"><span class="field-label">${type === 'lend' ? 'Lấy tiền từ tài khoản' : 'Nhận vào tài khoản'}</span><select name="accountId">${accountOptions(d.accountId)}</select></label>
      ${type === 'lend' ? `
      <label class="switch-row">
        <span><b>Khoản cũ</b><span class="muted small">Đã cho mượn từ trước, số dư hiện tại đã trừ rồi → không trừ nữa</span></span>
        <input type="checkbox" name="noBalance" ${d.noBalance ? 'checked' : ''}><span class="switch"></span>
      </label>` : ''}`;
  }
  if (type === 'adjust') {
    fields += `<label class="field"><span class="field-label">Tài khoản</span><select name="accountId">${accountOptions(d.accountId)}</select></label>`;
  }

  return `
    <form data-form="tx" class="stack" novalidate>
      <div class="sheet-title"><h3>${isEdit ? 'Sửa giao dịch' : 'Ghi giao dịch'}</h3><button type="button" class="icon-btn" data-act="closeSheet" aria-label="Đóng">${icon('x')}</button></div>
      <input type="hidden" name="id" value="${esc(d.id || '')}">
      <input type="hidden" name="type" value="${type}">
      <input type="hidden" name="settleMonth" value="${esc(d.settleMonth || '')}">
      ${typeSeg}
      ${amountField('amount', d.amount, type === 'adjust' ? 'Số tiền điều chỉnh (âm = giảm)' : 'Số tiền')}
      ${fields}
      <div class="grid2">
        <label class="field"><span class="field-label">Ngày</span><input type="date" name="date" value="${esc(d.date || todayStr())}"></label>
        <label class="field"><span class="field-label">Ghi chú</span><input name="note" value="${esc(d.note || '')}" placeholder="Không bắt buộc" autocomplete="off"></label>
      </div>
      <div class="row-btns sticky-btns">
        ${isEdit ? `<button type="button" class="btn btn-ghost danger-t" data-act="deleteTx" data-id="${d.id}">${icon('trash')} Xoá</button>` : ''}
        <button class="btn btn-primary grow">${icon('check')} Lưu</button>
      </div>
    </form>`;
}

function readForm(form) {
  const fd = new FormData(form);
  const o = {};
  for (const [k, v] of fd.entries()) o[k] = v;
  $$('input[type=checkbox]', form).forEach((c) => { o[c.name] = c.checked; });
  return o;
}

function openTxForm(draft) {
  const d = { type: 'expense', date: todayStr(), accountId: defaultAccountId(), ...draft };
  if (d.type === 'expense' && !d.category) d.category = CONFIG.EXPENSE_CATEGORIES[0].id;
  if (d.type === 'income' && !d.category) d.category = CONFIG.INCOME_CATEGORIES[0].id;
  if (!Calc.accounts().length) { Toast.show('Hãy tạo tài khoản trước', 'err'); location.hash = '#accounts'; return; }
  Sheet.open(txFormHtml(d));
  updateAmountPreview($('#sheet [data-amount]'));
  if (!d.id && !d.amount) setTimeout(() => $('#sheet [data-amount]')?.focus(), 280);
}

function updateAmountPreview(input) {
  if (!input) return;
  const p = input.parentElement.querySelector('[data-preview]');
  if (!p) return;
  const v = parseAmount(input.value);
  if (input.value.trim() === '') { p.textContent = 'VD: 50k · 1.5tr · 4tr3 · 120000'; p.className = 'amount-preview'; return; }
  if (Number.isNaN(v)) { p.textContent = 'Không hiểu số tiền'; p.className = 'amount-preview bad'; return; }
  p.textContent = '= ' + money(v);
  p.className = 'amount-preview good';
}

const Forms = {
  tx(form) {
    const d = readForm(form);
    const amount = parseAmount(d.amount);
    if (Number.isNaN(amount) || amount === 0 || (d.type !== 'adjust' && amount < 0)) return Toast.show('Số tiền chưa hợp lệ', 'err');
    if (!d.accountId) return Toast.show('Chọn tài khoản', 'err');
    if (d.type === 'transfer' && (!d.toAccountId || d.toAccountId === d.accountId)) return Toast.show('Chọn 2 tài khoản khác nhau', 'err');
    if ((d.type === 'lend' || d.type === 'repay') && !String(d.person || '').trim()) return Toast.show('Nhập tên người', 'err');
    if ((d.type === 'expense' || d.type === 'income') && !d.category) return Toast.show('Chọn danh mục', 'err');
    const prev = d.id ? DB.data.tx[d.id] || {} : {};
    const row = {
      ...prev,
      id: d.id || undefined,
      type: d.type,
      amount,
      date: d.date || todayStr(),
      accountId: d.accountId,
      toAccountId: d.type === 'transfer' ? d.toAccountId : '',
      category: d.type === 'expense' || d.type === 'income' ? d.category : '',
      shared: (d.type === 'expense' || d.type === 'income') && !!d.shared,
      person: d.type === 'lend' || d.type === 'repay' ? String(d.person).trim() : '',
      noBalance: d.type === 'lend' && !!d.noBalance,
      note: String(d.note || '').trim(),
      settleMonth: d.type === 'income' && d.category === CONFIG.SETTLE_CATEGORY ? d.settleMonth || monthOf(d.date) : '',
    };
    DB.put('tx', row);
    Sheet.close();
    Toast.show(d.id ? 'Đã cập nhật' : 'Đã lưu');
  },

  account(form) {
    const d = readForm(form);
    if (!String(d.name || '').trim()) return Toast.show('Nhập tên tài khoản', 'err');
    const opening = parseAmount(d.opening);
    if (Number.isNaN(opening)) return Toast.show('Số dư đầu kỳ chưa hợp lệ', 'err');
    const prev = d.id ? DB.data.accounts[d.id] || {} : {};
    DB.put('accounts', {
      ...prev, id: d.id || undefined, name: d.name.trim(), kind: d.kind, opening,
      sort: Number(d.sort) || prev.sort || Calc.accounts(true).length + 1, archived: !!d.archived,
      lastCheck: prev.lastCheck || 0, lastCheckAmount: prev.lastCheckAmount || 0,
    });
    Sheet.close();
    Toast.show('Đã lưu tài khoản');
  },

  earmark(form) {
    const d = readForm(form);
    const amount = parseAmount(d.amount);
    if (!String(d.name || '').trim()) return Toast.show('Nhập tên khoản', 'err');
    if (Number.isNaN(amount) || amount <= 0) return Toast.show('Số tiền chưa hợp lệ', 'err');
    const prev = d.id ? DB.data.earmarks[d.id] || {} : {};
    DB.put('earmarks', { ...prev, id: d.id || undefined, accountId: d.accountId, name: d.name.trim(), amount, note: String(d.note || '').trim(), sort: prev.sort || DB.all('earmarks').length + 1 });
    Sheet.close();
    Toast.show('Đã lưu');
  },

  gold(form) {
    const d = readForm(form);
    const qty = parseQty(d.qty);
    const price = parseAmount(d.price);
    if (qty <= 0) return Toast.show('Số chỉ chưa hợp lệ', 'err');
    if (Number.isNaN(price) || price <= 0) return Toast.show('Giá chưa hợp lệ', 'err');
    const prev = d.id ? DB.data.gold[d.id] || {} : {};
    DB.put('gold', { ...prev, id: d.id || undefined, date: d.date || todayStr(), qty, price, accountId: d.accountId || '', note: String(d.note || '').trim() });
    Sheet.close();
    Toast.show('Đã lưu');
  },

  settle(form) {
    const d = readForm(form);
    const amount = parseAmount(d.amount);
    if (Number.isNaN(amount) || amount <= 0) return Toast.show('Số tiền chưa hợp lệ', 'err');
    DB.put('tx', {
      type: 'income', amount, date: d.date || todayStr(), accountId: d.accountId, toAccountId: '',
      category: CONFIG.SETTLE_CATEGORY, shared: true, person: '', noBalance: false,
      note: String(d.note || '').trim() || `Tổng kết ${monthLabel(d.month).toLowerCase()}`, settleMonth: d.month,
    });
    Sheet.close();
    Toast.show('Đã tổng kết');
  },

  async settings(form) {
    const d = readForm(form);
    const url = String(d.apiUrl || '').trim();
    const changed = url !== DB.meta.apiUrl;
    DB.meta.apiUrl = url;
    DB.meta.token = String(d.token || '').trim();
    if (changed) DB.meta.lastSync = 0; // Sheet mới: tải lại toàn bộ
    DB.save();
    Toast.show('Đã lưu cài đặt');
    await Sync.run();
    App.refresh();
    if (Sync.state === 'error') Toast.show(Sync.error, 'err');
    else if (Sync.configured()) Toast.show('Đồng bộ thành công');
  },
};

/* ============================ Actions ============================ */
const Actions = {
  closeSheet() { Sheet.close(); },
  confirmYes() { const r = Sheet._resolve; Sheet._resolve = null; Sheet.close(); r && r(true); },
  confirmNo() { const r = Sheet._resolve; Sheet._resolve = null; Sheet.close(); r && r(false); },

  newTx(el) {
    const ds = el.dataset;
    const draft = { type: ds.type || 'expense' };
    if (ds.acc) draft.accountId = ds.acc;
    if (ds.shared) draft.shared = true;
    if (ds.cat) { draft.category = ds.cat; if (CONFIG.SHARED_INCOME_CATEGORIES.includes(ds.cat)) draft.shared = true; }
    if (ds.person) draft.person = ds.person;
    if (ds.amount) draft.amount = NF.format(Number(ds.amount));
    if (App.route.name === 'shared' && draft.type === 'expense') draft.shared = true;
    openTxForm(draft);
  },
  editTx(el) {
    const t = DB.get('tx', el.dataset.id);
    if (!t) return;
    openTxForm({ ...t, amount: NF.format(t.amount) });
  },
  txType(el) {
    const form = $('#sheet form');
    const d = readForm(form);
    d.type = el.dataset.type;
    if (d.type === 'expense' && !CONFIG.EXPENSE_CATEGORIES.some((c) => c.id === d.category)) d.category = CONFIG.EXPENSE_CATEGORIES[0].id;
    if (d.type === 'income' && !CONFIG.INCOME_CATEGORIES.some((c) => c.id === d.category)) d.category = CONFIG.INCOME_CATEGORIES[0].id;
    Sheet.replace(txFormHtml(d));
    updateAmountPreview($('#sheet [data-amount]'));
  },
  pickDebtor(el) {
    const f = $('#sheet form');
    f.person.value = el.dataset.person;
    f.amount.value = NF.format(Number(el.dataset.amount));
    updateAmountPreview(f.amount);
  },
  async deleteTx(el) {
    const id = el.dataset.id;
    const ok = await Sheet.confirm('Xoá giao dịch này? Số dư sẽ được tính lại.');
    if (ok) { DB.remove('tx', id); Toast.show('Đã xoá'); }
  },
  amtAppend(el) {
    const input = el.closest('.amount-field').querySelector('[data-amount]');
    input.value = input.value.replace(/\s+$/, '') + el.dataset.v;
    updateAmountPreview(input);
    input.focus();
  },
  amtClear(el) {
    const input = el.closest('.amount-field').querySelector('[data-amount]');
    input.value = '';
    updateAmountPreview(input);
    input.focus();
  },

  txMonth(el) { App.state.txMonth = shiftMonth(App.state.txMonth, Number(el.dataset.k)); App.refresh(); },
  sharedMonth(el) { App.state.sharedMonth = shiftMonth(App.state.sharedMonth, Number(el.dataset.k)); App.refresh(); },
  txFilter(el) { App.state.txFilter = el.dataset.v; App.refresh(); },

  settle(el) {
    const m = el.dataset.m;
    const s = Calc.shared(m);
    const rem = Math.max(0, s.remaining);
    const half = Math.round(rem / 2 / 1000) * 1000;
    Sheet.open(`
      <form data-form="settle" class="stack" novalidate>
        <div class="sheet-title"><h3>Tổng kết ${monthLabel(m).toLowerCase()}</h3><button type="button" class="icon-btn" data-act="closeSheet">${icon('x')}</button></div>
        <input type="hidden" name="month" value="${m}">
        <div class="summary-box">
          <div><span>Chi chung</span><b class="num">${money(s.exp)}</b></div>
          <div><span>Đã nộp vào quỹ</span><b class="num">${money(s.contrib)}</b></div>
          <div><span>Đã tổng kết trước đó</span><b class="num">${money(s.settled)}</b></div>
          <div class="total"><span>${s.remaining < 0 ? 'Quỹ đang dư' : 'Bạn đang ứng'}</span><b class="num">${money(Math.abs(s.remaining))}</b></div>
        </div>
        <p class="muted small">Nhập số tiền bạn gái chuyển cho bạn để tổng kết. App ghi một khoản thu “Tổng kết quỹ chung” vào tài khoản đã chọn.</p>
        ${amountField('amount', '', 'Số tiền nhận được')}
        ${rem > 0 ? `<div class="chips">
          <button type="button" class="chip" data-act="setAmt" data-v="${half}">Một nửa · ${moneyShort(half)}</button>
          <button type="button" class="chip" data-act="setAmt" data-v="${rem}">Toàn bộ · ${moneyShort(rem)}</button>
        </div>` : ''}
        <div class="grid2">
          <label class="field"><span class="field-label">Nhận vào</span><select name="accountId">${accountOptions(defaultAccountId())}</select></label>
          <label class="field"><span class="field-label">Ngày</span><input type="date" name="date" value="${todayStr()}"></label>
        </div>
        <label class="field"><span class="field-label">Ghi chú</span><input name="note" placeholder="Tổng kết ${monthLabel(m).toLowerCase()}" autocomplete="off"></label>
        <div class="row-btns sticky-btns"><button class="btn btn-primary grow">${icon('check')} Ghi tổng kết</button></div>
      </form>`);
  },
  setAmt(el) {
    const input = $('#sheet [data-amount]');
    input.value = NF.format(Number(el.dataset.v));
    updateAmountPreview(input);
  },

  newAccount() { openAccountForm({}); },
  editAccount(el) { const a = DB.get('accounts', el.dataset.id); if (a) openAccountForm(a); },
  async deleteAccount(el) {
    const id = el.dataset.id;
    if (Calc.hasActivity(id) || DB.all('earmarks').some((e) => e.accountId === id) || DB.all('tx').some((t) => t.accountId === id)) {
      return Toast.show('Tài khoản đã có dữ liệu — hãy bật “Ẩn tài khoản” thay vì xoá', 'err');
    }
    if (await Sheet.confirm('Xoá tài khoản này?')) { DB.remove('accounts', id); location.hash = '#accounts'; Toast.show('Đã xoá'); }
  },

  newEarmark(el) { openEarmarkForm({ accountId: el.dataset.acc || defaultAccountId() }); },
  editEarmark(el) { const e = DB.get('earmarks', el.dataset.id); if (e) openEarmarkForm(e); },
  async deleteEarmark(el) {
    if (await Sheet.confirm('Xoá khoản dành riêng này? (Tiền trong tài khoản không đổi)')) { DB.remove('earmarks', el.dataset.id); Toast.show('Đã xoá'); }
  },

  newGold() { openGoldForm({}); },
  editGold(el) { const g = DB.get('gold', el.dataset.id); if (g) openGoldForm(g); },
  async deleteGold(el) {
    if (await Sheet.confirm('Xoá lần mua vàng này?')) { DB.remove('gold', el.dataset.id); Toast.show('Đã xoá'); }
  },

  reconMark(el) {
    const a = DB.get('accounts', el.dataset.id);
    const actual = parseAmount(App.state.recon[a.id]);
    delete App.state.recon[a.id];
    DB.put('accounts', { ...a, lastCheck: Date.now(), lastCheckAmount: actual });
    Toast.show(`${a.name}: đã đối chiếu`);
  },
  async reconOpening(el) {
    const a = DB.get('accounts', el.dataset.id);
    const actual = parseAmount(App.state.recon[a.id]);
    if (!(await Sheet.confirm(`Đặt số dư đầu kỳ của ${a.name} = ${money(actual)}?`, 'Đặt số dư', false))) return;
    delete App.state.recon[a.id];
    DB.put('accounts', { ...a, opening: actual, lastCheck: Date.now(), lastCheckAmount: actual });
    Toast.show('Đã đặt số dư đầu kỳ');
  },
  async reconAdjust(el) {
    const a = DB.get('accounts', el.dataset.id);
    const actual = parseAmount(App.state.recon[a.id]);
    const diff = actual - (Calc.balances()[a.id] || 0);
    if (!(await Sheet.confirm(`Ghi khoản điều chỉnh ${money(diff, { sign: true })} cho ${a.name}?`, 'Ghi điều chỉnh', false))) return;
    delete App.state.recon[a.id];
    DB.put('tx', { type: 'adjust', amount: diff, date: todayStr(), accountId: a.id, toAccountId: '', category: '', shared: false, person: '', noBalance: false, note: 'Điều chỉnh khi đối chiếu', settleMonth: '' });
    const fresh = DB.get('accounts', a.id);
    DB.put('accounts', { ...fresh, lastCheck: Date.now(), lastCheckAmount: actual });
    Toast.show('Đã ghi điều chỉnh');
  },
  reconView(el) {
    App.state.txAccount = el.dataset.id;
    App.state.txFilter = 'all';
    App.state.txCat = '';
    App.state.txMonth = thisMonth();
    location.hash = '#tx';
  },

  async testConn() {
    const f = $('form[data-form="settings"]');
    const url = f.apiUrl.value.trim(), token = f.token.value.trim();
    const out = $('#conn-result');
    const show = (ok, msg) => { out.className = `conn-result ${ok ? 'ok' : 'err'}`; out.innerHTML = `${icon(ok ? 'check' : 'alert')}<span>${esc(msg)}</span>`; };
    if (!url) return show(false, 'Chưa nhập URL Web App.');
    if (!/^https:\/\/script\.google\.com\/.+\/exec\/?(\?.*)?$/.test(url)) return show(false, 'URL phải có dạng https://script.google.com/macros/s/…/exec (không dùng link /dev hoặc link trình soạn thảo).');
    if (!token) return show(false, 'Chưa nhập TOKEN.');
    const old = { ...DB.meta };
    DB.meta.apiUrl = url; DB.meta.token = token;
    out.className = 'conn-result'; out.textContent = 'Đang kiểm tra…';
    try {
      await Sync.request({ token, since: Date.now(), ops: [] });
      show(true, 'Kết nối thành công. Bấm “Lưu & đồng bộ” để bắt đầu dùng.');
    } catch (e) {
      show(false, e.message);
    } finally {
      DB.meta.apiUrl = old.apiUrl; DB.meta.token = old.token;
    }
  },
  async syncNow() {
    if (!Sync.configured()) { location.hash = '#settings'; return Toast.show('Chưa kết nối Google Sheet', 'err'); }
    await Sync.run();
    Toast.show(Sync.state === 'error' ? Sync.error : 'Đã đồng bộ', Sync.state === 'error' ? 'err' : 'ok');
    App.refresh();
  },
  async fullResync() {
    if (!Sync.configured()) return Toast.show('Chưa kết nối Google Sheet', 'err');
    DB.meta.lastSync = 0;
    DB.save();
    await Actions.syncNow();
  },
  exportJson() {
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), version: CONFIG.VERSION, data: DB.data }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `so-tien-${todayStr()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  },
  async wipeLocal() {
    const pending = DB.pendingCount();
    const msg = pending ? `Còn ${pending} thay đổi CHƯA gửi lên Sheet và sẽ mất. Vẫn xoá?` : 'Xoá dữ liệu trên máy này? Lần đồng bộ sau sẽ tải lại từ Google Sheet.';
    if (!(await Sheet.confirm(msg))) return;
    const keep = { apiUrl: DB.meta.apiUrl, token: DB.meta.token };
    DB.data = {}; TABLES.forEach((t) => { DB.data[t] = {}; });
    DB.outbox = {};
    DB.meta = { lastSync: 0, lastSyncAt: 0, ...keep };
    DB.save();
    App.refresh();
    Sync.schedule(100);
    Toast.show('Đã xoá dữ liệu trên máy');
  },
};

function openAccountForm(a) {
  const isEdit = !!a.id;
  Sheet.open(`
    <form data-form="account" class="stack" novalidate>
      <div class="sheet-title"><h3>${isEdit ? 'Sửa tài khoản' : 'Tài khoản mới'}</h3><button type="button" class="icon-btn" data-act="closeSheet">${icon('x')}</button></div>
      <input type="hidden" name="id" value="${esc(a.id || '')}">
      <label class="field"><span class="field-label">Tên</span><input name="name" value="${esc(a.name || '')}" placeholder="VD: VCB, Momo…" autocomplete="off"></label>
      <label class="field"><span class="field-label">Loại</span><select name="kind">${Object.entries(CONFIG.ACCOUNT_KINDS).map(([k, v]) => `<option value="${k}" ${k === (a.kind || 'bank') ? 'selected' : ''}>${v.name}</option>`).join('')}</select></label>
      ${amountField('opening', a.opening ? NF.format(a.opening) : '', 'Số dư đầu kỳ', 'Số dư lúc bắt đầu dùng app')}
      <label class="field"><span class="field-label">Thứ tự hiển thị</span><input name="sort" type="number" inputmode="numeric" value="${esc(a.sort || '')}"></label>
      ${isEdit ? `<label class="switch-row"><span><b>Ẩn tài khoản</b><span class="muted small">Không hiện ở tổng quan, dữ liệu vẫn giữ</span></span><input type="checkbox" name="archived" ${a.archived ? 'checked' : ''}><span class="switch"></span></label>` : ''}
      <div class="row-btns sticky-btns">
        ${isEdit ? `<button type="button" class="btn btn-ghost danger-t" data-act="deleteAccount" data-id="${a.id}">${icon('trash')} Xoá</button>` : ''}
        <button class="btn btn-primary grow">${icon('check')} Lưu</button>
      </div>
    </form>`);
  updateAmountPreview($('#sheet [data-amount]'));
}

function openEarmarkForm(e) {
  const isEdit = !!e.id;
  Sheet.open(`
    <form data-form="earmark" class="stack" novalidate>
      <div class="sheet-title"><h3>${isEdit ? 'Sửa khoản dành riêng' : 'Khoản dành riêng mới'}</h3><button type="button" class="icon-btn" data-act="closeSheet">${icon('x')}</button></div>
      <input type="hidden" name="id" value="${esc(e.id || '')}">
      <label class="field"><span class="field-label">Tên khoản</span><input name="name" value="${esc(e.name || '')}" placeholder="VD: Tiết kiệm, Gym, Sinh nhật…" autocomplete="off"></label>
      ${amountField('amount', e.amount ? NF.format(e.amount) : '')}
      <label class="field"><span class="field-label">Nằm trong tài khoản</span><select name="accountId">${accountOptions(e.accountId)}</select></label>
      <label class="field"><span class="field-label">Ghi chú</span><input name="note" value="${esc(e.note || '')}" autocomplete="off"></label>
      <div class="row-btns sticky-btns">
        ${isEdit ? `<button type="button" class="btn btn-ghost danger-t" data-act="deleteEarmark" data-id="${e.id}">${icon('trash')} Xoá</button>` : ''}
        <button class="btn btn-primary grow">${icon('check')} Lưu</button>
      </div>
    </form>`);
  updateAmountPreview($('#sheet [data-amount]'));
}

function openGoldForm(g) {
  const isEdit = !!g.id;
  Sheet.open(`
    <form data-form="gold" class="stack" novalidate>
      <div class="sheet-title"><h3>${isEdit ? 'Sửa lần mua vàng' : 'Mua vàng'}</h3><button type="button" class="icon-btn" data-act="closeSheet">${icon('x')}</button></div>
      <input type="hidden" name="id" value="${esc(g.id || '')}">
      <div class="grid2">
        <label class="field"><span class="field-label">Số chỉ</span><input name="qty" inputmode="decimal" value="${esc(g.qty || '')}" placeholder="VD: 2" autocomplete="off"></label>
        <label class="field"><span class="field-label">Ngày mua</span><input type="date" name="date" value="${esc(g.date || todayStr())}"></label>
      </div>
      ${amountField('price', g.price ? NF.format(g.price) : '', 'Giá mua / chỉ', 'VD: 13.6tr')}
      <label class="field"><span class="field-label">Trả bằng tài khoản</span><select name="accountId">${accountOptions(g.accountId, { allowEmpty: true, emptyLabel: '— Không trừ (đã mua từ trước) —' })}</select></label>
      <label class="field"><span class="field-label">Ghi chú</span><input name="note" value="${esc(g.note || '')}" autocomplete="off"></label>
      <div class="row-btns sticky-btns">
        ${isEdit ? `<button type="button" class="btn btn-ghost danger-t" data-act="deleteGold" data-id="${g.id}">${icon('trash')} Xoá</button>` : ''}
        <button class="btn btn-primary grow">${icon('check')} Lưu</button>
      </div>
    </form>`);
  updateAmountPreview($('#sheet [data-amount]'));
}

/* ============================ App shell ============================ */
const TABS = [
  { route: 'home', label: 'Tổng quan', icon: 'home' },
  { route: 'tx', label: 'Giao dịch', icon: 'list' },
  { route: 'add', label: '', icon: 'plus' },
  { route: 'shared', label: 'Quỹ chung', icon: 'heart' },
  { route: 'more', label: 'Thêm', icon: 'grid' },
];
const TAB_OF = { account: 'home', reconcile: 'more', loans: 'more', earmarks: 'more', gold: 'more', accounts: 'more', settings: 'more' };

const App = {
  route: { name: 'home', arg: null },
  state: { txMonth: thisMonth(), sharedMonth: thisMonth(), txFilter: 'all', txAccount: '', txCat: '', recon: {} },

  init() {
    DB.load();
    this.renderTabs();
    window.addEventListener('hashchange', () => this.go());
    document.addEventListener('click', (e) => this.onClick(e));
    document.addEventListener('submit', (e) => {
      const f = e.target.closest('form[data-form]');
      if (!f) return;
      e.preventDefault();
      Forms[f.dataset.form]?.(f);
    });
    document.addEventListener('input', (e) => this.onInput(e));
    document.addEventListener('change', (e) => this.onChange(e));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('#sheet').classList.contains('open')) Sheet.close(); });
    this.go();
    Sync.start();
    this.registerSW();
  },

  go() {
    const h = location.hash.replace(/^#\/?/, '') || 'home';
    const [name, arg] = h.split('/');
    this.route = { name: Views[name] ? name : 'home', arg: arg ? decodeURIComponent(arg) : null };
    if (this.route.name !== 'tx' && this.route.name !== 'reconcile') { /* giữ bộ lọc */ }
    Sheet.close();
    this.render();
    window.scrollTo(0, 0);
  },

  refresh() {
    // Không vẽ lại khi người dùng đang gõ trong trang đối chiếu
    const active = document.activeElement;
    if (active && active.matches && active.matches('[data-recon]')) return;
    const y = window.scrollY;
    this.render();
    window.scrollTo(0, y);
  },

  render() {
    const v = Views[this.route.name](this.route.arg) || {};
    $('#view').innerHTML = v.html || '';
    $('#topbar').innerHTML = `
      <div class="topbar-inner">
        ${v.back ? `<a class="icon-btn light" href="${v.back}" aria-label="Quay lại">${icon('chevL')}</a>` : `<span class="brand-mark">${icon('wallet')}</span>`}
        <h1>${esc(v.title || CONFIG.APP_NAME)}</h1>
        <span id="sync-chip"></span>
        ${v.action || ''}
      </div>`;
    const tab = TAB_OF[this.route.name] || this.route.name;
    $$('#tabbar [data-tab]').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
    this.renderSyncChip();
    $$('#view [data-amount]').forEach(updateAmountPreview);
  },

  renderTabs() {
    $('#tabbar').innerHTML = TABS.map((t) => t.route === 'add'
      ? `<button class="tab-add" data-act="newTx" aria-label="Ghi giao dịch">${icon('plus')}</button>`
      : `<a class="tab" data-tab="${t.route}" href="#${t.route}">${icon(t.icon)}<span>${t.label}</span></a>`).join('');
  },

  renderSyncChip() {
    const el = $('#sync-chip');
    if (!el) return;
    const n = DB.pendingCount();
    const map = {
      local: ['cloudOff', 'Chỉ trên máy', 'gray'],
      offline: ['cloudOff', n ? `Ngoại tuyến · ${n}` : 'Ngoại tuyến', 'gray'],
      syncing: ['sync', 'Đang đồng bộ', 'blue spin'],
      pending: ['sync', `Chờ gửi ${n}`, 'amber'],
      synced: ['check', 'Đã đồng bộ', 'green'],
      error: ['alert', 'Lỗi đồng bộ', 'red'],
      idle: ['cloud', '', 'gray'],
    };
    const [ic, label, cls] = map[Sync.state] || map.idle;
    el.innerHTML = `<button class="sync-chip ${cls}" data-act="syncChip" title="${esc(Sync.error || label)}">${icon(ic)}<span>${esc(label)}</span></button>`;
  },

  onClick(e) {
    const nav = e.target.closest('[data-href]');
    if (nav) { location.hash = nav.dataset.href; return; }
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const act = el.dataset.act;
    if (act === 'syncChip') { if (Sync.configured()) Actions.syncNow(); else location.hash = '#settings'; return; }
    if (Actions[act]) { e.preventDefault(); Actions[act](el, e); }
  },

  onInput(e) {
    const t = e.target;
    if (t.matches('[data-amount]')) updateAmountPreview(t);
    if (t.matches('[data-recon]')) {
      const id = t.dataset.recon;
      this.state.recon[id] = t.value;
      const actual = parseAmount(t.value);
      const has = t.value.trim() !== '' && !Number.isNaN(actual);
      const diff = has ? actual - (Calc.balances()[id] || 0) : 0;
      $(`[data-recon-result="${id}"]`).innerHTML = reconResult(id, has, diff, !Calc.hasActivity(id));
    }
  },

  onChange(e) {
    const t = e.target;
    if (t.dataset.change === 'txAccount') { this.state.txAccount = t.value; this.refresh(); }
    if (t.dataset.change === 'txCat') { this.state.txCat = t.value; this.refresh(); }
    if (t.matches('[data-act-change="catPick"]')) {
      $$('.cat', t.closest('.cat-grid')).forEach((c) => c.classList.toggle('on', c.contains(t)));
      const f = t.form;
      if (f.type.value === 'income' && f.shared) f.shared.checked = CONFIG.SHARED_INCOME_CATEGORIES.includes(t.value);
    }
  },

  registerSW() {
    if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((reg) => {
      // Kiểm tra bản mới mỗi khi mở lại app
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
    }).catch(() => {});
    let had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!had) { had = true; return; }
      // Có bản mới: tự tải lại nếu không đang nhập dở form
      if (!$('#sheet').classList.contains('open')) location.reload();
      else Toast.show('Đã có phiên bản mới — đóng mở lại app để áp dụng');
    });
  },
};

document.addEventListener('DOMContentLoaded', () => App.init());
