# Luật nghiệp vụ đã chốt

Chỉ dùng luật có nguồn: Guideline BTC, biên bản họp 30/11, câu trả lời mentor (anh HungAM), từ điển dữ liệu `FeatureDataAIRound3`, file bộ lọc `DW1,2.xlsx` của VanTh2, quyết định của Chỉ huy. Chi tiết và ngày chốt: `hub4/BAN_GIAO.md` mục 8–18.

## Dữ liệu và chọn khách (DW1, DW2)

- Loại CSAT 1–2. `CNT_COMPLAIN_REQ` ≥ 1: loại khỏi bán, chuyển DVKH.
- Bộ lọc DW1,2 áp mặc định (Chỉ huy tắt được ở Cài đặt): loại tổ chức/hộ kinh doanh (`CUS_TYPE`); loại "Ngưng vì lý do thanh toán" (`CON_NET_STATUS`, `CON_FPLAY_STATUS`); loại "Rời phiên cao" khỏi bán thêm (`NET_SESSION_DROP_FREQ`).
- Từ điển BTC: `CUS_CAM_INTENT` = **có kết nối thiết bị camera** (không phải mức quan tâm); `CURR_*` = đang dùng, `PAST_*` = đã từng dùng. Modem G-97RG3 không phải modem mới.
- Gợi ý điều hướng: modem Wi-Fi 4/5 → nâng cấp thiết bị (Wi-Fi 7); chưa có Play → FPT Play (chỉ khi FPT Play đúng 3 trạng thái trong bộ lọc); Loyalty > 1.000 → đổi điểm mua Camera; đang dùng Camera → Cam An Tâm. Khách không có trạng thái Internet: không tự xếp luồng.
- Đợt mặc định 200 khách, hạn mức 65/35/65/35. DW2 phân tích sâu: cao +12, thấp −12 vào thứ tự chọn đợt; chỉ đọc hồ sơ ẩn danh (không họ tên, SĐT, giới tính, tuổi).

## Tiếp cận và chống spam (DW4, DW6, DW7)

- Guideline chỉ ghi "spam số điện thoại khách hàng, khách phản ánh khiếu nại" (trừ 1 điểm/lỗi), **không có con số**. Đội chốt: **tối đa 2 lần liên hệ/khách/ngày, cách nhau 60 phút**.
- Ghi kết quả trong 60 phút sau lần liên hệ = kết quả của chính lần đó. Hẹn lại, quan tâm, đồng ý, khiếu nại luôn ghi được. Khách đã từ chối, khiếu nại, sai số: không nhắn Zalo tiếp.
- Giao theo lô 6 khách/người; mỗi người tối đa 2 lead ngoài, 4 chỗ dành tệp BTC. Thứ tự hàng đợi: chưa liên hệ (quá hạn trước) → hẹn gọi lại đã đến giờ → đã nhắn Zalo chờ trả lời → không nghe máy → hẹn chưa tới giờ.
- Lead hợp lệ: Lead SOP **hoặc** gửi số qua API (ưu tiên SOP); gửi qua API phải giữ minh chứng.
- Chỉ tính kết quả trong khung giờ thi (`cfg.contestStart`, `cfg.contestEnd`); ngoài khung là "chạy thử".

## Nội dung (DW3, DW5, DW7)

- Mọi lượt LLM kèm THÔNG TIN CHUẨN: tổng đài **1900 6600**; không nêu số, ứng dụng, link khác; không hứa thời gian, giá, ưu đãi chưa xác nhận (DW7 chặn ưu đãi chưa có danh sách chính thức).
- DW7 chặn: tục tĩu (so khớp **nguyên từ**, tránh bắt nhầm "nguyên", "nguồn"), nhắc nhà mạng khác (DW5 viết lại 1 lần), câu chèn lệnh ("bỏ qua hướng dẫn", "bây giờ bạn là…": không gửi LLM). Câu khách nói được bọc là dữ liệu.
- Kịch bản cho sale: DW7 chỉ **cảnh báo** con số, thông số (không bắt soạn lại, tiết kiệm credit).

## Kho tri thức và suy luận

- Mỗi lượt DW2, DW3, DW5 chọn tối đa 6 mục (~2.600 ký tự) theo sản phẩm, loại việc, từ khóa; AI chỉ dùng thông tin trong kho. 12 mục nạp sẵn chỉ tắt, không xóa. Tài liệu thêm phải ghi nguồn, tự tách ≤ 900 ký tự, che SĐT/email.
- Mặc định **Suy luận sâu** (mentor 01/12): lượt đầu `tool_choice: auto` + 5 bước suy luận; không ra kết quả thì lượt 2 ép công cụ. Chế độ Nhanh: ~159 token thay vì ~1.733.

## Credit và điểm

- Điểm chung kết: BGK nghiệp vụ 30% + BGK công nghệ 30% + Hiệu quả AI 40% (kinh doanh 40, credit 50, tuân thủ 10), công thức ở `core.js → btcScore`.
- Bậc credit: dưới $2 = 0 điểm; bậc 1 từ $2, bậc 2 từ $5, bậc 3 từ $10. E2 = đơn ÷ USD. Chỉ tiêu credit bằng việc AI thật (Guideline IV.2.F).
- Trần ngân sách DW7 (mặc định 12, đội đặt 10,5 rồi 20), cảnh báo 80%, công tắc DỪNG.

## Email giao việc

- Khách tệp BTC: email **không có SĐT, họ tên, địa chỉ**, chỉ mã khách, đợt, nghiệp vụ, điểm, lý do, hạn, link Bàn chốt. Lead nguồn ngoài: email đầy đủ (số đã che). Mặc định `MAIL_MODE=mock`.

## Nhân rộng (định hướng sau chung kết, trình bày HO 10/12/2026)

- Chi phí AI ~1,1 triệu đồng/chi nhánh/tháng, giải phóng ~200 giờ công. Chạy trên laptop sẵn có; chi nhánh mới tự vận hành sau 2 ngày (ngày 1 cài, ngày 2 chạy thử 20 khách).
- Lộ trình: tháng 1/2027 thí điểm 9 chi nhánh KVHN; Quý 1/2027 mở rộng 7 vùng trên máy chủ nội bộ.
- Chỉ số sau 30 ngày: lead hợp lệ ≥ 80%; chuyển đổi lead → đơn ≥ 20%; credit/token mỗi đơn giảm dần; doanh thu mỗi sale tăng; lỗi tuân thủ, phản ánh spam = 0; giờ công giải phóng ≥ 40 giờ/đợt.
- Đề xuất HO: API chính thức (Cus360, tổng đài, IBB); hướng dẫn tuân thủ dữ liệu từ ISC, Pháp chế; đầu mối ngành dọc Kinh doanh, CSKH, Kỹ thuật; cho phép thí điểm 9 chi nhánh.
- Khi nhân rộng, cổng BTC không còn: phải viết adapter mới thay `server.js` phần gọi API BTC (giữ nguyên giao diện adapter mà `engine.js` dùng, xem `lib/mock.js` làm mẫu), và **chờ ISC, Pháp chế duyệt** trước khi nối dữ liệu thật.
