'use strict';
/* =====================================================================
 * SỔ TIỀN — PWA quản lý tiền cá nhân + quỹ chung
 * Offline-first: mọi thao tác ghi ngay vào máy, đồng bộ nền lên Google Sheet.
 * ===================================================================== */

/* ============================ CONFIG ============================ */
const CONFIG = {
  APP_NAME: 'Sổ Tiền',
  VERSION: '1.1.4', // đổi cùng lúc với VERSION trong sw.js khi cập nhật code
  STORAGE_PREFIX: 'sotien.v1.',
  CURRENCY: 'đ',
  NUMBER_LOCALE: 'en-US', // 1,140,880đ như app cũ

  DEFAULT_ROUTE: 'nhap',
  // Màn Nhập vào: luôn về mặc định sau mỗi lần lưu (chỉ đổi khi bạn tự chọn)
  DEFAULT_ACCOUNT_NAME: 'VCB',
  DEFAULT_SHARED_EXPENSE: true, // khoản chi mặc định là "Chung"

  DEFAULT_VIEW_FILTER: 'shared', // Lịch & Báo cáo mặc định xem: 'shared' | 'personal' | 'all'
  AMOUNT_MAX_DIGITS: 12,
  AMOUNT_SUGGEST_MULTIPLIERS: [1e3, 1e4, 1e5], // gõ 14 → gợi ý 14,000 · 140,000 · 1,400,000
  AMOUNT_SUGGEST_BELOW: 1000, // chỉ gợi ý khi số đang gõ nhỏ hơn số này // bàn phím số: tối đa 12 chữ số
  SUGGEST_MIN_CHARS: 1, // gõ bao nhiêu ký tự thì hiện gợi ý ghi chú
  SUGGEST_MAX: 5,
  RECONCILE_REMIND_DAYS: 7, // nhắc đối chiếu khi quá số ngày này
  REPORT_BAR_MONTHS: 6,

  // Danh mục mặc định (sửa thêm trong app: Nhập vào → Chỉnh sửa)
  EXPENSE_CATEGORIES: [
    { id: 'an-uong', name: 'Ăn uống', icon: 'utensils', color: '#EA580C' },
    { id: 'di-lai', name: 'Đi lại', icon: 'car', color: '#2563EB' },
    { id: 'y-te', name: 'Y tế', icon: 'pill', color: '#DC2626' },
    { id: 'cun-cung', name: 'Cún cưng', icon: 'paw', color: '#A16207' },
    { id: 'hang-ngay', name: 'Hàng ngày', icon: 'basket', color: '#0D9488' },
    { id: 'khac', name: 'Khác', icon: 'dots', color: '#64748B' },
  ],
  INCOME_CATEGORIES: [
    { id: 'luong', name: 'Lương', icon: 'briefcase', color: '#059669' },
    { id: 'quy-chung', name: 'Quỹ chung', icon: 'heart', color: '#7C3AED' },
    { id: 'tong-ket-quy', name: 'Tổng kết quỹ', icon: 'check', color: '#7C3AED' },
    { id: 'thu-khac', name: 'Thu khác', icon: 'trend', color: '#0891B2' },
  ],
  SETTLE_CATEGORY: 'tong-ket-quy',
  SHARED_INCOME_CATEGORIES: ['quy-chung', 'tong-ket-quy'],
  CATEGORY_ICONS: ['utensils', 'car', 'pill', 'paw', 'basket', 'dots', 'coffee', 'shirt', 'gift', 'home', 'bolt', 'book', 'plane', 'game', 'heart', 'briefcase', 'trend', 'phone'],
  CATEGORY_COLORS: ['#EA580C', '#2563EB', '#DC2626', '#A16207', '#0D9488', '#64748B', '#7C3AED', '#DB2777', '#059669', '#0891B2', '#CA8A04', '#4F46E5'],

  ACCOUNT_KINDS: {
    bank: { name: 'Ngân hàng', icon: 'bank', color: '#0F766E' },
    wallet: { name: 'Ví điện tử', icon: 'phone', color: '#2563EB' },
    saving: { name: 'Tiết kiệm', icon: 'piggy', color: '#B45309' },
    cash: { name: 'Tiền mặt', icon: 'cash', color: '#475569' },
  },

  SYNC_DEBOUNCE_MS: 1200,
  SYNC_INTERVAL_MS: 60000,
  REQUEST_TIMEOUT_MS: 25000,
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
  chevD: '<path d="m6 9 6 6 6-6"/>',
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
  coffee: '<path d="M4 8h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 9h1.5a2.5 2.5 0 0 1 0 5H17M7 3v2M11 3v2M15 3v2"/>',
  shirt: '<path d="M8 3 3 6l2 4 2-1v12h10V9l2 1 2-4-5-3a4 4 0 0 1-8 0z"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13M12 8S10.5 3.5 8 4.5 9 8 12 8zM12 8s1.5-4.5 4-3.5S15 8 12 8z"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  book: '<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5zM4 21.5V4.5M20 19v3H6.5"/>',
  plane: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
  game: '<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 11v3M5.5 12.5h3M15 12h.01M18 13h.01"/>',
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
  pie: '<path d="M21 12A9 9 0 1 1 12 3v9z"/><path d="M15 3.5A9 9 0 0 1 20.5 9H15z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 2"/>',
  filter: '<path d="M3 5h18l-7 8.5V19l-4 2v-7.5z"/>',
  backspace: '<path d="M21 5H9l-6 7 6 7h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1zM12 9l6 6M18 9l-6 6"/>',
  more: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',
};
const icon = (name, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.dots}</svg>`;

/* ============================ Utils ============================ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'id-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'd').toLowerCase().trim();
const NF = new Intl.NumberFormat(CONFIG.NUMBER_LOCALE);
const money = (n, opt = {}) => {
  const v = Math.round(Number(n) || 0);
  const pre = v < 0 ? '-' : opt.sign && v > 0 ? '+' : '';
  return `${pre}${NF.format(Math.abs(v))}${opt.noUnit ? '' : CONFIG.CURRENCY}`;
};
const moneyShort = (n) => {
  const v = Number(n) || 0, a = Math.abs(v), s = v < 0 ? '-' : '';
  const f = (x, d) => x.toLocaleString(CONFIG.NUMBER_LOCALE, { maximumFractionDigits: d });
  if (a >= 1e9) return s + f(a / 1e9, 2) + ' tỷ';
  if (a >= 1e6) return s + f(a / 1e6, 2) + 'tr';
  if (a >= 1e3) return s + f(a / 1e3, 0) + 'k';
  return s + a;
};
const cellMoney = (n) => (n >= 1e7 ? moneyShort(n) : NF.format(Math.round(n)));
const sum = (arr, f = (t) => t.amount) => arr.reduce((s, x) => s + (Number(f(x)) || 0), 0);
const pad = (n) => String(n).padStart(2, '0');
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseDate = (s) => new Date(s + 'T00:00:00');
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
const shiftDate = (d, k) => { const x = parseDate(d); x.setDate(x.getDate() + k); return ymd(x); };
const daysInMonth = (m) => { const [y, mo] = m.split('-').map(Number); return new Date(y, mo, 0).getDate(); };
const WD = ['CN', 'Th 2', 'Th 3', 'Th 4', 'Th 5', 'Th 6', 'Th 7'];
const dateLong = (d) => { const x = parseDate(d); return `${pad(x.getDate())}/${pad(x.getMonth() + 1)}/${x.getFullYear()} (${WD[x.getDay()]})`; };
const dayHead = (d, withYear = false) => { const x = parseDate(d); return `${pad(x.getDate())}/${pad(x.getMonth() + 1)}${withYear ? '/' + x.getFullYear() : ''} (${WD[x.getDay()]})`; };
const shortDate = (d) => { const x = parseDate(d); return `${pad(x.getDate())}/${pad(x.getMonth() + 1)}/${x.getFullYear()}`; };
const relTime = (ts) => {
  if (!ts) return 'chưa bao giờ';
  const s = Math.round((Date.now() - ts) / 1000);
  if (s < 60) return 'vừa xong';
  if (s < 3600) return `${Math.floor(s / 60)} phút trước`;
  if (s < 86400) return `${Math.floor(s / 3600)} giờ trước`;
  return `${Math.floor(s / 86400)} ngày trước`;
};

/** "1.5" / "1,5" → 1.5 ; "20.428" / "1,140,880" (nhóm 3 số) → 20428 / 1140880 */
const numPart = (s) => (/^\d{1,3}([.,]\d{3})+$/.test(s) ? parseFloat(s.replace(/[.,]/g, '')) : parseFloat(s.replace(',', '.')));

/** Hiểu: 50000, 50.000, 50,000, 50k, 20.428k, 1.5tr, 4tr3, 4tr350, -200k */
function parseAmount(raw) {
  let s = String(raw ?? '').toLowerCase().replace(/\s+/g, '').replace(/đ|₫|vnd/g, '');
  if (!s) return 0;
  let sign = 1;
  if (s[0] === '-' || s[0] === '−') { sign = -1; s = s.slice(1); }
  if (s[0] === '+') s = s.slice(1);
  let m;
  if ((m = s.match(/^([\d.,]+)(?:tr|m|triệu)(\d{0,3})$/))) {
    let v = numPart(m[1]) * 1e6;
    if (m[2]) v += parseInt(m[2].padEnd(3, '0'), 10) * 1000;
    return Number.isNaN(v) ? NaN : sign * Math.round(v);
  }
  if ((m = s.match(/^([\d.,]+)k$/))) { const v = numPart(m[1]) * 1000; return Number.isNaN(v) ? NaN : sign * Math.round(v); }
  if (/^[\d.,]+$/.test(s)) return sign * (parseInt(s.replace(/[.,]/g, ''), 10) || 0);
  return NaN;
}
const parseQty = (raw) => parseFloat(String(raw ?? '').replace(',', '.')) || 0;

/* ============================ Local DB ============================ */
const TABLES = ['accounts', 'tx', 'earmarks', 'gold', 'categories'];
const FIELD_TYPES = {
  accounts: { opening: 'n', sort: 'n', archived: 'b', lastCheck: 'n', lastCheckAmount: 'n' },
  tx: { amount: 'n', shared: 'b', noBalance: 'b' },
  earmarks: { amount: 'n', sort: 'n' },
  gold: { qty: 'n', price: 'n' },
  categories: { sort: 'n', hidden: 'b' },
};

const DB = {
  data: {},
  outbox: {},
  meta: {},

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
  /** Nhiều tab/cửa sổ cùng mở: tab khác vừa lưu → đọc lại để không ghi đè mất dữ liệu của nhau */
  watchOtherTabs() {
    window.addEventListener('storage', (e) => {
      if (!e.key || !e.key.startsWith(CONFIG.STORAGE_PREFIX)) return;
      this.load();
      App.refresh();
      Sync.updateState();
    });
    // Xin trình duyệt giữ dữ liệu lâu dài (không tự xoá khi máy thiếu bộ nhớ)
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  },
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
        // Chỉ xoá khỏi hàng chờ khi server có bảng đó (Code.gs cũ chưa có bảng mới thì giữ lại)
        if (!json.changes || !(op.table in json.changes)) return;
        if (DB.outbox[k] && DB.outbox[k].row.updatedAt === op.row.updatedAt) delete DB.outbox[k];
      });
      const missing = [...new Set(ops.map((op) => op.table))].filter((t) => json.changes && !(t in json.changes));
      const changed = DB.merge(json.changes);
      DB.meta.lastSync = json.serverTime;
      DB.meta.lastSyncAt = Date.now();
      DB.save();
      this.state = 'ok';
      this.error = '';
      if (missing.length) {
        this.state = 'error';
        this.error = 'Google Sheet đang dùng Code.gs cũ nên chưa lưu được Danh mục. Dán Code.gs mới vào Apps Script rồi tạo phiên bản triển khai mới (Quản lý triển khai → ✏️ → Phiên bản mới).';
      }
      if (changed) App.refresh();
    } catch (e) {
      this.state = 'error';
      this.error = e.message || String(e);
    } finally {
      this.running = false;
      if (this.state === 'ok') this.state = 'idle';
      if (this.state === 'error' && this.error !== this.lastShownError && !document.hidden) { this.lastShownError = this.error; Toast.show(this.error, 'err'); }
      this.updateState();
      if (this.again) { this.again = false; this.schedule(300); }
    }
  },
};

/* ============================ Categories ============================ */
const Cats = {
  defaults(kind) {
    return (kind === 'income' ? CONFIG.INCOME_CATEGORIES : CONFIG.EXPENSE_CATEGORIES).map((c, i) => ({ ...c, kind, sort: i + 1, builtin: true, hidden: false }));
  },
  list(kind, { includeHidden = false, includeSystem = false } = {}) {
    const map = {};
    this.defaults(kind).forEach((c) => { map[c.id] = c; });
    DB.all('categories').filter((c) => c.kind === kind).forEach((c) => { map[c.id] = { ...(map[c.id] || {}), ...c }; });
    return Object.values(map)
      .filter((c) => includeHidden || !c.hidden)
      .filter((c) => includeSystem || c.id !== CONFIG.SETTLE_CATEGORY)
      .sort((a, b) => (a.sort || 0) - (b.sort || 0));
  },
  get(id) {
    const all = this.list('expense', { includeHidden: true, includeSystem: true }).concat(this.list('income', { includeHidden: true, includeSystem: true }));
    return all.find((c) => c.id === id) || { id: id || 'khac', name: id || 'Khác', icon: 'dots', color: '#64748B' };
  },
};
const catById = (id) => Cats.get(id);

/* ============================ Calculations ============================ */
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
  shared(m) {
    const all = DB.all('tx');
    const expenses = all.filter((t) => t.type === 'expense' && t.shared && monthOf(t.date) === m);
    const contributions = all.filter((t) => t.type === 'income' && t.shared && t.category !== CONFIG.SETTLE_CATEGORY && monthOf(t.date) === m);
    const settlements = all.filter((t) => t.type === 'income' && t.category === CONFIG.SETTLE_CATEGORY && (t.settleMonth || monthOf(t.date)) === m);
    const byCat = {};
    expenses.forEach((t) => { byCat[t.category] = (byCat[t.category] || 0) + t.amount; });
    const exp = sum(expenses), contrib = sum(contributions), settled = sum(settlements);
    return { expenses, contributions, settlements, byCat, exp, contrib, settled, remaining: exp - contrib - settled };
  },
  passFilter(t, f) { return f === 'all' || (f === 'shared' ? !!t.shared : !t.shared); },
};

function defaultAccountId() {
  const accs = Calc.accounts();
  const byName = accs.find((a) => norm(a.name) === norm(CONFIG.DEFAULT_ACCOUNT_NAME));
  return (byName || accs.find((a) => a.kind === 'bank') || accs[0] || {}).id || '';
}

/** Gợi ý ghi chú từ các khoản đã nhập (ưu tiên dùng nhiều, rồi gần đây) */
function noteSuggestions(q, type) {
  const nq = norm(q);
  if (nq.length < CONFIG.SUGGEST_MIN_CHARS) return [];
  const map = {};
  DB.all('tx').forEach((t) => {
    if (!t.note || (type && t.type !== type)) return;
    const k = norm(t.note);
    const r = map[k] || (map[k] = { note: t.note, count: 0, last: '' });
    r.count++;
    if ((t.date || '') >= r.last) { r.last = t.date || ''; r.note = t.note; }
  });
  return Object.entries(map)
    .filter(([k]) => k !== nq && (k.startsWith(nq) || k.split(/\s+/).some((w) => w.startsWith(nq))))
    .sort(([ka, a], [kb, b]) => (kb.startsWith(nq) - ka.startsWith(nq)) || b.count - a.count || b.last.localeCompare(a.last))
    .slice(0, CONFIG.SUGGEST_MAX)
    .map(([, v]) => v.note);
}

/* ============================ UI helpers ============================ */
const Toast = {
  show(msg, kind = 'ok', action = null) {
    const wrap = $('#toast');
    $$('.toast', wrap).forEach((t) => t.remove()); // chỉ giữ 1 thông báo
    const el = document.createElement('div');
    el.className = `toast toast-${kind}${action ? ' has-act' : ''}`;
    el.innerHTML = `${icon(kind === 'err' ? 'alert' : 'check')}<span>${esc(msg)}</span>${action ? `<button class="toast-act">${esc(action.label)}</button>` : ''}`;
    const close = () => { el.classList.remove('show'); setTimeout(() => el.remove(), 250); };
    if (action) el.querySelector('.toast-act').addEventListener('click', () => { action.fn(); close(); });
    wrap.appendChild(el);
    requestAnimationFrame(() => el.classList.add('show'));
    setTimeout(close, action ? 5000 : kind === 'err' ? 6000 : 2400);
  },
};

/** Bảng trượt / bàn phím mở → thêm 1 mục lịch sử để nút Back của điện thoại đóng nó */
const Overlay = {
  push() { if (!(history.state && history.state.overlay)) history.pushState({ overlay: 1 }, ''); },
  pop() { if (history.state && history.state.overlay) history.back(); },
};

const Sheet = {
  open(html) {
    const root = $('#sheet');
    if (!root.classList.contains('open')) Overlay.push();
    root.innerHTML = `<div class="sheet-backdrop" data-act="closeSheet"></div><div class="sheet-panel" role="dialog" aria-modal="true"><div class="sheet-grip"></div><div class="sheet-body">${html}</div></div>`;
    root.classList.add('open');
    document.body.classList.add('no-scroll');
    requestAnimationFrame(() => root.classList.add('show'));
  },
  replace(html) { const b = $('#sheet .sheet-body'); if (b) b.innerHTML = html; },
  close(fromBack = false) {
    const root = $('#sheet');
    if (root.classList.contains('open') && !fromBack) Overlay.pop();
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

const periodBar = (label, act, extra = '') => `
  <div class="mbar">
    <button class="arrow" data-act="${act}" data-k="-1" aria-label="Trước">${icon('chevL')}</button>
    <div class="mbox">${label}</div>
    <button class="arrow" data-act="${act}" data-k="1" aria-label="Sau">${icon('chevR')}</button>
    ${extra}
  </div>`;

const FILTER_LABEL = { all: 'Tất cả', shared: 'Khoản chung', personal: 'Khoản riêng' };
const filterSelect = (name, value) => `
  <label class="filter">
    <select data-change="${name}" aria-label="Lọc">
      <option value="all" ${value === 'all' ? 'selected' : ''}>Tất cả</option>
      <option value="shared" ${value === 'shared' ? 'selected' : ''}>Chung</option>
      <option value="personal" ${value === 'personal' ? 'selected' : ''}>Riêng</option>
    </select>${icon('chevD')}
  </label>`;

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

/** Dòng giao dịch kiểu app cũ: icon · danh mục · ghi chú (mờ) · số tiền */
function calRow(t, { showDate = false } = {}) {
  const v = txVisual(t);
  let cls = 'neutral', amt = v.display || money(Math.abs(v.amount));
  if (!v.display && (t.type === 'expense' || t.type === 'lend')) cls = '';
  if (!v.display && (t.type === 'income' || t.type === 'repay')) cls = 'inc';
  if (t.type === 'adjust') amt = money(v.amount, { sign: true });
  const note = [showDate ? shortDate(t.date) : '', t.note || v.sub].filter(Boolean).join(' · ');
  return `
    <button class="crow" data-act="editTx" data-id="${t.id}">
      <span class="crow-ic" style="color:${v.color}">${icon(v.ic)}</span>
      <span class="crow-main">
        <span class="crow-t">${esc(v.title)}${t.shared ? '<span class="tag-sh">Chung</span>' : ''}</span>
        <span class="crow-n">${esc(note)}</span>
      </span>
      <span class="crow-a ${cls}">${amt}</span>
    </button>`;
}

function dayNet(list) {
  return sum(list.filter((t) => t.type === 'income')) - sum(list.filter((t) => t.type === 'expense'));
}

function calGroups(list, { withYear = false } = {}) {
  if (!list.length) return '';
  const groups = {};
  list.forEach((t) => { (groups[t.date] || (groups[t.date] = [])).push(t); });
  return Object.keys(groups).sort().reverse().map((d) => {
    const net = dayNet(groups[d]);
    return `
      <div class="dh"><span>${dayHead(d, withYear)}</span><span>${net ? money(net) : ''}</span></div>
      ${groups[d].map((t) => calRow(t)).join('')}`;
  }).join('');
}

function txGroups(list) { return `<div class="clist">${calGroups(list)}</div>`; }

function donutSvg(segments, total, size = 156, width = 22) {
  const r = (size - width) / 2, c = 2 * Math.PI * r, cx = size / 2;
  let off = 0;
  const gap = segments.length > 1 ? 2 : 0;
  const arcs = segments.map(({ value, color }) => {
    const len = total ? (value / total) * c : 0;
    const s = `<circle r="${r}" cx="${cx}" cy="${cx}" fill="none" stroke="${color}" stroke-width="${width}" stroke-dasharray="${Math.max(0, len - gap).toFixed(2)} ${c.toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 ${cx} ${cx})"/>`;
    off += len;
    return s;
  }).join('');
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle r="${r}" cx="${cx}" cy="${cx}" fill="none" stroke="#EEF1F5" stroke-width="${width}"/>${arcs}</svg>`;
}

function catBreakdown(byCat, total) {
  const rows = Object.entries(byCat).sort((a, b) => b[1] - a[1]);
  if (!rows.length) return '';
  return `<div class="card pad breakdown">${rows.map(([id, v]) => {
    const c = catById(id);
    const pct = total ? (v / total) * 100 : 0;
    return `
      <div class="bd-row">
        <span class="bd-ic" style="color:${c.color}">${icon(c.icon)}</span>
        <div class="bd-main">
          <div class="bd-top"><span>${esc(c.name)}</span><span class="num">${money(v)}</span></div>
          <div class="bar thin"><span style="width:${pct.toFixed(1)}%;background:${c.color}"></span></div>
        </div>
        <span class="bd-pct">${pct.toFixed(0)}%</span>
      </div>`;
  }).join('')}</div>`;
}

/* ============================ Entry (màn Nhập vào) ============================ */
function entryDefaults(type, keep = {}) {
  const kind = type === 'income' ? 'income' : 'expense';
  const cats = Cats.list(kind);
  const category = keep.category && cats.some((c) => c.id === keep.category) ? keep.category : (cats[0] || {}).id;
  return {
    type: kind,
    date: keep.date && !keep.dateAuto ? keep.date : todayStr(),
    dateAuto: keep.date ? !!keep.dateAuto : true, // true = tự theo ngày hôm nay (qua ngày mới tự đổi)
    note: keep.note || '',
    amount: keep.amount || '',
    category,
    accountId: defaultAccountId(),
    shared: kind === 'expense' ? CONFIG.DEFAULT_SHARED_EXPENSE : CONFIG.SHARED_INCOME_CATEGORIES.includes(category),
  };
}

function entryDayList(date) {
  const list = Calc.txs().filter((t) => t.date === date);
  if (!list.length) return '';
  const net = dayNet(list);
  return `
    <div class="dh"><span>Đã nhập ${date === todayStr() ? 'hôm nay' : dayHead(date)}</span><span>${net ? money(net) : ''}</span></div>
    ${list.map((t) => calRow(t)).join('')}`;
}

function renderSuggestions() {
  const input = $('#e-note');
  const box = $('#sugg');
  if (!input || !box) return;
  const q = input.value;
  const items = document.activeElement === input ? noteSuggestions(q, App.state.entry.type) : [];
  if (!items.length) { box.hidden = true; box.innerHTML = ''; return; }
  const nq = norm(q);
  const n = q.trim().length;
  box.innerHTML = items.map((s) => {
    const label = norm(s).startsWith(nq) ? `<b>${esc(s.slice(0, n))}</b>${esc(s.slice(n))}` : esc(s);
    return `<button type="button" data-act="pickNote" data-v="${esc(s)}">${icon('history')}<span>${label}</span></button>`;
  }).join('');
  box.hidden = false;
}

/* ============================ Views ============================ */
const Views = {
  nhap() {
    if (!App.state.entry) App.state.entry = entryDefaults('expense');
    const e = App.state.entry;
    if (!DB.get('accounts', e.accountId)) e.accountId = defaultAccountId();
    if (e.dateAuto && e.date !== todayStr()) e.date = todayStr(); // để app qua đêm vẫn nhập đúng ngày
    const accs = Calc.accounts();
    const isExp = e.type === 'expense';
    const cats = Cats.list(isExp ? 'expense' : 'income');
    return {
      title: 'Nhập vào',
      html: `
        <div class="ttabs">
          <button class="${isExp ? 'on' : ''}" data-act="entryType" data-type="expense">Chi tiêu</button>
          <button class="${!isExp ? 'on' : ''}" data-act="entryType" data-type="income">Thu nhập</button>
        </div>
        <form id="entry-form" data-form="entry" class="eform" autocomplete="off" novalidate>
          <div class="erow">
            <span class="elabel">Ngày</span>
            <button type="button" class="arrow" data-act="entryDay" data-k="-1" aria-label="Ngày trước">${icon('chevL')}</button>
            <label class="ebox edate">${dateLong(e.date)} ${icon('calendar')}<input type="date" value="${e.date}" data-entry="date" aria-label="Chọn ngày"></label>
            <button type="button" class="arrow" data-act="entryDay" data-k="1" aria-label="Ngày sau">${icon('chevR')}</button>
          </div>
          <div class="erow">
            <label class="elabel" for="e-note">Ghi chú</label>
            <div class="ewrap">
              <input id="e-note" class="ebox" value="${esc(e.note)}" placeholder="Thêm ghi chú" data-entry="note" autocomplete="off" autocapitalize="sentences" enterkeyhint="next">
              <div class="sugg" id="sugg" hidden></div>
            </div>
          </div>
          <div class="erow">
            <label class="elabel" for="e-amt">${isExp ? 'Tiền chi' : 'Tiền thu'}</label>
            <div class="ebox money-box"><input id="e-amt" value="${esc(e.amount)}" inputmode="none" placeholder="0" data-entry="amount" autocomplete="off" enterkeyhint="done"><span>${CONFIG.CURRENCY}</span></div>
          </div>
          <div class="erow">
            <span class="elabel">${isExp ? 'Từ' : 'Vào'}</span>
            <div class="echips">${accs.length ? accs.map((a) => `<button type="button" class="echip ${a.id === e.accountId ? 'on' : ''}" data-act="entryAcc" data-id="${a.id}">${esc(a.name)}</button>`).join('') : '<a class="link" href="#accounts">+ Tạo tài khoản</a>'}</div>
          </div>
          <div class="erow">
            <span class="elabel">Loại</span>
            <div class="eseg">
              <button type="button" class="${e.shared ? 'on sh' : ''}" data-act="entryShared" data-v="1">Chung</button>
              <button type="button" class="${!e.shared ? 'on' : ''}" data-act="entryShared" data-v="0">Riêng</button>
            </div>
          </div>
          <div class="esec">Danh mục</div>
          <div class="ecats">
            ${cats.map((c) => `<button type="button" class="ecat ${c.id === e.category ? 'on' : ''}" style="--c:${c.color}" data-act="entryCat" data-id="${c.id}">${icon(c.icon)}<span>${esc(c.name)}</span></button>`).join('')}
            <button type="button" class="ecat edit" data-act="editCats" data-kind="${isExp ? 'expense' : 'income'}">${icon('edit')}<span>Chỉnh sửa</span></button>
          </div>
          <button class="ebtn">${isExp ? 'Nhập khoản tiền chi' : 'Nhập khoản tiền thu'}</button>
        </form>
        <div id="entry-today" class="clist">${entryDayList(e.date)}</div>`,
    };
  },

  lich() {
    const st = App.state;
    if (st.search !== null) return Views.search();
    const m = st.lichMonth;
    const all = DB.all('tx').filter((t) => monthOf(t.date) === m && Calc.passFilter(t, st.lichFilter));
    const days = {};
    all.forEach((t) => {
      const d = days[t.date] || (days[t.date] = { inc: 0, exp: 0, shared: false });
      if (t.type === 'income') d.inc += t.amount;
      if (t.type === 'expense') { d.exp += t.amount; if (t.shared) d.shared = true; }
    });
    const [y, mo] = m.split('-').map(Number);
    const first = new Date(y, mo - 1, 1);
    const off = (first.getDay() + 6) % 7;
    const dim = daysInMonth(m);
    const total = Math.ceil((off + dim) / 7) * 7;
    const today = todayStr();
    let cells = '';
    for (let i = 0; i < total; i++) {
      const dt = new Date(y, mo - 1, 1 - off + i);
      const ds = ymd(dt);
      const inMonth = dt.getMonth() === mo - 1;
      const wd = (dt.getDay() + 6) % 7;
      const d = days[ds];
      const cls = [!inMonth && 'out', wd === 5 && 'sat', wd === 6 && 'sun', ds === today && 'today', ds === st.lichDay && 'sel'].filter(Boolean).join(' ');
      cells += `<button class="dc ${cls}" ${inMonth ? `data-act="pickDay" data-d="${ds}"` : 'tabindex="-1"'}>
        <span class="n">${dt.getDate()}</span>
        ${inMonth && d?.inc ? `<span class="i">${cellMoney(d.inc)}</span>` : ''}
        ${inMonth && d?.exp ? `<span class="e">${cellMoney(d.exp)}</span>` : ''}
        ${inMonth && d?.shared ? '<i class="dot"></i>' : ''}
      </button>`;
    }
    const inc = sum(all.filter((t) => t.type === 'income'));
    const exp = sum(all.filter((t) => t.type === 'expense'));
    const list = (st.lichDay && monthOf(st.lichDay) === m ? all.filter((t) => t.date === st.lichDay) : all)
      .sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.updatedAt || 0) - (a.updatedAt || 0));
    return {
      title: 'Lịch',
      action: `<label class="icon-btn filter-btn ${st.lichFilter !== 'all' ? 'active' : ''}" aria-label="Lọc">${icon('filter')}
          <select data-change="lichFilter">
            <option value="all" ${st.lichFilter === 'all' ? 'selected' : ''}>Tất cả</option>
            <option value="shared" ${st.lichFilter === 'shared' ? 'selected' : ''}>Chỉ khoản chung</option>
            <option value="personal" ${st.lichFilter === 'personal' ? 'selected' : ''}>Chỉ khoản riêng</option>
          </select></label>
        <button class="icon-btn" data-act="openSearch" aria-label="Tìm kiếm">${icon('search')}</button>`,
      html: `
        ${periodBar(`${pad(mo)}/${y} <span>(01/${pad(mo)} - ${dim}/${pad(mo)})</span><label class="mpick">${icon('calendar')}<input type="month" value="${m}" data-change="lichPick" aria-label="Chọn tháng"></label>`, 'lichMonth')}
        ${st.lichFilter !== CONFIG.DEFAULT_VIEW_FILTER ? `<div class="day-filter">Đang xem: ${FILTER_LABEL[st.lichFilter]} <button data-act="clearLichFilter">Về ${FILTER_LABEL[CONFIG.DEFAULT_VIEW_FILTER].toLowerCase()} ${icon('x')}</button></div>` : ''}
        <div class="cal">
          <div class="ch">${['Th 2', 'Th 3', 'Th 4', 'Th 5', 'Th 6', 'Th 7', 'CN'].map((x) => `<div>${x}</div>`).join('')}</div>
          <div class="cg">${cells}</div>
        </div>
        <div class="sum">
          <div><span>Thu nhập</span><b class="inc">${money(inc)}</b></div>
          <div><span>Chi tiêu</span><b class="exp">${money(exp)}</b></div>
          <div><span>Tổng</span><b class="${inc - exp < 0 ? 'exp' : 'inc'}">${money(inc - exp)}</b></div>
        </div>
        ${st.lichDay ? `<div class="day-filter">Đang xem ngày ${dayHead(st.lichDay)} <button data-act="pickDay" data-d="${st.lichDay}">Xem cả tháng ${icon('x')}</button></div>` : ''}
        <div class="clist">${list.length ? calGroups(list) : `<p class="muted center pad">${st.lichDay ? 'Ngày này chưa có giao dịch.' : 'Tháng này chưa có giao dịch.'}</p>`}</div>`,
    };
  },

  search() {
    return {
      title: 'Tìm kiếm',
      html: `
        <div class="searchbar">
          <button class="arrow" data-act="closeSearch" aria-label="Đóng tìm kiếm">${icon('chevL')}</button>
          <div class="ebox search-box">${icon('search')}<input id="search-input" placeholder="Ghi chú, danh mục, tên người…" value="${esc(App.state.search)}" data-search autocomplete="off" enterkeyhint="search"></div>
        </div>
        <div id="search-results" class="clist">${searchResults(App.state.search)}</div>`,
    };
  },

  bc() {
    const st = App.state;
    const isMonth = st.bcMode === 'month';
    const kind = st.bcKind;
    const f = st.bcFilter;
    const inPeriod = (d, p = isMonth ? st.bcMonth : st.bcYear) => (isMonth ? monthOf(d) === p : String(d).slice(0, 4) === p);
    const base = DB.all('tx').filter((t) => (t.type === 'income' || t.type === 'expense') && Calc.passFilter(t, f));
    const cur = base.filter((t) => inPeriod(t.date));
    const inc = sum(cur.filter((t) => t.type === 'income'));
    const exp = sum(cur.filter((t) => t.type === 'expense'));
    const list = cur.filter((t) => t.type === kind);
    const total = sum(list);
    const byCat = {};
    list.forEach((t) => { const c = byCat[t.category] || (byCat[t.category] = { sum: 0, count: 0 }); c.sum += t.amount; c.count++; });
    const rows = Object.entries(byCat).sort((a, b) => b[1].sum - a[1].sum);
    const segs = rows.map(([id, v]) => ({ value: v.sum, color: catById(id).color }));

    // So sánh & trung bình
    const prevKey = isMonth ? shiftMonth(st.bcMonth, -1) : String(Number(st.bcYear) - 1);
    const prevTotal = sum(base.filter((t) => t.type === kind && inPeriod(t.date, prevKey)));
    const change = prevTotal ? ((total - prevTotal) / prevTotal) * 100 : null;
    let avgLabel, avg;
    if (isMonth) {
      const n = st.bcMonth === thisMonth() ? new Date().getDate() : daysInMonth(st.bcMonth);
      avgLabel = `TB mỗi ngày (${n} ngày)`; avg = total / n;
    } else {
      const n = st.bcYear === String(new Date().getFullYear()) ? new Date().getMonth() + 1 : 12;
      avgLabel = `TB mỗi tháng (${n} tháng)`; avg = total / n;
    }

    // Biểu đồ cột
    const bars = [];
    if (isMonth) {
      for (let i = CONFIG.REPORT_BAR_MONTHS - 1; i >= 0; i--) {
        const mk = shiftMonth(st.bcMonth, -i);
        bars.push({ label: `T${Number(mk.slice(5))}`, value: sum(base.filter((t) => t.type === kind && monthOf(t.date) === mk)), cur: i === 0, key: mk });
      }
    } else {
      for (let i = 1; i <= 12; i++) {
        const mk = `${st.bcYear}-${pad(i)}`;
        bars.push({ label: `T${i}`, value: sum(base.filter((t) => t.type === kind && monthOf(t.date) === mk)), cur: mk === thisMonth(), key: mk });
      }
    }
    const maxBar = Math.max(1, ...bars.map((b) => b.value));
    const kindLabel = kind === 'expense' ? 'Chi tiêu' : 'Thu nhập';

    return {
      title: 'Báo cáo',
      html: `
        <div class="ttabs">
          <button class="${isMonth ? 'on' : ''}" data-act="bcMode" data-v="month">Hàng tháng</button>
          <button class="${!isMonth ? 'on' : ''}" data-act="bcMode" data-v="year">Hàng năm</button>
        </div>
        ${periodBar(isMonth ? `${st.bcMonth.slice(5)}/${st.bcMonth.slice(0, 4)}` : `Năm ${st.bcYear}`, 'bcShift', filterSelect('bcFilter', f))}
        <div class="sum">
          <div><span>Chi tiêu</span><b class="exp">${money(exp)}</b></div>
          <div><span>Thu nhập</span><b class="inc">${money(inc)}</b></div>
          <div><span>Thu chi</span><b class="${inc - exp < 0 ? 'exp' : 'inc'}">${money(inc - exp)}</b></div>
        </div>
        <div class="ttabs sub">
          <button class="${kind === 'expense' ? 'on' : ''}" data-act="bcKind" data-v="expense">Chi tiêu</button>
          <button class="${kind === 'income' ? 'on' : ''}" data-act="bcKind" data-v="income">Thu nhập</button>
        </div>
        ${total ? `
        <div class="donut-wrap">
          <div class="donut">${donutSvg(segs, total)}<div class="donut-c"><span>Tổng ${kindLabel.toLowerCase()}</span><b>${moneyShort(total)}</b></div></div>
          <div class="legend">${rows.slice(0, 6).map(([id, v]) => { const c = catById(id); return `<div><i style="background:${c.color}"></i><span>${esc(c.name)}</span><em>${((v.sum / total) * 100).toFixed(1)}%</em></div>`; }).join('')}</div>
        </div>
        <div class="clist">${rows.map(([id, v]) => {
          const c = catById(id);
          const pct = (v.sum / total) * 100;
          return `<button class="crow cat-row" data-act="catTx" data-id="${id}">
            <span class="crow-ic" style="color:${c.color}">${icon(c.icon)}</span>
            <span class="crow-main col">
              <span class="crow-top"><span class="crow-t">${esc(c.name)}</span><span class="crow-a">${money(v.sum)}</span></span>
              <span class="crow-top"><span class="bar thin grow"><span style="width:${pct.toFixed(1)}%;background:${c.color}"></span></span><span class="pct">${pct.toFixed(1)}%</span></span>
              <span class="crow-n">${v.count} giao dịch · TB ${moneyShort(v.sum / v.count)}/lần</span>
            </span>
            ${icon('chevR', 'muted')}
          </button>`;
        }).join('')}</div>` : `<p class="muted center pad">Chưa có khoản ${kindLabel.toLowerCase()} nào trong kỳ này.</p>`}
        <div class="insight">
          <div><span>${avgLabel}</span><b>${money(avg)}</b></div>
          <div><span>So với ${isMonth ? 'tháng trước' : 'năm trước'}</span><b class="${change === null ? '' : (change > 0) === (kind === 'expense') ? 'exp' : 'pos'}">${change === null ? '—' : `${change > 0 ? '↑' : '↓'} ${Math.abs(change).toFixed(0)}%`}</b></div>
        </div>
        <div class="chart">
          <div class="chart-h"><b>${kindLabel} ${isMonth ? `${CONFIG.REPORT_BAR_MONTHS} tháng` : `năm ${st.bcYear}`}</b><span>triệu đồng</span></div>
          <div class="bars ${isMonth ? '' : 'dense'}">${bars.map((b) => `
            <button class="${b.cur ? 'cur' : ''}" data-act="bcGoMonth" data-m="${b.key}">
              <em>${b.value ? (b.value / 1e6).toLocaleString(CONFIG.NUMBER_LOCALE, { maximumFractionDigits: b.value >= 1e7 ? 0 : 1 }) : ''}</em>
              <i style="height:${Math.max(b.value ? 3 : 0, (b.value / maxBar) * 90).toFixed(0)}px"></i>
              <span>${b.label}</span>
            </button>`).join('')}</div>
        </div>`,
    };
  },

  vi() {
    const accs = Calc.accounts();
    if (!accs.length) {
      return {
        title: 'Tài khoản',
        html: `<div class="content top-gap">
          ${emptyState('wallet', 'Bắt đầu thiết lập', 'Kết nối Google Sheet để đồng bộ (dữ liệu sẽ tự tải về), hoặc tạo tài khoản đầu tiên.',
            `<div class="col-btns"><a class="btn btn-primary" href="#settings">${icon('cloud')} Kết nối Google Sheet</a><button class="btn btn-ghost" data-act="newAccount">${icon('plus')} Tạo tài khoản</button></div>`)}
        </div>`,
      };
    }
    const bal = Calc.balances();
    const ear = Calc.earmarkTotals();
    const cash = accs.reduce((s, a) => s + (bal[a.id] || 0), 0);
    const loans = Calc.loans().filter((p) => p.outstanding > 0);
    const loanTotal = sum(loans, (p) => p.outstanding);
    const gold = Calc.gold();
    const earTotal = accs.reduce((s, a) => s + (ear[a.id] || 0), 0);
    const free = cash - earTotal;
    const m = thisMonth();
    const sh = Calc.shared(m);
    const stale = accs.filter((a) => !a.lastCheck || Date.now() - a.lastCheck > CONFIG.RECONCILE_REMIND_DAYS * 86400000);
    const staleText = stale.length === 1
      ? `${esc(stale[0].name)} ${stale[0].lastCheck ? `chưa đối chiếu ${Math.floor((Date.now() - stale[0].lastCheck) / 86400000)} ngày` : 'chưa đối chiếu lần nào'}`
      : `${stale.length} tài khoản cần đối chiếu số dư`;

    const accRows = accs.map((a) => {
      const k = CONFIG.ACCOUNT_KINDS[a.kind] || CONFIG.ACCOUNT_KINDS.bank;
      const b = bal[a.id] || 0, e = ear[a.id] || 0, f = b - e;
      return `
        <button class="acc" data-href="#account/${a.id}">
          <span class="acc-ic" style="color:${k.color}">${icon(k.icon)}</span>
          <span class="acc-main">
            <span class="acc-name">${esc(a.name)}</span>
            <span class="acc-sub">${e ? `Dành riêng ${moneyShort(e)} · <b class="${f < 0 ? 'exp' : ''}">Tự do ${moneyShort(f)}</b>` : k.name}</span>
            ${e ? progressBar(e, Math.max(b, e), f < 0 ? 'over' : '') : ''}
          </span>
          <span class="acc-bal">${money(b)}</span>
        </button>`;
    }).join('');

    return {
      title: 'Tài khoản',
      html: `
        <div class="content top-gap">
          <div class="hero-card">
            <div class="hero-label">Tổng tài sản</div>
            <div class="hero-big">${money(cash + loanTotal + gold.cost)}</div>
            <div class="hero-grid">
              <div><span>Trong tài khoản</span><b>${moneyShort(cash)}</b></div>
              <div><span>Đang cho vay</span><b>${moneyShort(loanTotal)}</b></div>
              <div><span>Vàng (giá mua)</span><b>${moneyShort(gold.cost)}</b></div>
            </div>
            <div class="hero-free">
              <div><span>Tiền tự do</span><b class="${free < 0 ? 'warn' : ''}">${money(free)}</b></div>
              <div><span>Đã dành riêng</span><b>${money(earTotal)}</b></div>
            </div>
          </div>

          <div class="qa">
            <button data-act="newTx" data-type="transfer">${icon('transfer')}<span>Chuyển khoản</span></button>
            <button data-act="newTx" data-type="lend">${icon('lend')}<span>Cho vay</span></button>
            <button data-act="newTx" data-type="repay">${icon('repay')}<span>Thu nợ</span></button>
            <a href="#reconcile">${icon('scale')}<span>Đối chiếu</span></a>
          </div>

          ${stale.length ? `<a class="remind" href="#reconcile">${icon('scale')}<span>${staleText}</span><u>Đối chiếu</u></a>` : ''}

          <div class="fund" data-href="#shared">
            ${icon('heart')}
            <div><span>Quỹ chung ${monthLabel(m).toLowerCase()} · ${sh.remaining < 0 ? 'quỹ đang dư' : 'bạn đang ứng'}</span><b>${money(Math.abs(sh.remaining))}</b></div>
            <button data-act="settle" data-m="${m}">Tổng kết</button>
          </div>

          <div class="section-head"><h2>Tài khoản</h2><a class="link" href="#accounts">Quản lý</a></div>
          <div class="card list">${accRows}</div>

          <div class="tiles">
            <a class="tile" href="#loans"><span class="tile-ic" style="color:#B45309">${icon('lend')}</span><div><span>Cho vay · ${loans.length} người</span><b>${money(loanTotal)}</b></div></a>
            <a class="tile" href="#gold"><span class="tile-ic" style="color:#CA8A04">${icon('coins')}</span><div><span>Vàng · ${NF.format(gold.qty)} chỉ</span><b>${money(gold.cost)}</b></div></a>
          </div>
        </div>`,
    };
  },

  account(id) {
    const a = DB.get('accounts', id);
    if (!a) return { title: 'Tài khoản', back: '#vi', html: `<div class="content">${emptyState('alert', 'Không tìm thấy', 'Tài khoản đã bị xoá.')}</div>` };
    const k = CONFIG.ACCOUNT_KINDS[a.kind] || CONFIG.ACCOUNT_KINDS.bank;
    const b = Calc.balances()[id] || 0;
    const ears = DB.all('earmarks').filter((e) => e.accountId === id).sort((x, y) => (x.sort || 0) - (y.sort || 0));
    const e = sum(ears);
    const list = Calc.txs().filter((t) => t.accountId === id || t.toAccountId === id).slice(0, 150);
    return {
      title: a.name,
      back: '#vi',
      action: `<button class="icon-btn" data-act="editAccount" data-id="${a.id}" aria-label="Sửa">${icon('edit')}</button>`,
      html: `
        <div class="content top-gap">
          <div class="hero-card">
            <div class="hero-label">${esc(k.name)} · Số dư theo app</div>
            <div class="hero-big">${money(b)}</div>
            <div class="hero-free">
              <div><span>Tiền tự do</span><b class="${b - e < 0 ? 'warn' : ''}">${money(b - e)}</b></div>
              <div><span>Đã dành riêng</span><b>${money(e)}</b></div>
            </div>
            <div class="hero-note">${icon('scale')} Đối chiếu lần cuối: ${a.lastCheck ? relTime(a.lastCheck) : 'chưa'}</div>
          </div>
          <div class="qa">
            <button data-act="newTx" data-type="expense" data-acc="${id}">${icon('lend')}<span>Chi</span></button>
            <button data-act="newTx" data-type="income" data-acc="${id}">${icon('repay')}<span>Thu</span></button>
            <button data-act="newTx" data-type="transfer" data-acc="${id}">${icon('transfer')}<span>Chuyển</span></button>
            <a href="#reconcile">${icon('scale')}<span>Đối chiếu</span></a>
          </div>
          <div class="section-head"><h2>Khoản dành riêng</h2><button class="link" data-act="newEarmark" data-acc="${id}">${icon('plus')} Thêm</button></div>
          ${ears.length ? `<div class="card list">${ears.map(earmarkRow).join('')}</div>` : `<p class="muted small pad-x">Chưa có khoản nào. Dùng để đánh dấu tiền tiết kiệm, tiền giữ cho việc riêng… trong tài khoản này.</p>`}
          <div class="section-head"><h2>Lịch sử</h2></div>
        </div>
        ${list.length ? txGroups(list) : `<div class="content">${emptyState('list', 'Chưa có giao dịch', 'Các khoản thu chi của tài khoản sẽ hiện ở đây.')}</div>`}`,
    };
  },

  shared() {
    const m = App.state.sharedMonth;
    const s = Calc.shared(m);
    const list = s.expenses.concat(s.contributions, s.settlements).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    return {
      title: 'Quỹ chung',
      back: '#vi',
      html: `
        ${periodBar(`${m.slice(5)}/${m.slice(0, 4)}`, 'sharedMonth')}
        <div class="content">
          <div class="hero-card shared-card">
            <div class="hero-label">Chi chung ${monthLabel(m).toLowerCase()}</div>
            <div class="hero-big">${money(s.exp)}</div>
            <div class="hero-grid">
              <div><span>Nộp vào quỹ</span><b>${moneyShort(s.contrib)}</b></div>
              <div><span>Đã tổng kết</span><b>${moneyShort(s.settled)}</b></div>
              <div><span>${s.remaining < 0 ? 'Quỹ đang dư' : 'Bạn đang ứng'}</span><b>${moneyShort(Math.abs(s.remaining))}</b></div>
            </div>
            <div class="hero-actions">
              ${s.settlements.length ? `<span class="pill ok">${icon('check')} Đã tổng kết ${money(s.settled)}</span>` : `<span class="pill">${icon('calendar')} Chưa tổng kết</span>`}
              <button class="btn btn-light" data-act="settle" data-m="${m}">Tổng kết tháng</button>
            </div>
          </div>
          <div class="qa two">
            <button data-act="newTx" data-type="income" data-cat="quy-chung">${icon('repay')}<span>Nộp vào quỹ</span></button>
            <button data-act="sharedToCalendar">${icon('calendar')}<span>Xem trên lịch</span></button>
          </div>
          ${s.exp ? `<div class="section-head"><h2>Theo danh mục</h2></div>${catBreakdown(s.byCat, s.exp)}` : ''}
          <div class="section-head"><h2>Chi tiết</h2></div>
        </div>
        ${list.length ? txGroups(list) : `<div class="content">${emptyState('heart', 'Chưa có khoản chung', 'Các khoản chi ghi loại “Chung” sẽ tính vào quỹ chung.')}</div>`}`,
    };
  },

  more() {
    const loans = sum(Calc.loans().filter((p) => p.outstanding > 0), (p) => p.outstanding);
    const gold = Calc.gold();
    const ear = sum(DB.all('earmarks'));
    const item = (href, ic, title, sub, color) => `
      <a class="menu-item" href="${href}">
        <span class="menu-ic" style="color:${color}">${icon(ic)}</span>
        <span class="crow-main col"><span class="crow-t">${title}</span><span class="crow-n">${sub}</span></span>
        ${icon('chevR', 'muted')}
      </a>`;
    return {
      title: 'Thêm',
      html: `<div class="content top-gap">
        <div class="card list">
          ${item('#shared', 'heart', 'Quỹ chung', 'Chi chung, nộp quỹ, tổng kết tháng', '#7C3AED')}
          ${item('#reconcile', 'scale', 'Đối chiếu số dư', 'So số dư app với số dư thực tế', '#0F766E')}
          ${item('#loans', 'lend', 'Cho vay', `Đang cho vay ${money(loans)}`, '#B45309')}
          ${item('#earmarks', 'lock', 'Khoản dành riêng', `Tổng ${money(ear)}`, '#7C3AED')}
          ${item('#gold', 'coins', 'Vàng', `${NF.format(gold.qty)} chỉ · ${money(gold.cost)}`, '#CA8A04')}
        </div>
        <div class="card list">
          ${item('#accounts', 'wallet', 'Tài khoản', `${Calc.accounts().length} tài khoản đang dùng`, '#2563EB')}
          <button class="menu-item" data-act="editCats" data-kind="expense"><span class="menu-ic" style="color:#EA580C">${icon('grid')}</span><span class="crow-main col"><span class="crow-t">Danh mục</span><span class="crow-n">Thêm, đổi tên, ẩn danh mục chi/thu</span></span>${icon('chevR', 'muted')}</button>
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
      return `
        <div class="card pad recon">
          <div class="recon-head">
            <div><div class="recon-name">${esc(a.name)}</div><div class="muted small">Đối chiếu: ${a.lastCheck ? relTime(a.lastCheck) : 'chưa'}</div></div>
            <div class="right"><div class="muted small">Theo app</div><div class="strong">${money(bal[a.id] || 0)}</div></div>
          </div>
          <label class="field">
            <span class="field-label">Số dư thực tế trong ${esc(a.name)}</span>
            <input class="amount-input sm" data-recon="${a.id}" value="${esc(raw)}" placeholder="Nhập số dư thật" autocomplete="off" inputmode="numeric">
          </label>
          <div class="recon-result" data-recon-result="${a.id}">${reconResult(a.id, has, diff, !Calc.hasActivity(a.id))}</div>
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
    const total = sum(open, (p) => p.outstanding);
    const card = (p) => `
      <div class="card loan">
        <div class="pad loan-head">
          <span class="avatar">${esc((p.person[0] || '?').toUpperCase())}</span>
          <div class="grow"><div class="recon-name">${esc(p.person)}</div><div class="muted small">Đã mượn ${money(p.lent)} · đã trả ${money(p.repaid)}</div></div>
          <div class="right"><div class="muted small">Còn nợ</div><div class="strong ${p.outstanding > 0 ? 'warn-t' : 'pos'}">${money(p.outstanding)}</div></div>
        </div>
        <div class="clist">${p.items.map((t) => calRow(t, { showDate: true })).join('')}</div>
        <div class="row-btns pad">
          <button class="btn btn-ghost sm" data-act="newTx" data-type="lend" data-person="${esc(p.person)}">${icon('lend')} Cho mượn thêm</button>
          ${p.outstanding > 0 ? `<button class="btn btn-primary sm" data-act="newTx" data-type="repay" data-person="${esc(p.person)}" data-amount="${p.outstanding}">${icon('repay')} Thu nợ</button>` : ''}
        </div>
      </div>`;
    return {
      title: 'Cho vay',
      back: '#more',
      action: `<button class="icon-btn" data-act="newTx" data-type="lend" aria-label="Cho vay mới">${icon('plus')}</button>`,
      html: `
        <div class="content top-gap">
          <div class="hero-card"><div class="hero-label">Tổng đang cho vay</div><div class="hero-big">${money(total)}</div><div class="hero-note">${open.length} người đang nợ</div></div>
          ${open.length ? open.map(card).join('') : emptyState('lend', 'Không ai đang nợ', 'Bấm + để ghi khoản cho vay.')}
          ${closed.length ? `<details class="fold"><summary>Đã trả hết (${closed.length})</summary>${closed.map(card).join('')}</details>` : ''}
        </div>`,
    };
  },

  earmarks() {
    const accs = Calc.accounts();
    const bal = Calc.balances();
    const all = DB.all('earmarks');
    const groups = accs.map((a) => {
      const items = all.filter((e) => e.accountId === a.id).sort((x, y) => (x.sort || 0) - (y.sort || 0));
      const s = sum(items);
      const b = bal[a.id] || 0;
      return `
        <div class="section-head"><h2>${esc(a.name)}</h2><button class="link" data-act="newEarmark" data-acc="${a.id}">${icon('plus')} Thêm</button></div>
        <div class="card">
          <div class="pad ear-sum">
            <div><span class="muted small">Số dư</span><b>${money(b)}</b></div>
            <div><span class="muted small">Dành riêng</span><b>${money(s)}</b></div>
            <div><span class="muted small">Tự do</span><b class="${b - s < 0 ? 'exp' : 'pos'}">${money(b - s)}</b></div>
          </div>
          ${items.length ? `<div class="list">${items.map(earmarkRow).join('')}</div>` : ''}
        </div>`;
    }).join('');
    return {
      title: 'Khoản dành riêng',
      back: '#more',
      html: `
        <div class="content top-gap">
          <div class="hero-card"><div class="hero-label">Tổng tiền đã dành riêng</div><div class="hero-big">${money(sum(all))}</div><div class="hero-note">Tiền vẫn nằm trong tài khoản, chỉ được đánh dấu để không tiêu nhầm.</div></div>
          ${accs.length ? groups : emptyState('wallet', 'Chưa có tài khoản', 'Tạo tài khoản trước.')}
        </div>`,
    };
  },

  gold() {
    const g = Calc.gold();
    return {
      title: 'Vàng',
      back: '#more',
      action: `<button class="icon-btn" data-act="newGold" aria-label="Thêm">${icon('plus')}</button>`,
      html: `
        <div class="content top-gap">
          <div class="hero-card gold-card">
            <div class="hero-label">Tổng vàng đang giữ</div>
            <div class="hero-big">${NF.format(g.qty)} chỉ</div>
            <div class="hero-free">
              <div><span>Tổng giá mua</span><b>${money(g.cost)}</b></div>
              <div><span>Giá mua TB / chỉ</span><b>${money(g.avg)}</b></div>
            </div>
          </div>
          ${g.lots.length ? `<div class="card list">${g.lots.map((l) => `
            <button class="crow" data-act="editGold" data-id="${l.id}">
              <span class="crow-ic" style="color:#CA8A04">${icon('coins')}</span>
              <span class="crow-main col"><span class="crow-t">${NF.format(l.qty)} chỉ × ${money(l.price)}</span>
              <span class="crow-n">${shortDate(l.date)}${l.accountId ? ' · trừ ' + esc(Calc.accountName(l.accountId)) : ''}${l.note ? ' · ' + esc(l.note) : ''}</span></span>
              <span class="crow-a neutral">${money(l.qty * l.price)}</span>
            </button>`).join('')}</div>` : emptyState('coins', 'Chưa có vàng', 'Bấm + để ghi lần mua vàng.')}
        </div>`,
    };
  },

  accounts() {
    const accs = Calc.accounts(true);
    const bal = Calc.balances();
    return {
      title: 'Quản lý tài khoản',
      back: '#vi',
      action: `<button class="icon-btn" data-act="newAccount" aria-label="Thêm">${icon('plus')}</button>`,
      html: `<div class="content top-gap">
        ${accs.length ? `<div class="card list">${accs.map((a) => {
          const k = CONFIG.ACCOUNT_KINDS[a.kind] || CONFIG.ACCOUNT_KINDS.bank;
          return `<button class="crow ${a.archived ? 'dim' : ''}" data-act="editAccount" data-id="${a.id}">
            <span class="crow-ic" style="color:${k.color}">${icon(k.icon)}</span>
            <span class="crow-main col"><span class="crow-t">${esc(a.name)}${a.archived ? '<span class="tag">Đã ẩn</span>' : ''}</span><span class="crow-n">${k.name} · đầu kỳ ${money(a.opening)}</span></span>
            <span class="crow-a neutral">${money(bal[a.id] || 0)}</span>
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
          <button class="menu-item" data-act="syncNow"><span class="menu-ic" style="color:#0F766E">${icon('sync')}</span><span class="crow-main col"><span class="crow-t">Đồng bộ ngay</span><span class="crow-n">Gửi thay đổi và tải dữ liệu mới</span></span></button>
          <button class="menu-item" data-act="fullResync"><span class="menu-ic" style="color:#2563EB">${icon('download')}</span><span class="crow-main col"><span class="crow-t">Tải lại toàn bộ từ Google Sheet</span><span class="crow-n">Dùng khi bạn sửa trực tiếp trên Sheet</span></span></button>
          <button class="menu-item" data-act="exportJson"><span class="menu-ic" style="color:#475569">${icon('upload')}</span><span class="crow-main col"><span class="crow-t">Xuất file sao lưu (JSON)</span><span class="crow-n">Lưu bản sao dữ liệu trên máy</span></span></button>
          <button class="menu-item" data-act="wipeLocal"><span class="menu-ic" style="color:#E11D48">${icon('trash')}</span><span class="crow-main col"><span class="crow-t">Xoá dữ liệu trên máy này</span><span class="crow-n">Dữ liệu trên Google Sheet không bị ảnh hưởng</span></span></button>
        </div>
        <p class="muted small center">${CONFIG.APP_NAME} · phiên bản ${CONFIG.VERSION}</p>
      </div>`,
    };
  },
};

function searchResults(q) {
  const nq = norm(q);
  if (!nq) return `<p class="muted center pad">Gõ để tìm trong toàn bộ giao dịch.</p>`;
  const found = Calc.txs().filter((t) =>
    norm(t.note).includes(nq) || norm(catById(t.category).name).includes(nq) || norm(t.person).includes(nq)).slice(0, 300);
  if (!found.length) return `<p class="muted center pad">Không tìm thấy “${esc(q)}”.</p>`;
  const exp = sum(found.filter((t) => t.type === 'expense'));
  return `<div class="search-sum">${found.length} giao dịch${exp ? ` · tổng chi ${money(exp)}` : ''}</div>${calGroups(found, { withYear: true })}`;
}

function earmarkRow(e) {
  return `
    <button class="crow" data-act="editEarmark" data-id="${e.id}">
      <span class="crow-ic" style="color:#7C3AED">${icon('lock')}</span>
      <span class="crow-main col"><span class="crow-t">${esc(e.name)}</span>${e.note ? `<span class="crow-n">${esc(e.note)}</span>` : ''}</span>
      <span class="crow-a neutral">${money(e.amount)}</span>
    </button>`;
}

function reconResult(id, has, diff, canOpening) {
  if (!has) return '';
  if (diff === 0) {
    return `<div class="recon-ok">${icon('check')} Khớp số dư</div>
      <button class="btn btn-primary sm" data-act="reconMark" data-id="${id}">Xác nhận đã đối chiếu</button>`;
  }
  return `<div class="recon-diff ${diff < 0 ? 'exp' : 'pos'}">${icon('alert')} Lệch ${money(diff, { sign: true })} <span class="muted small">(${diff < 0 ? 'thực tế ít hơn app — có thể quên ghi khoản chi' : 'thực tế nhiều hơn app — có thể quên ghi khoản thu'})</span></div>
    <div class="row-btns wrap">
      <a class="btn btn-ghost sm" data-act="reconView" data-id="${id}">Xem giao dịch</a>
      ${canOpening ? `<button class="btn btn-primary sm" data-act="reconOpening" data-id="${id}">Đặt làm số dư đầu kỳ</button>` : ''}
      <button class="btn ${canOpening ? 'btn-ghost' : 'btn-primary'} sm" data-act="reconAdjust" data-id="${id}">Ghi điều chỉnh</button>
    </div>`;
}

/* ============================ Sheet forms ============================ */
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
  const cats = type === 'expense' || type === 'income' ? Cats.list(type, { includeSystem: type === 'income' }) : [];
  if (d.category && cats.length && !cats.some((c) => c.id === d.category)) cats.push(catById(d.category));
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
        <span><b>Chung</b><span class="muted small">${type === 'expense' ? 'Khoản chi cho cả hai, tính vào quỹ chung' : 'Tiền nộp vào quỹ chung / tổng kết'}</span></span>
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
  if (d.type === 'expense' && d.shared === undefined) d.shared = CONFIG.DEFAULT_SHARED_EXPENSE;
  if (d.type === 'expense' && !d.category) d.category = (Cats.list('expense')[0] || {}).id;
  if (d.type === 'income' && !d.category) d.category = (Cats.list('income')[0] || {}).id;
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

function openCatList(kind) {
  const cats = Cats.list(kind, { includeHidden: true });
  const html = `
    <div class="stack">
      <div class="sheet-title"><h3>Danh mục</h3><button type="button" class="icon-btn" data-act="closeSheet" aria-label="Đóng">${icon('x')}</button></div>
      <div class="seg full">
        <button type="button" class="seg-btn ${kind === 'expense' ? 'on' : ''}" data-act="editCats" data-kind="expense">Chi tiêu</button>
        <button type="button" class="seg-btn ${kind === 'income' ? 'on' : ''}" data-act="editCats" data-kind="income">Thu nhập</button>
      </div>
      <div class="card list flat">${cats.map((c) => `
        <button class="crow ${c.hidden ? 'dim' : ''}" data-act="editCat" data-id="${c.id}" data-kind="${kind}">
          <span class="crow-ic" style="color:${c.color}">${icon(c.icon)}</span>
          <span class="crow-main col"><span class="crow-t">${esc(c.name)}${c.hidden ? '<span class="tag">Đã ẩn</span>' : ''}</span></span>
          ${icon('edit', 'muted')}
        </button>`).join('')}</div>
      <button class="btn btn-ghost" data-act="newCat" data-kind="${kind}">${icon('plus')} Thêm danh mục</button>
    </div>`;
  if ($('#sheet').classList.contains('show')) Sheet.replace(html); else Sheet.open(html);
}

function openCatForm(c) {
  const isEdit = !!c.id;
  Sheet.replace(`
    <form data-form="cat" class="stack" novalidate>
      <div class="sheet-title"><h3>${isEdit ? 'Sửa danh mục' : 'Danh mục mới'}</h3><button type="button" class="icon-btn" data-act="editCats" data-kind="${c.kind}" aria-label="Quay lại">${icon('x')}</button></div>
      <input type="hidden" name="id" value="${esc(c.id || '')}">
      <input type="hidden" name="kind" value="${c.kind}">
      <label class="field"><span class="field-label">Tên</span><input name="name" value="${esc(c.name || '')}" placeholder="VD: Cà phê" autocomplete="off"></label>
      <div class="field"><span class="field-label">Biểu tượng</span>
        <div class="pick-grid">${CONFIG.CATEGORY_ICONS.map((ic) => `<label class="pick"><input type="radio" name="icon" value="${ic}" ${ic === (c.icon || 'dots') ? 'checked' : ''}><span>${icon(ic)}</span></label>`).join('')}</div></div>
      <div class="field"><span class="field-label">Màu</span>
        <div class="pick-grid colors">${CONFIG.CATEGORY_COLORS.map((col) => `<label class="pick"><input type="radio" name="color" value="${col}" ${col === (c.color || CONFIG.CATEGORY_COLORS[0]) ? 'checked' : ''}><span style="background:${col}"></span></label>`).join('')}</div></div>
      ${isEdit ? `<label class="switch-row"><span><b>Ẩn danh mục</b><span class="muted small">Không hiện khi nhập, giao dịch cũ vẫn giữ</span></span><input type="checkbox" name="hidden" ${c.hidden ? 'checked' : ''}><span class="switch"></span></label>` : ''}
      <div class="row-btns sticky-btns">
        ${isEdit && !c.builtin ? `<button type="button" class="btn btn-ghost danger-t" data-act="deleteCat" data-id="${c.id}">${icon('trash')} Xoá</button>` : ''}
        <button class="btn btn-primary grow">${icon('check')} Lưu</button>
      </div>
    </form>`);
}

/* ============================ Form handlers ============================ */
const Forms = {
  entry() {
    const e = App.state.entry;
    const amount = parseAmount(e.amount);
    if (Number.isNaN(amount) || amount <= 0) { Toast.show('Nhập số tiền', 'err'); $('#e-amt')?.focus(); return; }
    if (!e.accountId) { Toast.show('Chọn tài khoản', 'err'); return; }
    const tx = {
      type: e.type, amount, date: e.date, accountId: e.accountId, toAccountId: '', category: e.category,
      shared: !!e.shared, person: '', noBalance: false, note: String(e.note || '').trim(),
      settleMonth: e.type === 'income' && e.category === CONFIG.SETTLE_CATEGORY ? monthOf(e.date) : '',
    };
    // Về mặc định (VCB, Chung) — giữ ngày & danh mục để nhập liên tiếp
    App.state.entry = entryDefaults(e.type, { date: e.date, dateAuto: e.dateAuto, category: e.category });
    const row = DB.put('tx', tx);
    const label = row.note ? `“${row.note}”` : catById(row.category).name;
    Toast.show(`Đã lưu ${label} ${money(e.type === 'expense' ? -amount : amount, { sign: true })}`, 'ok', {
      label: 'Hoàn tác',
      fn: () => { DB.remove('tx', row.id); Toast.show('Đã hoàn tác'); },
    });
    $('#e-note')?.focus();
  },

  tx(form) {
    const d = readForm(form);
    const amount = parseAmount(d.amount);
    if (Number.isNaN(amount) || amount === 0 || (d.type !== 'adjust' && amount < 0)) return Toast.show('Số tiền chưa hợp lệ', 'err');
    if (!d.accountId) return Toast.show('Chọn tài khoản', 'err');
    if (d.type === 'transfer' && (!d.toAccountId || d.toAccountId === d.accountId)) return Toast.show('Chọn 2 tài khoản khác nhau', 'err');
    if ((d.type === 'lend' || d.type === 'repay') && !String(d.person || '').trim()) return Toast.show('Nhập tên người', 'err');
    if ((d.type === 'expense' || d.type === 'income') && !d.category) return Toast.show('Chọn danh mục', 'err');
    const prev = d.id ? DB.data.tx[d.id] || {} : {};
    Sheet.close();
    DB.put('tx', {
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
    });
    Toast.show(d.id ? 'Đã cập nhật' : 'Đã lưu');
  },

  account(form) {
    const d = readForm(form);
    if (!String(d.name || '').trim()) return Toast.show('Nhập tên tài khoản', 'err');
    const opening = parseAmount(d.opening);
    if (Number.isNaN(opening)) return Toast.show('Số dư đầu kỳ chưa hợp lệ', 'err');
    const prev = d.id ? DB.data.accounts[d.id] || {} : {};
    Sheet.close();
    DB.put('accounts', {
      ...prev, id: d.id || undefined, name: d.name.trim(), kind: d.kind, opening,
      sort: Number(d.sort) || prev.sort || Calc.accounts(true).length + 1, archived: !!d.archived,
      lastCheck: prev.lastCheck || 0, lastCheckAmount: prev.lastCheckAmount || 0,
    });
    Toast.show('Đã lưu tài khoản');
  },

  earmark(form) {
    const d = readForm(form);
    const amount = parseAmount(d.amount);
    if (!String(d.name || '').trim()) return Toast.show('Nhập tên khoản', 'err');
    if (Number.isNaN(amount) || amount <= 0) return Toast.show('Số tiền chưa hợp lệ', 'err');
    const prev = d.id ? DB.data.earmarks[d.id] || {} : {};
    Sheet.close();
    DB.put('earmarks', { ...prev, id: d.id || undefined, accountId: d.accountId, name: d.name.trim(), amount, note: String(d.note || '').trim(), sort: prev.sort || DB.all('earmarks').length + 1 });
    Toast.show('Đã lưu');
  },

  gold(form) {
    const d = readForm(form);
    const qty = parseQty(d.qty);
    const price = parseAmount(d.price);
    if (qty <= 0) return Toast.show('Số chỉ chưa hợp lệ', 'err');
    if (Number.isNaN(price) || price <= 0) return Toast.show('Giá chưa hợp lệ', 'err');
    const prev = d.id ? DB.data.gold[d.id] || {} : {};
    Sheet.close();
    DB.put('gold', { ...prev, id: d.id || undefined, date: d.date || todayStr(), qty, price, accountId: d.accountId || '', note: String(d.note || '').trim() });
    Toast.show('Đã lưu');
  },

  settle(form) {
    const d = readForm(form);
    const amount = parseAmount(d.amount);
    if (Number.isNaN(amount) || amount <= 0) return Toast.show('Số tiền chưa hợp lệ', 'err');
    Sheet.close();
    DB.put('tx', {
      type: 'income', amount, date: d.date || todayStr(), accountId: d.accountId, toAccountId: '',
      category: CONFIG.SETTLE_CATEGORY, shared: true, person: '', noBalance: false,
      note: String(d.note || '').trim() || `Tổng kết ${monthLabel(d.month).toLowerCase()}`, settleMonth: d.month,
    });
    Toast.show('Đã tổng kết');
  },

  cat(form) {
    const d = readForm(form);
    const name = String(d.name || '').trim();
    if (!name) return Toast.show('Nhập tên danh mục', 'err');
    const existing = d.id ? Cats.get(d.id) : null;
    const sort = existing?.sort || Cats.list(d.kind, { includeHidden: true }).length + 1;
    DB.put('categories', { ...(d.id ? DB.data.categories[d.id] || {} : {}), id: d.id || undefined, kind: d.kind, name, icon: d.icon || 'dots', color: d.color || CONFIG.CATEGORY_COLORS[0], sort, hidden: !!d.hidden });
    Toast.show('Đã lưu danh mục');
    openCatList(d.kind);
  },

  async settings(form) {
    const d = readForm(form);
    const url = String(d.apiUrl || '').trim();
    const changed = url !== DB.meta.apiUrl;
    DB.meta.apiUrl = url;
    DB.meta.token = String(d.token || '').trim();
    if (changed) DB.meta.lastSync = 0;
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

  // --- Màn Nhập vào ---
  entryType(el) {
    const e = App.state.entry;
    if (e.type === el.dataset.type) return;
    App.state.entry = entryDefaults(el.dataset.type, { date: e.date, dateAuto: e.dateAuto, note: e.note, amount: e.amount });
    App.render();
  },
  entryDay(el) { const e = App.state.entry; e.date = shiftDate(e.date, Number(el.dataset.k)); e.dateAuto = e.date === todayStr(); App.render(); },
  entryAcc(el) { App.state.entry.accountId = el.dataset.id; App.render(); },
  entryShared(el) { App.state.entry.shared = el.dataset.v === '1'; App.render(); },
  entryCat(el) {
    const e = App.state.entry;
    e.category = el.dataset.id;
    if (e.type === 'income') e.shared = CONFIG.SHARED_INCOME_CATEGORIES.includes(e.category);
    App.render();
  },
  pickNote(el) {
    App.state.entry.note = el.dataset.v;
    $('#e-note').value = el.dataset.v;
    $('#sugg').hidden = true;
    $('#e-amt').focus();
  },

  // --- Danh mục ---
  editCats(el) { openCatList(el.dataset.kind || 'expense'); },
  editCat(el) { openCatForm({ ...Cats.get(el.dataset.id), kind: el.dataset.kind }); },
  newCat(el) { openCatForm({ kind: el.dataset.kind }); },
  async deleteCat(el) {
    const id = el.dataset.id;
    const c = Cats.get(id);
    if (DB.all('tx').some((t) => t.category === id)) {
      DB.put('categories', { ...DB.data.categories[id], hidden: true });
      Toast.show('Danh mục đã có giao dịch nên được ẩn thay vì xoá');
      return openCatList(c.kind);
    }
    if (await Sheet.confirm(`Xoá danh mục “${c.name}”?`)) DB.remove('categories', id);
  },

  // --- Lịch ---
  lichMonth(el) { App.state.lichMonth = shiftMonth(App.state.lichMonth, Number(el.dataset.k)); App.state.lichDay = null; App.refresh(); },
  pickDay(el) { App.state.lichDay = App.state.lichDay === el.dataset.d ? null : el.dataset.d; App.refresh(); },
  clearLichFilter() { App.state.lichFilter = CONFIG.DEFAULT_VIEW_FILTER; App.refresh(); },

  // --- Bàn phím số ---
  kpKey(el) { Keypad.press(el.dataset.v); },
  kpPick(el) {
    const input = $('#e-amt');
    if (!input || !App.state.entry) return;
    App.state.entry.amount = NF.format(Number(el.dataset.v));
    input.value = App.state.entry.amount;
    Keypad.update();
    input.blur();
    Keypad.hide();
  },
  kpDone() { $('#e-amt')?.blur(); Keypad.hide(); },

  openSearch() { App.state.search = ''; App.render(); setTimeout(() => $('#search-input')?.focus(), 50); },
  closeSearch() { App.state.search = null; App.render(); },

  // --- Báo cáo ---
  bcMode(el) { App.state.bcMode = el.dataset.v; App.refresh(); },
  bcKind(el) { App.state.bcKind = el.dataset.v; App.refresh(); },
  bcShift(el) {
    const k = Number(el.dataset.k);
    if (App.state.bcMode === 'month') App.state.bcMonth = shiftMonth(App.state.bcMonth, k);
    else App.state.bcYear = String(Number(App.state.bcYear) + k);
    App.refresh();
  },
  bcGoMonth(el) { App.state.bcMode = 'month'; App.state.bcMonth = el.dataset.m; App.refresh(); },
  catTx(el) {
    const st = App.state;
    const isMonth = st.bcMode === 'month';
    const c = catById(el.dataset.id);
    const list = Calc.txs().filter((t) => t.type === st.bcKind && t.category === el.dataset.id && Calc.passFilter(t, st.bcFilter) &&
      (isMonth ? monthOf(t.date) === st.bcMonth : String(t.date).slice(0, 4) === st.bcYear));
    Sheet.open(`
      <div class="stack">
        <div class="sheet-title"><h3>${esc(c.name)} · ${isMonth ? `${st.bcMonth.slice(5)}/${st.bcMonth.slice(0, 4)}` : `năm ${st.bcYear}`}</h3><button type="button" class="icon-btn" data-act="closeSheet">${icon('x')}</button></div>
        <div class="search-sum">${list.length} giao dịch · ${money(sum(list))}</div>
        <div class="clist flat">${calGroups(list)}</div>
      </div>`);
  },

  // --- Giao dịch (sheet) ---
  newTx(el) {
    const ds = el.dataset;
    const draft = { type: ds.type || 'expense' };
    if (ds.acc) draft.accountId = ds.acc;
    if (ds.cat) { draft.category = ds.cat; if (CONFIG.SHARED_INCOME_CATEGORIES.includes(ds.cat)) draft.shared = true; }
    if (ds.person) draft.person = ds.person;
    if (ds.amount) draft.amount = NF.format(Number(ds.amount));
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
    const cats = Cats.list(d.type);
    if ((d.type === 'expense' || d.type === 'income') && !cats.some((c) => c.id === d.category)) d.category = (cats[0] || {}).id;
    if (d.type === 'expense' && !d.id) d.shared = CONFIG.DEFAULT_SHARED_EXPENSE;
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
    if (ok) {
      DB.remove('tx', id);
      Toast.show('Đã xoá', 'ok', { label: 'Hoàn tác', fn: () => { const r = DB.data.tx[id]; if (r) DB.put('tx', { ...r, deleted: false }); } });
    }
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

  sharedMonth(el) { App.state.sharedMonth = shiftMonth(App.state.sharedMonth, Number(el.dataset.k)); App.refresh(); },
  sharedToCalendar() {
    App.state.lichFilter = 'shared'; App.state.lichMonth = App.state.sharedMonth; App.state.lichDay = null;
    location.hash = '#lich';
  },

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
          <div><span>Chi chung</span><b>${money(s.exp)}</b></div>
          <div><span>Đã nộp vào quỹ</span><b>${money(s.contrib)}</b></div>
          <div><span>Đã tổng kết trước đó</span><b>${money(s.settled)}</b></div>
          <div class="total"><span>${s.remaining < 0 ? 'Quỹ đang dư' : 'Bạn đang ứng'}</span><b>${money(Math.abs(s.remaining))}</b></div>
        </div>
        <p class="muted small">Nhập số tiền bạn gái chuyển cho bạn để tổng kết. App ghi một khoản thu “Tổng kết quỹ” vào tài khoản đã chọn.</p>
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
  reconView(el) { location.hash = `#account/${el.dataset.id}`; },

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
    App.state.entry = null;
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

/* ============================ Bàn phím số (ô Tiền chi) ============================ */
const Keypad = {
  mount() {
    const el = document.createElement('div');
    el.id = 'kp';
    el.className = 'kp';
    el.hidden = true;
    el.innerHTML = `
      <div class="kbar"><div class="kval" id="kp-val"></div><button type="button" class="kdone" data-act="kpDone">Xong</button></div>
      <div class="keys">
        ${['7', '8', '9'].map((k) => `<button type="button" class="k" data-act="kpKey" data-v="${k}">${k}</button>`).join('')}
        <button type="button" class="k k-del" data-act="kpKey" data-v="del" aria-label="Xoá 1 số">${icon('backspace')}</button>
        ${['4', '5', '6'].map((k) => `<button type="button" class="k" data-act="kpKey" data-v="${k}">${k}</button>`).join('')}
        <button type="button" class="k k-ac" data-act="kpKey" data-v="clear">AC</button>
        ${['1', '2', '3'].map((k) => `<button type="button" class="k" data-act="kpKey" data-v="${k}">${k}</button>`).join('')}
        <button type="button" class="k k-ok" data-act="kpDone">OK</button>
        <button type="button" class="k" data-act="kpKey" data-v="0">0</button>
        <button type="button" class="k k-z" data-act="kpKey" data-v="000">000</button>
        <button type="button" class="k k-z" data-act="kpKey" data-v="00">00</button>
      </div>`;
    document.body.appendChild(el);
  },
  show() {
    const kp = $('#kp');
    if (!kp || !kp.hidden) return;
    kp.hidden = false;
    Overlay.push();
    document.body.classList.add('kp-open');
    this.update();
    const box = $('#e-amt')?.closest('.erow');
    if (box) {
      const r = box.getBoundingClientRect();
      const limit = window.innerHeight - kp.offsetHeight - 12;
      if (r.bottom > limit) window.scrollBy({ top: r.bottom - limit, behavior: 'smooth' });
    }
  },
  hide(fromBack = false) {
    const kp = $('#kp');
    if (!kp || kp.hidden) return;
    kp.hidden = true;
    if (!fromBack) Overlay.pop();
    document.body.classList.remove('kp-open');
  },
  update() {
    const v = $('#kp-val');
    const n = parseAmount(App.state.entry?.amount || '');
    if (!v) return;
    if (n > 0 && n < CONFIG.AMOUNT_SUGGEST_BELOW) {
      v.innerHTML = CONFIG.AMOUNT_SUGGEST_MULTIPLIERS.map((m) => n * m)
        .filter((x) => String(x).length <= CONFIG.AMOUNT_MAX_DIGITS)
        .map((x) => `<button type="button" class="ksug" data-act="kpPick" data-v="${x}">${NF.format(x)}</button>`).join('');
    } else {
      v.innerHTML = n > 0 ? `${App.state.entry.type === 'income' ? 'Tiền thu' : 'Tiền chi'}: <b>${money(n)}</b>` : '<span class="muted">Gõ số rồi chọn gợi ý</span>';
    }
  },
  press(key) {
    const input = $('#e-amt');
    if (!input || !App.state.entry) return;
    let digits = String(App.state.entry.amount || '').replace(/\D/g, '');
    if (key === 'del') digits = digits.slice(0, -1);
    else if (key === 'clear') digits = '';
    else if (digits || key.replace(/0/g, '')) digits = (digits + key).slice(0, CONFIG.AMOUNT_MAX_DIGITS);
    digits = digits.replace(/^0+(?=\d)/, '');
    if (navigator.vibrate) { try { navigator.vibrate(8); } catch { /* bỏ qua */ } }
    const val = digits && Number(digits) ? NF.format(Number(digits)) : '';
    App.state.entry.amount = val;
    input.value = val;
    this.update();
  },
};

/* ============================ App shell ============================ */
const TABS = [
  { route: 'nhap', label: 'Nhập vào', icon: 'edit' },
  { route: 'lich', label: 'Lịch', icon: 'calendar' },
  { route: 'bc', label: 'Báo cáo', icon: 'pie' },
  { route: 'vi', label: 'Tài khoản', icon: 'wallet' },
  { route: 'more', label: 'Thêm', icon: 'more' },
];
const TAB_OF = { account: 'vi', accounts: 'vi', shared: 'more', reconcile: 'more', loans: 'more', earmarks: 'more', gold: 'more', settings: 'more' };

const App = {
  route: { name: CONFIG.DEFAULT_ROUTE, arg: null },
  state: {
    entry: null,
    lichMonth: thisMonth(), lichFilter: CONFIG.DEFAULT_VIEW_FILTER, lichDay: null, search: null,
    bcMode: 'month', bcMonth: thisMonth(), bcYear: String(new Date().getFullYear()), bcKind: 'expense', bcFilter: CONFIG.DEFAULT_VIEW_FILTER,
    sharedMonth: thisMonth(),
    recon: {},
  },

  init() {
    DB.load();
    DB.watchOtherTabs();
    this.renderTabs();
    Keypad.mount();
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
    document.addEventListener('focusin', (e) => {
      if (e.target.id === 'e-note') renderSuggestions();
      if (e.target.id === 'e-amt') Keypad.show();
    });
    document.addEventListener('focusout', (e) => {
      if (e.target.id === 'e-note') setTimeout(renderSuggestions, 150);
      if (e.target.id === 'e-amt') setTimeout(() => { if (document.activeElement?.id !== 'e-amt') Keypad.hide(); }, 120);
    });
    // Bấm vào gợi ý không làm mất focus ô ghi chú
    document.addEventListener('pointerdown', (e) => { if (e.target.closest('#sugg') || e.target.closest('#kp')) e.preventDefault(); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && $('#sheet').classList.contains('open')) Sheet.close();
      if (e.key === 'Enter' && e.target.id === 'e-note') { e.preventDefault(); $('#sugg').hidden = true; $('#e-amt')?.focus(); }
    });
    this.go();
    Sync.start();
    this.registerSW();
    // Quay lại app (qua ngày mới): cập nhật ngày, tháng đang xem
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible') return;
      const m = thisMonth();
      if (this.seenMonth !== m) { this.state.lichMonth = m; this.state.bcMonth = m; this.state.sharedMonth = m; this.state.bcYear = m.slice(0, 4); this.seenMonth = m; }
      this.refresh();
    });
    this.seenMonth = thisMonth();
    // Nút Back của điện thoại: đóng bảng/bàn phím trước, không thoát màn hình
    window.addEventListener('popstate', () => {
      if ($('#sheet').classList.contains('open')) Sheet.close(true);
      else if (!$('#kp').hidden) { $('#e-amt')?.blur(); Keypad.hide(true); }
    });
  },

  go() {
    const h = location.hash.replace(/^#\/?/, '') || CONFIG.DEFAULT_ROUTE;
    const [name, arg] = h.split('/');
    this.route = { name: Views[name] && name !== 'search' ? name : CONFIG.DEFAULT_ROUTE, arg: arg ? decodeURIComponent(arg) : null };
    if (this.route.name !== 'lich') this.state.search = null;
    Keypad.hide(true); // đổi màn hình: không lùi lịch sử
    Sheet.close(true);
    this.render();
    window.scrollTo(0, 0);
  },

  refresh() {
    const active = document.activeElement;
    if (active && active.matches && (active.matches('[data-recon]') || active.matches('[data-search]'))) return;
    const y = window.scrollY;
    this.render();
    window.scrollTo(0, y);
  },

  render() {
    // Giữ con trỏ trong ô đang gõ khi vẽ lại
    const ae = document.activeElement;
    const fid = ae && ae.id && $('#view').contains(ae) ? ae.id : null;
    let sel = null;
    try { sel = fid && ae.selectionStart != null ? [ae.selectionStart, ae.selectionEnd] : null; } catch { sel = null; }

    const v = Views[this.route.name](this.route.arg) || {};
    $('#view').innerHTML = v.html || '';
    $('#view').dataset.route = this.route.name;
    $('#topbar').innerHTML = `
      <div class="topbar-inner">
        ${v.back ? `<a class="icon-btn back" href="${v.back}" aria-label="Quay lại">${icon('chevL')}</a>` : ''}
        <h1>${esc(v.title || CONFIG.APP_NAME)}</h1>
        ${v.action || ''}
        <span id="sync-chip"></span>
      </div>`;
    const tab = TAB_OF[this.route.name] || this.route.name;
    $$('#tabbar [data-tab]').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
    this.renderSyncChip();

    if (fid) {
      const el = document.getElementById(fid);
      if (el) {
        el.focus({ preventScroll: true });
        if (sel) { try { el.setSelectionRange(sel[0], sel[1]); } catch { /* bỏ qua */ } }
      }
    }
  },

  renderTabs() {
    $('#tabbar').innerHTML = TABS.map((t) => `<a class="tab" data-tab="${t.route}" href="#${t.route}">${icon(t.icon)}<span>${t.label}</span></a>`).join('');
  },

  renderSyncChip() {
    const el = $('#sync-chip');
    if (!el) return;
    const n = DB.pendingCount();
    const map = {
      local: ['cloudOff', 'Chưa kết nối', 'gray'],
      offline: ['cloudOff', n ? `Ngoại tuyến · ${n}` : 'Ngoại tuyến', 'gray'],
      syncing: ['sync', 'Đang đồng bộ', 'blue spin'],
      pending: ['sync', `Chờ gửi ${n}`, 'amber'],
      synced: ['cloud', 'Đã đồng bộ', 'green'],
      error: ['alert', 'Lỗi đồng bộ', 'red'],
      idle: ['cloud', '', 'gray'],
    };
    const [ic, label, cls] = map[Sync.state] || map.idle;
    el.innerHTML = `<button class="sync-chip ${cls}" data-act="syncChip" title="${esc(Sync.error || label)}">${icon(ic)}<span>${esc(label)}</span></button>`;
  },

  onClick(e) {
    const el = e.target.closest('[data-act]');
    if (el) {
      const act = el.dataset.act;
      if (act === 'syncChip') { if (Sync.configured()) Actions.syncNow(); else location.hash = '#settings'; return; }
      if (Actions[act]) {
        e.preventDefault();
        e.stopPropagation();
        Actions[act](el, e);
        return;
      }
    }
    const nav = e.target.closest('[data-href]');
    if (nav) location.hash = nav.dataset.href;
  },

  onInput(e) {
    const t = e.target;
    if (t.dataset.entry === 'note') { this.state.entry.note = t.value; renderSuggestions(); }
    if (t.dataset.entry === 'amount') {
      // Tự thêm dấu phẩy ngăn cách khi gõ số; vẫn cho gõ 50k / 1.5tr
      if (/^[\d,\s]*$/.test(t.value)) {
        const digits = t.value.replace(/\D/g, '').replace(/^0+(?=\d)/, '');
        const fromEnd = t.value.length - (t.selectionStart ?? t.value.length);
        t.value = digits ? NF.format(Number(digits)) : '';
        const pos = Math.max(0, t.value.length - fromEnd);
        try { t.setSelectionRange(pos, pos); } catch { /* bỏ qua */ }
      }
      this.state.entry.amount = t.value;
      Keypad.update();
    }
    if (t.matches('[data-search]')) {
      this.state.search = t.value;
      $('#search-results').innerHTML = searchResults(t.value);
    }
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
    if (t.dataset.entry === 'date' && t.value) { this.state.entry.date = t.value; this.state.entry.dateAuto = t.value === todayStr(); this.render(); }
    if (t.dataset.change === 'lichPick' && t.value) { this.state.lichMonth = t.value; this.state.lichDay = null; this.refresh(); }
    if (t.dataset.change === 'lichFilter') { this.state.lichFilter = t.value; this.refresh(); }
    if (t.dataset.change === 'bcFilter') { this.state.bcFilter = t.value; this.refresh(); }
    if (t.matches('[data-act-change="catPick"]')) {
      $$('.cat', t.closest('.cat-grid')).forEach((c) => c.classList.toggle('on', c.contains(t)));
      const f = t.form;
      if (f.type.value === 'income' && f.shared) f.shared.checked = CONFIG.SHARED_INCOME_CATEGORIES.includes(t.value);
    }
  },

  registerSW() {
    if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((reg) => {
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
    }).catch(() => {});
    let had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!had) { had = true; return; }
      // Có bản mới: tự tải lại nếu không đang nhập dở
      const typing = App.state.entry && (App.state.entry.note || App.state.entry.amount);
      if (!$('#sheet').classList.contains('open') && !typing) location.reload();
      else Toast.show('Đã có phiên bản mới — đóng mở lại app để áp dụng');
    });
  },
};

document.addEventListener('DOMContentLoaded', () => App.init());
