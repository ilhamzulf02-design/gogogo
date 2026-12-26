"use strict";
/* ==========================================================
   SMARTSTOCK — Intelligent Inventory Management System
   Vanilla JS + IndexedDB + html5-qrcode (all barcode formats)
   ========================================================== */

/* ---------------- 0. UTIL ---------------- */
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const uid = () => (self.crypto && self.crypto.randomUUID)
  ? self.crypto.randomUUID()
  : 'id' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g,
  c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`; };
const parseD = s => s ? new Date(s + 'T00:00:00') : null;
const fmtDate = s => { const d = parseD(s); return d ? `${pad(d.getDate())}/${pad(d.getMonth()+1)}/${d.getFullYear()}` : '—'; };
const fmtDT = ts => { if (!ts) return '—'; const d = new Date(ts);
  return `${pad(d.getDate())}/${pad(d.getMonth()+1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const daysLeft = s => { if (!s) return Infinity; const t = new Date(); t.setHours(0,0,0,0);
  const e = parseD(s); return Math.round((e - t) / 86400000); };
const clamp = (v,a,b) => Math.max(a, Math.min(b, v));
const num = v => { const n = Number(v); return Number.isFinite(n) ? n : 0; };

function toast(msg, type = 'ok') {
  const el = document.createElement('div');
  el.className = 'toast ' + type;
  el.textContent = msg;
  $('#toasts').appendChild(el);
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 300); }, 3400);
}

function icon(name) {
  const P = {
    dashboard:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    box:'<path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/>',
    scan:'<path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M3 12h18"/>',
    stock:'<path d="M7 4v16"/><path d="M3 8l4-4 4 4"/><path d="M17 20V4"/><path d="M21 16l-4 4-4-4"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    chart:'<path d="M3 3v18h18"/><path d="M7 15l4-5 3 3 5-7"/>',
    bell:'<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
    chat:'<path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.5 8.5 0 0 1-3.8-.9L3 21l1.9-4.6A8.4 8.4 0 0 1 4 11.5 8.4 8.4 0 0 1 12.5 3 8.4 8.4 0 0 1 21 11.5z"/>',
    list:'<path d="M8 6h13"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M3 6h.01"/><path d="M3 12h.01"/><path d="M3 18h.01"/>',
    users:'<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    logout:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/>',
    search:'<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',
    warn:'<path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    check:'<path d="M20 6L9 17l-5-5"/>',
    camera:'<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
    trash:'<path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>',
    edit:'<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4z"/>',
    x:'<path d="M18 6L6 18M6 6l12 12"/>',
  };
  return `<svg viewBox="0 0 24 24">${P[name] || ''}</svg>`;
}

/* ---------------- 1. DATABASE ---------------- */
const DB_NAME = 'smartstock_db', DB_VER = 1;
const STORES = {
  businesses:   { key: 'id' },
  users:        { key: 'id', idx: 'businessId' },
  products:     { key: 'id', idx: 'businessId' },
  batches:      { key: 'id', idx: 'businessId' },
  transactions: { key: 'id', idx: 'businessId' },
  notifications:{ key: 'id', idx: 'businessId' },
  logs:         { key: 'id', idx: 'businessId' },
  catalog:      { key: 'barcode' }
};
let db = null;

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VER);
    req.onupgradeneeded = e => {
      const d = e.target.result;
      for (const [name, cfg] of Object.entries(STORES)) {
        if (!d.objectStoreNames.contains(name)) {
          const s = d.createObjectStore(name, { keyPath: cfg.key });
          if (cfg.idx) s.createIndex('businessId', 'businessId', { unique: false });
        }
      }
    };
    req.onsuccess = e => { db = e.target.result; resolve(db); };
    req.onerror  = () => reject(req.error || new Error('Gagal membuka database'));
  });
}
const _req = r => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });

function dbGet(store, key) { return _req(db.transaction(store).objectStore(store).get(key)); }
function dbAll(store) { return _req(db.transaction(store).objectStore(store).getAll()); }
function dbByBiz(store, biz) { return _req(db.transaction(store).objectStore(store).index('businessId').getAll(biz)); }
function dbPut(store, value) {
  return new Promise((res, rej) => {
    const t = db.transaction(store, 'readwrite');
    t.objectStore(store).put(value);
    t.oncomplete = () => res(value);
    t.onerror = () => rej(t.error);
    t.onabort = () => rej(t.error);
  });
}
function dbDel(store, key) {
  return new Promise((res, rej) => {
    const t = db.transaction(store, 'readwrite');
    t.objectStore(store).delete(key);
    t.oncomplete = () => res(true);
    t.onerror = () => rej(t.error);
  });
}

/* ---------------- 2. AUTH ---------------- */
const hex = buf => Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
const fromHex = h => new Uint8Array((h.match(/.{1,2}/g) || []).map(b => parseInt(b, 16)));

async function hashPassword(password, saltHex) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: fromHex(saltHex), iterations: 120000, hash: 'SHA-256' }, key, 256);
  return hex(bits);
}
function randomSalt() {
  const a = new Uint8Array(16);
  crypto.getRandomValues(a);
  return hex(a);
}

const SESSION_KEY = 'ss_session_v1';

async function registerUser({ businessName, name, email, password }) {
  email = email.trim().toLowerCase();
  if (!businessName.trim()) throw new Error('Nama usaha wajib diisi.');
  if (!name.trim()) throw new Error('Nama lengkap wajib diisi.');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error('Format email tidak valid.');
  if (password.length < 6) throw new Error('Password minimal 6 karakter.');

  const allUsers = await dbAll('users');
  if (allUsers.some(u => u.email === email)) throw new Error('Email sudah terdaftar. Silakan login.');

  const bizId = uid();
  const salt = randomSalt();
  const business = {
    id: bizId, name: businessName.trim(), type: 'UMKM',
    createdAt: Date.now(),
    settings: {
      expiryEnabled: true, expiryWarningDays: 30, defaultMinStock: 5,
      notif: { inApp: true, web: true, whatsapp: false }, whatsappNumber: ''
    }
  };
  const user = {
    id: uid(), businessId: bizId, name: name.trim(), email,
    salt, passwordHash: await hashPassword(password, salt),
    role: 'owner', active: true, createdAt: Date.now()
  };
  await dbPut('businesses', business);
  await dbPut('users', user);
  await logAction(bizId, user.id, 'REGISTER', `Usaha "${business.name}" terdaftar`);
  return { business, user };
}

async function loginUser(email, password) {
  email = email.trim().toLowerCase();
  const allUsers = await dbAll('users');
  const user = allUsers.find(u => u.email === email);
  if (!user) throw new Error('Email atau password salah.');
  if (!user.active) throw new Error('Akun ini dinonaktifkan oleh admin.');
  const hash = await hashPassword(password, user.salt);
  if (hash !== user.passwordHash) throw new Error('Email atau password salah.');
  const business = await dbGet('businesses', user.businessId);
  if (!business) throw new Error('Data usaha tidak ditemukan.');
  return { business, user };
}

function saveSession(user, business) {
  localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: user.id, businessId: business.id }));
}
function clearSession() { localStorage.removeItem(SESSION_KEY); }

/* ---------------- 3. STATE ---------------- */
const state = {
  user: null, business: null,
  products: [], batches: [], transactions: [], notifications: [], users: [], logs: [],
  stock: new Map(), catalog: [], chat: [],
  ui: { productSearch: '', productCat: '', txFilter: 'all', repFrom: '', repTo: '' }
};

async function refresh() {
  const b = state.business.id;
  const [products, batches, transactions, notifications, users, logs] = await Promise.all([
    dbByBiz('products', b), dbByBiz('batches', b), dbByBiz('transactions', b),
    dbByBiz('notifications', b), dbByBiz('users', b), dbByBiz('logs', b)
  ]);
  state.products = products;
  state.batches = batches;
  state.transactions = transactions.sort((x, y) => y.createdAt - x.createdAt);
  state.notifications = notifications.sort((x, y) => y.createdAt - x.createdAt);
  state.users = users;
  state.logs = logs.sort((x, y) => y.createdAt - x.createdAt);

  state.stock = new Map();
  for (const bt of batches) {
    state.stock.set(bt.productId, (state.stock.get(bt.productId) || 0) + bt.qty);
  }
}

const productById = id => state.products.find(p => p.id === id);
const productName = id => (productById(id) || {}).name || 'Produk tidak dikenal';
const stockOf = id => state.stock.get(id) || 0;
const activeProducts = () => state.products.filter(p => !p.archived);

async function logAction(businessId, userId, action, detail) {
  try {
    await dbPut('logs', { id: uid(), businessId, userId, action, detail, createdAt: Date.now() });
  } catch (e) { /* logging must never break the app */ }
}

/* ---------------- 4. PERMISSIONS ---------------- */
const PERMS = {
  owner: ['product.write','stock.write','user.manage','settings.write','report.read','notif.read','agent.use','scan.use'],
  staff: ['product.write','stock.write','report.read','notif.read','agent.use','scan.use'],
  viewer:['report.read','notif.read']
};
const can = perm => !!state.user && (PERMS[state.user.role] || []).includes(perm);
const ROLE_LABEL = { owner: 'Owner / Admin', staff: 'Staff', viewer: 'Viewer' };

/* ---------------- 5. IMAGE & AI ---------------- */
function loadImage(src) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = () => rej(new Error('Gambar tidak dapat dibaca.'));
    img.src = src;
  });
}

async function makeThumb(source, max = 220) {
  const url = (typeof source === 'string') ? source : URL.createObjectURL(source);
  try {
    const img = await loadImage(url);
    const scale = Math.min(1, max / Math.max(img.width || 1, img.height || 1));
    const w = Math.max(1, Math.round((img.width || 1) * scale));
    const h = Math.max(1, Math.round((img.height || 1) * scale));
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    c.getContext('2d').drawImage(img, 0, 0, w, h);
    return c.toDataURL('image/jpeg', 0.72);
  } finally {
    if (typeof source !== 'string') URL.revokeObjectURL(url);
  }
}

async function imageFeature(dataURL) {
  const img = await loadImage(dataURL);
  const N = 16;
  const c = document.createElement('canvas');
  c.width = N; c.height = N;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, N, N);
  const d = ctx.getImageData(0, 0, N, N).data;
  const v = new Array(N * N);
  for (let i = 0; i < N * N; i++) {
    const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2];
    v[i] = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  }
  const mean = v.reduce((a, b) => a + b, 0) / v.length;
  const centered = v.map(x => x - mean);
  const norm = Math.sqrt(centered.reduce((a, b) => a + b * b, 0)) || 1;
  return centered.map(x => x / norm);
}

function cosineSimilarity(a, b) {
  if (!a || !b || a.length !== b.length) return 0;
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s;
}

async function recognizeImage(dataURL) {
  const feat = await imageFeature(dataURL);
  const results = [];
  for (const p of activeProducts()) {
    if (!p.imageFeat) continue;
    const sim = cosineSimilarity(feat, p.imageFeat);
    const conf = Math.round(clamp(sim, 0, 1) * 100);
    if (conf >= 40) results.push({ product: p, confidence: conf });
  }
  results.sort((a, b) => b.confidence - a.confidence);
  return results.slice(0, 4);
}

/* ---------------- 6. NOTIFICATION ENGINE ---------------- */
async function runChecks() {
  if (!state.business) return;
  const s = state.business.settings || {};
  const now = Date.now();
  const DAY = 86400000;

  const recentKeys = new Set();
  for (const n of state.notifications) {
    if (now - n.createdAt < DAY) recentKeys.add(n.dedupeKey);
  }

  const toCreate = [];
  const warnDays = num(s.expiryWarningDays) || 30;

  for (const p of activeProducts()) {
    const st = stockOf(p.id);
    const min = num(p.minStock);
    if (st <= min && min >= 0) {
      const key = `low:${p.id}`;
      if (!recentKeys.has(key)) {
        toCreate.push({
          type: 'low_stock', title: 'Stok Rendah',
          body: `${p.name} tersisa ${st} ${p.unit || 'pcs'} (minimum ${min}).`,
          productId: p.id, dedupeKey: key
        });
      }
    }
  }

  if (s.expiryEnabled) {
    for (const bt of state.batches) {
      if (!bt.expiryDate || bt.qty <= 0) continue;
      const d = daysLeft(bt.expiryDate);
      if (d < 0) {
        const key = `exp:${bt.id}:expired`;
        if (!recentKeys.has(key)) toCreate.push({
          type: 'expired', title: 'Produk Kedaluwarsa',
          body: `${productName(bt.productId)} batch ${bt.batchNo || '—'} sudah kedaluwarsa sejak ${fmtDate(bt.expiryDate)}.`,
          productId: bt.productId, batchId: bt.id, dedupeKey: key
        });
      } else if (d <= warnDays) {
        const key = `exp:${bt.id}:soon`;
        if (!recentKeys.has(key)) toCreate.push({
          type: 'expiring', title: 'Mendekati Kedaluwarsa',
          body: `${productName(bt.productId)} batch ${bt.batchNo || '—'} kedaluwarsa dalam ${d} hari (${fmtDate(bt.expiryDate)}).`,
          productId: bt.productId, batchId: bt.id, dedupeKey: key
        });
      }
    }
  }

  for (const n of toCreate) {
    const notif = {
      id: uid(), businessId: state.business.id, ...n,
      read: false, createdAt: Date.now()
    };
    await dbPut('notifications', notif);
    if (s.notif && s.notif.web && 'Notification' in window && Notification.permission === 'granted') {
      try { new Notification(n.title, { body: n.body, tag: n.dedupeKey }); } catch (e) {}
    }
  }
  if (toCreate.length) await refresh();
  updateBell();
}

function updateBell() {
  const unread = state.notifications.filter(n => !n.read).length;
  const dot = $('#bellDot');
  if (dot) dot.classList.toggle('hidden', unread === 0);
  const badge = $('#nav .nav-item[data-route="notifications"] .badge');
  if (badge) {
    badge.textContent = unread > 99 ? '99+' : unread;
    badge.style.display = unread ? '' : 'none';
  }
}

/* ---------------- 7. UI HELPERS ---------------- */
function openModal(opts) {
  const back = $('#modalBackdrop');
  back.innerHTML = `
    <div class="modal ${opts.wide ? 'wide' : ''}" role="dialog" aria-modal="true">
      <div class="modal-head">
        <h3>${esc(opts.title)}</h3>
        <button class="icon-btn" data-close aria-label="Tutup">✕</button>
      </div>
      <div class="modal-body">${opts.body || ''}</div>
      ${opts.footer === false ? '' : `
      <div class="modal-foot">
        <button class="btn ghost" data-close>${esc(opts.cancelLabel || 'Batal')}</button>
        <button class="btn primary" data-submit>${esc(opts.submitLabel || 'Simpan')}</button>
      </div>`}
    </div>`;
  back.classList.add('open');

  const close = () => { back.classList.remove('open'); back.innerHTML = ''; };
  $$('[data-close]', back).forEach(b => b.onclick = close);
  back.onclick = e => { if (e.target === back) close(); };

  const submitBtn = $('[data-submit]', back);
  if (submitBtn) {
    submitBtn.onclick = async () => {
      try {
        submitBtn.disabled = true;
        const ok = await opts.onSubmit($('.modal-body', back), close);
        if (ok !== false) close();
      } catch (err) {
        toast(err.message || 'Terjadi kesalahan.', 'err');
      } finally {
        if (document.body.contains(submitBtn)) submitBtn.disabled = false;
      }
    };
  }
  const firstInput = $('input,select,textarea', back);
  if (firstInput && !firstInput.disabled) setTimeout(() => firstInput.focus(), 60);
  return { close };
}

function confirmDialog(title, message, onYes, danger = true) {
  openModal({
    title,
    body: `<p style="margin:0;font-size:13.5px;color:#475569;line-height:1.6">${esc(message)}</p>`,
    submitLabel: 'Ya, lanjutkan',
    cancelLabel: 'Batal',
    onSubmit: async () => { await onYes(); return true; }
  });
  if (danger) setTimeout(() => { const b = $('[data-submit]'); if (b) { b.classList.add('danger'); } }, 0);
}

function statCard(label, value, sub, cls, iconName) {
  return `<div class="stat ${cls || ''}">
    <div class="lbl">${iconName ? `<span class="ic" style="background:#f1f5f9">${icon(iconName)}</span>` : ''}${esc(label)}</div>
    <div class="val">${esc(String(value))}</div>
    ${sub ? `<div class="sub">${esc(sub)}</div>` : ''}
  </div>`;
}

function emptyState(title, desc, iconName = 'box') {
  return `<div class="empty">${icon(iconName)}<h4>${esc(title)}</h4><p>${esc(desc)}</p></div>`;
}

function downloadCSV(filename, rows) {
  const csv = rows.map(r => r.map(cell => {
    const v = String(cell == null ? '' : cell);
    return /[",\n;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
  }).join(',')).join('\r\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/* ---------------- 8. PAGES ---------------- */

/* === 8.1 DASHBOARD === */
function pageDashboard() {
  const s = state.business.settings || {};
  const warnDays = num(s.expiryWarningDays) || 30;
  const prods = activeProducts();
  const totalStock = prods.reduce((sum, p) => sum + stockOf(p.id), 0);

  const lowStock = prods.filter(p => stockOf(p.id) <= num(p.minStock))
                        .sort((a, b) => stockOf(a.id) - stockOf(b.id));

  let expiring = [], expired = [];
  if (s.expiryEnabled) {
    for (const bt of state.batches) {
      if (!bt.expiryDate || bt.qty <= 0) continue;
      const d = daysLeft(bt.expiryDate);
      if (d < 0) expired.push({ bt, d });
      else if (d <= warnDays) expiring.push({ bt, d });
    }
    expiring.sort((a, b) => a.d - b.d);
    expired.sort((a, b) => a.d - b.d);
  }

  const recent = state.transactions.slice(0, 8);

  const html = `
  <div class="grid stats" style="margin-bottom:18px">
    ${statCard('Total Produk', prods.length, 'produk aktif', '', 'box')}
    ${statCard('Total Stok', totalStock.toLocaleString('id-ID'), 'unit tersedia', '', 'stock')}
    ${statCard('Stok Rendah', lowStock.length, 'perlu restock', lowStock.length ? 'warn' : 'ok', 'warn')}
    ${statCard('Mendekati Kedaluwarsa', expiring.length, `≤ ${warnDays} hari`, expiring.length ? 'warn' : 'ok', 'clock')}
    ${statCard('Kedaluwarsa', expired.length, 'perlu ditindak', expired.length ? 'danger' : 'ok', 'warn')}
  </div>

  <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(340px,1fr))">
    <div class="card">
      <div class="card-head">
        <h3>Stok Rendah</h3>
        <span class="pill ${lowStock.length ? 'warn' : 'ok'}">${lowStock.length} produk</span>
      </div>
      <div class="card-body" style="padding:0">
        ${lowStock.length ? `<div class="table-wrap"><table>
          <thead><tr><th>Produk</th><th>Stok</th><th>Minimum</th><th></th></tr></thead>
          <tbody>${lowStock.slice(0, 8).map(p => `
            <tr>
              <td><div class="td-main">${esc(p.name)}</div><div class="td-sub">${esc(p.category || 'Tanpa kategori')}</div></td>
              <td><span class="pill ${stockOf(p.id) === 0 ? 'danger' : 'warn'}">${stockOf(p.id)} ${esc(p.unit || 'pcs')}</span></td>
              <td>${num(p.minStock)}</td>
              <td style="text-align:right">${can('stock.write')
                ? `<button class="btn sm" data-quick-in="${p.id}">Stok Masuk</button>` : ''}</td>
            </tr>`).join('')}</tbody></table></div>`
          : emptyState('Semua stok aman', 'Tidak ada produk yang berada di bawah stok minimum.', 'check')}
      </div>
    </div>

    <div class="card">
      <div class="card-head">
        <h3>Peringatan Kedaluwarsa</h3>
        <span class="pill ${expired.length ? 'danger' : expiring.length ? 'warn' : 'ok'}">
          ${expired.length + expiring.length} batch</span>
      </div>
      <div class="card-body" style="padding:0">
        ${(expired.length + expiring.length) ? `<div class="table-wrap"><table>
          <thead><tr><th>Produk / Batch</th><th>Kedaluwarsa</th><th>Status</th></tr></thead>
          <tbody>${[...expired, ...expiring].slice(0, 8).map(({ bt, d }) => `
            <tr>
              <td><div class="td-main">${esc(productName(bt.productId))}</div>
                  <div class="td-sub">Batch ${esc(bt.batchNo || '—')} · ${bt.qty} unit</div></td>
              <td>${fmtDate(bt.expiryDate)}</td>
              <td><span class="pill ${d < 0 ? 'danger' : 'warn'}">${d < 0 ? `Lewat ${Math.abs(d)} hari` : `${d} hari lagi`}</span></td>
            </tr>`).join('')}</tbody></table></div>`
          : emptyState('Tidak ada peringatan', 'Semua batch produk masih dalam masa aman.', 'clock')}
      </div>
    </div>

    <div class="card">
      <div class="card-head"><h3>Aktivitas Terbaru</h3></div>
      <div class="card-body">
        ${recent.length ? recent.map(t => {
          const p = productById(t.productId);
          const color = t.type === 'in' ? 'var(--ok)' : t.type === 'out' ? 'var(--danger)' : 'var(--warn)';
          const label = t.type === 'in' ? 'Stok Masuk' : t.type === 'out' ? 'Stok Keluar' : 'Penyesuaian';
          return `<div class="list-row">
            <span class="dot" style="background:${color}"></span>
            <div style="flex:1;min-width:0">
              <div style="font-weight:600;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">
                ${esc(p ? p.name : 'Produk dihapus')}</div>
              <div class="td-sub">${label} · ${t.qty > 0 ? '+' : ''}${t.qty} unit</div>
            </div>
            <div class="td-sub" style="white-space:nowrap">${fmtDT(t.createdAt)}</div>
          </div>`;
        }).join('') : emptyState('Belum ada aktivitas', 'Transaksi stok akan muncul di sini.', 'list')}
      </div>
    </div>
  </div>`;

  $('#content').innerHTML = html;
  $$('[data-quick-in]').forEach(btn => btn.onclick = () => openStockIn(btn.dataset.quickIn));
}

/* === 8.2 PRODUCTS === */
function pageProducts() {
  const cats = [...new Set(activeProducts().map(p => p.category).filter(Boolean))].sort();
  const q = state.ui.productSearch.toLowerCase();
  const cat = state.ui.productCat;

  let list = activeProducts().filter(p => {
    const matchQ = !q || (p.name || '').toLowerCase().includes(q)
      || (p.barcode || '').includes(q) || (p.sku || '').toLowerCase().includes(q);
    const matchC = !cat || p.category === cat;
    return matchQ && matchC;
  });
  list.sort((a, b) => a.name.localeCompare(b.name, 'id'));

  const html = `
  <div class="toolbar">
    <div class="search">
      ${icon('search')}
      <input id="pSearch" placeholder="Cari nama, barcode, atau SKU…" value="${esc(state.ui.productSearch)}">
    </div>
    <select id="pCat">
      <option value="">Semua Kategori</option>
      ${cats.map(c => `<option value="${esc(c)}" ${c === cat ? 'selected' : ''}>${esc(c)}</option>`).join('')}
    </select>
    ${can('product.write') ? `<button class="btn primary" id="addProductBtn">${icon('plus')} Tambah Produk</button>` : ''}
  </div>

  <div class="card">
    <div class="card-body" style="padding:0">
      ${list.length ? `<div class="table-wrap"><table>
        <thead><tr>
          <th>Produk</th><th>Kategori</th><th>Barcode</th><th>Stok</th>
          <th>Batch</th><th>Status</th><th></th>
        </tr></thead>
        <tbody>${list.map(p => {
          const st = stockOf(p.id);
          const min = num(p.minStock);
          const batches = state.batches.filter(b => b.productId === p.id);
          let status = '<span class="pill ok">Aman</span>';
          if (st === 0) status = '<span class="pill danger">Habis</span>';
          else if (st <= min) status = '<span class="pill warn">Rendah</span>';
          return `<tr>
            <td>
              <div style="display:flex;align-items:center;gap:10px">
                <div style="width:38px;height:38px;border-radius:9px;background:#f1f5f9;overflow:hidden;
                  display:grid;place-items:center;flex:none;color:#94a3b8">
                  ${p.image ? `<img src="${p.image}" style="width:100%;height:100%;object-fit:cover">` : '—'}
                </div>
                <div>
                  <div class="td-main">${esc(p.name)}</div>
                  <div class="td-sub">${esc(p.sku || 'Tanpa SKU')}${p.hasExpiry ? ' · Ber-kedaluwarsa' : ''}</div>
                </div>
              </div>
            </td>
            <td>${p.category ? `<span class="tag">${esc(p.category)}</span>` : '—'}</td>
            <td class="td-sub" style="font-family:ui-monospace,monospace">${esc(p.barcode || '—')}</td>
            <td><strong>${st}</strong> <span class="td-sub">${esc(p.unit || 'pcs')}</span></td>
            <td>${batches.length}</td>
            <td>${status}</td>
            <td style="text-align:right;white-space:nowrap">
              <button class="icon-btn" data-detail="${p.id}" title="Detail">${icon('list')}</button>
              ${can('product.write') ? `<button class="icon-btn" data-edit="${p.id}" title="Edit">${icon('edit')}</button>` : ''}
            </td>
          </tr>`;
        }).join('')}</tbody></table></div>`
        : emptyState('Belum ada produk', 'Tambahkan produk pertama Anda untuk mulai mengelola inventaris.', 'box')}
    </div>
  </div>`;

  $('#content').innerHTML = html;

  const searchEl = $('#pSearch');
  searchEl.oninput = e => { state.ui.productSearch = e.target.value; renderProductsOnly(); };
  searchEl.onkeydown = e => { if (e.key === 'Enter') e.target.blur(); };
  $('#pCat').onchange = e => { state.ui.productCat = e.target.value; pageProducts(); };
  const addBtn = $('#addProductBtn');
  if (addBtn) addBtn.onclick = () => openProductForm();
  $$('[data-edit]').forEach(b => b.onclick = () => openProductForm(b.dataset.edit));
  $$('[data-detail]').forEach(b => b.onclick = () => openProductDetail(b.dataset.detail));
}

function renderProductsOnly() {
  const q = state.ui.productSearch.toLowerCase();
  const cat = state.ui.productCat;
  let list = activeProducts().filter(p => {
    const matchQ = !q || (p.name || '').toLowerCase().includes(q)
      || (p.barcode || '').includes(q) || (p.sku || '').toLowerCase().includes(q);
    return matchQ && (!cat || p.category === cat);
  });
  list.sort((a, b) => a.name.localeCompare(b.name, 'id'));
  const wrap = $('#content .card-body');
  if (!wrap) return;
  wrap.innerHTML = list.length ? `<div class="table-wrap"><table>
    <thead><tr><th>Produk</th><th>Kategori</th><th>Barcode</th><th>Stok</th><th>Batch</th><th>Status</th><th></th></tr></thead>
    <tbody>${list.map(p => {
      const st = stockOf(p.id), min = num(p.minStock);
      const batches = state.batches.filter(b => b.productId === p.id);
      let status = '<span class="pill ok">Aman</span>';
      if (st === 0) status = '<span class="pill danger">Habis</span>';
      else if (st <= min) status = '<span class="pill warn">Rendah</span>';
      return `<tr>
        <td><div style="display:flex;align-items:center;gap:10px">
          <div style="width:38px;height:38px;border-radius:9px;background:#f1f5f9;overflow:hidden;
            display:grid;place-items:center;flex:none;color:#94a3b8">
            ${p.image ? `<img src="${p.image}" style="width:100%;height:100%;object-fit:cover">` : '—'}</div>
          <div><div class="td-main">${esc(p.name)}</div>
          <div class="td-sub">${esc(p.sku || 'Tanpa SKU')}${p.hasExpiry ? ' · Ber-kedaluwarsa' : ''}</div></div>
        </div></td>
        <td>${p.category ? `<span class="tag">${esc(p.category)}</span>` : '—'}</td>
        <td class="td-sub" style="font-family:ui-monospace,monospace">${esc(p.barcode || '—')}</td>
        <td><strong>${st}</strong> <span class="td-sub">${esc(p.unit || 'pcs')}</span></td>
        <td>${batches.length}</td><td>${status}</td>
        <td style="text-align:right;white-space:nowrap">
          <button class="icon-btn" data-detail="${p.id}">${icon('list')}</button>
          ${can('product.write') ? `<button class="icon-btn" data-edit="${p.id}">${icon('edit')}</button>` : ''}
        </td></tr>`;
    }).join('')}</tbody></table></div>`
    : emptyState('Tidak ada hasil', 'Coba kata kunci atau filter lain.', 'search');
  $$('[data-edit]', wrap).forEach(b => b.onclick = () => openProductForm(b.dataset.edit));
  $$('[data-detail]', wrap).forEach(b => b.onclick = () => openProductDetail(b.dataset.detail));
}

function openProductForm(productId) {
  const p = productId ? productById(productId) : null;
  const isEdit = !!p;
  const cats = [...new Set(activeProducts().map(x => x.category).filter(Boolean))];

  const body = `
    <div class="field">
      <label>Nama Produk *</label>
      <input id="fName" value="${esc(p?.name || '')}" placeholder="Contoh: Indomie Goreng 85g" required>
    </div>
    <div class="field row">
      <div>
        <label>Kategori</label>
        <input id="fCategory" list="catList" value="${esc(p?.category || '')}" placeholder="Makanan">
        <datalist id="catList">${cats.map(c => `<option value="${esc(c)}">`).join('')}</datalist>
      </div>
      <div>
        <label>Satuan</label>
        <input id="fUnit" value="${esc(p?.unit || 'pcs')}" placeholder="pcs / kg / liter">
      </div>
    </div>
    <div class="field row">
      <div>
        <label>Barcode</label>
        <input id="fBarcode" value="${esc(p?.barcode || '')}" placeholder="Scan atau ketik manual">
      </div>
      <div>
        <label>SKU</label>
        <input id="fSku" value="${esc(p?.sku || '')}" placeholder="Opsional">
      </div>
    </div>
    <div class="field row">
      <div>
        <label>Stok Minimum</label>
        <input id="fMinStock" type="number" min="0" value="${p ? num(p.minStock) : 5}">
        <div class="hint">Peringatan muncul jika stok ≤ nilai ini.</div>
      </div>
      <div>
        <label>Status Kedaluwarsa</label>
        <select id="fHasExpiry">
          <option value="1" ${(!p || p.hasExpiry) ? 'selected' : ''}>Ya, produk memiliki kedaluwarsa</option>
          <option value="0" ${(p && !p.hasExpiry) ? 'selected' : ''}>Tidak</option>
        </select>
      </div>
    </div>
    <div class="field">
      <label>Foto Produk</label>
      <input id="fImage" type="file" accept="image/*">
      <div class="hint">Foto digunakan untuk AI Camera Recognition. Maks 5MB.</div>
      ${p?.image ? `<img src="${p.image}" style="width:70px;height:70px;object-fit:cover;border-radius:10px;margin-top:9px;border:1px solid var(--border)">` : ''}
    </div>
    ${!isEdit ? `
      <div class="divider"></div>
      <p class="section-title">Stok Awal (opsional)</p>
      <div class="field row">
        <div>
          <label>Jumlah Stok</label>
          <input id="fQty" type="number" min="0" value="0">
        </div>
        <div>
          <label>Tanggal Kedaluwarsa</label>
          <input id="fExpiry" type="date">
        </div>
      </div>
      <div class="field">
        <label>Nomor Batch</label>
        <input id="fBatchNo" placeholder="Contoh: BATCH-001">
      </div>` : ''}
  `;

  openModal({
    title: isEdit ? 'Edit Produk' : 'Tambah Produk',
    body, wide: true,
    submitLabel: isEdit ? 'Simpan Perubahan' : 'Tambah Produk',
    onSubmit: async (root) => {
      const name = $('#fName', root).value.trim();
      if (!name) throw new Error('Nama produk wajib diisi.');

      const imageFile = $('#fImage', root).files[0];
      let imageData = p?.image || null;
      let imageFeat = p?.imageFeat || null;

      if (imageFile) {
        if (imageFile.size > 5 * 1024 * 1024) throw new Error('Ukuran foto maksimal 5MB.');
        imageData = await makeThumb(imageFile, 220);
        imageFeat = await imageFeature(imageData);
      }

      const record = {
        id: p ? p.id : uid(),
        businessId: state.business.id,
        name,
        category: $('#fCategory', root).value.trim(),
        unit: $('#fUnit', root).value.trim() || 'pcs',
        barcode: $('#fBarcode', root).value.trim(),
        sku: $('#fSku', root).value.trim(),
        minStock: Math.max(0, num($('#fMinStock', root).value)),
        hasExpiry: $('#fHasExpiry', root).value === '1',
        image: imageData,
        imageFeat: imageFeat,
        archived: false,
        createdAt: p ? p.createdAt : Date.now(),
        updatedAt: Date.now()
      };

      await dbPut('products', record);

      if (!isEdit) {
        const qty = num($('#fQty', root).value);
        if (qty > 0) {
          const batch = {
            id: uid(), businessId: state.business.id, productId: record.id,
            batchNo: $('#fBatchNo', root).value.trim() || `B-${Date.now().toString().slice(-5)}`,
            expiryDate: $('#fExpiry', root).value || null,
            qty, receivedAt: Date.now()
          };
          await dbPut('batches', batch);
          await dbPut('transactions', {
            id: uid(), businessId: state.business.id, productId: record.id,
            batchId: batch.id, type: 'in', qty, note: 'Stok awal',
            userId: state.user.id, createdAt: Date.now()
          });
        }
      }

      await logAction(state.business.id, state.user.id, isEdit ? 'PRODUCT_UPDATE' : 'PRODUCT_CREATE', name);
      await refresh();
      await runChecks();
      toast(isEdit ? 'Produk berhasil diperbarui.' : 'Produk berhasil ditambahkan.', 'ok');
      renderRoute();
      return true;
    }
  });
}

function openProductDetail(productId) {
  const p = productById(productId);
  if (!p) return;
  const batches = state.batches.filter(b => b.productId === p.id)
    .sort((a, b) => {
      const ea = a.expiryDate ? parseD(a.expiryDate).getTime() : Infinity;
      const eb = b.expiryDate ? parseD(b.expiryDate).getTime() : Infinity;
      return ea - eb;
    });

  const body = `
    <div style="display:flex;gap:16px;margin-bottom:18px">
      <div style="width:90px;height:90px;border-radius:12px;background:#f1f5f9;overflow:hidden;
        display:grid;place-items:center;flex:none;color:#94a3b8">
        ${p.image ? `<img src="${p.image}" style="width:100%;height:100%;object-fit:cover">` : '—'}
      </div>
      <div style="flex:1;min-width:0">
        <h4 style="margin:0 0 4px;font-size:16px;letter-spacing:-.3px">${esc(p.name)}</h4>
        <div class="td-sub" style="margin-bottom:8px">${esc(p.category || 'Tanpa kategori')} · ${esc(p.sku || 'Tanpa SKU')}</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <span class="pill info">${stockOf(p.id)} ${esc(p.unit || 'pcs')} tersedia</span>
          <span class="pill muted">Min. ${num(p.minStock)}</span>
          ${p.hasExpiry ? '<span class="pill muted">Ber-kedaluwarsa</span>' : ''}
        </div>
      </div>
    </div>
    <dl class="kv">
      <dt>Barcode</dt><dd style="font-family:ui-monospace,monospace">${esc(p.barcode || '—')}</dd>
      <dt>Dibuat</dt><dd>${fmtDT(p.createdAt)}</dd>
      <dt>Diperbarui</dt><dd>${fmtDT(p.updatedAt)}</dd>
    </dl>
    <div class="divider"></div>
    <p class="section-title">Batch Produk (${batches.length})</p>
    ${batches.length ? `<div class="table-wrap"><table>
      <thead><tr><th>Batch</th><th>Kedaluwarsa</th><th>Stok</th><th>Status</th></tr></thead>
      <tbody>${batches.map(b => {
        const d = daysLeft(b.expiryDate);
        let pill = '<span class="pill ok">Aman</span>';
        if (b.expiryDate) {
          if (d < 0) pill = `<span class="pill danger">Kedaluwarsa</span>`;
          else if (d <= (num(state.business.settings.expiryWarningDays) || 30))
            pill = `<span class="pill warn">${d} hari lagi</span>`;
        }
        return `<tr>
          <td class="td-main">${esc(b.batchNo || '—')}</td>
          <td>${b.expiryDate ? fmtDate(b.expiryDate) : '—'}</td>
          <td>${b.qty} ${esc(p.unit || 'pcs')}</td>
          <td>${pill}</td>
        </tr>`;
      }).join('')}</tbody></table></div>`
      : emptyState('Belum ada batch', 'Tambahkan stok masuk untuk membuat batch.', 'box')}
    ${can('product.write') ? `
      <div class="divider"></div>
      <button class="btn danger sm" id="archiveBtn">${icon('trash')} Arsipkan Produk</button>` : ''}
  `;

  const m = openModal({ title: 'Detail Produk', body, wide: true, footer: false });
  const archiveBtn = $('#archiveBtn');
  if (archiveBtn) {
    archiveBtn.onclick = () => {
      m.close();
      confirmDialog('Arsipkan produk?',
        `"${p.name}" akan diarsipkan dan tidak muncul di daftar aktif. Data batch dan riwayat tetap tersimpan.`,
        async () => {
          p.archived = true;
          p.updatedAt = Date.now();
          await dbPut('products', p);
          await logAction(state.business.id, state.user.id, 'PRODUCT_ARCHIVE', p.name);
          await refresh();
          toast('Produk diarsipkan.', 'ok');
          renderRoute();
        });
    };
  }
}

/* === 8.3 SCAN — IMPROVED CAMERA === */
let html5QrCode = null;
let html5QrCodeRunning = false;
let aiStream = null;
let scanMode = 'barcode';
let scanBusy = false;
let lastScanned = { code: '', ts: 0 };

const BARCODE_FORMATS = [
  Html5QrcodeSupportedFormats.QR_CODE,
  Html5QrcodeSupportedFormats.AZTEC,
  Html5QrcodeSupportedFormats.CODABAR,
  Html5QrcodeSupportedFormats.CODE_39,
  Html5QrcodeSupportedFormats.CODE_93,
  Html5QrcodeSupportedFormats.CODE_128,
  Html5QrcodeSupportedFormats.DATA_MATRIX,
  Html5QrcodeSupportedFormats.EAN_8,
  Html5QrcodeSupportedFormats.EAN_13,
  Html5QrcodeSupportedFormats.ITF,
  Html5QrcodeSupportedFormats.MAXICODE,
  Html5QrcodeSupportedFormats.PDF_417,
  Html5QrcodeSupportedFormats.UPC_A,
  Html5QrcodeSupportedFormats.UPC_E,
  Html5QrcodeSupportedFormats.UPC_EAN_EXTENSION
];

function pageScan() {
  if (!can('scan.use')) {
    $('#content').innerHTML = `<div class="card"><div class="card-body">${emptyState('Akses terbatas', 'Role Anda tidak dapat menggunakan fitur pemindaian.', 'scan')}</div></div>`;
    return;
  }
  const html = `
  <div class="scan-layout">
    <div class="card">
      <div class="card-head">
        <h3>Pemindai Produk</h3>
        <div class="seg" id="modeSeg">
          <button data-mode="barcode" class="${scanMode === 'barcode' ? 'active' : ''}">Barcode</button>
          <button data-mode="camera" class="${scanMode === 'camera' ? 'active' : ''}">AI Kamera</button>
        </div>
      </div>
      <div class="card-body">
        <div class="cam-box" id="camBox">
          <div class="placeholder" id="camPlaceholder">
            ${icon('camera')}
            <div>Kamera belum aktif</div>
          </div>
          <div id="reader" class="hidden"></div>
          <video id="camVideo" playsinline muted class="hidden"></video>
          <div class="cam-overlay hidden" id="camOverlay"><div class="reticle"></div></div>
        </div>
        <div id="scanStatus" class="hidden" style="margin-top:12px;text-align:center">
          <span class="scan-status"><span class="dot"></span>Memindai… arahkan ke barcode</span>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px">
          <button class="btn primary" id="startCamBtn">${icon('camera')} Aktifkan Kamera</button>
          <button class="btn" id="stopCamBtn" style="display:none">Matikan Kamera</button>
          <button class="btn" id="captureBtn" style="display:none">Ambil Gambar &amp; Analisis</button>
          <label class="btn" style="cursor:pointer">
            Unggah Gambar
            <input type="file" id="uploadImg" accept="image/*" style="display:none">
          </label>
        </div>
        <div class="field" style="margin-top:16px">
          <label>Input Barcode Manual</label>
          <div style="display:flex;gap:9px">
            <input id="manualBarcode" placeholder="Ketik barcode lalu tekan Enter" style="flex:1">
            <button class="btn" id="manualBtn">Cari</button>
          </div>
        </div>
        <p class="hint" style="margin-top:12px;color:var(--muted);font-size:12px;line-height:1.6">
          Mode <strong>Barcode</strong> mendukung format: EAN-13, EAN-8, UPC-A, UPC-E, Code-128, Code-39, Code-93, ITF, Codabar, QR Code, Data Matrix, PDF417, Aztec, dan lainnya.
          Mode <strong>AI Kamera</strong> mencocokkan foto dengan katalog produk Anda menggunakan analisis kemiripan gambar.
        </p>
      </div>
    </div>

    <div class="card">
      <div class="card-head"><h3>Hasil Pemindaian</h3></div>
      <div class="card-body" id="scanResult">
        ${emptyState('Belum ada hasil', 'Arahkan kamera ke barcode atau ambil gambar produk.', 'scan')}
      </div>
    </div>
  </div>`;

  $('#content').innerHTML = html;

  $$('#modeSeg button').forEach(b => b.onclick = () => {
    const newMode = b.dataset.mode;
    if (newMode === scanMode) return;
    scanMode = newMode;
    $$('#modeSeg button').forEach(x => x.classList.toggle('active', x.dataset.mode === scanMode));
    stopAllCameras().then(() => {
      updateCameraButtons();
    });
  });

  $('#startCamBtn').onclick = startCamera;
  $('#stopCamBtn').onclick = () => stopAllCameras().then(updateCameraButtons);
  $('#captureBtn').onclick = captureAndAnalyze;

  $('#manualBtn').onclick = () => {
    const v = $('#manualBarcode').value.trim();
    if (v) handleBarcode(v);
  };
  $('#manualBarcode').onkeydown = e => {
    if (e.key === 'Enter') { e.preventDefault(); const v = e.target.value.trim(); if (v) handleBarcode(v); }
  };
  $('#uploadImg').onchange = async e => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      const data = await makeThumb(f, 400);
      await analyzeImage(data);
    } catch (err) { toast(err.message, 'err'); }
    e.target.value = '';
  };
}

function updateCameraButtons() {
  const startBtn = $('#startCamBtn');
  const stopBtn = $('#stopCamBtn');
  const captureBtn = $('#captureBtn');
  const overlay = $('#camOverlay');
  const status = $('#scanStatus');
  const placeholder = $('#camPlaceholder');
  const reader = $('#reader');
  const video = $('#camVideo');

  const active = html5QrCodeRunning || aiStream;
  if (startBtn) startBtn.style.display = active ? 'none' : '';
  if (stopBtn) stopBtn.style.display = active ? '' : 'none';
  if (captureBtn) captureBtn.style.display = (active && scanMode === 'camera') ? '' : 'none';
  if (overlay) overlay.classList.toggle('hidden', !active);
  if (status) status.classList.toggle('hidden', !(active && scanMode === 'barcode'));
  if (placeholder) placeholder.classList.toggle('hidden', active);

  if (reader) {
    if (active && scanMode === 'barcode') reader.classList.remove('hidden');
    else reader.classList.add('hidden');
  }
  if (video) {
    if (active && scanMode === 'camera') video.classList.remove('hidden');
    else video.classList.add('hidden');
  }
}

async function startCamera() {
  try {
    if (scanMode === 'barcode') {
      await startBarcodeScanner();
    } else {
      await startAICamera();
    }
    updateCameraButtons();
  } catch (err) {
    toast(err.message || 'Tidak dapat mengakses kamera.', 'err');
  }
}

async function startBarcodeScanner() {
  if (html5QrCodeRunning) return;

  // Fallback: native BarcodeDetector via html5-qrcode already uses it internally when possible
  // But we always use html5-qrcode for consistency and broader format support
  if (typeof Html5Qrcode === 'undefined') {
    // If html5-qrcode fails to load, try native BarcodeDetector with plain video
    throw new Error('Library pemindai tidak tersedia. Periksa koneksi internet Anda.');
  }

  const readerEl = $('#reader');
  if (!readerEl) throw new Error('Elemen kamera tidak ditemukan.');

  html5QrCode = new Html5Qrcode('reader', {
    formatsToSupport: BARCODE_FORMATS,
    verbose: false,
  });

  await html5QrCode.start(
    { facingMode: 'environment' },
    {
      fps: 12,
      qrbox: (vw, vh) => {
        const min = Math.min(vw, vh);
        return {
          width: Math.round(min * 0.82),
          height: Math.round(min * 0.5)
        };
      },
      aspectRatio: 4 / 3,
      disableFlip: false,
      experimentalFeatures: { useBarCodeDetectorIfSupported: true }
    },
    (decodedText) => {
      const now = Date.now();
      if (decodedText === lastScanned.code && now - lastScanned.ts < 2000) return;
      lastScanned = { code: decodedText, ts: now };
      handleBarcode(decodedText);
    },
    () => { /* ignore scan errors — video frames continuously */ }
  );

  html5QrCodeRunning = true;
  toast('Kamera aktif — arahkan ke barcode', 'ok');
}

async function stopBarcodeScanner() {
  if (!html5QrCodeRunning || !html5QrCode) return;
  try {
    await html5QrCode.stop();
    await html5QrCode.clear();
  } catch (e) { /* ignore */ }
  html5QrCode = null;
  html5QrCodeRunning = false;
}

async function startAICamera() {
  if (aiStream) return;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    throw new Error('Perangkat atau browser ini tidak mendukung akses kamera.');
  }
  aiStream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
    audio: false
  });
  const video = $('#camVideo');
  if (!video) throw new Error('Elemen video tidak ditemukan.');
  video.srcObject = aiStream;
  await video.play();
  toast('Kamera AI aktif — ambil gambar produk', 'ok');
}

async function stopAICamera() {
  if (aiStream) {
    aiStream.getTracks().forEach(t => t.stop());
    aiStream = null;
  }
  const video = $('#camVideo');
  if (video) video.srcObject = null;
}

async function stopAllCameras() {
  await stopBarcodeScanner();
  await stopAICamera();
}

async function captureAndAnalyze() {
  const video = $('#camVideo');
  if (!aiStream || !video || !video.videoWidth) {
    toast('Kamera belum siap.', 'err');
    return;
  }
  const c = document.createElement('canvas');
  const scale = Math.min(1, 480 / Math.max(video.videoWidth, video.videoHeight));
  c.width = Math.round(video.videoWidth * scale);
  c.height = Math.round(video.videoHeight * scale);
  c.getContext('2d').drawImage(video, 0, 0, c.width, c.height);
  const data = c.toDataURL('image/jpeg', 0.8);
  await analyzeImage(data);
}

async function analyzeImage(dataURL) {
  const box = $('#scanResult');
  box.innerHTML = `<div style="text-align:center;padding:32px;color:var(--muted)">
    <div style="font-size:13px">Menganalisis gambar…</div></div>`;
  try {
    const matches = await recognizeImage(dataURL);
    if (!matches.length) {
      box.innerHTML = `${emptyState('Tidak ada kecocokan',
        'Tidak ditemukan produk dengan kemiripan cukup. Tambahkan foto produk di katalog agar AI dapat mengenalinya.',
        'camera')}
        <div style="text-align:center;margin-top:14px">
          <button class="btn primary" id="addFromScan">Tambah Produk Baru</button>
        </div>`;
      $('#addFromScan').onclick = () => openProductForm();
      return;
    }
    box.innerHTML = `<p class="section-title">Kandidat Produk</p>` + matches.map(m => `
      <div class="result-item">
        <div class="thumb">${m.product.image
          ? `<img src="${m.product.image}" style="width:100%;height:100%;object-fit:cover">` : '—'}</div>
        <div class="meta">
          <div class="nm">${esc(m.product.name)}</div>
          <div class="sb">Stok: ${stockOf(m.product.id)} ${esc(m.product.unit || 'pcs')} · ${esc(m.product.category || 'Tanpa kategori')}</div>
        </div>
        <span class="conf">${m.confidence}%</span>
      </div>
      <div style="display:flex;gap:8px;margin:-4px 0 14px 64px">
        ${can('stock.write') ? `<button class="btn sm primary" data-in="${m.product.id}">Stok Masuk</button>
        <button class="btn sm" data-out="${m.product.id}">Stok Keluar</button>` : ''}
        <button class="btn sm" data-view="${m.product.id}">Detail</button>
      </div>`).join('');
    $$('[data-in]', box).forEach(b => b.onclick = () => openStockIn(b.dataset.in));
    $$('[data-out]', box).forEach(b => b.onclick = () => openStockOut(b.dataset.out));
    $$('[data-view]', box).forEach(b => b.onclick = () => openProductDetail(b.dataset.view));
  } catch (err) {
    box.innerHTML = emptyState('Gagal menganalisis', err.message || 'Terjadi kesalahan.', 'warn');
  }
}

async function handleBarcode(code) {
  code = String(code).trim();
  if (!code) return;

  // Vibrate for feedback if supported
  if (navigator.vibrate) { try { navigator.vibrate(80); } catch (e) {} }

  const box = $('#scanResult');
  // Search in user's products first
  const owned = state.products.find(p => p.barcode === code && !p.archived);
  if (owned) {
    box.innerHTML = `
      <div class="result-item">
        <div class="thumb">${owned.image
          ? `<img src="${owned.image}" style="width:100%;height:100%;object-fit:cover">` : '—'}</div>
        <div class="meta">
          <div class="nm">${esc(owned.name)}</div>
          <div class="sb">Barcode: ${esc(code)} · Stok: ${stockOf(owned.id)} ${esc(owned.unit || 'pcs')}</div>
        </div>
        <span class="pill ok">Tersedia</span>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px">
        ${can('stock.write') ? `
          <button class="btn primary sm" id="resIn">Stok Masuk</button>
          <button class="btn sm" id="resOut">Stok Keluar</button>` : ''}
        <button class="btn sm" id="resView">Detail Produk</button>
      </div>`;
    const inB = $('#resIn'), outB = $('#resOut'), viewB = $('#resView');
    if (inB) inB.onclick = () => openStockIn(owned.id);
    if (outB) outB.onclick = () => openStockOut(owned.id);
    if (viewB) viewB.onclick = () => openProductDetail(owned.id);
    return;
  }

  // Search in catalog
  let catalogEntry = null;
  try { catalogEntry = await dbGet('catalog', code); } catch (e) {}

  if (catalogEntry) {
    box.innerHTML = `
      <div class="result-item">
        <div class="thumb">—</div>
        <div class="meta">
          <div class="nm">${esc(catalogEntry.name)}</div>
          <div class="sb">${esc(catalogEntry.brand || '')} · ${esc(catalogEntry.category || '')}</div>
        </div>
        <span class="pill info">Katalog</span>
      </div>
      <p class="hint" style="margin:10px 0 14px;font-size:12.5px;color:var(--muted)">
        Produk ditemukan di katalog tetapi belum ada di inventaris Anda.
      </p>
      <button class="btn primary" id="resAdd">${icon('plus')} Tambah ke Inventaris</button>`;
    $('#resAdd').onclick = () => {
      openProductForm();
      setTimeout(() => {
        const bn = $('#fBarcode'); const nm = $('#fName'); const ct = $('#fCategory');
        if (bn) bn.value = code;
        if (nm && !nm.value) nm.value = catalogEntry.name;
        if (ct && !ct.value) ct.value = catalogEntry.category || '';
      }, 100);
    };
    return;
  }

  // Not found
  box.innerHTML = `
    <div class="result-item">
      <div class="thumb">?</div>
      <div class="meta">
        <div class="nm">Barcode tidak dikenali</div>
        <div class="sb" style="font-family:ui-monospace,monospace">${esc(code)}</div>
      </div>
      <span class="pill warn">Baru</span>
    </div>
    <p class="hint" style="margin:10px 0 14px;font-size:12.5px;color:var(--muted)">
      Barcode belum ada di katalog. Anda dapat menambahkan produk baru secara manual — barcode akan disimpan
      agar pemindaian berikutnya langsung dikenali.
    </p>
    <button class="btn primary" id="resAddManual">${icon('plus')} Tambah Produk Baru</button>`;
  $('#resAddManual').onclick = () => {
    openProductForm();
    setTimeout(() => { const bn = $('#fBarcode'); if (bn) bn.value = code; }, 100);
  };
}

/* === 8.4 STOCK MANAGEMENT === */
function pageStock() {
  const html = `
  <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(300px,1fr));margin-bottom:18px">
    ${can('stock.write') ? `
    <div class="card">
      <div class="card-head"><h3>Stok Masuk</h3></div>
      <div class="card-body">
        <p style="color:var(--muted);font-size:13px;margin:0 0 14px">
          Tambahkan kuantitas barang yang diterima ke dalam batch produk.</p>
        <button class="btn primary block" id="btnStockIn">${icon('plus')} Catat Stok Masuk</button>
      </div>
    </div>
    <div class="card">
      <div class="card-head"><h3>Stok Keluar</h3></div>
      <div class="card-body">
        <p style="color:var(--muted);font-size:13px;margin:0 0 14px">
          Kurangi stok. Sistem memakai urutan FEFO (batch terdekat kedaluwarsa lebih dulu).</p>
        <button class="btn block" id="btnStockOut">${icon('stock')} Catat Stok Keluar</button>
      </div>
    </div>
    <div class="card">
      <div class="card-head"><h3>Penyesuaian Stok</h3></div>
      <div class="card-body">
        <p style="color:var(--muted);font-size:13px;margin:0 0 14px">
          Sesuaikan jumlah stok setelah stock opname dengan alasan yang tercatat.</p>
        <button class="btn block" id="btnAdjust">${icon('edit')} Penyesuaian Stok</button>
      </div>
    </div>` : ''}
  </div>

  <div class="card">
    <div class="card-head">
      <h3>Riwayat Transaksi Stok</h3>
      <select id="txFilter" style="padding:7px 11px;border:1px solid var(--border);border-radius:8px;font-size:12.5px">
        <option value="all">Semua</option>
        <option value="in">Stok Masuk</option>
        <option value="out">Stok Keluar</option>
        <option value="adjust">Penyesuaian</option>
      </select>
    </div>
    <div class="card-body" style="padding:0" id="txBody"></div>
  </div>`;

  $('#content').innerHTML = html;
  const bIn = $('#btnStockIn'), bOut = $('#btnStockOut'), bAdj = $('#btnAdjust');
  if (bIn) bIn.onclick = () => openStockIn();
  if (bOut) bOut.onclick = () => openStockOut();
  if (bAdj) bAdj.onclick = () => openStockAdjust();

  const filter = $('#txFilter');
  filter.value = state.ui.txFilter;
  filter.onchange = e => { state.ui.txFilter = e.target.value; renderTxTable(); };
  renderTxTable();
}

function renderTxTable() {
  const wrap = $('#txBody');
  if (!wrap) return;
  const f = state.ui.txFilter;
  const list = state.transactions.filter(t => f === 'all' || t.type === f);
  if (!list.length) {
    wrap.innerHTML = emptyState('Belum ada transaksi', 'Transaksi stok akan tampil di sini.', 'list');
    return;
  }
  wrap.innerHTML = `<div class="table-wrap"><table>
    <thead><tr><th>Waktu</th><th>Produk</th><th>Tipe</th><th>Jumlah</th><th>Catatan</th><th>Pengguna</th></tr></thead>
    <tbody>${list.slice(0, 200).map(t => {
      const p = productById(t.productId);
      const user = state.users.find(u => u.id === t.userId);
      const typeMap = {
        in: ['Stok Masuk', 'ok'], out: ['Stok Keluar', 'danger'], adjust: ['Penyesuaian', 'warn']
      };
      const [label, cls] = typeMap[t.type] || ['Lainnya', 'muted'];
      return `<tr>
        <td class="td-sub" style="white-space:nowrap">${fmtDT(t.createdAt)}</td>
        <td class="td-main">${esc(p ? p.name : 'Produk dihapus')}</td>
        <td><span class="pill ${cls}">${label}</span></td>
        <td><strong>${t.qty > 0 ? '+' : ''}${t.qty}</strong></td>
        <td class="td-sub">${esc(t.note || '—')}</td>
        <td class="td-sub">${esc(user ? user.name : '—')}</td>
      </tr>`;
    }).join('')}</tbody></table></div>`;
}

function openStockIn(preselectId) {
  if (!can('stock.write')) return toast('Akses ditolak.', 'err');
  const prods = activeProducts();
  if (!prods.length) return toast('Tambahkan produk terlebih dahulu.', 'err');

  const body = `
    <div class="field">
      <label>Produk *</label>
      <select id="siProduct">
        <option value="">— Pilih produk —</option>
        ${prods.map(p => `<option value="${p.id}" ${p.id === preselectId ? 'selected' : ''}>
          ${esc(p.name)} (stok ${stockOf(p.id)})</option>`).join('')}
      </select>
    </div>
    <div class="field row">
      <div>
        <label>Jumlah Masuk *</label>
        <input id="siQty" type="number" min="1" value="1">
      </div>
      <div>
        <label>Nomor Batch</label>
        <input id="siBatchNo" placeholder="B-001">
      </div>
    </div>
    <div class="field">
      <label>Tanggal Kedaluwarsa</label>
      <input id="siExpiry" type="date">
      <div class="hint">Kosongkan jika produk tidak memiliki kedaluwarsa.</div>
    </div>
    <div class="field">
      <label>Catatan</label>
      <input id="siNote" placeholder="Contoh: Pembelian dari supplier">
    </div>`;

  openModal({
    title: 'Catat Stok Masuk', body, submitLabel: 'Simpan Stok Masuk',
    onSubmit: async (root) => {
      const productId = $('#siProduct', root).value;
      if (!productId) throw new Error('Pilih produk terlebih dahulu.');
      const qty = num($('#siQty', root).value);
      if (qty <= 0) throw new Error('Jumlah harus lebih dari 0.');

      const p = productById(productId);
      const expiry = $('#siExpiry', root).value || null;
      const batchNo = $('#siBatchNo', root).value.trim() || `B-${Date.now().toString().slice(-6)}`;

      const batch = {
        id: uid(), businessId: state.business.id, productId,
        batchNo, expiryDate: expiry, qty, receivedAt: Date.now()
      };
      await dbPut('batches', batch);
      await dbPut('transactions', {
        id: uid(), businessId: state.business.id, productId, batchId: batch.id,
        type: 'in', qty, note: $('#siNote', root).value.trim() || 'Stok masuk',
        userId: state.user.id, createdAt: Date.now()
      });
      await logAction(state.business.id, state.user.id, 'STOCK_IN', `${p.name} +${qty}`);
      await refresh();
      await runChecks();
      toast(`Stok masuk ${qty} ${p.unit || 'pcs'} untuk ${p.name}.`, 'ok');
      renderRoute();
      return true;
    }
  });
}

function openStockOut(preselectId) {
  if (!can('stock.write')) return toast('Akses ditolak.', 'err');
  const prods = activeProducts().filter(p => stockOf(p.id) > 0);
  if (!prods.length) return toast('Tidak ada produk dengan stok tersedia.', 'err');

  const body = `
    <div class="field">
      <label>Produk *</label>
      <select id="soProduct">
        <option value="">— Pilih produk —</option>
        ${prods.map(p => `<option value="${p.id}" ${p.id === preselectId ? 'selected' : ''}>
          ${esc(p.name)} (stok ${stockOf(p.id)} ${esc(p.unit || 'pcs')})</option>`).join('')}
      </select>
    </div>
    <div class="field">
      <label>Jumlah Keluar *</label>
      <input id="soQty" type="number" min="1" value="1">
      <div class="hint">Sistem akan mengurangi dari batch dengan tanggal kedaluwarsa terdekat (FEFO).</div>
    </div>
    <div class="field">
      <label>Catatan</label>
      <input id="soNote" placeholder="Contoh: Penjualan harian">
    </div>`;

  openModal({
    title: 'Catat Stok Keluar', body, submitLabel: 'Simpan Stok Keluar',
    onSubmit: async (root) => {
      const productId = $('#soProduct', root).value;
      if (!productId) throw new Error('Pilih produk terlebih dahulu.');
      const qty = num($('#soQty', root).value);
      if (qty <= 0) throw new Error('Jumlah harus lebih dari 0.');

      const p = productById(productId);
      const available = stockOf(productId);
      if (qty > available) throw new Error(`Stok tidak mencukupi. Tersedia: ${available} ${p.unit || 'pcs'}.`);

      const batches = state.batches
        .filter(b => b.productId === productId && b.qty > 0)
        .sort((a, b) => {
          const ea = a.expiryDate ? parseD(a.expiryDate).getTime() : Infinity;
          const eb = b.expiryDate ? parseD(b.expiryDate).getTime() : Infinity;
          return ea - eb;
        });

      let remaining = qty;
      const ref = uid();
      const note = $('#soNote', root).value.trim() || 'Stok keluar';

      for (const bt of batches) {
        if (remaining <= 0) break;
        const take = Math.min(bt.qty, remaining);
        bt.qty -= take;
        remaining -= take;
        await dbPut('batches', bt);
        await dbPut('transactions', {
          id: uid(), businessId: state.business.id, productId, batchId: bt.id,
          type: 'out', qty: -take, note: `${note} (batch ${bt.batchNo || '—'})`,
          userId: state.user.id, ref, createdAt: Date.now()
        });
      }

      await logAction(state.business.id, state.user.id, 'STOCK_OUT', `${p.name} -${qty}`);
      await refresh();
      await runChecks();
      toast(`Stok keluar ${qty} ${p.unit || 'pcs'} dari ${p.name}.`, 'ok');
      renderRoute();
      return true;
    }
  });
}

function openStockAdjust() {
  if (!can('stock.write')) return toast('Akses ditolak.', 'err');
  const prods = activeProducts();
  if (!prods.length) return toast('Tambahkan produk terlebih dahulu.', 'err');

  const body = `
    <div class="field">
      <label>Produk *</label>
      <select id="adjProduct">
        <option value="">— Pilih produk —</option>
        ${prods.map(p => `<option value="${p.id}">${esc(p.name)} (stok ${stockOf(p.id)})</option>`).join('')}
      </select>
    </div>
    <div class="field">
      <label>Jumlah Stok Sebenarnya *</label>
      <input id="adjQty" type="number" min="0" value="0">
      <div class="hint">Masukkan jumlah stok aktual setelah stock opname.</div>
    </div>
    <div class="field">
      <label>Alasan Penyesuaian *</label>
      <input id="adjReason" placeholder="Contoh: Barang rusak, salah hitung, sampel">
    </div>`;

  openModal({
    title: 'Penyesuaian Stok', body, submitLabel: 'Simpan Penyesuaian',
    onSubmit: async (root) => {
      const productId = $('#adjProduct', root).value;
      if (!productId) throw new Error('Pilih produk terlebih dahulu.');
      const target = num($('#adjQty', root).value);
      if (target < 0) throw new Error('Stok tidak boleh negatif.');
      const reason = $('#adjReason', root).value.trim();
      if (!reason) throw new Error('Alasan penyesuaian wajib diisi.');

      const current = stockOf(productId);
      const diff = target - current;
      if (diff === 0) throw new Error('Stok sudah sesuai, tidak ada perubahan.');

      const p = productById(productId);
      if (diff > 0) {
        const batch = {
          id: uid(), businessId: state.business.id, productId,
          batchNo: `ADJ-${Date.now().toString().slice(-6)}`,
          expiryDate: null, qty: diff, receivedAt: Date.now()
        };
        await dbPut('batches', batch);
        await dbPut('transactions', {
          id: uid(), businessId: state.business.id, productId, batchId: batch.id,
          type: 'adjust', qty: diff, note: reason, userId: state.user.id, createdAt: Date.now()
        });
      } else {
        let remaining = Math.abs(diff);
        const batches = state.batches
          .filter(b => b.productId === productId && b.qty > 0)
          .sort((a, b) => {
            const ea = a.expiryDate ? parseD(a.expiryDate).getTime() : Infinity;
            const eb = b.expiryDate ? parseD(b.expiryDate).getTime() : Infinity;
            return ea - eb;
          });
        for (const bt of batches) {
          if (remaining <= 0) break;
          const take = Math.min(bt.qty, remaining);
          bt.qty -= take;
          remaining -= take;
          await dbPut('batches', bt);
          await dbPut('transactions', {
            id: uid(), businessId: state.business.id, productId, batchId: bt.id,
            type: 'adjust', qty: -take, note: reason, userId: state.user.id, createdAt: Date.now()
          });
        }
      }

      await logAction(state.business.id, state.user.id, 'STOCK_ADJUST', `${p.name} → ${target} (${reason})`);
      await refresh();
      await runChecks();
      toast('Penyesuaian stok berhasil disimpan.', 'ok');
      renderRoute();
      return true;
    }
  });
}

/* === 8.5 EXPIRATION MONITORING === */
function pageExpiry() {
  const s = state.business.settings || {};
  const warnDays = num(s.expiryWarningDays) || 30;

  if (!s.expiryEnabled) {
    $('#content').innerHTML = `<div class="card"><div class="card-body">
      ${emptyState('Pemantauan kedaluwarsa nonaktif',
        'Aktifkan fitur ini di Pengaturan untuk memantau tanggal kedaluwarsa produk.', 'clock')}
      <div style="text-align:center;margin-top:14px">
        <button class="btn primary" onclick="location.hash='#/settings'">Buka Pengaturan</button>
      </div>
    </div></div>`;
    return;
  }

  let expired = [], expiring = [], safe = [];
  for (const bt of state.batches) {
    if (!bt.expiryDate || bt.qty <= 0) continue;
    const d = daysLeft(bt.expiryDate);
    if (d < 0) expired.push({ bt, d });
    else if (d <= warnDays) expiring.push({ bt, d });
    else safe.push({ bt, d });
  }
  expired.sort((a, b) => a.d - b.d);
  expiring.sort((a, b) => a.d - b.d);
  safe.sort((a, b) => a.d - b.d);

  const row = ({ bt, d }) => {
    const p = productById(bt.productId);
    return `<tr>
      <td>
        <div class="td-main">${esc(p ? p.name : 'Produk dihapus')}</div>
        <div class="td-sub">Batch ${esc(bt.batchNo || '—')}</div>
      </td>
      <td>${bt.qty} ${esc(p?.unit || 'pcs')}</td>
      <td>${fmtDate(bt.expiryDate)}</td>
      <td><span class="pill ${d < 0 ? 'danger' : d <= warnDays ? 'warn' : 'ok'}">
        ${d < 0 ? `Lewat ${Math.abs(d)} hari` : `${d} hari lagi`}</span></td>
      <td style="text-align:right">
        ${can('stock.write') && d < 0
          ? `<button class="btn sm danger" data-remove="${bt.id}">Tarik Stok</button>` : ''}
      </td>
    </tr>`;
  };

  const table = (title, list, emptyMsg, iconName) => `
    <div class="card" style="margin-bottom:18px">
      <div class="card-head">
        <h3>${title}</h3>
        <span class="pill ${list.length ? 'warn' : 'ok'}">${list.length} batch</span>
      </div>
      <div class="card-body" style="padding:0">
        ${list.length ? `<div class="table-wrap"><table>
          <thead><tr><th>Produk</th><th>Stok</th><th>Kedaluwarsa</th><th>Status</th><th></th></tr></thead>
          <tbody>${list.map(row).join('')}</tbody></table></div>`
          : emptyState(emptyMsg, 'Tidak ada batch dalam kategori ini.', iconName)}
      </div>
    </div>`;

  $('#content').innerHTML = `
    <div class="grid stats" style="margin-bottom:18px">
      ${statCard('Kedaluwarsa', expired.length, 'batch harus ditarik', expired.length ? 'danger' : 'ok', 'warn')}
      ${statCard('Mendekati Kedaluwarsa', expiring.length, `≤ ${warnDays} hari`, expiring.length ? 'warn' : 'ok', 'clock')}
      ${statCard('Aman', safe.length, 'batch masih aman', 'ok', 'check')}
    </div>
    ${table('Sudah Kedaluwarsa', expired, 'Tidak ada produk kedaluwarsa', 'check')}
    ${table(`Mendekati Kedaluwarsa (${warnDays} hari)`, expiring, 'Tidak ada produk mendekati kedaluwarsa', 'check')}
    ${safe.length ? table('Masih Aman', safe, 'Tidak ada batch aman', 'check') : ''}`;

  $$('[data-remove]').forEach(btn => btn.onclick = () => {
    const bt = state.batches.find(b => b.id === btn.dataset.remove);
    if (!bt) return;
    const p = productById(bt.productId);
    confirmDialog('Tarik stok kedaluwarsa?',
      `Stok batch ${bt.batchNo || '—'} (${bt.qty} unit) akan dicatat keluar karena kedaluwarsa.`,
      async () => {
        const qty = bt.qty;
        bt.qty = 0;
        await dbPut('batches', bt);
        await dbPut('transactions', {
          id: uid(), businessId: state.business.id, productId: bt.productId, batchId: bt.id,
          type: 'out', qty: -qty, note: 'Ditarik karena kedaluwarsa',
          userId: state.user.id, createdAt: Date.now()
        });
        await logAction(state.business.id, state.user.id, 'EXPIRED_REMOVE',
          `${p ? p.name : '?'} -${qty}`);
        await refresh();
        toast('Stok kedaluwarsa telah ditarik.', 'ok');
        renderRoute();
      });
  });
}

/* === 8.6 REPORTS === */
function pageReports() {
  if (!can('report.read')) {
    $('#content').innerHTML = `<div class="card"><div class="card-body">
      ${emptyState('Akses terbatas', 'Role Anda tidak memiliki akses ke laporan.', 'chart')}</div></div>`;
    return;
  }

  const from = state.ui.repFrom || '';
  const to = state.ui.repTo || '';

  const html = `
  <div class="toolbar">
    <div style="display:flex;gap:9px;align-items:center;flex-wrap:wrap">
      <label style="font-size:12.5px;font-weight:600;color:#475569">Dari</label>
      <input type="date" id="repFrom" value="${esc(from)}" style="padding:8px 11px;border:1px solid var(--border);border-radius:8px">
      <label style="font-size:12.5px;font-weight:600;color:#475569">Sampai</label>
      <input type="date" id="repTo" value="${esc(to)}" style="padding:8px 11px;border:1px solid var(--border);border-radius:8px">
      <button class="btn sm" id="repApply">Terapkan</button>
      <button class="btn sm ghost" id="repReset">Reset</button>
    </div>
    <div style="flex:1"></div>
    <button class="btn sm" id="expStock">Ekspor Laporan Stok</button>
    <button class="btn sm" id="expTx">Ekspor Laporan Transaksi</button>
  </div>
  <div id="reportBody"></div>`;

  $('#content').innerHTML = html;

  $('#repApply').onclick = () => {
    state.ui.repFrom = $('#repFrom').value;
    state.ui.repTo = $('#repTo').value;
    renderReportBody();
  };
  $('#repReset').onclick = () => {
    state.ui.repFrom = ''; state.ui.repTo = '';
    pageReports();
  };
  $('#expStock').onclick = exportStockReport;
  $('#expTx').onclick = exportTxReport;

  renderReportBody();
}

function filteredTransactions() {
  const from = state.ui.repFrom ? parseD(state.ui.repFrom).getTime() : -Infinity;
  const to = state.ui.repTo ? parseD(state.ui.repTo).getTime() + 86399999 : Infinity;
  return state.transactions.filter(t => t.createdAt >= from && t.createdAt <= to);
}

function renderReportBody() {
  const wrap = $('#reportBody');
  if (!wrap) return;
  const prods = activeProducts();
  const txs = filteredTransactions();
  const totalIn = txs.filter(t => t.type === 'in').reduce((s, t) => s + Math.abs(t.qty), 0);
  const totalOut = txs.filter(t => t.type === 'out').reduce((s, t) => s + Math.abs(t.qty), 0);
  const totalAdj = txs.filter(t => t.type === 'adjust').reduce((s, t) => s + t.qty, 0);

  const s = state.business.settings || {};
  const warnDays = num(s.expiryWarningDays) || 30;
  const expiredBatches = s.expiryEnabled
    ? state.batches.filter(b => b.expiryDate && b.qty > 0 && daysLeft(b.expiryDate) < 0)
    : [];

  wrap.innerHTML = `
    <div class="grid stats" style="margin-bottom:18px">
      ${statCard('Total Produk', prods.length, 'aktif', '', 'box')}
      ${statCard('Stok Masuk', totalIn.toLocaleString('id-ID'), 'unit (periode)', 'ok', 'stock')}
      ${statCard('Stok Keluar', totalOut.toLocaleString('id-ID'), 'unit (periode)', 'danger', 'stock')}
      ${statCard('Penyesuaian', totalAdj.toLocaleString('id-ID'), 'unit (periode)', 'warn', 'edit')}
    </div>

    <div class="card" style="margin-bottom:18px">
      <div class="card-head">
        <h3>Ringkasan Stok Produk</h3>
        <span class="pill info">${prods.length} produk</span>
      </div>
      <div class="card-body" style="padding:0">
        ${prods.length ? `<div class="table-wrap"><table>
          <thead><tr>
            <th>Produk</th><th>Kategori</th><th>Stok</th><th>Min</th><th>Status</th>
          </tr></thead>
          <tbody>${prods.map(p => {
            const st = stockOf(p.id);
            const min = num(p.minStock);
            let status = '<span class="pill ok">Aman</span>';
            if (st === 0) status = '<span class="pill danger">Habis</span>';
            else if (st <= min) status = '<span class="pill warn">Rendah</span>';
            return `<tr>
              <td class="td-main">${esc(p.name)}</td>
              <td>${p.category ? `<span class="tag">${esc(p.category)}</span>` : '—'}</td>
              <td><strong>${st}</strong> ${esc(p.unit || 'pcs')}</td>
              <td>${min}</td>
              <td>${status}</td>
            </tr>`;
          }).join('')}</tbody></table></div>`
          : emptyState('Belum ada produk', 'Tambahkan produk untuk mulai melihat laporan.', 'box')}
      </div>
    </div>

    <div class="card" style="margin-bottom:18px">
      <div class="card-head">
        <h3>Transaksi dalam Periode</h3>
        <span class="pill info">${txs.length} transaksi</span>
      </div>
      <div class="card-body" style="padding:0">
        ${txs.length ? `<div class="table-wrap"><table>
          <thead><tr>
            <th>Waktu</th><th>Produk</th><th>Tipe</th><th>Jumlah</th><th>Catatan</th><th>Pengguna</th>
          </tr></thead>
          <tbody>${txs.slice(0, 300).map(t => {
            const p = productById(t.productId);
            const user = state.users.find(u => u.id === t.userId);
            const typeMap = {
              in: ['Stok Masuk', 'ok'], out: ['Stok Keluar', 'danger'], adjust: ['Penyesuaian', 'warn']
            };
            const [label, cls] = typeMap[t.type] || ['Lainnya', 'muted'];
            return `<tr>
              <td class="td-sub" style="white-space:nowrap">${fmtDT(t.createdAt)}</td>
              <td class="td-main">${esc(p ? p.name : 'Produk dihapus')}</td>
              <td><span class="pill ${cls}">${label}</span></td>
              <td><strong>${t.qty > 0 ? '+' : ''}${t.qty}</strong></td>
              <td class="td-sub">${esc(t.note || '—')}</td>
              <td class="td-sub">${esc(user ? user.name : '—')}</td>
            </tr>`;
          }).join('')}</tbody></table></div>`
          : emptyState('Tidak ada transaksi', 'Tidak ada transaksi dalam periode ini.', 'list')}
      </div>
    </div>

    ${expiredBatches.length ? `
    <div class="card">
      <div class="card-head">
        <h3>Batch Kedaluwarsa</h3>
        <span class="pill danger">${expiredBatches.length} batch</span>
      </div>
      <div class="card-body" style="padding:0">
        <div class="table-wrap"><table>
          <thead><tr><th>Produk</th><th>Batch</th><th>Stok</th><th>Kedaluwarsa</th></tr></thead>
          <tbody>${expiredBatches.map(bt => {
            const p = productById(bt.productId);
            return `<tr>
              <td class="td-main">${esc(p ? p.name : '?')}</td>
              <td>${esc(bt.batchNo || '—')}</td>
              <td>${bt.qty} ${esc(p?.unit || 'pcs')}</td>
              <td class="td-sub">${fmtDate(bt.expiryDate)}</td>
            </tr>`;
          }).join('')}</tbody></table></div>
      </div>
    </div>` : ''}
  `;
}

function exportStockReport() {
  const rows = [['Produk', 'Kategori', 'SKU', 'Barcode', 'Stok', 'Satuan', 'Min', 'Status', 'Kedaluwarsa Terdekat']];
  for (const p of activeProducts()) {
    const st = stockOf(p.id);
    const min = num(p.minStock);
    let status = 'Aman';
    if (st === 0) status = 'Habis';
    else if (st <= min) status = 'Rendah';
    const batches = state.batches.filter(b => b.productId === p.id && b.qty > 0 && b.expiryDate);
    let nearest = '';
    if (batches.length) {
      const dates = batches.map(b => b.expiryDate).sort();
      nearest = dates[0];
    }
    rows.push([p.name, p.category || '', p.sku || '', p.barcode || '', st, p.unit || 'pcs', min, status, nearest]);
  }
  downloadCSV(`laporan-stok-${todayStr()}.csv`, rows);
  toast('Laporan stok diekspor.', 'ok');
}

function exportTxReport() {
  const txs = filteredTransactions();
  const rows = [['Waktu', 'Produk', 'Tipe', 'Jumlah', 'Catatan', 'Pengguna']];
  for (const t of txs) {
    const p = productById(t.productId);
    const user = state.users.find(u => u.id === t.userId);
    rows.push([
      fmtDT(t.createdAt),
      p ? p.name : 'Produk dihapus',
      t.type === 'in' ? 'Stok Masuk' : t.type === 'out' ? 'Stok Keluar' : 'Penyesuaian',
      t.qty,
      t.note || '',
      user ? user.name : ''
    ]);
  }
  downloadCSV(`laporan-transaksi-${todayStr()}.csv`, rows);
  toast('Laporan transaksi diekspor.', 'ok');
}

/* === 8.7 NOTIFICATIONS === */
function pageNotifications() {
  if (!can('notif.read')) {
    $('#content').innerHTML = `<div class="card"><div class="card-body">
      ${emptyState('Akses terbatas', 'Role Anda tidak dapat melihat notifikasi.', 'bell')}</div></div>`;
    return;
  }

  const notifs = state.notifications;
  const unread = notifs.filter(n => !n.read).length;

  $('#content').innerHTML = `
    <div class="toolbar">
      <div style="flex:1;font-size:13px;color:var(--muted)">
        ${unread} belum dibaca dari ${notifs.length} notifikasi
      </div>
      ${unread > 0 ? `<button class="btn sm" id="markAll">Tandai semua dibaca</button>` : ''}
      ${notifs.length ? `<button class="btn sm danger" id="clearAll">Hapus semua</button>` : ''}
    </div>
    <div id="notifList"></div>`;

  const list = $('#notifList');
  if (!notifs.length) {
    list.innerHTML = `<div class="card"><div class="card-body">${emptyState('Tidak ada notifikasi', 'Peringatan stok dan kedaluwarsa akan muncul di sini.', 'bell')}</div></div>`;
  } else {
    list.innerHTML = notifs.map(n => {
      const iconMap = { low_stock: ['warn', 'warn'], expired: ['danger', 'warn'], expiring: ['warn', 'clock'] };
      const [typeCls, iconName] = iconMap[n.type] || ['info', 'bell'];
      const bgMap = {
        warn: 'background:#fffbeb;color:#d97706',
        danger: 'background:#fef2f2;color:#dc2626',
        info: 'background:#eef2ff;color:#4f46e5',
      };
      return `<div class="notif-item ${n.read ? '' : 'unread'}" data-id="${n.id}">
        <div class="ic" style="${bgMap[typeCls] || bgMap.info}">${icon(iconName)}</div>
        <div class="body">
          <div class="t">${esc(n.title)}</div>
          <div class="d">${esc(n.body)}</div>
          <div class="tm">${fmtDT(n.createdAt)}</div>
        </div>
        ${!n.read ? `<button class="icon-btn" data-mark-read="${n.id}" title="Tandai dibaca">${icon('check')}</button>` : ''}
      </div>`;
    }).join('');
  }

  const markAllBtn = $('#markAll');
  if (markAllBtn) markAllBtn.onclick = async () => {
    for (const n of state.notifications) {
      if (!n.read) { n.read = true; await dbPut('notifications', n); }
    }
    await refresh();
    updateBell();
    pageNotifications();
    toast('Semua notifikasi ditandai dibaca.', 'ok');
  };

  const clearAllBtn = $('#clearAll');
  if (clearAllBtn) clearAllBtn.onclick = () => {
    confirmDialog('Hapus semua notifikasi?', 'Semua notifikasi akan dihapus permanen.', async () => {
      for (const n of state.notifications) await dbDel('notifications', n.id);
      await refresh();
      updateBell();
      pageNotifications();
      toast('Notifikasi dihapus.', 'ok');
    });
  };

  $$('[data-mark-read]').forEach(b => b.onclick = async () => {
    const n = state.notifications.find(x => x.id === b.dataset.markRead);
    if (n) { n.read = true; await dbPut('notifications', n); await refresh(); updateBell(); pageNotifications(); }
  });
}

/* === 8.8 USERS === */
function pageUsers() {
  if (!can('user.manage')) {
    $('#content').innerHTML = `<div class="card"><div class="card-body">
      ${emptyState('Akses terbatas', 'Hanya Owner yang dapat mengelola pengguna.', 'users')}</div></div>`;
    return;
  }

  $('#content').innerHTML = `
    <div class="toolbar">
      <div style="flex:1"></div>
      <button class="btn primary" id="addUserBtn">${icon('plus')} Tambah Pengguna</button>
    </div>
    <div class="card">
      <div class="card-body" style="padding:0">
        <div class="table-wrap"><table>
          <thead><tr><th>Nama</th><th>Email</th><th>Role</th><th>Status</th><th>Dibuat</th><th></th></tr></thead>
          <tbody>${state.users.map(u => `
            <tr>
              <td class="td-main">${esc(u.name)}</td>
              <td class="td-sub">${esc(u.email)}</td>
              <td><span class="pill info">${esc(ROLE_LABEL[u.role] || u.role)}</span></td>
              <td>${u.active ? '<span class="pill ok">Aktif</span>' : '<span class="pill muted">Nonaktif</span>'}</td>
              <td class="td-sub">${fmtDT(u.createdAt)}</td>
              <td style="text-align:right;white-space:nowrap">
                ${u.id !== state.user.id ? `
                  <button class="icon-btn" data-toggle-user="${u.id}" title="${u.active ? 'Nonaktifkan' : 'Aktifkan'}">${icon(u.active ? 'x' : 'check')}</button>
                ` : '<span class="pill muted">Anda</span>'}
              </td>
            </tr>
          `).join('')}</tbody></table></div>
      </div>
    </div>`;

  $('#addUserBtn').onclick = () => openUserForm();

  $$('[data-toggle-user]').forEach(b => b.onclick = async () => {
    const u = state.users.find(x => x.id === b.dataset.toggleUser);
    if (!u) return;
    u.active = !u.active;
    await dbPut('users', u);
    await logAction(state.business.id, state.user.id, 'USER_TOGGLE', `${u.email} → ${u.active ? 'aktif' : 'nonaktif'}`);
    await refresh();
    pageUsers();
    toast(`Akun ${u.email} ${u.active ? 'diaktifkan' : 'dinonaktifkan'}.`, 'ok');
  });
}

function openUserForm() {
  const body = `
    <div class="field">
      <label>Nama Lengkap *</label>
      <input id="uName" placeholder="Nama pengguna">
    </div>
    <div class="field">
      <label>Email *</label>
      <input id="uEmail" type="email" placeholder="email@contoh.com">
    </div>
    <div class="field">
      <label>Password *</label>
      <input id="uPassword" type="password" placeholder="Minimal 6 karakter">
    </div>
    <div class="field">
      <label>Role *</label>
      <select id="uRole">
        <option value="staff">Staff — dapat mengelola produk & stok</option>
        <option value="viewer">Viewer — hanya melihat laporan</option>
        <option value="owner">Owner — akses penuh</option>
      </select>
    </div>`;

  openModal({
    title: 'Tambah Pengguna', body, submitLabel: 'Buat Akun',
    onSubmit: async (root) => {
      const name = $('#uName', root).value.trim();
      const email = $('#uEmail', root).value.trim().toLowerCase();
      const password = $('#uPassword', root).value;
      const role = $('#uRole', root).value;

      if (!name) throw new Error('Nama wajib diisi.');
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error('Format email tidak valid.');
      if (password.length < 6) throw new Error('Password minimal 6 karakter.');

      const all = await dbAll('users');
      if (all.some(u => u.email === email)) throw new Error('Email sudah digunakan.');

      const salt = randomSalt();
      const user = {
        id: uid(), businessId: state.business.id, name, email,
        salt, passwordHash: await hashPassword(password, salt),
        role, active: true, createdAt: Date.now()
      };
      await dbPut('users', user);
      await logAction(state.business.id, state.user.id, 'USER_CREATE', email);
      await refresh();
      toast('Pengguna berhasil ditambahkan.', 'ok');
      pageUsers();
      return true;
    }
  });
}

/* === 8.9 SETTINGS === */
function pageSettings() {
  const s = state.business.settings || {};
  const notifPerm = ('Notification' in window) ? Notification.permission : 'unsupported';

  $('#content').innerHTML = `
    <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(320px,1fr))">
      <div class="card">
        <div class="card-head"><h3>Informasi Usaha</h3></div>
        <div class="card-body">
          <dl class="kv">
            <dt>Nama Usaha</dt><dd>${esc(state.business.name)}</dd>
            <dt>Tipe</dt><dd>${esc(state.business.type || 'UMKM')}</dd>
            <dt>Terdaftar</dt><dd>${fmtDT(state.business.createdAt)}</dd>
          </dl>
        </div>
      </div>

      <div class="card">
        <div class="card-head"><h3>Pemantauan Kedaluwarsa</h3></div>
        <div class="card-body">
          <div class="field">
            <label style="display:flex;align-items:center;gap:8px;cursor:pointer">
              <input type="checkbox" id="setExpiryEnabled" ${s.expiryEnabled ? 'checked' : ''} style="width:auto">
              Aktifkan pemantauan kedaluwarsa
            </label>
          </div>
          <div class="field">
            <label>Peringatan H- (hari sebelum kedaluwarsa)</label>
            <input type="number" id="setWarnDays" min="1" value="${num(s.expiryWarningDays) || 30}">
          </div>
          <button class="btn primary" id="saveExpiry">Simpan</button>
        </div>
      </div>

      <div class="card">
        <div class="card-head"><h3>Notifikasi</h3></div>
        <div class="card-body">
          <div class="field">
            <label style="display:flex;align-items:center;gap:8px;cursor:pointer">
              <input type="checkbox" id="setNotifWeb" ${s.notif?.web ? 'checked' : ''} style="width:auto">
              Aktifkan notifikasi browser
            </label>
            <div class="hint">Status izin: <strong>${notifPerm}</strong></div>
          </div>
          ${notifPerm === 'default' ? `
            <button class="btn" id="reqNotifPerm">Minta Izin Notifikasi</button>
          ` : ''}
          ${notifPerm === 'denied' ? `
            <p class="hint" style="color:var(--danger);font-size:12px">
              Izin notifikasi ditolak. Ubah di pengaturan browser Anda.
            </p>
          ` : ''}
          <div style="margin-top:14px">
            <button class="btn primary" id="saveNotif">Simpan</button>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-head"><h3>Zona Berbahaya</h3></div>
        <div class="card-body">
          <p style="font-size:13px;color:var(--muted);margin:0 0 14px">
            Keluar dari akun ini. Data tetap tersimpan di perangkat Anda.
          </p>
          <button class="btn danger" id="logoutBtn2">${icon('logout')} Keluar dari Akun</button>
        </div>
      </div>
    </div>`;

  $('#saveExpiry').onclick = async () => {
    state.business.settings.expiryEnabled = $('#setExpiryEnabled').checked;
    state.business.settings.expiryWarningDays = Math.max(1, num($('#setWarnDays').value) || 30);
    await dbPut('businesses', state.business);
    await logAction(state.business.id, state.user.id, 'SETTINGS_UPDATE', 'Expiry');
    toast('Pengaturan kedaluwarsa disimpan.', 'ok');
  };

  const reqBtn = $('#reqNotifPerm');
  if (reqBtn) reqBtn.onclick = async () => {
    try {
      const perm = await Notification.requestPermission();
      toast(`Izin notifikasi: ${perm}`, perm === 'granted' ? 'ok' : 'err');
      pageSettings();
    } catch (e) { toast('Gagal meminta izin.', 'err'); }
  };

  $('#saveNotif').onclick = async () => {
    if (!state.business.settings.notif) state.business.settings.notif = {};
    state.business.settings.notif.web = $('#setNotifWeb').checked;
    await dbPut('businesses', state.business);
    toast('Pengaturan notifikasi disimpan.', 'ok');
  };

  const lb = $('#logoutBtn2');
  if (lb) lb.onclick = () => performLogout();
}

/* === 8.10 AI CHAT === */
function pageChat() {
  if (!can('agent.use')) {
    $('#content').innerHTML = `<div class="card"><div class="card-body">
      ${emptyState('Akses terbatas', 'Role Anda tidak dapat menggunakan AI Assistant.', 'chat')}</div></div>`;
    return;
  }

  $('#content').innerHTML = `
    <div class="card">
      <div class="card-head">
        <h3>AI Assistant</h3>
        <span class="pill info">Beta</span>
      </div>
      <div class="chat-wrap">
        <div class="chat-body" id="chatBody"></div>
        <div class="quick-chips" id="quickChips">
          <button class="chip" data-q="Stok apa saja yang rendah?">Stok rendah</button>
          <button class="chip" data-q="Produk apa yang mendekati kedaluwarsa?">Kedaluwarsa</button>
          <button class="chip" data-q="Berapa total produk saya?">Total produk</button>
          <button class="chip" data-q="Ringkasan stok hari ini">Ringkasan</button>
        </div>
        <div class="chat-input">
          <input id="chatInput" placeholder="Tanya apa saja tentang inventaris Anda…">
          <button class="btn primary" id="chatSend">Kirim</button>
        </div>
      </div>
    </div>`;

  if (!state.chat.length) {
    state.chat.push({ role: 'bot', text: 'Halo! 👋 Saya AI Assistant SmartStock. Tanyakan apa saja tentang inventaris Anda — misalnya "stok apa yang rendah?" atau "produk apa yang mendekati kedaluwarsa?"' });
  }

  renderChat();

  const send = () => {
    const inp = $('#chatInput');
    const text = inp.value.trim();
    if (!text) return;
    state.chat.push({ role: 'user', text });
    inp.value = '';
    renderChat();
    setTimeout(() => {
      const reply = botReply(text);
      state.chat.push({ role: 'bot', text: reply });
      renderChat();
    }, 300);
  };

  $('#chatSend').onclick = send;
  $('#chatInput').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); send(); } };
  $$('#quickChips .chip').forEach(b => b.onclick = () => {
    $('#chatInput').value = b.dataset.q;
    send();
  });
}

function renderChat() {
  const box = $('#chatBody');
  if (!box) return;
  box.innerHTML = state.chat.map(m => `
    <div class="msg ${m.role}">
      <div class="av">${m.role === 'bot' ? 'AI' : 'U'}</div>
      <div class="bubble">${esc(m.text)}</div>
    </div>
  `).join('');
  box.scrollTop = box.scrollHeight;
}

function botReply(text) {
  const t = text.toLowerCase();

  if (/halo|hai|hi|hello|assalam/.test(t)) {
    return 'Halo! 👋 Ada yang bisa saya bantu terkait inventaris Anda?';
  }

  if (/stok.*(rendah|habis|kurang|minim)/.test(t) || /low.*stock/.test(t)) {
    const low = activeProducts().filter(p => stockOf(p.id) <= num(p.minStock));
    if (!low.length) return '✅ Semua stok dalam kondisi aman. Tidak ada produk yang perlu direstok.';
    return `⚠️ Ada ${low.length} produk dengan stok rendah:\n` +
      low.slice(0, 10).map(p => `• ${p.name}: ${stockOf(p.id)} ${p.unit || 'pcs'} (min ${num(p.minStock)})`).join('\n');
  }

  if (/kedaluwarsa|expired|kadaluarsa/.test(t)) {
    const s = state.business.settings;
    const warnDays = num(s.expiryWarningDays) || 30;
    const exp = state.batches.filter(b => b.qty > 0 && b.expiryDate && daysLeft(b.expiryDate) < 0);
    const soon = state.batches.filter(b => b.qty > 0 && b.expiryDate && daysLeft(b.expiryDate) >= 0 && daysLeft(b.expiryDate) <= warnDays);
    let msg = '';
    if (exp.length) msg += `❌ ${exp.length} batch sudah kedaluwarsa:\n` +
      exp.slice(0, 5).map(b => `• ${productName(b.productId)} (${b.batchNo || '—'}) - ${Math.abs(daysLeft(b.expiryDate))} hari lalu`).join('\n');
    if (soon.length) msg += (msg ? '\n\n' : '') + `⏰ ${soon.length} batch mendekati kedaluwarsa (≤${warnDays} hari):\n` +
      soon.slice(0, 5).map(b => `• ${productName(b.productId)} (${b.batchNo || '—'}) - ${daysLeft(b.expiryDate)} hari lagi`).join('\n');
    return msg || '✅ Tidak ada produk yang mendekati kedaluwarsa.';
  }

  if (/total.*produk|berapa.*produk|jumlah produk/.test(t)) {
    const prods = activeProducts();
    const totalStock = prods.reduce((sum, p) => sum + stockOf(p.id), 0);
    return `📦 Anda memiliki ${prods.length} produk aktif dengan total ${totalStock.toLocaleString('id-ID')} unit stok.`;
  }

  if (/ringkasan|summary|rangkum|laporan singkat/.test(t)) {
    const prods = activeProducts();
    const totalStock = prods.reduce((sum, p) => sum + stockOf(p.id), 0);
    const low = prods.filter(p => stockOf(p.id) <= num(p.minStock)).length;
    const exp = state.batches.filter(b => b.qty > 0 && b.expiryDate && daysLeft(b.expiryDate) < 0).length;
    const today = new Date().toDateString();
    const txToday = state.transactions.filter(t => new Date(t.createdAt).toDateString() === today).length;
    return `📊 Ringkasan Inventaris:\n• Produk aktif: ${prods.length}\n• Total stok: ${totalStock.toLocaleString('id-ID')} unit\n• Stok rendah: ${low} produk\n• Kedaluwarsa: ${exp} batch\n• Transaksi hari ini: ${txToday}`;
  }

  if (/bantu|help|bisa apa/.test(t)) {
    return 'Saya bisa membantu Anda dengan:\n• "stok rendah" — cek produk yang perlu direstok\n• "kedaluwarsa" — cek produk yang mendekati/pastinya kedaluwarsa\n• "total produk" — jumlah produk dan stok\n• "ringkasan" — ringkasan lengkap inventaris';
  }

  return 'Maaf, saya belum mengerti pertanyaan itu. Coba tanyakan tentang "stok rendah", "kedaluwarsa", "total produk", atau "ringkasan".';
}

/* ---------------- 9. ROUTER ---------------- */
const ROUTES = {
  dashboard:     { title: 'Dashboard',      icon: 'dashboard', render: pageDashboard },
  products:      { title: 'Produk',         icon: 'box',       render: pageProducts },
  scan:          { title: 'Pemindai',       icon: 'scan',      render: pageScan },
  stock:         { title: 'Stok',           icon: 'stock',     render: pageStock },
  expiry:        { title: 'Kedaluwarsa',    icon: 'clock',     render: pageExpiry },
  reports:       { title: 'Laporan',        icon: 'chart',     render: pageReports },
  chat:          { title: 'AI Assistant',   icon: 'chat',      render: pageChat },
  notifications: { title: 'Notifikasi',     icon: 'bell',      render: pageNotifications },
  users:         { title: 'Pengguna',       icon: 'users',     render: pageUsers, perm: 'user.manage' },
  settings:      { title: 'Pengaturan',     icon: 'gear',      render: pageSettings },
};

function renderRoute() {
  const hash = (location.hash || '#/dashboard').replace(/^#\//, '');
  const route = ROUTES[hash] || ROUTES.dashboard;

  if (route.perm && !can(route.perm)) {
    $('#content').innerHTML = `<div class="card"><div class="card-body">${emptyState('Akses terbatas', 'Role Anda tidak dapat mengakses halaman ini.', 'warn')}</div></div>`;
    $('#pageTitle').textContent = 'Akses Terbatas';
    return;
  }

  $('#pageTitle').textContent = route.title;
  $$('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.route === hash));

  // Stop cameras when leaving scan page
  if (hash !== 'scan') { stopAllCameras().catch(() => {}); }

  try { route.render(); }
  catch (err) {
    console.error(err);
    $('#content').innerHTML = `<div class="card"><div class="card-body">${emptyState('Terjadi kesalahan', err.message || 'Coba refresh halaman.', 'warn')}</div></div>`;
  }
}

/* ---------------- 10. NAV ---------------- */
function renderNav() {
  const nav = $('#nav');
  const sections = {
    'Utama': [
      { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
      { id: 'products', label: 'Produk', icon: 'box' },
      { id: 'scan', label: 'Pemindai', icon: 'scan' },
      { id: 'stock', label: 'Stok', icon: 'stock' },
      { id: 'expiry', label: 'Kedaluwarsa', icon: 'clock' },
      { id: 'reports', label: 'Laporan', icon: 'chart' },
      { id: 'chat', label: 'AI Assistant', icon: 'chat' },
      { id: 'notifications', label: 'Notifikasi', icon: 'bell' },
    ],
    'Admin': [
      { id: 'users', label: 'Pengguna', icon: 'users', perm: 'user.manage' },
      { id: 'settings', label: 'Pengaturan', icon: 'gear' },
    ]
  };

  let html = '';
  for (const [sectionName, items] of Object.entries(sections)) {
    const visible = items.filter(i => !i.perm || can(i.perm));
    if (!visible.length) continue;
    html += `<div class="nav-section">${sectionName}</div>`;
    html += visible.map(i => `
      <button class="nav-item" data-route="${i.id}">
        ${icon(i.icon)}
        <span>${i.label}</span>
        ${i.id === 'notifications' ? '<span class="badge" style="display:none">0</span>' : ''}
      </button>
    `).join('');
  }

  nav.innerHTML = html;

  $$('.nav-item', nav).forEach(b => b.onclick = () => {
    location.hash = '#/' + b.dataset.route;
    closeSidebar();
  });

  updateBell();
}

function closeSidebar() {
  $('#sidebar').classList.remove('open');
  $('#scrim').classList.remove('open');
}

function updateUserChip() {
  if (!state.user) return;
  $('#userAvatar').textContent = (state.user.name || 'U').charAt(0).toUpperCase();
  $('#userName').textContent = state.user.name;
  $('#userRole').textContent = state.user.role;
}

/* ---------------- 11. AUTH UI ---------------- */
function renderAuth() {
  const el = $('#authScreen');
  el.classList.remove('hidden');
  $('#appShell').classList.add('hidden');

  el.innerHTML = `
    <div class="auth-card">
      <div class="brand">
        <div class="brand-mark">S</div>
        <div>
          <div class="brand-name">SmartStock</div>
          <div class="brand-sub">Inventory AI</div>
        </div>
      </div>
      <h1 id="authTitle">Selamat Datang Kembali</h1>
      <p class="sub" id="authSub">Masuk ke akun Anda untuk melanjutkan.</p>

      <div class="tabs">
        <button data-tab="login" class="active">Masuk</button>
        <button data-tab="register">Daftar</button>
      </div>

      <div id="loginForm">
        <div class="field">
          <label>Email</label>
          <input type="email" id="loginEmail" placeholder="anda@email.com" autocomplete="email">
        </div>
        <div class="field">
          <label>Password</label>
          <input type="password" id="loginPassword" placeholder="••••••••" autocomplete="current-password">
        </div>
        <button class="btn primary block" id="loginBtn">Masuk</button>
      </div>

      <div id="registerForm" class="hidden">
        <div class="field">
          <label>Nama Usaha</label>
          <input type="text" id="regBiz" placeholder="Contoh: Toko Sembako Jaya">
        </div>
        <div class="field">
          <label>Nama Lengkap</label>
          <input type="text" id="regName" placeholder="Nama Anda">
        </div>
        <div class="field">
          <label>Email</label>
          <input type="email" id="regEmail" placeholder="anda@email.com">
        </div>
        <div class="field">
          <label>Password</label>
          <input type="password" id="regPassword" placeholder="Minimal 6 karakter">
        </div>
        <button class="btn primary block" id="regBtn">Buat Akun</button>
      </div>
    </div>`;

  $$('.tabs button', el).forEach(b => b.onclick = () => {
    const tab = b.dataset.tab;
    $$('.tabs button', el).forEach(x => x.classList.toggle('active', x.dataset.tab === tab));
    if (tab === 'login') {
      $('#loginForm').classList.remove('hidden');
      $('#registerForm').classList.add('hidden');
      $('#authTitle').textContent = 'Selamat Datang Kembali';
      $('#authSub').textContent = 'Masuk ke akun Anda untuk melanjutkan.';
    } else {
      $('#loginForm').classList.add('hidden');
      $('#registerForm').classList.remove('hidden');
      $('#authTitle').textContent = 'Buat Akun Baru';
      $('#authSub').textContent = 'Daftarkan usaha Anda dan mulai kelola inventaris.';
    }
  });

  $('#loginBtn', el).onclick = async () => {
    const btn = $('#loginBtn');
    const email = $('#loginEmail').value.trim();
    const password = $('#loginPassword').value;
    if (!email || !password) return toast('Isi email dan password.', 'err');
    try {
      btn.disabled = true; btn.textContent = 'Memproses…';
      const { business, user } = await loginUser(email, password);
      state.user = user; state.business = business;
      saveSession(user, business);
      await enterApp();
    } catch (err) { toast(err.message, 'err'); }
    finally { btn.disabled = false; btn.textContent = 'Masuk'; }
  };

  $('#regBtn', el).onclick = async () => {
    const btn = $('#regBtn');
    try {
      btn.disabled = true; btn.textContent = 'Memproses…';
      const { business, user } = await registerUser({
        businessName: $('#regBiz').value,
        name: $('#regName').value,
        email: $('#regEmail').value,
        password: $('#regPassword').value
      });
      state.user = user; state.business = business;
      saveSession(user, business);
      await enterApp();
    } catch (err) { toast(err.message, 'err'); }
    finally { btn.disabled = false; btn.textContent = 'Buat Akun'; }
  };

  // Enter key support
  setTimeout(() => {
    const le = $('#loginEmail'); const lp = $('#loginPassword');
    if (le) le.onkeydown = e => { if (e.key === 'Enter') lp.focus(); };
    if (lp) lp.onkeydown = e => { if (e.key === 'Enter') $('#loginBtn').click(); };
  }, 50);
}

/* ---------------- 12. ENTER APP ---------------- */
async function enterApp() {
  $('#authScreen').classList.add('hidden');
  $('#appShell').classList.remove('hidden');

  await refresh();
  renderNav();
  updateUserChip();

  if (!location.hash || location.hash === '#/') location.hash = '#/dashboard';
  renderRoute();

  // Periodic checks every 5 minutes
  runChecks();
  if (window._ssInterval) clearInterval(window._ssInterval);
  window._ssInterval = setInterval(runChecks, 5 * 60 * 1000);
}

function performLogout() {
  confirmDialog('Keluar dari akun?', 'Anda dapat masuk kembali kapan saja. Data tetap tersimpan di perangkat ini.',
    async () => {
      await stopAllCameras().catch(() => {});
      clearSession();
      state.user = null; state.business = null;
      state.products = []; state.batches = []; state.transactions = [];
      state.notifications = []; state.users = []; state.logs = []; state.chat = [];
      if (window._ssInterval) clearInterval(window._ssInterval);
      location.hash = '';
      renderAuth();
    });
}

/* ---------------- 13. BOOTSTRAP ---------------- */
async function bootstrap() {
  try {
    await openDB();
  } catch (err) {
    console.error(err);
    document.body.innerHTML = '<div style="padding:40px;text-align:center;font-family:sans-serif"><h2>Gagal memuat aplikasi</h2><p>Browser Anda mungkin tidak mendukung IndexedDB.</p></div>';
    return;
  }

  // Wire global UI
  $('#menuBtn').onclick = () => {
    $('#sidebar').classList.toggle('open');
    $('#scrim').classList.toggle('open');
  };
  $('#scrim').onclick = closeSidebar;
  $('#bellBtn').onclick = () => { location.hash = '#/notifications'; };
  $('#userChip').onclick = () => { location.hash = '#/settings'; };
  $('#logoutBtn').onclick = () => performLogout();

  window.addEventListener('hashchange', renderRoute);

  // Check session
  const sess = localStorage.getItem(SESSION_KEY);
  if (sess) {
    try {
      const { userId, businessId } = JSON.parse(sess);
      const user = await dbGet('users', userId);
      const business = await dbGet('businesses', businessId);
      if (user && business && user.active) {
        state.user = user;
        state.business = business;
        await enterApp();
        return;
      }
    } catch (e) { /* fall through */ }
    clearSession();
  }

  renderAuth();
}

bootstrap();