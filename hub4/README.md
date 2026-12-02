# Thăng Long Hub v4: Phòng điều hành Digital Worker

**Bàn giao, trạng thái và việc còn chờ: [BAN_GIAO.md](BAN_GIAO.md)**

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
   - chuyển **API nghiệp vụ** sang "Thật", bấm **Áp dụng** (lưu luôn vào `.env`, khởi động lại vẫn giữ), rồi bấm **Lấy page từ SOP**: hệ thống gọi `ai_thuc_chien/pages` và `fb/pages`, có 1 page thì tự điền `page_id`, nhiều page thì chọn.

## Đấu nối API BTC (đối chiếu trang API & LLM của cổng BTC, 29/11)

Gốc: `https://api.chungket.aithucchien.ftel.info/api`, header `Authorization: Bearer <khóa đội>`, 60 yêu cầu/phút (code giới hạn 55). Business API luôn trả HTTP 200: phải đọc `status` trong body (200/201/202 là thành công), lỗi kèm `tracing_id`; thừa hoặc sai tên field trả 400.

| Việc | API | DW | Ghi chú |
|---|---|---|---|
| LLM | `chat/completions`, model `hosted_vllm/Qwen/Qwen3.5-35B-A3B-FP8` | DW3, DW5 | ép `tool_choice`, không gửi `max_tokens` |
| Lấy số liên hệ | `business/ai_thuc_chien/cus360/data-ai` `{hash_ids}` | DW1 | lô 50 mã, báo lỗi kèm tracing |
| Page Zalo, Fanpage | `ai_thuc_chien/pages`, `fb/pages` `{email}` | DW4 | nút Lấy page từ SOP |
| Gửi Zalo | `ai_thuc_chien/campaigns/create` | DW4 | 202 bất đồng bộ; hết giờ chờ thì kiểm tra `campaigns/list`, không gửi lại |
| Theo dõi, tạm dừng Zalo | `campaigns/detail`, `campaigns/change-status` | DW4, DW7 | nút Kiểm tra trạng thái, Tạm dừng tất cả (bước Cô lập) |
| Đăng Fanpage | `ai_thuc_chien/fb/posts/create` (`status: visiable`) | DW4 | chặn đăng trùng; hết giờ chờ không đăng lại |
| Chatbot Fanpage | `fb/posts/list`, `fb/posts/detail` | DW5 | đọc bình luận, nhận diện ý định, soạn trả lời, khách để lại số vào hàng gọi |
| Gửi số lead | `POST team/submissions {phone}` | DW6 | trạng thái: checking, lead, not_lead, duplicate, error |
| Đồng bộ kết quả | `GET team/submissions?page=&page_size=100` | DW8 | tối đa 100/trang; đơn: created, paid, deployment_ticket, appointment, activated, cancelled, refunded |
| Credit thật | API thống kê của cổng (tự dò, hoặc `BTC_USAGE_URL`) | DW7 | 2 phút/lần; chưa xác minh đường dẫn với cổng thật, xem BAN_GIAO mục 14 |
| Tra đơn | `ai_thuc_chien/saleplatform/order-detail` (`reg_id` hoặc `order_id`) | DW6 | thành công khi `set_attributes.Code == 200` |

BTC không có API gọi điện: sale gọi bằng điện thoại (nút Gọi trên điện thoại mở trình quay số), DW5 soạn kịch bản, gợi ý trả lời, DW7 chống spam, kết quả ghi vào hệ thống. BTC cũng không có API trả lời bình luận: DVKH dán câu trả lời DW5 soạn trên SOP Chat.
6. Nếu sale dùng điện thoại cùng mạng Wi-Fi: đặt `HOST=0.0.0.0` và `ACCESS_PIN=<mã>` trong `.env`.

## Hướng dẫn nhanh cho người dùng (tour theo vai trò)

Sau mỗi lần đăng nhập, bấm **Bắt đầu làm việc** ở màn Chào mừng thì Hub mở hướng dẫn từng bước: tự chuyển sang từng trang, cuộn tới và khoanh sáng phần giao diện chính của trang đó và giải thích theo **vai trò** của người đăng nhập (Chỉ huy, Vận hành, DVKH, Sale, Kỹ thuật). Chỉ đi qua những trang người đó có quyền.

- Tắt tự hiện: tick **Không tự hiện khi đăng nhập** ở bước đầu hoặc bước cuối (lưu theo từng tài khoản, trên trình duyệt đó).
- Mở lại: nút **🧭 Hướng dẫn** trên thanh trên cùng, hoặc menu tài khoản → **Xem hướng dẫn sử dụng**.
- **Tự dẫn bằng giọng nói:** mỗi bước có lời dẫn kiểu dẫn khách đi tham quan ("Chào mừng bạn đến với văn phòng số của đội Hà Nội…"), đọc bằng giọng tiếng Việt có sẵn trên máy, đọc xong tự sang phòng tiếp. Lời đọc viết riêng theo văn nói (`TOUR_SAY`), đọc từng câu có ngắt hơi; vùng khoanh sáng mỗi trang ở `TOUR_FOCUS`. Ô chọn giọng (✦ = giọng tự nhiên), nút 🔊 bật/tắt tiếng (ghi nhớ trên máy), nút ⏸/▶ dừng hoặc tiếp tục tự dẫn. Giọng hay nhất trên **Microsoft Edge** (HoaiMy/NamMinh); máy không có giọng tiếng Việt thì vẫn tự chuyển bước theo thời gian, chỉ không có tiếng.
- Phím tắt: ← → để lùi/tiến, Esc để thoát.
- Sửa nội dung: `TOUR_PAGES` (lời giải thích từng trang, có thể viết riêng cho từng vai trò) và `TOUR_ORDER` (thứ tự trang theo vai trò) trong `web/app.js`, rồi chạy `node hub4/build.js`.

## Kiến trúc

```
hub4/
  lib/core.js     chuẩn hóa dữ liệu, chấm điểm 4 nghiệp vụ, luật tuân thủ, công thức điểm BTC
  lib/engine.js   8 Digital Worker, phòng chat, log minh chứng, trần credit
  lib/mock.js     adapter giả lập (demo, chạy thử)
  lib/xlsx.js     đọc .xlsx/.csv không cần thư viện
  lib/mailer.js   gửi email giao việc qua SMTP Gmail (App Password), chỉ chạy ở server
  server.js       HTTP + adapter LLM/Business API thật của BTC, giới hạn 55 yêu cầu/phút
  web/            giao diện; node hub4/build.js ghép thành ../index_4.html
  data/           (không commit) dữ liệu khách, state.json, evidence.jsonl
../assets_v4/     poster đội, ảnh 8 thành viên (lấy từ Hub 3.2, dùng chung cho app và slide)
```

## Điểm kỹ thuật chính

- **Theo lưu ý của BTC:** không gửi `max_tokens` trong lời gọi LLM.
- **Suy luận LLM (Cài đặt → Chế độ suy luận):** mặc định *Suy luận sâu* theo góp ý mentor 01/12: lượt đầu `tool_choice: auto` + hướng dẫn suy luận từng bước, đối chiếu kho tri thức; không ra kết quả thì lượt 2 ép gọi công cụ. Chế độ *Nhanh* ép `tool_choice` ngay (đo thực tế: 1.733 xuống 159 token).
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

- Chạy thử thật 1 lượt ngay khi có khóa (Business API đang mở): Lấy page từ SOP, tạo đợt 5 khách để xem Cus360 trả số, gửi Zalo cho số của thành viên đội. Định dạng phản hồi `cus360/data-ai`, `campaigns/detail`, `fb/posts/detail` chưa có mẫu trong tài liệu BTC; code đọc linh hoạt theo tên trường.
- Biến `@gender` trong tin Zalo: mẫu BTC gửi `gender: "nam"`; kiểm tra tin thực tế hiển thị "anh/chị" đúng chưa.
- Giá tham chiếu từng sản phẩm, nhập ở Cài đặt, dùng để ước tính doanh thu.
- Định mức thủ công dùng để so sánh trước và sau.
- Phân vai 8 người (mặc định: Vân phụ trách dữ liệu; Lộc phụ trách chính máy chủ localhost, Thắng cùng làm).
