---
name: hub-van-hanh
description: Hướng dẫn vận hành Thăng Long Hub v4 trên laptop đội hoặc tại chi nhánh mới (cài đặt, khởi động Windows/Mac, Hub chung qua IP và PIN, tài khoản 8 người, cập nhật bản mới không mất dữ liệu, cấu hình .env, Zalo OA/Fanpage, email, credit, xử lý sự cố, dọn dữ liệu). Dùng khi đội hoặc chi nhánh hỏi cách chạy, cài, cập nhật, khắc phục lỗi Hub, hoặc khi cần soạn tài liệu hướng dẫn, checklist triển khai. Claude chỉ hướng dẫn; người của đội thao tác trên máy có dữ liệu thật.
---

# Vận hành Thăng Long Hub v4

Bản đồ hệ thống: skill `thang-long-hub`. Hướng dẫn đầy đủ cho người dùng cuối: `hub4/HUONG_DAN_CHAY_LOCAL.md` (trỏ người dùng tới file này thay vì chép lại).

**Claude không thao tác trên máy có dữ liệu thật, không xin khóa API hay mật khẩu.** Người dùng gửi ảnh chụp lỗi thì nhắc che số điện thoại khách.

## Cài đặt và khởi động

1. Cài Node.js LTS ≥ 18. Tải repo: GitHub → Code → Download ZIP → giải nén.
2. Windows: bấm đúp `hub4\start-windows.bat`. Mac: `hub4/start-mac.command` (lần đầu chuột phải → Open; báo không có quyền thì `chmod +x`).
3. Lần đầu dán khóa API (lưu vào `hub4/.env`, chỉ trên máy). Trình duyệt mở `http://localhost:8787`.
4. **Giữ cửa sổ đen mở**; cắm sạc, tắt chế độ ngủ.
5. Tải file dữ liệu `.xlsx` ở trang Dữ liệu (tệp chỉ nằm trong bộ nhớ: **khởi động lại thì tải lên lại**).

## Một Hub chung cho cả đội

- Chỉ **một** laptop có dữ liệu chạy Hub. Máy khác **không chạy Hub riêng** (có khóa là có thể gửi trùng lead, tiêu credit).
- `.env`: `HOST=0.0.0.0` và **bắt buộc** `ACCESS_PIN=<mã>`. Thành viên mở `http://<IP laptop>:8787`, không gõ `localhost`.
- Tài khoản: email công ty (gõ phần trước `@` cũng được). Chỉ huy đặt mật khẩu ban đầu ở Quản trị, mỗi người đổi ngay (≥ 8 ký tự, có chữ và số). Sai 5 lần khóa 5 phút. Điền Gmail nhận của từng người ở Quản trị → Đội.

## Cập nhật bản mới

Đóng cửa sổ đen → tải ZIP mới → giải nén **thư mục mới** → chạy `start-windows`/`start-mac`. Dữ liệu (state, minh chứng, phiên, bản sao `.env`) nằm cố định ở `%USERPROFILE%\ThangLongHub-data` (Mac `~/ThangLongHub-data`) nên không cần chép gì. Lần đầu bản mới tự chuyển `hub4\data` cũ sang.

## Cấu hình thường gặp (trang Cài đặt vận hành)

| Việc | Cách làm |
|---|---|
| API nghiệp vụ thật | Cài đặt → API nghiệp vụ "Thật" → Áp dụng (lưu vào `.env`) |
| Zalo OA, Fanpage | Đội tự kết nối trên SOP, rồi Cài đặt → **Lấy page từ SOP**, chọn page (lưu ngay). Chưa có OA: DW6 chỉ giao gọi điện, sale gửi Zalo cá nhân |
| Email giao việc | `.env` điền `SMTP_PASS` (App Password Gmail) → Cài đặt → Email giao việc: địa chỉ Hub, chọn Thật, Gửi thử. Mặc định giả lập |
| Trần credit | Trang Credit; mặc định 12, cảnh báo 80%, công tắc DỪNG |
| Credit lệch cổng | Trang Credit → Đồng bộ (tự động 2 phút/lần; dự phòng nhập tay) |
| Chế độ suy luận LLM | Suy luận sâu (mặc định) hoặc Nhanh |
| Bộ lọc DW1,2, tự động hóa toàn trình, DW2 phân tích sâu | Bật/tắt ở Cài đặt (chỉ Chỉ huy) |

## Xử lý sự cố nhanh

| Hiện tượng | Nguyên nhân thường gặp | Xử lý |
|---|---|---|
| Thành viên không thấy khách được giao | Mở `localhost` trên máy mình | Mở `http://<IP laptop>:8787` |
| Không vào được từ máy khác | `HOST` chưa `0.0.0.0`, tường lửa chặn, khác Wi-Fi | Sửa `.env`, Allow Node.js, cùng mạng |
| Trang Dữ liệu trống sau khi khởi động lại | Tệp BTC không lưu ổ đĩa (cố ý) | Tải file lên lại |
| Credit Hub khác cổng | Giá cổng đổi, đồng bộ lỗi | Trang Credit → Lấy ngay / Dò lại API; dự phòng nhập tay |
| "Chưa tìm thấy API" thống kê credit | Đường dẫn cổng khác danh sách dò | F12 → Network ở trang Sử dụng LLM của cổng, chép Request URL vào ô "Đường dẫn API thống kê" |
| Fanpage đăng lỗi | Cấu hình page trên SOP hoặc dữ liệu gửi | Xem lý do và `tracing_id` trên thẻ mẫu, chụp (che số) gửi kỹ thuật |
| Sao chép tin Zalo không chạy | Trình duyệt chặn clipboard qua `http://IP` | Dùng hộp thoại sao chép tay; Zalo PC dùng nút "Sao chép số" |
| F5 bị văng | Bản cũ trước PR #37 | Cập nhật bản mới |

## Sau đợt chạy (bảo vệ dữ liệu)

Xóa file dữ liệu khách (`HNI.xlsx`, file lead) ở Tải xuống, Drive và thư mục `ThangLongHub-data` khi hết nhu cầu. Nút **Xóa tệp dữ liệu** ở trang Dữ liệu (gõ XOA) xóa tệp khỏi bộ nhớ và ổ đĩa, giữ đợt, lịch sử, credit.

## Triển khai chi nhánh mới (nhân rộng)

Mục tiêu: chi nhánh tự vận hành sau 2 ngày. Ngày 1: cài đặt, tạo tài khoản, phân vai (dữ liệu, duyệt nội dung, kỹ thuật, sale), nạp dữ liệu, nạp kho tri thức có nguồn. Ngày 2: chạy thử 20 khách, kiểm tra tin nhắn, kịch bản, giao việc, minh chứng. Đo 6 chỉ số sau 30 ngày (xem `thang-long-hub/references/nghiep-vu.md` mục Nhân rộng). Nối dữ liệu thật của FPT chỉ sau khi ISC, Pháp chế duyệt.
