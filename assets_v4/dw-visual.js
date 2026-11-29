/*
 * Thăng Long Hub v4 · hình minh họa dùng chung cho app (index_4.html) và slide.
 *  DWVisual.bot(id, size)      AI Agent Digital Worker (nhận diện chặng 2)
 *  DWVisual.deptMap(opt)       sơ đồ 5 phòng ban quanh lõi Thăng Long Hub (SVG)
 *  DWVisual.org(opt)           sơ đồ tổ chức (HTML)
 * opt: { base: 'assets_v4/', roster: [...] (tùy chọn), dark: true|false }
 */
(function (root) {
  'use strict';
  var AG = {
    DW1: ['#3B82F6', '#93C5FD', 'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3', 'Dữ liệu số'],
    DW2: ['#16A34A', '#4ADE80', 'M2 20h.01M7 20v-4M12 20v-8M17 20V8M22 20V4', 'Phân tích số'],
    DW3: ['#EA580C', '#FDBA74', 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z', 'Nội dung số'],
    DW4: ['#DB2777', '#F9A8D4', 'M3 11l15-6v14L3 13zM7 13v5a2 2 0 0 0 4 0v-4', 'Tiếp cận số'],
    DW5: ['#E11D48', '#FDA4AF', 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z', 'Tư vấn số'],
    DW6: ['#CA8A04', '#FDE047', 'M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20M16.2 7.8l-2.1 6.3-6.3 2.1 2.1-6.3z', 'Điều phối số'],
    DW7: ['#7C3AED', '#C4B5FD', 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z', 'Kiểm soát số'],
    DW8: ['#0891B2', '#67E8F9', 'M3 3v18h18M7 16v-4M12 16V8M17 16v-6', 'Thư ký số']
  };
  var ROSTER = [
    { id: 'u1', name: 'Lê Văn Tiến', role: 'lead', title: 'Chỉ huy · toàn quyền hệ thống, chịu trách nhiệm cuối', photo: 'tienlv2', email: 'tienlv2@fpt.com' },
    { id: 'u2', name: 'Nguyễn Thị Quyên', role: 'sale', title: 'Phụ trách Phòng Kinh doanh · ca sáng', photo: 'quyennt79', email: 'quyennt79@fpt.com' },
    { id: 'u3', name: 'Phạm Tuấn Lộc', role: 'tech', title: 'Phụ trách Phòng Kỹ thuật · vận hành localhost, tư vấn Wi-Fi 7, Camera', photo: 'locpt9', email: 'locpt9@fpt.com', extra: ['config', 'audit'] },
    { id: 'u4', name: 'Đinh Hữu Cường', role: 'sale', title: 'Sale chốt đơn · ca chiều', photo: 'cuongdh14', email: 'cuongdh14@fpt.com' },
    { id: 'u5', name: 'Nguyễn Thị Thu Hằng', role: 'sale', title: 'Sale chốt đơn · ca chiều', photo: 'hangntt22', email: 'hangntt22@fpt.com' },
    { id: 'u6', name: 'Lê Thị Thúy', role: 'cs', title: 'DVKH: giữ chân, duyệt nội dung', photo: 'thuylt17', email: 'thuylt17@fpt.com' },
    { id: 'u7', name: 'Cao Văn Thắng', role: 'sale', title: 'Sale chốt đơn · ca sáng · cùng vận hành localhost', photo: 'thangcv', email: 'thangcv@vienthongtin.com', extra: ['config', 'audit'] },
    { id: 'u8', name: 'Trần Hồng Vân', role: 'ops', title: 'Vận hành dữ liệu, tạo đợt', photo: 'vanth2', email: 'vanth2@fpt.com' }
  ];
  /* 5 phòng ban, khớp 5 tầng kiến trúc và sơ đồ tổ chức */
  var DEPTS = [
    { key: 'data', name: 'Phòng Dữ liệu & Phân tích', short: 'Dữ liệu & Phân tích', tier: 'Tầng 1–2', dws: ['DW1', 'DW2'], role: 'ops', prop: 'server', job: 'Làm sạch 20.000+ khách, chấm điểm 4 nghiệp vụ, chọn đợt' },
    { key: 'mkt', name: 'Phòng Marketing số', short: 'Marketing số', tier: 'Tầng 3', dws: ['DW3', 'DW4'], role: 'cs', prop: 'phone', job: 'Soạn tin theo phân khúc, gửi Zalo, đăng Fanpage' },
    { key: 'sale', name: 'Phòng Kinh doanh', short: 'Kinh doanh', tier: 'Tầng 4', dws: ['DW5', 'DW6'], role: 'sale', prop: 'chart', job: 'Kịch bản từng khách, giao khách, gọi chốt, lên đơn SOP/AM' },
    { key: 'tech', name: 'Phòng Kỹ thuật', short: 'Kỹ thuật (kiêm tư vấn)', tier: 'Tầng 4 · tư vấn, lắp đặt', dws: [], role: 'tech', prop: 'tools', job: 'Vận hành máy chủ localhost; tư vấn kỹ thuật khách Wi-Fi 7, Camera (DW6 giao); nhận lịch lắp sau chốt' },
    { key: 'ctrl', name: 'Phòng Kiểm soát & Báo cáo', short: 'Kiểm soát & Báo cáo', tier: 'Tầng 5', dws: ['DW7', 'DW8'], role: 'lead', prop: 'shield', job: 'Chặn vi phạm, trần credit, bảng điểm, log minh chứng' }
  ];
  var N = 0;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function bot(id, sz, x, y) {
    var g = AG[id] || AG.DW8, k = 'dvb' + (++N), pos = x != null ? ' x="' + x + '" y="' + y + '"' : '';
    return '<svg class="bot"' + pos + ' width="' + sz + '" height="' + sz + '" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="' + k + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + g[1] + '"/><stop offset="1" stop-color="' + g[0] + '"/></linearGradient></defs><line x1="32" y1="6" x2="32" y2="13" stroke="' + g[0] + '" stroke-width="3" stroke-linecap="round"/><circle class="bot-ant" cx="32" cy="6" r="4" fill="' + g[1] + '"/><rect x="5" y="25" width="6" height="12" rx="3" fill="' + g[0] + '"/><rect x="53" y="25" width="6" height="12" rx="3" fill="' + g[0] + '"/><rect x="10" y="13" width="44" height="36" rx="13" fill="url(#' + k + ')"/><rect x="16" y="21" width="32" height="17" rx="8.5" fill="#0B1530"/><circle class="bot-eye" cx="25" cy="29.5" r="3.6" fill="#7DF9FF"/><circle class="bot-eye" cx="39" cy="29.5" r="3.6" fill="#7DF9FF"/><rect x="26" y="42" width="12" height="3" rx="1.5" fill="#fff" opacity=".85"/><circle cx="50" cy="50" r="11" fill="#0B1530" stroke="' + g[1] + '" stroke-width="2"/><g transform="translate(43 43) scale(.58)" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="' + g[2] + '"/></g></svg>';
  }
  function people(roster, role) { return roster.filter(function (u) { return u.role === role; }); }

  /* nhân sự (áo cam FPT) trong SVG */
  function person(u, x, y, s, base) {
    var k = 'dvc' + (++N), r = 17 * s;
    return '<g class="dv-person"><path d="M' + (x - 24 * s) + ' ' + (y + 46 * s) + ' q0 -22 ' + 24 * s + ' -24 q' + 24 * s + ' 2 ' + 24 * s + ' 24 z" fill="#F37021"/><path d="M' + (x - 6 * s) + ' ' + (y + 22 * s) + ' l6 ' + 7 * s + ' l6 -' + 7 * s + '" fill="none" stroke="#fff" stroke-width="' + 2 * s + '"/>' +
      '<clipPath id="' + k + '"><circle cx="' + x + '" cy="' + (y + 4 * s) + '" r="' + r + '"/></clipPath><circle cx="' + x + '" cy="' + (y + 4 * s) + '" r="' + (r + 2.5) + '" fill="#fff"/>' +
      (u && u.photo ? '<image href="' + base + 'team/' + esc(u.photo) + '.jpg" x="' + (x - r) + '" y="' + (y + 4 * s - r) + '" width="' + 2 * r + '" height="' + 2 * r + '" clip-path="url(#' + k + ')" preserveAspectRatio="xMidYMid slice"/>' : '<circle cx="' + x + '" cy="' + (y + 4 * s) + '" r="' + r + '" fill="#F37021"/>') +
      '<title>' + esc(u ? u.name : '') + '</title></g>';
  }
  /* đạo cụ trên bàn mỗi phòng */
  function prop(kind, x, y) {
    var c = '#3B82F6';
    if (kind === 'server') return '<g transform="translate(' + x + ' ' + y + ')"><rect x="0" y="-62" width="34" height="62" rx="5" fill="#1E3A8A"/><rect x="4" y="-56" width="26" height="10" rx="2" fill="#60A5FA"/><rect x="4" y="-42" width="26" height="10" rx="2" fill="#60A5FA"/><rect x="4" y="-28" width="26" height="10" rx="2" fill="#60A5FA"/><circle cx="26" cy="-51" r="2" fill="#4ADE80"/><circle cx="26" cy="-37" r="2" fill="#4ADE80"/><circle cx="26" cy="-23" r="2" fill="#FDE047"/><rect x="40" y="-48" width="40" height="30" rx="4" fill="#fff" stroke="#93C5FD" stroke-width="2"/><path d="M46 -24v-6M53 -24v-11M60 -24v-8M67 -24v-15M74 -24v-10" stroke="#16A34A" stroke-width="4" stroke-linecap="round"/></g>';
    if (kind === 'phone') return '<g transform="translate(' + x + ' ' + y + ')"><rect x="0" y="-66" width="34" height="62" rx="7" fill="#0B1530"/><rect x="3" y="-60" width="28" height="48" rx="3" fill="#fff"/><rect x="6" y="-56" width="18" height="7" rx="3" fill="#DB2777"/><rect x="10" y="-45" width="18" height="7" rx="3" fill="#93C5FD"/><rect x="6" y="-34" width="16" height="7" rx="3" fill="#FDBA74"/><path d="M44 -40l22 -10v28l-22 -8z" fill="#DB2777"/><rect x="38" y="-42" width="8" height="14" rx="2" fill="#F9A8D4"/><path d="M70 -46q6 9 0 18M76 -50q9 13 0 26" fill="none" stroke="#F9A8D4" stroke-width="2.5" stroke-linecap="round"/></g>';
    if (kind === 'chart') return '<g transform="translate(' + x + ' ' + y + ')"><rect x="0" y="-60" width="70" height="44" rx="5" fill="#fff" stroke="#93C5FD" stroke-width="2"/><path d="M8 -26l14 -10 12 6 16 -16 12 -2" fill="none" stroke="#E11D48" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M58 -50l6 0 0 6" fill="none" stroke="#E11D48" stroke-width="3"/><rect x="28" y="-16" width="14" height="10" fill="#93C5FD"/><circle cx="84" cy="-30" r="12" fill="#FDE047"/><text x="84" y="-25" font-size="14" text-anchor="middle" font-weight="800" fill="#854D0E">$</text></g>';
    if (kind === 'tools') return '<g transform="translate(' + x + ' ' + y + ')"><rect x="0" y="-36" width="56" height="30" rx="5" fill="#1E3A8A"/><rect x="6" y="-30" width="44" height="8" rx="2" fill="#60A5FA"/><circle cx="12" cy="-14" r="2.5" fill="#4ADE80"/><circle cx="22" cy="-14" r="2.5" fill="#4ADE80"/><path d="M14 -36l-6 -18M42 -36l6 -18" stroke="#93C5FD" stroke-width="3" stroke-linecap="round"/><path d="M66 -50a10 10 0 0 0 12 13l10 10 6 -6 -10 -10a10 10 0 0 0 -13 -12l6 6 -3 6 -6 -1z" fill="#F59E0B"/></g>';
    return '<g transform="translate(' + x + ' ' + y + ')"><rect x="0" y="-60" width="66" height="44" rx="5" fill="#fff" stroke="#C4B5FD" stroke-width="2"/><path d="M33 -55l14 5v9c0 9 -14 15 -14 15s-14 -6 -14 -15v-9z" fill="#7C3AED"/><path d="M27 -40l5 5 9 -9" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><rect x="74" y="-50" width="8" height="34" rx="2" fill="#67E8F9"/><rect x="86" y="-38" width="8" height="22" rx="2" fill="#0891B2"/></g>';
  }
  /* bệ tròn 3D */
  function platform(x, y, rx, ry, dark) {
    return '<ellipse cx="' + x + '" cy="' + (y + 16) + '" rx="' + rx + '" ry="' + ry + '" fill="url(#dvSide)"/><rect x="' + (x - rx) + '" y="' + y + '" width="' + 2 * rx + '" height="16" fill="url(#dvSide)"/>' +
      '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="url(#dvTop)" stroke="' + (dark ? 'rgba(147,197,253,.7)' : '#fff') + '" stroke-width="2"/>' +
      '<ellipse cx="' + x + '" cy="' + y + '" rx="' + (rx - 14) + '" ry="' + (ry - 6) + '" fill="none" stroke="rgba(59,130,246,.35)" stroke-width="1.5" stroke-dasharray="4 6"/>';
  }
  function deptMap(opt) {
    opt = opt || {}; var base = opt.base || 'assets_v4/', roster = opt.roster || ROSTER, dark = opt.dark !== false;
    var W = 1200, H = 760, cx = 600, cy = 400;
    var POS = { data: [600, 150], mkt: [215, 300], sale: [985, 300], ctrl: [330, 640], tech: [870, 640] }, pos = DEPTS.map(function (d) { return POS[d.key]; });
    var txt = dark ? '#E7EDF6' : '#14243D';
    var out = '<svg class="dvmap" viewBox="0 96 ' + W + ' ' + (H - 40) + '" role="img" aria-label="Sơ đồ 5 phòng ban Digital Worker quanh lõi Thăng Long Hub" font-family="Be Vietnam Pro, system-ui, sans-serif">' +
      '<defs><linearGradient id="dvTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F4F8FF"/><stop offset="1" stop-color="#C9DAFF"/></linearGradient><linearGradient id="dvSide" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6D8FE8"/><stop offset="1" stop-color="#2F4FC9"/></linearGradient>' +
      '<radialGradient id="dvGlow"><stop offset="0" stop-color="#22D3EE" stop-opacity=".55"/><stop offset="1" stop-color="#22D3EE" stop-opacity="0"/></radialGradient><linearGradient id="dvCyl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#60A5FA"/><stop offset=".5" stop-color="#E0F2FE"/><stop offset="1" stop-color="#3B82F6"/></linearGradient>' +
      '<linearGradient id="dvLine" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#22D3EE"/><stop offset="1" stop-color="#7C3AED"/></linearGradient></defs>' +
      '<ellipse cx="' + cx + '" cy="' + (cy + 30) + '" rx="520" ry="260" fill="none" stroke="rgba(96,165,250,.25)" stroke-width="2" stroke-dasharray="2 10"/>';
    // đường nối
    pos.forEach(function (p, i) {
      out += '<path class="dv-flow" d="M' + cx + ' ' + (cy + 10) + ' Q ' + ((cx + p[0]) / 2) + ' ' + ((cy + p[1]) / 2 + (i % 2 ? -30 : 30)) + ' ' + p[0] + ' ' + (p[1] + 40) + '" fill="none" stroke="url(#dvLine)" stroke-width="3" stroke-dasharray="8 8" opacity=".85"/>';
    });
    out += '<path class="dv-flow" d="M' + (POS.sale[0] + 20) + ' ' + (POS.sale[1] + 118) + ' C 1010 470 960 540 ' + (POS.tech[0] + 60) + ' ' + (POS.tech[1] - 28) + '" fill="none" stroke="#FDE047" stroke-width="3" stroke-dasharray="4 7"/>';
    // lõi Thăng Long Hub
    out += '<circle cx="' + cx + '" cy="' + cy + '" r="150" fill="url(#dvGlow)"/>' + platform(cx, cy + 40, 150, 50, dark) +
      '<g><ellipse cx="' + cx + '" cy="' + (cy + 18) + '" rx="46" ry="14" fill="#3B82F6"/><rect x="' + (cx - 46) + '" y="' + (cy - 46) + '" width="92" height="64" fill="url(#dvCyl)"/><ellipse cx="' + cx + '" cy="' + (cy - 24) + '" rx="46" ry="14" fill="none" stroke="#3B82F6" stroke-width="2"/><ellipse cx="' + cx + '" cy="' + (cy - 2) + '" rx="46" ry="14" fill="none" stroke="#3B82F6" stroke-width="2"/><ellipse cx="' + cx + '" cy="' + (cy - 46) + '" rx="46" ry="14" fill="#BFDBFE" stroke="#fff" stroke-width="2"/></g>' +
      '<rect x="' + (cx - 128) + '" y="' + (cy - 40) + '" width="54" height="40" rx="6" fill="rgba(255,255,255,.92)" stroke="#93C5FD"/><path d="M' + (cx - 120) + ' ' + (cy - 8) + 'v-10M' + (cx - 110) + ' ' + (cy - 8) + 'v-18M' + (cx - 100) + ' ' + (cy - 8) + 'v-13M' + (cx - 90) + ' ' + (cy - 8) + 'v-24" stroke="#2563EB" stroke-width="5" stroke-linecap="round"/>' +
      '<rect x="' + (cx + 74) + '" y="' + (cy - 40) + '" width="54" height="40" rx="6" fill="rgba(255,255,255,.92)" stroke="#93C5FD"/><circle cx="' + (cx + 101) + '" cy="' + (cy - 20) + '" r="13" fill="#93C5FD"/><path d="M' + (cx + 101) + ' ' + (cy - 20) + 'v-13a13 13 0 0 1 12 8z" fill="#2563EB"/>' +
      '<rect x="' + (cx - 150) + '" y="' + (cy + 74) + '" width="300" height="46" rx="23" fill="#0B2747" stroke="#22D3EE" stroke-width="2"/><text x="' + cx + '" y="' + (cy + 94) + '" text-anchor="middle" font-size="15" font-weight="800" fill="#fff">THĂNG LONG HUB</text><text x="' + cx + '" y="' + (cy + 112) + '" text-anchor="middle" font-size="12" fill="#93C5FD">Dữ liệu BTC · LLM nội bộ · log minh chứng</text>';
    // 5 phòng
    DEPTS.forEach(function (d, i) {
      var p = pos[i], x = p[0], y = p[1], ppl = people(roster, d.role), lead = roster.filter(function (u) { return u.role === 'lead'; })[0];
      if (d.role === 'lead' && !ppl.length && lead) ppl = [lead];
      out += '<g class="dv-room" data-room="' + d.key + '">' + platform(x, y + 40, 150, 46, dark);
      var n = Math.min(4, ppl.length), sc = n > 2 ? 0.82 : 1.02, gap = n > 2 ? 38 : 50;
      out += prop(d.prop, d.dws.length ? x + 40 : x + 14, y + 54);
      d.dws.forEach(function (id, j) { out += bot(id, 64, x - 134 + j * 54, y - 6 - (j % 2) * 10); });
      var px0 = d.dws.length ? x - 8 : x - 84;
      ppl.slice(0, 4).forEach(function (u, j) { out += person(u, px0 + j * gap, y + 14 + (n > 2 && j % 2 ? 8 : 0), sc, base); });
      // nhãn: tên phòng, DW, họ tên đầy đủ (tự xuống dòng)
      var names = ppl.map(function (u) { return u.name; }), lines = [], cur = '';
      names.forEach(function (nm) { var t = cur ? cur + ', ' + nm : nm; if (t.length > 36 && cur) { lines.push(cur); cur = nm; } else cur = t; }); if (cur) lines.push(cur);
      var ph = 46 + 15 * lines.length, ly = y + 70;
      out += '<rect x="' + (x - 140) + '" y="' + ly + '" width="280" height="' + ph + '" rx="18" fill="#0B2747" stroke="' + (d.dws[0] ? AG[d.dws[0]][0] : '#F59E0B') + '" stroke-width="2"/>' +
        '<text x="' + x + '" y="' + (ly + 20) + '" text-anchor="middle" font-size="14.5" font-weight="800" fill="#fff">' + esc(d.short) + '</text>' +
        '<text x="' + x + '" y="' + (ly + 37) + '" text-anchor="middle" font-size="11.5" font-weight="700" fill="#FDE68A">' + esc(d.dws.length ? d.dws.map(function (id) { return id + ' ' + AG[id][3]; }).join(' · ') : 'Vận hành localhost · tư vấn Wi-Fi 7, Camera') + '</text>' +
        lines.map(function (l, k) { return '<text x="' + x + '" y="' + (ly + 54 + 15 * k) + '" text-anchor="middle" font-size="11.5" fill="#93C5FD">' + esc(l) + '</text>'; }).join('') + '</g>';
    });
    out += '<text x="' + (POS.sale[0] + 18) + '" y="' + (POS.sale[1] + 222) + '" font-size="13" font-weight="800" fill="#FDE047">Khách Wi-Fi 7, Camera</text><text x="' + (POS.sale[0] + 18) + '" y="' + (POS.sale[1] + 239) + '" font-size="13" font-weight="800" fill="#FDE047">→ tư vấn kỹ thuật, lịch lắp</text>';
    return out + '</svg>';
  }
  /* sơ đồ tổ chức */
  function org(opt) {
    opt = opt || {}; var base = opt.base || 'assets_v4/', roster = opt.roster || ROSTER;
    var lead = roster.filter(function (u) { return u.role === 'lead'; })[0];
    var img = function (u, sz) { return u && u.photo ? '<img src="' + base + 'team/' + esc(u.photo) + '.jpg" alt="" width="' + sz + '" height="' + sz + '" loading="lazy">' : '<span class="oc-ini" style="width:' + sz + 'px;height:' + sz + 'px">' + esc((u ? u.name : '?').split(' ').slice(-1)[0].charAt(0)) + '</span>'; };
    var html = '<div class="oc"><div class="oc-top"><div class="oc-card oc-lead">' + img(lead, 64) + '<div><b>' + esc(lead ? lead.name : 'Chỉ huy') + '</b><span>Chỉ huy đội · chịu trách nhiệm cuối</span><em>Toàn quyền hệ thống · duyệt đợt, trần credit, công tắc dừng</em></div></div></div><div class="oc-row">';
    DEPTS.forEach(function (d) {
      var ppl = roster.filter(function (u) { return u.role === d.role; }); if (d.role === 'lead') ppl = lead ? [lead] : [];
      html += '<div class="oc-col"><div class="oc-card oc-dept" style="--dc:' + (d.dws[0] ? AG[d.dws[0]][0] : '#F59E0B') + '"><div class="oc-h"><b>' + esc(d.name) + '</b><span>' + esc(d.tier) + '</span></div>' +
        '<div class="oc-ppl">' + ppl.map(function (u, j) { return '<div class="oc-p' + (j ? ' oc-m' : '') + '">' + img(u, j ? 28 : 38) + '<div><b>' + esc(u.name) + '</b><span>' + (j ? 'Thành viên' : 'Phụ trách') + (u.extra && u.extra.indexOf('config') > -1 ? ' · vận hành hệ thống' : '') + '</span></div></div>'; }).join('') + '</div>' +
        (d.dws.length ? '<div class="oc-dw">' + d.dws.map(function (id) { return '<span style="--dc:' + AG[id][0] + '">' + bot(id, 24) + id + ' ' + AG[id][3] + '</span>'; }).join('') + '</div>' : '<div class="oc-dw"><span style="--dc:#CA8A04">' + bot('DW6', 24) + 'Nhận khách Wi-Fi 7, Camera từ DW6</span></div>') +
        '<p>' + esc(d.job) + '</p></div></div>';
    });
    return html + '</div></div>';
  }
  var CSS = '.dvmap{width:100%;height:auto;display:block}.dvmap .bot{overflow:visible}.dv-flow{animation:dvDash 1.6s linear infinite}@keyframes dvDash{to{stroke-dashoffset:-32}}.dv-room{transition:transform .2s}' +
    '.oc{--ocb:rgba(255,255,255,.06);--ocl:rgba(147,197,253,.45);--oct:#E7EDF6;--ocm:#9FB3CC;color:var(--oct)}.oc.light{--ocb:#fff;--ocl:#B9CBE8;--oct:#14243D;--ocm:#5B6576}' +
    '.oc-top{display:flex;justify-content:center;position:relative;padding-bottom:26px}.oc-top::after{content:"";position:absolute;left:50%;bottom:0;height:26px;border-left:2px solid var(--ocl)}' +
    '.oc-card{background:var(--ocb);border:1px solid var(--ocl);border-radius:14px;padding:12px 14px}.oc-card img,.oc-ini{border-radius:50%;object-fit:cover;border:2px solid #fff;flex:none;background:#F37021;display:inline-grid;place-items:center;color:#fff;font-weight:800}' +
    '.oc-lead{display:flex;gap:14px;align-items:center;border-color:#F37021;box-shadow:0 0 24px -8px #F37021;min-width:340px}.oc-lead b{display:block;font-size:17px}.oc-lead span{display:block;color:#FDBA74;font-weight:700;font-size:13px}.oc-lead em{display:block;font-style:normal;color:var(--ocm);font-size:12.5px}' +
    '.oc-row{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px;position:relative;padding-top:24px}.oc-row::before{content:"";position:absolute;top:0;left:10%;right:10%;border-top:2px solid var(--ocl)}' +
    '.oc-col{position:relative}.oc-col::before{content:"";position:absolute;left:50%;top:-24px;height:24px;border-left:2px solid var(--ocl)}' +
    '.oc-dept{border-top:3px solid var(--dc);height:100%;display:flex;flex-direction:column;gap:8px;box-shadow:0 10px 26px -18px var(--dc)}.oc-h b{display:block;font-size:14.5px}.oc-h span{font-size:11.5px;color:var(--ocm);font-weight:700;text-transform:uppercase;letter-spacing:.05em}' +
    '.oc-ppl{display:flex;flex-direction:column;gap:6px}.oc-p{display:flex;gap:8px;align-items:center}.oc-p b{display:block;font-size:13px;line-height:1.25}.oc-m b{font-size:12.5px}.oc-m span{font-size:11px}.oc-p span{font-size:11.5px;color:var(--ocm)}' +
    '.oc-dw{display:flex;flex-wrap:wrap;gap:6px}.oc-dw span{display:inline-flex;align-items:center;gap:4px;border:1px solid var(--dc);border-radius:8px;padding:2px 8px 2px 3px;font-size:11.5px;font-weight:700;box-shadow:0 0 12px -6px var(--dc)}' +
    '.oc-stack .st{display:flex}.oc-stack .st img+img,.oc-stack .st .oc-ini+.oc-ini{margin-left:-9px}.oc-dept p{margin:0;font-size:12px;color:var(--ocm);line-height:1.4}' +
    '@media (max-width:900px){.oc-row{grid-template-columns:minmax(0,1fr)}.oc-row::before,.oc-col::before{display:none}.oc-lead{min-width:0;width:100%}}';
  root.DWVisual = { bot: bot, deptMap: deptMap, org: org, DEPTS: DEPTS, AG: AG, ROSTER: ROSTER, CSS: CSS };
})(typeof window !== 'undefined' ? window : this);
