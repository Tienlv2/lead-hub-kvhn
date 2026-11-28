/*
 * Thăng Long Hub v4 · core logic dùng chung cho server (Node) và trình duyệt.
 * Không phụ thuộc thư viện. Không gửi dữ liệu ra ngoài.
 *  - normalize(): chuẩn hóa 1 dòng dữ liệu BTC (FeatureDataAIRound3)
 *  - score():     DW Phân tích chấm điểm 4 nghiệp vụ, gợi ý combo
 *  - pickWave():  chọn đợt khách để tiếp cận
 *  - compliance():DW Tuân thủ kiểm nội dung trước khi gửi khách
 *  - btcScore():  mô phỏng bảng điểm thực chiến theo Guideline BTC
 *  - synth():     sinh dữ liệu giả lập cùng cấu trúc (chế độ demo)
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.HubCore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ---------- danh mục nghiệp vụ ---------- */
  var PRODUCTS = {
    FPT_PLAY: { name: 'FPT Play', short: 'Play', flow: 'Bán chéo', color: 'blue', desc: 'Khách Internet chưa có truyền hình, ưu tiên khách quan tâm thể thao' },
    CAMERA: { name: 'FPT Camera', short: 'Camera', flow: 'Bán chéo', color: 'green', desc: 'Khách Internet chưa có Camera, ưu tiên hộ kinh doanh và nhà đã có thiết bị' },
    WIFI7: { name: 'Nâng cấp Wi-Fi 7', short: 'Wi-Fi 7', flow: 'Bán thêm', color: 'orange', desc: 'Hạ tầng XGSPON sẵn sàng, modem đời cũ, mạng rớt phiên' },
    GIU_CHAN: { name: 'Giữ chân, khôi phục', short: 'Giữ chân', flow: 'Giữ chân', color: 'violet', desc: 'Dự báo rời mạng, sắp hết hạn trả trước, hoặc vừa rời mạng' }
  };
  var PRODUCT_KEYS = Object.keys(PRODUCTS);

  /* Giá tham chiếu để ước tính doanh thu kế hoạch. Doanh thu thật lấy từ hệ thống BTC. */
  var DEFAULT_PRICE = { FPT_PLAY: 0, CAMERA: 264000, WIFI7: 0, GIU_CHAN: 0 };

  /* ---------- tiện ích ---------- */
  function s(v) { return v == null ? '' : String(v).trim(); }
  function n(v) { var x = parseFloat(String(v == null ? '' : v).replace(/,/g, '')); return isFinite(x) ? x : 0; }
  function low(v) { return s(v).toLowerCase(); }
  function list(v) { var t = s(v); if (!t || t === 'NA') return []; return t.split(/\s*,\s*/).filter(Boolean); }
  function has(v, needle) { return low(v).indexOf(needle.toLowerCase()) > -1; }

  /* Tên cột có thể khác nhau giữa sheet mô tả và dữ liệu thật: chấp nhận nhiều bí danh */
  var ALIAS = {
    id: ['CUS_ID'], age: ['CUS_AGE'], gender: ['CUS_GENDER'], type: ['CUSTYPE', 'CUS_TYPE'],
    sport: ['CUS_INTENT_SPORT'], camDev: ['CUS_CAM_DEVICE'], loyPts: ['CUS_LOYALTY_POINTS', 'CUS_LOYALTY_'],
    loyRank: ['CUS_LOYALTY_RANK'], csatLast: ['CSAT_GAN_NHAT'], csatMin: ['CSAT_NHO_NHAT'],
    netSt: ['CON_NET_SERVICE_STATUS', 'CON_NET_STATUS'], playSt: ['CON_FPLAY_SERVICE_STATUS', 'CON_FPLAY_STATUS'],
    camSt: ['CON_CAM_SERVICE_STATUS', 'CON_CAM_STATUS'], outDate: ['CON_NET_OUT_DATE'], netPrice: ['CON_NET_MAX_PRICE'],
    nService: ['CON_NUM_SERVICE'], renewal: ['CON_CNT_RENEWAL'], billing: ['CON_PACKAGE_BILLING'],
    remain: ['CON_NET_REMAIN_MONTH'], modem: ['NET_MODEM_MODEL'], dl: ['NET_DOWNLOAD_VOL'], ul: ['NET_UPLOAD_VOL'],
    outType: ['CON_OUT_SERVICE_TYPE'], subs: ['CON_SUB_SERVICE'], planOut: ['CON_HAS_PLAN_OUT'],
    age2: ['CON_TIME_ACT_SERVICE'], drop: ['NET_SESSION_DROP_FREQ'], wifi7: ['INF_WIFI7_STATUS'],
    contact: ['INTER_CONTACT_FREQ'], camPkg: ['CAM_SUBSERVICENAME', 'CON_CAM_SUBSERVICENAME'],
    camPromo: ['CAM_PRICESTATEMENTNAME', 'CON_CAM_PRICESTATEMENTNAME'], camValue: ['CAM_PRICEVAT', 'CON_CAM_PRICEVAT'],
    camPrepaid: ['CAM_PREPAIDMONTH'], camNum: ['CAM_NUM_DEVICE', 'CON_CAM_NUM'], playPkg: ['FPL_PACKAGE_NAME'],
    playLite: ['FPL_CUS_TYPE_LITE'], playSub: ['FPL_CUS_TYPE_SUB', 'FPL_CUS_TYPE_SA']
  };
  function keyMap(headers) {
    var norm = {}; headers.forEach(function (h) { norm[s(h).toUpperCase().replace(/\s+/g, '')] = h; });
    var m = {};
    Object.keys(ALIAS).forEach(function (k) {
      for (var i = 0; i < ALIAS[k].length; i++) { var a = ALIAS[k][i].toUpperCase(); if (norm[a] != null) { m[k] = norm[a]; break; } }
    });
    return m;
  }

  var OLD_MODEM = /^(AC1000|N300|TPLINK|TP-LINK|ARCHER|G-93|TW-|AC1200)/i;
  var NEW_MODEM = /(AX3000|AX1800|AX5400|MESH|G-97|BE\d)/i;

  /* ---------- DW Dữ liệu: chuẩn hóa ---------- */
  function normalize(row, km) {
    var g = function (k) { return km[k] ? row[km[k]] : undefined; };
    var netSt = s(g('netSt')), playSt = s(g('playSt')), camSt = s(g('camSt'));
    var netActive = has(netSt, 'bình thường') || has(netSt, 'chủ thuê bao đi vắng');
    var netEver = !!netSt && !has(netSt, 'chưa sử dụng');
    var playActive = has(playSt, 'bình thường'), playEver = !!playSt && !has(playSt, 'chưa sử dụng');
    var camActive = has(camSt, 'bình thường'), camEver = !!camSt && !has(camSt, 'chưa sử dụng');
    var wifi = s(g('wifi7')).toUpperCase();
    var modem = s(g('modem'));
    var drop = low(g('drop'));
    var c = {
      id: s(g('id')),
      type: s(g('type')) || 'Cá nhân',
      biz: has(g('type'), 'tổ chức') || has(g('type'), 'kinh doanh'),
      sport: n(g('sport')) > 0,
      camDev: n(g('camDev')),
      loyPts: n(g('loyPts')),
      rank: (s(g('loyRank')) || 'NA').toUpperCase(),
      csatLast: n(g('csatLast')), csatMin: n(g('csatMin')),
      net: netActive ? 'active' : (netEver ? 'left' : 'none'),
      play: playActive ? 'active' : (playEver ? 'left' : 'none'),
      cam: camActive ? 'active' : (camEver ? 'left' : 'none'),
      outDate: s(g('outDate')).slice(0, 10),
      netPrice: n(g('netPrice')), nService: n(g('nService')), renewal: n(g('renewal')),
      billing: n(g('billing')), remain: s(g('remain')) === '' ? null : n(g('remain')),
      modem: modem,
      modemOld: !!modem && OLD_MODEM.test(modem.replace(/\s+/g, '')),
      modemNew: !!modem && NEW_MODEM.test(modem),
      dl: n(g('dl')), ul: n(g('ul')),
      outType: list(g('outType')), subs: list(g('subs')),
      planOut: s(g('planOut')) || 'Không',
      dropHigh: /thường xuyên|rời phiên cao/.test(drop),
      wifiReady: /(^|,\s*)READY/.test(wifi) || wifi === 'READY',
      wifiSoon: wifi.indexOf('UPCOMING') > -1,
      contactVeryHigh: has(g('contact'), 'rất cao'),
      contactHigh: has(g('contact'), 'cao'),
      camNum: n(g('camNum')), camValue: n(g('camValue')),
      playPkg: list(g('playPkg'))
    };
    c.csatBad = [1, 2].indexOf(c.csatLast) > -1 || [1, 2].indexOf(c.csatMin) > -1;
    return c;
  }

  /* ---------- DW Phân tích: chấm điểm theo nghiệp vụ ---------- */
  var RANKW = { PLATINUM: 12, GOLD: 8, SILVER: 4 };
  function score(c, opt) {
    opt = opt || {};
    var out = {}, why = {};
    function add(k, pts, reason) { out[k] = (out[k] || 0) + pts; if (reason) (why[k] = why[k] || []).push(reason); }
    var rk = RANKW[c.rank] || 0;
    // FPT Play: khách đang dùng Internet, chưa có/đã ngưng truyền hình
    if (c.net === 'active' && c.play !== 'active') {
      add('FPT_PLAY', c.play === 'left' ? 30 : 38, c.play === 'left' ? 'Từng dùng FPT Play, đã ngưng' : 'Có Internet, chưa có FPT Play');
      if (c.sport) add('FPT_PLAY', 26, 'Quan tâm nội dung thể thao');
      if (c.dl > 300000) add('FPT_PLAY', 8, 'Dùng nhiều băng thông giải trí');
      if (rk) add('FPT_PLAY', rk, 'Hạng ' + c.rank);
    }
    // Camera: chưa có camera, ưu tiên hộ kinh doanh, nhà đã có thiết bị camera
    if (c.net === 'active' && c.cam !== 'active') {
      add('CAMERA', c.cam === 'left' ? 26 : 32, c.cam === 'left' ? 'Từng dùng Camera FPT, đã ngưng' : 'Có Internet, chưa có Camera FPT');
      if (c.biz) add('CAMERA', 18, 'Tổ chức, hộ kinh doanh');
      if (c.camDev > 0) add('CAMERA', Math.min(20, c.camDev * 7), 'Đã có ' + c.camDev + ' thiết bị camera kết nối mạng');
      if (rk) add('CAMERA', Math.round(rk * 0.7), 'Hạng ' + c.rank);
    }
    // Wi-Fi 7: hạ tầng sẵn sàng, mạng rớt, modem đời cũ
    if (c.net === 'active' && (c.wifiReady || c.wifiSoon)) {
      add('WIFI7', c.wifiReady ? 30 : 16, c.wifiReady ? 'Hạ tầng XGSPON đã sẵn sàng' : 'Hạ tầng sẵn sàng trong 72 giờ');
      if (c.dropHigh) add('WIFI7', 22, 'Mạng rớt phiên thường xuyên');
      if (c.modemOld) add('WIFI7', 16, 'Modem đời cũ ' + c.modem);
      else if (!c.modemNew && c.modem) add('WIFI7', 6, 'Modem ' + c.modem);
      if (c.dl + c.ul > 1500000) add('WIFI7', 8, 'Lưu lượng lớn');
      if (rk) add('WIFI7', Math.round(rk * 0.6), 'Hạng ' + c.rank);
    }
    // Giữ chân, khôi phục
    if (c.net === 'active') {
      if (c.planOut === 'Cao') add('GIU_CHAN', 55, 'Dự báo rời mạng mức cao');
      else if (c.planOut === 'Trung bình') add('GIU_CHAN', 38, 'Dự báo rời mạng mức trung bình');
      if (c.remain != null && c.remain <= 1 && c.billing === 0) add('GIU_CHAN', 24, 'Sắp hết thời gian sử dụng, chưa trả trước');
      if (out.GIU_CHAN && c.dropHigh) add('GIU_CHAN', 8, 'Chất lượng mạng chưa ổn định');
    } else if (c.net === 'left' && c.outDate) {
      var months = opt.today ? (Date.parse(opt.today) - Date.parse(c.outDate)) / 2.63e9 : 12;
      if (months >= 0 && months <= 24) add('GIU_CHAN', months <= 6 ? 40 : 28, 'Rời mạng ' + Math.max(1, Math.round(months)) + ' tháng trước');
      if (out.GIU_CHAN && rk) add('GIU_CHAN', rk, 'Hạng ' + c.rank);
    }
    // điều chỉnh rủi ro
    var excl = null;
    if (c.csatBad) excl = 'CSAT mức 1–2: BTC không ghi nhận';
    else if (!c.id) excl = 'Thiếu mã khách hàng';
    else if (c.net === 'none' && c.play !== 'active' && c.cam !== 'active') excl = 'Không có hợp đồng để bán chéo';
    PRODUCT_KEYS.forEach(function (k) {
      if (!out[k]) return;
      if (c.contactVeryHigh) { out[k] -= 12; (why[k] = why[k] || []).push('Đã liên hệ rất nhiều: giảm ưu tiên, tránh làm phiền'); }
      out[k] = Math.max(0, Math.min(100, Math.round(out[k])));
    });
    var ranked = PRODUCT_KEYS.filter(function (k) { return out[k] >= (opt.min || 40); }).sort(function (a, b) { return out[b] - out[a]; });
    var best = ranked[0] || null;
    var combo = ranked.length > 1 && out[ranked[1]] >= (opt.comboMin || 50) ? ranked[1] : null;
    return { scores: out, why: why, best: best, combo: combo, top: best ? out[best] : 0, excluded: excl };
  }

  /* ---------- chọn đợt tiếp cận ---------- */
  function pickWave(items, o) {
    o = o || {};
    var size = o.size || 150, quota = o.quota || {}, used = {}, picked = [];
    var pool = items.filter(function (it) {
      return !it.r.excluded && it.r.best && !(o.skip && o.skip[it.c.id]) && (!o.products || o.products.indexOf(it.r.best) > -1);
    }).sort(function (a, b) { return b.r.top - a.r.top; });
    for (var i = 0; i < pool.length && picked.length < size; i++) {
      var k = pool[i].r.best;
      if (quota[k] != null && (used[k] || 0) >= quota[k]) continue;
      used[k] = (used[k] || 0) + 1; picked.push(pool[i]);
    }
    return { picked: picked, byProduct: used, poolSize: pool.length };
  }

  /* ---------- DW Tuân thủ ---------- */
  var COMPETITORS = ['viettel', 'vnpt', 'vinaphone', 'mobifone', 'cmc', 'sctv', 'vtvcab', 'k+', 'netnam', 'mytv', 'tv360', 'vieon', 'netflix', 'clip tv', 'gtel', 'itel', 'starlink'];
  var PROFANITY = ['đm', 'dm ', 'vcl', 'vkl', 'đéo', 'địt', 'lồn', 'cặc', 'ngu ', 'mẹ mày', 'đồ ngu', 'khốn nạn', 'súc vật'];
  function compliance(text, o) {
    o = o || {};
    var t = ' ' + low(text) + ' ', issues = [];
    COMPETITORS.forEach(function (w) {
      var re = new RegExp('(^|[^a-z0-9à-ỹ])' + w.replace(/[+]/g, '\\+') + '([^a-z0-9à-ỹ]|$)', 'i');
      if (re.test(t)) issues.push({ level: 'block', code: 'competitor', msg: 'Nhắc tới dịch vụ khác: ' + w });
    });
    PROFANITY.forEach(function (w) { if (t.indexOf(' ' + w.trim()) > -1) issues.push({ level: 'block', code: 'language', msg: 'Ngôn từ không phù hợp' }); });
    if (/(^|\D)0[35789]\d{8}(\D|$)/.test(text.replace(/[\s.]/g, '')) && !o.allowPhone) issues.push({ level: 'block', code: 'pii', msg: 'Có số điện thoại trong nội dung' });
    if (/[\w.+-]+@[\w-]+\.[\w.]+/.test(text)) issues.push({ level: 'block', code: 'pii', msg: 'Có email trong nội dung' });
    if (/(^|\D)\d{12}(\D|$)/.test(text)) issues.push({ level: 'block', code: 'pii', msg: 'Có dãy số giống CCCD' });
    if (/(miễn phí|tặng kèm|tặng thêm|quà tặng|cam kết hoàn tiền|giảm \d{1,3}\s?%|tặng \d+ tháng|rẻ nhất|tốt nhất thị trường)/i.test(text)) issues.push({ level: 'review', code: 'promo', msg: 'Có cam kết ưu đãi: người duyệt đối chiếu chính sách hiện hành' });
    if (/(hơn |trên |tới |đến )?\d+([.,]\d+)?\s*(\+\s*)?(kênh|mbps|gbps|%|lần|giờ|thiết bị)/i.test(text) || /hàng trăm kênh|hàng nghìn/i.test(text)) issues.push({ level: 'review', code: 'claim', msg: 'Có con số, thông số: người duyệt kiểm chứng' });
    if (o.group && /\b(platinum|gold|silver|diamond)\b/i.test(text)) issues.push({ level: 'review', code: 'segment', msg: 'Nêu hạng thành viên trong tin gửi cả nhóm' });
    if (text.length > (o.max || 600)) issues.push({ level: 'review', code: 'length', msg: 'Nội dung dài ' + text.length + ' ký tự' });
    var block = issues.some(function (x) { return x.level === 'block'; });
    return { ok: !block, review: !block && issues.length > 0, issues: issues };
  }

  /* ---------- Bảng điểm thực chiến theo Guideline BTC ---------- */
  function r1(x) { return Math.round(x * 10 + 1e-9) / 10; }
  function btcScore(teams) {
    // teams: [{name, lead, order, btcOrder, revenue, credit, violations}]
    var T = teams.map(function (t) {
      var cr = t.lead > 0 && t.order > 0 ? r1(t.order / t.lead * 100) : 0;
      return Object.assign({}, t, { cr: cr });
    });
    function mx(f, filt) { return T.filter(filt || function () { return true; }).reduce(function (m, t) { return Math.max(m, f(t)); }, 0); }
    var mL = mx(function (t) { return t.lead; }), mO = mx(function (t) { return t.order; }), mR = mx(function (t) { return t.revenue; }), mC = mx(function (t) { return t.cr; });
    var anyBtc = T.some(function (t) { return t.btcOrder > 0; });
    T.forEach(function (t) {
      if (t.lead < 1) { t.bizBase = 0; t.parts = { lead: 0, order: 0, revenue: 0, cr: 0 }; }
      else {
        t.parts = {
          lead: mL ? r1(t.lead / mL * 10) : 0,
          order: mO && t.order ? r1(t.order / mO * 10) : 0,
          revenue: mR && t.order ? r1(t.revenue / mR * 10) : 0,
          cr: mC && t.order ? r1(t.cr / mC * 10) : 0
        };
        t.bizBase = r1(t.parts.lead + t.parts.order + t.parts.revenue + t.parts.cr);
      }
      t.bonus = t.lead >= 1 ? r1(t.btcOrder * 1.5) : 0;
      t.bizAfter = r1(t.bizBase + t.bonus);
    });
    var mAfter = mx(function (t) { return t.bizAfter; });
    T.forEach(function (t) { t.biz = anyBtc ? (mAfter ? r1(t.bizAfter / mAfter * 40) : 0) : t.bizBase; });
    // credit
    function tier(c) { return c >= 10 ? 3 : c >= 5 ? 2 : c >= 2 ? 1 : 0; }
    var CAP = [[0, 0], [7.5, 17.5], [12, 28], [15, 35]];
    T.forEach(function (t) {
      t.tier = tier(t.credit);
      t.eligible = t.tier > 0 && (t.lead >= 1 || t.order >= 1) && !t.creditAbuse;
      t.e1 = t.eligible ? Math.round(t.lead / t.credit * 100) / 100 : 0;
      t.e2 = t.eligible ? Math.round(t.order / t.credit * 1000) / 1000 : 0;
    });
    var mE1 = mx(function (t) { return t.e1; }, function (t) { return t.eligible; });
    var mE2 = mx(function (t) { return t.e2; }, function (t) { return t.eligible; });
    T.forEach(function (t) {
      var cap = CAP[t.eligible ? t.tier : 0];
      t.cLead = t.eligible && mE1 ? r1(Math.min(t.e1 / mE1 * 15, cap[0])) : 0;
      t.cOrder = t.eligible && mE2 ? r1(Math.min(t.e2 / mE2 * 35, cap[1])) : 0;
      t.creditScore = r1(t.cLead + t.cOrder);
      t.comply = Math.max(0, 10 - (t.violations || 0));
      t.total = r1(t.biz + t.creditScore + t.comply);
    });
    return T;
  }

  /* ---------- dữ liệu giả lập cùng cấu trúc ---------- */
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var HEAD = ['CUS_ID', 'CUS_AGE', 'CUS_GENDER', 'CUSTYPE', 'CUS_INTENT_SPORT', 'CUS_CAM_DEVICE', 'CUS_LOYALTY_POINTS', 'CUS_LOYALTY_RANK', 'CSAT_GAN_NHAT', 'CSAT_NHO_NHAT', 'CON_NET_SERVICE_STATUS', 'CON_FPLAY_SERVICE_STATUS', 'CON_CAM_SERVICE_STATUS', 'CON_NET_OUT_DATE', 'CON_NET_MAX_PRICE', 'CON_NUM_SERVICE', 'CON_CNT_RENEWAL', 'CON_PACKAGE_BILLING', 'CON_NET_REMAIN_MONTH', 'NET_MODEM_MODEL', 'NET_DOWNLOAD_VOL', 'NET_UPLOAD_VOL', 'CON_OUT_SERVICE_TYPE', 'CON_SUB_SERVICE', 'CON_HAS_PLAN_OUT', 'CON_TIME_ACT_SERVICE', 'NET_SESSION_DROP_FREQ', 'INF_WIFI7_STATUS', 'INTER_CONTACT_FREQ', 'CAM_SUBSERVICENAME', 'CAM_PRICESTATEMENTNAME', 'CAM_PRICEVAT', 'CAM_PREPAIDMONTH', 'CAM_NUM_DEVICE', 'FPL_PACKAGE_NAME', 'FPL_CUS_TYPE_LITE', 'FPL_CUS_TYPE_SUB'];
  function synth(count, seed) {
    var R = rng(seed || 2026), pick = function (a) { return a[Math.floor(R() * a.length)]; }, pr = function (p) { return R() < p; };
    var AB = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', rows = [];
    var modems = ['AC1000F', 'AC1000C V2', 'AC1000HI', 'G-93RG1', 'AX3000HV2', 'AX3000CV2', 'G-97RG3', 'TPLink-TD-W8151N-V3', 'AX1800GZ', 'N300C'];
    for (var i = 0; i < count; i++) {
      var id = 'SIM'; for (var j = 0; j < 9; j++) id += AB[Math.floor(R() * AB.length)];
      var netA = pr(0.9), play = pr(0.4) ? 'Bình thường' : pr(0.15) ? 'Bình thường, Đã chấm dứt hợp đồng' : 'Chưa sử dụng dich vụ';
      var cam = pr(0.65) ? 'Bình thường' : pr(0.5) ? 'Chưa sử dụng dich vụ' : 'Bình thường, Đã chấm dứt hợp đồng';
      var csat = pr(0.86) ? 0 : pick([1, 2, 3, 4, 5]);
      rows.push({
        CUS_ID: id, CUS_AGE: pick(['25-34', '35-44', '45-54', '55-64', 'Unknown']), CUS_GENDER: pick(['Nam', 'Nữ', 'NA']),
        CUSTYPE: pr(0.08) ? 'Tổ chức/Hộ kinh doanh' : 'Cá nhân', CUS_INTENT_SPORT: pr(0.32) ? 1 : 0, CUS_CAM_DEVICE: pick([0, 0, 1, 1, 2, 3]),
        CUS_LOYALTY_POINTS: Math.floor(R() * 5000), CUS_LOYALTY_RANK: pick(['SILVER', 'SILVER', 'GOLD', 'GOLD', 'PLATINUM', 'NA']),
        CSAT_GAN_NHAT: csat, CSAT_NHO_NHAT: csat ? Math.max(1, csat - (pr(0.3) ? 1 : 0)) : 0,
        CON_NET_SERVICE_STATUS: netA ? pick(['Bình thường', 'Bình thường, Đã chấm dứt hợp đồng', 'Bình thường, Chủ thuê bao đi vắng']) : 'Đã chấm dứt hợp đồng',
        CON_FPLAY_SERVICE_STATUS: play, CON_CAM_SERVICE_STATUS: cam,
        CON_NET_OUT_DATE: '20' + (22 + Math.floor(R() * 5)) + '-0' + (1 + Math.floor(R() * 9)) + '-15', CON_NET_MAX_PRICE: Math.round(120000 + R() * 400000),
        CON_NUM_SERVICE: pick([1, 2, 2, 3]), CON_CNT_RENEWAL: Math.floor(R() * 10), CON_PACKAGE_BILLING: pick([0, 0, 0, 6, 12, 13]),
        CON_NET_REMAIN_MONTH: pick([0, 1, 2, 4, 6, 11, 13]), NET_MODEM_MODEL: pick(modems), NET_DOWNLOAD_VOL: Math.floor(R() * 1500000), NET_UPLOAD_VOL: Math.floor(R() * 2500000),
        CON_OUT_SERVICE_TYPE: 'Hủy sau sử dụng', CON_SUB_SERVICE: pick(['Giga', 'Giga, Max', 'Sky', 'Meta, Sky', 'Giga, VIP']),
        CON_HAS_PLAN_OUT: pr(0.05) ? 'Cao' : pr(0.04) ? 'Trung bình' : 'Không', CON_TIME_ACT_SERVICE: pick(['< 12 tháng', '>= 12 tháng & < 32 tháng', '>= 53 tháng']),
        NET_SESSION_DROP_FREQ: pr(0.45) ? 'Không ghi nhận thông tin rời phiên phát sinh, Rời phiên thường xuyên, Rời phiên thấp' : 'Rời phiên thấp',
        INF_WIFI7_STATUS: pr(0.6) ? 'READY' : pr(0.5) ? 'UPCOMING_72H' : 'READY, UPCOMING_72H',
        INTER_CONTACT_FREQ: pick(['Tần suất liên hệ thấp', 'Tần suất liên hệ trung bình', 'Không ghi nhận thông tin liên hệ', 'Tần suất liên hệ Rất cao']),
        CAM_SUBSERVICENAME: 'NA', CAM_PRICESTATEMENTNAME: 'NA', CAM_PRICEVAT: 0, CAM_PREPAIDMONTH: 0, CAM_NUM_DEVICE: 0, FPL_PACKAGE_NAME: 'NA', FPL_CUS_TYPE_LITE: 0, FPL_CUS_TYPE_SUB: 0
      });
    }
    return rows;
  }

  function analyze(rows, opt) {
    if (!rows.length) return [];
    var km = keyMap(Object.keys(rows[0]));
    return rows.map(function (row) { var c = normalize(row, km); return { c: c, r: score(c, opt) }; });
  }

  function summary(items) {
    var sm = { total: items.length, excluded: 0, exclReasons: {}, eligible: 0, byBest: {}, byAny: {}, combo: 0, hist: [0, 0, 0, 0, 0] };
    items.forEach(function (it) {
      if (it.r.excluded) { sm.excluded++; sm.exclReasons[it.r.excluded] = (sm.exclReasons[it.r.excluded] || 0) + 1; return; }
      PRODUCT_KEYS.forEach(function (k) { if ((it.r.scores[k] || 0) >= 40) sm.byAny[k] = (sm.byAny[k] || 0) + 1; });
      if (!it.r.best) return;
      sm.eligible++; sm.byBest[it.r.best] = (sm.byBest[it.r.best] || 0) + 1; if (it.r.combo) sm.combo++;
      sm.hist[Math.min(4, Math.floor(it.r.top / 20))]++;
    });
    return sm;
  }

  /* Hồ sơ ẩn danh gửi LLM: không họ tên, SĐT, giới tính, nhóm tuổi, địa chỉ (PII theo Guideline) */
  function promptProfile(c, r) {
    var p = [];
    p.push('Loại khách: ' + (c.biz ? 'hộ kinh doanh/tổ chức' : 'cá nhân'));
    if (c.rank && c.rank !== 'NA') p.push('Hạng thành viên: ' + c.rank);
    p.push('Internet: ' + (c.net === 'active' ? 'đang dùng' : c.net === 'left' ? 'đã rời mạng' : 'chưa dùng') + (c.subs.length ? ' (gói ' + c.subs.slice(0, 2).join(', ') + ')' : ''));
    p.push('FPT Play: ' + ({ active: 'đang dùng', left: 'đã ngưng', none: 'chưa dùng' })[c.play]);
    p.push('Camera: ' + ({ active: 'đang dùng', left: 'đã ngưng', none: 'chưa dùng' })[c.cam]);
    if (c.modem) p.push('Modem: ' + c.modem + (c.modemOld ? ' (đời cũ)' : ''));
    if (c.wifiReady) p.push('Hạ tầng Wi-Fi 7 (XGSPON): sẵn sàng');
    if (c.dropHigh) p.push('Mạng rớt phiên thường xuyên');
    if (c.sport) p.push('Quan tâm thể thao');
    if (c.planOut !== 'Không') p.push('Dự báo rời mạng: ' + c.planOut);
    if (r && r.best) p.push('Nghiệp vụ đề xuất: ' + PRODUCTS[r.best].name + (r.combo ? ' kèm ' + PRODUCTS[r.combo].name : ''));
    if (r && r.best) p.push('Lý do: ' + (r.why[r.best] || []).join('; '));
    return p.join('\n');
  }

  return {
    PRODUCTS: PRODUCTS, PRODUCT_KEYS: PRODUCT_KEYS, DEFAULT_PRICE: DEFAULT_PRICE, HEAD: HEAD,
    keyMap: keyMap, normalize: normalize, score: score, analyze: analyze, summary: summary, pickWave: pickWave,
    compliance: compliance, btcScore: btcScore, synth: synth, rng: rng, promptProfile: promptProfile
  };
});
