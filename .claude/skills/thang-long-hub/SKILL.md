---
name: thang-long-hub
description: Bản đồ hệ thống Thăng Long Hub v4 (8 Digital Worker bán chéo, giữ chân khách hiện hữu FPT Telecom, đội AI Hà Nội, Quán quân AI Thực chiến 2026). Dùng khi cần hiểu, giải thích, trình bày, nhân rộng hoặc chuẩn bị sửa bất cứ phần nào của Hub: hub4/, index_4.html, 8 DW, kiến trúc 6 tầng, đấu nối API BTC, luật nghiệp vụ, credit, kho tri thức, phân quyền. Đọc skill này trước khi đụng vào code Hub; muốn sửa code thì dùng thêm skill hub-phat-trien, vận hành trên laptop thì dùng hub-van-hanh.
---

# Thăng Long Hub v4

Phòng điều hành Digital Worker cho tuyến đầu chi nhánh: AI làm việc lặp lại (lọc dữ liệu, chấm điểm, soạn tin, soạn kịch bản, điều phối, kiểm soát, tổng hợp); **con người giữ 3 quyết định**: duyệt nội dung gửi khách, gọi điện tư vấn, nhập mã đơn.

Kết quả chung kết (03/12/2026): 860 lead, 21 đơn, tỷ lệ 2,4%, doanh thu 11 triệu, **hạng 1 Hiệu quả dùng AI, 99/100**. Đội: AI Hà Nội, Chỉ huy Lê Văn Tiến (TienLv2).

## Trước khi làm bất cứ việc gì: quy tắc bắt buộc

1. **Không sửa hệ thống đang ổn định khi chưa được duyệt.** Thấy bất cập thì rà soát, đề xuất, chờ Chỉ huy duyệt rồi mới sửa.
2. **Chỉ gộp (merge) khi Chỉ huy trả lời "gộp".** Mọi thay đổi: nhánh mới → PR → chờ.
3. Không đẩy lên GitHub: `hub4/.env`, `hub4/data/`, thư mục `ThangLongHub-data`, file `HNI.xlsx`, file lead, ảnh, video người thật.
4. Không dán khóa API, mật khẩu cổng BTC, App Password Gmail vào chat hay repo. Không bấm "Tạo khóa mới" trên cổng BTC (khóa cũ ngừng ngay).
5. **Claude không vào Hub đang chứa dữ liệu thật.** Chỉ kiểm thử trên bản demo hoặc bản sao với dữ liệu giả lập. Không gửi dữ liệu khách, số điện thoại cho công cụ bên ngoài.
6. Không gọi AI vô nghĩa để đẩy credit (Guideline IV.2.F: vi phạm thì 0 điểm credit).
7. Không tự đoán luật nghiệp vụ: chỉ dùng Guideline, biên bản, câu trả lời mentor, từ điển BTC, file bộ lọc của đội; chỗ chưa có nguồn thì hỏi.

## 8 Digital Worker (định nghĩa ở `hub4/lib/engine.js`, mảng `DW`)

| DW | Tên | Tầng | Việc | Người phối hợp |
|---|---|---|---|---|
| DW1 | Dữ liệu số | Dữ liệu | Làm sạch 20.000+ dòng, loại CSAT 1–2, lấy liên hệ Cus360 cho khách đã chọn, nhận lead ngoài | VanTh2 (dữ liệu) |
| DW2 | Phân tích số | Phân tích | Chấm điểm 4 nghiệp vụ (Wi-Fi 7, FPT Play, Camera, Giữ chân), combo, chọn đợt; phân tích sâu từng khách bằng LLM | VanTh2 duyệt đợt |
| DW3 | Nội dung số | Tiếp cận | LLM soạn tin Zalo, bài Fanpage, tin riêng từng khách | ThuyLt17 duyệt |
| DW4 | Tiếp cận số | Tiếp cận | Chiến dịch Zalo, đăng Fanpage qua SOP; 1 lần/khách/ngày | |
| DW5 | Tư vấn số | Chuyển đổi | Kịch bản gọi từng khách, gợi ý trả lời, nhận diện ý định, chatbot Fanpage | Sale quyết |
| DW6 | Điều phối số | Chuyển đổi | Giao khách theo lô 6/người, SLA, gửi số lên BTC, tra đơn, email giao việc | Sale |
| DW7 | Kiểm soát số | Kiểm soát | Chặn vi phạm, che PII trước khi gọi LLM, chống chèn lệnh, chống spam, trần credit, công tắc DỪNG | Chỉ huy (không tắt được) |
| DW8 | Thư ký số | Kiểm soát | Phễu, chi phí, Bảng điểm BTC, đồng bộ BTC 15 phút/lần, tra lại đơn 30 phút/lần, log minh chứng | Chỉ huy (không tắt được) |

Luồng chuẩn: VanTh2 tạo đợt → DW3 tự soạn mẫu → ThuyLt17 duyệt → DW6 giao lô cho sale (DW4 gửi Zalo nếu có OA) → DW5 soạn sẵn kịch bản → sale gọi, ghi kết quả → khách quan tâm thì DW6 gửi số lên BTC → sale nhập mã đơn → DW6/DW8 tra đơn → DW8 tổng hợp.

## Bản đồ mã nguồn

```
hub4/
  lib/core.js    chuẩn hóa dữ liệu, chấm điểm 4 nghiệp vụ, luật tuân thủ (tục tĩu, nhà mạng khác, chèn lệnh), tổng đài chuẩn, công thức điểm BTC, băm mật khẩu, đọc CSV, ánh xạ cột lead/đơn
  lib/engine.js  8 DW, phòng chat, log minh chứng, trần credit, giao việc, email, tự động hóa (autoTick), phân quyền, đăng nhập
  lib/kb.js      kho tri thức: 12 mục nạp sẵn, truy xuất theo sản phẩm/việc/từ khóa
  lib/mock.js    adapter giả lập (bản demo trình duyệt, kiểm thử)
  lib/xlsx.js    đọc .xlsx/.csv không cần thư viện
  lib/mailer.js  gửi email SMTP Gmail (App Password), chỉ chạy ở server
  server.js      HTTP + adapter LLM/Business API thật của BTC, giới hạn 55 yêu cầu/phút, phiên đăng nhập, PIN
  web/           app.html, app.css, app.js (giao diện); node hub4/build.js ghép thành ../index_4.html
  BAN_GIAO.md    lịch sử đầy đủ, lỗi đã sửa, câu hỏi còn chờ (đọc khi cần chi tiết)
assets_v4/       ảnh đội, dw-visual.js, slide-visual.js (dùng chung app và slide)
index_4.html     bản ghép 1 file: chạy demo trên GitHub Pages (giả lập trong trình duyệt) và qua server.js
```

Hai chế độ: **Trình diễn** (mở `index_4.html`, mọi thứ giả lập, lưu localStorage) và **Thi thật** (`node hub4/server.js`, LLM + API thật, dữ liệu ở `~/ThangLongHub-data`). Giao diện tự nhận chế độ qua `GET api/health`.

## Tài liệu tham khảo trong skill (đọc khi cần)

- `references/kien-truc.md`: 17 trang giao diện, API nội bộ của server, quyền theo vai trò, các hàm chính của engine/core, kiến trúc 6 tầng.
- `references/api-btc.md`: đấu nối API cổng BTC (LLM, Cus360, Zalo, Fanpage, gửi số, tra đơn, credit) và cạm bẫy.
- `references/nghiep-vu.md`: luật nghiệp vụ đã chốt (bộ lọc DW1,2, chống spam, credit, kho tri thức, suy luận sâu, email, lead ngoài).
- `references/bai-hoc.md`: lỗi lớn đã gặp và quy ước code để không lặp lại. **Đọc trước khi sửa engine.**
- `hub4/BAN_GIAO.md`, `hub4/README.md`, `hub4/HUONG_DAN_CHAY_LOCAL.md` trong repo: nguồn gốc của các tài liệu trên.
