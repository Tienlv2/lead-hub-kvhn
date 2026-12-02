/* Thăng Long Hub v4 · giao diện Phòng điều hành Digital Worker */
(function () {
  'use strict';
  var H = window.HubCore, Engine = window.HubEngine, Mock = window.HubMock;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fmt(n) { return Number(n || 0).toLocaleString('vi-VN'); }
  function vnd(n) { n = Number(n || 0); return n >= 1e9 ? (n / 1e9).toFixed(2).replace('.', ',') + ' tỷ' : n >= 1e6 ? (n / 1e6).toFixed(1).replace('.', ',') + ' tr' : fmt(Math.round(n)) + ' đ'; }
  function usd(n, d) { return '$' + Number(n || 0).toFixed(d == null ? 2 : d); }
  function pct(x, d) { return (Number(x || 0) * 100).toFixed(d || 0).replace('.', ',') + '%'; }
  function hhmm(t) { var d = new Date(t); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function dmy(t) { var d = new Date(t); return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2); }
  /* dd/mm/yyyy hh:mm:ss theo giờ máy */
  function dmyhms(t) { var d = new Date(t), p = function (n) { return ('0' + n).slice(-2); }; return p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds()); }
  function ENV_URL(ca) { return ca && ca.url && !/^\(/.test(ca.url) ? ca.url : ''; }
  function chip(t, tone) { return '<span class="chip ' + (tone || '') + '">' + esc(t) + '</span>'; }
  var PTONE = { FPT_PLAY: 'blue', CAMERA: 'green', WIFI7: 'orange', GIU_CHAN: 'violet', INTERNET: 'info' };
  function pchip(k) { return k ? chip(H.PRODUCTS[k].short, PTONE[k]) : ''; }
  var ICON = {
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M8 7h7M8 11h7"/>',
    plug: '<path d="M9 3v5M15 3v5M7 8h10v3a5 5 0 0 1-10 0z"/><path d="M12 16v5"/>',
    home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>', room: '<rect x="3" y="4" width="18" height="14" rx="3"/><path d="M8 21h8M8 9h.01M12 9h.01M16 9h.01M8 13h8"/>',
    data: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>', camp: '<path d="M3 11l15-6v14L3 13z"/><path d="M7 13v5a2 2 0 0 0 4 0v-4"/>',
    call: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>', credit: '<circle cx="12" cy="12" r="9"/><path d="M15 9.5c-.5-1-1.6-1.5-3-1.5-1.7 0-3 .8-3 2s1.3 1.7 3 2 3 .8 3 2-1.3 2-3 2c-1.4 0-2.5-.5-3-1.5M12 6v2M12 16v2"/>',
    board: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>', shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    scale: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    arch: '<rect x="3" y="3" width="18" height="5" rx="1.5"/><rect x="3" y="11" width="8" height="10" rx="1.5"/><rect x="14" y="11" width="7" height="4" rx="1.5"/><rect x="14" y="17" width="7" height="4" rx="1.5"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>', org: '<rect x="9" y="2" width="6" height="5" rx="1"/><rect x="2" y="17" width="6" height="5" rx="1"/><rect x="16" y="17" width="6" height="5" rx="1"/><path d="M12 7v5M5 17v-3h14v3"/>',
    flow: '<rect x="2" y="4" width="5" height="16" rx="1.5"/><rect x="9.5" y="4" width="5" height="11" rx="1.5"/><rect x="17" y="4" width="5" height="7" rx="1.5"/>',
    admin: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><circle cx="12" cy="11" r="2.5"/><path d="M8.5 16.5a4 4 0 0 1 7 0"/>'
  };
  function ic(k) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICON[k] + '</svg>'; }
  /* nhận diện chặng 2: AI Agent 8 màu, logo, ảnh đội */
  var ASSET = 'assets_v4/';
  var AG = {
    DW1: { c: '#3B82F6', c2: '#93C5FD', ic: 'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3', say: 'Em làm sạch tệp, lấy số đúng khách đã chọn' },
    DW2: { c: '#16A34A', c2: '#4ADE80', ic: 'M2 20h.01M7 20v-4M12 20v-8M17 20V8M22 20V4', say: 'Em chấm điểm 4 nghiệp vụ cho từng khách' },
    DW3: { c: '#EA580C', c2: '#FDBA74', ic: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z', say: 'Em soạn tin theo từng phân khúc' },
    DW4: { c: '#DB2777', c2: '#F9A8D4', ic: 'M3 11l15-6v14L3 13zM7 13v5a2 2 0 0 0 4 0v-4', say: 'Em gửi Zalo, đăng Fanpage đúng khung giờ' },
    DW5: { c: '#E11D48', c2: '#FDA4AF', ic: 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z', say: 'Em soạn kịch bản, gợi ý sale khi khách hỏi' },
    DW6: { c: '#CA8A04', c2: '#FDE047', ic: 'M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20M16.2 7.8l-2.1 6.3-6.3 2.1 2.1-6.3z', say: 'Em giao khách cho sale, gửi số lên BTC' },
    DW7: { c: '#7C3AED', c2: '#C4B5FD', ic: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z', say: 'Em chặn vi phạm, giữ trần ngân sách' },
    DW8: { c: '#0891B2', c2: '#67E8F9', ic: 'M3 3v18h18M7 16v-4M12 16V8M17 16v-6', say: 'Em tổng hợp phễu, bảng điểm, minh chứng' }
  };
  var AGN = 0;
  function agSvg(id, sz) {
    var g = AG[id] || AG.DW8, k = 'agr' + (++AGN);
    return '<svg class="bot" width="' + sz + '" height="' + sz + '" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="' + k + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + g.c2 + '"/><stop offset="1" stop-color="' + g.c + '"/></linearGradient></defs><line x1="32" y1="6" x2="32" y2="13" stroke="' + g.c + '" stroke-width="3" stroke-linecap="round"/><circle class="bot-ant" cx="32" cy="6" r="4" fill="' + g.c2 + '"/><rect x="5" y="25" width="6" height="12" rx="3" fill="' + g.c + '"/><rect x="53" y="25" width="6" height="12" rx="3" fill="' + g.c + '"/><rect x="10" y="13" width="44" height="36" rx="13" fill="url(#' + k + ')"/><rect x="16" y="21" width="32" height="17" rx="8.5" fill="#0B1530"/><circle class="bot-eye" cx="25" cy="29.5" r="3.6" fill="#7DF9FF"/><circle class="bot-eye" cx="39" cy="29.5" r="3.6" fill="#7DF9FF"/><rect x="26" y="42" width="12" height="3" rx="1.5" fill="#fff" opacity=".85"/><circle cx="50" cy="50" r="11" fill="#0B1530" stroke="' + g.c2 + '" stroke-width="2"/><g transform="translate(43 43) scale(.58)" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="' + g.ic + '"/></g></svg>';
  }
  function logoSvg() {
    return '<svg viewBox="0 0 48 48" role="img" aria-label="Thăng Long Hub"><rect width="48" height="48" rx="12" fill="#fff"/><path d="M24 7a17 17 0 0 1 14.7 8.5" stroke="#0A66B2" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M40.4 21.5A17 17 0 0 1 30 39.8" stroke="#F37021" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M24.5 41A17 17 0 0 1 8 27" stroke="#3FA34D" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M8.6 20A17 17 0 0 1 17 9" stroke="#0A66B2" stroke-width="6" fill="none" stroke-linecap="round" opacity=".35"/><circle cx="24" cy="24" r="6" fill="#F37021"/><path d="M24 18v-5M29.2 27l4.3 2.5M18.8 27l-4.3 2.5" stroke="#0B2747" stroke-width="2.4" stroke-linecap="round"/></svg>';
  }
  function initials(n) { var p = String(n || '?').trim().split(/\s+/); return (p.length > 1 ? p[p.length - 2].charAt(0) + p[p.length - 1].charAt(0) : p[0].charAt(0)).toUpperCase(); }
  function photo(u, sz) {
    if (u && u.photo) return '<img class="ph" src="' + ASSET + 'team/' + esc(u.photo) + '.jpg" alt="" width="' + sz + '" height="' + sz + '" loading="lazy">';
    return '<span class="ph ini" style="width:' + sz + 'px;height:' + sz + 'px;font-size:' + Math.round(sz * 0.38) + 'px">' + esc(initials(u ? u.name : '?')) + '</span>';
  }
  function actor(V) { var r = V.cfg.roster, id = UI.me && UI.me.id; return r.filter(function (u) { return u.id === id; })[0] || UI.me || r[0]; }
  var VIEWPERM = { 'nguon-du-lieu': ['data', 'config', 'sell'], 'du-lieu': ['wave', 'data'], 'chien-dich': ['content', 'launch'], 'ban-chot': ['sell'], credit: ['budget', 'audit'], 'quan-tri': ['users', 'dw', 'config', 'audit'], 'cai-dat': ['config', 'budget'] };
  function canView(V, v) { var p = VIEWPERM[v]; return !p || !V || p.some(function (x) { return can(V, x); }); }
  function homeView(V) { var r = actor(V).role; return r === 'sale' || r === 'tech' ? 'ban-chot' : r === 'cs' ? 'chien-dich' : 'tong-quan'; }
  function can(V, p) { var u = actor(V); if (u && u.role === 'lead') return true; return !!(u && ((V.cfg.perms && V.cfg.perms[u.role] && V.cfg.perms[u.role].indexOf(p) > -1) || (u.extra && u.extra.indexOf(p) > -1))); }
  var ACTPERM = { soppages: 'config', sopscan: 'config', sopchan: 'config', zcap: 'config', campsync: 'launch', fbinbox: 'content', ibreply: 'content', iblead: 'content', c360: 'data', srcrun: 'data', srcdel: 'data', srcsave: 'data', paid: 'sell', synth: 'data', upload: 'data', reset: 'data', wave: 'wave', content: 'content', approve: 'content', launch: 'launch', fbpost: 'launch', script: 'sell', assist: 'sell', report: 'sell', outcome: 'sell', order: 'sell', reveal: 'sell', budget: 'budget', kill: 'budget', savecfg: 'config', mode: 'config', mailmode: 'config', mailtest: 'config', roster: 'users', perms: 'users', extras: 'users', dwtoggle: 'dw', kbsave: 'content', kbtog: 'content', kbdel: 'content', kbedit: 'content' };
  function byRole(V, role) { return V.cfg.roster.filter(function (u) { return u.role === role; })[0]; }
  function lastMsg(V, ids) { for (var i = V.feed.length - 1; i >= 0; i--) if (ids.indexOf(V.feed[i].dw) > -1) return V.feed[i]; return null; }
  function short(t, n) { t = String(t || ''); return t.length > n ? t.slice(0, n - 1) + '…' : t; }
  var STRIP = { 'can-nguoi': ['DW7', 'DW8'], 'kien-truc': ['DW7', 'DW8'], 'nguon-du-lieu': ['DW1', 'DW6'], pipeline: ['DW6', 'DW8'], 'quan-tri': ['DW7', 'DW8'], 'du-lieu': ['DW1', 'DW2'], 'chien-dich': ['DW3', 'DW4', 'DW7'], 'ban-chot': ['DW5', 'DW6'], credit: ['DW7'], 'bang-diem': ['DW8'], 'tuan-thu': ['DW7', 'DW8'], 'hieu-qua': ['DW8'], 'cai-dat': ['DW7'] };
  function aiStrip(V) {
    var ids = STRIP[UI.view]; if (!ids) return '';
    var m = lastMsg(V, ids), txt = m ? m.dw + ': ' + m.text : ids[0] + ': ' + AG[ids[0]].say;
    return '<div class="aistrip"><span class="bots">' + ids.map(function (d) { return agSvg(d, 30); }).join('') + '</span><span class="tx">✨ ' + esc(short(txt, 190)) + '</span><button class="lnk" data-go="phong-dw">Phòng DW →</button></div>';
  }
  var NAV = [
    ['g', 'Điều hành'], ['tong-quan', 'Trung tâm điều hành', 'home'], ['phong-dw', 'Phòng Digital Worker', 'room'], ['can-nguoi', 'Việc cần người xử lý', 'shield'], ['kien-truc', 'Kiến trúc và luồng dữ liệu', 'arch'],
    ['g', 'Quy trình bán'], ['nguon-du-lieu', 'Nguồn dữ liệu và đấu nối', 'plug'], ['du-lieu', 'Dữ liệu và phân tích', 'data'], ['chien-dich', 'Nội dung và chiến dịch', 'camp'], ['kho-tri-thuc', 'Kho tri thức', 'book'], ['ban-chot', 'Bàn chốt đơn', 'call'], ['pipeline', 'Pipeline toàn trình', 'flow'],
    ['g', 'Kiểm soát'], ['credit', 'Credit và ngân sách', 'credit'], ['bang-diem', 'Bảng điểm BTC', 'board'], ['tuan-thu', 'Tuân thủ và minh chứng', 'shield'],
    ['g', 'Lãnh đạo và quản trị'], ['hieu-qua', 'Hiệu quả và nhân rộng', 'scale'], ['to-chuc', 'Sơ đồ tổ chức', 'org'], ['quan-tri', 'Quản trị hệ thống', 'admin'], ['cai-dat', 'Cài đặt vận hành', 'gear']
  ];
  var TABS = ['tong-quan', 'phong-dw', 'chien-dich', 'ban-chot', 'pipeline'];
  var TITLE = {}; NAV.forEach(function (n) { if (n[0] !== 'g') TITLE[n[0]] = n[1]; });

  /* ---------- kết nối: server thật hoặc demo trong trình duyệt ---------- */
  var API = { server: false, E: null, pin: '' };
  var LS = 'tlh4_demo_v1';
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  async function webHash(pw, salt, iter) {
    try {
      if (window.crypto && crypto.subtle && window.TextEncoder) {
        var enc = new TextEncoder(), key = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
        var bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode(salt), iterations: iter, hash: 'SHA-256' }, key, 256);
        return Array.prototype.map.call(new Uint8Array(bits), function (x) { return (x < 16 ? '0' : '') + x.toString(16); }).join('');
      }
    } catch (e) {}
    return H.pbkdf2Hex(pw, salt, iter);
  }
  function hdr(extra) { return Object.assign({ 'Content-Type': 'application/json', 'x-pin': API.pin || '' }, extra || {}); }
  async function whoAmI() {
    if (API.server) { var r = await fetch('api/me', { cache: 'no-store', headers: hdr() }); if (!r.ok) return null; var j = await r.json(); return j.user || null; }
    var id = null; try { id = sessionStorage.getItem('tlh4_uid'); } catch (e) {}
    var u = id && API.E.S.cfg.roster.filter(function (x) { return x.id === id; })[0]; return u ? API.E.publicUser(u) : null;
  }
  async function connect() {
    if (location.protocol !== 'file:') {
      try { var r = await fetch('api/health', { cache: 'no-store' }); if (r.ok) { var j = await r.json(); if (j && j.ok) { API.server = true; API.health = j; return; } } } catch (e) {}
    }
    var ad = Mock.create({ mode: 'demo', delay: 260 });
    ad.load = async function () { try { return JSON.parse(lsGet(LS) || 'null'); } catch (e) { return null; } };
    ad.save = function (S) { clearTimeout(ad._t); ad._t = setTimeout(function () { lsSet(LS, JSON.stringify(S)); }, 200); };
    ad.loadRows = async function () { return H.synth(+(lsGet(LS + '_n') || 5000), 2026); };
    ad.hash = webHash;
    API.E = new Engine(ad); await API.E.init();
    var now = Date.now(), c = API.E.S.cfg;
    if (!(now >= Date.parse(c.contestStart) && now < Date.parse(c.contestEnd))) { c.contestStart = new Date(now - 864e5).toISOString(); c.contestEnd = new Date(now + 3 * 864e5).toISOString(); c.demoWindow = true; }
    if (!API.E.S.src) await API.E.loadRows(API.E.rows, 'Dữ liệu giả lập 5.000 khách (demo)');
  }
  async function call(name, body) {
    if (API.server) {
      var r = await fetch('api/' + name, { method: 'POST', headers: hdr(), body: JSON.stringify(body || {}) });
      var j = await r.json().catch(function () { return {}; });
      if (r.status === 401 && j.login) { UI.me = null; showLogin(j.error); }
      if (!r.ok) throw new Error(j.error || ('Lỗi ' + r.status)); return j;
    }
    var E = API.E, b = body || {};
    switch (name) {
      case 'wave': return E.makeWave(b); case 'content': return E.genContent(b.wave); case 'approve': return E.approve(b.tpl, b.text, b.by);
      case 'launch': return E.launch(b.wave, b.channel); case 'fbpost': return E.fbPost(b.tpl); case 'assign': return E.assign();
      case 'lead/add': return E.ingest([b.row || {}], 'leads', 'Nhập tay · ' + H.acc(UI.me), { kind: 'manual' }); case 'settings/spend': return E.settings({ adSpend: b.spend });
      case 'deep': return E.deepAnalyze(Math.max(1, Math.min(200, +b.n || 20)));
      case 'personal': return E.personal(b.id); case 'zalo-sent': return E.zaloSent(b.id, UI.me.id);
      case 'script': return E.script(b.id); case 'assist': return E.assist(b.id, b.text); case 'outcome': return E.outcome(b.id, b); case 'report': return E.reportWrong(b.id, b.what, b.note, H.acc(UI.me)); case 'sop/pages': return E.sopPages(); case 'sop/scan': return E.sopScan(H.acc(UI.me)); case 'sop/chan': return E.chanSet(b.key, b.on); case 'camp/sync': return E.campSync(); case 'camp/pause': return E.campPause(b.pause, H.acc(UI.me)); case 'fb/inbox': return E.fbInbox(); case 'fb/reply': return E.inboxReply(b.id); case 'fb/lead': return E.inboxLead(b.id, H.acc(UI.me));
      case 'order': return E.order(b.id, b); case 'dw': return E.setDw(b.id, b.on, b.by); case 'sync': return E.sync(); case 'settings': return E.settings(b);
      case 'data/synth': lsSet(LS + '_n', b.n); return E.loadRows(H.synth(+b.n, +b.seed || 2026), 'Dữ liệu giả lập ' + fmt(b.n) + ' khách (demo)');
      case 'reset': E.reset(); lsSet(LS, ''); await E.loadRows(E.rows, 'Dữ liệu giả lập (demo)'); return {};
      case 'mode': throw new Error('Chế độ demo không kết nối API thật');
      case 'mail/mode': throw new Error('Bản trình diễn chỉ gửi email giả lập');
      case 'mail/test': return E.mailTest(b.to, H.acc(UI.me));
      case 'password': return E.setPassword(UI.me.id, b.old, b.new);
      case 'admin/reset-password': return E.resetPassword(b.uid, H.acc(UI.me));
      case 'data/source': return b.del ? E.delSource(b.del, H.acc(UI.me)) : b.run ? E.runSource(b.run) : E.saveSource(b, H.acc(UI.me));
      case 'data/ingest': return E.ingest(H.parseDelimited(b.text), b.purpose === 'orders' ? 'orders' : b.purpose === 'leads' ? 'leads' : 'customers', b.name || 'Nhập tay · ' + H.acc(UI.me), { kind: 'manual' });
      case 'data/cus360': return E.recheck360();
      case 'credit/auto': if ('url' in b || 'on' in b) E.creditApiCfg(b, H.acc(UI.me)); if ('on' in b && !b.on) return { ok: true, off: true }; return E.creditAuto({ rediscover: !!b.rediscover, force: true });
      case 'data/clear': return E.clearRows(H.acc(UI.me));
      case 'kb': return E.kbSave(b, H.acc(UI.me));
      case 'order/paid': return E.markPaid(b.id, b.order, b.paid, H.acc(UI.me));
    }
    throw new Error('Không hỗ trợ ' + name);
  }
  async function getView() {
    var q = { top: UI.view === 'du-lieu' ? 60 : 0, reveal: UI.me ? UI.me.id : null, revealAll: !!(UI.me && UI.me.role === 'lead'), feed: 250 };
    if (API.server) {
      var r = await fetch('api/view?top=' + q.top + '&feed=' + q.feed, { cache: 'no-store', headers: hdr() });
      if (r.status === 401) { var j = await r.json().catch(function () { return {}; }); UI.me = null; showLogin(j.error); throw new Error(j.error || 'Cần đăng nhập'); }
      return r.json();
    }
    return API.E.view(q);
  }

  /* ---------- trạng thái giao diện ---------- */
  var UI = { view: 'tong-quan', V: null, sale: null, cur: null, reveal: false, busy: {}, assist: {}, dwFilter: '', waveSel: null };
  function setView(v) { if (!TITLE[v]) v = 'tong-quan'; if (UI.V && !canView(UI.V, v)) { toast('Tài khoản của bạn không có quyền mở trang này', true); v = homeView(UI.V); } UI.view = v; try { history.replaceState(null, '', '#' + v); } catch (e) { location.hash = v; } document.body.classList.remove('menu'); refresh(true); var m = $('#main'); if (m) { m.focus({ preventScroll: true }); window.scrollTo(0, 0); } }
  function toast(msg, bad) { var t = $('#toast'); t.textContent = msg; t.className = 'toast' + (bad ? ' bad' : ''); t.hidden = false; clearTimeout(t._t); t._t = setTimeout(function () { t.hidden = true; }, 3800); }
  async function act(key, fn, okMsg) {
    if (UI.busy[key]) return; UI.busy[key] = true;
    /* gọi fn TRƯỚC khi vẽ lại: fn đọc giá trị form ngay lúc gọi, vẽ lại trước sẽ đặt form về giá trị cũ */
    var pr; try { pr = Promise.resolve(fn()); } catch (e0) { pr = Promise.reject(e0); }
    render();
    try { var r = await pr; if (okMsg) toast(typeof okMsg === 'function' ? okMsg(r) : okMsg); return r; }
    catch (e) { toast(e.message || String(e), true); }
    finally { UI.busy[key] = false; await refresh(true); }
  }
  function bb(key, label, cls, attrs) { return '<button class="btn ' + (cls || '') + (UI.busy[key] ? ' busy' : '') + '" ' + (UI.busy[key] ? 'disabled ' : '') + (attrs || '') + '>' + label + '</button>'; }

  /* ---------- khung ---------- */
  function shell() {
    var V0 = UI.V, items = NAV.filter(function (n) { return n[0] === 'g' || canView(V0, n[0]); }).filter(function (n, i, a) { return n[0] !== 'g' || (a[i + 1] && a[i + 1][0] !== 'g'); });
    var nav = items.map(function (n) {
      if (n[0] === 'g') return '<div class="grp">' + n[1] + '</div>';
      return '<button data-go="' + n[0] + '"' + (UI.view === n[0] ? ' aria-current="page"' : '') + '>' + ic(n[2]) + '<span>' + n[1] + '</span>' + navCount(n[0]) + '</button>';
    }).join('');
    $('#rail').innerHTML = '<div class="brand"><span class="logo">' + logoSvg() + '</span><div><b>Thăng Long Hub</b><span>v4 · Online KVHN</span></div></div><button class="poster" data-go="tong-quan" aria-label="Đội AI Hà Nội, Hào khí Thăng Long"><img src="' + ASSET + 'doi-hn-s.jpg" alt="" width="440" height="248"></button><nav class="nav" aria-label="Điều hướng chính">' + nav + '</nav>' +
      '<div class="rail-foot">Đội Hà Nội · Chung kết AI Thực chiến 2026<br><a href="index_3.2.html">Mở Hub 3.2 (lead mới, chặng 2)</a></div>';
    $('#tabbar').innerHTML = TABS.filter(function (k) { return canView(V0, k); }).map(function (k) { var n = NAV.filter(function (x) { return x[0] === k; })[0]; return '<button data-go="' + k + '"' + (UI.view === k ? ' aria-current="page"' : '') + '>' + ic(n[2]) + '<span>' + shortName(k) + '</span></button>'; }).join('');
  }
  function shortName(k) { return { 'tong-quan': 'Tổng quan', 'phong-dw': 'Phòng DW', 'chien-dich': 'Chiến dịch', 'ban-chot': 'Chốt đơn', credit: 'Credit', pipeline: 'Pipeline' }[k]; }
  function navCount(k) {
    var V = UI.V; if (!V) return '';
    if (k === 'chien-dich') { var n = V.tpls.filter(function (t) { return t.status === 'cho_duyet'; }).length; return n ? '<span class="cnt">' + n + '</span>' : ''; }
    if (k === 'can-nguoi') { var nn = needGroups(V).reduce(function (a, g) { return a + g.items.length; }, 0); return nn ? '<span class="cnt">' + nn + '</span>' : ''; }
    if (k === 'ban-chot') { var m = V.cus.filter(function (c) { return c.sale && !V.outcomes[c.status]; }).length; return m ? '<span class="cnt">' + m + '</span>' : ''; }
    return '';
  }
  function topbar() {
    var V = UI.V, b = V.budget, mode = V.mode || {};
    var phase = V.inContest ? (V.cfg.demoWindow ? chip('Demo: tính như giờ thi', 'info') : chip('Đang thi: tính credit', 'orange')) : chip('Ngoài giờ thi: gọi thử', 'gray');
    var conn = API.server ? chip('LLM ' + (mode.llm === 'live' ? 'thật' : 'giả lập'), mode.llm === 'live' ? 'ok' : 'warn') + ' ' + chip('API nghiệp vụ ' + (mode.biz === 'live' ? 'thật' : 'giả lập'), mode.biz === 'live' ? 'ok' : 'warn') : chip('Chế độ trình diễn', 'info');
    $('#top').innerHTML = '<button class="mbtn" data-act="menu" aria-label="Mở menu">' + ic('menu') + '</button><h1>' + esc(TITLE[UI.view]) + '</h1><button class="aipill hide-sm" data-go="phong-dw"><span class="live"></span>8 Digital Worker đang trực · ' + fmt(todayWork(V)) + ' việc hôm nay</button><span class="sp"></span>' +
      '<span class="hide-sm">' + phase + '</span> <span class="hide-sm">' + conn + '</span> ' + chip('Credit ' + usd(b.spent) + ' / ' + usd(b.budget, 0), b.hard ? 'bad' : b.soft ? 'warn' : 'gray') +
      (b.kill ? ' ' + chip('LLM đang DỪNG', 'bad') : '') + ' <a class="btn sm tr-btn" href="hanh_trinh_4.html" target="_blank" rel="noopener" title="Hành trình 1 khách qua 8 AI Agent và con người">🎬<span class="hide-sm"> Hành trình</span></a> <button class="btn sm tr-btn" data-act="tour" title="Xem hướng dẫn sử dụng">🧭<span class="hide-sm"> Hướng dẫn</span></button> <span class="umwrap"><button class="whoami" data-act="umenu" aria-haspopup="true" aria-expanded="' + !!UI.umenu + '" title="Tài khoản">' + photo(actor(V), 26) + '<span class="hide-sm" title="' + esc(actor(V).name) + '">' + esc(H.acc(actor(V))) + '</span></button>' + (UI.umenu ? userMenu(V) : '') + '</span> <span class="chip" id="cd" title="Thời điểm chốt kết quả 10:00 03/12">' + countdown() + '</span>';
  }
  function userMenu(V) {
    var u = actor(V);
    return '<div class="umenu" role="menu"><div class="um-h">' + photo(u, 40) + '<div><b>' + esc(u.name) + '</b><span>' + esc(V.roleName[u.role]) + '</span><span class="mono">' + esc(u.email || '') + '</span></div></div>' +
      '<button role="menuitem" data-act="tour">🧭 Xem hướng dẫn sử dụng</button><button role="menuitem" data-act="pwopen">Đổi mật khẩu</button><button role="menuitem" data-act="logout">Đăng xuất</button></div>';
  }
  function todayWork(V) { var d = new Date(); d.setHours(0, 0, 0, 0); return V.feed.filter(function (m) { return m.t >= d.getTime(); }).length; }
  function countdown() {
    if (!UI.V) return ''; var end = Date.parse(UI.V.cfg.contestEnd), now = Date.now(), d = end - now;
    if (UI.V.cfg.demoWindow) return 'Demo'; if (d <= 0) return 'Đã chốt kết quả';
    var h = Math.floor(d / 3600e3), m = Math.floor(d % 3600e3 / 60e3);
    return 'Còn ' + (h >= 24 ? Math.floor(h / 24) + 'n ' + (h % 24) + 'g' : h + 'g ' + m + 'p') + ' tới chốt';
  }

  /* ---------- 1. Trung tâm điều hành ---------- */
  function nextStep(V) {
    if (!V.src) return ['Nạp dữ liệu khách hàng BTC cấp', 'DW1 làm sạch, DW2 chấm điểm ngay sau khi nạp.', 'du-lieu', 'Nạp dữ liệu'];
    var w = V.waves[V.waves.length - 1];
    if (!w) return ['Tạo đợt tiếp cận đầu tiên', 'DW2 chọn khách điểm cao nhất theo hạn mức từng nghiệp vụ, DW1 lấy số liên hệ.', 'du-lieu', 'Tạo đợt'];
    if (w.status === 'cho_noi_dung') return ['Soạn nội dung cho đợt ' + w.id, 'DW3 soạn mẫu tin theo phân khúc bằng LLM nội bộ BTC.', 'chien-dich', 'Soạn nội dung'];
    var pend = V.tpls.filter(function (t) { return t.wave === w.id && t.status === 'cho_duyet'; }).length;
    if (w.status === 'cho_duyet') return [pend ? 'Duyệt ' + pend + ' mẫu tin của đợt ' + w.id : 'Gửi đợt ' + w.id, 'DVKH duyệt rồi DW4 gửi Zalo, DW6 giao khách cho sale.', 'chien-dich', pend ? 'Đi duyệt' : 'Gửi đợt'];
    var todo = V.cus.filter(function (c) { return c.sale && !V.outcomes[c.status]; }).length;
    if (todo) return ['Còn ' + todo + ' khách chờ sale gọi', 'Mở Bàn chốt đơn: kịch bản riêng từng khách, AI gợi ý khi khách hỏi.', 'ban-chot', 'Mở bàn chốt'];
    return ['Tạo đợt tiếp theo', 'Đợt trước đã gọi hết. DW2 chọn tiếp khách điểm cao chưa liên hệ.', 'du-lieu', 'Tạo đợt mới'];
  }
  /* ---------- Bản đồ AI Agent trên Trung tâm điều hành (vẽ lại theo infographic mentor gợi ý), số liệu sống ---------- */
  function igT(x, y, s, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" text-anchor="' + (o.a || 'middle') + '" font-size="' + (o.fs || 13) + '" font-weight="' + (o.fw || 600) + '" fill="' + (o.c || '#fff') + '"' + (o.ls ? ' letter-spacing="' + o.ls + '"' : '') + '>' + esc(s) + '</text>'; }
  function igTag(x, y, w, l1, l2, c) {
    return '<g class="ig-tag"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="44" rx="9" fill="#EEF5FF" stroke="' + c + '" stroke-width="2"/><circle cx="' + (x + 14) + '" cy="' + (y + 22) + '" r="5" fill="' + c + '"/>' + igT(x + 26, y + 18, l1, { a: 'start', fs: 12.5, fw: 800, c: '#0B2747' }) + igT(x + 26, y + 35, l2, { a: 'start', fs: 11.5, fw: 600, c: '#3A4A63' }) + '</g>';
  }
  function vInfo(V) {
    var sm = V.summary || { eligible: 0, byBest: {}, combo: 0, total: 0 }, by = sm.byBest || {}, k = V.kpi, E = V.evByAction || {};
    var up = { picked: 0, called: 0, won: 0 }, rt = { picked: 0, called: 0, won: 0 };
    V.cus.forEach(function (c) { var g = c.best === 'GIU_CHAN' ? rt : up; g.picked++; if (V.outcomes[c.status]) g.called++; if (c.status === 'dong_y' || (c.orders || []).length) g.won++; });
    var bars = [['FPT_PLAY', 'FPT Play', '#60A5FA'], ['CAMERA', 'Camera', '#4ADE80'], ['WIFI7', 'Wi-Fi 7', '#F59E0B']], mx = Math.max(1, by.FPT_PLAY || 0, by.CAMERA || 0, by.WIFI7 || 0);
    var o = '<svg class="ig" viewBox="0 0 1200 600" role="img" aria-label="Bản đồ AI Agent: tự động hóa bán chéo, bán thêm và giữ chân, khôi phục"><defs>' +
      '<radialGradient id="igHalo"><stop offset="0" stop-color="#38BDF8" stop-opacity=".45"/><stop offset="1" stop-color="#38BDF8" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="igWin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1E3A8A" stop-opacity=".85"/><stop offset="1" stop-color="#0B1530" stop-opacity=".92"/></linearGradient>' +
      '<filter id="igGlow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>';
    o += igT(600, 44, 'THĂNG LONG HUB: AI AGENT CHO KHÁCH HÀNG HIỆN HỮU', { fs: 26, fw: 800, ls: '.02em' }) + igT(600, 76, 'Tự động hóa bán chéo, bán thêm và giữ chân, khôi phục', { fs: 18, fw: 700, c: '#7DD3FC' });
    /* dòng chảy dữ liệu: trái → AI → phải */
    var FL = [['M390 190 C 470 190, 470 300, 545 300', '#F97316'], ['M390 290 C 460 290, 470 320, 545 320', '#A78BFA'], ['M390 390 C 470 390, 470 340, 545 340', '#22D3EE'],
      ['M655 300 C 730 300, 730 190, 810 190', '#F97316'], ['M655 320 C 740 320, 740 290, 810 290', '#A78BFA'], ['M655 340 C 730 340, 730 390, 810 390', '#22D3EE'],
      ['M340 440 C 360 530, 400 540, 446 540', '#60A5FA'], ['M860 440 C 840 530, 800 540, 754 540', '#4ADE80']];
    o += FL.map(function (f, i) { return '<path d="' + f[0] + '" fill="none" stroke="' + f[1] + '" stroke-opacity=".25" stroke-width="9" stroke-linecap="round"/><path class="ig-flow" d="' + f[0] + '" fill="none" stroke="' + f[1] + '" stroke-width="2.6" stroke-linecap="round"/><circle r="4.5" fill="' + f[1] + '" filter="url(#igGlow)"><animateMotion dur="' + (2.4 + (i % 3) * .6) + 's" repeatCount="indefinite" path="' + f[0] + '"/></circle>'; }).join('');
    /* cửa sổ trái: bán chéo, bán thêm */
    o += '<rect x="30" y="110" width="360" height="330" rx="16" fill="url(#igWin)" stroke="#60A5FA" stroke-opacity=".7" stroke-width="1.5"/><circle cx="50" cy="128" r="4" fill="#F87171"/><circle cx="64" cy="128" r="4" fill="#FBBF24"/><circle cx="78" cy="128" r="4" fill="#4ADE80"/>' +
      '<rect x="96" y="119" width="130" height="18" rx="9" fill="rgba(255,255,255,.12)"/>' + igT(106, 132, '🔍 ' + fmt(sm.total) + ' dòng', { a: 'start', fs: 11, fw: 500, c: '#CFE3FF' });
    bars.forEach(function (b, i) { var n = by[b[0]] || 0, h = Math.max(4, Math.round(n / mx * 120)), x = 70 + i * 74; o += '<rect class="ig-bar" x="' + x + '" y="' + (370 - h) + '" width="44" height="' + h + '" rx="6" fill="' + b[2] + '" style="animation-delay:' + i * .3 + 's"/>' + igT(x + 22, 362 - h, fmt(n), { fs: 13, fw: 800 }) + igT(x + 22, 390, b[1], { fs: 11.5, fw: 600, c: '#CFE3FF' }); });
    var cr = sm.eligible ? sm.combo / sm.eligible : 0, C = 2 * Math.PI * 30;
    o += '<circle cx="320" cy="300" r="30" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="10"/><circle cx="320" cy="300" r="30" fill="none" stroke="#F472B6" stroke-width="10" stroke-dasharray="' + (C * cr).toFixed(1) + ' ' + C.toFixed(1) + '" transform="rotate(-90 320 300)"/>' + igT(320, 305, pct(cr), { fs: 13, fw: 800 }) + igT(320, 350, 'khách hợp combo', { fs: 10.5, c: '#CFE3FF' });
    o += igTag(236, 88, 200, 'Chấm điểm 4 nghiệp vụ', fmt(sm.eligible) + ' khách đủ điều kiện', '#60A5FA') + igTag(10, 196, 190, 'Gợi ý combo', fmt(sm.combo) + ' khách, 0 credit', '#F472B6') +
      igTag(10, 410, 200, 'Soạn tin theo phân khúc', fmt(V.tpls.length) + ' mẫu · DW3', '#F97316') + igTag(220, 410, 190, 'Kịch bản từng khách', fmt(E.call_script || 0) + ' kịch bản · DW5', '#A78BFA');
    o += igT(210, 486, 'TỰ ĐỘNG HÓA', { fs: 15, fw: 800, ls: '.06em' }) + igT(210, 506, 'BÁN CHÉO, BÁN THÊM', { fs: 15, fw: 800, ls: '.06em' }) + igT(210, 526, fmt(up.picked) + ' đã chọn · ' + fmt(up.called) + ' đã gọi · ' + fmt(up.won) + ' chốt', { fs: 12, fw: 600, c: '#93C5FD' });
    /* cửa sổ phải: giữ chân, khôi phục */
    o += '<rect x="810" y="110" width="360" height="330" rx="16" fill="url(#igWin)" stroke="#A78BFA" stroke-opacity=".7" stroke-width="1.5"/><rect x="900" y="150" width="180" height="22" rx="6" fill="rgba(255,255,255,.1)"/>' + igT(990, 166, 'DASHBOARD GIỮ CHÂN', { fs: 12, fw: 800, c: '#DDD6FE', ls: '.08em' });
    [['Cần giữ', by.GIU_CHAN || 0, '#F87171', '👤'], ['Đã liên hệ', rt.called, '#FBBF24', '📞'], ['Giữ được', rt.won, '#4ADE80', '🛡️']].forEach(function (c, i) {
      var x = 830 + i * 112;
      o += '<rect x="' + x + '" y="186" width="98" height="140" rx="12" fill="rgba(255,255,255,.07)" stroke="rgba(255,255,255,.15)"/><circle cx="' + (x + 49) + '" cy="220" r="20" fill="rgba(255,255,255,.12)" stroke="' + c[2] + '" stroke-width="2"/>' + igT(x + 49, 227, c[3], { fs: 17 }) +
        igT(x + 49, 260, c[0], { fs: 12, fw: 700, c: '#E7EDF6' }) + igT(x + 49, 286, fmt(c[1]), { fs: 20, fw: 800 }) + '<circle class="ig-led" cx="' + (x + 49) + '" cy="308" r="7" fill="' + c[2] + '" filter="url(#igGlow)" style="animation-delay:' + i * .4 + 's"/>';
    });
    o += '<polyline class="ig-flow" points="836,410 880,392 924,400 968,370 1012,378 1056,350 1100,356 1150,340" fill="none" stroke="#4ADE80" stroke-width="2.4"/>' + igT(836, 432, 'xu hướng giữ chân', { a: 'start', fs: 10.5, c: '#C4B5FD' });
    o += igTag(770, 88, 200, 'Dự báo rời mạng', 'mức cao, trung bình · DW2', '#F87171') + igTag(990, 88, 190, 'Nhắc gia hạn', 'sắp hết hạn trả trước', '#FBBF24') +
      igTag(990, 410, 200, 'Khôi phục khách đã rời', 'rời mạng ≤ 24 tháng', '#4ADE80') + igTag(790, 410, 190, 'DW7 chặn gọi dồn dập', fmt(E.block_spam || 0) + ' lần · chống spam', '#A78BFA');
    o += igT(990, 486, 'TỰ ĐỘNG HÓA', { fs: 15, fw: 800, ls: '.06em' }) + igT(990, 506, 'GIỮ CHÂN, KHÔI PHỤC', { fs: 15, fw: 800, ls: '.06em' }) + igT(990, 526, fmt(rt.picked) + ' đã chọn · ' + fmt(rt.called) + ' đã gọi · ' + fmt(rt.won) + ' giữ được', { fs: 12, fw: 600, c: '#C4B5FD' });
    /* trung tâm: AI Agent */
    o += '<circle cx="600" cy="280" r="170" fill="url(#igHalo)"/><g class="ig-spin"><circle cx="600" cy="280" r="118" fill="none" stroke="#7DD3FC" stroke-opacity=".4" stroke-dasharray="3 10" stroke-width="2"/></g>' +
      '<ellipse cx="600" cy="420" rx="110" ry="20" fill="#22D3EE" fill-opacity=".14" stroke="#22D3EE" stroke-opacity=".7"/><ellipse class="ig-pulse" cx="600" cy="420" rx="70" ry="12" fill="#22D3EE" fill-opacity=".3"/>' +
      '<path d="M540 420 L560 320 L640 320 L660 420 Z" fill="#22D3EE" fill-opacity=".07"/>';
    o += '<g class="ig-float" filter="url(#igGlow)">' + (window.DWVisual ? DWVisual.bot('DW6', 170, 515, 160) : '') + '</g>';
    [['AI', 486, 186, '#22D3EE'], ['AI', 714, 186, '#F97316']].forEach(function (a) { o += '<g class="ig-gear" style="transform-origin:' + a[1] + 'px ' + a[2] + 'px"><circle cx="' + a[1] + '" cy="' + a[2] + '" r="22" fill="#0B1530" stroke="' + a[3] + '" stroke-width="3" stroke-dasharray="6 4"/></g>' + igT(a[1], a[2] + 5, a[0], { fs: 14, fw: 800, c: a[3] }); });
    o += igT(600, 132, '8 Digital Worker · 1 khách, 1 mã, 1 lịch sử', { fs: 13, fw: 700, c: '#A5F3FC' });
    /* dải dưới: tối ưu liên tục */
    var low = [[470, '⏱', 'Tính toán real-time', 'cập nhật ' + hhmm(V.now)], [600, '🎯', 'Tối ưu liên tục', 'CR ' + pct(k.cr, 1) + ' · ' + fmt(k.orders) + ' đơn'], [730, '📈', 'Phát hiện cơ hội mới', fmt(Math.max(0, sm.eligible - k.picked)) + ' khách chưa chạm']];
    low.forEach(function (l) { o += '<circle cx="' + l[0] + '" cy="540" r="24" fill="#0B1530" stroke="#7DD3FC" stroke-width="2"/>' + igT(l[0], 547, l[1], { fs: 19 }) + igT(l[0], 580, l[2], { fs: 12, fw: 800 }) + igT(l[0], 596, l[3], { fs: 11, fw: 600, c: '#A5F3FC' }); });
    o += '<path class="ig-flow" d="M496 540 H 574 M626 540 H 704" stroke="#7DD3FC" stroke-width="2"/>';
    return '<section class="space ig-wrap" style="margin-top:14px"><div class="sp-head"><span class="ah-k">Bản đồ AI Agent</span><b>Hai mảng tự động hóa, một AI Agent điều phối</b><span class="swipe">Vuốt ngang để xem đủ hình →</span><button class="lnk ig-go" data-go="kien-truc">Kiến trúc 6 tầng →</button></div><div class="ig-scroll">' + o + '</svg></div></section>';
  }
  /* Kết quả chỉ tính từ giờ BTC mở tính điểm; việc chạy thử trước đó tách riêng */
  function sinceNote(V) {
    var k = V.kpi || {}, p = k.pre || {}, t = k.since ? Date.parse(k.since) : null;
    var pre = (p.called || p.submitted || p.orders) ? ' · Chạy thử trước giờ mở (không tính): ' + [p.called && fmt(p.called) + ' khách đã gọi', p.submitted && fmt(p.submitted) + ' số đã gửi', p.orders && fmt(p.orders) + ' đơn'].filter(Boolean).join(', ') : '';
    return t ? '<p class="small muted" style="margin:-6px 0 12px">' + chip('Tính từ ' + (function (d) { var p = function (n) { return ('0' + n).slice(-2); }; return p(d.getUTCHours()) + ':' + p(d.getUTCMinutes()) + ' ' + p(d.getUTCDate()) + '/' + p(d.getUTCMonth() + 1); })(new Date(t + 7 * 3600e3)) + ' (giờ BTC mở tính điểm)', 'info') + esc(pre) + '</p>' : '';
  }
  function vHome(V) {
    var k = V.kpi, b = V.budget, me = V.board.filter(function (t) { return t.me; })[0], ns = nextStep(V), sm = V.summary || { total: 0, eligible: 0 };
    var steps = [['Tệp khách BTC', sm.total], ['Đủ điều kiện', sm.eligible], ['DW2 đã chọn', k.picked], ['Có số liên hệ', k.phone], ['Đã nhận tin Zalo', k.msg], ['Sale đã gọi', k.called], ['Quan tâm, đồng ý', k.engaged], ['Lead đã gửi BTC', k.submitted], ['Đơn chốt', k.orders]];
    var max = Math.max.apply(null, steps.map(function (s) { return s[1]; }).concat([1]));
    var funnel = steps.map(function (s, i) { var w = s[1] ? Math.max(1.5, Math.sqrt(s[1] / max) * 100) : 0; return '<div class="fr"><span>' + s[0] + '</span><span class="fb"><i class="' + (i >= 7 ? 'btc' : '') + '" style="width:' + w + '%"></i></span><b>' + fmt(s[1]) + '</b></div>'; }).join('');
    return banner(V) +
      hero(V, ns) + vInfo(V) +
      '<div class="grid g4">' +
      kpi('Lead hợp lệ', fmt(k.lead), k.submitted + ' số đã gửi BTC', 'k-blue') + kpi('Đơn chốt', fmt(k.orders), fmt(k.btcOrder) + ' đơn từ tệp BTC (+1,5 điểm/đơn)', 'k-green') +
      kpi('Tỷ lệ chuyển đổi', k.lead ? pct(k.cr, 1) : '–', 'Đơn ÷ lead hợp lệ', 'k-violet') + kpi('Doanh thu', vnd(k.revenue || k.revenueEst), k.revenue ? 'Theo đơn đã xác minh' : 'Ước tính', 'k-orange') +
      kpi('Credit đã dùng', usd(b.spent), 'Bậc ' + b.tier + '/3 · trần ' + usd(b.budget, 0), b.hard ? 'bad' : 'k-amber') + kpi('Credit mỗi đơn', k.orders ? usd(k.costPerOrder, 3) : '–', 'Mục tiêu: càng thấp càng tốt', 'k-teal') +
      kpi('Điểm thực chiến dự kiến', me ? String(me.total).replace('.', ',') + '/100' : '–', 'Theo công thức Guideline BTC', 'hl k-orange') + kpi('Lỗi tuân thủ', fmt(k.violations), fmt(k.prevented) + ' nội dung DW7 đã chặn trước khi gửi', 'k-rose') +
      '</div><div class="grid g-side" style="margin-top:14px"><div class="card"><h3>Phễu thực chiến<span class="sp"></span><span class="legend"><span><i style="background:var(--orange)"></i>Đội vận hành</span><span><i style="background:#3FA34D"></i>BTC xác thực</span></span></h3>' + sinceNote(V) + '<div class="funnel">' + funnel + '</div></div>' +
      '<div class="card"><h3>Phòng DW: mới nhất<span class="sp"></span><button class="btn sm" data-go="phong-dw">Xem tất cả</button></h3><div class="feed" style="max-height:330px">' + feedHtml(V.feed.slice(-7).reverse(), V) + '</div></div></div>' +
      '<div class="card" style="margin-top:14px"><h3>Ngân sách credit<span class="sp"></span>' + chip(b.counted ? 'Đang tính credit' : 'Gọi thử, chưa tính', b.counted ? 'orange' : 'gray') + '</h3>' + gauge(b) + '</div>';
  }
  function botRow(V, sz) {
    return '<div class="botrow">' + V.dw.map(function (d) {
      var m = lastMsg(V, [d.id]);
      return '<div class="ab" style="--dc:' + AG[d.id].c + ';--dc2:' + AG[d.id].c2 + '"><div class="bub"><span>' + esc(short(m ? m.text : AG[d.id].say, 110)) + '</span></div>' + agSvg(d.id, sz) + '<b>' + d.id + '</b><span>' + esc(d.name) + '</span></div>';
    }).join('') + '</div>';
  }
  function hero(V, ns) {
    return '<section class="aihero"><div class="ah-head"><div class="ah-k">✨ Thăng Long Hub v4 · vận hành bằng 8 Digital Worker</div><h2>8/8 Digital Worker <span class="ai-grad-t">đang trực</span></h2><p>Hôm nay đã làm ' + fmt(todayWork(V)) + ' việc. AI xử lý trong luật, con người quyết định việc quan trọng.</p></div>' + botRow(V, 52) +
      '<div class="ah-next"><div><span class="ah-k">Việc tiếp theo</span><b>' + esc(ns[0]) + '</b><small>' + esc(ns[1]) + '</small></div><span class="sp"></span><button class="btn gbtn" data-go="' + ns[2] + '">' + ns[3] + '</button>' + (!API.server ? bb('auto', '🎬 Chạy thử 1 đợt tự động', 'gbtn2', 'data-act="autoplay"') : '') + '</div></section>';
  }
  function kpi(l, v, t, cls) { return '<div class="card kpi ' + (cls || '') + '"><div class="l">' + l + '</div><div class="v">' + v + '</div><div class="t">' + t + '</div></div>'; }
  function banner(V) {
    if (!API.server) return '<div class="banner demo"><b>Chế độ trình diễn.</b> Dữ liệu giả lập, LLM và API mô phỏng ngay trong trình duyệt, không gửi gì ra ngoài. Khi thi thật, đội chạy <span class="mono">node hub4/server.js</span> trên laptop để nối LLM và API của BTC.</div>';
    var m = V.mode || {}, out = '';
    if (!m.keySet) out += '<div class="banner warn">Chưa có khóa API của đội trong <span class="mono">hub4/.env</span>: hệ thống đang chạy giả lập.</div>';
    if (m.biz !== 'live') out += '<div class="banner warn">API nghiệp vụ (Cus360, Zalo, Fanpage, gửi số) đang <b>giả lập</b>. Bật "thật" ở Cài đặt khi đã kết nối email SOP.</div>';
    return out;
  }
  function gauge(b) {
    var cap = Math.max(b.budget, 10.5), w = function (x) { return Math.min(100, x / cap * 100); };
    return '<div class="gauge" role="img" aria-label="Đã dùng ' + usd(b.spent) + ' trên trần ' + usd(b.budget) + '"><i style="width:' + w(b.spent) + '%"></i>' +
      [[2, 'Bậc 1 · $2'], [5, 'Bậc 2 · $5'], [10, 'Bậc 3 · $10']].map(function (m) { return '<span class="mk" style="left:' + w(m[0]) + '%">' + m[1] + '</span>'; }).join('') +
      '<span class="mk cap" style="left:' + w(b.budget) + '%' + (w(b.budget) > 90 ? ';transform:translateX(-100%)' : '') + '">Trần ' + usd(b.budget, 0) + '</span></div>' +
      '<div class="row small muted"><span>Đã dùng <b style="color:var(--ink)">' + usd(b.spent, 3) + '</b> (' + pct(b.pct) + ' trần)</span><span>·</span><span>Đạt bậc 3 từ $10 để mở trần điểm 50/50</span><span>·</span><span>Chạm trần: DW7 tự ngắt mọi lượt gọi LLM</span></div>';
  }

  /* ---------- 2. Phòng Digital Worker ---------- */
  function dwName(V, id) { if (id === 'human') return 'Con người'; var d = V.dw.filter(function (x) { return x.id === id; })[0]; return d ? d.id + ' ' + d.name : id; }
  function feedHtml(list, V) {
    if (!list.length) return '<div class="empty">Chưa có hoạt động. Nạp dữ liệu để các Digital Worker bắt đầu.</div>';
    return list.map(function (m) {
      var h = m.dw === 'human';
      return '<div class="msg ' + esc(m.kind) + '" style="--dc:' + (AG[m.dw] ? AG[m.dw].c : '#F37021') + '"><span class="av' + (h ? ' h' : '') + '">' + (h ? 'ND' : agSvg(m.dw, 34)) + '</span><div class="bb"><div class="mh"><b>' + esc(dwName(V, m.dw)) + '</b>' + (m.to ? '<span>→ ' + esc(m.to === 'human' ? 'Con người' : dwName(V, m.to)) + '</span>' : '') + '<span>' + dmy(m.t) + ' ' + hhmm(m.t) + '</span></div><div>' + esc(m.text) + '</div></div></div>';
    }).join('');
  }
  function vRoom(V) {
    var L = V.llm.byDw || {}, roster = V.cfg.roster, lastBy = {};
    V.feed.forEach(function (m) { lastBy[m.dw] = m; });
    var owner = function (role) { var u = byRole(V, role); return u ? photo(u, 22) + ' <b title="' + esc(u.name) + '">' + esc(H.acc(u)) + '</b>' : '<b>' + esc(V.roleName[role]) + '</b>'; };
    var layers = [1, 2, 3, 4, 5].map(function (n) {
      return '<div class="layer"><h4>Nhóm ' + n + ' · ' + V.layers[n] + '</h4>' + V.dw.filter(function (d) { return d.layer === n; }).map(function (d) {
        var st = L[d.id] || { calls: 0, cost: 0 }, lm = lastBy[d.id], live = lm && Date.now() - lm.t < 20e3;
        return '<div class="dw' + (live ? ' live' : '') + '" style="--dc:' + AG[d.id].c + ';--dc2:' + AG[d.id].c2 + '"><div class="hd">' + agSvg(d.id, 46) + '<div><span class="dwid">' + d.id + '</span><b>' + esc(d.name) + '</b><div class="auto">' + esc(d.auto) + '</div></div></div><p>' + esc(d.job) + '</p><div class="ft"><span class="own">' + owner(d.ownerRole) + '</span>' + (st.calls ? '<span>' + st.calls + ' lượt LLM · ' + usd(st.cost, 3) + '</span>' : '') + '</div></div>';
      }).join('') + '</div>';
    }).join('');
    var feed = V.feed.slice().reverse().filter(function (m) { return !UI.dwFilter || m.dw === UI.dwFilter || m.to === UI.dwFilter; });
    return '<div class="page-h"><div><h2>Đội 8 Digital Worker, 5 nhóm việc</h2><p>Mỗi DW một việc, một người chịu trách nhiệm. Các DW trao đổi trong phòng chat dưới đây; mọi bước đều ghi log minh chứng theo mã khách để BTC kiểm tra.</p></div></div>' +
      '<section class="space"><div class="sp-head"><span class="ah-k">Tòa nhà nhân sự số</span><b>5 phòng ban quanh lõi Thăng Long Hub: AI Agent và người cùng làm việc</b><span class="swipe">Vuốt ngang để xem đủ sơ đồ →</span></div><div class="dvwrap">' + (window.DWVisual ? DWVisual.deptMap({ base: ASSET, roster: V.cfg.roster }) : '') + '</div></section>' +
      '<section class="space" style="margin-top:14px"><div class="sp-head"><span class="ah-k">Chi tiết 5 nhóm việc</span><b>Mỗi DW một việc, một người chịu trách nhiệm</b></div><div class="layers">' + layers + '</div></section>' +
      '<div class="card" style="margin-top:14px"><h3>Phòng chat Digital Worker<span class="sp"></span><label class="sr" for="dwf">Lọc theo DW</label><select id="dwf" class="inp" style="width:auto" data-act="dwfilter"><option value="">Tất cả</option>' + V.dw.map(function (d) { return '<option value="' + d.id + '"' + (UI.dwFilter === d.id ? ' selected' : '') + '>' + d.id + ' ' + esc(d.name) + '</option>'; }).join('') + '<option value="human"' + (UI.dwFilter === 'human' ? ' selected' : '') + '>Con người</option></select></h3><div class="feed">' + feedHtml(feed.slice(0, 150), V) + '</div></div>' +
      '<div class="card" style="margin-top:14px"><h3>Con người làm gì, DW làm gì</h3><div class="tbl-wrap"><table><thead><tr><th>Công đoạn</th><th>Trước đây (con người)</th><th>Bây giờ</th><th>Người còn làm</th></tr></thead><tbody>' +
      [['Lọc tệp 20.000 khách', 'Lọc Excel thủ công, theo cảm tính', 'DW1, DW2 tự động trong vài giây', 'Chỉ huy duyệt đợt'], ['Soạn tin, kịch bản', 'Mỗi sale tự viết, chất lượng không đều', 'DW3, DW5 soạn theo từng phân khúc, từng khách', 'DVKH duyệt mẫu'], ['Gửi tin', 'Nhắn tay từng khách', 'DW4 tạo chiến dịch Zalo, đăng Fanpage', 'Bỏ hẳn'], ['Chia khách cho sale', 'Trưởng nhóm chia tay', 'DW6 giao theo tải, đếm SLA', 'Bỏ hẳn'], ['Gọi, tư vấn, chốt', 'Sale', 'Sale, có DW5 gợi ý; lên đơn qua SOP (App) hoặc AM', 'Sale (con người quyết)'], ['Báo cáo, đối soát', 'Cuối ngày gom số', 'DW8 cập nhật liên tục, log minh chứng', 'Bỏ hẳn'], ['Kiểm soát nội dung, chi phí', 'Không có', 'DW7 chặn vi phạm, trần credit tự ngắt', 'Chỉ huy xử lý ngoại lệ']]
        .map(function (r) { return '<tr><td><b>' + r[0] + '</b></td><td>' + r[1] + '</td><td>' + r[2] + '</td><td>' + r[3] + '</td></tr>'; }).join('') + '</tbody></table></div></div>';
  }

  /* ---------- 3. Dữ liệu và phân tích ---------- */
  /* ---------- Nguồn dữ liệu và đấu nối (DW1) ---------- */
  function csvHref(head) { return 'data:text/csv;charset=utf-8,' + encodeURIComponent('﻿' + head.join(',') + '\n'); }
  /* Hồ sơ giá trị cột: để đối chiếu luật chấm DW2 với dữ liệu thật (không có mã khách, tuổi, giới tính, SĐT) */
  function profCard(V) {
    var P = V.data && V.data.profile; if (!P) return '';
    var R = P.retention, row = function (c) {
      var v = c.top ? c.top.map(function (t) { return '<span class="pv">' + esc(t[0]) + ' <b>' + fmt(t[1]) + '</b></span>'; }).join(' ') : c.num ? 'số: nhỏ nhất <b>' + c.num[0] + '</b> · giữa <b>' + c.num[1] + '</b> · lớn nhất <b>' + c.num[2] + '</b>' : '';
      return '<tr><td class="mono small nowrap">' + esc(c.col) + '</td><td class="num">' + fmt(c.distinct) + '</td><td class="num">' + fmt(c.blank) + '</td><td class="small">' + v + '</td></tr>';
    };
    return '<div class="card" style="margin-top:14px"><h3>Hồ sơ giá trị cột (đối chiếu luật chấm DW2)<span class="sp"></span>' + chip(fmt(P.rows) + ' dòng', 'gray') + '</h3>' +
      '<p class="small muted" style="margin:0 0 8px">Giá trị phổ biến nhất của từng cột phân loại; không có mã khách, tuổi, giới tính, số điện thoại. Dùng để kiểm tra luật chấm có khớp cách BTC ghi dữ liệu.</p>' +
      '<div class="row small" style="gap:6px;margin-bottom:10px"><b>Giữ chân:</b>' + chip('Internet đang dùng ' + fmt(R.netActive), 'info') + chip('đã rời ' + fmt(R.netLeft), 'info') + chip('chưa dùng ' + fmt(R.netNone), 'gray') + chip('dự báo rời "Cao" ' + fmt(R.planHigh), R.planHigh ? 'ok' : 'bad') + chip('"Trung bình" ' + fmt(R.planMid), R.planMid ? 'ok' : 'bad') + chip('còn ≤1 tháng, chưa trả trước ' + fmt(R.remainLe1NoPrepay), R.remainLe1NoPrepay ? 'ok' : 'bad') + chip('rời ≤24 tháng ' + fmt(R.left24), R.left24 ? 'ok' : 'bad') + chip('rời >24 tháng hoặc không ngày ' + fmt(R.leftOlder), 'gray') + chip('ngưng vì thanh toán ' + fmt(R.payStop || 0), R.payStop ? 'ok' : 'gray') + chip('có khiếu nại (loại khỏi bán) ' + fmt(R.complain || 0), 'warn') + '</div>' +
      '<div class="tbl-wrap"><table><thead><tr><th>Cột</th><th>Số giá trị</th><th>Trống</th><th>Giá trị phổ biến (số khách)</th></tr></thead><tbody>' + P.cols.map(row).join('') + '</tbody></table></div></div>';
  }
  /* Lead ngoài: Google/Facebook/Zalo/TikTok Ads, SEO, affiliate, hotline, SMS, chatbot */
  var LEAD_COLS = ['Thời gian', 'Họ tên', 'SĐT', 'Nhu cầu', 'Kênh', 'Chiến dịch', 'Người nhận', 'Ghi chú'];
  function extLeadCard(V) {
    var sv = API.server, canS = can(V, 'sell'), CH = V.channelNames || {}, n = V.cus.filter(function (c) { return c.ext; }).length;
    var chOpt = Object.keys(CH).filter(function (k) { return k !== 'fanpage'; }).map(function (k) { return '<option value="' + k + '">' + esc(CH[k]) + '</option>'; }).join('');
    var how = [['Google Ads, Facebook Lead Ads, TikTok Lead Ads, Zalo Ads', 'Tải file lead từ trang quản lý quảng cáo (CSV, Excel). Giữ nguyên nếu đã có cột số điện thoại; DW1 tự nhận tên cột'], ['SEO, website, landing page', 'Form lưu ra file Excel; tải lên hoặc dán vào ô Nhập tay'], ['Zalo OA, chatbot, SMS, hotline', 'Sale nhập từng lead bằng form bên dưới khi khách nhắn, gọi tới'], ['Affiliate (AM)', 'Xuất danh sách khách từ AM; đơn lên qua AM nhập mã đơn để DW6 xác minh'], ['Fanpage', 'Đã có: Chatbot Fanpage ở trang Nội dung và chiến dịch']];
    return '<div class="card" style="margin-top:14px"><h3>Lead ngoài: quảng cáo, SEO, affiliate, hotline<span class="sp"></span>' + chip(fmt(n) + ' lead đã nhận', n ? 'ok' : 'gray') + '</h3>' +
      '<p class="sub">Khách tự để lại thông tin, không có mã khách BTC. DW1 chuẩn hóa số, <b>lọc trùng theo số</b> với mọi khách đã có, gắn kênh và chiến dịch. DW2 phân loại nhu cầu: luật từ khóa trước, không rõ thì LLM với nội dung đã che số. DW6 giao sale, lead tự để lại thông tin được ưu tiên gọi trước. Sau đó chạy chung luồng bán mới: tạo Lead SOP, tiếp cận, lên đơn SOP hoặc AM, DW6 tra mã đơn qua API BTC.</p>' +
      '<div class="tbl-wrap"><table><thead><tr><th>Kênh</th><th>Cách đưa lead vào Hub</th></tr></thead><tbody>' + how.map(function (h) { return '<tr><td class="small"><b>' + h[0] + '</b></td><td class="small">' + h[1] + '</td></tr>'; }).join('') + '</tbody></table></div>' +
      '<div class="row" style="margin-top:10px"><a class="btn sm" download="mau_lead_ngoai.csv" href="' + csvHref(LEAD_COLS) + '">Tải mẫu cột lead ngoài</a>' + (sv && canS ? '<label class="field" style="width:auto"><span>Kênh của file (khi file không có cột Kênh)</span><select id="upCh" class="inp">' + chOpt + '</select></label><label class="btn sm pri" style="cursor:pointer;align-self:flex-end">Tải file lead ngoài (.xlsx, .csv)<input type="file" accept=".xlsx,.csv,.tsv,.txt" data-act="upload2" data-mode="leads" class="sr"></label>' : '') + '<span class="small muted">Dán từ Excel: chọn loại "Lead ngoài" ở ô Nhập tay bên dưới.</span></div>' +
      (canS ? '<details class="help" style="margin-top:10px"><summary>Nhập 1 lead (khách gọi hotline, nhắn Zalo, SMS)</summary><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin-top:10px"><label class="field"><span>SĐT *</span><input id="lPhone" class="inp" inputmode="tel" placeholder="09xxxxxxxx"></label><label class="field"><span>Họ tên</span><input id="lName" class="inp"></label><label class="field"><span>Nhu cầu</span><input id="lNeed" class="inp" placeholder="Lắp mạng, camera, truyền hình…"></label><label class="field"><span>Kênh</span><select id="lCh" class="inp">' + chOpt + '</select></label><label class="field"><span>Chiến dịch</span><input id="lCamp" class="inp"></label></div><div class="row" style="margin-top:10px">' + bb('leadadd', 'Thêm lead', 'pri', 'data-act="leadadd"') + '<span class="small muted">Người nhập là người nhận lead.</span></div></details>' : '') +
      '<p class="small" style="margin:10px 0 0">' + chip('Bảo mật', 'warn') + ' File lead có số điện thoại thật: lưu trên máy nội bộ hoặc SOP, không đưa qua công cụ ngoài FTEL (Google Sheet công khai, Zapier, ChatGPT…) theo Guideline IV.3. Họ tên và số điện thoại không gửi LLM.</p></div>';
  }
  function channelCard(V) {
    var C = V.channels || [], canC = can(V, 'config');
    if (!C.length) return '';
    var rows = C.map(function (r) {
      return '<tr><td><b>' + esc(r.name) + '</b></td><td class="num">' + fmt(r.leads) + '</td><td class="num">' + fmt(r.contacted) + '</td><td class="num">' + fmt(r.engaged) + '</td><td class="num">' + fmt(r.leadOk) + '</td><td class="num">' + fmt(r.orders) + '</td><td class="num">' + pct(r.cr, 1) + '</td><td class="num">' + vnd(r.revenue || r.revenueEst) + (r.revenue ? '' : ' <span class="muted small">(ước tính)</span>') + '</td>' +
        '<td class="num">' + (r.key === 'btc' ? '<span class="muted">–</span>' : canC ? '<input class="inp" type="number" min="0" step="10000" data-spend="' + r.key + '" value="' + (r.spend || '') + '" style="width:120px" aria-label="Chi phí ' + esc(r.name) + '">' : vnd(r.spend)) + '</td><td class="num">' + (r.cpl != null ? vnd(r.cpl) : '–') + '</td><td class="num">' + (r.roas != null ? r.roas.toFixed(1).replace('.', ',') + 'x' : '–') + '</td></tr>';
    }).join('');
    return '<div class="card" style="margin-top:14px"><h3>Hiệu quả theo kênh (DW8)<span class="sp"></span>' + (canC ? bb('spend', 'Lưu chi phí quảng cáo', 'sm', 'data-act="spend"') : '') + '</h3><div class="tbl-wrap"><table><thead><tr><th>Kênh</th><th class="num">Lead vào</th><th class="num">Đã liên hệ</th><th class="num">Quan tâm</th><th class="num">Lead BTC xác nhận</th><th class="num">Đơn</th><th class="num">Đơn/lead</th><th class="num">Doanh thu</th><th class="num">Chi phí QC (đ)</th><th class="num">Chi phí/lead</th><th class="num">Doanh thu/chi phí</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<p class="small muted" style="margin:8px 0 0">Doanh thu lấy từ đơn đã xác minh qua API BTC và đánh dấu lên tiền; chưa lên tiền thì hiện ước tính theo giá tham chiếu. Đơn từ lead ngoài tính điểm kinh doanh nhưng không có thưởng 1,5 điểm (chỉ cho đơn từ tệp BTC). Chi phí quảng cáo nhập tay theo số trên trang quảng cáo.</p></div>';
  }
  function vSource(V) {
    var D = V.data || {}, sm = V.summary, src = V.src, srcs = D.sources || [], c3 = D.c360 || {}, sv = API.server, canD = can(V, 'data'), canS = can(V, 'sell');
    var nG = srcs.filter(function (x) { return x.kind === 'gsheet' || x.kind === 'csv'; }).length, nA = srcs.filter(function (x) { return x.kind === 'api'; }).length;
    var lastC = (V.feed || []).filter(function (f) { return f.dw === 'DW1'; }).slice(-1)[0];
    var box = function (t, d, n, tone) { return '<div class="sf-b ' + (tone || '') + '"><b>' + t + '</b><span>' + d + '</span>' + (n != null ? '<em>' + n + '</em>' : '') + '</div>'; };
    var flow = '<div class="card"><h3>Luồng dữ liệu toàn trình<span class="sp"></span>' + chip('DW1 Dữ liệu số phụ trách', 'info') + '</h3><p class="sub">Dữ liệu BTC chỉ có mã khách đã băm. DW1 gọi ngược Cus360 theo mã băm để lấy số liên hệ và thông tin chi tiết, chỉ cho đúng khách được chọn vào đợt. Số điện thoại lưu trên laptop đội, không đưa vào LLM.</p>' +
      '<div class="sf"><div class="sf-c"><h5>1 · Nguồn vào</h5>' + box('File BTC (.xlsx)', '20.000 khách, mã băm', src ? fmt(src.rows) + ' khách' : 'chưa nạp', src ? 'ok' : 'warn') + box('Google Sheet online', 'Xuất bản CSV, kéo theo lịch', nG + ' nguồn') + box('Nhập tay, dán Excel', 'Khách bổ sung, đơn hàng', null) + box('API ngoài', 'Hệ thống khác của công ty', nA + ' nguồn') + '</div>' +
      '<i class="sf-a" aria-hidden="true">→</i><div class="sf-c"><h5>2 · DW1 chuẩn hóa</h5>' + box('Kiểm tra cột', 'Đủ trường để chấm điểm', (D.cols || []).filter(function (c) { return c.col; }).length + '/' + (D.cols || []).length + ' trường', 'ok') + box('Loại CSAT 1–2', 'BTC không ghi nhận', sm ? fmt(sm.excluded) + ' khách' : '–') + box('Gộp trùng', 'Theo mã khách CUS_ID', null) + '</div>' +
      '<i class="sf-a" aria-hidden="true">→</i><div class="sf-c"><h5>3 · Gọi ngược API BTC</h5>' + box('Cus360 data-ai', 'Theo hash_ids, lô 50 khách', fmt(c3.phone || 0) + '/' + fmt(c3.asked || 0) + ' có số', 'ok') + box('Chi tiết khách', 'Gói cước, thiết bị, kênh ưa thích', fmt(c3.info || 0) + ' khách') + '</div>' +
      '<i class="sf-a" aria-hidden="true">→</i><div class="sf-c"><h5>4 · Bán và xác minh</h5>' + box('DW2 chấm điểm, DW6 giao sale', '4 nghiệp vụ, điểm cao gọi trước', sm ? fmt(sm.eligible) + ' đủ điều kiện' : '–') + box('Lên đơn SOP (App) / AM', 'Mã NV sale, mã đơn', fmt(V.kpi.orders) + ' đơn') + box('order-detail + submissions', 'DW6 xác minh, DW8 đồng bộ', fmt(V.kpi.ordersVerified) + ' đã xác minh', 'ok') + box('Ghi nhận doanh thu', 'Khi đơn đã lên tiền', vnd(V.kpi.revenue)) + '</div></div></div>';
    var cols = D.cols || [], LV = { bat_buoc: ['Bắt buộc', 'bad'], quan_trong: ['Quan trọng', 'warn'], nen_co: ['Nên có', 'gray'] };
    var colCard = '<div class="card"><h3>Kiểm tra cột dữ liệu khách<span class="sp"></span>' + (src ? chip(src.name, 'gray') : chip('Chưa nạp file', 'warn')) + '</h3><p class="sub">Đối chiếu file đã nạp với các trường DW2 cần để chấm điểm. Thiếu trường bắt buộc thì không nạp được; thiếu trường quan trọng thì điểm kém chính xác.</p>' +
      '<div class="grid g-auto" style="grid-template-columns:repeat(3,minmax(0,1fr));margin-bottom:10px">' + ['bat_buoc', 'quan_trong', 'nen_co'].map(function (lv) { var L = cols.filter(function (c) { return c.level === lv; }), ok = L.filter(function (c) { return c.col; }).length; return '<div class="mini"><span>' + LV[lv][0] + '</span><b>' + (src ? ok : 0) + '/' + L.length + '</b></div>'; }).join('') + '</div>' +
      (src && cols.some(function (c) { return !c.col; }) ? '<p class="small">Còn thiếu: ' + cols.filter(function (c) { return !c.col; }).map(function (c) { return chip(c.alias, c.level === 'bat_buoc' ? 'bad' : 'warn'); }).join(' ') + '</p>' : src ? '<p class="small">' + chip('File đủ trường để DW2 chấm điểm', 'ok') + '</p>' : '') +
      '<details class="help"><summary>Xem chi tiết ' + cols.length + ' trường</summary><div class="tbl-wrap" style="margin-top:8px"><table><thead><tr><th>Trường</th><th>Cột trong file</th><th>Mức</th><th>Trạng thái</th></tr></thead><tbody>' +
      cols.map(function (c) { return '<tr><td>' + esc(c.label) + '</td><td class="mono small">' + esc(c.col || c.alias) + '</td><td>' + chip(LV[c.level][0], LV[c.level][1]) + '</td><td>' + (!src ? chip('Chờ nạp', 'gray') : c.col ? chip('Có', 'ok') : chip('Thiếu', c.level === 'bat_buoc' ? 'bad' : 'warn')) + '</td></tr>'; }).join('') + '</tbody></table></div></details></div>';
    var c360 = '<div class="card"><h3>Cus360: gọi ngược lấy thông tin chi tiết</h3><p class="sub">API <span class="mono">ai_thuc_chien/cus360/data-ai</span> nhận danh sách mã băm (<span class="mono">hash_ids</span>) và trả số liên hệ cùng thông tin khách. DW1 chỉ gọi cho khách đã chọn vào đợt để tiết kiệm lượt gọi (giới hạn 60 lượt/phút).</p>' +
      '<div class="grid g-auto" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr));margin-bottom:10px">' + [['Đã hỏi Cus360', c3.asked], ['Có số liên hệ', c3.phone], ['Có thông tin chi tiết', c3.info], ['Chưa có số', c3.missing]].map(function (x) { return '<div class="mini"><span>' + x[0] + '</span><b>' + fmt(x[1] || 0) + '</b></div>'; }).join('') + '</div>' +
      '<div class="row">' + (canD ? bb('c360', 'DW1 gọi lại Cus360 cho ' + fmt(c3.missing || 0) + ' khách chưa có số', c3.missing ? 'pri' : '', 'data-act="c360"' + (c3.missing ? '' : ' disabled')) : '') + '<span class="small muted">Thông tin chi tiết (không gồm họ tên, số điện thoại, giới tính, tuổi) hiện ở Bàn chốt đơn để sale tư vấn đúng nhu cầu.</span></div></div>';
    var kindSel = '<select id="sKind" class="inp">' + Object.keys(D.kinds || {}).map(function (k) { return '<option value="' + k + '">' + esc(D.kinds[k]) + '</option>'; }).join('') + '</select>';
    var purSel = '<select id="sPur" class="inp">' + Object.keys(D.purposes || {}).map(function (k) { return '<option value="' + k + '">' + esc(D.purposes[k]) + '</option>'; }).join('') + '</select>';
    var schSel = '<select id="sSch" class="inp">' + Object.keys(D.scheds || {}).map(function (k) { return '<option value="' + k + '"' + (k === 'h1' ? ' selected' : '') + '>' + esc(D.scheds[k]) + '</option>'; }).join('') + '</select>';
    var online = '<div class="card"><h3>Nguồn online: Google Sheet, CSV, API ngoài</h3><p class="sub">Khai báo một lần, DW1 tự kéo theo lịch khi laptop chạy hệ thống. Dùng để sale sự kiện cập nhật khách, gom đơn hàng từ nhiều người, hoặc nối hệ thống khác của công ty sau cuộc thi.</p>' +
      (srcs.length ? '<div class="tbl-wrap"><table><thead><tr><th>Nguồn</th><th>Mục đích</th><th>Lịch</th><th>Lần cuối</th><th></th></tr></thead><tbody>' + srcs.map(function (x) { return '<tr><td><b>' + esc(x.name) + '</b><br><span class="small muted">' + esc(x.kindName) + '</span></td><td class="small">' + esc(x.purposeName) + '</td><td class="small">' + esc(x.schedName) + '</td><td class="small">' + (x.lastAt ? hhmm(x.lastAt) + ' · ' + (x.err ? chip('Lỗi', 'bad') + ' ' + esc(x.err) : chip('+' + fmt(x.last && x.last.added || 0) + ' dòng', 'ok') + (x.last && x.last.updated ? ' ' + chip(fmt(x.last.updated) + ' cập nhật', 'info') : '')) : '<span class="muted">Chưa chạy</span>') + '</td><td><div class="row">' + (canD ? bb('sr' + x.id, 'Chạy ngay', 'sm pri', 'data-act="srcrun" data-id="' + x.id + '"') + bb('sd' + x.id, 'Xóa', 'sm', 'data-act="srcdel" data-id="' + x.id + '"') : '') + '</div></td></tr>'; }).join('') + '</tbody></table></div>' : '<div class="empty" style="padding:14px">Chưa khai báo nguồn online nào.</div>') +
      (canD ? '<details class="help" style="margin-top:12px"' + (srcs.length ? '' : ' open') + '><summary>Khai báo nguồn mới</summary><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin-top:10px">' +
        '<label class="field"><span>Loại nguồn</span>' + kindSel + '</label><label class="field"><span>Mục đích</span>' + purSel + '</label><label class="field"><span>Tên gợi nhớ</span><input id="sName" class="inp" placeholder="Ví dụ: Đơn hàng sale ca sáng"></label><label class="field"><span>Lịch kéo</span>' + schSel + '</label></div>' +
        '<label class="field" style="margin-top:10px"><span>Đường dẫn</span><input id="sUrl" class="inp" inputmode="url" placeholder="Google Sheet, link chia sẻ file .xlsx trên Google Drive (drive.google.com/file/d/…), hoặc https://api.congty.vn/…"></label>' +
        '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin-top:10px"><label class="field"><span>API: phương thức</span><select id="sMet" class="inp"><option>GET</option><option>POST</option></select></label><label class="field"><span>API: header chứa khóa</span><input id="sHdr" class="inp" placeholder="Authorization"></label><label class="field"><span>API: đường dẫn tới mảng</span><input id="sPath" class="inp" placeholder="data.items"></label></div>' +
        '<label class="field" style="margin-top:10px"><span>API: nội dung gửi (JSON, khi POST)</span><input id="sBody" class="inp mono" placeholder="{&quot;branch&quot;:&quot;HNI&quot;}"></label>' +
        '<div class="row" style="margin-top:10px">' + bb('srcsave', 'Lưu nguồn', 'pri', 'data-act="srcsave"') + '<span class="small muted">' + (sv ? 'Khóa của API ngoài đặt trong <span class="mono">hub4/.env</span> (EXT_API_KEY), không nhập ở đây.' : 'Bản trình diễn: dùng đường dẫn bắt đầu bằng https://demo. để thử.') + '</span></div>' +
        '<p class="small" style="margin:10px 0 0">' + chip('Bảo mật', 'warn') + ' File lead trên Google Drive, Google Sheet có số điện thoại khách: chỉ mở "Bất kỳ ai có đường liên kết" trong thời gian cần kéo; không gửi link ra ngoài đội; chuyển về chế độ hạn chế khi không dùng và <b>xóa file sau 03/12</b>. Khi không kéo online được, dùng file Excel dự phòng: <b>Tải file khách bổ sung</b> hoặc dán từ Excel ở ô Nhập tay.</p>' +
        '<ol class="small muted" style="margin:10px 0 0;padding-left:18px"><li>Google Sheet: <b>Tệp → Chia sẻ → Xuất bản lên web</b>, chọn trang tính, định dạng <b>CSV</b>, dán đường dẫn vào đây. Có thể dán đường dẫn trang chỉnh sửa nếu sheet đã chia sẻ "Bất kỳ ai có đường liên kết".</li><li>Dòng đầu là tên cột. Khách bổ sung dùng đúng cột như file BTC; đơn hàng dùng mẫu cột bên dưới.</li></ol></details>' : '') + '</div>';
    var manual = '<div class="card"><h3>Nhập tay, dán từ Excel, tải file bổ sung</h3><p class="sub">Bôi đen vùng dữ liệu trong Excel hoặc Google Sheet (gồm dòng tên cột), sao chép và dán vào ô dưới. Bấm Xem trước để DW1 nhận diện cột rồi mới Nạp.</p>' +
      '<div class="row" style="margin-bottom:8px"><label class="field" style="min-width:240px"><span>Loại dữ liệu</span><select id="mPur" class="inp"><option value="orders">Đơn hàng (mã khách, mã đơn, kênh, mã NV, lên tiền)</option><option value="customers">Khách bổ sung (cùng cột file BTC)</option><option value="leads">Lead ngoài (SĐT, họ tên, nhu cầu, kênh)</option></select></label>' +
      '<a class="btn sm" download="mau_don_hang.csv" href="' + csvHref(['CUS_ID', 'Mã đơn', 'reg_id', 'Kênh', 'Mã NV', 'Sản phẩm', 'Giá trị', 'Đã lên tiền', 'Ghi chú']) + '">Tải mẫu cột đơn hàng</a><a class="btn sm" download="mau_khach_bo_sung.csv" href="' + csvHref((D.cols || []).map(function (c) { return c.alias; })) + '">Tải mẫu cột khách</a></div>' +
      '<label class="sr" for="mText">Dữ liệu dán</label><textarea id="mText" class="inp mono" rows="6" placeholder="CUS_ID&#9;Mã đơn&#9;Kênh&#9;Mã NV&#9;Đã lên tiền"></textarea><div id="mPrev"></div>' +
      '<div class="row" style="margin-top:8px"><button class="btn" data-act="mprev">Xem trước</button>' + ((canD || canS) ? bb('ming', 'Nạp', 'pri', 'data-act="ming"') : '') +
      (sv ? '<label class="btn sm" style="cursor:pointer">Tải file khách bổ sung (giữ dữ liệu cũ)<input type="file" accept=".xlsx,.csv" data-act="upload2" data-mode="append" class="sr"></label><label class="btn sm" style="cursor:pointer">Tải file đơn hàng<input type="file" accept=".xlsx,.csv" data-act="upload2" data-mode="orders" class="sr"></label>' : '') + '</div></div>';
    var LOGK = { file: 'File', gsheet: 'Google Sheet', csv: 'CSV online', api: 'API ngoài', manual: 'Nhập tay' }, LOGP = { customers: 'Khách', orders: 'Đơn hàng', leads: 'Lead ngoài' };
    var log = '<div class="card"><h3>Lịch sử nạp</h3>' + ((D.ingest || []).length ? '<div class="tbl-wrap"><table><thead><tr><th>Lúc</th><th>Nguồn</th><th>Loại</th><th class="num">Dòng</th><th class="num">Thêm</th><th class="num">Cập nhật</th><th>Ghi chú</th></tr></thead><tbody>' + D.ingest.map(function (e) { return '<tr><td class="small nowrap">' + dmyhms(e.t) + '</td><td><b>' + esc(e.name) + '</b><br><span class="small muted">' + esc(LOGK[e.kind] || e.kind) + '</span></td><td>' + chip(LOGP[e.purpose] || e.purpose, 'gray') + '</td><td class="num">' + fmt(e.rows) + '</td><td class="num">' + (e.ok ? fmt(e.added == null ? e.rows : e.added) : chip('Lỗi', 'bad')) + '</td><td class="num">' + (e.ok && e.updated ? fmt(e.updated) : '<span class="muted">0</span>') + '</td><td class="small note">' + (e.note && e.note.length > 140 ? '<details><summary class="clamp3">' + esc(maskPhones(e.note)) + '</summary>' + esc(maskPhones(e.note)) + '</details>' : esc(maskPhones(e.note || ''))) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<div class="empty" style="padding:14px">Chưa có lượt nạp nào.</div>') + '</div>';
    return '<div class="page-h"><div><h2>Nguồn dữ liệu và đấu nối (DW1)</h2><p>Một nơi quản lý mọi nguồn vào hệ thống: file BTC, Google Sheet online, nhập tay, Cus360 và API ngoài. Mỗi lượt nạp đều ghi log minh chứng.</p></div></div>' +
      flow + '<div class="grid g2" style="margin-top:14px">' + c360 + colCard + '</div>' + profCard(V) + extLeadCard(V) + channelCard(V) + '<div style="margin-top:14px">' + online + '</div><div class="grid g-log" style="margin-top:14px">' + manual + log + '</div>';
  }
  /* Hồ sơ dịch vụ theo từ điển BTC (CURR_*, PAST_*, trạng thái hợp đồng) và 2 luồng theo bộ lọc DW1,2 */
  function svcProfile(V) {
    var sm = V.summary; if (!sm || !sm.svc) return '';
    var keys = Object.keys(sm.svc).sort(function (a, b) { return sm.svc[b] - sm.svc[a]; }), mx = Math.max.apply(null, keys.map(function (k) { return sm.svc[k]; }).concat([1]));
    var rows = keys.map(function (k) { return '<div class="hb"><span>' + esc(k) + '</span><span class="t"><i style="width:' + (sm.svc[k] / mx * 100) + '%;background:var(--blue,#3B82F6)"></i></span><b>' + fmt(sm.svc[k]) + '</b></div>'; }).join('');
    var gen = [4, 5, 6, 7].map(function (g) { return '<li>Wi-Fi ' + g + ': <b>' + fmt(sm.gen[g] || 0) + '</b>' + (g <= 5 ? ' (mời nâng cấp thiết bị)' : '') + '</li>'; }).join('') + '<li>Không rõ modem: <b>' + fmt(sm.gen[0] || 0) + '</b></li>';
    return '<div class="grid g3" style="margin-top:14px"><div class="card"><h3>Khách đang dùng dịch vụ nào</h3><div class="hbars">' + rows + '</div><p class="small muted">' + fmt(sm.multi) + ' khách dùng từ 2 dịch vụ trở lên. Theo từ điển BTC: CURR_* là đang dùng, PAST_* là đã từng dùng; một khách có thể có nhiều hợp đồng.</p></div>' +
      '<div class="card"><h3>2 luồng bán (bộ lọc DW1,2)</h3><ul class="small" style="margin:0;padding-left:18px"><li><b>Bán thêm</b> (Internet bình thường): ' + fmt(sm.flow.ban_them || 0) + ' khách, đủ điều kiện ' + fmt(sm.flowEligible.ban_them || 0) + '</li><li><b>Bán mới, khôi phục</b> (đi vắng, đã chấm dứt, chưa dùng): ' + fmt(sm.flow.ban_moi || 0) + ' khách, đủ điều kiện ' + fmt(sm.flowEligible.ban_moi || 0) + '</li><li>Không có trạng thái Internet: ' + fmt(sm.flow.khong_ro || 0) + ' khách (không tự xếp luồng)</li><li>Điểm Loyalty trên 1.000 (gợi ý đổi điểm mua Camera, thiết bị): <b>' + fmt(sm.loy1000) + '</b></li><li>Có đủ cột chi tiết (CSAT, modem, camera, liên hệ): <b>' + fmt(sm.detail) + '</b>/' + fmt(sm.total) + '</li></ul></div>' +
      '<div class="card"><h3>Đời Wi-Fi của modem</h3><ul class="small" style="margin:0;padding-left:18px">' + gen + '</ul><p class="small muted">Theo danh mục modem trong bộ lọc DW1,2.</p></div></div>';
  }
  /* DW2 phân tích sâu từng khách bằng LLM: tiến độ, chi phí, phân bố mức độ */
  function deepCard(V) {
    var d = V.deep; if (!d) return '';
    var canD = can(V, 'data'), pct0 = d.pool ? Math.min(100, d.done / Math.min(d.pool, d.limit || d.pool) * 100) : 0;
    return '<div class="card" style="margin-top:14px"><h3>DW2 phân tích sâu từng khách (LLM)<span class="sp"></span>' + chip(d.on ? 'Tự chạy: BẬT' : 'Tự chạy: TẮT', d.on ? 'ok' : 'gray') + '</h3>' +
      '<p class="sub">Luật chấm 4 nghiệp vụ chạy cho cả 20.000 khách (0 credit). DW2 dùng thêm LLM đọc hồ sơ ẩn danh của khách đủ điều kiện, điểm cao trước: chọn sản phẩm, mức độ phù hợp, lý do, câu mở lời, lưu ý. Mức "cao" được ưu tiên vào đợt (+12), "thấp" lùi lại (−12); sale thấy kết quả ở Bàn chốt đơn; DW3, DW5 dùng khi soạn tin, kịch bản. Không gửi họ tên, SĐT, giới tính, tuổi.</p>' +
      '<div class="grid g4">' + kpi('Đã phân tích', fmt(d.done) + ' / ' + fmt(Math.min(d.pool, d.limit || d.pool)), 'Giới hạn ' + fmt(d.limit) + ' khách') + kpi('Chi phí', usd(d.cost, 3), 'Trần riêng ' + usd(d.budget, 1)) + kpi('Mức cao / TB / thấp', fmt(d.lvl.cao || 0) + ' / ' + fmt(d.lvl.trung_binh || 0) + ' / ' + fmt(d.lvl.thap || 0), 'Cao được ưu tiên vào đợt') + kpi('Trùng đề xuất luật', d.done ? pct(d.agree / d.done) : '–', 'AI và luật DW2 cùng chọn một sản phẩm') + '</div>' +
      '<div class="tbar" style="margin-top:10px;height:8px;background:var(--gray-bg);border-radius:6px;overflow:hidden"><i style="display:block;height:100%;width:' + pct0 + '%;background:var(--orange)"></i></div>' +
      (canD ? '<div class="row" style="margin-top:10px">' + bb('deep', 'DW2 phân tích 50 khách tiếp theo', 'pri sm', 'data-act="deep" data-n="50"') + '<span class="small muted">Bật tự chạy, đổi giới hạn và trần USD ở Cài đặt vận hành. Chỉ chạy trong giờ thi.</span></div>' : '') + '</div>';
  }
  function vData(V) {
    var sm = V.summary, c = V.cfg;
    var up = API.server ? '<label class="btn pri" style="cursor:pointer">Tải file .xlsx/.csv của BTC<input type="file" accept=".xlsx,.csv" data-act="upload" class="sr"></label>' : '';
    var synth = '<span class="row"><label class="sr" for="synthN">Số khách giả lập</label><select id="synthN" class="inp" style="width:auto">' + [2000, 5000, 20000].map(function (n) { return '<option value="' + n + '"' + (n === 5000 ? ' selected' : '') + '>' + fmt(n) + ' khách</option>'; }).join('') + '</select>' + bb('synth', 'Sinh dữ liệu giả lập', '', 'data-act="synth"') + '</span>';
    var clr = sm && can(V, 'data') ? bb('clrdata', 'Xóa tệp dữ liệu', 'ghost', 'data-act="clrdata"') : '';
    var head = '<div class="page-h"><div><h2>Dữ liệu và phân tích (DW1, DW2)</h2><p>Tệp dữ liệu BTC chỉ giữ trong bộ nhớ của Hub, <b>không lưu xuống ổ đĩa</b>; khởi động lại Hub thì tải file lên lại. LLM không nhận họ tên, số điện thoại, giới tính, nhóm tuổi. DW2 chấm điểm bằng luật nghiệp vụ, không tốn credit.</p></div><span class="sp"></span><div class="row">' + up + clr + synth + '</div></div>';
    var sp = V.srcPrev;
    if (!sm) return head + '<div class="empty">' + (sp ? 'Tệp dữ liệu BTC không lưu trên ổ đĩa' + (sp.cleared ? ' và đã được xóa lúc ' + dmyhms(sp.cleared) : ', Hub vừa khởi động lại') + '. Lần trước: "' + esc(sp.name || '') + '", ' + fmt(sp.rows || 0) + ' khách. Bấm <b>Tải file .xlsx/.csv của BTC</b> để nạp lại. Đợt, khách đã giao và lịch sử liên hệ vẫn giữ nguyên.' : 'Chưa có dữ liệu.') + '</div>';
    var tot = Math.max(1, sm.eligible), bars = H.PRODUCT_KEYS.map(function (k) { var n = sm.byBest[k] || 0; return '<div class="hb"><span>' + H.PRODUCTS[k].short + '</span><span class="t"><i class="c-' + k + '" style="width:' + (n / tot * 100) + '%"></i></span><b class="num">' + fmt(n) + '</b></div>'; }).join('');
    var any = H.PRODUCT_KEYS.map(function (k) { var n = sm.byAny[k] || 0; return '<div class="hb"><span>' + H.PRODUCTS[k].short + '</span><span class="t"><i class="c-' + k + '" style="width:' + (n / Math.max(1, sm.total) * 100) + '%;opacity:.55"></i></span><b class="num">' + fmt(n) + '</b></div>'; }).join('');
    var hm = Math.max.apply(null, sm.hist.concat([1])), hist = '<div style="display:flex;gap:8px;align-items:flex-end;height:120px">' + sm.hist.map(function (n, i) { return '<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;height:100%;justify-content:flex-end"><span class="small">' + fmt(n) + '</span><i style="display:block;width:100%;height:' + Math.max(2, n / hm * 80) + '%;background:var(--orange);border-radius:6px 6px 0 0;opacity:' + (0.35 + i * 0.16) + '"></i><span class="small muted">' + (i * 20) + '–' + (i * 20 + 19) + '</span></div>'; }).join('') + '</div>';
    var excl = Object.keys(sm.exclReasons).map(function (r) { return '<li>' + esc(r) + ': <b>' + fmt(sm.exclReasons[r]) + '</b></li>'; }).join('') || '<li>Không có</li>';
    var q = c.quota;
    var wave = '<div class="card"><h3>Tạo đợt tiếp cận mới</h3><p class="sub">DW2 chọn khách điểm cao nhất chưa từng liên hệ, theo hạn mức từng nghiệp vụ; DW1 chỉ lấy số cho đúng các khách này.</p><div class="grid g-auto" style="grid-template-columns:repeat(auto-fit,minmax(120px,1fr))"><label class="field"><span>Số khách mỗi đợt</span><input id="wSize" type="number" min="10" max="5000" value="' + c.waveSize + '"></label>' +
      H.PRODUCT_KEYS.map(function (k) { return '<label class="field"><span>Hạn mức ' + H.PRODUCTS[k].short + '</span><input id="q_' + k + '" type="number" min="0" value="' + (q[k] || 0) + '"></label>'; }).join('') + '</div><div class="row" style="margin-top:12px">' + bb('wave', 'Tạo đợt và lấy số liên hệ', 'pri', 'data-act="wave"') + '<span class="small muted">Đã có ' + V.waves.length + ' đợt · ' + fmt(V.kpi.picked) + ' khách đã chọn</span></div></div>';
    var top = V.top.length ? '<div class="tbl-wrap"><table><thead><tr><th>Mã khách</th><th>Đề xuất</th><th class="num">Điểm</th><th>Lý do chính</th><th>Trạng thái</th></tr></thead><tbody>' + V.top.map(function (t) {
      return '<tr><td class="mono">' + esc(t.id) + '</td><td>' + pchip(t.best) + (t.combo ? ' + ' + pchip(t.combo) : '') + '</td><td class="num"><b>' + t.score + '</b></td><td class="small">' + esc((t.why || []).slice(0, 3).join(' · ')) + '</td><td>' + (t.picked ? chip('Đã chọn', 'ok') : chip('Chưa', 'gray')) + '</td></tr>';
    }).join('') + '</tbody></table></div>' : '';
    return head + '<div class="grid g4">' + kpi('Tổng khách', fmt(sm.total), esc(V.src ? V.src.name : '')) + kpi('Loại khỏi tệp', fmt(sm.excluded), 'CSAT 1–2, thiếu mã, không có hợp đồng') + kpi('Đủ điều kiện', fmt(sm.eligible), 'Có ít nhất 1 nghiệp vụ ≥ 40 điểm') + kpi('Bán được combo', fmt(sm.combo), 'Một lead ra nhiều đơn', 'hl') + '</div>' +
      '<div class="grid g3" style="margin-top:14px"><div class="card"><h3>Nghiệp vụ đề xuất tốt nhất</h3><div class="hbars">' + bars + '</div></div><div class="card"><h3>Khách phù hợp từng nghiệp vụ</h3><div class="hbars">' + any + '</div><p class="small muted">Một khách có thể hợp nhiều nghiệp vụ.</p></div><div class="card"><h3>Phân bố điểm</h3>' + hist + '<ul class="small" style="margin:10px 0 0;padding-left:18px">' + excl + '</ul></div></div>' +
      svcProfile(V) + deepCard(V) +
      '<div style="margin-top:14px">' + wave + '</div>' +
      '<div class="card" style="margin-top:14px"><h3>Luật chấm điểm của DW2</h3><div class="grid g2 small">' + H.PRODUCT_KEYS.map(function (k) { return '<div><b>' + pchip(k) + ' ' + H.PRODUCTS[k].name + '</b><div class="muted">' + esc(H.PRODUCTS[k].desc) + '</div></div>'; }).join('') + '</div><p class="small muted" style="margin-top:10px">Giảm ưu tiên khách đã bị liên hệ rất nhiều. Loại khách CSAT mức 1–2 vì BTC không ghi nhận. Ngưỡng đề xuất 40 điểm, combo khi nghiệp vụ thứ hai từ 50 điểm.</p></div>' +
      (top ? '<div class="card" style="margin-top:14px"><h3>60 khách điểm cao nhất</h3>' + top + '</div>' : '');
  }

  /* ---------- 4. Nội dung và chiến dịch ---------- */
  var WSTEP = [['lay_lien_he', 'Lấy liên hệ'], ['cho_noi_dung', 'Soạn nội dung'], ['cho_duyet', 'Duyệt'], ['dang_cham', 'Đang gọi chốt']];
  function vCamp(V) {
    var head = '<div class="page-h"><div><h2>Nội dung và chiến dịch (DW3, DW4)</h2><p>DW3 soạn 1 mẫu cho mỗi phân khúc, không phải mỗi khách: đúng thông điệp mà tiết kiệm credit. DVKH duyệt, DW7 kiểm tuân thủ, rồi DW4 gửi Zalo trong khung 9:00–20:00.</p></div></div>';
    if (!V.waves.length) return head + '<div class="empty">Chưa có đợt nào. <button class="btn sm pri" data-go="du-lieu">Tạo đợt</button></div>' + sopCards(V);
    var waves = V.waves.slice().reverse();
    var sel = UI.waveSel && V.waves.some(function (w) { return w.id === UI.waveSel; }) ? UI.waveSel : waves[0].id, w = V.waves.filter(function (x) { return x.id === sel; })[0];
    var tabs = '<div class="row" role="tablist" style="margin-bottom:12px">' + waves.map(function (x) { return '<button role="tab" class="btn sm' + (x.id === sel ? ' pri' : '') + '" aria-selected="' + (x.id === sel) + '" data-act="wavesel" data-id="' + x.id + '">' + x.id + ' · ' + x.size + ' khách</button>'; }).join('') + '</div>';
    var si = WSTEP.map(function (s) { return s[0]; }).indexOf(w.status);
    var steps = '<ol class="steps">' + WSTEP.map(function (s, i) { return '<li class="' + (i < si ? 'done' : i === si ? 'now' : '') + '">' + (i + 1) + '. ' + s[1] + '</li>'; }).join('') + '</ol>';
    var tp = V.tpls.filter(function (t) { return t.wave === w.id; });
    var approver = H.acc(actor(V));
    var cards = tp.length ? tp.map(function (t) {
      var st = { cho_duyet: ['Chờ duyệt', 'warn'], da_duyet: ['Đã duyệt', 'ok'], bi_chan: ['DW7 chặn', 'bad'], loi: ['Lỗi soạn', 'bad'] }[t.status] || [t.status, 'gray'];
      var issues = t.check && t.check.issues.length ? '<ul class="small" style="margin:6px 0;padding-left:18px">' + t.check.issues.map(function (x) { return '<li class="' + (x.level === 'block' ? '' : 'muted') + '">' + esc((x.part ? x.part + ': ' : '') + x.msg) + '</li>'; }).join('') + '</ul>' : (t.check ? '<p class="small" style="color:var(--ok);margin:6px 0">DW7: không phát hiện vi phạm.</p>' : '');
      var camp = V.camps.filter(function (c) { return c.tpl === t.id; })[0], tposts = V.posts.filter(function (p) { return p.tpl === t.id; });
      /* lượt đăng đại diện cho mẫu: lượt thành công nếu có, không thì lượt MỚI NHẤT (trước đây lấy lượt đầu tiên nên vẫn hiện lỗi cũ sau khi đăng lại thành công) */
      var post = tposts.filter(function (p) { return p.ok; }).slice(-1)[0] || tposts.slice(-1)[0];
      return '<div class="card"><h3>' + pchip(t.product) + (t.combo ? ' + ' + pchip(t.combo) : '') + ' <span class="small muted">' + t.count + ' khách · ' + t.id + '</span><span class="sp"></span>' + chip(st[0], st[1]) + '</h3>' +
        (t.err ? '<p class="small" style="color:var(--bad)">' + esc(t.err) + '</p>' : '') +
        '<label class="field"><span>Tin Zalo (mẫu soạn)</span><textarea id="tx_' + t.id + '" rows="5"' + (t.status === 'da_duyet' ? ' readonly' : '') + '>' + esc(t.text) + '</textarea></label>' +
        (/@(gender|name)/i.test(t.text || '') ? '<p class="small muted" style="margin:4px 0 0"><b>Khách nhận:</b> ' + esc(H.zaloText(t.text)) + '</p>' : '') +
        '<details class="help" style="margin-top:8px"><summary>Bài Fanpage kèm theo</summary><p style="white-space:pre-wrap;margin:8px 0 0">' + esc(t.post) + '</p></details>' + issues +
        '<div class="row" style="margin-top:8px">' + (t.status === 'cho_duyet' || t.status === 'bi_chan' ? bb('ap' + t.id, 'Duyệt (' + esc(approver) + ')', 'pri sm', 'data-act="approve" data-id="' + t.id + '"') : '') +
        (t.status === 'da_duyet' && (!post || (!post.ok && !post.unknown)) ? bb('fb' + t.id, post ? 'Đăng lại Fanpage' : 'Đăng Fanpage', 'sm', 'data-act="fbpost" data-id="' + t.id + '"') : '') +
        '<span class="sp"></span><span class="small muted">Chi phí soạn ' + usd(t.cost, 4) + (camp ? ' · Zalo: ' + camp.n + ' khách (' + (camp.status === 'da_tao' ? 'đã tạo' : 'lỗi') + ')' : '') + (post ? ' · Fanpage: ' + (post.ok ? 'đã đăng' + (post.pageName ? ' lên ' + esc(post.pageName) : '') : post.unknown ? 'chưa rõ (kiểm tra trên SOP trước khi đăng lại)' : 'lỗi' + (post.resp && (post.resp.desc || post.resp.status) ? ': ' + esc(String(post.resp.desc || post.resp.status)).slice(0, 160) : '') + (post.resp && post.resp.tracing ? ' · tracing ' + esc(post.resp.tracing) : '')) : '') + '</span></div></div>';
    }).join('') : '<div class="empty">Chưa có mẫu cho đợt này.</div>';
    var zWait = V.cus.filter(function (c) { return c.wave === w.id && c.zaloWait; }).length;
    var actions = '<div class="row">' + (w.status === 'cho_noi_dung' || (w.status === 'cho_duyet' && !tp.some(function (t) { return t.status !== 'loi'; })) ? bb('content', 'DW3 soạn nội dung', 'pri', 'data-act="content" data-id="' + w.id + '"') : '') +
      (w.status === 'cho_duyet' ? bb('launch', 'Gửi Zalo và giao sale', 'pri', 'data-act="launch" data-id="' + w.id + '" data-ch="zalo"') + bb('launch2', 'Chỉ giao sale gọi điện', '', 'data-act="launch" data-id="' + w.id + '" data-ch="call"') : '') +
      (w.status !== 'cho_duyet' && zWait ? bb('launch3', 'Gửi tiếp Zalo (' + zWait + ' khách chờ hạn mức)', 'pri', 'data-act="launch" data-id="' + w.id + '" data-ch="zalo"') : '') +
      (V.sop ? '<span class="small muted">Zalo hôm nay: còn ' + V.sop.room + ' tin trên ' + V.sop.zalo.list.length + ' page (tối đa ' + V.sop.cap + '/page)' + (zWait ? ' · ' + zWait + ' khách chờ' : '') + '</span>' : '') + '</div>';
    var bp = Object.keys(w.byProduct).map(function (k) { return pchip(k) + ' ' + w.byProduct[k]; }).join(' ');
    return head + tabs + '<div class="card"><h3>Đợt ' + w.id + '<span class="sp"></span>' + steps + '</h3><div class="row small">' + bp + '<span class="muted">· Có số: ' + w.contacts + '/' + w.size + ' · Tạo lúc ' + dmy(w.t) + ' ' + hhmm(w.t) + '</span></div><div style="margin-top:12px">' + actions + '</div></div>' +
      '<div class="grid g2" style="margin-top:14px">' + cards + '</div>' + sopCards(V);
  }
  /* Theo dõi chiến dịch Zalo (campaigns/detail, change-status) và Chatbot Fanpage (fb/posts/list, detail) */
  var INTENT = { chen_lenh: ['Nghi chèn lệnh', 'bad'], hoi_gia: ['Hỏi giá', 'info'], quan_tam: ['Quan tâm', 'ok'], khieu_nai: ['Khiếu nại', 'bad'], dong_y_mua: ['Muốn mua', 'ok'], tu_choi: ['Từ chối', 'gray'], hoi_ky_thuat: ['Hỏi kỹ thuật', 'info'], khac: ['Khác', 'gray'] };
  /* lịch gửi SOP lưu dạng UTC 'yyyy-MM-dd HH:mm:ss' → hiện giờ VN */
  function schedVN(sc) {
    if (!sc || !sc.start_time_frame) return '<span class="muted">–</span>';
    var vn = function (s) { var t = Date.parse(String(s).replace(' ', 'T') + 'Z'); return isNaN(t) ? esc(s) : hhmm(t); };
    return vn(sc.start_time_frame) + ' → ' + vn(sc.end_time_frame) + ' ' + dmy(Date.parse(String(sc.start_time_frame).replace(' ', 'T') + 'Z'));
  }
  function sopCards(V) {
    var cs = V.camps.filter(function (c) { return c.status !== 'loi'; }), canL = can(V, 'launch'), canC = can(V, 'content');
    var camp = '<div class="card"><h3>Chiến dịch Zalo đã tạo (SOP)<span class="sp"></span>' + (canL && cs.length ? bb('campsync', 'Kiểm tra trạng thái', 'sm', 'data-act="campsync"') + bb('camppause', 'Tạm dừng tất cả', 'sm danger', 'data-act="camppause" data-v="1"') + bb('campresume', 'Chạy lại', 'sm', 'data-act="camppause" data-v="0"') : '') + '</h3>' +
      (V.camps.length ? '<div class="tbl-wrap"><table><thead><tr><th>Lúc tạo</th><th>Lịch gửi (giờ VN)</th><th>Chiến dịch</th><th>Page Zalo</th><th>Khách</th><th>Mã SOP</th><th>Trạng thái</th></tr></thead><tbody>' + V.camps.slice().reverse().slice(0, 20).map(function (c) {
        return '<tr><td class="nowrap">' + hhmm(c.t) + ' ' + dmy(c.t) + '</td><td class="nowrap small">' + schedVN(c.schedule) + '</td><td class="small">' + esc(c.name) + '</td><td class="small">' + esc(c.pageName || c.page || '–') + (c.owner ? '<div class="muted">' + esc(c.owner) + '</div>' : '') + '</td><td class="num">' + c.n + '</td><td class="mono small">' + esc(c.campId || '–') + '</td><td>' + (c.status === 'loi' ? chip('Lỗi tạo', 'bad') : c.paused ? chip('Đã tạm dừng', 'warn') : chip(c.state || 'Đã tạo, chờ SOP gửi', c.state && /done|finish|complete/i.test(c.state) ? 'ok' : 'info')) + (c.resp && c.resp.tracing ? '<div class="small muted mono">tracing ' + esc(c.resp.tracing) + '</div>' : '') + '</td></tr>';
      }).join('') + '</tbody></table></div>' : '<p class="muted small">Chưa có chiến dịch. Tạo ở bước "Gửi Zalo và giao sale".</p>') +
      '<p class="small muted" style="margin:8px 0 0">SOP xử lý bất đồng bộ (status 202). Hết thời gian chờ thì hệ thống kiểm tra campaigns/list, không tự gửi lại để tránh tạo trùng. Tạm dừng dùng khi phát hiện nội dung sai (bước Cô lập).</p></div>';
    var tplOf = {}; V.tpls.forEach(function (t) { tplOf[t.id] = t; });
    var posts = '<div class="card"><h3>Bài Fanpage đã đăng (SOP)</h3>' +
      (V.posts.length ? '<div class="tbl-wrap"><table><thead><tr><th>Lúc</th><th>Mẫu</th><th>Fanpage</th><th>Kết quả</th></tr></thead><tbody>' + V.posts.slice().reverse().slice(0, 20).map(function (p) {
        var t = tplOf[p.tpl];
        return '<tr><td class="nowrap">' + hhmm(p.t) + ' ' + dmy(p.t) + '</td><td class="small">' + esc(p.tpl) + (t ? ' · ' + pchip(t.product) : '') + '</td><td class="small">' + (p.pageName ? '<b>' + esc(p.pageName) + '</b>' : '<span class="muted">Kênh ở Cài đặt</span>') + (p.page ? '<div class="muted mono">' + esc(p.page) + '</div>' : '') + (p.email ? '<div class="muted">' + esc(p.email) + '</div>' : '') + '</td><td>' +
          (p.ok ? chip('Đã đăng', 'ok') : p.unknown ? chip('Chưa rõ, kiểm tra SOP', 'warn') : chip('Lỗi', 'bad') + (p.resp && p.resp.desc ? '<div class="small" style="color:var(--bad)">' + esc(String(p.resp.desc).slice(0, 120)) + '</div>' : '')) + (p.resp && p.resp.tracing ? '<div class="small muted mono">tracing ' + esc(p.resp.tracing) + '</div>' : '') + '</td></tr>';
      }).join('') + '</tbody></table></div>' : '<p class="muted small">Chưa đăng bài nào. Bấm "Đăng Fanpage" trên mẫu đã duyệt; mỗi bài lên Fanpage kế tiếp (xoay vòng).</p>') + '</div>';
    var IN = V.inbox || [];
    var bot = '<div class="card"><h3>Chatbot Fanpage (DW5)<span class="sp"></span>' + (canC ? bb('fbinbox', 'Đọc bình luận mới', 'sm pri', 'data-act="fbinbox"') : '') + '</h3><p class="small muted" style="margin:0 0 10px">DW5 đọc bình luận trên các bài Fanpage của đội, nhận diện ý định, soạn câu trả lời để DVKH dán trên SOP Chat. Khách tự để lại số: bấm "Đưa vào hàng gọi", DW6 giao sale như khách trong tệp.</p>' +
      (IN.length ? '<div class="inbox">' + IN.slice(0, 30).map(function (x) {
        var it = INTENT[x.intent] || INTENT.khac;
        return '<div class="ib"><div class="row small"><b>' + esc(x.from || 'Khách') + '</b>' + chip(it[0], it[1]) + pchip(x.product) + (x.phone ? chip('Có số ' + x.phone, 'ok') : '') + (x.status === 'da_tao_khach' ? chip('Đã vào hàng gọi ' + (x.cus || ''), 'info') : '') + '<span class="sp"></span><span class="muted">' + hhmm(x.t) + '</span></div>' +
          '<p class="ib-t">' + esc(x.text) + '</p>' + (x.reply ? '<div class="ib-r"><b>Gợi ý trả lời:</b> ' + esc(x.reply) + (x.handover ? ' ' + chip('Chuyển CSKH', 'bad') : '') + (x.warn ? '<div class="small muted">' + esc(x.warn) + '</div>' : '') + '</div>' : '') +
          (canC ? '<div class="row">' + bb('ibr' + x.id, x.reply ? 'Soạn lại' : 'DW5 soạn trả lời', 'sm', 'data-act="ibreply" data-id="' + esc(x.id) + '"') + (x.reply ? '<button class="btn sm" data-act="ibcopy" data-id="' + esc(x.id) + '">Sao chép</button>' : '') + (x.phone && x.status !== 'da_tao_khach' ? bb('ibl' + x.id, 'Đưa vào hàng gọi', 'sm pri', 'data-act="iblead" data-id="' + esc(x.id) + '"') : '') + '</div>' : '') + '</div>';
      }).join('') + '</div>' : '<p class="muted small">Chưa có bình luận. Đăng bài Fanpage từ mẫu đã duyệt rồi bấm "Đọc bình luận mới".</p>') + '</div>';
    return '<div class="grid g2" style="margin-top:14px">' + camp + posts + bot + '</div>';
  }

  /* ---------- 5. Bàn chốt đơn ---------- */
  function vConsole(V) {
    var sales = callersOf(V);
    var meU = actor(V), locked = meU.role !== 'lead' && meU.role !== 'cs';
    if (locked) UI.sale = meU.id;
    if (!UI.sale && sales.some(function (s) { return s.id === meU.id; })) UI.sale = meU.id; /* người có khách: mặc định mở bàn của mình */
    if (!UI.sale || !sales.some(function (s) { return s.id === UI.sale; })) UI.sale = sales[0] ? sales[0].id : null;
    var mine = V.cus.filter(function (c) { return c.sale === UI.sale; });
    var nowT = Date.now(), qRank = function (c) {
      if (!V.outcomes[c.status] && !(c.contacts > 0) && c.status !== 'da_gui_tin') return 0; /* chưa liên hệ */
      if (c.status === 'hen_lai' && c.nextCallAt && c.nextCallAt <= nowT) return 1;        /* hẹn gọi lại đã đến giờ */
      if (!V.outcomes[c.status]) return 2;                                                   /* đã nhắn Zalo, chờ khách trả lời */
      if (c.status === 'khong_nghe') return 3;                                               /* không nghe máy, gọi lại sau */
      return 4;                                                                              /* hẹn gọi lại chưa tới giờ */
    };
    var open = mine.filter(function (c) { return !c.signed && (!V.outcomes[c.status] || c.status === 'hen_lai' || c.status === 'khong_nghe'); }).sort(function (a, b) {
      var ra = qRank(a), rb = qRank(b); if (ra !== rb) return ra - rb;
      if (ra === 0) { var da = a.dueAt || Infinity, db = b.dueAt || Infinity; if (da !== db) return da - db; } /* quá hạn, sắp hết hạn trước */
      if (ra === 1 || ra === 4) return (a.nextCallAt || 0) - (b.nextCallAt || 0);
      return b.score - a.score;
    });
    var done = mine.filter(function (c) { return open.indexOf(c) < 0; });
    if (!UI.cur || !mine.some(function (c) { return c.id === UI.cur; })) UI.cur = open[0] ? open[0].id : (mine[0] ? mine[0].id : null);
    var cs = sales.filter(function (x) { return x.id === UI.sale; })[0];
    var pick = '<div class="row salepick">' + photo(cs, 46) + '<label class="field" style="min-width:220px"><span>Đang xem bàn của</span><select data-act="salesel" class="inp">' + sales.map(function (s) { var n = V.cus.filter(function (c) { return c.sale === s.id && !c.signed && !V.outcomes[c.status]; }).length; return '<option value="' + s.id + '"' + (s.id === UI.sale ? ' selected' : '') + '>' + esc(H.acc(s)) + ' · ' + n + ' chờ gọi</option>'; }).join('') + '</select></label></div>';
    if (locked) pick = '<div class="row salepick">' + photo(meU, 46) + '<div><span class="small muted">Bàn chốt đơn của</span><div><b>' + esc(meU.name) + '</b></div></div></div>';
    var head = '<div class="page-h"><div><h2>Bàn chốt đơn (DW5, DW6 + sale, kỹ thuật)</h2><p class="hide-sm">DW6 giao khách theo tải, điểm cao gọi trước. Mở khách là có kịch bản riêng; khách hỏi gì, gõ vào ô gợi ý để DW5 đề xuất câu trả lời. Sale là người quyết và chịu trách nhiệm cuộc gọi.</p></div><span class="sp"></span>' + pick + '</div>';
    if (!mine.length) return head + '<div class="empty">Chưa có khách được giao. Gửi một đợt ở mục Nội dung và chiến dịch.</div>';
    var q = function (c) {
      var due = c.dueAt ? c.dueAt - Date.now() : null, late = due != null && due < 0 && !V.outcomes[c.status];
      return '<button class="qi" data-act="cur" data-id="' + c.id + '"' + (c.id === UI.cur ? ' aria-current="true"' : '') + '><span class="nm mono">' + esc(c.id) + '</span><span>' + (c.signed ? chip('Đã ký HD', 'ok') : V.outcomes[c.status] ? chip(V.outcomes[c.status][0], V.outcomes[c.status][1]) : '<span class="sla' + (late ? ' late' : '') + '">' + (due == null ? '' : late ? 'Quá hạn ' + Math.round(-due / 60e3) + 'p' : 'Còn ' + Math.round(due / 60e3) + 'p') + '</span>') + '</span><span class="ds">' + (c.lane === 'ngoai' ? chip(c.ext ? V.channelNames[c.ext.channel] || 'Lead ngoài' : 'Lead ngoài', 'info') + ' ' : chip('Tệp BTC', 'ok') + ' ') + pchip(c.best) + (c.combo ? ' + ' + pchip(c.combo) : '') + ' · ' + c.score + ' điểm · ' + esc((c.why || [])[0] || '') + '</span></button>';
    };
    var oB = open.filter(function (c) { return c.lane !== 'ngoai'; }), oN = open.filter(function (c) { return c.lane === 'ngoai'; });
    var sec = function (t, arr, hint) { return arr.length ? '<div class="qsec"><span>' + t + ' · ' + arr.length + '</span><span class="muted">' + hint + '</span></div>' + arr.map(q).join('') : ''; };
    var list = '<div class="card qcard"><h3>Hàng đợi<span class="sp"></span><span class="small muted">' + open.length + ' chờ · ' + done.length + ' xong</span></h3><div class="queue">' + sec('Tệp dữ liệu BTC', oB, '+1,5 điểm/đơn') + sec('Lead ngoài', oN, 'Google Sheet, Ads, website') + (done.length ? '<div class="small muted" style="margin:8px 2px 2px">Đã xử lý</div>' + done.map(q).join('') : '') + '</div></div>';
    var c = mine.filter(function (x) { return x.id === UI.cur; })[0];
    var strip = open.length > 1 ? '<div class="qstrip" role="tablist" aria-label="Chọn khách nhanh">' + open.map(function (o) { var due = o.dueAt ? o.dueAt - Date.now() : null, late = due != null && due < 0; return '<button class="qs" role="tab" data-act="cur" data-id="' + o.id + '"' + (o.id === UI.cur ? ' aria-current="true"' : '') + '><b class="mono">' + esc(o.id.slice(-6)) + '</b><span>' + pchip(o.best) + '</span><span class="sla' + (late ? ' late' : '') + '">' + (due == null ? o.score + ' điểm' : late ? 'Quá ' + Math.round(-due / 60e3) + 'p' : 'Còn ' + Math.round(due / 60e3) + 'p') + '</span></button>'; }).join('') + '</div>' : '';
    return head + strip + '<div class="console">' + list + (c ? detail(V, c) : '<div class="empty">Chọn một khách.</div>') + '</div>';
  }
  /* Số HĐ hợp lệ: liền một chuỗi, có cả chữ và số (DAAAR8509, sgafz6133). Ghi chú gõ nhầm vào cột HĐ ("ko có nhu cầu", "CÂN NHẮC") thì không phải. */
  function isHd(v) { return H.isHd ? H.isHd(v) : !!v; }
  /* Kênh SOP: chọn page Zalo, Fanpage từ danh sách SOP trả về; chọn là lưu ngay (không chờ nút Lưu cuối trang) */
  function sopCard(V, c) {
    var sp = UI.sopPages || {}, saved = c.sopPageList || { zalo: [], fb: [] };
    var zl = (sp.zalo && sp.zalo.length ? sp.zalo : saved.zalo) || [], fl = (sp.fb && sp.fb.length ? sp.fb : saved.fb) || [];
    var sel = function (id, cur, list, kind) {
      if (!list.length) return '<input id="' + id + '" value="' + esc(cur || '') + '" placeholder="Bấm Lấy page từ SOP" data-act="sopset" data-k="' + id + '">';
      var has = list.some(function (x) { return String(x.id) === String(cur); });
      return '<select id="' + id + '" data-act="sopset" data-k="' + id + '"><option value="">-- Chọn ' + kind + ' --</option>' + (cur && !has ? '<option value="' + esc(cur) + '" selected>' + esc(cur) + ' (không có trong danh sách SOP)</option>' : '') +
        list.map(function (x) { return '<option value="' + esc(x.id) + '"' + (String(x.id) === String(cur) ? ' selected' : '') + '>' + esc(x.name) + ' · ' + esc(x.id) + '</option>'; }).join('') + '</select>';
    };
    var st = function (ok, t) { return chip(t, ok ? 'ok' : 'bad'); };
    var status = '<div class="row" style="margin-top:8px">' + st(!!c.sopEmail, c.sopEmail ? 'Email SOP đã lưu' : 'Chưa có email SOP') + st(!!c.zaloPageId, c.zaloPageId ? 'Zalo đã lưu: ' + c.zaloPageId : 'Chưa chọn page Zalo') + st(!!c.fbPageId, c.fbPageId ? 'Fanpage đã lưu: ' + c.fbPageId : 'Chưa chọn Fanpage') + '</div>';
    var tz = V.sop && V.sop.zalo, tf = V.sop && V.sop.fb, team = (tz && tz.team) || (tf && tf.team);
    return '<div class="card" style="margin-top:14px" id="sopCard"><h3>Kênh SOP<span class="sp"></span><span class="small muted">Chọn là tự lưu</span></h3>' +
      '<p class="small" style="margin:0 0 10px' + (team ? ';color:var(--warn)' : '') + '">' + (team ? '<b>Đang dùng kênh của đội</b> (Quản trị hệ thống → Kênh Zalo và Fanpage của đội): ' + tz.list.length + ' page Zalo, ' + tf.list.length + ' Fanpage đang bật, xoay vòng khi gửi. Thẻ này chỉ dùng khi đội chưa có kênh nào.' : 'Đội chưa có kênh nào: DW4 dùng email và page ở thẻ này. Lấy kênh của cả đội ở Quản trị hệ thống → nút Lấy thông tin Zalo và Fanpage.') + '</p><div class="grid g3">' +
      '<label class="field"><span>Email FTEL đã kết nối SOP</span><input id="sopEmail" type="email" value="' + esc(c.sopEmail) + '" placeholder="ten@fpt.com" data-act="sopset" data-k="sopEmail"></label>' +
      '<label class="field"><span>Page Zalo (gửi tin, chiến dịch Zalo)</span>' + sel('zaloPageId', c.zaloPageId, zl, 'page Zalo') + '</label>' +
      '<label class="field"><span>Fanpage (đăng bài, đọc bình luận)</span>' + sel('fbPageId', c.fbPageId, fl, 'Fanpage') + '</label></div>' + status +
      '<div class="row" style="margin-top:8px">' + bb('soppages', 'Lấy page từ SOP', 'sm', 'data-act="soppages"') + '<span class="small muted">Gọi ai_thuc_chien/pages và fb/pages bằng email ở trên. Có 1 page thì tự chọn; nhiều page thì chọn trong ô, chọn xong tự lưu.' + (saved.at ? ' Lấy lần cuối ' + dmyhms(saved.at) + '.' : '') + '</span></div>' +
      (sp.note ? '<p class="small" style="margin:6px 0 0;color:var(--bad)"><b>' + esc(sp.note) + '</b></p>' : '') +
      [sp.zaloErr && 'Zalo lỗi: ' + sp.zaloErr, sp.fbErr && 'Fanpage lỗi: ' + sp.fbErr, sp.zaloHint, sp.fbHint].filter(Boolean).map(function (t) { return '<p class="small" style="margin:6px 0 0;color:var(--bad)">' + esc(t) + '</p>'; }).join('') + '</div>';
  }
  /* Sao chép chữ: navigator.clipboard chỉ chạy trên https/localhost; mở Hub qua http://IP thì dùng cách dự phòng execCommand */
  function callersOf(V) { var pm = V.cfg.perms || {}; return V.cfg.roster.filter(function (u) { return u.role !== 'lead' && u.on !== false && (((pm[u.role] || []).indexOf('sell') > -1) || (u.extra || []).indexOf('sell') > -1); }); }
  /* Che số điện thoại trong chữ hiển thị (xem trước khi nạp, ghi chú): 0912345678 → 091****678 */
  function maskPhones(v) { return String(v == null ? '' : v).replace(/(\+?84|0)(\d[\d .-]{7,12}\d)/g, function (m) { var d = m.replace(/\D/g, ''); return d.length >= 9 && d.length <= 12 ? d.slice(0, 3) + '****' + d.slice(-3) : m; }); }
  function touchDev() { return !!(window.matchMedia && matchMedia('(pointer:coarse)').matches); }
  function copyText(text, okMsg) {
    var fallback = function () {
      var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;font-size:16px';
      document.body.appendChild(ta); ta.focus(); ta.select(); try { ta.setSelectionRange(0, text.length); } catch (e) {}
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
      if (ok) toast(okMsg); else { window.prompt('Trình duyệt chặn sao chép tự động. Giữ hoặc bấm Ctrl+C để sao chép:', text); }
    };
    if (!text) return toast('Chưa có nội dung để sao chép', true);
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(function () { toast(okMsg); }, fallback); else fallback();
  }
  function arr(x) { return Array.isArray(x) ? x : String(x || '').split(/\n+/).map(function (s) { return s.replace(/^\s*\d+[.)]\s*/, ''); }).filter(Boolean); }
  /* Tin Zalo riêng: DW3 soạn, sale gửi từ Zalo cá nhân của mình (khách trả lời thì đúng người đó chăm sóc) */
  function zaloCard(V, c) {
    var full = c.phone && String(c.phone).indexOf('*') < 0, sender = c.zaloBy && V.cfg.roster.filter(function (u) { return u.id === c.zaloBy; })[0];
    var flow = c.flow ? chip(c.flow === 'ban_them' ? 'Luồng bán thêm' : 'Luồng bán mới, khôi phục', 'info') + ' ' : '';
    var hints = (c.hints || []).map(function (h) { return '<li>' + esc(h) + '</li>'; }).join('');
    var body = c.msg ? '<div class="script"><div style="white-space:pre-wrap">' + esc(c.msg.text) + '</div></div>' + (c.msg.warn ? '<p class="small" style="margin:6px 0 0">' + chip('DW7: ' + c.msg.warn.join('; '), 'warn') + '</p>' : '') +
      '<div class="row" style="margin-top:8px"><button class="btn sm" data-act="msgcopy" data-id="' + esc(c.id) + '">Sao chép tin</button>' + (full ? '<button class="btn sm pri" data-act="zaloopen" data-id="' + esc(c.id) + '">' + (touchDev() ? 'Mở Zalo' : 'Sao chép số cho Zalo PC') + '</button>' : '<span class="small muted">Bấm "Hiện số để gọi" để mở Zalo</span>') +
      (sender ? chip('Đã gửi từ Zalo của ' + H.acc(sender), 'ok') : bb('zs' + c.id, 'Đã gửi Zalo', 'sm', 'data-act="zalosent" data-id="' + esc(c.id) + '"')) + '</div>'
      : '<div class="row">' + bb('pm' + c.id, 'DW3 soạn tin Zalo riêng', 'pri', 'data-act="personal" data-id="' + esc(c.id) + '"') + '<span class="small muted">Khoảng $0,001 mỗi tin</span></div>';
    return '<div class="card"><h3>Tin Zalo riêng (DW3)<span class="sp"></span>' + flow + '</h3>' + (hints ? '<ul class="small" style="margin:0 0 8px;padding-left:18px">' + hints + '</ul>' : '') + body +
      '<p class="small muted" style="margin:8px 0 0">' + (touchDev() ? 'Sao chép tin, bấm Mở Zalo, dán và gửi, rồi bấm "Đã gửi Zalo".' : 'Trên máy tính: sao chép tin, bấm "Sao chép số cho Zalo PC", mở app Zalo PC, dán số vào ô Tìm kiếm, dán tin và gửi, rồi bấm "Đã gửi Zalo". Không mở zalo.me trên trình duyệt: Zalo sẽ bắt xác minh chống spam.') + ' Khách trả lời thì chính bạn chăm sóc tiếp; dán câu khách hỏi vào ô bên dưới để DW5 gợi ý. <b>Tránh bị Zalo chặn:</b> gọi điện trước khi nhắn, không nhắn liên tục nhiều khách lạ trong thời gian ngắn (giãn cách vài phút).</p></div>';
  }
  function detail(V, c) {
    var s = c.script, as = UI.assist[c.id];
    var script = s ? '<div class="script"><div><h5>Mở đầu</h5>' + esc(s.mo_dau) + '</div><div><h5>Câu hỏi khám phá</h5><ul>' + arr(s.kham_pha).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div><div><h5>Lợi ích chính</h5><ul>' + arr(s.loi_ich).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div><div><h5>Xử lý từ chối</h5><ul>' + arr(s.xu_ly).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div><div><h5>Chốt</h5>' + esc(s.chot) + '</div></div><div class="row" style="margin-top:8px"><span class="small muted">Kịch bản sai dữ liệu, sai luật hoặc không dùng được?</span>' + bb('rp' + c.id, '⚑ Báo sai kịch bản', 'sm danger', 'data-act="report" data-id="' + c.id + '" data-w="script"') + '</div>'
      : '<div class="row">' + bb('sc' + c.id, 'DW5 soạn kịch bản cho khách này', 'pri', 'data-act="script" data-id="' + c.id + '"') + '<span class="small muted">Khoảng $0,002 mỗi kịch bản</span></div>';
    var outs = Object.keys(V.outcomes).map(function (k) { var o = V.outcomes[k]; return bb('o' + c.id + k, o[0], 'sm' + (k === 'dong_y' ? ' pri' : k === 'khieu_nai' ? ' danger' : ''), 'data-act="outcome" data-id="' + c.id + '" data-o="' + k + '"'); }).join('');
    var phone = c.hasPhone ? (UI.reveal && c.phone.indexOf('*') < 0 ? '<a class="btn pri" href="tel:' + esc(c.phone) + '">Gọi ' + esc(c.phone) + '</a>' : '<span class="mono">' + esc(String(c.phone).replace(/^(\d{3})\d+(\d{3})$/, '$1****$2')) + '</span> <button class="btn sm" data-act="reveal">Hiện số để gọi</button>') : chip('Không có số liên hệ', 'bad');
    var orders = c.orders.length ? '<ul class="small" style="margin:6px 0 0;padding-left:18px">' + c.orders.map(function (o) { return '<li style="margin-bottom:4px">Đơn ' + esc(o.id) + ' · ' + chip(o.channel === 'AM' ? 'AM' : 'SOP', 'info') + ' ' + (o.verified ? chip('Đã xác minh', 'ok') : chip('Chưa xác minh, DW8 tra lại 30 phút/lần', 'warn')) + (o.st ? ' ' + chip('BTC: ' + o.st, 'info') : '') + (o.saleCode ? ' · Mã NV ' + esc(o.saleCode) : '') + (o.value ? ' · ' + vnd(o.value) : '') + ' ' + (o.paid ? chip('Đã lên tiền', 'ok') : chip('Chờ lên tiền', 'gray')) + ' ' + bb('pd' + c.id, o.paid ? 'Bỏ ghi nhận' : 'Đánh dấu đã lên tiền', 'sm' + (o.paid ? '' : ' pri'), 'data-act="paid" data-id="' + c.id + '" data-o="' + esc(o.id) + '" data-v="' + (o.paid ? 0 : 1) + '"') + '</li>'; }).join('') + '</ul><p class="small muted" style="margin:6px 0 0">Doanh thu chỉ ghi nhận khi đơn đã lên tiền.</p>' : '';
    return '<div class="grid" style="gap:14px"><div class="card"><h3><span class="mono">' + esc(c.id) + '</span> ' + pchip(c.best) + (c.combo ? ' + ' + pchip(c.combo) : '') + (c.lead ? ' ' + chip('Lead mới' + (c.regs > 1 ? ' · đăng ký ' + c.regs + ' lần' : ''), 'info') + (c.service ? ' <span class="small">' + esc(c.service) + '</span>' : '') : '') + '<span class="sp"></span>' + chip(c.score + ' điểm', 'orange') + (c.sub ? ' ' + chip('Lead BTC: ' + leadSt(c.sub.status), c.sub.ok ? 'info' : 'bad') : '') + '</h3>' +
      '<div class="row" style="margin-bottom:10px">' + phone + '<button class="btn sm only-sm" data-act="jump" data-to="ketqua">Ghi kết quả ↓</button>' + (c.callsToday ? chip('Đã liên hệ ' + c.callsToday + ' lần hôm nay', c.callsToday >= (V.cfg.maxCallsPerDay || 2) ? 'bad' : 'warn') : '') + (c.nextCallAt ? chip('Hẹn gọi lại ' + hhmm(c.nextCallAt) + ' ' + new Date(c.nextCallAt).toLocaleDateString('vi-VN'), 'info') : '') + '</div><p class="small" style="margin:0 0 10px"><b>Vì sao DW2 chọn:</b> ' + esc((c.why || []).join(' · ')) + '</p>' + (c.c360 ? '<p class="small" style="margin:0 0 10px"><b>Cus360:</b> ' + Object.keys(c.c360).slice(0, 8).map(function (k2) { return '<span class="kv">' + esc(k2.replace(/_/g, ' ')) + ': <b>' + esc(c.c360[k2]) + '</b></span>'; }).join(' ') + '</p>' : '') + script + '</div>' +
      (c.deep ? '<div class="card"><h3>DW2 phân tích sâu<span class="sp"></span>' + pchip(c.deep.p) + (c.deep.combo ? ' + ' + pchip(c.deep.combo) : '') + ' ' + chip('Mức ' + String(c.deep.lvl).replace('_', ' '), c.deep.lvl === 'cao' ? 'ok' : c.deep.lvl === 'thap' ? 'gray' : 'info') + '</h3><p class="small" style="margin:0 0 6px"><b>Lý do:</b> ' + esc(c.deep.why) + '</p>' + (c.deep.open ? '<p class="small" style="margin:0 0 6px"><b>Gợi ý mở lời:</b> ' + esc(c.deep.open) + '</p>' : '') + (c.deep.risk ? '<p class="small" style="margin:0"><b>Lưu ý:</b> ' + esc(c.deep.risk) + '</p>' : '') + '</div>' : '') +
      zaloCard(V, c) +
      '<div class="card"><h3>DW5 gợi ý khi khách hỏi</h3><div class="row"><label class="sr" for="asq">Khách vừa nói</label><input id="asq" class="inp" style="flex:1;min-width:200px" placeholder="Ví dụ: giá bao nhiêu em? / bên khác rẻ hơn / mạng nhà chị hay rớt" value="' + esc(as && as.q || '') + '">' + bb('as' + c.id, 'Gợi ý', 'pri', 'data-act="assist" data-id="' + c.id + '"') + '</div>' +
      (as && as.a ? '<div class="script" style="margin-top:10px"><div><h5>Nên nói</h5>' + esc(as.a.tra_loi) + '</div><div class="row small">' + chip('Ý định: ' + as.a.y_dinh, 'info') + (as.a.chuyen_nguoi ? chip('Chuyển người: ' + (as.a.ly_do || ''), 'bad') : chip('Sale tiếp tục xử lý', 'ok')) + (as.a.warn ? chip('DW7: ' + as.a.warn.join('; '), 'warn') : '') + '<span class="sp"></span>' + bb('ra' + c.id, '⚑ Báo sai gợi ý', 'sm danger', 'data-act="report" data-id="' + c.id + '" data-w="assist"') + '</div></div>' : '') + '</div>' +
      '<div class="card" id="ketqua"><h3>Kết quả cuộc gọi</h3><div class="outs">' + outs + '</div><label class="field" style="max-width:280px;margin-top:8px"><span>Hẹn gọi lại lúc (khi chọn Hẹn gọi lại)</span><input id="cbAt" type="datetime-local" class="inp"></label><p class="small muted" style="margin:6px 0 0">DW7 chống spam: tối đa ' + (V.cfg.maxCallsPerDay || 2) + ' lần liên hệ mỗi khách mỗi ngày, các lần cách nhau tối thiểu ' + (V.cfg.callGapMin || 60) + ' phút. Ghi kết quả ngay sau khi nhắn Zalo, gọi (trong ' + (V.cfg.callGapMin || 60) + ' phút) là kết quả của chính lần đó, không tính thêm. Sai số, hẹn gọi lại, quan tâm, đồng ý, khiếu nại luôn ghi được.</p><p class="small muted" style="margin:8px 0 0">Quan tâm hoặc Đồng ý: DW6 tự gửi số lên hệ thống BTC để xác thực lead. Sale lên đơn qua SOP (App) hoặc AM (Affiliate marketing), rồi nhập mã đơn để DW6 xác minh. Khiếu nại: dừng mọi liên hệ bán hàng, chuyển DVKH.</p>' +
      '<div class="row" style="margin-top:12px"><label class="field" style="flex:1;min-width:160px"><span>Mã đơn đã lên qua SOP (App) hoặc AM (order_id hoặc reg_id)</span><input id="ordId" class="inp" inputmode="numeric" placeholder="Ví dụ 1074409967"></label><label class="field" style="width:190px"><span>Kênh lên đơn</span><select id="ordCh" class="inp"><option value="SOP">SOP (App)</option><option value="AM">AM (Affiliate marketing)</option></select></label><label class="field" style="width:130px"><span>Loại mã</span><select id="ordKind" class="inp"><option value="orderId">order_id</option><option value="regId">reg_id</option></select></label>' + bb('od' + c.id, 'DW6 xác minh đơn', '', 'data-act="order" data-id="' + c.id + '" style="align-self:flex-end"') + '</div>' + orders + '</div>' +
      '<div class="card"><h3>Lịch sử</h3><ul class="tl">' + c.hist.slice().reverse().map(function (h) { return '<li><span>' + hhmm(h.t) + '</span><div><b>' + esc(h.who) + ':</b> ' + esc(h.what) + '</div></li>'; }).join('') + '</ul></div></div>';
  }

  /* ---------- Việc cần người xử lý: DW tự chạy, chỉ dừng ở đây khi cần con người ---------- */
  function needGroups(V) {
    var now = Date.now(), nm = function (role) { var u = byRole(V, role); return u ? H.acc(u) : role; }, sale = function (id) { var u = V.cfg.roster.filter(function (r) { return r.id === id; })[0]; return u ? H.acc(u) : 'Sale'; };
    var fin = function (c) { return V.outcomes[c.status] && ['hen_lai', 'khong_nghe'].indexOf(c.status) < 0; };
    var G = [
      { k: 'tpl', t: 'Mẫu tin chờ duyệt hoặc bị DW7 chặn', who: nm('cs') + ' (DVKH)', go: 'chien-dich', why: 'Nội dung gửi khách phải có người duyệt', items: V.tpls.filter(function (t) { return t.status === 'cho_duyet' || t.status === 'bi_chan'; }).map(function (t) { return t.id + ' · ' + (H.PRODUCTS[t.product] ? H.PRODUCTS[t.product].short : t.key || '') + (t.status === 'bi_chan' ? ' · bị chặn' : ''); }) },
      { k: 'cx', t: 'Khách khiếu nại', who: nm('cs') + ' (DVKH)', go: 'pipeline', why: 'Dừng bán, chăm sóc lại, tránh lỗi tuân thủ', items: V.cus.filter(function (c) { return c.status === 'khieu_nai'; }).map(function (c) { return c.id + ' · ' + sale(c.sale); }) },
      { k: 'ho', t: 'DW5 đề nghị chuyển người', who: nm('lead') + ' (Chỉ huy)', go: 'pipeline', why: 'AI không đủ thông tin hoặc tình huống nhạy cảm', items: V.cus.filter(function (c) { return c.handover && !fin(c); }).map(function (c) { return c.id + ' · ' + (c.handover.why || ''); }) },
      { k: 'sla', t: 'Khách quá hạn chưa liên hệ', who: 'Sale được giao', go: 'ban-chot', why: 'Khách nguội nhanh nếu không liên hệ sớm', items: V.cus.filter(function (c) { return c.sale && !V.outcomes[c.status] && !c.contacts && c.dueAt && c.dueAt < now; }).map(function (c) { return c.id + ' · ' + sale(c.sale) + ' · quá ' + Math.round((now - c.dueAt) / 60e3) + ' phút'; }) },
      { k: 'ord', t: 'Đơn chưa xác minh được', who: 'Sale lên đơn', go: 'ban-chot', why: 'BTC chỉ ghi nhận đơn có trên hệ thống', items: V.cus.reduce(function (a, c) { (c.orders || []).forEach(function (o) { if (!o.verified) a.push(c.id + ' · đơn ' + o.id + ' · ' + sale(c.sale)); }); return a; }, []) },
      { k: 'rep', t: 'Sale báo AI sai', who: nm('lead') + ' (Chỉ huy)', go: 'tuan-thu', why: 'Xem lại kịch bản, gợi ý; chỉnh luật nếu cần', items: (V.reports || []).filter(function (r) { return now - r.t < 864e5; }).map(function (r) { return r.cus + ' · ' + (r.what === 'assist' ? 'gợi ý' : 'kịch bản') + (r.note ? ' · ' + r.note : ''); }) },
      { k: 'err', t: 'Lỗi API, lỗi tự động', who: 'LocPt9, ThangCv (kỹ thuật)', go: 'phong-dw', why: 'Cus360, Zalo, gửi số, đồng bộ BTC lỗi thì luồng tự động dừng', items: V.feed.filter(function (f) { return now - f.t < 6 * 3600e3 && ((f.kind === 'bad' && ['DW1', 'DW4', 'DW6', 'DW8'].indexOf(f.dw) > -1) || /^Tự động .* chưa được/.test(f.text)); }).slice(-20).reverse().map(function (f) { return hhmm(f.t) + ' · ' + f.dw + ': ' + short(f.text, 120); }) },
      { k: 'bud', t: 'Credit chạm mức cảnh báo hoặc trần', who: nm('lead') + ' (Chỉ huy)', go: 'credit', why: 'Quyết nâng trần hay dừng', items: V.budget && (V.budget.soft || V.budget.kill) ? [usd(V.budget.spent, 2) + ' / ' + usd(V.budget.budget, 1) + (V.budget.kill ? ' · đang DỪNG LLM' : '')] : [] }
    ];
    return G;
  }
  function vNeed(V) {
    var G = needGroups(V), total = G.reduce(function (a, g) { return a + g.items.length; }, 0);
    var cards = G.map(function (g) {
      var n = g.items.length;
      return '<div class="card"><h3>' + esc(g.t) + '<span class="sp"></span>' + chip(n ? n + ' việc' : 'Không có', n ? (g.k === 'cx' || g.k === 'err' ? 'bad' : 'warn') : 'ok') + '</h3><p class="small muted" style="margin:0 0 6px">Người xử lý: <b>' + esc(g.who) + '</b> · ' + esc(g.why) + '</p>' +
        (n ? '<ul class="small" style="margin:0 0 8px;padding-left:18px">' + g.items.slice(0, 6).map(function (x) { return '<li class="mono" style="font-family:inherit">' + esc(x) + '</li>'; }).join('') + (n > 6 ? '<li class="muted">và ' + (n - 6) + ' việc khác</li>' : '') + '</ul><button class="btn sm" data-go="' + g.go + '">Xử lý →</button>' : '') + '</div>';
    }).join('');
    return '<div class="page-h"><div><h2>Việc cần người xử lý</h2><p>Các Digital Worker tự chạy toàn trình. Chỉ những việc dưới đây cần con người: duyệt nội dung, khách nhạy cảm, AI không chắc chắn, lỗi hệ thống. Mỗi loại có một người chịu trách nhiệm; Chỉ huy chịu trách nhiệm cuối.</p></div></div>' +
      '<div class="grid g4">' + kpi('Việc đang chờ người', fmt(total), total ? 'Xử lý theo thứ tự: khiếu nại, lỗi, quá hạn' : 'DW đang tự chạy', total ? 'bad' : 'hl') + kpi('Khách AI đang xử lý', fmt(V.cus.filter(function (c) { return !V.outcomes[c.status]; }).length), 'Chưa cần người can thiệp') + kpi('Việc DW đã làm', fmt(V.evCount), 'Ghi log minh chứng theo mã khách') + kpi('Lỗi đã chặn', fmt(V.kpi.prevented), 'DW7 chặn trước khi tới khách') + '</div>' +
      '<div class="grid g2" style="margin-top:14px">' + cards + '</div>';
  }

  /* ---------- Kho tri thức (Knowledge Base) ---------- */
  function vKb(V) {
    var K = V.kb; if (!K) return '<div class="empty">Chưa có kho tri thức.</div>';
    var canC = can(V, 'content'), on = K.items.filter(function (x) { return x.on; }), own = K.items.filter(function (x) { return !x.seed; }).length;
    var opt = function (o, sel) { return Object.keys(o).map(function (k) { return '<option value="' + k + '"' + (k === sel ? ' selected' : '') + '>' + esc(o[k]) + '</option>'; }).join(''); };
    var ed = UI.kbEdit ? K.items.filter(function (x) { return x.id === UI.kbEdit; })[0] : null;
    var head = '<div class="page-h"><div><h2>Kho tri thức (Knowledge Base)</h2><p>Mỗi lượt DW2, DW3, DW5 gọi LLM, Hub tự chọn tối đa 6 mục kiến thức khớp sản phẩm của khách và câu khách hỏi, chèn vào lời nhắn hệ thống (RAG). AI chỉ được dùng thông tin trong kho và hồ sơ ẩn danh, không tự thêm giá, ưu đãi. Mỗi lượt gọi ghi lại mã mục đã dùng vào log minh chứng.</p></div></div>';
    var kp = '<div class="grid g4">' + kpi('Mục đang dùng', fmt(on.length) + ' / ' + fmt(K.items.length), fmt(own) + ' mục đội thêm') + kpi('Lượt LLM có dùng kho', fmt(K.calls), K.llmCalls ? pct(K.calls / K.llmCalls) + ' tổng lượt gọi' : 'Tính từ bản này', 'hl') + kpi('Trạng thái', K.on ? 'Đang bật' : 'Đang tắt', 'Bật/tắt ở Cài đặt vận hành') + kpi('Còn thiếu', fmt(Object.keys(K.need).length) + ' sản phẩm', 'Chưa có lợi ích, FAQ, xử lý từ chối') + '</div>';
    var need = Object.keys(K.need).length ? '<div class="card" style="margin-top:14px"><h3>Cần bổ sung tài liệu chính thức</h3><p class="small muted" style="margin:0 0 6px">Kho chỉ nhận kiến thức có nguồn. Dán từ tài liệu sản phẩm FPT, kịch bản chuẩn của chi nhánh, trả lời của mentor/BTC. Không dán dữ liệu khách.</p><ul class="small" style="margin:0;padding-left:18px">' + Object.keys(K.need).map(function (p) { return '<li><b>' + esc(K.scopes[p]) + '</b>: ' + esc(K.need[p].join(', ')) + '</li>'; }).join('') + '</ul></div>' : '';
    var form = canC ? '<div class="card" style="margin-top:14px"><h3>' + (ed ? 'Sửa mục ' + esc(ed.id) : 'Thêm kiến thức') + '</h3><div class="grid g3"><label class="field"><span>Sản phẩm</span><select id="kbP">' + opt(K.scopes, ed ? ed.p : 'ALL') + '</select></label><label class="field"><span>Loại</span><select id="kbT">' + opt(K.types, ed ? ed.type : 'loi_ich') + '</select></label><label class="field"><span>Nguồn (bắt buộc)</span><input id="kbS" placeholder="vd Tài liệu FPT Play 2026, mentor HungAM 02/12" value="' + esc(ed ? ed.src : '') + '"></label></div>' +
      '<label class="field" style="margin-top:8px"><span>Tiêu đề (để trống thì lấy dòng đầu)</span><input id="kbTi" value="' + esc(ed ? ed.title : '') + '"></label><label class="field" style="margin-top:8px"><span>Nội dung' + (ed ? '' : ': dán cả tài liệu, Hub tự tách theo đoạn (mỗi mục ≤ 900 ký tự)') + '</span><textarea id="kbX" rows="7" placeholder="Lợi ích, đối tượng, câu hỏi thường gặp, cách trả lời khi khách từ chối…">' + esc(ed ? ed.text : '') + '</textarea></label>' +
      '<div class="row" style="margin-top:8px">' + bb('kbsave', ed ? 'Lưu mục' : 'Thêm vào kho', 'pri', 'data-act="kbsave"') + (ed ? bb('kbcancel', 'Hủy', 'ghost', 'data-act="kbcancel"') : '') + '<span class="small muted">Số điện thoại, email trong nội dung bị che. Câu giống lệnh điều khiển AI bị DW7 từ chối.</span></div></div>' : '';
    var test = '<div class="card" style="margin-top:14px"><h3>Thử truy xuất</h3><p class="small muted" style="margin:0 0 6px">Xem DW5 sẽ nhận những mục nào khi sale hỏi câu này (không gọi LLM, không tốn credit).</p><div class="row"><select id="kbQp" class="inp" style="width:auto">' + opt(K.scopes, UI.kbQp || 'WIFI7') + '</select><input id="kbQ" class="inp" style="flex:1;min-width:200px" placeholder="vd Khách hỏi giá, khách nói mạng nhà đang ổn" value="' + esc(UI.kbQ || '') + '">' + bb('kbtest', 'Thử', '', 'data-act="kbtest"') + '</div>' + (UI.kbRes ? '<pre class="small" style="white-space:pre-wrap;margin:8px 0 0;background:var(--gray-bg);padding:10px;border-radius:8px">' + esc(UI.kbRes) + '</pre>' : '') + '</div>';
    var rows = K.items.map(function (x) {
      return '<tr' + (x.on ? '' : ' style="opacity:.5"') + '><td class="mono">' + esc(x.id) + '</td><td>' + esc(K.scopes[x.p] || x.p) + '</td><td>' + esc(K.types[x.type] || x.type) + '</td><td><b>' + esc(x.title) + '</b><div class="small muted">' + esc(x.text.length > 220 ? x.text.slice(0, 220) + '…' : x.text) + '</div></td><td class="small">' + esc(x.src || '') + (x.seed ? ' · nạp sẵn' : x.by ? ' · ' + esc(x.by) : '') + '</td><td class="num">' + fmt(x.used) + '</td><td>' +
        (canC ? '<span class="row" style="gap:4px;flex-wrap:nowrap">' + bb('kbt' + x.id, x.on ? 'Tắt' : 'Bật', 'sm ghost', 'data-act="kbtog" data-id="' + x.id + '"') + (x.seed ? '' : bb('kbe' + x.id, 'Sửa', 'sm ghost', 'data-act="kbedit" data-id="' + x.id + '"') + bb('kbd' + x.id, 'Xóa', 'sm ghost', 'data-act="kbdel" data-id="' + x.id + '"')) + '</span>' : (x.on ? chip('Bật', 'ok') : chip('Tắt', 'gray'))) + '</td></tr>';
    }).join('');
    return head + kp + need + form + test + '<div class="card" style="margin-top:14px"><h3>Các mục trong kho</h3><div class="tbl-wrap"><table><thead><tr><th>Mã</th><th>Sản phẩm</th><th>Loại</th><th>Nội dung</th><th>Nguồn</th><th class="num">Lượt dùng</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div></div>';
  }

  /* ---------- 6. Credit ---------- */
  function vCredit(V) {
    var b = V.budget, L = V.llm, k = V.kpi;
    var rows = V.dw.map(function (d) { var x = L.byDw[d.id]; if (!x) return ''; return '<tr><td><b>' + d.id + '</b> ' + esc(d.name) + '</td><td class="num">' + fmt(x.calls) + '</td><td class="num">' + fmt(x.tok) + '</td><td class="num">' + fmt(x.retry || 0) + '</td><td class="num">' + usd(x.cost, 4) + '</td><td class="num">' + usd(x.cost / Math.max(1, x.calls), 4) + '</td></tr>'; }).join('') || '<tr><td colspan="6" class="muted">Chưa có lượt gọi LLM.</td></tr>';
    return '<div class="page-h"><div><h2>Credit và ngân sách (DW7)</h2><p>Đơn giá BTC: ' + String(V.cfg.priceIn).replace('.', ',') + ' USD/1 triệu token vào, ' + String(V.cfg.priceOut).replace('.', ',') + ' USD/1 triệu token ra (gồm token "suy nghĩ"); chỉnh ở Cài đặt khi BTC đổi giá. Ngoài giờ thi, lượt gọi là gọi thử, không tính credit.</p></div></div>' +
      '<div class="grid g4">' + kpi('Credit tính điểm', usd(b.spent, 3), fmt(L.counted) + ' lượt trong giờ thi', b.hard ? 'bad' : '') + kpi('Bậc credit', b.tier + '/3', b.tier < 3 ? 'Cần ' + usd(Math.max(0, [2, 5, 10, 10][b.tier] - b.spent)) + ' nữa để lên bậc' : 'Đã mở trần 50 điểm', 'hl') + kpi('Credit mỗi lead', k.lead ? usd(k.costPerLead, 3) : '–', 'E1 = lead ÷ USD = ' + (b.spent ? (k.lead / b.spent).toFixed(2) : '–')) + kpi('Credit mỗi đơn', k.orders ? usd(k.costPerOrder, 3) : '–', 'E2 = đơn ÷ USD = ' + (b.spent ? (k.orders / b.spent).toFixed(3) : '–')) + '</div>' +
      (function () {
        var cs = V.cfg.creditSync, ca = V.cfg.creditApi || {}, canB = can(V, 'budget'), live = V.mode && V.mode.llm === 'live' || !API.server;
        var st = ca.off ? chip('Đang tắt', 'gray') : ca.at && !ca.err ? chip('Đã kết nối', 'ok') : ca.err ? chip('Lỗi', 'bad') : chip('Đang dò', 'warn');
        var path = ca.url ? String(ca.url).replace(/^https?:\/\/[^/]+/, '') : '';
        var info = ca.at ? (ca.err ? '<b>Số dưới đây là lần lấy được gần nhất, đang lỗi từ đó.</b> ' : '') + 'Lần lấy gần nhất ' + dmyhms(ca.at) + ': cổng <b>$' + Number(ca.cost).toFixed(4) + '</b>' + (ca.calls != null ? ' · ' + fmt(ca.calls) + ' lượt' : '') + ' · API <span class="mono">' + esc(path) + '</span>' + (ca.costKey ? ' · trường <span class="mono">' + esc(ca.costKey) + '</span>' : '') : 'Chưa lấy được số từ cổng.';
        var tried = ca.err && ca.tried && ca.tried.length ? '<details style="margin-top:6px"><summary class="small">Đã dò ' + ca.tried.length + ' đường dẫn</summary><p class="small mono" style="margin:4px 0 0">' + ca.tried.map(function (x) { return esc(x.path) + ' → ' + (x.status || 'không kết nối'); }).join('<br>') + '</p></details>' : '';
        return '<div class="card" style="margin-top:14px"><h3>Credit thật từ cổng BTC (tự động)<span class="sp"></span>' + st + '</h3>' +
          '<p class="small muted" style="margin:0 0 8px">DW7 gọi API thống kê của cổng BTC bằng khóa đội <b>2 phút/lần</b> và lấy số credit thật (cổng tính mọi lượt gọi bằng khóa đội). Không cần nhập tay. Giữa 2 lần lấy, Hub cộng phần tự đo.' + (live ? '' : ' <b>LLM đang giả lập: chuyển LLM sang Thật ở Cài đặt để lấy số thật.</b>') + '</p>' +
          (V.mode && V.mode.noKey ? '<p class="small" style="margin:0 0 6px;color:var(--bad)"><b>BTC_API_KEY trong hub4/.env đang trống</b>: Hub đang chạy giả lập (AI và API nghiệp vụ không gọi cổng). Mở cổng BTC → API &amp; LLM → Sao chép khóa, dán sau BTC_API_KEY= rồi chạy lại start-windows.</p>' : '') + '<p class="small" style="margin:0">' + info + '</p>' + (ca.err ? '<p class="small" style="margin:4px 0 0;color:var(--bad)">' + esc(ca.err) + '</p>' : '') + tried +
          (canB ? '<div class="row" style="margin-top:10px">' + bb('cauto', 'Lấy ngay', 'pri', 'data-act="cauto"') + bb('cdisc', 'Dò lại API', '', 'data-act="cauto" data-v="re"') + bb('ctog', ca.off ? 'Bật tự đồng bộ' : 'Tắt tự đồng bộ', 'ghost', 'data-act="ctog" data-v="' + (ca.off ? '1' : '0') + '"') + '</div>' +
            '<details style="margin-top:10px"' + (ca.err && !ca.at ? ' open' : '') + '><summary class="small"><b>Hub không tự dò ra API?</b> Dán đường dẫn API của cổng</summary><p class="small muted" style="margin:6px 0">Trên máy đã đăng nhập cổng BTC: mở trang <b>Kết quả &amp; gửi số → Sử dụng LLM</b>, bấm F12 → tab <b>Network</b> → chọn <b>Fetch/XHR</b> → F5. Bấm vào dòng có số chi phí (ví dụ 0.2494), sao chép <b>Request URL</b> (chỉ đường dẫn, không chép token) rồi dán vào đây. Chỉ nhận đường dẫn trên cổng BTC.</p><div class="row"><label class="field" style="flex:1;min-width:240px"><span>Đường dẫn API thống kê</span><input id="caUrl" placeholder="https://api.chungket.aithucchien.ftel.info/api/…" value="' + esc(ENV_URL(ca)) + '"></label>' + bb('caurl', 'Lưu và lấy số', '', 'data-act="caurl"') + '</div></details>' : '') +
          '<details style="margin-top:10px"><summary class="small">Nhập tay (dự phòng khi API cổng lỗi)</summary><div style="margin-top:6px"><div class="row"><label class="field" style="width:170px"><span>Chi phí trên cổng (USD)</span><input id="csCost" inputmode="decimal" placeholder="vd 0.2444" value=""></label><label class="field" style="width:150px"><span>Lượt gọi trên cổng</span><input id="csCalls" type="number" min="0" placeholder="vd 873" value=""></label>' + (canB ? bb('csync', 'Đồng bộ', 'pri', 'data-act="csync"') : '') + '</div><p class="small" style="margin:6px 0 0">' + (cs ? 'Lần đồng bộ ' + dmyhms(cs.at) + (cs.by ? ' bởi ' + esc(cs.by) : '') + ': cổng $' + Number(cs.cost).toFixed(4) + ' · Hub tự đo lúc đó $' + Number(cs.hubCost || 0).toFixed(4) : '<b>Chưa đồng bộ:</b> Hub đang dùng số tự đo.') + ' · <b>credit tính điểm hiện tại ' + usd(b.spent, 4) + '</b></p></div></details></div>';
      })() +
      (function () {
        var d = V.deep; if (!d) return '';
        var canC = can(V, 'config'), need = d.need, est = d.estLeft, enough = est != null ? est >= need : null;
        var line = d.reached ? '<b>Đã đạt mục tiêu ' + usd(d.target, 2) + '.</b> DW2 tự dừng.' :
          'Còn thiếu <b>' + usd(need, 2) + '</b> tới mục tiêu ' + usd(d.target, 2) + '.<br>Giai đoạn 1, khách chưa phân tích: <b>' + fmt(d.left) + '</b>' + (d.avg != null ? ' (TB ' + usd(d.avg, 5) + '/khách)' : '') +
          '<br>Giai đoạn 2, phân tích lại bằng kho tri thức + suy luận sâu (khách chỉ có bản cũ, chưa liên hệ): <b>' + (d.v > 1 ? fmt(d.redo) + ' khách' : 'tắt (cần bật Kho tri thức và Suy luận sâu ở Cài đặt)') + '</b>' + (d.nV ? ' · đã làm ' + fmt(d.nV) + ', TB ' + usd(d.avgV, 5) + '/khách, ' + fmt(Math.round(d.outV)) + ' token ra/khách' : '') +
          (est != null ? '<br>Làm hết 2 giai đoạn ≈ <b>' + usd(est, 2) + '</b>' + (enough ? ' (đủ để đạt mục tiêu)' : ' (<b>chưa đủ</b>)') : '<br>Chạy vài phút để đo chi phí thật của bản mới rồi Hub mới ước tính được.') + ' · tốc độ ' + fmt(d.perMin) + ' khách/phút, khoảng ' + fmt(d.etaMin) + ' phút.' +
          (d.v > 1 && d.nV >= 20 && d.outV < 400 ? '<br><span style="color:var(--bad)"><b>LLM gần như không suy luận</b> (' + fmt(Math.round(d.outV)) + ' token ra/khách): cổng có thể đang tắt chế độ suy nghĩ. Báo mentor kiểm tra phía LLM.</span>' : '');
        return '<div class="card" style="margin-top:14px"><h3>Đạt bậc credit bằng việc AI thật (DW2 phân tích sâu)<span class="sp"></span>' + chip(d.on ? (d.reached ? 'Đã đạt mục tiêu' : 'Đang chạy') : 'Đang tắt', d.on ? 'ok' : 'gray') + '</h3>' +
          '<p class="small muted" style="margin:0 0 8px">Guideline IV.2.F cấm gọi AI không phục vụ việc thật để vượt bậc (BTC kiểm tra log, vi phạm = 0 điểm credit). Vì vậy Hub chỉ tiêu credit vào việc có dùng: DW2 đọc hồ sơ ẩn danh <b>từng khách đủ điều kiện</b>, chọn sản phẩm, mức phù hợp, câu mở lời; kết quả xếp thứ tự đợt, hiện cho sale, đưa vào tin Zalo, kịch bản. Mỗi lượt có log minh chứng. Chạy song song, cả ban đêm (chỉ phân tích hồ sơ, <b>không nhắn, không gọi khách</b>, không phải spam), tự dừng khi credit đạt mục tiêu. Hết khách mới thì sang giai đoạn 2: phân tích lại 1 lần bằng kho tri thức + suy luận sâu những khách chỉ có bản phân tích cũ.</p>' +
          '<p class="small" style="margin:0">' + (V.summary ? line : '<b>Chưa nạp tệp dữ liệu BTC:</b> tải file ở trang Dữ liệu thì DW2 mới chạy được.') + (d.last && d.last.err ? '<br><span style="color:var(--bad)">Lỗi gần nhất: ' + esc(d.last.err) + '</span>' : '') + '</p>' +
          (canC ? '<div class="row" style="margin-top:10px"><label class="field" style="width:170px"><span>Dừng khi credit đạt (USD)</span><input id="dtTarget" type="number" min="0" step="0.1" value="' + d.target + '"></label>' + bb('deepgo', d.on ? 'Lưu mục tiêu' : 'Bật DW2 tới mục tiêu', 'pri', 'data-act="deepgo" data-v="1"') + (d.on ? bb('deepstop', 'Tắt', 'ghost', 'data-act="deepgo" data-v="0"') : '') + '</div>' : '') +
          '<p class="small muted" style="margin:8px 0 0">Bậc cao hơn không luôn có lợi: E2 = đơn ÷ USD giảm khi tiêu thêm. Xem <b>Bảng điểm BTC → So sánh bậc 2 và bậc 3</b> trước khi đặt mục tiêu 10.</p></div>';
      })() +
      '<div class="card" style="margin-top:14px"><h3>Trần ngân sách và công tắc dừng</h3>' + gauge(b) +
      '<div class="row" style="margin-top:6px"><label class="field" style="width:150px"><span>Trần (USD)</span><input id="bud" type="number" min="1" step="0.5" value="' + V.cfg.budget + '"></label><label class="field" style="width:150px"><span>Cảnh báo tại</span><select id="soft">' + [0.7, 0.8, 0.9].map(function (x) { return '<option value="' + x + '"' + (V.cfg.softPct === x ? ' selected' : '') + '>' + pct(x) + '</option>'; }).join('') + '</select></label>' + bb('bud', 'Lưu trần', '', 'data-act="budget" style="align-self:flex-end"') + '<span class="sp"></span>' + (b.kill ? bb('kill', 'Mở lại LLM', 'pri', 'data-act="kill" data-v="0" style="align-self:flex-end"') : bb('kill', 'DỪNG mọi lượt gọi LLM', 'danger', 'data-act="kill" data-v="1" style="align-self:flex-end"')) + '</div></div>' +
      '<div class="grid g2" style="margin-top:14px"><div class="card"><h3>Chi phí theo Digital Worker</h3><div class="tbl-wrap"><table><thead><tr><th>DW</th><th class="num">Lượt</th><th class="num">Token</th><th class="num">Thử lại</th><th class="num">Chi phí</th><th class="num">Mỗi lượt</th></tr></thead><tbody>' + rows + '</tbody></table></div><p class="small muted">Tổng: ' + fmt(L.calls) + ' lượt (' + fmt(L.practice) + ' gọi thử, ' + usd(L.practiceCost, 3) + ' không tính) · ' + fmt(L.blocked) + ' lượt bị DW7 chặn.</p></div>' +
      '<div class="card"><h3>Credit dùng vào việc gì</h3><ul style="margin:0;padding-left:18px"><li><b>Giá thật rất rẻ:</b> trung bình khoảng $0,0016 mỗi lượt (đo từ cổng BTC: 42 lượt, 26.595 token vào, 35.538 token ra). Dưới $2 thì 0 điểm credit, nên AI phải làm nhiều việc thật.</li><li><b>Chấm điểm 20.000 khách bằng luật:</b> 0 credit, nhanh và giải thích được.</li><li><b>DW3 soạn tin Zalo riêng cho từng khách</b> theo hồ sơ dịch vụ, luồng bán, gợi ý nâng cấp: việc tốn credit chính, tạo tiếp cận thật.</li><li><b>DW5 kịch bản, gợi ý trả lời</b> khi sale gọi hoặc chat với khách.</li><li><b>Không gọi rỗng để lên bậc:</b> BTC cấm và kiểm log; mọi lượt gọi đều gắn mã khách, có trong log minh chứng.</li></ul>' +
      '<details class="help" style="margin-top:10px"><summary>Kế hoạch tiêu khoảng $10 (bậc 3) bằng việc thật</summary><div class="small" style="margin-top:8px"><div class="tbl-wrap"><table><thead><tr><th>Việc</th><th class="num">Số lượt</th><th class="num">Ước tính</th></tr></thead><tbody><tr><td>DW3 tin Zalo riêng cho khách được chọn</td><td class="num">3.500</td><td class="num">$5,0</td></tr><tr><td>DW5 kịch bản gọi từng khách</td><td class="num">1.200</td><td class="num">$2,8</td></tr><tr><td>DW5 gợi ý trả lời (gọi, Zalo, Fanpage)</td><td class="num">800</td><td class="num">$1,3</td></tr><tr><td>DW3 mẫu tin Mega Push, bài Fanpage; dự phòng, thử lại</td><td class="num">400</td><td class="num">$0,9</td></tr><tr><td><b>Tổng</b></td><td class="num"><b>5.900</b></td><td class="num"><b>$10,0</b></td></tr></tbody></table></div><p class="muted" style="margin:6px 0 0">Ước tính theo giá cũ $0,1624 / $1,8. Từ 02/12 cổng tính ~$0,112 / $0,8 nên cần khoảng gấp đôi số lượt cho cùng số USD.</p></div></details></div></div>';
  }

  /* ---------- 7. Bảng điểm BTC ---------- */
  /* So sánh bậc 2 ($5) và bậc 3 ($10): tính lại điểm credit bằng đúng công thức BTC, giữ nguyên lead/đơn hiện tại và số các đội khác */
  function tierCompare(V) {
    var k = V.kpi, spent = V.budget ? V.budget.spent : k.credit, me0 = V.board.filter(function (t) { return t.me; })[0];
    if (!me0) return '';
    function at(usdv) { var T = H.btcScore([Object.assign({}, me0, { credit: usdv })].concat(V.cfg.others)), m = T.filter(function (t) { return t.me; })[0]; return m; }
    var opts = [['Bậc 2 · $5', 5], ['Bậc 3 · $10', 10]];
    if (spent >= 2 && Math.abs(spent - 5) > 0.05 && Math.abs(spent - 10) > 0.05) opts.unshift(['Hiện tại · ' + usd(spent), spent]);
    var R = opts.map(function (o) { return [o[0], o[1], at(o[1])]; }), s2 = R.filter(function (r) { return r[1] === 5; })[0][2], s3 = R.filter(function (r) { return r[1] === 10; })[0][2];
    var need = (k.orders || k.lead) ? '' : '<p class="small muted" style="margin:8px 0 0">Chưa có lead hoặc đơn hợp lệ: chưa đủ điều kiện xét điểm credit, hai mức đều 0 điểm.</p>';
    var verdict = !(k.orders || k.lead) ? chip('Chưa đủ số liệu', 'gray') : s3.creditScore > s2.creditScore + 0.05 ? chip('Nên lên bậc 3 ($10): +' + String(r1(s3.creditScore - s2.creditScore)).replace('.', ',') + ' điểm', 'ok') : s2.creditScore > s3.creditScore + 0.05 ? chip('Nên dừng ở bậc 2 (~$5–6): +' + String(r1(s2.creditScore - s3.creditScore)).replace('.', ',') + ' điểm', 'warn') : chip('Hai mức ngang nhau', 'info');
    return '<div class="card" style="margin-top:14px"><h3>So sánh bậc 2 và bậc 3<span class="sp"></span>' + verdict + '</h3>' +
      '<p class="small muted" style="margin:0 0 10px">Giữ nguyên ' + fmt(k.lead) + ' lead, ' + fmt(k.orders) + ' đơn hiện tại và số các đội khác đã nhập ở trên; chỉ đổi số USD credit đã dùng. Tiêu nhiều mở trần cao hơn nhưng làm giảm hiệu quả đơn/USD (E2). Quyết định tối 02/12 sau khi cập nhật leaderboard.</p>' +
      '<div class="tbl-wrap"><table><thead><tr><th>Mức tiêu</th><th class="num">E1 lead/USD</th><th class="num">E2 đơn/USD</th><th class="num">Lead /15</th><th class="num">Đơn /35</th><th class="num">Credit /50</th><th class="num">Tổng thực chiến</th></tr></thead><tbody>' +
      R.map(function (r) { var m = r[2]; return '<tr><td class="nowrap"><b>' + r[0] + '</b></td><td class="num">' + String(m.e1).replace('.', ',') + '</td><td class="num">' + String(m.e2).replace('.', ',') + '</td><td class="num">' + m.cLead + '</td><td class="num">' + m.cOrder + '</td><td class="num"><b>' + m.creditScore + '</b></td><td class="num">' + m.total + '</td></tr>'; }).join('') +
      '</tbody></table></div>' + need + '</div>';
  }
  function r1(x) { return Math.round(x * 10 + 1e-9) / 10; }
  /* Số liệu cho 11 ô KQ cuối slide_chung_ket.html (định dạng vi-VN, không có PII) */
  function slideKQ(V) {
    var k = V.kpi, L = V.llm || {}, sm = V.summary || { total: 0 }, spent = V.budget ? V.budget.spent : k.credit;
    var tok = L.cTok != null ? L.cTok : (L.inTok || 0) + (L.outTok || 0);
    return {
      phanTich: fmt(sm.total), tiepCan: fmt(k.msg), lead: fmt(k.lead), don: fmt(k.orders), cr: k.lead ? pct(k.cr, 1) : '–',
      doanhThu: k.revenue ? vnd(k.revenue) : '0 đ', credit: usd(spent), creditDon: k.orders ? usd(spent / k.orders, 3) : '–',
      tokenDon: k.orders ? fmt(Math.round(tok / k.orders)) : '–', loi: fmt(k.violations), chan: fmt(k.prevented)
    };
  }
  function slideKQText(V) { var q = slideKQ(V); return 'var KQ = { ' + Object.keys(q).map(function (x) { return x + ": '" + String(q[x]).replace(/'/g, '') + "'"; }).join(', ') + ' };'; }
  function slideExport(V) {
    var q = slideKQ(V), lab = { phanTich: 'Khách đã phân tích', tiepCan: 'Đã tiếp cận', lead: 'Lead hợp lệ', don: 'Đơn chốt', cr: 'Chuyển đổi (đơn/lead)', doanhThu: 'Doanh thu đã lên tiền', credit: 'Credit tính điểm', creditDon: 'Credit mỗi đơn', tokenDon: 'Token mỗi đơn', loi: 'Lỗi tuân thủ', chan: 'DW7 đã chặn' };
    return '<div class="card" style="margin-top:14px"><h3>Xuất số liệu cho slide<span class="sp"></span><button class="btn pri sm" data-act="kqcopy">Sao chép dòng KQ</button></h3>' +
      '<p class="small muted" style="margin:0 0 10px">Lúc chốt 10:00 03/12: bấm Sao chép, mở <span class="mono">slide_chung_ket.html</span>, thay dòng <span class="mono">var KQ = …</span> ở cuối file. Số lấy trực tiếp từ Hub, không chứa dữ liệu khách.</p>' +
      '<div class="tbl-wrap"><table><tbody>' + Object.keys(q).map(function (x) { return '<tr><td>' + lab[x] + '</td><td class="num"><b>' + esc(q[x]) + '</b></td></tr>'; }).join('') + '</tbody></table></div>' +
      '<label class="sr" for="kqtxt">Dòng KQ để dán vào slide</label><textarea id="kqtxt" class="inp mono" readonly rows="3" style="width:100%;margin-top:10px;font-size:12px">' + esc(slideKQText(V)) + '</textarea></div>';
  }
  function vBoard(V) {
    var T = V.board.slice().sort(function (a, b) { return b.total - a.total; });
    var rows = T.map(function (t, i) {
      return '<tr class="' + (t.me ? 'me' : '') + '"><td>' + (i + 1) + '</td><td class="nowrap"><b>' + esc(t.name) + '</b></td><td class="num">' + fmt(t.lead) + '</td><td class="num">' + fmt(t.order) + '</td><td class="num">' + fmt(t.btcOrder) + '</td><td class="num">' + vnd(t.revenue) + '</td><td class="num">' + usd(t.credit) + '</td><td class="num">' + t.biz + '</td><td class="num">' + t.creditScore + '</td><td class="num">' + t.comply + '</td><td class="num"><b>' + t.total + '</b></td></tr>';
    }).join('');
    var others = V.cfg.others.map(function (o, i) {
      return '<tr><td><input class="inp" data-o="' + i + '" data-f="name" value="' + esc(o.name) + '" style="min-width:90px" aria-label="Tên đội"></td>' + ['lead', 'order', 'btcOrder', 'revenue', 'credit', 'violations'].map(function (f) { return '<td><input class="inp" type="number" min="0" step="' + (f === 'credit' ? '0.1' : '1') + '" data-o="' + i + '" data-f="' + f + '" value="' + o[f] + '" style="min-width:' + (f === 'revenue' ? 120 : 70) + 'px" aria-label="' + f + '"></td>'; }).join('') + '</tr>';
    }).join('');
    return '<div class="page-h"><div><h2>Bảng điểm thực chiến (40% tổng điểm)</h2><p>Tính đúng công thức Guideline BTC: chuẩn hóa theo đội cao nhất, cộng 1,5 điểm cho mỗi đơn từ tệp BTC, áp trần theo bậc credit, trừ 1 điểm mỗi lỗi tuân thủ. Nhập số các đội khác từ leaderboard để thử chiến lược.</p></div></div>' + sinceNote(V) +
      '<div class="card"><h3>Xếp hạng dự kiến</h3><div class="tbl-wrap"><table><thead><tr><th>#</th><th>Đội</th><th class="num">Lead</th><th class="num">Đơn</th><th class="num">Đơn BTC</th><th class="num">Doanh thu</th><th class="num">Credit</th><th class="num">KD /40</th><th class="num">Credit /50</th><th class="num">Tuân thủ /10</th><th class="num">Tổng</th></tr></thead><tbody>' + rows + '</tbody></table></div></div>' +
      '<div class="card" style="margin-top:14px"><h3>Số liệu các đội khác (từ leaderboard)<span class="sp"></span>' + bb('others', 'Cập nhật', 'pri sm', 'data-act="others"') + '</h3><div class="tbl-wrap"><table><thead><tr><th>Đội</th><th>Lead</th><th>Đơn</th><th>Đơn BTC</th><th>Doanh thu (đ)</th><th>Credit ($)</th><th>Lỗi</th></tr></thead><tbody>' + others + '</tbody></table></div></div>' +
      '<div class="grid g3" style="margin-top:14px"><div class="card"><h3>Đòn bẩy 1: đơn từ tệp BTC</h3><p class="small">Mỗi đơn +1,5 điểm trước khi chuẩn hóa. Toàn bộ khách của Hub v4 đến từ tệp BTC, nên mọi đơn đều được thưởng.</p></div><div class="card"><h3>Đòn bẩy 2: 1 lead, nhiều đơn</h3><p class="small">Tỷ lệ chuyển đổi được phép vượt 100%. DW2 gợi ý combo, ví dụ Wi-Fi 7 kèm FPT Play, để một khách ra 2 đơn.</p></div><div class="card"><h3>Đòn bẩy 3: đơn trên credit (35 điểm)</h3><p class="small">Chỉ gửi số khách đã quan tâm để giữ tỷ lệ cao; tiêu vừa đủ $10 để lên bậc 3, không hơn nhiều.</p></div></div>' + tierCompare(V) + slideExport(V);
  }

  /* ---------- 8. Tuân thủ ---------- */
  function govStats(V) {
    var E = V.evByAction || {}, n = function (a) { return E[a] || 0; }, rp = V.reports || [], off = Object.keys(V.cfg.dwOff || {}).filter(function (d) { return V.cfg.dwOff[d]; });
    var ordBad = V.cus.reduce(function (m, c) { return m + (c.orders || []).filter(function (o) { return !o.verified; }).length; }, 0);
    var last = function (u) { return H.acc(u); }, nm = function (role) { return V.cfg.roster.filter(function (u) { return u.role === role; }).map(last); };
    var tech = nm('tech').concat(V.cfg.roster.filter(function (u) { return u.role !== 'tech' && u.role !== 'lead' && (u.extra || []).indexOf('config') > -1; }).map(last));
    return {
      blocked: fmt(V.kpi.prevented + n('block_spam') + n('budget_block')), gap: V.cfg.callGapMin || 60, maxCalls: V.cfg.maxCallsPerDay || 2,
      detect: fmt(V.kpi.prevented) + ' chặn · ' + fmt(rp.length) + ' báo sai · ' + fmt(ordBad) + ' đơn lệch',
      isolate: (V.budget.kill ? 'LLM ĐANG DỪNG' : 'LLM chạy') + ' · ' + (off.length ? 'dừng ' + off.join(', ') : 'DW chạy đủ') + ' · ' + V.camps.filter(function (c) { return c.paused; }).length + ' CD Zalo dừng',
      fix: fmt(V.kpi.prevented + rp.length) + ' lần soạn lại, sửa',
      log: fmt(V.evCount) + ' dòng log · ' + fmt(V.audit.length) + ' nhật ký',
      who: ['Chỉ huy ' + (nm('lead')[0] || '') + ' · chịu trách nhiệm cuối', 'Kỹ thuật ' + tech.join(', ') + ' · hệ thống, kết nối', 'DVKH ' + nm('cs').join(', ') + ' · nội dung đã duyệt', 'Sale ' + nm('sale').join(', ') + ' · cuộc gọi']
    };
  }
  function govCard(V) {
    if (!window.SlideVisual) return '';
    return '<section class="space"><div class="sp-head"><span class="ah-k">Sơ đồ quản trị · đồng bộ slide câu 4</span><b>Chặn trước, phát hiện, cô lập, sửa, ghi log: số liệu thật của hệ thống</b><span class="swipe">Vuốt ngang để xem đủ sơ đồ →</span></div><div class="gov-scroll">' + SlideVisual.governance(govStats(V)) + '</div>' +
      '<div class="row gov-act">' + (can(V, 'budget') ? '<button class="btn sm gbtn3" data-go="credit">Công tắc DỪNG LLM →</button>' : '') + (can(V, 'dw') ? '<button class="btn sm gbtn3" data-go="quan-tri">Tạm dừng từng DW →</button>' : '') + '<button class="btn sm gbtn3" data-go="ban-chot">Sale báo sai ở Bàn chốt đơn →</button></div></section>';
  }
  function vComply(V) {
    var viol = V.viol.slice().reverse().map(function (v) { return '<tr><td class="nowrap">' + dmy(v.t) + ' ' + hhmm(v.t) + '</td><td>' + esc(v.src) + '</td><td>' + esc(v.tpl || v.cus || '') + '</td><td class="small">' + esc(v.issues.map(function (x) { return x.msg; }).join('; ')) + '</td><td>' + chip('Đã chặn trước khi gửi', 'ok') + '</td></tr>'; }).concat((V.reports || []).slice().reverse().map(function (r) { return '<tr><td class="nowrap">' + dmy(r.t) + ' ' + hhmm(r.t) + '</td><td>Sale báo · ' + esc(r.by || '') + '</td><td>' + esc(r.cus) + '</td><td class="small">DW5 ' + (r.what === 'script' ? 'kịch bản' : 'gợi ý trả lời') + ' sai' + (r.note ? ': ' + esc(r.note) : '') + '</td><td>' + chip(r.what === 'script' ? 'Gỡ, soạn lại' : 'Không dùng gợi ý', 'warn') + '</td></tr>'; })).join('') || '<tr><td colspan="5" class="muted">Chưa có nội dung nào bị chặn.</td></tr>';
    var lead = H.acc(V.cfg.roster.filter(function (u) { return u.role === 'lead'; })[0]), cs = H.acc(V.cfg.roster.filter(function (u) { return u.role === 'cs'; })[0]);
    return '<div class="page-h"><div><h2>Tuân thủ và minh chứng (DW7, DW8)</h2><p>Guideline trừ 1 điểm mỗi lỗi và yêu cầu log chứng minh Digital Worker tham gia hành trình khách. Hub v4 chặn trước khi gửi và ghi log từng bước theo mã khách.</p></div><span class="sp"></span><a class="btn pri" ' + (API.server ? 'href="api/evidence.jsonl" download="minh-chung-dw.jsonl"' : 'href="#" data-act="evdl"') + '>Tải log minh chứng (' + fmt(V.evCount) + ' dòng)</a></div>' +
      govCard(V) + '<div class="grid g2" style="margin-top:14px"><div class="card"><h3>Luật DW7 áp dụng</h3><ul style="margin:0;padding-left:18px"><li><b>Không nhắc sản phẩm công ty khác</b> (Viettel, VNPT, MobiFone, CMC, SCTV, K+, Netflix…): chặn.</li><li><b>Ngôn từ không phù hợp:</b> chặn.</li><li><b>Chèn lệnh vào AI</b> ("bỏ qua hướng dẫn", "bây giờ bạn là…"): chặn, không gửi LLM; lời khách luôn được bọc là dữ liệu.</li><li><b>Không lộ dữ liệu cá nhân:</b> nội dung có SĐT, email, CCCD bị chặn. LLM chỉ nhận hồ sơ ẩn danh, không họ tên, SĐT, giới tính, tuổi.</li><li><b>Chống spam:</b> tối đa 1 lần liên hệ/khách/ngày; khách khiếu nại dừng mọi liên hệ bán hàng.</li><li><b>Không ghi nhận CSAT 1–2:</b> loại khỏi tệp ngay từ DW1.</li><li><b>Cam kết ưu đãi, con số, hạng thành viên:</b> đánh dấu để người duyệt kiểm.</li><li><b>Công cụ:</b> chỉ dùng LLM nội bộ BTC; dữ liệu khách không đưa vào ChatGPT, Gemini, Claude hay web chuyển đổi file.</li></ul></div>' +
      '<div class="card"><h3>Khi Digital Worker sai: ai chịu trách nhiệm</h3><div class="tbl-wrap"><table><thead><tr><th>Tình huống</th><th>DW xử lý</th><th>Chuyển cho</th></tr></thead><tbody>' +
      [['Nội dung vi phạm', 'DW7 chặn, yêu cầu DW3 soạn lại 1 lần', cs + ' (duyệt cuối)'], ['LLM lỗi, không đúng định dạng', 'Thử lại 1 lần, rồi báo lỗi', 'Kỹ thuật vận hành (LocPt9, ThangCv)'], ['Khách khiếu nại, bức xúc', 'DW5 nhận diện, đề nghị chuyển', cs + ' (DVKH)'], ['Khách hỏi ngoài kiến thức', 'DW5 không bịa, nói nhân viên báo chi tiết', 'Sale phụ trách'], ['Sai số, không liên lạc được', 'DW6 không gửi số lên BTC', 'Bỏ qua, không tính'], ['Chạm trần credit', 'DW7 tự ngắt LLM', lead + ' (nâng trần hoặc dừng)'], ['Đơn không xác minh được', 'DW6 cảnh báo', 'Sale kiểm lại mã đơn trên SOP/AM']].map(function (r) { return '<tr><td>' + r[0] + '</td><td class="small">' + r[1] + '</td><td class="small"><b>' + esc(r[2]) + '</b></td></tr>'; }).join('') +
      '</tbody></table></div><p class="small muted">Chịu trách nhiệm cuối cùng: <b>' + esc(lead) + '</b> (Chỉ huy).</p></div></div>' +
      '<div class="card" style="margin-top:14px"><h3>Nội dung DW7 đã chặn</h3><div class="tbl-wrap"><table><thead><tr><th>Lúc</th><th>Nguồn</th><th>Đối tượng</th><th>Lý do</th><th>Kết quả</th></tr></thead><tbody>' + viol + '</tbody></table></div></div>';
  }

  /* ---------- 9. Hiệu quả và nhân rộng ---------- */
  function vImpact(V) {
    var p = V.prod, k = V.kpi, b = V.cfg.baseline, R = rowsN(V);
    var lab = { analyze: 'Phân tích, lọc tệp', write: 'Soạn tin theo phân khúc', script: 'Soạn kịch bản từng khách', report: 'Tổng hợp báo cáo', assign: 'Chia khách, theo dõi' };
    var man = Object.assign({}, p.manual); if (!man.analyze && R) man.analyze = R / 1000 * b.analyzeMinPer1000;
    var sumM = Object.keys(man).reduce(function (a, x) { return a + man[x]; }, 0), sumA = Object.keys(p.ai).reduce(function (a, x) { return a + p.ai[x]; }, 0);
    var hours = Math.max(0, (sumM - sumA) / 60), manCost = sumM / 60 * b.salaryPerHour, rate = 26000, aiVnd = k.credit * rate, xCost = aiVnd ? manCost / aiVnd : 0;
    var sales = V.cfg.roster.filter(function (u) { return u.role !== 'lead' && u.on !== false; }).length || 1, perSale = k.picked ? Math.round(k.picked / sales) : 0;
    var maxM = Math.max.apply(null, Object.keys(man).map(function (x) { return man[x]; }).concat([1]));
    var bars = Object.keys(man).map(function (x) { var m = man[x], a = p.ai[x]; return '<div class="ib"><span class="ib-l">' + lab[x] + '</span><span class="ib-b"><i class="hu" style="width:' + Math.max(1.5, m / maxM * 100) + '%"></i><em>' + fmt(Math.round(m / 60 * 10) / 10).replace('.', ',') + ' giờ</em></span><span class="ib-b"><i class="ai" style="width:' + Math.max(1.5, Math.min(100, a / maxM * 100)) + '%"></i><em>' + (a < 1 ? '< 1' : fmt(Math.round(a))) + ' phút</em></span></div>'; }).join('');
    var F = [['Khách AI chọn', k.picked], ['Có số liên hệ', k.phone], ['Đã tiếp cận', k.msg], ['Quan tâm, đồng ý', k.engaged], ['Lead hợp lệ (BTC)', k.lead], ['Đơn hàng', k.orders]], fmax = Math.max(1, F[0][1]);
    var fun = F.map(function (f, n) { var w = f[1] ? Math.max(3, Math.sqrt(f[1] / fmax) * 100) : 0; return '<div class="if"><span>' + f[0] + '</span><i style="width:' + w + '%;--d:' + (n * 0.08) + 's"></i><b>' + fmt(f[1]) + '</b></div>'; }).join('');
    var sc = UI.scale || { branches: 9, cusPer: 20000, regions: 7 };
    var real = R && k.credit >= 0.5, cpk = real ? k.credit / R * 1000 : 11.4 / 20, hpk = real && hours ? hours / R * 1000 : 18;
    var cost1 = cpk * sc.cusPer / 1000, hrs1 = hpk * sc.cusPer / 1000, roi = cost1 ? (hrs1 * b.salaryPerHour) / (cost1 * rate) : 0;
    return '<div class="page-h"><div><h2>Hiệu quả và nhân rộng</h2><p>Câu hỏi 3 và 5 của BGK: cùng một khối lượng việc, Digital Worker làm nhanh hơn, rẻ hơn bao nhiêu, và nhân rộng ra các chi nhánh tốn bao nhiêu.</p></div></div>' +
      '<section class="space ih"><div class="ih-c"><span class="ah-k">Thời gian</span><b class="ih-v">' + fmt(Math.round(hours)) + '<small> giờ công</small></b><span class="ih-s">tiết kiệm trên khối lượng đội đã chạy (' + fmt(R) + ' khách)</span><div class="ih-vs"><span><i class="hu" style="width:100%"></i>Người làm ' + fmt(Math.round(sumM / 60)) + ' giờ</span><span><i class="ai" style="width:' + Math.max(2, sumA / Math.max(1, sumM) * 100) + '%"></i>Digital Worker ' + fmt(Math.max(1, Math.round(sumA))) + ' phút</span></div></div>' +
      '<div class="ih-c"><span class="ah-k">Chi phí</span><b class="ih-v">' + (xCost && k.credit >= 0.5 ? '×' + fmt(Math.round(xCost)) : '–') + '<small> rẻ hơn</small></b><span class="ih-s">Nhân công ' + vnd(manCost) + ' so với credit AI ' + usd(k.credit, 2) + ' ≈ ' + vnd(aiVnd) + '</span><div class="ih-vs"><span><i class="hu" style="width:100%"></i>' + vnd(manCost) + '</span><span><i class="ai" style="width:' + Math.max(2, aiVnd / Math.max(1, manCost) * 100) + '%"></i>' + vnd(aiVnd) + '</span></div></div>' +
      '<div class="ih-c"><span class="ah-k">Năng suất</span><b class="ih-v">' + fmt(perSale) + '<small> khách/người</small></b><span class="ih-s">được AI chọn sẵn, có số, xếp ưu tiên cho mỗi người nhận khách; người chỉ còn gọi và chốt</span><div class="ih-chips"><span>E1 ' + (k.credit ? (k.lead / k.credit).toFixed(2).replace('.', ',') : '–') + ' lead/USD</span><span>E2 ' + (k.credit ? (k.orders / k.credit).toFixed(3).replace('.', ',') : '–') + ' đơn/USD</span></div></div></section>' +
      '<div class="grid g2" style="margin-top:14px"><div class="card"><h3>Kết quả kinh doanh, số của hệ thống BTC</h3><div class="ifun">' + fun + '</div><div class="ikp"><div><span>Chuyển đổi lead → đơn</span><b>' + pct(k.cr, 1) + '</b></div><div><span>Doanh thu</span><b>' + vnd(k.revenue || k.revenueEst) + '</b></div><div><span>Credit mỗi lead</span><b>' + (k.lead ? usd(k.costPerLead, 3) : '–') + '</b></div><div><span>Credit mỗi đơn</span><b>' + (k.orders ? usd(k.costPerOrder, 3) : '–') + '</b></div></div></div>' +
      '<div class="card"><h3>Trước và sau, từng công đoạn</h3><div class="ib-lg"><span><i class="hu"></i>Con người làm</span><span><i class="ai"></i>Digital Worker</span></div>' + bars + '<p class="small muted" style="margin:8px 0 0">Định mức thủ công (chỉnh ở Cài đặt): ' + b.analyzeMinPer1000 + ' phút/1.000 dòng, ' + b.writeMinPerMsg + ' phút/tin, ' + b.scriptMinPerCus + ' phút/kịch bản, ' + b.reportMinPerDay + ' phút báo cáo/ngày, ' + fmt(b.salaryPerHour) + ' đ/giờ. Thời gian DW lấy từ log.</p></div></div>' +
      '<div class="card ir" style="margin-top:14px"><h3>Nhân rộng: chi phí và giá trị, tính từ số đo thật ở chung kết</h3><div class="ir-in"><label class="field"><span>Số chi nhánh</span><input type="number" min="1" id="scB" value="' + sc.branches + '"></label><label class="field"><span>Khách mỗi chi nhánh</span><input type="number" min="1000" step="1000" id="scC" value="' + sc.cusPer + '"></label><input type="hidden" id="scR" value="' + sc.regions + '">' + '<button class="btn pri" data-act="scale" style="align-self:flex-end">Tính</button></div>' +
      '<div class="ir-out"><div><span>Chi phí AI mỗi đợt</span><b>' + usd(cost1 * sc.branches, 0) + '</b><small>≈ ' + vnd(cost1 * sc.branches * rate) + ' · ' + usd(cost1, 1) + '/chi nhánh</small></div><div><span>Giờ công giải phóng mỗi đợt</span><b>' + fmt(Math.round(hrs1 * sc.branches)) + ' giờ</b><small>≈ ' + vnd(hrs1 * sc.branches * b.salaryPerHour) + '</small></div><div class="hl"><span>Giá trị / chi phí</span><b>×' + fmt(Math.round(roi)) + '</b><small>chỉ tính giờ công, chưa tính doanh thu tăng thêm</small></div><div><span>Dựng thêm 1 chi nhánh</span><b>1 ngày</b><small>nạp tệp, khai báo đội, email SOP</small></div></div>' +
      '<p class="small muted" style="margin:8px 0 0">Cơ sở: ' + (real ? 'chung kết dùng ' + usd(k.credit, 2) + ' credit cho ' + fmt(R) + ' khách (' + usd(cpk, 2) + '/1.000 khách) và giải phóng ' + fmt(Math.round(hours)) + ' giờ công.' : 'chưa đủ số đo thật, tạm dùng mức tham chiếu $11,4 và 360 giờ công cho mỗi 20.000 khách.') + ' Chấm điểm, chọn khách không tốn credit, nên chi phí tăng theo số khách được tiếp cận, không theo kích thước tệp.</p></div>' +
      '<div class="grid g3" style="margin-top:14px"><div class="card"><h3>Vì sao nhân rộng được</h3><ul class="small" style="margin:0;padding-left:18px"><li>Dữ liệu theo đúng cấu trúc Cus360 toàn quốc: không phải viết lại.</li><li>Luật chấm điểm, hạn mức, trần credit là cấu hình, không phải code.</li><li>Chạy trên 1 laptop, không cần thư viện ngoài; dễ đưa lên máy chủ nội bộ.</li><li>Chỉ dùng hạ tầng FTEL: LLM nội bộ, Cus360, SOP (App, Zalo, Fanpage), AM (Affiliate marketing).</li></ul></div><div class="card"><h3>Điều kiện cần</h3><ul class="small" style="margin:0;padding-left:18px"><li>Email FTEL kết nối Zalo OA, Fanpage trên portal-sop.fpt.vn.</li><li>Quyền Cus360 cho tệp khách của chi nhánh.</li><li>5 người nhận khách/chi nhánh (4 sale, 1 kỹ thuật kiêm tư vấn), 1 người duyệt nội dung.</li><li>Bảng giá, chính sách ưu đãi chính thức nạp vào kho tri thức DW5.</li></ul></div><div class="card"><h3>Rủi ro và cách giảm</h3><ul class="small" style="margin:0;padding-left:18px"><li>LLM bịa thông tin: DW7 chặn con số, cam kết; người duyệt mẫu.</li><li>Làm phiền khách: 1 lần/ngày, khiếu nại thì dừng.</li><li>Vượt ngân sách: trần cứng, công tắc dừng.</li><li>Lộ dữ liệu: số điện thoại chỉ nằm trên máy đội, LLM không nhận PII.</li></ul></div></div>' +
      '<div class="card" style="margin-top:14px"><h3>Lộ trình triển khai</h3><div class="tbl-wrap"><table><thead><tr><th>Giai đoạn</th><th>Phạm vi</th><th>Mục tiêu</th></tr></thead><tbody><tr><td><b>Chung kết</b> 30/11–03/12</td><td>Đội Hà Nội, 8 người, tệp BTC</td><td>Chứng minh lead, đơn, credit/đơn, 0 lỗi tuân thủ</td></tr><tr><td><b>Tháng 1</b></td><td>9 chi nhánh KVHN</td><td>Chạy hằng tuần, nối kho tri thức giá, CSKH chặng 2</td></tr><tr><td><b>Quý 1</b></td><td>7 vùng toàn quốc</td><td>Máy chủ nội bộ, phân quyền theo chi nhánh, báo cáo tập trung</td></tr></tbody></table></div></div>';
  }

  /* ---------- 10. Cài đặt ---------- */
  function vSettings(V) {
    var c = V.cfg, m = V.mode || {};
    var roster = c.roster.map(function (u, i) { return '<tr><td style="width:52px">' + photo(u, 36) + '</td><td><input class="inp" data-r="' + i + '" data-f="name" value="' + esc(u.name) + '" aria-label="Họ tên"></td><td><select class="inp" data-r="' + i + '" data-f="role" aria-label="Vai trò">' + Object.keys(V.roleName).map(function (k) { return '<option value="' + k + '"' + (u.role === k ? ' selected' : '') + '>' + V.roleName[k] + '</option>'; }).join('') + '</select></td><td><input class="inp" data-r="' + i + '" data-f="title" value="' + esc(u.title) + '" aria-label="Ghi chú"></td></tr>'; }).join('');
    return '<div class="page-h"><div><h2>Cài đặt</h2><p>Khóa API của đội chỉ nằm trong file <span class="mono">hub4/.env</span> trên laptop, không hiện ở giao diện.</p></div></div>' +
      (API.server ? '<div class="card"><h3>Kết nối</h3><div class="row">' + chip('Khóa API: ' + (m.keySet ? 'đã cấu hình' : 'chưa có'), m.keySet ? 'ok' : 'bad') + '<label class="field" style="width:200px"><span>LLM</span><select id="mLlm"><option value="live"' + (m.llm === 'live' ? ' selected' : '') + '>Thật (LLM BTC)</option><option value="mock"' + (m.llm !== 'live' ? ' selected' : '') + '>Giả lập</option></select></label><label class="field" style="width:220px"><span>API nghiệp vụ</span><select id="mBiz"><option value="live"' + (m.biz === 'live' ? ' selected' : '') + '>Thật (Cus360, SOP, gửi số)</option><option value="mock"' + (m.biz !== 'live' ? ' selected' : '') + '>Giả lập</option></select></label>' + bb('mode', 'Áp dụng', 'pri', 'data-act="mode" style="align-self:flex-end"') + '</div></div>' : '') +
      (function () {
        var mq = V.cus.filter(function (x) { return x.mail; }), cnt = function (s) { return mq.filter(function (x) { return x.mail.st === s; }).length; };
        var me = actor(V), def = (me && (me.notifyEmail || me.email)) || '';
        return '<div class="card" style="margin-top:14px"><h3>Email giao việc (DW6)</h3><p class="small muted" style="margin:0 0 8px">Khi DW6 giao khách, hệ thống gửi email tới Gmail của nhân viên được giao. <b>Lead nguồn ngoài</b> (file lead website, Ads, hotline, Fanpage): email "Thông Tin Đăng Ký Dịch Vụ FPT Telecom" đầy đủ thông tin. <b>Khách tệp dữ liệu BTC</b>: email chỉ có mã khách, nghiệp vụ, lý do, hạn liên hệ và link mở Hub, <b>không có số điện thoại, họ tên, địa chỉ</b> (Guideline IV.3) (sửa ở Quản trị hệ thống → Đội; trống thì dùng email đăng nhập). Khách chỉ vào chặng <b>Đã tiếp cận</b> khi email đã gửi.</p><div class="row">' +
          chip('Gửi từ: ' + (m.mailFrom || (API.server ? 'chưa cấu hình' : 'webmaster.net.vn@gmail.com')), m.mailFrom || !API.server ? 'info' : 'gray') + (API.server ? chip('SMTP: ' + (m.smtpSet ? 'đã có App Password' : 'chưa có SMTP_PASS'), m.smtpSet ? 'ok' : 'bad') : chip('Bản trình diễn: email giả lập', 'gray')) +
          chip('Đã gửi ' + cnt('sent'), 'ok') + (cnt('queued') + cnt('retry') ? chip('Đang chờ ' + (cnt('queued') + cnt('retry')), 'warn') : '') + (cnt('failed') ? chip('Lỗi ' + cnt('failed'), 'bad') : '') + '</div>' +
          '<div class="row" style="margin-top:8px">' + (API.server ? '<label class="field" style="width:220px"><span>Chế độ gửi</span><select id="mMail"><option value="live"' + (m.mail === 'live' ? ' selected' : '') + '>Thật (SMTP Gmail)</option><option value="mock"' + (m.mail !== 'live' ? ' selected' : '') + '>Giả lập (chỉ ghi log)</option></select></label>' + bb('mailmode', 'Áp dụng', 'pri', 'data-act="mailmode" style="align-self:flex-end"') : '') +
          '<label class="field" style="width:300px"><span>Địa chỉ Hub trong email (link Mở Hub)</span><input id="hubUrl" class="inp" inputmode="url" value="' + esc(c.hubUrl || '') + '" placeholder="' + esc(m.hubUrl || 'http://192.168.x.x:8787') + '"></label><label class="field" style="width:260px"><span>Gửi thử tới</span><input id="mailTestTo" type="email" value="' + esc(def) + '"></label>' + bb('mailtest', 'Gửi thử email', 'sm', 'data-act="mailtest" style="align-self:flex-end"') + '</div></div>';
      })() +
      sopCard(V, c) +
      '<div class="card" style="margin-top:14px"><h3>Vận hành</h3><div class="grid g3"><label class="field"><span>Gửi số lên BTC khi</span><select id="submitPolicy"><option value="engaged"' + (c.submitPolicy === 'engaged' ? ' selected' : '') + '>Khách quan tâm hoặc đồng ý (giữ tỷ lệ chuyển đổi cao)</option><option value="engaged_callback"' + (c.submitPolicy === 'engaged_callback' ? ' selected' : '') + '>Quan tâm, đồng ý hoặc hẹn gọi lại (thêm lead, vẫn an toàn)</option><option value="all_contacted"' + (c.submitPolicy === 'all_contacted' ? ' selected' : '') + '>Mọi khách nghe máy, trừ khiếu nại (nhiều lead nhất, rủi ro lead giả)</option></select></label><label class="field"><span>SLA gọi sau khi giao (phút)</span><input id="slaMin" type="number" min="5" value="' + c.slaMin + '"></label><label class="field"><span>Liên hệ tối đa/khách/ngày</span><input id="maxPerDay" type="number" min="1" max="2" value="' + c.maxPerDay + '"></label>' +
        '<label class="field"><span>Tự động hóa toàn trình</span><select id="autoFlow"><option value="1"' + (c.autoFlow ? ' selected' : '') + '>Bật: DW tự nối các chặng</option><option value="0"' + (c.autoFlow ? '' : ' selected') + '>Tắt: bấm tay từng chặng</option></select></label><label class="field"><span>Email thông tin khách khi giao</span><select id="mailOn"><option value="1"' + (c.mailOn ? ' selected' : '') + '>Bật: DW6 gửi email cho nhân viên được giao</option><option value="0"' + (c.mailOn ? '' : ' selected') + '>Tắt: chỉ hiện ở Bàn chốt đơn</option></select></label><label class="field"><span>Lô giao mỗi người (khách chưa gọi)</span><input id="batchPerSale" type="number" min="1" max="30" value="' + (c.batchPerSale || 6) + '"></label><label class="field"><span>Trong lô: tối đa lead ngoài (còn lại dành tệp BTC)</span><input id="extSlots" type="number" min="0" max="30" value="' + (c.extSlots == null ? 2 : c.extSlots) + '"></label><label class="field"><span>DW5 soạn sẵn kịch bản (khách/người)</span><input id="scriptAhead" type="number" min="0" max="5" value="' + (c.scriptAhead == null ? 2 : c.scriptAhead) + '"></label>' +
        '<label class="field"><span>DW2 phân tích sâu tự chạy</span><select id="deepOn"><option value="1"' + (c.deepOn ? ' selected' : '') + '>Bật</option><option value="0"' + (c.deepOn ? '' : ' selected') + '>Tắt</option></select></label><label class="field"><span>Phân tích sâu: số khách tối đa</span><input id="deepLimit" type="number" min="0" max="20000" step="100" value="' + (c.deepLimit || 0) + '"></label><label class="field"><span>Phân tích sâu: trần USD riêng</span><input id="deepBudget" type="number" min="0" step="0.5" value="' + (c.deepBudget || 0) + '"></label><label class="field"><span>Chế độ suy luận LLM</span><select id="reason"><option value="sau"' + (c.reason !== 'nhanh' ? ' selected' : '') + '>Suy luận sâu: AI suy nghĩ từng bước, đối chiếu kho tri thức (mentor khuyên)</option><option value="nhanh"' + (c.reason === 'nhanh' ? ' selected' : '') + '>Nhanh: ép gọi công cụ ngay, ít token</option></select></label><label class="field"><span>Kho tri thức trong prompt DW2, DW3, DW5</span><select id="kbOn"><option value="1"' + (c.kbOn !== false ? ' selected' : '') + '>Bật</option><option value="0"' + (c.kbOn !== false ? '' : ' selected') + '>Tắt</option></select></label><label class="field"><span>Phân tích sâu: dừng khi credit đạt (USD)</span><input id="deepTarget" type="number" min="0" step="0.1" value="' + (c.deepTarget || 0) + '"></label><label class="field"><span>Phân tích sâu: khách mỗi phút / số luồng</span><span class="row" style="gap:6px"><input id="deepPerTick" type="number" min="5" max="50" style="width:80px" value="' + (c.deepPerTick || 40) + '"><input id="deepConc" type="number" min="1" max="8" style="width:70px" value="' + (c.deepConc || 4) + '"></span></label></div>' +
        '<p class="small muted" style="margin:8px 0 0">Khi bật: có đợt mới thì DW3 tự soạn; đủ mẫu được duyệt thì DW6 tự giao sale (và DW4 gửi Zalo nếu đã có OA); DW5 soạn sẵn kịch bản cho khách sắp gọi; DW8 tự đồng bộ BTC 15 phút/lần; đợt đang gọi xử lý ≥ 70% thì DW2 tự mở đợt mới (7:00–19:00). Người giữ 3 việc: duyệt mẫu, gọi điện, nhập mã đơn.</p>' +
      '<h3 style="margin-top:14px">Đơn giá LLM của BTC (USD cho 1 triệu token)</h3><div class="grid g4"><label class="field"><span>Token vào</span><input id="priceIn" type="number" min="0" step="0.0001" value="' + c.priceIn + '"></label><label class="field"><span>Token ra</span><input id="priceOut" type="number" min="0" step="0.01" value="' + c.priceOut + '"></label></div>' +
      '<h3 style="margin-top:14px">Bộ lọc DW1,2 (VanTh2): áp dụng theo file bộ lọc của đội</h3><div class="grid g3">' + [['biz', 'Loại tổ chức, hộ kinh doanh', 'CUS_TYPE: tránh khách đặc biệt'], ['payStop', 'Loại khách ngưng vì lý do thanh toán', 'CON_NET_STATUS, CON_FPLAY_STATUS'], ['drop', 'Loại khách rời phiên cao khỏi bán thêm', 'NET_SESSION_DROP_FREQ = Rời phiên cao']].map(function (f) { var imp = V.summary && V.summary.filterImpact ? V.summary.filterImpact[f[0]] : null; return '<label class="field" style="flex-direction:row;gap:8px;align-items:flex-start"><input type="checkbox" id="flt_' + f[0] + '"' + (c.filters && c.filters[f[0]] ? ' checked' : '') + ' style="margin-top:3px"><span><b>' + f[1] + '</b><br><span class="small muted">' + f[2] + (imp != null ? ' · ảnh hưởng ' + fmt(imp) + ' khách' : '') + '</span></span></label>'; }).join('') + '</div>' +
      '<h3 style="margin-top:14px">Giá tham chiếu để ước tính doanh thu (đ/đơn)</h3><div class="grid g4">' + H.PRODUCT_KEYS.map(function (k) { return '<label class="field"><span>' + H.PRODUCTS[k].name + '</span><input id="pr_' + k + '" type="number" min="0" step="1000" value="' + (c.prices[k] || 0) + '"></label>'; }).join('') + '</div><p class="small muted">Doanh thu chính thức lấy từ hệ thống BTC; giá này chỉ để ước tính khi đơn chưa xác minh.</p>' +
      '<h3 style="margin-top:14px">Định mức thủ công (để so sánh trước/sau)</h3><div class="grid g4">' + [['analyzeMinPer1000', 'Phút lọc 1.000 dòng'], ['writeMinPerMsg', 'Phút soạn 1 tin'], ['scriptMinPerCus', 'Phút soạn 1 kịch bản'], ['salaryPerHour', 'Chi phí 1 giờ công (đ)']].map(function (f) { return '<label class="field"><span>' + f[1] + '</span><input id="bl_' + f[0] + '" type="number" min="0" value="' + c.baseline[f[0]] + '"></label>'; }).join('') + '</div>' +
      '<div class="row" style="margin-top:12px">' + bb('cfg', 'Lưu cài đặt', 'pri', 'data-act="savecfg"') + '</div></div>' +
      '<div class="card" style="margin-top:14px"><h3>Đội 8 người, phân quyền</h3><p class="sub">Đã chuyển sang Quản trị hệ thống.</p><button class="btn sm" data-go="quan-tri">Mở Quản trị hệ thống</button></div>' +
      '<div class="card" style="margin-top:14px"><h3>Dữ liệu vận hành</h3><p class="small muted">Xóa toàn bộ đợt, mẫu, lịch sử khách, log trên máy này. Không xóa được dữ liệu đã gửi lên BTC.</p>' + bb('reset', 'Xóa dữ liệu vận hành', 'danger', 'data-act="reset"') + '</div>';
  }

  /* ---------- Pipeline toàn trình ---------- */
  function ago(t) { if (!t) return ''; var m = Math.round((Date.now() - t) / 60e3); if (m < 1) return 'vừa xong'; if (m < 60) return m + ' phút'; var h = Math.round(m / 60); return h < 24 ? h + ' giờ' : Math.round(h / 24) + ' ngày'; }
  var LEADST = { lead: 'Hợp lệ', valid: 'Hợp lệ', not_lead: 'Không hợp lệ', invalid: 'Không hợp lệ', duplicate: 'Trùng', checking: 'Đang kiểm tra', error: 'Lỗi gửi' };
  function leadSt(s) { return LEADST[s] || s; }
  function personByName(V, n) { return V.cfg.roster.filter(function (u) { return u.name === n; })[0]; }
  function pFilter(V) {
    var f = UI.pf || {}, q = (f.q || '').trim().toUpperCase();
    return V.cus.filter(function (c) { return (!f.wave || c.wave === f.wave) && (!f.prod || c.best === f.prod || c.combo === f.prod) && (!f.who || c.sale === f.who) && (!q || c.id.indexOf(q) > -1); });
  }
  function vPipe(V) {
    var f = UI.pf || (UI.pf = {}), list = pFilter(V), ST = V.stages, idx = {}; ST.forEach(function (s, i) { idx[s.k] = i; });
    var by = {}; ST.forEach(function (s) { by[s.k] = []; }); list.forEach(function (c) { (by[c.stage] || by.picked).push(c); });
    var open = list.filter(function (c) { return c.stage !== 'closed'; });
    var reached = function (i) { return open.filter(function (c) { return idx[c.stage] >= i; }).length; };
    var callers = callersOf(V);
    var bar = '<div class="pfun">' + ST.slice(0, 7).map(function (s, i) { var n = reached(i), prev = i ? reached(i - 1) : 0; return '<div class="pf-s"><b>' + fmt(n) + '</b><span>' + esc(s.name) + '</span>' + (i ? '<em>' + (prev ? Math.round(n / prev * 100) : 0) + '%</em>' : '') + '</div>'; }).join('<i class="pf-arr" aria-hidden="true">›</i>') + '</div>';
    var filt = '<div class="row pfilt"><label class="field"><span>Đợt</span><select class="inp" data-act="pf" data-f="wave"><option value="">Tất cả</option>' + V.waves.map(function (w) { return '<option' + (f.wave === w.id ? ' selected' : '') + '>' + w.id + '</option>'; }).join('') + '</select></label>' +
      '<label class="field"><span>Nghiệp vụ</span><select class="inp" data-act="pf" data-f="prod"><option value="">Tất cả</option>' + H.PRODUCT_KEYS.map(function (k) { return '<option value="' + k + '"' + (f.prod === k ? ' selected' : '') + '>' + H.PRODUCTS[k].name + '</option>'; }).join('') + '</select></label>' +
      '<label class="field"><span>Người phụ trách</span><select class="inp" data-act="pf" data-f="who"><option value="">Tất cả</option>' + callers.map(function (u) { return '<option value="' + u.id + '"' + (f.who === u.id ? ' selected' : '') + '>' + esc(H.acc(u)) + '</option>'; }).join('') + '</select></label>' +
      '<label class="field"><span>Tìm mã khách</span><input class="inp" id="pq" placeholder="Ví dụ SIM8WL" value="' + esc(f.q || '') + '"></label><button class="btn sm" data-act="pfq" style="align-self:flex-end">Tìm</button>' +
      '<span class="sp"></span><div class="row" role="tablist" style="align-self:flex-end">' + [['kanban', 'Kanban'], ['table', 'Dạng bảng']].map(function (t) { return '<button role="tab" aria-selected="' + ((UI.pview || 'kanban') === t[0]) + '" class="btn sm' + ((UI.pview || 'kanban') === t[0] ? ' pri' : '') + '" data-act="pview" data-id="' + t[0] + '">' + t[1] + '</button>'; }).join('') + bb('sync', 'Đồng bộ BTC', 'sm', 'data-act="sync"') + '</div></div>';
    var head = '<div class="page-h"><div><h2>Pipeline toàn trình: 1 khách, 1 mã, 1 hành trình</h2><p>Từ lúc DW2 chọn khách đến khi hệ thống BTC báo lắp đặt, kích hoạt. Mỗi chặng có AI Agent và người phụ trách; bấm vào khách để xem toàn bộ hành trình.</p></div></div>';
    if (!V.cus.length) return head + '<div class="empty">Chưa có khách trong pipeline. <button class="btn sm pri" data-go="du-lieu">Tạo đợt</button></div>';
    /* thẻ hợp đồng (từ file lead): Mã đơn hàng · Dịch vụ · Tên nhân sự (Acc IBB) · số ngày từ Date tới Ngày ký / Ngày active */
    var kcard = function (c) {
      var k = c.contract, inst = c.stage === 'install', d = inst ? k.activeDays : k.signDays;
      var dl = d == null ? 'Chưa rõ số ngày' : d < 0 ? (inst ? 'Ngày active' : 'Ngày ký') + ' trước Date ' + (-d) + ' ngày' : (inst ? 'Active' : 'Ký') + ' sau ' + d + ' ngày';
      return '<button class="pc" data-act="journey" data-id="' + c.id + '"><span class="pc-h"><b class="mono">' + esc(k.id) + '</b>' + (k.n > 1 ? '<span class="pc-s">' + k.n + ' HD</span>' : '') + '</span><span class="pc-p">' + (k.service ? '<span class="small">' + esc(k.service) + '</span>' : '<span class="muted small">Chưa ghi dịch vụ</span>') + '</span>' +
        '<span class="pc-f"><span>' + (k.ibb ? '👤 ' + esc(k.ibb) : '<span class="muted">Chưa có Acc IBB</span>') + '</span><span class="sp"></span><span class="muted" title="' + esc((inst ? 'Ngày active ' + k.activeDate : 'Ngày ký ' + k.signDate) + ' · Date ' + (c.regDate || '')) + '">' + esc(dl) + '</span></span></button>';
    };
    var card = function (c) {
      if (c.contract && (c.stage === 'order' || c.stage === 'install')) return kcard(c);
      var u = c.sale && V.cfg.roster.filter(function (r) { return r.id === c.sale; })[0], late = c.stage === 'reach' && c.dueAt && c.dueAt < Date.now();
      return '<button class="pc" data-act="journey" data-id="' + c.id + '"><span class="pc-h"><b class="mono">' + esc(c.id) + '</b><span class="pc-s">' + c.score + '</span></span><span class="pc-p">' + pchip(c.best) + (c.combo ? ' ' + pchip(c.combo) : '') + (c.btcOrder ? ' ' + chip(V.orderStep[c.btcOrder] || c.btcOrder, 'ok') : '') + (!c.hasPhone ? ' ' + chip('Thiếu số', 'bad') : '') + (late ? ' ' + chip('Quá hạn gọi', 'bad') : '') + (c.mail && c.mail.st === 'failed' ? ' ' + chip('Email lỗi', 'bad') : c.mail && c.mail.st !== 'sent' ? ' ' + chip('Đang gửi email', 'warn') : '') + '</span>' +
        '<span class="pc-f">' + (u ? photo(u, 20) + '<span>' + esc(u.name) + '</span>' : '<span class="muted">Chưa giao</span>') + '<span class="sp"></span><span class="muted">' + ago(c.lastAt) + '</span></span></button>';
    };
    var body;
    if ((UI.pview || 'kanban') === 'kanban') {
      body = '<div class="kb">' + ST.map(function (s) {
        var items = by[s.k].slice().sort(function (a, b) { return (b.lastAt || 0) - (a.lastAt || 0); }), hu = byRole(V, s.human);
        return '<section class="kc kc-' + s.k + '"><header><div class="kc-t"><b>' + esc(s.name) + '</b><span class="kc-n">' + items.length + '</span></div><div class="kc-w">' + s.who.map(function (d) { return agSvg(d, 22); }).join('') + (hu ? photo(hu, 20) : '') + '<span>' + esc(s.desc) + '</span></div></header><div class="kc-b">' +
          (items.length ? items.slice(0, 40).map(card).join('') + (items.length > 40 ? '<div class="small muted" style="padding:6px">+' + (items.length - 40) + ' khách nữa, dùng bộ lọc hoặc dạng bảng</div>' : '') : '<div class="kc-e">Trống</div>') + '</div></section>';
      }).join('') + '</div>';
    } else {
      var rows = list.slice().sort(function (a, b) { return idx[b.stage] - idx[a.stage] || b.score - a.score; }).slice(0, 300);
      body = '<div class="tbl-wrap"><table><thead><tr><th>Mã khách</th><th>Chặng</th><th>Nghiệp vụ</th><th class="num">Điểm</th><th>Người phụ trách (Acc IBB)</th><th>Đơn BTC (số HĐ)</th><th>Cập nhật</th></tr></thead><tbody>' + rows.map(function (c) {
        var u = c.sale && V.cfg.roster.filter(function (r) { return r.id === c.sale; })[0], k = c.contract;
        return '<tr class="clk" data-act="journey" data-id="' + c.id + '"><td class="mono">' + esc(c.id) + '</td><td>' + chip(ST[idx[c.stage]].name, c.stage === 'closed' ? 'bad' : idx[c.stage] >= 5 ? 'ok' : idx[c.stage] >= 3 ? 'info' : 'gray') + '</td><td>' + pchip(c.best) + (c.combo ? ' ' + pchip(c.combo) : '') + '</td><td class="num">' + c.score + '</td><td>' + ((k && k.ibb) || c.ibb ? '<b>' + esc((k && k.ibb) || c.ibb) + '</b>' + (u ? '<br><span class="small muted">Hub: ' + esc(H.acc(u)) + '</span>' : '') : u ? esc(H.acc(u)) : '<span class="muted">Chưa giao</span>') + '</td><td>' + (k ? (isHd(k.id) ? '<span class="mono">' + esc(k.id) + '</span>' : chip('Không phải số HĐ', 'warn') + '<br><span class="small muted">' + esc(k.id) + '</span>') : c.btcOrder ? esc(V.orderStep[c.btcOrder] || c.btcOrder) : c.hdNote ? '<span class="small muted">Ghi chú: ' + esc(c.hdNote) + '</span>' : '') + '</td><td class="small muted nowrap">' + ago(c.lastAt) + '</td></tr>';
      }).join('') + '</tbody></table></div>' + (list.length > 300 ? '<p class="small muted">Hiện 300/' + fmt(list.length) + ' khách. Dùng bộ lọc để thu hẹp.</p>' : '');
    }
    return head + '<div class="card" style="margin-bottom:14px">' + bar + '<p class="small muted" style="margin:6px 0 0">Số khách đã đi tới ít nhất từng chặng (không tính khách đã đóng) và tỷ lệ chuyển từ chặng trước.</p></div>' + filt + body;
  }
  function journey(V, id) {
    var c = V.cus.filter(function (x) { return x.id === id; })[0]; if (!c) return '';
    var ST = V.stages, cur = 0; ST.forEach(function (s, i) { if (s.k === c.stage) cur = i; });
    var steps = ST.slice(0, 7).map(function (s, i) { var st = c.stage === 'closed' ? (i === 0 ? 'done' : '') : i < cur ? 'done' : i === cur ? 'now' : ''; return '<li class="' + st + '"><span>' + (i + 1) + '</span>' + esc(s.name) + '</li>'; }).join('');
    var u = c.sale && V.cfg.roster.filter(function (r) { return r.id === c.sale; })[0];
    var tl = c.hist.slice().reverse().map(function (h) {
      var dw = /^DW\d$/.test(h.who), pu = dw ? null : personByName(V, h.who);
      return '<li><span class="jt">' + dmy(h.t) + '<br>' + hhmm(h.t) + '</span><span class="ja">' + (dw ? agSvg(h.who, 30) : photo(pu, 30)) + '</span><div><b>' + esc(dw ? h.who + ' ' + (V.dw.filter(function (d) { return d.id === h.who; })[0] || {}).name : h.who) + '</b><div>' + esc(h.what) + '</div></div></li>';
    }).join('');
    return '<div class="jr" role="dialog" aria-modal="true" aria-label="Hành trình khách ' + esc(c.id) + '"><div class="jr-in"><div class="jr-h"><div><span class="ah-k" style="color:var(--violet)">Hành trình 1 khách</span><h3><span class="mono">' + esc(c.id) + '</span> ' + pchip(c.best) + (c.combo ? ' ' + pchip(c.combo) : '') + ' ' + chip(c.score + ' điểm', 'orange') + '</h3></div><button class="btn sm" data-act="jclose" aria-label="Đóng">Đóng ✕</button></div>' +
      '<ol class="jsteps' + (c.stage === 'closed' ? ' closed' : '') + '">' + steps + '</ol>' + (c.stage === 'closed' ? '<p class="small" style="color:var(--bad);margin:0 0 8px">Đã đóng: ' + esc((V.outcomes[c.status] || [c.btcOrder || ''])[0]) + '</p>' : '') +
      '<dl class="kv"><dt>Vì sao DW2 chọn</dt><dd>' + esc((c.why || []).join(' · ')) + '</dd><dt>Người phụ trách</dt><dd>' + (u ? esc(u.name) + ' (' + esc(H.acc(u)) + ')' : 'Chưa giao') + '</dd><dt>Số liên hệ</dt><dd class="mono">' + esc((c.phone ? String(c.phone).replace(/^(\d{3})\d+(\d{3})$/, '$1****$2') : 'Không có')) + '</dd><dt>Lead BTC</dt><dd>' + (c.sub ? esc(leadSt(c.sub.status)) : 'Chưa gửi') + '</dd><dt>Đơn</dt><dd>' + (c.orders.length ? c.orders.map(function (o) { return esc(o.id) + ' (' + (o.channel || 'SOP') + (o.verified ? ', đã xác minh' : '') + ')'; }).join(', ') : 'Chưa có') + (c.btcOrder ? ' · BTC: ' + esc(V.orderStep[c.btcOrder] || c.btcOrder) : '') + '</dd></dl>' +
      '<h4 style="margin:14px 0 8px">Dòng thời gian</h4><ul class="jtl">' + tl + '</ul>' + (c.sale ? '<div class="row" style="margin-top:12px"><button class="btn pri" data-act="jconsole" data-id="' + c.id + '">Mở ở Bàn chốt đơn</button></div>' : '') + '</div></div>';
  }

  /* ---------- 11. Sơ đồ tổ chức ---------- */
  function vOrg(V) {
    var R = [['Chọn đợt khách', 'A', 'R', '', 'I', ''], ['Duyệt nội dung gửi khách', 'A', '', 'R', 'I', ''], ['Gửi chiến dịch Zalo, Fanpage', 'A', 'C', 'R', 'I', ''], ['Gọi, tư vấn, chốt đơn', 'A', '', 'C', 'R', 'R (Wi-Fi 7, Camera)'], ['Lên đơn SOP/AM, xác minh', 'A', '', '', 'R', 'R'], ['Lắp đặt sau chốt', 'I', '', 'C', 'C', 'R'], ['Khiếu nại khách', 'A', '', 'R', 'C', 'C'], ['Trần credit, dừng LLM', 'R/A', 'C', '', '', ''], ['Log minh chứng, báo cáo BTC', 'A', 'R', '', '', ''], ['Vận hành máy chủ localhost, kết nối', 'A', 'I', '', 'R (Thắng)', 'R']];
    var ppl = function (role) { return V.cfg.roster.filter(function (u) { return u.role === role; }).map(function (u) { return u.name; }).join(', '); };
    return '<div class="page-h"><div><h2>Sơ đồ tổ chức: 8 người, 8 Digital Worker</h2><p>Mỗi phòng có người phụ trách và Digital Worker đi kèm. Chỉ huy chịu trách nhiệm cuối cùng; AI không tự quyết việc gửi tin ra ngoài hay lên đơn.</p></div></div>' +
      '<section class="space"><div class="dvwrap">' + (window.DWVisual ? DWVisual.org({ base: ASSET, roster: V.cfg.roster }) : '') + '</div></section>' +
      '<div class="card" style="margin-top:14px"><h3>Ma trận trách nhiệm (RACI)</h3><p class="sub">R: thực hiện · A: chịu trách nhiệm cuối · C: được hỏi ý kiến · I: được thông báo</p><div class="tbl-wrap"><table class="raci"><thead><tr><th>Việc</th><th>Chỉ huy<br><span class="muted">' + esc(ppl('lead')) + '</span></th><th>Dữ liệu<br><span class="muted">' + esc(ppl('ops')) + '</span></th><th>Marketing, DVKH<br><span class="muted">' + esc(ppl('cs')) + '</span></th><th>Kinh doanh<br><span class="muted">' + esc(ppl('sale')) + '</span></th><th>Kỹ thuật<br><span class="muted">' + esc(ppl('tech')) + '</span></th></tr></thead><tbody>' +
      R.map(function (r) { return '<tr><td><b>' + r[0] + '</b></td>' + r.slice(1).map(function (x) { return '<td class="rc">' + (x ? '<span class="rx rx-' + x.charAt(0) + '">' + x + '</span>' : '') + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div></div>';
  }

  /* Kênh Zalo và Fanpage của đội: lấy theo email @fpt.com của từng nhân sự; bật/tắt từng kênh; DW4 xoay vòng khi gửi */
  function chanCard(V) {
    var L = V.cfg.sopChannels, S = V.sop || {}, cap = S.cap || 40, use = S.use || {}, ed = can(V, 'config');
    var head = '<div class="card" style="margin-top:14px"><h3>Kênh Zalo và Fanpage của đội<span class="sp"></span><label class="small row" style="gap:6px">Tối đa tin/page Zalo/ngày <input id="zaloDailyMax" type="number" min="1" style="width:80px" value="' + esc(String(V.cfg.zaloDailyMax || 40)) + '" data-act="zcap"' + (ed ? '' : ' disabled') + '></label></h3>' +
      '<p class="sub">Bấm "Lấy thông tin Zalo và Fanpage" để lấy mọi page Zalo và Fanpage của các email @fpt.com trong đội (email lỗi thì bỏ qua). Gửi Zalo: DW4 chia khách xoay vòng qua các page đang bật, mỗi page tối đa ' + cap + ' tin/ngày để tránh bị đánh dấu spam; khách thừa chờ hôm sau. Đăng Fanpage: mỗi bài lên page kế tiếp. Đội chưa có kênh nào thì dùng Kênh SOP ở Cài đặt vận hành.</p>';
    if (!L || !((L.zalo || []).length + (L.fb || []).length + (L.report || []).length)) return head + '<p class="muted small">Chưa lấy kênh nào.</p></div>';
    var row = function (x, kind) {
      return '<tr><td>' + chip(kind === 'zalo' ? 'Zalo' : 'Fanpage', kind === 'zalo' ? 'info' : 'ok') + '</td><td><b>' + esc(x.name || x.id) + '</b><div class="small muted mono">' + esc(x.id) + '</div></td><td class="small">' + esc(x.userName || '') + '<div class="muted">' + esc(x.email) + '</div></td>' +
        '<td class="num">' + (kind === 'zalo' ? (use[x.id] || 0) + '/' + cap : '–') + '</td><td class="rc"><input type="checkbox" data-act="sopchan" data-k="' + esc(x.key) + '"' + (x.on !== false ? ' checked' : '') + (ed ? '' : ' disabled') + ' aria-label="Bật kênh ' + esc(x.name || x.id) + '"></td></tr>';
    };
    var rows = (L.zalo || []).map(function (x) { return row(x, 'zalo'); }).concat((L.fb || []).map(function (x) { return row(x, 'fb'); })).join('');
    var rp = (L.report || []).map(function (r) {
      var err = r.zaloErr && r.fbErr ? 'Lỗi: ' + (r.zaloErr === r.fbErr ? r.zaloErr : r.zaloErr + ' · ' + r.fbErr) : !r.zalo && !r.fb ? 'Chưa kết nối page trên SOP' : '';
      return '<li>' + esc(r.name) + ' (' + esc(r.email) + '): ' + r.zalo + ' Zalo, ' + r.fb + ' Fanpage' + (err ? ' · <span style="color:var(--bad)">' + esc(String(err).slice(0, 160)) + '</span>' : '') + '</li>';
    }).join('');
    return head + (L.mock ? '<p class="small" style="color:var(--bad);margin:0 0 8px"><b>Lấy lúc API nghiệp vụ đang GIẢ LẬP: chỉ là page mẫu, không dùng khi chạy Thật. Chuyển Thật rồi lấy lại.</b></p>' : '') +
      (rows ? '<div class="tbl-wrap"><table><thead><tr><th>Loại</th><th>Page</th><th>Nhân sự sở hữu</th><th class="num">Zalo hôm nay</th><th class="rc">Bật</th></tr></thead><tbody>' + rows + '</tbody></table></div>' : '<p class="muted small">Không email nào có page Zalo hoặc Fanpage.</p>') +
      '<details class="help" style="margin-top:8px"><summary>Kết quả theo từng email · lấy lúc ' + dmyhms(L.at) + '</summary><ul class="small" style="margin:8px 0 0;padding-left:18px">' + rp + '</ul></details></div>';
  }
  /* ---------- 12. Quản trị hệ thống ---------- */
  function vAdmin(V) {
    var tab = UI.adminTab || 'users', me = actor(V), c = V.cfg;
    var tabs = [['users', 'Người dùng và phân quyền'], ['dw', 'Digital Worker'], ['conn', 'Kết nối và bảo mật'], ['log', 'Nhật ký quản trị']];
    var head = '<div class="page-h"><div><h2>Quản trị hệ thống</h2><p>Phân quyền theo vai trò, bật hoặc tạm dừng từng Digital Worker, theo dõi kết nối và nhật ký thao tác của con người.</p></div><span class="sp"></span><div class="row whobox">' + photo(me, 44) + '<div><span class="small muted">Đang đăng nhập</span><div><b>' + esc(me.name) + '</b> · ' + esc(V.roleName[me.role]) + '</div></div><button class="btn sm" data-act="pwopen">Đổi mật khẩu</button><button class="btn sm" data-act="logout">Đăng xuất</button></div></div>' +
      '<div class="row" role="tablist" style="margin-bottom:14px">' + tabs.map(function (t) { return '<button role="tab" aria-selected="' + (t[0] === tab) + '" class="btn sm' + (t[0] === tab ? ' pri' : '') + '" data-act="admintab" data-id="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>';
    var body = '';
    if (tab === 'users') {
      var AI = V.authInfo || {};
      var roster = c.roster.map(function (u, i) { var ai = AI[u.id] || {}; return '<tr><td style="width:52px">' + photo(u, 36) + '</td><td><input class="inp" data-r="' + i + '" data-f="name" value="' + esc(u.name) + '" aria-label="Họ tên"><input class="inp" style="margin-top:6px" data-r="' + i + '" data-f="email" type="email" value="' + esc(u.email || '') + '" aria-label="Email đăng nhập"><input class="inp" style="margin-top:6px" data-r="' + i + '" data-f="notifyEmail" type="email" value="' + esc(u.notifyEmail || '') + '" placeholder="Trống = nhận ở email đăng nhập" aria-label="Gmail nhận thông tin khách được giao"></td><td><select class="inp" data-r="' + i + '" data-f="role" aria-label="Vai trò">' + Object.keys(V.roleName).map(function (k) { return '<option value="' + k + '"' + (u.role === k ? ' selected' : '') + '>' + V.roleName[k] + '</option>'; }).join('') + '</select></td><td><input class="inp" data-r="' + i + '" data-f="title" value="' + esc(u.title) + '" aria-label="Nhiệm vụ"><div class="row" style="margin-top:6px;gap:6px;flex-wrap:nowrap"><input class="inp" style="min-width:0" data-r="' + i + '" data-f="saleCode" value="' + esc(u.saleCode || '') + '" placeholder="Mã NV (SOP, IBB)" aria-label="Mã nhân viên"><input class="inp" style="min-width:0" data-r="' + i + '" data-f="zalo" value="' + esc(u.zalo || '') + '" placeholder="Zalo đã khai báo BTC" aria-label="Tài khoản Zalo"></div></td><td class="small nowrap">' + (ai.changed ? chip('Đã đổi', 'ok') : chip('Mặc định', 'warn')) + '<div class="muted" style="margin-top:4px">' + (ai.lastLogin ? 'Đăng nhập ' + dmy(ai.lastLogin) + ' ' + hhmm(ai.lastLogin) : 'Chưa đăng nhập') + '</div>' + (can(V, 'users') && u.id !== me.id ? '<div style="margin-top:4px">' + bb('pr' + u.id, 'Đặt lại mật khẩu', 'sm', 'data-act="pwreset" data-id="' + u.id + '"') + '</div>' : '') + '</td></tr>'; }).join('');
      var roles = Object.keys(V.roleName);
      var matrix = V.perms.map(function (p) { return '<tr><td><b>' + esc(p[1]) + '</b></td>' + roles.map(function (r) { var on = c.perms[r] && c.perms[r].indexOf(p[0]) > -1; return '<td class="rc"><input type="checkbox" data-pr="' + r + '" data-pp="' + p[0] + '"' + (on || r === 'lead' ? ' checked' : '') + (can(V, 'users') && r !== 'lead' ? '' : ' disabled') + ' aria-label="' + esc(V.roleName[r] + ': ' + p[1]) + '"></td>'; }).join('') + '</tr>'; }).join('');
      body = '<div class="card"><h3>Đội 8 người<span class="sp"></span>' + bb('roster', 'Lưu đội', 'sm pri', 'data-act="roster"') + (can(V, 'config') ? bb('sopscan', 'Lấy thông tin Zalo và Fanpage', 'sm', 'data-act="sopscan"') : '') + '</h3><div class="tbl-wrap"><table><thead><tr><th></th><th>Họ tên, email đăng nhập</th><th>Vai trò</th><th>Nhiệm vụ · Mã NV · Zalo</th><th>Mật khẩu</th></tr></thead><tbody>' + roster + '</tbody></table></div></div>' + chanCard(V) +
        '<div class="card" style="margin-top:14px"><h3>Ma trận phân quyền<span class="sp"></span>' + bb('perms', 'Lưu phân quyền', 'sm pri', 'data-act="perms"') + '</h3><p class="sub">Quyền gắn với vai trò của tài khoản đăng nhập. Chỉ huy (Lê Văn Tiến) luôn toàn quyền, không bỏ tick được. Menu tự ẩn trang không có quyền; server từ chối mọi thao tác vượt quyền.</p><div class="tbl-wrap"><table class="raci"><thead><tr><th>Quyền</th>' + roles.map(function (r) { return '<th class="rc">' + esc(V.roleName[r]) + '</th>'; }).join('') + '</tr></thead><tbody>' + matrix + '</tbody></table></div></div>' +
        (function () { var xp = V.perms.filter(function (p) { return p[0] !== 'users'; }), dis = can(V, 'users') ? '' : ' disabled';
          return '<div class="card" style="margin-top:14px"><h3>Quyền bổ sung theo người<span class="sp"></span>' + bb('extras', 'Lưu quyền bổ sung', 'sm pri', 'data-act="extras"') + '</h3><p class="sub">Cấp thêm quyền cho từng người ngoài quyền của vai trò, ví dụ kỹ thuật vận hành máy chủ localhost. Ô xám là quyền đã có theo vai trò.</p><div class="tbl-wrap"><table class="raci"><thead><tr><th>Người</th>' + xp.map(function (p) { return '<th class="rc">' + esc(p[1]) + '</th>'; }).join('') + '</tr></thead><tbody>' +
            c.roster.filter(function (u) { return u.role !== 'lead'; }).map(function (u) { var rp = c.perms[u.role] || [], ex = u.extra || []; return '<tr><td style="min-width:190px;white-space:nowrap"><b>' + esc(u.name) + '</b><br><span class="small muted">' + esc(V.roleName[u.role] || u.role) + '</span></td>' + xp.map(function (p) { var byRole = rp.indexOf(p[0]) > -1; return '<td class="rc"><input type="checkbox" data-xu="' + u.id + '" data-xp="' + p[0] + '"' + (byRole || ex.indexOf(p[0]) > -1 ? ' checked' : '') + (byRole ? ' disabled' : dis) + ' aria-label="' + esc(u.name + ': ' + p[1]) + '"></td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div></div>'; })();
    } else if (tab === 'dw') {
      var L = V.llm.byDw || {};
      body = '<div class="card"><h3>Trạng thái 8 Digital Worker</h3><p class="sub">Tạm dừng một DW thì việc của DW đó chuyển cho con người; DW7 Kiểm soát số và DW8 Thư ký số là lớp bắt buộc, luôn bật.</p><div class="tbl-wrap"><table><thead><tr><th>Digital Worker</th><th>Mức tự chủ</th><th>Người phụ trách</th><th class="num">Lượt LLM</th><th class="num">Chi phí</th><th>Trạng thái</th></tr></thead><tbody>' +
        V.dw.map(function (d) {
          var off = c.dwOff && c.dwOff[d.id], locked = V.lockedDw.indexOf(d.id) > -1, u = byRole(V, d.ownerRole), st = L[d.id] || { calls: 0, cost: 0 };
          return '<tr><td><div class="row" style="flex-wrap:nowrap">' + agSvg(d.id, 34) + '<div><b>' + d.id + ' ' + esc(d.name) + '</b><div class="small muted">' + esc(d.job) + '</div></div></div></td><td class="small">' + esc(d.auto) + '</td><td><div class="row" style="flex-wrap:nowrap">' + photo(u, 26) + '<span class="small">' + esc(u ? u.name : '') + '</span></div></td><td class="num">' + fmt(st.calls) + '</td><td class="num">' + usd(st.cost, 3) + '</td><td>' +
            (locked ? chip('Luôn bật', 'ok') : (off ? chip('Tạm dừng', 'bad') + ' ' + bb('dw' + d.id, 'Bật lại', 'sm pri', 'data-act="dwtoggle" data-id="' + d.id + '" data-on="1"') : chip('Đang chạy', 'ok') + ' ' + bb('dw' + d.id, 'Tạm dừng', 'sm', 'data-act="dwtoggle" data-id="' + d.id + '" data-on="0"'))) + '</td></tr>';
        }).join('') + '</tbody></table></div></div>';
    } else if (tab === 'conn') {
      var m = V.mode || {};
      body = '<div class="card"><h3>Kết nối hệ thống</h3><div class="tbl-wrap"><table><thead><tr><th>Kết nối</th><th>Chế độ</th><th>Lần gọi gần nhất</th><th>Tình trạng</th><th>Ghi chú</th></tr></thead><tbody>' +
        V.health.map(function (h) { var md = h.mode === 'live' ? chip('Thật', 'ok') : h.mode === 'mock' ? chip('Giả lập', 'warn') : chip('Trình diễn', 'info'); return '<tr><td><b>' + esc(h.k) + '</b></td><td>' + md + '</td><td class="small">' + (h.last ? dmy(Date.parse(h.last)) + ' ' + hhmm(Date.parse(h.last)) : 'Chưa gọi') + '</td><td>' + (h.last ? (h.ok ? chip('Ổn', 'ok') : chip('Có lỗi', 'bad')) : chip('Chờ', 'gray')) + '</td><td class="small muted">' + esc(h.note || '') + '</td></tr>'; }).join('') + '</tbody></table></div></div>' +
        '<div class="grid g3" style="margin-top:14px"><div class="card"><h3>Khóa API</h3><p class="small">' + (API.server ? (m.keySet ? chip('Đã cấu hình trong hub4/.env', 'ok') : chip('Chưa có khóa', 'bad')) : chip('Bản trình diễn không dùng khóa', 'info')) + '</p><p class="small muted">Khóa chỉ nằm trên laptop của đội, không hiện ở giao diện, không gửi cho trình duyệt.</p></div>' +
        '<div class="card"><h3>Dữ liệu khách hàng</h3><ul class="small" style="margin:0;padding-left:18px"><li>Số điện thoại lưu trong <span class="mono">hub4/data/</span> trên máy đội.</li><li>Giao diện che số; chỉ hiện khi sale bấm gọi.</li><li>LLM chỉ nhận hồ sơ ẩn danh, không họ tên, SĐT, giới tính, tuổi.</li></ul></div>' +
        '<div class="card"><h3>Truy cập</h3><ul class="small" style="margin:0;padding-left:18px"><li>Mặc định chỉ máy chạy server truy cập được.</li><li>Cho sale dùng điện thoại cùng Wi-Fi: bật <span class="mono">HOST=0.0.0.0</span> kèm <span class="mono">ACCESS_PIN</span>.</li><li>Giới hạn 55 yêu cầu/phút tới BTC, dưới mức 60.</li></ul></div></div>';
    } else {
      var LAB = { approve_template: 'Duyệt mẫu tin', call_outcome: 'Ghi kết quả cuộc gọi', settings: 'Đổi cài đặt', mode: 'Đổi chế độ kết nối', dw_toggle: 'Bật/tạm dừng DW', budget_block: 'DW7 chặn vì chạm trần' };
      body = '<div class="card"><h3>Nhật ký quản trị<span class="sp"></span><a class="btn sm" ' + (API.server ? 'href="api/evidence.jsonl" download="minh-chung-dw.jsonl"' : 'href="#" data-act="evdl"') + '>Tải toàn bộ log</a></h3><div class="tbl-wrap"><table><thead><tr><th>Lúc</th><th>Thao tác</th><th>Người</th><th>Chi tiết</th></tr></thead><tbody>' +
        (V.audit.length ? V.audit.map(function (e) { var d = e.detail || {}; return '<tr><td class="nowrap small">' + dmy(Date.parse(e.t)) + ' ' + hhmm(Date.parse(e.t)) + '</td><td><b>' + esc(LAB[e.action] || e.action) + '</b></td><td class="small">' + esc(d.by || (e.dw === 'human' ? 'Con người' : e.dw)) + '</td><td class="small muted">' + esc(JSON.stringify(Object.assign({}, d, { by: undefined })).slice(0, 160)) + '</td></tr>'; }).join('') : '<tr><td colspan="4" class="muted">Chưa có thao tác.</td></tr>') + '</tbody></table></div></div>';
    }
    return head + body;
  }

  /* ---------- render ---------- */
  /* ---------- Kiến trúc và luồng dữ liệu: khung 6 tầng AI Agent, số liệu sống ---------- */
  var TIER = [null,
    { n: 'Đầu vào', en: 'Input Layer', c: '#38BDF8' },
    { n: 'Lõi suy luận', en: 'Reasoning Engine', c: '#4ADE80' },
    { n: 'Bộ công cụ', en: 'Tool Registry', c: '#60A5FA' },
    { n: 'Bộ nhớ', en: 'Memory Systems', c: '#F59E0B' },
    { n: 'An toàn và kiểm soát', en: 'Safety & Control', c: '#F97316' },
    { n: 'Quan sát', en: 'Observability', c: '#818CF8' }];
  /* hành động trong log minh chứng → tầng xử lý chính, tên hiển thị, đường đi qua các tầng */
  var ACT = {
    load_data: [1, 'Nạp tệp khách', [1, 4, 6]], ingest: [1, 'Nhập thêm dữ liệu', [1, 4, 6]], source_save: [1, 'Khai báo nguồn', [5, 1, 6]], source_del: [1, 'Xóa nguồn', [5, 1, 6]],
    score_all: [1, 'Phân loại 4 nghiệp vụ', [1, 6]], pick_wave: [1, 'Chia đợt khách', [1, 5, 4, 6]],
    cus360_lookup: [3, 'Cus360 lấy liên hệ', [1, 3, 5, 4, 6]], cus360_retry: [3, 'Cus360 gọi lại', [3, 5, 4, 6]],
    llm_call: [2, 'Gọi LLM Qwen3.5', [5, 2, 6]], draft_template: [2, 'Soạn mẫu tin', [4, 2, 5, 6]], call_script: [2, 'Kịch bản gọi', [4, 2, 5, 6]], assist: [2, 'Gợi ý trả lời khách', [4, 2, 5, 6]],
    approve_template: [5, 'Người duyệt mẫu', [5, 4, 6]], zalo_campaign: [3, 'Gửi Zalo megapush', [2, 5, 3, 6]], fb_post: [3, 'Đăng Fanpage', [2, 5, 3, 6]],
    assign: [3, 'Giao khách cho sale', [4, 3, 6]], call_outcome: [4, 'Ghi kết quả cuộc gọi', [2, 4, 6]], submit_lead: [3, 'Gửi số lên BTC', [4, 5, 3, 6]],
    verify_order: [3, 'Xác minh đơn SOP/AM', [3, 4, 6]], order_paid: [4, 'Ghi nhận lên tiền', [5, 4, 6]],
    budget_block: [5, 'Chặn vượt trần credit', [2, 5, 6]], block_spam: [5, 'Chặn gọi spam', [5, 6]], report_wrong: [5, 'Sale báo DW5 sai', [4, 5, 6]], block_injection: [5, 'Chặn chèn lệnh vào AI', [1, 5, 6]], fb_inbox: [3, 'Chatbot đọc bình luận Fanpage', [1, 3, 4, 6]], fb_reply_draft: [2, 'DW5 soạn trả lời Fanpage', [4, 2, 5, 6]], fb_lead: [4, 'Khách Fanpage vào hàng gọi', [1, 4, 3, 6]], sop_pages: [3, 'Lấy page Zalo/Fanpage', [3, 6]], campaign_detail: [3, 'Kiểm tra chiến dịch Zalo', [3, 6]], campaign_pause: [5, 'Tạm dừng/chạy lại chiến dịch', [5, 3, 6]], dw_toggle: [5, 'Bật/tạm dừng DW', [5, 6]], settings: [5, 'Đổi cấu hình', [5, 6]],
    deep_analyze: [2, 'DW2 phân tích sâu (LLM)', [1, 2, 6]], auto_content: [2, 'DW3 tự soạn khi có đợt', [1, 2, 6]], auto_launch: [3, 'DW6 tự giao khi đủ mẫu duyệt', [5, 3, 4, 6]], auto_sync: [3, 'DW8 tự đồng bộ BTC', [3, 4, 6]], auto_wave: [1, 'DW2 tự mở đợt mới', [1, 4, 6]],
    login: [5, 'Đăng nhập', [5, 6]], login_fail: [5, 'Đăng nhập sai', [5, 6]], logout: [5, 'Đăng xuất', [5, 6]], password_change: [5, 'Đổi mật khẩu', [5, 6]], password_reset: [5, 'Đặt lại mật khẩu', [5, 6]]
  };
  function actOf(a) { return ACT[a] || [6, a, [6]]; }
  function archMetrics(V) {
    var k = V.kpi, L = V.llm, b = V.budget, sm = V.summary || { total: 0, eligible: 0, excluded: 0 }, E = V.evByAction || {}, n = function (a) { return E[a] || 0; };
    var me = V.board.filter(function (t) { return t.me; })[0] || {}, hist = 0, open = 0;
    V.cus.forEach(function (c) { hist += (c.hist || []).length; if (c.stage !== 'closed') open++; });
    var tok = (L.inTok || 0) + (L.outTok || 0), ok = V.tpls.filter(function (t) { return t.status === 'da_duyet'; }).length;
    return {
      src: V.src ? short(V.src.name, 34) : 'Chưa nạp', rows: fmt(sm.total), elig: fmt(sm.eligible), excl: fmt(sm.excluded), srcN: fmt((V.data && V.data.sources || []).length + (V.src ? 1 : 0)),
      waves: fmt(V.waves.length), picked: fmt(k.picked), stages: fmt(V.stages.length),
      calls: fmt(L.calls), tok: fmt(tok), avgTok: L.calls ? fmt(Math.round(tok / L.calls)) : '0', retries: fmt(L.retries || 0),
      think: fmt(n('draft_template') + n('call_script') + n('assist')), act: fmt(n('cus360_lookup') + n('cus360_retry') + n('zalo_campaign') + n('fb_post') + n('submit_lead') + n('verify_order') + n('assign')), obs: fmt(n('call_outcome') + n('verify_order') + n('order_paid')),
      t_c360: fmt(n('cus360_lookup') + n('cus360_retry')), t_zalo: fmt(n('zalo_campaign')), t_fb: fmt(n('fb_post')), t_sub: fmt(n('submit_lead')), t_ord: fmt(n('verify_order')), t_file: fmt(n('load_data') + n('ingest')), t_score: fmt(sm.total), t_llm: fmt(L.calls),
      m_short: fmt(hist), m_work: fmt(open), m_long: fmt(sm.total), m_epi: fmt(V.evCount),
      p_users: fmt(V.cfg.roster.length), p_perms: fmt(V.perms.length), gate: ok + '/' + V.tpls.length, bud: usd(b.spent) + ' / ' + usd(b.budget, 0), budPct: pct(b.pct), guard: fmt(k.prevented + n('block_spam') + n('budget_block')), kill: b.kill ? 'ĐANG DỪNG' : 'Sẵn sàng',
      o_trace: fmt(V.evCount), o_cost: usd(k.credit, 3), o_cpl: k.lead ? usd(k.costPerLead, 3) : '–', o_lead: fmt(k.lead), o_ord: fmt(k.orders), o_cr: pct(k.cr, 1), o_score: me.total != null ? String(me.total).replace('.', ',') : '–'
    };
  }
  function am(key, M) { return '<b class="am" data-m="' + key + '">' + esc(M[key]) + '</b>'; }
  function archLast(V) { var t = V.trace || []; return t.length ? t[t.length - 1] : null; }
  function archHot(V) { var l = archLast(V); return l && V.now - Date.parse(l.t) < 90e3 ? actOf(l.action)[0] : 0; }
  function tierBox(i, body, extra) {
    var T = TIER[i];
    return '<section class="ar-t ar-t' + i + '" data-tier="' + i + '" style="--tc:' + T.c + '"' + (extra || '') + '><h4><span class="ar-no">Tầng ' + i + '</span>' + esc(T.n) + '<em>' + T.en + '</em></h4>' + body + '</section>';
  }
  function arNode(icon, title, sub, val, cls) { return '<div class="ar-n ' + (cls || '') + '"><span class="ar-ic">' + icon + '</span><div><b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</div>' + (val || '') + '</div>'; }
  var AI = { in: '👤', cls: '🧭', dec: '🧩', llm: '🧠', pad: '📝', tool: '🛠️', c360: '🗂️', zalo: '💬', fb: '📣', sub: '📤', ord: '🧾', file: '📄', calc: '🧮', key: '🔑', gate: '✅', bud: '💲', guard: '🛡️', trace: '📈', cost: '💰', eval: '🎯', mem1: '💭', mem2: '📋', mem3: '🗄️', mem4: '🕘' };
  function archTrace(V) {
    var t = (V.trace || []).slice(-12).reverse();
    if (!t.length) return '<p class="muted" style="margin:6px 0">Chưa có sự kiện. Nạp dữ liệu hoặc tạo đợt để thấy dòng chảy.</p>';
    return t.map(function (e, i) {
      var a = actOf(e.action), path = a[2].map(function (x) { return '<i style="--tc:' + TIER[x].c + '">T' + x + '</i>'; }).join('<span>›</span>');
      return '<button class="ar-ev' + (i === 0 ? ' new' : '') + '" data-act="archev" data-id="' + esc(e.action) + '"><time>' + hhmm(e.t) + '</time><span class="ar-dw">' + esc(e.dw === 'human' ? 'Người' : e.dw) + '</span><span class="ar-lb">' + esc(a[1]) + (e.cus ? ' · <code>' + esc(e.cus) + '</code>' : '') + '</span><span class="ar-path">' + path + '</span></button>';
    }).join('');
  }
  function toolDot(V, M, x) { var h = (V.health || [])[x[3]]; return M[x[2]] === '0' || !h ? 'idle' : h.ok ? 'ok' : 'bad'; }

  /* ---------- Luồng dữ liệu 6 bước, đọc trong 10 giây ---------- */
  var DWC = { DW1: '#3B82F6', DW2: '#16A34A', DW3: '#EA580C', DW4: '#DB2777', DW5: '#E11D48', DW6: '#CA8A04', DW7: '#7C3AED', DW8: '#0891B2' };
  function fxWho(list) { return list.map(function (w) { return DWC[w] ? '<span class="fx-dw" style="--c:' + DWC[w] + '">' + w + '</span>' : '<span class="fx-hu">👤 ' + esc(w) + '</span>'; }).join(''); }
  function rowsN(V) { var sm = V.summary; return (sm && sm.total) || (V.src && V.src.rows) || (V.srcPrev && V.srcPrev.rows) || 0; }
  function flowSteps(V) {
    var k = V.kpi, sm = V.summary || {}, d = (V.data && V.data.c360) || {}, ok = V.tpls.filter(function (t) { return t.status === 'da_duyet'; }).length;
    var scripts = V.cus.filter(function (c) { return c.script; }).length, camps = (V.camps || []).filter(function (c) { return c.status !== 'loi'; }).length, R = rowsN(V);
    return [
      { ic: '📥', t: 'Dữ liệu vào', v: fmt(R), u: 'khách trong tệp BTC', s: (V.src ? 'Đang nạp: ' + short(V.src.name, 26) : V.srcPrev ? 'Đã xử lý tệp, dữ liệu chỉ giữ trong bộ nhớ' : 'Chưa nạp tệp') + ' · Cus360 trả số ' + fmt(d.phone || k.phone) + ' khách', w: ['DW1', 'Vận hành'], c: '#3B82F6' },
      { ic: '🎯', t: 'AI chọn đúng khách', v: fmt(k.picked), u: 'khách được chọn', s: (sm.eligible ? fmt(sm.eligible) + ' đủ điều kiện, loại ' + fmt(sm.excluded) + ' CSAT 1–2' : 'Chấm 4 nghiệp vụ, không tốn credit') + ' · ' + fmt(V.waves.length) + ' đợt', w: ['DW2', 'Vận hành duyệt đợt'], c: '#16A34A' },
      { ic: '✉️', t: 'AI chuẩn bị tiếp cận', v: fmt(k.msg), u: 'khách đã được tiếp cận', s: ok + ' mẫu đã duyệt · ' + fmt(camps) + ' chiến dịch Zalo · ' + fmt(scripts) + ' kịch bản', w: ['DW3', 'DW4', 'DW5', 'DVKH duyệt'], c: '#EA580C' },
      { ic: '📞', t: 'Người gọi và chốt', v: fmt(k.called), u: 'cuộc gọi đã ghi kết quả', s: fmt(k.engaged) + ' quan tâm · ' + fmt(k.agreed) + ' đồng ý lên đơn', w: ['DW6', 'Sale', 'Kỹ thuật'], c: '#F97316', h: 1 },
      { ic: '✅', t: 'BTC xác thực', v: fmt(k.lead), u: 'lead hợp lệ', s: fmt(k.orders) + ' đơn · chuyển đổi ' + pct(k.cr, 1) + ' · ' + vnd(k.revenue || k.revenueEst), w: ['DW6', 'DW8'], c: '#22C55E' },
      { ic: '🛡️', t: 'Kiểm soát, minh chứng', v: usd(k.credit, 2), u: 'credit tính điểm', s: fmt(k.prevented) + ' lần DW7 chặn trước · ' + fmt(V.evCount) + ' dòng log', w: ['DW7', 'Chỉ huy'], c: '#7C3AED' }
    ];
  }
  function flowBoard(V) {
    var st = flowSteps(V);
    return '<section class="space fx"><div class="fx-hd"><div><span class="ah-k">Đọc trong 10 giây</span><b>Dữ liệu vào → AI xử lý → người quyết định → BTC xác thực</b></div><div class="fx-lg"><span class="fx-dw" style="--c:#60A5FA">DW</span> AI làm <span class="fx-hu">👤</span> người quyết</div></div>' +
      '<ol class="fx-row">' + st.map(function (x, i) {
        return '<li class="fx-c' + (x.h ? ' hm' : '') + '" style="--c:' + x.c + ';animation-delay:' + (i * 0.08) + 's"><span class="fx-no">' + (i + 1) + '</span><span class="fx-ic" aria-hidden="true">' + x.ic + '</span><b class="fx-t">' + x.t + '</b><span class="fx-v">' + x.v + '</span><span class="fx-u">' + x.u + '</span><span class="fx-s">' + esc(x.s) + '</span><span class="fx-w">' + fxWho(x.w) + '</span>' + (i < st.length - 1 ? '<i class="fx-ar" aria-hidden="true"></i>' : '') + '</li>';
      }).join('') + '</ol>' +
      '<div class="fx-pr"><span>⚙️ AI làm phần lặp lại: lọc, soạn, giao, đối soát</span><span>👤 Người giữ 4 quyết định: duyệt đợt, duyệt tin, gọi chốt, lắp đặt</span><span>🧾 Mỗi bước có 1 dòng log theo mã khách</span></div></section>';
  }
  function vArch(V) {
    var M = archMetrics(V), hot = archHot(V), h = V.health || [];
    var t1 = tierBox(1, '<div class="ar-row">' +
      arNode(AI.in, 'Nguồn vào', am('src', M) + ' · ' + am('srcN', M) + ' nguồn', '<span class="ar-v">' + am('rows', M) + '<small>dòng</small></span>', 'pill') + '<span class="ar-arrow" aria-hidden="true"></span>' +
      arNode(AI.cls, 'Phân loại nghiệp vụ', 'DW2 chấm 4 nghiệp vụ, loại ' + am('excl', M) + ' khách', '<span class="ar-v">' + am('elig', M) + '<small>đủ điều kiện</small></span>') + '<span class="ar-arrow" aria-hidden="true"></span>' +
      arNode(AI.dec, 'Chia việc', am('waves', M) + ' đợt · ' + am('stages', M) + ' chặng pipeline', '<span class="ar-v">' + am('picked', M) + '<small>khách đã chọn</small></span>') +
      '<svg class="ar-dag" viewBox="0 0 120 40" aria-hidden="true"><path d="M8 20L36 8M8 20L36 32M36 8L68 8M36 32L68 32M68 8L96 20M68 32L96 20M96 20L114 20"/><circle cx="8" cy="20" r="4"/><circle cx="36" cy="8" r="4" class="b"/><circle cx="36" cy="32" r="4"/><circle cx="68" cy="8" r="4"/><circle cx="68" cy="32" r="4" class="b"/><circle cx="96" cy="20" r="4"/><circle cx="114" cy="20" r="4" class="b"/></svg></div>', ' data-wire="t1"');
    var react = '<div class="ar-react"><svg viewBox="0 0 220 170" aria-hidden="true"><defs><marker id="arM" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#4ADE80"/></marker></defs><ellipse cx="110" cy="85" rx="92" ry="64" class="ring"/><path d="M60 34A92 64 0 0 1 198 70" class="arc" marker-end="url(#arM)"/><path d="M190 118A92 64 0 0 1 80 146" class="arc" marker-end="url(#arM)"/><path d="M30 120A92 64 0 0 1 40 44" class="arc" marker-end="url(#arM)"/><circle r="5" class="spark"><animateMotion dur="5s" repeatCount="indefinite" path="M18 85a92 64 0 1 1 184 0a92 64 0 1 1 -184 0"/></circle><text x="110" y="82" class="lbl">Vòng ReAct</text><text x="110" y="98" class="sub">ép tool_choice</text></svg>' +
      '<div class="ar-rn th"><b>💡 Suy nghĩ</b><small>DW3, DW5 soạn</small>' + am('think', M) + '</div><div class="ar-rn ac"><b>⚡ Hành động</b><small>gọi công cụ</small>' + am('act', M) + '</div><div class="ar-rn ob"><b>👁 Quan sát</b><small>kết quả, phản hồi</small>' + am('obs', M) + '</div></div>';
    var t2 = tierBox(2, '<div class="ar-llm">' + AI.llm + ' <b>LLM nội bộ BTC · Qwen3.5</b><span>' + am('calls', M) + ' lượt · ' + am('tok', M) + ' token · TB ' + am('avgTok', M) + '/lượt · ' + am('retries', M) + ' thử lại</span></div><div class="ar-t2b"><div class="ar-pad"><b>' + AI.pad + ' Nháp làm việc</b><small>Hồ sơ ẩn danh: không họ tên, số điện thoại, giới tính, tuổi</small><i></i><i></i><i></i></div>' + react + '</div>');
    var tools = [[AI.c360, 'Cus360 data-ai', 't_c360', 1], [AI.zalo, 'SOP Zalo', 't_zalo', 2], [AI.fb, 'SOP Fanpage', 't_fb', 3], [AI.sub, 'Gửi số BTC', 't_sub', 4], [AI.ord, 'Tra đơn SOP/AM', 't_ord', 5], [AI.file, 'Đọc xlsx/CSV', 't_file', -1], [AI.calc, 'Chấm điểm luật', 't_score', -1], [AI.llm, 'LLM tool_choice', 't_llm', 0]];
    var t3 = tierBox(3, '<div class="ar-tools">' + tools.map(function (x) { return '<div class="ar-tool">' + (x[3] >= 0 ? '<i class="ar-dot ' + toolDot(V, M, x) + '" data-dot="' + x[3] + '" data-k="' + x[2] + '"></i>' : '') + '<span class="ar-ic">' + x[0] + '</span><b>' + x[1] + '</b>' + am(x[2], M) + '</div>'; }).join('') + '</div><div class="ar-schema">Mô tả công cụ <code>name</code><code>description</code><code>params</code><code>return</code></div>');
    var mem = [[AI.mem1, 'Ngắn hạn', 'Lịch sử trao đổi từng khách', 'm_short', 'dòng'], [AI.mem2, 'Làm việc', 'Khách đang trong pipeline', 'm_work', 'khách'], [AI.mem3, 'Dài hạn', 'Hồ sơ khách trên laptop đội', 'm_long', 'hồ sơ'], [AI.mem4, 'Nhật ký', 'evidence.jsonl, học từ kết quả', 'm_epi', 'sự kiện']];
    var t4 = tierBox(4, '<div class="ar-mem">' + mem.map(function (x) { return '<div class="ar-mc"><span class="ar-ic big">' + x[0] + '</span><b>' + x[1] + '</b><small>' + x[2] + '</small><span class="ar-v">' + am(x[3], M) + '<small>' + x[4] + '</small></span></div>'; }).join('') + '</div>');
    var t5 = tierBox(5, '<div class="ar-ctl">' +
      '<div class="ar-cc"><span class="ar-ic">' + AI.key + '</span><b>Phân quyền</b><small>' + am('p_users', M) + ' người · ' + am('p_perms', M) + ' quyền</small></div>' +
      '<div class="ar-cc"><span class="ar-ic">' + AI.gate + '</span><b>Cổng duyệt</b><small>Mẫu đã duyệt ' + am('gate', M) + '</small></div>' +
      '<div class="ar-cc"><span class="ar-ic">' + AI.bud + '</span><b>Trần credit</b><small>' + am('bud', M) + '</small><span class="ar-bar"><i data-w="budPct" style="width:' + Math.min(100, V.budget.pct * 100) + '%"></i></span></div>' +
      '<div class="ar-cc"><span class="ar-ic">' + AI.guard + '</span><b>DW7 chặn</b><small>' + am('guard', M) + ' lần · ' + am('kill', M) + '</small></div></div>');
    var t6 = tierBox(6, '<div class="ar-obs">' +
      '<div class="ar-oc"><span class="ar-ic">' + AI.trace + '</span><b>Truy vết</b><small>' + am('o_trace', M) + ' dòng log</small><span class="ar-spark" aria-hidden="true"><i></i><i></i><i></i><i></i></span></div>' +
      '<div class="ar-oc"><span class="ar-ic">' + AI.cost + '</span><b>Chi phí</b><small>' + am('o_cost', M) + ' · ' + am('o_cpl', M) + '/lead</small></div>' +
      '<div class="ar-oc"><span class="ar-ic">' + AI.eval + '</span><b>Đánh giá</b><small>' + am('o_lead', M) + ' lead · ' + am('o_ord', M) + ' đơn · CR ' + am('o_cr', M) + ' · điểm ' + am('o_score', M) + '</small></div></div>');
    var board = '<div class="ar-board' + (hot ? ' has-hot' : '') + '" id="arBoard" data-hot="' + hot + '">' + t1 + t2 + t3 + t4 + t5 + t6 + '<div class="ar-e2e" aria-hidden="true"><span>Truy vết toàn trình</span></div><svg class="ar-wires" id="arWires" aria-hidden="true"></svg></div>';
    return '<div class="page-h"><div><h2>Kiến trúc và luồng dữ liệu</h2><p>Một khách đi qua hệ thống theo 6 bước. Mỗi ô là số liệu thật, tự cập nhật. Muốn xem chi tiết kỹ thuật, mở "Khung 6 tầng" bên dưới.</p></div><span class="sp"></span><div class="row">' + (API.server ? '' : '<button class="btn pri" data-act="archdemo"' + (ARCH.running ? ' disabled' : '') + '>⚡ Chạy thử 1 vòng (demo)</button>') + '<button class="btn" data-act="archplay">▶ Phát lại 12 sự kiện gần nhất</button></div></div>' +
      flowBoard(V) +
      '<details class="ar-more" id="arMore"' + (UI.arOpen ? ' open' : '') + '><summary><b>Khung 6 tầng kỹ thuật</b> theo mentor: đầu vào, suy luận, công cụ, bộ nhớ, kiểm soát, quan sát · dành cho BGK công nghệ</summary>' +
      '<section class="space ar-space">' + board + '</section></details>' +
      '<div class="card" style="margin-top:14px"><h3>Dòng truy vết toàn trình<span class="sp"></span><span class="muted" style="font-size:12.5px;font-weight:500">Bấm một sự kiện để xem nó đi qua những tầng nào</span></h3><div class="ar-evs" id="arEvs">' + archTrace(V) + '</div></div>' +
      '<div class="card" style="margin-top:14px"><h3>6 tầng trong Thăng Long Hub</h3><div class="tbl-wrap"><table><thead><tr><th>Tầng</th><th>Thành phần trong hệ thống</th><th>DW và người</th></tr></thead><tbody>' +
      [[1, 'File BTC, Google Sheet, nhập tay, API ngoài → chấm 4 nghiệp vụ → đợt khách và 8 chặng pipeline', 'DW1, DW2 · VanTh2 duyệt đợt'], [2, 'LLM nội bộ BTC (Qwen3.5), ép tool_choice, tự thử lại 1 lần; chỉ nhận hồ sơ ẩn danh', 'DW3, DW5'], [3, 'Cus360 data-ai, SOP Zalo megapush, SOP Fanpage, submissions, tra đơn SOP/AM, đọc xlsx/CSV, chấm điểm luật', 'DW1, DW4, DW6 · LocPt9, ThangCv'], [4, 'Lịch sử từng khách, trạng thái pipeline, hồ sơ trên laptop (hub4/data), evidence.jsonl', 'DW8'], [5, V.perms.length + ' quyền theo sơ đồ tổ chức, người duyệt đợt và mẫu tin, trần credit ' + usd(V.cfg.budget, 0) + ', công tắc DỪNG, chặn spam, che dữ liệu cá nhân, chống chèn lệnh vào AI', 'DW7 · Chỉ huy TienLv2'], [6, 'Log minh chứng theo mã khách, chi phí mỗi lượt, phễu, bảng điểm BTC', 'DW8 · Chỉ huy TienLv2']]
        .map(function (r) { return '<tr><td><b style="color:' + TIER[r[0]].c + '">T' + r[0] + '</b> ' + esc(TIER[r[0]].n) + '</td><td>' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td></tr>'; }).join('') + '</tbody></table></div></div>';
  }
  /* đường dây giữa các tầng: đo vị trí rồi vẽ SVG có hạt sáng chạy */
  document.addEventListener('toggle', function (e) { if (e.target && e.target.id === 'arMore') { UI.arOpen = e.target.open; if (e.target.open) setTimeout(archWire, 30); } }, true);
  function archWire() {
    var bd = $('#arBoard'), sv = $('#arWires'); if (!bd || !sv) return;
    var R = bd.getBoundingClientRect(), box = function (i) { var e = bd.querySelector('.ar-t' + i); if (!e) return null; var r = e.getBoundingClientRect(); return { x: r.left - R.left, y: r.top - R.top, w: r.width, h: r.height }; };
    var b = [null, box(1), box(2), box(3), box(4), box(5), box(6)], e2e = bd.querySelector('.ar-e2e'), er = e2e && e2e.getBoundingClientRect();
    sv.setAttribute('viewBox', '0 0 ' + R.width + ' ' + R.height); sv.setAttribute('width', R.width); sv.setAttribute('height', R.height);
    var stacked = b[2] && b[3] && Math.abs(b[2].y - b[3].y) > 40, W = [];
    var cx = function (q, f) { return q.x + q.w * (f == null ? .5 : f); };
    if (stacked) { for (var i = 1; i < 6; i++) if (b[i] && b[i + 1]) W.push(['M' + cx(b[i], .5) + ' ' + (b[i].y + b[i].h) + 'V' + b[i + 1].y, TIER[i].c, i, i + 1]); }
    else {
      W.push(['M' + cx(b[1], .7) + ' ' + (b[1].y + b[1].h) + 'C' + cx(b[1], .7) + ' ' + (b[2].y + 4) + ' ' + cx(b[2], .5) + ' ' + (b[1].y + b[1].h + 4) + ' ' + cx(b[2], .5) + ' ' + b[2].y, TIER[1].c, 1, 2]);
      var my = b[2].y + b[2].h * .62; W.push(['M' + (b[2].x + b[2].w) + ' ' + my + 'H' + b[3].x, TIER[3].c, 2, 3]);
      W.push(['M' + cx(b[2], .5) + ' ' + (b[2].y + b[2].h) + 'V' + b[4].y, TIER[4].c, 2, 4]);
      W.push(['M' + cx(b[3], .5) + ' ' + (b[3].y + b[3].h) + 'V' + b[5].y, TIER[5].c, 3, 5, 1]);
      W.push(['M' + (b[4].x + b[4].w) + ' ' + (b[5].y + b[5].h * .5) + 'H' + b[5].x, TIER[5].c, 4, 5, 1]);
      W.push(['M' + cx(b[5], .5) + ' ' + (b[5].y + b[5].h) + 'V' + b[6].y, TIER[6].c, 5, 6]);
      if (er) { var ex = er.left - R.left + er.width / 2; W.push(['M' + (b[6].x + b[6].w) + ' ' + (b[6].y + b[6].h * .5) + 'H' + ex + 'V' + (b[1].y + b[1].h * .5) + 'H' + (b[1].x + b[1].w), TIER[6].c, 6, 1, 1]); }
    }
    sv.innerHTML = W.map(function (w, i) {
      var d = w[0], dur = (2.2 + (i % 3) * .5) + 's';
      return '<g class="ar-w" data-a="' + w[2] + '" data-b="' + w[3] + '"><path d="' + d + '" class="base"/><path d="' + d + '" class="flow' + (w[4] ? ' dash' : '') + '" style="stroke:' + w[1] + '"/><circle r="3.6" style="fill:' + w[1] + '"><animateMotion dur="' + dur + '" repeatCount="indefinite" path="' + d + '"/></circle></g>';
    }).join('');
    archMark();
  }
  function archMark(path) {
    var bd = $('#arBoard'); if (!bd) return;
    var hot = path ? 0 : +bd.getAttribute('data-hot');
    bd.querySelectorAll('.ar-t').forEach(function (t) { var i = +t.getAttribute('data-tier'); t.classList.toggle('hot', hot === i); t.classList.toggle('lit', !!path && path.indexOf(i) > -1); t.classList.toggle('dim', !!path && path.indexOf(i) < 0); });
    bd.querySelectorAll('.ar-w').forEach(function (g) { var a = +g.getAttribute('data-a'), b = +g.getAttribute('data-b'), on = !!path && path.some(function (x, j) { var y = path[j + 1]; return y && ((x === a && y === b) || (x === b && y === a)); }); g.classList.toggle('on', on); g.classList.toggle('dim', !!path && !on); });
  }
  var ARCH = { timer: null };
  function archPlayPath(path, done) {
    clearTimeout(ARCH.timer); ARCH.playing = true; var i = 0;
    (function step() { if (UI.view !== 'kien-truc') return; i++; archMark(path.slice(0, i)); if (i < path.length) ARCH.timer = setTimeout(step, 520); else ARCH.timer = setTimeout(function () { if (done) done(); else { ARCH.playing = false; archMark(); } }, 1400); })();
  }
  function archReplay() {
    var t = (UI.V.trace || []).slice(-12), k = 0, evs = document.querySelectorAll('#arEvs .ar-ev');
    if (!t.length) return toast('Chưa có sự kiện để phát lại');
    (function next() {
      if (k >= t.length || UI.view !== 'kien-truc') { ARCH.playing = false; archMark(); evs.forEach(function (x) { x.classList.remove('cur'); }); return; }
      var e = t[k], el = evs[t.length - 1 - k]; evs.forEach(function (x) { x.classList.remove('cur'); }); if (el) el.classList.add('cur');
      k++; archPlayPath(actOf(e.action)[2], next);
    })();
  }
  /* chỉ ở bản trình diễn: chạy trọn 1 vòng từ chia đợt tới chốt đơn để thấy dữ liệu chạy qua 6 tầng */
  async function archDemo() {
    if (API.server || ARCH.running) return;
    var V = UI.V, me = H.acc(actor(V)), wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
    var btn = $('[data-act="archdemo"]'); ARCH.running = true; if (btn) btn.disabled = true;
    async function step(label, fn) { var r = await fn(); await refresh(false); var l = archLast(UI.V); if (l) archPlayPath(actOf(l.action)[2], function () { ARCH.playing = false; archMark(); }); toast(label); await wait(2600); return r; }
    try {
      var w = await step('DW2 chia đợt 12 khách, DW1 lấy số qua Cus360', function () { return call('wave', { size: 12 }); });
      await step('DW3 soạn mẫu tin bằng LLM', function () { return call('content', { wave: w.id }); });
      var tp = UI.V.tpls.filter(function (t) { return t.wave === w.id && t.status === 'cho_duyet'; });
      for (var i = 0; i < tp.length; i++) await (i ? call('approve', { tpl: tp[i].id, text: null, by: me }) : step('Người duyệt mẫu tin (cổng duyệt)', function () { return call('approve', { tpl: tp[0].id, text: null, by: me }); }));
      await step('DW4 gửi Zalo megapush qua SOP', function () { return call('launch', { wave: w.id, channel: 'zalo' }); });
      await step('DW6 giao khách cho sale', function () { return call('launch', { wave: w.id, channel: 'call' }); });
      var c = UI.V.cus.filter(function (x) { return x.wave === w.id && x.hasPhone && x.sale; })[0];
      if (c) {
        await step('DW5 soạn kịch bản gọi cho ' + c.id, function () { return call('script', { id: c.id }); });
        var ob = { id: c.id, outcome: 'dong_y', channel: 'call', orderId: String(100000 + Math.floor(Math.random() * 899999)) };
        try { await call('outcome', ob); }
        catch (e1) { archPlayPath([5, 6], function () { ARCH.playing = false; archMark(); }); toast(e1.message); await wait(3200); ob.force = true; await step('Mô phỏng 1 giờ sau: sale gọi lại, khách đồng ý', function () { return call('outcome', ob); }); }
        await refresh(false);
      }
      toast('Xong 1 vòng: xem dòng truy vết bên dưới');
    } catch (e) { toast(e.message, true); }
    ARCH.running = false; var b2 = $('[data-act="archdemo"]'); if (b2) b2.disabled = false;
  }
  function archPatch(V) {
    var M = archMetrics(V), bd = $('#arBoard'); if (!bd) return render();
    bd.querySelectorAll('[data-m]').forEach(function (el) { var v = M[el.getAttribute('data-m')]; if (v != null && el.textContent !== String(v)) { el.textContent = v; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); } });
    bd.querySelectorAll('[data-dot]').forEach(function (d) { d.className = 'ar-dot ' + toolDot(V, M, [0, 0, d.getAttribute('data-k'), +d.getAttribute('data-dot')]); });
    var w = bd.querySelector('[data-w="budPct"]'); if (w) w.style.width = Math.min(100, V.budget.pct * 100) + '%';
    var hot = archHot(V); bd.setAttribute('data-hot', hot); bd.classList.toggle('has-hot', !!hot);
    var l = archLast(V), key = l ? l.t + l.action : '';
    if (key !== ARCH.last) { ARCH.last = key; var ev = $('#arEvs'); if (ev) ev.innerHTML = archTrace(V); }
    if (!ARCH.playing) archMark();
    topbar();
  }
  var VIEWS = { 'can-nguoi': vNeed, 'kien-truc': vArch, 'tong-quan': vHome, 'phong-dw': vRoom, 'nguon-du-lieu': vSource, 'du-lieu': vData, 'chien-dich': vCamp, 'kho-tri-thuc': vKb, 'ban-chot': vConsole, credit: vCredit, 'bang-diem': vBoard, 'tuan-thu': vComply, 'hieu-qua': vImpact, pipeline: vPipe, 'to-chuc': vOrg, 'quan-tri': vAdmin, 'cai-dat': vSettings };
  function render() {
    if (!UI.V) return;
    document.body.setAttribute('data-view', UI.view);
    shell(); topbar();
    var m = $('#main'), y = window.scrollY;
    if (!canView(UI.V, UI.view)) UI.view = homeView(UI.V);
    m.innerHTML = aiStrip(UI.V) + VIEWS[UI.view](UI.V) + (UI.journey && UI.view === 'pipeline' ? journey(UI.V, UI.journey) : '');
    window.scrollTo(0, y);
    if (UI.view === 'kien-truc') { ARCH.last = null; ARCH.playing = false; clearTimeout(ARCH.timer); var l = archLast(UI.V); ARCH.last = l ? l.t + l.action : ''; requestAnimationFrame(archWire); }
  }
  function typing() { var a = document.activeElement; return a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && $('#main').contains(a); }
  async function refresh(force) {
    if (!UI.me) return;
    try { var v = await getView(); UI.V = v; if (force) UI.dirty = false; if (!force && UI.view === 'kien-truc' && $('#arBoard')) archPatch(v); else if (force || (!typing() && !UI.dirty)) render(); else { shell(); topbar(); } }
    catch (e) { toast('Mất kết nối server: ' + e.message, true); }
  }

  /* ---------- sự kiện ---------- */
  document.addEventListener('click', function (e) {
    if (e.target.classList && e.target.classList.contains('jr')) { UI.journey = null; render(); return; }
    if (UI.umenu && !e.target.closest('.umwrap')) { UI.umenu = false; topbar(); }
    var g = e.target.closest('[data-go]'); if (g) { e.preventDefault(); setView(g.getAttribute('data-go')); return; }
    var a = e.target.closest('[data-act]'); if (!a || a.tagName === 'SELECT' || a.type === 'file') return;
    var k = a.getAttribute('data-act'), id = a.getAttribute('data-id'), V = UI.V;
    if (ACTPERM[k] && V && !can(V, ACTPERM[k])) { var me = actor(V); toast(me.name + ' (' + V.roleName[me.role] + ') chưa có quyền "' + (V.perms.filter(function (x) { return x[0] === ACTPERM[k]; })[0] || [0, ACTPERM[k]])[1] + '". Đổi người thao tác ở Quản trị hệ thống.', true); return; }
    if (k === 'admintab') { UI.adminTab = id; render(); return; }
    if (k === 'umenu') { UI.umenu = !UI.umenu; topbar(); return; }
    if (k === 'logout') { UI.umenu = false; doLogout(); return; }
    if (k === 'pwopen') { UI.umenu = false; topbar(); pwModal(); return; }
    if (k === 'pwclose') { $('#modal').innerHTML = ''; return; }
    if (k === 'pwreset') { var tu = V.cfg.roster.filter(function (x) { return x.id === id; })[0]; if (!confirm('Đặt lại mật khẩu của ' + tu.name + ' về mật khẩu ban đầu?')) return; return act('pr' + id, function () { return call('admin/reset-password', { uid: id }); }, 'Đã đặt lại mật khẩu của ' + tu.name); }
    if (k === 'archplay') { archReplay(); return; }
    if (k === 'soppages') { var em = $('#sopEmail') ? $('#sopEmail').value.trim() : ''; return act('soppages', async function () { if (em && em !== V.cfg.sopEmail) await call('settings', { sopEmail: em }); var r = await call('sop/pages', {}); UI.sopPages = r; return r; }, function (r) { return (r.live ? '' : 'GIẢ LẬP, không điền: ') + 'Zalo: ' + r.zalo.length + ' page' + (r.zaloErr ? ' (lỗi ' + r.zaloErr + ')' : '') + ' · Fanpage: ' + r.fb.length + (r.fbErr ? ' (lỗi ' + r.fbErr + ')' : ''); }); }
    if (k === 'sopscan') return act('sopscan', function () { return call('sop/scan', {}); }, function (r) { var bad = r.report.filter(function (x) { return x.zaloErr && x.fbErr; }).length; return (r.live ? '' : 'GIẢ LẬP: ') + 'Lấy được ' + r.zalo + ' page Zalo, ' + r.fb + ' Fanpage từ ' + r.emails + ' email' + (bad ? ' (' + bad + ' email lỗi, đã bỏ qua)' : ''); });
    if (k === 'campsync') return act('campsync', function () { return call('camp/sync', {}); }, function (r) { return 'Đã kiểm tra ' + r.checked + '/' + r.of + ' chiến dịch'; });
    if (k === 'camppause') { var pz = a.getAttribute('data-v') === '1'; if (pz && !confirm('Tạm dừng mọi chiến dịch Zalo đang chạy?')) return; return act(pz ? 'camppause' : 'campresume', function () { return call('camp/pause', { pause: pz }); }, function (r) { return (pz ? 'Đã tạm dừng ' : 'Đã chạy lại ') + r.changed + ' chiến dịch' + (r.errors.length ? ', ' + r.errors.length + ' lỗi' : ''); }); }
    if (k === 'fbinbox') return act('fbinbox', function () { return call('fb/inbox', {}); }, function (r) { return 'Đọc ' + r.posts + ' bài, ' + r.added + ' bình luận mới' + (r.phones ? ', ' + r.phones + ' khách để lại số' : ''); });
    if (k === 'ibreply') return act('ibr' + id, function () { return call('fb/reply', { id: id }); }, 'DW5 đã soạn câu trả lời');
    if (k === 'iblead') return act('ibl' + id, function () { return call('fb/lead', { id: id }); }, function (r) { return 'Đã đưa khách ' + r.id + ' vào hàng gọi'; });
    if (k === 'kqcopy') { copyText(slideKQText(V), 'Đã sao chép, dán vào slide_chung_ket.html'); return; }
    if (k === 'leadadd') { var ph = ($('#lPhone') || {}).value || ''; if (!H.normPhone(ph)) { toast('Số điện thoại chưa đúng định dạng', true); return; } return act('leadadd', function () { return call('lead/add', { row: { 'SĐT': ph, 'Họ tên': $('#lName').value, 'Nhu cầu': $('#lNeed').value, 'Kênh': V.channelNames[$('#lCh').value], 'Chiến dịch': $('#lCamp').value, 'Người nhận': H.acc(actor(V)) } }); }, function (r) { if (r.added) ['#lPhone', '#lName', '#lNeed', '#lCamp'].forEach(function (q) { var e = $(q); if (e) e.value = ''; }); return r.added ? 'Đã thêm lead, DW6 đưa vào hàng gọi' : 'Số đã có trong hệ thống (trùng), không thêm'; }); }
    if (k === 'spend') { var spd = {}; document.querySelectorAll('[data-spend]').forEach(function (e) { spd[e.getAttribute('data-spend')] = +e.value || 0; }); return act('spend', function () { return call('settings/spend', { spend: spd }); }, 'Đã lưu chi phí quảng cáo'); }
    if (k === 'deep') { var dn = +a.getAttribute('data-n') || 50; return act('deep', function () { return call('deep', { n: dn }); }, function (r) { return 'DW2 đã phân tích thêm ' + fmt(r.done) + ' khách' + (r.err ? ' (dừng: ' + r.err + ')' : ''); }); }
    if (k === 'personal') return act('pm' + id, function () { return call('personal', { id: id }); }, 'DW3 đã soạn tin Zalo riêng');
    if (k === 'zalosent') return act('zs' + id, function () { return call('zalo-sent', { id: id }); }, 'Đã ghi nhận tin gửi từ Zalo của bạn');
    /* Zalo: điện thoại mở app Zalo qua zalo.me; máy tính KHÔNG mở zalo.me trên trình duyệt (Zalo bắt xác minh chống spam), chỉ sao chép số để tìm trong Zalo PC */
    if (k === 'zaloopen') { var cz = V.cus.filter(function (x) { return x.id === id; })[0], ph = cz && String(cz.phone || '').replace(/\D/g, ''); if (!ph || /\*/.test(cz.phone)) return toast('Bấm "Hiện số để gọi" trước', true);
      if (touchDev()) { window.open('https://zalo.me/' + ph, '_blank', 'noopener'); return; }
      copyText(ph, 'Đã sao chép số ' + ph.slice(0, 3) + '****' + ph.slice(-3) + '. Mở app Zalo PC, dán vào ô Tìm kiếm, mở khách rồi dán tin.'); return; }
    if (k === 'msgcopy') { var cm = V.cus.filter(function (x) { return x.id === id; })[0]; copyText(cm && cm.msg && cm.msg.text, 'Đã sao chép, dán vào Zalo'); return; }
    if (k === 'ibcopy') { var ib = (V.inbox || []).filter(function (x) { return x.id === id; })[0]; copyText(ib && ib.reply, 'Đã sao chép, dán trên SOP Chat'); return; }
    if (k === 'archdemo') { archDemo(); return; }
    if (k === 'archev') { archPlayPath(actOf(id)[2]); return; }
    if (k === 'pview') { UI.pview = id; render(); return; }
    if (k === 'pfq') { UI.pf = UI.pf || {}; UI.pf.q = $('#pq').value; UI.dirty = false; render(); return; }
    if (k === 'journey') { UI.journey = id; render(); var j = document.querySelector('.jr-in'); if (j) j.focus && j.setAttribute('tabindex', '-1'), j.focus(); return; }
    if (k === 'jclose') { UI.journey = null; render(); return; }
    if (k === 'jconsole') { var cc = V.cus.filter(function (x) { return x.id === id; })[0]; UI.journey = null; if (cc) { UI.sale = cc.sale; UI.cur = id; } setView('ban-chot'); return; }
    if (k === 'sync') return act('sync', function () { return call('sync', {}); }, function (r) { return 'Đã đồng bộ ' + r.items + ' số với BTC'; });
    if (k === 'dwtoggle') { var on = a.getAttribute('data-on') === '1'; return act('dw' + id, function () { return call('dw', { id: id, on: on, by: H.acc(actor(V)) }); }, (on ? 'Đã bật lại ' : 'Đã tạm dừng ') + id); }
    if (k === 'perms') {
      var pm = {}; Object.keys(V.roleName).forEach(function (r) { pm[r] = []; });
      document.querySelectorAll('[data-pr]').forEach(function (cb) { if (cb.checked || cb.getAttribute('data-pr') === 'lead') pm[cb.getAttribute('data-pr')].push(cb.getAttribute('data-pp')); });
      if (pm.lead.indexOf('users') < 0) { toast('Chỉ huy phải giữ quyền quản lý người dùng', true); return; }
      return act('perms', function () { return call('settings', { perms: pm, _by: H.acc(actor(V)) }); }, 'Đã lưu phân quyền');
    }
    if (k === 'extras') {
      var ro2 = V.cfg.roster.map(function (u) { var x = Object.assign({}, u); x.extra = []; return x; });
      document.querySelectorAll('[data-xu]').forEach(function (cb) { if (cb.checked && !cb.disabled) { var u = ro2.filter(function (x) { return x.id === cb.getAttribute('data-xu'); })[0]; if (u) u.extra.push(cb.getAttribute('data-xp')); } });
      return act('extras', function () { return call('settings', { roster: ro2, _by: H.acc(actor(V)) }); }, 'Đã lưu quyền bổ sung');
    }
    if (k === 'menu') { document.body.classList.toggle('menu'); return; }
    if (k === 'wl-close') { closeWelcome(); maybeTour(); return; }
    if (k === 'tour') { UI.umenu = false; startTour(false); return; }
    if (k === 'wl-go') { closeWelcome(); setView(a.getAttribute('data-v')); if (a.getAttribute('data-auto')) setTimeout(function () { var b = document.querySelector('[data-act="autoplay"]'); if (b) b.click(); }, 400); return; }
    if (k === 'scrim') { document.body.classList.remove('menu'); return; }
    if (k === 'synth') return act('synth', function () { return call('data/synth', { n: +$('#synthN').value }); }, 'Đã sinh dữ liệu giả lập');
    if (k === 'wave') {
      var quota = {}; H.PRODUCT_KEYS.forEach(function (p) { quota[p] = +$('#q_' + p).value; });
      return act('wave', function () { return call('wave', { size: +$('#wSize').value, quota: quota }); }, function (w) { UI.waveSel = w.id; return 'Đã tạo đợt ' + w.id + ': ' + w.contacts + '/' + w.size + ' khách có số'; });
    }
    if (k === 'wavesel') { UI.waveSel = id; render(); return; }
    if (k === 'content') return act('content', function () { return call('content', { wave: id }); }, function (r) { return 'DW3 đã soạn ' + r.filter(function (t) { return t.status === 'cho_duyet'; }).length + ' mẫu'; });
    if (k === 'approve') { var tx = $('#tx_' + id); return act('ap' + id, function () { return call('approve', { tpl: id, text: tx ? tx.value : null, by: H.acc(actor(V)) }); }, 'Đã duyệt mẫu ' + id); }
    if (k === 'fbpost') return act('fb' + id, function () { return call('fbpost', { tpl: id }); }, function (p) {
      /* fbPost trả kết quả cả khi SOP báo lỗi (không ném lỗi) → báo theo p.ok, không báo "đã gửi" chung chung */
      if (p && p.ok) return 'Đã đăng bài Fanpage';
      if (p && p.unknown) return 'Đăng Fanpage hết thời gian chờ: kiểm tra trên SOP trước, KHÔNG đăng lại';
      return 'Lỗi đăng Fanpage: ' + (p && p.resp && (p.resp.desc || p.resp.status) || 'không rõ') + (p && p.resp && p.resp.tracing ? ' · tracing ' + p.resp.tracing : '');
    });
    if (k === 'launch') { var ch = a.getAttribute('data-ch'); return act(ch === 'call' ? 'launch2' : 'launch', function () { return call('launch', { wave: id, channel: ch }); }, function (r) { return ch === 'call' ? 'Đã giao khách cho sale' : 'Tạo được ' + r.campaigns + ' chiến dịch, ' + r.sent + ' khách sẽ nhận tin' + (r.waiting ? ' · ' + r.waiting + ' khách chờ hôm sau (hết hạn mức tin/page)' : '') + (r.failed ? ' · ' + r.failed + ' lỗi, xem bảng Chiến dịch Zalo' : ''); }); }
    if (k === 'cur') { UI.cur = id; UI.reveal = false; render(); if (innerWidth < 900) { var d = $('.console > .grid'); if (d) d.scrollIntoView({ behavior: 'smooth' }); var qa = $('.qs[aria-current="true"]'); if (qa) qa.scrollIntoView({ inline: 'center', block: 'nearest' }); } return; }
    if (k === 'jump') { var to = document.getElementById(a.getAttribute('data-to')); if (to) to.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    if (k === 'reveal') { UI.reveal = true; refresh(true); return; }
    if (k === 'c360') return act('c360', function () { return call('data/cus360', {}); }, function (r) { return 'Cus360 trả thêm ' + r.found + '/' + r.asked + ' số'; });
    if (k === 'srcrun') return act('sr' + id, function () { return call('data/source', { run: id }); }, function (r) { return 'Đã nạp ' + fmt(r.added) + ' dòng' + (r.updated ? ', cập nhật ' + fmt(r.updated) : '') + (r.skipped ? ', bỏ qua ' + fmt(r.skipped) : ''); });
    if (k === 'srcdel') { if (!confirm('Xóa nguồn này? Dữ liệu đã nạp vẫn giữ.')) return; return act('sd' + id, function () { return call('data/source', { del: id }); }, 'Đã xóa nguồn'); }
    if (k === 'srcsave') {
      var so = { kind: $('#sKind').value, purpose: $('#sPur').value, name: $('#sName').value.trim(), url: $('#sUrl').value.trim(), sched: $('#sSch').value, method: $('#sMet').value, header: $('#sHdr').value.trim(), path: $('#sPath').value.trim(), body: $('#sBody').value.trim() };
      if (!so.url) { toast('Nhập đường dẫn nguồn', true); return; }
      if (so.body) { try { JSON.parse(so.body); } catch (er) { toast('Nội dung gửi phải là JSON hợp lệ', true); return; } }
      return act('srcsave', function () { return call('data/source', so); }, 'Đã lưu nguồn, bấm Chạy ngay để kéo thử');
    }
    if (k === 'mprev') {
      var rows = H.parseDelimited($('#mText').value), pur = $('#mPur').value, pv = $('#mPrev');
      if (!rows.length) { pv.innerHTML = '<p class="small" style="color:var(--bad)">Chưa có dữ liệu, hoặc thiếu dòng tên cột.</p>'; return; }
      var hd = Object.keys(rows[0]), km = pur === 'orders' ? H.orderKeyMap(hd) : pur === 'leads' ? H.extKeyMap(hd) : H.keyMap(hd), need = pur === 'orders' ? (km.cus && (km.orderId || km.regId)) : pur === 'leads' ? km.phone : km.id;
      if (pur === 'leads') { var LN = { phone: 'SĐT', name: 'Họ tên', need: 'Nhu cầu', channel: 'Kênh', campaign: 'Chiến dịch', owner: 'Người nhận', time: 'Thời gian', note: 'Ghi chú' }, okP = rows.filter(function (r) { return km.phone && H.normPhone(r[km.phone]); }).length; pv.innerHTML = '<div class="small" style="margin-top:8px"><b>' + fmt(rows.length) + ' dòng, ' + fmt(okP) + ' số hợp lệ.</b> DW1 nhận diện: ' + Object.keys(km).map(function (x) { return chip(LN[x] + ' ← ' + km[x], 'info'); }).join(' ') + (need ? '' : ' ' + chip('Thiếu cột SĐT', 'bad')) + '</div>'; return; }
      var NM = { cus: 'Mã khách', orderId: 'Mã đơn', regId: 'reg_id', channel: 'Kênh', saleCode: 'Mã NV', product: 'Sản phẩm', value: 'Giá trị', paid: 'Đã lên tiền', note: 'Ghi chú', id: 'Mã khách' };
      pv.innerHTML = '<div class="small" style="margin-top:8px"><b>' + fmt(rows.length) + ' dòng.</b> DW1 nhận diện: ' + Object.keys(km).filter(function (x) { return NM[x] || pur !== 'orders'; }).slice(0, 12).map(function (x) { return chip((NM[x] || x) + ' ← ' + km[x], 'info'); }).join(' ') + (need ? '' : ' ' + chip(pur === 'orders' ? 'Thiếu cột CUS_ID hoặc Mã đơn' : 'Thiếu cột CUS_ID', 'bad')) + '</div><div class="tbl-wrap" style="margin-top:6px"><table><thead><tr>' + hd.slice(0, 8).map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.slice(0, 3).map(function (r) { return '<tr>' + hd.slice(0, 8).map(function (h) { return '<td class="small">' + esc(maskPhones(r[h])) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
      return;
    }
    if (k === 'ming') {
      var txt = $('#mText').value, pu = $('#mPur').value;
      if (!H.parseDelimited(txt).length) { toast('Dán dữ liệu có dòng tên cột trước', true); return; }
      if (pu === 'customers' && !can(UI.V, 'data')) { toast('Cần quyền nạp dữ liệu để bổ sung khách', true); return; }
      return act('ming', function () { return call('data/ingest', { text: txt, purpose: pu }); }, function (r) { var t = $('#mText'); if (t) t.value = ''; return 'Đã nạp ' + fmt(r.added) + ' dòng' + (r.updated ? ', cập nhật ' + fmt(r.updated) : '') + (r.skipped ? ', bỏ qua ' + fmt(r.skipped) + (r.note ? ' (' + r.note + ')' : '') : ''); });
    }
    if (k === 'paid') return act('pd' + id, function () { return call('order/paid', { id: id, order: a.getAttribute('data-o'), paid: a.getAttribute('data-v') === '1' }); }, a.getAttribute('data-v') === '1' ? 'Đã ghi nhận lên tiền' : 'Đã bỏ ghi nhận');
    if (k === 'script') return act('sc' + id, function () { return call('script', { id: id }); }, 'DW5 đã soạn kịch bản');
    if (k === 'report') { var wt = a.getAttribute('data-w'), nt = prompt('Sai ở đâu? (không bắt buộc, ví dụ: sai giá, sai sản phẩm, nhắc nhà mạng khác)', ''); if (nt === null) return; return act('rp' + wt + id, async function () { var r = await call('report', { id: id, what: wt, note: nt }); if (wt === 'assist' && UI.assist[id]) UI.assist[id].a = null; return r; }, wt === 'script' ? 'Đã ghi nhận báo sai, gỡ kịch bản. Bấm DW5 soạn lại hoặc tự trả lời.' : 'Đã ghi nhận báo sai. Không dùng câu gợi ý này.'); }
    if (k === 'assist') { var q = $('#asq').value.trim(); if (!q) { toast('Nhập câu khách vừa nói', true); return; } UI.assist[id] = { q: q }; return act('as' + id, async function () { var r = await call('assist', { id: id, text: q }); UI.assist[id] = { q: q, a: r }; return r; }); }
    if (k === 'outcome') { var o = a.getAttribute('data-o'); var cb = o === 'hen_lai' && $('#cbAt') && $('#cbAt').value ? new Date($('#cbAt').value).toISOString() : null; return act('o' + id + o, function () { return call('outcome', { id: id, outcome: o, callbackAt: cb }); }, V.outcomes[o][0]); }
    if (k === 'order') { var v = $('#ordId').value.trim(); if (!/^\d+$/.test(v)) { toast('Mã đơn là số nguyên', true); return; } var body = { id: id, channel: $('#ordCh').value }; body[$('#ordKind').value] = v; return act('od' + id, function () { return call('order', body); }, 'Đã gửi DW6 xác minh đơn'); }
    if (k === 'budget') return act('bud', function () { return call('settings', { budget: +$('#bud').value, softPct: +$('#soft').value }); }, 'Đã lưu trần ngân sách');
    if (k === 'kill') { var on = a.getAttribute('data-v') === '1'; if (on && !confirm('Dừng mọi lượt gọi LLM? Các DW soạn nội dung và gợi ý sẽ tạm ngưng.')) return; return act('kill', function () { return call('settings', { kill: on }); }, on ? 'Đã dừng LLM' : 'Đã mở lại LLM'); }
    if (k === 'others') {
      var others = V.cfg.others.map(function (o) { return Object.assign({}, o); });
      document.querySelectorAll('[data-o][data-f]').forEach(function (inp) { var o = others[+inp.getAttribute('data-o')], f = inp.getAttribute('data-f'); o[f] = f === 'name' ? inp.value : +inp.value || 0; });
      return act('others', function () { return call('settings', { others: others }); }, 'Đã cập nhật bảng điểm');
    }
    if (k === 'roster') {
      var ro = V.cfg.roster.map(function (u) { return Object.assign({}, u); });
      document.querySelectorAll('[data-r][data-f]').forEach(function (inp) { ro[+inp.getAttribute('data-r')][inp.getAttribute('data-f')] = inp.value; });
      var em = ro.map(function (u) { return String(u.email || '').trim().toLowerCase(); });
      if (em.some(function (e) { return !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e); })) { toast('Email đăng nhập chưa đúng định dạng', true); return; }
      if (em.some(function (e, i) { return em.indexOf(e) !== i; })) { toast('Hai người không được trùng email đăng nhập', true); return; }
      var ne = ro.map(function (u) { return String(u.notifyEmail || '').trim().toLowerCase(); });
      if (ne.some(function (e) { return e && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e); })) { toast('Gmail nhận thông tin khách chưa đúng định dạng', true); return; }
      ro.forEach(function (u, i) { u.email = em[i]; u.notifyEmail = ne[i]; });
      return act('roster', function () { return call('settings', { roster: ro, _by: H.acc(actor(V)) }); }, 'Đã lưu đội');
    }
    if (k === 'savecfg') {
      var c = V.cfg, prices = {}, bl = Object.assign({}, c.baseline);
      H.PRODUCT_KEYS.forEach(function (p) { prices[p] = +$('#pr_' + p).value || 0; });
      ['analyzeMinPer1000', 'writeMinPerMsg', 'scriptMinPerCus', 'salaryPerHour'].forEach(function (f) { bl[f] = +$('#bl_' + f).value || 0; });
      return act('cfg', function () { return call('settings', { sopEmail: $('#sopEmail').value.trim(), zaloPageId: $('#zaloPageId').value.trim(), fbPageId: $('#fbPageId').value.trim(), submitPolicy: $('#submitPolicy').value, slaMin: +$('#slaMin').value, maxPerDay: +$('#maxPerDay').value, autoFlow: $('#autoFlow').value === '1', mailOn: $('#mailOn').value === '1', deepOn: $('#deepOn').value === '1', kbOn: $('#kbOn').value === '1', reason: $('#reason').value, deepLimit: Math.max(0, +$('#deepLimit').value || 0), deepBudget: Math.max(0, +$('#deepBudget').value || 0), deepTarget: Math.max(0, +$('#deepTarget').value || 0), deepPerTick: Math.max(5, Math.min(50, +$('#deepPerTick').value || 40)), deepConc: Math.max(1, Math.min(8, +$('#deepConc').value || 4)), hubUrl: ($('#hubUrl') ? $('#hubUrl').value.trim() : c.hubUrl || ''), batchPerSale: Math.max(1, +$('#batchPerSale').value || 6), extSlots: Math.max(0, $('#extSlots') ? +$('#extSlots').value : 2), scriptAhead: Math.max(0, Math.min(5, +$('#scriptAhead').value || 0)), prices: prices, priceIn: Math.max(0, +$('#priceIn').value || 0), priceOut: Math.max(0, +$('#priceOut').value || 0), filters: { biz: $('#flt_biz').checked, payStop: $('#flt_payStop').checked, drop: $('#flt_drop').checked }, baseline: bl }); }, 'Đã lưu cài đặt');
    }
    if (k === 'kbsave') { var kb = { p: $('#kbP').value, type: $('#kbT').value, src: $('#kbS').value, title: $('#kbTi').value, text: $('#kbX').value }; if (UI.kbEdit) kb.id = UI.kbEdit; return act('kbsave', function () { return call('kb', kb); }, function (r) { UI.kbEdit = null; return 'Đã lưu ' + r.added.length + ' mục vào kho tri thức'; }); }
    if (k === 'kbcancel') { UI.kbEdit = null; render(); return; }
    if (k === 'kbedit') { UI.kbEdit = id; render(); var fx = $('#kbX'); if (fx) fx.scrollIntoView({ block: 'center' }); return; }
    if (k === 'kbtog') return act('kbt' + id, function () { return call('kb', { toggle: id }); }, 'Đã đổi trạng thái mục ' + id);
    if (k === 'kbdel') { if (!confirm('Xóa mục ' + id + ' khỏi kho tri thức?')) return; return act('kbd' + id, function () { return call('kb', { del: id }); }, 'Đã xóa mục ' + id); }
    if (k === 'kbtest') { UI.kbQ = $('#kbQ').value; UI.kbQp = $('#kbQp').value; return act('kbtest', function () { return call('kb', { test: UI.kbQ || ' ', p: UI.kbQp, purpose: 'goi_y' }); }, function (r) { UI.kbRes = r.text || 'Không có mục nào khớp.'; return 'Đã truy xuất ' + r.items.length + ' mục'; }); }
    if (k === 'deepgo') { var onD = a.getAttribute('data-v') === '1', tg = +(($('#dtTarget') || {}).value || 0); return act(onD ? 'deepgo' : 'deepstop', function () { return call('settings', onD ? { deepOn: true, deepTarget: tg } : { deepOn: false }); }, onD ? 'DW2 phân tích sâu chạy tới khi credit đạt $' + tg : 'Đã tắt DW2 phân tích sâu'); }
    if (k === 'cauto') { var re = a.getAttribute('data-v') === 're'; return act(re ? 'cdisc' : 'cauto', function () { return call('credit/auto', { rediscover: re }); }, function (r) { if (!r.ok) throw new Error(r.err || 'Chưa lấy được số từ cổng'); return 'Credit thật trên cổng: $' + Number(r.cost).toFixed(4) + (r.calls != null ? ' · ' + fmt(r.calls) + ' lượt' : ''); }); }
    if (k === 'ctog') { var onA = a.getAttribute('data-v') === '1'; return act('ctog', function () { return call('credit/auto', { on: onA }); }, onA ? 'Đã bật tự đồng bộ credit' : 'Đã tắt tự đồng bộ credit'); }
    if (k === 'caurl') return act('caurl', function () { return call('credit/auto', { url: $('#caUrl').value.trim() }); }, function (r) { if (!r.ok) throw new Error(r.err || 'Đường dẫn chưa trả số chi phí'); return 'Đã kết nối: credit thật $' + Number(r.cost).toFixed(4); });
    if (k === 'clrdata') { if (prompt('Xóa tệp dữ liệu BTC khỏi Hub (bộ nhớ và ổ đĩa)? Đợt, khách đã giao, lịch sử liên hệ, credit giữ nguyên. Gõ XOA để xác nhận') !== 'XOA') return; return act('clrdata', function () { return call('data/clear', {}); }, function (r) { return 'Đã xóa tệp dữ liệu BTC (' + fmt(r.cleared) + ' khách). Tải file lên lại khi cần.'; }); }
    if (k === 'csync') return act('csync', function () { return call('credit/sync', { cost: $('#csCost').value.trim(), calls: $('#csCalls').value.trim() }); }, function (r) { return 'Đã đồng bộ: credit tính điểm ' + usd(r.spent, 4); });
    if (k === 'mailmode') return act('mailmode', function () { return call('mail/mode', { mail: $('#mMail').value }); }, 'Đã đổi chế độ email');
    if (k === 'mailtest') { var tto = $('#mailTestTo').value.trim(); return act('mailtest', function () { return call('mail/test', { to: tto }); }, function (r) { return 'Đã gửi thử tới ' + r.to + (r.mock ? ' (giả lập, không gửi thật)' : ''); }); }
    if (k === 'mode') return act('mode', function () { return call('mode', { llm: $('#mLlm').value, biz: $('#mBiz').value }); }, 'Đã đổi chế độ kết nối');
    if (k === 'reset') { if (prompt('Gõ XOA để xóa toàn bộ dữ liệu vận hành trên máy này') !== 'XOA') return; return act('reset', function () { return call('reset', { confirm: 'XOA' }); }, 'Đã xóa dữ liệu vận hành'); }
    if (k === 'scale') { UI.scale = { branches: +$('#scB').value || 1, cusPer: +$('#scC').value || 20000, regions: +$('#scR').value || 1 }; render(); return; }
    if (k === 'evdl') { e.preventDefault(); var blob = new Blob(API.E.S.ev.map(function (x) { return JSON.stringify(x) + '\n'; }), { type: 'application/x-ndjson' }); var u = URL.createObjectURL(blob), l = document.createElement('a'); l.href = u; l.download = 'minh-chung-dw-demo.jsonl'; l.click(); setTimeout(function () { URL.revokeObjectURL(u); }, 1000); return; }
    if (k === 'autoplay') return act('auto', autoplay, 'Đã chạy xong 1 đợt trình diễn');
  });
  document.addEventListener('change', function (e) {
    var a = e.target.closest('[data-act]'); if (!a) return;
    var k = a.getAttribute('data-act');
    if (k === 'salesel') { UI.sale = a.value; UI.cur = null; UI.reveal = false; render(); }
    if (k === 'dwfilter') { UI.dwFilter = a.value; render(); }
    if (k === 'pf') { UI.pf = UI.pf || {}; UI.pf[a.getAttribute('data-f')] = a.value; UI.dirty = false; render(); }

    if (k === 'sopchan') { var ck = a.getAttribute('data-k'), con = a.checked; act('sopchan', function () { return call('sop/chan', { key: ck, on: con }); }, function (x) { return (con ? 'Đã bật ' : 'Đã tắt ') + (x.name || x.id); }); return; }
    if (k === 'zcap') { var zn = Math.floor(+a.value); if (!(zn >= 1)) { toast('Số tin tối thiểu là 1', true); return; } act('zcap', function () { return call('settings', { zaloDailyMax: zn }); }, function () { UI.dirty = false; return 'Mỗi page Zalo tối đa ' + zn + ' tin/ngày'; }); return; }
    if (k === 'sopset') {
      var key = a.getAttribute('data-k'), val = a.value.trim(), patch = {}; patch[key] = val;
      var lbl = { sopEmail: 'email SOP', zaloPageId: 'page Zalo', fbPageId: 'Fanpage' }[key] || key;
      act('sopset', function () { return call('settings', patch); }, function () { UI.dirty = false; return val ? 'Đã lưu ' + lbl + ': ' + val : 'Đã xóa ' + lbl; });
      return;
    }
    if (k === 'upload2' && a.files && a.files[0]) {
      var f2 = a.files[0], md = a.getAttribute('data-mode');
      act('upload2', async function () {
        var r = await fetch('api/data/upload?mode=' + md + '&name=' + encodeURIComponent(f2.name) + (md === 'leads' && $('#upCh') ? '&ch=' + encodeURIComponent($('#upCh').value) : ''), { method: 'POST', headers: { 'x-pin': API.pin }, body: f2 });
        var j = await r.json(); if (!r.ok) throw new Error(j.error || 'Lỗi tải file'); return j;
      }, function (j) { return 'Đã nạp ' + fmt(j.result.added) + ' dòng từ sheet ' + j.sheet + (j.result.updated ? ', cập nhật ' + fmt(j.result.updated) : '') + (j.result.skipped ? ', bỏ qua ' + fmt(j.result.skipped) : ''); });
    }
    if (k === 'upload' && a.files && a.files[0] && !can(UI.V, 'data')) { toast('Người đang thao tác chưa có quyền nạp dữ liệu', true); a.value = ''; return; }
    if (k === 'upload' && a.files && a.files[0]) {
      var f = a.files[0];
      act('upload', async function () {
        var r = await fetch('api/data/upload?name=' + encodeURIComponent(f.name), { method: 'POST', headers: { 'x-pin': API.pin }, body: f });
        var j = await r.json(); if (!r.ok) throw new Error(j.error || 'Lỗi tải file'); return j;
      }, function (j) { return 'Đã nạp ' + fmt(j.summary.total) + ' khách từ sheet ' + j.sheet; });
    }
  });
  /* Quản trị → Đội: sửa email đăng nhập thì ô Gmail nhận (nếu đang trống hoặc giống email cũ) đổi theo */
  document.addEventListener('focusin', function (e) { var t = e.target; if (t && t.getAttribute && t.getAttribute('data-f') === 'email' && t.hasAttribute('data-r')) t.setAttribute('data-old', t.value); });
  document.addEventListener('input', function (e) {
    var t = e.target; if (t && t.getAttribute && t.getAttribute('data-f') === 'email' && t.hasAttribute('data-r')) {
      var ne = document.querySelector('[data-r="' + t.getAttribute('data-r') + '"][data-f="notifyEmail"]'), old = t.getAttribute('data-old') || '';
      if (ne && (!ne.value || ne.value === old)) ne.value = t.value; t.setAttribute('data-old', t.value);
    }
  });
  document.addEventListener('input', function (e) { if ($('#main').contains(e.target)) UI.dirty = true; });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { document.body.classList.remove('menu'); closeWelcome(); if (UI.journey) { UI.journey = null; render(); } }
    if (e.key === 'Enter' && e.target.id === 'pq') { var bq = $('[data-act="pfq"]'); if (bq) bq.click(); }
    if (e.key === 'Enter' && e.target.id === 'asq') { var b = $('[data-act="assist"]'); if (b) b.click(); }
  });
  window.addEventListener('hashchange', function () { var h = location.hash.slice(1); if (h && h !== UI.view && TITLE[h]) setView(h); });

  /* màn chào (mỗi phiên 1 lần), theo phong cách chặng 2 */
  function welcome() {
    var V = UI.V; if (!V) return;
    try { if (sessionStorage.getItem('tlh4_hi')) return; sessionStorage.setItem('tlh4_hi', '1'); } catch (e) {}
    var sm = V.summary || { total: 0, eligible: 0, combo: 0 }, k = V.kpi;
    var w = document.createElement('div'); w.className = 'welcome'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', 'Chào mừng');
    w.innerHTML = '<div class="wl-in"><button class="wl-x" data-act="wl-close" aria-label="Đóng">Bỏ qua ✕</button>' +
      '<div class="ah-k" style="text-align:center">✨ Thăng Long Hub v4 · Chung kết AI Thực chiến 2026</div><h2>Xin chào đội Hà Nội,<br><span class="ai-grad-t">8 Digital Worker đã sẵn sàng</span></h2>' +
      '<p>Dữ liệu số làm sạch tệp, Phân tích số chấm điểm, Nội dung số soạn tin, Tiếp cận số gửi Zalo, Tư vấn số kèm sale, Điều phối số giao khách, Kiểm soát số giữ luật và ngân sách, Thư ký số báo cáo.</p>' + botRow(V, 48) +
      '<div class="wl-stats"><div><b>' + fmt(sm.total) + '</b><span>khách đã phân tích</span></div><div><b>' + fmt(sm.eligible) + '</b><span>khách đủ điều kiện</span></div><div><b>' + fmt(sm.combo) + '</b><span>khách bán được combo</span></div><div><b>' + fmt(k.orders) + '</b><span>đơn đã chốt</span></div><div><b>' + usd(V.budget.spent) + '</b><span>credit đã dùng</span></div></div>' +
      '<div class="wl-btns"><button class="btn gbtn" data-act="wl-close">Bắt đầu làm việc</button><button class="btn gbtn3" data-act="wl-go" data-v="phong-dw">✨ Xem Phòng Digital Worker</button>' + (!API.server ? '<button class="btn gbtn2" data-act="wl-go" data-v="tong-quan" data-auto="1">🎬 Chạy thử 1 đợt tự động</button>' : '') + '</div></div>';
    document.body.appendChild(w); document.body.classList.add('wl-open');
    var b = w.querySelector('.gbtn'); if (b) b.focus({ preventScroll: true }); w.scrollTop = 0;
  }
  function closeWelcome() { var w = document.querySelector('.welcome'); if (w) w.remove(); document.body.classList.remove('wl-open'); }

  /* chạy thử 1 đợt (chế độ trình diễn) */
  async function autoplay() {
    /* Tạm tắt tự động hóa trong lúc trình diễn: tránh DW3 tự soạn song song (mẫu bị soạn 2 lần) */
    var E = API.E, af = E.S.cfg.autoFlow; E.S.cfg.autoFlow = false;
    try { await autoplayRun(E); } finally { E.S.cfg.autoFlow = af; E._save(); }
  }
  async function autoplayRun(E) {
    var w = await E.makeWave({ size: 40 }); UI.waveSel = w.id; await refresh(true);
    var t = await E.genContent(w.id); await refresh(true);
    t.forEach(function (x) { if (x.status === 'cho_duyet') E.approve(x.id, null); });
    await E.launch(w.id, 'zalo'); await refresh(true);
    var ids = Object.keys(E.S.cus).filter(function (id) { return E.S.cus[id].wave === w.id && E.S.cus[id].sale; }).slice(0, 14);
    var outs = ['dong_y', 'quan_tam', 'khong_nghe', 'dong_y', 'tu_choi', 'quan_tam', 'hen_lai'];
    for (var i = 0; i < ids.length; i++) {
      if (i < 4) await E.script(ids[i]);
      if (i === 1) await E.assist(ids[i], 'Giá bao nhiêu em, bên khác đang rẻ hơn');
      /* force: trình diễn ghi kết quả ngay sau khi gửi Zalo; giờ thật DW7 vẫn chặn gọi lại trong 60 phút */
      var o = outs[i % outs.length], body = { outcome: o, force: true };
      if (o === 'dong_y') body.orderId = String(1074400000 + i);
      await E.outcome(ids[i], body);
      if (i % 3 === 2) await refresh(true);
    }
    await E.sync();
  }

  /* ---------- Hướng dẫn nhanh theo vai trò (tour spotlight) ----------
     Tự chạy sau màn Chào mừng ở mỗi lần đăng nhập, trừ khi người dùng tick "Không tự hiện".
     Mở lại bất kỳ lúc nào: nút "Hướng dẫn" trên thanh trên cùng hoặc menu tài khoản. */
  var TOUR_PAGES = {
    'tong-quan': { t: 'Trung tâm điều hành', b: {
      _: 'Bức tranh toàn đội trong 1 màn: phễu khách, số đơn, credit đã dùng và <b>bước nên làm tiếp</b> do hệ thống gợi ý.',
      lead: 'Màn hình chính của Chỉ huy: phễu từ khách được chọn tới đơn kích hoạt, credit so với trần, và <b>bước nên làm tiếp</b>. Mở trang này đầu mỗi ca.',
      ops: 'Xem nhanh phễu và <b>bước nên làm tiếp</b>: khi hệ thống báo cần tạo đợt mới hoặc bổ sung số liên hệ, đó là việc của bạn.' } },
    'phong-dw': { t: 'Phòng Digital Worker', b: {
      _: '8 Digital Worker (DW1–DW8) trao đổi trong phòng chat này. Lọc theo từng DW để xem nó vừa làm gì; mọi bước đều có log theo mã khách.' } },
    'can-nguoi': { t: 'Việc cần người xử lý', b: {
      _: 'Hộp việc của con người: duyệt nội dung, khách nhạy cảm, AI không chắc chắn, lỗi hệ thống. Số đỏ trên menu là số việc đang chờ.',
      lead: 'Hộp việc chờ người quyết. Bạn chịu trách nhiệm cuối: xem mỗi ngày, việc nào quá hạn thì giao lại hoặc tự xử lý.',
      cs: 'Phần lớn việc ở đây là của DVKH: <b>duyệt mẫu tin</b> và xử lý khách nhạy cảm. Số đỏ trên menu là số việc đang chờ bạn.',
      sale: 'Khi AI không chắc chắn về một khách bạn đang gọi, việc sẽ hiện ở đây. Xem nhanh trước mỗi ca.' } },
    'kien-truc': { t: 'Kiến trúc và luồng dữ liệu', b: { _: 'Sơ đồ 6 tầng AI Agent với số liệu thật, tự sáng lên ở tầng vừa xử lý. Dùng khi trình bày với BGK.' } },
    'nguon-du-lieu': { t: 'Nguồn dữ liệu và đấu nối', b: {
      _: 'Nơi đưa dữ liệu vào Hub: file BTC, Google Sheet, nhập tay, Cus360, API ngoài. Mỗi lượt nạp đều ghi log.',
      ops: '<b>Việc đầu tiên của bạn:</b> nạp file khách (.xlsx có cột CUS_ID), khai báo Google Sheet online, kiểm tra cột đủ hay thiếu trước khi DW2 chấm điểm.',
      sale: 'Lead ngoài (hội chợ, Fanpage, Ads…) bạn thu được thì nhập ở đây để vào cùng pipeline và được tính đơn.',
      tech: 'Lead ngoài bạn thu được khi đi kỹ thuật thì nhập ở đây để vào cùng pipeline.' } },
    'du-lieu': { t: 'Dữ liệu và phân tích', b: {
      _: 'DW2 chấm điểm 4 nghiệp vụ cho từng khách. Đặt hạn mức theo sản phẩm rồi bấm <b>Tạo đợt và lấy số liên hệ</b>.',
      ops: 'Trang làm việc chính của bạn: xem phân bố điểm, đặt hạn mức Wi-Fi 7 / FPT Play / Camera / Giữ chân, rồi <b>Tạo đợt và lấy số liên hệ</b>.' } },
    'chien-dich': { t: 'Nội dung và chiến dịch', b: {
      _: 'DW3 soạn 1 mẫu tin cho mỗi phân khúc → DVKH duyệt → DW7 kiểm tuân thủ → DW4 gửi Zalo trong khung 9:00–20:00.',
      cs: '<b>Trang chính của bạn.</b> Mỗi đợt: đọc mẫu DW3 soạn, sửa nếu cần, bấm Duyệt. Chỉ mẫu đã duyệt mới được gửi. Số đỏ trên menu = mẫu đang chờ duyệt.',
      lead: 'Theo dõi mẫu chờ duyệt và đợt đã gửi. Bạn có quyền duyệt thay DVKH khi cần.' } },
    'kho-tri-thuc': { t: 'Kho tri thức', b: {
      _: 'Thông tin sản phẩm, giá, ưu đãi mà AI được phép dùng. AI không tự thêm giá hay ưu đãi ngoài kho này.',
      sale: 'Tra nhanh giá, ưu đãi, câu trả lời mẫu khi khách hỏi. Gợi ý của DW5 lúc bạn gọi cũng lấy từ đây.',
      tech: 'Tra thông số Wi-Fi 7, Camera khi tư vấn. Gợi ý của DW5 lúc bạn gọi cũng lấy từ đây.',
      cs: 'Bạn cập nhật kho khi có ưu đãi mới: thêm, sửa, tắt mục. Mọi nội dung AI soạn đều dựa vào kho này.' } },
    'ban-chot': { t: 'Bàn chốt đơn', b: {
      _: 'Danh sách khách được giao để gọi. Mở khách → xem kịch bản DW5 soạn → bấm Gọi → ghi kết quả, lên đơn.',
      sale: '<b>Trang chính của bạn.</b> Khách được giao nằm ở đây (số đỏ = chưa ghi kết quả). Mở từng khách → đọc kịch bản DW5 → Gọi → ghi kết quả. Đồng ý thì nhập mã đơn.',
      tech: '<b>Trang chính của bạn.</b> Khách cần tư vấn kỹ thuật được giao ở đây. Mở khách → kịch bản DW5 → Gọi → ghi kết quả, lên đơn.',
      cs: 'Khách giữ chân, khôi phục được giao cho bạn gọi nằm ở đây. Ghi kết quả ngay sau mỗi cuộc gọi.' } },
    pipeline: { t: 'Pipeline toàn trình', b: {
      _: '8 chặng từ lúc chọn khách tới lắp đặt, kích hoạt. Bấm vào một khách để xem toàn bộ hành trình.',
      sale: 'Theo dõi khách bạn đã chốt: tới chặng tạo đơn, thanh toán, lắp đặt hay chưa. Bấm vào khách để xem hành trình.' } },
    credit: { t: 'Credit và ngân sách', b: {
      _: 'DW7 ước tính chi phí trước mỗi lượt gọi LLM và chặn khi vượt trần. Có công tắc DỪNG khẩn cấp.',
      lead: 'Bạn đặt trần credit và giữ công tắc <b>DỪNG</b>. Hệ thống cảnh báo ở 80% trần; chip Credit trên thanh trên cùng luôn hiện số đã dùng.' } },
    'bang-diem': { t: 'Bảng điểm BTC', b: { _: 'Điểm thực chiến tính đúng công thức BTC. Nhập số các đội khác để thử chiến lược.' } },
    'tuan-thu': { t: 'Tuân thủ và minh chứng', b: {
      _: 'Mỗi lỗi tuân thủ bị trừ 1 điểm. Trang này cho thấy những gì đã bị chặn trước khi gửi và log minh chứng theo mã khách.' } },
    'hieu-qua': { t: 'Hiệu quả và nhân rộng', b: { _: 'Số liệu trước và sau, điều kiện nhân rộng sang chi nhánh khác. Dùng khi trả lời BGK.' } },
    'to-chuc': { t: 'Sơ đồ tổ chức', b: { _: 'Ai phụ trách phòng nào, đi kèm Digital Worker nào. Khi cần hỏi ai, xem ở đây.' } },
    'quan-tri': { t: 'Quản trị hệ thống', b: {
      _: 'Phân quyền theo vai trò, bật/tạm dừng từng DW, nhật ký thao tác.',
      lead: 'Quản lý tài khoản, đặt lại mật khẩu, ma trận phân quyền, bật/tắt từng DW. Menu của mỗi người tự ẩn trang họ không có quyền.' } },
    'cai-dat': { t: 'Cài đặt vận hành', b: {
      _: 'Kết nối LLM và API BTC (thật / giả lập), email SOP, page Zalo, Fanpage, trần credit.' } }
  };
  /* Lời dẫn đọc thành tiếng (văn nói, không viết tắt) và vùng giao diện chính cần khoanh sáng cho từng trang */
  function tq(s) { return document.querySelector('#main ' + s); }
  function tqHead() { var h = tq('.page-h'), n = h && h.nextElementSibling; while (n && (n.tagName === 'P' || n.classList.contains('sp'))) n = n.nextElementSibling; return [h, n]; }
  function tqCard(s) { var e = tq(s); return e && e.closest('.card'); }
  var TOUR_FOCUS = {
    'tong-quan': function () { return [tq('.aihero')]; },
    'phong-dw': function () { return [tq('section.space')]; },
    'can-nguoi': function () { return [tq('.page-h'), tq('.grid.g4')]; },
    'kien-truc': function () { return [tq('.ig-wrap') || tq('section.space') || tq('svg')]; },
    'nguon-du-lieu': function () { return [tqCard('.sf') || tq('.sf')]; },
    'du-lieu': function () { return [tqCard('[data-act="wave"]') || tq('.grid.g4')]; },
    'chien-dich': tqHead,
    'kho-tri-thuc': function () { return [tq('.page-h'), tq('.grid.g4')]; },
    'ban-chot': tqHead,
    pipeline: tqHead,
    credit: function () { return [tq('.page-h'), tq('.grid.g4')]; },
    'bang-diem': function () { return [tq('.card')]; },
    'tuan-thu': function () { return [tq('section.space')]; },
    'quan-tri': function () { return [tq('.page-h')]; },
    'cai-dat': function () { return [tq('.card')]; }
  };
  var TOUR_SAY = {
    'tong-quan': { _: 'Đây là trung tâm điều hành. Chỉ một màn hình là thấy cả đội: bao nhiêu khách đã chọn, bao nhiêu đơn đã chốt, credit đã dùng tới đâu. Ô bước nên làm tiếp sẽ gợi ý việc cần làm ngay.',
      lead: 'Đây là trung tâm điều hành. Chỉ một màn hình là thấy cả đội: khách đã chọn, đơn đã chốt, credit đã dùng tới đâu. Đầu mỗi ca, bạn mở trang này trước tiên.',
      ops: 'Đây là trung tâm điều hành, nơi thấy cả đội trong một màn hình. Khi hệ thống báo cần tạo đợt mới hay bổ sung số liên hệ, đó chính là việc của bạn.' },
    'phong-dw': { _: 'Đây là phòng của tám Digital Worker. Mỗi bạn một việc: làm sạch dữ liệu, chấm điểm, soạn tin, gửi Zalo, tư vấn, giao khách, kiểm soát và báo cáo. Các bạn ấy trao đổi với nhau ngay trong phòng này, và mọi bước đều được ghi lại.' },
    'can-nguoi': { _: 'Đây là hộp việc dành cho con người. AI tự chạy gần như toàn bộ, chỉ những việc cần người quyết, như duyệt nội dung hay khách nhạy cảm, mới chuyển về đây.',
      lead: 'Đây là hộp việc dành cho con người. AI tự chạy gần như toàn bộ, chỉ việc cần người quyết mới chuyển về đây. Bạn là người chịu trách nhiệm cuối, nên hãy ghé đây mỗi ngày.',
      cs: 'Đây là hộp việc dành cho con người. Phần lớn việc ở đây là của bạn: duyệt mẫu tin và xử lý khách nhạy cảm. Con số màu đỏ trên menu là số việc đang chờ bạn.',
      sale: 'Đây là hộp việc dành cho con người. Khi AI chưa chắc chắn về một khách bạn đang gọi, việc đó sẽ hiện ở đây. Bạn xem qua trước mỗi ca nhé.' },
    'kien-truc': { _: 'Đây là sơ đồ kiến trúc sáu tầng, chạy bằng số liệu thật. Tầng nào vừa xử lý sẽ sáng lên. Trang này rất hợp để trình bày với Ban giám khảo.' },
    'nguon-du-lieu': { _: 'Đây là cửa vào của dữ liệu. File của Ban tổ chức, Google Sheet, Cus360 hay nhập tay, tất cả đều đi qua đây và được ghi lại từng lượt.',
      ops: 'Đây là cửa vào của dữ liệu, và cũng là nơi bạn bắt đầu mỗi ngày. Nạp file khách, khai báo Google Sheet, rồi kiểm tra dữ liệu đã đủ cột chưa trước khi chấm điểm.',
      sale: 'Đây là cửa vào của dữ liệu. Lead bạn tự tìm được, từ hội chợ, Fanpage hay quảng cáo, thì nhập ở đây để vào chung hành trình và được tính đơn.',
      tech: 'Đây là cửa vào của dữ liệu. Lead bạn gặp được khi đi kỹ thuật thì nhập ở đây để vào chung hành trình và được tính đơn.' },
    'du-lieu': { _: 'Đây là phòng phân tích. AI chấm điểm từng khách theo bốn nghiệp vụ. Bạn đặt hạn mức cho từng sản phẩm, rồi bấm Tạo đợt để lấy danh sách khách và số liên hệ.',
      ops: 'Đây là bàn làm việc chính của bạn. Xem phân bố điểm, đặt hạn mức cho Wi-Fi 7, FPT Play, Camera và Giữ chân, rồi bấm Tạo đợt và lấy số liên hệ.' },
    'chien-dich': { _: 'Đây là xưởng nội dung. AI soạn một mẫu tin cho mỗi nhóm khách, dịch vụ khách hàng duyệt, hệ thống kiểm tra tuân thủ, rồi mới gửi Zalo trong khung chín giờ sáng đến tám giờ tối.',
      cs: 'Đây là bàn làm việc chính của bạn. Mỗi đợt, bạn đọc mẫu tin AI soạn, sửa nếu cần, rồi bấm Duyệt. Chỉ mẫu đã duyệt mới được gửi tới khách.',
      lead: 'Đây là xưởng nội dung. Bạn theo dõi mẫu tin chờ duyệt và các đợt đã gửi. Khi cần, bạn có thể duyệt thay dịch vụ khách hàng.' },
    'kho-tri-thuc': { _: 'Đây là thư viện của đội. Giá, ưu đãi và thông tin sản phẩm mà AI được phép dùng đều nằm ở đây. AI không bao giờ tự thêm giá hay khuyến mãi.',
      sale: 'Đây là thư viện của đội. Khi khách hỏi giá hay ưu đãi, bạn tra nhanh ở đây. Gợi ý AI đưa ra lúc bạn gọi cũng lấy từ chính thư viện này.',
      tech: 'Đây là thư viện của đội. Khi cần thông số Wi-Fi 7 hay Camera để tư vấn, bạn tra ở đây. Gợi ý AI đưa ra lúc bạn gọi cũng lấy từ thư viện này.',
      cs: 'Đây là thư viện của đội, và bạn là người giữ nó. Có ưu đãi mới thì thêm vào, hết hạn thì tắt đi. Mọi nội dung AI soạn đều dựa vào đây.' },
    'ban-chot': { _: 'Đây là bàn chốt đơn. Khách được giao để gọi nằm ở đây. Bạn mở khách, đọc kịch bản AI soạn sẵn, bấm Gọi, rồi ghi lại kết quả.',
      sale: 'Đây là bàn làm việc chính của bạn. Khách được giao cho bạn nằm ở đây, con số đỏ là những khách chưa ghi kết quả. Mở từng khách, đọc kịch bản AI soạn sẵn, bấm Gọi, rồi ghi kết quả. Khách đồng ý thì bạn nhập mã đơn.',
      tech: 'Đây là bàn làm việc chính của bạn. Khách cần tư vấn kỹ thuật được giao ở đây. Mở khách, đọc kịch bản, bấm Gọi, rồi ghi kết quả và lên đơn.',
      cs: 'Đây là bàn chốt đơn. Khách cần giữ chân hoặc khôi phục được giao cho bạn nằm ở đây. Gọi xong là ghi kết quả ngay nhé.' },
    pipeline: { _: 'Đây là hành trình của khách, tám chặng, từ lúc được chọn cho tới khi lắp đặt và kích hoạt. Bấm vào một khách để xem toàn bộ chặng đường.',
      sale: 'Đây là hành trình của khách. Bạn theo dõi những khách mình đã chốt: đã tạo đơn chưa, thanh toán chưa, lắp đặt chưa. Bấm vào khách để xem cả chặng đường.' },
    credit: { _: 'Đây là phòng ngân sách. Trước mỗi lượt gọi AI, hệ thống ước tính chi phí và tự chặn khi chạm trần. Có cả công tắc dừng khẩn cấp.',
      lead: 'Đây là phòng ngân sách, do bạn nắm. Bạn đặt trần credit và giữ công tắc dừng khẩn cấp. Khi dùng tới tám mươi phần trăm, hệ thống sẽ cảnh báo.' },
    'bang-diem': { _: 'Đây là bảng điểm, tính đúng công thức của Ban tổ chức. Bạn có thể nhập số của các đội khác để thử chiến lược.' },
    'tuan-thu': { _: 'Đây là phòng tuân thủ. Mỗi lỗi bị trừ một điểm, nên hệ thống chặn từ trước khi gửi. Mọi bước đều có minh chứng theo mã khách.' },
    'hieu-qua': { _: 'Đây là số liệu trước và sau, cùng điều kiện để nhân rộng sang chi nhánh khác.' },
    'to-chuc': { _: 'Đây là sơ đồ tổ chức: ai phụ trách phòng nào, đi cùng Digital Worker nào.' },
    'quan-tri': { _: 'Đây là phòng quản trị: phân quyền, bật tắt từng Digital Worker, và nhật ký thao tác.',
      lead: 'Đây là phòng quản trị, nơi bạn có toàn quyền. Bạn quản lý tài khoản, đặt lại mật khẩu, phân quyền, và bật tắt từng Digital Worker.' },
    'cai-dat': { _: 'Đây là phòng kỹ thuật: kết nối AI và hệ thống của Ban tổ chức, kênh Zalo, Fanpage và trần credit.' }
  };
  var TOUR_ORDER = {
    lead: ['tong-quan', 'can-nguoi', 'phong-dw', 'nguon-du-lieu', 'du-lieu', 'chien-dich', 'ban-chot', 'pipeline', 'credit', 'bang-diem', 'quan-tri', 'cai-dat'],
    ops: ['tong-quan', 'nguon-du-lieu', 'du-lieu', 'phong-dw', 'can-nguoi', 'pipeline'],
    cs: ['chien-dich', 'can-nguoi', 'kho-tri-thuc', 'ban-chot', 'tuan-thu'],
    sale: ['ban-chot', 'kho-tri-thuc', 'pipeline', 'nguon-du-lieu', 'can-nguoi'],
    tech: ['ban-chot', 'kho-tri-thuc', 'pipeline', 'nguon-du-lieu', 'can-nguoi']
  };
  var TR = { on: false, i: 0, steps: [], timer: null, back: null };
  function tourOffKey() { return 'tlh4_tour_off_' + (UI.me ? UI.me.id : ''); }
  function myPerms(V) { return (V.perms || []).filter(function (p) { return can(V, p[0]); }); }
  function tourSteps(V) {
    var u = actor(V), role = u.role, first = String(u.name || '').trim().split(/\s+/).pop();
    var order = (TOUR_ORDER[role] || TOUR_ORDER.sale).slice();
    /* quyền bổ sung (vd. Sale kiêm cấu hình) mở thêm trang: thêm vào cuối */
    if ((u.extra || []).length) ['nguon-du-lieu', 'du-lieu', 'chien-dich', 'credit', 'quan-tri', 'cai-dat'].forEach(function (k) { if (order.indexOf(k) < 0 && VIEWPERM[k].some(function (x) { return u.extra.indexOf(x) > -1; })) order.push(k); });
    var pages = order.filter(function (k) { return TITLE[k] && canView(V, k); });
    var perms = myPerms(V);
    var rn = esc(V.roleName[role] || role);
    var S = [{ center: true, title: 'Chào mừng ' + first + ' 👋', html:
      '<p>Chào mừng bạn đến với <b>Thăng Long Hub</b>, văn phòng số của đội Hà Nội. Ở đây có 8 người và 8 Digital Worker cùng làm việc.</p>' +
      '<p>Bạn vào văn phòng với vai trò <b>' + rn + '</b>. Giờ mình sẽ dẫn bạn đi dạo một vòng qua <b>' + pages.length + ' phòng</b> bạn sẽ làm việc, khoảng 2 phút.</p>' +
      '<p class="tr-lbl">Bạn được phép</p><div class="tr-perms">' + (perms.length ? perms.map(function (p) { return chip(p[1], 'ok'); }).join(' ') : chip('Chỉ xem', 'gray')) + '</div>',
      say: 'Chào mừng ' + first + ' đến với Thăng Long Hub, văn phòng số của đội Hà Nội. Ở đây có 8 người và 8 Digital Worker cùng làm việc. Bạn vào văn phòng với vai trò ' + (V.roleName[role] || role) + '. Giờ mình sẽ dẫn bạn đi dạo một vòng qua ' + pages.length + ' phòng bạn sẽ làm việc. Mình đi nhé!' }];
    var GO = ['Đầu tiên, mời bạn ghé ', 'Đi tiếp sang ', 'Rẽ sang bên này là ', 'Ngay cạnh đó là ', 'Đi thêm vài bước, ta tới ', 'Tiếp theo là ', 'Bước sang ', 'Bên kia hành lang là ', 'Ghé qua ', 'Rồi tới '];
    pages.forEach(function (k, i) {
      var P = TOUR_PAGES[k] || { t: TITLE[k], b: { _: '' } };
      var lead = i === 0 ? GO[0] : i === pages.length - 1 && i > 1 ? 'Cuối hành lang là ' : GO[1 + (i - 1) % (GO.length - 1)];
      var SY = TOUR_SAY[k] || {};
      S.push({ view: k, focus: TOUR_FOCUS[k] || tqHead, sel: '[data-go="' + k + '"]', title: P.t, html: '<p class="tr-go">' + lead + '<b>' + esc(P.t) + '</b>.</p><p>' + (P.b[role] || P.b._) + '</p>', say: lead + P.t + '. ' + (SY[role] || SY._ || '') });
    });
    S.push({ sel: '#top .whoami', title: 'Tài khoản của bạn', say: 'Nhìn lên góc trên bên phải, đây là tài khoản của bạn. Bạn đổi mật khẩu, đăng xuất, hoặc mở lại phần hướng dẫn này ở đây.', html: '<p class="tr-go">Nhìn lên góc trên bên phải, đây là <b>tài khoản của bạn</b>.</p><p>Đổi mật khẩu, đăng xuất, và <b>mở lại hướng dẫn này</b> ở đây. Lần đầu đăng nhập nên đổi mật khẩu mặc định.</p>' });
    S.push({ sel: '#cd', title: 'Đồng hồ chốt kết quả', say: 'Còn chiếc đồng hồ này đếm ngược tới lúc Ban tổ chức chốt kết quả. Bên cạnh là số credit đội đã dùng.', html: '<p class="tr-go">Còn chiếc <b>đồng hồ</b> này</p><p>đếm thời gian tới lúc BTC chốt kết quả. Chip <b>Credit</b> bên cạnh cho biết đội đã dùng bao nhiêu so với trần.</p>' });
    var home = homeView(V);
    S.push({ center: true, last: true, title: 'Hết vòng tham quan!', html: '<p>Đó là văn phòng số của đội Hà Nội: <b>AI làm việc lặp lại, con người làm việc cần quyết định.</b></p><p>Bạn bắt đầu từ <b>' + esc(TITLE[home]) + '</b>. Muốn đi lại một vòng, bấm <b>🧭 Hướng dẫn</b> trên thanh trên cùng.</p>',
      say: 'Vậy là hết vòng tham quan. Đó là văn phòng số của đội Hà Nội: AI làm việc lặp lại, con người làm việc cần quyết định. Bạn bắt đầu từ ' + TITLE[home] + '. Chúc bạn một ca làm việc hiệu quả!' });
    return S;
  }
  /* lời dẫn đọc thành tiếng (Web Speech API, giọng tiếng Việt của máy) + tự chuyển bước */
  var TV = { on: lsGet('tlh4_tour_voice') !== '0', auto: true, voice: null, voices: [], tok: 0, t: null };
  function trNatural(v) { return /natural|online|neural|hoaimy|namminh/i.test(v.name); }
  function trPickVoice() {
    if (!('speechSynthesis' in window)) return null;
    var vi = speechSynthesis.getVoices().filter(function (v) { return /^vi/i.test(v.lang); });
    vi.sort(function (a, b) { var g = function (v) { return trNatural(v) ? (/hoaimy/i.test(v.name) ? 0 : 1) : /linh/i.test(v.name) ? 2 : 3; }; return g(a) - g(b); });
    TV.voices = vi; var want = lsGet('tlh4_tour_vname');
    return vi.filter(function (v) { return v.name === want; })[0] || vi[0] || null;
  }
  if ('speechSynthesis' in window) { TV.voice = trPickVoice(); speechSynthesis.onvoiceschanged = function () { TV.voice = trPickVoice(); if (TR.on) trCtl(); }; }
  function trText(s) {
    return String(s.say || s.html.replace(/<p class="tr-lbl">[\s\S]*$/, '')).replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/→/g, ', rồi ').replace(/[\u{1F300}-\u{1FAFF}]/gu, '').replace(/\s+/g, ' ').replace(/\s+([.,:;!?)…])/g, '$1').trim();
  }
  function trHush() { TV.tok++; clearTimeout(TV.t); try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {} }
  function trAutoNext(tok) { if (!TR.on || tok !== TV.tok || !TV.auto) return; if (TR.steps[TR.i].last) { TV.auto = false; trCtl(); return; } tourGo(1); }
  function trSay() {
    trHush(); var tok = TV.tok, txt = trText(TR.steps[TR.i]);
    if (TV.on && TV.voice) {
      /* đọc từng câu, nghỉ ngắn giữa các câu cho tự nhiên (giọng máy đọc liền một mạch nghe rất "nhựa") */
      var parts = txt.split(/(?<=[.!?:])\s+/).filter(Boolean), nat = trNatural(TV.voice), k = 0;
      var next = function () {
        if (tok !== TV.tok) return;
        if (k >= parts.length) { if (TV.auto) TV.t = setTimeout(function () { trAutoNext(tok); }, 900); return; }
        var u = new SpeechSynthesisUtterance(parts[k++]); u.voice = TV.voice; u.lang = TV.voice.lang; u.rate = nat ? 1 : 0.92; u.pitch = 1;
        u.onend = function () { if (tok === TV.tok) TV.t = setTimeout(next, /[:]$/.test(parts[k - 1]) ? 180 : 320); };
        u.onerror = u.onend; speechSynthesis.speak(u);
      };
      setTimeout(next, 120);
    } else if (TV.auto) TV.t = setTimeout(function () { trAutoNext(tok); }, Math.max(5000, txt.length * 55));
  }
  function trCtl() {
    var c = document.querySelector('.tr-ctl'); if (!c) return;
    var has = !!TV.voice;
    var sel = TV.voices.length > 1 ? '<select class="tr-vsel" data-trv="1" aria-label="Chọn giọng đọc" title="Chọn giọng đọc">' + TV.voices.map(function (v) { return '<option value="' + esc(v.name) + '"' + (TV.voice && v.name === TV.voice.name ? ' selected' : '') + '>' + esc(v.name.replace(/^Microsoft\s+|\s*\(.*$|\s*-\s*Vietnamese.*$/gi, '') + (trNatural(v) ? ' ✦' : '')) + '</option>'; }).join('') + '</select>' : '';
    c.innerHTML = sel + '<button class="tr-ic" data-tr="voice" aria-pressed="' + (TV.on && has) + '"' + (has ? '' : ' disabled') + ' title="' + (has ? (TV.on ? 'Tắt tiếng lời dẫn' : 'Bật tiếng lời dẫn') : 'Máy chưa có giọng đọc tiếng Việt (mở bằng Microsoft Edge)') + '">' + (TV.on && has ? '🔊' : '🔇') + '</button>' +
      '<button class="tr-ic" data-tr="auto" aria-pressed="' + TV.auto + '" title="' + (TV.auto ? 'Tạm dừng tự dẫn' : 'Tự dẫn tiếp') + '">' + (TV.auto ? '⏸' : '▶') + '</button>';
    var tip = document.querySelector('.tr-tip');
    if (tip) { var show = TR.i === 0 && (!has || !trNatural(TV.voice)); tip.hidden = !show; tip.innerHTML = show ? (has ? 'Giọng đọc nghe còn "máy"? Mở app bằng <b>Microsoft Edge</b> để có giọng tự nhiên HoaiMy, NamMinh.' : 'Máy chưa có giọng đọc tiếng Việt. Mở app bằng <b>Microsoft Edge</b> để nghe lời dẫn.') : ''; }
  }
  document.addEventListener('change', function (e) {
    if (!e.target.getAttribute || !e.target.getAttribute('data-trv')) return;
    var v = TV.voices.filter(function (x) { return x.name === e.target.value; })[0]; if (!v) return;
    TV.voice = v; TV.on = true; lsSet('tlh4_tour_vname', v.name); lsSet('tlh4_tour_voice', '1'); trCtl(); trSay();
  });
  function tourVisible(el) { if (!el) return null; var r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || r.right <= 0 || r.left >= innerWidth) return null; return r; }
  function tourTarget(s) {
    if (s.focus) {
      if (s.view && ($('#top h1') || {}).textContent !== TITLE[s.view]) return { wait: true };
      var els = (s.focus() || []).filter(function (e) { return e && tourVisible(e) !== null || (e && e.getBoundingClientRect().height > 2); });
      if (els.length) {
        var R = els.map(function (e) { return e.getBoundingClientRect(); }).filter(function (r) { return r.width > 2 && r.height > 2; });
        if (R.length) {
          var u = { left: Math.min.apply(null, R.map(function (r) { return r.left; })), top: Math.min.apply(null, R.map(function (r) { return r.top; })), right: Math.max.apply(null, R.map(function (r) { return r.right; })), bottom: Math.max.apply(null, R.map(function (r) { return r.bottom; })) };
          u.width = u.right - u.left; u.height = u.bottom - u.top; return { el: els[0], r: u, main: true };
        }
      }
    }
    if (!s.sel) return null;
    var c = document.querySelectorAll('#rail ' + s.sel + ', #tabbar ' + s.sel + ', ' + s.sel);
    for (var i = 0; i < c.length; i++) { var r = tourVisible(c[i]); if (r) return { el: c[i], r: r }; }
    return null;
  }
  function startTour(auto) {
    var V = UI.V; if (!V || TR.on) return;
    closeWelcome(); UI.umenu = false; document.body.classList.remove('menu');
    TR.steps = tourSteps(V); TR.scrolled = false; TR.i = 0; TR.on = true; TV.auto = true; TR.back = UI.view; TR.auto = !!auto;
    var w = document.createElement('div'); w.className = 'tour'; w.id = 'tour';
    w.innerHTML = '<div class="tr-ov"></div><div class="tr-hole" aria-hidden="true"></div><div class="tr-card" role="dialog" aria-modal="true" aria-labelledby="trT" tabindex="-1"></div>';
    document.body.appendChild(w); document.body.classList.add('tour-open');
    tourShow();
    TR.timer = setInterval(tourPlace, 400);
  }
  function endTour(goHome) {
    if (!TR.on) return; TR.on = false; clearInterval(TR.timer); trHush();
    var off = document.getElementById('trOff'); if (off) lsSet(tourOffKey(), off.checked ? '1' : '');
    var w = document.getElementById('tour'); if (w) w.remove(); document.body.classList.remove('tour-open');
    if (UI.V) setView(goHome ? homeView(UI.V) : (TR.back || homeView(UI.V)));
  }
  function tourShow() {
    var s = TR.steps[TR.i], n = TR.steps.length, card = document.querySelector('.tr-card'); if (!card) return;
    if (s.view && UI.view !== s.view) setView(s.view);
    var dots = TR.steps.map(function (x, i) { return '<i class="' + (i === TR.i ? 'on' : i < TR.i ? 'done' : '') + '"></i>'; }).join('');
    card.innerHTML = '<div class="tr-top"><div class="tr-k">🧭 Dạo quanh văn phòng số · ' + (TR.i + 1) + '/' + n + '</div><span class="tr-ctl"></span></div><h3 id="trT">' + esc(s.title) + '</h3>' + s.html +
      '<p class="tr-miss small muted" hidden></p><p class="tr-tip small" hidden></p>' +
      '<div class="tr-dots" aria-hidden="true">' + dots + '</div>' +
      '<div class="tr-foot">' + (TR.i === 0 || s.last ? '<label class="tr-off small"><input type="checkbox" id="trOff"' + (lsGet(tourOffKey()) ? ' checked' : '') + '> Không tự hiện khi đăng nhập</label>' : '<button class="btn sm" data-tr="skip">Bỏ qua</button>') +
      '<span class="sp"></span>' + (TR.i > 0 ? '<button class="btn sm" data-tr="prev">← Trước</button>' : '') +
      (s.last ? '<button class="btn sm pri" data-tr="done">Bắt đầu làm việc</button>' : '<button class="btn sm pri" data-tr="next">' + (TR.i === 0 ? 'Bắt đầu →' : 'Tiếp →') + '</button>') + '</div>';
    trCtl(); tourPlace(); trSay();
    var nb = card.querySelector('[data-tr="next"],[data-tr="done"]'); (nb || card).focus({ preventScroll: true });
  }
  function tourPlace() {
    if (!TR.on) return;
    var s = TR.steps[TR.i], hole = document.querySelector('.tr-hole'), card = document.querySelector('.tr-card'); if (!hole || !card) return;
    var t = s.center ? null : tourTarget(s), miss = card.querySelector('.tr-miss');
    if (t && t.wait) return;
    if (t && t.main && !TR.scrolled) { TR.scrolled = true; var top0 = Math.max(76, ($('#top') ? $('#top').getBoundingClientRect().bottom : 0) + 12); if (Math.abs(t.r.top - top0) > 8) { window.scrollTo(0, Math.max(0, window.scrollY + t.r.top - top0)); t = tourTarget(s); if (!t || t.wait) return; } }
    if (t && t.el.closest('#rail')) { var nav = t.el.closest('.rail'); if (nav && (t.r.top < 60 || t.r.bottom > innerHeight - 20)) { t.el.scrollIntoView({ block: 'center' }); t.r = t.el.getBoundingClientRect(); } }
    if (miss) { var hidden = !s.center && !t && s.view && !s.focus; miss.hidden = !hidden; if (hidden) miss.innerHTML = 'Trên điện thoại: bấm nút <b>☰</b> góc trái để mở menu, trang này nằm trong đó.'; }
    var cw = Math.min(380, innerWidth - 24), ch = card.offsetHeight, x, y;
    if (!t) { hole.style.cssText = 'left:50%;top:50%;width:0;height:0'; x = (innerWidth - cw) / 2; y = Math.max(12, (innerHeight - ch) / 2); }
    else {
      var r = { left: t.r.left, top: t.r.top, right: t.r.right, bottom: t.r.bottom, width: t.r.width, height: t.r.height }, p = 6;
      if (t.main) { var maxB = innerHeight - ch - 34; if (r.bottom > maxB && maxB - r.top > 90) { r.bottom = maxB; r.height = r.bottom - r.top; } r.top = Math.max(r.top, 4); r.height = r.bottom - r.top; }
      hole.style.cssText = 'left:' + (r.left - p) + 'px;top:' + (r.top - p) + 'px;width:' + (r.width + p * 2) + 'px;height:' + (r.height + p * 2) + 'px';
      if (t.main) { x = Math.min(r.left + 16, innerWidth - cw - 12); y = innerHeight - r.bottom > ch + 20 ? r.bottom + 14 : innerHeight - ch - 14; }
      else if (innerWidth - r.right > cw + 28) { x = r.right + 18; y = r.top + r.height / 2 - ch / 2; }
      else if (r.left > cw + 28) { x = r.left - cw - 18; y = r.top + r.height / 2 - ch / 2; }
      else { x = r.left + r.width / 2 - cw / 2; y = innerHeight - r.bottom > ch + 24 ? r.bottom + 14 : r.top - ch - 14; }
    }
    x = Math.max(12, Math.min(x, innerWidth - cw - 12)); y = Math.max(12, Math.min(y, innerHeight - ch - 12));
    card.style.cssText = 'width:' + cw + 'px;left:' + x + 'px;top:' + y + 'px';
  }
  function tourGo(d) { var j = TR.i + d; if (j < 0 || j >= TR.steps.length) return; TR.i = j; TR.scrolled = false; tourShow(); }
  document.addEventListener('click', function (e) {
    if (!TR.on) return;
    var b = e.target.closest('[data-tr]'); if (!b) return; e.stopPropagation();
    var k = b.getAttribute('data-tr');
    if (k === 'voice') { TV.on = !TV.on; lsSet('tlh4_tour_voice', TV.on ? '1' : '0'); trCtl(); if (TV.on) trSay(); else { trHush(); if (TV.auto) trSay(); } return; }
    if (k === 'auto') { TV.auto = !TV.auto; trCtl(); if (TV.auto) trSay(); else clearTimeout(TV.t); return; }
    if (k === 'next') tourGo(1); else if (k === 'prev') tourGo(-1); else if (k === 'skip') endTour(false); else if (k === 'done') endTour(true);
  }, true);
  document.addEventListener('change', function (e) { if (e.target.id === 'trOff') lsSet(tourOffKey(), e.target.checked ? '1' : ''); });
  document.addEventListener('keydown', function (e) {
    if (!TR.on) return;
    if (e.key === 'Escape') { e.preventDefault(); endTour(false); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); if (TR.steps[TR.i].last) endTour(true); else tourGo(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); tourGo(-1); }
    else if (e.key === 'Tab') { var f = Array.prototype.slice.call(document.querySelectorAll('.tr-card button,.tr-card input')); if (!f.length) return; var i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
  });
  window.addEventListener('resize', function () { if (TR.on) tourPlace(); });
  function maybeTour() { if (UI.me && !lsGet(tourOffKey())) setTimeout(function () { startTour(true); }, 250); }

  /* ---------- Đăng nhập ---------- */
  function showLogin(msg) {
    if (TR.on) { TR.on = false; clearInterval(TR.timer); trHush(); var tw = document.getElementById('tour'); if (tw) tw.remove(); document.body.classList.remove('tour-open'); }
    document.body.classList.remove('wl-open'); var w = document.querySelector('.welcome'); if (w) w.remove();
    $('#appwrap').hidden = true; $('#tabbar').hidden = true; $('#modal').innerHTML = '';
    var L = $('#login'); L.hidden = false;
    var bots = window.DWVisual ? ['DW1', 'DW2', 'DW3', 'DW4', 'DW5', 'DW6', 'DW7', 'DW8'].map(function (d) { return DWVisual.bot(d, 34); }).join('') : '';
    var saved = lsGet('tlh4_email') || '';
    L.innerHTML = '<div class="lg"><div class="lg-art"><img src="' + ASSET + 'doi-hn.jpg" alt="Đội AI Hà Nội, Hào khí Thăng Long" width="1672" height="941"><div class="lg-cap"><div class="ah-k">✨ Thăng Long Hub v4 · Chung kết AI Thực chiến 2026</div><h1>Biệt đội <span class="ai-grad-t">Nhân sự số</span> Thăng Long</h1><p>8 Digital Worker cùng 8 người: bán chéo, bán thêm, giữ chân khách hàng hiện hữu.</p><div class="lg-bots">' + bots + '</div></div></div>' +
      '<form class="lg-card" id="lgForm" novalidate><div class="brand"><span class="logo">' + logoSvg() + '</span><div><b>Thăng Long Hub</b><span>v4 · Online KVHN</span></div></div><h2>Đăng nhập</h2><p class="muted">Dùng email công ty và mật khẩu được cấp. Quyền theo sơ đồ tổ chức của đội.</p>' +
      '<label class="field"><span>Email công ty</span><input id="lgE" type="text" inputmode="email" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="ten@fpt.com" value="' + esc(saved) + '" required></label>' +
      '<label class="field"><span>Mật khẩu</span><span class="pwf"><input id="lgP" type="password" autocomplete="current-password" required><button type="button" class="btn sm" data-act="pwshow" aria-pressed="false">Hiện</button></span></label>' +
      (API.server && API.health && API.health.pin ? '<label class="field"><span>Mã PIN truy cập (khi dùng qua Wi-Fi)</span><input id="lgPin" inputmode="numeric" autocomplete="off" value="' + esc(API.pin || '') + '"></label>' : '') +
      '<label class="lg-rem"><input type="checkbox" id="lgR"' + (saved ? ' checked' : '') + '> Ghi nhớ email trên máy này</label>' +
      '<div class="lg-err" id="lgErr" role="alert">' + esc(msg || '') + '</div><button class="btn gbtn lg-btn" type="submit" id="lgBtn">Đăng nhập</button>' +
      '<p class="small muted" style="margin:12px 0 0">Quên mật khẩu? Liên hệ Chỉ huy đội để đặt lại.</p>' +
      '<p class="small lg-mode">' + (API.server ? '🔒 Đang chạy trên máy của đội: mật khẩu được kiểm tra ở server.' : 'Bản trình diễn: dữ liệu giả lập, đăng nhập chỉ có tác dụng trên trình duyệt này.') + '</p></form></div>';
    var f = saved ? $('#lgP') : $('#lgE'); if (f) f.focus();
  }
  async function doLogin() {
    var em = $('#lgE').value.trim(), pw = $('#lgP').value, err = $('#lgErr'), btn = $('#lgBtn');
    if (!em || !pw) { err.textContent = 'Nhập email và mật khẩu'; return; }
    if ($('#lgPin')) API.pin = $('#lgPin').value.trim();
    btn.disabled = true; btn.classList.add('busy'); err.textContent = '';
    try {
      var user;
      if (API.server) { var r = await fetch('api/login', { method: 'POST', headers: hdr(), body: JSON.stringify({ email: em, password: pw }) }); var j = await r.json().catch(function () { return {}; }); if (!r.ok) throw new Error(j.error || 'Đăng nhập không thành công'); user = j.user; }
      else { user = await API.E.login(em, pw); try { sessionStorage.setItem('tlh4_uid', user.id); } catch (e) {} }
      lsSet('tlh4_email', $('#lgR').checked ? em : '');
      UI.me = user; $('#login').hidden = true; $('#login').innerHTML = ''; await startApp(true);
    } catch (e) { err.textContent = e.message; var pf = $('#lgP'); if (pf) { pf.value = ''; pf.focus(); } }
    finally { if (btn) { btn.disabled = false; btn.classList.remove('busy'); } }
  }
  async function doLogout() {
    try { if (API.server) await fetch('api/logout', { method: 'POST', headers: hdr() }); else { API.E.logout(UI.me.id); sessionStorage.removeItem('tlh4_uid'); } } catch (e) {}
    try { sessionStorage.removeItem('tlh4_hi'); } catch (e) {}
    UI.me = null; UI.V = null; showLogin('Đã đăng xuất.');
  }
  function pwModal() {
    $('#modal').innerHTML = '<div class="jr pwm" role="dialog" aria-modal="true" aria-label="Đổi mật khẩu"><form class="pw-in" id="pwForm"><h3>Đổi mật khẩu</h3><p class="small muted">Tối thiểu 8 ký tự, có cả chữ và số.' + (API.server ? '' : ' Bản trình diễn: chỉ lưu trên trình duyệt này.') + '</p>' +
      '<label class="field"><span>Mật khẩu hiện tại</span><input id="pwO" type="password" autocomplete="current-password"></label><label class="field"><span>Mật khẩu mới</span><input id="pwN" type="password" autocomplete="new-password"></label><label class="field"><span>Nhập lại mật khẩu mới</span><input id="pwC" type="password" autocomplete="new-password"></label>' +
      '<div class="lg-err" id="pwErr" role="alert"></div><div class="row" style="margin-top:10px"><button class="btn pri" type="submit">Lưu mật khẩu mới</button><button class="btn" type="button" data-act="pwclose">Hủy</button></div></form></div>';
    $('#pwO').focus();
  }
  async function savePw() {
    var o = $('#pwO').value, n = $('#pwN').value, c = $('#pwC').value, err = $('#pwErr');
    var bad = H.pwRule(n); if (bad) { err.textContent = bad; return; } if (n !== c) { err.textContent = 'Hai lần nhập mật khẩu mới chưa khớp'; return; }
    try { await call('password', { old: o, new: n }); $('#modal').innerHTML = ''; toast('Đã đổi mật khẩu'); refresh(true); } catch (e) { err.textContent = e.message; }
  }
  document.addEventListener('submit', function (e) {
    if (e.target.id === 'lgForm') { e.preventDefault(); doLogin(); }
    if (e.target.id === 'pwForm') { e.preventDefault(); savePw(); }
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act="pwshow"]'); if (!b) return;
    var i = $('#lgP'), on = i.type === 'password'; i.type = on ? 'text' : 'password'; b.textContent = on ? 'Ẩn' : 'Hiện'; b.setAttribute('aria-pressed', on);
  });
  var started = false, tick = 0;
  async function startApp(fresh) {
    $('#appwrap').hidden = false; $('#tabbar').hidden = false;
    await refresh(true);
    var hv = location.hash.slice(1);
    if (fresh || !TITLE[hv] || !canView(UI.V, UI.view)) { UI.view = fresh || !TITLE[hv] || !canView(UI.V, hv) ? homeView(UI.V) : hv; try { history.replaceState(null, '', '#' + UI.view); } catch (e) {} render(); }
    welcome();
    if (!started) { started = true; setInterval(function () { if (!document.hidden && UI.me) { if (API.server || UI.view === 'kien-truc') refresh(false); else if (++tick % 6 === 0) { var cd = $('#cd'); if (cd) cd.textContent = countdown(); if (tick % 24 === 0 && API.E) API.E.creditAuto().catch(function () {}); if (tick % 12 === 0 && API.E && API.E.S.cfg.autoFlow) API.E.autoTick().then(function (d) { if (d && (d.refill || d.scripts || d.wave)) refresh(false); }, function () {}); } } }, 5000); window.addEventListener('resize', function () { clearTimeout(ARCH.rz); ARCH.rz = setTimeout(archWire, 150); }); }
  }

  /* khởi động */
  (async function () {
    var h = location.hash.slice(1); if (TITLE[h]) UI.view = h;
    if (window.DWVisual) { var st = document.createElement('style'); st.textContent = DWVisual.CSS; document.head.appendChild(st); }
    $('#main').innerHTML = '<div class="empty">Đang kết nối…</div>';
    await connect();
    UI.me = await whoAmI();
    if (!UI.me) { $('#main').innerHTML = ''; showLogin(); return; }
    await startApp(false);
  })();
})();
