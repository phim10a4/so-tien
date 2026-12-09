/**
 * SỔ TIỀN — Backend Google Apps Script (gắn vào Google Sheet)
 * ------------------------------------------------------------
 * - App trên điện thoại gửi các thay đổi (ops) lên đây, script ghi vào Sheet.
 * - Script trả về các dòng đã thay đổi kể từ lần đồng bộ trước (since).
 * - Mỗi dòng có: id, updatedAt (ms), deleted, _srv (thời điểm server ghi).
 * - Xung đột: bản có updatedAt mới hơn sẽ thắng.
 */

/* ======================= CONFIG ======================= */
const CONFIG = {
  // Chuỗi bí mật: đổi thành chuỗi của riêng bạn, và nhập y hệt trong app (Cài đặt).
  TOKEN: 'DOI-CHUOI-BI-MAT-NAY',

  // Múi giờ dùng khi đọc ô ngày
  TIMEZONE: 'Asia/Ho_Chi_Minh',

  // Các cột hệ thống (không sửa)
  META: ['id', 'updatedAt', 'deleted', '_srv'],

  // Bảng dữ liệu: tên sheet + cột (s = chữ, n = số, b = đúng/sai, d = ngày yyyy-mm-dd)
  TABLES: {
    accounts: {
      sheet: 'TaiKhoan',
      fields: { name: 's', kind: 's', opening: 'n', sort: 'n', archived: 'b', lastCheck: 'n', lastCheckAmount: 'n' },
    },
    tx: {
      sheet: 'GiaoDich',
      fields: {
        date: 'd', type: 's', amount: 'n', accountId: 's', toAccountId: 's', category: 's',
        shared: 'b', person: 's', note: 's', noBalance: 'b', settleMonth: 's',
      },
    },
    earmarks: {
      sheet: 'DanhRieng',
      fields: { accountId: 's', name: 's', amount: 'n', note: 's', sort: 'n' },
    },
    gold: {
      sheet: 'Vang',
      fields: { date: 'd', qty: 'n', price: 'n', accountId: 's', note: 's' },
    },
    categories: {
      sheet: 'DanhMuc',
      fields: { kind: 's', name: 's', icon: 's', color: 's', sort: 'n', hidden: 'b' },
    },
  },
};

/* ===== Dữ liệu ban đầu (chạy hàm napDuLieuBanDau 1 lần, chỉ chạy khi chưa có tài khoản nào) =====
 * Số dư tài khoản để 0: vào app > Đối chiếu để đặt số dư thực tế.
 * Khoản cho vay / vàng ở đây là khoản CŨ: không trừ vào số dư (noBalance).
 */
const SEED = {
  // Ví dụ — sửa thành dữ liệu của bạn TRƯỚC khi chạy (đừng commit dữ liệu thật lên repo công khai)
  accounts: [
    { key: 'vcb', name: 'VCB', kind: 'bank' },
    { key: 'vcbtk', name: 'VCB Tiết kiệm', kind: 'saving' },
    { key: 'momo', name: 'Momo', kind: 'wallet' },
    { key: 'zalo', name: 'Zalopay', kind: 'wallet' },
  ],
  earmarks: [
    // { acc: 'vcb', name: 'Tiết kiệm', amount: 10000000, note: '' },
  ],
  loans: [
    // { person: 'Tên', acc: 'vcb', amount: 1000000 },
  ],
  gold: [
    // { qty: 1, price: 13600000, note: '' },
  ],
};

/* ======================= HTTP ======================= */

function doGet() {
  return json_({ ok: true, app: 'so-tien', time: Date.now() });
}

function doPost(e) {
  let body;
  try {
    body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  } catch (err) {
    return json_({ ok: false, error: 'bad_json' });
  }
  if (body.token !== CONFIG.TOKEN) return json_({ ok: false, error: 'unauthorized' });

  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(25000);
  } catch (err) {
    return json_({ ok: false, error: 'busy' });
  }
  try {
    const now = Date.now();
    const since = Number(body.since) || 0;
    const byTable = {};
    (body.ops || []).forEach(function (op) {
      if (!op || !CONFIG.TABLES[op.table] || !op.row || !op.row.id) return;
      if (!byTable[op.table]) byTable[op.table] = [];
      byTable[op.table].push(op.row);
    });

    const changes = {};
    Object.keys(CONFIG.TABLES).forEach(function (table) {
      changes[table] = sync_(table, byTable[table] || [], since, now);
    });
    return json_({ ok: true, serverTime: now, changes: changes });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  } finally {
    lock.releaseLock();
  }
}

/* ======================= Core ======================= */

function columns_(table) {
  return CONFIG.META.concat(Object.keys(CONFIG.TABLES[table].fields));
}

function typeOf_(table, col) {
  if (col === 'id') return 's';
  if (col === 'updatedAt' || col === '_srv') return 'n';
  if (col === 'deleted') return 'b';
  return CONFIG.TABLES[table].fields[col];
}

function sheet_(table) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const name = CONFIG.TABLES[table].sheet;
  let sh = ss.getSheetByName(name);
  const cols = columns_(table);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.getRange(1, 1, 1, cols.length).setValues([cols]).setFontWeight('bold').setBackground('#0B2230').setFontColor('#FFFFFF');
    sh.setFrozenRows(1);
  } else {
    // Bổ sung cột mới nếu CONFIG thêm field
    const lastCol = Math.max(sh.getLastColumn(), 1);
    const header = sh.getRange(1, 1, 1, lastCol).getValues()[0];
    if (header.join('|') !== cols.join('|')) {
      sh.getRange(1, 1, 1, cols.length).setValues([cols]).setFontWeight('bold').setBackground('#0B2230').setFontColor('#FFFFFF');
    }
  }
  return sh;
}

function toCell_(type, v) {
  if (type === 'n') return Number(v) || 0;
  if (type === 'b') return v === true || v === 'TRUE' || v === 'true';
  return v === null || v === undefined ? '' : String(v);
}

function fromCell_(type, v) {
  if (type === 'n') return Number(v) || 0;
  if (type === 'b') return v === true || v === 'TRUE' || v === 'true';
  if (v instanceof Date) return Utilities.formatDate(v, CONFIG.TIMEZONE, 'yyyy-MM-dd');
  const s = v === null || v === undefined ? '' : String(v);
  return /^'[=+\-@]/.test(s) ? s.slice(1) : s;
}

function sync_(table, rows, since, now) {
  const sh = sheet_(table);
  const cols = columns_(table);
  const types = cols.map(function (c) { return typeOf_(table, c); });
  const lastRow = sh.getLastRow();
  const data = lastRow > 1 ? sh.getRange(2, 1, lastRow - 1, cols.length).getValues() : [];

  if (rows.length) {
    const index = {};
    data.forEach(function (r, i) { index[String(r[0])] = i; });
    let changed = false;
    rows.forEach(function (row) {
      const cells = cols.map(function (c, j) { return toCell_(types[j], row[c]); });
      cells[3] = now; // _srv
      const i = index[String(row.id)];
      if (i !== undefined) {
        const cur = Number(data[i][1]) || 0;
        if ((Number(row.updatedAt) || 0) < cur) return; // bản trên Sheet mới hơn
        data[i] = cells;
      } else {
        index[String(row.id)] = data.length;
        data.push(cells);
      }
      changed = true;
    });
    if (changed) {
      const need = data.length + 1;
      if (sh.getMaxRows() < need) sh.insertRowsAfter(sh.getMaxRows(), need - sh.getMaxRows() + 50);
      // Cột chữ/ngày để định dạng text, tránh Sheet tự đổi kiểu
      types.forEach(function (t, j) {
        if (t === 's' || t === 'd') sh.getRange(2, j + 1, data.length, 1).setNumberFormat('@');
      });
      // Chữ bắt đầu bằng = + - @ có thể bị Sheet hiểu là công thức: thêm ' để giữ nguyên chữ
      const safe = data.map(function (r) {
        return r.map(function (v, j) {
          return types[j] === 's' && typeof v === 'string' && /^[=+\-@]/.test(v) ? "'" + v : v;
        });
      });
      sh.getRange(2, 1, data.length, cols.length).setValues(safe);
    }
  }

  return data
    .filter(function (r) { return r[0] !== '' && (Number(r[3]) || 0) > since; })
    .map(function (r) {
      const o = {};
      cols.forEach(function (c, j) { if (c !== '_srv') o[c] = fromCell_(types[j], r[j]); });
      return o;
    });
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/* ======================= Chạy tay trong trình soạn thảo ======================= */

/** Bước 1: tạo các sheet + cấp quyền. */
function caiDat() {
  Object.keys(CONFIG.TABLES).forEach(sheet_);
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const def = ss.getSheetByName('Sheet1') || ss.getSheetByName('Trang tính1');
  if (def && ss.getSheets().length > 1 && def.getLastRow() === 0) ss.deleteSheet(def);
  Logger.log('Đã tạo các sheet: ' + Object.keys(CONFIG.TABLES).map(function (t) { return CONFIG.TABLES[t].sheet; }).join(', '));
}

/** Bước 2 (tuỳ chọn): nạp tài khoản, khoản dành riêng, cho vay, vàng từ SEED. */
function napDuLieuBanDau() {
  caiDat();
  if (sheet_('accounts').getLastRow() > 1) {
    Logger.log('Đã có tài khoản, bỏ qua để tránh nạp trùng.');
    return;
  }
  const now = Date.now();
  const today = Utilities.formatDate(new Date(), CONFIG.TIMEZONE, 'yyyy-MM-dd');
  const ids = {};
  const base = function (extra) {
    return Object.assign({ id: Utilities.getUuid(), updatedAt: now, deleted: false }, extra);
  };

  const accounts = SEED.accounts.map(function (a, i) {
    const row = base({ name: a.name, kind: a.kind, opening: 0, sort: i + 1, archived: false, lastCheck: 0, lastCheckAmount: 0 });
    ids[a.key] = row.id;
    return row;
  });
  const earmarks = SEED.earmarks.map(function (e, i) {
    return base({ accountId: ids[e.acc], name: e.name, amount: e.amount, note: e.note || '', sort: i + 1 });
  });
  const tx = SEED.loans.map(function (l) {
    return base({
      date: today, type: 'lend', amount: l.amount, accountId: ids[l.acc], toAccountId: '', category: '',
      shared: false, person: l.person, note: 'Khoản cũ', noBalance: true, settleMonth: '',
    });
  });
  const gold = SEED.gold.map(function (g) {
    return base({ date: today, qty: g.qty, price: g.price, accountId: '', note: g.note || '' });
  });

  sync_('accounts', accounts, now, now);
  sync_('earmarks', earmarks, now, now);
  sync_('tx', tx, now, now);
  sync_('gold', gold, now, now);
  Logger.log('Đã nạp dữ liệu ban đầu.');
}
