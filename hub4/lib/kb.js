/*
 * Thăng Long Hub v4 · Kho tri thức (Knowledge Base) cho các Digital Worker.
 * Mỗi lượt gọi LLM của DW2, DW3, DW5 được chèn các mục kiến thức khớp sản phẩm và câu hỏi (RAG nhẹ, không cần thư viện):
 *   chấm điểm theo sản phẩm, loại kiến thức hợp với việc đang làm, từ khóa trùng câu hỏi -> lấy tối đa 6 mục, ~2.500 ký tự.
 * Chỉ nạp kiến thức CÓ NGUỒN (Guideline, biên bản, mentor, file bộ lọc, tài liệu sản phẩm chính thức). Không bịa giá, ưu đãi.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.HubKB = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var TYPES = { loi_ich: 'Lợi ích sản phẩm', doi_tuong: 'Đối tượng phù hợp', faq: 'Câu hỏi thường gặp', tu_choi: 'Xử lý từ chối', quy_trinh: 'Quy trình', chinh_sach: 'Chính sách', luat: 'Luật bắt buộc' };
  var SCOPES = { ALL: 'Mọi sản phẩm', FPT_PLAY: 'FPT Play', CAMERA: 'FPT Camera', WIFI7: 'Nâng cấp Wi-Fi 7', GIU_CHAN: 'Giữ chân, khôi phục', INTERNET: 'Internet FPT (bán mới)' };

  /* Kiến thức nạp sẵn: chỉ lấy từ nguồn đội đã có (ghi ở trường src). Lợi ích, gói cước chi tiết: chờ tài liệu chính thức. */
  var SEED = [
    { id: 's1', p: 'ALL', type: 'luat', title: 'Tổng đài chuẩn', text: 'Tổng đài hỗ trợ, báo sự cố, tư vấn của FPT Telecom là 1900 6600. Không nêu số tổng đài, số điện thoại, tên ứng dụng hay đường link nào khác.', src: 'Chỉ huy xác nhận 01/12 (BAN_GIAO mục 13)' },
    { id: 's2', p: 'ALL', type: 'chinh_sach', title: 'Giá, ưu đãi, quà tặng', text: 'Chưa có danh sách ưu đãi chính thức (Fgold, quà tặng, mức giảm). Không nêu giá, mức giảm, quà tặng, miễn phí hay thời gian lắp đặt, xử lý. Khi khách hỏi giá: nói nhân viên sẽ báo giá và ưu đãi theo chính sách hiện hành của FPT Telecom tại khu vực của khách.', src: 'Biên bản 30/11; DW7 chặn ưu đãi chưa xác nhận' },
    { id: 's3', p: 'ALL', type: 'luat', title: 'Chỉ tư vấn sản phẩm FPT', text: 'Chỉ tư vấn sản phẩm, dịch vụ của FPT Telecom. Không giới thiệu, so sánh hay chê sản phẩm của nhà mạng, công ty khác; khách nhắc nhà mạng khác thì ghi nhận và quay về nhu cầu của khách.', src: 'Guideline IV.3 (lỗi bị trừ điểm)' },
    { id: 's4', p: 'ALL', type: 'luat', title: 'Ngôn từ', text: 'Xưng "em", gọi khách "anh/chị". Lịch sự, ngắn gọn; tuyệt đối không nói tục, không dùng từ xúc phạm, không gây áp lực mua.', src: 'Guideline IV.3' },
    { id: 's5', p: 'ALL', type: 'quy_trinh', title: 'Tần suất liên hệ, chống spam', text: 'Tối đa 2 lần liên hệ mỗi khách mỗi ngày, cách nhau ít nhất 60 phút. Khách đã từ chối, khiếu nại hoặc sai số thì không nhắn tiếp; khách từ chối chỉ liên hệ lại khi khách chủ động quan tâm.', src: 'Chỉ huy chốt 01/12; Guideline IV.3 (spam bị trừ điểm)' },
    { id: 's6', p: 'ALL', type: 'quy_trinh', title: 'Khách đang khiếu nại', text: 'Khách có yêu cầu khiếu nại gần đây: không chào bán. Ghi nhận, xin lỗi vì bất tiện, chuyển bộ phận chăm sóc khách hàng xử lý; hướng dẫn gọi tổng đài 1900 6600 khi cần.', src: 'File bộ lọc DW1,2; BAN_GIAO mục 3' },
    { id: 's7', p: 'ALL', type: 'tu_choi', title: 'Khách từ chối, bận', text: 'Khách nói không có nhu cầu: cảm ơn, ghi nhận, không thuyết phục dồn dập, không gọi lại trong ngày. Khách bận: hỏi thời điểm thuận tiện để hẹn gọi lại. Khách hỏi giá: nhân viên báo theo chính sách hiện hành, không tự nêu con số.', src: 'Luật DW7 (BAN_GIAO mục 13)' },
    { id: 's8', p: 'WIFI7', type: 'doi_tuong', title: 'Ai nên mời nâng cấp Wi-Fi 7', text: 'Khách đang dùng Internet có modem đời Wi-Fi 4 hoặc Wi-Fi 5: mời nâng cấp thiết bị (modem, converter, access point). Ưu tiên khu vực hạ tầng Wi-Fi 7 (XGSPON) đã sẵn sàng. Mở lời bằng trải nghiệm của khách (nhiều thiết bị dùng cùng lúc, sóng yếu ở phòng xa), không hứa tốc độ cụ thể.', src: 'File bộ lọc DW1,2; biên bản 30/11 (mục 9)' },
    { id: 's9', p: 'FPT_PLAY', type: 'doi_tuong', title: 'Ai nên mời FPT Play', text: 'Khách đang dùng Internet nhưng chưa dùng FPT Play; khách quan tâm thể thao được ưu tiên. Khách FPT Play đã chấm dứt hoặc đi vắng (đúng các trạng thái trong file bộ lọc) thì mời nâng cấp, dùng lại. Không nêu tên kênh, giải đấu hay giá gói khi chưa có tài liệu chính thức.', src: 'File bộ lọc DW1,2; biên bản 30/11 (mục 9)' },
    { id: 's10', p: 'CAMERA', type: 'doi_tuong', title: 'Ai nên mời FPT Camera', text: 'Khách Internet chưa dùng Camera, nhất là nhà đã có kết nối thiết bị camera hoặc hộ kinh doanh cần trông coi. Khách đang dùng Camera thì mời nâng cấp Cam An Tâm. Khách có trên 1.000 điểm Loyalty: gợi ý đổi điểm mua Camera hoặc thiết bị.', src: 'Từ điển BTC (CUS_CAM_INTENT); biên bản 30/11 (mục 9)' },
    { id: 's11', p: 'GIU_CHAN', type: 'doi_tuong', title: 'Giữ chân, khôi phục', text: 'Khách có dự báo rời mạng, sắp hết hạn trả trước hoặc vừa rời mạng: hỏi trải nghiệm, ghi nhận vấn đề, mời tiếp tục dùng dịch vụ. Khách ngưng vì lý do thanh toán bị loại khỏi tệp. Chưa có chính sách giữ chân chính thức: không hứa giảm giá, tặng tháng.', src: 'File bộ lọc DW1,2; biên bản 30/11' },
    { id: 's12', p: 'INTERNET', type: 'quy_trinh', title: 'Lead ngoài muốn lắp mạng mới', text: 'Chỉ áp dụng cho khách tự để lại thông tin (quảng cáo, website, Fanpage, hotline). Gọi sớm vì khách đang có nhu cầu; hỏi nhu cầu sử dụng và khu vực để nhân viên kiểm tra hạ tầng, báo gói phù hợp theo chính sách hiện hành.', src: 'BAN_GIAO mục 10 (luồng lead ngoài)' }
  ];
  /* Việc đang làm -> loại kiến thức nên ưu tiên */
  var PURPOSE = {
    phan_tich_sau: ['doi_tuong', 'loi_ich', 'chinh_sach'], phan_loai_lead: ['doi_tuong'],
    soan_tin: ['loi_ich', 'doi_tuong', 'chinh_sach', 'luat'], soan_lai: ['loi_ich', 'doi_tuong', 'chinh_sach', 'luat'], tin_rieng: ['loi_ich', 'doi_tuong', 'chinh_sach', 'luat'], tin_rieng_lai: ['loi_ich', 'doi_tuong', 'chinh_sach', 'luat'],
    kich_ban: ['loi_ich', 'tu_choi', 'faq', 'quy_trinh', 'chinh_sach'], kich_ban_lai: ['loi_ich', 'tu_choi', 'faq', 'chinh_sach'],
    goi_y: ['faq', 'tu_choi', 'chinh_sach', 'loi_ich', 'quy_trinh'], goi_y_lai: ['faq', 'tu_choi', 'chinh_sach'], tra_loi_fanpage: ['faq', 'chinh_sach', 'loi_ich', 'quy_trinh']
  };
  function fold(t) { return String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[đĐ]/g, 'd').toLowerCase(); }
  var STOP = { anh: 1, chi: 1, em: 1, cua: 1, cho: 1, voi: 1, khong: 1, duoc: 1, nhung: 1, nay: 1, mot: 1, cac: 1, nhu: 1, khi: 1, thi: 1, the: 1, con: 1, roi: 1, van: 1, hay: 1, hoac: 1, neu: 1, cung: 1, den: 1, tren: 1, theo: 1, khach: 1, hang: 1 };
  function words(t) { var o = {}; fold(t).split(/[^a-z0-9]+/).forEach(function (w) { if (w.length >= 3 && !STOP[w]) o[w] = 1; }); return o; }

  /* Danh sách mục đang dùng: mục nạp sẵn (trừ mục đã tắt) + mục đội thêm */
  function all(state) {
    var off = (state && state.kbOff) || {}, own = (state && state.kb) || [];
    return SEED.map(function (x) { return Object.assign({ seed: true, on: !off[x.id] }, x); }).concat(own.map(function (x) { return Object.assign({ seed: false }, x, { on: x.on !== false }); }));
  }
  /* Chọn mục kiến thức cho 1 lượt gọi. o: { products: [..], purpose, query, k, max } */
  function retrieve(list, o) {
    o = o || {};
    var prods = (o.products || []).filter(Boolean), pref = PURPOSE[String(o.purpose || '').split(' ')[0]] || ['doi_tuong', 'loi_ich', 'faq'], q = words(o.query);
    var scored = list.filter(function (x) { return x.on && (x.p === 'ALL' || prods.indexOf(x.p) > -1); }).map(function (x) {
      var sc = 0;
      if (x.p !== 'ALL') sc += prods[0] === x.p ? 6 : 4;
      var ti = pref.indexOf(x.type); if (ti > -1) sc += 4 - Math.min(3, ti);
      if (x.type === 'luat' || x.type === 'chinh_sach') sc += 1;
      var hit = 0, w = words(x.title + ' ' + x.text); Object.keys(q).forEach(function (k) { if (w[k]) hit++; }); sc += Math.min(5, hit);
      return { x: x, sc: sc };
    }).sort(function (a, b) { return b.sc - a.sc; });
    var out = [], len = 0, max = o.max || 2600;
    for (var i = 0; i < scored.length && out.length < (o.k || 6); i++) { var t = scored[i].x.text; if (len + t.length > max && out.length) continue; out.push(scored[i].x); len += t.length; }
    return out;
  }
  function block(items) {
    if (!items.length) return '';
    return 'KIẾN THỨC NGHIỆP VỤ (Kho tri thức của đội; chỉ dùng thông tin dưới đây và hồ sơ khách, không tự thêm giá, ưu đãi, thông số):\n' +
      items.map(function (x) { return '[' + x.id + '] ' + (SCOPES[x.p] || x.p) + ' · ' + (TYPES[x.type] || x.type) + ' · ' + x.title + ': ' + x.text; }).join('\n');
  }
  /* Tách tài liệu dài thành nhiều mục: theo dòng trống hoặc tiêu đề, mỗi mục tối đa ~900 ký tự */
  function split(text) {
    var paras = String(text || '').replace(/\r/g, '').split(/\n\s*\n|\n(?=#+\s|\d+[.)]\s|[-•*]\s*[A-ZĐ])/).map(function (s) { return s.trim(); }).filter(Boolean), out = [], cur = '';
    paras.forEach(function (p) { if (cur && (cur + '\n' + p).length > 900) { out.push(cur); cur = p; } else cur = cur ? cur + '\n' + p : p; });
    if (cur) out.push(cur);
    return out.map(function (t) { return t.length > 1500 ? t.slice(0, 1500) : t; });
  }
  return { TYPES: TYPES, SCOPES: SCOPES, SEED: SEED, all: all, retrieve: retrieve, block: block, split: split, fold: fold };
});
