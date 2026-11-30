# Chạy Thăng Long Hub v4 trên laptop (Windows và MacBook)

Chạy trên laptop của đội để thực hành với **số liệu thật**: dữ liệu khách nằm trên máy, LLM và API gọi thẳng tới BTC. Bản trên GitHub Pages chỉ là bản trình diễn với dữ liệu giả lập.

## 1. Chuẩn bị (làm 1 lần)

| Việc | MacBook | PC Windows |
|---|---|---|
| Cài Node.js bản LTS (từ 18 trở lên) | Tải file `.pkg` tại nodejs.org rồi cài | Tải file `.msi` tại nodejs.org rồi cài, để mặc định |
| Tải mã nguồn | GitHub repo `lead-hub-kvhn` → nút **Code** → **Download ZIP**, giải nén vào thư mục dễ tìm, ví dụ `Documents/lead-hub-kvhn` | Như Mac, ví dụ `D:\lead-hub-kvhn` |
| Lấy khóa API của đội | Đăng nhập cổng BTC → **API & LLM** → **Khóa API của đội** → **Sao chép** | Như Mac |

Khóa API là bí mật của đội: không gửi qua chat, không dán vào ChatGPT hay Claude, không commit lên GitHub.

## 2. Khởi động

**MacBook:** mở thư mục `lead-hub-kvhn/hub4`, bấm đúp `start-mac.command`.
- Lần đầu macOS có thể chặn vì tải từ Internet: bấm chuột phải vào file → **Open** → **Open**.
- Nếu báo không có quyền chạy, mở Terminal và gõ một lần: `chmod +x ~/Documents/lead-hub-kvhn/hub4/start-mac.command`

**Windows:** mở thư mục `lead-hub-kvhn\hub4`, bấm đúp `start-windows.bat`.
- Nếu Windows hiện "Windows protected your PC": bấm **More info** → **Run anyway**.
- Nếu tường lửa hỏi quyền cho Node.js: chọn **Allow**.

Lần chạy đầu, cửa sổ hỏi khóa API: dán khóa rồi nhấn Enter. Khóa được lưu vào `hub4/.env`, chỉ nằm trên máy. Trình duyệt tự mở `http://localhost:8787`.

**Giữ cửa sổ đen mở suốt buổi thi.** Đóng cửa sổ là dừng hệ thống. Bản Mac tự giữ máy không ngủ; với Windows, vào **Settings → System → Power** chọn **Never sleep** khi cắm sạc.

Muốn chạy bằng lệnh (không dùng file bấm đúp):

```bash
cd lead-hub-kvhn/hub4
node server.js
```

## 3. Đăng nhập và phân quyền

Mỗi thành viên đăng nhập bằng **email công ty**, mật khẩu mặc định do Chỉ huy đội cấp riêng (không ghi trong tài liệu). **Đổi mật khẩu ngay lần đầu:** bấm tên mình ở góc phải → **Đổi mật khẩu** (tối thiểu 8 ký tự, có chữ và số).

| Thành viên | Email | Vai trò | Được dùng |
|---|---|---|---|
| Lê Văn Tiến | tienlv2@fpt.com | Chỉ huy | Toàn quyền (không thể bị bỏ quyền): Quản trị, ngân sách, đặt lại mật khẩu, xem đủ số mọi khách. Tài khoản dùng khi trình bày |
| Trần Hồng Vân | vanth2@fpt.com | Vận hành dữ liệu | Dữ liệu, tạo đợt, bật/tắt DW, xem log |
| Lê Thị Thúy | thuylt17@fpt.com | Nội dung, CSKH | Soạn, duyệt, gửi nội dung; bàn chốt; xem log |
| Nguyễn Thị Quyên | quyennt79@fpt.com | Phụ trách Kinh doanh | Bàn chốt đơn (khách của mình) |
| Nguyễn Thị Thu Hằng | hangntt22@fpt.com | Kinh doanh | Bàn chốt đơn (khách của mình) |
| Đinh Hữu Cường | cuongdh14@fpt.com | Kinh doanh | Bàn chốt đơn (khách của mình) |
| Cao Văn Thắng | thangcv@vienthongtin.com | Kinh doanh · cùng vận hành localhost | Bàn chốt đơn (khách của mình); cấu hình kết nối, xem log |
| Phạm Tuấn Lộc | locpt9@fpt.com | Phụ trách Kỹ thuật · phụ trách chính localhost | Bàn chốt đơn (khách Wi-Fi 7, Camera); cấu hình kết nối, xem log |

- Máy chủ localhost do **Phạm Tuấn Lộc** phụ trách chính, **Cao Văn Thắng** cùng làm và dự phòng. Hai người được cấp thêm quyền "Cấu hình kết nối" và "Xem log" (Quản trị hệ thống → Người dùng và phân quyền → Quyền bổ sung theo người).
- Có thể gõ email đầy đủ hoặc chỉ phần trước `@` (ví dụ `tienlv2`).
- Sai mật khẩu 5 lần: tài khoản khóa 5 phút.
- Quên mật khẩu: Chỉ huy vào **Quản trị hệ thống → Thành viên → Đặt lại mật khẩu**; người đó đăng nhập lại bằng mật khẩu mặc định và đổi ngay.
- Sale và kỹ thuật chỉ thấy số điện thoại đầy đủ của khách được giao cho mình.
- Khi chạy trên laptop, mật khẩu được kiểm tra ở server (băm PBKDF2, không lưu dạng chữ). Bản GitHub Pages chỉ là trình diễn: đăng nhập ở đó không bảo vệ dữ liệu thật.

## 4. Nguồn dữ liệu và đấu nối (DW1)

Mục **Nguồn dữ liệu và đấu nối** gom mọi nguồn vào hệ thống:

| Nguồn | Dùng khi | Cách làm |
|---|---|---|
| File BTC (.xlsx) | Nạp 20.000 khách đã băm mã | **Dữ liệu và phân tích → Tải file .xlsx/.csv của BTC** (thay toàn bộ) |
| Cus360 (API BTC) | Lấy số liên hệ và thông tin chi tiết | Tự chạy khi tạo đợt, theo `hash_ids`, lô 50 khách. Khách chưa có số: bấm **DW1 gọi lại Cus360** |
| Google Sheet online | Nhiều người cùng cập nhật đơn hàng hoặc khách bổ sung | Google Sheet: **Tệp → Chia sẻ → Xuất bản lên web → CSV**, dán đường dẫn ở **Khai báo nguồn mới**, chọn lịch kéo |
| Nhập tay, dán Excel | Ghi nhanh vài đơn hoặc vài khách | Sao chép vùng dữ liệu (có dòng tên cột), dán vào ô, **Xem trước** rồi **Nạp** |
| File bổ sung | File khách hoặc file đơn hàng | **Tải file khách bổ sung** (giữ dữ liệu cũ) hoặc **Tải file đơn hàng** |
| API ngoài | Nối hệ thống khác của công ty | Khai báo đường dẫn, phương thức, đường dẫn tới mảng; khóa đặt trong `.env` (`EXT_API_KEY`) |

**File lead trên Google Drive (không có CUS_ID).** Chọn loại **File .xlsx/.csv online**, mục đích **Bổ sung khách**, dán link chia sẻ của file (`drive.google.com/file/d/…`, quyền "Bất kỳ ai có đường liên kết"), chọn lịch kéo. Cột: `Date, Name, Phone, Address, Services, Note, UTM_Source, UTM_Medium, UTM_Campaign, UTM_Term, UTM_Content, IP, From Page`.
- Mỗi dòng là 1 lượt đăng ký, nhận diện bằng **Phone + Date**. Hệ thống tự ghi mốc thời gian đã nạp (không sửa file trên Drive).
- Lần kéo sau: dòng đã nạp bị bỏ qua (không sửa khách, không giao lại, không gửi lại email); số mới thành lead mới, DW6 giao sale và gửi email ngay; số đã có với Date mới là **đăng ký lại**: giữ nguyên khách, email "[Đăng ký lại]" cho người đang phụ trách.
- Không cần cột đánh dấu (kiểu `last_updated`) trong file: hệ thống tự nhớ dòng đã nạp. Dòng thiếu hoặc sai số điện thoại bị bỏ, có báo số dòng.
- Lead mới không gọi Cus360 và không qua DW2 chấm điểm; được ưu tiên gọi trước (điểm 95).
- **Cột hợp đồng (tùy chọn): `HD đã ký, Ngày ký, Ngày active, Acc IBB`.** Đọc ở mọi lần kéo, kể cả dòng đã nạp (chỉ 4 cột này, phần còn lại giữ nguyên). Có `HD đã ký` → thẻ khách vào chặng **Có đơn SOP/AM**; có thêm `Ngày active` → **Lắp đặt, kích hoạt**. Thẻ hiện Mã đơn hàng (HD đã ký), Dịch vụ (Services), Tên nhân sự (Acc IBB, nguyên văn), số ngày = Ngày ký (hoặc Ngày active) − Date, tính theo ngày lịch. `Ngày active` mà trống `HD đã ký` thì bỏ qua. Khách đã ký được rút khỏi hàng gọi ở Bàn chốt; chỉ hiện ở Pipeline, không tính vào KPI, Bảng điểm BTC và không gửi số lên BTC.

**Cột của bảng đơn hàng** (tải mẫu ngay trên trang): `CUS_ID`, `Mã đơn` (hoặc `reg_id`), `Kênh` (SOP/AM), `Mã NV`, `Sản phẩm`, `Giá trị`, `Đã lên tiền`, `Ghi chú`. DW6 xác minh từng đơn bằng API tra đơn của BTC. Doanh thu chỉ ghi nhận khi đơn **đã lên tiền**.

**Mã NV và Zalo:** Chỉ huy điền **Mã NV** (SOP, IBB) và **tài khoản Zalo đã khai báo với BTC** cho từng người ở **Quản trị hệ thống → Người dùng và phân quyền**. Đơn lên từ Bàn chốt đơn tự gắn mã NV của sale phụ trách.

**Chống spam:** DW7 chặn ghi nhận cuộc gọi khi khách vừa được liên hệ chưa đủ 60 phút, hoặc đã liên hệ 2 lần trong ngày. Khi chọn **Hẹn gọi lại**, nhập giờ hẹn để hàng đợi nhắc.

## 5. Thực hành với số liệu thật

1. **Kiểm tra kết nối:** mở **Quản trị hệ thống → Kết nối và bảo mật**. Dòng "Khóa API" phải là *Đã cấu hình*; LLM ở chế độ *Thật*.
2. **Nạp dữ liệu BTC:** **Dữ liệu và phân tích** → **Tải file .xlsx/.csv của BTC**. Hệ thống tự tìm sheet có cột `CUS_ID`, loại khách CSAT 1–2 và chấm điểm 4 nghiệp vụ (không tốn credit).
3. **Tạo đợt nhỏ để thử:** đặt **Số khách mỗi đợt = 20** → **Tạo đợt và lấy số liên hệ**.
4. **Soạn nội dung:** **Nội dung và chiến dịch** → **DW3 soạn nội dung**. Đây là lượt gọi LLM thật. **Trước 06:00 ngày 30/11 là gọi thử, không tính credit**; từ 06:00 30/11 mọi lượt đều tính.
5. **Duyệt mẫu** (Lê Thị Thúy), rồi chọn **Chỉ giao sale gọi điện** để thực hành mà không gửi tin cho khách.
6. **Bàn chốt đơn:** mở khách → **DW5 soạn kịch bản**, thử ô **DW5 gợi ý khi khách hỏi**.
7. **Pipeline toàn trình:** xem khách đi qua các chặng, bấm vào khách để xem hành trình.

### Khi nào bật API nghiệp vụ "Thật"

Mặc định API nghiệp vụ (Cus360, Zalo, Fanpage, gửi số, tra đơn) chạy **giả lập**. Chỉ bật **Thật** ở **Cài đặt vận hành → Kết nối** khi:
- đã điền **email FTEL đã kết nối SOP**, **Zalo page_id**, **Fanpage page_id**;
- BTC đã mở phần Thi đấu (06:00 30/11), vì API gửi số chỉ mở từ lúc đó.

Ở chế độ Thật, nút **Gửi Zalo** sẽ **gửi tin tới khách thật**. Chỉ bấm khi mẫu đã được duyệt.

## 6. Cho sale dùng điện thoại cùng Wi-Fi (tùy chọn)

1. Mở `hub4/.env` bằng TextEdit hoặc Notepad, sửa: `HOST=0.0.0.0` và `ACCESS_PIN=` một mã 6 số.
   - Trên Mac, Finder ẩn file bắt đầu bằng dấu chấm: nhấn **Cmd + Shift + .** để hiện.
2. Khởi động lại (đóng cửa sổ, bấm đúp lại file khởi động).
3. Xem địa chỉ IP của laptop:
   - Mac: **System Settings → Wi-Fi → Details** → mục IP Address.
   - Windows: mở Command Prompt, gõ `ipconfig`, xem dòng IPv4 Address.
4. Trên điện thoại cùng Wi-Fi, mở `http://<IP>:8787`, nhập mã PIN và đăng nhập bằng email của mình.

## 7. Dữ liệu, sao lưu, xử lý sự cố

- Mọi dữ liệu vận hành nằm trong `hub4/data/` (dữ liệu khách, trạng thái, `evidence.jsonl`). Sao lưu thư mục này ra ổ khác cuối mỗi buổi; không gửi thư mục này cho ai ngoài đội.
- Log minh chứng cho BTC: **Tuân thủ và minh chứng → Tải log minh chứng**.

| Hiện tượng | Cách xử lý |
|---|---|
| Báo cổng 8787 đang bận | Đóng cửa sổ hệ thống cũ, hoặc sửa `PORT=8788` trong `.env` |
| LLM báo `fetch failed` | Kiểm tra mạng; tắt VPN công ty nếu VPN chặn `api.chungket.aithucchien.ftel.info` |
| LLM báo lỗi 401 | Khóa API sai hoặc đã tạo khóa mới: sửa `BTC_API_KEY` trong `.env`, khởi động lại |
| LLM báo lỗi 429 | Quá 60 yêu cầu/phút; hệ thống đã giới hạn 55/phút, đợi 1 phút |
| Trang trắng hoặc báo chưa build | Tải lại bản ZIP mới nhất từ GitHub |
| Muốn làm lại từ đầu | **Cài đặt vận hành → Xóa dữ liệu vận hành** (không xóa được dữ liệu đã gửi BTC) |

Ngày thi nên mang 2 laptop đã cài sẵn: máy chính chạy hệ thống, máy dự phòng có cùng bản và cùng `.env`.

## 8. Email giao việc cho nhân viên (DW6)

Chỉ áp dụng cho dữ liệu nguồn ngoài. Khách thuộc tệp dữ liệu BTC (số lấy từ Cus360) **không gửi email**: sale xem số trên Hub như cũ, đúng Guideline IV.3.

Khi DW6 giao **lead nguồn ngoài** (file lead website/Ads không có CUS_ID, lead ngoài, khách Fanpage) cho một người, hệ thống gửi email **"Thông Tin Đăng Ký Dịch Vụ FPT Telecom"** (họ tên, địa chỉ, dịch vụ, số điện thoại, ghi chú, thời gian) từ `webmaster.net.vn@gmail.com` tới Gmail của người đó. Khách chỉ vào chặng **Đã tiếp cận** khi email đã gửi; email lỗi hiện chip "Email lỗi" ở Pipeline, tự thử lại mỗi phút (tối đa 3 lần).

1. Tài khoản `webmaster.net.vn@gmail.com`: bật **Xác minh 2 bước** (myaccount.google.com → Bảo mật), rồi tạo **Mật khẩu ứng dụng** (myaccount.google.com/apppasswords), đặt tên "Thang Long Hub", sao chép 16 ký tự.
2. Trong `hub4/.env`: `SMTP_USER=webmaster.net.vn@gmail.com`, `SMTP_PASS=<16 ký tự>`, `MAIL_FROM=webmaster.net.vn@gmail.com`. Không commit `.env`.
3. **Quản trị hệ thống → Đội**: điền ô **Gmail nhận thông tin khách** cho từng người, bấm **Lưu đội**. Để trống thì gửi về email đăng nhập.
4. **Cài đặt → Email giao việc**: chọn **Thật (SMTP Gmail)** → **Áp dụng**, rồi **Gửi thử email** tới chính mình.
5. Tắt: **Cài đặt → Vận hành → Email thông tin khách khi giao: Tắt** (khách giao thẳng vào Đã tiếp cận như trước).

Gmail miễn phí cho phép khoảng 500 email/ngày; hệ thống giới hạn 20 email/phút.
