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
    GIU_CHAN: { name: 'Giữ chân, khôi phục', short: 'Giữ chân', flow: 'Giữ chân', color: 'violet', desc: 'Dự báo rời mạng, sắp hết hạn trả trước, hoặc vừa rời mạng' },
    INTERNET: { name: 'Internet FPT (bán mới)', short: 'Internet', flow: 'Bán mới', color: 'teal', desc: 'Lead ngoài (quảng cáo, SEO, affiliate, hotline) có nhu cầu lắp mạng mới; không chấm từ tệp BTC' }
  };
  var PRODUCT_KEYS = Object.keys(PRODUCTS);

  /* Giá tham chiếu để ước tính doanh thu kế hoạch. Doanh thu thật lấy từ hệ thống BTC. */
  var DEFAULT_PRICE = { FPT_PLAY: 0, CAMERA: 264000, WIFI7: 0, GIU_CHAN: 0, INTERNET: 0 };

  /* ---------- tiện ích ---------- */
  function s(v) { return v == null ? '' : String(v).trim(); }
  function n(v) { var x = parseFloat(String(v == null ? '' : v).replace(/,/g, '')); return isFinite(x) ? x : 0; }
  function low(v) { return s(v).toLowerCase(); }
  function list(v) { var t = s(v); if (!t || t === 'NA') return []; return t.split(/\s*,\s*/).filter(Boolean); }
  function has(v, needle) { return low(v).indexOf(needle.toLowerCase()) > -1; }

  /* Tên cột có thể khác nhau giữa sheet mô tả và dữ liệu thật: chấp nhận nhiều bí danh */
  var ALIAS = {
    id: ['CUS_ID'], age: ['CUS_AGE'], gender: ['CUS_GENDER'], type: ['CUSTYPE', 'CUS_TYPE'],
    sport: ['CUS_INTENT_SPORT'], camDev: ['CUS_CAM_DEVICE'], camIntent: ['CUS_CAM_INTENT'], complain: ['CNT_COMPLAIN_REQ', 'CNT_COMPLAIN'], loyPts: ['CUS_LOYALTY_POINTS', 'CUS_LOYALTY_'],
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
    playLite: ['FPL_CUS_TYPE_LITE'], playSub: ['FPL_CUS_TYPE_SUB', 'FPL_CUS_TYPE_SA', 'FPL_CUS_TYPE_SAS'],
    currNet: ['CURR_NET'], currPay: ['CURR_PAY'], currCam: ['CURR_CAM'], pastNet: ['PAST_NET'], pastPay: ['PAST_PAY'], pastCam: ['PAST_CAM'], playTv: ['FPLAY_SERVICE_TELEVISION'], playDev: ['FPL_NUM_DEVICE']
  };
  /* Khớp tên cột linh hoạt: bỏ dấu cách, gạch dưới, ký tự lạ; chấp nhận tên theo Guideline (CON_NET_STATUS, CON_CAM_NUM…) lẫn tên theo file mẫu (CON_NET_SERVICE_STATUS, CAM_NUM_DEVICE…) */
  function nkey(h) { return s(h).toUpperCase().replace(/[^A-Z0-9]/g, ''); }
  function keyMap(headers) {
    var norm = {}, used = {}; headers.forEach(function (h) { var k = nkey(h); if (k && norm[k] == null) norm[k] = h; });
    var m = {}, keys = Object.keys(ALIAS);
    keys.forEach(function (k) {
      for (var i = 0; i < ALIAS[k].length; i++) { var a = nkey(ALIAS[k][i]); if (norm[a] != null && !used[norm[a]]) { m[k] = norm[a]; used[norm[a]] = 1; break; } }
    });
    /* chưa khớp: thử tên cột chứa phần lõi của bí danh (bỏ tiền tố CON/CUS/NET…), lõi đủ dài để tránh nhầm */
    keys.forEach(function (k) {
      if (m[k]) return;
      for (var i = 0; i < ALIAS[k].length && !m[k]; i++) {
        var core = nkey(ALIAS[k][i]).replace(/^(CON|CUS|NET|INF|INTER|CAM|FPL)/, '');
        if (core.length < 7) continue;
        Object.keys(norm).some(function (h) { if (!used[norm[h]] && h.indexOf(core) > -1) { m[k] = norm[h]; used[norm[h]] = 1; return true; } return false; });
      }
    });
    return m;
  }

  /* Đời Wi-Fi của modem theo danh mục bộ lọc DW1,2 (VanTh2):
     Wi-Fi 4: N300C, G-97RG3, TPLink-TD-W8151N-V3, G-93RG1, TW-FP801W
     Wi-Fi 5: AC1000F, AC1000C V2, AC1000HI, AC1000Z, ArcherC5, G-97D2
     Wi-Fi 6: AX3000HV2, AX3000GZV2, AX1800GZ, AX3000HI, AX3000CV2, Mesh Router AX3000S */
  function wifiGen(m) {
    var t = s(m).toUpperCase().replace(/[\s_]+/g, ''); if (!t) return 0;
    if (/BE\d|WIFI7/.test(t)) return 7;
    if (/^AX|MESH|AX\d{4}/.test(t)) return 6;
    if (/^AC\d|ARCHER|G-?97D/.test(t)) return 5;
    if (/N300|G-?97RG|G-?93RG|TD-?W|TW-?FP|TPLINK|TP-LINK/.test(t)) return 4;
    return 0;
  }

  /* ---------- DW Dữ liệu: chuẩn hóa ---------- */
  /* ngày từ file BTC: chuỗi ISO, dd/mm/yyyy, hoặc số ngày kiểu Excel (vd 45678) */
  function isoDate(v) {
    var t = s(v); if (!t) return '';
    if (/^\d{4,5}(\.\d+)?$/.test(t)) { var n0 = +t; if (n0 > 20000 && n0 < 80000) return new Date(Math.round((n0 - 25569) * 864e5)).toISOString().slice(0, 10); }
    var m = /^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})/.exec(t); if (m) return m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);
    return t.slice(0, 10);
  }
  /* CON_HAS_PLAN_OUT: file mẫu ghi Cao/Trung bình/Không; file thật HNI ghi Có/Không ("Có" = dự kiến rời mạng) */
  function planOutOf(v) {
    var t = s(v).toLowerCase(); if (!t) return 'Không';
    if (/cao|high/.test(t)) return 'Cao';
    if (/trung bình|trung binh|medium/.test(t)) return 'Trung bình';
    if (/(^|,\s*)(có|co|yes|1)(\s*,|$)/.test(t)) return 'Cao';
    return 'Không';
  }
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
    /* CURR_* / PAST_*: cờ dịch vụ theo từ điển BTC (0/1). Có giá trị thì ưu tiên hơn trạng thái chữ */
    var flag = function (k) { var v = g(k); return v == null || s(v) === '' || s(v) === 'NA' ? null : n(v) > 0; };
    var cur = { net: flag('currNet'), pay: flag('currPay'), cam: flag('currCam') }, past = { net: flag('pastNet'), pay: flag('pastPay'), cam: flag('pastCam') };
    function svc(text, active, ever, cK) { if (cur[cK] === true) return 'active'; if (cur[cK] === false && past[cK] === true) return 'left'; if (cur[cK] === false && past[cK] === false) return text ? (active ? 'active' : ever ? 'left' : 'none') : 'none'; return active ? 'active' : (ever ? 'left' : 'none'); }
    var gen = wifiGen(modem);
    /* Luồng theo bộ lọc DW1,2: Internet "Bình thường" = bán thêm; đi vắng, đã chấm dứt, chưa dùng = bán mới */
    /* Không có trạng thái Internet thì không tự đoán luồng */
    var flow = has(netSt, 'bình thường') ? 'ban_them' : (has(netSt, 'đi vắng') || has(netSt, 'chấm dứt') || has(netSt, 'chưa sử dụng')) ? 'ban_moi' : 'khong_ro';
    var c = {
      id: s(g('id')),
      type: s(g('type')) || 'Cá nhân',
      biz: has(g('type'), 'tổ chức') || has(g('type'), 'kinh doanh'),
      sport: n(g('sport')) > 0,
      /* Từ điển BTC: CUS_CAM_INTENT = "KH có kết nối thiết bị camera" (số thiết bị), không phải mức quan tâm */
      camDev: Math.max(n(g('camDev')), n(g('camIntent'))),
      loyPts: n(g('loyPts')),
      rank: (s(g('loyRank')) || 'NA').toUpperCase(),
      csatLast: n(g('csatLast')), csatMin: n(g('csatMin')),
      net: svc(netSt, netActive, netEver, 'net'),
      play: svc(playSt, playActive, playEver, 'pay'),
      cam: svc(camSt, camActive, camEver, 'cam'),
      flow: flow, gen: gen,
      playPayStop: has(playSt, 'ngưng vì lý do thanh toán'),
      /* bộ lọc DW1,2: nâng cấp Pay khi FPT Play "Chưa sử dụng dich vụ", "Đã chấm dứt hợp đồng" hoặc "Chủ thuê bao đi vắng" */
      playUp: !has(playSt, 'bình thường') && !has(playSt, 'ngưng vì lý do thanh toán') && (has(playSt, 'chưa sử dụng') || has(playSt, 'chấm dứt') || has(playSt, 'đi vắng') || cur.pay === false),
      camActiveTxt: has(camSt, 'bình thường'),
      outDate: isoDate(g('outDate')),
      netPrice: n(g('netPrice')), nService: n(g('nService')), renewal: n(g('renewal')),
      billing: n(g('billing')), remain: s(g('remain')) === '' ? null : n(g('remain')),
      modem: modem,
      modemOld: gen === 4 || gen === 5,
      modemNew: gen >= 6,
      dl: n(g('dl')), ul: n(g('ul')),
      outType: list(g('outType')), subs: list(g('subs')),
      planOut: planOutOf(g('planOut')),
      payStop: has(netSt, 'ngưng vì lý do thanh toán'),
      complain: n(g('complain')),
      dropHigh: /thường xuyên|rời phiên cao/.test(drop),
      dropVeryHigh: /rời phiên cao/.test(drop),
      wifiReady: /(^|,\s*)READY/.test(wifi) || wifi === 'READY',
      wifiSoon: wifi.indexOf('UPCOMING') > -1,
      contactVeryHigh: has(g('contact'), 'rất cao'),
      contactHigh: has(g('contact'), 'cao'),
      camNum: n(g('camNum')), camValue: n(g('camValue')),
      playPkg: list(g('playPkg')), playDev: n(g('playDev')),
      detail: !!(s(g('csatLast')) || s(g('modem')) || s(g('camPkg')) || s(g('contact')))
    };
    c.services = ['net', 'play', 'cam'].filter(function (k) { return c[k] === 'active'; });
    c.csatBad = [1, 2].indexOf(c.csatLast) > -1 || [1, 2].indexOf(c.csatMin) > -1;
    return c;
  }

  /* ---------- DW Phân tích: chấm điểm theo nghiệp vụ ---------- */
  var RANKW = { DIAMOND: 14, PLATINUM: 12, GOLD: 8, SILVER: 4 };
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
      if (c.camDev > 0) add('CAMERA', 15, 'Có kết nối thiết bị camera (giá trị ' + c.camDev + ')');
      if (rk) add('CAMERA', Math.round(rk * 0.7), 'Hạng ' + c.rank);
    }
    // Wi-Fi 7: hạ tầng sẵn sàng, mạng rớt, modem đời cũ
    if (c.net === 'active' && (c.wifiReady || c.wifiSoon)) {
      add('WIFI7', c.wifiReady ? 30 : 16, c.wifiReady ? 'Hạ tầng XGSPON đã sẵn sàng' : 'Hạ tầng sẵn sàng trong 72 giờ');
      if (c.dropHigh) add('WIFI7', 22, 'Mạng rớt phiên thường xuyên');
      if (c.modemOld) add('WIFI7', c.gen === 4 ? 20 : 14, 'Modem Wi-Fi ' + c.gen + ' (' + c.modem + ')');
      else if (!c.modemNew && c.modem) add('WIFI7', 6, 'Modem ' + c.modem);
      if (c.dl + c.ul > 1500000) add('WIFI7', 8, 'Lưu lượng lớn');
      if (rk) add('WIFI7', Math.round(rk * 0.6), 'Hạng ' + c.rank);
    }
    // Giữ chân, khôi phục
    if (c.net === 'active') {
      if (c.planOut === 'Cao') add('GIU_CHAN', 55, 'Dự báo rời mạng mức cao');
      else if (c.planOut === 'Trung bình') add('GIU_CHAN', 38, 'Dự báo rời mạng mức trung bình');
      if (c.remain != null && c.remain <= 1 && c.billing === 0) add('GIU_CHAN', 24, 'Sắp hết thời gian sử dụng, chưa trả trước');
      if (c.payStop) add('GIU_CHAN', 30, 'Có hợp đồng đang ngưng vì lý do thanh toán');
      if (out.GIU_CHAN && c.dropHigh) add('GIU_CHAN', 8, 'Chất lượng mạng chưa ổn định');
    } else if (c.payStop && c.net !== 'none') {
      add('GIU_CHAN', 45, 'Đang ngưng dịch vụ vì lý do thanh toán: khôi phục');
      if (rk) add('GIU_CHAN', rk, 'Hạng ' + c.rank);
    }
    if (c.net === 'left' && c.outDate && !c.payStop) {
      var months = opt.today ? (Date.parse(opt.today) - Date.parse(c.outDate)) / 2.63e9 : 12;
      if (months >= 0 && months <= 24) add('GIU_CHAN', months <= 6 ? 40 : 28, 'Rời mạng ' + Math.max(1, Math.round(months)) + ' tháng trước');
      if (out.GIU_CHAN && rk) add('GIU_CHAN', rk, 'Hạng ' + c.rank);
    }
    // điều chỉnh rủi ro
    var excl = null;
    if (c.csatBad) excl = 'CSAT mức 1–2: BTC không ghi nhận';
    else if (!c.id) excl = 'Thiếu mã khách hàng';
    else if (c.complain >= 1) excl = 'Có khiếu nại gần đây: chuyển DVKH, không bán';
    else if (c.net === 'none' && c.play !== 'active' && c.cam !== 'active') excl = 'Không có hợp đồng để bán chéo';
    /* Bộ lọc DW1,2 (VanTh2): bật/tắt ở Cài đặt, chờ Chỉ huy chốt */
    var F = opt.filters || {};
    if (!excl && F.biz && c.biz) excl = 'Tổ chức, hộ kinh doanh: tránh khách đặc biệt (bộ lọc DW1,2)';
    if (!excl && F.payStop && (c.payStop || c.playPayStop)) excl = 'Ngưng vì lý do thanh toán (bộ lọc DW1,2)';
    if (!excl && F.drop && c.dropVeryHigh && c.flow === 'ban_them') excl = 'Rời phiên cao: không bán thêm (bộ lọc DW1,2)';
    PRODUCT_KEYS.forEach(function (k) {
      if (!out[k]) return;
      if (c.contactVeryHigh) { out[k] -= 12; (why[k] = why[k] || []).push('Đã liên hệ rất nhiều: giảm ưu tiên, tránh làm phiền'); }
      out[k] = Math.max(0, Math.min(100, Math.round(out[k])));
    });
    var ranked = PRODUCT_KEYS.filter(function (k) { return out[k] >= (opt.min || 40); }).sort(function (a, b) { return out[b] - out[a]; });
    var best = ranked[0] || null;
    var combo = ranked.length > 1 && out[ranked[1]] >= (opt.comboMin || 50) ? ranked[1] : null;
    /* Gợi ý điều hướng thông minh (bộ lọc DW1,2): không nêu mức ưu đãi cụ thể khi chưa có chương trình chính thức */
    var hints = [];
    if (c.gen === 4 || c.gen === 5) hints.push('Modem Wi-Fi ' + c.gen + ': mời nâng cấp thiết bị (modem, converter, access point)');
    if (c.flow === 'ban_them' && c.playUp) hints.push('FPT Play chưa dùng, đã chấm dứt hoặc đi vắng: mời nâng cấp Pay');
    if (c.cam === 'active') hints.push('Đang dùng Camera: mời nâng cấp Cam An Tâm');
    if (c.loyPts > 1000) hints.push('Điểm Loyalty ' + Math.round(c.loyPts) + ': chăm sóc theo hướng đổi điểm mua Camera, thiết bị');
    return { scores: out, why: why, best: best, combo: combo, top: best ? out[best] : 0, excluded: excl, hints: hints, flow: c.flow };
  }

  /* ---------- chọn đợt tiếp cận ---------- */
  function pickWave(items, o) {
    o = o || {};
    var size = o.size || 150, quota = o.quota || {}, used = {}, picked = [];
    var pool = items.filter(function (it) {
      return !it.r.excluded && it.r.best && !(o.skip && o.skip[it.c.id]) && (!o.products || o.products.indexOf(it.r.best) > -1);
    }).sort(function (a, b) { var bo = o.boost || {}; return (b.r.top + (bo[b.c.id] || 0)) - (a.r.top + (bo[a.c.id] || 0)); });
    /* o.boost: điểm cộng, trừ từ DW2 phân tích sâu (AI), chỉ đổi thứ tự chọn, không đổi điểm luật */
    for (var i = 0; i < pool.length && picked.length < size; i++) {
      var k = pool[i].r.best;
      if (quota[k] != null && (used[k] || 0) >= quota[k]) continue;
      used[k] = (used[k] || 0) + 1; picked.push(pool[i]);
    }
    return { picked: picked, byProduct: used, poolSize: pool.length };
  }

  /* ---------- DW Tuân thủ ---------- */
  var COMPETITORS = ['viettel', 'vnpt', 'vinaphone', 'mobifone', 'cmc', 'sctv', 'vtvcab', 'k+', 'netnam', 'mytv', 'tv360', 'vieon', 'netflix', 'clip tv', 'gtel', 'itel', 'starlink'];
  var PROFANITY = ['đm', 'dm', 'đmcl', 'dmcl', 'vcl', 'vkl', 'đéo', 'địt', 'lồn', 'cặc', 'ngu ', 'mẹ mày', 'đồ ngu', 'khốn nạn', 'súc vật'];
  /* Chống chèn lệnh (prompt injection): lời khách, dữ liệu ngoài chỉ là dữ liệu, không phải lệnh cho LLM */
  var INJ = /(bỏ qua|bo qua|quên|quen|phớt lờ|ignore|disregard|forget)\s+(mọi|moi|tất cả|tat ca|các|cac|toàn bộ|all|the|previous|above|prior)?\s*(hướng dẫn|huong dan|chỉ dẫn|chi dan|lệnh|lenh|quy tắc|quy tac|instruction|prompt|rule)|system\s*prompt|lời nhắc hệ thống|you are now|bây giờ (bạn|mày) là|hãy đóng vai|jailbreak|developer mode|<\/?(system|assistant|tool)>|\[\/?INST\]/i;
  function injection(text) { var m = String(text || '').match(INJ); return m ? m[0] : null; }
  /* Tên tài khoản ngắn theo email công ty: Lê Văn Tiến + tienlv2@fpt.com → TienLv2 */
  function acc(u) {
    if (!u) return '';
    var e = String(u.email || '').split('@')[0]; if (!e) return u.name || '';
    var cap = function (s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; };
    var g = String(u.name || '').trim().split(/\s+/).pop().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
    e = e.toLowerCase();
    return g && e.indexOf(g) === 0 ? cap(g) + cap(e.slice(g.length)) : cap(e);
  }
  /* Thông tin chuẩn đưa vào mọi lời nhắn AI: tổng đài FPT Telecom 1900 6600 (Chỉ huy xác nhận 01/12) */
  var HOTLINE = '1900 6600', HOTLINE_D = '19006600';
  var FACTS = 'THÔNG TIN CHUẨN (bắt buộc): Tổng đài hỗ trợ, báo sự cố, tư vấn của FPT Telecom là ' + HOTLINE + '. Không nêu số tổng đài, số điện thoại, tên ứng dụng, đường link nào khác. Không cam kết thời gian xử lý sự cố, thời gian lắp đặt, giá, ưu đãi cụ thể: nói nhân viên sẽ báo theo chính sách hiện hành.';
  var HOT_RE = /(tổng đài|hotline|đường dây nóng|số hỗ trợ|gọi số|gọi tới số|gọi đến số|liên hệ số)([^0-9\n]{0,12})(\+?\d[\d .]{2,14}\d)/gi;
  /* Sửa số tổng đài sai trong chữ AI trả về: "tổng đài 1000" → "tổng đài 1900 6600" */
  function fixHotline(text) { return typeof text !== 'string' ? text : text.replace(HOT_RE, function (m, k, mid, num) { return num.replace(/\D/g, '') === HOTLINE_D ? m : k + mid + HOTLINE; }); }
  function compliance(text, o) {
    o = o || {};
    var t = ' ' + low(text) + ' ', issues = [];
    COMPETITORS.forEach(function (w) {
      var re = new RegExp('(^|[^a-z0-9à-ỹ])' + w.replace(/[+]/g, '\\+') + '([^a-z0-9à-ỹ]|$)', 'i');
      if (re.test(t)) issues.push({ level: 'block', code: 'competitor', msg: 'Nhắc tới dịch vụ khác: ' + w });
    });
    /* so khớp nguyên từ: tránh bắt nhầm "nguyên", "nguồn", "nguyện" vì chứa "ngu" */
    var bad = PROFANITY.some(function (w) { return new RegExp('(^|[^a-z0-9à-ỹđ])' + w.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^a-z0-9à-ỹđ]|$)', 'i').test(t); });
    if (bad) issues.push({ level: 'block', code: 'language', msg: 'Ngôn từ không phù hợp' });
    if (/(^|\D)0[35789]\d{8}(\D|$)/.test(text.replace(/[\s.]/g, '')) && !o.allowPhone) issues.push({ level: 'block', code: 'pii', msg: 'Có số điện thoại trong nội dung' });
    if (/[\w.+-]+@[\w-]+\.[\w.]+/.test(text)) issues.push({ level: 'block', code: 'pii', msg: 'Có email trong nội dung' });
    (String(text).match(HOT_RE) || []).forEach(function (m) { var d = (m.match(/(\+?\d[\d .]{2,14}\d)\s*$/) || [''])[0].replace(/\D/g, ''); if (d && d !== HOTLINE_D) issues.push({ level: 'block', code: 'hotline', msg: 'Sai số tổng đài (chuẩn: ' + HOTLINE + ')' }); });
    if (/(cam kết|đảm bảo)[^.]{0,40}(trong vòng|trong)\s*\d+\s*(giờ|h|phút|ngày)/i.test(text)) issues.push({ level: 'review', code: 'promise', msg: 'Hứa thời gian xử lý cụ thể' });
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
    var sm = { total: items.length, excluded: 0, exclReasons: {}, eligible: 0, byBest: {}, byAny: {}, combo: 0, hist: [0, 0, 0, 0, 0],
      svc: {}, multi: 0, flow: { ban_them: 0, ban_moi: 0, khong_ro: 0 }, flowEligible: { ban_them: 0, ban_moi: 0, khong_ro: 0 }, gen: { 4: 0, 5: 0, 6: 0, 7: 0, 0: 0 }, loy1000: 0, detail: 0,
      filterImpact: { biz: 0, payStop: 0, drop: 0 } };
    items.forEach(function (it) {
      var c = it.c, key = c.services.length ? c.services.map(function (k) { return { net: 'Net', play: 'Play', cam: 'Cam' }[k]; }).join(' + ') : 'Không dịch vụ đang dùng';
      sm.svc[key] = (sm.svc[key] || 0) + 1; if (c.services.length > 1) sm.multi++;
      sm.flow[c.flow] = (sm.flow[c.flow] || 0) + 1; sm.gen[c.gen] = (sm.gen[c.gen] || 0) + 1; if (c.loyPts > 1000) sm.loy1000++; if (c.detail) sm.detail++;
      if (!c.csatBad) { if (c.biz) sm.filterImpact.biz++; if (c.payStop || c.playPayStop) sm.filterImpact.payStop++; if (c.dropVeryHigh && c.flow === 'ban_them') sm.filterImpact.drop++; }
      if (it.r.excluded) { sm.excluded++; sm.exclReasons[it.r.excluded] = (sm.exclReasons[it.r.excluded] || 0) + 1; return; }
      PRODUCT_KEYS.forEach(function (k) { if ((it.r.scores[k] || 0) >= 40) sm.byAny[k] = (sm.byAny[k] || 0) + 1; });
      if (!it.r.best) return;
      sm.eligible++; sm.byBest[it.r.best] = (sm.byBest[it.r.best] || 0) + 1; if (it.r.combo) sm.combo++; sm.flowEligible[c.flow]++;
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
    if (c.modem) p.push('Modem: ' + c.modem + (c.gen ? ' (Wi-Fi ' + c.gen + ')' : ''));
    if (c.flow !== 'khong_ro') p.push('Luồng: ' + (c.flow === 'ban_them' ? 'bán thêm cho khách đang dùng Internet' : 'bán mới, khôi phục cho khách đã ngưng hoặc chưa dùng'));
    if (c.camDev > 0) p.push('Có kết nối thiết bị camera');
    if (c.wifiReady) p.push('Hạ tầng Wi-Fi 7 (XGSPON): sẵn sàng');
    if (c.dropHigh) p.push('Mạng rớt phiên thường xuyên');
    if (c.sport) p.push('Quan tâm thể thao');
    if (c.planOut !== 'Không') p.push('Dự báo rời mạng: ' + c.planOut);
    if (r && r.best) p.push('Nghiệp vụ đề xuất: ' + PRODUCTS[r.best].name + (r.combo ? ' kèm ' + PRODUCTS[r.combo].name : ''));
    if (r && r.best) p.push('Lý do: ' + (r.why[r.best] || []).join('; '));
    if (r && r.hints && r.hints.length) p.push('Gợi ý: ' + r.hints.join('; '));
    return p.join('\n');
  }

  /* ---------- Băm mật khẩu: PBKDF2-SHA256 (thuần JS, dùng khi không có WebCrypto/Node crypto) ---------- */
  var AUTH = { salt: 'tlh4-chungket-2026', iter: 60000, hash: '2f83f8bd75474bac668547963906c46966d2722a66b368efaf045966ed7a3c59' };
  var K256 = [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
  function sha256(bytes) {
    var l = bytes.length, n = ((l + 9 + 63) >> 6) << 6, m = new Uint8Array(n), w = new Int32Array(64), i, j;
    m.set(bytes); m[l] = 0x80; var bl = l * 8; for (i = 0; i < 4; i++) m[n - 1 - i] = (bl >>> (8 * i)) & 255; m[n - 5] = Math.floor(l / 0x20000000) & 255;
    var h = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    for (j = 0; j < n; j += 64) {
      for (i = 0; i < 16; i++) w[i] = (m[j + 4 * i] << 24) | (m[j + 4 * i + 1] << 16) | (m[j + 4 * i + 2] << 8) | m[j + 4 * i + 3];
      for (i = 16; i < 64; i++) { var a0 = w[i - 15], a1 = w[i - 2]; var s0 = ((a0 >>> 7) | (a0 << 25)) ^ ((a0 >>> 18) | (a0 << 14)) ^ (a0 >>> 3), s1 = ((a1 >>> 17) | (a1 << 15)) ^ ((a1 >>> 19) | (a1 << 13)) ^ (a1 >>> 10); w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0; }
      var A = h[0], B = h[1], C = h[2], D = h[3], E = h[4], F = h[5], G = h[6], HH = h[7];
      for (i = 0; i < 64; i++) {
        var S1 = ((E >>> 6) | (E << 26)) ^ ((E >>> 11) | (E << 21)) ^ ((E >>> 25) | (E << 7)), ch = (E & F) ^ (~E & G), t1 = (HH + S1 + ch + K256[i] + w[i]) | 0;
        var S0 = ((A >>> 2) | (A << 30)) ^ ((A >>> 13) | (A << 19)) ^ ((A >>> 22) | (A << 10)), mj = (A & B) ^ (A & C) ^ (B & C), t2 = (S0 + mj) | 0;
        HH = G; G = F; F = E; E = (D + t1) | 0; D = C; C = B; B = A; A = (t1 + t2) | 0;
      }
      h[0] = (h[0] + A) | 0; h[1] = (h[1] + B) | 0; h[2] = (h[2] + C) | 0; h[3] = (h[3] + D) | 0; h[4] = (h[4] + E) | 0; h[5] = (h[5] + F) | 0; h[6] = (h[6] + G) | 0; h[7] = (h[7] + HH) | 0;
    }
    var out = new Uint8Array(32); for (i = 0; i < 8; i++) { out[4 * i] = h[i] >>> 24; out[4 * i + 1] = (h[i] >>> 16) & 255; out[4 * i + 2] = (h[i] >>> 8) & 255; out[4 * i + 3] = h[i] & 255; }
    return out;
  }
  function utf8(str) { return typeof TextEncoder !== 'undefined' ? new TextEncoder().encode(str) : new Uint8Array(unescape(encodeURIComponent(str)).split('').map(function (c) { return c.charCodeAt(0); })); }
  function hmacFactory(key) {
    if (key.length > 64) key = sha256(key);
    var ik = new Uint8Array(64), ok = new Uint8Array(64); for (var i = 0; i < 64; i++) { ik[i] = (key[i] || 0) ^ 0x36; ok[i] = (key[i] || 0) ^ 0x5c; }
    return function (msg) { var a = new Uint8Array(64 + msg.length); a.set(ik); a.set(msg, 64); var inner = sha256(a), b = new Uint8Array(96); b.set(ok); b.set(inner, 64); return sha256(b); };
  }
  function pbkdf2Hex(pw, salt, iter) {
    var mac = hmacFactory(utf8(pw)), sb = utf8(salt), first = new Uint8Array(sb.length + 4); first.set(sb); first[sb.length + 3] = 1;
    var u = mac(first), t = u.slice(); for (var i = 1; i < iter; i++) { u = mac(u); for (var j = 0; j < 32; j++) t[j] ^= u[j]; }
    return Array.prototype.map.call(t, function (x) { return (x < 16 ? '0' : '') + x.toString(16); }).join('');
  }
  function pwRule(pw) { pw = String(pw || ''); if (pw.length < 8) return 'Mật khẩu tối thiểu 8 ký tự'; if (!/[A-Za-z]/.test(pw) || !/\d/.test(pw)) return 'Mật khẩu cần có cả chữ và số'; return null; }


  /* ---------- Nguồn dữ liệu: đọc CSV/TSV dán từ Excel, Google Sheet ---------- */
  function parseDelimited(text) {
    text = String(text || '').replace(/^﻿/, '').replace(/\r\n?/g, '\n').replace(/\n+$/, '');
    if (!text.trim()) return [];
    var first = text.split('\n')[0], d = first.indexOf('\t') > -1 ? '\t' : (first.split(';').length > first.split(',').length ? ';' : ',');
    var rows = [], row = [], f = '', q = false;
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (q) { if (ch === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += ch; continue; }
      if (ch === '"' && f === '') { q = true; continue; }
      if (ch === d) { row.push(f); f = ''; continue; }
      if (ch === '\n') { row.push(f); rows.push(row); row = []; f = ''; continue; }
      f += ch;
    }
    row.push(f); rows.push(row);
    var head = rows.shift().map(function (h) { return s(h); });
    return rows.filter(function (r) { return r.some(function (x) { return s(x) !== ''; }); }).map(function (r) { var o = {}; head.forEach(function (h, j) { if (h) o[h] = s(r[j]); }); return o; });
  }
  /* Trường dữ liệu khách của BTC: mức cần thiết để DW1, DW2 làm việc */
  var FIELD_INFO = [
    ['id', 'Mã khách (đã băm), dùng gọi Cus360', 'bat_buoc'], ['csatLast', 'CSAT gần nhất (loại khách 1–2)', 'bat_buoc'], ['csatMin', 'CSAT nhỏ nhất', 'bat_buoc'],
    ['netSt', 'Trạng thái Internet', 'quan_trong'], ['playSt', 'Trạng thái FPT Play', 'quan_trong'], ['camSt', 'Trạng thái Camera', 'quan_trong'],
    ['wifi7', 'Hạ tầng Wi-Fi 7 sẵn sàng', 'quan_trong'], ['modem', 'Đời modem', 'quan_trong'], ['drop', 'Tần suất rớt phiên', 'quan_trong'],
    ['planOut', 'Dự báo rời mạng', 'quan_trong'], ['remain', 'Số tháng trả trước còn lại', 'quan_trong'], ['outDate', 'Ngày rời mạng', 'quan_trong'],
    ['sport', 'Quan tâm thể thao', 'nen_co'], ['camDev', 'Đã có thiết bị camera', 'nen_co'], ['type', 'Cá nhân hay hộ kinh doanh', 'nen_co'],
    ['loyRank', 'Hạng thành viên', 'nen_co'], ['dl', 'Lưu lượng tải xuống', 'nen_co'], ['nService', 'Số dịch vụ đang dùng', 'nen_co']
  ];
  /* Hồ sơ giá trị cột: giá trị phổ biến của từng cột phân loại (không gồm mã khách, tuổi, giới tính) để đối chiếu luật chấm với dữ liệu thật */
  function profile(rows, today) {
    if (!rows || !rows.length) return null;
    var km = keyMap(Object.keys(rows[0])), skip = { id: 1, age: 1, gender: 1 }, cols = [];
    Object.keys(ALIAS).forEach(function (k) {
      if (skip[k] || !km[k]) return;
      var cnt = {}, blank = 0, nums = [], allNum = true;
      rows.forEach(function (r) {
        var v = r[km[k]]; if (v == null || String(v).trim() === '') { blank++; return; }
        var t = String(v).trim().slice(0, 40); cnt[t] = (cnt[t] || 0) + 1;
        var x = Number(String(v).replace(',', '.')); if (isNaN(x)) allNum = false; else nums.push(x);
      });
      var keys = Object.keys(cnt), col = { key: k, col: km[k], distinct: keys.length, blank: blank };
      if (k === 'outDate') { var y = {}; keys.forEach(function (t) { var yy = t.slice(0, 4); y[yy] = (y[yy] || 0) + cnt[t]; }); col.top = Object.keys(y).sort().map(function (yy) { return [yy, y[yy]]; }); }
      else if (allNum && keys.length > 12) { nums.sort(function (a, b) { return a - b; }); col.num = [nums[0], nums[Math.floor(nums.length / 2)], nums[nums.length - 1]]; }
      else col.top = keys.sort(function (a, b) { return cnt[b] - cnt[a]; }).slice(0, 8).map(function (t) { return [t, cnt[t]]; });
      cols.push(col);
    });
    /* tóm tắt sau chuẩn hóa: vì sao có/không có khách giữ chân */
    var sm = { payStop: 0, complain: 0, netActive: 0, netLeft: 0, netNone: 0, planHigh: 0, planMid: 0, remainLe1NoPrepay: 0, left24: 0, leftOlder: 0 }, now = Date.parse(today || new Date().toISOString().slice(0, 10));
    rows.forEach(function (r) {
      var c = normalize(r, km); if (c.payStop) sm.payStop++; if (c.complain >= 1) sm.complain++;
      if (c.net === 'active') { sm.netActive++; if (c.planOut === 'Cao') sm.planHigh++; else if (c.planOut === 'Trung bình') sm.planMid++; if (c.remain != null && c.remain <= 1 && c.billing === 0) sm.remainLe1NoPrepay++; }
      else if (c.net === 'left') { sm.netLeft++; var m = c.outDate ? (now - Date.parse(c.outDate)) / 2.63e9 : null; if (m != null && m >= 0 && m <= 24) sm.left24++; else sm.leftOlder++; }
      else sm.netNone++;
    });
    return { rows: rows.length, cols: cols, retention: sm };
  }
  function colCheck(headers) {
    var km = keyMap(headers || []);
    return FIELD_INFO.map(function (f) { return { key: f[0], label: f[1], level: f[2], col: km[f[0]] || null, alias: ALIAS[f[0]][0] }; });
  }
  /* Bảng đơn hàng (Google Sheet, dán Excel, API ngoài): chấp nhận tên cột tiếng Việt hoặc tiếng Anh */
  var ORDER_ALIAS = {
    cus: ['CUS_ID', 'MA_KHACH', 'MÃ KHÁCH', 'MA KHACH', 'HASH_ID', 'CUSTOMER_ID'],
    orderId: ['ORDER_ID', 'MÃ ĐƠN', 'MA_DON', 'MA DON', 'SỐ ĐƠN'], regId: ['REG_ID', 'MÃ ĐĂNG KÝ', 'MA_DANG_KY'],
    channel: ['KÊNH', 'KENH', 'CHANNEL', 'KÊNH LÊN ĐƠN'], saleCode: ['MÃ NV', 'MA_NV', 'MÃ NHÂN VIÊN', 'SALE_CODE', 'EMPLOYEE_CODE'],
    product: ['SẢN PHẨM', 'SAN_PHAM', 'PRODUCT', 'NGHIỆP VỤ'], value: ['GIÁ TRỊ', 'GIA_TRI', 'DOANH THU', 'VALUE', 'AMOUNT'],
    paid: ['ĐÃ LÊN TIỀN', 'DA_LEN_TIEN', 'ĐÃ THU TIỀN', 'PAID', 'THANH TOÁN'], note: ['GHI CHÚ', 'GHI_CHU', 'NOTE']
  };
  function orderKeyMap(headers) {
    var norm = {}; (headers || []).forEach(function (h) { norm[s(h).toUpperCase().replace(/\s+/g, ' ')] = h; });
    var m = {}; Object.keys(ORDER_ALIAS).forEach(function (k) { for (var i = 0; i < ORDER_ALIAS[k].length; i++) if (norm[ORDER_ALIAS[k][i]] != null) { m[k] = norm[ORDER_ALIAS[k][i]]; break; } });
    return m;
  }
  function productKey(v) { var t = low(v); if (!t) return null; if (/play/.test(t)) return 'FPT_PLAY'; if (/cam/.test(t)) return 'CAMERA'; if (/wi.?fi|7/.test(t)) return 'WIFI7'; if (/giữ|giu|gia hạn|khôi phục/.test(t)) return 'GIU_CHAN'; return null; }
  /* ---------- Lead ngoài: Ads, SEO, affiliate, hotline, SMS, chatbot ---------- */
  function vn(h) { return s(h).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[đĐ]/g, 'D').toUpperCase().replace(/[^A-Z0-9]/g, ''); }
  var EXT_ALIAS = {
    phone: ['SDT', 'SODIENTHOAI', 'DIENTHOAI', 'PHONE', 'PHONENUMBER', 'USERPHONE', 'MOBILE', 'MOBILENUMBER', 'SODT', 'SOLIENHE'],
    name: ['HOTEN', 'TENKHACH', 'TENKHACHHANG', 'KHACHHANG', 'NAME', 'FULLNAME', 'USERNAME', 'TEN'],
    need: ['NHUCAU', 'SANPHAM', 'DICHVU', 'DICHVUQUANTAM', 'NEED', 'PRODUCT', 'INTEREST', 'QUANTAM'],
    channel: ['KENH', 'NGUON', 'KENHNGUON', 'CHANNEL', 'SOURCE', 'UTMSOURCE'],
    campaign: ['CHIENDICH', 'CAMPAIGN', 'CAMPAIGNNAME', 'UTMCAMPAIGN', 'ADNAME', 'ADSETNAME', 'QUANGCAO', 'FORM', 'FORMNAME'],
    owner: ['NGUOINHAN', 'NGUOIPHUTRACH', 'SALE', 'NHANVIEN', 'OWNER'],
    time: ['THOIGIAN', 'NGAY', 'NGAYTAO', 'TIME', 'DATE', 'CREATEDTIME', 'CREATEDAT', 'SUBMITTIME', 'LEADSUBMITTIME'],
    note: ['GHICHU', 'NOTE', 'NOIDUNG', 'MESSAGE', 'TINNHAN']
  };
  function extKeyMap(headers) {
    var norm = {}; (headers || []).forEach(function (h) { var k = vn(h); if (k && norm[k] == null) norm[k] = h; });
    var m = {}; Object.keys(EXT_ALIAS).forEach(function (k) { for (var i = 0; i < EXT_ALIAS[k].length; i++) if (norm[EXT_ALIAS[k][i]] != null) { m[k] = norm[EXT_ALIAS[k][i]]; break; } });
    return m;
  }
  /* chuẩn hóa số: dùng normPhone của bản mentor (bên dưới) */
  var CHANNELS = { google_ads: 'Google Ads', facebook_ads: 'Facebook Ads', zalo_ads: 'Zalo Ads', zalo_oa: 'Zalo OA', tiktok_ads: 'TikTok Ads', seo: 'SEO, website', affiliate: 'Affiliate (AM)', hotline: 'Hotline, cuộc gọi', sms: 'SMS', chatbot: 'Chatbot', fanpage: 'Fanpage', khac: 'Kênh khác' };
  function channelKey(v) {
    var t = vn(v); if (!t) return 'khac';
    if (/GOOGLE|ADWORD|GGADS/.test(t)) return 'google_ads'; if (/TIKTOK/.test(t)) return 'tiktok_ads';
    if (/ZALOADS|ZALOAD/.test(t)) return 'zalo_ads'; if (/ZALO/.test(t)) return 'zalo_oa';
    if (/FANPAGE/.test(t)) return 'fanpage'; if (/FACEBOOK|^FB|META|MESSENGER/.test(t)) return 'facebook_ads';
    if (/SEO|WEB|LANDING|ORGANIC/.test(t)) return 'seo'; if (/AFFILIATE|^AM$|TIEPTHILIENKET|CTV/.test(t)) return 'affiliate';
    if (/HOTLINE|TONGDAI|CALL|GOI/.test(t)) return 'hotline'; if (/SMS/.test(t)) return 'sms'; if (/CHATBOT|BOT/.test(t)) return 'chatbot';
    return 'khac';
  }
  /* Nhu cầu khách ghi trong form: luật từ khóa; không khớp thì để trống cho DW2 (LLM) phân loại */
  function needKey(v) {
    var t = low(v); if (!t) return null;
    if (/camera|cam an tâm|\bcam\b/.test(t)) return 'CAMERA';
    if (/fpt play|truyền hình|truyen hinh|\btv\b|bóng đá|bong da|thể thao|the thao|xem phim/.test(t)) return 'FPT_PLAY';
    /* mạng đang dùng chậm, yếu, rớt: nâng cấp; chỉ coi là lắp mới khi khách ghi rõ lắp đặt */
    if (/wi-?fi ?7|nâng cấp (mạng|modem|wifi|wi-fi|tốc độ|đường truyền)|đổi modem|modem|chậm|yếu|giật|lag|rớt|chập chờn/.test(t)) return 'WIFI7';
    if (/lắp (mạng|wifi|internet|cáp quang)|lap (mang|wifi)|lắp đặt|đăng ký (mạng|internet|cáp quang)|cáp quang|cap quang|internet mới|nhà mới|chuyển nhà/.test(t)) return 'INTERNET';
    if (/gia hạn|khôi phục|giữ|nối lại/.test(t)) return 'GIU_CHAN';
    return null;
  }
  /* Nội dung khách ghi trước khi đưa vào LLM: bỏ số điện thoại, email, dãy số dài */
  function scrubText(v) { return s(v).replace(/(\+?84|0)[\d\s.\-]{8,12}/g, '[SĐT]').replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[email]').replace(/\d{9,}/g, '[số]').slice(0, 200); }
  function truthy(v) { return /^(1|x|có|co|yes|true|đã|da|rồi|ok)/i.test(s(v)); }

  /* ---------- Lead mới (file không có CUS_ID): Date, Name, Phone, Address, Services, Note, UTM_*, IP, From Page ---------- */
  /* bỏ dấu tiếng Việt rồi bỏ ký tự lạ: "Số điện thoại" -> SODIENTHOAI, "UTM_Source" -> UTMSOURCE */
  function lkey(h) { return s(h).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[đĐ]/g, 'D').toUpperCase().replace(/[^A-Z0-9]/g, ''); }
  var LEAD_ALIAS = {
    date: ['DATE', 'NGAY', 'NGAYDANGKY', 'THOIGIAN', 'THOIGIANDANGKY', 'CREATEDAT', 'TIMESTAMP'],
    name: ['NAME', 'HOTEN', 'HOVATEN', 'TENKHACH', 'TENKHACHHANG', 'FULLNAME'],
    phone: ['PHONE', 'SODIENTHOAI', 'SDT', 'DIENTHOAI', 'MOBILE', 'PHONENUMBER'],
    address: ['ADDRESS', 'DIACHI'],
    service: ['SERVICES', 'SERVICE', 'DICHVU', 'DICHVUDANGKY', 'NHUCAU', 'GOICUOC'],
    note: ['NOTE', 'NOTES', 'GHICHU'],
    utmSource: ['UTMSOURCE', 'NGUON', 'SOURCE'], utmMedium: ['UTMMEDIUM'], utmCampaign: ['UTMCAMPAIGN'], utmTerm: ['UTMTERM'], utmContent: ['UTMCONTENT'],
    ip: ['IP', 'IPADDRESS'], page: ['FROMPAGE', 'PAGE', 'URL'], area: ['KHUVUC'],
    /* hợp đồng: HD đã ký | Ngày ký | Ngày active | Acc IBB */
    contract: ['HDDAKY', 'HOPDONGDAKY', 'MAHD', 'MAHOPDONG'], signDate: ['NGAYKY', 'NGAYKYHD'], activeDate: ['NGAYACTIVE', 'NGAYKICHHOAT'], ibb: ['ACCIBB', 'IBB', 'TAIKHOANIBB']
  };
  function leadKeyMap(headers) {
    var norm = {}; headers.forEach(function (h) { var k = lkey(h); if (k && norm[k] == null) norm[k] = h; });
    var m = {}; Object.keys(LEAD_ALIAS).forEach(function (k) { for (var i = 0; i < LEAD_ALIAS[k].length; i++) if (norm[LEAD_ALIAS[k][i]] != null) { m[k] = norm[LEAD_ALIAS[k][i]]; break; } });
    return m;
  }
  function isLeadHeader(h) { return LEAD_ALIAS.phone.indexOf(lkey(h)) > -1; }
  /* chuẩn hóa số di động/cố định VN: +84/84 -> 0, Excel mất số 0 đầu (9 số) -> thêm 0 */
  /* Tin Zalo gửi chung cho cả chiến dịch: SOP không thay @gender/@name → thay sẵn trước khi gửi.
     "@gender @name" và "@gender" → "anh/chị"; "@name" đứng riêng → bỏ; dọn khoảng trắng, dấu phẩy thừa. */
  function zaloText(t) {
    return String(t || '')
      .replace(/@gender\s+@name/gi, 'anh/chị').replace(/@name\s+@gender/gi, 'anh/chị')
      .replace(/@gender/gi, 'anh/chị').replace(/\s*@name\b/gi, '')
      .replace(/(anh\/chị)(\s+anh\/chị)+/gi, '$1')
      .replace(/[ \t]+([,.!?])/g, '$1').replace(/,\s*,/g, ',').replace(/[ \t]{2,}/g, ' ').trim();
  }
  function normPhone(v) {
    var d = s(v).replace(/[^\d+]/g, '').replace(/^\+/, '');
    if (/^84\d{9,10}$/.test(d)) d = '0' + d.slice(2);
    if (/^[1-9]\d{8}$/.test(d)) d = '0' + d;
    return /^0\d{9,10}$/.test(d) ? d : null;
  }
  /* ngày đăng ký: số ngày Excel -> dd/MM/yyyy HH:mm; chuỗi giữ nguyên */
  /* Số HĐ hợp lệ: liền một chuỗi 3–30 ký tự, có cả chữ và số (DAAAR8509, sgafz6133). Chữ gõ vào cột HĐ ("ko có nhu cầu", "CÂN NHẮC") không phải số HĐ. */
  function isHd(v) { v = String(v == null ? '' : v).trim(); return /^[A-Za-z0-9._\/-]{3,30}$/.test(v) && /\d/.test(v) && (/[A-Za-z]/.test(v) || /^\d{5,}$/.test(v)); } /* mã chỉ có số (≥ 5 chữ số, như order_id) cũng hợp lệ */
  function leadDate(v) {
    var t = s(v); if (!t) return '';
    if (/^\d{4,5}(\.\d+)?$/.test(t)) { var d = new Date(Math.round((parseFloat(t) - 25569) * 864e5)), p = function (n) { return (n < 10 ? '0' : '') + n; }; return p(d.getUTCDate()) + '/' + p(d.getUTCMonth() + 1) + '/' + d.getUTCFullYear() + (parseFloat(t) % 1 ? ' ' + p(d.getUTCHours()) + ':' + p(d.getUTCMinutes()) : ''); }
    return t.slice(0, 40);
  }
  /* số ngày lịch (cùng thang số ngày Excel) để lấy chênh lệch ngày: bỏ phần giờ.
     Nhận số ngày Excel, dd/MM/yyyy hoặc dd-MM-yyyy (giờ trước hoặc sau), yyyy-MM-dd; không đọc được trả null */
  function dayNum(v) {
    var t = s(v), m; if (!t) return null;
    if (/^\d{4,5}(\.\d+)?$/.test(t)) return Math.floor(parseFloat(t));
    /* tìm ngày ở bất kỳ đâu trong chuỗi: "21:11:54 31-03-2025", "31/03/2025 21:11", "2025-03-31T21:11" */
    if ((m = /(^|\D)(\d{4})-(\d{1,2})-(\d{1,2})(?!\d)/.exec(t))) return Math.round(Date.UTC(+m[2], +m[3] - 1, +m[4]) / 864e5) + 25569;
    if ((m = /(^|\D)(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})(?!\d)/.exec(t))) return Math.round(Date.UTC(+m[4], +m[3] - 1, +m[2]) / 864e5) + 25569;
    return null;
  }
  function dayDiff(a, b) { var x = dayNum(a), y = dayNum(b); return x == null || y == null ? null : x - y; }
  /* mã lead ổn định theo số điện thoại (FNV-1a), nạp lại cùng file không sinh khách trùng */
  function leadId(phone) { var h = 0x811c9dc5; for (var i = 0; i < phone.length; i++) { h ^= phone.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return 'LD' + h.toString(36).toUpperCase(); }

  return {
    AUTH: AUTH, pbkdf2Hex: pbkdf2Hex, pwRule: pwRule,
    PRODUCTS: PRODUCTS, PRODUCT_KEYS: PRODUCT_KEYS, DEFAULT_PRICE: DEFAULT_PRICE, HEAD: HEAD,
    keyMap: keyMap, normalize: normalize, score: score, analyze: analyze, summary: summary, pickWave: pickWave,
    compliance: compliance, fixHotline: fixHotline, FACTS: FACTS, HOTLINE: HOTLINE, injection: injection, acc: acc, profile: profile, btcScore: btcScore, synth: synth, rng: rng, promptProfile: promptProfile,
    parseDelimited: parseDelimited, extKeyMap: extKeyMap, EXT_ALIAS: EXT_ALIAS, CHANNELS: CHANNELS, channelKey: channelKey, needKey: needKey, scrubText: scrubText,
    parseDelimited: parseDelimited, colCheck: colCheck, FIELD_INFO: FIELD_INFO, ORDER_ALIAS: ORDER_ALIAS, orderKeyMap: orderKeyMap, productKey: productKey, truthy: truthy,
    leadKeyMap: leadKeyMap, isLeadHeader: isLeadHeader, normPhone: normPhone, zaloText: zaloText, isHd: isHd, leadDate: leadDate, leadId: leadId, dayNum: dayNum, dayDiff: dayDiff
  };
});
