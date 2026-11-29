# Thăng Long Hub v4: Phòng điều hành Digital Worker

Bản chung kết AI Thực chiến 2026, đội Khu vực Hà Nội. Bản này nâng cấp Hub 3.2 của chặng 2: thêm nhánh khách hàng hiện hữu với 2 nghiệp vụ:

1. **Bán chéo, bán thêm**: Wi-Fi 7, FPT Play, Camera.
2. **Giữ chân, khôi phục.**

## Hai cách chạy

| Cách | Dùng khi | Lệnh |
|---|---|---|
| Trình diễn | Xem nhanh, GitHub Pages, không có mạng BTC | Mở `index_4.html`. LLM và API được giả lập trong trình duyệt. |
| Thi thật | Laptop của đội, 30/11–03/12 | `node hub4/server.js`, rồi mở http://localhost:8787 |

Cần Node từ bản 18 trở lên. Không phải cài thêm thư viện nào.

**Hướng dẫn từng bước cho Windows và MacBook (bấm đúp file khởi động): [HUONG_DAN_CHAY_LOCAL.md](HUONG_DAN_CHAY_LOCAL.md)**

## Cài đặt cho thi thật

1. Sao chép `hub4/.env.example` thành `hub4/.env`.
2. Điền `BTC_API_KEY`, lấy ở trang **API & LLM** trên cổng BTC. **Không commit file `.env`.**
3. Chạy server:

   ```bash
   node hub4/server.js
   ```

4. Vào **Dữ liệu và phân tích**, tải file `.xlsx` của BTC lên. Server tự tìm sheet có cột `CUS_ID`.
5. Vào **Cài đặt**, điền:
   - email FTEL đã kết nối SOP;
   - `page_id` của Zalo, lấy từ `ai_thuc_chien/pages`;
   - `page_id` của Fanpage, lấy từ `ai_thuc_chien/fb/pages`.

   Sau đó chuyển **API nghiệp vụ** sang "Thật".
6. Nếu sale dùng điện thoại cùng mạng Wi-Fi: đặt `HOST=0.0.0.0` và `ACCESS_PIN=<mã>` trong `.env`.

## Kiến trúc

```
hub4/
  lib/core.js     chuẩn hóa dữ liệu, chấm điểm 4 nghiệp vụ, luật tuân thủ, công thức điểm BTC
  lib/engine.js   8 Digital Worker, phòng chat, log minh chứng, trần credit
  lib/mock.js     adapter giả lập (demo, chạy thử)
  lib/xlsx.js     đọc .xlsx/.csv không cần thư viện
  server.js       HTTP + adapter LLM/Business API thật của BTC, giới hạn 55 yêu cầu/phút
  web/            giao diện; node hub4/build.js ghép thành ../index_4.html
  data/           (không commit) dữ liệu khách, state.json, evidence.jsonl
../assets_v4/     poster đội, ảnh 8 thành viên (lấy từ Hub 3.2, dùng chung cho app và slide)
```

## Điểm kỹ thuật chính

- **Theo lưu ý của BTC:** không gửi `max_tokens` trong lời gọi LLM.
- **Tiết kiệm credit:** mọi lượt gọi Qwen3.5 đều ép `tool_choice`. Cách này giảm token "suy nghĩ" khoảng 10 lần (đo thực tế: 1.733 xuống 159 token). Nếu kết quả bị cắt, hệ thống tự thử lại 1 lần.
- **Trần ngân sách:**
  - DW7 ước tính chi phí trước mỗi lượt gọi và từ chối khi vượt trần (mặc định 12 USD).
  - Cảnh báo khi dùng tới 80% trần.
  - Có công tắc DỪNG.
- **Bảo vệ dữ liệu cá nhân:**
  - LLM chỉ nhận hồ sơ ẩn danh.
  - Số điện thoại chỉ lưu trong `hub4/data/` trên laptop.
- **Đăng nhập, phân quyền:** email công ty + mật khẩu (PBKDF2-SHA256, phiên HttpOnly 12 giờ), quyền theo sơ đồ tổ chức, kiểm tra ở từng API. Chi tiết: mục 3 của hướng dẫn chạy local.
- **Nguồn dữ liệu và đấu nối (DW1):** file BTC, Cus360 gọi ngược theo `hash_ids`, Google Sheet online theo lịch, nhập tay/dán Excel, API ngoài; ghi nhận đơn với mã NV, kênh SOP/AM, trạng thái lên tiền.
- **Kiến trúc và luồng dữ liệu:** trang sơ đồ 6 tầng (Đầu vào, Lõi suy luận, Bộ công cụ, Bộ nhớ, An toàn và kiểm soát, Quan sát) có đường dữ liệu chạy, số liệu thật tự cập nhật 5 giây/lần, dòng truy vết từng sự kiện qua các tầng; bản trình diễn có nút chạy thử 1 vòng.
- **Chống chèn lệnh (prompt injection):** câu khách nói được bọc là dữ liệu; câu có dấu hiệu "bỏ qua hướng dẫn", "bây giờ bạn là…" bị DW7 chặn, không gửi LLM.
- **Tên hiển thị:** ở chỗ hẹp và trong phòng chat dùng tên tài khoản theo email (Lê Văn Tiến → TienLv2).
- **Minh chứng:** mỗi bước ghi 1 dòng vào `data/evidence.jsonl`, tải được ở mục *Tuân thủ và minh chứng*.

## Việc đội cần xác nhận

- Định dạng phản hồi của `cus360/data-ai` và `team/submissions`. Code đọc linh hoạt theo tên trường, nhưng cần chạy thử 1 lần khi BTC mở phần Thi đấu.
- Giá tham chiếu từng sản phẩm, nhập ở Cài đặt, dùng để ước tính doanh thu.
- Định mức thủ công dùng để so sánh trước và sau.
- Phân vai 8 người (mặc định: Vân phụ trách dữ liệu; Lộc phụ trách chính máy chủ localhost, Thắng cùng làm).
