/* Hình minh họa cho slide chung kết: infographic câu 1 và sơ đồ quản trị câu 4.
   Vẽ bằng SVG thuần, dùng chung màu và AI Agent của dw-visual.js. */
(function (root) {
  'use strict';
  var V = root.DWVisual;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function bot(id, sz, x, y) { return V ? V.bot(id, sz, x, y) : ''; }
  function txt(x, y, s, o) {
    o = o || {}; var lines = String(s).split('\n');
    return '<text x="' + x + '" y="' + y + '" text-anchor="' + (o.a || 'middle') + '" font-size="' + (o.fs || 13) + '" font-weight="' + (o.fw || 600) + '" fill="' + (o.c || '#DCE6F5') + '"' + (o.ls ? ' letter-spacing="' + o.ls + '"' : '') + '>' +
      lines.map(function (l, i) { return '<tspan x="' + x + '" dy="' + (i ? (o.lh || 1.25) * (o.fs || 13) : 0) + '">' + esc(l) + '</tspan>'; }).join('') + '</text>';
  }
  function tag(x, y, w, h, s, c, o) {
    o = o || {};
    return '<g><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (o.r || 10) + '" fill="' + (o.bg || 'rgba(11,21,48,.92)') + '" stroke="' + c + '" stroke-width="1.4"/>' +
      (o.dot ? '<circle cx="' + (x + 14) + '" cy="' + (y + h / 2) + '" r="5" fill="' + o.dot + '"/>' : '') +
      txt(o.dot ? x + 26 : x + w / 2, y + h / 2 + (o.fs || 12.5) * 0.36 - (String(s).split('\n').length - 1) * (o.fs || 12.5) * 0.62, s, { a: o.dot ? 'start' : 'middle', fs: o.fs || 12.5, c: o.tc || '#fff', fw: o.fw || 700 }) + '</g>';
  }
  var DEFS = '<defs>' +
    '<linearGradient id="sv-fl" x1="0" x2="1"><stop offset="0" stop-color="#F97316"/><stop offset=".5" stop-color="#C084FC"/><stop offset="1" stop-color="#22D3EE"/></linearGradient>' +
    '<linearGradient id="sv-fl2" x1="0" x2="1"><stop offset="0" stop-color="#22D3EE"/><stop offset="1" stop-color="#4ADE80"/></linearGradient>' +
    '<radialGradient id="sv-halo"><stop offset="0" stop-color="#38BDF8" stop-opacity=".55"/><stop offset=".55" stop-color="#6366F1" stop-opacity=".18"/><stop offset="1" stop-color="#0B1026" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="sv-win" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1E3A8A" stop-opacity=".55"/><stop offset="1" stop-color="#0B1530" stop-opacity=".92"/></linearGradient>' +
    '<filter id="sv-glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
    '</defs>';
  var CSS = '.svf{stroke-dasharray:6 7;animation:svf 1.6s linear infinite}@keyframes svf{to{stroke-dashoffset:-26}}.svr{transform-origin:center;transform-box:fill-box;animation:svr 18s linear infinite}@keyframes svr{to{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){.svf,.svr{animation:none}}';
  function win(x, y, w, h, title, c) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="16" fill="url(#sv-win)" stroke="' + c + '" stroke-opacity=".7" stroke-width="1.6"/>' +
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="34" rx="16" fill="' + c + '" fill-opacity=".18"/>' +
      '<circle cx="' + (x + 18) + '" cy="' + (y + 17) + '" r="4" fill="#F87171"/><circle cx="' + (x + 32) + '" cy="' + (y + 17) + '" r="4" fill="#FBBF24"/><circle cx="' + (x + 46) + '" cy="' + (y + 17) + '" r="4" fill="#4ADE80"/>' +
      txt(x + 62, y + 22, title, { a: 'start', fs: 13.5, fw: 800, c: '#fff' });
  }

  /* ---------- Câu 1: vấn đề → Thăng Long Hub → phòng điều hành ---------- */
  function problem() {
    var W = 1180, H = 470, o = '<svg class="svv" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Vấn đề tuyến đầu, Thăng Long Hub ở trung tâm và phòng điều hành">' + DEFS + '<style>' + CSS + '</style>';
    // cửa sổ trái: vấn đề
    o += win(10, 20, 350, 330, 'Hôm nay: tuyến đầu tự xoay xở', '#F97316');
    for (var r = 0; r < 6; r++) for (var c = 0; c < 5; c++) o += '<rect x="' + (28 + c * 62) + '" y="' + (66 + r * 15) + '" width="56" height="10" rx="2" fill="#fff" fill-opacity="' + (r === 0 ? .22 : .07) + '"/>';
    o += txt(28, 172, '20.000 dòng Excel · lọc thủ công', { a: 'start', fs: 12, c: '#FDBA74', fw: 700 });
    var pains = [['Bỏ sót khách nóng: rớt mạng, sắp rời mạng', '#F87171'], ['Gọi trùng, nhắn trùng: dễ bị tính spam', '#F87171'], ['Mỗi sale một kiểu tin, dễ hứa sai', '#FBBF24'], ['Không biết chi phí trên mỗi đơn', '#FBBF24'], ['Báo cáo gom tay cuối ngày', '#FBBF24']];
    pains.forEach(function (p, i) { o += tag(26, 186 + i * 31, 318, 26, p[0], 'rgba(248,113,113,.45)', { dot: p[1], fs: 12.5, fw: 600, tc: '#E7EDF6' }); });
    // cửa sổ phải: phòng điều hành
    o += win(820, 20, 350, 330, 'Phòng điều hành Digital Worker', '#22D3EE');
    [['Lead BTC', '#F97316'], ['Đơn', '#4ADE80'], ['Credit/đơn', '#22D3EE']].forEach(function (k, i) { o += '<rect x="' + (838 + i * 108) + '" y="66" width="100" height="58" rx="10" fill="rgba(255,255,255,.06)" stroke="' + k[1] + '" stroke-opacity=".6"/>' + txt(888 + i * 108, 86, k[0], { fs: 11.5, c: '#A5B4CB' }) + '<rect x="' + (858 + i * 108) + '" y="96" width="60" height="14" rx="4" fill="' + k[1] + '" fill-opacity=".85"/>'; });
    [40, 62, 48, 80, 70, 96, 88].forEach(function (h, i) { o += '<rect x="' + (846 + i * 22) + '" y="' + (236 - h) + '" width="14" height="' + h + '" rx="3" fill="url(#sv-fl2)" opacity=".9"/>'; });
    o += txt(1000, 150, 'Phễu thực chiến', { a: 'start', fs: 12, c: '#67E8F9', fw: 700 });
    [100, 74, 46, 26].forEach(function (w, i) { o += '<rect x="' + (1000) + '" y="' + (160 + i * 19) + '" width="' + w * 1.4 + '" height="13" rx="4" fill="#22D3EE" fill-opacity="' + (0.85 - i * 0.15) + '"/>'; });
    var sol = [['Khách điểm cao gọi trước', '#4ADE80'], ['1 lần liên hệ, có kiểm soát', '#4ADE80'], ['Log minh chứng từng khách', '#4ADE80']];
    sol.forEach(function (p, i) { o += tag(838, 252 + i * 31, 316, 26, p[0], 'rgba(74,222,128,.45)', { dot: p[1], fs: 12.5, fw: 600, tc: '#E7EDF6' }); });
    // luồng dữ liệu cong
    o += '<path class="svf" d="M360 120 C 430 120, 430 175, 500 185" fill="none" stroke="url(#sv-fl)" stroke-width="3"/><path class="svf" d="M360 250 C 430 250, 430 215, 500 215" fill="none" stroke="url(#sv-fl)" stroke-width="3"/>';
    o += '<path class="svf" d="M680 185 C 750 175, 750 120, 820 120" fill="none" stroke="url(#sv-fl)" stroke-width="3"/><path class="svf" d="M680 215 C 750 215, 750 250, 820 250" fill="none" stroke="url(#sv-fl)" stroke-width="3"/>';
    // trung tâm
    o += '<ellipse cx="590" cy="200" rx="190" ry="190" fill="url(#sv-halo)"/>';
    o += '<g class="svr"><ellipse cx="590" cy="200" rx="118" ry="118" fill="none" stroke="#7DD3FC" stroke-opacity=".35" stroke-dasharray="3 9" stroke-width="2"/></g>';
    o += '<ellipse cx="590" cy="322" rx="120" ry="22" fill="#22D3EE" fill-opacity=".14" stroke="#22D3EE" stroke-opacity=".6"/><ellipse cx="590" cy="322" rx="78" ry="13" fill="#22D3EE" fill-opacity=".25"/>';
    o += '<g filter="url(#sv-glow)">' + bot('DW7', 150, 515, 112) + '</g>';
    var orbit = [['DW1', 470, 86], ['DW2', 670, 86], ['DW3', 448, 214], ['DW5', 694, 214], ['DW6', 520, 282], ['DW8', 622, 282]];
    orbit.forEach(function (b) { o += bot(b[0], 44, b[1], b[2]); });
    o += txt(590, 372, 'Thăng Long Hub', { fs: 21, fw: 800, c: '#fff' }) + txt(590, 394, '8 Digital Worker · 1 khách, 1 mã, 1 lịch sử', { fs: 13, c: '#A5F3FC' });
    o += tag(418, 40, 120, 28, 'Chấm điểm 0 credit', '#4ADE80', { fs: 12 }) + tag(642, 40, 120, 28, 'Người quyết định', '#F97316', { fs: 12 });
    // dải dữ liệu dưới
    var nodes = [['Dữ liệu BTC 20.000', '#3B82F6'], ['Cus360 data-ai', '#22D3EE'], ['LLM nội bộ BTC', '#A78BFA'], ['Zalo, Fanpage (SOP)', '#DB2777'], ['Lên đơn SOP / AM', '#F97316'], ['Hệ thống BTC', '#4ADE80']], nx = 20, gap = 194;
    o += '<path class="svf" d="M40 444 H 1140" stroke="url(#sv-fl)" stroke-width="2.4" fill="none" opacity=".8"/>';
    nodes.forEach(function (n, i) { o += tag(nx + i * gap, 428, 172, 32, n[0], n[1], { fs: 12.5, r: 16 }); });
    o += txt(185, 418, 'Tự động hóa thu thập, phân tích', { fs: 11.5, c: '#93C5FD', fw: 800, ls: '.04em' }) + txt(995, 418, 'Tự động hóa chốt, đối soát', { fs: 11.5, c: '#86EFAC', fw: 800, ls: '.04em' });
    return o + '</svg>';
  }

  /* ---------- Câu 4: sơ đồ quản trị khi Digital Worker sai ---------- */
  /* L (tùy chọn): số liệu sống khi nhúng vào Thăng Long Hub; slide gọi không có L thì giữ nguyên hình tĩnh */
  function governance(L) {
    var W = 1240, H = 460, o = '<svg class="svv" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Sơ đồ quản trị: cổng kiểm soát DW7, vòng phát hiện, cô lập, sửa, học và người chịu trách nhiệm">' + DEFS + '<style>' + CSS + '</style>';
    // đầu vào: sản phẩm của agent
    o += txt(110, 30, 'Agent tạo ra', { fs: 13, c: '#93C5FD', fw: 800, ls: '.06em' });
    [['DW3', 'Mẫu tin Zalo'], ['DW5', 'Kịch bản, câu trả lời'], ['DW6', 'Gửi số, giao khách'], ['DW1', 'Dữ liệu Cus360']].forEach(function (a, i) {
      var y = 48 + i * 74; o += '<rect x="10" y="' + y + '" width="200" height="58" rx="12" fill="rgba(11,21,48,.92)" stroke="rgba(147,197,253,.5)"/>' + bot(a[0], 40, 20, y + 9) + txt(68, y + 25, a[0], { a: 'start', fs: 12, c: '#93C5FD', fw: 800 }) + txt(68, y + 43, a[1], { a: 'start', fs: 13, c: '#fff', fw: 700 });
      o += '<path class="svf" d="M210 ' + (y + 29) + ' C 260 ' + (y + 29) + ', 270 205, 318 205" fill="none" stroke="url(#sv-fl)" stroke-width="2.4"/>';
    });
    // cổng DW7
    o += '<ellipse cx="400" cy="205" rx="120" ry="120" fill="url(#sv-halo)"/>';
    o += '<path d="M400 108 l78 30 v62 c0 52-35 82-78 96 c-43-14-78-44-78-96 v-62z" fill="rgba(124,58,237,.35)" stroke="#C4B5FD" stroke-width="2.4" filter="url(#sv-glow)"/>';
    o += bot('DW7', 62, 369, 150) + txt(400, 236, 'DW7 Kiểm soát số', { fs: 14, fw: 800, c: '#fff' }) + txt(400, 254, 'cổng trước khi ra ngoài', { fs: 11.5, c: '#DDD6FE' });
    [['Tên đối thủ', 330, 338], ['Hứa giá, quà tặng', 470, 338], ['Dữ liệu cá nhân', 330, 372], ['Trần credit tự ngắt', 470, 372]].forEach(function (t) { o += tag(t[1] - 66, t[2] - 14, 132, 26, t[0], '#A78BFA', { fs: 11.5 }); });
    o += tag(304, 392, 192, 26, 'Chống spam: ' + (L ? L.gap + ' phút, ' + L.maxCalls : '60 phút, 2') + ' lần/ngày', '#A78BFA', { fs: 11.5 });
    if (L) o += tag(330, 66, 140, 28, 'Đã chặn: ' + L.blocked, '#C4B5FD', { fs: 12.5, bg: 'rgba(124,58,237,.55)' });
    // nhánh đạt / không đạt
    o += '<path class="svf" d="M478 170 C 510 150, 520 105, 540 100" fill="none" stroke="#4ADE80" stroke-width="2.6"/>' + tag(540, 80, 196, 40, 'Đạt → người duyệt\n→ gửi khách', '#4ADE80', { fs: 12 });
    o += '<path class="svf" d="M478 240 C 510 260, 520 300, 540 305" fill="none" stroke="#F87171" stroke-width="2.6"/>' + tag(540, 286, 196, 40, 'Sai → soạn lại 1 lần\n→ chuyển người', '#F87171', { fs: 12 });
    // vòng quản trị: 4 ô quanh tâm
    var C = [[848, 118], [1144, 118], [1144, 292], [848, 292]], steps = [['1 · Phát hiện', 'DW7 luật, sale báo sai,\nđối soát API BTC', '#F97316'], ['2 · Cô lập', 'Tạm dừng DW đó,\ncông tắc DỪNG LLM', '#F87171'], ['3 · Sửa', 'Người sửa mẫu, prompt,\ndữ liệu rồi chạy lại', '#FBBF24'], ['4 · Ghi log, học', 'Log minh chứng,\nnhật ký quản trị', '#4ADE80']], bw = 178, bh = 66;
    o += '<rect x="848" y="118" width="296" height="174" rx="40" fill="none" stroke="url(#sv-fl)" stroke-width="2.4" class="svf"/>';
    o += '<circle cx="996" cy="205" r="52" fill="rgba(11,21,48,.95)" stroke="#22D3EE" stroke-opacity=".6"/>' + txt(996, 200, 'Vòng quản trị', { fs: 13, fw: 800, c: '#fff' }) + txt(996, 218, 'khi agent sai', { fs: 11.5, c: '#A5F3FC' });
    steps.forEach(function (st, k) { var x = C[k][0] - bw / 2, y = C[k][1] - bh / 2; o += '<rect x="' + x + '" y="' + y + '" width="' + bw + '" height="' + bh + '" rx="12" fill="rgba(11,21,48,.97)" stroke="' + st[2] + '" stroke-width="1.8"/>' + txt(C[k][0], y + 21, st[0], { fs: 13.5, fw: 800, c: st[2] }) + txt(C[k][0], y + 40, st[1], { fs: 11, c: '#DCE6F5', fw: 500 }); });
    [[946, 112, 1046, 112, '→'], [1150, 160, 1150, 250, '↓'], [1046, 298, 946, 298, '←'], [842, 250, 842, 160, '↑']].forEach(function (a) { o += txt((a[0] + a[2]) / 2, (a[1] + a[3]) / 2 + 6, a[4], { fs: 20, fw: 800, c: '#67E8F9' }); });
    if (L) [[848, 50, L.detect, '#F97316'], [1128, 50, L.isolate, '#F87171'], [1128, 330, L.fix, '#FBBF24'], [848, 330, L.log, '#4ADE80']].forEach(function (b) { o += tag(b[0] - 106, b[1], 212, 24, '● ' + b[2], b[3], { fs: 11.5, bg: 'rgba(11,21,48,.97)', tc: b[3] }); });
    o += '<path class="svf" d="M736 306 C 760 300, 755 160, 759 140" fill="none" stroke="#F87171" stroke-width="2"/>';
    // người chịu trách nhiệm
    var who = [['Chỉ huy · chịu trách nhiệm cuối', '#F97316'], ['Kỹ thuật · hệ thống, kết nối', '#FBBF24'], ['DVKH · nội dung đã duyệt', '#DB2777'], ['Sale · cuộc gọi, đơn của mình', '#E11D48']];
    if (L && L.who) who = who.map(function (w, k) { return [L.who[k] || w[0], w[1]]; });
    o += txt(990, L ? 373 : 368, 'Người chịu trách nhiệm', { fs: 12.5, c: '#FDBA74', fw: 800, ls: '.06em' });
    who.forEach(function (w, k) { o += tag(560 + (k % 2) * 344, 380 + Math.floor(k / 2) * 38, 330, 30, w[0], w[1], { fs: 12.5, dot: w[1], tc: '#fff' }); });
    return o + '</svg>';
  }
  root.SlideVisual = { problem: problem, governance: governance };
})(typeof self !== 'undefined' ? self : this);
