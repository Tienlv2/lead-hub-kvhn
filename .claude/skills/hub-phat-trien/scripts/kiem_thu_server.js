#!/usr/bin/env node
/* Kiểm thử server Thăng Long Hub v4 trên BẢN SAO, dữ liệu giả lập, LLM và API nghiệp vụ giả lập.
   Không đụng hub4/data, hub4/.env hay ThangLongHub-data thật.
   Cách chạy (từ gốc repo):  node .claude/skills/hub-phat-trien/scripts/kiem_thu_server.js
   Thử: health, đăng nhập Chỉ huy (u1) và Sale (u2), phân quyền 403, tạo dữ liệu giả, tạo đợt, DW3 soạn mẫu, duyệt, giao khách, DW5 kịch bản. */
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), { spawn } = require('child_process');
const ROOT = path.resolve(__dirname, '../../../..'), SRC = path.join(ROOT, 'hub4');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'tlh-kt-')), APP = path.join(TMP, 'hub4'), DATA = path.join(TMP, 'data');
const PORT = 8790 + Math.floor(Math.random() * 100), BASE = 'http://127.0.0.1:' + PORT, PW = 'KiemThu2026';
const sleep = ms => new Promise(r => setTimeout(r, ms));
fs.cpSync(SRC, APP, { recursive: true, filter: s => !/[\\/](data|\.env)$/.test(s) });
fs.cpSync(path.join(ROOT, 'assets_v4'), path.join(TMP, 'assets_v4'), { recursive: true });
if (fs.existsSync(path.join(ROOT, 'index_4.html'))) fs.copyFileSync(path.join(ROOT, 'index_4.html'), path.join(TMP, 'index_4.html'));
let srv;
function start() {
  srv = spawn(process.execPath, ['server.js'], { cwd: APP, env: Object.assign({}, process.env, { LLM_MODE: 'mock', BIZ_MODE: 'mock', MAIL_MODE: 'mock', PORT: String(PORT), HOST: '127.0.0.1', DATA_DIR: DATA, ACCESS_PIN: '', BTC_API_KEY: '' }), stdio: ['ignore', 'pipe', 'pipe'] });
  srv.stderr.on('data', d => process.stderr.write('[server] ' + d));
}
async function up() { for (let i = 0; i < 60; i++) { try { const r = await fetch(BASE + '/api/health'); if (r.ok) return r.json(); } catch (e) {} await sleep(250); } throw new Error('Server không lên'); }
async function stop() { if (srv) { srv.kill(); await new Promise(r => srv.once('exit', r)); srv = null; } }
const H = require(path.join(APP, 'lib', 'core.js'));
let ok = 0, bad = 0;
const check = (name, cond, info) => { if (cond) { ok++; console.log('✓ ' + name); } else { bad++; console.log('✗ ' + name + (info ? ': ' + JSON.stringify(info).slice(0, 300) : '')); } };
async function api(ck, p, body) {
  const r = await fetch(BASE + p, { method: body === undefined ? 'GET' : 'POST', headers: { 'Content-Type': 'application/json', Cookie: ck || '' }, body: body === undefined ? undefined : JSON.stringify(body) });
  let j = null; try { j = await r.json(); } catch (e) {} return { s: r.status, j, ck: (r.headers.get('set-cookie') || '').split(';')[0] };
}
(async () => {
  try {
    start(); await up();                                   // lần đầu: 1 lượt đăng nhập sai để server ghi state.json
    await api('', '/api/login', { email: 'khoi-tao@kiem.thu', password: 'x' });
    for (let i = 0; i < 40 && !fs.existsSync(path.join(DATA, 'state.json')); i++) await sleep(250);
    await sleep(800); await stop();
    const sf = path.join(DATA, 'state.json'), S = JSON.parse(fs.readFileSync(sf, 'utf8'));
    S.auth = S.auth || {}; const salt = 'kiem-thu-salt', iter = 1000, hash = H.pbkdf2Hex(PW, salt, iter);
    S.cfg.roster.forEach(u => { S.auth[u.id] = { salt, iter, hash }; });
    S.cfg.contestStart = new Date(Date.now() - 864e5).toISOString(); S.cfg.contestEnd = new Date(Date.now() + 864e5).toISOString();
    fs.writeFileSync(sf, JSON.stringify(S));
    start(); const h = await up(); check('GET /api/health', h && h.ok, h);
    const em = id => S.cfg.roster.find(u => u.id === id).email;
    const L1 = await api('', '/api/login', { email: em('u1'), password: PW }); check('Đăng nhập Chỉ huy (u1)', L1.s === 200 && L1.ck, L1);
    const L2 = await api('', '/api/login', { email: em('u2'), password: PW }); check('Đăng nhập Sale (u2)', L2.s === 200 && L2.ck, L2);
    const bogus = await api('', '/api/login', { email: em('u2'), password: 'sai12345' }); check('Sai mật khẩu bị từ chối', bogus.s >= 400);
    const noAuth = await api('', '/api/view'); check('Chưa đăng nhập bị chặn', noAuth.s === 401, noAuth.s);
    const c1 = L1.ck, c2 = L2.ck;
    const p403 = await api(c2, '/api/dw', { id: 'DW3', on: false }); check('Sale không được tắt DW (403)', p403.s === 403, p403);
    const syn = await api(c1, '/api/data/synth', { n: 600, seed: 7 }); check('Tạo 600 khách giả lập', syn.s === 200, syn);
    const wv = await api(c1, '/api/wave', {}); check('DW2 tạo đợt', wv.s === 200, wv);
    let v = (await api(c1, '/api/view')).j || {};
    const wave = wv.j && (wv.j.id || (wv.j.wave && wv.j.wave.id)) || (v.waves && v.waves.length && v.waves[v.waves.length - 1].id);
    const ct = await api(c1, '/api/content', { wave }); check('DW3 soạn mẫu tin (LLM giả lập)', ct.s === 200, ct);
    v = (await api(c1, '/api/view')).j || {};
    const tpls = (v.templates || v.tpls || []).filter(t => !t.approved);
    let ap = 0; for (const t of tpls) { const r = await api(c1, '/api/approve', { tpl: t.id, text: t.text }); if (r.s === 200) ap++; }
    check('Duyệt mẫu tin (' + ap + '/' + tpls.length + ')', !tpls.length || ap > 0);
    const as = await api(c1, '/api/assign', {}); check('DW6 giao khách cho sale', as.s === 200, as);
    const v2 = (await api(c2, '/api/view')).j || {};
    const mine = (Array.isArray(v2.cus) ? v2.cus : Object.values(v2.cus || {})).filter(c => c && c.sale === 'u2'); const cid = mine[0] && (mine[0].id || mine[0].cus);
    if (cid) { const sc = await api(c2, '/api/script', { id: cid }); check('DW5 soạn kịch bản cho khách được giao', sc.s === 200, sc); }
    else console.log('· Không đọc được danh sách khách của sale trong /api/view (bỏ qua bước kịch bản)');
    const ev = path.join(DATA, 'evidence.jsonl'); check('Có ghi minh chứng evidence.jsonl', fs.existsSync(ev) && fs.statSync(ev).size > 0);
  } catch (e) { bad++; console.log('✗ Lỗi: ' + e.message); }
  await stop(); fs.rmSync(TMP, { recursive: true, force: true });
  console.log(`\n${ok} đạt, ${bad} lỗi.`); process.exit(bad ? 1 : 0);
})();
