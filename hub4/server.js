#!/usr/bin/env node
/*
 * Thăng Long Hub v4 · server chạy trên laptop của đội (Node >= 18, không cần cài thư viện).
 *   node hub4/server.js            -> mở http://localhost:8787
 * Khóa API của đội đặt trong hub4/.env (không commit). Dữ liệu khách và số điện thoại chỉ nằm trong hub4/data/.
 */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const Engine = require('./lib/engine.js');
const Mock = require('./lib/mock.js');
const H = require('./lib/core.js');
const { readAny } = require('./lib/xlsx.js');

/* Dữ liệu (state, file khách, minh chứng, phiên đăng nhập, bản sao .env) nằm NGOÀI thư mục code:
   mặc định <thư mục người dùng>/ThangLongHub-data (đặt DATA_DIR để đổi). Tải ZIP bản mới, giải nén chỗ khác vẫn dùng đúng dữ liệu cũ.
   Lần đầu chạy bản này: tự chép hub4/data cũ sang (giữ bản sao cũ). */
const DIR = __dirname, LEGACY = path.join(DIR, 'data');
const DATA = path.resolve(process.env.DATA_DIR || path.join(require('os').homedir(), 'ThangLongHub-data'));
fs.mkdirSync(DATA, { recursive: true });
(function migrateData() {
  try {
    if (path.resolve(LEGACY) === DATA) return;
    const ds = path.join(DATA, 'state.json');
    const info = f => { try { const s = JSON.parse(fs.readFileSync(f, 'utf8')); return { n: Object.keys(s.cus || {}).length, cost: (s.llm && s.llm.cost) || 0, src: !!s.src, t: fs.statSync(f).mtimeMs }; } catch (e) { return null; } };
    const cur = fs.existsSync(ds) ? info(ds) : null, empty = !cur || (!cur.n && !cur.cost && !cur.src);
    /* Ứng viên: hub4/data của bản này, và hub4/data của các bản giải nén cạnh đó (cùng thư mục cha, sâu 2 cấp) */
    const cands = [LEGACY];
    [path.resolve(DIR, '..', '..'), path.resolve(DIR, '..', '..', '..')].forEach(up => { try { fs.readdirSync(up).forEach(a => { const p1 = path.join(up, a); cands.push(path.join(p1, 'hub4', 'data')); try { if (fs.statSync(p1).isDirectory()) fs.readdirSync(p1).forEach(b => cands.push(path.join(p1, b, 'hub4', 'data'))); } catch (e) {} }); } catch (e) {} });
    let best = null;
    [...new Set(cands.map(c => path.resolve(c)))].forEach(c => { if (c === DATA) return; const f = path.join(c, 'state.json'); if (!fs.existsSync(f)) return; const i = info(f); if (!i || (!i.n && !i.cost && !i.src)) return; if (!best || i.t > best.i.t) best = { dir: c, i: i }; });
    if (!best) return;
    const LEG = best.dir, ls = path.join(LEG, 'state.json');
    const newer = empty || fs.statSync(ls).mtimeMs > fs.statSync(ds).mtimeMs + 1000;
    if (!newer || (LEG !== path.resolve(LEGACY) && !empty)) return;
    if (fs.existsSync(ds)) fs.copyFileSync(ds, path.join(DATA, 'state.bak-' + Date.now() + '.json'));
    ['state.json', 'evidence.jsonl', 'sessions.json'].forEach(f => { const a = path.join(LEG, f); if (fs.existsSync(a)) fs.copyFileSync(a, path.join(DATA, f)); });
    console.log('Đã chuyển dữ liệu từ ' + LEG + ' (' + best.i.n + ' khách, credit $' + best.i.cost.toFixed(4) + ') sang ' + DATA + ' (thư mục dữ liệu cố định, cập nhật bản mới không mất).');
  } catch (e) { console.log('Không chuyển được dữ liệu cũ: ' + e.message); }
})();

/* ---------- cấu hình ---------- */
/* ghi 1 biến vào hub4/.env (giữ nguyên các dòng khác) để chế độ chọn ở Cài đặt còn hiệu lực sau khi khởi động lại */
function saveEnvKey(k, v) {
  try {
    const f = envFile(); let t = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
    const re = new RegExp('^\\s*' + k + '\\s*=.*$', 'm');
    t = re.test(t) ? t.replace(re, k + '=' + v) : (t && !/\n$/.test(t) ? t + '\n' : t) + k + '=' + v + '\n';
    fs.writeFileSync(f, t); if (f !== path.join(DATA, '.env')) try { fs.writeFileSync(path.join(DATA, '.env'), t); } catch (e) {} return true;
  } catch (e) { console.log('Không ghi được .env: ' + e.message); return false; }
}
function parseEnv(t) { const o = {}; String(t || '').split(/\r?\n/).forEach(l => { const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(l); if (m && !l.trim().startsWith('#')) o[m[1]] = m[2].trim().replace(/^["']|["']$/g, '').trim(); }); return o; }
/* hub4/.env (bản giải nén mới) và bản sao trong thư mục dữ liệu. Trước đây bản mới chép ĐÈ bản sao kể cả khi để trống khóa,
   làm mất BTC_API_KEY. Nay: ô nào trong hub4/.env để trống mà bản sao có giá trị thì lấy lại từ bản sao; giữ bản sao cũ .env.bak */
function envFile() {
  const a = path.join(DIR, '.env'), b = path.join(DATA, '.env');
  if (!fs.existsSync(a)) return b;
  try {
    let ta = fs.readFileSync(a, 'utf8'); const tb = fs.existsSync(b) ? fs.readFileSync(b, 'utf8') : '';
    const ea = parseEnv(ta), eb = parseEnv(tb), fill = [];
    Object.keys(eb).forEach(k => { if (eb[k] && (ea[k] == null || ea[k] === '')) { fill.push(k); const re = new RegExp('^\\s*' + k + '\\s*=.*$', 'm'); ta = re.test(ta) ? ta.replace(re, () => k + '=' + eb[k]) : (ta && !/\n$/.test(ta) ? ta + '\n' : ta) + k + '=' + eb[k] + '\n'; } });
    if (fill.length) { fs.writeFileSync(a, ta); console.log('Lấy lại từ bản sao .env: ' + fill.join(', ')); }
    if (tb && tb !== ta) fs.writeFileSync(b + '.bak', tb);
    fs.writeFileSync(b, ta);
  } catch (e) { console.log('Không đồng bộ được .env: ' + e.message); }
  return a;
}
function loadEnv() {
  const f = envFile(), env = {};
  if (fs.existsSync(f)) Object.assign(env, parseEnv(fs.readFileSync(f, 'utf8')));
  return Object.assign({}, env, process.env);
}
const ENV = loadEnv();
const CFG = {
  port: +(ENV.PORT || 8787), host: ENV.HOST || '127.0.0.1', pin: ENV.ACCESS_PIN || '',
  base: (ENV.BTC_BASE || 'https://api.chungket.aithucchien.ftel.info/api').replace(/\/$/, ''),
  extKey: ENV.EXT_API_KEY || '',
  key: String(ENV.BTC_API_KEY || '').trim().replace(/^Bearer\s+/i, ''), llmMode: ENV.LLM_MODE || (ENV.BTC_API_KEY ? 'live' : 'mock'), bizMode: ENV.BIZ_MODE || 'mock',
  /* Email giao việc (DW6): Gmail cần App Password, không dùng mật khẩu đăng nhập */
  smtp: {
    host: ENV.SMTP_HOST || 'smtp.gmail.com', port: +(ENV.SMTP_PORT || 465),
    secure: (ENV.SMTP_SECURE || (+(ENV.SMTP_PORT || 465) === 465 ? '1' : '0')) === '1', starttls: ENV.SMTP_STARTTLS ? ENV.SMTP_STARTTLS === '1' : +(ENV.SMTP_PORT || 465) === 587,
    user: ENV.SMTP_USER || '', pass: (ENV.SMTP_PASS || '').replace(/\s+/g, ''), from: ENV.MAIL_FROM || ENV.SMTP_USER || '', fromName: ENV.MAIL_FROM_NAME || 'Thăng Long Hub'
  }
};
/* Không có khóa thì gọi thật chắc chắn lỗi 401: chạy giả lập và báo rõ */
if (!CFG.key && (CFG.llmMode === 'live' || CFG.bizMode === 'live')) { console.log('!!! BTC_API_KEY trong hub4/.env đang TRỐNG: chuyển LLM và API nghiệp vụ sang giả lập. Dán khóa ở cổng BTC → API & LLM → Sao chép rồi chạy lại.'); CFG.llmMode = 'mock'; CFG.bizMode = 'mock'; CFG.noKey = true; }
CFG.mailMode = ENV.MAIL_MODE === 'live' && CFG.smtp.user && CFG.smtp.pass ? 'live' : 'mock';
const Mailer = require('./lib/mailer.js');
const limMail = limiterLater(20);
function limiterLater(n) { let f = null; return () => (f || (f = limiter(n)))(); }

/* ---------- giới hạn 60 yêu cầu/phút của BTC (để dư an toàn 55) ---------- */
function limiter(perMin) {
  const q = []; return async function () {
    for (;;) { const t = Date.now(); while (q.length && t - q[0] > 60000) q.shift(); if (q.length < perMin) { q.push(t); return; } await new Promise(r => setTimeout(r, 60000 - (t - q[0]) + 20)); }
  };
}
const limLLM = limiter(55), limBiz = limiter(55);
/* Trần chung cho mọi yêu cầu dùng khóa đội (LLM + nghiệp vụ + thống kê): phòng khi cổng tính 60/phút trên cả khóa */
const limKey = limiter(58);

async function call(method, url, body, lim, timeoutMs, retry) {
  await lim(); await limKey();
  const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), timeoutMs || 120000);
  try {
    const r = await fetch(url, { method, signal: ctl.signal, headers: { Authorization: 'Bearer ' + CFG.key, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    /* 429: cổng giới hạn lượt gọi -> chờ rồi thử lại (tối đa 2 lần), không báo lỗi cho DW */
    if (r.status === 429 && (retry || 0) < 2) { clearTimeout(to); const ra = +r.headers.get('retry-after'); await new Promise(ok => setTimeout(ok, (ra > 0 && ra < 60 ? ra : 6 + 6 * (retry || 0)) * 1000)); return call(method, url, body, lim, timeoutMs, (retry || 0) + 1); }
    const text = await r.text(); let json = null; try { json = JSON.parse(text); } catch (e) {}
    /* chi phí thật của lượt gọi nếu cổng trả kèm (header kiểu LiteLLM hoặc usage.cost) */
    const hc = r.headers.get('x-litellm-response-cost') || r.headers.get('x-response-cost'), cost = hc != null && hc !== '' && isFinite(+hc) ? +hc : null;
    return { ok: r.ok, status: r.status, json, text: json ? '' : text.slice(0, 300), cost };
  } catch (e) { return { ok: false, status: 0, json: null, text: e.name === 'AbortError' ? 'Hết thời gian chờ' : e.message }; }
  finally { clearTimeout(to); }
}

/* ---------- adapter: thật hoặc giả lập theo từng nhóm ---------- */
const mock = Mock.create({ mode: 'mock', delay: 120 });
const live = {
  llm: body => call('POST', CFG.base + '/chat/completions', body, limLLM, 180000),
  biz: (ep, payload) => call('POST', CFG.base + '/business/' + ep, payload, limBiz, 90000),
  submit: phone => call('POST', CFG.base + '/team/submissions', { phone }, limBiz, 30000),
  submissions: async () => {
    const all = []; let page = 1;
    for (;;) { const r = await call('GET', CFG.base + '/team/submissions?page=' + page + '&page_size=100', null, limBiz, 30000); if (!r.ok) return page === 1 ? r : { ok: true, json: { items: all } }; const it = (r.json && r.json.items) || []; all.push(...it); if (!it.length || all.length >= (r.json.total || 0) || page > 50) break; page++; }
    return { ok: true, json: { items: all, total: all.length } };
  }
};
/* ---------- Credit thật trên cổng BTC (DW7 tự đồng bộ, không nhập tay) ----------
   Cổng BTC tính mọi lượt gọi bằng khóa đội. Hub gọi API thống kê của cổng bằng chính khóa đội:
   - BTC_USAGE_URL trong .env (hoặc ô ở trang Credit) nếu đội đã biết đường dẫn (DevTools → Network trên trang "Sử dụng LLM");
   - chưa có thì tự dò một danh sách đường dẫn GET (chỉ đọc), giữ đường dẫn đầu tiên trả về số chi phí.
   BTC_PORTAL_TOKEN (tùy chọn): nếu API thống kê chỉ nhận phiên đăng nhập cổng, không nhận khóa API. */
const USAGE_PATHS = ['/team/llm-usage', '/team/llm/usage', '/team/usage', '/team/usage/llm', '/team/llm', '/team/credit', '/team/credits', '/team/stats', '/team/summary', '/team/dashboard', '/team/me', '/team', '/team/api-keys', '/team/api', '/llm/usage', '/llm-usage', '/usage', '/me', '/key/info'];
function usageCandidates() { const o = CFG.base.replace(/\/api$/, ''); return USAGE_PATHS.map(p => CFG.base + p).concat([o + '/key/info', o + '/v1/key/info']); }
const COST_RE = /^(total_?)?(cost|spend|spent|credits?_?used|used_?credits?|usage_?usd|cost_?usd|amount_?used|llm_?cost|used_?usd|total_?spend|chi_?phi)(_?usd)?$/i;
const CALLS_RE = /^(total_?)?(calls|requests|request_?count|num_?requests|call_?count|api_?calls|llm_?calls|luot_?goi|count)$/i;
const BAD_RE = /budget|limit|max|remain|quota|price|rate|per_|avg|cap/i;
/* tìm số chi phí và số lượt trong JSON trả về (chỉ đọc số, không đọc chuỗi khác) */
function pickUsage(j) {
  const found = { cost: [], calls: [] };
  (function walk(v, pathK, d) {
    if (d > 4 || v == null) return;
    if (Array.isArray(v)) return;
    if (typeof v === 'object') { Object.keys(v).forEach(k => walk(v[k], pathK.concat(k), d + 1)); return; }
    const k = pathK[pathK.length - 1] || '', n = typeof v === 'number' ? v : (typeof v === 'string' && /^\s*\$?\d+(\.\d+)?\s*$/.test(v) ? +v.replace('$', '') : NaN);
    if (!isFinite(n) || n < 0 || BAD_RE.test(k)) return;
    if (COST_RE.test(k) && n < 1000) found.cost.push({ key: pathK.join('.'), v: n, pri: /total/i.test(k) ? 0 : /cost|spend/i.test(k) ? 1 : 2 });
    else if (CALLS_RE.test(k) && Number.isInteger(n)) found.calls.push({ key: pathK.join('.'), v: n, pri: /total/i.test(k) ? 0 : 1 });
  })(j, [], 0);
  if (!found.cost.length) return null;
  found.cost.sort((a, b) => a.pri - b.pri || a.key.length - b.key.length); found.calls.sort((a, b) => a.pri - b.pri || a.key.length - b.key.length);
  const c = found.cost[0], k = found.calls[0];
  return { cost: c.v, costKey: c.key, calls: k ? k.v : null, callsKey: k ? k.key : null };
}
function getPath(j, p) { return String(p || '').split('.').reduce((o, k) => o == null ? o : o[k], j); }
async function usageGet(url, tries) {
  const tok = ENV.BTC_PORTAL_TOKEN || '';
  await limBiz(); await limKey();
  const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 45000);
  let res;
  try {
    const r = await fetch(url, { headers: { Authorization: 'Bearer ' + (tok || CFG.key), Accept: 'application/json' }, signal: ctl.signal });
    const text = await r.text(); let json = null; try { json = JSON.parse(text); } catch (e) {}
    const st = json && typeof json.status === 'number' ? json.status : r.status;
    res = { ok: r.ok && !!json && !(typeof json.status === 'number' && json.status >= 400), status: st, json };
  } catch (e) { res = { ok: false, status: 0, json: null, err: e.name === 'AbortError' ? 'Hết thời gian chờ (45 giây)' : e.message }; }
  finally { clearTimeout(to); }
  /* 429, lỗi máy chủ, mất kết nối: thử lại 1 lần sau vài giây */
  if (!res.ok && (res.status === 429 || res.status >= 500 || res.status === 0) && !(tries > 0)) { await new Promise(ok => setTimeout(ok, 5000)); return usageGet(url, 1); }
  return res;
}
function usageErr(r) {
  const s = r.status;
  return s === 429 ? 'Cổng báo gọi quá nhiều (HTTP 429), sẽ thử lại sau' : s === 401 || s === 403 ? 'Cổng từ chối khóa (HTTP ' + s + '): kiểm tra BTC_API_KEY' : s === 404 ? 'Đường dẫn không còn (HTTP 404): bấm Dò lại API' :
    s === 0 ? 'Không kết nối được cổng: ' + (r.err || 'mất mạng') : r.err || ('HTTP ' + s);
}
let usageSlowUntil = 0;
/* trả { ok, cost, calls, url, costKey, callsKey, tried } — không trả nội dung khác của cổng */
async function liveUsage(opt) {
  if (!CFG.key && !ENV.BTC_PORTAL_TOKEN) return { ok: false, err: 'Chưa có BTC_API_KEY trong .env' };
  const ca = (E.S && E.S.cfg.creditApi) || {}, fixed = ENV.BTC_USAGE_URL || ca.url;
  const withPage = u => u + (u.indexOf('?') < 0 ? '?page=1&page_size=1' : '');
  const read = async (url, keys) => {
    /* đọc bản rút gọn (page_size=1, nhẹ khi bảng lượt gọi dài) và bản đầy đủ; lấy số lớn hơn (tổng không bao giờ nhỏ hơn 1 trang) */
    const got = [];
    for (const u of [withPage(url), url]) {
      if (got.length && u === got[0].u) continue;
      if (u === url && got.some(g => g.ok) && usageSlowUntil > Date.now()) continue; /* bản đầy đủ vừa quá chậm: tạm dùng bản rút gọn */
      const r = await usageGet(u, got.some(g => g.ok) ? 1 : 0); /* bản rút gọn đã có số: không thử lại bản đầy đủ */
      if (!r.ok) { if (u === url && r.status === 0 && got.some(g => g.ok)) usageSlowUntil = Date.now() + 30 * 60e3; got.push({ u, fail: r }); continue; }
      let v = NaN, cl = NaN, ck = keys && keys.costKey, lk = keys && keys.callsKey;
      if (ck) { v = +getPath(r.json, ck); cl = lk ? +getPath(r.json, lk) : NaN; }
      if (!(isFinite(v) && v >= 0)) { const p = pickUsage(r.json); if (p) { v = p.cost; cl = p.calls; ck = p.costKey; lk = p.callsKey; } }
      got.push(isFinite(v) && v >= 0 ? { u, ok: true, cost: v, calls: isFinite(cl) ? cl : null, costKey: ck, callsKey: lk || null, status: r.status } : { u, fail: { status: r.status, err: 'Có phản hồi nhưng không thấy số chi phí' } });
    }
    const ok = got.filter(g => g.ok).sort((a, b) => b.cost - a.cost)[0];
    if (ok) return { ok: true, url, status: ok.status, cost: ok.cost, calls: ok.calls, costKey: ok.costKey, callsKey: ok.callsKey };
    const f = got.map(g => g.fail).sort((a, b) => (a.status === 404) - (b.status === 404))[0] || {};
    return { ok: false, url, status: f.status, err: usageErr(f) };
  };
  /* Đã tìm được đường dẫn: chỉ đọc lại đường dẫn đó, lỗi thì báo đúng lỗi, KHÔNG tự dò lại (dò tốn ~20 lượt gọi, dễ chạm giới hạn) */
  if (fixed && !(opt && opt.rediscover)) return read(fixed, ca.url === fixed ? ca : (ENV.BTC_USAGE_COST_KEY ? { costKey: ENV.BTC_USAGE_COST_KEY, callsKey: ENV.BTC_USAGE_CALLS_KEY } : null));
  const tried = [];
  for (const url of usageCandidates()) { const r = await read(url); tried.push({ path: url.replace(/^https?:\/\/[^/]+/, ''), status: r.status || 0, hit: !!r.ok }); if (r.ok) return Object.assign(r, { tried }); }
  return { ok: false, err: 'Chưa tìm thấy API thống kê credit trên cổng', tried };
}

/* ---------- Nguồn ngoài: Google Sheet, CSV online, API ngoài (không gửi khóa BTC ra ngoài) ---------- */
function sheetCsvUrl(u) {
  const m = /docs\.google\.com\/spreadsheets\/d\/([A-Za-z0-9_-]+)/.exec(u); if (!m) return u;
  if (/\/pub\?|output=csv|format=csv/.test(u)) return u;
  /* file .xlsx tải lên Drive mở bằng Google Sheets (rtpof=true): không xuất CSV được -> tải nguyên file */
  if (/[?&]rtpof=true/.test(u)) return 'https://drive.google.com/uc?export=download&id=' + m[1];
  const gid = (/[#&?]gid=(\d+)/.exec(u) || [])[1] || '0';
  return 'https://docs.google.com/spreadsheets/d/' + m[1] + '/export?format=csv&gid=' + gid;
}
/* Link chia sẻ Google Drive -> link tải trực tiếp (file .xlsx/.csv public) */
function driveUrl(u) {
  if (/drive\.google\.com\/drive\/(u\/\d+\/)?folders\//.test(u)) throw new Error('Đây là link thư mục Google Drive: mở file .xlsx, bấm Chia sẻ → Sao chép đường liên kết của chính file đó');
  const m = /drive\.google\.com\/(?:file\/d\/|open\?(?:[^#]*&)?id=|uc\?(?:[^#]*&)?id=)([A-Za-z0-9_-]{10,})/.exec(u);
  if (!m) return u;
  if (/drive\.usercontent\.google\.com|export=download/.test(u)) return u;
  return 'https://drive.google.com/uc?export=download&id=' + m[1];
}
async function fetchSourceLive(src) {
  let url = src.url;
  if (src.kind !== 'api') url = /docs\.google\.com\/spreadsheets/.test(url) ? sheetCsvUrl(url) : driveUrl(url);
  if (CFG.key && url.indexOf(CFG.base) === 0) throw new Error('Nguồn ngoài không được trỏ vào API BTC');
  const headers = { 'User-Agent': 'ThangLongHub/4' };
  if (src.kind === 'api' && CFG.extKey) headers[src.header || 'Authorization'] = (src.header ? '' : 'Bearer ') + CFG.extKey;
  if (src.kind === 'api' && src.method === 'POST') headers['Content-Type'] = 'application/json';
  const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 60000);
  try {
    let r = await fetch(url, { method: src.kind === 'api' ? src.method : 'GET', headers, body: src.kind === 'api' && src.method === 'POST' ? (src.body || '{}') : undefined, signal: ctl.signal, redirect: 'follow' });
    /* Google Sheets từ chối xuất CSV (400): thường là file .xlsx trên Drive -> thử tải nguyên file */
    const gid = /docs\.google\.com\/spreadsheets\/d\/([A-Za-z0-9_-]+)\/export/.exec(url);
    if (r.status === 400 && gid && src.kind !== 'api') r = await fetch('https://drive.google.com/uc?export=download&id=' + gid[1], { headers, signal: ctl.signal, redirect: 'follow' });
    const buf = Buffer.from(await r.arrayBuffer()); if (!r.ok) throw new Error('HTTP ' + r.status + (r.status === 401 || r.status === 403 ? ' (chưa chia sẻ công khai hoặc sai khóa)' : ''));
    if (buf.length > 30e6) throw new Error('Nguồn quá lớn (>30MB)');
    if (src.kind === 'api') { try { return { json: JSON.parse(buf.toString('utf8')), status: r.status }; } catch (e) { return { text: buf.toString('utf8'), status: r.status }; } }
    if (buf[0] === 0x50 && buf[1] === 0x4b) return { rows: readAny(buf, 'nguon.xlsx').rows };
    const t = buf.toString('utf8'); if (/^\s*<(!doctype|html)/i.test(t)) throw new Error('Đường dẫn trả về trang web, không phải dữ liệu. Google Sheet: Tệp → Chia sẻ → Xuất bản lên web → CSV');
    return { text: t, status: r.status };
  } catch (e) { throw new Error(e.name === 'AbortError' ? 'Hết thời gian chờ (60 giây)' : e.message); }
  finally { clearTimeout(to); }
}
/* địa chỉ Hub gợi ý cho link trong email: HOST=0.0.0.0 thì lấy IP mạng nội bộ của laptop */
function hubUrlGuess() {
  if (CFG.host !== '0.0.0.0') return 'http://localhost:' + CFG.port;
  const nets = require('os').networkInterfaces();
  for (const k of Object.keys(nets)) for (const n of nets[k] || []) if (n.family === 'IPv4' && !n.internal) return 'http://' + n.address + ':' + CFG.port;
  return 'http://localhost:' + CFG.port;
}
const STATE_F = path.join(DATA, 'state.json'), ROWS_F = path.join(DATA, 'rows.json'), EV_F = path.join(DATA, 'evidence.jsonl');
let saveT = null;
const adapter = {
  get mode() { return { llm: CFG.llmMode, biz: CFG.bizMode, server: true, keySet: !!CFG.key, noKey: !!CFG.noKey, mail: CFG.mailMode, mailFrom: CFG.smtp.from, smtpSet: !!(CFG.smtp.user && CFG.smtp.pass), hubUrl: hubUrlGuess() }; },
  mail: async m => {
    if (CFG.mailMode !== 'live') { const r = await mock.mail(m); console.log('[email giả lập] → ' + m.to + ' · ' + m.subject); return r; }
    await limMail(); return Mailer.send(CFG.smtp, m);
  },
  now: () => Date.now(),
  llm: body => CFG.llmMode === 'live' ? live.llm(body) : mock.llm(body),
  biz: (ep, p) => CFG.bizMode === 'live' ? live.biz(ep, p) : mock.biz(ep, p),
  submit: p => CFG.bizMode === 'live' ? live.submit(p) : mock.submit(p),
  submissions: () => CFG.bizMode === 'live' ? live.submissions() : mock.submissions(),
  usage: o => CFG.noKey ? Promise.resolve({ ok: false, err: 'BTC_API_KEY trong hub4/.env đang trống: dán khóa từ cổng BTC → API & LLM rồi chạy lại Hub' }) : CFG.llmMode === 'live' ? liveUsage(o) : Promise.resolve({ ok: false, err: 'LLM đang giả lập: không lấy credit từ cổng' }),
  get mockOrder() { return CFG.bizMode === 'live' ? null : mock.mockOrder; },
  fetchSource: (src, ctx) => /^https?:\/\/(demo|mau)\./i.test(src.url) ? mock.fetchSource(src, ctx) : fetchSourceLive(src),
  /* Tệp dữ liệu BTC (>20k khách) chỉ giữ trong bộ nhớ, KHÔNG ghi xuống đĩa (Guideline IV.3). Khởi động lại thì tải file lên lại. */
  saveRows: () => {},
  load: async () => { try { return JSON.parse(fs.readFileSync(STATE_F, 'utf8')); } catch (e) { return null; } },
  loadRows: async () => null,
  save: S => { clearTimeout(saveT); saveT = setTimeout(() => { fs.writeFileSync(STATE_F + '.tmp', JSON.stringify(S)); fs.renameSync(STATE_F + '.tmp', STATE_F); }, 300); },
  appendEvidence: e => fs.appendFile(EV_F, JSON.stringify(e) + '\n', () => {})
};
const E = new Engine(adapter);
/* bản cũ từng lưu tệp BTC ra rows.json: xóa (cả bản trong hub4/data cũ) */
function wipeRowsFiles() { let n = 0; [ROWS_F, path.join(LEGACY, 'rows.json')].forEach(f => { try { if (fs.existsSync(f)) { fs.unlinkSync(f); n++; } } catch (e) { console.log('Không xóa được ' + f + ': ' + e.message); } }); return n; }
if (wipeRowsFiles()) console.log('Đã xóa rows.json (tệp dữ liệu BTC) khỏi ổ đĩa: từ bản này tệp BTC chỉ giữ trong bộ nhớ.');

/* ---------- HTTP ---------- */
const STATIC = { '/': path.join(DIR, '..', 'index_4.html'), '/index_4.html': path.join(DIR, '..', 'index_4.html'), '/index_3.2.html': path.join(DIR, '..', 'index_3.2.html'), '/hanh_trinh_4.html': path.join(DIR, '..', 'hanh_trinh_4.html') };
function send(res, code, obj, type) {
  const body = typeof obj === 'string' || Buffer.isBuffer(obj) ? obj : JSON.stringify(obj);
  res.writeHead(code, { 'Content-Type': type || 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  res.end(body);
}
function readBody(req, limit) {
  return new Promise((ok, bad) => { const ch = []; let n = 0; req.on('data', d => { n += d.length; if (n > (limit || 60e6)) { bad(new Error('File quá lớn')); req.destroy(); } else ch.push(d); }); req.on('end', () => ok(Buffer.concat(ch))); req.on('error', bad); });
}
async function json(req) { const b = await readBody(req, 2e6); return b.length ? JSON.parse(b.toString('utf8')) : {}; }

/* ---------- Phiên đăng nhập (cookie HttpOnly) ---------- */
const crypto = require('crypto');
const SESS_TTL = 12 * 3600e3, SESS_F = path.join(DATA, 'sessions.json');
const sh = t => crypto.createHash('sha256').update(String(t)).digest('hex');
/* Map theo mã băm của cookie: file sessions.json không chứa cookie gốc */
const SESS = (function () {
  const m = new Map(); try { const o = JSON.parse(fs.readFileSync(SESS_F, 'utf8')); Object.keys(o).forEach(k => { if (o[k].exp > Date.now()) m.set(k, o[k]); }); } catch (e) {}
  let t = null; const save = () => { clearTimeout(t); t = setTimeout(() => { const o = {}; m.forEach((v, k) => { if (v.exp > Date.now()) o[k] = v; }); try { fs.writeFileSync(SESS_F, JSON.stringify(o)); } catch (e) {} }, 500); };
  return { get: k => m.get(sh(k)), set: (k, v) => { m.set(sh(k), v); save(); }, delete: k => { m.delete(sh(k)); save(); }, delHash: h => { m.delete(h); save(); }, entries: () => m.entries(), touch: save };
})();
adapter.hash = (pw, salt, iter) => new Promise((ok, bad) => crypto.pbkdf2(pw, salt, iter, 32, 'sha256', (e, k) => e ? bad(e) : ok(k.toString('hex'))));
adapter.randomHex = n => crypto.randomBytes(n).toString('hex');
function cookies(req) { const o = {}; String(req.headers.cookie || '').split(';').forEach(p => { const i = p.indexOf('='); if (i > 0) o[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim()); }); return o; }
function whoami(req) {
  const t = cookies(req).tlh4_sid, s = t && SESS.get(t); if (!s) return null;
  if (s.exp < Date.now()) { SESS.delete(t); return null; }
  const u = E.S.cfg.roster.filter(x => x.id === s.uid)[0]; if (!u) { SESS.delete(t); return null; }
  const old = s.exp; s.exp = Date.now() + SESS_TTL; if (s.exp - old > 600e3) SESS.touch(); return E.publicUser(u);
}
function need(me, perm) { if (!me.perms.includes(perm)) { const e = new Error('Tài khoản ' + me.name + ' không có quyền thực hiện thao tác này'); e.code = 403; throw e; } }
function ownCustomer(me, id) {
  if (me.role === 'lead' || me.role === 'cs') return; /* Chỉ huy, DVKH (xử lý khiếu nại) thao tác được mọi khách; người khác chỉ khách của mình */
  const x = E.S.cus[id]; if (x && x.sale && x.sale !== me.id) { const e = new Error('Khách này đã giao cho người khác'); e.code = 403; throw e; }
}
function settingsPerm(b) {
  const keys = Object.keys(b || {}).filter(k => k !== '_by');
  if (keys.some(k => k === 'roster' || k === 'perms')) return 'users';
  if (keys.every(k => ['budget', 'softPct', 'kill'].includes(k))) return 'budget';
  return 'config';
}

/* me: người đăng nhập (null với các đường dẫn công khai) */
const PUBLIC = { 'GET /api/health': 1, 'POST /api/login': 1, 'GET /api/me': 1, 'POST /api/logout': 1 };
const ROUTES = {
  'GET /api/health': async () => ({ ok: true, auth: true, pin: !!CFG.pin, inContest: E.inContest() }),
  'POST /api/login': async (req, u, me, res) => {
    const b = await json(req), user = await E.login(b.email, b.password);
    const t = crypto.randomBytes(24).toString('hex'); SESS.set(t, { uid: user.id, exp: Date.now() + SESS_TTL });
    res.setHeader('Set-Cookie', 'tlh4_sid=' + t + '; HttpOnly; SameSite=Strict; Path=/; Max-Age=' + SESS_TTL / 1000);
    return { user };
  },
  'GET /api/me': async (req, u, me) => { if (!me) { const e = new Error('Chưa đăng nhập'); e.code = 401; throw e; } return { user: me, mode: adapter.mode }; },
  'POST /api/logout': async (req, u, me, res) => { const t = cookies(req).tlh4_sid; if (t) SESS.delete(t); if (me) E.logout(me.id); res.setHeader('Set-Cookie', 'tlh4_sid=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0'); return { ok: true }; },
  'POST /api/password': async (req, u, me) => { const b = await json(req); return E.setPassword(me.id, b.old, b.new); },
  'POST /api/admin/reset-password': async (req, u, me) => { need(me, 'users'); const b = await json(req); for (const [h, s] of SESS.entries()) if (s.uid === b.uid) SESS.delHash(h); return E.resetPassword(b.uid, H.acc(me)); },
  'GET /api/view': async (req, u, me) => Object.assign(E.view({ top: +(u.searchParams.get('top') || 0), reveal: me.id, revealAll: false, /* số điện thoại: chỉ người được giao khách mới thấy đủ, kể cả Chỉ huy cũng thấy số đã che */ feed: +(u.searchParams.get('feed') || 200) }), { me }),
  'POST /api/data/upload': async (req, u, me) => {
    const mode = u.searchParams.get('mode'); need(me, mode === 'orders' || mode === 'leads' ? 'sell' : 'data');
    const buf = await readBody(req), name = u.searchParams.get('name') || 'upload.xlsx';
    const r = mode === 'leads' ? readAny(buf, name, { isHead: row => !!H.extKeyMap(row.map(v => String(v == null ? '' : v))).phone, keep: () => true, what: 'cột số điện thoại (SĐT)' })
      : mode === 'orders' ? readAny(buf, name, { isHead: row => { const k = H.orderKeyMap(row.map(v => String(v == null ? '' : v))); return !!(k.cus && (k.orderId || k.regId)); }, keep: () => true, what: 'cột mã khách và mã đơn' })
      : readAny(buf, name);
    if (mode === 'orders') { need(me, 'sell'); return { sheet: r.sheet, result: await E.ingest(r.rows, 'orders', name, { kind: 'file' }) }; }
    if (mode === 'leads') { need(me, 'sell'); return { sheet: r.sheet, result: await E.ingest(r.rows, 'leads', name, { kind: 'file', channel: u.searchParams.get('ch') || '' }) }; }
    /* file lead mới (không có CUS_ID): luôn bổ sung, không thay tệp khách BTC */
    if (mode === 'append' || r.lead) return { sheet: r.sheet, result: await E.ingest(r.rows, 'customers', name, { kind: 'file' }) };
    return { sheet: r.sheet, summary: await E.loadRows(r.rows, name + ' · ' + r.sheet) };
  },
  'POST /api/data/synth': async (req, u, me) => { need(me, 'data'); const b = await json(req); const rows = H.synth(Math.min(50000, +b.n || 2000), +b.seed || 2026); return { summary: await E.loadRows(rows, 'Dữ liệu giả lập ' + rows.length) }; },
  'POST /api/wave': async (req, u, me) => { need(me, 'wave'); return E.makeWave(await json(req)); },
  'POST /api/content': async (req, u, me) => { need(me, 'content'); return E.genContent((await json(req)).wave); },
  'POST /api/approve': async (req, u, me) => { need(me, 'content'); const b = await json(req); return E.approve(b.tpl, b.text, H.acc(me)); },
  'POST /api/launch': async (req, u, me) => { need(me, 'launch'); const b = await json(req); return E.launch(b.wave, b.channel); },
  'POST /api/fbpost': async (req, u, me) => { need(me, 'launch'); return E.fbPost((await json(req)).tpl); },
  'POST /api/assign': async (req, u, me) => { need(me, 'launch'); return { n: await E.assign() }; },
  'POST /api/script': async (req, u, me) => { need(me, 'sell'); const b = await json(req); ownCustomer(me, b.id); return E.script(b.id); },
  'POST /api/lead/add': async (req, u, me) => { need(me, 'sell'); const b = await json(req); return E.ingest([b.row || {}], 'leads', 'Nhập tay · ' + H.acc(me), { kind: 'manual' }); },
  'POST /api/settings/spend': async (req, u, me) => { need(me, 'config'); const b = await json(req); const sp = {}; Object.keys(b.spend || {}).forEach(k => { if (H.CHANNELS[k]) sp[k] = Math.max(0, +b.spend[k] || 0); }); return E.settings({ adSpend: sp, _by: H.acc(me) }); },
  'POST /api/deep': async (req, u, me) => { need(me, 'data'); const b = await json(req); return E.deepAnalyze(Math.max(1, Math.min(200, +b.n || 20))); },
  'POST /api/personal': async (req, u, me) => { need(me, 'sell'); const b = await json(req); ownCustomer(me, b.id); return E.personal(b.id); },
  'POST /api/zalo-sent': async (req, u, me) => { need(me, 'sell'); const b = await json(req); ownCustomer(me, b.id); return E.zaloSent(b.id, me.id); },
  'POST /api/report': async (req, u, me) => { need(me, 'sell'); const b = await json(req); ownCustomer(me, b.id); return E.reportWrong(b.id, b.what, b.note, H.acc(me)); },
  'POST /api/sop/pages': async (req, u, me) => { need(me, 'config'); return E.sopPages(); },
  'POST /api/sop/scan': async (req, u, me) => { need(me, 'config'); return E.sopScan(H.acc(me)); },
  'POST /api/sop/chan': async (req, u, me) => { need(me, 'config'); const b = await json(req); return E.chanSet(String(b.key || ''), !!b.on); },
  'POST /api/camp/sync': async (req, u, me) => { need(me, 'launch'); return E.campSync(); },
  'POST /api/camp/pause': async (req, u, me) => { if (!me.perms.includes('launch') && !me.perms.includes('budget')) need(me, 'launch'); const b = await json(req); return E.campPause(!!b.pause, H.acc(me)); },
  'POST /api/fb/inbox': async (req, u, me) => { need(me, 'content'); return E.fbInbox(); },
  'POST /api/fb/reply': async (req, u, me) => { need(me, 'content'); const b = await json(req); return E.inboxReply(b.id); },
  'POST /api/fb/lead': async (req, u, me) => { need(me, 'content'); const b = await json(req); return E.inboxLead(b.id, H.acc(me)); },
  'POST /api/assist': async (req, u, me) => { need(me, 'sell'); const b = await json(req); ownCustomer(me, b.id); return E.assist(b.id, b.text); },
  'POST /api/outcome': async (req, u, me) => { need(me, 'sell'); const b = await json(req); ownCustomer(me, b.id); return E.outcome(b.id, b); },
  'POST /api/order': async (req, u, me) => { need(me, 'sell'); const b = await json(req); ownCustomer(me, b.id); return E.order(b.id, b); },
  'POST /api/sync': async () => E.sync(),
  'POST /api/data/source': async (req, u, me) => { need(me, 'data'); const b = await json(req); if (b.del) return E.delSource(b.del, H.acc(me)); if (b.run) return E.runSource(b.run); return E.saveSource(b, H.acc(me)); },
  'POST /api/data/ingest': async (req, u, me) => { const b = await json(req); need(me, b.purpose === 'orders' || b.purpose === 'leads' ? 'sell' : 'data'); return E.ingest(H.parseDelimited(b.text), b.purpose === 'orders' ? 'orders' : b.purpose === 'leads' ? 'leads' : 'customers', String(b.name || 'Nhập tay · ' + me.name).slice(0, 80), { kind: 'manual' }); },
  'POST /api/data/cus360': async (req, u, me) => { need(me, 'data'); return E.recheck360(); },
  'POST /api/order/paid': async (req, u, me) => { need(me, 'sell'); const b = await json(req); ownCustomer(me, b.id); return E.markPaid(b.id, b.order, b.paid, H.acc(me)); },
  'POST /api/dw': async (req, u, me) => { need(me, 'dw'); const b = await json(req); return E.setDw(b.id, b.on, H.acc(me)); },
  'POST /api/settings': async (req, u, me) => { const b = await json(req); need(me, settingsPerm(b)); b._by = H.acc(me); return E.settings(b); },
  'POST /api/credit/sync': async (req, u, me) => { need(me, 'budget'); const b = await json(req); return E.syncCredit(b, H.acc(me)); },
  'POST /api/kb': async (req, u, me) => { const b = await json(req); if (!b.test) need(me, 'content'); return E.kbSave(b, H.acc(me)); },
  'POST /api/credit/auto': async (req, u, me) => { need(me, 'budget'); const b = await json(req); if ('url' in b || 'on' in b) E.creditApiCfg(b, H.acc(me)); if ('on' in b && !b.on) return { ok: true, off: true }; return E.creditAuto({ rediscover: !!b.rediscover, force: true }); },
  'POST /api/data/clear': async (req, u, me) => { need(me, 'data'); const r = E.clearRows(H.acc(me)); r.files = wipeRowsFiles(); return r; },
  'POST /api/mail/test': async (req, u, me) => { need(me, 'config'); const b = await json(req); return E.mailTest(b.to, H.acc(me)); },
  'POST /api/mail/mode': async (req, u, me) => {
    need(me, 'config'); const b = await json(req);
    if (b.mail === 'live' && !(CFG.smtp.user && CFG.smtp.pass)) throw new Error('Chưa có SMTP_USER và SMTP_PASS (App Password) trong hub4/.env');
    CFG.mailMode = b.mail === 'live' ? 'live' : 'mock'; saveEnvKey('MAIL_MODE', CFG.mailMode);
    E.say('DW7', 'Email giao việc: ' + (CFG.mailMode === 'live' ? 'gửi thật từ ' + CFG.smtp.from : 'giả lập (không gửi)') + '.', { kind: 'info' });
    E.evidence('human', 'mail_mode', null, { mail: CFG.mailMode, by: me.name }); return adapter.mode;
  },
  'POST /api/mode': async (req, u, me) => { need(me, 'config'); const b = await json(req); if (b.llm) CFG.llmMode = b.llm === 'live' && CFG.key ? 'live' : 'mock'; if (b.biz) CFG.bizMode = b.biz === 'live' && CFG.key ? 'live' : 'mock'; if ((b.llm === 'live' || b.biz === 'live') && !CFG.key) throw new Error('Chưa có khóa API trong hub4/.env nên chưa bật được chế độ Thật'); saveEnvKey('LLM_MODE', CFG.llmMode); saveEnvKey('BIZ_MODE', CFG.bizMode); E.say('DW7', 'Chế độ kết nối: LLM ' + CFG.llmMode + ', Business API ' + CFG.bizMode + '.', { kind: 'info' }); E.evidence('human', 'mode', null, { llm: CFG.llmMode, biz: CFG.bizMode, by: me.name }); return adapter.mode; },
  'POST /api/reset': async (req, u, me) => { need(me, 'data'); const b = await json(req); if (b.confirm !== 'XOA') throw new Error('Cần xác nhận'); E.reset(); return { ok: true }; },
  'GET /api/evidence.jsonl': async (req, u, me) => { need(me, 'audit'); return { __raw: fs.existsSync(EV_F) ? fs.readFileSync(EV_F) : '', type: 'application/x-ndjson; charset=utf-8' }; }
};

const server = http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  if (CFG.pin && u.pathname.startsWith('/api/') && u.pathname !== '/api/health' && req.headers['x-pin'] !== CFG.pin && !whoami(req)) return send(res, 401, { error: 'Cần mã PIN truy cập', pin: true });
  if (req.method === 'GET' && u.pathname.startsWith('/assets_v4/')) {
    const root = path.join(DIR, '..', 'assets_v4'), f = path.normalize(path.join(root, decodeURIComponent(u.pathname.slice('/assets_v4/'.length))));
    if (!f.startsWith(root + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) return send(res, 404, 'Không có file', 'text/plain; charset=utf-8');
    res.writeHead(200, { 'Content-Type': /\.png$/i.test(f) ? 'image/png' : /\.js$/i.test(f) ? 'text/javascript; charset=utf-8' : 'image/jpeg', 'Cache-Control': 'public, max-age=86400', 'X-Content-Type-Options': 'nosniff' });
    return res.end(fs.readFileSync(f));
  }
  if (req.method === 'GET' && STATIC[u.pathname]) {
    const f = STATIC[u.pathname]; if (!fs.existsSync(f)) return send(res, 404, 'Chưa build index_4.html: chạy node hub4/build.js', 'text/plain; charset=utf-8');
    return send(res, 200, fs.readFileSync(f), 'text/html; charset=utf-8');
  }
  const key = req.method + ' ' + u.pathname, h = ROUTES[key];
  if (!h) return send(res, 404, { error: 'Không có đường dẫn' });
  const me = whoami(req);
  if (!me && !PUBLIC[key]) return send(res, 401, { error: 'Phiên đăng nhập đã hết, vui lòng đăng nhập lại', login: true });
  try { const out = await h(req, u, me, res); if (out && out.__raw != null) return send(res, 200, out.__raw, out.type); send(res, 200, out == null ? {} : out); }
  catch (e) { send(res, e.code === 401 ? 401 : e.code === 403 ? 403 : 400, { error: e.message, login: e.code === 401 }); }
});

setInterval(() => { if (!E.S) return; E.dueSources().forEach(x => E.runSource(x.id).catch(() => {})); }, 60000);
/* Tự động hóa toàn trình: DW6 giao bù lô, DW5 soạn sẵn kịch bản, DW8 đồng bộ BTC, DW2 mở đợt mới */
/* DW7 đồng bộ credit thật với cổng BTC mỗi 2 phút (và 15 giây sau khi khởi động) */
setTimeout(() => { if (E.S) E.creditAuto().catch(e => console.log('credit: ' + e.message)); }, 15000);
setInterval(() => { if (E.S) E.creditAuto().catch(e => console.log('credit: ' + e.message)); }, 120000);
setInterval(() => { if (!E.S || !E.S.cfg.autoFlow) return; E.autoTick().catch(e => console.log('autoTick: ' + e.message)); }, 60000);
server.on('error', e => {
  if (e.code === 'EADDRINUSE') console.log('\n*** Cổng ' + CFG.port + ' đang bị chiếm: một cửa sổ Thăng Long Hub khác (có thể là BẢN CŨ) vẫn đang chạy.\n*** Đóng mọi cửa sổ đen khác, đóng tab Hub trên trình duyệt, rồi bấm đúp start-windows lại.\n');
  else console.log('Lỗi khởi động server: ' + e.message);
  process.exit(1);
});
E.init().then(() => {
  server.listen(CFG.port, CFG.host, () => {
    console.log('Thăng Long Hub v4 · http://' + (CFG.host === '0.0.0.0' ? 'localhost' : CFG.host) + ':' + CFG.port);
    console.log('LLM: ' + CFG.llmMode + ' · Business API: ' + CFG.bizMode + ' · Khóa API: ' + (CFG.key ? 'đã cấu hình' : 'CHƯA có (chạy giả lập)'));
    console.log('Đăng nhập bằng email công ty. Mật khẩu ban đầu do Chỉ huy cấp; đổi ở menu tài khoản.');
    console.log('Dữ liệu: ' + (E.rows.length ? E.rows.length + ' khách' : 'chưa nạp') + ' · Thời gian thi: ' + (E.inContest() ? 'ĐANG TÍNH CREDIT' : 'ngoài giờ thi (gọi thử)'));
  });
});
